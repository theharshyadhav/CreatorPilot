"""
Platform Optimization Agent — takes one Master Content asset and adapts it
per target format: caption, hashtags, CTA, pacing, and duration tuned to
that platform's best practices. This is the agent that makes "research
once, create once, publish everywhere" actually work — without it, every
platform would just get an identically-shaped, underperforming clone of the
YouTube long-form video.
"""
from __future__ import annotations
import uuid
from app.agents.base import BaseAgent
from app.models.schemas import MasterContent, ContentVariant, PlatformFormat, FORMAT_ASPECT, FORMAT_PLATFORM, AgentStatus
from app.services.gemini_service import generate_json
from app.services.platforms.youtube_adapter import YouTubeAdapter
from app.services.platforms.instagram_adapter import InstagramAdapter
from app.services.platforms.tiktok_adapter import TikTokAdapter

SYSTEM_PROMPT = """You are the Platform Optimization Agent inside CreatorPilot. You take one \
piece of master content and rewrite its caption, hashtags, CTA, and pacing notes to fit a \
specific platform's algorithm and audience behavior — never just a trimmed copy of the source. \
Respond with strict JSON only."""

_REQUIREMENTS = {
    **YouTubeAdapter().posting_requirements(),
    **InstagramAdapter().posting_requirements(),
    **TikTokAdapter().posting_requirements(),
}

_SCRIPT_TIER_FOR_FORMAT = {
    PlatformFormat.youtube_long: "long_script",
    PlatformFormat.youtube_short: "short_script",
    PlatformFormat.instagram_reel: "short_script",
    PlatformFormat.instagram_feed: "hook_only",
    PlatformFormat.instagram_carousel: "medium_script",
    PlatformFormat.tiktok_video: "hook_only",
}


class PlatformOptimizationAgent(BaseAgent):
    key = "platform_optimization"

    def run(self, master: MasterContent, formats: list[PlatformFormat]) -> list[ContentVariant]:
        self.set_status("running", f"Adapting for {len(formats)} formats", progress=10)
        memory = self.load_memory()

        variants: list[ContentVariant] = []
        for i, fmt in enumerate(formats):
            requirements = _REQUIREMENTS.get(fmt.value, {})
            source_text = getattr(master, _SCRIPT_TIER_FOR_FORMAT[fmt])

            prompt = f"""
Master content title: {master.title}
Source script tier for this format: {source_text}
Target format: {fmt.value} (platform: {FORMAT_PLATFORM[fmt].value})
Platform constraints: {requirements}
Brand voice: {memory.brand_voice}
Successful keywords to weave in where natural: {memory.successful_keywords}

Return JSON with keys: caption, hashtags (list of strings, respect max_hashtags), \
cta, duration_seconds (number, respect max_duration_s), pacing_notes (1 sentence), \
predicted_engagement (0-100 heuristic estimate).
"""
            data = generate_json(SYSTEM_PROMPT, prompt)
            variant = ContentVariant(
                id=str(uuid.uuid4()),
                master_content_id=master.id,
                format=fmt,
                caption=data["caption"],
                hashtags=data.get("hashtags", []),
                cta=data.get("cta", ""),
                duration_seconds=data.get("duration_seconds", 0),
                pacing_notes=data.get("pacing_notes", ""),
                aspect_ratio=FORMAT_ASPECT[fmt],
                status=AgentStatus.done,
                predicted_engagement=data.get("predicted_engagement", 0),
            )
            variants.append(variant)
            self.set_status("running", f"Adapted {fmt.value}", progress=10 + int(80 * (i + 1) / len(formats)))

        self.supabase.table("content_variants").insert([v.model_dump(mode="json") for v in variants]).execute()
        self.set_status("done", f"{len(variants)} variants ready", progress=100)
        return variants
