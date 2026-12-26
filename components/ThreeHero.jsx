"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { SKILLS } from "@/lib/skills";

/**
 * Three.js hero — a Solar System for the skill stack.
 *
 * A glowing Sun sits at the centre; every skill from lib/skills.js is a
 * planet on its own orbit ring around the Sun (inner planets orbit
 * faster, like the real thing), and the React "Earth" planet has a
 * Moon orbiting it. Labels ride with their planets, fading as they
 * pass behind the Sun. Neutral shadcn palette, theme-aware, mouse
 * tilt on desktop, paused off-screen, static under reduced motion.
 * Desktop: system on the right, headline clear on the left. Mobile:
 * canvas starts below the fixed navbar (wrapper top-[88px]) and the
 * system is sized by viewport height so it clears the badge below.
 */

// Orbit layout per skill (index into SKILLS): radius grows outward,
// speed falls with radius (Kepler-flavoured), sizes vary like planets.
const ORBITS = SKILLS.map((_, i) => ({
  radius: 1.25 + i * 0.225, // 1.25 … 4.63
  speed: 0.85 / Math.pow(1.25 + i * 0.225, 0.72),
  size: [0.11, 0.17, 0.14, 0.12, 0.16, 0.1, 0.13, 0.15, 0.12, 0.1, 0.09, 0.11, 0.14, 0.1, 0.12, 0.09][i],
  phase: i * 2.399963, // golden angle — planets start spread out
  shade: 0.45 + ((i * 37) % 10) / 18, // neutral shade variety 0.45–0.95
}));
const EARTH_INDEX = SKILLS.findIndex((s) => s.name === "React");
const TILT = 1.08; // orbit-plane tilt toward viewer (elliptical orbits)

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.25, "rgba(255,255,255,0.35)");
  g.addColorStop(0.6, "rgba(255,255,255,0.08)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export default function ThreeHero({ className = "" }) {
  const mountRef = useRef(null);
  const labelRefs = useRef([]);
  const moonLabelRef = useRef(null);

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

    const group = new THREE.Group(); // positioned/scaled per breakpoint
    scene.add(group);
    const system = new THREE.Group(); // tilted orbit plane
    system.rotation.x = TILT;
    group.add(system);

    // --- Sun: glowing sphere + corona sprite + surface particles ---
    const sunMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.96 });
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 40), sunMaterial);
    group.add(sun);
    const sunWireMaterial = new THREE.MeshBasicMaterial({
      wireframe: true, transparent: true, opacity: 0.22,
    });
    const sunWire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 2), sunWireMaterial);
    group.add(sunWire);
    const glowTexture = makeGlowTexture();
    const glowMaterial = new THREE.SpriteMaterial({
      map: glowTexture, transparent: true, opacity: 0.85, depthWrite: false,
    });
    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.setScalar(3.4);
    group.add(glow);

    // --- Orbit rings + planets ---
    const ringMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.3 });
    const planets = ORBITS.map((orbit, i) => {
      const pts = [];
      for (let s = 0; s <= 128; s++) {
        const a = (s / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * orbit.radius, 0, Math.sin(a) * orbit.radius));
      }
      const ring = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        ringMaterial,
      );
      system.add(ring);

      const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95 });
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(orbit.size, 24, 24),
        material,
      );
      system.add(mesh);
      // Thin wireframe shell so planets read as 3D bodies, not dots.
      const shellMaterial = new THREE.MeshBasicMaterial({
        wireframe: true, transparent: true, opacity: 0.35,
      });
      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(orbit.size * 1.18, 1),
        shellMaterial,
      );
      mesh.add(shell);
      return { ...orbit, index: i, mesh, material, shellMaterial, ring };
    });

    // --- Moon orbiting the React "Earth" planet ---
    const moonGroup = new THREE.Group();
    system.add(moonGroup);
    const moonRingPts = [];
    for (let s = 0; s <= 64; s++) {
      const a = (s / 64) * Math.PI * 2;
      moonRingPts.push(new THREE.Vector3(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42));
    }
    const moonRingMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.45 });
    const moonRing = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(moonRingPts),
      moonRingMaterial,
    );
    moonGroup.add(moonRing);
    const moonMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 1 });
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.065, 18, 18), moonMaterial);
    moonGroup.add(moon);

    // --- Starfield backdrop ---
    const starCount = isMobile ? 260 : 520;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 26;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 15;
      starPos[i * 3 + 2] = -4 - Math.random() * 6;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMaterial = new THREE.PointsMaterial({
      size: 0.045, transparent: true, opacity: 0.5, depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMaterial);
    scene.add(stars);

    // --- Neutral theme colours (shadcn neutral base) ---
    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      const main = new THREE.Color(dark ? 0xf5f5f5 : 0x171717);
      const soft = new THREE.Color(dark ? 0xa3a3a3 : 0x737373);
      sunMaterial.color.copy(main);
      sunWireMaterial.color.copy(soft);
      glowMaterial.color.copy(main);
      glowMaterial.opacity = dark ? 0.8 : 0.35;
      ringMaterial.color.copy(soft);
      moonRingMaterial.color.copy(soft);
      moonMaterial.color.copy(main);
      starMaterial.color.copy(soft);
      planets.forEach((p) => {
        // Each planet a different neutral shade between soft and main.
        p.material.color.copy(soft).lerp(main, p.shade);
        p.shellMaterial.color.copy(soft);
      });
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // --- Labels ride with their planets ---
    let baseY = 0;
    let baseScale = 1;
    const tmpV = new THREE.Vector3();
    const placeLabel = (el, worldPos, liftPx) => {
      if (!el) return;
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      tmpV.copy(worldPos);
      // Depth vs system centre: fade/scale labels behind the Sun.
      const depth = (tmpV.z - group.position.z) / (4.6 * baseScale || 1);
      tmpV.project(camera);
      const x = (tmpV.x * 0.5 + 0.5) * w;
      const y = (-tmpV.y * 0.5 + 0.5) * h;
      const opacity = THREE.MathUtils.clamp(0.45 + depth * 0.85, 0.3, 1);
      el.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${(y - liftPx).toFixed(1)}px) scale(${(0.85 + opacity * 0.15).toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
    };
    const worldPos = new THREE.Vector3();
    const updateLabels = () => {
      planets.forEach((p, i) => {
        p.mesh.getWorldPosition(worldPos);
        placeLabel(labelRefs.current[i], worldPos, 10);
      });
      moon.getWorldPosition(worldPos);
      placeLabel(moonLabelRef.current, worldPos, 7);
    };

    // --- Sizing: desktop right, tablet upper-right, mobile top-centre ---
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (w > 1024) { group.position.x = 4.05; baseY = 0.3; baseScale = 0.74; }
      else if (w >= 640) { group.position.x = 2.55; baseY = 2.25; baseScale = 0.42; }
      else {
        group.position.x = 0;
        if (h <= 700) { baseY = 3.22; baseScale = 0.33; }
        else if (h <= 800) { baseY = 3.08; baseScale = 0.39; }
        else { baseY = 2.94; baseScale = 0.45; }
      }
      group.position.y = baseY;
      group.scale.setScalar(baseScale);
    };
    resize();
    window.addEventListener("resize", resize);

    // --- Mouse parallax ---
    let targetX = 0;
    let targetY = 0;
    const onMouseMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.5;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    if (!reducedMotion) window.addEventListener("mousemove", onMouseMove);

    // --- Animation: planets orbit Sun, Moon orbits its planet ---
    const placeBodies = (t) => {
      planets.forEach((p) => {
        const a = p.phase + t * p.speed;
        p.mesh.position.set(Math.cos(a) * p.radius, 0, Math.sin(a) * p.radius);
        p.mesh.rotation.y = t * (0.6 + p.speed);
      });
      const earth = planets[EARTH_INDEX];
      moonGroup.position.copy(earth.mesh.position);
      const ma = t * 2.4;
      moon.position.set(Math.cos(ma) * 0.42, Math.sin(ma) * 0.1, Math.sin(ma) * 0.42);
      sunWire.rotation.y = t * 0.12;
      sunWire.rotation.x = t * 0.04;
      const pulse = 1 + Math.sin(t * 1.6) * 0.035;
      sun.scale.setScalar(pulse);
      glow.scale.setScalar(3.4 * (1 + Math.sin(t * 1.6) * 0.06));
      stars.rotation.y = t * 0.008;
    };

    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      placeBodies(t);
      group.rotation.y += (targetX - group.rotation.y) * 0.04;
      group.rotation.x += (targetY - group.rotation.x) * 0.04;
      group.position.y +=
        (baseY + window.scrollY * 0.0016 - group.position.y) * 0.06;
      group.updateMatrixWorld();
      renderer.render(scene, camera);
      updateLabels();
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
      placeBodies(4);
      group.updateMatrixWorld();
      renderer.render(scene, camera);
      updateLabels();
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      sun.geometry.dispose(); sunMaterial.dispose();
      sunWire.geometry.dispose(); sunWireMaterial.dispose();
      glowTexture.dispose(); glowMaterial.dispose();
      ringMaterial.dispose();
      planets.forEach((p) => {
        p.ring.geometry.dispose();
        p.mesh.geometry.dispose(); p.material.dispose();
        p.mesh.children.forEach((c) => c.geometry.dispose());
        p.shellMaterial.dispose();
      });
      moonRing.geometry.dispose(); moonRingMaterial.dispose();
      moon.geometry.dispose(); moonMaterial.dispose();
      starGeo.dispose(); starMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const labelClass =
    "absolute left-0 top-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-900/15 bg-white/70 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-800 shadow-sm backdrop-blur-sm will-change-transform dark:border-white/15 dark:bg-neutral-900/70 dark:text-neutral-100";

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 top-[88px] z-0 overflow-hidden sm:inset-0 ${className}`}>
      <div
        ref={mountRef}
        className="three-hero-mask absolute inset-0 opacity-85 dark:opacity-95 lg:opacity-85 lg:dark:opacity-95"
      />
      {SKILLS.map((tech, i) => (
        <span
          key={tech.name}
          ref={(el) => { labelRefs.current[i] = el; }}
          className={`${labelClass} ${tech.mobile ? "flex" : "hidden sm:flex"}`}
          style={{ opacity: 0 }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-900 dark:bg-white" />
          {tech.name}
        </span>
      ))}
      <span
        ref={moonLabelRef}
        className={`${labelClass} flex px-2 py-0.5 text-[9px]`}
        style={{ opacity: 0 }}
      >
        Moon
      </span>
    </div>
  );
}
