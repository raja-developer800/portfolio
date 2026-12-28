"use client";

import { motion } from "framer-motion";
import { Clapperboard, LifeBuoy, Mountain, Smartphone, Tent } from "lucide-react";
import { PROJECTS } from "@/data/portfolio";

const ICONS = {
  streamside: Tent,
  nextshow: Clapperboard,
  "nextshow-app": Smartphone,
  hillsite: Mountain,
  helpdesk: LifeBuoy,
};

/** One bar with a lit pill that slides to the chosen project. On small screens the rest shrink to icons. */
export default function ProjectTabs({ index, touring, seconds, onPick }) {
  return (
    <div
      role="group"
      aria-label="Choose a project"
      className="tab-bar mx-auto flex w-full max-w-4xl items-stretch gap-0.5 rounded-2xl border border-border bg-card/80 p-1 backdrop-blur-md sm:gap-1 sm:p-1.5"
    >
      {PROJECTS.map((item, i) => {
        const Icon = ICONS[item.id];
        const selected = i === index;
        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.title}
            aria-pressed={selected}
            onClick={() => onPick(i)}
            className={`relative flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-xl px-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:min-h-14 sm:px-3 lg:flex-1 ${
              selected
                ? "min-w-0 flex-1 text-background"
                : "text-muted-foreground hover:bg-accent hover:text-foreground max-lg:w-11 max-lg:shrink-0 sm:max-lg:w-24"
            }`}
          >
            {selected && (
              <motion.span
                layoutId="project-pill"
                transition={{ type: "spring", stiffness: 340, damping: 32 }}
                className="pill absolute inset-0 overflow-hidden rounded-xl bg-foreground"
              >
                {touring && (
                  <span
                    key={item.id}
                    className="tour-line absolute inset-x-0 bottom-0 h-1 origin-left bg-background/35"
                    style={{ animationDuration: `${seconds}s` }}
                  />
                )}
              </motion.span>
            )}
            <Icon size={19} aria-hidden="true" className={`relative shrink-0 ${selected ? "max-[379px]:hidden" : ""}`} />
            <span
              className={`relative truncate text-sm font-semibold ${selected ? "" : "max-lg:hidden"}`}
            >
              {item.title}
            </span>
          </button>
        );
      })}
    </div>
  );
}
