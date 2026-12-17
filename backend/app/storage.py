"""Saves submissions to Supabase through its REST API, using the server-only service-role key."""

from __future__ import annotations

from typing import Any

import httpx

from backend.app.config import Settings


class StorageError(Exception):
    pass


async def insert_row(http: httpx.AsyncClient, settings: Settings, table: str, row: dict[str, Any]) -> None:
    if not settings.storage_enabled:
        raise StorageError("Storage is not configured.")
    key = settings.supabase_service_key
    try:
        res = await http.post(
            f"{settings.supabase_url}/rest/v1/{table}",
            json=row,
            headers={
                "apikey": key,
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
                "Prefer": "return=minimal",
            },
            timeout=8.0,
        )
    except httpx.HTTPError as exc:
        raise StorageError(f"Could not reach Supabase: {type(exc).__name__}") from exc
    if res.status_code >= 300:
        # PostgREST error bodies describe the failing column/constraint, never the row data.
        raise StorageError(f"Supabase returned {res.status_code}: {res.text[:300]}")
