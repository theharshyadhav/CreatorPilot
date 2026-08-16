/**
 * Agent Service Layer
 * ---------------------------------------------------------------------------
 * This is the ONLY place the UI talks to the "AI agents". Every function here
 * mirrors one endpoint on the FastAPI backend (see /backend/app/api/routes).
 *
 * Right now each function resolves against local mock data with a simulated
 * network delay, so the entire product is fully clickable without any API
 * keys configured. To go live, swap the body of each function for a
 * `fetch(`${process.env.NEXT_PUBLIC_API_URL}/...`)` call — the function
 * signatures and return types already match the backend's Pydantic response
 * models, so nothing upstream (components, pages) needs to change.
 *
 * Example of what a wired call looks like, left here for reference:
 *
 *   export async function getTrendingTopics(channelId: string) {
 *     const res = await fetch(`${API_URL}/channels/${channelId}/research`, {
 *       method: "POST",
 *       headers: { "Content-Type": "application/json" },
 *     });
 *     if (!res.ok) throw new Error("research_agent_failed");
 *     return (await res.json()) as TrendIdea[];
 *   }
 */
import {
  TrendIdea,
  Script,
  ThumbnailConcept,
  AgentState,
  PipelineStep,
  MasterContent,
  ContentVariant,
  PlatformFormat,
  Platform,
} from "@/lib/types";
import {
  mockTrends,
  mockScript,
  mockThumbnails,
  mockPipelineAgents,
  mockMasterContent,
  mockContentVariants,
} from "@/lib/mock-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL; // set to enable the real backend
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 1. Research Agent — scans Reddit / Google Trends / NewsAPI / channel history */
export const researchAgent = {
  async getTrendingTopics(_channelId: string): Promise<TrendIdea[]> {
    await wait(900);
    return mockTrends;
  },
};

/** 2. Strategy Agent — ranks ideas against channel memory, picks one topic */
export const strategyAgent = {
  async rankTopics(ideas: TrendIdea[]): Promise<TrendIdea[]> {
    await wait(500);
    return [...ideas].sort((a, b) => b.opportunityScore - a.opportunityScore);
  },
  async selectTopic(topicId: string): Promise<{ topicId: string; reasoning: string }> {
    await wait(600);
    return {
      topicId,
      reasoning:
        "Highest opportunity score with low competition, aligns with 3 previously successful hooks, and hasn't been covered on this channel in the last 90 days.",
    };
  },
};

/** 3. Script Agent — Gemini-powered Master Content: title, chapters, tags, and the
 *     long/medium/short/hook-only script tiers every platform variant derives from */
export const scriptAgent = {
  async generateScript(_topicId: string): Promise<Script> {
    await wait(1600);
    return mockScript;
  },
  async regenerateSection(script: Script, sectionId: string): Promise<Script> {
    await wait(1000);
    return {
      ...script,
      sections: script.sections.map((s) =>
        s.id === sectionId ? { ...s, content: s.content + " (regenerated)" } : s
      ),
    };
  },
  async generateMasterContent(_topicId: string): Promise<MasterContent> {
    await wait(1400);
    return mockMasterContent;
  },
};

/**
 * 4. Platform Optimization Agent — adapts one Master Content asset into a
 *    caption, hashtags, CTA, pacing, aspect ratio and duration tuned to each
 *    platform's best practices. This is what makes "research once, create
 *    once, publish everywhere" possible.
 */
export const platformOptimizationAgent = {
  async generateVariants(_masterContentId: string, formats: PlatformFormat[]): Promise<ContentVariant[]> {
    await wait(1500);
    return mockContentVariants.filter((v) => formats.includes(v.format));
  },
  async regenerateVariant(variant: ContentVariant): Promise<ContentVariant> {
    await wait(900);
    return { ...variant, caption: variant.caption + " (regenerated)", predictedEngagement: Math.min(100, variant.predictedEngagement + 3) };
  },
};

/** 5. Visuals Agent (thumbnail generation) — FLUX-generated concepts + predicted CTR,
 *     used for the YouTube thumbnail and as the cover frame for other formats */
export const thumbnailAgent = {
  async generateConcepts(_scriptId: string): Promise<ThumbnailConcept[]> {
    await wait(1400);
    return mockThumbnails;
  },
  async regenerate(id: string): Promise<ThumbnailConcept> {
    await wait(1200);
    const base = mockThumbnails.find((t) => t.id === id) ?? mockThumbnails[0];
    return { ...base, predictedCtr: Number((base.predictedCtr + (Math.random() * 1.4 - 0.7)).toFixed(1)) };
  },
};

/** 6. Production Agent — scenes -> images -> voice -> captions -> ffmpeg -> mp4,
 *     rendered once per aspect ratio (16:9 / 9:16 / 1:1) the selected formats need */
export const productionAgent = {
  async getPipeline(_variantId: string): Promise<PipelineStep[]> {
    await wait(400);
    return [
      { id: "p1", label: "Scene breakdown", status: "done", progress: 100 },
      { id: "p2", label: "Image generation", status: "done", progress: 100 },
      { id: "p3", label: "Narration (Kokoro TTS)", status: "done", progress: 100 },
      { id: "p4", label: "Caption alignment (Whisper)", status: "running", progress: 70 },
      { id: "p5", label: "Aspect-ratio layout (16:9 / 9:16 / 1:1)", status: "queued", progress: 0 },
      { id: "p6", label: "FFmpeg render + export", status: "idle", progress: 0 },
    ];
  },
  async getRenderJobs(_masterContentId: string) {
    await wait(300);
    return [
      { format: "youtube_long" as PlatformFormat, aspect: "16:9", status: "done", progress: 100 },
      { format: "youtube_short" as PlatformFormat, aspect: "9:16", status: "running", progress: 64 },
      { format: "instagram_reel" as PlatformFormat, aspect: "9:16", status: "queued", progress: 0 },
      { format: "tiktok_video" as PlatformFormat, aspect: "9:16", status: "queued", progress: 0 },
    ];
  },
};

/**
 * 7. Platform Engine — replaces the old single-purpose Publisher Agent.
 *    Contains one adapter per platform (YouTube, Instagram, TikTok — with
 *    LinkedIn/X/Facebook as future adapters) and fans a publish request out
 *    to every platform a content variant targets.
 */
export const platformEngine = {
  async publishToPlatform(variantId: string, platform: Platform) {
    await wait(800);
    return { variantId, platform, status: "published" as const };
  },
  async publishAll(variantIds: string[]) {
    await wait(1100);
    return variantIds.map((id) => ({ variantId: id, status: "published" as const }));
  },
  async schedule(variantId: string, date: string, time: string) {
    await wait(600);
    return { variantId, date, time, status: "scheduled" as const };
  },
};

/** 8. Analytics Agent — aggregates cross-platform dashboards (views, likes, followers, watch time, CTR, engagement) */
export const analyticsAgent = {
  async refresh(_channelId: string) {
    await wait(700);
    return { refreshedAt: new Date().toISOString() };
  },
};

/** 9. Learning Agent — learns independently per platform (best Reel length & hashtags
 *     on Instagram, trending audio & hook style on TikTok, thumbnails & CTR on YouTube) */
export const learningAgent = {
  async getInsights(_channelId: string) {
    await wait(600);
    return [
      "Hooks under 8 seconds retained 12% better this month — shortening default hook length.",
      "Gold-toned face-crop thumbnails outperformed illustration-style by 2.3x CTR.",
      "Tuesday 9AM uploads outperform Friday by 18% in first-24h views.",
    ];
  },
};

/** Live pipeline status for the dashboard's agent rail */
export const pipelineStatusAgent = {
  async getStatus(_channelId: string): Promise<AgentState[]> {
    await wait(300);
    return mockPipelineAgents;
  },
};
