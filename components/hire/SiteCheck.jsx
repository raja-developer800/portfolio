"use client";

import { useState } from "react";
import { Activity, ArrowUpRight, RefreshCw } from "lucide-react";
import { PROJECTS } from "@/data/portfolio";
import HireCard, { solid } from "./HireCard";

const LIVE = PROJECTS.filter((project) => project.link);

export default function SiteCheck({ className }) {
  const [phase, setPhase] = useState("idle");
  const [result, setResult] = useState(null);

  const run = async () => {
    setPhase("busy");
    try {
      const response = await fetch("/api/sites");
      if (!response.ok) throw new Error(String(response.status));
      setResult(await response.json());
      setPhase("done");
    } catch {
      setPhase("failed");
    }
  };

  const status = (id) => {
    if (phase === "busy") return "Checking…";
    const site = result?.sites.find((entry) => entry.id === id);
    if (!site) return "Not checked yet";
    if (site.ok) return `Online, answered in ${site.ms} ms`;
    return site.status ? `Answered with error ${site.status}` : "No answer";
  };

  return (
    <HireCard
      icon={Activity}
      title="Check my live work"
      text="My server opens each project now and reports the answer. Results are never more than a minute old."
      className={className}
    >
      <ul className="mt-5 divide-y divide-border border-y border-border" aria-live="polite">
        {LIVE.map((project) => {
          const site = phase === "done" && result.sites.find((entry) => entry.id === project.id);
          const dot = !site ? "bg-muted-foreground/40" : site.ok ? "bg-emerald-500" : "bg-red-500";
          return (
            <li key={project.id}>
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-16 items-center gap-3 py-3 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${dot} ${phase === "busy" ? "animate-pulse" : ""}`} />
                <span className="mr-auto min-w-0">
                  <span className="block font-semibold text-foreground">{project.title}</span>
                  <span className="block text-sm text-muted-foreground">{status(project.id)}</span>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              </a>
            </li>
          );
        })}
      </ul>
      {phase === "failed" && (
        <p role="alert" className="mt-4 text-sm text-foreground">
          The check did not run. Try again, or open a project from the list.
        </p>
      )}
      <div className="mt-auto pt-6">
        <button type="button" onClick={run} disabled={phase === "busy"} className={solid}>
          <RefreshCw size={16} aria-hidden="true" className={phase === "busy" ? "animate-spin motion-reduce:animate-none" : ""} />
          {result ? "Check again" : "Check now"}
        </button>
      </div>
    </HireCard>
  );
}
