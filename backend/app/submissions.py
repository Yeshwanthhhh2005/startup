"""Delivers a form submission: saves it and emails the team, in parallel.

The submission counts as received if at least one configured channel succeeds, so a
database hiccup or an email outage alone never loses a lead.
"""

from __future__ import annotations

import asyncio
import json
import logging
import uuid
from dataclasses import dataclass
from typing import Any

import httpx

from backend.app import notify, storage
from backend.app.config import Settings
from backend.app.schemas import ProjectInquiry, SupportMessage

log = logging.getLogger("studio.api")


@dataclass
class Delivery:
    id: str
    saved: bool
    emailed: bool
    #: True when nothing is configured and we are not on Vercel: the submission was only logged.
    dev_logged: bool = False

    @property
    def ok(self) -> bool:
        return self.saved or self.emailed or self.dev_logged


def _one_line(value: str, limit: int = 80) -> str:
    """Safe for an email subject: no line breaks, bounded length."""
    flat = " ".join(value.split())
    return flat if len(flat) <= limit else flat[: limit - 1] + "…"


async def _deliver(
    http: httpx.AsyncClient,
    settings: Settings,
    *,
    kind: str,
    table: str,
    row: dict[str, Any],
    subject: str,
    html: str,
    text: str,
    reply_to: str,
) -> Delivery:
    ref = row["id"]
    if not settings.storage_enabled and not settings.email_enabled:
        if settings.on_vercel:
            log.error("%s %s rejected: neither SUPABASE_SERVICE_ROLE_KEY nor RESEND_API_KEY is set", kind, ref)
            return Delivery(ref, saved=False, emailed=False)
        # Local development without accounts: print the submission so the form can be tried out.
        log.warning("DEV MODE (no storage or email configured) %s %s:\n%s", kind, ref, json.dumps(row, indent=2))
        return Delivery(ref, saved=False, emailed=False, dev_logged=True)

    async def save() -> bool:
        if not settings.storage_enabled:
            return False
        try:
            await storage.insert_row(http, settings, table, row)
            return True
        except storage.StorageError as exc:
            log.error("%s %s not saved: %s", kind, ref, exc)
            return False

    async def email() -> bool:
        if not settings.email_enabled:
            return False
        try:
            await notify.send(http, settings, subject=subject, html=html, text=text, reply_to=reply_to)
            return True
        except notify.NotifyError as exc:
            log.error("%s %s not emailed: %s", kind, ref, exc)
            return False

    saved, emailed = await asyncio.gather(save(), email())
    log.info("%s %s received (saved=%s, emailed=%s)", kind, ref, saved, emailed)
    return Delivery(ref, saved=saved, emailed=emailed)


async def deliver_inquiry(http: httpx.AsyncClient, settings: Settings, form: ProjectInquiry) -> Delivery:
    row = {
        "id": str(uuid.uuid4()),
        "full_name": form.full_name,
        "email": str(form.email),
        "company": form.company,
        "country": form.country,
        "service": form.service,
        "budget": form.budget or None,
        "timeline": form.timeline or None,
        "description": form.description,
    }
    html, text = notify.render(
        "New project inquiry",
        [
            ("Name", form.full_name),
            ("Email", str(form.email)),
            ("Organization", form.company),
            ("Country", form.country),
            ("Service", form.service),
            ("Budget", form.budget),
            ("Timeline", form.timeline),
        ],
        "Project description",
        form.description,
        row["id"],
    )
    return await _deliver(
        http,
        settings,
        kind="inquiry",
        table="project_inquiries",
        row=row,
        subject=f"New project inquiry: {_one_line(form.company)} ({_one_line(form.service, 40)})",
        html=html,
        text=text,
        reply_to=str(form.email),
    )


async def deliver_support(http: httpx.AsyncClient, settings: Settings, form: SupportMessage) -> Delivery:
    row = {
        "id": str(uuid.uuid4()),
        "name": form.name,
        "email": str(form.email),
        "topic": form.topic,
        "message": form.message,
    }
    html, text = notify.render(
        "New support message",
        [("Name", form.name), ("Email", str(form.email)), ("Topic", form.topic)],
        "Message",
        form.message,
        row["id"],
    )
    return await _deliver(
        http,
        settings,
        kind="support",
        table="support_messages",
        row=row,
        subject=f"Support: {_one_line(form.topic, 40)} from {_one_line(form.name, 60)}",
        html=html,
        text=text,
        reply_to=str(form.email),
    )
