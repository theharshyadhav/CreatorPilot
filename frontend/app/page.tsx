"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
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
  Star,
  Youtube,
  Instagram,
  Music2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const agents = [
  { icon: Search, label: "Research", desc: "Scans Reddit, Trends & News for demand" },
  { icon: Target, label: "Strategy", desc: "Ranks ideas against channel memory" },
  { icon: FileText, label: "Script", desc: "Writes one master script, every tier" },
  { icon: Wand2, label: "Platform Opt.", desc: "Adapts caption, hashtags, pacing per app" },
  { icon: ImageIcon, label: "Visuals", desc: "Generates covers, ranks by predicted CTR" },
  { icon: Clapperboard, label: "Production", desc: "Renders every aspect ratio automatically" },
  { icon: Share2, label: "Platform Engine", desc: "Publishes via YouTube/IG/TikTok adapters" },
  { icon: LineChart, label: "Analytics", desc: "Aggregates views, engagement, retention" },
  { icon: Brain, label: "Learning", desc: "Improves independently, per platform" },
];

const platforms = [
  { icon: Youtube, label: "YouTube", desc: "Long-form + Shorts" },
  { icon: Instagram, label: "Instagram", desc: "Reels, Feed, Carousels" },
  { icon: Music2, label: "TikTok", desc: "Trend-optimized videos" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] },
  }),
};

export default function LandingPage() {
  return (
    <div className="relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-radial-fade" />
      <div className="pointer-events-none fixed inset-0 bg-grid opacity-40 [mask-image:radial-gradient(60%_50%_at_50%_0%,black,transparent)]" />

      <Nav />

      {/* HERO */}
      <section className="relative mx-auto max-w-6xl px-6 pt-28 pb-20 text-center">
        <motion.div initial="hidden" animate="show" custom={0} variants={fadeUp}>
          <Badge variant="indigo" className="mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse" />
            Now running 40+ creator brands in private beta
          </Badge>
        </motion.div>

        <motion.h1
          initial="hidden"
          animate="show"
          custom={1}
          variants={fadeUp}
          className="mx-auto max-w-4xl text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl"
        >
          Not another AI video generator.
          <br />
          <span className="bg-signal-gradient bg-clip-text text-transparent">
            An AI employee for every platform you post to.
          </span>
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="show"
          custom={2}
          variants={fadeUp}
          className="mx-auto mt-6 max-w-2xl text-balance text-lg text-ink-muted"
        >
          CreatorPilot researches once, creates once, and adapts every asset for YouTube,
          Instagram, and TikTok automatically — captions, hashtags, pacing, aspect ratio, all
          tuned per platform — then learns from performance on each one independently.
        </motion.p>

        <motion.div
          initial="hidden"
          animate="show"
          custom={2}
          variants={fadeUp}
          className="mx-auto mt-6 flex max-w-lg items-center justify-center gap-6"
        >
          {platforms.map((p) => (
            <div key={p.label} className="flex items-center gap-1.5 text-xs text-ink-muted">
              <p.icon className="h-3.5 w-3.5" /> {p.label}
            </div>
          ))}
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={3}
          variants={fadeUp}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button size="lg" asChild>
            <Link href="/dashboard">
              Launch your channel <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/dashboard">Watch it run a channel</Link>
          </Button>
        </motion.div>

        {/* Signature: live agent pipeline rail */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto mt-20 max-w-5xl"
        >
          <Card className="overflow-hidden p-8">
            <div className="mb-8 flex items-center justify-between">
              <div className="text-left">
                <p className="text-eyebrow">Research once. Create once. Publish everywhere.</p>
                <p className="mt-1 text-sm text-ink-muted">
                  This is what runs, on repeat, without you.
                </p>
              </div>
              <Badge variant="teal">Autopilot: active</Badge>
            </div>
            <div className="relative flex items-start justify-between gap-1 overflow-x-auto">
              <div className="absolute left-0 right-0 top-6 h-px bg-border" />
              <div
                className="absolute left-0 top-6 h-px w-full bg-[length:200%_100%] bg-signal-gradient animate-flow-line"
                style={{ backgroundImage: "linear-gradient(90deg, #6E6BF5, #F2A93B, #6E6BF5)" }}
              />
              {agents.map((a, i) => (
                <div key={a.label} className="relative z-10 flex min-w-[64px] flex-1 flex-col items-center px-1 text-center">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                      i <= 4
                        ? "border-indigo/40 bg-indigo-dim text-indigo-soft"
                        : "border-border bg-surface-2 text-ink-faint"
                    }`}
                  >
                    <a.icon className="h-5 w-5" />
                  </div>
                  <p className="mt-2.5 text-xs font-medium text-ink">{a.label}</p>
                  <p className="mt-0.5 hidden text-[11px] leading-snug text-ink-faint lg:block">
                    {a.desc}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </section>

      {/* LOGOS / STATS */}
      <section className="border-y border-border bg-surface/40 py-10">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-6 text-center sm:grid-cols-4">
          {[
            ["112M+", "views managed"],
            ["40+", "channels in beta"],
            ["4.1x", "avg. output speed"],
            ["24/7", "autonomous uptime"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="text-2xl font-semibold tracking-tight text-ink">{n}</p>
              <p className="mt-1 text-xs text-ink-muted">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-28">
        <div className="mb-14 max-w-xl">
          <p className="text-eyebrow mb-3">The content loop</p>
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Nine agents. Every platform, one cycle.
          </h2>
          <p className="mt-3 text-ink-muted">
            Each agent has exactly one job, hands off to the next, and reports back what it learned —
            so the loop gets sharper every time it runs, on every platform independently.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((a, i) => (
            <motion.div
              key={a.label}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={i}
              variants={fadeUp}
            >
              <Card className="h-full p-6 transition-colors hover:border-border-strong">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo/30 bg-indigo-dim text-indigo-soft">
                  <a.icon className="h-5 w-5" />
                </div>
                <p className="mt-4 font-mono text-[11px] text-ink-faint">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 text-base font-semibold text-ink">{a.label} Agent</h3>
                <p className="mt-1.5 text-sm text-ink-muted">{a.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PLATFORMS */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-10 max-w-xl">
          <p className="text-eyebrow mb-3">One dashboard, every platform</p>
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Not three apps. One Platform Engine.
          </h2>
          <p className="mt-3 text-ink-muted">
            A single YouTube Adapter, Instagram Adapter, and TikTok Adapter live inside one
            Platform Engine — LinkedIn, X, and Facebook adapters are next.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {platforms.map((p, i) => (
            <motion.div key={p.label} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={fadeUp}>
              <Card className="flex items-center gap-4 p-6">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2 text-ink">
                  <p.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">{p.label}</p>
                  <p className="text-xs text-ink-muted">{p.desc}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* MODES */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-14 max-w-xl">
          <p className="text-eyebrow mb-3">Choose your altitude</p>
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Three modes. Same brain.
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              name: "Copilot",
              desc: "CreatorPilot drafts everything — script, thumbnails, edit. You approve each step before it goes live.",
              points: ["Full approval gate", "Best for building trust", "You stay in the loop"],
            },
            {
              name: "Autopilot",
              desc: "Research to publish, end to end, on your schedule. You get a daily digest, not a queue of tasks.",
              points: ["Zero-touch publishing", "Runs on your cadence", "Escalates only on risk"],
            },
            {
              name: "Growth",
              desc: "Publishing pauses. CreatorPilot mines analytics across every platform, refreshes thumbnails, and re-cuts Reels and Shorts from your back catalog.",
              points: ["Thumbnail A/B refresh", "Underperformer rescue", "Cross-platform re-cuts"],
            },
          ].map((m, i) => (
            <motion.div key={m.name} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={fadeUp}>
              <Card className="h-full p-7">
                <Badge variant={i === 0 ? "indigo" : i === 1 ? "gold" : "teal"}>{m.name} Mode</Badge>
                <p className="mt-4 text-sm text-ink-muted">{m.desc}</p>
                <ul className="mt-5 space-y-2.5">
                  {m.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-ink">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                      {p}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* DEMO */}
      <section className="mx-auto max-w-6xl px-6 py-28">
        <Card className="relative flex aspect-video items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-radial-fade" />
          <div className="relative flex flex-col items-center gap-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-signal-gradient text-bg shadow-lg">
              <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-6 w-6">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <p className="text-sm text-ink-muted">3 min product walkthrough — coming soon</p>
          </div>
        </Card>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-14 max-w-xl">
          <p className="text-eyebrow mb-3">From the beta</p>
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Creators running channels on autopilot
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            { q: "I stopped opening Premiere. My channel still posts three times a week.", n: "Priya S.", r: "Tech explainer channel, 210K subs" },
            { q: "The Learning Agent caught that my hooks were too long before I noticed the pattern myself.", n: "Marcus T.", r: "Finance education, 88K subs" },
            { q: "Growth Mode found four old videos worth re-thumbnailing. Views on those doubled in a week.", n: "Elena R.", r: "Productivity niche, 140K subs" },
          ].map((t, i) => (
            <motion.div key={t.n} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={fadeUp}>
              <Card className="h-full p-6">
                <div className="flex gap-0.5 text-gold">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="h-3.5 w-3.5 fill-gold" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink">"{t.q}"</p>
                <p className="mt-5 text-sm font-medium text-ink">{t.n}</p>
                <p className="text-xs text-ink-muted">{t.r}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-28">
        <div className="mb-14 max-w-xl">
          <p className="text-eyebrow mb-3">Pricing</p>
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Priced like a hire, not a tool
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            { name: "Copilot", price: "$79", period: "/mo", desc: "For creators who want AI to draft, not decide.", features: ["1 channel", "Manual approval on every step", "Unlimited scripts & thumbnails", "Basic analytics"], cta: "Start Copilot" },
            { name: "Autopilot", price: "$249", period: "/mo", desc: "Full end-to-end automation on your schedule.", features: ["3 channels", "Zero-touch publishing", "Channel memory & learning loop", "Priority rendering queue"], cta: "Start Autopilot", highlight: true },
            { name: "Growth", price: "Custom", period: "", desc: "Multi-channel networks and agencies.", features: ["Unlimited channels", "Team seats & approvals", "White-glove onboarding", "Dedicated success manager"], cta: "Talk to sales" },
          ].map((p, i) => (
            <motion.div key={p.name} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={fadeUp}>
              <Card className={`h-full p-7 ${p.highlight ? "border-indigo/50 bg-gradient-to-b from-indigo-dim/60 to-surface" : ""}`}>
                {p.highlight && <Badge variant="indigo" className="mb-4">Most popular</Badge>}
                <h3 className="text-lg font-semibold text-ink">{p.name}</h3>
                <p className="mt-1 text-sm text-ink-muted">{p.desc}</p>
                <p className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-ink">{p.price}</span>
                  <span className="text-sm text-ink-muted">{p.period}</span>
                </p>
                <ul className="mt-6 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-ink-muted">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> {f}
                    </li>
                  ))}
                </ul>
                <Button className="mt-7 w-full" variant={p.highlight ? "default" : "secondary"} asChild>
                  <Link href="/dashboard">{p.cta}</Link>
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 pb-28 text-center">
        <Card className="bg-signal-gradient-soft p-14">
          <h2 className="text-3xl font-semibold tracking-tight text-ink">
            Your channel doesn't need more hours. It needs a loop.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-ink-muted">
            Set up your channel once. CreatorPilot keeps it running.
          </p>
          <Button size="lg" className="mt-7" asChild>
            <Link href="/dashboard">
              Get started free <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </Card>
      </section>

      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 glass">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-signal-gradient">
            <div className="h-2.5 w-2.5 rounded-sm bg-bg" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-ink">CreatorPilot</span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-ink-muted md:flex">
          <a href="#features" className="hover:text-ink">Product</a>
          <a href="#pricing" className="hover:text-ink">Pricing</a>
          <Link href="/dashboard" className="hover:text-ink">Dashboard</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">Sign in</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/dashboard">Get started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-ink-faint sm:flex-row">
        <span>© 2026 CreatorPilot. Not affiliated with YouTube, Instagram, TikTok, or their parent companies.</span>
        <div className="flex gap-5">
          <a href="#" className="hover:text-ink-muted">Privacy</a>
          <a href="#" className="hover:text-ink-muted">Terms</a>
          <a href="#" className="hover:text-ink-muted">Status</a>
        </div>
      </div>
    </footer>
  );
}
