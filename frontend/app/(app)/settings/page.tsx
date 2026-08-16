"use client";

import { useState } from "react";
import Link from "next/link";
import { Share2, KeyRound, Bell, Sliders, Check, ArrowRight } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockMemory } from "@/lib/mock-data";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <>
      <Topbar title="Settings" subtitle="AI behavior, brand voice, and preferences" />
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <Tabs defaultValue="ai">
          <TabsList>
            <TabsTrigger value="ai">AI settings</TabsTrigger>
            <TabsTrigger value="brand">Brand voice</TabsTrigger>
            <TabsTrigger value="keys">API keys</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          <TabsContent value="ai">
            <Card className="mb-6 flex items-center justify-between p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-2">
                  <Share2 className="h-4 w-4 text-indigo-soft" />
                </div>
                <div>
                  <p className="text-sm text-ink">Platform connections moved</p>
                  <p className="text-xs text-ink-muted">Connect YouTube, Instagram & TikTok, plus per-platform hashtags and posting times</p>
                </div>
              </div>
              <Button variant="secondary" size="sm" asChild>
                <Link href="/platforms">Open Platforms <ArrowRight className="h-3.5 w-3.5" /></Link>
              </Button>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-indigo-soft" />
                  <CardTitle>AI behavior</CardTitle>
                </div>
                <CardDescription>Controls how autonomously each agent is allowed to act</CardDescription>
              </CardHeader>
              <CardContent className="space-y-1">
                <ToggleRow label="Require approval before publishing" description="Applies in Copilot Mode only" defaultChecked />
                <ToggleRow label="Auto-regenerate low-CTR thumbnails" description="Threshold: predicted CTR below 5%" defaultChecked />
                <ToggleRow label="Pause on trend anomalies" description="Flags topics instead of auto-selecting them" defaultChecked />
                <ToggleRow label="Allow Learning Agent to rewrite brand voice notes" description="Off by default — recommended to review manually" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="brand">
            <Card>
              <CardHeader>
                <CardTitle>Brand voice & channel memory</CardTitle>
                <CardDescription>Every script and thumbnail is generated using this context</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Brand voice</Label>
                  <Textarea className="mt-1.5" defaultValue={mockMemory.brandVoice} />
                </div>
                <div>
                  <Label>Target audience</Label>
                  <Input className="mt-1.5" defaultValue={mockMemory.targetAudience} />
                </div>
                <div>
                  <Label>Successful hooks (learned)</Label>
                  <div className="mt-1.5 space-y-1.5">
                    {mockMemory.successfulHooks.map((h) => (
                      <div key={h} className="rounded-lg border border-teal/20 bg-teal-dim/40 px-3 py-2 text-xs text-teal">
                        {h}
                      </div>
                    ))}
                  </div>
                </div>
                <Button onClick={save}>{saved ? <><Check className="h-4 w-4" /> Saved</> : "Save changes"}</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="keys">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-gold" />
                  <CardTitle>API keys</CardTitle>
                </div>
                <CardDescription>Stored encrypted, never exposed to the browser</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <KeyRow label="Gemini API key" env="GEMINI_API_KEY" set />
                <KeyRow label="FLUX Schnell API key" env="FLUX_API_KEY" set />
                <KeyRow label="YouTube OAuth client" env="YOUTUBE_CLIENT_ID" set />
                <KeyRow label="Instagram Graph API token" env="INSTAGRAM_ACCESS_TOKEN" set />
                <KeyRow label="TikTok Content Posting API" env="TIKTOK_CLIENT_KEY" />
                <KeyRow label="NewsAPI key" env="NEWSAPI_KEY" />
                <KeyRow label="Reddit API credentials" env="REDDIT_CLIENT_ID" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-indigo-soft" />
                  <CardTitle>Notification preferences</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                <ToggleRow label="Render complete" description="Notify when production finishes" defaultChecked />
                <ToggleRow label="Trend alerts" description="High-opportunity topics detected" defaultChecked />
                <ToggleRow label="CTR below target" description="Thumbnail predicted under your threshold" defaultChecked />
                <ToggleRow label="Weekly performance digest" description="Every Monday at 9:00 AM" defaultChecked />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

function ToggleRow({
  label,
  description,
  defaultChecked,
}: {
  label: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border py-3.5 last:border-0">
      <div>
        <p className="text-sm text-ink">{label}</p>
        <p className="text-xs text-ink-muted">{description}</p>
      </div>
      <Switch defaultChecked={defaultChecked} />
    </div>
  );
}

function KeyRow({ label, env, set }: { label: string; env: string; set?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-surface-2/40 p-3.5">
      <div>
        <p className="text-sm text-ink">{label}</p>
        <p className="font-mono text-[11px] text-ink-faint">{env}</p>
      </div>
      {set ? (
        <Badge variant="teal"><Check className="h-3 w-3" /> Configured</Badge>
      ) : (
        <Button size="sm" variant="secondary">Add key</Button>
      )}
    </div>
  );
}
