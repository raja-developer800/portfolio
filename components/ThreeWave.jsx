"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Dedicated particle-wave strip (About section divider).
 *
 * Lives inside its own clearly-visible band below the About cards —
 * NOT behind text — so the wave reads properly. Neutral shadcn
 * palette, theme-aware, mobile-safe (fewer particles, capped pixel
 * ratio), pauses off-screen, single static frame for reduced-motion
 * users, full cleanup on unmount.
 */
export default function ThreeWave({ className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 3.1, 8.2);
    camera.lookAt(0, -0.4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    mount.appendChild(renderer.domElement);

    // --- Particle wave plane filling the strip ---
    const cols = isMobile ? 84 : 150;
    const rows = isMobile ? 22 : 34;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 2);
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c / (cols - 1) - 0.5) * 23;
        const z = (r / (rows - 1) - 0.5) * 5.2;
        base[idx * 2] = x;
        base[idx * 2 + 1] = z;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = z;
        idx++;
      }
    }
    const waveGeometry = new THREE.BufferGeometry();
    waveGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    const waveMaterial = new THREE.PointsMaterial({
      size: isMobile ? 0.055 : 0.045,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const wave = new THREE.Points(waveGeometry, waveMaterial);
    scene.add(wave);

    // A second, fainter layer offset in phase for depth.
    const echoMaterial = new THREE.PointsMaterial({
      size: isMobile ? 0.04 : 0.032,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const echo = new THREE.Points(waveGeometry, echoMaterial);
    echo.position.y = -0.55;
    scene.add(echo);

    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      waveMaterial.color.setHex(dark ? 0xf5f5f5 : 0x262626);
      echoMaterial.color.setHex(dark ? 0xa3a3a3 : 0x737373);
      waveMaterial.opacity = dark ? 0.85 : 0.7;
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      const pos = waveGeometry.attributes.position;
      for (let i = 0; i < count; i++) {
        const x = base[i * 2];
        const z = base[i * 2 + 1];
        pos.setY(
          i,
          Math.sin(x * 0.55 + t * 1.5) * 0.42 +
            Math.cos(z * 0.95 + t * 1.1) * 0.24 +
            Math.sin((x + z) * 0.35 + t * 0.7) * 0.16,
        );
      }
      pos.needsUpdate = true;
      renderer.render(scene, camera);
      if (visible && !reducedMotion) raf = requestAnimationFrame(render);
    };

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = visible;
        visible = entry.isIntersecting;
        if (visible && !wasVisible && !reducedMotion) {
          clock.getDelta();
          raf = requestAnimationFrame(render);
        }
      },
      { threshold: 0.02 },
    );
    visibilityObserver.observe(mount);

    if (reducedMotion) {
      render();
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      waveGeometry.dispose();
      waveMaterial.dispose();
      echoMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    />
  );
}
