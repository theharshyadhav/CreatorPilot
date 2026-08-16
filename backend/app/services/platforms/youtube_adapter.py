"""
YouTube Adapter — wraps the existing youtube_service.py (YouTube Data API +
YouTube Analytics API) behind the common PlatformAdapter interface.
"""
from __future__ import annotations
from app.services.platforms.base_adapter import PlatformAdapter
from app.models.schemas import Platform, ContentVariant, PlatformConnection
from app.services import youtube_service


class YouTubeAdapter(PlatformAdapter):
    platform = Platform.youtube

    def publish(
        self,
        connection: PlatformConnection,
        variant: ContentVariant,
        media_path: str,
        caption: str,
        publish_at: str | None = None,
    ) -> str:
        privacy_status = "private" if publish_at else "public"
        return youtube_service.upload_video(
            access_token=connection.access_token,
            refresh_token=connection.refresh_token,
            file_path=media_path,
            title=caption[:100],
            description=caption,
            tags=variant.hashtags,
            thumbnail_path=None,  # set separately via ThumbnailAgent's chosen concept
            privacy_status=privacy_status,
            publish_at=publish_at,
        )

    def get_analytics(self, connection: PlatformConnection, external_post_id: str) -> dict:
        raw = youtube_service.get_channel_analytics(
            access_token=connection.access_token,
            refresh_token=connection.refresh_token,
            channel_id=connection.handle or "",
            start_date="2020-01-01",
            end_date="2030-01-01",
        )
        return {"raw": raw}

    def posting_requirements(self) -> dict:
        return {
            "youtube_long": {"max_duration_s": 43200, "aspect": "16:9", "caption_max_chars": 5000, "max_hashtags": 15},
            "youtube_short": {"max_duration_s": 60, "aspect": "9:16", "caption_max_chars": 100, "max_hashtags": 3},
        }
