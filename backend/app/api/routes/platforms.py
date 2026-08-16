"""
Manages the Platform Engine's adapter connections — what the frontend's
/platforms page reads and writes. OAuth handshakes themselves live in
oauth.py; this router handles everything after a connection exists:
hashtags, posting times, and the auto-post toggle.
"""
from fastapi import APIRouter, HTTPException
from app.db.supabase_client import get_supabase
from app.models.schemas import Platform, PlatformConnection

router = APIRouter(prefix="/platforms", tags=["platforms"])


@router.get("/{channel_id}")
def list_connections(channel_id: str):
    supabase = get_supabase()
    rows = supabase.table("platform_connections").select("*").eq("channel_id", channel_id).execute()
    return rows.data


@router.patch("/{channel_id}/{platform}")
def update_connection(channel_id: str, platform: Platform, updates: dict):
    """Updates default_hashtags, posting_times, or auto_post for one platform."""
    allowed = {"default_hashtags", "posting_times", "auto_post"}
    patch = {k: v for k, v in updates.items() if k in allowed}
    if not patch:
        raise HTTPException(400, f"No updatable fields provided. Allowed: {allowed}")

    supabase = get_supabase()
    supabase.table("platform_connections").update(patch).eq("channel_id", channel_id).eq(
        "platform", platform.value
    ).execute()
    row = (
        supabase.table("platform_connections")
        .select("*")
        .eq("channel_id", channel_id)
        .eq("platform", platform.value)
        .single()
        .execute()
    )
    return PlatformConnection(**row.data)


@router.delete("/{channel_id}/{platform}")
def disconnect(channel_id: str, platform: Platform):
    supabase = get_supabase()
    supabase.table("platform_connections").update(
        {"connected": False, "access_token": None, "refresh_token": None}
    ).eq("channel_id", channel_id).eq("platform", platform.value).execute()
    return {"ok": True}


@router.get("/{channel_id}/{platform}/requirements")
def get_posting_requirements(channel_id: str, platform: Platform):
    """Surfaces each adapter's posting constraints (max duration, aspect ratio,
    caption length, hashtag limits) so the frontend can validate before generating."""
    from app.agents.platform_engine_agent import ADAPTERS

    return ADAPTERS[platform].posting_requirements()
