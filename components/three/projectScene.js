import * as THREE from "three";
import { GROUP_TONE, PROJECTS, SKILL_BY_ID } from "@/data/portfolio";
import { createStage, cssColor, makeBeam, nodesIn, removeBeams } from "./stage";

const COUNT = PROJECTS.length;
const SIZE = { screen: [5.2, 3.25], phone: [1.72, 3.72] };
const FLOOR = -2.05;
const PORT = new THREE.Vector3(0, FLOOR + 0.12, 0);

/** Shortest signed distance from the current position to card i on the loop. */
const offsetOf = (i, position) => {
  const raw = (((i - position) % COUNT) + COUNT) % COUNT;
  return raw > COUNT / 2 ? raw - COUNT : raw;
};

function makeCard(project, anisotropy) {
  const [width, height] = SIZE[project.shape];
  const geometry = new THREE.PlaneGeometry(width + 0.5, height + 0.5, 32, 1);
  const uniforms = {
    uMap: { value: null },
    uLoaded: { value: 0 },
    uSize: { value: new THREE.Vector2(width, height) },
    uTone: { value: new THREE.Color() },
    uFocus: { value: 0 },
    uFade: { value: 1 },
    uTime: { value: 0 },
  };
  new THREE.TextureLoader().load(project.image, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    uniforms.uMap.value = texture;
    uniforms.uLoaded.value = 1;
  });
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: `
      varying vec2 vAt;
      void main() {
        vAt = position.xy;
        vec3 p = position;
        p.z += p.x * p.x * 0.035; // a slightly curved display
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    // Rounded screen, a lit frame, and two lights that run around the edge.
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec2 uSize;
      uniform vec3 uTone;
      uniform float uLoaded, uFocus, uFade, uTime;
      varying vec2 vAt;
      void main() {
        vec2 q = abs(vAt) - uSize * 0.5 + 0.16;
        float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.16;
        vec2 uv = vAt / uSize + 0.5;
        vec3 picture = mix(uTone * 0.25, texture2D(uMap, uv).rgb, uLoaded);
        picture = mix(picture * 0.4 + uTone * 0.08, picture, uFocus);

        float turn = atan(vAt.y / uSize.y, vAt.x / uSize.x) / 6.2831853 + 0.5;
        float light = exp(-fract(uTime * 0.16 - turn) * 9.0) + exp(-fract(uTime * 0.16 - turn + 0.5) * 9.0);
        float soft = fwidth(edge) + 0.002;
        float inside = 1.0 - smoothstep(0.0, soft, edge);
        float frame = 1.0 - smoothstep(0.035, 0.035 + soft, abs(edge));
        float glow = exp(-max(edge, 0.0) * 16.0) * (1.0 - inside);

        float lit = 0.45 + 0.55 * min(light, 1.0) * uFocus;
        vec3 color = mix(picture, uTone, frame);
        float alpha = max(inside, max(frame * lit, glow * (0.12 + 0.5 * light * uFocus)));
        if (inside < 0.5 && frame < 0.01) color = uTone;
        gl_FragColor = vec4(color, alpha * uFade);
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(geometry, material);
}

/** Sparks that rise from the floor around the active screen. */
function makeSparks() {
  const total = 260;
  const seeds = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) {
    seeds[i * 3] = Math.random();
    seeds[i * 3 + 1] = Math.random();
    seeds[i * 3 + 2] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: 1 },
    uFrom: { value: new THREE.Color() },
    uTo: { value: new THREE.Color() },
  };
  const points = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: `
        uniform float uTime, uSize;
        varying float vLife;
        void main() {
          vLife = fract(position.y + uTime * (0.05 + 0.06 * position.z));
          float angle = position.x * 6.2831853 + vLife * 2.2;
          float radius = 3.1 + position.z * 2.6;
          vec3 p = vec3(cos(angle) * radius, ${FLOOR.toFixed(2)} + vLife * 4.6, sin(angle) * radius * 0.6 - 0.6);
          vec4 view = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uSize * (2.0 + 3.5 * position.z) * (14.0 / -view.z);
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: `
        uniform vec3 uFrom, uTo;
        varying float vLife;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float alpha = smoothstep(0.5, 0.1, d) * sin(vLife * 3.14159) * 0.8;
          gl_FragColor = vec4(mix(uFrom, uTo, vLife), alpha);
          #include <colorspace_fragment>
        }`,
    }),
  );
  points.frustumCulled = false;
  return points;
}

/** Rings of light spreading over the floor from where the beams arrive. */
function makeFloor() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 9),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uTone: { value: new THREE.Color() } },
      vertexShader: `
        varying vec2 vAt;
        void main() {
          vAt = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uTone;
        varying vec2 vAt;
        void main() {
          float r = length(vAt * vec2(0.62, 1.0));
          float wave = fract(r * 0.75 - uTime * 0.28);
          float ring = smoothstep(0.86, 0.97, wave) * smoothstep(1.0, 0.985, wave);
          float fade = smoothstep(4.4, 0.4, r);
          gl_FragColor = vec4(uTone, (ring * 0.6 + 0.22 * fade) * fade);
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = FLOOR;
  return mesh;
}

export function mount(host) {
  const world = new THREE.Group();
  const beams = new THREE.Group();
  const sparks = makeSparks();
  const floor = makeFloor();
  let nodes = new Map();
  let spots = [];
  let project = PROJECTS[0];
  let narrow = false;
  let position = 0;
  let age = 0;
  let started = false;

  const buildBeams = () => {
    removeBeams(beams);
    const { stack } = project;
    const reach = narrow ? 2.15 : 4.6;
    spots = stack.map((_, i) => {
      const t = stack.length === 1 ? 0 : (i / (stack.length - 1)) * 2 - 1;
      // Two rows on phones, so names never touch.
      const drop = narrow && i % 2 ? 1.02 : 0;
      return new THREE.Vector3(t * reach, FLOOR - 0.75 - drop, 1.5 - Math.abs(t) * 0.5);
    });
    spots.forEach((spot) => beams.add(makeBeam(spot, PORT, { lift: 0.16, radius: 0.04, speed: 0.7 })));
    for (let i = 0; i < spots.length - 1; i++) {
      beams.add(makeBeam(spots[i], spots[i + 1], { lift: 0, radius: 0.022 }));
    }
    paint();
  };

  const tone = new THREE.Color();
  const stackColor = (id) => cssColor(`--${GROUP_TONE[SKILL_BY_ID[id].group]}`);
  function paint() {
    tone.copy(cssColor(`--${project.tone}`));
    cards.forEach((card, i) => card.material.uniforms.uTone.value.copy(cssColor(`--${PROJECTS[i].tone}`)));
    const colors = project.stack.map(stackColor);
    beams.children.forEach((beam, i) => {
      const { uFrom, uTo } = beam.material.uniforms;
      const isLink = i >= colors.length;
      uFrom.value.copy(colors[isLink ? i - colors.length : i]);
      uTo.value.copy(isLink ? colors[i - colors.length + 1] : tone);
    });
    sparks.material.uniforms.uFrom.value.copy(colors[0]);
    sparks.material.uniforms.uTo.value.copy(tone);
  }

  const cards = PROJECTS.map((item) => makeCard(item, 8));
  const point = new THREE.Vector3();

  const stage = createStage(host, {
    fit: (width) => {
      const isNarrow = width < 640;
      if (isNarrow !== narrow) {
        narrow = isNarrow;
        buildBeams();
      }
      return narrow
        ? { halfWidth: 2.95, halfHeight: 3.75, elevation: 7, lookY: -1.4 }
        : { halfWidth: 5.6, halfHeight: 2.95, elevation: 9, lookY: -0.72 };
    },
    onTheme: () => paint(),
    onFrame: ({ time, delta, pointer, still }) => {
      age += delta;
      const index = PROJECTS.indexOf(project);
      const drag = Number(host.dataset.drag || 0);
      const goal = position + offsetOf(index, position) - drag;
      position = still ? goal : THREE.MathUtils.damp(position, goal, 5, delta);

      cards.forEach((card, i) => {
        const offset = offsetOf(i, position);
        const away = Math.min(Math.abs(offset), 1);
        const angle = offset * (narrow ? 0.8 : 0.66);
        const radius = 7.4;
        card.position.set(
          Math.sin(angle) * radius,
          0.12 + (still ? 0 : Math.sin(time * 0.9 + i * 1.7) * 0.07),
          Math.cos(angle) * radius - radius - away * 0.6,
        );
        const lean = still ? 0 : 1 - away;
        card.rotation.y = -angle * 0.75 + pointer.x * 0.14 * lean;
        card.rotation.x = pointer.y * 0.07 * lean;
        card.renderOrder = 10 - Math.round(Math.abs(offset) * 4);
        const { uFocus, uFade, uTime } = card.material.uniforms;
        uFocus.value = 1 - away;
        uFade.value = THREE.MathUtils.clamp(2.3 - Math.abs(offset) * 1.1, 0, 1);
        uTime.value = time;
      });

      beams.children.forEach((beam, i) => {
        const order = i % project.stack.length;
        const isLink = i >= project.stack.length;
        beam.material.uniforms.uTime.value = time - order * 0.23;
        beam.material.uniforms.uAlpha.value = isLink ? 0.7 : 1;
        beam.material.uniforms.uReveal.value = still
          ? 1
          : THREE.MathUtils.clamp((age - 0.15 - order * 0.16) / 0.5, 0, 1);
      });
      sparks.material.uniforms.uTime.value = time;
      floor.material.uniforms.uTime.value = time;
      floor.material.uniforms.uTone.value.lerp(tone, still || !started ? 1 : 0.08);
      started = true;

      nodes.forEach((element, id) => {
        const spot = spots[Number(id)];
        if (spot) stage.place(element, point.copy(spot));
      });
    },
  });
  sparks.material.uniforms.uSize.value = stage.pixelRatio;
  floor.renderOrder = -2;
  sparks.renderOrder = -1;
  beams.renderOrder = 20;
  world.add(floor, sparks, ...cards, beams);
  stage.scene.add(world);
  buildBeams();
  stage.begin();

  return {
    update({ projectId }) {
      project = PROJECTS.find((item) => item.id === projectId);
      nodes = nodesIn(host);
      age = 0;
      buildBeams();
    },
    dispose: stage.dispose,
  };
}
