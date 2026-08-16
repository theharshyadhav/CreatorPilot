"""
The Autopilot loop, expressed as a Celery workflow: research -> strategy ->
script (Master Content) -> visuals -> Platform Optimization (fans out into N
content variants) -> production + publish, rendered in parallel per variant
via a dynamic Celery chord. APScheduler (see app/core/scheduler.py) fires
`run_channel_cycle` on each channel's configured posting cadence; Copilot
Mode calls the same agents individually from the API routes instead and
pauses between steps for human approval.
"""
from celery import chain, group, chord
from celery_app import celery_app
from app.agents.research_agent import ResearchAgent
from app.agents.strategy_agent import StrategyAgent
from app.agents.script_agent import ScriptAgent
from app.agents.platform_optimization_agent import PlatformOptimizationAgent
from app.agents.thumbnail_agent import ThumbnailAgent
from app.agents.production_agent import ProductionAgent
from app.agents.platform_engine_agent import PlatformEngineAgent
from app.models.schemas import TrendIdea, MasterContent, ContentVariant, PlatformFormat

DEFAULT_FORMATS = [
    PlatformFormat.youtube_long,
    PlatformFormat.youtube_short,
    PlatformFormat.instagram_reel,
    PlatformFormat.tiktok_video,
]

_SCRIPT_TIER_FOR_FORMAT = {
    PlatformFormat.youtube_long: "long_script",
    PlatformFormat.youtube_short: "short_script",
    PlatformFormat.instagram_reel: "short_script",
    PlatformFormat.instagram_feed: "hook_only",
    PlatformFormat.instagram_carousel: "medium_script",
    PlatformFormat.tiktok_video: "hook_only",
}


@celery_app.task(name="tasks.research")
def research_task(channel_id: str) -> list[dict]:
    ideas = ResearchAgent(channel_id).run()
    return [i.model_dump() for i in ideas]


@celery_app.task(name="tasks.strategy")
def strategy_task(ideas_raw: list[dict], channel_id: str) -> dict:
    ideas = [TrendIdea(**i) for i in ideas_raw]
    selected = StrategyAgent(channel_id).run(ideas)
    return selected.model_dump()


@celery_app.task(name="tasks.script")
def script_task(topic_raw: dict, channel_id: str) -> dict:
    topic = TrendIdea(**topic_raw)
    master = ScriptAgent(channel_id).run(topic)
    return master.model_dump(mode="json")


@celery_app.task(name="tasks.thumbnails")
def thumbnails_task(master_raw: dict, channel_id: str) -> dict:
    master = MasterContent(**master_raw)
    concepts = ThumbnailAgent(channel_id).run(master)
    return {"master": master_raw, "thumbnails": [c.model_dump() for c in concepts]}


@celery_app.task(name="tasks.platform_optimization")
def platform_optimization_task(payload: dict, channel_id: str, formats: list[str] | None = None) -> dict:
    master = MasterContent(**payload["master"])
    target_formats = [PlatformFormat(f) for f in formats] if formats else DEFAULT_FORMATS
    variants = PlatformOptimizationAgent(channel_id).run(master, target_formats)
    payload["variants"] = [v.model_dump(mode="json") for v in variants]
    return payload


@celery_app.task(name="tasks.produce_and_publish_variant")
def produce_and_publish_variant(variant_raw: dict, master_raw: dict, channel_id: str, privacy_status: str) -> dict:
    """One variant's full render -> publish path. A whole group of these runs
    in parallel — one YouTube Short rendering slowly never blocks the
    Instagram Reel or TikTok cut from going out on time."""
    variant = ContentVariant(**variant_raw)
    master = MasterContent(**master_raw)

    script_text = getattr(master, _SCRIPT_TIER_FOR_FORMAT[variant.format])
    media_path = ProductionAgent(channel_id).run(variant, script_text)

    external_id = PlatformEngineAgent(channel_id).publish_variant(variant, media_path)
    return {"variant_id": variant.id, "format": variant.format.value, "external_id": external_id}


@celery_app.task(name="tasks.fan_in_results")
def fan_in_results(results: list[dict]) -> list[dict]:
    """Chord callback — collects every parallel render+publish result once
    all platforms have finished, for logging and the completion notification."""
    return results


@celery_app.task(name="tasks.dispatch_variants", bind=True)
def dispatch_variants_task(self, payload: dict, channel_id: str, privacy_status: str):
    """Bridges the linear chain into a dynamic fan-out: the exact number of
    variants isn't known until Platform Optimization runs, so this task
    builds the group/chord at runtime and replaces itself with it — Celery's
    supported pattern for data-dependent parallelism."""
    variant_tasks = group(
        produce_and_publish_variant.s(v, payload["master"], channel_id, privacy_status)
        for v in payload["variants"]
    )
    return self.replace(chord(variant_tasks, fan_in_results.s()))


def run_channel_cycle(channel_id: str, privacy_status: str = "public", formats: list[str] | None = None):
    """Kicks off the full Autopilot loop for one channel: research all the
    way through every target platform's publish, rendering and publishing
    in parallel once Platform Optimization has produced the variant list."""
    workflow = chain(
        research_task.s(channel_id),
        strategy_task.s(channel_id),
        script_task.s(channel_id),
        thumbnails_task.s(channel_id),
        platform_optimization_task.s(channel_id, formats),
        dispatch_variants_task.s(channel_id, privacy_status),
    )
    return workflow.apply_async()
