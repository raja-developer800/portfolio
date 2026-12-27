import * as THREE from "three";
import { STOPS } from "@/data/portfolio";
import { createStage, cssColor, nodesIn } from "./stage";

const STATION_X = STOPS.map((_, i) => -4.6 + (i * 9.2) / (STOPS.length - 1));

// Same surface as in the vertex shader, so the labels ride on the wave.
const surface = (x, time, front) =>
  0.14 * Math.sin(x * 0.9 + time * 0.8) +
  0.08 * Math.sin(time * 0.6 + x * 0.4) +
  0.95 * Math.exp(-((x - front) ** 2) / 0.8);

export function mount(host) {
  const nodes = nodesIn(host);
  const columns = 150;
  const rows = 34;
  const grid = new Float32Array(columns * rows * 3);
  for (let r = 0, i = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++, i += 3) {
      grid[i] = -7 + (c / (columns - 1)) * 14;
      grid[i + 2] = -3.4 + (r / (rows - 1)) * 6.8;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(grid, 3));

  const uniforms = {
    uTime: { value: 0 },
    uFront: { value: STATION_X[0] },
    uSize: { value: 1 },
    uBand: { value: STOPS.map(() => new THREE.Color()) },
    uAccent: { value: new THREE.Color() },
  };
  const wave = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: `
        uniform float uTime, uFront, uSize;
        varying float vHeat;
        varying float vEdge;
        varying float vAcross;
        void main() {
          vAcross = clamp((position.x + 4.6) / 9.2, 0.0, 1.0) * 4.0;
          vec3 p = position;
          float crest = exp(-pow(p.x - uFront, 2.0) / 0.8) * exp(-p.z * p.z / 5.0);
          float trail = step(${STATION_X[0].toFixed(2)}, p.x) * step(p.x, uFront) * exp(-p.z * p.z / 0.05);
          p.y = 0.14 * sin(p.x * 0.9 + uTime * 0.8)
              + 0.08 * sin(p.z * 1.3 + uTime * 0.6 + p.x * 0.4)
              + 0.95 * crest;
          vHeat = clamp(crest * 1.2 + trail, 0.0, 1.0);
          vEdge = smoothstep(7.0, 5.0, abs(p.x)) * smoothstep(3.4, 1.8, abs(p.z));
          vec4 view = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uSize * (1.0 + vHeat * 1.1) * (18.0 / -view.z);
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: `
        uniform vec3 uBand[5];
        uniform vec3 uAccent;
        varying float vAcross;
        varying float vHeat;
        varying float vEdge;
        void main() {
          if (length(gl_PointCoord - 0.5) > 0.5) discard;
          vec3 band = uBand[0];
          for (int i = 1; i < 5; i++) band = mix(band, uBand[i], smoothstep(0.0, 1.0, vAcross - float(i - 1)));
          gl_FragColor = vec4(mix(band, uAccent, vHeat), vEdge * (0.5 + 0.5 * vHeat));
          #include <colorspace_fragment>
        }`,
    }),
  );
  wave.frustumCulled = false;

  let target = STATION_X[0];
  let accent = `--${STOPS[0].tone}`;
  const accentColor = new THREE.Color();
  const paint = () => {
    uniforms.uBand.value.forEach((color, i) => color.copy(cssColor(`--${STOPS[i].tone}`)));
    accentColor.copy(cssColor(accent));
  };

  const world = new THREE.Vector3();
  const stage = createStage(host, {
    fit: (width) =>
      width < 560
        ? { halfWidth: 5.5, halfHeight: 2.6, elevation: 34, lookY: 0.35 }
        : { halfWidth: 6, halfHeight: 2.4, elevation: 26, lookY: 0.4 },
    onTheme: paint,
    onFrame: ({ time, delta, still }) => {
      const front = uniforms.uFront;
      front.value = still ? target : THREE.MathUtils.damp(front.value, target, 3.2, delta);
      uniforms.uTime.value = time;
      uniforms.uAccent.value.lerp(accentColor, still ? 1 : 0.08);
      STOPS.forEach((stop, i) => {
        const x = STATION_X[i];
        const element = nodes.get(stop.id);
        if (element) stage.place(element, world.set(x, surface(x, time, front.value) + 0.35, 0));
      });
    },
  });
  uniforms.uSize.value = stage.pixelRatio * 2.4;
  stage.scene.add(wave);
  stage.begin();
  uniforms.uAccent.value.copy(accentColor);

  return {
    update({ stop }) {
      const index = STOPS.findIndex((item) => item.id === stop);
      target = STATION_X[index];
      accent = `--${STOPS[index].tone}`;
      paint();
    },
    dispose: stage.dispose,
  };
}
