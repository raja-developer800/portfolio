"use client";

import { scroller } from "react-scroll";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import SkillIcon from "@/components/SkillIcon";
import { SHOW_PROJECT } from "@/components/three/SkillSystem";
import { PROJECTS, SKILL_BY_ID } from "@/data/portfolio";

const showInSystem = (id) => {
  window.dispatchEvent(new CustomEvent(SHOW_PROJECT, { detail: id }));
  // On phones the 3D view sits below the headline, so scroll to it directly.
  scroller.scrollTo("skill-system", { smooth: true, duration: 600, offset: -90 });
};

function ProjectCard({ project, wide }) {
  return (
    <article
      className={`flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-7 ${wide ? "lg:col-span-3" : "lg:col-span-2"}`}
    >
      <div className="relative">
        <div className="stack-line" aria-hidden="true" />
        <ul className="relative flex justify-between" aria-label="Built with">
          {project.stack.map((id) => (
            <li key={id} className="flex w-10 flex-col items-center">
              <span
                title={SKILL_BY_ID[id].name}
                className="grid size-10 place-items-center rounded-full border border-border bg-card"
              >
                <SkillIcon id={id} size={18} />
                <span className="sr-only">{SKILL_BY_ID[id].name}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 text-sm text-muted-foreground">{project.kind}</p>
      <h3 className="mt-1 text-xl font-semibold text-foreground">{project.title}</h3>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">{project.description}</p>
      <ul className="mt-4 mb-6 list-disc space-y-1 pl-5 text-sm leading-relaxed text-foreground marker:text-hand">
        {project.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-1 text-sm font-medium">
        <button
          type="button"
          onClick={() => showInSystem(project.id)}
          className="min-h-11 cursor-pointer text-hand underline-offset-4 hover:underline"
        >
          Show connections in 3D
        </button>
        {project.link && (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 text-foreground underline-offset-4 hover:underline"
          >
            {project.link.includes("github.com") ? "View code" : "Visit site"}
            <span className="sr-only"> for {project.title}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

export default function ProjectsSection() {
  return (
    <section id="projects" className="border-t border-border py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeading title="Projects">
          The line on each card runs through the tools the project uses, from the screen to the
          server and data.
        </SectionHeading>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {PROJECTS.map((project, i) => (
            <ProjectCard key={project.id} project={project} wide={i < 2} />
          ))}
        </div>
      </div>
    </section>
  );
}
