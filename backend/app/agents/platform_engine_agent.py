"""
Platform Engine — replaces the old single-purpose Publisher Agent. Holds one
adapter per network and fans a publish request out across every platform a
piece of content targets. Adding a 10th platform means writing one new
adapter class and registering it in ADAPTERS below — nothing else changes.
"""
from __future__ import annotations
from app.agents.base import BaseAgent
from app.models.schemas import ContentVariant, Platform, FORMAT_PLATFORM, PlatformConnection
from app.services.platforms.base_adapter import PlatformAdapter
from app.services.platforms.youtube_adapter import YouTubeAdapter
from app.services.platforms.instagram_adapter import InstagramAdapter
from app.services.platforms.tiktok_adapter import TikTokAdapter

ADAPTERS: dict[Platform, PlatformAdapter] = {
    Platform.youtube: YouTubeAdapter(),
    Platform.instagram: InstagramAdapter(),
    Platform.tiktok: TikTokAdapter(),
    # Future: Platform.linkedin: LinkedInAdapter(), Platform.x: XAdapter(), ...
}


class PlatformEngineAgent(BaseAgent):
    key = "platform_engine"

    def publish_variant(self, variant: ContentVariant, media_path: str, publish_at: str | None = None) -> str:
        platform = FORMAT_PLATFORM[variant.format]
        connection = self._get_connection(platform)
        adapter = ADAPTERS[platform]

        self.set_status("running", f"Publishing to {platform.value}", progress=30)
        external_id = adapter.publish(
            connection=connection,
            variant=variant,
            media_path=media_path,
            caption=variant.caption,
            publish_at=publish_at,
        )

        self.supabase.table("content_variants").update(
            {"external_post_id": external_id, "status": "scheduled" if publish_at else "done"}
        ).eq("id", variant.id).execute()

        self.set_status("done", f"Published to {platform.value} as {external_id}", progress=100)
        return external_id

    def publish_all(self, variants: list[ContentVariant], media_paths: dict[str, str]) -> dict[str, str]:
        """Fans a batch of content variants out to every adapter they target.
        Called by the Celery chain's group step so all platforms publish in
        parallel rather than one blocking the next."""
        results: dict[str, str] = {}
        for variant in variants:
            try:
                results[variant.id] = self.publish_variant(variant, media_paths[variant.id])
            except Exception as e:
                self.set_status("error", f"{FORMAT_PLATFORM[variant.format].value} failed: {e}", progress=100)
                results[variant.id] = f"error: {e}"
        return results

    def _get_connection(self, platform: Platform) -> PlatformConnection:
        row = (
            self.supabase.table("platform_connections")
            .select("*")
            .eq("channel_id", self.channel_id)
            .eq("platform", platform.value)
            .single()
            .execute()
        )
        if not row.data or not row.data.get("connected"):
            raise RuntimeError(f"{platform.value} is not connected for this channel. Connect it on the Platforms page first.")
        return PlatformConnection(**row.data)
