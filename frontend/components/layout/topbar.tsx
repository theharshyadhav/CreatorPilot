"use client";

import { Search, Bell } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { ModeSwitcher } from "./mode-switcher";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { setCommandOpen, notifications, dismissNotification } = useAppStore();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-bg/80 px-6 backdrop-blur-md">
      <div>
        <h1 className="text-base font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="text-xs text-ink-muted">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setCommandOpen(true)}
          className="flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-faint transition-colors hover:border-border-strong hover:text-ink-muted"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search or jump to…</span>
          <kbd className="ml-1 rounded border border-border bg-surface-3 px-1.5 py-0.5 text-[10px]">⌘K</kbd>
        </button>

        <ModeSwitcher />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              {notifications.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[9px] font-bold text-bg">
                  {notifications.length}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 && (
              <p className="px-2.5 py-6 text-center text-xs text-ink-faint">You're all caught up.</p>
            )}
            {notifications.map((n) => (
              <DropdownMenuItem
                key={n.id}
                onSelect={(e) => {
                  e.preventDefault();
                  dismissNotification(n.id);
                }}
                className="flex-col items-start gap-0.5"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-medium text-ink">{n.title}</span>
                  <Badge
                    variant={n.kind === "success" ? "teal" : n.kind === "warning" ? "gold" : "indigo"}
                    className="ml-2 shrink-0"
                  >
                    {n.time}
                  </Badge>
                </div>
                <span className="text-xs text-ink-muted">{n.detail}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
