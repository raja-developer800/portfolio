import * as THREE from "three";
import { cssColor } from "./stage";

const TONES = ["coral", "amber", "green", "cyan", "violet", "pink"];

/** Wide bands of coloured light behind the whole page. They drift and follow the scroll. */
export function mount(host) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ powerPreference: "low-power" });
  } catch {
    return { update() {}, dispose() {} };
  }
  // The bands are soft, so a low resolution looks the same and costs far less.
  renderer.setPixelRatio(0.4);
  renderer.domElement.className = "scene-canvas";
  host.append(renderer.domElement);

  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uAspect: { value: 1 },
    uStrength: { value: 0.3 },
    uBase: { value: new THREE.Color() },
    uTones: { value: TONES.map(() => new THREE.Color()) },
  };
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      depthTest: false,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
        uniform float uTime, uScroll, uAspect, uStrength;
        uniform vec3 uBase;
        uniform vec3 uTones[6];
        varying vec2 vUv;
        void main() {
          vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y - 0.5);
          vec3 color = uBase;
          for (int i = 0; i < 6; i++) {
            float n = float(i);
            float lane = fract(n / 6.0 + uScroll) * 2.2 - 1.1;
            float bend = 0.16 * sin(p.x * 1.7 + uTime * 0.16 + n * 1.9)
                       + 0.07 * sin(p.x * 3.9 - uTime * 0.23 + n);
            float d = p.y + p.x * 0.32 - lane - bend;
            float band = exp(-d * d * 26.0);
            float pulse = 0.65 + 0.35 * sin(p.x * 2.4 - uTime * 0.7 + n * 2.1);
            float ends = smoothstep(1.1, 0.75, abs(lane));
            color = mix(color, uTones[i], band * pulse * ends * uStrength);
          }
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  plane.frustumCulled = false;
  scene.add(plane);

  const paint = () => {
    uniforms.uBase.value.copy(cssColor("--background"));
    uniforms.uTones.value.forEach((tone, i) => tone.copy(cssColor(`--${TONES[i]}`)));
    uniforms.uStrength.value = document.documentElement.classList.contains("dark") ? 0.15 : 0.17;
  };
  const resize = () => {
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    uniforms.uAspect.value = host.clientWidth / Math.max(host.clientHeight, 1);
  };

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let last = 0;
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    // 30 frames a second is enough for slow light.
    if (now - last < 32) return;
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!calm.matches) {
      uniforms.uTime.value += delta;
      const goal = window.scrollY / 5200;
      uniforms.uScroll.value += (goal - uniforms.uScroll.value) * 0.12;
    }
    renderer.render(scene, camera);
  };

  const sizeObserver = new ResizeObserver(resize);
  const themeObserver = new MutationObserver(paint);
  sizeObserver.observe(host);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  resize();
  paint();
  frame = requestAnimationFrame(loop);

  return {
    update() {},
    dispose() {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      themeObserver.disconnect();
      plane.geometry.dispose();
      plane.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
