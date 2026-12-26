"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { SKILLS } from "@/lib/skills";

/**
 * Three.js hero background — neutral (shadcn-style) particle sphere with
 * wireframe rings. Reacts to mouse movement (parallax tilt), adapts to
 * light/dark theme, caps pixel ratio, cleans up on unmount, and renders a
 * single static frame when the user prefers reduced motion.
 */
// Technology labels pinned to the globe come from the shared SKILLS
// list (lib/skills.js) — same source as the hero marquee, no duplicates.

export default function ThreeHero({ className = "" }) {
  const mountRef = useRef(null);
  const labelRefs = useRef([]);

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

    // --- Orbiting beam nodes (connected to core) ---
    const nodeMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95 });
    const beamMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.3 });
    const orbiters = [];
    for (let i = 0; i < 7; i++) {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), nodeMaterial);
      const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const beam = new THREE.Line(beamGeo, beamMaterial);
      group.add(node); group.add(beam);
      orbiters.push({ node, beam, radius: 3.7 + (i % 3) * 0.45, speed: 0.25 + i * 0.05, phase: (i / 7) * Math.PI * 2, tilt: 0.5 + (i % 3) * 0.35 });
    }
    // --- Technology labels anchored on the globe surface ---
    const labelGroup = new THREE.Group();
    group.add(labelGroup);
    const labelAnchors = SKILLS.map(({ lat, lon }) => {
      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(lon);
      const r = 3.28;
      return new THREE.Vector3(
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.cos(theta),
      );
    });
    const tmpV = new THREE.Vector3();
    const updateLabels = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      labelAnchors.forEach((anchor, i) => {
        const el = labelRefs.current[i];
        if (!el) return;
        tmpV.copy(anchor).applyMatrix4(labelGroup.matrixWorld);
        // Facing: how far toward the camera this point is vs globe centre.
        const facing = (tmpV.z - group.position.z) / (3.28 * baseScale || 1);
        tmpV.project(camera);
        const x = (tmpV.x * 0.5 + 0.5) * w;
        const y = (-tmpV.y * 0.5 + 0.5) * h;
        const opacity = THREE.MathUtils.clamp((facing + 0.15) / 0.55, 0, 1);
        el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(0.82 + opacity * 0.18).toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity <= 0.02 ? "hidden" : "visible";
      });
    };

    // --- Starfield backdrop ---
    const starCount = isMobile ? 260 : 520;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i*3] = (Math.random()-0.5)*26;
      starPos[i*3+1] = (Math.random()-0.5)*15;
      starPos[i*3+2] = -4 - Math.random()*6;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMaterial = new THREE.PointsMaterial({ size: 0.045, transparent: true, opacity: 0.5, depthWrite: false });
    const stars = new THREE.Points(starGeo, starMaterial);
    scene.add(stars);

    // --- Neutral theme colours (shadcn neutral base) ---
    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      const main = dark ? 0xf5f5f5 : 0x171717; // neutral-100 / neutral-900
      const soft = dark ? 0xa3a3a3 : 0x737373; // neutral-400 / neutral-500
      pointsMaterial.color.setHex(main);
      coreMaterial.color.setHex(soft);
      ringMaterial.color.setHex(soft);
      nodeMaterial.color.setHex(main);
      beamMaterial.color.setHex(soft);
      starMaterial.color.setHex(soft);
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // --- Sizing ---
    let baseY = 0;
    let baseScale = 1;
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Globe sits right of the (left-aligned) headline on desktop,
      // upper-right on tablet, top-centre small on mobile — text stays clear.
      // Globe kept well clear of the headline: far right + smaller on
      // desktop (headline column ends ~51% width, globe starts ~61%),
      // upper-right on tablet, top-centre small + faint on mobile.
      if (w > 1024) { group.position.x = 4.15; baseY = 0.35; baseScale = 0.78; }
      else if (w >= 640) { group.position.x = 3.3; baseY = 1.9; baseScale = 0.5; }
      else {
        // Mobile: the canvas itself starts below the fixed navbar
        // (see wrapper below), and the globe is sized/placed by
        // viewport height so its top clears the navbar and its
        // bottom clears the availability badge on short, regular
        // and tall phones alike.
        group.position.x = 0;
        if (h <= 700) { baseY = 3.55; baseScale = 0.27; }
        else if (h <= 800) { baseY = 3.42; baseScale = 0.34; }
        else { baseY = 3.28; baseScale = 0.4; }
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
      points.rotation.y = t * 0.3;
      labelGroup.rotation.y = t * 0.3;
      core.rotation.y = -t * 0.32;
      core.rotation.x = t * 0.05;
      rings.forEach((ring, i) => {
        ring.rotation.z += 0.0012 * (i + 1);
      });
      orbiters.forEach((o) => {
        const a = t * o.speed + o.phase;
        o.node.position.set(Math.cos(a) * o.radius, Math.sin(a) * o.radius * Math.sin(o.tilt), Math.sin(a) * o.radius * Math.cos(o.tilt));
        const pos = o.beam.geometry.attributes.position;
        pos.setXYZ(1, o.node.position.x, o.node.position.y, o.node.position.z);
        pos.needsUpdate = true;
      });
      beamMaterial.opacity = 0.22 + Math.sin(t * 2.2) * 0.12;
      group.scale.setScalar(baseScale * (1 + Math.sin(t * 0.9) * 0.022));
      stars.rotation.y = t * 0.008;
      group.rotation.y += (targetX - group.rotation.y) * 0.04;
      group.rotation.x += (targetY - group.rotation.x) * 0.04;
      // Gentle scroll parallax: drift up slightly as the page scrolls.
      group.position.y +=
        (baseY + window.scrollY * 0.0016 - group.position.y) *
        0.06;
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
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      ringMaterial.dispose();
      rings.forEach((ring) => ring.geometry.dispose());
      orbiters.forEach((o) => { o.node.geometry.dispose(); o.beam.geometry.dispose(); });
      nodeMaterial.dispose(); beamMaterial.dispose();
      starGeo.dispose(); starMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 top-[88px] z-0 overflow-hidden sm:inset-0 ${className}`}>
      <div
        ref={mountRef}
        className="three-hero-mask absolute inset-0 opacity-45 dark:opacity-65 lg:opacity-75 lg:dark:opacity-90"
      />
      {SKILLS.map((tech, i) => (
        <span
          key={tech.name}
          ref={(el) => { labelRefs.current[i] = el; }}
          className={`absolute left-0 top-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-900/15 bg-white/70 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-800 shadow-sm backdrop-blur-sm will-change-transform dark:border-white/15 dark:bg-neutral-900/70 dark:text-neutral-100 ${
            tech.mobile ? "flex" : "hidden sm:flex"
          }`}
          style={{ opacity: 0 }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-900 dark:bg-white" />
          {tech.name}
        </span>
      ))}
    </div>
  );
}
