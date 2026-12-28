import * as THREE from "three";
import { createStage, cssColor } from "@/components/three/stage";
import { GREEN, RED, buildSignal, makeLights, roundedBox } from "@/components/three/signalModel";
import { Train } from "@/components/three/signals";

// Distances run in pixels, like on the page. The scene shows them at 1 / UNIT.
const UNIT = 50;
const START = -165;
const SIGNAL_X = 118;
const CAR = 58;
const STEP = 66;
const CARS = 3;

const solid = (color, options) => new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.15, ...options });

function box(width, height, depth, radius, material, x, y, z = 0) {
  const mesh = new THREE.Mesh(roundedBox(width, height, depth, radius), material);
  mesh.position.set(x, y, z);
  return mesh;
}

/** A letter: a white card with the folded flap drawn as raised edges. */
function makeEnvelope() {
  const envelope = new THREE.Group();
  envelope.add(box(36, 24, 4, 2.5, solid("#ffffff"), 0, 0));
  const edge = (x1, y1, x2, y2) => {
    const line = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 0.8, Math.hypot(x2 - x1, y2 - y1), 8),
      solid("#52525b"),
    );
    line.position.set((x1 + x2) / 2, (y1 + y2) / 2, 2.2);
    line.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2;
    return line;
  };
  const seal = new THREE.Mesh(new THREE.SphereGeometry(3.2, 20, 12), solid("#ef4444"));
  seal.position.set(0, -1.5, 2.2);
  seal.scale.z = 0.5;
  envelope.add(edge(-16.5, 10.5, 0, -1.5), edge(0, -1.5, 16.5, 10.5), seal);
  return envelope;
}

/** An engine, a flat wagon with the letter and a coach. The nose is at x = 0. */
function makeTrain(body, dark) {
  const train = new THREE.Group();
  const wheel = new THREE.CylinderGeometry(5, 5, 26, 20).rotateX(Math.PI / 2);
  for (let i = 0; i < CARS; i++) {
    const x = -CAR / 2 - i * STEP;
    train.add(box(CAR, 6, 24, 2, dark, x, 9));
    for (const at of [-18, 18]) {
      const mesh = new THREE.Mesh(wheel, dark);
      mesh.position.set(x + at, 5, 0);
      train.add(mesh);
    }
    if (i > 0) train.add(box(10, 3, 5, 1, dark, x + STEP / 2, 9));
  }
  train.add(
    box(CAR, 20, 24, 6, body, -CAR / 2, 22),
    box(24, 13, 23, 3, body, -CAR + 14, 36),
    box(15, 7, 24.6, 2, dark, -CAR + 14, 37),
    box(26, 5, 24.6, 2, dark, -20, 23),
  );
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(3.6, 16, 12), new THREE.MeshBasicMaterial({ color: "#fff3c4" }));
  lamp.position.set(-0.5, 21, 0);
  const coach = -CAR / 2 - 2 * STEP;
  train.add(lamp, box(CAR, 28, 24, 6, body, coach, 26));
  for (const at of [-17, 0, 17]) train.add(box(11, 9, 24.8, 2, dark, coach + at, 29));
  const envelope = makeEnvelope();
  envelope.position.set(-CAR / 2 - STEP, 26, 0);
  train.add(envelope);
  return { train, envelope };
}

/** The letter waits at a red signal until the server has really sent the mail. */
export function mount(host) {
  const body = solid("#ffffff");
  const dark = solid("#27272a");
  const rail = solid("#8f8f98", { metalness: 0.6 });
  const sleeper = solid("#6b6b73");
  const world = new THREE.Group();
  world.scale.setScalar(1 / UNIT);

  for (const z of [-9, 9]) world.add(box(1400, 2.4, 2.4, 0.6, rail, 0, -1.2, z));
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 2, 32), sleeper, 80);
  const place = new THREE.Matrix4();
  for (let i = 0; i < 80; i++) sleepers.setMatrixAt(i, place.makeTranslation((i - 40) * 17, -3.4, 0));
  const { train, envelope } = makeTrain(body, dark);
  const signal = buildSignal({ mast: 56 });
  signal.model.scale.setScalar(0.62);
  signal.model.position.set(SIGNAL_X, -4, -34);
  signal.model.rotation.y = -0.35;
  world.add(sleepers, train, signal.model);

  // Slow and steady from the start. After the signal clears it never stops.
  const driver = new Train({
    signalAt: SIGNAL_X, speed: 62, accel: 42, brake: 26, caution: 1, yellow: 0.7, overlap: Infinity,
  });
  driver.depart(START);
  let status = "sending";
  let cleared = false;

  const stage = createStage(host, {
    shared: true,
    fit: () => ({ halfWidth: 3.55, halfHeight: 1.35, elevation: 17, lookY: 0.62 }),
    onTheme() {
      const night = document.documentElement.classList.contains("dark");
      body.color.set(night ? "#fafafa" : "#3f3f46");
      dark.color.copy(night ? new THREE.Color("#3f3f46") : cssColor("--foreground"));
    },
    onFrame({ time, delta, still }) {
      if (status === "sent" && !cleared) {
        cleared = true;
        driver.clear();
      }
      if (still) {
        train.position.x = SIGNAL_X - 20;
        signal.show(status === "sent" ? GREEN : RED, { still });
        return;
      }
      driver.step(delta);
      train.position.x = driver.head;
      signal.show(driver.aspect);
      envelope.position.y = 27 + Math.sin(time * 2.4) * 1.6;
      envelope.rotation.y = Math.sin(time * 1.3) * 0.35;
    },
  });
  stage.scene.add(world, ...makeLights());
  stage.begin();
  return {
    update(next) {
      status = next.status;
    },
    dispose: stage.dispose,
  };
}
