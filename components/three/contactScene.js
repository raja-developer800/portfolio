import * as THREE from "three";
import { createStage, cssColor, makeBeam } from "./stage";

const TONES = ["coral", "amber", "green", "cyan", "violet", "pink"];

/** Beams of every colour arriving from both sides at the message button. */
export function mount(host) {
  const beams = Array.from({ length: 18 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const row = Math.floor(i / 2) - 4;
    const from = new THREE.Vector3(side * 18, row * 0.95, -Math.abs(row) * 0.2);
    const to = new THREE.Vector3(side * 0.4, 0, 0);
    return makeBeam(from, to, { lift: row * 0.012, radius: 0.035, speed: 0.4 + (i % 5) * 0.06 });
  });
  const paint = () => {
    beams.forEach((beam, i) => {
      beam.material.uniforms.uFrom.value.copy(cssColor(`--${TONES[i % 6]}`));
      beam.material.uniforms.uTo.value.copy(cssColor(`--${TONES[(i + 1) % 6]}`));
      beam.material.uniforms.uReveal.value = 1;
      beam.material.uniforms.uAlpha.value = 0.75;
    });
  };
  const stage = createStage(host, {
    fit: () => ({ halfWidth: 3.4, halfHeight: 3.4, elevation: 0 }),
    onTheme: paint,
    onFrame: ({ time }) => {
      beams.forEach((beam, i) => {
        beam.material.uniforms.uTime.value = time + i * 0.37;
      });
    },
  });
  stage.scene.add(...beams);
  stage.begin();
  return { update() {}, dispose: stage.dispose };
}
