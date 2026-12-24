"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Three.js hero background — neutral (shadcn-style) particle sphere with
 * wireframe rings. Reacts to mouse movement (parallax tilt), adapts to
 * light/dark theme, caps pixel ratio, cleans up on unmount, and renders a
 * single static frame when the user prefers reduced motion.
 */
export default function ThreeHero({ className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 9;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // --- Particle sphere (fibonacci distribution) ---
    const count = isMobile ? 900 : 2200;
    const positions = new Float32Array(count * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const r = 3.1;
      positions[i * 3] = Math.cos(theta) * radius * r;
      positions[i * 3 + 1] = y * r;
      positions[i * 3 + 2] = Math.sin(theta) * radius * r;
    }
    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    const pointsMaterial = new THREE.PointsMaterial({
      size: 0.035,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const points = new THREE.Points(pointsGeometry, pointsMaterial);
    group.add(points);

    // --- Wireframe core + orbit rings ---
    const coreGeometry = new THREE.IcosahedronGeometry(1.55, 1);
    const coreMaterial = new THREE.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);

    const ringMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.35,
    });
    const rings = [];
    [
      { radius: 4.1, tube: 0.008, rx: Math.PI / 2.4, rz: 0.4 },
      { radius: 4.6, tube: 0.006, rx: Math.PI / 1.8, rz: -0.7 },
      { radius: 3.7, tube: 0.006, rx: Math.PI / 3, rz: 1.1 },
    ].forEach(({ radius, tube, rx, rz }) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, tube, 8, 180),
        ringMaterial,
      );
      ring.rotation.set(rx, 0, rz);
      rings.push(ring);
      group.add(ring);
    });

    // --- Neutral theme colours (shadcn neutral base) ---
    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      const main = dark ? 0xf5f5f5 : 0x171717; // neutral-100 / neutral-900
      const soft = dark ? 0xa3a3a3 : 0x737373; // neutral-400 / neutral-500
      pointsMaterial.color.setHex(main);
      coreMaterial.color.setHex(soft);
      ringMaterial.color.setHex(soft);
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // --- Sizing ---
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Keep the sphere behind/right of the heading on wide screens.
      group.position.x = w > 1024 ? 2.6 : 0;
      group.position.y = w > 1024 ? 0 : 1.4;
      const scale = w < 640 ? 0.72 : 1;
      group.scale.setScalar(scale);
    };
    resize();
    window.addEventListener("resize", resize);

    // --- Mouse parallax ---
    let targetX = 0;
    let targetY = 0;
    const onMouseMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.7;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    if (!reducedMotion) window.addEventListener("mousemove", onMouseMove);

    // --- Render loop (paused when hero is off-screen) ---
    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      points.rotation.y = t * 0.06;
      core.rotation.y = -t * 0.12;
      core.rotation.x = t * 0.05;
      rings.forEach((ring, i) => {
        ring.rotation.z += 0.0012 * (i + 1);
      });
      group.rotation.y += (targetX - group.rotation.y) * 0.04;
      group.rotation.x += (targetY - group.rotation.x) * 0.04;
      // Gentle scroll parallax: drift up slightly as the page scrolls.
      group.position.y +=
        ((window.innerWidth > 1024 ? 0 : 1.4) +
          window.scrollY * 0.0016 -
          group.position.y) *
        0.06;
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
      renderer.render(scene, camera);
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      ringMaterial.dispose();
      rings.forEach((ring) => ring.geometry.dispose());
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
      className={`pointer-events-none absolute inset-0 z-0 opacity-70 dark:opacity-90 ${className}`}
    />
  );
}
