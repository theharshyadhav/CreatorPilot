"""
Celery app instance. Run a worker with:
    celery -A celery_app worker --loglevel=info
Run the beat scheduler (for Autopilot cadence) with:
    celery -A celery_app beat --loglevel=info
"""
from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "creatorpilot",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
    include=["app.tasks.pipeline_tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
)
