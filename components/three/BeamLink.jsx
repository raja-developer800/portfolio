"use client";

import { useScene } from "./useScene";

const loadScene = () => import("./linkScene");

/** Fills the space between two sections with tracks that lead to the next one. */
export default function BeamLink({ variant }) {
  const hostRef = useScene(loadScene, null);
  return (
    <div
      ref={hostRef}
      data-variant={variant}
      aria-hidden="true"
      className="scene pointer-events-none h-36 overflow-hidden sm:h-44"
    />
  );
}
