import * as THREE from "three";
import { GREEN, RED, YELLOW, buildSignal } from "./signalModel";

// Railway signalling. A signal stays red until the line ahead is free and the
// signal box clears it. It shows yellow while the route is set, then green, and
// goes back to red as soon as a train has passed it.

const STOP_SHORT = 20; // Trains stand this far before the signal.
const OVERLAP = 30; // The signal returns to red once the train is this far past it.
const SIGHT = 170; // From here a clear signal lets a train through without stopping.
const CAUTION = 0.5; // Share of full speed allowed on yellow.
const YELLOW_SECONDS = 0.9;
const REACTION = 0.3;
const SIGNAL_SCALE = 0.42; // About 24 pixels tall on the page.

export const between = (min, max) => min + Math.random() * (max - min);

/** One train on one line with one signal. Distances are pixels along the track. */
export class Train {
  constructor({ signalAt, speed, accel = 150, brake = 150, caution = CAUTION, yellow = YELLOW_SECONDS, overlap = OVERLAP }) {
    Object.assign(this, { signalAt, speed, accel, brake, caution, yellow, overlap });
    this.park();
  }

  park(rest = 0) {
    this.active = false;
    this.rest = rest;
    this.head = -1000;
    this.pace = 0;
    this.aspect = RED;
    this.passed = false;
  }

  depart(head = 0, pace = this.speed) {
    this.active = true;
    this.head = head;
    this.pace = pace;
    this.aspect = RED;
    this.passed = false;
    // Some trains find the road clear. Most are held for a random time.
    this.hold = Math.random() < 0.25 ? 0 : between(0.8, 3.2);
    this.waited = 0;
  }

  get room() {
    return this.signalAt - STOP_SHORT - this.head;
  }

  /** At the signal, or close to it, and allowed to ask for the road. */
  get ready() {
    return this.active && !this.passed && this.aspect === RED && this.hold <= 0 && this.room < SIGHT;
  }

  clear() {
    this.aspect = YELLOW;
    this.timer = this.yellow;
  }

  step(delta) {
    if (!this.active) return;
    let top = this.speed;
    if (!this.passed && this.aspect === RED) {
      // Brake along a curve that ends exactly at the stopping point.
      top = this.room > 0.5 ? Math.min(top, Math.sqrt(2 * this.brake * this.room)) : 0;
      if (top === 0) {
        this.waited += delta;
        this.hold -= delta;
      }
      this.pace = Math.min(this.pace + this.accel * delta, top);
    } else if (this.aspect === YELLOW) {
      // A moving train slows down, a standing train waits for green.
      const caution = this.speed * this.caution;
      if (this.pace > caution) this.pace = Math.max(caution, this.pace - this.brake * delta);
      this.timer -= delta;
      if (this.timer <= 0) {
        this.aspect = GREEN;
        this.timer = this.pace < 1 ? REACTION : 0;
      }
    } else if (this.timer > 0) {
      this.timer -= delta;
    } else {
      this.pace = Math.min(this.pace + this.accel * delta, top);
    }
    this.head += this.pace * delta;
    if (this.aspect !== RED && this.head > this.signalAt + this.overlap) {
      this.aspect = RED;
      this.passed = true;
      this.timer = 0;
    }
  }

  /** Seconds until this train would pass `mark` at full speed if cleared now. */
  timeTo(mark) {
    const trial = Object.assign(Object.create(Train.prototype), this);
    trial.clear();
    let seconds = 0;
    while (seconds < 20 && (trial.pace < trial.speed || trial.aspect === YELLOW)) {
      trial.step(1 / 60);
      seconds += 1 / 60;
    }
    return seconds - (trial.head - mark) / trial.speed;
  }
}

/**
 * Stands a 3D signal beside a track, on the left of the line.
 * `distance` is how far the camera stands from the track.
 * `clearOf` is the radius of a hub at the origin that must not cover it.
 */
export function makeSignal(track, at, { clearOf = 0, distance }) {
  const point = track.curve.getPointAt(at / track.length);
  const tangent = track.curve.getTangentAt(at / track.length);
  const signal = buildSignal();
  const half = (signal.height / 2) * SIGNAL_SCALE;
  // Far enough from the rails for its own height, whatever the angle.
  const offset = 13 + Math.abs(tangent.x) * (half - 2);
  const side = new THREE.Vector3(-tangent.y, tangent.x, 0).multiplyScalar(offset);
  const spot = point.clone().add(side);
  if (spot.length() < clearOf + half) spot.copy(point).sub(side);
  signal.model.position.set(spot.x, spot.y - half, 0);
  signal.model.scale.setScalar(SIGNAL_SCALE);
  // The view is very wide, which would lean signals at the sides outwards.
  // This shear cancels it, so every signal looks the same wherever it stands.
  signal.model.matrixAutoUpdate = false;
  const upright = new THREE.Matrix4().set(
    1, 0, -spot.x / distance, 0,
    0, 1, -spot.y / distance, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  );
  return {
    mesh: signal.model,
    show: signal.show,
    /** Turns slowly, so the depth of the model can be seen. */
    turn(time) {
      signal.model.rotation.set(0.14, -0.38 + Math.sin(time * 0.7 + at) * 0.2, 0);
      signal.model.updateMatrix();
      signal.model.matrix.premultiply(upright);
      signal.model.matrixWorldNeedsUpdate = true;
    },
  };
}
