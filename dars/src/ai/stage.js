// A cork wall full of real drawings, a small robot on the shelf, and a little
// football pitch for the lesson about prizes.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { wood, glowTexture } from '../stage/textures.js';
import { fa } from '../util.js';
import { MINE, EXAM, PILE, AMOUNTS, PRIZE_AT, SIDE, kindOf, brain, heaps, kicks, prizeFor } from './mind.js';
import { AI_SCREENS, KINDS, RULES, labelsOf, nameOf, isEmpty } from './state.js';
import { poster, back, strip, sheet, pen, cork } from './art.js';
import { Robot } from './robot.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CARDS = [...new Set([...MINE, ...EXAM, ...PILE])];
const GRID = 10;
const COUNT = CARDS.length;
const PINS = { none: '#e8c35a', good: '#3aa35c', bad: '#d8412c' };
export const HEAPS = ['#e8a13a', '#3f9fd6', '#d9568a', '#6fb04a'];
const POSTERS = [['table', 'گربه!'], ['grandpa', 'گربه!'], ['bat', 'گربه!'], ['fox', 'گربه!'], ['loaf', 'گربه نیست!']];
const RULE_TEXT = ['چهار تا پا داره', 'سبیل داره', 'گوشِ تیز داره', 'پا + سبیل + گوش', 'پا + سبیل + گوش'];
const PAPER = { x: 0.95, y: 0.5, size: 6.5 }; // the big sheet for drawing
const GOAL = { z: -4, w: 4 }; // the knob at 1 = 4 units to the side

/** The same "chance" every time, for untidy piles. */
const mess = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

/** Three or four columns under their headings. */
function columns(lists, { top = 3.25, width = 10.2, middle = 0.1, low = -1.9 } = {}) {
  const wide = width / lists.length;
  const place = new Map();
  lists.forEach((list, c) => {
    let n = 3;
    while ((Math.ceil(list.length / n) * (wide - 0.3)) / n > top - low + 0.4 && n < 9) n++;
    const cell = Math.min(1.02, (wide - 0.3) / n);
    const x = middle + ((lists.length - 1) / 2 - c) * wide;
    list.forEach((key, i) => place.set(key, { x: x + ((i % n) - (n - 1) / 2) * cell, y: top - cell / 2 - Math.floor(i / n) * cell, s: cell * 0.93 }));
  });
  return { place, x: lists.map((_, c) => middle + ((lists.length - 1) / 2 - c) * wide) };
}

/** Where everything belongs right now. */
export function plan(state) {
  const { a } = state;
  const screen = AI_SCREENS[state.s];
  const cards = new Map(); // drawing -> {x, y, s, r, pin, tint}
  const posters = [];
  const strips = [];
  let mood = 'calm';
  if (screen === 'rule') {
    const last = a.k >= RULES;
    POSTERS.forEach((_, i) => {
      if (i > a.k) return;
      if (last) posters.push({ i, x: -4.1 + i * 2.1, y: 2.0, s: 0.4, open: 1, r: mess(i, 1) * 0.06 });
      else if (i === a.k) posters.push({ i, x: 0.95, y: -0.25, s: 1, open: a.open ? 1 : 0, r: a.open ? 0.025 : 0 });
      else posters.push({ i, x: -4.35, y: 3.35 - i * 1.3, s: 0.215, open: 1, r: mess(i, 1) * 0.08 });
    });
    strips.push({ text: last ? 'این‌ها گربه‌ان. خودت پیدا کن چرا!' : `گربه: ${RULE_TEXT[a.k]}`, x: last ? 0.1 : 0.95, y: 4.1, w: last ? 8.4 : 6 });
    if (last) EXAM.filter((id) => kindOf(id) === 0).slice(0, 18).forEach((id, i) => cards.set(id, { x: -2.55 + (i % 6) * 1.42, y: 0.15 - Math.floor(i / 6) * 1.42, s: 1.28, r: mess(i, 2) * 0.09 }));
    mood = last ? 'wow' : a.open ? (a.k === 4 ? 'sad' : 'happy') : 'think';
  } else if (screen === 'teach') {
    if (a.n < 0) {
      const all = a.lab.length === MINE.length;
      const lists = KINDS.map((_, k) => MINE.filter((_, i) => a.lab[i] === k));
      if (all) {
        const { place, x } = columns(lists, { top: 2.2 });
        place.forEach((p, id) => cards.set(id, { ...p, r: mess(id, 1) * 0.06 }));
        x.forEach((q, k) => strips.push({ text: KINDS[k], x: q, y: 3.2, w: 2.6 }));
      } else {
        const x = [4.05, 1.15, -1.75];
        lists.forEach((list, k) => {
          strips.push({ text: KINDS[k], x: x[k], y: -3.05, w: 2.4 });
          list.forEach((id, i) => cards.set(id, { x: x[k] + (i - (list.length - 1) / 2) * Math.min(1.1, 2.6 / list.length), y: -2, s: 1.02, r: mess(id, 1) * 0.08, l: i }));
        });
        MINE.forEach((id, i) => {
          if (i === a.lab.length) cards.set(id, { x: 1.15, y: 1.6, s: 5, r: 0 });
          else if (i > a.lab.length) cards.set(id, { x: -4.3 + mess(i, 5) * 0.1, y: 2.9 - (i - a.lab.length) * 0.12, s: 1.7, r: mess(i, 4) * 0.14, l: 9 - i });
        });
      }
      mood = all ? 'happy' : 'think';
    } else {
      const { answers, right } = brain(AMOUNTS[a.n], labelsOf(a), a.prank);
      const lists = KINDS.map((_, k) => EXAM.filter((_, i) => answers[i] === k));
      const { place, x } = columns(lists);
      EXAM.forEach((id, i) => {
        const ok = answers[i] === kindOf(id);
        cards.set(id, { ...place.get(id), r: mess(i, 1) * 0.03, pin: ok ? 'good' : 'bad', tint: ok ? null : '#ff9f8c' });
      });
      x.forEach((q, k) => strips.push({ text: `می‌گه ${KINDS[k]}`, x: q, y: 4.05, w: 3 }));
      mood = a.prank ? 'happy' : right < 30 ? 'sad' : right < 50 ? 'think' : 'happy';
    }
  } else if (screen === 'alone') {
    if (a.w < 0) PILE.forEach((id, i) => cards.set(id, { x: 0.7 + mess(i, 1) * 3.7, y: 0.6 + mess(i, 2) * 2.9, s: 1.45, r: mess(i, 3) * 0.7, l: i % 6 }));
    else {
      const h = heaps(a.c, a.w);
      if (a.w > 0 && h.done) {
        const { place, x } = columns(Array.from({ length: a.c }, (_, k) => PILE.filter((_, i) => h.owner[i] === k)), { top: 2.9 });
        PILE.forEach((id, i) => cards.set(id, { ...place.get(id), r: mess(i, 1) * 0.05, pin: HEAPS[h.owner[i]] }));
        x.forEach((q, k) => strips.push({ text: a.call[k] ? KINDS[a.call[k] - 1] : `دسته‌ی ${fa(k + 1)}؟`, x: q, y: 3.75, w: 10 / a.c - 0.5, paper: HEAPS[k] }));
      } else {
        const at = ([x, y]) => ({ x: 1.2 + (x - 0.1) * 4.5, y: 0.6 + (y - 0.05) * 3.9 });
        PILE.forEach((id, i) => cards.set(id, { ...at(h.points[i]), s: 0.95, r: 0, l: i % 5, pin: a.w > 0 ? HEAPS[h.owner[i]] : undefined }));
        strips.push({ text: 'پهن', x: 4.5, y: -3.0, w: 1.5 }, { text: 'باریک', x: -1.7, y: -3.0, w: 1.7 }, { text: 'خطِ زیاد', x: -4.2, y: 4.0, w: 2.1 }, { text: 'خطِ کم', x: -4.45, y: -0.6, w: 1.6 });
        if (a.w > 0) return { screen, cards, posters, strips, magnets: h.magnets.map(at), mood: 'think' };
      }
    }
    mood = a.w > 0 ? 'happy' : a.w < 0 ? 'wow' : 'think';
  } else if (screen === 'draw') {
    mood = a.end ? 'happy' : isEmpty(a.ink) ? 'calm' : 'think';
    if (a.end) {
      ['با نظارت: یکی اسم‌ها رو می‌گه', 'بدون نظارت: خودش دسته می‌کنه', 'با جایزه: امتحان می‌کنه و امتیاز می‌گیره'].forEach((text, i) => strips.push({ text, x: 0.5, y: 3.2 - i * 1.75, w: 9, paper: HEAPS[i] }));
    }
  }
  return { screen, cards, posters, strips, magnets: [], mood };
}

export class AiStage {
  constructor(canvas, { small = false, calm = false, onChange = () => {} } = {}) {
    Object.assign(this, { canvas, calm, onChange, small });
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small; // the preview has less to do
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    this.region = { w: 1, h: 1 };
    this.time = 0;
    this.landed = 0;
    this.wet = new Map(); // dots drawn here that the others do not know yet
    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#0d2322');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.42;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    const lamp = new THREE.SpotLight('#ffdca8', 900, 0, 0.62, 0.75, 2);
    lamp.position.set(-5, 11, 13);
    lamp.target.position.set(0.4, 0.2, -1);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.02;
    Object.assign(lamp.shadow.camera, { near: 5, far: 40 });
    scene.add(lamp, lamp.target);
    this.key = lamp;
    const cold = new THREE.DirectionalLight('#7fc7ff', 0.5);
    cold.position.set(8, 4, 6);
    scene.add(cold);

    this.wall = new THREE.Group();
    this.pitch = new THREE.Group();
    scene.add(this.wall, this.pitch);
    this.buildWall();
    this.buildPitch();
    this.robot = new Robot();
    scene.add(this.robot);
    this.fontReady = false;
    document.fonts.load('400 60px Lalezar', 'گربه').then(() => this.plan && this.show(this.state), () => {});
    this.resize();
  }

  mesh(geo, mat, parent, { shadow = true } = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // ---- the wall ----
  buildWall() {
    const { wall } = this;
    const plaster = this.mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#1d4a47', roughness: 0.95 }), wall);
    plaster.position.z = -0.5;
    const board = cork();
    board.repeat.set(2.4, 1.8);
    this.mesh(new THREE.BoxGeometry(11, 8.6, 0.3), new THREE.MeshStandardMaterial({ map: board, roughness: 0.95, bumpMap: board, bumpScale: 2 }), wall).position.set(0.1, 0.6, -0.3);
    const grain = wood('#7a4f2e', '#3f2413', 1024, 128, 4);
    const oak = new THREE.MeshStandardMaterial({ map: grain, roughness: 0.55 });
    for (const [w, h, x, y] of [[11.7, 0.36, 0.1, 5.05], [11.7, 0.36, 0.1, -3.85], [0.36, 9.26, -5.56, 0.6], [0.36, 9.26, 5.76, 0.6]]) this.mesh(new THREE.BoxGeometry(w, h, 0.5), oak, wall).position.set(x, y, -0.2);
    this.mesh(new THREE.BoxGeometry(14, 0.28, 2.6), oak, wall).position.set(0.1, -4.14, 0.95);

    // small cards: one mesh for all drawings
    const geo = new THREE.PlaneGeometry(1, 1, 6, 6);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * (Math.max(0, -p.getY(i)) ** 2) * 2.4 + 0.02 * Math.abs(p.getX(i)));
    geo.computeVertexNormals();
    geo.setAttribute('cell', new THREE.InstancedBufferAttribute(new Float32Array(CARDS.flatMap((_, i) => [i % GRID, GRID - 1 - Math.floor(i / GRID)])), 2));
    const paper = new THREE.MeshStandardMaterial({ map: sheet(CARDS, GRID, this.small ? 72 : 128), roughness: 0.85, side: THREE.DoubleSide });
    paper.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cell;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = (vMapUv + cell) / ${GRID}.0;`);
    };
    const many = (g, m) => {
      const mesh = new THREE.InstancedMesh(g, m, COUNT);
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 3).fill(1), 3);
      wall.add(mesh);
      return mesh;
    };
    this.cards = many(geo, paper);
    this.pins = many(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 1 }));
    this.now = CARDS.map((_, i) => ({ x: mess(i, 7) * 6, y: 7, s: 0, r: 0, l: 0, c: new THREE.Color('#fff'), p: new THREE.Color(PINS.none) }));

    // big cards of the rules
    const shape = new THREE.BoxGeometry(4.7, 5.58, 0.05);
    const hidden = new THREE.MeshStandardMaterial({ map: back(), roughness: 0.7 });
    const edge = new THREE.MeshStandardMaterial({ color: '#efe6d2' });
    this.posters = POSTERS.map(() => {
      const m = this.mesh(shape, [edge, edge, edge, edge, new THREE.MeshStandardMaterial({ roughness: 0.75 }), hidden], wall);
      m.visible = false;
      m.now = null;
      return m;
    });
    this.strips = [];
    this.magnets = HEAPS.map((c) => {
      const m = this.mesh(new THREE.TorusGeometry(0.72, 0.075, 14, 60), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 1, emissive: c, emissiveIntensity: 0.25 }), wall);
      m.visible = false;
      return m;
    });

    this.sheetCanvas = Object.assign(document.createElement('canvas'), { width: 560, height: 560 });
    this.sheetMap = new THREE.CanvasTexture(this.sheetCanvas);
    this.sheetMap.colorSpace = THREE.SRGBColorSpace;
    this.paper = this.mesh(new THREE.BoxGeometry(PAPER.size, PAPER.size, 0.06), [edge, edge, edge, edge, new THREE.MeshStandardMaterial({ map: this.sheetMap, roughness: 0.8 }), edge], wall);
    this.paper.position.set(PAPER.x, PAPER.y, -0.08);
    this.tape = [-1, 1].map((m) => {
      const t = this.mesh(new THREE.PlaneGeometry(1.3, 0.42), new THREE.MeshStandardMaterial({ color: '#f3c768', transparent: true, opacity: 0.82, roughness: 0.6 }), wall, { shadow: false });
      t.position.set(PAPER.x + m * (PAPER.size / 2 - 0.25), PAPER.y + PAPER.size / 2 - 0.2, 0);
      t.rotation.z = -m * 0.75;
      return t;
    });
  }

  // ---- the pitch ----
  buildPitch() {
    const { pitch } = this;
    const g = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
    const c = g.getContext('2d');
    for (let i = 0; i < 8; i++) (c.fillStyle = i % 2 ? '#2f7a43' : '#286c3a'), c.fillRect(0, i * 128, 1024, 128);
    for (let i = 0; i < 26000; i++) (c.fillStyle = i % 2 ? '#3a8c4f55' : '#1d552c55'), c.fillRect(((mess(i, 1) + 1) / 2) * 1024, ((mess(i, 2) + 1) / 2) * 1024, 2, 5);
    const lawn = new THREE.CanvasTexture(g);
    lawn.colorSpace = THREE.SRGBColorSpace;
    lawn.anisotropy = 8;
    const ground = this.mesh(new THREE.PlaneGeometry(26, 22), new THREE.MeshStandardMaterial({ map: lawn, roughness: 1 }), pitch);
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = 0;
    const white = new THREE.MeshPhysicalMaterial({ color: '#f5f3ec', roughness: 0.35, clearcoat: 0.6 });
    const chalk = new THREE.MeshStandardMaterial({ color: '#e9f3ea', roughness: 1 });
    const line = this.mesh(new THREE.PlaneGeometry(20, 0.13), chalk, pitch, { shadow: false });
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.012, GOAL.z);
    const spot = this.mesh(new THREE.CircleGeometry(0.2, 30), chalk, pitch, { shadow: false });
    spot.rotation.x = -Math.PI / 2;
    spot.position.set(0, 0.012, 2.6);
    for (const x of [-4.7, 4.7]) this.mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.5, 24), white, pitch).position.set(x, 1.75, GOAL.z);
    this.mesh(new THREE.CylinderGeometry(0.12, 0.12, 9.64, 24).rotateZ(Math.PI / 2), white, pitch).position.set(0, 3.5, GOAL.z);
    const net = [];
    for (let x = -4.7; x <= 4.71; x += 0.47) net.push(V(x, 0, GOAL.z - 1.6), V(x, 3.4, GOAL.z - 0.5));
    for (let i = 0; i <= 8; i++) net.push(V(-4.7, (i / 8) * 3.4, GOAL.z - 1.6 + (i / 8) * 1.1), V(4.7, (i / 8) * 3.4, GOAL.z - 1.6 + (i / 8) * 1.1));
    pitch.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(net), new THREE.LineBasicMaterial({ color: '#dfeee6', transparent: true, opacity: 0.45 })));

    // the prize
    const points = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 0.3 : 0.68;
      const t = (i / 10) * Math.PI * 2 + Math.PI / 2;
      return new THREE.Vector2(Math.cos(t) * r, Math.sin(t) * r);
    });
    this.star = this.mesh(new THREE.ExtrudeGeometry(new THREE.Shape(points), { depth: 0.14, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), new THREE.MeshPhysicalMaterial({ color: '#ffc53d', metalness: 0.5, roughness: 0.25, clearcoat: 1, emissive: '#ff9d00', emissiveIntensity: 0.5 }), pitch);
    this.glow = this.mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: glowTexture(), color: '#ffb52e', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }), pitch, { shadow: false });

    // the curtain
    const cloth = new THREE.PlaneGeometry(9.3, 3.36, 120, 4);
    const p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6.4) * 0.09 + Math.sin(p.getX(i) * 2.3) * 0.05);
    cloth.translate(0, -1.68, 0);
    cloth.computeVertexNormals();
    this.curtain = this.mesh(cloth, new THREE.MeshPhysicalMaterial({ color: '#a8242c', roughness: 0.75, sheen: 1, sheenColor: '#ff8a8a', side: THREE.DoubleSide }), pitch);
    this.curtain.position.set(0, 3.42, GOAL.z + 0.2);
    this.drop = 1;

    const skin = Object.assign(document.createElement('canvas'), { width: 512, height: 256 });
    const s = skin.getContext('2d');
    s.fillStyle = '#fbfaf5';
    s.fillRect(0, 0, 512, 256);
    s.fillStyle = '#20262b';
    for (const [x, y] of [[0, 128], [512, 128], [102, 70], [205, 186], [307, 70], [410, 186], [205, 20], [410, 20], [102, 240], [307, 240]]) {
      s.beginPath();
      for (let i = 0; i < 5; i++) s.lineTo(x + Math.cos(i * 1.2566 - 1.57) * 34, y + Math.sin(i * 1.2566 - 1.57) * 30);
      s.fill();
    }
    this.ball = this.mesh(new THREE.SphereGeometry(0.36, 40, 28), new THREE.MeshPhysicalMaterial({ map: new THREE.CanvasTexture(skin), roughness: 0.4, clearcoat: 0.6 }), pitch);
    this.ball.material.map.colorSpace = THREE.SRGBColorSpace;
    this.arrow = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: '#ffc04d', emissive: '#ff9d00', emissiveIntensity: 0.35 });
    const shaft = this.mesh(new THREE.PlaneGeometry(0.2, 1.5).rotateX(-Math.PI / 2), gold, this.arrow, { shadow: false });
    shaft.position.z = -1.35;
    this.mesh(new THREE.CircleGeometry(0.38, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), gold, this.arrow, { shadow: false }).position.z = -2.25;
    this.arrow.position.set(0, 0.02, 2.6);
    pitch.add(this.arrow);
    this.marks = [];
    this.fly = null;
    this.aim = 0;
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
    const old = this.plan;
    this.state = state;
    const p = (this.plan = plan(state));
    this.first = old?.screen !== p.screen;
    const { a } = state;
    const prize = p.screen === 'prize';
    this.wall.visible = !prize;
    this.pitch.visible = prize;
    const ready = document.fonts.check('400 60px Lalezar', 'گربه');
    if (ready !== this.fontReady) {
      this.fontReady = ready;
      for (const m of this.posters) m.material[4].map = null;
      this.robot.title = undefined;
      for (const s of this.strips) s.key = '';
    }
    this.robot.call(nameOf(a));
    if (!prize) {
      this.robot.feel(p.mood);
      this.robot.position.set(-4.55, -4, 1.15);
      this.robot.rotation.y = 0.3;
      this.robot.scale.setScalar(0.98);
    } else {
      this.robot.position.set(-1.75, 0, 3.1);
      this.robot.rotation.y = 0.75;
      this.robot.scale.setScalar(1);
      this.penalties(a);
    }
    this.pin(p.strips);
    this.paper.visible = p.screen === 'draw' && !a.end;
    this.tape.forEach((t) => (t.visible = this.paper.visible));
    if (this.paper.visible) this.paint();
    this.magnets.forEach((m, k) => {
      const goal = p.magnets[k];
      if (goal && !m.visible) m.position.set(goal.x, goal.y, 0.25);
      m.visible = !!goal;
      m.goal = goal;
    });
  }

  pin(strips) {
    strips.forEach((s, i) => {
      const h = Math.min(0.92, s.w * 0.42);
      let m = this.strips[i];
      if (!m) {
        m = this.strips[i] = this.mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, alphaTest: 0.4 }), this.wall);
      }
      const key = `${s.text}|${s.w}|${s.paper}`;
      if (m.key !== key) {
        m.key = key;
        m.material.map?.dispose();
        m.material.map = strip(s.text, { w: Math.round((s.w / h) * 128), size: 84, paper: s.paper ?? '#fbf6ea' });
        m.material.needsUpdate = true;
      }
      m.visible = true;
      m.scale.set(s.w, h, 1);
      m.position.set(s.x, s.y, 0.06);
      m.rotation.z = mess(i, 9) * 0.012;
    });
    this.strips.slice(strips.length).forEach((m) => (m.visible = false));
  }

  // ---- drawing ----
  /** The dot of the big sheet under a pixel, or -1. */
  dotUnder(x, y) {
    if (!this.paper.visible) return -1;
    const p = this.at(x, y);
    const i = Math.floor(((p.x - PAPER.x) / PAPER.size + 0.5) * SIDE);
    const j = Math.floor((0.5 - (p.y - PAPER.y) / PAPER.size) * SIDE);
    return i < 0 || j < 0 || i >= SIDE - 1 || j >= SIDE - 1 ? -1 : j * SIDE + i;
  }

  /** Shows new dots at once, before the answer from the teacher's window is here. */
  wetInk(dots) {
    for (const i of dots) this.wet.set(i, this.time + 3);
    this.paint();
  }

  paint() {
    const rows = [...this.state.a.ink];
    for (const [i, until] of this.wet) {
      const bit = 1 << (SIDE - 1 - (i % SIDE));
      const y = Math.floor(i / SIDE);
      if (this.state.a.ink[y] & bit || until < this.time) this.wet.delete(i);
      else rows[y] |= bit;
    }
    const key = rows.join();
    if (key === this.painted) return;
    this.painted = key;
    const g = this.sheetCanvas.getContext('2d');
    g.fillStyle = '#fbf6ea';
    g.fillRect(0, 0, 560, 560);
    g.strokeStyle = '#d9e4e2';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 1; i < SIDE; i++) (g.moveTo(i * 20, 0), g.lineTo(i * 20, 560), g.moveTo(0, i * 20), g.lineTo(560, i * 20));
    g.stroke();
    pen(g, rows, 0, 0, 560);
    this.sheetMap.needsUpdate = true;
  }

  // ---- penalties ----
  penalties(a) {
    const bot = a.bot > 0;
    const all = bot ? kicks(a.size, a.bot, a.round) : a.mine.map((x) => ({ x: x / 5, prize: prizeFor(x / 5, a.round) }));
    const series = `${bot ? a.size : 'me'} ${a.round}`;
    if (series !== this.series || all.length < this.landed || this.first) {
      this.series = series;
      this.fly = null;
      this.landed = this.first ? all.length : 0;
    }
    this.shots = all;
    this.star.position.set(PRIZE_AT[a.round % 4] * GOAL.w, 1.6, GOAL.z - 0.15);
    this.glow.position.copy(this.star.position).add(V(0, 0, 0.3));
    this.marked = -1;
    if (this.landed === all.length) this.rate();
  }

  /** The robot's face after a kick. */
  rate() {
    const last = this.shots[this.landed - 1];
    this.robot.feel(!last ? 'calm' : last.prize === 100 ? 'happy' : last.prize < 45 ? 'sad' : 'think');
  }

  playPitch(dt, k) {
    const { a } = this.state;
    if (!this.fly && this.landed < this.shots.length) {
      this.fly = { t: 0, speed: this.shots.length - this.landed > 2 ? 4.5 : 1.35 };
      this.robot.kick();
    }
    const next = this.shots[Math.min(this.landed, this.shots.length - 1)];
    const aim = this.state.a.bot || this.fly ? next?.x ?? 0 : a.aim / 5;
    this.aim += (aim - this.aim) * k;
    this.arrow.rotation.y = -Math.atan2(this.aim * GOAL.w, 2.6 - GOAL.z);
    const { ball } = this;
    if (this.fly) {
      this.fly.t += dt * this.fly.speed;
      const t = Math.min(1, this.fly.t);
      const shot = this.shots[this.landed];
      ball.position.set(shot.x * GOAL.w * t, 0.36 + 1.24 * t + Math.sin(t * Math.PI) * 0.7, 2.6 + (GOAL.z - 2.6) * t);
      ball.rotation.x -= dt * 14;
      if (this.fly.t >= 1) {
        this.fly = null;
        this.landed++;
        this.rate();
        this.onChange();
      }
    } else ball.position.lerp(V(0, 0.36, 2.6), this.landed ? k * 0.6 : 1);
    this.arrow.visible = !this.fly;
    if (this.marked !== this.landed) {
      this.marked = this.landed;
      const from = Math.max(0, this.landed - 14);
      const list = this.shots.slice(from, this.landed);
      list.forEach((shot, i) => {
        const m = (this.marks[i] ??= this.mesh(new THREE.PlaneGeometry(1, 0.72), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), this.pitch, { shadow: false }));
        const newest = i === list.length - 1;
        if (m.text !== shot.prize) {
          m.text = shot.prize;
          m.material.map?.dispose();
          m.material.map = strip(fa(shot.prize), { w: 178, h: 128, size: 104, paper: shot.prize === 100 ? '#ffc04d' : shot.prize > 60 ? '#fbf6ea' : '#d5d9d2' });
          m.material.needsUpdate = true;
        }
        m.visible = true;
        m.material.opacity = newest ? 1 : 0.72;
        m.scale.setScalar(newest ? 1.5 : 0.95);
        m.renderOrder = newest ? 9 : 5;
        m.position.set(shot.x * GOAL.w, newest ? 2.35 : 0.5 + ((from + i) % 3) * 0.5, GOAL.z + 0.5 + i * 0.01);
      });
      this.marks.slice(list.length).forEach((m) => (m.visible = false));
    }
    this.drop += ((a.shut ? 1 : 0.1) - this.drop) * k * 0.7;
    this.curtain.scale.y = this.drop;
    this.star.visible = this.glow.visible = this.drop < 0.97 || !a.shut; // no light through the cloth
    this.star.rotation.y = Math.sin(this.time * 1.3) * 0.4;
    this.glow.material.opacity = 0.45 + 0.12 * Math.sin(this.time * 3);
  }

  frame(dt) {
    const { plan: p } = this;
    if (!p) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const k = this.calm ? 1 : 1 - Math.exp(-6 * dt);
    if (p.screen === 'prize') this.playPitch(dt, k);
    else this.moveCards(k);
    if (this.wet.size && this.paper.visible) this.paint();
    this.robot.frame(dt, this.calm);
    this.look(k);
    this.renderer.render(this.scene, this.camera);
  }

  moveCards(k) {
    const { plan: p } = this;
    const o = (this.dummy ??= new THREE.Object3D());
    const c = (this.color ??= new THREE.Color());
    CARDS.forEach((id, i) => {
      const goal = p.cards.get(id);
      const n = this.now[i];
      const pace = Math.min(1, k * (0.65 + 0.7 * ((i * 37) % 10) / 10));
      if (goal) {
        if (n.s < 0.01) Object.assign(n, { x: goal.x + mess(i, 3) * 2, y: goal.y + 3 });
        const far = Math.hypot(goal.x - n.x, goal.y - n.y);
        for (const key of ['x', 'y', 's']) n[key] += (goal[key] - n[key]) * pace;
        n.r += ((goal.r ?? 0) - n.r) * pace;
        n.l = 0.04 + (goal.l ?? 0) * 0.012 + Math.min(0.9, far * 0.35);
        n.c.lerp(c.set(goal.tint ?? '#ffffff'), pace);
        n.p.lerp(c.set(PINS[goal.pin] ?? goal.pin ?? PINS.none), pace);
      } else n.s *= 1 - pace;
      if (n.s < 0.004) n.s = 0;
      o.position.set(n.x, n.y, n.l);
      o.rotation.set(0, 0, n.r);
      o.scale.setScalar(Math.max(n.s, 1e-4));
      o.updateMatrix();
      this.cards.setMatrixAt(i, o.matrix);
      this.cards.setColorAt(i, n.c);
      const up = n.s * 0.42;
      o.position.set(n.x - Math.sin(n.r) * up, n.y + Math.cos(n.r) * up, n.l + 0.05);
      o.scale.setScalar(Math.max(1e-4, n.s ? 0.55 + n.s * 0.35 : 0));
      o.updateMatrix();
      this.pins.setMatrixAt(i, o.matrix);
      this.pins.setColorAt(i, n.p);
    });
    for (const m of [this.cards, this.pins]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    this.posters.forEach((m, i) => {
      const goal = p.posters.find((x) => x.i === i);
      m.visible = !!goal;
      if (!goal) return (m.now = null);
      if (!m.material[4].map) {
        m.material[4].map = poster(...POSTERS[i]);
        m.material[4].needsUpdate = true;
      }
      m.now ??= { x: goal.x + 7, y: goal.y, s: goal.s, r: 0, open: goal.open };
      for (const key of ['x', 'y', 's', 'r', 'open']) m.now[key] += (goal[key] - m.now[key]) * k;
      const turn = (1 - m.now.open) * Math.PI;
      m.position.set(m.now.x, m.now.y, 0.04 + Math.sin(turn) * 2.4 * m.now.s + (i === this.state.a.k ? 0.06 : 0));
      m.rotation.set(0, turn, m.now.r);
      m.scale.setScalar(m.now.s);
    });
    this.magnets.forEach((m) => {
      if (!m.goal) return;
      m.position.x += (m.goal.x - m.position.x) * k * 0.6;
      m.position.y += (m.goal.y - m.position.y) * k * 0.6;
    });
  }

  look(k) {
    const prize = this.plan.screen === 'prize';
    const [w, h] = prize ? [11.4, 7.4] : [11.9, 10.1];
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(h / 2 / tan, w / 2 / tan / this.camera.aspect);
    const sway = this.calm ? 0 : 1;
    const center = prize ? V(0, 1.35, GOAL.z + 1) : V(0.1, 0.2, 0);
    const d = prize ? V(0.05 * Math.sin(this.time * 0.3) * sway, 0.3, 1) : V(0.035 * Math.sin(this.time * 0.32) * sway, 0.02 + 0.015 * Math.sin(this.time * 0.23) * sway, 1);
    this.camera.position.copy(d.normalize()).multiplyScalar(far).add(center);
    this.camera.lookAt(center);
    this.key.intensity = prize ? 1300 : 950;
  }

  at(x, y) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return ray.ray.intersectPlane(new THREE.Plane(V(0, 0, 1), 0), V(0, 0, 0)) ?? V(0, 0, 0);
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
