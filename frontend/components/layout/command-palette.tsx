"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  LayoutDashboard,
  Search,
  Sparkles,
  Clapperboard,
  Share2,
  CalendarDays,
  LineChart,
  Settings,
  PlusCircle,
  Bot,
  Zap,
  TrendingUp,
} from "lucide-react";
import { useAppStore } from "@/lib/store";

export function CommandPalette() {
  const router = useRouter();
  const { commandOpen, setCommandOpen, setMode } = useAppStore();

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
      if (e.key === "Escape") setCommandOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [commandOpen, setCommandOpen]);

  const go = (href: string) => {
    router.push(href);
    setCommandOpen(false);
  };

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 pt-[14vh] backdrop-blur-sm"
      onClick={() => setCommandOpen(false)}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg animate-fade-up px-4">
        <Command className="overflow-hidden rounded-2xl border border-border-strong bg-surface-2 shadow-2xl">
          <div className="flex items-center border-b border-border px-4">
            <Search className="h-4 w-4 text-ink-faint" />
            <Command.Input
              autoFocus
              placeholder="Jump to a page, run an agent…"
              className="h-12 w-full bg-transparent px-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none"
            />
            <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-ink-faint">esc</kbd>
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-sm text-ink-faint">No results found.</Command.Empty>

            <Command.Group heading="Navigate" className="px-2 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-ink-faint [&_[cmdk-group-heading]]:mb-1.5">
              <Item icon={LayoutDashboard} onSelect={() => go("/dashboard")}>Dashboard</Item>
              <Item icon={Search} onSelect={() => go("/research")}>Research</Item>
              <Item icon={Sparkles} onSelect={() => go("/content-studio")}>Content Studio</Item>
              <Item icon={Clapperboard} onSelect={() => go("/production")}>Production</Item>
              <Item icon={Share2} onSelect={() => go("/platforms")}>Platforms</Item>
              <Item icon={CalendarDays} onSelect={() => go("/calendar")}>Calendar</Item>
              <Item icon={LineChart} onSelect={() => go("/analytics")}>Analytics</Item>
              <Item icon={Settings} onSelect={() => go("/settings")}>Settings</Item>
            </Command.Group>

            <Command.Group heading="Actions" className="px-2 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-ink-faint [&_[cmdk-group-heading]]:mb-1.5">
              <Item icon={PlusCircle} onSelect={() => go("/channels/new")}>Create new channel</Item>
              <Item icon={Bot} onSelect={() => { setMode("copilot"); setCommandOpen(false); }}>Switch to Copilot Mode</Item>
              <Item icon={Zap} onSelect={() => { setMode("autopilot"); setCommandOpen(false); }}>Switch to Autopilot Mode</Item>
              <Item icon={TrendingUp} onSelect={() => { setMode("growth"); setCommandOpen(false); }}>Switch to Growth Mode</Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

function Item({
  icon: Icon,
  children,
  onSelect,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm text-ink data-[selected=true]:bg-surface-3"
    >
      <Icon className="h-4 w-4 text-ink-muted" />
      {children}
    </Command.Item>
  );
}
