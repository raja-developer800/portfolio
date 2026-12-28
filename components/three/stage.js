import * as THREE from "three";

export const FOV = 30;

export const cssColor = (name) =>
  new THREE.Color(
    getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
  );

// Phones allow only a few WebGL canvases. Small scenes take turns on this one
// and copy the result to their own 2D canvas.
const pool = { renderer: null, users: 0 };

/** Same three calls as WebGLRenderer, drawn through the pooled renderer. */
function createPooledRenderer() {
  pool.renderer ??= new THREE.WebGLRenderer({ antialias: true, alpha: true });
  pool.users += 1;
  const { renderer } = pool;
  const domElement = document.createElement("canvas");
  const context = domElement.getContext("2d");
  const size = new THREE.Vector2();
  let ratio = 1;
  return {
    domElement,
    setPixelRatio: (value) => (ratio = value),
    getPixelRatio: () => ratio,
    setSize(width, height) {
      domElement.width = Math.round(width * ratio);
      domElement.height = Math.round(height * ratio);
    },
    render(scene, camera) {
      const { width, height } = domElement;
      renderer.getSize(size);
      if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
      renderer.render(scene, camera);
      context.clearRect(0, 0, width, height);
      context.drawImage(renderer.domElement, 0, 0);
    },
    dispose() {
      pool.users -= 1;
      if (pool.users > 0) return;
      pool.renderer.dispose();
      pool.renderer = null;
    },
  };
}

/**
 * Shared setup for every scene: camera fitting, resizing, theme changes and
 * pausing while off screen. Labels are real HTML buttons that `place` pins to a
 * 3D point, so they stay sharp and work with a keyboard.
 */
export function createStage(host, { fit, onFrame, onTheme, shared = false }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  let renderer = null;
  try {
    renderer = shared
      ? createPooledRenderer()
      : new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.domElement.className = "scene-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.prepend(renderer.domElement);
  } catch {
    // No WebGL: the HTML labels are still placed and usable.
  }

  let width = 1;
  let height = 1;

  const resize = () => {
    width = host.clientWidth || 1;
    height = host.clientHeight || 1;
    const { halfWidth, halfHeight, elevation, lookY = 0, lookZ = 0 } = fit(width, height);
    camera.aspect = width / height;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distance = Math.max(halfWidth / (tan * camera.aspect), halfHeight / tan);
    const angle = THREE.MathUtils.degToRad(elevation);
    camera.position.set(0, lookY + Math.sin(angle) * distance, Math.cos(angle) * distance + lookZ);
    camera.lookAt(0, lookY, lookZ);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer?.setSize(width, height, false);
  };

  const point = new THREE.Vector3();
  const place = (element, world) => {
    point.copy(world).project(camera);
    const x = (point.x * 0.5 + 0.5) * width;
    const y = (-point.y * 0.5 + 0.5) * height;
    element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    element.style.zIndex = String(Math.round((1 - point.z) * 10000));
  };

  const pointer = { x: 0, y: 0 };
  const onPointer = (event) => {
    if (event.pointerType === "touch") return;
    const box = host.getBoundingClientRect();
    pointer.x = THREE.MathUtils.clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
    pointer.y = THREE.MathUtils.clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
  };

  let frame = 0;
  let last = 0;
  let time = 0;
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (!calm.matches) time += delta;
    onFrame({ time, delta, pointer, still: calm.matches });
    renderer?.render(scene, camera);
    // Fade in only once the labels are in place.
    host.dataset.ready ??= "true";
  };
  const start = () => {
    if (frame) return;
    last = 0;
    frame = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const resizeObserver = new ResizeObserver(resize);
  const viewObserver = new IntersectionObserver(([entry]) =>
    entry.isIntersecting ? start() : stop(),
  );
  const themeObserver = new MutationObserver(onTheme);

  return {
    scene,
    camera,
    renderer,
    place,
    pixelRatio: renderer?.getPixelRatio() ?? 1,
    begin() {
      resize();
      onTheme();
      resizeObserver.observe(host);
      viewObserver.observe(host);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
      window.addEventListener("pointermove", onPointer, { passive: true });
    },
    dispose() {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
        object.material?.uniforms?.uMap?.value?.dispose();
        object.material?.map?.dispose();
      });
      renderer?.dispose();
      renderer?.domElement.remove();
    },
  };
}

export const nodesIn = (host) =>
  new Map([...host.querySelectorAll("[data-node]")].map((el) => [el.dataset.node, el]));

export function makeRing(radius) {
  const points = new THREE.EllipseCurve(0, 0, radius, radius)
    .getPoints(160)
    .map((p) => new THREE.Vector3(p.x, 0, p.y));
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55 }),
  );
}

const arc = (a, b, lift) => {
  const middle = a.clone().add(b).multiplyScalar(0.5);
  middle.y += a.distanceTo(b) * lift;
  return new THREE.QuadraticBezierCurve3(a, middle, b);
};

/** A thin line of light inside a soft glow, with pulses running along it. */
export function makeBeam(a, b, { lift = 0.22, radius = 0.035, speed = 0.55, curve = arc(a, b, lift) } = {}) {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uFrom: { value: new THREE.Color() },
      uTo: { value: new THREE.Color() },
      uSpeed: { value: speed },
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uAlpha: { value: 1 },
    },
    vertexShader: `
      varying float vAlong;
      varying vec3 vNormalView, vToEye;
      void main() {
        vAlong = uv.x;
        vNormalView = normalMatrix * normal;
        vToEye = -(modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uFrom, uTo;
      uniform float uReveal, uTime, uAlpha, uSpeed;
      varying float vAlong;
      varying vec3 vNormalView, vToEye;
      void main() {
        if (vAlong > uReveal) discard;
        float behind = fract(uTime * uSpeed - vAlong);
        // Bright head with a long tail and a short, soft front.
        float pulse = max(exp(-behind * 6.0), exp(-(1.0 - behind) * 45.0));
        // 0 in the middle of the tube, 1 at its outline.
        float facing = clamp(dot(normalize(vNormalView), normalize(vToEye)), 0.0, 1.0);
        float across = sqrt(1.0 - facing * facing);
        float core = 1.0 - smoothstep(0.18, 0.32, across);
        float glow = pow(1.0 - across, 2.0);
        float alpha = clamp(core * (0.6 + 0.4 * pulse) + glow * (0.14 + 0.6 * pulse), 0.0, 1.0) * uAlpha;
        gl_FragColor = vec4(mix(uFrom, uTo, vAlong), alpha);
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 72, radius * 5, 16), material);
}

/** A round spot of light that marks where beams meet. */
export function makeGlow(size) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { uLight: { value: new THREE.Color() }, uPower: { value: 1 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 uLight;
        uniform float uPower;
        varying vec2 vUv;
        void main() {
          float r = length(vUv - 0.5) * 2.0;
          float alpha = smoothstep(0.2, 0.1, r) + pow(max(1.0 - r, 0.0), 3.0) * 0.9;
          gl_FragColor = vec4(uLight, min(alpha, 1.0) * uPower);
          #include <colorspace_fragment>
        }`,
    }),
  );
}

export function removeBeams(group) {
  for (const beam of [...group.children]) {
    beam.geometry.dispose();
    beam.material.dispose();
    group.remove(beam);
  }
}
