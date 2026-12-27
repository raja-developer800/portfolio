import * as THREE from "three";

export const cssColor = (name) =>
  new THREE.Color(
    getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
  );

/**
 * Shared setup for every scene: camera fitting, resizing, theme changes and
 * pausing while off screen. Labels are real HTML buttons that `place` pins to a
 * 3D point, so they stay sharp and work with a keyboard.
 */
export function createStage(host, { fit, onFrame, onTheme }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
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
      host.dataset.ready = "true";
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

/** A curved tube from a to b that blends two colours, with light pulses along it. */
export function makeBeam(a, b, { lift = 0.22, radius = 0.035, speed = 0.55 } = {}) {
  const middle = a.clone().add(b).multiplyScalar(0.5);
  middle.y += a.distanceTo(b) * lift;
  const curve = new THREE.QuadraticBezierCurve3(a, middle, b);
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
      void main() {
        vAlong = uv.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uFrom, uTo;
      uniform float uReveal, uTime, uAlpha, uSpeed;
      varying float vAlong;
      void main() {
        if (vAlong > uReveal) discard;
        float behind = fract(uTime * uSpeed - vAlong);
        float pulse = exp(-behind * 7.0);
        float alpha = (0.5 + 0.5 * pulse) * uAlpha;
        gl_FragColor = vec4(mix(uFrom, uTo, vAlong), alpha);
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 56, radius, 8), material);
}

export function removeBeams(group) {
  for (const beam of [...group.children]) {
    beam.geometry.dispose();
    beam.material.dispose();
    group.remove(beam);
  }
}
