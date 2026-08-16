import {
  Channel,
  ChannelMemory,
  TrendIdea,
  Script,
  ThumbnailConcept,
  ScheduledVideo,
  AnalyticsPoint,
  Notification,
  AgentState,
  MasterContent,
  ContentVariant,
  PlatformConnection,
  ContentPipelineItem,
  Platform,
} from "./types";

export const mockChannel: Channel = {
  id: "ch_01",
  name: "Deep Focus Lab",
  niche: "Productivity & Deep Work for Developers",
  audience: "Software engineers and indie hackers, 22-38",
  postingFrequency: "3x per week",
  videoLength: "8-12 min",
  tone: "Calm, direct, a little contrarian",
  language: "English",
  artStyle: "Minimal flat illustration, muted palette",
  voice: "Warm male narrator, mid-paced",
  thumbnailStyle: "Bold text overlay, high-contrast face crops",
  goals: "100K subs by Q2, 8% avg CTR, build a course funnel",
  subscribers: 48210,
  avgCtr: 6.8,
  avgRetention: 51,
  growthScore: 78,
  connected: true,
  createdAt: "2025-11-02",
};

export const mockMemory: ChannelMemory = {
  brandVoice: "Calm authority. No hype words. Short sentences. Second person.",
  targetAudience: "Senior ICs and founders who feel busy but unproductive",
  successfulHooks: [
    "\"I deleted every productivity app I owned. Here's what happened.\"",
    "\"Your calendar is lying to you.\"",
    "\"This is why your focus breaks at minute 12, not minute 40.\"",
  ],
  failedHooks: [
    "\"5 tips to be more productive\" (generic, low CTR)",
    "\"Watch this before 2026\" (low retention drop-off at 0:08)",
  ],
  previousTopics: [
    "Timeboxing vs deep work blocks",
    "Why open floor plans kill focus",
    "The real cost of Slack notifications",
    "A monk's schedule, adapted for engineers",
  ],
  thumbnailStyle: "Face + 3-4 bold words, warm/gold key light, dark background",
  uploadSchedule: "Mon / Wed / Fri, 9:00 AM PT",
  avgCtr: 6.8,
  avgRetention: 51,
  successfulKeywords: ["deep work", "focus routine", "developer productivity", "burnout"],
  goals: "100K subs by Q2, 8% avg CTR, build a course funnel",
};

export const mockTrends: TrendIdea[] = [
  {
    id: "t1",
    title: "Why 'monk mode' is quietly ruining developer careers",
    source: "reddit",
    opportunityScore: 91,
    searchDemand: 74,
    competition: 22,
    freshnessHours: 6,
    tags: ["monk mode", "career", "burnout"],
  },
  {
    id: "t2",
    title: "The 90-minute rule every senior engineer uses",
    source: "google_trends",
    opportunityScore: 87,
    searchDemand: 81,
    competition: 35,
    freshnessHours: 18,
    tags: ["ultradian rhythm", "focus", "routine"],
  },
  {
    id: "t3",
    title: "I tracked my focus for 30 days. The data surprised me.",
    source: "channel_history",
    opportunityScore: 83,
    searchDemand: 58,
    competition: 15,
    freshnessHours: 72,
    tags: ["self experiment", "data", "focus"],
  },
  {
    id: "t4",
    title: "Standing desks don't work. Here's what the studies actually say",
    source: "news",
    opportunityScore: 79,
    searchDemand: 66,
    competition: 41,
    freshnessHours: 30,
    tags: ["ergonomics", "health", "myth busting"],
  },
  {
    id: "t5",
    title: "The Japanese concept that fixed my procrastination",
    source: "reddit",
    opportunityScore: 76,
    searchDemand: 62,
    competition: 28,
    freshnessHours: 12,
    tags: ["kaizen", "habits", "procrastination"],
  },
  {
    id: "t6",
    title: "Why your 'deep work' block is actually shallow work",
    source: "google_trends",
    opportunityScore: 72,
    searchDemand: 55,
    competition: 33,
    freshnessHours: 40,
    tags: ["deep work", "myths"],
  },
];

export const mockScript: Script = {
  id: "s1",
  topicId: "t1",
  title: "Why 'Monk Mode' Is Quietly Ruining Developer Careers",
  description:
    "Monk mode promises focus but often produces isolation and burnout. This video breaks down what the research actually says about extreme isolation for deep work, and gives a sustainable alternative used by senior engineers at top companies. Chapters below.\n\nSubscribe for two new focus breakdowns every week.",
  chapters: [
    { time: "0:00", label: "The monk mode trap" },
    { time: "1:12", label: "What the research says" },
    { time: "4:30", label: "Why isolation backfires" },
    { time: "7:05", label: "The alternative: bounded focus" },
    { time: "10:40", label: "Your 3-day test" },
  ],
  tags: ["deep work", "developer productivity", "monk mode", "focus routine", "burnout"],
  pinnedComment: "What's the longest you've gone in 'monk mode'? Tell me how it actually went. \uD83D\uDC47",
  communityPost: "New video Friday: the dark side of 'monk mode' nobody talks about. Drop your worst isolation-mode story below \u2014 might feature it in the video.",
  sections: [
    {
      id: "sec_hook",
      type: "hook",
      title: "Hook",
      content:
        "I went 21 days without talking to another human. No calls, no Slack, no lunch with the team. Just me, my IDE, and a whiteboard. I thought I'd ship the fastest quarter of my career. Instead, I nearly quit engineering entirely.",
    },
    {
      id: "sec_intro",
      type: "intro",
      title: "Introduction",
      content:
        "That's 'monk mode' \u2014 the productivity trend where you cut off every distraction and disappear for weeks to focus on one goal. It's everywhere right now. And it's built on a real insight wrapped around a dangerous mistake. Today we're separating the two.",
    },
    {
      id: "sec_body",
      type: "body",
      title: "Main Content",
      content:
        "Here's what the research on deep work actually supports: bounded 90-minute focus blocks with recovery periods, not multi-week isolation. Studies on remote isolation link extended solitude to measurable drops in creative problem-solving after about day 9 \u2014 exactly where most 'monk mode' challenges are just getting started. Senior engineers at high-output teams don't disappear. They protect specific hours and stay socially anchored everywhere else...",
    },
    {
      id: "sec_cta",
      type: "cta",
      title: "Call To Action",
      content:
        "If you want the exact 3-day bounded-focus test I use with clients, it's linked below \u2014 and if this saved you from a 30-day mistake, the like button is right there. See you Monday.",
    },
  ],
  hookScore: 88,
  qualityScore: 84,
  estRetention: 54,
  estWatchTimeMin: 6.9,
};

export const mockThumbnails: ThumbnailConcept[] = [
  { id: "th1", imageQuery: "dramatic portrait dark background gold rim light focused developer", concept: "Face + bold 'MONK MODE' text, gold rim light", predictedCtr: 9.2, selected: true },
  { id: "th2", imageQuery: "cracked screen productivity burnout dramatic red arrow", concept: "Split-screen before/after burnout visual", predictedCtr: 7.8 },
  { id: "th3", imageQuery: "minimalist desk lonely empty office dramatic lighting", concept: "Empty desk, isolation visual, muted palette", predictedCtr: 6.4 },
  { id: "th4", imageQuery: "shocked developer face reacting to laptop bold text overlay", concept: "Reaction face + big red circle callout", predictedCtr: 8.5 },
];

export const mockPipelineAgents: AgentState[] = [
  { key: "research", label: "Research", status: "done", detail: "42 signals scanned", progress: 100, updatedAt: "09:12" },
  { key: "strategy", label: "Strategy", status: "done", detail: "Topic selected", progress: 100, updatedAt: "09:14" },
  { key: "script", label: "Script", status: "done", detail: "Master script written", progress: 100, updatedAt: "09:21" },
  { key: "platform_optimization", label: "Platform Opt.", status: "done", detail: "6 variants generated", progress: 100, updatedAt: "09:27" },
  { key: "thumbnail", label: "Visuals", status: "done", detail: "Covers ranked for all formats", progress: 100, updatedAt: "09:30" },
  { key: "production", label: "Production", status: "running", detail: "Rendering YouTube Short 2/6", progress: 64, updatedAt: "09:41" },
  { key: "platform_engine", label: "Platform Engine", status: "queued", detail: "Waiting on renders", progress: 0 },
  { key: "analytics", label: "Analytics", status: "idle", detail: "Awaiting publish" },
  { key: "learning", label: "Learning", status: "idle", detail: "Awaiting analytics" },
];

export const mockPlatformConnections: PlatformConnection[] = [
  {
    platform: "youtube",
    connected: true,
    handle: "@DeepFocusLab",
    defaultHashtags: ["#deepwork", "#productivity", "#developer"],
    postingTimes: ["Mon 9:00 AM", "Wed 9:00 AM", "Fri 9:00 AM"],
    autoPost: true,
  },
  {
    platform: "instagram",
    connected: true,
    handle: "@deepfocuslab",
    defaultHashtags: ["#deepwork", "#focustips", "#buildinpublic"],
    postingTimes: ["Tue 11:00 AM", "Fri 5:00 PM"],
    autoPost: true,
  },
  {
    platform: "tiktok",
    connected: false,
    defaultHashtags: ["#deepwork", "#productivityhacks"],
    postingTimes: ["Wed 7:00 PM", "Sat 12:00 PM"],
    autoPost: false,
  },
];

export const mockMasterContent: MasterContent = {
  id: "mc1",
  topicId: "t1",
  title: "Why 'Monk Mode' Is Quietly Ruining Developer Careers",
  longScript:
    "I went 21 days without talking to another human. No calls, no Slack, no lunch with the team. Just me, my IDE, and a whiteboard. I thought I'd ship the fastest quarter of my career. Instead, I nearly quit engineering entirely. That's 'monk mode' \u2014 the productivity trend where you cut off every distraction and disappear for weeks. It's built on a real insight wrapped around a dangerous mistake. Studies on remote isolation link extended solitude to measurable drops in creative problem-solving after about day 9 \u2014 exactly where most 'monk mode' challenges are just getting started. Senior engineers at high-output teams don't disappear; they protect specific hours and stay socially anchored everywhere else.",
  mediumScript:
    "Monk mode promises focus but often produces isolation and burnout. Research on remote isolation links extended solitude to a measurable drop in creative problem-solving after about day 9. Senior engineers protect specific focus hours instead of disappearing entirely \u2014 here's the 3-day bounded-focus test that works instead.",
  shortScript:
    "I went 21 days without talking to another human to 'lock in.' It nearly ended my career. Here's the science-backed alternative senior engineers actually use.",
  hookOnly: "I went 21 days without talking to another human. I thought I'd ship the fastest quarter of my career. Instead, I nearly quit.",
};

export const mockContentVariants: ContentVariant[] = [
  {
    id: "cv1",
    masterContentId: "mc1",
    format: "youtube_long",
    caption: "Why 'Monk Mode' Is Quietly Ruining Developer Careers",
    hashtags: ["#deepwork", "#developerproductivity", "#burnout"],
    cta: "Subscribe for two new focus breakdowns every week.",
    durationSeconds: 552,
    pacingNotes: "Standard educational pacing, 5 chapters",
    status: "done",
    predictedEngagement: 84,
  },
  {
    id: "cv2",
    masterContentId: "mc1",
    format: "youtube_short",
    caption: "The isolation trap nobody warns you about \uD83D\uDC40",
    hashtags: ["#shorts", "#deepwork", "#softwareengineer"],
    cta: "Full breakdown \u2014 link in bio",
    durationSeconds: 58,
    pacingNotes: "Hook in first 1.5s, fast cuts every 3-4s",
    status: "done",
    predictedEngagement: 79,
  },
  {
    id: "cv3",
    masterContentId: "mc1",
    format: "instagram_reel",
    caption: "21 days of silence nearly ended my career \uD83D\uDC47",
    hashtags: ["#deepwork", "#focustips", "#buildinpublic", "#reels"],
    cta: "Save this for your next focus sprint",
    durationSeconds: 24,
    pacingNotes: "Burst captions, trending audio slot open",
    status: "running",
    predictedEngagement: 88,
  },
  {
    id: "cv4",
    masterContentId: "mc1",
    format: "instagram_feed",
    caption: "The 3-day bounded-focus test, in one carousel-ready square.",
    hashtags: ["#deepwork", "#productivitytips"],
    cta: "Full video \u2014 link in bio",
    durationSeconds: 0,
    pacingNotes: "Static cover + caption post",
    status: "queued",
    predictedEngagement: 61,
  },
  {
    id: "cv5",
    masterContentId: "mc1",
    format: "instagram_carousel",
    caption: "5 signs 'monk mode' is backfiring on you \u2192 swipe",
    hashtags: ["#deepwork", "#focus", "#carousel"],
    cta: "Which one hit hardest? Comment below.",
    durationSeconds: 0,
    pacingNotes: "Future-ready \u2014 5 slides drafted, not yet published",
    status: "idle",
    predictedEngagement: 0,
  },
  {
    id: "cv6",
    masterContentId: "mc1",
    format: "tiktok_video",
    caption: "nobody tells you isolation mode has a dark side",
    hashtags: ["#deepwork", "#softwareengineer", "#fyp"],
    cta: "Full version on YouTube \u2014 Deep Focus Lab",
    durationSeconds: 31,
    pacingNotes: "Trend-audio optimized, native TikTok caption style",
    status: "queued",
    predictedEngagement: 82,
  },
];

export const mockContentPipeline: ContentPipelineItem[] = [
  {
    id: "cp1",
    topic: "Why 'Monk Mode' Is Quietly Ruining Developer Careers",
    stage: "rendering",
    platforms: ["youtube", "instagram", "tiktok"],
    completedPlatforms: ["youtube"],
    progress: 64,
    scheduledFor: "2026-08-10",
  },
  {
    id: "cp2",
    topic: "The 90-Minute Rule Every Senior Engineer Uses",
    stage: "optimizing",
    platforms: ["youtube", "instagram"],
    completedPlatforms: [],
    progress: 38,
    scheduledFor: "2026-08-12",
  },
  {
    id: "cp3",
    topic: "I Tracked My Focus for 30 Days",
    stage: "generating_script",
    platforms: ["youtube", "instagram", "tiktok"],
    completedPlatforms: [],
    progress: 15,
    scheduledFor: "2026-08-14",
  },
];

export const mockCalendar: ScheduledVideo[] = [
  { id: "v1", title: "Why 'Monk Mode' Is Quietly Ruining Developer Careers", date: "2026-08-10", time: "09:00", status: "scheduled", thumbnailQuery: "developer focused dark gold light", platform: "youtube", format: "youtube_long" },
  { id: "v1b", title: "Monk Mode Reel cut", date: "2026-08-11", time: "11:00", status: "scheduled", thumbnailQuery: "developer focused dark gold light", platform: "instagram", format: "instagram_reel" },
  { id: "v1c", title: "Monk Mode TikTok cut", date: "2026-08-12", time: "19:00", status: "draft", thumbnailQuery: "developer focused dark gold light", platform: "tiktok", format: "tiktok_video" },
  { id: "v2", title: "The 90-Minute Rule Every Senior Engineer Uses", date: "2026-08-12", time: "09:00", status: "draft", thumbnailQuery: "clock focus timer developer desk", platform: "youtube", format: "youtube_long" },
  { id: "v3", title: "I Tracked My Focus for 30 Days", date: "2026-08-14", time: "09:00", status: "draft", thumbnailQuery: "data chart productivity dashboard dark", platform: "youtube", format: "youtube_long" },
  { id: "v4", title: "Standing Desks Don't Work", date: "2026-08-17", time: "09:00", status: "draft", thumbnailQuery: "standing desk office ergonomics", platform: "youtube", format: "youtube_short" },
  { id: "v5", title: "Deep Work vs Shallow Work: The Real Difference", date: "2026-08-03", time: "09:00", status: "published", thumbnailQuery: "focused programmer coding night", platform: "youtube", format: "youtube_long" },
  { id: "v6", title: "The Kaizen Fix for Procrastination", date: "2026-08-05", time: "09:00", status: "published", thumbnailQuery: "japanese minimalism habit routine", platform: "instagram", format: "instagram_reel" },
  { id: "v7", title: "Your Calendar Is Lying to You", date: "2026-08-07", time: "09:00", status: "published", thumbnailQuery: "calendar chaos stress dark background", platform: "tiktok", format: "tiktok_video" },
];

export const mockAnalytics: AnalyticsPoint[] = Array.from({ length: 30 }).map((_, i) => {
  const day = i + 1;
  const base = 4200 + i * 180;
  const wiggle = Math.sin(i / 3) * 500 + (i % 7 === 0 ? 1400 : 0);
  return {
    date: `08/${String(day).padStart(2, "0")}`.slice(0, 5),
    views: Math.max(1200, Math.round(base + wiggle)),
    subscribers: Math.round(40 + Math.sin(i / 4) * 15 + i * 2.2),
    ctr: Number((5.8 + Math.sin(i / 5) * 1.4 + i * 0.03).toFixed(1)),
    retention: Number((47 + Math.cos(i / 6) * 4 + i * 0.1).toFixed(1)),
  };
});

export const mockAnalyticsByPlatform: Record<Platform, AnalyticsPoint[]> = {
  youtube: mockAnalytics,
  instagram: mockAnalytics.map((p, i) => ({
    ...p,
    views: Math.round(p.views * 0.62 + i * 40),
    ctr: Number((p.ctr * 0.9).toFixed(1)),
    retention: Number((p.retention * 1.1).toFixed(1)),
  })),
  tiktok: mockAnalytics.map((p, i) => ({
    ...p,
    views: Math.round(p.views * 1.35 + i * 90),
    ctr: Number((p.ctr * 1.2).toFixed(1)),
    retention: Number((p.retention * 0.85).toFixed(1)),
  })),
};

export const mockPlatformSummary: Record<Platform, { followers: number; engagementRate: number; posts30d: number }> = {
  youtube: { followers: 48210, engagementRate: 6.2, posts30d: 13 },
  instagram: { followers: 22840, engagementRate: 8.9, posts30d: 9 },
  tiktok: { followers: 9310, engagementRate: 11.4, posts30d: 6 },
};

export const mockNotifications: Notification[] = [
  { id: "n1", title: "Render complete", detail: "\u201cDeep Work vs Shallow Work\u201d exported at 4K", time: "2m ago", kind: "success" },
  { id: "n2", title: "Trend alert", detail: "\u201cMonk mode\u201d search volume up 34% this week", time: "1h ago", kind: "info" },
  { id: "n3", title: "CTR below target", detail: "\u201cStanding Desks\u201d draft thumbnail predicted 4.1% CTR", time: "3h ago", kind: "warning" },
  { id: "n4", title: "Upload scheduled", detail: "Next video queued for Mon 9:00 AM PT", time: "5h ago", kind: "info" },
];
