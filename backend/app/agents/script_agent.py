"""
Script Agent — the primary Gemini consumer for writing. Turns one selected
topic into a Master Content asset: one long-form script plus medium, short,
and hook-only tiers the Content Transformation Engine derives from it. The
Platform Optimization Agent adapts these tiers per platform downstream —
this agent's only job is writing well, once, grounded in Channel Memory.
"""
from __future__ import annotations
import uuid
from app.agents.base import BaseAgent
from app.models.schemas import MasterContent, TrendIdea
from app.services.gemini_service import generate_json

SYSTEM_PROMPT = """You are the Script Agent inside CreatorPilot, an autonomous AI creator \
platform. You write content that sounds like a specific creator, not a generic AI. Always \
honor the channel's brand voice, avoid hooks that have failed before, and prefer patterns \
from hooks that have succeeded before. You write ONE master narrative and then intelligently \
rewrite — not simply trim — it into shorter tiers, each a complete, standalone piece on its \
own. Respond with strict JSON only, matching the requested schema exactly."""

RESPONSE_SCHEMA_HINT = """Return JSON with keys:
- title: string
- long_script: the full long-form narrative (hook, body, CTA woven in), 600-1000 words
- medium_script: a standalone 100-150 word rewrite covering the core insight, not a trimmed long_script
- short_script: a standalone 40-60 word rewrite, punchy, for short-form video
- hook_only: a single 1-2 sentence hook, strong enough to stand alone as a teaser
- tags: list of 5-8 SEO tags"""


class ScriptAgent(BaseAgent):
    key = "script"

    def run(self, topic: TrendIdea) -> MasterContent:
        self.set_status("running", "Drafting master content with Gemini", progress=20)
        memory = self.load_memory()

        prompt = f"""
Topic: {topic.title}
Channel niche: {memory.target_audience}
Brand voice: {memory.brand_voice}
Hooks that worked before (mimic the pattern, not the words): {memory.successful_hooks}
Hooks that failed before (avoid this pattern): {memory.failed_hooks}
Successful keywords to weave in naturally: {memory.successful_keywords}

{RESPONSE_SCHEMA_HINT}
"""
        self.set_status("running", "Generating long/medium/short/hook tiers", progress=55)
        data = generate_json(SYSTEM_PROMPT, prompt)

        master = MasterContent(
            id=str(uuid.uuid4()),
            channel_id=self.channel_id,
            topic_id=topic.id,
            title=data["title"],
            long_script=data["long_script"],
            medium_script=data["medium_script"],
            short_script=data["short_script"],
            hook_only=data["hook_only"],
            tags=data.get("tags", []),
        )

        self.supabase.table("master_content").insert(master.model_dump(mode="json")).execute()
        self.set_status("awaiting_approval", "Master content ready for platform adaptation", progress=100)
        return master

    def regenerate_tier(self, master: MasterContent, tier: str) -> MasterContent:
        """tier is one of: long_script, medium_script, short_script, hook_only"""
        memory = self.load_memory()
        current = getattr(master, tier)
        prompt = f"""Rewrite ONLY the {tier} tier for "{master.title}". Brand voice: \
{memory.brand_voice}. Current draft to improve on:\n{current}\n\nReturn JSON: {{"content": "..."}}"""
        data = generate_json(SYSTEM_PROMPT, prompt)
        setattr(master, tier, data["content"])
        self.supabase.table("master_content").update({tier: data["content"]}).eq("id", master.id).execute()
        return master
