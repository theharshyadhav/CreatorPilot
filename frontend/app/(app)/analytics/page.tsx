"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RTooltip,
  ResponsiveContainer,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { Users, Eye, MousePointerClick, Clock3, Heart, Lightbulb, RefreshCw } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  mockAnalyticsByPlatform,
  mockChannel,
  mockPlatformSummary,
} from "@/lib/mock-data";
import { analyticsAgent, learningAgent } from "@/lib/services/agents";
import { formatNumber } from "@/lib/utils";
import { Platform, PLATFORM_META } from "@/lib/types";
import { PlatformIcon } from "@/components/platforms/platform-badges";
import { cn } from "@/lib/utils";

const PLATFORMS: Platform[] = ["youtube", "instagram", "tiktok"];

export default function AnalyticsPage() {
  const [insights, setInsights] = useState<string[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<Platform | "all">("all");

  useEffect(() => {
    learningAgent.getInsights(mockChannel.id).then(setInsights);
  }, []);

  const refresh = () => {
    setRefreshing(true);
    analyticsAgent.refresh(mockChannel.id).finally(() => setRefreshing(false));
  };

  const combined = useMemo(() => {
    const days = mockAnalyticsByPlatform.youtube.length;
    return Array.from({ length: days }).map((_, i) => {
      const yt = mockAnalyticsByPlatform.youtube[i];
      const ig = mockAnalyticsByPlatform.instagram[i];
      const tt = mockAnalyticsByPlatform.tiktok[i];
      return {
        date: yt.date,
        views: yt.views + ig.views + tt.views,
        ctr: Number(((yt.ctr + ig.ctr + tt.ctr) / 3).toFixed(1)),
        retention: Number(((yt.retention + ig.retention + tt.retention) / 3).toFixed(1)),
      };
    });
  }, []);

  const chartData = tab === "all" ? combined : mockAnalyticsByPlatform[tab];
  const totalViews = chartData.reduce((a, b) => a + b.views, 0);
  const totalFollowers =
    tab === "all"
      ? PLATFORMS.reduce((a, p) => a + mockPlatformSummary[p].followers, 0)
      : mockPlatformSummary[tab].followers;
  const avgEngagement =
    tab === "all"
      ? Number((PLATFORMS.reduce((a, p) => a + mockPlatformSummary[p].engagementRate, 0) / 3).toFixed(1))
      : mockPlatformSummary[tab].engagementRate;
  const avgRetention = Number((chartData.reduce((a, b) => a + b.retention, 0) / chartData.length).toFixed(1));

  return (
    <>
      <Topbar title="Analytics" subtitle="Last 30 days · aggregated across YouTube, Instagram & TikTok" />
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            <TabButton active={tab === "all"} onClick={() => setTab("all")}>All platforms</TabButton>
            {PLATFORMS.map((p) => (
              <TabButton key={p} active={tab === p} onClick={() => setTab(p)}>
                <PlatformIcon platform={p} className="h-3.5 w-3.5" /> {PLATFORM_META[p].label}
              </TabButton>
            ))}
          </div>
          <Button variant="secondary" size="sm" onClick={refresh} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh data
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Metric icon={Eye} label="Views" value={formatNumber(totalViews)} />
          <Metric icon={Users} label={tab === "youtube" ? "Subscribers" : "Followers"} value={formatNumber(totalFollowers)} />
          <Metric icon={MousePointerClick} label="Engagement rate" value={`${avgEngagement}%`} />
          <Metric icon={Clock3} label="Avg Retention" value={`${avgRetention}%`} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Views over time</CardTitle>
            <CardDescription>
              {tab === "all" ? "Combined daily views across every connected platform" : `Daily views on ${PLATFORM_META[tab].label}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72 pl-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: -12, right: 12 }}>
                <defs>
                  <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6E6BF5" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#6E6BF5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#23262D" vertical={false} />
                <XAxis dataKey="date" stroke="#5B6070" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#5B6070" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatNumber(v)} />
                <RTooltip
                  contentStyle={{ background: "#1A1D23", border: "1px solid #23262D", borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: "#8D93A0" }}
                />
                <Area type="monotone" dataKey="views" stroke="#6E6BF5" strokeWidth={2} fill="url(#viewsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>CTR trend</CardTitle>
            </CardHeader>
            <CardContent className="h-56 pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ left: -12, right: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#23262D" vertical={false} />
                  <XAxis dataKey="date" stroke="#5B6070" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#5B6070" fontSize={10} tickLine={false} axisLine={false} unit="%" />
                  <RTooltip contentStyle={{ background: "#1A1D23", border: "1px solid #23262D", borderRadius: 12, fontSize: 12 }} />
                  <Line type="monotone" dataKey="ctr" stroke="#F2A93B" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Retention trend</CardTitle>
            </CardHeader>
            <CardContent className="h-56 pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ left: -12, right: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#23262D" vertical={false} />
                  <XAxis dataKey="date" stroke="#5B6070" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#5B6070" fontSize={10} tickLine={false} axisLine={false} unit="%" />
                  <RTooltip contentStyle={{ background: "#1A1D23", border: "1px solid #23262D", borderRadius: 12, fontSize: 12 }} />
                  <Line type="monotone" dataKey="retention" stroke="#34D8B9" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {tab === "all" && (
          <Card>
            <CardHeader>
              <CardTitle>Platform breakdown</CardTitle>
              <CardDescription>Each platform keeps its own metrics — the Learning Agent studies them independently</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  onClick={() => setTab(p)}
                  className="rounded-xl border border-border bg-surface-2/40 p-4 text-left transition-colors hover:border-border-strong"
                >
                  <div className="flex items-center gap-2">
                    <PlatformIcon platform={p} className="h-4 w-4" />
                    <span className="text-sm text-ink">{PLATFORM_META[p].label}</span>
                  </div>
                  <p className="mt-2 text-lg font-semibold text-ink">{formatNumber(mockPlatformSummary[p].followers)}</p>
                  <p className="text-[11px] text-ink-faint">
                    {mockPlatformSummary[p].engagementRate}% engagement · {mockPlatformSummary[p].posts30d} posts / 30d
                  </p>
                </button>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-gold" />
              <CardTitle>Learning Agent recommendations</CardTitle>
            </div>
            <CardDescription>Fed back into Channel Memory — separately for each platform</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!insights
              ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-10 rounded-xl shimmer-bg" />)
              : insights.map((ins, i) => (
                  <div key={i} className="rounded-xl border border-border bg-surface-2/40 p-3.5 text-sm text-ink-muted">
                    {ins}
                  </div>
                ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-colors",
        active ? "border-border-strong bg-surface-3 text-ink" : "border-border text-ink-muted hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <Card className="p-4">
      <Icon className="h-4 w-4 text-ink-faint" />
      <p className="mt-3 text-xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-0.5 text-[11px] text-ink-muted">{label}</p>
    </Card>
  );
}
