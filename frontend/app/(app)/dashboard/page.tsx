"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Users,
  MousePointerClick,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  Flame,
  CalendarClock,
} from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PipelineRail } from "@/components/dashboard/pipeline-rail";
import { pipelineStatusAgent } from "@/lib/services/agents";
import { mockChannel, mockCalendar, mockTrends, mockContentPipeline } from "@/lib/mock-data";
import { AgentState } from "@/lib/types";
import { formatNumber, cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { PlatformIcon } from "@/components/platforms/platform-badges";

export default function DashboardPage() {
  const [agents, setAgents] = useState<AgentState[] | null>(null);
  const { mode } = useAppStore();

  useEffect(() => {
    pipelineStatusAgent.getStatus(mockChannel.id).then(setAgents);
  }, []);

  const recent = mockCalendar.filter((v) => v.status === "published").slice(0, 3);

  return (
    <>
      <Topbar title="Dashboard" subtitle={`${mockChannel.name} · ${mockChannel.niche}`} />

      <div className="mx-auto max-w-7xl space-y-6 p-6">
        {/* Stat row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard icon={Users} label="Subscribers" value={formatNumber(mockChannel.subscribers)} delta="+2.4% this week" />
          <StatCard icon={MousePointerClick} label="Avg. CTR" value={`${mockChannel.avgCtr}%`} delta="+0.3pt this week" />
          <StatCard icon={Clock3} label="Avg. Retention" value={`${mockChannel.avgRetention}%`} delta="-1.1pt this week" negative />
          <StatCard icon={TrendingUp} label="Growth Score" value={String(mockChannel.growthScore)} delta="Healthy" />
        </div>

        {/* Pipeline rail */}
        <Card className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <CardTitle>Channel loop</CardTitle>
              <CardDescription className="mt-1">
                Where CreatorPilot is right now in the research → publish cycle
              </CardDescription>
            </div>
            <Badge variant={mode === "autopilot" ? "teal" : mode === "growth" ? "gold" : "indigo"}>
              {mode === "autopilot" ? "Autopilot running" : mode === "growth" ? "Growth mode" : "Awaiting your approval"}
            </Badge>
          </div>
          {agents ? <PipelineRail agents={agents} /> : <RailSkeleton />}
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Today's tasks / production progress */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Today's tasks</CardTitle>
                  <CardDescription className="mt-1">3 items need attention</CardDescription>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/production">Open production <ArrowRight className="h-3.5 w-3.5" /></Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <TaskRow
                title="Approve thumbnail set — \u201cMonk Mode\u201d video"
                meta="4 concepts ranked · top predicted CTR 9.2%"
                href="/thumbnails"
                badge={{ label: "Needs approval", variant: "gold" }}
              />
              <TaskRow
                title="Rendering scene 6 of 9"
                meta="Production Agent · captions aligning"
                href="/production"
                progress={64}
                badge={{ label: "In progress", variant: "indigo" }}
              />
              <TaskRow
                title="Review script — \u201c90-Minute Rule\u201d"
                meta="Quality score 81 · hook score 79"
                href="/scripts"
                badge={{ label: "Ready", variant: "teal" }}
              />
            </CardContent>
          </Card>

          {/* Trend alerts */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-gold" />
                <CardTitle>Trend alerts</CardTitle>
              </div>
              <CardDescription>Fresh signals from the Research Agent</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockTrends.slice(0, 3).map((t) => (
                <Link
                  key={t.id}
                  href="/research"
                  className="block rounded-xl border border-border bg-surface-2/60 p-3 transition-colors hover:border-border-strong"
                >
                  <p className="text-xs font-medium leading-snug text-ink">{t.title}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[11px] text-ink-faint">{t.source.replace("_", " ")}</span>
                    <Badge variant="indigo">{t.opportunityScore} score</Badge>
                  </div>
                </Link>
              ))}
              <Button variant="secondary" className="w-full" size="sm" asChild>
                <Link href="/research">View all research</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Content pipeline */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-indigo-soft" />
                  <CardTitle>Content pipeline</CardTitle>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/calendar">Open calendar <ArrowRight className="h-3.5 w-3.5" /></Link>
                </Button>
              </div>
              <CardDescription>One research topic, adapted across every target platform</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {mockContentPipeline.map((item) => (
                <div key={item.id} className="rounded-xl border border-border bg-surface-2/40 px-4 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm text-ink">{item.topic}</p>
                    <Badge variant={item.stage === "scheduled" || item.stage === "published" ? "teal" : "indigo"} className="shrink-0 capitalize">
                      {item.stage.replace("_", " ")}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      {item.platforms.map((p) => (
                        <div
                          key={p}
                          className={cn(
                            "flex h-6 w-6 items-center justify-center rounded-full border",
                            item.completedPlatforms.includes(p) ? "border-teal/40 bg-teal-dim" : "border-border bg-surface-3"
                          )}
                        >
                          <PlatformIcon platform={p} className="h-3 w-3" />
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-1 items-center gap-2">
                      <Progress value={item.progress} />
                      <span className="w-9 text-right font-mono text-[11px] text-ink-faint">{item.progress}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Channel health */}
          <Card>
            <CardHeader>
              <CardTitle>Channel health</CardTitle>
              <CardDescription>Composite of CTR, retention & cadence</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <HealthRow label="Upload cadence" value={92} />
              <HealthRow label="Thumbnail CTR" value={76} />
              <HealthRow label="Retention trend" value={61} />
              <HealthRow label="SEO coverage" value={84} />
            </CardContent>
          </Card>
        </div>

        {/* Recent videos */}
        <Card>
          <CardHeader>
            <CardTitle>Recently published</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {recent.map((v) => (
              <div key={v.id} className="overflow-hidden rounded-xl border border-border bg-surface-2/40">
                <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-indigo-dim to-gold-dim text-[11px] text-ink-faint">
                  thumbnail
                </div>
                <div className="p-3">
                  <p className="truncate text-xs text-ink">{v.title}</p>
                  <div className="mt-1.5 flex items-center gap-1 text-[11px] text-teal">
                    <ArrowUpRight className="h-3 w-3" /> performing above average
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  negative,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  delta: string;
  negative?: boolean;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-muted">{label}</p>
        <Icon className="h-4 w-4 text-ink-faint" />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <p className={cn("mt-1 text-[11px]", negative ? "text-danger" : "text-teal")}>{delta}</p>
    </Card>
  );
}

function TaskRow({
  title,
  meta,
  href,
  progress,
  badge,
}: {
  title: string;
  meta: string;
  href: string;
  progress?: number;
  badge: { label: string; variant: "gold" | "indigo" | "teal" };
}) {
  return (
    <Link href={href} className="block rounded-xl border border-border bg-surface-2/50 p-4 transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-ink">{title}</p>
          <p className="mt-0.5 text-[11px] text-ink-faint">{meta}</p>
        </div>
        <Badge variant={badge.variant} className="shrink-0">{badge.label}</Badge>
      </div>
      {typeof progress === "number" && <Progress value={progress} className="mt-3" />}
    </Link>
  );
}

function HealthRow({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="text-ink-muted">{label}</span>
        <span className="font-mono text-ink-faint">{value}</span>
      </div>
      <Progress value={value} />
    </div>
  );
}

function RailSkeleton() {
  return (
    <div className="flex justify-between">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-2">
          <div className="h-12 w-12 rounded-2xl shimmer-bg" />
          <div className="h-3 w-12 rounded shimmer-bg" />
        </div>
      ))}
    </div>
  );
}
