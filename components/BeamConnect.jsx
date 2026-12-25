"use client";

import React from "react";

/**
 * Beam-connect effect: neutral nodes joined by animated light beams.
 * SVG paths with dash flow + travelling pulses (animateMotion).
 * Scales to any width, theme-aware via currentColor.
 */
const NODES = [
  { x: 60, y: 90, label: "UI" },
  { x: 240, y: 40, label: "API" },
  { x: 420, y: 100, label: "AI" },
  { x: 600, y: 45, label: "DB" },
  { x: 780, y: 95, label: "Cloud" },
];

const PATHS = [
  "M60,90 C150,20 160,110 240,40",
  "M240,40 C330,110 340,20 420,100",
  "M420,100 C500,20 520,110 600,45",
  "M600,45 C690,115 700,25 780,95",
  "M60,90 C300,150 560,150 780,95",
];

export default function BeamConnect({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden text-foreground ${className}`}
    >
      <svg
        viewBox="0 0 840 160"
        className="h-28 w-full sm:h-36 md:h-40"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
      >
        {/* base lines */}
        {PATHS.map((d, i) => (
          <path
            key={`base-${i}`}
            d={d}
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="1.5"
          />
        ))}
        {/* flowing beams */}
        {PATHS.map((d, i) => (
          <path
            key={`beam-${i}`}
            d={d}
            stroke="currentColor"
            strokeOpacity="0.75"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="26 190"
            className="beam-flow"
            style={{ animationDelay: `${i * 0.9}s` }}
          />
        ))}
        {/* travelling pulses */}
        {PATHS.slice(0, 4).map((d, i) => (
          <circle key={`pulse-${i}`} r="3.5" fill="currentColor" opacity="0.9">
            <animateMotion
              dur={`${3.6 + i * 0.5}s`}
              repeatCount="indefinite"
              path={d}
              begin={`${i * 0.8}s`}
            />
          </circle>
        ))}
        {/* nodes */}
        {NODES.map((n, i) => (
          <g key={n.label}>
            <circle
              cx={n.x}
              cy={n.y}
              r="16"
              stroke="currentColor"
              strokeOpacity="0.35"
              className="node-pulse"
              style={{ transformOrigin: `${n.x}px ${n.y}px`, animationDelay: `${i * 0.5}s` }}
            />
            <circle cx={n.x} cy={n.y} r="5" fill="currentColor" />
            <text
              x={n.x}
              y={n.y + 34}
              textAnchor="middle"
              fontSize="13"
              fontFamily="var(--font-geist-mono), monospace"
              fill="currentColor"
              fillOpacity="0.65"
              letterSpacing="2"
            >
              {n.label.toUpperCase()}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
