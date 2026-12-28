import * as THREE from "three";
import { FOV } from "./stage";

// Tracks are laid out in CSS pixels. Put them in a group scaled by 1 / UNIT.
export const UNIT = 50;
const HALF = 24;
const CAR = 17;
const GAP = 4;

// Coaches in every train.
export const COACHES = 5;

/** Length of a train from its nose to the end of its last carriage. */
export const trainLength = (cars) => cars * (CAR + GAP);

/** Camera settings that make one track unit equal one CSS pixel. */
export const pixelFit = (width, height) => ({
  halfWidth: width / 2 / UNIT,
  halfHeight: height / 2 / UNIT,
  elevation: 0,
});

/** How far the camera stands from the track, in pixels, with that fit. */
export const viewDistance = (height) => height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

export const bezier = (...points) =>
  new THREE.CubicBezierCurve3(...points.map(([x, y]) => new THREE.Vector3(x, y, 0)));

/**
 * A flat ribbon that follows a curve. The shader draws the rails, the sleepers,
 * the train and its light, so the carriages bend with the track.
 */
export function makeTrack(curve, { cars = COACHES, joint = Infinity, fadeStart = 0, fadeEnd = 0 } = {}) {
  const length = curve.getLength();
  const steps = Math.ceil(length / 5);
  const position = [];
  const along = [];
  const index = [];
  for (let i = 0; i <= steps; i++) {
    const p = curve.getPointAt(i / steps);
    const t = curve.getTangentAt(i / steps);
    for (const side of [-HALF, HALF]) {
      position.push(p.x - t.y * side, p.y + t.x * side, 0);
      along.push((i / steps) * length, side);
    }
    if (i < steps) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 2));
  geometry.setIndex(index);

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    defines: { CARS: cars, CAR: CAR.toFixed(1), STEP: (CAR + GAP).toFixed(1) },
    uniforms: {
      uLight: { value: new THREE.Color() },
      uPaper: { value: new THREE.Color() },
      uHead: { value: -1000 },
      uBase: { value: 0.35 },
      uRun: { value: 1 },
      uPace: { value: 1 },
      uLength: { value: length },
      uJoint: { value: Math.min(joint, 1e5) },
      uFade: { value: new THREE.Vector2(fadeStart, fadeEnd) },
    },
    vertexShader: `
      attribute vec2 aAlong;
      varying vec2 vAt;
      void main() {
        vAt = aAlong;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uLight, uPaper;
      uniform vec2 uFade;
      uniform float uHead, uBase, uRun, uPace, uLength, uJoint;
      varying vec2 vAt;
      float box(vec2 p, vec2 size, float r) {
        vec2 q = abs(p) - size + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }
      float ink(float d) { return smoothstep(0.7, -0.7, d); }
      void main() {
        float s = vAt.x, d = vAt.y;
        float behind = uHead - s;

        // Rails and sleepers, brighter where the train has just passed.
        float trail = behind > 0.0 ? exp(-behind / 110.0) * uRun * (0.25 + 0.75 * uPace) : 0.0;
        float rails = ink(abs(abs(d) - 4.5) - 0.5);
        float sleepers = ink(abs(mod(s, 10.0) - 5.0) - 0.6) * ink(abs(d) - 6.5) * 0.5;
        float metal = max(rails, sleepers) * min(uBase + trail, 1.0) * step(s, uJoint);

        // Light: a wide tail behind and a headlight cone in front.
        float tail = trail * exp(-d * d / 80.0) * 0.75 * smoothstep(0.0, 34.0, behind);
        float ahead = max(-behind, 0.0);
        float beam = behind <= 0.0
          ? exp(-ahead / 26.0) * exp(-d * d / (14.0 + ahead * 3.0)) * uRun
          : exp(-behind / 10.0) * exp(-d * d / 14.0) * uRun;

        float body = 0.0, windows = 0.0;
        for (int k = 0; k < CARS; k++) {
          float at = behind - float(k) * STEP - CAR * 0.5;
          body = max(body, ink(box(vec2(at, d), vec2(CAR * 0.5, 5.0), 3.5)));
          windows = max(windows, ink(box(vec2(at, d), vec2(CAR * 0.5 - 4.5, 1.6), 1.0)));
        }
        body *= uRun;

        float alpha = max(max(metal, body), max(tail, beam));
        alpha *= smoothstep(-0.01, uFade.x, s) * (1.0 - smoothstep(uLength - uFade.y - 0.01, uLength, s));
        gl_FragColor = vec4(mix(uLight, uPaper, windows * body), alpha);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, uniforms: material.uniforms, length, curve };
}

export function clearGroup(group) {
  group.traverse((child) => {
    child.geometry?.dispose();
    child.material?.dispose();
  });
  group.clear();
}
