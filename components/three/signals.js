import * as THREE from "three";

// Railway signalling. A signal stays red until the line ahead is free and the
// signal box clears it. It shows yellow while the route is set, then green, and
// goes back to red as soon as a train has passed it.
export const RED = 0;
export const YELLOW = 1;
export const GREEN = 2;
const LAMPS = ["#ef4444", "#facc15", "#22c55e"];

const STOP_SHORT = 20; // Trains stand this far before the signal.
const OVERLAP = 30; // The signal returns to red once the train is this far past it.
const SIGHT = 170; // From here a clear signal lets a train through without stopping.
const CAUTION = 0.5; // Share of full speed allowed on yellow.
const YELLOW_SECONDS = 0.9;
const REACTION = 0.3;

export const between = (min, max) => min + Math.random() * (max - min);

/** One train on one line with one signal. Distances are pixels along the track. */
export class Train {
  constructor({ signalAt, speed, accel = 150, brake = 150 }) {
    Object.assign(this, { signalAt, speed, accel, brake });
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
    this.timer = YELLOW_SECONDS;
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
      const caution = this.speed * CAUTION;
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
    if (this.aspect !== RED && this.head > this.signalAt + OVERLAP) {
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
 * A three-lamp colour light signal: green on top, red at the bottom.
 * `clearOf` is the radius of a hub at the origin that must not cover it.
 */
export function makeSignal(track, at, clearOf = 0) {
  const point = track.curve.getPointAt(at / track.length);
  const tangent = track.curve.getTangentAt(at / track.length);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(72, 72),
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uLight: { value: new THREE.Color() },
        uPower: { value: new THREE.Vector3(1, 0, 0) },
        uShow: { value: 1 },
        uRed: { value: new THREE.Color(LAMPS[RED]) },
        uYellow: { value: new THREE.Color(LAMPS[YELLOW]) },
        uGreen: { value: new THREE.Color(LAMPS[GREEN]) },
      },
      vertexShader: `
        varying vec2 vAt;
        void main() {
          vAt = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 uLight, uPower, uRed, uYellow, uGreen;
        uniform float uShow;
        varying vec2 vAt;
        float ink(float d) { return smoothstep(0.7, -0.7, d); }
        float box(vec2 p, vec2 size, float r) {
          vec2 q = abs(p) - size + r;
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
        }
        void lamp(inout vec4 c, vec3 colour, float power, float y) {
          float d = length(vAt - vec2(0.0, y));
          float glow = exp(-max(d - 3.0, 0.0) / 6.0) * 0.6 * power * smoothstep(36.0, 20.0, d);
          c = vec4(mix(c.rgb, colour, max(glow, 1.0 - step(0.001, c.a))), max(c.a, glow));
          c = mix(c, vec4(mix(vec3(0.16), colour, power), 1.0), ink(d - 3.3));
        }
        void main() {
          // The housing is black on both themes, like the real thing, with a thin outline.
          float d = box(vAt, vec2(6.5, 15.5), 6.0);
          vec4 c = vec4(uLight, ink(d - 1.0) * 0.55);
          c = mix(c, vec4(vec3(0.02), 1.0), ink(d));
          lamp(c, uGreen, uPower.z, 9.0);
          lamp(c, uYellow, uPower.y, 0.0);
          lamp(c, uRed, uPower.x, -9.0);
          gl_FragColor = vec4(c.rgb, c.a * uShow);
          #include <colorspace_fragment>
        }`,
    }),
  );
  // On the left of the line, clear of the train at any angle.
  const offset = 17 + Math.abs(tangent.x) * 9;
  const side = new THREE.Vector3(-tangent.y, tangent.x, 0).multiplyScalar(offset);
  mesh.position.copy(point).add(side);
  if (mesh.position.length() < clearOf) mesh.position.copy(point).sub(side);
  mesh.renderOrder = 2;
  const { uPower, uShow, uLight } = mesh.material.uniforms;
  return {
    mesh,
    uLight,
    uShow,
    show(aspect, still) {
      const ease = still ? 1 : 0.25;
      [RED, YELLOW, GREEN].forEach((lamp) => {
        const now = uPower.value.getComponent(lamp);
        uPower.value.setComponent(lamp, now + ((aspect === lamp ? 1 : 0) - now) * ease);
      });
    },
  };
}
