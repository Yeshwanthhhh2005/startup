"""API tests. Supabase and Resend are replaced by a fake transport, so nothing leaves the machine.

Run from the project folder:  python -m pytest backend
"""

from __future__ import annotations

import json
from collections.abc import Callable
from dataclasses import replace

import httpx
import pytest
from fastapi.testclient import TestClient

from backend.app.config import Settings, get_settings
from backend.app.main import app, get_http
from backend.app.ratelimit import limiter

BASE = Settings(
    supabase_url="https://example.supabase.co",
    supabase_service_key="service-key",
    resend_api_key="resend-key",
    notify_to=("team@example.com",),
    notify_from="Site <onboarding@resend.dev>",
    contact_email="hello@example.com",
    on_vercel=True,
    rate_limit=5,
    rate_window_seconds=600,
)

INQUIRY = {
    "fullName": "Ada Lovelace",
    "email": "ada@example.com",
    "company": "Analytical Engines Ltd",
    "country": "United Kingdom",
    "service": "AI & Intelligent Systems",
    "budget": "$25k – $75k",
    "timeline": "1–3 months",
    "description": "We want an assistant that answers questions about our engine designs.",
}

SUPPORT = {
    "name": "Grace Hopper",
    "email": "grace@example.com",
    "topic": "Technical issue",
    "message": "The staging build fails after the last compiler update.",
}


class Fake:
    """Records outgoing calls; each service answers with the configured status."""

    def __init__(self, supabase: int = 201, resend: int = 200) -> None:
        self.supabase, self.resend = supabase, resend
        self.calls: list[httpx.Request] = []

    def handler(self, request: httpx.Request) -> httpx.Response:
        self.calls.append(request)
        if request.url.host == "api.resend.com":
            return httpx.Response(self.resend, json={"id": "email_1"})
        return httpx.Response(self.supabase)

    def to(self, host: str) -> list[httpx.Request]:
        return [c for c in self.calls if c.url.host == host]


@pytest.fixture
def make_client() -> Callable[..., tuple[TestClient, Fake]]:
    def build(settings: Settings = BASE, fake: Fake | None = None) -> tuple[TestClient, Fake]:
        fake = fake or Fake()

        async def http():
            async with httpx.AsyncClient(transport=httpx.MockTransport(fake.handler)) as client:
                yield client

        app.dependency_overrides[get_settings] = lambda: settings
        app.dependency_overrides[get_http] = http
        return TestClient(app), fake

    limiter.reset()
    yield build
    app.dependency_overrides.clear()
    limiter.reset()


# ── Happy paths ──────────────────────────────────────────────────────────────


def test_inquiry_is_saved_and_emailed(make_client):
    client, fake = make_client()
    res = client.post("/api/inquiries", json=INQUIRY)
    assert res.status_code == 201, res.text
    body = res.json()
    assert body["ok"] is True and body["id"]

    [db] = fake.to("example.supabase.co")
    assert db.url.path == "/rest/v1/project_inquiries"
    assert db.headers["authorization"] == "Bearer service-key"
    row = json.loads(db.content)
    assert row["id"] == body["id"]
    assert row["full_name"] == "Ada Lovelace" and row["budget"] == "$25k – $75k"

    [mail] = fake.to("api.resend.com")
    sent = json.loads(mail.content)
    assert sent["to"] == ["team@example.com"]
    assert sent["reply_to"] == "ada@example.com"
    assert "Analytical Engines Ltd" in sent["subject"]
    assert body["id"] in sent["text"]


def test_support_message_is_saved_and_emailed(make_client):
    client, fake = make_client()
    res = client.post("/api/support-messages", json=SUPPORT)
    assert res.status_code == 201, res.text
    [db] = fake.to("example.supabase.co")
    assert db.url.path == "/rest/v1/support_messages"
    assert json.loads(db.content)["topic"] == "Technical issue"
    assert len(fake.to("api.resend.com")) == 1


def test_optional_fields_and_whitespace(make_client):
    client, fake = make_client()
    res = client.post(
        "/api/inquiries",
        json={**INQUIRY, "fullName": "  Ada  ", "email": " ada@example.com ", "budget": "", "timeline": ""},
    )
    assert res.status_code == 201, res.text
    row = json.loads(fake.to("example.supabase.co")[0].content)
    assert row["full_name"] == "Ada"
    assert row["email"] == "ada@example.com"
    assert row["budget"] is None and row["timeline"] is None


# ── Validation ───────────────────────────────────────────────────────────────


def test_field_errors_use_the_sites_wording(make_client):
    client, fake = make_client()
    res = client.post(
        "/api/inquiries",
        json={**INQUIRY, "fullName": "", "email": "not-an-email", "description": "too short"},
    )
    assert res.status_code == 422
    errors = res.json()["fieldErrors"]
    assert errors == {
        "fullName": "Please enter your name.",
        "email": "Please enter a valid email.",
        "description": "A few more details would help.",
    }
    assert fake.calls == []


def test_missing_and_empty_fields(make_client):
    client, _ = make_client()
    res = client.post("/api/support-messages", json={"email": "grace@example.com", "message": "   "})
    assert res.status_code == 422
    assert res.json()["fieldErrors"] == {
        "name": "Please enter your name.",
        "topic": "Please choose a topic.",
        "message": "Please describe your question.",
    }


def test_overlong_message_is_rejected(make_client):
    client, _ = make_client()
    res = client.post("/api/support-messages", json={**SUPPORT, "message": "x" * 5001})
    assert res.status_code == 422
    assert res.json()["fieldErrors"]["message"] == "Please keep it under 5,000 characters."


def test_unreadable_body(make_client):
    client, _ = make_client()
    res = client.post("/api/inquiries", content=b"not json", headers={"content-type": "application/json"})
    assert res.status_code in (400, 422)
    assert res.json()["ok"] is False


# ── Spam protection ──────────────────────────────────────────────────────────


def test_honeypot_looks_successful_but_sends_nothing(make_client):
    client, fake = make_client()
    res = client.post("/api/inquiries", json={**INQUIRY, "website": "http://spam.example"})
    assert res.status_code == 201 and res.json()["ok"] is True
    assert fake.calls == []


def test_rate_limit_per_visitor(make_client):
    client, _ = make_client(replace(BASE, rate_limit=2))
    headers = {"x-forwarded-for": "203.0.113.7"}
    assert client.post("/api/support-messages", json=SUPPORT, headers=headers).status_code == 201
    assert client.post("/api/support-messages", json=SUPPORT, headers=headers).status_code == 201
    blocked = client.post("/api/support-messages", json=SUPPORT, headers=headers)
    assert blocked.status_code == 429
    # A different visitor is unaffected.
    other = client.post("/api/support-messages", json=SUPPORT, headers={"x-forwarded-for": "198.51.100.1"})
    assert other.status_code == 201


# ── Partial failures never lose a lead ───────────────────────────────────────


@pytest.mark.parametrize(("supabase", "resend", "expected"), [(500, 200, 201), (201, 500, 201), (500, 500, 503)])
def test_one_working_channel_is_enough(make_client, supabase, resend, expected):
    client, _ = make_client(fake=Fake(supabase=supabase, resend=resend))
    res = client.post("/api/inquiries", json=INQUIRY)
    assert res.status_code == expected
    if expected == 503:
        assert res.json()["fallbackEmail"] == "hello@example.com"
        assert "hello@example.com" in res.json()["message"]


def test_network_errors_are_handled(make_client):
    def boom(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("down", request=request)

    fake = Fake()
    fake.handler = boom  # type: ignore[method-assign]
    client, _ = make_client(fake=fake)
    res = client.post("/api/inquiries", json=INQUIRY)
    assert res.status_code == 503


def test_storage_only_configuration(make_client):
    client, fake = make_client(replace(BASE, resend_api_key=None))
    assert client.post("/api/inquiries", json=INQUIRY).status_code == 201
    assert fake.to("api.resend.com") == [] and len(fake.to("example.supabase.co")) == 1


# ── Not configured ───────────────────────────────────────────────────────────

UNCONFIGURED = replace(BASE, supabase_url=None, supabase_service_key=None, resend_api_key=None)


def test_unconfigured_on_vercel_reports_failure_instead_of_faking_success(make_client):
    client, fake = make_client(UNCONFIGURED)
    res = client.post("/api/inquiries", json=INQUIRY)
    assert res.status_code == 503
    assert fake.calls == []


def test_unconfigured_locally_logs_the_submission(make_client, caplog):
    client, fake = make_client(replace(UNCONFIGURED, on_vercel=False))
    with caplog.at_level("WARNING"):
        res = client.post("/api/support-messages", json=SUPPORT)
    assert res.status_code == 201
    assert fake.calls == []
    assert "DEV MODE" in caplog.text and "Grace Hopper" in caplog.text


def test_health_shows_configuration_without_secrets(make_client):
    client, _ = make_client()
    res = client.get("/api/health")
    assert res.json() == {"ok": True, "storage": True, "email": True}
    assert "service-key" not in res.text


# ── Email content ────────────────────────────────────────────────────────────


def test_email_escapes_visitor_html_and_subject_has_no_line_breaks(make_client):
    client, fake = make_client()
    res = client.post(
        "/api/inquiries",
        json={**INQUIRY, "company": "Evil\r\nBcc: x@y.z", "description": "<script>alert(1)</script> " * 3},
    )
    assert res.status_code == 201
    sent = json.loads(fake.to("api.resend.com")[0].content)
    assert "<script>" not in sent["html"] and "&lt;script&gt;" in sent["html"]
    assert "\n" not in sent["subject"] and "\r" not in sent["subject"]
