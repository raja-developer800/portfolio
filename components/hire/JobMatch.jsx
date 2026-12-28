"use client";

import { useState } from "react";
import { Check, Copy, Minus, ScanSearch } from "lucide-react";
import { SAMPLE_JOB } from "@/data/portfolio";
import { introduction } from "@/lib/introduction";
import HireCard, { field, outline } from "./HireCard";

export default function JobMatch({ job, onChange, match, className }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(introduction(match));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the text can still be opened and selected below.
    }
  };
  const total = match.found.length + match.missing.length;
  return (
    <HireCard
      icon={ScanSearch}
      title="Am I right for your role?"
      text="Paste your job description. You see what I have already used and where, and what I would still need to learn."
      className={className}
    >
      <label htmlFor="job-post" className="mt-5 text-sm font-semibold text-foreground">
        Job description
      </label>
      <textarea
        id="job-post"
        rows={5}
        value={job}
        onChange={(event) => onChange(event.target.value)}
        placeholder="We are looking for a developer who knows…"
        className={`${field} mt-2 resize-y py-3 leading-relaxed`}
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">The text stays in your browser.</p>
        <button type="button" className={outline} onClick={() => onChange(job ? "" : SAMPLE_JOB)}>
          {job ? "Clear" : "Try a sample post"}
        </button>
      </div>

      <div aria-live="polite" className="mt-5 border-t border-border pt-5">
        {!job.trim() && (
          <p className="text-base text-muted-foreground">Your result appears here as you paste.</p>
        )}
        {job.trim() && !total && (
          <p className="text-base text-foreground">
            No tool names found yet. Add the part of the post that lists the skills.
          </p>
        )}
        {total > 0 && (
          <>
            <p className="text-lg font-semibold text-foreground">
              {match.found.length} of {total} tools I already use
            </p>
            <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {match.found.map((tool) => (
                <li key={tool.name} className="flex gap-3">
                  <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{tool.name}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {tool.projects.length ? tool.projects.join(", ") : "In my skill list"}
                    </p>
                  </div>
                </li>
              ))}
              {match.missing.map((name) => (
                <li key={name} className="flex gap-3">
                  <Minus size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="font-semibold text-foreground">{name}</p>
                    <p className="text-sm text-muted-foreground">Not on my list yet</p>
                  </div>
                </li>
              ))}
            </ul>
            {match.found.length > 0 && (
              <details className="mt-6 rounded-2xl border border-border p-4">
                <summary className="cursor-pointer font-semibold text-foreground">
                  My application for this role
                </summary>
                <p className="mt-3 text-sm leading-relaxed break-words whitespace-pre-line text-foreground">
                  {introduction(match)}
                </p>
                <button type="button" onClick={copy} className={`${outline} mt-4`}>
                  {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                  {copied ? "Copied" : "Copy the text"}
                </button>
              </details>
            )}
          </>
        )}
      </div>
    </HireCard>
  );
}
