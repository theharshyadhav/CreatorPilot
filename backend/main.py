"""
CreatorPilot backend entrypoint.

    uvicorn main:app --reload --port 8000

Requires Redis running locally for Celery + APScheduler-backed Autopilot:
    redis-server
    celery -A celery_app worker --loglevel=info
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.scheduler import scheduler, sync_autopilot_jobs
from app.api.routes import channels, agents, calendar, oauth, platforms


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler.start()
    try:
        sync_autopilot_jobs()
    except Exception:
        # Supabase not configured yet in local dev — safe to skip on boot.
        pass
    yield
    scheduler.shutdown()


app = FastAPI(title="CreatorPilot API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(channels.router, prefix=settings.api_prefix)
app.include_router(agents.router, prefix=settings.api_prefix)
app.include_router(calendar.router, prefix=settings.api_prefix)
app.include_router(oauth.router, prefix=settings.api_prefix)
app.include_router(platforms.router, prefix=settings.api_prefix)


@app.get("/health")
def health():
    return {"status": "ok"}
