"""
TikTok Adapter — wraps the Content Posting API's chunked upload flow behind
the common PlatformAdapter interface.
"""
from __future__ import annotations
from app.services.platforms.base_adapter import PlatformAdapter
from app.models.schemas import Platform, ContentVariant, PlatformConnection
from app.services import tiktok_service


class TikTokAdapter(PlatformAdapter):
    platform = Platform.tiktok

    def publish(
        self,
        connection: PlatformConnection,
        variant: ContentVariant,
        media_path: str,
        caption: str,
        publish_at: str | None = None,
    ) -> str:
        full_caption = f"{caption} {' '.join(variant.hashtags)}".strip()
        # TikTok's public API has no native scheduling — the Platform Engine's
        # APScheduler cron handles timing and calls this at the right moment.
        return tiktok_service.publish_video(connection.access_token, media_path, full_caption)

    def get_analytics(self, connection: PlatformConnection, external_post_id: str) -> dict:
        return tiktok_service.get_video_insights(connection.access_token, external_post_id)

    def posting_requirements(self) -> dict:
        return {
            "tiktok_video": {"max_duration_s": 600, "aspect": "9:16", "caption_max_chars": 2200, "max_hashtags": 10},
        }
