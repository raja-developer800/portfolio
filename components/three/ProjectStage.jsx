"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { GROUP_TONE, PROJECTS, SKILL_BY_ID } from "@/data/portfolio";
import ChoiceButton from "@/components/ChoiceButton";
import SkillIcon from "@/components/SkillIcon";
import { useScene } from "./useScene";

const loadScene = () => import("./projectScene");
const arrow =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-tone text-background transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const side = "absolute! top-[36%] z-[20000] max-sm:hidden";

export default function ProjectStage() {
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const dragStart = useRef(null);
  const project = PROJECTS[index];
  const state = useMemo(() => ({ projectId: project.id }), [project]);
  const hostRef = useScene(loadScene, state);

  // Tour the projects until the visitor takes over, and only while in view.
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
      threshold: 0.5,
    });
    observer.observe(hostRef.current);
    const timer = setInterval(() => {
      if (visible) setIndex((current) => (current + 1) % PROJECTS.length);
    }, 6500);
    return () => {
      clearInterval(timer);
      observer.disconnect();
    };
  }, [touched, hostRef]);

  const go = (next) => {
    setTouched(true);
    setIndex((next + PROJECTS.length) % PROJECTS.length);
  };

  const onPointerDown = (event) => {
    if (event.target.closest("button, a")) return;
    dragStart.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (dragStart.current === null) return;
    const moved = (event.clientX - dragStart.current) / event.currentTarget.clientWidth;
    event.currentTarget.dataset.drag = String(moved * 1.4);
  };
  const onPointerEnd = (event) => {
    if (dragStart.current === null) return;
    const moved = event.clientX - dragStart.current;
    dragStart.current = null;
    event.currentTarget.dataset.drag = "0";
    if (event.type === "pointerup" && Math.abs(moved) > 45) go(index + (moved < 0 ? 1 : -1));
  };

  return (
    <div data-tone={project.tone}>
      <div className="flex flex-wrap gap-2 sm:justify-center" role="group" aria-label="Choose a project">
        {PROJECTS.map((item, i) => (
          <ChoiceButton key={item.id} tone={item.tone} selected={i === index} onClick={() => go(i)}>
            {item.title}
          </ChoiceButton>
        ))}
      </div>

      <div
        ref={hostRef}
        role="group"
        aria-label="Projects in 3D. Swipe or use the arrow buttons."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className="scene mt-4 h-[28rem] cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing sm:h-[32rem] lg:h-[36rem]"
      >
        {project.stack.map((id, i) => (
          <span
            key={i}
            data-node={i}
            data-on="true"
            data-tone={GROUP_TONE[SKILL_BY_ID[id].group]}
            className="node"
          >
            <SkillIcon id={id} />
            <span className="node-label">{SKILL_BY_ID[id].name}</span>
          </span>
        ))}
        <button type="button" aria-label="Previous project" onClick={() => go(index - 1)} className={`${arrow} ${side} left-6`}>
          <ChevronLeft size={24} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next project" onClick={() => go(index + 1)} className={`${arrow} ${side} right-6`}>
          <ChevronRight size={24} aria-hidden="true" />
        </button>
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <article className="mt-6 grid min-h-[26rem] content-start gap-6 rounded-3xl border-2 border-tone/50 bg-card/85 p-5 sm:min-h-0 sm:p-8 md:min-h-60 md:grid-cols-12 md:gap-10">
          <div className="min-w-0 md:col-span-7">
            <div className="flex items-start gap-2">
              <div className="mr-auto min-w-0">
                <h3 className="text-xl font-semibold text-tone min-[360px]:text-2xl sm:text-3xl">{project.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{project.kind}</p>
              </div>
              {/* On phones the arrows live here, so they never cover the screen. */}
              <button type="button" aria-label="Previous project" onClick={() => go(index - 1)} className={`${arrow} sm:hidden`}>
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next project" onClick={() => go(index + 1)} className={`${arrow} sm:hidden`}>
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-4 text-base leading-relaxed text-foreground">{project.description}</p>
          </div>
          <div className="min-w-0 md:col-span-5">
            <ul className="list-disc space-y-2 pl-5 text-base text-foreground marker:text-tone">
              {project.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-tone px-5 font-semibold text-background transition-opacity hover:opacity-85"
              >
                Visit {project.linkText} <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
            {project.imageNote && (
              <p className="mt-6 text-sm text-muted-foreground">{project.imageNote}</p>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
