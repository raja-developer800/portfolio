"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Second, distinct Three.js scene (About section background):
 * a slowly rotating wireframe torus knot with floating geometric
 * shapes and an undulating particle wave along the bottom.
 * Neutral shadcn palette, theme-aware, mobile-safe (fewer particles,
 * capped pixel ratio), pauses off-screen, single static frame for
 * reduced-motion users, full cleanup on unmount.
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
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.set(0, 1.6, 11);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // --- Torus knot (main shape, upper right) ---
    const knotGeometry = new THREE.TorusKnotGeometry(1.35, 0.42, 140, 18);
    const knotMaterial = new THREE.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const knot = new THREE.Mesh(knotGeometry, knotMaterial);
    knot.position.set(5.3, 3.3, -1.5);
    group.add(knot);

    const knotCoreGeometry = new THREE.TorusKnotGeometry(1.35, 0.42, 90, 12);
    const knotCoreMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.07,
    });
    const knotCore = new THREE.Mesh(knotCoreGeometry, knotCoreMaterial);
    knotCore.position.copy(knot.position);
    group.add(knotCore);

    // --- Floating geometric shapes ---
    const shapeMaterial = new THREE.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });
    const shapeGeometries = [
      new THREE.IcosahedronGeometry(0.42, 0),
      new THREE.OctahedronGeometry(0.5, 0),
      new THREE.TetrahedronGeometry(0.55, 0),
      new THREE.IcosahedronGeometry(0.3, 0),
      new THREE.OctahedronGeometry(0.34, 0),
      new THREE.TetrahedronGeometry(0.38, 0),
    ];
    const shapeSeeds = [
      { x: -4.6, y: 2.2, z: -2, speed: 0.5, phase: 0 },
      { x: -3.4, y: -0.6, z: -1, speed: 0.7, phase: 1.4 },
      { x: 5.2, y: -0.9, z: -2.4, speed: 0.6, phase: 2.6 },
      { x: 1.8, y: 3.1, z: -3, speed: 0.8, phase: 4.1 },
      { x: -5.4, y: 0.7, z: -3.2, speed: 0.45, phase: 5.3 },
      { x: 4.9, y: 3.4, z: -3.4, speed: 0.65, phase: 0.8 },
    ];
    const shapes = shapeGeometries.map((geometry, i) => {
      const mesh = new THREE.Mesh(geometry, shapeMaterial);
      mesh.position.set(shapeSeeds[i].x, shapeSeeds[i].y, shapeSeeds[i].z);
      group.add(mesh);
      return { mesh, ...shapeSeeds[i] };
    });

    // --- Particle wave plane (bottom) ---
    const cols = isMobile ? 56 : 96;
    const rows = isMobile ? 18 : 26;
    const waveCount = cols * rows;
    const wavePositions = new Float32Array(waveCount * 3);
    const waveBase = new Float32Array(waveCount * 2);
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c / (cols - 1) - 0.5) * 17;
        const z = (r / (rows - 1) - 0.5) * 5.5;
        waveBase[idx * 2] = x;
        waveBase[idx * 2 + 1] = z;
        wavePositions[idx * 3] = x;
        wavePositions[idx * 3 + 1] = -3.1;
        wavePositions[idx * 3 + 2] = z;
        idx++;
      }
    }
    const waveGeometry = new THREE.BufferGeometry();
    waveGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(wavePositions, 3),
    );
    const waveMaterial = new THREE.PointsMaterial({
      size: 0.05,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const wave = new THREE.Points(waveGeometry, waveMaterial);
    group.add(wave);

    // --- Neutral theme colours ---
    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      const main = dark ? 0xf5f5f5 : 0x171717;
      const soft = dark ? 0xa3a3a3 : 0x737373;
      knotMaterial.color.setHex(soft);
      knotCoreMaterial.color.setHex(main);
      shapeMaterial.color.setHex(soft);
      waveMaterial.color.setHex(main);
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
      group.scale.setScalar(w < 640 ? 0.72 : w < 1024 ? 0.88 : 1);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      knot.rotation.x = t * 0.22;
      knot.rotation.y = t * 0.3;
      knotCore.rotation.copy(knot.rotation);
      knot.position.y = 3.3 + Math.sin(t * 0.8) * 0.18;
      knotCore.position.y = knot.position.y;
      shapes.forEach((s) => {
        s.mesh.rotation.x = t * s.speed;
        s.mesh.rotation.y = t * s.speed * 0.8;
        s.mesh.position.y = s.y + Math.sin(t * 0.9 + s.phase) * 0.28;
      });
      const pos = waveGeometry.attributes.position;
      for (let i = 0; i < waveCount; i++) {
        const x = waveBase[i * 2];
        const z = waveBase[i * 2 + 1];
        pos.setY(
          i,
          -3.1 + Math.sin(x * 0.55 + t * 1.4) * 0.32 + Math.cos(z * 0.9 + t) * 0.18,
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
      knotGeometry.dispose();
      knotMaterial.dispose();
      knotCoreGeometry.dispose();
      knotCoreMaterial.dispose();
      shapeGeometries.forEach((g) => g.dispose());
      shapeMaterial.dispose();
      waveGeometry.dispose();
      waveMaterial.dispose();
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
      className={`pointer-events-none absolute inset-0 z-0 opacity-50 dark:opacity-70 ${className}`}
    />
  );
}
