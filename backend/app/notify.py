"""Emails each submission to the team through Resend (https://resend.com)."""

from __future__ import annotations

from html import escape

import httpx

from backend.app.config import Settings

RESEND_URL = "https://api.resend.com/emails"


class NotifyError(Exception):
    pass


def render(title: str, rows: list[tuple[str, str]], body_label: str, body: str, ref: str) -> tuple[str, str]:
    """Builds the HTML and plain-text versions. Every visitor-supplied value is escaped."""
    not_given = '<span style="color:#9a9a96">Not given</span>'
    cells = "".join(
        f'<tr><td style="padding:6px 16px 6px 0;color:#777;white-space:nowrap;vertical-align:top">{escape(k)}</td>'
        f'<td style="padding:6px 0;color:#171717">{escape(v) if v else not_given}</td></tr>'
        for k, v in rows
    )
    html = (
        '<div style="font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55;color:#171717;max-width:640px">'
        f'<h2 style="font-size:18px;margin:0 0 16px">{escape(title)}</h2>'
        f'<table style="border-collapse:collapse;margin-bottom:20px">{cells}</table>'
        f'<p style="margin:0 0 6px;color:#777">{escape(body_label)}</p>'
        f'<div style="white-space:pre-wrap;border-left:3px solid #7c3aed;padding:8px 14px;background:#fafaf8">{escape(body)}</div>'
        f'<p style="margin-top:24px;font-size:12px;color:#9a9a96">Reply to this email to answer them directly. Reference: {escape(ref)}</p>'
        "</div>"
    )
    text = "\n".join(
        [title, "", *(f"{k}: {v or 'Not given'}" for k, v in rows), "", f"{body_label}:", body, "", f"Reference: {ref}"]
    )
    return html, text


async def send(
    http: httpx.AsyncClient, settings: Settings, *, subject: str, html: str, text: str, reply_to: str
) -> None:
    if not settings.email_enabled:
        raise NotifyError("Email is not configured.")
    try:
        res = await http.post(
            RESEND_URL,
            json={
                "from": settings.notify_from,
                "to": list(settings.notify_to),
                "reply_to": reply_to,
                "subject": subject,
                "html": html,
                "text": text,
            },
            headers={"Authorization": f"Bearer {settings.resend_api_key}"},
            timeout=8.0,
        )
    except httpx.HTTPError as exc:
        raise NotifyError(f"Could not reach Resend: {type(exc).__name__}") from exc
    if res.status_code >= 300:
        raise NotifyError(f"Resend returned {res.status_code}: {res.text[:300]}")
