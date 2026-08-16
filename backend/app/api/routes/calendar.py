"""
Multi-platform publishing calendar — one row per platform post
(scheduled_content), not per video, since one Master Content asset fans out
into several platform-specific posts with independent schedules.
"""
from datetime import datetime
from fastapi import APIRouter
from app.db.supabase_client import get_supabase
from app.models.schemas import Platform

router = APIRouter(prefix="/calendar", tags=["calendar"])


@router.get("/{channel_id}")
def list_scheduled(channel_id: str, platform: Platform | None = None):
    supabase = get_supabase()
    query = supabase.table("scheduled_content").select("*").eq("channel_id", channel_id)
    if platform:
        query = query.eq("platform", platform.value)
    rows = query.execute()
    return rows.data


@router.patch("/{content_id}/reschedule")
def reschedule(content_id: str, new_date: datetime):
    supabase = get_supabase()
    supabase.table("scheduled_content").update({"scheduled_at": new_date.isoformat()}).eq("id", content_id).execute()
    return {"ok": True}
