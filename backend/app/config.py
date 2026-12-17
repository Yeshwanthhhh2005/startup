"""Settings, read from environment variables (Vercel project settings, or a local .env file)."""

from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

_ROOT = Path(__file__).resolve().parents[2]


def _load_dotenv(path: Path) -> None:
    """Minimal .env loader for local development. Real environment variables always win."""
    if not path.is_file():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key, value = key.strip(), value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


@dataclass(frozen=True)
class Settings:
    supabase_url: str | None
    supabase_service_key: str | None
    resend_api_key: str | None
    notify_to: tuple[str, ...]
    notify_from: str
    contact_email: str
    #: True on Vercel. Off it (your computer), an unconfigured API logs submissions instead of failing.
    on_vercel: bool
    rate_limit: int
    rate_window_seconds: int

    @property
    def storage_enabled(self) -> bool:
        return bool(self.supabase_url and self.supabase_service_key)

    @property
    def email_enabled(self) -> bool:
        return bool(self.resend_api_key and self.notify_to)


def _env(name: str) -> str | None:
    value = os.environ.get(name, "").strip()
    return value or None


@lru_cache
def get_settings() -> Settings:
    _load_dotenv(_ROOT / ".env")
    url = _env("SUPABASE_URL") or _env("VITE_SUPABASE_URL")
    return Settings(
        supabase_url=url.rstrip("/") if url else None,
        supabase_service_key=_env("SUPABASE_SERVICE_ROLE_KEY"),
        resend_api_key=_env("RESEND_API_KEY"),
        notify_to=tuple(a.strip() for a in (_env("NOTIFY_EMAIL_TO") or "").split(",") if a.strip()),
        notify_from=_env("NOTIFY_EMAIL_FROM") or "Studio / Technology <onboarding@resend.dev>",
        contact_email=_env("CONTACT_EMAIL") or "hello@studio.technology",
        on_vercel=bool(_env("VERCEL")),
        rate_limit=int(_env("RATE_LIMIT_PER_WINDOW") or 5),
        rate_window_seconds=int(_env("RATE_LIMIT_WINDOW_SECONDS") or 600),
    )
