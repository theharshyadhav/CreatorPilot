"""
APScheduler drives *when* Autopilot Mode fires a channel cycle (e.g. "3x per
week, 9am PT"). Celery drives *how* that cycle actually runs. Started once
from main.py's lifespan handler.
"""
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from app.db.supabase_client import get_supabase
from app.tasks.pipeline_tasks import run_channel_cycle

scheduler = AsyncIOScheduler(timezone="UTC")


def sync_autopilot_jobs() -> None:
    """Re-reads every channel's posting_frequency/mode and (re)schedules its cron job.
    Call this on startup and whenever a channel's settings change."""
    scheduler.remove_all_jobs()
    supabase = get_supabase()
    channels = supabase.table("channels").select("id, cron_schedule, mode").eq("mode", "autopilot").execute()

    for ch in channels.data or []:
        scheduler.add_job(
            run_channel_cycle,
            trigger=CronTrigger.from_crontab(ch["cron_schedule"]),  # e.g. "0 9 * * 1,3,5"
            args=[ch["id"], "public"],
            id=f"autopilot_{ch['id']}",
            replace_existing=True,
        )
