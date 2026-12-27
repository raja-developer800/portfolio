import * as THREE from "three";
import { WORK_STEPS } from "@/data/portfolio";
import { createStage, cssColor, makeBeam, makeRing, nodesIn } from "./stage";

// Each step has its own orbit, and the orbits shrink towards the live site.
const stops = WORK_STEPS.map((_, i) => {
  const radius = 5.6 - i * 0.68;
  const angle = Math.PI * 0.86 + i * 1.18;
  return {
    radius,
    position: new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
  };
});
const CORE = new THREE.Vector3(0, 0, 0);

export function mount(host) {
  const nodes = nodesIn(host);
  const system = new THREE.Group();
  const rings = stops.map((stop) => makeRing(stop.radius));
  const points = [...stops.map((stop) => stop.position), CORE];
  const link = (options) => stops.map((_, i) => makeBeam(points[i], points[i + 1], options));
  // One beam is my own work. The second, faster one is the AI working next to me.
  const beams = link({ lift: 0.1, radius: 0.045 });
  const helpers = link({ lift: 0.42, radius: 0.028, speed: 1.1 });
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.7, 40, 24),
    new THREE.MeshBasicMaterial({ transparent: true }),
  );
  const halo = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.05, 1)),
    new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5 }),
  );
  system.add(...rings, ...beams, ...helpers, sun, halo);

  let state = { step: 0, mode: "hand" };
  const reveal = beams.map(() => 0);
  const assist = beams.map(() => 0);
  const color = new THREE.Color();
  const target = new THREE.Color();
  const world = new THREE.Vector3();

  const paint = () => {
    const colors = [...WORK_STEPS.map((step) => cssColor(`--${step.tone}`)), cssColor("--coral")];
    const violet = cssColor("--violet");
    rings.forEach((ring, i) => ring.material.color.copy(colors[i]));
    beams.forEach((beam, i) => {
      beam.material.uniforms.uFrom.value.copy(colors[i]);
      beam.material.uniforms.uTo.value.copy(colors[i + 1]);
      helpers[i].material.uniforms.uFrom.value.copy(violet);
      helpers[i].material.uniforms.uTo.value.copy(violet);
    });
    target.copy(colors[state.step]);
  };

  const move = (list, i, wanted, delta, still) => {
    const gap = wanted - list[i];
    list[i] = still ? wanted : list[i] + Math.sign(gap) * Math.min(Math.abs(gap), delta * 2);
    return list[i];
  };

  const stage = createStage(host, {
    fit: (width) =>
      width < 560
        ? { halfWidth: 6.5, halfHeight: 5.7, elevation: 62, lookZ: 0.3 }
        : { halfWidth: 6.5, halfHeight: 5, elevation: 46, lookZ: 0.7 },
    onTheme: paint,
    onFrame: ({ time, delta, pointer, still }) => {
      color.lerp(target, still ? 1 : 0.08);
      sun.material.color.copy(color);
      halo.material.color.copy(color);
      halo.rotation.y = time * 0.3;

      // The site at the centre grows as more steps are finished.
      const done = (state.step + 1) / stops.length;
      const size = THREE.MathUtils.lerp(sun.scale.x, 0.45 + done * 0.55, still ? 1 : 0.07);
      sun.scale.setScalar(size);
      halo.scale.setScalar(size);
      sun.material.opacity = 0.25 + done * 0.75;

      beams.forEach((beam, i) => {
        const wanted = i < state.step || state.step === stops.length - 1 ? 1 : 0;
        const pairs = [
          [beam, move(reveal, i, wanted, delta, still)],
          [helpers[i], move(assist, i, state.mode === "ai" ? wanted : 0, delta, still)],
        ];
        pairs.forEach(([tube, shown]) => {
          tube.visible = shown > 0;
          tube.material.uniforms.uReveal.value = shown;
          tube.material.uniforms.uTime.value = time - i * 0.4;
        });
      });
      rings.forEach((ring, i) => {
        ring.material.opacity = i === state.step ? 1 : 0.4;
      });

      const sway = still ? 0 : Math.sin(time * 0.22) * 0.08 + pointer.x * 0.06;
      system.rotation.y += (sway - system.rotation.y) * 0.06;
      system.updateMatrixWorld();
      stops.forEach((stop, i) => {
        const element = nodes.get(WORK_STEPS[i].id);
        if (element) stage.place(element, world.copy(stop.position).applyMatrix4(system.matrixWorld));
      });
    },
  });
  stage.scene.add(system);
  stage.begin();
  color.copy(target);

  return {
    update(next) {
      state = next;
      paint();
    },
    dispose: stage.dispose,
  };
}
