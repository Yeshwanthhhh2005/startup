"""HTTP API for the website.

Routes (all under /api, which Vercel sends to this app):
  GET  /api/health             which channels are configured (no secrets)
  POST /api/inquiries          "Start a Project" form
  POST /api/support-messages   "Contact & Support" form

Responses are JSON. Success: 201 {"ok": true, "id": ...}. Failure: {"ok": false, "message": ...},
plus "fieldErrors" {field: message} for 422, so the site can show errors under each field.
"""

from __future__ import annotations

import logging
import uuid
from collections.abc import AsyncIterator
from typing import Annotated

import httpx
from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from backend.app.config import Settings, get_settings
from backend.app.ratelimit import limiter
from backend.app.schemas import FIELD_MESSAGES, ProjectInquiry, SupportMessage
from backend.app.submissions import Delivery, deliver_inquiry, deliver_support

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")

app = FastAPI(title="Studio / Technology API", docs_url="/api/docs", openapi_url="/api/openapi.json", redoc_url=None)


async def get_http() -> AsyncIterator[httpx.AsyncClient]:
    async with httpx.AsyncClient() as client:
        yield client


Http = Annotated[httpx.AsyncClient, Depends(get_http)]
Config = Annotated[Settings, Depends(get_settings)]


def _error(status: int, message: str, **extra: object) -> JSONResponse:
    return JSONResponse({"ok": False, "message": message, **extra}, status_code=status)


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
    field_errors: dict[str, str] = {}
    for err in exc.errors():
        loc = err.get("loc", ())
        if len(loc) < 2 or loc[0] != "body":
            return _error(400, "The request could not be read. Please refresh the page and try again.")
        field = str(loc[1])
        if field in field_errors:
            continue
        kind = err.get("type", "")
        messages = FIELD_MESSAGES.get(field, {})
        if kind == "missing" or (kind == "string_too_short" and not str(err.get("input") or "").strip()):
            msg = messages.get("missing")
        elif kind == "string_too_short":
            msg = messages.get("too_short")
        elif kind == "string_too_long":
            msg = messages.get("too_long")
        else:
            msg = messages.get("invalid")
        field_errors[field] = msg or "Please check this field."
    return _error(422, "Please check the highlighted fields.", fieldErrors=field_errors)


def _client_ip(request: Request) -> str:
    # Vercel puts the visitor's address first in x-forwarded-for.
    forwarded = request.headers.get("x-forwarded-for", "")
    return forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")


def _check_rate(request: Request, settings: Settings, bucket: str) -> JSONResponse | None:
    if limiter.allow(f"{bucket}:{_client_ip(request)}", settings.rate_limit, settings.rate_window_seconds):
        return None
    return _error(429, "You've sent several messages in a short time. Please wait a few minutes and try again.")


def _respond(delivery: Delivery, settings: Settings) -> JSONResponse:
    if delivery.ok:
        return JSONResponse({"ok": True, "id": delivery.id}, status_code=201)
    return _error(
        503,
        f"We couldn't send your message just now. Please email us at {settings.contact_email} instead.",
        fallbackEmail=settings.contact_email,
    )


def _honeypot_ok() -> JSONResponse:
    # Looks like success to the bot; nothing is stored or sent.
    return JSONResponse({"ok": True, "id": str(uuid.uuid4())}, status_code=201)


@app.get("/api/health")
async def health(settings: Config) -> dict[str, object]:
    return {"ok": True, "storage": settings.storage_enabled, "email": settings.email_enabled}


@app.post("/api/inquiries", status_code=201)
async def create_inquiry(form: ProjectInquiry, request: Request, http: Http, settings: Config) -> JSONResponse:
    if limited := _check_rate(request, settings, "inquiry"):
        return limited
    if form.website:
        return _honeypot_ok()
    return _respond(await deliver_inquiry(http, settings, form), settings)


@app.post("/api/support-messages", status_code=201)
async def create_support_message(
    form: SupportMessage, request: Request, http: Http, settings: Config
) -> JSONResponse:
    if limited := _check_rate(request, settings, "support"):
        return limited
    if form.website:
        return _honeypot_ok()
    return _respond(await deliver_support(http, settings, form), settings)
