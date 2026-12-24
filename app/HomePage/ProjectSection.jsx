"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Github, ArrowUpRight } from "lucide-react";

const projects = [
  {
    id: 1,
    title: "AI Helpdesk System",
    description: "Enterprise ticketing platform with Gemini AI automation.",
    tags: ["Next.js", "Gemini", "Prisma"],
    image: "/project-ai.jpg",
    category: "Full Stack",
    stats: "40% Auto-solved",
    bgColor: "bg-slate-50 dark:bg-zinc-900/50",
  },
  {
    id: 2,
    title: "Movie Review Engine",
    description: "Automated blog with scheduled trailer releases.",
    tags: ["React", "Node.js", "MongoDB"],
    image: "/project-movie.jpg",
    category: "Automation",
    stats: "95+ SEO Score",
    bgColor: "bg-zinc-50 dark:bg-slate-900/50",
  },
  {
    id: 3,
    title: "Secure Client Portal",
    description: "Portal with remote code security kill-switch.",
    tags: ["Next.js", "Express", "Postgres"],
    image: "/project-secure.jpg",
    category: "Security",
    stats: "100% Secure",
    bgColor: "bg-neutral-50 dark:bg-zinc-900/50",
  },
  {
    id: 4,
    title: "E-Commerce Suite",
    description: "Modern headless commerce with Stripe integration.",
    tags: ["Next.js", "Stripe", "Tailwind"],
    image: "/project-shop.jpg",
    category: "Commerce",
    stats: "Fast Checkout",
    bgColor: "bg-slate-50 dark:bg-zinc-900/50",
  },
];

const ProjectsSection = () => {
  const carouselRef = useRef(null);
  const [fadeEdges, setFadeEdges] = useState({
    left: false,
    right: false,
  });

  const updateFadeEdges = () => {
    const carousel = carouselRef.current;

    if (!carousel) {
      setFadeEdges({ left: false, right: false });
      return;
    }

    const { scrollLeft, scrollWidth, clientWidth } = carousel;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    const hasScrollableContent = scrollWidth > clientWidth + 1;

    if (!hasScrollableContent) {
      setFadeEdges({ left: false, right: false });
      return;
    }

    const atStart = scrollLeft <= 1;
    const atEnd = scrollLeft >= maxScroll - 1;

    setFadeEdges({
      left: !atStart,
      right: !atEnd,
    });
  };

  useEffect(() => {
    const carousel = carouselRef.current;

    if (!carousel) return undefined;

    updateFadeEdges();

    const handleResize = () => {
      updateFadeEdges();
    };

    window.addEventListener("resize", handleResize);
    carousel.addEventListener("scroll", updateFadeEdges, {
      passive: true,
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      carousel.removeEventListener("scroll", updateFadeEdges);
    };
  }, []);

  return (
    <section id="projects" className="overflow-hidden bg-background pt-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <motion.div className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-primary">
              <span className="h-0.5 w-8 bg-primary/30" />
              Selected Portfolio
            </motion.div>

            <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
              Featured <span className="italic text-primary">Works</span>
            </h2>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div className="relative">
          {/* Left fade — only visible when content exists to the left */}
          {fadeEdges.left && (
            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                bottom-0
                left-0
                top-0
                z-20
                w-8
                bg-gradient-to-r
                from-background
                to-transparent
              "
            />
          )}

          {/* Right fade — only visible when content exists to the right */}
          {fadeEdges.right && (
            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                bottom-0
                right-0
                top-0
                z-20
                w-12
                bg-gradient-to-l
                from-background
                to-transparent
              "
            />
          )}

          <div
            ref={carouselRef}
            onScroll={updateFadeEdges}
            className="
              flex
              gap-4
              overflow-x-auto
              scroll-smooth
              snap-x
              snap-mandatory
              pb-1
              [scrollbar-width:none]
              [-ms-overflow-style:none]
              [&::-webkit-scrollbar]:hidden
            "
          >
            {projects.map((project) => (
              <motion.article
                key={project.id}
                data-project-card
                whileHover={{ y: -5 }}
                transition={{ duration: 0.25 }}
                className={`
                  group
                  flex
                  w-[235px]
                  flex-shrink-0
                  snap-start
                  flex-col
                  rounded-[1.5rem]
                  border
                  border-zinc-200
                  p-3.5
                  shadow-sm
                  transition-all
                  duration-500
                  hover:shadow-xl
                  hover:shadow-zinc-500/5
                  sm:w-[265px]
                  lg:w-[285px]
                  dark:border-zinc-800
                  ${project.bgColor}
                `}
              >
                {/* Thumbnail */}
                <div
                  className="
                    relative mb-4
                    h-32 w-full
                    overflow-hidden
                    rounded-[1rem]
                    border border-black/5
                    bg-zinc-200
                    dark:border-white/5
                    dark:bg-zinc-800
                    sm:h-36
                    lg:h-40
                  "
                >
                  <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/25 to-transparent" />

                  <div className="flex h-full w-full items-center justify-center bg-zinc-300 text-[9px] font-mono uppercase tracking-widest text-zinc-400 dark:bg-zinc-900">
                    Project Preview
                  </div>

                  <div className="absolute left-2.5 top-2.5 z-20 rounded-lg bg-white/90 px-2 py-1 text-[7px] font-black uppercase tracking-widest text-foreground backdrop-blur-sm dark:bg-black/80">
                    {project.category}
                  </div>
                </div>

                {/* Content */}
                <div className="px-1">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="line-clamp-1 text-sm font-bold tracking-wide text-foreground transition-colors group-hover:text-primary">
                      {project.title}
                    </h3>

                    <a
                      href={project.link || "#"}
                      aria-label={`Open ${project.title}`}
                      className="shrink-0 text-zinc-400 transition-colors hover:text-primary"
                    >
                      <ArrowUpRight size={15} />
                    </a>
                  </div>

                  <p className="mb-3 line-clamp-2 text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {project.description}
                  </p>

                  {/* Tags */}
                  <div
                    className="
                      csg-tag-scroll
                      mb-4
                      flex
                      max-w-full
                      gap-1.5
                      overflow-x-auto
                      overflow-y-hidden
                      whitespace-nowrap
                      pb-0.5
                      [scrollbar-width:none]
                      [-ms-overflow-style:none]
                      [&::-webkit-scrollbar]:hidden
                    "
                  >
                    {project.tags.map((tag, index) => (
                      <div
                        key={tag}
                        className="
                          group/tag
                          relative
                          inline-flex
                          h-8
                          shrink-0
                          items-center
                          overflow-hidden
                          rounded-full
                          border
                          border-blue-200
                          bg-blue-50/70
                          px-2.5
                          shadow-sm
                          transition-all
                          duration-300
                          hover:border-blue-300
                          hover:bg-blue-50
                          dark:border-blue-400/15
                          dark:bg-blue-500/[0.06]
                          dark:hover:border-blue-400/25
                          dark:hover:bg-blue-500/[0.10]
                        "
                      >
                        <motion.div
                          initial={{ x: "-150%" }}
                          animate={{ x: "150%" }}
                          transition={{
                            repeat: Infinity,
                            duration: 4 + index * 0.6,
                            ease: "easeInOut",
                            repeatDelay: 1 + index * 0.5,
                          }}
                          className="
                            pointer-events-none
                            absolute
                            inset-0
                            z-0
                            h-full
                            w-full
                            skew-x-[-25deg]
                            bg-gradient-to-r
                            from-transparent
                            via-blue-500/10
                            to-transparent
                            dark:via-blue-300/[0.08]
                          "
                        />

                        <span
                          className="
                            relative
                            z-10
                            text-[7px]
                            font-semibold
                            tracking-[0.06em]
                            text-blue-700
                            transition-colors
                            dark:text-blue-300
                            group-hover/tag:text-blue-800
                            dark:group-hover/tag:text-blue-200
                          "
                        >
                          {tag.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <span className="text-[8px] font-black uppercase tracking-tighter text-zinc-400">
                      {project.stats}
                    </span>

                    <Github
                      size={13}
                      className="
                        cursor-pointer
                        text-zinc-400
                        transition-colors
                        hover:text-blue-600
                        dark:hover:text-blue-300
                      "
                    />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
