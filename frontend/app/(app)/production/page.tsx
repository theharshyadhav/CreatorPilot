"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Circle, Download, Film } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { productionAgent } from "@/lib/services/agents";
import { PipelineStep, PlatformFormat } from "@/lib/types";
import { FormatBadge } from "@/components/platforms/platform-badges";
import { cn } from "@/lib/utils";

interface RenderJob {
  format: PlatformFormat;
  aspect: string;
  status: "done" | "running" | "queued" | "idle";
  progress: number;
}

export default function ProductionPage() {
  const [steps, setSteps] = useState<PipelineStep[] | null>(null);
  const [renderJobs, setRenderJobs] = useState<RenderJob[] | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    productionAgent.getPipeline("s1").then(setSteps);
    productionAgent.getRenderJobs("mc1").then((jobs) => setRenderJobs(jobs as RenderJob[]));
  }, []);

  useEffect(() => {
    if (!steps) return;
    intervalRef.current = setInterval(() => {
      setSteps((prev) => {
        if (!prev) return prev;
        const runningIndex = prev.findIndex((s) => s.status === "running");
        if (runningIndex === -1) return prev;
        const next = [...prev];
        const step = { ...next[runningIndex] };
        step.progress = Math.min(100, step.progress + Math.round(4 + Math.random() * 8));
        if (step.progress >= 100) {
          step.status = "done";
          if (runningIndex + 1 < next.length) {
            next[runningIndex + 1] = { ...next[runningIndex + 1], status: "running" };
          }
        }
        next[runningIndex] = step;
        return next;
      });
    }, 900);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [!!steps]);

  const allDone = steps?.every((s) => s.status === "done");
  const overallProgress = steps
    ? Math.round(steps.reduce((acc, s) => acc + s.progress, 0) / steps.length)
    : 0;

  return (
    <>
      <Topbar title="Production" subtitle="One render per platform's aspect ratio — 16:9, 9:16, and 1:1" />
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-ink">"Why 'Monk Mode' Is Quietly Ruining Developer Careers"</p>
              <p className="text-xs text-ink-muted">Production Agent · FFmpeg pipeline</p>
            </div>
            <Badge variant={allDone ? "teal" : "indigo"}>{allDone ? "Ready to publish" : "Rendering"}</Badge>
          </div>
          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-xs text-ink-muted">
              <span>Overall progress</span>
              <span className="font-mono">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} />
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Render jobs</CardTitle>
            <CardDescription>The rendering engine auto-selects resolution and layout per format</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {!renderJobs
              ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 rounded-xl shimmer-bg" />)
              : renderJobs.map((job) => (
                  <div key={job.format} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-2/40 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <FormatBadge format={job.format} />
                      <span className="font-mono text-[11px] text-ink-faint">{job.aspect}</span>
                    </div>
                    <div className="flex w-40 items-center gap-2">
                      <Progress value={job.progress} />
                      <span className="w-9 text-right font-mono text-[11px] text-ink-faint">{job.progress}%</span>
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pipeline steps</CardTitle>
            <CardDescription>Each stage hands its output to the next automatically</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!steps
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 rounded-xl shimmer-bg" />)
              : steps.map((s, i) => (
                  <div
                    key={s.id}
                    className={cn(
                      "flex items-center gap-4 rounded-xl border px-4 py-3.5 transition-colors",
                      s.status === "running" ? "border-indigo/40 bg-indigo-dim/40" : "border-border bg-surface-2/40"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        s.status === "done" && "bg-teal-dim text-teal",
                        s.status === "running" && "bg-indigo-dim text-indigo-soft",
                        (s.status === "queued" || s.status === "idle") && "bg-surface-3 text-ink-faint"
                      )}
                    >
                      {s.status === "done" ? (
                        <Check className="h-4 w-4" />
                      ) : s.status === "running" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-ink">{s.label}</p>
                        <span className="font-mono text-xs text-ink-faint">{s.progress}%</span>
                      </div>
                      <Progress value={s.progress} className="mt-2" />
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>

        {allDone && (
          <Card className="flex items-center justify-between bg-signal-gradient-soft p-6">
            <div className="flex items-center gap-3">
              <Film className="h-5 w-5 text-teal" />
              <div>
                <p className="text-sm font-medium text-ink">Export ready — 1920x1080, 9m 12s</p>
                <p className="text-xs text-ink-muted">final_render_monk_mode.mp4 · 412MB</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm"><Download className="h-3.5 w-3.5" /> Download</Button>
              <Button size="sm" asChild>
                <a href="/calendar">Schedule across platforms</a>
              </Button>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
