"use client";

import React, { useEffect, useRef } from "react";

/**
 * Soft neutral lighting that follows the mouse (desktop) and slowly
 * drifts on its own (touch / no mouse). Pure CSS variables + transform,
 * pointer-events none, theme-aware via currentColor-ish neutral tones.
 */
export default function Spotlight() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let raf = 0;
    let tx = 70;
    let ty = 35;
    let x = tx;
    let y = ty;
    const start = performance.now();

    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth) * 100;
      ty = (e.clientY / window.innerHeight) * 100;
    };
    if (!reduced) window.addEventListener("mousemove", onMove);

    const loop = (now) => {
      if (reduced) {
        el.style.setProperty("--spot-x", "70%");
        el.style.setProperty("--spot-y", "35%");
        return;
      }
      // Gentle autonomous drift so light lives even without a mouse.
      const t = (now - start) / 1000;
      const driftX = Math.sin(t * 0.35) * 6;
      const driftY = Math.cos(t * 0.28) * 5;
      x += (tx + driftX - x) * 0.06;
      y += (ty + driftY - y) * 0.06;
      el.style.setProperty("--spot-x", `${x}%`);
      el.style.setProperty("--spot-y", `${y}%`);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="spotlight pointer-events-none absolute inset-0 z-[1]"
    />
  );
}
