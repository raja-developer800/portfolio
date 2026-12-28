import * as THREE from "three";
import { createStage, cssColor, makeGlow } from "./stage";
import { makeLights } from "./signalModel";
import { Train, between, makeSignal } from "./signals";
import { UNIT, bezier, clearGroup, makeTrack, pixelFit, trainLength } from "./track";

const SPEED = 190;
// The signal stands here, as a share of the line, before the tracks meet.
const SIGNAL_AT = 0.5;

/** Two strands that wind round each other along a curve. */
class Strand extends THREE.Curve {
  constructor(path, turns, side) {
    super();
    Object.assign(this, { path, turns, side });
  }
  getPoint(t, target = new THREE.Vector3()) {
    const p = this.path.getPoint(t, target);
    const direction = this.path.getTangent(t);
    const ends = Math.sin(Math.PI * t) ** 0.8;
    const offset = Math.sin(t * Math.PI * this.turns) * 17 * ends * this.side;
    p.x -= direction.y * offset;
    p.y += direction.x * offset;
    return p;
  }
}

// Each layout leads from the section above to a station over the next heading.
const LAYOUTS = {
  // Skills run together into the projects.
  merge: ({ top, bottom, spread, station }) =>
    [-1, -0.5, 0, 0.5, 1].map((k) => ({
      curve: bezier([k * spread, top], [k * spread, bottom * 0.7], [station, top * 0.7], [station, bottom]),
      cars: 2,
    })),
  // One long train carries a project into the way it is built.
  train: ({ top, bottom, spread, station }) => [
    { curve: bezier([spread, top], [spread, bottom * 1.7], [station, top * 1.7], [station, bottom]), cars: 7 },
  ],
  // Work by hand and AI tools wind together.
  helix: ({ top, bottom, spread, station }) => {
    const path = bezier([spread, top], [spread * 0.9, bottom * 1.7], [station, top * 1.7], [station, bottom]);
    const turns = Math.max(3, Math.round(path.getLength() / 110));
    return [1, -1].map((side) => ({ curve: new Strand(path, turns, side), cars: 4 }));
  },
  // The four skill groups meet at the contact hub.
  gather: ({ top, bottom, spread }) =>
    [-1, -0.36, 0.36, 1].map((k) => ({
      curve: bezier([k * spread, top], [k * spread, bottom * 0.9], [0, top * 0.6], [0, bottom]),
      cars: 3,
    })),
};

export function mount(host) {
  const variant = host.dataset.variant;
  const world = new THREE.Group();
  world.scale.setScalar(1 / UNIT);
  let tracks = [];
  // The last stretch into the station is one block: one train at a time.
  let block = { train: null, pause: 0 };
  let glow = null;
  let ring = null;
  let built = "";

  const paint = () => {
    const light = cssColor("--foreground");
    const paper = cssColor("--background");
    tracks.forEach(({ uniforms }) => {
      uniforms.uLight.value.copy(light);
      uniforms.uPaper.value.copy(paper);
    });
    glow?.material.uniforms.uLight.value.copy(light);
    ring?.material.color.copy(light);
  };

  const build = (width, height) => {
    if (built === `${width}x${height}`) return;
    built = `${width}x${height}`;
    clearGroup(world);
    const half = width / 2;
    const margin = width >= 1024 ? 48 : 24;
    const bottom = -height / 2 + 38;
    const station = variant === "gather" ? 0 : -Math.min(half, 640) + margin + 14;
    const lines = LAYOUTS[variant]({
      top: height / 2,
      bottom,
      station,
      spread: Math.min(half, 640) - margin - 14,
    });
    block = { train: null, pause: 0 };
    tracks = lines.map(({ curve, cars }) => {
      const track = makeTrack(curve, { cars, fadeStart: 45 });
      const signalAt = track.length * SIGNAL_AT;
      const train = new Train({ signalAt, speed: SPEED });
      train.depart(between(-60, signalAt * 0.5));
      return { ...track, train, tail: trainLength(cars), signal: makeSignal(track, signalAt, { scale: width < 640 ? 0.8 : 1 }) };
    });
    glow = makeGlow(76);
    ring = new THREE.Mesh(
      new THREE.RingGeometry(12, 13.5, 48),
      new THREE.MeshBasicMaterial({ transparent: true, depthTest: false }),
    );
    glow.position.set(station, bottom, 0);
    ring.position.copy(glow.position);
    world.add(...tracks.map((track) => track.mesh), glow, ring, ...tracks.map((track) => track.signal.mesh));
    paint();
  };

  const runSignalBox = (delta) => {
    tracks.forEach(({ train, length, tail }) => {
      if (!train.active) {
        train.rest -= delta;
        if (train.rest <= 0) train.depart(between(-160, -20));
        return;
      }
      train.step(delta);
      const left = length + tail - train.head;
      if (block.train === train && left < 60) block = { train: null, pause: between(0.3, 1.6) };
      if (left < -120) train.park(between(0.2, 2.5));
    });
    if (block.train) return;
    block.pause -= delta;
    if (block.pause > 0) return;
    // The train that has waited longest goes first.
    const [next] = tracks
      .map((track) => track.train)
      .filter((train) => train.ready)
      .sort((a, b) => b.waited - a.waited);
    if (!next) return;
    next.clear();
    block.train = next;
  };

  const stage = createStage(host, {
    shared: true,
    fit: (width, height) => {
      build(width, height);
      return pixelFit(width, height);
    },
    onTheme: paint,
    onFrame: ({ time, delta, still }) => {
      let arrival = 0;
      if (!still) runSignalBox(delta);
      tracks.forEach(({ train, uniforms, signal, length }) => {
        uniforms.uHead.value = train.head;
        uniforms.uPace.value = train.pace / SPEED;
        uniforms.uRun.value = still ? 0 : 1;
        signal.show(train.aspect, { still });
        signal.turn(time);
        if (train.head > length) arrival = Math.max(arrival, Math.exp((length - train.head) / 70));
      });
      if (still) arrival = 0;
      glow.material.uniforms.uPower.value = 0.75 + arrival * 0.25;
      glow.scale.setScalar(1 + arrival * 0.5);
      ring.scale.setScalar(1 + arrival * 0.5);
    },
  });
  stage.scene.add(world, ...makeLights());
  stage.begin();
  return { update() {}, dispose: stage.dispose };
}
