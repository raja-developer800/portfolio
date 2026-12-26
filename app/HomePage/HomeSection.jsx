"use client";

import React from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import dynamic from "next/dynamic";

const ThreeHero = dynamic(() => import("@/components/ThreeHero"), {
  ssr: false,
});
import { ArrowRight, Github, Linkedin, Orbit, Sparkles } from "lucide-react";
import { RiNextjsFill, RiTailwindCssFill } from "react-icons/ri";
import { FaNodeJs, FaReact } from "react-icons/fa";
import {
  SiClaude,
  SiExpress,
  SiGithub,
  SiHostinger,
  SiMongodb,
  SiMysql,
  SiOpenai,
  SiRender,
  SiThreedotjs,
  SiVercel,
} from "react-icons/si";
import { SKILLS } from "@/lib/skills";
import TypingText from "@/components/TypingText";
import Spotlight from "@/components/Spotlight";

const HomeSection = () => {
  const { scrollY } = useScroll();
  // Gentle parallax on the text block only. No opacity fade and the
  // marquee is outside this transform, so nothing hides/clips on scroll.
  const heroY = useSpring(useTransform(scrollY, [0, 600], [0, 26]), {
    stiffness: 60,
    damping: 20,
  });

  // Shared skill list (lib/skills.js) — same source as the globe
  // labels, so nothing repeats in the hero.
  const skillIcons = {
    "Next.js": <RiNextjsFill size={24} />,
    React: <FaReact size={24} />,
    "Node.js": <FaNodeJs size={24} />,
    "Express.js": <SiExpress size={24} />,
    MongoDB: <SiMongodb size={24} />,
    MySQL: <SiMysql size={24} />,
    "Tailwind CSS": <RiTailwindCssFill size={24} />,
    "Three.js": <SiThreedotjs size={24} />,
    GitHub: <SiGithub size={24} />,
    Vercel: <SiVercel size={24} />,
    Render: <SiRender size={24} />,
    Hostinger: <SiHostinger size={24} />,
    Claude: <SiClaude size={24} />,
    Antigravity: <Orbit size={24} />,
    Codex: <SiOpenai size={24} />,
    AI: <Sparkles size={24} />,
  };
  const techs = SKILLS.map((skill) => ({
    ...skill,
    icon: skillIcons[skill.name],
  }));

  /*
   * Duplicate the technologies so the marquee can loop continuously.
   * The second copy starts immediately after the first copy.
   */
  const marqueeTechs = [...techs, ...techs];

  return (
    <section
      id="home"
      className="
        relative
        flex
        flex-col
        items-center
        justify-start
        sm:justify-center
        overflow-hidden
        min-h-[100svh]
        pt-[88px]
        pb-4
        sm:pt-24
        sm:pb-10
        lg:pt-20
        lg:pb-8
      "
    >
      {/* Background Glow */}
      <div
        className="
          absolute
          top-1/2
          left-1/2
          -translate-x-1/2
          -translate-y-1/2
          w-75
          md:w-125
          h-75
          md:h-125
          bg-primary/10
          blur-[80px]
          md:blur-[120px]
          rounded-full
          z-0
        "
      />

      {/* Mouse lighting + readability vignette (text side stays clear) */}
      <Spotlight />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-background/80 via-background/30 to-background lg:bg-gradient-to-r lg:from-background lg:via-background/70 lg:via-45% lg:to-transparent lg:to-75%" />

      <div
        className="
          relative
          z-10
          w-full
          max-w-7xl
          mx-auto
          flex
          flex-1
          flex-col
          sm:block
          sm:flex-none
          px-5
          sm:px-6
          lg:px-12
          text-center
          lg:text-left
        "
      >
        {/* ================================================================
            HERO CONTENT
        ================================================================= */}

        <motion.div
          style={{ y: heroY }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 mx-auto w-full max-w-2xl sm:mt-0 lg:mx-0 lg:max-w-[42rem]"
        >
          {/* Availability badge */}
          <div className="mb-[2.5svh] flex justify-center sm:mb-5 lg:justify-start">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-background/70 px-4 py-2 font-mono sm:py-1.5 text-[11px] uppercase tracking-[0.22em] text-muted-foreground backdrop-blur-md">
              <span className="ping-dot h-2 w-2 rounded-full bg-foreground" />
              Available for projects
            </span>
          </div>

          {/* Heading */}

          <h1
            className="
              text-[clamp(2.35rem,5.6svh,3rem)] [@media(max-height:780px)_and_(max-width:639px)]:text-[2.25rem]
              sm:text-4xl
              md:text-5xl
              lg:text-6xl
              xl:text-7xl
              font-bold
              font-sans
              tracking-tight
              mb-0
              leading-[1.08]
              sm:leading-[1.1]
            "
          >
            Building Digital <br className="hidden sm:block" />
            <span className="heading-accent">Experiences</span> with Code
          </h1>

          {/* Typing roles */}
          <p className="mt-[2.5svh] font-mono text-[15px] tracking-wide text-muted-foreground sm:mt-4 sm:text-base md:text-lg">
            I build{" "}
            <TypingText
              words={[
                "Next.js web apps",
                "React interfaces",
                "AI-powered products",
                "Three.js experiences",
                "fast, clean backends",
              ]}
              className="font-semibold text-foreground"
            />
          </p>

          {/* Description */}

          <p
            className="
              text-muted-foreground
              max-w-xl
              mx-auto
              lg:mx-0
              text-[15px]
              sm:text-sm
              md:text-lg
              mt-[2svh]
              sm:mt-5
              mb-[3svh]
              sm:mb-6
              md:mb-8
              leading-[clamp(1.5rem,3.5svh,1.9rem)]
              [@media(max-height:780px)_and_(max-width:639px)]:leading-[1.55rem]
              sm:leading-relaxed
              px-1
              sm:px-0
            "
          >
            I specialize in building high-performance web applications using
            Next.js, React, and modern AI integrations. Focused on clean code
            and seamless user experiences.
          </p>

          {/* Buttons */}

          <div className="flex flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="
                flex-1
                sm:flex-none
                sm:w-auto
                bg-primary
                text-primary-foreground
                px-8
                py-4
                sm:py-4
                rounded-full
                font-bold
                flex
                items-center
                justify-center
                gap-2
                group
                transition-all
                text-sm
                md:text-base
              "
            >
              View My Work
              <ArrowRight
                size={18}
                className="
                  group-hover:translate-x-1
                  transition-transform
                "
              />
            </motion.button>

            {/* Social Links */}

            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              <motion.a
                whileHover={{ y: -3 }}
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="
                  p-3
                  rounded-full
                  border
                  border-border
                  bg-background/50
                  hover:bg-accent
                  transition-colors
                "
                aria-label="GitHub"
              >
                <Github size={20} />
              </motion.a>

              <motion.a
                whileHover={{ y: -3 }}
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="
                  p-3
                  rounded-full
                  border
                  border-border
                  bg-background/50
                  hover:bg-accent
                  transition-colors
                "
                aria-label="LinkedIn"
              >
                <Linkedin size={20} />
              </motion.a>
            </div>
          </div>
        </motion.div>

        {/* Solar system: below the text on mobile/tablet, right half on desktop */}
        <div className="relative z-0 mx-auto mt-2 h-[315px] w-full max-w-xl sm:h-[400px] lg:absolute lg:right-0 lg:top-1/2 lg:mt-0 lg:h-[600px] lg:w-[52%] lg:max-w-none lg:-translate-y-[56%]">
          <ThreeHero />
        </div>

        {/* Ring legend — mobile only (in-canvas ring names would collide) */}
        <p className="relative z-10 mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground sm:hidden">
          <span>Frontend</span>
          <span aria-hidden="true">·</span>
          <span>Backend &amp; Data</span>
          <span aria-hidden="true">·</span>
          <span>Deploy</span>
          <span aria-hidden="true">·</span>
          <span>AI Tools</span>
        </p>

        {/* ================================================================
            TECHNOLOGY MARQUEE
        ================================================================= */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.8,
            duration: 0.6,
          }}
          className="
            relative
            z-10
            mt-auto
            pt-[3svh]
            sm:pt-0
            sm:mt-10
            lg:mt-12
            w-full
            shrink-0
            overflow-hidden
          "
        >
          {/* Left Fade */}

          <div
            className="
              pointer-events-none
              absolute
              left-0
              top-0
              bottom-0
              w-16
              sm:w-24
              z-20
              bg-gradient-to-r
              from-background
              to-transparent
            "
          />

          {/* Right Fade */}

          <div
            className="
              pointer-events-none
              absolute
              right-0
              top-0
              bottom-0
              w-16
              sm:w-24
              z-20
              bg-gradient-to-l
              from-background
              to-transparent
            "
          />

          {/* Marquee */}

          <div className="home-tech-marquee">
            <div className="home-tech-track">
              {marqueeTechs.map((tech, index) => (
                <motion.div
                  key={`${tech.name}-${index}`}
                  className="
                    home-tech-card
                    group
                    shrink-0
                    flex
                    items-center
                    gap-3
                    rounded-2xl
                    border
                    border-border/80
                    bg-background/70
                    backdrop-blur-md
                    px-4
                    py-3
                    sm:px-5
                    sm:py-3.5
                    transition-colors
                    duration-300
                    hover:border-primary/50
                    hover:bg-primary/[0.04]
                  "
                >
                  {/* Icon Box */}

                  <div
                    className="
                      flex
                      h-9
                      w-9
                      sm:h-10
                      sm:w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-border
                      bg-muted/60
                      text-foreground
                      transition-all
                      duration-300
                      group-hover:border-primary/40
                      group-hover:text-primary
                    "
                  >
                    {tech.icon}
                  </div>

                  {/* Technology Name */}

                  <div className="text-left">
                    <p
                      className="
                        whitespace-nowrap
                        text-xs
                        sm:text-sm
                        font-semibold
                        tracking-wide
                        text-foreground
                        group-hover:text-primary
                        transition-colors
                        duration-300
                      "
                    >
                      {tech.name}
                    </p>

                    <p
                      className="
                        hidden
                        sm:block
                        mt-0.5
                        text-xs
                        uppercase
                        tracking-[0.18em]
                        text-muted-foreground
                      "
                    >
                      {tech.info}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ================================================================
          MARQUEE STYLES
      ================================================================= */}

      <style>{`
        .home-tech-marquee {
          width: 100%;
          overflow: hidden;
          position: relative;
        }

        .home-tech-track {
          display: flex;
          width: max-content;
          align-items: center;
          gap: 12px;
          animation: homeTechMarquee 44s linear infinite;
          will-change: transform;
        }

        @keyframes homeTechMarquee {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(calc(-50% - 6px));
          }
        }




        .home-tech-marquee:hover .home-tech-track {
          animation-play-state: paused;
        }

        @media (min-width: 768px) {
          .home-tech-track {
            gap: 16px;
            animation-duration: 52s;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .home-tech-track {
            animation: none;
            transform: translateX(0);
          }
        }
      `}</style>
    </section>
  );
};

export default HomeSection;
