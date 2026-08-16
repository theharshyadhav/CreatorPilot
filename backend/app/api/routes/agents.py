"""
Each route triggers exactly one agent synchronously and returns its result —
this is what Copilot Mode calls, since every step needs a human approval gate
in between. Autopilot Mode instead uses the Celery workflow in
app/tasks/pipeline_tasks.py, which chains all agents (with production +
publish fanned out per platform) back-to-back.
"""
from fastapi import APIRouter
from app.agents.research_agent import ResearchAgent
from app.agents.strategy_agent import StrategyAgent
from app.agents.script_agent import ScriptAgent
from app.agents.platform_optimization_agent import PlatformOptimizationAgent
from app.agents.thumbnail_agent import ThumbnailAgent
from app.agents.analytics_agent import AnalyticsAgent
from app.agents.learning_agent import LearningAgent
from app.models.schemas import TrendIdea, MasterContent, ContentVariant, PlatformFormat
from app.tasks.pipeline_tasks import produce_and_publish_variant

router = APIRouter(prefix="/agents", tags=["agents"])


@router.post("/{channel_id}/research")
def run_research(channel_id: str):
    return ResearchAgent(channel_id).run()


@router.post("/{channel_id}/strategy")
def run_strategy(channel_id: str, ideas: list[TrendIdea]):
    return StrategyAgent(channel_id).run(ideas)


@router.post("/{channel_id}/script")
def run_script(channel_id: str, topic: TrendIdea):
    """Produces the Master Content asset (long/medium/short/hook-only tiers)."""
    return ScriptAgent(channel_id).run(topic)


@router.post("/{channel_id}/script/{master_id}/regenerate/{tier}")
def regenerate_tier(channel_id: str, master_id: str, tier: str, master: MasterContent):
    return ScriptAgent(channel_id).regenerate_tier(master, tier)


@router.post("/{channel_id}/platform-optimization")
def run_platform_optimization(channel_id: str, master: MasterContent, formats: list[PlatformFormat]):
    """Adapts Master Content into one ContentVariant per requested platform format."""
    return PlatformOptimizationAgent(channel_id).run(master, formats)


@router.post("/{channel_id}/thumbnails")
def run_thumbnails(channel_id: str, master: MasterContent):
    return ThumbnailAgent(channel_id).run(master)


@router.post("/{channel_id}/production-and-publish")
def run_production_and_publish(channel_id: str, variant: ContentVariant, master: MasterContent, privacy_status: str = "public"):
    """Kicks off render + publish for a single content variant as a background
    Celery task — polling status comes from GET /agents/{channel_id}/status."""
    task = produce_and_publish_variant.delay(
        variant.model_dump(mode="json"), master.model_dump(mode="json"), channel_id, privacy_status
    )
    return {"task_id": task.id, "status": "queued"}


@router.post("/{channel_id}/analytics/refresh")
def refresh_analytics(channel_id: str):
    """Pulls fresh metrics from every connected platform's adapter."""
    return AnalyticsAgent(channel_id).run()


@router.get("/{channel_id}/learning/insights")
def get_learning_insights(channel_id: str):
    """Returns insights grouped by platform — Instagram, TikTok, and YouTube
    each learn independently."""
    return LearningAgent(channel_id).run()


@router.get("/{channel_id}/status")
def get_pipeline_status(channel_id: str):
    """Powers the frontend's live agent pipeline rail."""
    from app.db.supabase_client import get_supabase

    supabase = get_supabase()
    rows = supabase.table("agent_runs").select("*").eq("channel_id", channel_id).execute()
    return rows.data
