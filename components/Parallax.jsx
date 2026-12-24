"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Smooth scroll parallax wrapper. `speed` controls how far (px) the
 * content drifts while the section passes through the viewport.
 * Existing entrance animations inside children keep working as-is.
 */
export default function Parallax({ children, speed = 40, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [speed, -speed]), {
    stiffness: 60,
    damping: 20,
    mass: 0.4,
  });

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
