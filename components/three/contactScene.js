import * as THREE from "three";
import { NEEDS } from "@/data/portfolio";
import { createStage, cssColor, makeGlow, nodesIn } from "./stage";
import { makeLights } from "./signalModel";
import { Train, between, makeSignal } from "./signals";
import { UNIT, bezier, clearGroup, makeTrack, pixelFit, trainLength } from "./track";

const LAP_SECONDS = 4.6;
const CARS = 4;
const TAIL = trainLength(CARS);
// Free track kept in front of and behind every train on the ring.
const CLEARANCE = 34;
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
  let speed = 1;
  let clock = 0;
  let demoPause = 0;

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
    speed = (radius * TURN) / LAP_SECONDS;
    lines = stations(width, height).map((spot, i) => {
      const { curve, joint, angle } = route(spot, radius, width >= 640);
      const track = makeTrack(curve, { cars: CARS, joint, fadeEnd: 50 });
      const signalAt = joint * (width < 640 ? 0.5 : 0.55);
      return {
        ...track,
        id: NEEDS[i].id,
        spot: new THREE.Vector3(spot[0], spot[1], 0).divideScalar(UNIT),
        joint,
        angle,
        // Quick enough off the mark to be at ring speed when the tracks join.
        train: new Train({ signalAt, speed, accel: Math.max(150, speed ** 2 / (joint - signalAt)) }),
        signal: makeSignal(track, signalAt, { clearOf: radius + 8, scale: width < 640 ? 0.72 : 1 }),
        // When this train joins the ring, once the signal box has let it in.
        joins: null,
      };
    });
    const circle = new THREE.EllipseCurve(0, 0, radius, radius).getPoints(96);
    ring = makeTrack(
      new THREE.CatmullRomCurve3(circle.slice(0, -1).map((p) => new THREE.Vector3(p.x, p.y, 0)), true),
    );
    ring.uniforms.uBase.value = 0.6;
    glow = makeGlow(radius * 4.4);
    world.add(glow, ring.mesh, ...lines.map((line) => line.mesh), ...lines.map((line) => line.signal.mesh));
    paint();
  };

  // With nothing chosen, any train already out may finish its trip.
  const wanted = (line) => !picked.length || picked.includes(line.id);

  /** True if a train joining at `joins` keeps clear of every train let in before. */
  const roadIsFree = (line, joins) => {
    const ring = radius * TURN;
    return lines.every((other) => {
      if (other === line || other.joins === null) return true;
      if (Math.abs(joins - other.joins) > (ring + TAIL + CLEARANCE) / speed) return true;
      // All trains run round the ring at one speed, so this gap never changes.
      const lead = (other.angle - line.angle) * radius + (joins - other.joins) * speed;
      const gap = ((lead % ring) + ring) % ring;
      return gap > TAIL + CLEARANCE && ring - gap > TAIL + CLEARANCE;
    });
  };

  const runSignalBox = (delta) => {
    clock += delta;
    demoPause -= delta;
    lines.forEach((line) => {
      const { train } = line;
      if (!train.active) {
        train.rest -= delta;
        if (picked.includes(line.id) && train.rest <= 0) train.depart(0, 0);
        return;
      }
      train.step(delta);
      const cancelled = !wanted(line) && !train.passed && line.uniforms.uRun.value < 0.03;
      if (cancelled || train.head > line.length + TAIL) {
        line.joins = null;
        train.park(between(0.3, 1.8));
      }
    });
    // Nothing chosen yet: random stations show how it works, three at most.
    const idle = lines.filter((line) => !line.train.active);
    if (!picked.length && demoPause <= 0 && lines.length - idle.length < 3) {
      idle[Math.floor(Math.random() * idle.length)].train.depart(0, 0);
      demoPause = between(0.6, 2.4);
    }
    lines
      .filter((line) => line.train.ready && wanted(line))
      .sort((a, b) => b.train.waited - a.train.waited)
      .forEach((line) => {
        const joins = clock + line.train.timeTo(line.joint);
        if (!roadIsFree(line, joins)) return;
        line.joins = joins;
        line.train.clear();
      });
  };

  const stage = createStage(host, {
    fit: (width, height) => {
      build(width, height);
      return pixelFit(width, height);
    },
    onTheme: paint,
    onFrame: ({ time, delta, still }) => {
      let arrival = 0;
      if (!still) runSignalBox(delta);
      lines.forEach((line) => {
        const { train, signal, joint } = line;
        const chosen = picked.includes(line.id);
        const runs = !still && train.active && (wanted(line) || train.passed);
        const { uHead, uRun, uBase, uPace } = line.uniforms;
        const ease = still ? 1 : 0.12;
        uHead.value = train.head;
        uPace.value = train.pace / speed;
        uRun.value += ((runs ? 1 : 0) - uRun.value) * ease;
        uBase.value += ((chosen ? 0.95 : 0.3) - uBase.value) * ease;
        // A signal on an unused line is dimmed, but it never goes dark.
        signal.show(train.aspect, { still, strength: runs || chosen ? 1 : 0.55 });
        signal.turn(time);
        if (runs && train.head > joint) {
          arrival = Math.max(arrival, Math.exp((joint - train.head) / 130));
        }
        const element = nodes.get(line.id);
        if (element) stage.place(element, line.spot);
      });
      const { uPower } = glow.material.uniforms;
      uPower.value += (0.55 + picked.length * 0.04 + arrival * 0.4 - uPower.value) * 0.15;
      glow.scale.setScalar(1 + arrival * 0.12);
    },
  });
  stage.scene.add(world, ...makeLights());
  stage.begin();
  return {
    update(next) {
      picked = next.picked;
    },
    dispose: stage.dispose,
  };
}
