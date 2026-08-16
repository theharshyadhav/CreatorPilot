# CreatorPilot — Frontend

An Autonomous AI Creator Platform. Not a video generator — an AI employee
that researches once, creates once, and publishes everywhere: research →
strategy → script → platform optimization → visuals → production → platform
engine → analytics → learning, across YouTube, Instagram, and TikTok, on
repeat.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn/ui-style
components · Framer Motion · Zustand · Recharts · cmdk

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Every page is fully interactive out of the box —
no API keys required — because the app talks to a **mock agent layer**
(`lib/services/agents.ts`) that simulates the real backend's latency and
responses using realistic seed data from `lib/mock-data.ts`.

## Pages

| Route | What it does |
|---|---|
| `/` | Marketing landing page |
| `/dashboard` | Live 9-agent pipeline rail, content pipeline cards, trend alerts |
| `/channels/new` | 5-step wizard — identity, target platforms, audience, style, goals |
| `/research` | Trending topics scored by opportunity, demand, competition |
| `/content-studio` | Master script tiers (long/medium/short/hook-only), per-platform variant generation, visuals |
| `/production` | Per-platform render jobs at the correct aspect ratio (16:9 / 9:16 / 1:1) |
| `/platforms` | Connect YouTube, Instagram, TikTok — hashtags, posting times, auto-post |
| `/calendar` | Drag-and-drop multi-platform calendar with per-platform filters |
| `/analytics` | Cross-platform aggregate + per-platform tabs, Learning Agent insights |
| `/settings` | AI behavior, brand voice, API keys, notifications |

Press **⌘K / Ctrl+K** anywhere to open the command palette. Switch between
**Copilot / Autopilot / Growth** mode from the top bar.

## The content model

CreatorPilot never generates a single video — it generates one **Master
Content** asset (`MasterContent` in `lib/types.ts`: long/medium/short/hook-only
script tiers, written once), then the Platform Optimization Agent fans that
out into one **Content Variant** per target format (`ContentVariant`) —
`youtube_long`, `youtube_short`, `instagram_reel`, `instagram_feed`,
`instagram_carousel`, `tiktok_video` — each with its own caption, hashtags,
CTA, pacing, and aspect ratio. This is what Content Studio and Production
are built around.

## Connecting the real backend

Every UI interaction goes through `lib/services/agents.ts`. Each exported
function's body currently resolves against local mock data — swap the body
for a `fetch()` call to the FastAPI backend (see the sibling
`creatorpilot-backend` project, whose Platform Engine implements one adapter
per platform) and nothing upstream needs to change, since the function
signatures already match the backend's Pydantic response models. Set
`NEXT_PUBLIC_API_URL` in `.env.local` once you do.

## Design system

Dark graphite base (`#0A0B0E`) with a dual accent: **indigo** for the AI/agent
layer, **gold** for the creator/visual layer — see `tailwind.config.ts` for
the full token set (`bg`, `surface`, `ink`, `gold`, `indigo`, `teal`,
`danger`). Platform identity uses a third, per-platform color from
`PLATFORM_META` in `lib/types.ts` (YouTube red, Instagram gold, TikTok teal),
applied consistently via `components/platforms/platform-badges.tsx`. The
signature visual is the 9-node **agent pipeline rail**
(`components/dashboard/pipeline-rail.tsx`), used on the landing page and
dashboard — it now includes the Platform Optimization Agent and the
Platform Engine (which replaced the old single-purpose Publisher Agent).
