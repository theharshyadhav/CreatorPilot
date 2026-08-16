"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, ArrowRight, Check, TrendingUp, Sparkles } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { scriptAgent, platformOptimizationAgent, thumbnailAgent } from "@/lib/services/agents";
import { MasterContent, ContentVariant, PlatformFormat, ThumbnailConcept, FORMAT_META } from "@/lib/types";
import { FormatBadge } from "@/components/platforms/platform-badges";
import { cn } from "@/lib/utils";

const ALL_FORMATS: PlatformFormat[] = [
  "youtube_long",
  "youtube_short",
  "instagram_reel",
  "instagram_feed",
  "instagram_carousel",
  "tiktok_video",
];

const GRADIENTS = ["from-indigo-dim via-surface-2 to-gold-dim", "from-gold-dim via-surface-2 to-indigo-dim", "from-teal-dim via-surface-2 to-indigo-dim", "from-indigo-dim via-surface to-teal-dim"];

export default function ContentStudioPage() {
  const [master, setMaster] = useState<MasterContent | null>(null);
  const [loadingMaster, setLoadingMaster] = useState(true);
  const [selectedFormats, setSelectedFormats] = useState<PlatformFormat[]>(["youtube_long", "youtube_short", "instagram_reel", "tiktok_video"]);
  const [variants, setVariants] = useState<ContentVariant[] | null>(null);
  const [generatingVariants, setGeneratingVariants] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);

  const [thumbs, setThumbs] = useState<ThumbnailConcept[] | null>(null);
  const [loadingThumbs, setLoadingThumbs] = useState(true);
  const [selectedThumbId, setSelectedThumbId] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    scriptAgent.generateMasterContent("t1").then((m) => {
      setMaster(m);
      setLoadingMaster(false);
    });
    thumbnailAgent.generateConcepts("s1").then((res) => {
      setThumbs(res);
      setSelectedThumbId(res.find((t) => t.selected)?.id ?? res[0]?.id ?? null);
      setLoadingThumbs(false);
    });
  }, []);

  const toggleFormat = (f: PlatformFormat) => {
    setSelectedFormats((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const generateVariants = async () => {
    if (!master) return;
    setGeneratingVariants(true);
    const res = await platformOptimizationAgent.generateVariants(master.id, selectedFormats);
    setVariants(res);
    setGeneratingVariants(false);
  };

  const regenerateVariant = async (variant: ContentVariant) => {
    setRegeneratingId(variant.id);
    const updated = await platformOptimizationAgent.regenerateVariant(variant);
    setVariants((prev) => prev!.map((v) => (v.id === variant.id ? updated : v)));
    setRegeneratingId(null);
  };

  const updateVariant = (id: string, patch: Partial<ContentVariant>) => {
    setVariants((prev) => (prev ? prev.map((v) => (v.id === id ? { ...v, ...patch } : v)) : prev));
  };

  if (loadingMaster || !master) {
    return (
      <>
        <Topbar title="Content Studio" subtitle="Writing your master content…" />
        <div className="mx-auto max-w-6xl space-y-4 p-6">
          <div className="h-40 rounded-2xl shimmer-bg" />
          <div className="h-64 rounded-2xl shimmer-bg" />
        </div>
      </>
    );
  }

  return (
    <>
      <Topbar title="Content Studio" subtitle="One master script, adapted for every platform you target" />
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        {/* Master content */}
        <Card>
          <CardHeader>
            <CardTitle>Master content</CardTitle>
            <CardDescription>Research once, create once — every variant below derives from this</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input className="mt-1.5" value={master.title} onChange={(e) => setMaster({ ...master, title: e.target.value })} />
            </div>
            <Tabs defaultValue="long">
              <TabsList>
                <TabsTrigger value="long">Long script</TabsTrigger>
                <TabsTrigger value="medium">Medium script</TabsTrigger>
                <TabsTrigger value="short">Short script</TabsTrigger>
                <TabsTrigger value="hook">Hook-only</TabsTrigger>
              </TabsList>
              <TabsContent value="long">
                <Textarea className="min-h-[160px]" value={master.longScript} onChange={(e) => setMaster({ ...master, longScript: e.target.value })} />
              </TabsContent>
              <TabsContent value="medium">
                <Textarea className="min-h-[160px]" value={master.mediumScript} onChange={(e) => setMaster({ ...master, mediumScript: e.target.value })} />
              </TabsContent>
              <TabsContent value="short">
                <Textarea className="min-h-[160px]" value={master.shortScript} onChange={(e) => setMaster({ ...master, shortScript: e.target.value })} />
              </TabsContent>
              <TabsContent value="hook">
                <Textarea className="min-h-[100px]" value={master.hookOnly} onChange={(e) => setMaster({ ...master, hookOnly: e.target.value })} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Platform targeting */}
        <Card>
          <CardHeader>
            <CardTitle>Target platforms</CardTitle>
            <CardDescription>Platform Optimization Agent adapts caption, hashtags, pacing, CTA, and duration for each</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ALL_FORMATS.map((f) => {
                const meta = FORMAT_META[f];
                const checked = selectedFormats.includes(f);
                return (
                  <label
                    key={f}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                      checked ? "border-indigo/50 bg-indigo-dim/30" : "border-border bg-surface-2/40 hover:border-border-strong"
                    )}
                  >
                    <Checkbox checked={checked} onCheckedChange={() => toggleFormat(f)} className="mt-0.5" />
                    <div>
                      <p className="text-sm text-ink">{meta.label}</p>
                      <p className="text-[11px] text-ink-faint">{meta.aspect} · {meta.durationHint}</p>
                    </div>
                  </label>
                );
              })}
            </div>
            <Button className="mt-5" disabled={generatingVariants || selectedFormats.length === 0} onClick={generateVariants}>
              <Sparkles className={`h-3.5 w-3.5 ${generatingVariants ? "animate-pulse" : ""}`} />
              {generatingVariants ? "Adapting for each platform…" : "Generate platform variants"}
            </Button>
          </CardContent>
        </Card>

        {/* Variants */}
        {variants && variants.length > 0 && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {variants.map((v) => (
              <Card key={v.id} className="p-5">
                <div className="flex items-center justify-between">
                  <FormatBadge format={v.format} />
                  <Badge variant="teal">{v.predictedEngagement}% predicted engagement</Badge>
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <Label>Caption</Label>
                    <Textarea className="mt-1.5 min-h-[70px]" value={v.caption} onChange={(e) => updateVariant(v.id, { caption: e.target.value })} />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {v.hashtags.map((h) => (
                      <Badge key={h} variant="outline">{h}</Badge>
                    ))}
                  </div>
                  <div>
                    <Label>CTA</Label>
                    <Input className="mt-1.5" value={v.cta} onChange={(e) => updateVariant(v.id, { cta: e.target.value })} />
                  </div>
                  <p className="text-[11px] text-ink-faint">{v.pacingNotes}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-[11px] text-ink-faint">
                    {v.durationSeconds > 0 ? `${v.durationSeconds}s` : "static post"}
                  </span>
                  <Button size="sm" variant="secondary" disabled={regeneratingId === v.id} onClick={() => regenerateVariant(v)}>
                    <RefreshCw className={`h-3.5 w-3.5 ${regeneratingId === v.id ? "animate-spin" : ""}`} /> Regenerate
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Visuals */}
        <Card>
          <CardHeader>
            <CardTitle>Visuals</CardTitle>
            <CardDescription>Generated concepts, ranked by predicted CTR — used as the YouTube thumbnail and cover frame elsewhere</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {loadingThumbs || !thumbs
              ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-video rounded-xl shimmer-bg" />)
              : thumbs
                  .slice()
                  .sort((a, b) => b.predictedCtr - a.predictedCtr)
                  .map((t, i) => {
                    const isSelected = selectedThumbId === t.id;
                    return (
                      <div key={t.id} className={cn("overflow-hidden rounded-xl border", isSelected ? "border-indigo/60 ring-1 ring-indigo/40" : "border-border")}>
                        <div className={cn("relative flex aspect-video items-end bg-gradient-to-br p-4", GRADIENTS[i % GRADIENTS.length])}>
                          {i === 0 && (
                            <Badge variant="gold" className="absolute left-3 top-3">
                              <TrendingUp className="h-3 w-3" /> Top predicted
                            </Badge>
                          )}
                          <p className="text-xl font-extrabold uppercase leading-tight tracking-tight text-white drop-shadow-lg">
                            {t.concept.split(",")[0]}
                          </p>
                        </div>
                        <div className="flex items-center justify-between p-3">
                          <span className="font-mono text-xs text-teal">CTR {t.predictedCtr}%</span>
                          <Button size="sm" variant={isSelected ? "default" : "secondary"} onClick={() => setSelectedThumbId(t.id)}>
                            {isSelected ? <><Check className="h-3.5 w-3.5" /> Selected</> : "Select"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button size="lg" disabled={!variants || variants.length === 0} onClick={() => router.push("/production")}>
            Approve content set, start production <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </>
  );
}
