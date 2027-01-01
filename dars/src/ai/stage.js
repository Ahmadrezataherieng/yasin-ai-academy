// A night workshop: a glass to draw on, above it the brain with its real
// wires, and for the game the gate of the castle with its monsters.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wood, glowTexture } from '../stage/textures.js';
import { HELPERS, N, NONE, SIDE, guess, isEmpty, pack, see, unpack } from './mind.js';
import { AI_SCREENS, ROUND, brainOf, hungry, kindName, nameOf, needOf, walkTime } from './state.js';
import { POWERS } from './signs.js';
import { glowPen, icon, strip, texture } from './art.js';
import { Robot } from './robot.js';
import { Monster } from './monster.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const GLASS = { work: { x: 1, y: -1.95, size: 5.5 }, game: { x: 0.6, y: -2.3, size: 4.9 } };
const HELP_Y = 2.2;
const ORB_Y = 4.15;
const LEARN = 4.2; // seconds the learning is shown
const PAPER = 560; // dots of the canvas behind the glass
const FLOOR = 0.95; // the ground in front of the gate
const GATE = 2.35; // the way of a monster
const COLORS = (a) => [0, 1, 2].map((k) => POWERS[a.sp[k]]?.color ?? '#5d6a80').concat('#b9b4cc');
const rand = (i, k = 1) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export class AiStage {
  constructor(canvasEl, { small = false, calm = false, onChange = () => {}, onSound = () => {}, onMiss = () => {} } = {}) {
    Object.assign(this, { canvas: canvasEl, calm, onChange, onSound, onMiss, small });
    this.renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    this.region = { w: 1, h: 1 };
    this.time = 0;
    this.learning = null; // 0..1 while the learning is shown
    this.wet = new Map(); // dots drawn here that the others do not know yet
    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#bcd6ff');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.75;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
    const lamp = (this.key = new THREE.SpotLight('#fff3df', 1500, 0, 0.6, 0.8, 2));
    lamp.position.set(-6, 10, 13);
    lamp.target.position.set(-1, -0.5, 0);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.02;
    Object.assign(lamp.shadow.camera, { near: 5, far: 40 });
    const cold = new THREE.DirectionalLight('#cfe4ff', 1.5);
    cold.position.set(7, 5, 6);
    this.shine = new THREE.PointLight('#ffffff', 0, 9, 1.6); // the glass lights up the room
    scene.add(lamp, lamp.target, cold, this.shine);

    this.workshop = new THREE.Group();
    this.field = new THREE.Group();
    scene.add(this.workshop, this.field);
    this.buildRoom();
    this.buildGlass();
    this.buildBrain();
    this.buildCards();
    this.buildField();
    this.robot = new Robot();
    scene.add(this.robot);
    const fonts = () => this.state && ((this.names = null), (this.robot.title = undefined), this.show(this.state));
    document.fonts.load('400 60px Lalezar', 'آتیش').then(fonts, () => {});
    this.resize();
  }

  mesh(geo, mat, parent, { shadow = true } = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  glow(parent, color, size) {
    const m = this.mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: (this.halo ??= glowTexture()), color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), parent, { shadow: false }); // no additive light: a bright wall would swallow it
    m.receiveShadow = false;
    return m;
  }

  // ---- the room ----
  buildRoom() {
    const { workshop } = this;
    const grain = wood('#b9d2ff', '#9dbcf4', 256, 1024, 7, 0.25);
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
    const slats = new THREE.InstancedMesh(new RoundedBoxGeometry(0.62, 16, 0.3, 2, 0.06), new THREE.MeshStandardMaterial({ map: grain, roughness: 0.7 }), 44);
    const o = new THREE.Object3D();
    for (let i = 0; i < 44; i++) {
      o.position.set((i - 21.5) * 0.74, 0, -1.35 + (i % 2) * 0.05);
      o.updateMatrix();
      slats.setMatrixAt(i, o.matrix);
    }
    slats.receiveShadow = true;
    workshop.add(slats);
    this.mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ color: '#7fa6ea', roughness: 1 }), workshop, { shadow: false }).position.z = -1.6;
    const top = wood('#e9bd84', '#c08f55', 1024, 256, 4);
    this.table = this.mesh(new RoundedBoxGeometry(30, 0.4, 4.4, 3, 0.1), new THREE.MeshPhysicalMaterial({ map: top, roughness: 0.4, clearcoat: 0.5 }), this.scene);
    this.table.position.set(0, -5.02, 1);
    const bulb = new THREE.MeshStandardMaterial({ color: '#ffe2ae', emissive: '#ffb54d', emissiveIntensity: 3 });
    for (const [x, y] of [[-5.5, 4.6], [5.75, 1.9], [5.75, -1.2]]) {
      this.mesh(new THREE.SphereGeometry(0.13, 20, 14), bulb, workshop, { shadow: false }).position.set(x, y, -0.7);
      const g = this.glow(workshop, '#ff9d3c', 3.4);
      g.position.set(x, y, -0.66);
      g.material.opacity = 0.25;
    }
  }

  buildGlass() {
    this.sheetCanvas = canvas(PAPER);
    this.sheetMap = texture(this.sheetCanvas);
    this.glass = new THREE.Group();
    this.scene.add(this.glass);
    const brass = new THREE.MeshPhysicalMaterial({ color: '#c08a3e', metalness: 0.95, roughness: 0.28 });
    const dark = new THREE.MeshPhysicalMaterial({ color: '#0c1626', roughness: 0.9 });
    this.mesh(new RoundedBoxGeometry(1.085, 1.085, 0.05, 4, 0.022), brass, this.glass).position.z = -0.032;
    this.mesh(new THREE.BoxGeometry(1.03, 1.03, 0.05), dark, this.glass).position.z = -0.022;
    const face = this.mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.sheetMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), this.glass, { shadow: false });
    face.position.z = 0.006;
    for (const x of [-0.42, 0.42]) this.mesh(new RoundedBoxGeometry(0.09, 0.05, 0.14, 3, 0.015), brass, this.glass).position.set(x, -0.55, 0);
    this.where = { ...GLASS.work };
  }

  // ---- the brain: 14 columns of the glass -> 20 helpers -> 4 lamps ----
  buildBrain() {
    const { workshop } = this;
    this.orbs = [0, 1, 2, 3].map(() => {
      const orb = new THREE.Group();
      workshop.add(orb);
      const glass = this.mesh(new THREE.SphereGeometry(0.66, 40, 30), new THREE.MeshPhysicalMaterial({ color: '#8fb0d8', roughness: 0.05, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false }), orb, { shadow: false });
      glass.renderOrder = 3;
      const brass = new THREE.MeshPhysicalMaterial({ color: '#c08a3e', metalness: 0.95, roughness: 0.3 });
      this.mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.18, 28), brass, orb).position.y = -0.68;
      this.mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 20), brass, orb).position.y = 0.7;
      this.mesh(new THREE.CylinderGeometry(0.018, 0.018, 4, 8), brass, orb).position.y = 2.7;
      orb.light = this.glow(orb, '#ffffff', 3.2);
      orb.light.position.z = -0.1;
      orb.icon = this.mesh(new THREE.PlaneGeometry(0.98, 0.98), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), orb, { shadow: false });
      orb.on = 0;
      return orb;
    });
    this.helpers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 20, 14), new THREE.MeshBasicMaterial({ toneMapped: false }), HELPERS);
    this.helpers.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(HELPERS * 3).fill(0.1), 3);
    this.helpers.frustumCulled = false;
    workshop.add(this.helpers);
    const bend = 7;
    const count = N * HELPERS + HELPERS * 4;
    this.bend = bend;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * bend * 6), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * bend * 6), 4));
    this.wires = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }));
    this.wires.frustumCulled = false;
    this.wires.position.z = 0.02;
    workshop.add(this.wires);
    this.power = new Float32Array(count); // how strong every wire is right now
    this.aims = new Float32Array(count);
  }
  helperAt(k) {
    return [GLASS.work.x + (k - (HELPERS - 1) / 2) * 0.34, HELP_Y + Math.sin(k * 1.9) * 0.07];
  }
  orbAt(k, many) {
    return many === 4 ? -1.6 + k * 1.75 : -1.25 + k * 2.25;
  }
  layWires(many) {
    if (this.laid === many) return;
    this.laid = many;
    const pos = this.wires.geometry.attributes.position;
    let n = 0;
    const lay = (x0, y0, x1, y1) => {
      for (let i = 0; i < this.bend; i++) for (const t of [i / this.bend, (i + 1) / this.bend]) {
        const s = t * t * (3 - 2 * t);
        pos.setXYZ(n++, x0 + (x1 - x0) * s, y0 + (y1 - y0) * t, 0);
      }
    };
    const { x, y, size } = GLASS.work;
    for (let c = 0; c < N; c++) for (let k = 0; k < HELPERS; k++) lay(x + ((c + 0.5) / N - 0.5) * size, y + size / 2 + 0.12, ...this.helperAt(k));
    for (let k = 0; k < HELPERS; k++) for (let o = 0; o < 4; o++) lay(...this.helperAt(k), this.orbAt(Math.min(o, many - 1), many), ORB_Y - 0.72);
    pos.needsUpdate = true;
    const o = new THREE.Object3D();
    for (let k = 0; k < HELPERS; k++) {
      o.position.set(...this.helperAt(k), 0.05);
      o.updateMatrix();
      this.helpers.setMatrixAt(k, o.matrix);
    }
    this.helpers.instanceMatrix.needsUpdate = true;
  }
  /** What really flows through the brain for this drawing: number times knob. */
  think(net, many, rows) {
    const { aims } = this;
    aims.fill(0);
    this.sure = [0, 0, 0, 0];
    this.busy = new Float32Array(HELPERS);
    if (!rows || isEmpty(rows)) {
      for (let c = 0; c < aims.length; c++) aims[c] = 0.035;
      return;
    }
    const x = see(unpack(pack(rows)));
    const { h, p } = net.run(x, many);
    for (let c = 0; c < N; c++) for (let k = 0; k < HELPERS; k++) {
      let sum = 0;
      for (let j = 0; j < N; j++) sum += x[j * N + c] * net.a[(j * N + c) * HELPERS + k];
      aims[c * HELPERS + k] = Math.sign(sum) * Math.min(1, Math.abs(sum) * 0.75);
    }
    for (let k = 0; k < HELPERS; k++) for (let o = 0; o < many; o++) aims[N * HELPERS + k * 4 + o] = Math.sign(h[k] * net.b[k * 4 + o]) * Math.min(1, Math.abs(h[k] * net.b[k * 4 + o]) * 0.8);
    this.busy = h;
    p.forEach((v, k) => (this.sure[k] = v));
  }

  // ---- kept examples ----
  buildCards() {
    this.cards = [];
    this.cardPaint = new Map();
  }
  cardMap(text, color) {
    const key = text + color;
    if (!this.cardPaint.has(key)) {
      const c = canvas(160);
      const g = c.getContext('2d');
      g.fillStyle = '#101c30';
      g.beginPath(), g.roundRect(0, 0, 160, 160, 20), g.fill();
      g.strokeStyle = color;
      g.lineWidth = 6;
      g.beginPath(), g.roundRect(5, 5, 150, 150, 16), g.stroke();
      glowPen(g, unpack(text.slice(1)), 0, 0, 160, color);
      this.cardPaint.set(key, texture(c));
    }
    return this.cardPaint.get(key);
  }
  layCards(a, colors) {
    const seen = [0, 0, 0, 0];
    const total = [0, 1, 2, 3].map((k) => a.ex.filter((x) => +x[0] === k).length);
    a.ex.forEach((text, i) => {
      const k = +text[0];
      const nth = seen[k]++;
      let card = this.cards[i];
      const map = this.cardMap(text, colors[k]);
      if (!card) {
        card = this.cards[i] = this.mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }), this.workshop);
        const { x, y } = GLASS.work;
        card.position.set(this.fresh ? -4.2 : x, this.fresh ? 6 : y, 0.5);
        card.scale.setScalar(this.fresh ? 0.1 : 4);
      }
      if (card.material.map !== map) (card.material.map = map), (card.material.needsUpdate = true);
      card.visible = true;
      const gap = Math.min(0.9, 2.7 / Math.max(1, total[k] - 1 || 1), 2.75 / total[k]);
      card.goal = { x: -5.3 + nth * gap, y: 4.1 - k * 1.02, z: 0.1 + nth * 0.012, s: 0.86 };
    });
    for (let i = a.ex.length; i < this.cards.length; i++) this.cards[i].visible = false;
    for (let i = a.ex.length; i < this.cards.length; i++) this.cards[i].position.set(GLASS.work.x, GLASS.work.y, 0.5), this.cards[i].scale.setScalar(4);
  }

  // ---- the gate ----
  buildField() {
    const { field } = this;
    const sky = canvas(1024, 512);
    const g = sky.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#3f9df0'), grad.addColorStop(0.6, '#9ed6ff'), grad.addColorStop(1, '#ffeec2');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 512);
    for (const [x, y, k] of [[150, 110, 1], [520, 70, 0.7], [820, 140, 1.2], [650, 230, 0.6]]) for (const [dx, dy, r] of [[-38, 8, 24], [0, -6, 36], [40, 6, 27], [4, 16, 30]]) (g.fillStyle = '#ffffffd9'), g.beginPath(), g.arc(x + dx * k, y + dy * k, r * k, 0, 7), g.fill();
    g.fillStyle = '#ffd94a';
    g.shadowColor = '#ffe9a8';
    g.shadowBlur = 60;
    g.beginPath(), g.arc(330, 205, 40, 0, 7), g.fill();
    g.shadowBlur = 0;
    for (const [color, base, high, step] of [['#8fcf9a', 400, 70, 130], ['#5fb476', 440, 52, 90]]) {
      g.fillStyle = color;
      g.beginPath(), g.moveTo(0, 512), g.lineTo(0, base);
      for (let x = 0; x <= 1024; x += 8) g.lineTo(x, base - Math.abs(Math.sin(x / step)) * high - Math.sin(x / 37) * 7);
      g.lineTo(1024, 512), g.fill();
    }
    const back = this.mesh(new THREE.PlaneGeometry(22, 11), new THREE.MeshBasicMaterial({ map: texture(sky), toneMapped: false }), field, { shadow: false });
    back.position.set(0, 4.4, -4.5);

    const turf = canvas(512, 128);
    const t = turf.getContext('2d');
    t.fillStyle = '#5cb85f', t.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 9000; i++) (t.fillStyle = ['#6fca6c', '#4aa352', '#86d97c', '#3f9449'][i % 4]), t.fillRect(rand(i) * 512, rand(i, 2) * 128, 1.5, 4);
    t.fillStyle = '#e2bd86';
    t.beginPath(), t.roundRect(-10, 62, 532, 40, 20), t.fill();
    for (let i = 0; i < 260; i++) (t.fillStyle = i % 2 ? '#f0d3a3' : '#c79c62'), t.beginPath(), t.ellipse(rand(i) * 512, 66 + rand(i, 2) * 32, 3 + rand(i, 3) * 4, 2, 0, 0, 7), t.fill();
    const ground = this.mesh(new THREE.BoxGeometry(22, 0.5, 6), new THREE.MeshStandardMaterial({ map: texture(turf), roughness: 1 }), field);
    ground.position.set(0, FLOOR - 0.25, -1.6);

    // the hill the castle stands on
    const hill = canvas(512, 256);
    const q = hill.getContext('2d');
    const deep = q.createLinearGradient(0, 0, 0, 256);
    deep.addColorStop(0, '#b98a5e'), deep.addColorStop(0.5, '#d3a877'), deep.addColorStop(1, '#eef3ff');
    q.fillStyle = deep, q.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 90; i++) {
      q.fillStyle = `rgba(${i % 2 ? '255,226,180' : '120,78,44'},${0.1 + rand(i, 4) * 0.16})`;
      q.beginPath(), q.ellipse(rand(i) * 512, rand(i, 2) * 200, 8 + rand(i, 3) * 26, 5 + rand(i, 5) * 11, rand(i, 6) * 0.6, 0, 7), q.fill();
    }
    this.mesh(new THREE.PlaneGeometry(22, 7), new THREE.MeshStandardMaterial({ map: texture(hill), roughness: 1 }), field, { shadow: false }).position.set(0, FLOOR - 3.9, -0.9);

    const bricks = canvas(512);
    const b = bricks.getContext('2d');
    b.fillStyle = '#8d97b8', b.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 12; y++) for (let x = -1; x < 7; x++) {
      const tone = 170 + Math.floor(rand(y * 7 + x) * 46);
      b.fillStyle = `rgb(${tone},${tone + 4},${tone + 26})`;
      b.beginPath(), b.roundRect(x * 86 + (y % 2) * 43 + 3, y * 43 + 3, 80, 37, 7), b.fill();
    }
    const stone = new THREE.MeshStandardMaterial({ map: texture(bricks), roughness: 0.9, bumpMap: texture(bricks), bumpScale: 1.5 });
    const roof = new THREE.MeshPhysicalMaterial({ color: '#b3473f', roughness: 0.55, clearcoat: 0.3 });
    const warm = new THREE.MeshBasicMaterial({ color: '#ffc862', toneMapped: false });
    for (const [x, z] of [[3.05, -2.3], [5.35, -2.3]]) {
      this.mesh(new THREE.CylinderGeometry(0.62, 0.7, 3, 28), stone, field).position.set(x, FLOOR + 1.5, z);
      for (let i = 0; i < 10; i++) this.mesh(new THREE.BoxGeometry(0.2, 0.24, 0.16), stone, field).position.set(x + Math.cos(i * 0.628) * 0.64, FLOOR + 3.1, z + Math.sin(i * 0.628) * 0.64);
      this.mesh(new THREE.ConeGeometry(0.62, 1, 28), roof, field).position.set(x, FLOOR + 3.55, z);
      this.mesh(new RoundedBoxGeometry(0.2, 0.42, 0.1, 3, 0.05), warm, field, { shadow: false }).position.set(x, FLOOR + 2.3, z + 0.64);
      const shine = this.glow(field, '#ffab3d', 1.6);
      shine.position.set(x, FLOOR + 2.3, z + 0.75);
      shine.material.opacity = 0.6;
    }
    this.mesh(new THREE.BoxGeometry(2, 2.3, 0.6), stone, field).position.set(4.2, FLOOR + 1.15, -2.4);
    const planks = wood('#7a4f2e', '#3f2413', 256, 256, 5);
    this.door = this.mesh(new RoundedBoxGeometry(1.25, 1.6, 0.16, 3, 0.05), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.6 }), field);
    this.door.position.set(4.2, FLOOR + 0.8, -2.06);
    const flag = this.mesh(new THREE.PlaneGeometry(0.9, 0.5, 10, 1), new THREE.MeshStandardMaterial({ color: '#ffc04d', side: THREE.DoubleSide, emissive: '#7a4a00' }), field);
    flag.position.set(4.2, FLOOR + 2.7, -2.3);
    this.flag = flag;

    this.sign = this.mesh(new THREE.PlaneGeometry(1.35, 1.35), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), field, { shadow: false });
    this.signGlow = this.glow(field, '#ffffff', 2.6);
    this.sign.renderOrder = 6;
    this.sparks = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.halo, transparent: true, depthWrite: false, toneMapped: false }), 90);
    this.sparks.frustumCulled = false;
    this.sparks.visible = false;
    this.sparks.renderOrder = 7;
    field.add(this.sparks);
    this.zap = null;
    this.gone = [];
  }

  dispose() {
    for (const map of this.cardPaint.values()) map.dispose();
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
    if (this.state) this.place();
  }
  /** On a phone held upright there is no room beside the glass: the kept drawings stay away. */
  get slim() {
    return this.region.w / this.region.h < 1.05;
  }

  // ---- a new state ----
  show(state) {
    const old = this.state?.lesson === 'ai' ? this.state : null;
    const { a } = (this.state = state);
    const screen = AI_SCREENS[state.s];
    this.screen = screen;
    this.fresh = !old;
    const play = screen === 'game';
    this.workshop.visible = !play;
    this.field.visible = play;
    this.colors = COLORS(a);
    const { many } = (this.brain = brainOf(a));
    // the "none of them" lamp comes as soon as he has used that word
    this.many = many === 4 || (screen === 'fool' && a.st >= 3) ? 4 : 3;
    this.layWires(this.many);
    const names = `${a.sp.join()}|${document.fonts.check('400 60px Lalezar', 'آتیش')}`;
    if (names !== this.names) {
      this.names = names;
      this.orbs.forEach((orb, k) => {
        orb.icon.material.map?.dispose();
        orb.icon.material.map = k === NONE ? icon('none') : a.sp[k] === undefined ? null : icon(POWERS[a.sp[k]].id);
        orb.icon.material.needsUpdate = true;
      });
      this.robot.title = undefined;
    }
    this.orbs.forEach((orb, k) => {
      orb.visible = k < this.many;
      orb.position.set(this.orbAt(k, this.many), ORB_Y, 0);
      orb.icon.visible = k === NONE || a.sp[k] !== undefined;
      orb.light.material.color.set(this.colors[k]);
    });
    this.layCards(a, this.colors);
    this.robot.call(nameOf(a));
    if (old && a.ver > old.a.ver && !this.calm) this.class = { t: 0, step: -1, learned: 0 };
    else if (!old || screen !== this.was || a.ver !== old.a.ver) this.stop();
    this.was = screen;
    if (!this.class) this.think(this.brain.net, many, screen === 'sign' && a.ex.length < 3 ? null : a.ink);
    this.battle(old?.a.g, a.g);
    this.feel();
    this.place();
    this.turn = null;
    this.paint();
  }
  stop() {
    this.class = null;
    this.learning = null;
  }
  feel() {
    const { a } = this.state;
    const s = this.screen;
    const g = a.g;
    if (s === 'gift') return this.robot.feel('happy');
    this.robot.feel(this.class ? 'think'
      : s === 'game' ? (!g ? 'wow' : g.n >= ROUND ? (g.hits > ROUND / 2 ? 'happy' : 'sad') : g.last[0] && !g.last[2] ? 'sad' : g.last[0] ? 'happy' : 'calm')
      : !isEmpty(a.ink) ? 'think'
      : a.v ? (a.v[0] === a.v[1] ? 'happy' : 'sad')
      : hungry(a) ? 'wow' : 'calm');
  }
  place() {
    const play = this.screen === 'game';
    this.goal = play ? GLASS.game : GLASS.work;
    if (this.fresh) this.where = { ...this.goal };
    const r = this.robot;
    if (play) (r.position.set(3.25, FLOOR, -0.75), r.scale.setScalar(0.72), (r.rotation.y = -0.75));
    else if (this.slim) (r.position.set(-2.8, -4.82, 1.6), r.scale.setScalar(0.72), (r.rotation.y = 0.35));
    else (r.position.set(-4.1, -4.82, 1.3), r.scale.setScalar(1.18), (r.rotation.y = 0.35));
    for (const card of this.cards) card.hide = this.slim;
  }

  // ---- drawing ----
  dotUnder(x, y) {
    const { a } = this.state ?? {};
    if (!a || this.class || this.screen === 'gift' || (this.screen === 'game' && (!a.g || a.g.n >= ROUND)) || (this.screen === 'sign' && a.ex.length === a.sp.length && a.sp.length < 3)) return -1;
    const p = this.at(x, y);
    const i = Math.floor(((p.x - this.where.x) / this.where.size + 0.5) * SIDE);
    const j = Math.floor((0.5 - (p.y - this.where.y) / this.where.size) * SIDE);
    return i < 0 || j < 0 || i >= SIDE - 1 || j >= SIDE - 1 ? -1 : j * SIDE + i;
  }
  /** Shows new dots at once, before the answer from the teacher's window is here. */
  wetInk(dots) {
    for (const i of dots) this.wet.set(i, this.time + 3);
    this.paint();
  }
  dry() {
    this.wet.clear();
  }
  /** Colour of the line: his own power while he invents its sign, afterwards white. */
  inkColor() {
    const { a } = this.state;
    return this.screen === 'sign' && a.ex.length < 3 ? this.colors[a.ex.length] : '#ffe6b8';
  }
  paint() {
    const { ink } = this.state.a;
    const rows = [...ink];
    for (const [i, until] of this.wet) {
      const bit = 1 << (SIDE - 1 - (i % SIDE));
      const y = Math.floor(i / SIDE);
      if (ink[y] & bit || until < this.time) this.wet.delete(i);
      else rows[y] |= bit;
    }
    this.draw(rows, this.inkColor());
  }
  draw(rows, color, alpha = 1) {
    const key = `${rows.join()}${color}${alpha}`;
    if (key === this.painted) return;
    this.painted = key;
    const g = this.sheetCanvas.getContext('2d');
    g.clearRect(0, 0, PAPER, PAPER);
    g.fillStyle = '#0a1424';
    g.fillRect(0, 0, PAPER, PAPER);
    g.strokeStyle = '#1b3350';
    g.lineWidth = 1.5;
    g.beginPath();
    for (let i = 1; i < N; i++) (g.moveTo((i * PAPER) / N, 0), g.lineTo((i * PAPER) / N, PAPER), g.moveTo(0, (i * PAPER) / N), g.lineTo(PAPER, (i * PAPER) / N));
    g.stroke();
    g.globalAlpha = alpha;
    if (!isEmpty(rows)) glowPen(g, rows, 0, 0, PAPER, color);
    g.globalAlpha = 1;
    this.sheetMap.needsUpdate = true;
    this.lit = isEmpty(rows) ? 0.25 : 1;
    this.shine.color.set(color);
  }

  /** Before it goes out into the world it shows what it can do: one of his drawings after the other. */
  parade() {
    const { a } = this.state;
    const list = a.ex.slice(0, a.tr);
    const i = Math.floor(this.time / 1.8) % list.length;
    if (this.turn === `${i}|${a.tr}` && this.painted?.length > 100) return;
    this.turn = `${i}|${a.tr}`;
    const rows = unpack(list[i].slice(1));
    this.think(this.brain.net, this.brain.many, rows);
    this.draw(rows, this.colors[+list[i][0]]);
  }

  // ---- learning, as it really went: the brain at 24 moments ----
  learn(dt) {
    const c = this.class;
    const { a } = this.state;
    c.t += dt;
    const { film, net, many } = this.brain;
    const step = Math.min(film.length, Math.floor((c.t / LEARN) * film.length));
    if (step !== c.step) {
      c.step = step;
      if (step >= film.length) {
        this.stop();
        this.think(net, many, a.ink);
        this.feel();
        this.paint();
        this.onSound('good');
        return this.onChange();
      }
      const list = a.ex.slice(0, a.tr);
      const text = list[step % list.length];
      const now = film[step].net;
      this.think(now, many, unpack(text.slice(1)));
      this.draw(unpack(text.slice(1)), this.colors[+text[0]]);
      c.learned = list.filter((x) => guess({ net: now, many }, unpack(x.slice(1))).best === +x[0]).length / list.length;
      this.onSound('tick');
      if (!step) this.learning = 0, this.onChange();
    }
    this.learning = Math.min(1, c.t / LEARN);
    this.learned = c.learned;
  }

  // ---- the game ----
  battle(old, g) {
    if (!g || this.screen !== 'game') {
      if (this.monster) this.remove();
      this.hunt = null;
      return;
    }
    const spoken = old && old.id === g.id && g.last[0] !== old.last[0];
    if (spoken) {
      const [, spell, right] = g.last;
      if (spell === -2) this.fled(true);
      else if (spell === -1) this.onSound('off1');
      else this.cast(spell, right);
      this.wet.clear();
    }
    const key = `${g.id} ${g.n}`;
    if (this.hunt?.key === key) return;
    if (this.monster && !spoken) this.remove();
    if (g.n >= ROUND) return void (this.hunt = { key, over: true });
    const need = needOf(g.id, g.n);
    this.hunt = { key, id: g.id, n: g.n, need, t: spoken ? -1.1 : -0.4, long: walkTime(g.n) };
  }
  enter() {
    const { n, need } = this.hunt;
    this.monster = new Monster(n + this.hunt.id);
    this.monster.rotation.y = 0.5;
    this.field.add(this.monster);
    this.sign.material.map?.dispose();
    this.sign.material.map = icon(POWERS[this.state.a.sp[need]].id);
    this.sign.material.needsUpdate = true;
    this.signGlow.material.color.set(this.colors[need]);
    this.onSound('hop');
  }
  remove() {
    this.field.remove(this.monster);
    this.monster.dispose();
    this.monster = null;
  }
  fled(inside) {
    if (!this.monster) return;
    this.gone.push({ m: this.monster, t: 0, inside });
    this.monster = null;
    this.onSound(inside ? 'bad' : 'good');
  }
  cast(spell, right) {
    const to = this.monster ? this.monster.position.clone().add(V(0, 0.75, 0.3)) : V(0, FLOOR + 1, 0);
    this.zap = { t: 0, color: this.colors[spell], from: V(2.75, FLOOR + 1.35, -0.3), to, right, hit: false };
    this.robot.kick();
    this.onSound('zap');
    if (right && this.monster) {
      this.zap.m = this.monster; // it stays until the spell is there
      this.monster = null;
    }
  }
  playField(dt) {
    const { hunt: h } = this;
    const o = (this.dummy ??= new THREE.Object3D());
    if (h && !h.over) {
      h.t += dt;
      if (h.t > 0 && !this.monster && !h.told) this.enter();
      if (this.monster) {
        const from = this.slim ? -4.3 : -5.9;
        const part = Math.min(1, Math.max(0, h.t / h.long));
        this.monster.position.set(from + (GATE - from) * part, FLOOR, -0.6);
        this.monster.frame(dt, part < 1);
        if (part >= 1 && !h.told) {
          h.told = true;
          this.onMiss({ id: h.id, n: h.n });
        }
      }
    }
    const has = !!this.monster;
    this.sign.visible = this.signGlow.visible = has;
    if (has) {
      const { x } = this.monster.position;
      this.sign.position.set(x, FLOOR + 2.65 + Math.sin(this.time * 3) * 0.06, -0.3);
      this.signGlow.position.set(x, FLOOR + 2.65, -0.4);
      this.signGlow.material.opacity = 0.45 + 0.15 * Math.sin(this.time * 5);
    }
    // what runs away or runs in
    this.gone = this.gone.filter((g) => {
      g.t += dt;
      g.m.frame(dt * 2.4, true);
      if (g.inside) (g.m.position.x += dt * 2.2), (g.m.position.z -= dt * 1.5), g.m.scale.setScalar(Math.max(0.01, 1 - g.t));
      else (g.m.position.x -= dt * 9), (g.m.position.y = FLOOR + Math.max(0, Math.sin(g.t * 9)) * 0.9), (g.m.rotation.y = -1.9), (g.m.rotation.z += dt * 5), g.m.scale.setScalar(Math.max(0.01, 1 - g.t * 0.75));
      if (g.t < 1.2) return true;
      this.field.remove(g.m);
      g.m.dispose();
      return false;
    });
    // the spell: a tail of light, then a burst
    const z = this.zap;
    this.sparks.visible = !!z;
    if (z) {
      z.t += dt;
      const fly = Math.min(1, z.t / 0.38);
      z.m?.frame(dt, false);
      if (fly >= 1 && !z.hit) {
        z.hit = true;
        if (z.m) this.gone.push({ m: z.m, t: 0, inside: false }), (z.m = null), this.onSound('good');
        else if (this.monster) (this.monster.laugh = 1), this.onSound('bad');
      }
      const burst = Math.max(0, z.t - 0.38);
      const c = (this.tone ??= new THREE.Color()).set(z.color);
      for (let i = 0; i < 90; i++) {
        const late = Math.max(0, fly - (i / 90) * 0.5);
        const p = o.position.lerpVectors(z.from, z.to, late);
        p.y += Math.sin(late * Math.PI) * 0.5;
        const r = burst ? Math.min(1, burst * 5) * (0.4 + rand(i, 5) * 1.3) : 0.1;
        const [u, v] = [rand(i) * 6.28, rand(i, 2) * 2 - 1];
        p.add(V(Math.cos(u) * r, v * r + burst * 0.4, Math.sin(u) * r * 0.4 + 0.4));
        o.scale.setScalar(Math.max(0.001, (0.5 + rand(i, 3) * 0.6) * (burst ? 1 - burst * 1.25 : 0.75)));
        o.rotation.set(0, 0, 0);
        o.updateMatrix();
        this.sparks.setMatrixAt(i, o.matrix);
        this.sparks.setColorAt(i, c);
      }
      this.sparks.instanceMatrix.needsUpdate = this.sparks.instanceColor.needsUpdate = true;
      this.shine.color.copy(c);
      this.flash = Math.max(0, 1 - burst * 2);
      if (burst > 0.8) this.zap = null;
    } else this.flash = 0;
    const p = this.flag.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6 - this.time * 5) * 0.09 * (p.getX(i) + 0.45));
    p.needsUpdate = true;
  }

  frame(dt) {
    if (!this.state || this.state.lesson !== 'ai') return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const k = this.calm ? 1 : 1 - Math.exp(-7 * dt);
    if (this.class) this.learn(dt);
    else if (this.screen === 'gift') this.parade();
    if (this.screen === 'game') this.playField(dt);
    else this.playBrain(dt, k);
    if (this.wet.size && !this.class) this.paint();
    for (const key of ['x', 'y', 'size']) this.where[key] += (this.goal[key] - this.where[key]) * k;
    this.glass.position.set(this.where.x, this.where.y, 0);
    this.glass.scale.setScalar(this.where.size);
    const play = this.screen === 'game';
    if (this.flash) this.shine.position.copy(this.zap?.to ?? V(0, 2, 0)).add(V(0, 0.3, 1.6));
    else this.shine.position.set(this.where.x - 2.2, this.where.y + 0.5, 2.6);
    this.shine.intensity += ((this.flash ? 60 * this.flash : (this.lit ?? 0.25) * (play ? 9 : 16)) - this.shine.intensity) * k;
    this.robot.frame(dt, this.calm);
    this.look();
    this.renderer.render(this.scene, this.camera);
  }

  playBrain(dt, k) {
    const color = this.wires.geometry.attributes.color;
    const { power, aims, bend } = this;
    const fast = this.calm ? 1 : 1 - Math.exp(-14 * dt);
    for (let i = 0; i < power.length; i++) {
      power[i] += (aims[i] - power[i]) * fast;
      const s = Math.abs(power[i]);
      const plus = power[i] >= 0;
      for (let j = 0; j < bend * 2; j++) {
        // light runs upwards
        const t = (Math.floor(j / 2) + (j % 2)) / bend;
        const wave = s > 0.05 && !this.calm ? 0.72 + 0.5 * Math.sin(t * 5 - this.time * 7 + i) : 1;
        const v = s * s * 0.95 * wave + 0.012;
        color.setXYZW(i * bend * 2 + j, plus ? 1 : 0.02, plus ? 0.2 : 0.16, plus ? 0 : 0.85, Math.min(1, v * 1.5 + 0.08)); // ink on a bright wall: what is strong is opaque
      }
    }
    color.needsUpdate = true;
    const c = (this.tone ??= new THREE.Color());
    for (let i = 0; i < HELPERS; i++) {
      const h = this.busy?.[i] ?? 0;
      const v = Math.min(1, Math.abs(h) * 1.25);
      this.helpers.setColorAt(i, c.setRGB(0.32, 0.4, 0.62).lerp((this.hue ??= new THREE.Color()).setRGB(h >= 0 ? 1 : 0.02, h >= 0 ? 0.24 : 0.2, h >= 0 ? 0 : 0.95), v));
    }
    this.helpers.instanceColor.needsUpdate = true;
    const { a } = this.state;
    const making = this.screen === 'sign' && a.ex.length < 3 ? a.ex.length : -1;
    this.orbs.forEach((orb, i) => {
      const goal = making >= 0 ? (i === making && a.sp.length > i ? 1 : i < making ? 0.45 : 0) : this.class || this.screen === 'gift' || !isEmpty(a.ink) ? this.sure?.[i] ?? 0 : 0.3;
      orb.on += (goal - orb.on) * k;
      orb.light.material.opacity = orb.on * 0.95;
      orb.icon.material.opacity = 0.32 + orb.on * 0.68;
      const s = 1 + orb.on * 0.12;
      orb.icon.scale.setScalar(s);
    });
    const wired = making < 0;
    this.wires.visible = this.helpers.visible = wired;
    for (const card of this.cards) {
      if (!card.goal) continue;
      const q = card.goal;
      card.position.x += (q.x - card.position.x) * k * 0.7;
      card.position.y += (q.y - card.position.y) * k * 0.7;
      card.position.z += (q.z - card.position.z) * k * 0.7;
      card.scale.setScalar(card.scale.x + ((card.hide ? 0.001 : q.s) - card.scale.x) * k * 0.7);
    }
  }

  look() {
    const { slim } = this;
    const [w, h] = slim ? [9, 10.5] : [12.2, 10.5];
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(h / 2 / tan, w / 2 / tan / this.camera.aspect);
    const sway = this.calm ? 0 : 1;
    const center = V(slim ? 0.75 : 0.05, 0.02, 0);
    this.camera.position.copy(V(0.03 * Math.sin(this.time * 0.32) * sway, 0.02 + 0.012 * Math.sin(this.time * 0.23) * sway, 1).normalize()).multiplyScalar(far).add(center);
    this.camera.lookAt(center);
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
