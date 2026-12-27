import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PROJECTS } from "@/data/portfolio";
import { createStage, cssColor, makeBeam, makeGlow, nodesIn, removeBeams } from "./stage";

const COUNT = PROJECTS.length;
const FLOOR = -1.75;
const LAPTOP = { width: 4.9, height: 3.12, depth: 3.1 };
const PHONE = { width: 1.62, height: 3.36 };
// Every beam ends here, at the front edge of the device.
const PORT = {
  screen: new THREE.Vector3(0, FLOOR + 0.07, 1.62),
  phone: new THREE.Vector3(0, FLOOR + 0.07, 0.75),
};
const PULSE = 0.55; // light pulses per second

/** Shortest signed distance from the current position to device i on the loop. */
const offsetOf = (i, position) => {
  const raw = (((i - position) % COUNT) + COUNT) % COUNT;
  return raw > COUNT / 2 ? raw - COUNT : raw;
};

const edgeShape = `
  float roundedEdge(vec2 at, vec2 size, float r) {
    vec2 q = abs(at) - size * 0.5 + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }`;
const flatVertex = `
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

/** The display: a tall capture of the real home page that scrolls by itself. */
function makeScreen(project, width, height, corner) {
  const uniforms = {
    uMap: { value: null },
    uLoaded: { value: 0 },
    uSize: { value: new THREE.Vector2(width, height) },
    uShare: { value: 1 }, // part of the page that fits on the display
    uScroll: { value: 0 },
    uPower: { value: 0 },
    uTime: { value: 0 },
  };
  new THREE.TextureLoader().load(
    project.image.src,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      uniforms.uMap.value = texture;
      uniforms.uLoaded.value = 1;
      const page = texture.image.width / texture.image.height;
      uniforms.uShare.value = Math.min(1, (height / width) * page);
    },
    undefined,
    () => console.error(`Project picture did not load: ${project.image.src}`),
  );
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.ShaderMaterial({
      transparent: true,
      uniforms,
      vertexShader: flatVertex,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec2 uSize;
        uniform float uLoaded, uShare, uScroll, uPower, uTime;
        varying vec2 vAt;
        ${edgeShape}
        float box(vec2 uv, vec4 b) {
          vec2 s = step(b.xy, uv) * step(uv, b.xy + b.zw);
          return s.x * s.y;
        }
        void main() {
          float edge = roundedEdge(vAt, uSize, ${corner.toFixed(2)});
          float soft = fwidth(edge);
          vec2 uv = vAt / uSize + 0.5;
          vec3 page = texture2D(uMap, vec2(uv.x, 1.0 - uShare + uv.y * uShare - uScroll * (1.0 - uShare))).rgb;
          // Until the capture arrives, show a page outline and never an empty panel.
          float lines = box(uv, vec4(0.05, 0.9, 0.9, 0.05)) + box(uv, vec4(0.05, 0.46, 0.9, 0.38))
            + box(uv, vec4(0.05, 0.1, 0.27, 0.29)) + box(uv, vec4(0.365, 0.1, 0.27, 0.29)) + box(uv, vec4(0.68, 0.1, 0.27, 0.29));
          vec3 waiting = vec3(0.012 + lines * (0.035 + 0.02 * sin(uTime * 3.0 - uv.x * 4.0)));
          vec3 color = mix(waiting, page, uLoaded) * mix(0.3, 1.0, uPower);
          gl_FragColor = vec4(color, 1.0 - smoothstep(-soft, 0.0, edge));
          #include <colorspace_fragment>
        }`,
    }),
  );
}

/** Light behind the device: a soft halo and two lights running around its edge. */
function makeHalo(width, height, corner) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width + 3, height + 3),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uSize: { value: new THREE.Vector2(width, height) },
        uLight: { value: new THREE.Color() },
        uPower: { value: 0 },
        uFlash: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: flatVertex,
      fragmentShader: `
        uniform vec2 uSize;
        uniform vec3 uLight;
        uniform float uPower, uFlash, uTime;
        varying vec2 vAt;
        ${edgeShape}
        void main() {
          float edge = max(roundedEdge(vAt, uSize, ${corner.toFixed(2)}), 0.0);
          float turn = atan(vAt.y / uSize.y, vAt.x / uSize.x) / 6.2831853 + 0.5;
          float run = exp(-fract(uTime * 0.17 - turn) * 7.0) + exp(-fract(uTime * 0.17 - turn + 0.5) * 7.0);
          float halo = exp(-edge * 2.6) * (0.13 + 0.16 * uFlash);
          float rim = exp(-edge * 15.0) * (0.25 + 0.75 * min(run, 1.0) + 0.3 * uFlash);
          float fade = smoothstep(1.45, 0.7, edge);
          gl_FragColor = vec4(uLight, clamp((halo + rim) * fade * uPower, 0.0, 1.0));
          #include <colorspace_fragment>
        }`,
    }),
  );
}

function makeKeys(width, depth) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#0b0b0b";
  pen.beginPath();
  pen.roundRect(50, 26, 924, 336, 18);
  pen.fill();
  pen.fillStyle = "#2b2b2b";
  for (let row = 0; row < 5; row++) {
    const inRow = row === 4 ? [1, 1, 1, 5.4, 1, 1, 1, 1] : Array(13).fill(1);
    const unit = (904 - (inRow.length - 1) * 8) / inRow.reduce((sum, w) => sum + w, 0);
    let x = 60;
    for (const w of inRow) {
      pen.beginPath();
      pen.roundRect(x, 36 + row * 64, unit * w, 56, 8);
      pen.fill();
      x += unit * w + 8;
    }
  }
  pen.fillStyle = "rgba(0,0,0,.28)";
  pen.beginPath();
  pen.roundRect(330, 392, 364, 220, 16);
  pen.fill();
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ map, transparent: true }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function makeDevice(project, metal, glass) {
  const group = new THREE.Group();
  const lid = new THREE.Group();
  const isPhone = project.shape === "phone";
  const { width, height } = isPhone ? PHONE : LAPTOP;
  const corner = isPhone ? 0.24 : 0.14;

  const shell = new THREE.Mesh(new RoundedBoxGeometry(width, height, 0.1, 5, 0.05), metal);
  const face = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(width - 0.04, height - 0.04, corner), 12), glass);
  const bezel = isPhone ? 0.1 : 0.16;
  const screen = makeScreen(project, width - bezel, height - bezel, isPhone ? 0.18 : 0.07);
  const halo = makeHalo(width, height, corner);
  if (isPhone) {
    // A phone needs rounder corners than a box can give.
    shell.geometry.dispose();
    shell.geometry = new THREE.ExtrudeGeometry(roundedRect(width, height, corner), {
      depth: 0.08,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 3,
      curveSegments: 12,
    }).translate(0, 0, -0.04);
  }
  face.position.z = 0.0615;
  screen.position.z = 0.066;
  halo.position.z = -0.08;
  [shell, face, screen, halo].forEach((part) => (part.position.y = height / 2));
  halo.renderOrder = -1;
  screen.renderOrder = 2;
  lid.add(halo, shell, face, screen);

  if (isPhone) {
    lid.position.set(0, FLOOR + 0.12, 0.15);
    const stand = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.12, 1.1, 5, 0.05), metal);
    stand.position.set(0, FLOOR + 0.06, 0.2);
    group.add(stand);
  } else {
    lid.position.set(0, FLOOR + 0.13, -1.45);
    const base = new THREE.Mesh(new RoundedBoxGeometry(width, 0.13, LAPTOP.depth, 5, 0.06), metal);
    base.position.set(0, FLOOR + 0.065, 0.07);
    const keys = makeKeys(width - 0.2, LAPTOP.depth - 0.25);
    keys.position.set(0, FLOOR + 0.134, 0.1);
    group.add(base, keys);
  }
  group.add(lid);
  return { group, lid, screen, halo, isPhone };
}

function roundedRect(width, height, r) {
  const [x, y] = [-width / 2, -height / 2];
  return new THREE.Shape()
    .moveTo(x + r, y)
    .lineTo(x + width - r, y)
    .quadraticCurveTo(x + width, y, x + width, y + r)
    .lineTo(x + width, y + height - r)
    .quadraticCurveTo(x + width, y + height, x + width - r, y + height)
    .lineTo(x + r, y + height)
    .quadraticCurveTo(x, y + height, x, y + height - r)
    .lineTo(x, y + r)
    .quadraticCurveTo(x, y, x + r, y);
}

/** Rings of light that leave the port each time the beams arrive. */
function makeFloor() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uLight: { value: new THREE.Color() }, uStrength: { value: 1 } },
      vertexShader: flatVertex,
      fragmentShader: `
        uniform float uTime, uStrength;
        uniform vec3 uLight;
        varying vec2 vAt;
        void main() {
          float r = length(vAt);
          float age = fract(uTime * ${PULSE.toFixed(2)});
          float ring = exp(-pow((r - age * 5.6) * 5.0, 2.0)) * (1.0 - age);
          float pool = exp(-r * r * 0.2) * 0.035;
          float edge = smoothstep(5.9, 3.0, r);
          gl_FragColor = vec4(uLight, (ring * 0.22 + pool) * edge * uStrength);
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = FLOOR;
  mesh.renderOrder = -3;
  return mesh;
}

const ease = (t) => t * t * (3 - 2 * t);

export function mount(host) {
  const world = new THREE.Group();
  const beams = new THREE.Group();
  const floor = makeFloor();
  const joint = makeGlow(1.5);
  const metal = new THREE.MeshStandardMaterial({ metalness: 0.75, roughness: 0.34 });
  const glass = new THREE.MeshBasicMaterial({ color: "#050505" });
  const devices = PROJECTS.map((item) => makeDevice(item, metal, glass));
  let nodes = new Map();
  let spots = [];
  let project = PROJECTS[0];
  let narrow = false;
  let reach = 4.5;
  let position = 0;
  let age = 0;

  const paint = () => {
    const light = cssColor("--foreground");
    const dark = document.documentElement.classList.contains("dark");
    metal.color.set(dark ? "#b9b9b9" : "#4a4a4a");
    floor.material.uniforms.uLight.value.copy(light);
    floor.material.uniforms.uStrength.value = dark ? 1 : 0.6;
    joint.material.uniforms.uLight.value.copy(light);
    devices.forEach(({ halo }) => halo.material.uniforms.uLight.value.copy(light));
    beams.children.forEach((beam) => {
      beam.material.uniforms.uFrom.value.copy(light);
      beam.material.uniforms.uTo.value.copy(light);
    });
  };

  const buildBeams = () => {
    removeBeams(beams);
    const { stack } = project;
    const port = PORT[project.shape];
    spots = stack.map((_, i) => {
      const t = (i / (stack.length - 1)) * 2 - 1;
      // Two rows on phones, so names never touch.
      const drop = narrow && i % 2 ? 0.85 : 0;
      return new THREE.Vector3(t * reach, FLOOR - 1.1 - drop, 2.4);
    });
    // Leave the icon going up, then arrive at the port along one shared line.
    spots.forEach((spot) => {
      const curve = new THREE.CubicBezierCurve3(
        spot,
        new THREE.Vector3(spot.x, spot.y + 0.75, spot.z),
        new THREE.Vector3(spot.x * 0.12, port.y - 0.7, port.z + 0.45),
        port,
      );
      beams.add(makeBeam(null, null, { curve, radius: 0.03, speed: PULSE }));
    });
    joint.position.copy(port);
    floor.position.z = port.z;
    paint();
  };

  const stage = createStage(host, {
    fit: (width) => {
      const wanted = width < 640 ? 1.72 : width < 1100 ? 3.7 : 4.5;
      if (wanted !== reach) {
        reach = wanted;
        narrow = width < 640;
        buildBeams();
      }
      return narrow
        ? { halfWidth: 2.72, halfHeight: 3.75, elevation: 13, lookY: -1.45 }
        : { halfWidth: 5.4, halfHeight: 3.2, elevation: 13, lookY: -1.02 };
    },
    onTheme: paint,
    onFrame: ({ time, delta, pointer, still }) => {
      age += delta;
      const index = PROJECTS.indexOf(project);
      const drag = Number(host.dataset.drag || 0);
      const goal = position + offsetOf(index, position) - drag;
      position = still ? goal : THREE.MathUtils.damp(position, goal, 4.5, delta);

      // All pulses reach the port together. That moment lights the joint and the rim.
      const flash = still ? 0.4 : Math.exp(-((time * PULSE) % 1) * 5);
      const joined = still ? 1 : ease(THREE.MathUtils.clamp((age - 0.9) / 0.5, 0, 1));

      devices.forEach(({ group, lid, screen, halo, isPhone }, i) => {
        const offset = offsetOf(i, position);
        const far = Math.abs(offset);
        const away = Math.min(far, 1);
        const focus = 1 - away;
        const angle = offset * (narrow ? 0.62 : 0.6);
        group.visible = far < 1.75;
        group.position.set(Math.sin(angle) * 8.6, 0, (Math.cos(angle) - 1) * 8.6 - away * 1.2);
        group.rotation.y = -angle * 0.55 + (still ? 0 : (pointer.x * 0.13 + Math.sin(time * 0.5) * 0.035) * focus);
        group.scale.setScalar(THREE.MathUtils.clamp((1.75 - far) / 0.6, 0.001, 1) * (narrow ? 0.98 : 1));
        // Laptops fold a little when they leave the centre and open when they return.
        lid.rotation.x = isPhone ? -0.1 : -0.16 + ease(away) * 0.62;

        const shown = screen.material.uniforms;
        shown.uPower.value = focus;
        shown.uTime.value = time;
        // Rest on the top of the page, glide to the end, and come back.
        const length = 4 + (1 / shown.uShare.value - 1) * 1.6;
        const ride = Math.max(0, age - 2) / length;
        const wanted = still || i !== index ? 0 : 0.5 - 0.5 * Math.cos(Math.PI * ride);
        shown.uScroll.value = still ? 0 : THREE.MathUtils.damp(shown.uScroll.value, wanted, 6, delta);

        const rim = halo.material.uniforms;
        rim.uPower.value = 0.12 + 0.88 * focus * joined;
        rim.uFlash.value = flash * focus * joined;
        rim.uTime.value = time;
      });

      beams.children.forEach((beam, i) => {
        beam.material.uniforms.uTime.value = time;
        beam.material.uniforms.uReveal.value = still
          ? 1
          : ease(THREE.MathUtils.clamp((age - 0.25 - i * 0.07) / 0.6, 0, 1));
      });
      joint.material.uniforms.uPower.value = joined * (0.45 + 0.55 * flash);
      joint.scale.setScalar(0.75 + 0.45 * flash);
      joint.quaternion.copy(stage.camera.quaternion);
      floor.material.uniforms.uTime.value = time;

      nodes.forEach((element, id) => {
        const spot = spots[Number(id)];
        if (spot) stage.place(element, spot);
      });
    },
  });

  let surroundings = null;
  if (stage.renderer) {
    const generator = new THREE.PMREMGenerator(stage.renderer);
    surroundings = generator.fromScene(new RoomEnvironment(), 0.04);
    stage.scene.environment = surroundings.texture;
    stage.scene.environmentIntensity = 0.75;
    generator.dispose();
  }
  joint.renderOrder = 21;
  world.add(floor, ...devices.map((device) => device.group), beams, joint);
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
    dispose() {
      surroundings?.dispose();
      stage.dispose();
    },
  };
}
