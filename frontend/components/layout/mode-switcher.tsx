"use client";

import { useAppStore } from "@/lib/store";
import { Mode } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Bot, Sparkles, TrendingUp } from "lucide-react";

const MODES: { key: Mode; label: string; icon: React.ElementType }[] = [
  { key: "copilot", label: "Copilot", icon: Bot },
  { key: "autopilot", label: "Autopilot", icon: Sparkles },
  { key: "growth", label: "Growth", icon: TrendingUp },
];

export function ModeSwitcher() {
  const { mode, setMode } = useAppStore();

  return (
    <div className="relative flex items-center gap-0.5 rounded-full border border-border bg-surface-2 p-1">
      {MODES.map((m) => {
        const active = mode === m.key;
        return (
          <button
            key={m.key}
            onClick={() => setMode(m.key)}
            className={cn(
              "relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              active ? "text-bg" : "text-ink-muted hover:text-ink"
            )}
          >
            {active && (
              <span className="absolute inset-0 -z-10 rounded-full bg-signal-gradient" />
            )}
            <m.icon className="h-3.5 w-3.5" />
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
