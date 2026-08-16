"""
Instagram Adapter — routes to the Reel, Feed, or Carousel flow in
instagram_service.py based on the content variant's format. Carousel is
future-ready per the product spec: implemented, but the Content Studio UI
doesn't surface it as a default target yet.
"""
from __future__ import annotations
from app.services.platforms.base_adapter import PlatformAdapter
from app.models.schemas import Platform, PlatformFormat, ContentVariant, PlatformConnection
from app.services import instagram_service


class InstagramAdapter(PlatformAdapter):
    platform = Platform.instagram

    def publish(
        self,
        connection: PlatformConnection,
        variant: ContentVariant,
        media_path: str,
        caption: str,
        publish_at: str | None = None,
    ) -> str:
        # Instagram's API has no native "schedule" for personal flows — scheduling
        # is enforced by the Platform Engine's own APScheduler cron job instead,
        # which calls this at the right time with publish_at=None.
        ig_user_id = connection.handle or ""
        full_caption = f"{caption}\n\n{' '.join(variant.hashtags)}".strip()

        if variant.format == PlatformFormat.instagram_reel:
            return instagram_service.publish_reel(ig_user_id, connection.access_token, media_path, full_caption)
        if variant.format == PlatformFormat.instagram_feed:
            return instagram_service.publish_feed_image(ig_user_id, connection.access_token, media_path, full_caption)
        if variant.format == PlatformFormat.instagram_carousel:
            # media_path is expected to be a comma-separated list of image URLs for carousels.
            return instagram_service.publish_carousel(
                ig_user_id, connection.access_token, media_path.split(","), full_caption
            )
        raise ValueError(f"InstagramAdapter cannot publish format {variant.format}")

    def get_analytics(self, connection: PlatformConnection, external_post_id: str) -> dict:
        return instagram_service.get_media_insights(external_post_id, connection.access_token)

    def posting_requirements(self) -> dict:
        return {
            "instagram_reel": {"max_duration_s": 90, "aspect": "9:16", "caption_max_chars": 2200, "max_hashtags": 30},
            "instagram_feed": {"max_duration_s": 0, "aspect": "1:1", "caption_max_chars": 2200, "max_hashtags": 30},
            "instagram_carousel": {"max_duration_s": 0, "aspect": "1:1", "caption_max_chars": 2200, "max_hashtags": 30, "max_slides": 10},
        }
