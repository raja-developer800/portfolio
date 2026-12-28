"use client";

import { FileText, Printer } from "lucide-react";
import HireCard, { solid } from "./HireCard";
import ResumeSheet from "./ResumeSheet";

export default function ResumeCard({ className }) {
  return (
    <HireCard
      icon={FileText}
      title="Take my resume"
      text="One A4 page for your file or your team, always up to date with this website."
      className={className}
    >
      <div
        aria-hidden="true"
        className="relative mx-auto mt-6 h-64 w-full lg:h-auto lg:min-h-64 lg:flex-1 max-w-[22rem] overflow-hidden rounded-t-xl border border-b-0 border-border bg-white"
      >
        <ResumeSheet className="origin-top-left scale-[0.34] p-9 sm:scale-[0.49]" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-white to-transparent" />
      </div>
      <div className="mt-auto border-t border-border pt-6">
        <button type="button" onClick={() => window.print()} className={solid}>
          <Printer size={16} aria-hidden="true" /> Save as PDF or print
        </button>
        <p className="mt-3 text-sm text-muted-foreground">Choose “Save as PDF” in the print window.</p>
      </div>
    </HireCard>
  );
}
