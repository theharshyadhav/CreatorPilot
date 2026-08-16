"""
Pydantic models shared by the API routes, Celery tasks, and agents.
These map 1:1 to the TypeScript types in the frontend's lib/types.ts and to
the Supabase schema in supabase/schema.sql — keep all three in sync.
"""
from __future__ import annotations
from datetime import datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field


class AgentStatus(str, Enum):
    idle = "idle"
    queued = "queued"
    running = "running"
    done = "done"
    error = "error"
    awaiting_approval = "awaiting_approval"


class Platform(str, Enum):
    youtube = "youtube"
    instagram = "instagram"
    tiktok = "tiktok"
    # Future adapters: linkedin, x, facebook


class PlatformFormat(str, Enum):
    youtube_long = "youtube_long"
    youtube_short = "youtube_short"
    instagram_reel = "instagram_reel"
    instagram_feed = "instagram_feed"
    instagram_carousel = "instagram_carousel"
    tiktok_video = "tiktok_video"


FORMAT_PLATFORM: dict[PlatformFormat, Platform] = {
    PlatformFormat.youtube_long: Platform.youtube,
    PlatformFormat.youtube_short: Platform.youtube,
    PlatformFormat.instagram_reel: Platform.instagram,
    PlatformFormat.instagram_feed: Platform.instagram,
    PlatformFormat.instagram_carousel: Platform.instagram,
    PlatformFormat.tiktok_video: Platform.tiktok,
}

FORMAT_ASPECT: dict[PlatformFormat, str] = {
    PlatformFormat.youtube_long: "16:9",
    PlatformFormat.youtube_short: "9:16",
    PlatformFormat.instagram_reel: "9:16",
    PlatformFormat.instagram_feed: "1:1",
    PlatformFormat.instagram_carousel: "1:1",
    PlatformFormat.tiktok_video: "9:16",
}


class Channel(BaseModel):
    id: str
    name: str
    niche: str
    audience: str
    posting_frequency: str
    video_length: str
    tone: str
    language: str
    art_style: str
    voice: str
    thumbnail_style: str
    goals: str
    youtube_channel_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ChannelMemory(BaseModel):
    channel_id: str
    brand_voice: str
    target_audience: str
    successful_hooks: list[str] = []
    failed_hooks: list[str] = []
    previous_topics: list[str] = []
    thumbnail_style: str
    upload_schedule: str
    avg_ctr: float = 0.0
    avg_retention: float = 0.0
    successful_keywords: list[str] = []
    goals: str


class MasterContent(BaseModel):
    """The single research -> script output every platform variant derives from.
    Replaces the old single-purpose `Script` model as the primary Script Agent output."""
    id: str
    channel_id: str
    topic_id: str
    title: str
    long_script: str
    medium_script: str
    short_script: str
    hook_only: str
    tags: list[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ContentVariant(BaseModel):
    """One platform-specific adaptation of a MasterContent asset, produced by
    the Platform Optimization Agent."""
    id: str
    master_content_id: str
    format: PlatformFormat
    caption: str
    hashtags: list[str] = []
    cta: str
    duration_seconds: float = 0
    pacing_notes: str = ""
    aspect_ratio: str = "16:9"
    status: AgentStatus = AgentStatus.idle
    predicted_engagement: float = 0
    rendered_media_path: Optional[str] = None
    external_post_id: Optional[str] = None  # ID returned by the platform after publish


class PlatformConnection(BaseModel):
    channel_id: str
    platform: Platform
    connected: bool = False
    handle: Optional[str] = None
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None
    default_hashtags: list[str] = []
    posting_times: list[str] = []
    auto_post: bool = False


class PlatformMemory(BaseModel):
    """Per-platform learning — the Learning Agent updates one of these per
    platform instead of a single undifferentiated memory blob."""
    channel_id: str
    platform: Platform
    best_format_length_seconds: Optional[float] = None
    best_hashtags: list[str] = []
    best_posting_times: list[str] = []
    best_hook_style: str = ""
    trending_audio_notes: str = ""  # TikTok-specific, empty elsewhere
    avg_engagement_rate: float = 0
    avg_ctr: float = 0
    avg_retention: float = 0
    id: str
    channel_id: str
    title: str
    source: str  # reddit | google_trends | news | channel_history
    opportunity_score: float
    search_demand: float
    competition: float
    freshness_hours: float
    tags: list[str] = []


class ThumbnailConcept(BaseModel):
    id: str
    master_content_id: str
    image_url: Optional[str] = None
    concept: str
    predicted_ctr: float
    selected: bool = False


class ScheduledVideo(BaseModel):
    id: str
    channel_id: str
    variant_id: str  # references ContentVariant, not the master script directly
    platform: Platform
    format: PlatformFormat
    title: str
    scheduled_at: datetime
    status: str  # draft | scheduled | published
    external_post_id: Optional[str] = None


class AnalyticsSnapshot(BaseModel):
    channel_id: str
    platform: Platform
    date: datetime
    views: int
    followers_delta: int
    likes: int = 0
    comments: int = 0
    ctr: float = 0
    retention: float = 0
    watch_time_minutes: float = 0
    engagement_rate: float = 0
