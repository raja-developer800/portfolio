"use client";

import { Link } from "react-scroll";
import { ArrowRight, Github, Linkedin } from "lucide-react";
import SkillSystem from "@/components/three/SkillSystem";
import { CONTACT } from "@/data/portfolio";

const iconLink =
  "grid size-12 place-items-center rounded-full border border-border transition-colors hover:bg-accent";

export default function HomeSection() {
  return (
    <section id="home" className="overflow-hidden pt-28 pb-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12 lg:gap-8 lg:px-12">
        <div className="lg:col-span-5 lg:pt-10">
          <p className="text-base text-muted-foreground">{CONTACT.name}, full-stack developer</p>
          <h1 className="mt-4 font-display text-3xl leading-tight text-foreground sm:text-4xl xl:text-5xl xl:leading-tight">
            I connect the parts into one product.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            I build websites and web apps with React, Next.js, Node.js and SQL. I write code by
            hand and use AI tools where they help. Pick a project and watch its skills connect.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="projects"
              href="#projects"
              smooth
              duration={500}
              offset={-70}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 pill rounded-full bg-primary px-6 font-semibold text-primary-foreground transition-opacity hover:opacity-85"
            >
              View my work <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href={CONTACT.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={iconLink}>
              <Github size={20} />
            </a>
            <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={iconLink}>
              <Linkedin size={20} />
            </a>
          </div>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <SkillSystem />
        </div>
      </div>
    </section>
  );
}
