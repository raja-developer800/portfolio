"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * About-section Three.js panel — deliberately different from the hero
 * globe: a rotating double-helix of particles (the "journey" strand)
 * wrapped around a wireframe icosahedron core, with small code-cubes
 * orbiting on tilted rings. Lives in its own bento panel, never behind
 * text. Neutral shadcn palette, theme-aware, mouse-tilt, pauses
 * off-screen, static frame for reduced-motion, full cleanup.
 */
export default function ThreeAbout({ className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0, 0.4, 10.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // --- Double helix strands ---
    const turns = 3.2;
    const perStrand = isMobile ? 260 : 460;
    const helixHeight = 5.6;
    const helixRadius = 1.85;
    const makeStrand = (phase) => {
      const positions = new Float32Array(perStrand * 3);
      for (let i = 0; i < perStrand; i++) {
        const t = i / (perStrand - 1);
        const angle = t * turns * Math.PI * 2 + phase;
        positions[i * 3] = Math.cos(angle) * helixRadius;
        positions[i * 3 + 1] = (t - 0.5) * helixHeight;
        positions[i * 3 + 2] = Math.sin(angle) * helixRadius;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        size: isMobile ? 0.075 : 0.06,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      return { points: new THREE.Points(geo, mat), geo, mat };
    };
    const strandA = makeStrand(0);
    const strandB = makeStrand(Math.PI);
    group.add(strandA.points, strandB.points);

    // --- Rungs connecting the strands (beam accents) ---
    const rungCount = isMobile ? 26 : 40;
    const rungPositions = new Float32Array(rungCount * 2 * 3);
    for (let i = 0; i < rungCount; i++) {
      const t = i / (rungCount - 1);
      const angle = t * turns * Math.PI * 2;
      const y = (t - 0.5) * helixHeight;
      rungPositions.set(
        [Math.cos(angle) * helixRadius, y, Math.sin(angle) * helixRadius],
        i * 6,
      );
      rungPositions.set(
        [
          Math.cos(angle + Math.PI) * helixRadius,
          y,
          Math.sin(angle + Math.PI) * helixRadius,
        ],
        i * 6 + 3,
      );
    }
    const rungGeo = new THREE.BufferGeometry();
    rungGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(rungPositions, 3),
    );
    const rungMat = new THREE.LineBasicMaterial({
      transparent: true,
      opacity: 0.28,
    });
    group.add(new THREE.LineSegments(rungGeo, rungMat));

    // --- Wireframe icosahedron core ---
    const coreGeo = new THREE.IcosahedronGeometry(1.05, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    const innerGeo = new THREE.OctahedronGeometry(0.52, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.9,
    });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    group.add(inner);

    // --- Orbit rings + code cubes ---
    const rings = [];
    const ringDefs = [
      { radius: 2.9, tiltX: 1.25, tiltZ: 0.35, speed: 0.35 },
      { radius: 3.35, tiltX: 1.75, tiltZ: -0.5, speed: -0.24 },
    ];
    ringDefs.forEach((def) => {
      const geo = new THREE.TorusGeometry(def.radius, 0.008, 8, 140);
      const mat = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.4,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.set(def.tiltX, 0, def.tiltZ);
      group.add(ring);
      rings.push({ ring, geo, mat, ...def });
    });

    const cubes = [];
    const cubeGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        wireframe: true,
        transparent: true,
        opacity: 0.85,
      });
      const cube = new THREE.Mesh(cubeGeo, mat);
      group.add(cube);
      cubes.push({
        cube,
        mat,
        radius: i % 2 === 0 ? 2.9 : 3.35,
        speed: (i % 2 === 0 ? 0.35 : -0.24) * (1 + i * 0.04),
        phase: (i / 6) * Math.PI * 2,
        tiltX: i % 2 === 0 ? 1.25 : 1.75,
        tiltZ: i % 2 === 0 ? 0.35 : -0.5,
        spin: 0.6 + i * 0.17,
      });
    }

    // --- Ambient dust ---
    const dustCount = isMobile ? 160 : 320;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 11;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(dustPositions, 3),
    );
    const dustMat = new THREE.PointsMaterial({
      size: 0.035,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      const main = dark ? 0xf5f5f5 : 0x171717;
      const mid = dark ? 0xa3a3a3 : 0x525252;
      const soft = dark ? 0x737373 : 0xa3a3a3;
      strandA.mat.color.setHex(main);
      strandB.mat.color.setHex(mid);
      rungMat.color.setHex(soft);
      coreMat.color.setHex(mid);
      innerMat.color.setHex(main);
      rings.forEach(({ mat }) => mat.color.setHex(soft));
      cubes.forEach(({ mat }) => mat.color.setHex(main));
      dustMat.color.setHex(soft);
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Mouse tilt (lerped, subtle)
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      const rect = mount.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    if (!isMobile && !reducedMotion) {
      mount.parentElement?.addEventListener("pointermove", onPointerMove);
    }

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
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      group.rotation.y = t * 0.42 + pointer.x * 0.35;
      group.rotation.x = Math.sin(t * 0.3) * 0.08 + pointer.y * 0.18;
      group.position.y = Math.sin(t * 0.8) * 0.12;

      core.rotation.y = -t * 0.55;
      core.rotation.x = t * 0.32;
      inner.rotation.y = t * 0.9;
      inner.rotation.z = t * 0.5;
      const pulse = 1 + Math.sin(t * 1.6) * 0.07;
      inner.scale.setScalar(pulse);

      cubes.forEach((c) => {
        const a = t * c.speed + c.phase;
        const local = new THREE.Vector3(
          Math.cos(a) * c.radius,
          Math.sin(a) * c.radius,
          0,
        );
        local.applyEuler(new THREE.Euler(c.tiltX, 0, c.tiltZ));
        c.cube.position.copy(local);
        c.cube.rotation.x = t * c.spin;
        c.cube.rotation.y = t * c.spin * 0.8;
      });

      dust.rotation.y = t * 0.02;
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
      mount.parentElement?.removeEventListener("pointermove", onPointerMove);
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      [strandA, strandB].forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
      rungGeo.dispose();
      rungMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      rings.forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
      cubeGeo.dispose();
      cubes.forEach(({ mat }) => mat.dispose());
      dustGeo.dispose();
      dustMat.dispose();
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
