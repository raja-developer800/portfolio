"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Site-wide wandering "snake" (Three.js, fixed background layer).
 *
 * A glowing neutral ribbon-snake starts at a random place, slithers
 * continuously across the whole viewport and changes direction smoothly
 * at random — like a snake roaming the site. It lives BEHIND all content
 * (fixed, z-0, pointer-events-none) so it never covers text or cards;
 * it shows through the empty margins/gaps between sections.
 *
 * Theme-aware (white/grey on dark, dark grey on light), lighter on
 * mobile, pauses when the tab is hidden, single static frame for
 * reduced-motion users, full cleanup on unmount.
 */
export default function SnakeField() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isMobile = window.innerWidth < 768;

    // Orthographic camera: 1 world unit ~= 90px, height fixed at 10 units.
    const VIEW_H = 10;
    let viewW = VIEW_H * (window.innerWidth / Math.max(window.innerHeight, 1));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -viewW / 2,
      viewW / 2,
      VIEW_H / 2,
      -VIEW_H / 2,
      0.1,
      50,
    );
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    mount.appendChild(renderer.domElement);

    // --- Snake body: instanced spheres tapering toward the tail ---
    const SEGMENTS = isMobile ? 42 : 64;
    const sphereGeo = new THREE.SphereGeometry(1, 14, 14);
    const bodyMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const body = new THREE.InstancedMesh(sphereGeo, bodyMat, SEGMENTS);
    body.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(body);

    // --- Spine line through the body (vertex colours fade to tail) ---
    const linePositions = new Float32Array(SEGMENTS * 3);
    const lineColors = new Float32Array(SEGMENTS * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    lineGeo.setAttribute("color", new THREE.BufferAttribute(lineColors, 3));
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const spine = new THREE.Line(lineGeo, lineMat);
    scene.add(spine);

    // --- Glowing head ---
    const headMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 18), headMat);
    scene.add(head);

    // Soft halo sprite around the head (canvas radial gradient).
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 128;
    const hctx = haloCanvas.getContext("2d");
    const grad = hctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,0.85)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.28)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    hctx.fillStyle = grad;
    hctx.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(haloCanvas);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(0.85);
    scene.add(halo);

    // --- Theme colours (neutral shadcn palette) ---
    const headColor = new THREE.Color();
    const tailColor = new THREE.Color();
    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      headColor.setHex(dark ? 0xf5f5f5 : 0x262626);
      tailColor.setHex(dark ? 0x404040 : 0xd4d4d4);
      bodyMat.color.copy(headColor);
      headMat.color.copy(headColor);
      haloMat.color.copy(headColor);
      bodyMat.opacity = dark ? 0.42 : 0.34;
      lineMat.opacity = dark ? 0.6 : 0.5;
      haloMat.opacity = dark ? 0.55 : 0.1;
      const tmp = new THREE.Color();
      for (let i = 0; i < SEGMENTS; i++) {
        tmp.copy(headColor).lerp(tailColor, i / (SEGMENTS - 1));
        lineColors[i * 3] = tmp.r;
        lineColors[i * 3 + 1] = tmp.g;
        lineColors[i * 3 + 2] = tmp.b;
      }
      lineGeo.attributes.color.needsUpdate = true;
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // --- Wandering head state: random start, random heading ---
    const rand = (min, max) => min + Math.random() * (max - min);
    const headPos = new THREE.Vector2(
      rand(-viewW / 2 + 1, viewW / 2 - 1),
      rand(-VIEW_H / 2 + 1, VIEW_H / 2 - 1),
    );
    let angle = rand(0, Math.PI * 2);
    let targetAngle = angle;
    let nextTurnAt = 0;
    const speed = isMobile ? 0.85 : 1.05; // world units / second

    // Trail history (newest first), sampled by travelled distance.
    const SPACING = 0.085;
    const trail = [];
    for (let i = 0; i < SEGMENTS * 2; i++) {
      trail.push(
        new THREE.Vector2(
          headPos.x - Math.cos(angle) * i * SPACING,
          headPos.y - Math.sin(angle) * i * SPACING,
        ),
      );
    }
    let sinceSample = 0;

    const resize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      renderer.setSize(w, h);
      viewW = VIEW_H * (w / h);
      camera.left = -viewW / 2;
      camera.right = viewW / 2;
      camera.top = VIEW_H / 2;
      camera.bottom = -VIEW_H / 2;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    const dummy = new THREE.Object3D();
    const perp = new THREE.Vector2();
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;

    const step = (dt) => {
      elapsed += dt;

      // Pick a new random heading every few seconds; steer smoothly.
      if (elapsed >= nextTurnAt) {
        targetAngle = angle + rand(-1.5, 1.5);
        nextTurnAt = elapsed + rand(1.8, 4.2);
      }
      // Near an edge, steer back toward the middle so it stays on site.
      const marginX = viewW / 2 - 0.55;
      const marginY = VIEW_H / 2 - 0.55;
      if (Math.abs(headPos.x) > marginX || Math.abs(headPos.y) > marginY) {
        targetAngle = Math.atan2(-headPos.y, -headPos.x) + rand(-0.5, 0.5);
        nextTurnAt = elapsed + rand(1.2, 2.4);
      }
      let diff = targetAngle - angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      angle += THREE.MathUtils.clamp(diff, -1.15 * dt, 1.15 * dt);

      headPos.x += Math.cos(angle) * speed * dt;
      headPos.y += Math.sin(angle) * speed * dt;
      headPos.x = THREE.MathUtils.clamp(headPos.x, -viewW / 2 + 0.15, viewW / 2 - 0.15);
      headPos.y = THREE.MathUtils.clamp(headPos.y, -VIEW_H / 2 + 0.15, VIEW_H / 2 - 0.15);

      sinceSample += speed * dt;
      if (sinceSample >= SPACING) {
        sinceSample = 0;
        trail.pop();
        trail.unshift(headPos.clone());
      } else if (trail[0]) {
        trail[0].copy(headPos);
      }

      // Body segments follow the trail with a slithering sine offset.
      for (let i = 0; i < SEGMENTS; i++) {
        const p = trail[Math.min(i, trail.length - 1)];
        const ahead = trail[Math.max(i - 2, 0)];
        const behind = trail[Math.min(i + 2, trail.length - 1)];
        perp.set(-(ahead.y - behind.y), ahead.x - behind.x);
        if (perp.lengthSq() > 0.0001) perp.normalize();
        const slither = Math.sin(elapsed * 5.2 - i * 0.42) * 0.055 * Math.min(i / 8, 1);
        const x = p.x + perp.x * slither;
        const y = p.y + perp.y * slither;
        const taper = 1 - i / SEGMENTS;
        const r = 0.028 + 0.052 * Math.pow(taper, 0.75);
        dummy.position.set(x, y, 0);
        dummy.scale.setScalar(r);
        dummy.updateMatrix();
        body.setMatrixAt(i, dummy.matrix);
        linePositions[i * 3] = x;
        linePositions[i * 3 + 1] = y;
        linePositions[i * 3 + 2] = -0.01;
      }
      body.instanceMatrix.needsUpdate = true;
      lineGeo.attributes.position.needsUpdate = true;

      head.position.set(headPos.x, headPos.y, 0.02);
      halo.position.set(headPos.x, headPos.y, 0.01);
      const pulse = 0.8 + Math.sin(elapsed * 3.4) * 0.12;
      halo.scale.setScalar(pulse);
    };

    const render = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!document.hidden) step(dt);
      renderer.render(scene, camera);
      if (!reducedMotion) raf = requestAnimationFrame(render);
    };

    if (reducedMotion) {
      step(0.016);
      renderer.render(scene, camera);
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      themeObserver.disconnect();
      sphereGeo.dispose();
      bodyMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      head.geometry.dispose();
      headMat.dispose();
      haloTex.dispose();
      haloMat.dispose();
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
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
