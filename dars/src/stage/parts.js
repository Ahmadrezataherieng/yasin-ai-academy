// The computer, built from real proportions. One unit is ten centimetres.
// Every builder returns a group whose origin is the middle of the part.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as tex from './textures.js';

const std = (color, metalness, roughness, more) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...more });

export const mat = {
  steel: std('#23272b', 0.75, 0.42),
  steelIn: std('#34393e', 0.6, 0.5),
  black: std('#121416', 0.2, 0.55),
  plastic: std('#1a1d20', 0.05, 0.62),
  chip: std('#0d0e10', 0.1, 0.38),
  alu: std('#c4c9ce', 0.95, 0.3),
  aluDark: std('#5a6167', 0.9, 0.35),
  copper: std('#d98a55', 1, 0.24),
  gold: std('#e9bf62', 1, 0.28),
  white: std('#ece7db', 0, 0.6),
  blade: std('#2b3035', 0.1, 0.35, { side: THREE.DoubleSide }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#9fc9c4', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.2, envMapIntensity: 2 }),
};

/** Lights inside the machine: they all go dark together when the power is cut. */
export const led = {
  amber: std('#2a1a08', 0, 0.4, { emissive: '#ffab2e', emissiveIntensity: 2.6 }),
  teal: std('#06201e', 0, 0.4, { emissive: '#25d8c4', emissiveIntensity: 1.9 }),
};

function mesh(geometry, material, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}

export function box(w, h, d, material, x, y, z, parent, r = 0.02) {
  const radius = Math.min(r, Math.min(w, h, d) * 0.45);
  const g = radius > 0.004 ? new RoundedBoxGeometry(w, h, d, 3, radius) : new THREE.BoxGeometry(w, h, d);
  return mesh(g, material, x, y, z, parent);
}

function cylinder(r, h, material, x, y, z, parent, axis = 'y', segments = 28) {
  const m = mesh(new THREE.CylinderGeometry(r, r, h, segments), material, x, y, z, parent);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  return m;
}

function plane(w, h, map, x, y, z, parent, more) {
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0.1, ...more }), x, y, z, parent);
  m.castShadow = false;
  return m;
}

function repeat(geometry, material, spots, parent) {
  const m = new THREE.InstancedMesh(geometry, material, spots.length);
  const o = new THREE.Object3D();
  spots.forEach(([x, y, z, rz = 0], i) => {
    o.position.set(x, y, z);
    o.rotation.set(0, 0, rz);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function cable(points, radius, material, parent) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, 36, radius, 8), material, 0, 0, 0, parent);
}

/** One curved, twisted blade between the hub and the rim. */
function bladeGeometry(r0, r1, depth, sweep, width) {
  const nu = 8;
  const nv = 5;
  const pos = [];
  const idx = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const r = r0 + (r1 - r0) * u;
    for (let j = 0; j <= nv; j++) {
      const v = j / nv - 0.5;
      const a = sweep * u * u + v * width * (0.75 + 0.35 * u);
      pos.push(Math.cos(a) * r, Math.sin(a) * r, v * depth * (1 - 0.35 * u));
    }
  }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      idx.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A fan that blows along z. `rotor` turns in the animation loop. */
export function fan(size, { depth = 0.24, blades = 9, frame = true, ring = led.amber } = {}) {
  const group = new THREE.Group();
  const R = size / 2;
  if (frame) {
    const shape = new THREE.Shape();
    const c = R * 0.14;
    shape.moveTo(-R + c, -R);
    for (const [x, y, ex, ey] of [[R, -R, R, -R + c], [R, R, R - c, R], [-R, R, -R, R - c], [-R, -R, -R + c, -R]]) {
      shape.lineTo(x === ex ? x - c * Math.sign(x) : x, y === ey ? y - c * Math.sign(y) : y);
      shape.quadraticCurveTo(x, y, ex, ey);
    }
    shape.holes.push(new THREE.Path().absarc(0, 0, R * 0.93, 0, Math.PI * 2, true));
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 40 });
    g.translate(0, 0, -depth / 2);
    mesh(g, mat.plastic, 0, 0, 0, group);
    repeat(new THREE.CylinderGeometry(R * 0.05, R * 0.05, depth + 0.012, 12).rotateX(Math.PI / 2), mat.aluDark,
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * R * 0.86, y * R * 0.86, 0]), group);
  }
  if (ring) mesh(new THREE.TorusGeometry(R * 0.95, R * 0.028, 10, 64), ring, 0, 0, depth / 2, group).castShadow = false;
  const rotor = new THREE.Group();
  const blade = bladeGeometry(R * 0.32, R * 0.9, depth * 1.0, 0.75, (Math.PI * 2 / blades) * 0.86);
  for (let i = 0; i < blades; i++) mesh(blade, mat.blade, 0, 0, 0, rotor).rotation.z = (i / blades) * Math.PI * 2;
  cylinder(R * 0.34, depth * 0.96, mat.black, 0, 0, 0, rotor, 'z', 36);
  cylinder(R * 0.25, 0.006, mat.aluDark, 0, 0, depth * 0.48 + 0.002, rotor, 'z', 36);
  group.add(rotor);
  group.userData.rotor = rotor;
  return group;
}

function cpu() {
  const g = new THREE.Group();
  const pcb = std('#1d5a43', 0.2, 0.5, { map: tex.pcbTexture('#1f6b4e', '#2f8a68', 256, 256, 9) });
  box(0.46, 0.46, 0.03, pcb, 0, 0, 0, g, 0.01);
  box(0.36, 0.36, 0.05, mat.alu, 0, 0, 0.035, g, 0.018);
  plane(0.32, 0.32, tex.lidTexture(), 0, 0, 0.0615, g, { metalness: 0.85, roughness: 0.36 });
  repeat(new THREE.BoxGeometry(0.018, 0.01, 0.012), mat.alu, Array.from({ length: 28 }, (_, i) => [((i % 14) - 6.5) * 0.028, i < 14 ? 0.205 : -0.205, 0.02]), g);
  const pins = [];
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) pins.push([(i - 7.5) * 0.026, (j - 7.5) * 0.026, -0.018]);
  repeat(new THREE.BoxGeometry(0.016, 0.016, 0.008), mat.gold, pins, g);
  return g;
}

/** In its slot a stick stands upright: long side up, teeth into the board, chips to the side. */
export const RAM_HOME = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)),
);

/** A memory stick. Chips look towards +z, the gold teeth point down (-y). */
function ramStick(letters) {
  const g = new THREE.Group();
  const pcb = std('#ffffff', 0.2, 0.5, { map: tex.pcbTexture('#0f3d34', '#1d6354', 1024, 256, 4) });
  box(1.33, 0.32, 0.018, pcb, 0, 0, 0, g, 0.005);
  for (const s of [1, -1]) {
    const p = plane(1.27, 0.045, tex.goldFingers(48), 0, -0.135, s * 0.0098, g, { metalness: 0.85, roughness: 0.3 });
    if (s < 0) p.rotation.y = Math.PI;
  }
  repeat(new THREE.BoxGeometry(0.128, 0.15, 0.02), mat.chip, Array.from({ length: 8 }, (_, i) => [(i - 3.5) * 0.158, 0.0, 0.018]), g);
  if (letters) {
    const p = plane(1.264, 0.1975, letters.texture, 0, 0, 0.0292, g, { transparent: true, roughness: 0.4 });
    p.material.emissive.set('#ffffff');
    p.material.emissiveMap = letters.texture;
    p.material.emissiveIntensity = 0.55;
  }
  box(1.33, 0.05, 0.05, mat.black, 0, 0.17, 0, g, 0.012);
  box(1.25, 0.022, 0.056, led.amber, 0, 0.185, 0, g, 0.008).castShadow = false;
  return g;
}

function ssd(letters) {
  const g = new THREE.Group();
  const pcb = std('#ffffff', 0.2, 0.5, { map: tex.pcbTexture('#122b4a', '#24507f', 512, 160, 6) });
  box(0.8, 0.22, 0.014, pcb, 0, 0, 0, g, 0.004);
  plane(0.03, 0.2, tex.goldFingers(4), -0.383, 0, 0.0075, g, { metalness: 0.9, roughness: 0.3, color: '#ffd98a' });
  box(0.17, 0.17, 0.022, mat.chip, -0.25, 0, 0.018, g, 0.005);
  for (const x of [0.01, 0.245]) box(0.2, 0.19, 0.022, mat.chip, x, 0, 0.018, g, 0.005);
  const p = plane(0.7, 0.109, letters.texture, 0.0, 0, 0.0305, g, { transparent: true, roughness: 0.4 });
  p.material.emissive.set('#ffffff');
  p.material.emissiveMap = letters.texture;
  p.material.emissiveIntensity = 0.55;
  const hole = cylinder(0.03, 0.017, mat.gold, 0.385, 0, 0, g, 'z');
  hole.castShadow = false;
  return g;
}

/** Graphics card lying flat: the fans blow down (-y), the edge with the light looks to +z. */
function gpu(rotors) {
  const g = new THREE.Group();
  box(2.7, 0.03, 1.1, std('#ffffff', 0.2, 0.5, { map: tex.pcbTexture('#141a1d', '#28343a', 1024, 512, 2) }), 0, 0.14, 0, g, 0.005);
  box(2.74, 0.035, 1.12, mat.aluDark, 0, 0.215, 0, g, 0.012);
  const fins = [];
  for (let i = 0; i < 74; i++) fins.push([(i - 36.5) * 0.035, 0.0, 0]);
  repeat(new THREE.BoxGeometry(0.008, 0.24, 1.0), mat.alu, fins, g);
  for (const z of [-0.3, 0, 0.3]) cylinder(0.03, 2.5, mat.copper, 0, -0.03, z, g, 'x');
  const shroud = new THREE.Shape();
  shroud.moveTo(-1.38, -0.56).lineTo(1.3, -0.56).lineTo(1.38, -0.44).lineTo(1.38, 0.56).lineTo(-1.3, 0.56).lineTo(-1.38, 0.44).closePath();
  for (const x of [-0.89, 0, 0.89]) shroud.holes.push(new THREE.Path().absarc(x, 0, 0.42, 0, Math.PI * 2, true));
  const plate = new THREE.ExtrudeGeometry(shroud, { depth: 0.09, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 40 });
  const face = mesh(plate, mat.plastic, 0, -0.14, 0, g);
  face.rotation.x = Math.PI / 2;
  for (const x of [-0.89, 0, 0.89]) {
    const f = fan(0.86, { depth: 0.1, blades: 11, frame: false, ring: led.teal });
    f.position.set(x, -0.2, 0);
    f.rotation.x = Math.PI / 2;
    g.add(f);
    rotors.push(f.userData.rotor);
  }
  box(2.5, 0.16, 0.03, mat.plastic, 0, 0.05, 0.565, g, 0.01);
  plane(0.6, 0.13, tex.label(['GPU'], { w: 512, h: 112, bg: '#101416', ink: '#7ff3e4', size: 84 }), 0.75, 0.05, 0.5815, g);
  box(1.5, 0.02, 0.02, led.teal, -0.45, 0.05, 0.582, g, 0.006).castShadow = false;
  plane(0.9, 0.07, tex.goldFingers(36), -0.7, 0.158, -0.585, g, { metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
  box(0.02, 0.5, 1.2, mat.alu, -1.4, 0, 0, g, 0.004);
  return g;
}

/** Tower cooler: base on the CPU (-z), fins stacked towards the glass (+z), fan at the front side (+x). */
function cooler(rotors) {
  const g = new THREE.Group();
  const fins = [];
  for (let i = 0; i < 34; i++) fins.push([0, 0, -0.28 + i * 0.026]);
  repeat(new RoundedBoxGeometry(0.52, 1.2, 0.008, 1, 0.003), mat.alu, fins, g);
  box(0.54, 1.22, 0.035, mat.black, 0, 0, 0.61, g, 0.012);
  plane(0.42, 0.42, tex.label(['خنک', 'COOL'], { w: 256, h: 256, bg: '#101214', ink: '#ffc04d', size: 96 }), 0, 0, 0.629, g);
  for (const y of [-0.42, -0.16, 0.16, 0.42]) {
    cable([[0, y * 0.35, -0.68], [0, y * 0.7, -0.6], [0, y, -0.42], [0, y, -0.2], [0, y, 0.55]], 0.032, mat.copper, g);
  }
  box(0.42, 0.42, 0.09, mat.copper, 0, 0, -0.7, g, 0.012);
  const f = fan(1.16, { depth: 0.24, blades: 9 });
  f.position.set(0.41, 0, 0.1);
  f.rotation.y = Math.PI / 2;
  g.add(f);
  rotors.push(f.userData.rotor);
  return g;
}

/** Power supply. The big fan is on top (+y), the sticker looks to +z. */
function psu(rotors) {
  const g = new THREE.Group();
  box(1.5, 0.8, 1.4, mat.steel, 0, -0.02, 0, g, 0.025);
  const f = fan(1.2, { depth: 0.08, blades: 7, frame: false, ring: null });
  f.position.set(0, 0.385, 0);
  f.rotation.x = -Math.PI / 2;
  g.add(f);
  rotors.push(f.userData.rotor);
  cylinder(0.62, 0.01, mat.black, 0, 0.383, 0, g);
  for (let i = 1; i <= 6; i++) {
    const ring = mesh(new THREE.TorusGeometry(i * 0.1, 0.008, 6, 48), mat.alu, 0, 0.45, 0, g);
    ring.rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 4; i++) box(1.24, 0.01, 0.018, mat.alu, 0, 0.45, 0, g, 0).rotation.y = (i / 4) * Math.PI;
  plane(1.1, 0.5, tex.label(['۲۲۰ ولت ← ۱۲ ولت', 'POWER  650 W'], { w: 704, h: 320, bg: '#f2b63d', ink: '#241804', size: 78 }), 0, -0.02, 0.7015, g);
  const plugs = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) plugs.push([0.755, -0.2 + j * 0.3, -0.45 + i * 0.3]);
  repeat(new THREE.BoxGeometry(0.03, 0.16, 0.22), mat.black, plugs, g);
  return g;
}

function board() {
  const g = new THREE.Group();
  const pcb = box(2.44, 3.05, 0.03, mat.black, 0, 0, 0, g, 0.01);
  pcb.receiveShadow = true;
  plane(2.42, 3.03, tex.boardTexture(), 0, 0, 0.0156, g, { roughness: 0.48, metalness: 0.25 });
  const at = (w, h, d, m, x, y, r) => box(w, h, d, m, x, y, 0.015 + d / 2, g, r);
  // CPU socket with its lever
  at(0.66, 0.72, 0.04, mat.alu, -0.25, 0.75);
  at(0.52, 0.52, 0.05, mat.black, -0.25, 0.75);
  cylinder(0.012, 0.62, mat.alu, 0.1, 0.75, 0.06, g);
  // voltage regulators with cooling blocks
  for (const [w, h, x, y] of [[0.3, 1.1, -0.82, 0.8], [1.0, 0.24, -0.25, 1.36]]) {
    at(w, h, 0.26, mat.aluDark, x, y, 0.03);
    const n = Math.round(Math.max(w, h) / 0.09);
    repeat(new THREE.BoxGeometry(w > h ? 0.035 : w * 0.9, w > h ? h * 0.9 : 0.035, 0.08), mat.steel,
      Array.from({ length: n }, (_, i) => [x + (w > h ? (i - (n - 1) / 2) * 0.09 : 0), y + (w > h ? 0 : (i - (n - 1) / 2) * 0.09), 0.3]), g);
  }
  at(0.34, 1.5, 0.34, mat.plastic, -1.1, 0.72, 0.03); // the sockets at the back
  // RAM slots
  for (let i = 0; i < 4; i++) at(0.06, 1.42, 0.07, i % 2 ? mat.aluDark : mat.black, 0.42 + i * 0.1, 0.72);
  // slots for cards
  for (const [y, m] of [[-0.24, mat.alu], [-0.82, mat.black], [-1.2, mat.black]]) at(0.95, 0.075, 0.1, m, -0.55, y);
  // home of the SSD
  at(0.86, 0.26, 0.012, mat.aluDark, -0.3, 0.12);
  at(0.05, 0.24, 0.05, mat.black, -0.74, 0.12);
  at(0.62, 0.62, 0.09, mat.aluDark, 0.62, -0.85, 0.04); // chipset
  plane(0.5, 0.5, tex.label(['BOARD', 'همه به من وصلن'], { w: 256, h: 256, bg: '#2b3136', ink: '#7ff3e4', size: 58 }), 0.62, -0.85, 0.107, g);
  cylinder(0.1, 0.035, mat.alu, 0.1, -0.62, 0.035, g, 'z'); // battery
  at(0.13, 0.56, 0.12, mat.white, 1.1, 0.42); // 24 pin
  at(0.24, 0.13, 0.12, mat.white, -0.78, 1.45);
  for (let i = 0; i < 3; i++) at(0.12, 0.15, 0.1, mat.black, 1.13, -0.5 - i * 0.18);
  const caps = [];
  for (let i = 0; i < 9; i++) caps.push([-0.62, 0.36 + i * 0.1, 0.06]);
  for (let i = 0; i < 7; i++) caps.push([0.93, 0.95 + i * 0.075, 0.06], [-0.95 + i * 0.12, -1.42, 0.06]);
  repeat(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 14).rotateX(Math.PI / 2), mat.alu, caps, g);
  return g;
}

export function computer() {
  const root = new THREE.Group();
  const rotors = [];
  const letters = { ram: tex.chipLetters(8), ssd: tex.chipLetters(8) };

  // the case: x = depth (front right), y = height, z = width (glass side in front)
  const shell = new THREE.Group();
  root.add(shell);
  const W = 4.2;
  const H = 4.6;
  const D = 2.1;
  box(W, 0.06, D, mat.steel, 0, -H / 2, 0, shell);
  box(W, 0.06, D, mat.steel, 0, H / 2, 0, shell);
  box(W, H, 0.05, mat.steelIn, 0, 0, -D / 2, shell);
  box(0.05, H, D, mat.steel, -W / 2, 0, 0, shell);
  box(0.07, H, D, mat.black, W / 2, 0, 0, shell);
  box(2.75, 3.3, 0.02, mat.steel, -0.75, 0.5, -0.93, shell);
  for (const x of [-1.8, 1.8]) for (const z of [-0.8, 0.8]) cylinder(0.12, 0.14, mat.black, x, -H / 2 - 0.09, z, shell);
  for (const x of [-W / 2, W / 2]) box(0.07, H, 0.07, mat.steel, x, 0, D / 2, shell);
  for (const y of [-H / 2, H / 2]) box(W, 0.07, 0.07, mat.steel, 0, y, D / 2, shell);
  repeat(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 6).rotateX(Math.PI / 2), mat.steel, Array.from({ length: 90 }, (_, i) => [-1.6 + (i % 18) * 0.12, 2.32, -0.6 + ((i / 18) | 0) * 0.2]), shell);

  const button = cylinder(0.11, 0.05, mat.alu, 1.7, H / 2 + 0.04, 0.6, shell);
  const buttonRing = mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 40), led.amber, 1.7, H / 2 + 0.035, 0.6, shell);
  buttonRing.rotation.x = Math.PI / 2;

  for (const y of [-1.38, 0, 1.38]) {
    const f = fan(1.3);
    f.position.set(1.86, y, 0);
    f.rotation.y = -Math.PI / 2;
    shell.add(f);
    rotors.push(f.userData.rotor);
  }
  const back = fan(1.2);
  back.position.set(-1.9, 1.25, 0);
  back.rotation.y = Math.PI / 2;
  shell.add(back);
  rotors.push(back.userData.rotor);

  const strip = box(3.6, 0.03, 0.03, led.amber, 0, H / 2 - 0.08, 0.9, shell);
  strip.castShadow = false;

  // the glass door with four screws
  const door = new THREE.Group();
  mesh(new RoundedBoxGeometry(W - 0.02, H - 0.02, 0.04, 2, 0.02), mat.glass, 0, 0, 0, door).castShadow = false;
  for (const x of [-1, 1]) for (const y of [-1, 1]) cylinder(0.08, 0.08, mat.alu, x * (W / 2 - 0.16), y * (H / 2 - 0.16), 0.05, door, 'z', 24);
  door.position.set(0, 0, D / 2 + 0.06);
  root.add(door);

  // a second memory stick that always stays
  const spare = ramStick(null);
  spare.quaternion.copy(RAM_HOME);
  spare.position.set(-0.15, 1.27, -0.69);
  root.add(spare);

  const cables = new THREE.Group();
  const sleeve = std('#1f2326', 0, 0.85);
  for (let i = 0; i < 5; i++) {
    cable([[-0.2, -1.6 + i * 0.03, -0.55 + i * 0.05], [0.7, -1.4, -0.45], [0.95 + i * 0.02, -0.3, -0.5], [0.72, 0.62 + i * 0.1, -0.62], [0.42, 0.7 + i * 0.1, -0.7]], 0.028, i % 2 ? sleeve : std('#b9791f', 0, 0.8), cables);
  }
  for (let i = 0; i < 3; i++) cable([[-0.2, -1.7, 0.1 + i * 0.05], [0.4, -1.5, 0.35], [0.55, -0.95, 0.42 + i * 0.05], [0.45 + i * 0.07, -0.42, 0.42]], 0.026, sleeve, cables);
  root.add(cables);

  const parts = {
    board: board(),
    cpu: cpu(),
    cooler: cooler(rotors),
    ram: ramStick(letters.ram),
    ssd: ssd(letters.ssd),
    gpu: gpu(rotors),
    psu: psu(rotors),
  };
  for (const [id, part] of Object.entries(parts)) {
    part.userData.id = id;
    root.add(part);
  }
  return { root, parts, door, cables, rotors, letters, button };
}

/** Desk, wall, monitor and keyboard around the machine. */
export function room() {
  const group = new THREE.Group();
  const top = tex.wood('#e8bd86', '#c4935a');
  top.repeat.set(3, 2);
  box(26, 0.3, 9, new THREE.MeshStandardMaterial({ map: top, roughness: 0.42, metalness: 0 }), -2, -2.61, 0.6, group, 0.05);
  const wall = mesh(new THREE.PlaneGeometry(60, 30), std('#8fe3c8', 0, 0.92), -2, 4, -4.2, group);
  wall.castShadow = false;
  const slat = tex.wood('#f4d3a0', '#d9a968', 256, 256, 9, 0.12);
  const slats = [];
  for (let i = 0; i < 40; i++) slats.push([0.9 + i * 0.42, 3.4, -4.05]);
  repeat(new THREE.BoxGeometry(0.26, 12, 0.14), new THREE.MeshStandardMaterial({ map: slat, roughness: 0.6 }), slats, group);

  const monitor = new THREE.Group();
  monitor.position.set(-5.6, 0.55, -1.4);
  const picture = tex.screenPicture();
  box(5.5, 3.2, 0.16, mat.black, 0, 0, 0, monitor, 0.06);
  const glass = mesh(new THREE.PlaneGeometry(5.32, 2.99), new THREE.MeshBasicMaterial({ map: picture.texture, toneMapped: false }), 0, 0.02, 0.083, monitor);
  glass.castShadow = false;
  box(0.5, 1.7, 0.14, mat.aluDark, 0, -1.9, -0.2, monitor, 0.05);
  box(2.1, 0.07, 1.4, mat.aluDark, 0, -2.98, 0, monitor, 0.03);
  group.add(monitor);

  const keyboard = new THREE.Group();
  keyboard.position.set(-5.6, -2.36, 2.1);
  keyboard.rotation.x = 0.07;
  box(4.5, 0.12, 1.62, mat.steel, 0, 0, 0, keyboard, 0.05);
  const spots = [];
  const kw = 4.34 / 14;
  const kh = 1.5 / 5;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) spots.push([(c - 6.5) * kw, 0.1, (r - 2) * kh]);
  const keys = repeat(new RoundedBoxGeometry(kw * 0.88, 0.1, kh * 0.86, 2, 0.03), std('#3a4146', 0.05, 0.6), spots, keyboard);
  box(1.9, 0.1, kh * 0.86, std('#3a4146', 0.05, 0.6), -0.1, 0.1, 2 * kh, keyboard, 0.03);
  const legends = mesh(new THREE.PlaneGeometry(4.34, 1.5), new THREE.MeshBasicMaterial({ map: tex.keyLegends(), transparent: true }), 0, 0.153, 0, keyboard);
  legends.rotation.x = -Math.PI / 2;
  legends.castShadow = false;
  group.add(keyboard);
  cable([[-4.8, -2.4, 1.35], [-4.3, -2.42, 0.4], [-3.2, -2.42, -0.6], [-2.6, -1.6, -0.9], [-2.12, 1.1, -0.75]], 0.035, mat.black, group);

  // a mug, because nobody repairs a computer without tea
  const mug = new THREE.Group();
  const profile = [[0, 0], [0.33, 0], [0.36, 0.04], [0.36, 0.78], [0.33, 0.8], [0.31, 0.76], [0.31, 0.08], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(profile, 48), std('#e5644e', 0, 0.35), 0, 0, 0, mug);
  cylinder(0.31, 0.01, std('#6b2f0c', 0, 0.15), 0, 0.68, 0, mug);
  const handle = mesh(new THREE.TorusGeometry(0.21, 0.05, 12, 30, Math.PI), std('#e5644e', 0, 0.35), 0.35, 0.42, 0, mug);
  handle.rotation.z = -Math.PI / 2;
  mug.position.set(3.4, -2.46, 1.7);
  mug.rotation.y = -0.5;
  group.add(mug);

  const keyPlace = (ch) => {
    const { row, col } = tex.keySpot(ch);
    const v = new THREE.Vector3((Math.min(col, 13) - 6.5) * kw, 0.2, (row - 2) * kh);
    return keyboard.localToWorld(v);
  };
  return { group, picture, keyPlace, monitor, wall, keys };
}
