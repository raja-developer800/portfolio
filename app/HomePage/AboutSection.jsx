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

const ThreeWave = dynamic(() => import("@/components/ThreeWave"), {
  ssr: false,
});
import {
  Cpu,
  Globe,
  Rocket,
  Terminal,
  Briefcase,
  Zap,
  Star,
  GraduationCap,
} from "lucide-react";

// --- Smooth Counter Component ---
const ScrollCounter = ({ value, suffix = "" }) => {
  const ref = useRef(null);
  const [displayValue, setDisplayValue] = useState(0);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end center"], // Trigger aagura area
  });

  // Scroll progress-ah base panni number-ah mathurom
  // "0.1" lerunthu "0.8" scroll progress kulla target value reach aagum (Slow & Steady)
  const count = useTransform(scrollYProgress, [0.1, 0.2], [0, value]);

  // Spring effect for "Butter Smooth" movement
  const springValue = useSpring(count, {
    damping: 30,
    stiffness: 60,
  });

  // MotionValue-la irunthu value-va yeduthu state-la update pandrom
  // Appothaan React-ala render panna mudiyum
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

// --- Optimized Spotlight Card (Works for both Light & Dark) ---
const SpotlightCard = ({ children, className = "" }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`group relative rounded-[2rem] border border-black/5 dark:border-white/10 
      bg-white/90 dark:bg-neutral-950/75 backdrop-blur-md p-8 overflow-hidden 
      shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-[2rem] opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useTransform(
            [mouseX, mouseY],
            ([x, y]) =>
              `radial-gradient(400px circle at ${x}px ${y}px, rgba(var(--primary-rgb), 0.1), transparent 80%)`,
          ),
        }}
      />
      {children}
    </div>
  );
};

const AboutSection = () => {
  const stats = [
    {
      label: "Experience",
      value: 1,
      suffix: "+ Years",
      icon: <Briefcase size={18} />,
    },
    { label: "Projects", value: 10, suffix: "+", icon: <Rocket size={18} /> },
    {
      label: "Tech Stack",
      value: "Full Stack",
      isStatic: true,
      icon: <Zap size={18} />,
    },
  ];

  return (
    <section
      id="about"
      className="pt-16 pb-20 relative overflow-hidden"
    >
      {/* No background animation behind the cards: the site-wide snake
          roams behind the whole page (SnakeField) and the particle wave
          gets its own visible strip below the grid. Only soft glows in
          the empty corners here. */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 bg-primary/5 blur-[110px] rounded-full opacity-60 dark:opacity-100" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 bg-primary/10 blur-[130px] rounded-full opacity-40 dark:opacity-100" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Heading */}
        <div className="flex flex-col mb-12 items-start">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 text-primary font-mono text-xs tracking-[0.3em] uppercase mb-4"
          >
            <span className="w-10 h-0.5 bg-primary/30"></span>
            About My Journey
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold tracking-tighter text-foreground"
          >
            Design. Code. <span className="text-primary">Deploy.</span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Story Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="lg:col-span-8"
          >
            <SpotlightCard className="h-full bg-linear-to-br from-white to-neutral-50/50 dark:from-neutral-900 dark:to-background">
              <div className="flex flex-col h-full">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
                    <Terminal size={22} />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                    who_am_i.js
                  </span>
                </div>

                <h3 className="text-2xl md:text-3xl font-bold mb-6 text-foreground leading-[1.15]">
                  MERN & Next.js Full-Stack Developer <br />
                  {/* <span className="text-primary/90 underline decoration-primary/20 underline-offset-8">
                    Building scalable web applications independently.
                  </span> */}
                </h3>

                {/* Professional Bullet Points */}
                {/* List with Dots (No Numbers) */}
                <ul className="space-y-4 text-muted-foreground  text-sm md:text-md tracking-wider leading-7 mb-8">
                  <li className="flex items-start gap-3 w-full md:w-xl">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span>
                      <span className="text-foreground">
                        MERN & Next.js Expert :{" "}
                      </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        {" "}
                        Full-stack Expert: Building robust MERN & Next.js apps
                        from scratch.
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-3 w-full md:w-xl">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex items-center bg-primary shrink-0" />
                    <span>
                      <span className="text-foreground">Solo Developer : </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        Independent solo developer handling frontend UI, backend
                        architecture, and database design.
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-3 w-full md:w-xl">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span>
                      <span className="text-foreground">
                        End-to-End Execution :{" "}
                      </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        End-to-end execution of the entire project lifecycle,
                        from initial logic to final deployment.
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-3 w-full md:w-xl">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span>
                      <span className="text-foreground">
                        Performance Focus :{" "}
                      </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        Prioritizing clean code, high performance, and
                        scalability for real-world usability.
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-3 w-full md:w-xl">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span>
                      <span className="text-foreground ">Optimized UX : </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        {" "}
                        Optimized delivery focusing on the perfect balance
                        between functionality and user experience.
                      </span>
                    </span>
                  </li>
                </ul>

                {/* Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-auto pt-8 border-t border-black/3 dark:border-white/5">
                  {stats.map((stat, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ y: -5 }}
                      className="flex flex-col p-5 rounded-2xl bg-black/2 dark:bg-white/5 border border-black/5 dark:border-white/10 group transition-all"
                    >
                      <span className="text-primary/70 group-hover:text-primary transition-colors mb-3">
                        {stat.icon}
                      </span>
                      <span className="text-2xl font-black text-foreground">
                        {stat.isStatic ? (
                          stat.value
                        ) : (
                          <ScrollCounter
                            value={stat.value}
                            suffix={stat.suffix}
                          />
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

          {/* Right Side Bento */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Global Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <SpotlightCard className="bg-white/5 dark:bg-zinc-900/40 border-primary/10 h-full overflow-hidden relative">
                <div className="absolute -right-4 -top-4 text-primary/5 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                  <GraduationCap size={120} />
                </div>

                <div className="flex flex-col h-full relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-2.5 bg-primary/10 rounded-xl text-primary border border-primary/20">
                      <GraduationCap size={24} />
                    </div>
                    <span className="text-sm  font-bold px-3 py-1 bg-muted text-foreground rounded-full border border-border tracking-tighter font-mono">
                      Academic Profile
                    </span>
                  </div>

                  <h4 className="text-xl font-black text-foreground mb-4 tracking-tight">
                    Educational <span className="text-primary">Foundation</span>
                  </h4>

                  <div className="grid gap-3 mt-auto">
                    <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                      <span className=" text-sm pb-2 font-bold  text-primary tracking-widest">
                        Course
                      </span>
                      <p className="text-sm font-normal text-muted-foreground">
                        Diploma in ECE
                      </p>
                      <p className="text-xs font-normal text-muted-foreground">
                        2015 — 2017
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                        <span className="text-sm pb-2 font-bold  text-primary tracking-widest">
                          Institution
                        </span>
                        <p className="text-sm leading-6 font-normal text-muted-foreground">
                          Sankar Institute of Polytechnic
                        </p>
                      </div>

                      <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                        <span className="text-sm pb-2 font-bold  text-primary tracking-widest">
                          Location
                        </span>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm leading-6 font-normal text-muted-foreground">
                            Tirunelveli
                          </p>
                        </div>
                        <p className="text-sm leading-6 font-normal text-muted-foreground">
                          627358
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Full App Builder Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              viewport={{ once: true }}
            >
              <SpotlightCard className="bg-white/5 dark:bg-zinc-900/40 border-primary/10 h-full overflow-hidden relative group">
                {/* Background Decorative Icon - Code Icon for Tech */}
                <div className="absolute -right-4 -top-4 text-primary/5 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                  <Cpu size={120} />
                </div>

                <div className="flex flex-col h-full relative z-10">
                  {/* Header Section */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-2.5 bg-primary/10 rounded-xl text-primary border border-primary/20">
                      <Cpu size={24} />
                    </div>
                    <span className="text-sm  font-bold px-3 py-1 bg-muted text-foreground rounded-full border border-border tracking-tighter font-mono">
                      Professional Certification
                    </span>
                  </div>

                  <h4 className="text-xl font-black text-foreground mb-4 tracking-tight">
                    MERN Stack
                  </h4>

                  {/* Nested Grid Content */}
                  <div className="grid gap-3 mt-auto">
                    {/* Course & Academy Block */}
                    <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                      <span className="text-sm pb-2 font-bold  text-primary tracking-widest">
                        Program
                      </span>
                      <p className="text-sm leading-6 text-primary ">
                        NxtWave Intensive 3.0
                      </p>
                      <p className="text-sm leading-6 font-normal text-muted-foreground">
                        Full Stack Specialization | 2024 — 2025
                      </p>
                    </div>

                    {/* Separated Row for Focus & Projects */}
                    <div className="grid grid-cols-2 gap-3">
                      {/* Focus Block */}
                      {/* <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                        <span className="text-xs uppercase font-bold text-zinc-500 tracking-widest">
                          Focus
                        </span>
                        <p className="text-sm leading-tight font-medium text-foreground/90">
                          Scalable MERN Apps
                        </p>
                      </div> */}

                      {/* Outcome Block */}
                      {/* <div className="flex flex-col gap-1 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50">
                        <span className="text-xs uppercase font-bold text-zinc-500 tracking-widest">
                          Experience
                        </span>
                        <p className="text-sm font-medium text-foreground/90 italic">
                          Real-world Projects
                        </p>
                        <div className="flex gap-1 mt-1">
                          <div className="w-2 h-1 rounded-full bg-primary" />
                          <div className="w-1 h-1 rounded-full bg-primary/40" />
                        </div>
                      </div> */}
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Quote Card */}
            {/* <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="p-8 rounded-[2rem] bg-foreground text-background dark:bg-primary dark:text-primary-foreground relative overflow-hidden group min-h-40 flex items-center"
            >
              {" "}
              <Star className="absolute -top-6 -right-6 w-24 h-24 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />{" "}
              <p className="text-lg font-bold leading-tight relative z-10 pr-4">
                {" "}
                "Clean code is not just written; it's{" "}
                <span className="text-primary dark:text-background underline underline-offset-4 decoration-primary/30">
                  {" "}
                  crafted{" "}
                </span>{" "}
                with passion."{" "}
              </p>{" "}
            </motion.div> */}
          </div>
        </div>

        {/* Dedicated particle-wave strip: clearly visible in its own
            band, never hidden behind the cards above. */}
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
