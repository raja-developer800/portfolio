"use client";

import { useScene } from "./useScene";

const loadScene = () => import("./contactScene");

export default function ContactBeams() {
  const hostRef = useScene(loadScene, null);
  return <div ref={hostRef} className="scene h-full w-full" aria-hidden="true" />;
}
