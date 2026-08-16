"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, GripVertical, Plus, Sparkles } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockCalendar } from "@/lib/mock-data";
import { ScheduledVideo, Platform, PLATFORM_META } from "@/lib/types";
import { PlatformIcon } from "@/components/platforms/platform-badges";
import { cn } from "@/lib/utils";

function toISO(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

const PLATFORM_FILTERS: (Platform | "all")[] = ["all", "youtube", "instagram", "tiktok"];

export default function CalendarPage() {
  const [videos, setVideos] = useState<ScheduledVideo[]>(mockCalendar);
  const [cursor, setCursor] = useState(new Date(2026, 7, 1)); // August 2026
  const [dragId, setDragId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Platform | "all">("all");

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const filtered = useMemo(
    () => (filter === "all" ? videos : videos.filter((v) => v.platform === filter)),
    [videos, filter]
  );

  const grid = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = Array(startOffset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [year, month]);

  const videosByDate = useMemo(() => {
    const map: Record<string, ScheduledVideo[]> = {};
    filtered.forEach((v) => {
      map[v.date] = map[v.date] ? [...map[v.date], v] : [v];
    });
    return map;
  }, [filtered]);

  const handleDrop = (dateIso: string) => {
    if (!dragId) return;
    setVideos((prev) => prev.map((v) => (v.id === dragId ? { ...v, date: dateIso } : v)));
    setDragId(null);
  };

  return (
    <>
      <Topbar title="Calendar" subtitle="Drag anything to reschedule it — across every connected platform" />
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <Card className="flex items-start gap-3 border-indigo/30 bg-indigo-dim/20 p-5">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-soft" />
          <div>
            <p className="text-sm text-ink">AI-recommended cadence</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              YouTube Long: Mon/Wed/Fri 9AM · Instagram Reels: Tue/Fri afternoon · TikTok: Wed/Sat evening —
              spread to avoid audience overlap and match each platform's peak engagement window.
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>
                {cursor.toLocaleString("en-US", { month: "long", year: "numeric" })}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="icon" onClick={() => setCursor(new Date(year, month - 1, 1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="secondary" size="icon" onClick={() => setCursor(new Date(year, month + 1, 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button size="sm"><Plus className="h-3.5 w-3.5" /> Schedule content</Button>
              </div>
            </div>
            <div className="mt-3 flex gap-1.5">
              {PLATFORM_FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                    filter === f ? "border-border-strong bg-surface-3 text-ink" : "border-border text-ink-muted hover:text-ink"
                  )}
                >
                  {f !== "all" && <PlatformIcon platform={f} className="h-3 w-3" />}
                  {f === "all" ? "All platforms" : PLATFORM_META[f].label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2 text-center text-[11px] text-ink-faint">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="pb-2">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {grid.map((day, i) => {
                if (day === null) return <div key={i} className="min-h-[110px] rounded-xl" />;
                const iso = toISO(year, month, day);
                const dayVideos = videosByDate[iso] ?? [];
                return (
                  <div
                    key={i}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(iso)}
                    className="min-h-[110px] rounded-xl border border-border bg-surface-2/30 p-2 transition-colors hover:border-border-strong"
                  >
                    <p className="mb-1.5 text-[11px] text-ink-faint">{day}</p>
                    <div className="space-y-1">
                      {dayVideos.map((v) => (
                        <div
                          key={v.id}
                          draggable
                          onDragStart={() => setDragId(v.id)}
                          className={cn(
                            "flex cursor-grab items-center gap-1 rounded-lg border px-1.5 py-1 text-[10px] leading-tight active:cursor-grabbing",
                            v.status === "published" && "border-teal/30 bg-teal-dim text-teal",
                            v.status === "scheduled" && "border-indigo/30 bg-indigo-dim text-indigo-soft",
                            v.status === "draft" && "border-border bg-surface-3 text-ink-faint"
                          )}
                        >
                          <GripVertical className="h-2.5 w-2.5 shrink-0 opacity-60" />
                          <PlatformIcon platform={v.platform} className="h-2.5 w-2.5 shrink-0" />
                          <span className="truncate">{v.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-5 text-xs text-ink-muted">
          <div className="flex items-center gap-4">
            <LegendDot color="bg-teal" label="Published" />
            <LegendDot color="bg-indigo" label="Scheduled" />
            <LegendDot color="bg-ink-faint" label="Draft" />
          </div>
          <span className="text-ink-faint">·</span>
          <div className="flex items-center gap-4">
            {(["youtube", "instagram", "tiktok"] as Platform[]).map((p) => (
              <div key={p} className="flex items-center gap-1.5">
                <PlatformIcon platform={p} className="h-3 w-3" /> {PLATFORM_META[p].label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", color)} />
      {label}
    </div>
  );
}
