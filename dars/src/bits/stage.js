// A board full of real light bulbs. One bulb, a row of bulbs or a whole wall:
// it is always the same 80 bulbs, they only fly to other places.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BITS_SCREENS, lampsOf, wallOf } from './state.js';
import { LAMPS, letterOf } from './letters.js';
import { glowTexture, wood } from '../stage/textures.js';
import { fa } from '../util.js';

const COUNT = 80;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const STEP = 1.3;
const WARM = new THREE.Color(1, 0.66, 0.26);

const bulbShape = () => {
  const p = [[0.001, 0.46], [0.16, 0.435], [0.31, 0.345], [0.41, 0.2], [0.445, 0.02], [0.41, -0.16], [0.31, -0.33], [0.225, -0.48], [0.2, -0.6]];
  return new THREE.LatheGeometry(new THREE.SplineCurve(p.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(30), 28);
};
const socketShape = () => {
  const p = [[0.2, 0], [0.225, -0.02]];
  for (let i = 0; i < 5; i++) p.push([0.235, -0.05 - i * 0.06], [0.2, -0.08 - i * 0.06]);
  p.push([0.21, -0.36], [0.3, -0.38], [0.3, -0.46], [0.001, -0.46]);
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y - 0.57)), 24);
};
const filamentShape = () => {
  const points = [V(-0.11, -0.5, 0), V(-0.15, -0.05, 0)];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2 * 6;
    points.push(V(-0.15 + (0.3 * i) / 40, 0.04 + Math.sin((i / 40) * Math.PI) * 0.08 + Math.cos(a) * 0.035, Math.sin(a) * 0.035));
  }
  points.push(V(0.15, -0.05, 0), V(0.11, -0.5, 0));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 150, 0.011, 5);
};

/** Where every bulb belongs on a screen, and what is written beside it. */
export function plan(state) {
  const { b } = state;
  const screen = BITS_SCREENS[state.s];
  const labels = [];
  const wall = wallOf(b, screen);
  const picture = !wall && (screen === 'stamp' || screen === 'letter');
  if (wall || picture) {
    const rows = wall ? wall.map((x) => x.v) : b.pic;
    const cols = wall ? LAMPS : 8;
    const cell = 1.12;
    const total = wall ? Math.max(3, rows.length) : 8;
    const top = ((total - 1) / 2) * cell;
    const reading = wall?.some((x) => x.now);
    const lamps = Array.from({ length: COUNT }, (_, i) => {
      const [r, k] = [i >> 3, i & 7];
      const there = k < cols && r < rows.length;
      return { x: ((cols - 1) / 2 - k) * cell, y: top - r * cell, s: !there ? 0 : reading && !wall[r].now ? 0.46 : 0.72, on: there ? (rows[r] >> k) & 1 : 0 };
    });
    const side = (cols / 2) * cell;
    if (wall) {
      wall.forEach((x, r) => labels.push({ text: x.ch, x: -side - 0.95, y: top - r * cell - 0.05, h: x.now ? 1.25 : 0.95, bright: x.now || !reading, dim: reading && !x.now && x.ch === '؟' }));
      for (let k = 0; k < cols; k++) labels.push({ text: fa(1 << k), x: lamps[k].x, y: top + 1.02, h: 0.6, bright: reading });
      return { lamps, labels, levers: false, w: cols * cell + 0.5, h: total * cell + 0.7, cy: -0.2, view: [cols * cell + 3.6, total * cell + 2.1, 0.2], rgb: null };
    }
    rows.forEach((v, r) => labels.push({ text: fa(v), x: side + 0.95, y: top - r * cell - 0.1, h: 0.8 }));
    return { lamps, labels, levers: false, w: cols * cell + 0.5, h: total * cell + 0.7, cy: -0.2, view: [cols * cell + 3.8, total * cell + 1.2, -0.05], rgb: b.rgb };
  }
  const n = lampsOf(b, screen);
  const lamps = Array.from({ length: COUNT }, (_, i) => ({ x: ((n - 1) / 2 - i) * STEP, y: 0.35, s: i < n ? 1 : 0, on: i < n ? (b.v >> i) & 1 : 0 }));
  const told = screen !== 'wire';
  for (let i = 0; i < n; i++) {
    if (told) labels.push({ text: fa(1 << i), x: lamps[i].x, y: 1.32, h: 0.62, bright: !!lamps[i].on });
    labels.push({ text: fa(lamps[i].on), x: lamps[i].x, y: -2.0, h: 0.6, dim: !lamps[i].on });
  }
  if (told && b.v) labels.push({ text: letterOf(b.v), x: 0, y: 2.75, h: 1.7, bright: true });
  return { lamps, labels, levers: true, w: n * STEP + 0.45, h: 4.35, cy: -0.42, view: [Math.max(3.4, n * STEP + 0.9), told ? 6.6 : 5, told ? 0.45 : -0.42], rgb: null };
}

export class BitsStage {
  constructor(canvas, { small = false, calm = false, planOf = plan } = {}) {
    this.planOf = planOf; // the numbers lesson has its own plans for the same bulbs
    this.canvas = canvas;
    this.calm = calm;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    this.region = { w: 1, h: 1 };
    this.time = 0;
    this.look = { c: V(0, 0, 0), d: V(0, 0, 1) };
    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#ffe08a');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    this.key = new THREE.DirectionalLight('#fff6e0', 2.6);
    this.key.position.set(-5, 7, 9);
    this.warm = new THREE.AmbientLight('#ffb050', 0); // no point light: its reflection looks like one more lit bulb
    scene.add(this.key, this.warm);

    const planks = wood('#ffcf3f', '#ffb31a', 1024, 512, 11);
    planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
    planks.repeat.set(5, 5);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.7, emissive: '#ffb400', emissiveIntensity: 0.32 }));
    back.position.z = -1.05;
    scene.add(back);
    const brass = new THREE.MeshStandardMaterial({ color: '#c08a3e', metalness: 1, roughness: 0.3, envMapIntensity: 2.4 });
    const enamel = new THREE.MeshPhysicalMaterial({ color: '#12504f', roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.25 });
    this.frameBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.3), brass);
    this.frameBox.position.z = -0.88;
    this.plate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.3), enamel);
    this.plate.position.z = -0.8;
    this.screws = [0, 1, 2, 3].map(() => new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.06, 18).rotateX(Math.PI / 2), brass));
    scene.add(this.frameBox, this.plate, ...this.screws);

    const add = (geo, mat, order = 0) => {
      const m = new THREE.InstancedMesh(geo, mat, COUNT);
      m.frustumCulled = false;
      m.renderOrder = order;
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 3).fill(1), 3);
      scene.add(m);
      return m;
    };
    const light = (map, side) => new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true, side: side ?? THREE.FrontSide });
    const bulb = bulbShape();
    this.spill = add(new THREE.PlaneGeometry(1, 1), light(glowTexture()), 1);
    this.socket = add(socketShape(), brass);
    this.wire = add(filamentShape(), new THREE.MeshBasicMaterial());
    this.fill = add(bulb.clone().scale(0.95, 0.97, 0.95), light(null), 2);
    this.glass = add(bulb, new THREE.MeshPhysicalMaterial({ color: '#dff4f2', transparent: true, opacity: 0.2, roughness: 0.04, clearcoat: 1, depthWrite: false, envMapIntensity: 4.5 }), 3);
    this.halo = add(new THREE.PlaneGeometry(1, 1), light(glowTexture()), 4);
    this.base = add(new THREE.BoxGeometry(0.5, 0.62, 0.12), new THREE.MeshStandardMaterial({ color: '#0c2424', roughness: 0.35, metalness: 0.3 }));
    this.lever = add(new THREE.CapsuleGeometry(0.085, 0.3, 6, 14).translate(0, 0.2, 0), new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.3 }));
    this.lamps = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, s: 0, on: 0, heat: 0 }));
    this.sheet = { w: 2, h: 4, cy: 0 };
    this.view = null;
    this.tint = WARM.clone();
    this.labels = new Map();
    this.pictures = new Map();
    this.white = scene.environment;
    document.fonts.load('400 60px Lalezar', '۰۱۲').then(() => this.rewrite(), () => {});
    this.resize();
  }

  dispose() {
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  resize(region) {
    if (region) this.region = region;
    this.w = this.canvas.clientWidth || 1;
    this.h = this.canvas.clientHeight || 1;
    if (this.region.w <= 1) this.region = { w: this.w, h: this.h };
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.region.w / this.region.h;
    this.camera.setViewOffset(this.region.w, this.region.h, 0, 0, this.w, this.h);
    this.camera.updateProjectionMatrix();
  }

  show(state) {
    const first = !this.plan;
    this.plan = this.planOf(state);
    this.plan.lamps.forEach((goal, i) => {
      const lamp = this.lamps[i];
      if (first || lamp.s < 0.01) Object.assign(lamp, { x: goal.x, y: goal.y });
    });
    this.rewrite();
  }

  // ---- what is written on the board ----
  picture(text) {
    if (!this.pictures.has(text)) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 128;
      const g = c.getContext('2d');
      g.font = '400 104px Lalezar, Vazirmatn, Tahoma';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#fff';
      g.fillText(text, 128, 70, 250);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      this.pictures.set(text, map);
    }
    return this.pictures.get(text);
  }

  rewrite() {
    if (!this.plan) return;
    const ready = document.fonts.check('400 60px Lalezar', '۰۱۲');
    if (ready !== this.fontReady) {
      for (const map of this.pictures.values()) map.dispose();
      this.pictures.clear();
      this.fontReady = ready;
    }
    this.plan.labels.forEach((l, i) => {
      let m = this.labels.get(i);
      if (!m) {
        m = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
        m.renderOrder = 5;
        this.labels.set(i, m);
        this.scene.add(m);
      }
      m.visible = true;
      m.material.map = this.picture(l.text);
      const off = Math.abs(l.x) > this.plan.w / 2 || Math.abs(l.y - this.plan.cy) > this.plan.h / 2; // beside the board, on the yellow wall
      m.material.color.set(off ? (l.bright ? '#c8321a' : l.dim ? '#8a7434' : '#17233f') : l.bright ? '#ffc04d' : l.dim ? '#7fb5b0' : '#f6ecd6');
      m.material.needsUpdate = true;
      m.scale.setScalar(l.h * 1.25);
      m.position.set(l.x, l.y, -0.55);
    });
    for (const [i, m] of this.labels) if (i >= this.plan.labels.length) m.visible = false;
  }

  frame(dt) {
    const { plan: p } = this;
    if (!p) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const k = this.calm ? 1 : 1 - Math.exp(-7 * dt);
    const heat = this.calm ? 1 : 1 - Math.exp(-13 * dt);
    const color = p.tint ? p.tint : p.rgb === null ? WARM : new THREE.Color(p.rgb & 1 ? 1 : 0.03, p.rgb & 2 ? (p.rgb & 1 ? 0.62 : 0.85) : 0.03, p.rgb & 4 ? 1 : 0.03);
    this.tint.lerp(color, k);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    let lit = 0;
    this.lamps.forEach((lamp, i) => {
      const goal = p.lamps[i];
      for (const key of ['x', 'y', 's']) lamp[key] += (goal[key] - lamp[key]) * k;
      if (lamp.s < 0.004) lamp.s = 0;
      lamp.on += (goal.on - lamp.on) * k * 1.6;
      lamp.heat += (goal.on - lamp.heat) * heat;
      const h = lamp.heat * (this.calm ? 1 : 0.97 + 0.03 * Math.sin(this.time * 31 + i * 9));
      lit += h * lamp.s;
      const put = (mesh, y, z, s, fill) => {
        o.position.set(lamp.x, lamp.y + y * lamp.s, z);
        o.rotation.set(0, 0, 0);
        o.scale.setScalar(Math.max(s, 0.0001));
        fill?.();
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      };
      put(this.glass, 0, 0, lamp.s);
      put(this.fill, 0, 0, lamp.s);
      put(this.socket, 0, 0, lamp.s);
      put(this.wire, 0, 0, lamp.s);
      const wide = p.levers ? 1 : 0.62;
      put(this.halo, 0.02, 0.5, lamp.s * 2.7 * wide);
      put(this.spill, 0, -0.62, lamp.s * 5 * wide);
      const lever = p.levers ? lamp.s : 0;
      put(this.base, -1.62, -0.6, lever);
      put(this.lever, -1.62, -0.52, lever, () => o.rotation.set(1.05 - lamp.on * 1.9, 0, 0));
      this.wire.setColorAt(i, c.setRGB(0.16, 0.11, 0.08).lerp(new THREE.Color(9, 6.5, 4), h));
      this.fill.setColorAt(i, c.copy(goal.c ?? this.tint).multiplyScalar(h * 0.8));
      this.halo.setColorAt(i, c.copy(goal.c ?? this.tint).multiplyScalar(h * (p.levers ? 0.42 : 0.4)));
      this.spill.setColorAt(i, c.copy(goal.c ?? this.tint).multiplyScalar(h * (p.levers ? 0.2 : 0.1)));
    });
    for (const m of [this.glass, this.fill, this.socket, this.wire, this.halo, this.spill, this.base, this.lever]) {
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
    this.warm.color.copy(this.tint);
    this.warm.intensity = Math.min(1.5, lit * 0.32);

    const { sheet } = this;
    for (const key of ['w', 'h', 'cy']) sheet[key] += (p[key] - sheet[key]) * k;
    this.plate.scale.set(sheet.w, sheet.h, 1);
    this.frameBox.scale.set(sheet.w + 0.22, sheet.h + 0.22, 1);
    this.plate.position.y = this.frameBox.position.y = sheet.cy;
    for (const m of [this.plate, this.frameBox, ...this.screws]) m.visible = sheet.w > 0.4;
    this.screws.forEach((m, i) => m.position.set((i & 1 ? 1 : -1) * (sheet.w / 2 - 0.15), sheet.cy + (i & 2 ? 1 : -1) * (sheet.h / 2 - 0.15), -0.63));

    const [w, h, cy] = p.view;
    this.view ??= { w, h, cy };
    this.view.w += (w - this.view.w) * k;
    this.view.h += (h - this.view.h) * k;
    this.view.cy += (cy - this.view.cy) * k;
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(this.view.h / 2 / tan, this.view.w / 2 / tan / this.camera.aspect) + 0.6;
    const sway = this.calm ? 0 : 1;
    this.look.c.set(0, this.view.cy, 0);
    this.look.d.set(0.07 * Math.sin(this.time * 0.32) * sway, 0.07 + 0.025 * Math.sin(this.time * 0.23) * sway, 1).normalize();
    this.camera.position.copy(this.look.d).multiplyScalar(far).add(this.look.c);
    this.camera.lookAt(this.look.c);
    this.renderer.render(this.scene, this.camera);
  }

  at(x, y, depth = 0) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return ray.ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -depth), V(0, 0, 0)) ?? V(0, 0, 0);
  }

  /** The bulb (or its switch) under a pixel, or -1. */
  lampAt(x, y) {
    const p = this.at(x, y);
    const { plan: { lamps, levers, step = STEP } } = this;
    return lamps.findIndex((l) => l.s && Math.abs(p.x - l.x) < (levers ? step / 2 : 0.56) && (levers ? p.y - l.y < 0.8 && p.y - l.y > -2.6 : Math.abs(p.y - l.y + 0.1) < 0.56));
  }

  worldAt(x, y) {
    const p = this.at(x, y);
    return [p.x, p.y, 0].map((n) => Math.round(n * 100) / 100);
  }

  toScreen(point) {
    const v = V(...point).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
  }
}
