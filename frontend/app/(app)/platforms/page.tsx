"use client";

import { useState } from "react";
import { Check, Plus, X, Clock, Hash, Sparkles } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mockPlatformConnections } from "@/lib/mock-data";
import { PlatformConnection } from "@/lib/types";
import { PLATFORM_META } from "@/lib/types";
import { PlatformIcon } from "@/components/platforms/platform-badges";

export default function PlatformsPage() {
  const [connections, setConnections] = useState<PlatformConnection[]>(mockPlatformConnections);
  const [newTag, setNewTag] = useState<Record<string, string>>({});

  const update = (platform: string, patch: Partial<PlatformConnection>) => {
    setConnections((prev) => prev.map((c) => (c.platform === platform ? { ...c, ...patch } : c)));
  };

  const addHashtag = (platform: string) => {
    const tag = (newTag[platform] || "").trim();
    if (!tag) return;
    const formatted = tag.startsWith("#") ? tag : `#${tag}`;
    const conn = connections.find((c) => c.platform === platform)!;
    update(platform, { defaultHashtags: [...conn.defaultHashtags, formatted] });
    setNewTag((prev) => ({ ...prev, [platform]: "" }));
  };

  const removeHashtag = (platform: string, tag: string) => {
    const conn = connections.find((c) => c.platform === platform)!;
    update(platform, { defaultHashtags: conn.defaultHashtags.filter((t) => t !== tag) });
  };

  return (
    <>
      <Topbar title="Platforms" subtitle="Every adapter the Platform Engine can publish through" />
      <div className="mx-auto max-w-5xl space-y-6 p-6">
        <Card className="flex items-start gap-3 border-indigo/30 bg-indigo-dim/20 p-5">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-soft" />
          <p className="text-sm text-ink-muted">
            The Platform Engine holds one adapter per network. YouTube, Instagram, and TikTok are
            live today — LinkedIn, X, and Facebook adapters are next on the roadmap.
          </p>
        </Card>

        {connections.map((conn) => (
          <Card key={conn.platform}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-2">
                    <PlatformIcon platform={conn.platform} className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>{PLATFORM_META[conn.platform].label}</CardTitle>
                    <CardDescription className="mt-0.5">
                      {conn.connected ? conn.handle : "Not connected"}
                    </CardDescription>
                  </div>
                </div>
                {conn.connected ? (
                  <Badge variant="teal"><Check className="h-3 w-3" /> Connected</Badge>
                ) : (
                  <Button size="sm" onClick={() => update(conn.platform, { connected: true, handle: "@yourbrand" })}>
                    Connect {PLATFORM_META[conn.platform].label}
                  </Button>
                )}
              </div>
            </CardHeader>
            {conn.connected && (
              <CardContent className="space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-sm text-ink">Auto-post from Autopilot Mode</p>
                    <p className="text-xs text-ink-muted">If off, content queues here for manual approval instead</p>
                  </div>
                  <Switch checked={conn.autoPost} onCheckedChange={(v) => update(conn.platform, { autoPost: v })} />
                </div>

                <div>
                  <Label className="flex items-center gap-1.5"><Hash className="h-3 w-3" /> Default hashtags</Label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {conn.defaultHashtags.map((tag) => (
                      <Badge key={tag} variant="outline" className="gap-1 pr-1.5">
                        {tag}
                        <button onClick={() => removeHashtag(conn.platform, tag)} className="rounded-full p-0.5 hover:bg-surface-3">
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Input
                      placeholder="Add a hashtag"
                      value={newTag[conn.platform] || ""}
                      onChange={(e) => setNewTag((prev) => ({ ...prev, [conn.platform]: e.target.value }))}
                      onKeyDown={(e) => e.key === "Enter" && addHashtag(conn.platform)}
                      className="h-8 max-w-xs text-xs"
                    />
                    <Button size="sm" variant="secondary" onClick={() => addHashtag(conn.platform)}>
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> Recommended posting times</Label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {conn.postingTimes.map((t) => (
                      <Badge key={t} variant="indigo">{t}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
