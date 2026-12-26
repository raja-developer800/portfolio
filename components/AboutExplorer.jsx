"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AppWindow,
  Bot,
  Briefcase,
  CloudUpload,
  Database,
  GraduationCap,
  Layers,
  MousePointerClick,
  Server,
  Wrench,
  Code2,
  Cpu,
  MonitorSmartphone,
} from "lucide-react";
import { SKILLS } from "@/lib/skills";

/**
 * Useful interactive panel for the About section.
 * A recruiter can understand in seconds: what he builds, which skills
 * he uses, and how he got here — by tapping tabs and items.
 * Background is a quiet grid; content is always the top layer.
 */

const TABS = [
  { id: "services", label: "What I Build", icon: <Briefcase size={14} /> },
  { id: "skills", label: "Skills", icon: <Layers size={14} /> },
  { id: "journey", label: "Journey", icon: <GraduationCap size={14} /> },
];

const SERVICES = [
  {
    id: "web-apps",
    icon: <AppWindow size={18} />,
    title: "Web Apps & Websites",
    short: "Fast, responsive sites and dashboards",
    detail:
      "Portfolio sites, business websites and full web applications with clean UI, dark/light mode and mobile-first layouts.",
    tools: ["Next.js", "React", "Tailwind CSS"],
    outcome: "Visitors get a fast page that works on phone, tablet and desktop.",
  },
  {
    id: "apis",
    icon: <Server size={18} />,
    title: "APIs & Backend",
    short: "Login, data and business logic",
    detail:
      "REST APIs, authentication and database design that power the frontend — structured, secure and ready to scale.",
    tools: ["Node.js", "Express.js", "MongoDB", "MySQL"],
    outcome: "Your app data stays organised and loads quickly.",
  },
  {
    id: "ai",
    icon: <Bot size={18} />,
    title: "AI Integrations",
    short: "Chat, content and smart features",
    detail:
      "AI-powered features inside real products — assistants, content generation and automation using modern AI tools.",
    tools: ["AI", "Claude", "Codex", "Antigravity"],
    outcome: "Repetitive work becomes automatic for your users.",
  },
  {
    id: "deploy",
    icon: <CloudUpload size={18} />,
    title: "Deployment & Hosting",
    short: "From code to live website",
    detail:
      "GitHub workflow with preview deployments first, then production — so every change is checked before it goes live.",
    tools: ["GitHub", "Vercel", "Render", "Hostinger"],
    outcome: "Your site stays live, updated and easy to maintain.",
  },
];

const SKILL_GROUPS = [
  {
    id: "frontend",
    icon: <MonitorSmartphone size={18} />,
    title: "Frontend",
    short: "What users see and tap",
    names: ["Next.js", "React", "Tailwind CSS", "Three.js"],
    detail: "Interfaces, animations and 3D experiences that feel smooth on every screen size.",
  },
  {
    id: "backend",
    icon: <Server size={18} />,
    title: "Backend",
    short: "APIs and server logic",
    names: ["Node.js", "Express.js"],
    detail: "Server-side logic, REST APIs and authentication behind the interface.",
  },
  {
    id: "database",
    icon: <Database size={18} />,
    title: "Database",
    short: "Where app data lives",
    names: ["MongoDB", "MySQL"],
    detail: "Both NoSQL and SQL — chosen to fit the app, not forced on it.",
  },
  {
    id: "tools-ai",
    icon: <Wrench size={18} />,
    title: "Tools & AI",
    short: "Ship faster, deploy safely",
    names: ["GitHub", "Vercel", "Render", "Hostinger", "Claude", "Antigravity", "Codex", "AI"],
    detail: "Version control, hosting and AI coding tools used in the daily workflow.",
  },
];

const JOURNEY = [
  {
    id: "diploma",
    icon: <GraduationCap size={18} />,
    period: "2015 — 2017",
    title: "Diploma in ECE",
    short: "Sankar Institute, Tirunelveli",
    detail:
      "Electronics foundation — circuits, systems and problem-solving that later made programming concepts click faster.",
  },
  {
    id: "nxtwave",
    icon: <Cpu size={18} />,
    period: "2024 — 2025",
    title: "NxtWave Intensive 3.0",
    short: "MERN Stack specialization",
    detail:
      "Full-stack training in MongoDB, Express, React and Node.js — building complete apps end to end, not just tutorials.",
  },
  {
    id: "now",
    icon: <Code2 size={18} />,
    period: "Now",
    title: "Full-Stack Developer",
    short: "MERN & Next.js · Design. Code. Deploy.",
    detail:
      "Building and deploying real projects solo — from UI design to database to live hosting, including this portfolio.",
  },
];

const skillInfo = (name) => SKILLS.find((s) => s.name === name)?.info;

export default function AboutExplorer() {
  const [tab, setTab] = useState("services");
  const [serviceId, setServiceId] = useState(SERVICES[0].id);
  const [groupId, setGroupId] = useState(SKILL_GROUPS[0].id);
  const [journeyId, setJourneyId] = useState(JOURNEY[2].id);
  const tabRefs = useRef([]);

  const service = SERVICES.find((s) => s.id === serviceId);
  const group = SKILL_GROUPS.find((g) => g.id === groupId);
  const step = JOURNEY.find((j) => j.id === journeyId);

  function onTabKeyDown(e, index) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next =
      (index + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  }

  const itemButton = (active) =>
    `flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 ${
      active
        ? "border-foreground/40 bg-foreground/[0.06] dark:bg-white/[0.08] shadow-sm"
        : "border-black/5 bg-black/[0.02] hover:border-black/15 hover:bg-black/[0.04] dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/25 dark:hover:bg-white/[0.06]"
    }`;

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-black/5 bg-white/90 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-neutral-950/75">
      {/* Quiet background grid — behind content, never over text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-25 [background-image:linear-gradient(to_right,rgba(127,127,127,0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgba(127,127,127,0.14)_1px,transparent_1px)] [background-size:36px_36px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/10 blur-[80px]"
      />

      <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            <MousePointerClick size={12} />
            Explore · Tap to see
          </span>
          <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/80">
            16 skills · 3 stages
          </span>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="About explorer"
          className="mb-5 grid grid-cols-3 gap-1.5 rounded-2xl border border-black/5 bg-black/[0.03] p-1.5 dark:border-white/10 dark:bg-white/[0.04]"
        >
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => (tabRefs.current[i] = el)}
              role="tab"
              id={`about-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`about-panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs sm:py-2.5 font-bold tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 sm:text-sm ${
                tab === t.id
                  ? "bg-foreground text-background shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.icon}
              <span className="hidden min-[420px]:inline">{t.label}</span>
              <span className="min-[420px]:hidden">
                {t.id === "services" ? "Build" : t.label}
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === "services" && (
            <motion.div
              key="services"
              role="tabpanel"
              id="about-panel-services"
              aria-labelledby="about-tab-services"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex flex-1 flex-col"
            >
              <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
                {SERVICES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setServiceId(s.id)}
                    aria-pressed={serviceId === s.id}
                    className={itemButton(serviceId === s.id)}
                  >
                    <span className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
                      {s.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold leading-5 text-foreground">
                        {s.title}
                      </span>
                      <span className="block text-xs leading-5 text-muted-foreground">
                        {s.short}
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="mt-4 flex-1 rounded-2xl border border-black/5 bg-background/70 p-5 dark:border-white/10"
                >
                  <h4 className="text-base font-black tracking-tight text-foreground">
                    {service.title}
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {service.detail}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {service.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-border bg-muted px-3 py-1 font-mono text-[11px] font-semibold text-foreground"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 border-t border-black/5 pt-3 text-sm font-semibold leading-6 text-foreground dark:border-white/10">
                    → {service.outcome}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {tab === "skills" && (
            <motion.div
              key="skills"
              role="tabpanel"
              id="about-panel-skills"
              aria-labelledby="about-tab-skills"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex flex-1 flex-col"
            >
              <div className="grid grid-cols-2 gap-2.5">
                {SKILL_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setGroupId(g.id)}
                    aria-pressed={groupId === g.id}
                    className={itemButton(groupId === g.id)}
                  >
                    <span className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
                      {g.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold leading-5 text-foreground">
                        {g.title}
                      </span>
                      <span className="block text-xs leading-5 text-muted-foreground">
                        {g.names.length} skills
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={group.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="mt-4 flex-1 rounded-2xl border border-black/5 bg-background/70 p-5 dark:border-white/10"
                >
                  <h4 className="text-base font-black tracking-tight text-foreground">
                    {group.title}
                    <span className="ml-2 text-sm font-semibold text-muted-foreground">
                      {group.short}
                    </span>
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {group.detail}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {group.names.map((name) => (
                      <li
                        key={name}
                        className="flex items-baseline justify-between gap-3 border-b border-black/5 pb-2 last:border-0 last:pb-0 dark:border-white/10"
                      >
                        <span className="text-sm font-bold text-foreground">{name}</span>
                        <span className="text-right text-xs text-muted-foreground">
                          {skillInfo(name)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {tab === "journey" && (
            <motion.div
              key="journey"
              role="tabpanel"
              id="about-panel-journey"
              aria-labelledby="about-tab-journey"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex flex-1 flex-col"
            >
              <div className="relative space-y-2.5">
                <div
                  aria-hidden="true"
                  className="absolute bottom-4 left-[27px] top-4 w-px bg-gradient-to-b from-foreground/35 via-foreground/15 to-transparent"
                />
                {JOURNEY.map((j) => (
                  <button
                    key={j.id}
                    onClick={() => setJourneyId(j.id)}
                    aria-pressed={journeyId === j.id}
                    className={`${itemButton(journeyId === j.id)} relative`}
                  >
                    <span className="relative shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
                      {j.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] font-bold tracking-wider text-muted-foreground">
                        {j.period}
                      </span>
                      <span className="block text-sm font-bold leading-5 text-foreground">
                        {j.title}
                      </span>
                      <span className="block text-xs leading-5 text-muted-foreground">
                        {j.short}
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="mt-4 flex-1 rounded-2xl border border-black/5 bg-background/70 p-5 dark:border-white/10"
                >
                  <h4 className="text-base font-black tracking-tight text-foreground">
                    {step.title}
                    <span className="ml-2 font-mono text-xs font-bold text-muted-foreground">
                      {step.period}
                    </span>
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
