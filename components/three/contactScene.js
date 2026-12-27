import * as THREE from "three";
import { NEEDS } from "@/data/portfolio";
import { createStage, cssColor, makeGlow, nodesIn } from "./stage";
import { UNIT, bezier, clearGroup, makeTrack, pixelFit } from "./track";

const LAP_SECONDS = 3.4;
const CYCLE = LAP_SECONDS * 2;
const TURN = Math.PI * 2;

/** Where the six stations stand, in pixels from the hub. */
function stations(width, height) {
  if (width < 640) {
    const x = Math.min(width / 2 - 48, 190);
    const y = height / 2;
    return [
      [-x, y - 66], [0, y - 28], [x, y - 66],
      [-x, 84 - y], [0, 58 - y], [x, 84 - y],
    ];
  }
  const x = Math.min(width / 2 - 80, 470);
  const y = height / 2 - 60;
  return [
    [-x * 0.82, y], [-x, 0], [-x * 0.82, -y],
    [x * 0.82, y], [x, 0], [x * 0.82, -y],
  ];
}

/** From a station to the ring, joining it smoothly, then once around the hub. */
function route([x, y], radius, wide) {
  const distance = Math.hypot(x, y);
  const angle = Math.atan2(y, x) + Math.acos(radius / distance);
  const join = [Math.cos(angle) * radius, Math.sin(angle) * radius];
  const reach = Math.hypot(join[0] - x, join[1] - y) * 0.45;
  const leave = wide ? [x - Math.sign(x) * reach, y] : [x, y - Math.sign(y) * reach];
  const enter = [join[0] + Math.sin(angle) * reach, join[1] - Math.cos(angle) * reach];
  const track = bezier([x, y], leave, enter, join);
  const points = track.getSpacedPoints(24);
  for (let i = 1; i <= 64; i++) {
    const a = angle + (i / 64) * TURN;
    points.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  return { curve: new THREE.CatmullRomCurve3(points), joint: track.getLength(), angle };
}

/** Trains leave the chosen stations and circle the hub in the middle. */
export function mount(host) {
  const nodes = nodesIn(host);
  const hub = host.querySelector("[data-hub]");
  const world = new THREE.Group();
  world.scale.setScalar(1 / UNIT);
  let picked = [];
  let lines = [];
  let ring = null;
  let glow = null;
  let radius = 100;

  const paint = () => {
    const light = cssColor("--foreground");
    const paper = cssColor("--background");
    [...lines, ring].forEach((line) => {
      line?.uniforms.uLight.value.copy(light);
      line?.uniforms.uPaper.value.copy(paper);
    });
    glow?.material.uniforms.uLight.value.copy(light);
  };

  const build = (width, height) => {
    clearGroup(world);
    radius = hub.offsetWidth / 2 + 17;
    const speed = (radius * TURN) / LAP_SECONDS;
    lines = stations(width, height).map((spot, i) => {
      const { curve, joint, angle } = route(spot, radius, width >= 640);
      // Trains share the ring evenly: each one owns a slot that turns with it.
      const slot = (i / NEEDS.length) * TURN;
      const enters = ((((angle - slot) % TURN) + TURN) % TURN) / TURN * LAP_SECONDS;
      return {
        ...makeTrack(curve, { cars: 4, joint, fadeEnd: 50 }),
        spot: new THREE.Vector3(spot[0], spot[1], 0).divideScalar(UNIT),
        joint,
        speed,
        offset: joint / speed - enters + CYCLE,
      };
    });
    const circle = new THREE.EllipseCurve(0, 0, radius, radius).getPoints(96);
    ring = makeTrack(
      new THREE.CatmullRomCurve3(circle.slice(0, -1).map((p) => new THREE.Vector3(p.x, p.y, 0)), true),
    );
    ring.uniforms.uBase.value = 0.6;
    glow = makeGlow(radius * 4.4);
    world.add(glow, ring.mesh, ...lines.map((line) => line.mesh));
    paint();
  };

  const stage = createStage(host, {
    fit: (width, height) => {
      build(width, height);
      return pixelFit(width, height);
    },
    onTheme: paint,
    onFrame: ({ time, still }) => {
      let arrival = 0;
      lines.forEach((line, i) => {
        const clock = time + line.offset;
        const head = (clock % CYCLE) * line.speed;
        const chosen = picked.includes(NEEDS[i].id);
        // With nothing chosen, two stations at a time show how it works.
        const runs = !still && (picked.length ? chosen : Math.floor(clock / CYCLE) % 3 === i % 3);
        const { uHead, uRun, uBase } = line.uniforms;
        uHead.value = head;
        uRun.value += ((runs ? 1 : 0) - uRun.value) * (still ? 1 : 0.12);
        uBase.value += ((chosen ? 0.95 : 0.3) - uBase.value) * (still ? 1 : 0.12);
        if (runs && head > line.joint) {
          arrival = Math.max(arrival, Math.exp((line.joint - head) / 130));
        }
        const element = nodes.get(NEEDS[i].id);
        if (element) stage.place(element, line.spot);
      });
      const { uPower } = glow.material.uniforms;
      uPower.value += (0.55 + picked.length * 0.04 + arrival * 0.4 - uPower.value) * 0.15;
      glow.scale.setScalar(1 + arrival * 0.12);
    },
  });
  stage.scene.add(world);
  stage.begin();
  return {
    update(next) {
      picked = next.picked;
    },
    dispose: stage.dispose,
  };
}
