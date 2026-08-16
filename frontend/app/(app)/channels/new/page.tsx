"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Sparkles, Check } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { PlatformIcon } from "@/components/platforms/platform-badges";
import { Platform, PLATFORM_META } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEPS = ["Identity", "Platforms", "Audience & cadence", "Creative style", "Goals"];

interface FormData {
  name: string;
  niche: string;
  platforms: Platform[];
  audience: string;
  postingFrequency: string;
  videoLength: string;
  tone: string;
  language: string;
  artStyle: string;
  voice: string;
  thumbnailStyle: string;
  goals: string;
}

const initial: FormData = {
  name: "",
  niche: "",
  platforms: ["youtube"],
  audience: "",
  postingFrequency: "3x per week",
  videoLength: "8-12 min",
  tone: "Calm, direct, a little contrarian",
  language: "English",
  artStyle: "Minimal flat illustration",
  voice: "Warm male narrator",
  thumbnailStyle: "Bold text overlay, high-contrast",
  goals: "",
};

export default function CreateChannelPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(initial);
  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();

  const set = (k: keyof FormData, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const togglePlatform = (p: Platform) =>
    setForm((f) => ({
      ...f,
      platforms: f.platforms.includes(p) ? f.platforms.filter((x) => x !== p) : [...f.platforms, p],
    }));

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  const generate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setDone(true);
      setTimeout(() => router.push("/dashboard"), 1400);
    }, 1800);
  };

  return (
    <>
      <Topbar title="Create channel" subtitle="CreatorPilot builds a Channel Memory from this profile" />
      <div className="mx-auto max-w-2xl p-6">
        {/* Progress */}
        <div className="mb-8 flex items-center gap-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 flex-col gap-2">
              <div className={`h-1 rounded-full ${i <= step ? "bg-signal-gradient" : "bg-surface-3"}`} />
              <span className={`text-[11px] ${i === step ? "text-ink" : "text-ink-faint"}`}>{label}</span>
            </div>
          ))}
        </div>

        <Card className="p-7">
          {done ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-dim text-teal">
                <Check className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-ink">Channel profile created</p>
              <p className="text-xs text-ink-muted">Taking you to the dashboard…</p>
            </div>
          ) : generating ? (
            <div className="flex flex-col items-center gap-4 py-14 text-center">
              <Sparkles className="h-8 w-8 animate-pulse text-indigo-soft" />
              <div>
                <p className="text-sm text-ink">Building Channel Memory for "{form.name || "your channel"}"</p>
                <p className="mt-1 text-xs text-ink-muted">Priming Research, Strategy & Script agents…</p>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {step === 0 && (
                  <>
                    <Field label="Channel name">
                      <Input placeholder="e.g. Deep Focus Lab" value={form.name} onChange={(e) => set("name", e.target.value)} />
                    </Field>
                    <Field label="Niche">
                      <Input placeholder="e.g. Productivity for developers" value={form.niche} onChange={(e) => set("niche", e.target.value)} />
                    </Field>
                    <Field label="Language">
                      <SelectField value={form.language} onChange={(v) => set("language", v)} options={["English", "Spanish", "Hindi", "Portuguese", "German"]} />
                    </Field>
                  </>
                )}
                {step === 1 && (
                  <Field label="Where should CreatorPilot publish?">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {(["youtube", "instagram", "tiktok"] as Platform[]).map((p) => {
                        const checked = form.platforms.includes(p);
                        return (
                          <label
                            key={p}
                            className={cn(
                              "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                              checked ? "border-indigo/50 bg-indigo-dim/30" : "border-border bg-surface-2/40 hover:border-border-strong"
                            )}
                          >
                            <Checkbox checked={checked} onCheckedChange={() => togglePlatform(p)} className="mt-0.5" />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <PlatformIcon platform={p} className="h-3.5 w-3.5" />
                                <span className="text-sm text-ink">{PLATFORM_META[p].label}</span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-ink-faint">
                                {p === "youtube" ? "Long-form + Shorts" : p === "instagram" ? "Reels, Feed, Carousels" : "Trend-optimized videos"}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    <p className="mt-3 text-xs text-ink-faint">
                      You can connect accounts later in Platforms — this just tells the Platform Optimization
                      Agent which variants to generate by default.
                    </p>
                  </Field>
                )}
                {step === 2 && (
                  <>
                    <Field label="Target audience">
                      <Textarea placeholder="Who is this channel for?" value={form.audience} onChange={(e) => set("audience", e.target.value)} />
                    </Field>
                    <Field label="Posting frequency">
                      <SelectField value={form.postingFrequency} onChange={(v) => set("postingFrequency", v)} options={["Daily", "3x per week", "2x per week", "Weekly"]} />
                    </Field>
                    <Field label="Video length">
                      <SelectField value={form.videoLength} onChange={(v) => set("videoLength", v)} options={["Under 3 min (Shorts)", "5-8 min", "8-12 min", "12-20 min"]} />
                    </Field>
                  </>
                )}
                {step === 3 && (
                  <>
                    <Field label="Preferred tone">
                      <Input value={form.tone} onChange={(e) => set("tone", e.target.value)} />
                    </Field>
                    <Field label="Art style">
                      <SelectField value={form.artStyle} onChange={(v) => set("artStyle", v)} options={["Minimal flat illustration", "Photorealistic", "3D render", "Hand-drawn sketch", "Bold pop art"]} />
                    </Field>
                    <Field label="Voice">
                      <SelectField value={form.voice} onChange={(v) => set("voice", v)} options={["Warm male narrator", "Warm female narrator", "Energetic male", "Energetic female", "Calm neutral"]} />
                    </Field>
                    <Field label="Thumbnail style">
                      <SelectField value={form.thumbnailStyle} onChange={(v) => set("thumbnailStyle", v)} options={["Bold text overlay, high-contrast", "Minimal, no text", "Face reaction + arrows", "Cinematic still"]} />
                    </Field>
                  </>
                )}
                {step === 4 && (
                  <Field label="Creator goals">
                    <Textarea
                      placeholder="e.g. 100K subs by Q2, 8% avg CTR, build a course funnel"
                      value={form.goals}
                      onChange={(e) => set("goals", e.target.value)}
                    />
                  </Field>
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {!generating && !done && (
            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={back} disabled={step === 0}>
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </Button>
              {step < STEPS.length - 1 ? (
                <Button size="sm" onClick={next}>
                  Continue <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button size="sm" onClick={generate}>
                  <Sparkles className="h-3.5 w-3.5" /> Generate channel profile
                </Button>
              )}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function SelectField({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>{o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
