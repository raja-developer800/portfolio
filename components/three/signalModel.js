import * as THREE from "three";

export const RED = 0;
export const YELLOW = 1;
export const GREEN = 2;
const LAMPS = ["#ff3b30", "#ffcc00", "#22dd66"].map((hex) => new THREE.Color(hex));
const UNLIT = new THREE.Color("#2b2b2f");

const HEAD = { width: 17, height: 41, depth: 9 };
const LENS = 4.3;
const SPACING = 12;

/** A rounded box, centred on the origin. */
export function roundedBox(width, height, depth, radius) {
  const [x, y] = [width / 2 - radius, height / 2 - radius];
  const shape = new THREE.Shape();
  shape.absarc(x, y, radius, 0, Math.PI / 2);
  shape.absarc(-x, y, radius, Math.PI / 2, Math.PI);
  shape.absarc(-x, -y, radius, Math.PI, Math.PI * 1.5);
  shape.absarc(x, -y, radius, Math.PI * 1.5, Math.PI * 2);
  const bevel = Math.min(radius, depth) * 0.25;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geometry.translate(0, 0, bevel - depth / 2);
  return geometry;
}

const metal = (color, roughness = 0.45) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.35, transparent: true, side: THREE.DoubleSide });

/** Lights for a scene with solid models. The flat tracks do not react to them. */
export const makeLights = () => {
  const key = new THREE.DirectionalLight("#ffffff", 3.2);
  key.position.set(-3, 4, 6);
  const rim = new THREE.DirectionalLight("#ffffff", 2.2);
  rim.position.set(5, 2, -2);
  return [new THREE.HemisphereLight("#ffffff", "#555560", 1.5), key, rim];
};

/**
 * A railway signal in 3D: green on top, red at the bottom. One unit is one CSS
 * pixel. The foot of the mast stands on the origin.
 */
export function buildSignal({ mast = 13 } = {}) {
  const model = new THREE.Group();
  const add = (geometry, material, x, y, z, parent = model) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 3;
    parent.add(mesh);
    return mesh;
  };
  const steel = metal("#9a9aa2");
  add(roundedBox(15, 3.5, 11, 1.2), steel, 0, 1.75, 0);
  add(new THREE.CylinderGeometry(1.7, 1.7, mast + 6, 16), steel.clone(), 0, 3 + mast / 2, 0);

  const head = new THREE.Group();
  head.position.y = 3 + mast + HEAD.height / 2;
  model.add(head);
  // A light back plate keeps the head readable on black.
  add(roundedBox(HEAD.width + 4, HEAD.height + 4, 2, 7.5), metal("#c9c9cf"), 0, 0, -HEAD.depth / 2, head);
  add(roundedBox(HEAD.width, HEAD.height, HEAD.depth, 6.5), metal("#1a1a1e"), 0, 0, 0, head);

  const lamps = [RED, YELLOW, GREEN].map((aspect) => {
    const y = (aspect - 1) * SPACING;
    const front = HEAD.depth / 2;
    const lens = add(new THREE.SphereGeometry(LENS, 24, 16), new THREE.MeshBasicMaterial({ transparent: true }), 0, y, front - 0.4, head);
    lens.scale.z = 0.45;
    const hood = add(
      new THREE.CylinderGeometry(LENS + 1, LENS + 1, 4.6, 24, 1, true, Math.PI / 2, Math.PI),
      metal("#3a3a40", 0.6), 0, y, front + 1.9, head,
    );
    hood.rotation.x = Math.PI / 2;
    const halo = add(
      new THREE.PlaneGeometry(58, 58),
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: { uColor: { value: LAMPS[aspect] }, uPower: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uPower;
          varying vec2 vUv;
          void main() {
            float r = length(vUv - 0.5) * 2.0;
            gl_FragColor = vec4(uColor, pow(max(1.0 - r, 0.0), 2.4) * 0.75 * uPower);
            #include <colorspace_fragment>
          }`,
      }),
      0, y, front + 2, head,
    );
    halo.renderOrder = 4;
    return { lens, halo, power: 0 };
  });

  return {
    model,
    head,
    height: 3 + mast + HEAD.height,
    /** Fades to the given aspect. `strength` dims a signal on an unused line. */
    show(aspect, { still = false, strength = 1 } = {}) {
      lamps.forEach((lamp, i) => {
        lamp.power += ((i === aspect ? strength : 0) - lamp.power) * (still ? 1 : 0.22);
        lamp.lens.material.color.lerpColors(UNLIT, LAMPS[i], lamp.power);
        lamp.halo.material.uniforms.uPower.value = lamp.power;
      });
    },
  };
}
