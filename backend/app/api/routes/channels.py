from fastapi import APIRouter, HTTPException
from app.db.supabase_client import get_supabase
from app.models.schemas import Channel, ChannelMemory, Platform

router = APIRouter(prefix="/channels", tags=["channels"])


@router.post("", response_model=Channel)
def create_channel(channel: Channel, target_platforms: list[Platform] = [Platform.youtube]):
    """`target_platforms` seeds a disconnected placeholder row per platform so
    the frontend's Platforms page has something to render a "Connect" button
    against immediately — actual OAuth still happens separately."""
    supabase = get_supabase()
    supabase.table("channels").insert(channel.model_dump()).execute()

    # Seed empty Channel Memory — every agent requires this to exist.
    supabase.table("channel_memory").insert(
        {
            "channel_id": channel.id,
            "brand_voice": channel.tone,
            "target_audience": channel.audience,
            "thumbnail_style": channel.thumbnail_style,
            "upload_schedule": channel.posting_frequency,
            "goals": channel.goals,
        }
    ).execute()

    supabase.table("platform_connections").insert(
        [{"channel_id": channel.id, "platform": p.value, "connected": False} for p in target_platforms]
    ).execute()

    return channel


@router.get("/{channel_id}", response_model=Channel)
def get_channel(channel_id: str):
    supabase = get_supabase()
    row = supabase.table("channels").select("*").eq("id", channel_id).single().execute()
    if not row.data:
        raise HTTPException(404, "Channel not found")
    return Channel(**row.data)


@router.get("/{channel_id}/memory", response_model=ChannelMemory)
def get_channel_memory(channel_id: str):
    supabase = get_supabase()
    row = supabase.table("channel_memory").select("*").eq("channel_id", channel_id).single().execute()
    if not row.data:
        raise HTTPException(404, "Channel memory not found")
    return ChannelMemory(**row.data)


@router.patch("/{channel_id}/memory", response_model=ChannelMemory)
def update_channel_memory(channel_id: str, updates: dict):
    supabase = get_supabase()
    supabase.table("channel_memory").update(updates).eq("channel_id", channel_id).execute()
    row = supabase.table("channel_memory").select("*").eq("channel_id", channel_id).single().execute()
    return ChannelMemory(**row.data)
