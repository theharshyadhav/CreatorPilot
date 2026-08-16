export type Mode = "copilot" | "autopilot" | "growth";

export type Platform = "youtube" | "instagram" | "tiktok";

export type PlatformFormat =
  | "youtube_long"
  | "youtube_short"
  | "instagram_reel"
  | "instagram_feed"
  | "instagram_carousel"
  | "tiktok_video";

export type AspectRatio = "16:9" | "9:16" | "1:1";

export const PLATFORM_META: Record<Platform, { label: string; color: string }> = {
  youtube: { label: "YouTube", color: "#F0555A" },
  instagram: { label: "Instagram", color: "#F2A93B" },
  tiktok: { label: "TikTok", color: "#34D8B9" },
};

export const FORMAT_META: Record<PlatformFormat, { label: string; platform: Platform; aspect: AspectRatio; durationHint: string }> = {
  youtube_long: { label: "YouTube Long", platform: "youtube", aspect: "16:9", durationHint: "8-12 min" },
  youtube_short: { label: "YouTube Shorts", platform: "youtube", aspect: "9:16", durationHint: "under 60s" },
  instagram_reel: { label: "Instagram Reel", platform: "instagram", aspect: "9:16", durationHint: "15-30s" },
  instagram_feed: { label: "Instagram Feed", platform: "instagram", aspect: "1:1", durationHint: "single post" },
  instagram_carousel: { label: "Instagram Carousel", platform: "instagram", aspect: "1:1", durationHint: "future-ready" },
  tiktok_video: { label: "TikTok", platform: "tiktok", aspect: "9:16", durationHint: "15-34s" },
};

export type AgentKey =
  | "research"
  | "strategy"
  | "script"
  | "platform_optimization"
  | "thumbnail"
  | "production"
  | "platform_engine"
  | "analytics"
  | "learning";

export type AgentStatus = "idle" | "queued" | "running" | "done" | "error" | "awaiting_approval";

export interface AgentState {
  key: AgentKey;
  label: string;
  status: AgentStatus;
  detail?: string;
  progress?: number; // 0-100
  updatedAt?: string;
}

export interface Channel {
  id: string;
  name: string;
  niche: string;
  audience: string;
  postingFrequency: string;
  videoLength: string;
  tone: string;
  language: string;
  artStyle: string;
  voice: string;
  thumbnailStyle: string;
  goals: string;
  subscribers: number;
  avgCtr: number;
  avgRetention: number;
  growthScore: number;
  connected: boolean;
  createdAt: string;
}

export interface ChannelMemory {
  brandVoice: string;
  targetAudience: string;
  successfulHooks: string[];
  failedHooks: string[];
  previousTopics: string[];
  thumbnailStyle: string;
  uploadSchedule: string;
  avgCtr: number;
  avgRetention: number;
  successfulKeywords: string[];
  goals: string;
}

export interface TrendIdea {
  id: string;
  title: string;
  source: "reddit" | "google_trends" | "news" | "channel_history";
  opportunityScore: number; // 0-100
  searchDemand: number; // 0-100
  competition: number; // 0-100 (lower is better)
  freshnessHours: number;
  tags: string[];
}

export interface ScriptSection {
  id: string;
  type: "hook" | "intro" | "body" | "cta";
  title: string;
  content: string;
}

export interface Script {
  id: string;
  topicId: string;
  title: string;
  description: string;
  chapters: { time: string; label: string }[];
  tags: string[];
  pinnedComment: string;
  communityPost: string;
  sections: ScriptSection[];
  hookScore: number;
  qualityScore: number;
  estRetention: number;
  estWatchTimeMin: number;
}

export interface ThumbnailConcept {
  id: string;
  imageQuery: string;
  concept: string;
  predictedCtr: number;
  selected?: boolean;
}

export interface PipelineStep {
  id: string;
  label: string;
  status: AgentStatus;
  progress: number;
}

export interface ScheduledVideo {
  id: string;
  title: string;
  date: string; // ISO date
  time: string;
  status: "draft" | "scheduled" | "published";
  thumbnailQuery: string;
  platform: Platform;
  format: PlatformFormat;
}

/** The single research → script output every platform variant derives from. */
export interface MasterContent {
  id: string;
  topicId: string;
  title: string;
  longScript: string;
  mediumScript: string;
  shortScript: string;
  hookOnly: string;
}

export interface ContentVariant {
  id: string;
  masterContentId: string;
  format: PlatformFormat;
  caption: string;
  hashtags: string[];
  cta: string;
  durationSeconds: number;
  pacingNotes: string;
  status: AgentStatus;
  predictedEngagement: number; // 0-100
}

export interface PlatformConnection {
  platform: Platform;
  connected: boolean;
  handle?: string;
  defaultHashtags: string[];
  postingTimes: string[];
  autoPost: boolean;
}

export interface ContentPipelineItem {
  id: string;
  topic: string;
  stage: "researching" | "generating_script" | "optimizing" | "rendering" | "scheduled" | "published";
  platforms: Platform[];
  completedPlatforms: Platform[];
  progress: number;
  scheduledFor?: string;
}

export interface AnalyticsPoint {
  date: string;
  views: number;
  subscribers: number;
  ctr: number;
  retention: number;
}

export interface Notification {
  id: string;
  title: string;
  detail: string;
  time: string;
  kind: "info" | "success" | "warning";
}
