"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import dynamic from "next/dynamic";

const ThreeAbout = dynamic(() => import("@/components/ThreeAbout"), {
  ssr: false,
});
const ThreeWave = dynamic(() => import("@/components/ThreeWave"), {
  ssr: false,
});
import {
  Cpu,
  Rocket,
  Terminal,
  Briefcase,
  Zap,
  GraduationCap,
  MapPin,
  Code2,
  Layers,
  Gauge,
  Sparkles,
  User,
  Orbit,
} from "lucide-react";

// --- Smooth Counter Component ---
const ScrollCounter = ({ value, suffix = "" }) => {
  const ref = useRef(null);
  const [displayValue, setDisplayValue] = useState(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end center"],
  });
  const count = useTransform(scrollYProgress, [0.1, 0.2], [0, value]);
  const springValue = useSpring(count, { damping: 30, stiffness: 60 });
  useMotionValueEvent(springValue, "change", (latest) => {
    setDisplayValue(Math.floor(latest));
  });
  return (
    <motion.span ref={ref} className="tabular-nums">
      {displayValue}
      {suffix}
    </motion.span>
  );
};

// --- Spotlight + subtle tilt card (light & dark) ---
const SpotlightCard = ({ children, className = "" }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [0, 400], [2.5, -2.5]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 600], [-2.5, 2.5]), {
    stiffness: 180,
    damping: 22,
  });

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
      className={`group relative rounded-[2rem] border border-black/5 dark:border-white/10
      bg-white/90 dark:bg-neutral-950/75 backdrop-blur-md p-6 sm:p-8 overflow-hidden
      shadow-sm hover:shadow-xl transition-shadow duration-500 ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-[2rem] opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useTransform(
            [mouseX, mouseY],
            ([x, y]) =>
              `radial-gradient(420px circle at ${x}px ${y}px, rgba(var(--primary-rgb), 0.1), transparent 80%)`,
          ),
        }}
      />
      {children}
    </motion.div>
  );
};

const bullets = [
  {
    icon: <Layers size={16} />,
    title: "MERN & Next.js Expert",
    text: "Full-stack Expert: Building robust MERN & Next.js apps from scratch.",
  },
  {
    icon: <User size={16} />,
    title: "Solo Developer",
    text: "Independent solo developer handling frontend UI, backend architecture, and database design.",
  },
  {
    icon: <Rocket size={16} />,
    title: "End-to-End Execution",
    text: "End-to-end execution of the entire project lifecycle, from initial logic to final deployment.",
  },
  {
    icon: <Gauge size={16} />,
    title: "Performance Focus",
    text: "Prioritizing clean code, high performance, and scalability for real-world usability.",
  },
  {
    icon: <Sparkles size={16} />,
    title: "Optimized UX",
    text: "Optimized delivery focusing on the perfect balance between functionality and user experience.",
  },
];

const journey = [
  {
    period: "2015 — 2017",
    title: "Diploma in ECE",
    text: "Sankar Institute of Polytechnic, Tirunelveli 627358",
    icon: <GraduationCap size={16} />,
  },
  {
    period: "2024 — 2025",
    title: "NxtWave Intensive 3.0",
    text: "MERN Stack · Full Stack Specialization",
    icon: <Cpu size={16} />,
  },
  {
    period: "Now",
    title: "Full-Stack Developer",
    text: "MERN & Next.js — Design. Code. Deploy.",
    icon: <Code2 size={16} />,
  },
];

const AboutSection = () => {
  const stats = [
    { label: "Experience", value: 1, suffix: "+ Years", icon: <Briefcase size={18} /> },
    { label: "Projects", value: 10, suffix: "+", icon: <Rocket size={18} /> },
    { label: "Tech Stack", value: "Full Stack", isStatic: true, icon: <Zap size={18} /> },
  ];

  return (
    <section id="about" className="pt-16 pb-20 relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 bg-primary/5 blur-[110px] rounded-full opacity-60 dark:opacity-100" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 bg-primary/10 blur-[130px] rounded-full opacity-40 dark:opacity-100" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Heading */}
        <div className="flex flex-col mb-12 items-start">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3 text-primary font-mono text-xs tracking-[0.3em] uppercase mb-4"
          >
            <span className="w-10 h-0.5 bg-primary/30" />
            About My Journey
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-extrabold tracking-tighter text-foreground"
          >
            Design. Code. <span className="text-primary">Deploy.</span>
          </motion.h2>
        </div>

        {/* Bento row 1: story + Three.js panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            className="lg:col-span-7"
          >
            <SpotlightCard className="h-full bg-linear-to-br from-white to-neutral-50/50 dark:from-neutral-900 dark:to-background">
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center gap-3 mb-7">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
                    <Terminal size={22} />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                    who_am_i.js
                  </span>
                  <span className="ml-auto inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    <span className="ping-dot h-1.5 w-1.5 rounded-full bg-foreground" />
                    Available
                  </span>
                </div>

                <h3 className="text-2xl md:text-[2rem] font-bold mb-7 text-foreground leading-[1.15] tracking-tight">
                  MERN &amp; Next.js Full-Stack Developer
                </h3>

                <ul className="space-y-3 mb-8">
                  {bullets.map((b, i) => (
                    <motion.li
                      key={b.title}
                      initial={{ opacity: 0, x: -16 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.07 }}
                      className="flex items-start gap-3.5 rounded-2xl border border-transparent p-3 -m-1 transition-colors hover:border-black/5 hover:bg-black/[0.02] dark:hover:border-white/10 dark:hover:bg-white/[0.04]"
                    >
                      <span className="mt-0.5 shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
                        {b.icon}
                      </span>
                      <span className="text-sm leading-6">
                        <span className="font-semibold text-foreground">
                          {b.title} :{" "}
                        </span>
                        <span className="text-muted-foreground">{b.text}</span>
                      </span>
                    </motion.li>
                  ))}
                </ul>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-auto pt-7 border-t border-black/5 dark:border-white/5">
                  {stats.map((stat) => (
                    <motion.div
                      key={stat.label}
                      whileHover={{ y: -5 }}
                      className="flex flex-col p-5 rounded-2xl bg-black/[0.02] dark:bg-white/5 border border-black/5 dark:border-white/10 group transition-all"
                    >
                      <span className="text-primary/70 group-hover:text-primary transition-colors mb-3">
                        {stat.icon}
                      </span>
                      <span className="text-2xl font-black text-foreground">
                        {stat.isStatic ? (
                          stat.value
                        ) : (
                          <ScrollCounter value={stat.value} suffix={stat.suffix} />
                        )}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80 mt-1">
                        {stat.label}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Three.js journey panel — its own area, never over text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="relative h-full min-h-[26rem] lg:min-h-full overflow-hidden rounded-[2rem] border border-black/5 dark:border-white/10 bg-white/70 dark:bg-neutral-950/70 backdrop-blur-md shadow-sm">
              <ThreeAbout />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background/70"
              />
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground backdrop-blur-md">
                <Orbit size={12} />
                Journey Helix · Three.js
              </span>
              <span className="animate-float-slow absolute right-5 top-16 hidden sm:inline-flex rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground backdrop-blur-md">
                2015 → Now
              </span>
              <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-center gap-2">
                {["Design", "Code", "Deploy"].map((word) => (
                  <span
                    key={word}
                    className="rounded-full border border-border bg-background/75 px-3.5 py-1.5 text-xs font-bold tracking-wide text-foreground backdrop-blur-md"
                  >
                    {word}
                  </span>
                ))}
                <span className="ml-auto hidden sm:block font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/80">
                  Move mouse · Tilt
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Journey timeline */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          className="relative mt-6 rounded-[2rem] border border-black/5 dark:border-white/10 bg-white/90 dark:bg-neutral-950/75 backdrop-blur-md p-6 sm:p-8 shadow-sm overflow-hidden"
        >
          <div className="mb-7 flex items-center gap-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              My Journey
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-foreground/30 to-transparent" />
          </div>
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
            {/* beam line */}
            <div
              aria-hidden="true"
              className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-foreground/40 via-foreground/15 to-transparent md:left-0 md:right-0 md:top-[7px] md:bottom-auto md:h-px md:w-auto md:bg-gradient-to-r"
            />
            {journey.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="relative pl-10 md:pl-0 md:pt-10"
              >
                <span className="absolute left-0 top-1 md:top-0 flex h-4 w-4 items-center justify-center">
                  <span className="ping-dot absolute h-4 w-4 rounded-full bg-foreground/25" />
                  <span className="relative h-2 w-2 rounded-full bg-foreground" />
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-foreground">
                  {step.icon}
                  {step.period}
                </span>
                <h4 className="mt-3.5 text-lg font-black tracking-tight text-foreground">
                  {step.title}
                </h4>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {step.text}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bento row 2: education + certification */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
          >
            <SpotlightCard className="h-full overflow-hidden">
              <div className="absolute -right-4 -top-4 text-primary/5 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                <GraduationCap size={120} />
              </div>
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary border border-primary/20">
                    <GraduationCap size={24} />
                  </div>
                  <span className="text-sm font-bold px-3 py-1 bg-muted text-foreground rounded-full border border-border tracking-tighter font-mono">
                    Academic Profile
                  </span>
                </div>
                <h4 className="text-xl font-black text-foreground mb-4 tracking-tight">
                  Educational <span className="text-primary">Foundation</span>
                </h4>
                <div className="grid gap-3 mt-auto">
                  <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                    <span className="text-sm pb-1 font-bold text-primary tracking-widest">Course</span>
                    <p className="text-sm font-normal text-muted-foreground">Diploma in ECE</p>
                    <p className="text-xs font-normal text-muted-foreground">2015 — 2017</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                      <span className="text-sm pb-1 font-bold text-primary tracking-widest">Institution</span>
                      <p className="text-sm leading-6 font-normal text-muted-foreground">
                        Sankar Institute of Polytechnic
                      </p>
                    </div>
                    <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                      <span className="text-sm pb-1 font-bold text-primary tracking-widest">Location</span>
                      <p className="flex items-center gap-1.5 text-sm leading-6 font-normal text-muted-foreground">
                        <MapPin size={14} /> Tirunelveli
                      </p>
                      <p className="text-sm leading-6 font-normal text-muted-foreground">627358</p>
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: 0.08 }}
          >
            <SpotlightCard className="h-full overflow-hidden">
              <div className="absolute -right-4 -top-4 text-primary/5 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                <Cpu size={120} />
              </div>
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary border border-primary/20">
                    <Cpu size={24} />
                  </div>
                  <span className="text-sm font-bold px-3 py-1 bg-muted text-foreground rounded-full border border-border tracking-tighter font-mono">
                    Professional Certification
                  </span>
                </div>
                <h4 className="text-xl font-black text-foreground mb-4 tracking-tight">
                  MERN Stack
                </h4>
                <div className="grid gap-3 mt-auto">
                  <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                    <span className="text-sm pb-1 font-bold text-primary tracking-widest">Program</span>
                    <p className="text-sm leading-6 text-primary">NxtWave Intensive 3.0</p>
                    <p className="text-sm leading-6 font-normal text-muted-foreground">
                      Full Stack Specialization | 2024 — 2025
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["MongoDB", "Express.js", "React", "Node.js", "Next.js"].map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[11px] font-semibold tracking-wide text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>

        {/* Particle-wave strip */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          className="relative mt-6 h-40 md:h-48 overflow-hidden rounded-[2rem] border border-black/5 dark:border-white/10 bg-white/60 dark:bg-neutral-950/60 backdrop-blur-md"
        >
          <ThreeWave />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/70 via-transparent to-background/70"
          />
          <span className="absolute left-5 top-4 inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground backdrop-blur-md">
            <span className="ping-dot h-1.5 w-1.5 rounded-full bg-foreground" />
            Particle Wave · Three.js
          </span>
          <span className="absolute bottom-4 right-5 hidden sm:block font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/80">
            Design → Code → Deploy
          </span>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
