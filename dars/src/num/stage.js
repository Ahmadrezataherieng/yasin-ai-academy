// The world of "the numbers of the computer": the board of bulbs from "zero and
// one", and beside it a scale, a paper that grows up to the moon, a shelf of phones and the cubes
// from byte to terabyte. Only what belongs to the screen is there.
import * as THREE from 'three';
import { BitsStage } from '../bits/stage.js';
import { NUM_SCREENS, SHELF, THINGS, caught, fakeOf, glow, lampsOf, shown, solved } from './state.js';
import { UNITS, height } from './panel.js';
import { fa } from '../util.js';

const COUNT = 80;
const STEP = 1.16;
const NONE = { x: 0, y: 0, s: 0, on: 0 };
const light = (rgb) => new THREE.Color().setRGB(...rgb.map((x) => x / 255), THREE.SRGBColorSpace);
const WEIGHTS = [[0.3, 0.55], [0.38, 0.7], [0.47, 0.9], [0.6, 1.15]]; // radius, height
const SEAT = [1.28, 0.62, -0.22, -1.28]; // on the pan
const home = (i) => ({ x: 2.85 - i * 1.9, y: -3.55 });

/** Where every bulb belongs, what is written, which part of the world is there. */
export function numPlan(state) {
  const { n } = state;
  const screen = NUM_SCREENS[state.s];
  const labels = [];
  const nothing = { lamps: Array(COUNT).fill(NONE), labels, levers: false, w: 0.01, h: 0.01, cy: 0, rgb: null, tint: null, step: STEP };
  if (screen === 'color') {
    const cell = 1.12;
    const lamps = Array.from({ length: COUNT }, (_, i) => (i > 23 ? NONE : { x: (3.5 - (i & 7)) * cell, y: -0.9 - (i >> 3) * cell, s: 0.72, on: (n.rgb[i >> 3] >> (i & 7)) & 1, c: light([0, 1, 2].map((k) => (k === i >> 3 ? 255 : k * 20))) }));
    for (let k = 0; k < 8; k++) labels.push({ text: fa(1 << k), x: lamps[k].x, y: 0.02, h: 0.5 });
    return { ...nothing, lamps, w: 9.5, h: 7.95, cy: -0.08, view: [9.9, 8.3, -0.08] };
  }
  if (screen === 'scale') {
    for (let i = 0; i < 4; i++) if (!((n.v >> i) & 1)) labels.push({ text: fa(1 << i), x: home(i).x, y: home(i).y - 0.45, h: 0.7 });
    return { ...nothing, view: [9.2, 8.6, -0.5] };
  }
  if (screen === 'fold') return { ...nothing, view: [9.2, 9.5, 0] };
  if (screen === 'phone') return { ...nothing, view: [8.9, 5.4, -0.1] };
  if (screen === 'units' && n.u > 1) {
    labels.push({ text: UNITS[n.u][1], x: 0, y: 3.45, h: 1.6, bright: true });
    return { ...nothing, view: [7.8, 9.2, 0.15] };
  }
  // everything else is a row of bulbs
  const worth = screen === 'units' ? Array(n.u ? 8 : 1).fill(0) : screen === 'badge' ? lampsOf({}, 'byte') : lampsOf(n, screen);
  const k = worth.length;
  const v = screen === 'ten' ? n.x : screen === 'badge' ? n.id ?? 0 : screen === 'units' ? (n.u ? 255 : 1) : n.v;
  const levers = !['units', 'badge'].includes(screen) && !(screen === 'make' && n.g > 2 && n.own === null);
  const lamps = Array.from({ length: COUNT }, (_, i) => (i < k ? { x: ((k - 1) / 2 - i) * STEP, y: 0.35, s: 0.92, on: (v >> i) & 1 } : { ...NONE, x: (-(k + 1) / 2) * STEP, y: 0.35 }));
  for (let i = 0; i < k; i++) {
    if (worth[i]) labels.push({ text: fa(worth[i]), x: lamps[i].x, y: 1.32, h: worth[i] > 99 ? 0.56 : 0.66, bright: !!lamps[i].on });
    if (levers) labels.push({ text: fa(lamps[i].on), x: lamps[i].x, y: -2, h: 0.6, dim: !lamps[i].on });
  }
  const big = screen === 'units' ? UNITS[n.u][1] : screen === 'badge' ? (n.id === null ? '؟' : fa(n.id)) : fa(screen === 'ten' ? n.x : shown(n, screen));
  const low = levers ? -2.6 : -0.95;
  labels.push({ text: big, x: 0, y: 2.8, h: 1.9, bright: true });
  return {
    ...nothing, lamps, levers, w: k * STEP + 0.45, h: 1.75 - low, cy: (1.75 + low) / 2, view: [Math.max(4.4, k * STEP + 0.8), 3.9 - low, (3.7 + low) / 2],
    tint: screen === 'badge' ? light(glow(n.rgb)) : null,
  };
}

const metal = (color, roughness = 0.3) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness, envMapIntensity: 2 });
const paint = (color, roughness = 0.45) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6, clearcoatRoughness: 0.25 });

export class NumStage extends BitsStage {
  constructor(canvas, options) {
    super(canvas, { ...options, planOf: numPlan });
    this.parts = {};
  }

  show(state) {
    this.state = state;
    this.screen = NUM_SCREENS[state.s];
    super.show(state);
    for (const [name, make] of Object.entries({ scale: this.makeScale, fold: this.makeFold, phone: this.makePhones, units: this.makeCubes, color: this.makePixel })) {
      const there = this.screen === name && (name !== 'units' || state.n.u > 1);
      if (there && !this.parts[name]) {
        this.parts[name] = new THREE.Group();
        make.call(this, this.parts[name]);
        this.scene.add(this.parts[name]);
      }
      if (this.parts[name]) this.parts[name].visible = there;
    }
    if (this.screen === 'phone') this.dressPhones();
  }

  frame(dt) {
    if (!this.plan) return;
    const k = this.calm ? 1 : 1 - Math.exp(-7 * Math.min(dt, 0.1));
    if (this.parts[this.screen]?.visible) ({ scale: this.moveScale, fold: this.moveFold, phone: this.movePhones, units: this.moveCubes, color: this.movePixel })[this.screen].call(this, k);
    super.frame(dt);
  }

  /** What a press on this pixel does, or null. */
  pick(x, y) {
    const { n } = this.state;
    if (this.screen === 'phone') {
      const p = this.at(x, y);
      const i = this.phones.findIndex((m) => Math.abs(p.x - m.home) < 0.98 && Math.abs(p.y) < 1.9);
      return i < 0 ? null : { type: 'n.pick', i };
    }
    if (this.screen === 'scale') {
      const p = this.at(x, y);
      const near = this.weights.map((m, i) => [Math.hypot(p.x - m.position.x, p.y - m.position.y - WEIGHTS[i][1] / 2), i]).sort((a, b) => a[0] - b[0])[0];
      return near[0] < 1 ? { type: 'n.flip', i: near[1] } : null;
    }
    const i = this.lampAt(x, y);
    return i < 0 || !(this.plan.levers || this.screen === 'color') || (this.screen === 'grow' && n.w.length + !!n.t <= i) ? null : { type: 'n.flip', i };
  }

  // ---- the scale ----
  makeScale(group) {
    const brass = metal('#d09a45');
    const add = (geo, mat, x, y, z = 0, parent = group) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    };
    add(new THREE.CylinderGeometry(0.13, 0.2, 4.6, 24), brass, 0, 0.05, -0.3);
    add(new THREE.CylinderGeometry(1.1, 1.3, 0.28, 40), paint('#12504f'), 0, -2.3, -0.3);
    add(new THREE.SphereGeometry(0.28, 24, 16), brass, 0, 2.5, -0.3);
    add(new THREE.BoxGeometry(8, 0.2, 1.3), paint('#b0662b'), 0, -3.68, 0);
    this.beam = add(new THREE.BoxGeometry(5.2, 0.2, 0.2), brass, 0, 2.3, 0);
    this.pans = [-1, 1].map((side) => {
      const pan = new THREE.Group();
      add(new THREE.CylinderGeometry(1.95, 1.7, 0.16, 48).scale(1, 1, 0.62), brass, 0, -2.7, 0, pan);
      for (const x of [-1.7, 1.7]) {
        const rope = add(new THREE.CylinderGeometry(0.025, 0.025, Math.hypot(1.7, 2.65), 8), paint('#17233f'), x / 2, -1.33, 0, pan);
        rope.rotation.z = Math.atan2(x, 2.65);
      }
      pan.side = side;
      group.add(pan);
      return pan;
    });
    const melon = new THREE.Group();
    const skin = document.createElement('canvas');
    [skin.width, skin.height] = [512, 256];
    const g = skin.getContext('2d');
    g.fillStyle = '#3f9a3c';
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#17541f';
    g.lineWidth = 17;
    for (let i = 0; i < 11; i++) {
      g.beginPath();
      for (let y = 0; y <= 256; y += 8) g.lineTo(i * 48 + 9 * Math.sin(y / 11 + i), y);
      g.stroke();
    }
    const map = new THREE.CanvasTexture(skin);
    map.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.SphereGeometry(0.85, 40, 28).scale(1.2, 1, 1), new THREE.MeshPhysicalMaterial({ map, roughness: 0.35, clearcoat: 0.6 }), 0, 0.85, 0, melon).rotation.z = 0.3;
    const ball = new THREE.Group();
    add(new THREE.SphereGeometry(0.88, 40, 28), paint('#2b3fae', 0.12), 0, 0.88, 0, ball);
    for (const [x, y] of [[-0.14, 1.3], [0.14, 1.34], [0.02, 1.03]]) add(new THREE.SphereGeometry(0.085, 16, 12), paint('#070b1e'), x, y, 0.77, ball);
    const gift = new THREE.Group();
    add(new THREE.BoxGeometry(1.9, 1.6, 1.3), paint('#d8323f'), 0, 0.8, 0, gift);
    add(new THREE.BoxGeometry(0.34, 1.63, 1.34), paint('#ffe08a'), 0, 0.81, 0, gift);
    add(new THREE.BoxGeometry(1.94, 0.3, 1.34), paint('#ffe08a'), 0, 0.85, 0, gift);
    for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.27, 0.085, 12, 28), paint('#ffe08a'), s * 0.3, 1.83, 0, gift).rotation.z = s * 0.4;
    this.things = [melon, ball, gift];
    group.add(...this.things);
    this.weights = WEIGHTS.map(([r, h], i) => {
      const w = new THREE.Group();
      add(new THREE.CylinderGeometry(r, r, h, 36), metal('#c98d3a', 0.22), 0, h / 2, 0, w);
      add(new THREE.SphereGeometry(r * 0.36, 20, 14), metal('#c98d3a', 0.22), 0, h + r * 0.2, 0, w);
      const face = add(new THREE.PlaneGeometry(r * 3, r * 1.5), new THREE.MeshBasicMaterial({ map: this.picture(fa(1 << i)), transparent: true, color: '#fff3d2', toneMapped: false }), 0, h / 2 - 0.03, r + 0.02, w);
      face.renderOrder = 6;
      w.position.set(home(i).x, home(i).y, 0.3);
      group.add(w);
      return w;
    });
    this.tilt = 0;
  }

  moveScale(k) {
    const { n } = this.state;
    const goal = THINGS[n.g].kg;
    const want = solved(n, 'scale') ? 0 : Math.max(-0.2, Math.min(0.2, (goal - n.v) * 0.045));
    this.tilt += (want - this.tilt) * k * 0.7;
    this.beam.rotation.z = this.tilt;
    for (const pan of this.pans) pan.position.set(pan.side * 2.55 * Math.cos(this.tilt), 2.3 + pan.side * 2.55 * Math.sin(this.tilt), 0);
    this.things.forEach((m, i) => {
      m.visible = i === n.g;
      m.position.set(this.pans[0].position.x, this.pans[0].position.y - 2.62, 0);
    });
    this.weights.forEach((m, i) => {
      const on = (n.v >> i) & 1;
      const to = on ? { x: this.pans[1].position.x + SEAT[i], y: this.pans[1].position.y - 2.62 } : home(i);
      m.position.x += (to.x - m.position.x) * k;
      m.position.y += (to.y - m.position.y) * k;
    });
  }

  // ---- paper, folded again and again: one step up the picture is one fold ----
  makeFold(group) {
    const W = 1024;
    const c = document.createElement('canvas');
    [c.width, c.height] = [W, W];
    const g = c.getContext('2d');
    const y = (h) => 944 - h * 20;
    const sky = g.createLinearGradient(0, W, 0, 0);
    for (const [at, color] of [[0, '#c9f0ff'], [0.4, '#8fd6fb'], [0.62, '#3f8fdc'], [0.74, '#1b3b86'], [1, '#0b1438']]) sky.addColorStop(at, color);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, W);
    g.fillStyle = '#6cc25a';
    g.fillRect(0, 944, W, 80);
    g.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) g.fillRect((i * 379) % W, (i * 83) % 260, 3 + (i % 3), 3 + (i % 3));
    const draw = (h, x, art) => (g.save(), g.translate(x, y(h)), art(), g.restore());
    const ball = (x, py, r, color) => ((g.fillStyle = color), g.beginPath(), g.arc(x, py, r, 0, 7), g.fill());
    const rect = (x, py, w, h, color, r = 0) => ((g.fillStyle = color), g.beginPath(), g.roundRect(x, py, w, h, r), g.fill());
    const cloud = (x, py, s) => [[0, 0, 30], [32, -12, 38], [70, 0, 28]].forEach(([a, b, r]) => ball(x + a * s, py + b * s, r * s, '#ffffffd0'));
    cloud(120, 560, 1);
    cloud(800, 505, 0.9);
    draw(42, 800, () => (ball(0, 0, 66, '#f2efe2'), ball(-22, -14, 13, '#d3cebb'), ball(20, 18, 17, '#d3cebb'), ball(25, -28, 9, '#d3cebb')));
    draw(30, 250, () => (rect(-14, -46, 28, 74, '#fff', 14), rect(-26, 8, 12, 26, '#e8432e', 4), rect(14, 8, 12, 26, '#e8432e', 4), ball(0, -14, 8, '#1f62c4'), rect(-8, 28, 16, 22, '#ffb31a', 8)));
    draw(27, 790, () => (rect(-62, -12, 124, 24, '#fff', 12), rect(-12, -3, 30, 42, '#dbe7f5', 6), rect(-60, -38, 16, 34, '#e8432e', 4)));
    draw(23, 245, () => (rect(-5, 0, 10, 90, '#cfdcf2'), rect(-13, 40, 26, 424, '#9fb6d6'), rect(-28, 200, 56, 264, '#8aa4c8'), rect(-44, 340, 88, 124, '#7792b9')));
    draw(20, 800, () => {
      rect(-50, 0, 100, 400, '#f0a24a', 6);
      for (let i = 0; i < 27; i++) rect(-34 + (i % 3) * 26, 18 + Math.floor(i / 3) * 42, 16, 24, '#fff3c9');
    });
    draw(14, 395, () => (ball(0, 20, 20, '#f2c39a'), rect(-20, 42, 40, 120, '#e8432e', 12), rect(-18, 158, 15, 122, '#17233f', 5), rect(3, 158, 15, 122, '#17233f', 5)));
    draw(10, 655, () => (rect(-24, 0, 48, 200, '#ffffffd9', 8), rect(-24, 70, 48, 130, '#ff9f2e', 8)));
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 8.6), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    sheet.position.z = -0.5;
    const edge = new THREE.Mesh(new THREE.BoxGeometry(8.85, 8.85, 0.2), metal('#d09a45'));
    edge.position.z = -0.62;
    const lines = document.createElement('canvas');
    [lines.width, lines.height] = [64, 64];
    const l = lines.getContext('2d');
    l.fillStyle = '#fffdf4';
    l.fillRect(0, 0, 64, 64);
    l.fillStyle = '#b9b39c';
    for (let i = 0; i < 64; i += 16) l.fillRect(0, i, 64, 3);
    this.pages = new THREE.CanvasTexture(lines);
    this.pages.colorSpace = THREE.SRGBColorSpace;
    this.pages.wrapT = THREE.RepeatWrapping;
    this.paper = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1, 0.5), new THREE.MeshBasicMaterial({ map: this.pages, toneMapped: false }));
    this.tag = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.75), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthTest: false }));
    this.tag.renderOrder = 9;
    this.tags = new Map();
    group.add(edge, sheet, this.paper, this.tag);
    this.high = 0;
  }

  /** «۸۳۹ متر» on a small sign. */
  sign(text) {
    const ready = document.fonts.check('400 60px Lalezar', '۰۱۲');
    const key = `${text}${ready}`;
    if (!this.tags.has(key)) {
      const c = document.createElement('canvas');
      [c.width, c.height] = [768, 192];
      const g = c.getContext('2d');
      g.font = '400 104px Lalezar, Vazirmatn';
      g.textAlign = 'center';
      g.direction = 'rtl';
      const w = Math.min(740, g.measureText(text).width + 70);
      g.fillStyle = '#ffd36a';
      g.beginPath();
      g.roundRect(384 - w / 2, 16, w, 160, 46);
      g.fill();
      g.fillStyle = '#17233f';
      g.fillText(text, 384, 133, 690);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      this.tags.set(key, map);
    }
    return this.tags.get(key);
  }

  moveFold(k) {
    const { h } = this.state.n;
    this.high += (h - this.high) * k * 0.6;
    const tall = 0.06 + (this.high * 20 * 8.6) / 1024;
    const ground = -4.3 + (80 * 8.6) / 1024;
    this.paper.scale.y = tall;
    this.paper.position.set(0.1, ground + tall / 2, 0);
    this.pages.repeat.y = Math.max(0.25, tall * 2.2);
    this.tag.material.map = this.sign(height(h));
    this.tag.position.set(0.1, -3.97, 0.5); // on the grass, so that it hides nothing
  }

  // ---- the shop ----
  makePhones(group) {
    this.phones = [0, 1, 2, 3].map((i) => {
      const m = new THREE.Group();
      const shape = new THREE.Shape();
      const [w, h, r] = [0.84, 1.66, 0.24];
      shape.moveTo(-w + r, -h).lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h).lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r).lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h);
      const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), paint(['#1f62c4', '#0f8f7c', '#c8321a', '#6b3ac4'][i], 0.25));
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.1), new THREE.MeshBasicMaterial({ toneMapped: false }));
      screen.position.z = 0.185;
      m.add(body, screen);
      m.home = (i - 1.5) * 2.08;
      m.position.set(m.home, 0, 0);
      m.screen = screen;
      group.add(m);
      return m;
    });
  }

  dressPhones() {
    const { n } = this.state;
    const ready = document.fonts.check('400 60px Lalezar', '۰۱۲');
    const key = `${n.g} ${n.hit} ${ready}`;
    if (this.dressed === key) return;
    this.dressed = key;
    this.phones.forEach((m, i) => {
      const bad = n.hit === i && caught(n);
      const c = document.createElement('canvas');
      [c.width, c.height] = [300, 620];
      const g = c.getContext('2d');
      g.fillStyle = bad ? '#ffd9d2' : n.hit === i ? '#d5f5dc' : '#f4f8ff';
      g.beginPath();
      g.roundRect(0, 0, 300, 620, 36);
      g.fill();
      g.textAlign = 'center';
      g.direction = 'rtl';
      g.fillStyle = bad ? '#b02a10' : '#17233f';
      g.font = `400 ${SHELF[n.g][i] > 999 ? 128 : 150}px Lalezar, Vazirmatn`;
      g.fillText(fa(SHELF[n.g][i]).replace('٬', ''), 150, 330, 280);
      g.font = '400 74px Lalezar, Vazirmatn';
      g.fillText(bad ? 'قلابی!' : n.hit === i ? 'واقعی' : 'گیگ', 150, 430, 280);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      m.screen.material.map?.dispose();
      m.screen.material.map = map;
      m.screen.material.transparent = true;
      m.screen.material.needsUpdate = true;
    });
  }

  movePhones(k) {
    const { n } = this.state;
    if (this.fontReady !== this.fontSeen) (this.fontSeen = this.fontReady), this.dressPhones();
    this.phones.forEach((m, i) => {
      const fallen = caught(n) && i === fakeOf(n.g);
      const up = n.hit === i && !fallen;
      m.rotation.z += ((fallen ? -0.3 : 0) - m.rotation.z) * k;
      m.position.y += ((fallen ? -0.45 : up ? 0.3 : 0) - m.position.y) * k;
    });
  }

  // ---- one cube is a thousand of the cubes before ----
  makeCubes(group) {
    group.rotation.set(0.5, -0.62, 0);
    group.position.set(0, -0.35, 1.6);
    this.thousand = new THREE.InstancedMesh(new THREE.BoxGeometry(0.088, 0.088, 0.088), new THREE.MeshStandardMaterial({ roughness: 0.5 }), 1000);
    this.thousand.frustumCulled = false;
    const o = new THREE.Object3D();
    for (let i = 0; i < 1000; i++) {
      o.position.set((i % 10) * 0.1 - 0.45, (Math.floor(i / 10) % 10) * 0.1 - 0.45, Math.floor(i / 100) * 0.1 - 0.45);
      o.updateMatrix();
      this.thousand.setMatrixAt(i, o.matrix);
      this.thousand.setColorAt(i, new THREE.Color(i === 999 ? '#d8321a' : ['#1f6fd0', '#2a7bdc', '#3585e4'][(i * 7) % 3]));
    }
    group.add(this.thousand);
    this.zoom = 1;
  }

  moveCubes(k) {
    const { u } = this.state.n;
    this.zoom += (u - this.zoom) * k * 0.45;
    const gone = this.zoom < u ? Math.min(1, u - this.zoom) : 0; // 1: only the small red one is to be seen, 0: all thousand
    const size = 10 ** gone;
    this.thousand.scale.setScalar(3.7 * size);
    this.thousand.position.setScalar((-0.45 * 3.7 * size * (size - 1)) / 9);
  }

  // ---- one dot of a screen, very big ----
  makePixel(group) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(8.9, 2.95, 0.2), metal('#d09a45'));
    frame.position.set(0, 2.1, -0.5);
    this.dot = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.65), new THREE.MeshBasicMaterial({ toneMapped: false }));
    this.dot.position.set(0, 2.1, -0.38);
    this.dot.material.color.copy(light(this.state.n.rgb));
    group.add(frame, this.dot);
  }

  movePixel(k) {
    this.dot.material.color.lerp(light(this.state.n.rgb), Math.min(1, k * 1.6));
  }
}
