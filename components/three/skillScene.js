import * as THREE from "three";
import { SKILLS } from "@/data/portfolio";
import { createStage, cssColor, makeBeam, makeGlow, makeRing, nodesIn, removeBeams } from "./stage";

const RADII = [2.2, 3.9, 5.6];
// Start angles chosen so no icon or label covers another, on phones and desktops.
const OFFSET = [0.525, 0.3, 0.225];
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
  const heart = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 20),
    new THREE.MeshBasicMaterial(),
  );
  const aura = makeGlow(4.6);
  system.add(...rings, core, heart, aura, beams);

  let age = 0;
  let path = [];
  const world = new THREE.Vector3();

  const paint = () => {
    const line = cssColor("--scene-line");
    rings.forEach((ring) => ring.material.color.copy(line));
    const light = cssColor("--foreground");
    core.material.color.copy(light);
    heart.material.color.copy(light);
    aura.material.uniforms.uLight.value.copy(light);
    beams.children.forEach((beam) => {
      beam.material.uniforms.uFrom.value.copy(light);
      beam.material.uniforms.uTo.value.copy(light);
    });
  };

  const stage = createStage(host, {
    fit: (width) =>
      width < 560
        ? { halfWidth: 6.4, halfHeight: 5.6, elevation: 68 }
        : { halfWidth: 6.2, halfHeight: 5.2, elevation: 52, lookZ: 0.7 },
    onTheme: paint,
    onFrame: ({ time, delta, pointer, still }) => {
      age += delta;
      // A gentle sway, not a full spin: labels never collide or run away.
      const sway = still ? 0 : Math.sin(time * 0.25) * 0.1 + pointer.x * 0.07;
      system.rotation.y += (sway - system.rotation.y) * 0.06;
      aura.quaternion.copy(system.quaternion).invert().multiply(stage.camera.quaternion);
      aura.material.uniforms.uPower.value = still ? 0.5 : 0.5 + Math.sin(time * 2.2) * 0.15;
      core.rotation.y = time * 0.35;
      heart.scale.setScalar(1 + (still ? 0 : Math.sin(time * 2.2) * 0.06));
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
    update(next) {
      age = 0;
      path = next.path;
      removeBeams(beams);
      const stops = [...path.map((id) => positions.get(id)), CORE];
      for (let i = 0; i < stops.length - 1; i++) beams.add(makeBeam(stops[i], stops[i + 1]));
      paint();
    },
    dispose: stage.dispose,
  };
}
