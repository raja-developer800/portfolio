import * as THREE from "three";
import { SKILLS } from "@/data/portfolio";
import { createStage, cssColor, makeBeam, makeRing, nodesIn, removeBeams } from "./stage";

const RADII = [2.3, 3.9, 5.5];
// Start angles chosen so no icon or label covers another, on phones and desktops.
const OFFSET = [0.83, 0.27, 0.18];
const CORE = new THREE.Vector3(0, 0, 0);

const positions = new Map();
RADII.forEach((radius, ring) => {
  const members = SKILLS.filter((skill) => skill.ring === ring);
  members.forEach((skill, i) => {
    const angle = OFFSET[ring] + (i / members.length) * Math.PI * 2;
    positions.set(
      skill.id,
      new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
    );
  });
});

export function mount(host) {
  const nodes = nodesIn(host);
  const system = new THREE.Group();
  const beams = new THREE.Group();
  const rings = RADII.map(makeRing);

  const core = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.85, 1)),
    new THREE.LineBasicMaterial({ transparent: true, opacity: 0.8 }),
  );
  system.add(...rings, core, beams);

  let age = 0;
  let accent = "--hand";
  const world = new THREE.Vector3();

  const paint = () => {
    const line = cssColor("--scene-line");
    rings.forEach((ring) => ring.material.color.copy(line));
    const color = cssColor(accent);
    core.material.color.copy(color);
    beams.children.forEach((beam) => beam.material.uniforms.uColor.value.copy(color));
  };

  const stage = createStage(host, {
    fit: (width) =>
      width < 560
        ? { halfWidth: 6.4, halfHeight: 5.6, elevation: 68 }
        : { halfWidth: 6.2, halfHeight: 4.7, elevation: 44, lookZ: 0.8 },
    onTheme: paint,
    onFrame: ({ time, delta, pointer, still }) => {
      age += delta;
      // A gentle sway, not a full spin: labels never collide or run away.
      const sway = still ? 0 : Math.sin(time * 0.25) * 0.1 + pointer.x * 0.07;
      system.rotation.y += (sway - system.rotation.y) * 0.06;
      core.rotation.y = time * 0.35;
      beams.children.forEach((beam, i) => {
        beam.material.uniforms.uTime.value = time - i * 0.35;
        beam.material.uniforms.uReveal.value = still
          ? 1
          : THREE.MathUtils.clamp((age - i * 0.35) / 0.45, 0, 1);
      });
      system.updateMatrixWorld();
      nodes.forEach((element, id) => {
        world.copy(positions.get(id) ?? CORE).applyMatrix4(system.matrixWorld);
        stage.place(element, world);
      });
    },
  });
  stage.scene.add(system);
  stage.begin();

  return {
    /** path: skill ids in the order the beam visits them, ending at the core. */
    update({ path, tone }) {
      age = 0;
      accent = tone === "ai" ? "--ai" : "--hand";
      removeBeams(beams);
      const stops = [...path.map((id) => positions.get(id)), CORE];
      for (let i = 0; i < stops.length - 1; i++) beams.add(makeBeam(stops[i], stops[i + 1]));
      paint();
    },
    dispose: stage.dispose,
  };
}
