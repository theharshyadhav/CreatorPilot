# CreatorPilot

**An Autonomous AI Creator Platform — not a video generator, an AI employee
that researches once, creates once, and publishes everywhere.**

CreatorPilot manages a creator's presence across YouTube, Instagram, and
TikTok from one dashboard: it researches trends, writes one master script,
adapts it per platform, generates thumbnails, renders every aspect ratio,
publishes, reads the analytics, and learns — independently, per platform —
before doing it again.

🔗 **Live demo:** _[add your deployed Vercel URL here]_
🎥 **Demo video:** _[add your 2–3 min Loom/YouTube link here]_

---

## The problem

Creators who want to be on YouTube, Instagram, and TikTok today either:
- Manually re-cut and re-caption the same idea three times, or
- Use AI tools that generate *one* video and stop — leaving research,
  platform adaptation, scheduling, and performance learning entirely manual.

Nobody has an AI that runs the *whole loop*, across every platform, on repeat.

## The solution

One research topic becomes one **Master Content** asset (long, medium,
short, and hook-only script tiers, written once) — a **Platform
Optimization Agent** then adapts that into a caption/hashtags/CTA/pacing/
aspect-ratio-correct variant for each platform, and a **Platform Engine**
(one adapter per network) publishes all of them in parallel.

```mermaid
flowchart LR
    R[Research] --> S[Strategy] --> Sc[Script<br/><i>Master Content</i>]
    Sc --> PO[Platform<br/>Optimization]
    PO --> V1[YouTube<br/>variant]
    PO --> V2[Instagram<br/>variant]
    PO --> V3[TikTok<br/>variant]
    V1 --> P1[Production] --> PE1[Platform Engine<br/>YouTube Adapter]
    V2 --> P2[Production] --> PE2[Platform Engine<br/>Instagram Adapter]
    V3 --> P3[Production] --> PE3[Platform Engine<br/>TikTok Adapter]
    PE1 & PE2 & PE3 --> A[Analytics] --> L[Learning<br/><i>per platform</i>] -.-> R
```

## Screenshots

_[Add 3–5 screenshots or a GIF here — Dashboard pipeline rail, Content
Studio, Platforms page make the strongest impression.]_

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Zustand, Recharts |
| Backend | FastAPI, Celery + Redis, APScheduler |
| Database | Supabase (Postgres + Auth + Storage) |
| AI | Gemini 2.5 Flash (script + platform adaptation + learning), FLUX Schnell (visuals), Kokoro TTS, Whisper |
| Platform APIs | YouTube Data/Analytics API, Instagram Graph API, TikTok Content Posting API |

## Repo structure

```
frontend/   Next.js app — fully interactive on mock data, no keys needed
backend/    FastAPI + Celery — real agent implementations, needs API keys to run live
```

Each folder has its own README with full setup instructions.

## Quickstart (frontend — this is what the live demo runs)

```bash
cd frontend
npm install
npm run dev
```

No environment variables required — every page runs against a mock agent
layer (`frontend/lib/services/agents.ts`) that mirrors the real backend's
response shapes exactly, so wiring it up later is a drop-in swap.

## Quickstart (backend)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # add your own Gemini/FLUX/YouTube/Instagram/TikTok/Supabase keys
uvicorn main:app --reload --port 8000
```

## What's real vs. what's mocked — being upfront

Given the scope of "manage three platforms with nine AI agents," we made a
deliberate call on where to spend hackathon hours:

- ✅ **Frontend**: 100% real, fully interactive, deployed. Every flow —
  research, script generation, platform adaptation, production, scheduling,
  analytics — is clickable end to end.
- ✅ **Backend architecture**: real, production-shaped code for all 9 agents,
  the platform adapter layer (YouTube/Instagram/TikTok), the Celery
  fan-out/fan-in render+publish pipeline, and the full Postgres schema.
- 🔧 **Backend runtime**: not deployed live, because doing so honestly
  requires provisioning 5 separate external services with real credentials
  (Gemini, FLUX, YouTube OAuth, Instagram OAuth, TikTok OAuth) — not
  something we felt was reasonable to fake for judging. The code is real;
  point it at your own keys and it runs.

## What's next

- Wire the frontend to the live backend (`NEXT_PUBLIC_API_URL`)
- Growth Mode's dedicated task chain (re-optimize + re-thumbnail existing
  published content instead of publishing new content)
- LinkedIn, X, and Facebook adapters (the `PlatformAdapter` interface makes
  each a single new file)

## Team

_[names / roles]_
