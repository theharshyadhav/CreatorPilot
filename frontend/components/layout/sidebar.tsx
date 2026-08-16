"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { mockChannel } from "@/lib/mock-data";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/research", label: "Research", icon: Search },
  { href: "/content-studio", label: "Content Studio", icon: Sparkles },
  { href: "/production", label: "Production", icon: Clapperboard },
  { href: "/platforms", label: "Platforms", icon: Share2 },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/analytics", label: "Analytics", icon: LineChart },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useAppStore();

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-surface/60 transition-all duration-200",
        sidebarCollapsed ? "w-[76px]" : "w-[240px]"
      )}
    >
      <div className={cn("flex h-16 items-center gap-2 px-4", sidebarCollapsed && "justify-center px-0")}>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-signal-gradient">
          <div className="h-2.5 w-2.5 rounded-sm bg-bg" />
        </div>
        {!sidebarCollapsed && (
          <span className="text-sm font-semibold tracking-tight text-ink">CreatorPilot</span>
        )}
      </div>

      <div className={cn("mx-3 mb-2 rounded-xl border border-border bg-surface-2 p-2.5", sidebarCollapsed && "mx-2")}>
        <div className={cn("flex items-center gap-2.5", sidebarCollapsed && "justify-center")}>
          <Avatar className="h-8 w-8">
            <AvatarFallback>{mockChannel.name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-ink">{mockChannel.name}</p>
              <p className="truncate text-[11px] text-ink-faint">{mockChannel.niche}</p>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3">
        {NAV.map((item) => {
          const active = pathname === item.href;
          const content = (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-surface-2 text-ink"
                  : "text-ink-muted hover:bg-surface-2/60 hover:text-ink",
                sidebarCollapsed && "justify-center px-0"
              )}
            >
              <item.icon className={cn("h-4 w-4 shrink-0", active && "text-indigo-soft")} />
              {!sidebarCollapsed && <span>{item.label}</span>}
              {active && !sidebarCollapsed && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-signal-gradient" />
              )}
            </Link>
          );
          if (sidebarCollapsed) {
            return (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>{content}</TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            );
          }
          return content;
        })}
      </nav>

      <div className="space-y-0.5 border-t border-border px-3 py-3">
        <Link
          href="/channels/new"
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-muted transition-colors hover:bg-surface-2/60 hover:text-ink",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <PlusCircle className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>New channel</span>}
        </Link>
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
            pathname === "/settings" ? "bg-surface-2 text-ink" : "text-ink-muted hover:bg-surface-2/60 hover:text-ink",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>Settings</span>}
        </Link>
        <button
          onClick={toggleSidebar}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-faint transition-colors hover:bg-surface-2/60 hover:text-ink",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          {!sidebarCollapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
