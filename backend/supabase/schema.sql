-- CreatorPilot Supabase schema — Autonomous AI Creator Platform
-- Run via: supabase db push   (or paste into the SQL editor)

create extension if not exists "uuid-ossp";

-- ============================================================
-- Channels (a creator's brand/workspace — publishes to multiple platforms)
-- ============================================================
create table if not exists channels (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  niche text not null,
  audience text not null,
  posting_frequency text not null default '3x per week',
  video_length text not null default '8-12 min',
  tone text not null,
  language text not null default 'English',
  art_style text not null,
  voice text not null,
  thumbnail_style text not null,
  goals text,
  mode text not null default 'copilot' check (mode in ('copilot', 'autopilot', 'growth')),
  cron_schedule text default '0 9 * * 1,3,5', -- Mon/Wed/Fri 9am UTC, used by Autopilot
  current_topic_id uuid,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Channel Memory — the shared, cross-platform context every agent reads first
-- ============================================================
create table if not exists channel_memory (
  channel_id uuid primary key references channels(id) on delete cascade,
  brand_voice text not null default '',
  target_audience text not null default '',
  successful_hooks text[] not null default '{}',
  failed_hooks text[] not null default '{}',
  previous_topics text[] not null default '{}',
  thumbnail_style text not null default '',
  upload_schedule text not null default '',
  avg_ctr numeric not null default 0,
  avg_retention numeric not null default 0,
  successful_keywords text[] not null default '{}',
  goals text default '',
  updated_at timestamptz not null default now()
);

-- ============================================================
-- Platform connections — one row per (channel, platform). The Platform
-- Engine's adapters read this table at publish time.
-- ============================================================
create table if not exists platform_connections (
  channel_id uuid not null references channels(id) on delete cascade,
  platform text not null check (platform in ('youtube', 'instagram', 'tiktok')),
  connected boolean not null default false,
  handle text,
  access_token text,
  refresh_token text,
  default_hashtags text[] not null default '{}',
  posting_times text[] not null default '{}',
  auto_post boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (channel_id, platform)
);

-- ============================================================
-- Platform Memory — the Learning Agent's per-platform findings. Separate
-- from channel_memory because what works genuinely differs per network.
-- ============================================================
create table if not exists platform_memory (
  channel_id uuid not null references channels(id) on delete cascade,
  platform text not null check (platform in ('youtube', 'instagram', 'tiktok')),
  best_format_length_seconds numeric,
  best_hashtags text[] not null default '{}',
  best_posting_times text[] not null default '{}',
  best_hook_style text default '',
  trending_audio_notes text default '',
  avg_engagement_rate numeric not null default 0,
  avg_ctr numeric not null default 0,
  avg_retention numeric not null default 0,
  updated_at timestamptz not null default now(),
  primary key (channel_id, platform)
);

-- ============================================================
-- Research
-- ============================================================
create table if not exists trend_ideas (
  id text primary key,
  channel_id uuid not null references channels(id) on delete cascade,
  title text not null,
  source text not null check (source in ('reddit', 'google_trends', 'news', 'channel_history')),
  opportunity_score numeric not null default 0,
  search_demand numeric not null default 0,
  competition numeric not null default 0,
  freshness_hours numeric not null default 0,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists trend_ideas_channel_idx on trend_ideas(channel_id);

-- ============================================================
-- Master Content — one research topic's script, written once, in tiers.
-- Every platform variant below derives from this row.
-- ============================================================
create table if not exists master_content (
  id uuid primary key default uuid_generate_v4(),
  channel_id uuid not null references channels(id) on delete cascade,
  topic_id text references trend_ideas(id),
  title text not null,
  long_script text not null,
  medium_script text not null,
  short_script text not null,
  hook_only text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists master_content_channel_idx on master_content(channel_id);

-- ============================================================
-- Content Variants — one platform-specific adaptation of a Master Content
-- asset, produced by the Platform Optimization Agent.
-- ============================================================
create table if not exists content_variants (
  id uuid primary key default uuid_generate_v4(),
  master_content_id uuid not null references master_content(id) on delete cascade,
  format text not null check (format in
    ('youtube_long', 'youtube_short', 'instagram_reel', 'instagram_feed', 'instagram_carousel', 'tiktok_video')),
  caption text not null default '',
  hashtags text[] not null default '{}',
  cta text default '',
  duration_seconds numeric not null default 0,
  pacing_notes text default '',
  aspect_ratio text not null default '16:9' check (aspect_ratio in ('16:9', '9:16', '1:1')),
  status text not null default 'idle' check (status in
    ('idle','queued','running','done','error','awaiting_approval')),
  predicted_engagement numeric not null default 0,
  rendered_media_path text,
  external_post_id text,
  created_at timestamptz not null default now()
);
create index if not exists content_variants_master_idx on content_variants(master_content_id);

-- ============================================================
-- Thumbnails / cover concepts — used as the YouTube thumbnail and as the
-- cover frame for static formats (Instagram Feed / Carousel).
-- ============================================================
create table if not exists thumbnails (
  id uuid primary key default uuid_generate_v4(),
  master_content_id uuid not null references master_content(id) on delete cascade,
  image_url text,
  concept text not null,
  predicted_ctr numeric not null default 0,
  selected boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Scheduled / published content — one row per platform post, not per video
-- ============================================================
create table if not exists scheduled_content (
  id uuid primary key default uuid_generate_v4(),
  channel_id uuid not null references channels(id) on delete cascade,
  variant_id uuid references content_variants(id),
  platform text not null check (platform in ('youtube', 'instagram', 'tiktok')),
  format text not null,
  title text not null,
  scheduled_at timestamptz not null,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  external_post_id text,
  created_at timestamptz not null default now()
);
create index if not exists scheduled_content_channel_idx on scheduled_content(channel_id);

-- ============================================================
-- Analytics snapshots — one row per channel per platform per day
-- ============================================================
create table if not exists analytics_snapshots (
  channel_id uuid not null references channels(id) on delete cascade,
  platform text not null check (platform in ('youtube', 'instagram', 'tiktok')),
  date date not null,
  views integer not null default 0,
  followers_delta integer not null default 0,
  likes integer not null default 0,
  comments integer not null default 0,
  ctr numeric not null default 0,
  retention numeric not null default 0,
  watch_time_minutes numeric not null default 0,
  engagement_rate numeric not null default 0,
  primary key (channel_id, platform, date)
);

-- ============================================================
-- Live agent status — powers the frontend's 9-node pipeline rail
-- ============================================================
create table if not exists agent_runs (
  channel_id uuid not null references channels(id) on delete cascade,
  agent_key text not null check (agent_key in
    ('research','strategy','script','platform_optimization','thumbnail',
     'production','platform_engine','analytics','learning')),
  status text not null default 'idle' check (status in
    ('idle','queued','running','done','error','awaiting_approval')),
  detail text default '',
  progress integer default 0,
  updated_at timestamptz not null default now(),
  primary key (channel_id, agent_key)
);

-- ============================================================
-- Row Level Security — each owner only sees their own channels
-- ============================================================
alter table channels enable row level security;
alter table channel_memory enable row level security;
alter table platform_connections enable row level security;
alter table platform_memory enable row level security;
alter table trend_ideas enable row level security;
alter table master_content enable row level security;
alter table content_variants enable row level security;
alter table thumbnails enable row level security;
alter table scheduled_content enable row level security;
alter table analytics_snapshots enable row level security;
alter table agent_runs enable row level security;

create policy "owners manage their channels" on channels
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "owners manage their channel memory" on channel_memory
  for all using (exists (select 1 from channels c where c.id = channel_id and c.owner_id = auth.uid()));

create policy "owners manage their platform connections" on platform_connections
  for all using (exists (select 1 from channels c where c.id = channel_id and c.owner_id = auth.uid()));

create policy "owners manage their platform memory" on platform_memory
  for all using (exists (select 1 from channels c where c.id = channel_id and c.owner_id = auth.uid()));

create policy "owners manage their trend ideas" on trend_ideas
  for all using (exists (select 1 from channels c where c.id = channel_id and c.owner_id = auth.uid()));

create policy "owners manage their master content" on master_content
  for all using (exists (select 1 from channels c where c.id = channel_id and c.owner_id = auth.uid()));

create policy "owners manage their content variants" on content_variants
  for all using (exists (
    select 1 from master_content m join channels c on c.id = m.channel_id
    where m.id = master_content_id and c.owner_id = auth.uid()
  ));

create policy "owners manage their thumbnails" on thumbnails
  for all using (exists (
    select 1 from master_content m join channels c on c.id = m.channel_id
    where m.id = master_content_id and c.owner_id = auth.uid()
  ));

create policy "owners manage their scheduled content" on scheduled_content
  for all using (exists (select 1 from channels c where c.id = channel_id and c.owner_id = auth.uid()));

create policy "owners manage their analytics" on analytics_snapshots
  for all using (exists (select 1 from channels c where c.id = channel_id and c.owner_id = auth.uid()));

create policy "owners view their agent runs" on agent_runs
  for all using (exists (select 1 from channels c where c.id = channel_id and c.owner_id = auth.uid()));

-- Note: the backend uses the SUPABASE_SERVICE_ROLE_KEY, which bypasses RLS —
-- these policies protect direct client-side reads if the frontend ever
-- queries Supabase directly instead of going through the FastAPI backend.
