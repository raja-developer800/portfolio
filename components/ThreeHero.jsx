"use client";

/**
 * HeroSolarSystem — "These technologies work together to build one product."
 *
 * A glowing glass core ("YOUR PRODUCT") sits at the centre. Fifteen
 * technologies orbit it on four rings (Frontend / Backend & Data / Deploy /
 * AI Tools). Curved lines feed light particles from every node into the
 * core, and every 8 seconds a "build" sequence lights the rings in order
 * and sends their light into the core together.
 *
 * Built with React Three Fiber + Three.js. Logos are the real official
 * marks from the `simple-icons` package (white on dark glass, brand colour
 * on hover). Two exceptions, flagged honestly:
 *  - Codex: OpenAI's mark was removed from simple-icons, so the path is
 *    taken from the installed `react-icons` SiOpenai icon (same official
 *    24x24 mark the marquee already uses).
 *  - Antigravity: no official mark exists in simple-icons / react-icons
 *    yet, so it uses a clean "A" monogram badge instead of a fabricated
 *    logo. Swap in the official path in TECHNOLOGIES when one ships.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  siClaude,
  siExpress,
  siGithub,
  siHostinger,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siReact,
  siRender,
  siTailwindcss,
  siThreedotjs,
  siVercel,
} from "simple-icons";

/* ------------------------------------------------------------------ */
/* Editable data — one array drives the whole system.                  */
/* logo: official simple-icons object ({ path, hex }), or              */
/*       { path } for a raw 24x24 SVG path, or { monogram: "A" }.      */
/* ring: "frontend" | "backend" | "deploy" | "ai"                      */
/* ------------------------------------------------------------------ */

const OPENAI_PATH = "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"; // react-icons SiOpenai (official mark)

export const TECHNOLOGIES = [
  // Ring 1 — FRONTEND
  { name: "React", logo: siReact, ring: "frontend", description: "builds the user interface", brandColour: "#61DAFB", related: ["Next.js", "Tailwind CSS"] },
  { name: "Next.js", logo: siNextdotjs, ring: "frontend", description: "the full-stack React framework", brandColour: "#FFFFFF", related: ["React", "Vercel"] },
  { name: "Tailwind CSS", logo: siTailwindcss, ring: "frontend", description: "styles every screen, fast", brandColour: "#06B6D4", related: ["React", "Next.js"] },
  { name: "Three.js", logo: siThreedotjs, ring: "frontend", description: "powers 3D experiences like this one", brandColour: "#FFFFFF", related: ["React", "Next.js"] },
  // Ring 2 — BACKEND & DATA
  { name: "Node.js", logo: siNodedotjs, ring: "backend", description: "runs the server-side JavaScript", brandColour: "#5FA04E", related: ["Express.js", "MongoDB"] },
  { name: "Express.js", logo: siExpress, ring: "backend", description: "builds the APIs", brandColour: "#FFFFFF", related: ["Node.js", "MongoDB"] },
  { name: "MongoDB", logo: siMongodb, ring: "backend", description: "stores the app's data", brandColour: "#47A248", related: ["Node.js", "Express.js"] },
  { name: "MySQL", logo: siMysql, ring: "backend", description: "relational data, safely stored", brandColour: "#4479A1", related: ["Node.js", "Express.js"] },
  // Ring 3 — DEPLOY
  { name: "GitHub", logo: siGithub, ring: "deploy", description: "version control and code hosting", brandColour: "#FFFFFF", related: ["Vercel", "Render"] },
  { name: "Vercel", logo: siVercel, ring: "deploy", description: "deploys the frontend in seconds", brandColour: "#FFFFFF", related: ["Next.js", "GitHub"] },
  { name: "Render", logo: siRender, ring: "deploy", description: "hosts APIs and backend services", brandColour: "#FFFFFF", related: ["Node.js", "GitHub"] },
  { name: "Hostinger", logo: siHostinger, ring: "deploy", description: "domains and web hosting", brandColour: "#673DE6", related: ["GitHub", "Vercel"] },
  // Ring 4 — AI TOOLS
  { name: "Claude", logo: siClaude, ring: "ai", description: "AI pair-programming and reasoning", brandColour: "#D97757", related: ["Codex", "Antigravity"] },
  { name: "Codex", logo: { path: OPENAI_PATH }, ring: "ai", description: "OpenAI's coding agent", brandColour: "#FFFFFF", related: ["Claude", "Antigravity"] },
  { name: "Antigravity", logo: { monogram: "A" }, ring: "ai", description: "Google's agent-first coding IDE", brandColour: "#3186FF", related: ["Claude", "Codex"] },
];

const RINGS = [
  { id: "frontend", label: "FRONTEND", radius: 1.5, period: 42 },
  { id: "backend", label: "BACKEND & DATA", radius: 2.42, period: 50 },
  { id: "deploy", label: "DEPLOY", radius: 3.34, period: 60 },
  { id: "ai", label: "AI TOOLS", radius: 4.26, period: 70 },
];

const TILT = THREE.MathUtils.degToRad(67); // desktop: rings read as ellipses (~23° from flat)
const TILT_MOBILE = THREE.MathUtils.degToRad(48); // mobile: rounder ellipses, never flat-squished
// Mobile rings sit closer together so the whole system fits the phone
// width with margins while nodes stay readable.
const MOBILE_RADII = [1.35, 2.15, 2.95, 3.75];
const LINE_POINTS = 33;
const PARTICLES_PER_NODE = 3;

/* ------------------------- canvas textures ------------------------- */

function makeBadgeTexture(tech, { dark, brand, showLabel }) {
  const W = 288;
  const H = showLabel ? 368 : 288;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const cx = W / 2;
  const cy = 144;
  const r = 106;

  // dark / light glass sphere
  const grad = ctx.createRadialGradient(cx - 34, cy - 42, 12, cx, cy, r);
  if (dark) {
    grad.addColorStop(0, "rgba(52,52,56,0.96)");
    grad.addColorStop(0.55, "rgba(24,24,27,0.94)");
    grad.addColorStop(1, "rgba(8,8,10,0.92)");
  } else {
    grad.addColorStop(0, "rgba(255,255,255,0.98)");
    grad.addColorStop(0.6, "rgba(244,244,245,0.96)");
    grad.addColorStop(1, "rgba(212,212,216,0.94)");
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = brand ? 5 : 3;
  ctx.strokeStyle = brand
    ? tech.brandColour
    : dark
      ? "rgba(255,255,255,0.38)"
      : "rgba(0,0,0,0.22)";
  ctx.stroke();
  // glass highlight
  ctx.beginPath();
  ctx.ellipse(cx - 38, cy - 52, 42, 24, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = dark ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.65)";
  ctx.fill();

  // logo (official path, 24x24) or monogram
  const logoColour = brand ? tech.brandColour : dark ? "#FFFFFF" : "#18181B";
  ctx.fillStyle = logoColour;
  if (tech.logo.path) {
    const size = 118;
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(size / 24, size / 24);
    ctx.fill(new Path2D(tech.logo.path));
    ctx.restore();
  } else {
    ctx.font = "700 118px Geist, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tech.logo.monogram, cx, cy + 6);
  }

  if (showLabel) {
    ctx.font = "600 39px Geist, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = dark ? "rgba(255,255,255,0.92)" : "rgba(24,24,27,0.9)";
    ctx.fillText(tech.name, cx, cy + r + 42);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeTextTexture(text, { dark, size = 44, weight = 600, spacing = 6, pill = false }) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  ctx.font = `${weight} ${size}px Geist, system-ui, sans-serif`;
  const width = Math.ceil(ctx.measureText(text).width + spacing * text.length + 24);
  canvas.width = width;
  canvas.height = size + 28;
  const c2 = canvas.getContext("2d");
  c2.font = `${weight} ${size}px Geist, system-ui, sans-serif`;
  c2.textAlign = "center";
  c2.textBaseline = "middle";
  if (pill) {
    const r = canvas.height / 2 - 2;
    c2.beginPath();
    c2.roundRect(2, 2, width - 4, canvas.height - 4, r);
    c2.fillStyle = dark ? "rgba(9,9,11,0.82)" : "rgba(255,255,255,0.85)";
    c2.fill();
    c2.lineWidth = 2;
    c2.strokeStyle = dark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.2)";
    c2.stroke();
  }
  c2.fillStyle = dark ? "rgba(255,255,255,0.95)" : "rgba(24,24,27,0.92)";
  try {
    c2.letterSpacing = `${spacing}px`;
  } catch {
    /* older canvas: no letter-spacing, still readable */
  }
  c2.fillText(text, width / 2, canvas.height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, aspect: width / canvas.height };
}

function makeGlowTexture(dark) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  const rgb = dark ? "255,255,255" : "60,60,66";
  grad.addColorStop(0, `rgba(${rgb},0.85)`);
  grad.addColorStop(0.35, `rgba(${rgb},0.28)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ------------------------------ scene ------------------------------ */

function pulse(t, centre, width) {
  const d = Math.abs(t - centre);
  return d >= width ? 0 : 0.5 + 0.5 * Math.cos((d / width) * Math.PI);
}

function Scene({ dark, showLabels, reducedMotion, hovered, setHovered, tooltipRef }) {
  const { viewport, size } = useThree();
  const compact = !showLabels; // phone: logos only, rounder + tighter system
  const tilt = compact ? TILT_MOBILE : TILT;
  const rings = useMemo(
    () =>
      RINGS.map((ring, i) => ({
        ...ring,
        radius: compact ? MOBILE_RADII[i] : ring.radius,
      })),
    [compact],
  );

  const nodes = useMemo(
    () =>
      TECHNOLOGIES.map((tech) => {
        const ringIndex = RINGS.findIndex((r) => r.id === tech.ring);
        const ringTechs = TECHNOLOGIES.filter((t) => t.ring === tech.ring);
        const indexInRing = ringTechs.indexOf(tech);
        return {
          tech,
          ringIndex,
          radius: rings[ringIndex].radius,
          baseAngle:
            (indexInRing / ringTechs.length) * Math.PI * 2 + ringIndex * 0.55,
        };
      }),
    [rings],
  );

  const textures = useMemo(
    () =>
      nodes.map(({ tech }) => ({
        normal: makeBadgeTexture(tech, { dark, brand: false, showLabel: showLabels }),
        brand: makeBadgeTexture(tech, { dark, brand: true, showLabel: showLabels }),
      })),
    [nodes, dark, showLabels],
  );
  useEffect(
    () => () =>
      textures.forEach((t) => {
        t.normal.dispose();
        t.brand.dispose();
      }),
    [textures],
  );

  const ringNameTextures = useMemo(
    () => RINGS.map((ring) => makeTextTexture(ring.label, { dark, size: 40, spacing: 5 })),
    [dark],
  );
  const coreLabel = useMemo(
    () => makeTextTexture("YOUR PRODUCT", { dark, size: 46, weight: 700, spacing: 8, pill: true }),
    [dark],
  );
  const coreCode = useMemo(
    () => makeTextTexture("</>", { dark, size: 92, weight: 700, spacing: 0 }),
    [dark],
  );
  const glowTexture = useMemo(() => makeGlowTexture(dark), [dark]);

  const stars = useMemo(() => {
    const count = 320;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3.2 + Math.random() * 4.4;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.62;
      positions[i * 3 + 2] = -2.4 - Math.random() * 2.4;
    }
    return positions;
  }, []);

  const groupRef = useRef();
  const spriteRefs = useRef([]);
  const hitRefs = useRef([]);
  const lineRefs = useRef([]);
  const ringLineRefs = useRef([]);
  const coreRef = useRef();
  const coreGlowRef = useRef();
  const shellRef = useRef();
  const pointsRef = useRef();

  const state = useRef({
    ringAngles: [0, 0, 0, 0],
    ringSpeed: [1, 1, 1, 1],
    particleU: nodes.flatMap((_, i) =>
      Array.from(
        { length: PARTICLES_PER_NODE },
        (_, k) => (i * 0.37 + k / PARTICLES_PER_NODE) % 1,
      ),
    ),
    corePulse: 0,
    elapsed: 0,
  });

  const hoveredRef = useRef(hovered);
  hoveredRef.current = hovered;

  const scale = compact
    ? Math.min(viewport.width / 8.8, viewport.height / 6.2)
    : Math.min(viewport.width / 10.0, viewport.height / 5.6);
  const nodeScale = compact ? 0.9 : 0.86;

  useFrame((threeState, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = state.current;
    if (!reducedMotion) s.elapsed += dt;
    const t = s.elapsed;
    const hoveredName = hoveredRef.current;
    const hoveredNode = nodes.find((n) => n.tech.name === hoveredName);
    const related = new Set(
      hoveredNode ? [hoveredName, ...hoveredNode.tech.related] : [],
    );

    // Build sequence (every 8s): rings light in order, then all flow together.
    const cycle = reducedMotion ? -10 : t % 8;
    const ringGlow = RINGS.map((_, i) => pulse(cycle, 0.7 + i * 0.75, 0.85));
    const allFlow = pulse(cycle, 3.9, 1.15);
    const coreBoost = pulse(cycle, 4.45, 0.95);

    // Ring rotation — same speed for every node on a ring; hover slows its ring.
    RINGS.forEach((ring, i) => {
      const target = hoveredNode && hoveredNode.ringIndex === i ? 0.1 : 1;
      s.ringSpeed[i] += (target - s.ringSpeed[i]) * Math.min(1, dt * 5);
      if (!reducedMotion) {
        s.ringAngles[i] += ((Math.PI * 2) / ring.period) * s.ringSpeed[i] * dt;
      }
      const mat = ringLineRefs.current[i]?.material;
      if (mat) mat.opacity = 0.34 + ringGlow[i] * 0.5 + allFlow * 0.3;
    });

    const particlePositions = pointsRef.current?.geometry.attributes.position;
    let pIndex = 0;

    nodes.forEach((node, i) => {
      const angle = node.baseAngle + s.ringAngles[node.ringIndex];
      const x = Math.cos(angle) * node.radius;
      const y = Math.sin(angle) * node.radius;
      const depth = (Math.sin(angle) + 1) / 2; // 1 = front, 0 = back

      const sprite = spriteRefs.current[i];
      if (sprite) {
        sprite.position.set(x, y, 0);
        const isHovered = hoveredName === node.tech.name;
        const dimmed = hoveredName && !related.has(node.tech.name);
        const targetOpacity = dimmed ? 0.3 : 0.38 + depth * 0.62;
        sprite.material.opacity +=
          (targetOpacity - sprite.material.opacity) * Math.min(1, dt * 8);
        const worldZ = Math.sin(angle) * node.radius * Math.sin(tilt);
        const perspective = Math.pow((11 - worldZ) / 11, 0.85);
        const targetScale =
          nodeScale *
          (compact ? 0.92 + depth * 0.14 : 0.84 + depth * 0.24) *
          perspective *
          (isHovered ? 1.22 : 1);
        const next =
          sprite.scale.x +
          (targetScale - sprite.scale.x) * Math.min(1, dt * 8);
        sprite.scale.set(next, next * (showLabels ? 368 / 288 : 1), 1);
        sprite.material.map = isHovered ? textures[i].brand : textures[i].normal;
        sprite.renderOrder = depth > 0.5 ? 6 : 2;
      }
      const hit = hitRefs.current[i];
      if (hit) hit.position.set(x, y, 0);

      // Curved line node -> core
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x, y, 0),
        new THREE.Vector3(x * 0.6, y * 0.6, 0.42),
        new THREE.Vector3(0, 0, 0),
      );
      const line = lineRefs.current[i];
      if (line) {
        const pos = line.geometry.attributes.position;
        for (let k = 0; k < LINE_POINTS; k++) {
          const point = curve.getPoint(k / (LINE_POINTS - 1));
          pos.setXYZ(k, point.x, point.y, point.z);
        }
        pos.needsUpdate = true;
        const isRelated = related.has(node.tech.name);
        line.material.opacity =
          0.19 +
          ringGlow[node.ringIndex] * 0.4 +
          allFlow * 0.35 +
          (hoveredName ? (isRelated ? 0.65 : -0.07) : 0);
      }

      // Light particles travelling into the core
      for (let k = 0; k < PARTICLES_PER_NODE; k++) {
        const idx = i * PARTICLES_PER_NODE + k;
        if (!reducedMotion) {
          const speed = 0.09 + ringGlow[node.ringIndex] * 0.16 + allFlow * 0.3;
          const prev = s.particleU[idx];
          s.particleU[idx] = (prev + dt * speed) % 1;
          if (s.particleU[idx] < prev) {
            s.corePulse = Math.min(1, s.corePulse + 0.35);
          }
        }
        if (particlePositions) {
          const point = curve.getPoint(s.particleU[idx]);
          particlePositions.setXYZ(pIndex, point.x, point.y, point.z);
        }
        pIndex += 1;
      }
    });
    if (particlePositions) particlePositions.needsUpdate = true;
    if (pointsRef.current) {
      pointsRef.current.material.opacity = 0.55 + allFlow * 0.45;
    }

    // Core pulse (particle arrivals + build-sequence finale)
    s.corePulse = Math.max(0, s.corePulse - dt * 1.6);
    const pulseAmount = reducedMotion
      ? 0
      : s.corePulse * 0.5 + coreBoost + Math.sin(t * 1.6) * 0.05;
    if (coreRef.current) {
      coreRef.current.scale.setScalar(1 + pulseAmount * 0.1);
    }
    if (coreGlowRef.current) {
      const glowScale = 2.5 + pulseAmount * 1.5;
      coreGlowRef.current.scale.set(glowScale, glowScale, 1);
      coreGlowRef.current.material.opacity = 0.5 + pulseAmount * 0.45;
    }
    if (shellRef.current && !reducedMotion) {
      shellRef.current.rotation.y += dt * 0.25;
      shellRef.current.rotation.x += dt * 0.1;
    }

    // Slight camera movement following the mouse
    const camera = threeState.camera;
    const targetX = reducedMotion ? 0 : threeState.pointer.x * 0.45;
    const targetY = reducedMotion ? 0 : threeState.pointer.y * 0.3;
    camera.position.x += (targetX - camera.position.x) * Math.min(1, dt * 3);
    camera.position.y += (targetY - camera.position.y) * Math.min(1, dt * 3);
    camera.lookAt(0, 0, 0);

    // Tooltip follows the hovered node (projected to screen px)
    const tooltip = tooltipRef.current;
    if (tooltip && hoveredNode) {
      const angle = hoveredNode.baseAngle + s.ringAngles[hoveredNode.ringIndex];
      const local = new THREE.Vector3(
        Math.cos(angle) * hoveredNode.radius,
        Math.sin(angle) * hoveredNode.radius,
        0,
      );
      local.applyEuler(new THREE.Euler(tilt, 0, 0)).multiplyScalar(scale);
      local.project(camera);
      const px = Math.min(
        Math.max(((local.x + 1) / 2) * size.width, 76),
        size.width - 76,
      );
      const py = ((1 - local.y) / 2) * size.height;
      tooltip.style.transform = `translate(-50%, -130%) translate(${px}px, ${py}px)`;
      tooltip.style.opacity = "1";
    } else if (tooltip) {
      tooltip.style.opacity = "0";
    }
  });

  const ink = dark ? "#ffffff" : "#27272a";

  return (
    <group ref={groupRef} scale={scale}>
      {/* faint stars */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          color={ink}
          transparent
          opacity={dark ? 0.5 : 0.28}
          depthWrite={false}
        />
      </points>

      {/* tilted orbital plane */}
      <group rotation={[tilt, 0, 0]}>
        {rings.map((ring, i) => {
          const points = [];
          for (let k = 0; k <= 128; k++) {
            const a = (k / 128) * Math.PI * 2;
            points.push(
              new THREE.Vector3(
                Math.cos(a) * ring.radius,
                Math.sin(a) * ring.radius,
                0,
              ),
            );
          }
          const geometry = new THREE.BufferGeometry().setFromPoints(points);
          const nameAngle = [3.55, 2.75, 4.15, 2.2][i]; // staggered, never stacked
          return (
            <group key={ring.id}>
              <line
                ref={(el) => {
                  ringLineRefs.current[i] = el;
                }}
                geometry={geometry}
              >
                <lineBasicMaterial
                  color={ink}
                  transparent
                  opacity={0.26}
                  depthWrite={false}
                />
              </line>
              {/* small ring name on the ring line (mobile uses the HTML legend) */}
              {!compact && (
              <sprite
                position={[
                  Math.cos(nameAngle) * ring.radius,
                  Math.sin(nameAngle) * ring.radius,
                  0.05,
                ]}
                scale={[1.05, 1.05 / ringNameTextures[i].aspect, 1]}
                renderOrder={3}
              >
                <spriteMaterial
                  map={ringNameTextures[i].texture}
                  transparent
                  opacity={0.62}
                  depthWrite={false}
                />
              </sprite>
              )}
            </group>
          );
        })}

        {/* connection lines node -> core */}
        {nodes.map((node, i) => (
          <line
            key={`line-${node.tech.name}`}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
          >
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[new Float32Array(LINE_POINTS * 3), 3]}
              />
            </bufferGeometry>
            <lineBasicMaterial
              color={ink}
              transparent
              opacity={0.13}
              depthWrite={false}
              blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
            />
          </line>
        ))}

        {/* travelling light particles */}
        <points ref={pointsRef} renderOrder={4}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[new Float32Array(nodes.length * PARTICLES_PER_NODE * 3), 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.075}
            color={ink}
            transparent
            opacity={0.7}
            depthWrite={false}
            blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
          />
        </points>

        {/* technology nodes */}
        {nodes.map((node, i) => (
          <group key={node.tech.name}>
            <sprite
              ref={(el) => {
                spriteRefs.current[i] = el;
              }}
              scale={[nodeScale, nodeScale * (showLabels ? 368 / 288 : 1), 1]}
            >
              <spriteMaterial
                map={textures[i].normal}
                transparent
                depthWrite={false}
              />
            </sprite>
            <mesh
              ref={(el) => {
                hitRefs.current[i] = el;
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHovered(node.tech.name);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                setHovered((current) =>
                  current === node.tech.name ? null : current,
                );
                document.body.style.cursor = "";
              }}
              onClick={(e) => {
                e.stopPropagation();
                setHovered((current) =>
                  current === node.tech.name ? null : node.tech.name,
                );
              }}
            >
              <sphereGeometry args={[0.42, 12, 12]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* core — the product everything feeds into */}
      <group ref={coreRef}>
        <sprite ref={coreGlowRef} scale={[2.5, 2.5, 1]} renderOrder={1}>
          <spriteMaterial
            map={glowTexture}
            transparent
            opacity={0.55}
            depthWrite={false}
            blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
          />
        </sprite>
        <mesh renderOrder={5}>
          <sphereGeometry args={[0.52, 48, 48]} />
          <meshPhysicalMaterial
            color={dark ? "#e4e4e7" : "#fafafa"}
            transparent
            opacity={dark ? 0.16 : 0.35}
            roughness={0.08}
            metalness={0}
            clearcoat={1}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={shellRef} renderOrder={5}>
          <icosahedronGeometry args={[0.63, 1]} />
          <meshBasicMaterial
            color={ink}
            wireframe
            transparent
            opacity={dark ? 0.4 : 0.32}
            depthWrite={false}
          />
        </mesh>
        <sprite scale={[0.72, 0.72 / coreCode.aspect, 1]} renderOrder={7}>
          <spriteMaterial map={coreCode.texture} transparent depthWrite={false} depthTest={false} />
        </sprite>
      </group>
      <sprite
        position={[0, compact ? -1.5 : -1.18, 0]}
        scale={[
          compact ? 1.5 : 1.35,
          (compact ? 1.5 : 1.35) / coreLabel.aspect,
          1,
        ]}
        renderOrder={8}
      >
        <spriteMaterial map={coreLabel.texture} transparent depthWrite={false} depthTest={false} />
      </sprite>
      <pointLight intensity={dark ? 14 : 5} distance={9} decay={1.6} />
      <ambientLight intensity={dark ? 0.7 : 1.1} />
    </group>
  );
}

/* ---------------------------- component ---------------------------- */

export default function HeroSolarSystem() {
  // Theme follows the site's `dark` class on <html> (custom ThemeContext),
  // so toggling the navbar switch restyles the system live.
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  const [hovered, setHovered] = useState(null);
  const [inView, setInView] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const containerRef = useRef(null);
  const tooltipRef = useRef(null);

  useEffect(() => {
    const labelQuery = window.matchMedia("(min-width: 640px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setShowLabels(labelQuery.matches);
      setReducedMotion(motionQuery.matches);
    };
    update();
    labelQuery.addEventListener("change", update);
    motionQuery.addEventListener("change", update);
    return () => {
      labelQuery.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hoveredTech = TECHNOLOGIES.find((t) => t.name === hovered);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full"
      role="img"
      aria-label="Solar system of technologies — Frontend, Backend and Data, Deploy and AI Tools orbiting your product"
      onPointerLeave={() => setHovered(null)}
    >
      <Canvas
        dpr={[1, 2]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0, 11], fov: 40 }}
        gl={{ alpha: true, antialias: true }}
        style={{ touchAction: "pan-y" }}
        onPointerMissed={() => setHovered(null)}
      >
        <Scene
          dark={dark}
          showLabels={showLabels}
          reducedMotion={reducedMotion}
          hovered={hovered}
          setHovered={setHovered}
          tooltipRef={tooltipRef}
        />
      </Canvas>
      <div
        ref={tooltipRef}
        aria-hidden={!hoveredTech}
        className="pointer-events-none absolute left-0 top-0 z-20 whitespace-nowrap rounded-full border border-border bg-background/90 px-3.5 py-1.5 text-xs font-medium text-foreground opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-200"
      >
        {hoveredTech ? `${hoveredTech.name}: ${hoveredTech.description}` : ""}
      </div>
    </div>
  );
}
