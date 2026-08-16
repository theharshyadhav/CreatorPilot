"use client";

import {
  Search,
  Target,
  FileText,
  Wand2,
  Image as ImageIcon,
  Clapperboard,
  Share2,
  LineChart,
  Brain,
  Check,
  Loader2,
  Clock,
} from "lucide-react";
import { AgentState } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const ICONS: Record<string, React.ElementType> = {
  research: Search,
  strategy: Target,
  script: FileText,
  platform_optimization: Wand2,
  thumbnail: ImageIcon,
  production: Clapperboard,
  platform_engine: Share2,
  analytics: LineChart,
  learning: Brain,
};

export function PipelineRail({ agents }: { agents: AgentState[] }) {
  return (
    <div className="relative flex items-start justify-between gap-1 overflow-x-auto pb-1">
      <div className="absolute left-0 right-0 top-6 h-px bg-border" />
      <div
        className="absolute left-0 top-6 h-px bg-signal-gradient transition-all duration-700"
        style={{
          width: `${(agents.filter((a) => a.status === "done").length / agents.length) * 100}%`,
        }}
      />
      {agents.map((a) => {
        const Icon = ICONS[a.key];
        const isRunning = a.status === "running";
        const isDone = a.status === "done";
        const isError = a.status === "error";
        const isAwaiting = a.status === "awaiting_approval";

        return (
          <Tooltip key={a.key}>
            <TooltipTrigger asChild>
              <div className="relative z-10 flex min-w-[76px] flex-1 flex-col items-center px-1 text-center">
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-2xl border transition-colors",
                    isDone && "border-teal/40 bg-teal-dim text-teal",
                    isRunning && "animate-pulse-node border-indigo/50 bg-indigo-dim text-indigo-soft",
                    isAwaiting && "border-gold/40 bg-gold-dim text-gold-soft",
                    isError && "border-danger/40 bg-danger-dim text-danger",
                    !isDone && !isRunning && !isAwaiting && !isError && "border-border bg-surface-2 text-ink-faint"
                  )}
                >
                  {isRunning ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : isDone ? (
                    <Check className="h-5 w-5" />
                  ) : isAwaiting ? (
                    <Clock className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                <p className="mt-2.5 text-xs font-medium text-ink">{a.label}</p>
                <p className="mt-0.5 text-[11px] text-ink-faint">
                  {a.status === "idle" ? "Waiting" : a.status.replace("_", " ")}
                </p>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-medium">{a.label} Agent</p>
              <p className="text-ink-muted">{a.detail ?? "No activity yet"}</p>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
