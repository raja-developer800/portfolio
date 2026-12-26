"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2,
  Database,
  Cpu,
  Globe,
  Layout,
  Server,
  Brackets,
  Cloud,
  Terminal,
  ShieldCheck,
  Smartphone,
  Zap,
} from "lucide-react";
import { RiNextjsFill, RiTailwindCssFill } from "react-icons/ri";
import { IoLogoVercel } from "react-icons/io5";
import { FaNodeJs, FaReact } from "react-icons/fa";
import { DiMongodb } from "react-icons/di";
import { SiCpanel, SiExpress, SiRender, SiSequelize } from "react-icons/si";
import BeamConnect from "@/components/BeamConnect";

// 1. Categories for Tabs
const CATEGORIES = ["All", "Frontend", "Backend", "Database", "Deployment"];

// 2. Updated Skill Data with Deployment Focus
const SKILLS = [
  {
    name: "Next.js 16",
    icon: <RiNextjsFill size={32} />,
    category: "Frontend",
    color: "bg-zinc-50 dark:bg-zinc-900/50",
    details: "App Router, SSR, Edge Functions",
    span: "md:col-span-2",
    border: "border-zinc-200 dark:border-zinc-800",
    iconColor: "text-zinc-600 dark:text-zinc-100",
  },
  {
    name: "Vercel",
    icon: <IoLogoVercel size={32} />,
    category: "Deployment",
    color: "bg-neutral-50 dark:bg-neutral-900/50",
    details: "Zero Config, CI/CD, Edge Network",
    span: "md:col-span-1",
    border: "border-neutral-200 dark:border-neutral-800",
    iconColor: "text-zinc-600 dark:text-zinc-100",
  },
  {
    name: "React 19",
    icon: <FaReact size={32} />,
    category: "Frontend",
    color: "bg-stone-50 dark:bg-stone-900/50",
    details: "Server Components & Actions",
    span: "md:col-span-1",
    border: "border-stone-200 dark:border-stone-800",
    iconColor: "text-stone-600 dark:text-zinc-200",
  },
  {
    name: "Node.js",
    icon: <FaNodeJs size={32} />,
    category: "Backend",
    color: "bg-neutral-50 dark:bg-neutral-900/50",
    details: "Scalable Event-Driven APIs",
    span: "md:col-span-1",
    border: "border-neutral-200 dark:border-neutral-800",
    iconColor: "text-neutral-600 dark:text-zinc-200",
  },
  {
    name: "MongoDB",
    icon: <DiMongodb size={32} />,
    category: "Database",
    color: "bg-zinc-50 dark:bg-zinc-900/50",
    details: "NoSQL & Complex Aggregations",
    span: "md:col-span-2",
    border: "border-zinc-200 dark:border-zinc-800",
    iconColor: "text-zinc-600 dark:text-zinc-100",
  },
  {
    name: "Express.js",
    icon: <SiExpress size={32} />,
    category: "Backend",
    color: "bg-neutral-50 dark:bg-neutral-900/50",
    details: "RESTful APIs, Middleware, JWT Auth",
    span: "md:col-span-1",
    border: "border-neutral-200 dark:border-neutral-800",
    iconColor: "text-neutral-600 dark:text-zinc-200",
  },
  {
    name: "Sequelize",
    icon: <SiSequelize size={32} />,
    category: "Database",
    color: "bg-stone-50 dark:bg-stone-900/50",
    details: "ORM, Migrations, MySQL/PostgreSQL",
    span: "md:col-span-1",
    border: "border-stone-200 dark:border-stone-800",
    iconColor: "text-foreground dark:text-neutral-300",
  },
  {
    name: "cPanel",
    icon: <SiCpanel size={45} />,
    category: "Deployment",
    color: "bg-zinc-50 dark:bg-zinc-900/50",
    details: "Shared Hosting, FTP, DNS Management",
    span: "md:col-span-1",
    border: "border-zinc-200 dark:border-zinc-800",
    iconColor: "text-foreground",
  },
  {
    name: "Render",
    icon: <SiRender size={32} />,
    category: "Deployment",
    color: "bg-stone-50 dark:bg-stone-900/50",
    details: "Production Hosting & Domain Mgmt",
    span: "md:col-span-1",
    border: "border-stone-200 dark:border-stone-800",
    iconColor: "text-stone-600 dark:text-zinc-200",
  },
  {
    name: "Tailwind CSS",
    icon: <RiTailwindCssFill size={32} />,
    category: "Frontend",
    color: "bg-neutral-50 dark:bg-neutral-900/50",
    details: "Modern UI & Design Systems",
    span: "md:col-span-1",
    border: "border-neutral-200 dark:border-neutral-800",
    iconColor: "text-neutral-600 dark:text-zinc-200",
  },
  // {
  //   name: "TypeScript",
  //   icon: <Brackets size={32} />,
  //   category: "Frontend",
  //   color: "bg-zinc-50 dark:bg-zinc-900/50",
  //   details: "Type Safety & Scalable Code",
  //   span: "md:col-span-1",
  //   border: "border-zinc-200 dark:border-zinc-800",
  //   iconColor: "text-zinc-600 dark:text-zinc-100",
  // },
];

const Skills = () => {
  const [activeTab, setActiveTab] = useState("All");

  const filteredSkills =
    activeTab === "All"
      ? SKILLS
      : SKILLS.filter((skill) => skill.category === activeTab);

  return (
    <section id="skills" className="relative py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-16">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 text-primary font-mono text-xs tracking-[0.3em] uppercase mb-4"
            >
              <span className="w-8 h-0.5 bg-primary/30" />
              Technical Stack
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-foreground">
              Skills &{" "}
              <span className="text-primary font-medium">Expertise</span>
            </h2>
          </div>

          {/* Tabs Navigation */}
          <div className="flex flex-wrap gap-2 bg-muted/70 dark:bg-zinc-900 p-1.5 rounded-2xl border border-border dark:border-zinc-800/50 backdrop-blur-md">
            {CATEGORIES.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 sm:px-5 sm:py-2 rounded-xl tracking-wider text-xs font-semibold transition-all duration-300 ${
                  activeTab === tab
                    ? "bg-foreground text-background shadow-lg"
                    : "text-muted-foreground hover:text-foreground hover:bg-background dark:hover:bg-zinc-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Beam-connect: how the stack connects */}
        <BeamConnect className="mb-8 sm:mb-10 rounded-[2rem] border border-border bg-muted/30 px-2 py-4 dark:bg-muted/20" />

        {/* Dynamic Grid Layout */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill) => (
              <motion.div
                key={skill.name}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className={`relative group overflow-hidden rounded-[2rem] border ${skill.border} ${skill.color} ${skill.span} p-6 sm:p-8 flex flex-col justify-between min-h-[190px] sm:min-h-[220px] transition-all hover:shadow-2xl hover:shadow-primary/5`}
              >
                {/* Background Gradient Glow */}
                <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/5 blur-[50px] group-hover:bg-primary/10 transition-colors" />

                <div className="flex justify-between items-start">
                  <div className="p-3 bg-zinc-800 text-white rounded-2xl border border-zinc-700/30 group-hover:scale-110 transition-transform duration-500">
                    {skill.icon}
                  </div>
                  <span className="text-xs font-mono text-white uppercase tracking-widest bg-zinc-800 px-3 py-1 rounded-full">
                    {skill.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 mb-2">
                    {skill.name}
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed max-w-62.5">
                    {skill.details}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
