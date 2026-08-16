"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Sparkles, Flame, Search as SearchIcon, Newspaper, History } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { researchAgent, strategyAgent } from "@/lib/services/agents";
import { mockChannel } from "@/lib/mock-data";
import { TrendIdea } from "@/lib/types";
import { useAppStore } from "@/lib/store";

const SOURCE_META: Record<TrendIdea["source"], { label: string; icon: React.ElementType }> = {
  reddit: { label: "Reddit", icon: Flame },
  google_trends: { label: "Google Trends", icon: SearchIcon },
  news: { label: "News", icon: Newspaper },
  channel_history: { label: "Channel history", icon: History },
};

export default function ResearchPage() {
  const [ideas, setIdeas] = useState<TrendIdea[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [selecting, setSelecting] = useState<string | null>(null);
  const router = useRouter();
  const { dismissNotification } = useAppStore();

  const runResearch = () => {
    setLoading(true);
    researchAgent
      .getTrendingTopics(mockChannel.id)
      .then((res) => strategyAgent.rankTopics(res))
      .then(setIdeas)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    runResearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chooseTopic = async (id: string) => {
    setSelecting(id);
    await strategyAgent.selectTopic(id);
    setSelecting(null);
    router.push("/scripts");
  };

  return (
    <>
      <Topbar title="Research" subtitle="Trending topics scored against your channel's opportunity" />
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-ink">Research Agent</p>
              <p className="text-xs text-ink-muted">
                Scans Reddit, Google Trends, NewsAPI, and this channel's history every 6 hours
              </p>
            </div>
            <Button onClick={runResearch} disabled={loading} variant="secondary" size="sm">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Scanning sources…" : "Refresh research"}
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {loading || !ideas
            ? Array.from({ length: 6 }).map((_, i) => <IdeaSkeleton key={i} />)
            : ideas.map((idea) => {
                const meta = SOURCE_META[idea.source];
                return (
                  <Card key={idea.id} className="flex flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-[11px] text-ink-faint">
                        <meta.icon className="h-3 w-3" />
                        {meta.label}
                        <span>· {idea.freshnessHours}h ago</span>
                      </div>
                      <Badge variant="indigo">{idea.opportunityScore} opportunity</Badge>
                    </div>

                    <h3 className="mt-2.5 text-sm font-medium leading-snug text-ink">{idea.title}</h3>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {idea.tags.map((t) => (
                        <Badge key={t} variant="outline">{t}</Badge>
                      ))}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <ScoreBar label="Search demand" value={idea.searchDemand} />
                      <ScoreBar label="Competition" value={idea.competition} inverse />
                    </div>

                    <Button
                      className="mt-5 w-full"
                      size="sm"
                      disabled={selecting === idea.id}
                      onClick={() => chooseTopic(idea.id)}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {selecting === idea.id ? "Selecting topic…" : "Select & generate script"}
                    </Button>
                  </Card>
                );
              })}
        </div>
      </div>
    </>
  );
}

function ScoreBar({ label, value, inverse }: { label: string; value: number; inverse?: boolean }) {
  const good = inverse ? value < 40 : value > 60;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="text-ink-faint">{label}</span>
        <span className={good ? "text-teal" : "text-ink-muted"}>{value}</span>
      </div>
      <Progress value={value} />
    </div>
  );
}

function IdeaSkeleton() {
  return (
    <Card className="p-5">
      <div className="h-3 w-24 rounded shimmer-bg" />
      <div className="mt-3 h-4 w-full rounded shimmer-bg" />
      <div className="mt-2 h-4 w-3/4 rounded shimmer-bg" />
      <div className="mt-5 h-8 w-full rounded-xl shimmer-bg" />
    </Card>
  );
}
