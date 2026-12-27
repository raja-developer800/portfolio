"use client";

import React from "react";
import { Github, Linkedin, Mail } from "lucide-react";
import { CONTACT } from "@/data/portfolio";

const Footer = () => {
  return (
    <footer className="border-t border-black/5 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900/35 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Main Flex Container */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
          {/* Left Side: Status & Copyright */}
          <div className="flex flex-col items-center lg:items-start gap-2 flex-1 order-3 lg:order-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                Available for freelance
              </span>
            </div>
            <p className="text-[10px] font-mono font-medium text-muted-foreground/60 uppercase tracking-[0.1em]">
              © {new Date().getFullYear()} — Handcrafted by me
            </p>
          </div>

          {/* Center: Services Paragraph (New Content) */}
          <div className="flex-1 max-w-md text-center order-1 lg:order-2">
            <p className="text-xs md:text-[13px] text-muted-foreground leading-relaxed font-light">
              Expert in crafting{" "}
              <span className="text-foreground font-medium italic">
                SaaS Platforms
              </span>
              , interactive{" "}
              <span className="text-foreground font-medium italic">
                Web Apps
              </span>
              , and robust{" "}
              <span className="text-foreground font-medium italic">
                Full-stack solutions
              </span>{" "}
              using MERN and Next.js.
            </p>
          </div>

          {/* Right Side: Social Links */}
          <div className="flex items-center justify-center lg:justify-end gap-4 flex-1 order-2 lg:order-3">
            <a
              href={CONTACT.github}
              aria-label="GitHub"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 text-muted-foreground hover:text-primary hover:border-primary/30 transition-all border border-black/5 dark:border-white/10 shadow-sm hover:-translate-y-1"
            >
              <Github size={18} />
            </a>
            <a
              href={CONTACT.linkedin}
              aria-label="LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 text-muted-foreground hover:text-primary hover:border-primary/30 transition-all border border-black/5 dark:border-white/10 shadow-sm hover:-translate-y-1"
            >
              <Linkedin size={18} />
            </a>
            <a
              href={`mailto:${CONTACT.email}`}
              aria-label="Email"
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 text-muted-foreground hover:text-primary hover:border-primary/30 transition-all border border-black/5 dark:border-white/10 shadow-sm hover:-translate-y-1"
            >
              <Mail size={18} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
