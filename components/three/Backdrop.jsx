"use client";

import { useScene } from "./useScene";

const loadScene = () => import("./backdropScene");

export default function Backdrop() {
  const hostRef = useScene(loadScene, null);
  return <div ref={hostRef} className="backdrop" aria-hidden="true" />;
}
