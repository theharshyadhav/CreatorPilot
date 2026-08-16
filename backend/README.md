# CreatorPilot — Backend

FastAPI service that runs the nine autonomous agents behind CreatorPilot's
**Autonomous AI Creator Platform**: research once, create once, adapt and
publish everywhere. Orchestrated by Celery + Redis, persisted in Supabase.

## Architecture

```
app/
  agents/
    research_agent.py             Scans Reddit, Google Trends, NewsAPI, channel history
    strategy_agent.py             Ranks ideas, selects one topic
    script_agent.py                Writes ONE Master Content asset: long/medium/short/hook-only tiers
    platform_optimization_agent.py Adapts Master Content into a ContentVariant per target format
                                    (caption, hashtags, CTA, pacing, duration, aspect ratio)
    thumbnail_agent.py            Generates & ranks cover concepts (YouTube thumbnail + static covers)
    production_agent.py           Renders one variant at a time, at its correct aspect ratio
    platform_engine_agent.py      Publishes a variant via the right platform adapter
    analytics_agent.py            Pulls metrics from every connected platform's adapter
    learning_agent.py             Learns independently PER PLATFORM, writes to platform_memory

  services/
    gemini_service.py             Gemini 2.5 Flash — scripts, platform adaptation, learning insights
    flux_service.py               FLUX Schnell — thumbnails & scene images
    youtube_service.py            YouTube Data API + Analytics API (low-level)
    instagram_service.py          Instagram Graph API — Reels/Feed/Carousel (low-level)
    tiktok_service.py             TikTok Content Posting API (low-level)
    platforms/                    The Platform Engine's adapter layer:
      base_adapter.py               Common interface: publish(), get_analytics(), posting_requirements()
      youtube_adapter.py            Wraps youtube_service.py
      instagram_adapter.py          Wraps instagram_service.py, routes by format (Reel/Feed/Carousel)
      tiktok_adapter.py             Wraps tiktok_service.py

  api/routes/                     agents.py, channels.py, platforms.py, calendar.py, oauth.py
  tasks/pipeline_tasks.py         Celery workflow — see "How Autopilot runs" below
  core/                           Settings (env vars) + APScheduler (Autopilot cron cadence)
  models/schemas.py               Pydantic schemas shared by routes, tasks, and agents

supabase/schema.sql                Full Postgres schema incl. Channel Memory, Platform Memory, RLS
```

## The content model

CreatorPilot never generates a single video. It generates one **Master
Content** asset (`master_content` table — long/medium/short/hook-only script
tiers written once), then the **Platform Optimization Agent** fans that out
into one **Content Variant** per target format (`content_variants` table —
`youtube_long`, `youtube_short`, `instagram_reel`, `instagram_feed`,
`instagram_carousel`, `tiktok_video`), each with its own caption, hashtags,
CTA, pacing, and aspect ratio. Production and the Platform Engine then
operate per-variant, in parallel.

## The Platform Engine

The Platform Engine (`app/agents/platform_engine_agent.py`) replaces what
used to be a single YouTube-only Publisher Agent. It holds one adapter per
network in `ADAPTERS`:

```python
ADAPTERS: dict[Platform, PlatformAdapter] = {
    Platform.youtube: YouTubeAdapter(),
    Platform.instagram: InstagramAdapter(),
    Platform.tiktok: TikTokAdapter(),
}
```

Adding LinkedIn, X, or Facebook is one new file implementing `PlatformAdapter`
(`publish()`, `get_analytics()`, `posting_requirements()`) plus one line in
`ADAPTERS` — nothing else in the product needs to change.

## Setup

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in real credentials — see below
```

| Variable | Where to get it |
|---|---|
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase project → Settings → API |
| `GEMINI_API_KEY` | https://aistudio.google.com/app/apikey |
| `FLUX_API_KEY` | https://api.bfl.ml |
| `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` | Google Cloud Console — enable "YouTube Data API v3" + "YouTube Analytics API" |
| `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET` | Facebook Developers — app needs `instagram_content_publish` |
| `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET` | TikTok for Developers — Content Posting API |
| `KOKORO_TTS_URL` | Point at a self-hosted Kokoro TTS instance |
| `REDDIT_CLIENT_ID/SECRET`, `NEWSAPI_KEY` | Optional — Research Agent degrades gracefully without them |

Push the schema, then run everything (3 processes):

```bash
supabase db push          # or paste supabase/schema.sql into the SQL editor
redis-server
uvicorn main:app --reload --port 8000
celery -A celery_app worker --loglevel=info
```

## How Autopilot runs

`run_channel_cycle()` in `app/tasks/pipeline_tasks.py` chains the linear
part of the loop, then hands off to a **dynamic fan-out**:

```
research → strategy → script (Master Content) → thumbnails → platform_optimization
                                                                     │
                                              (N content variants, one per format)
                                                                     ▼
                                     ┌─────────────── group (parallel) ───────────────┐
                                     │  produce_and_publish_variant  ×N (per format)   │
                                     └──────────────────────┬───────────────────────────┘
                                                             ▼
                                                        fan_in_results
```

The number of variants isn't known until Platform Optimization runs, so
`dispatch_variants_task` uses Celery's `self.replace()` pattern to build the
`group`/`chord` at runtime — the standard approach for data-dependent
parallelism in Celery. This means a slow-rendering YouTube Short never
blocks the Instagram Reel or TikTok cut of the same topic from publishing on
time.

- **Copilot Mode** calls each agent one at a time via `app/api/routes/agents.py`,
  showing an approval UI between steps (including which formats to target —
  the frontend's Content Studio lets the creator pick).
- **Autopilot Mode** runs the full chain above on cron, via APScheduler
  (`app/core/scheduler.py`) reading each channel's `cron_schedule`.
- **Growth Mode** — not wired as a distinct task yet; the extension point is
  a `growth_tasks.py` that calls `AnalyticsAgent` + `LearningAgent` per
  platform on a cadence, then re-runs `ThumbnailAgent`/`PlatformOptimizationAgent`
  against existing published content instead of `PlatformEngineAgent` against
  new content.

## Extending to a new platform

1. Add the platform to the `Platform` enum in `app/models/schemas.py`.
2. Write `app/services/{platform}_service.py` (low-level API calls) and
   `app/services/platforms/{platform}_adapter.py` (implements `PlatformAdapter`).
3. Register it in `ADAPTERS` in `platform_engine_agent.py`.
4. Add its formats to `PlatformFormat`, `FORMAT_PLATFORM`, and `FORMAT_ASPECT`
   in `schemas.py`, and to the `platform`/`format` check constraints in
   `schema.sql`.
5. Add an OAuth flow in `app/api/routes/oauth.py` following the
   Instagram/TikTok pattern already there.

Nothing in Research, Strategy, Script, Production, Analytics, or Learning
needs to change — they're all written against the platform-agnostic
`Platform`/`PlatformFormat` types.
