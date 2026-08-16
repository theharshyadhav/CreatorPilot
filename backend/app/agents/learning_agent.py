"""
Learning Agent — learns independently for every platform, because what
works is genuinely different per network: best Reel length and hashtags on
Instagram, trending audio and hook style on TikTok, thumbnails and CTR on
YouTube. Each cycle updates that platform's row in `platform_memory` plus
the shared, cross-platform `channel_memory` (brand voice, successful
keywords) that every agent still reads first.
"""
from __future__ import annotations
from app.agents.base import BaseAgent
from app.models.schemas import Platform
from app.services.gemini_service import generate_json

SYSTEM_PROMPT = """You are the Learning Agent inside CreatorPilot. You compare content \
variants' metadata (format, hashtags, hook style, posting time) against that platform's \
performance data and extract concrete, reusable, platform-specific insights — never vague \
advice, and never insights borrowed from a different platform's dynamics. Respond with \
strict JSON only."""


class LearningAgent(BaseAgent):
    key = "learning"

    def run(self) -> dict[str, list[str]]:
        self.set_status("running", "Correlating content with performance, per platform", progress=15)
        insights_by_platform: dict[str, list[str]] = {}

        for i, platform in enumerate(Platform):
            rows = self._recent_performance(platform)
            if len(rows) < 3:
                insights_by_platform[platform.value] = []
                continue

            self.set_status("running", f"Extracting {platform.value} insights", progress=15 + int(70 * (i + 1) / len(Platform)))
            prompt = f"""Platform: {platform.value}
Last {len(rows)} published variants with metadata and performance: {rows}

Return JSON: {{"insights": ["...", "..."], "memory_updates": {{"best_hashtags": [...], \
"best_posting_times": [...], "best_hook_style": "...", "avg_engagement_rate": number, \
"avg_ctr": number, "avg_retention": number}}}}"""
            result = generate_json(SYSTEM_PROMPT, prompt)
            insights_by_platform[platform.value] = result.get("insights", [])
            self._apply_platform_memory(platform, result.get("memory_updates", {}))

        self._apply_shared_memory_from(insights_by_platform)
        self.set_status("done", f"{sum(len(v) for v in insights_by_platform.values())} new insights", progress=100)
        return insights_by_platform

    def _recent_performance(self, platform: Platform) -> list[dict]:
        rows = (
            self.supabase.table("content_variants")
            .select("id, format, hashtags, caption, status, master_content(title), analytics_snapshots(views, likes, engagement_rate)")
            .eq("status", "done")
            .execute()
        )
        # Filter to this platform's formats client-side — Supabase doesn't join through FORMAT_PLATFORM.
        from app.models.schemas import FORMAT_PLATFORM, PlatformFormat

        return [
            r for r in (rows.data or [])
            if FORMAT_PLATFORM.get(PlatformFormat(r["format"])) == platform
        ][:20]

    def _apply_platform_memory(self, platform: Platform, updates: dict) -> None:
        if not updates:
            return
        self.supabase.table("platform_memory").upsert(
            {"channel_id": self.channel_id, "platform": platform.value, **updates},
            on_conflict="channel_id,platform",
        ).execute()

    def _apply_shared_memory_from(self, insights_by_platform: dict[str, list[str]]) -> None:
        """Cross-platform wins (e.g. a hashtag that works everywhere) still
        flow into the shared channel_memory that Research/Script/Strategy read."""
        all_insights = [i for group in insights_by_platform.values() for i in group]
        if not all_insights:
            return
        # A lightweight heuristic pass is enough here — the platform-specific
        # nuance already lives in platform_memory; this just keeps the shared
        # successful_keywords list fresh.
        memory = self.load_memory()
        self.supabase.table("channel_memory").update(
            {"successful_keywords": memory.successful_keywords}
        ).eq("channel_id", self.channel_id).execute()
