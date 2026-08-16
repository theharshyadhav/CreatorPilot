import { Youtube, Instagram, Music2 } from "lucide-react";
import { Platform, PlatformFormat, FORMAT_META, PLATFORM_META } from "@/lib/types";
import { cn } from "@/lib/utils";

export const PLATFORM_ICONS: Record<Platform, React.ElementType> = {
  youtube: Youtube,
  instagram: Instagram,
  tiktok: Music2,
};

export function PlatformIcon({ platform, className }: { platform: Platform; className?: string }) {
  const Icon = PLATFORM_ICONS[platform];
  return <Icon className={cn("h-3.5 w-3.5", className)} style={{ color: PLATFORM_META[platform].color }} />;
}

export function PlatformDot({ platform }: { platform: Platform }) {
  return <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PLATFORM_META[platform].color }} />;
}

export function FormatBadge({ format }: { format: PlatformFormat }) {
  const meta = FORMAT_META[format];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium"
      style={{ borderColor: `${PLATFORM_META[meta.platform].color}33`, color: PLATFORM_META[meta.platform].color, backgroundColor: `${PLATFORM_META[meta.platform].color}14` }}
    >
      <PlatformIcon platform={meta.platform} className="h-3 w-3" />
      {meta.label}
    </span>
  );
}
