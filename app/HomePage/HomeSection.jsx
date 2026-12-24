"use client";

import React from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import dynamic from "next/dynamic";

const ThreeHero = dynamic(() => import("@/components/ThreeHero"), {
  ssr: false,
});
import { ArrowRight, Github, Linkedin } from "lucide-react";
import { RiNextjsFill, RiTailwindCssFill } from "react-icons/ri";
import { FaNodeJs, FaReact } from "react-icons/fa";
import { DiMongodb } from "react-icons/di";
import { SiExpress } from "react-icons/si";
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

  const techs = [
    {
      name: "Next.js",
      info: "Web Applications",
      icon: <RiNextjsFill size={24} />,
    },
    {
      name: "React",
      info: "UI Development",
      icon: <FaReact size={24} />,
    },
    {
      name: "Node.js",
      info: "Backend Development",
      icon: <FaNodeJs size={24} />,
    },
    {
      name: "Tailwind CSS",
      info: "Interface Styling",
      icon: <RiTailwindCssFill size={24} />,
    },
    {
      name: "Express.js",
      info: "API Development",
      icon: <SiExpress size={24} />,
    },
    {
      name: "MongoDB",
      info: "Data Management",
      icon: <DiMongodb size={26} />,
    },
  ];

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
        justify-center
        overflow-hidden
        min-h-[100svh]
        pt-24
        pb-10
        sm:pt-24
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

      {/* Three.js particle sphere + rings (neutral theme) */}
      <ThreeHero />

      {/* Mouse lighting + readability vignette (text side stays clear) */}
      <Spotlight />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-background/80 via-background/30 to-background lg:bg-gradient-to-r lg:from-background lg:via-background/70 lg:via-45% lg:to-transparent lg:to-75%" />

      {/* Floating badges around the globe (desktop) */}
      <div aria-hidden="true" className="pointer-events-none absolute right-[6%] top-[18%] z-[2] hidden lg:block">
        <div className="animate-float rounded-2xl border border-border bg-background/70 px-4 py-2.5 font-mono text-xs tracking-widest backdrop-blur-md">NEXT.JS 16</div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute right-[24%] bottom-[34%] z-[2] hidden lg:block">
        <div className="animate-float-slow rounded-2xl border border-border bg-background/70 px-4 py-2.5 font-mono text-xs tracking-widest backdrop-blur-md">AI INTEGRATIONS</div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute right-[4%] bottom-[24%] z-[2] hidden lg:block">
        <div className="animate-float rounded-full border border-border bg-background/70 px-4 py-2 font-mono text-xs tracking-widest backdrop-blur-md" style={{ animationDelay: "1.4s" }}>THREE.JS</div>
      </div>

      <div
        className="
          relative
          z-10
          w-full
          max-w-7xl
          mx-auto
          px-4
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
          className="mx-auto max-w-2xl lg:mx-0 lg:max-w-[42rem]"
        >
          {/* Availability badge */}
          <div className="mb-5 flex justify-center lg:justify-start">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-background/70 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground backdrop-blur-md">
              <span className="ping-dot h-2 w-2 rounded-full bg-foreground" />
              Available for projects
            </span>
          </div>

          {/* Heading */}

          <h1
            className="
              text-4xl
              sm:text-4xl
              md:text-5xl
              lg:text-6xl
              xl:text-7xl
              font-bold
              font-sans
              tracking-tight
              mb-0
              leading-[1.02]
              sm:leading-[1.1]
            "
          >
            Building Digital <br className="hidden sm:block" />
            <span className="heading-accent">Experiences</span> with Code
          </h1>

          {/* Typing roles */}
          <p className="mt-4 font-mono text-sm tracking-wide text-muted-foreground sm:text-base md:text-lg">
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
              text-sm
              md:text-lg
              mt-4
              sm:mt-5
              mb-6
              md:mb-8
              leading-[1.55]
              sm:leading-relaxed
              px-2
              sm:px-0
            "
          >
            I specialize in building high-performance web applications using
            Next.js, React, and modern AI integrations. Focused on clean code
            and seamless user experiences.
          </p>

          {/* Buttons */}

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="
                w-full
                sm:w-auto
                bg-primary
                text-primary-foreground
                px-8
                py-3.5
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

            <div className="flex items-center gap-3 sm:gap-4">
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
            mt-8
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
          animation: homeTechMarquee 24s linear infinite;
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




        @media (min-width: 768px) {
          .home-tech-track {
            gap: 16px;
            animation-duration: 28s;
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
