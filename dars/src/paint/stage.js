// The attic at night: an easel with a big canvas, a small robot with a brush,
// snow behind the window and snow on the canvas. Wiped snow really falls off.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wood, glowTexture } from '../stage/textures.js';
import { strip, texture } from '../ai/art.js';
import { Robot } from '../ai/robot.js';
import { nameOf } from '../ai/state.js';
import { AMOUNTS, LOOKS, PAINT_SCREENS, RIDDLES, RIDDLE_SNOW, RIGHT, SAMPLES, SPEEDS, SPOTS, sketched } from './state.js';
import { INKS } from './words.js';
import { SIZE, cover, drawing, fromInk } from './mind.js';
import { FRAMES, FILMS } from './frames.js';
import { Painter } from './painter.js';
import { DARK, EDGE, birthday, canvas, lines, paper, scene, spotAt, squares, wall, write } from './art.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FLOOR = -4.45;
const DOTS = SIZE * SIZE;
const SIDE = 28;
const LUCKY = [10, 14, 7, 8, 3, 15, 13]; // the first ones begin with good snow
export const snowOf = (seed) => LUCKY[seed - 1] ?? seed + 20;
const PLACES = {
  one: [{ x: 0.95, y: 1.15, w: 6.5 }],
  two: [{ x: 2.72, y: 2.0, w: 4.85 }, { x: -2.62, y: 2.0, w: 4.85 }],
  film: [{ x: 0.95, y: 2.2, w: 5.1 }],
};
const RULES = [['شک کن: کی ساخته؟', '#ffc04d'], ['حرفِ خصوصی به ربات نگو', '#4fb3a5'], ['اول خودت فکر کن', '#e5744e']];
const REEL = { y: -1.75, w: 1.42 }; // film strip

export class PaintStage {
  constructor(el, { small = false, calm = false, onChange = () => {}, onSound = () => {} } = {}) {
    Object.assign(this, { canvas: el, calm, onChange, onSound, small });
    this.renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    this.region = { w: 1, h: 1 };
    this.time = 0;
    this.step = 0; // looks of the painter that are on the canvas by now
    this.queue = [];
    this.wait = 0;
    this.wet = new Map();
    this.painter = new Painter();
    const scene3 = (this.scene = new THREE.Scene());
    scene3.background = new THREE.Color('#1d1230');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene3.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene3.environmentIntensity = 0.42;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    const lamp = (this.key = new THREE.SpotLight('#ffdcae', 1150, 0, 0.62, 0.9, 2));
    lamp.position.set(-5, 10, 15);
    lamp.target.position.set(0.4, -0.6, 0);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.02;
    Object.assign(lamp.shadow.camera, { near: 5, far: 40 });
    const cold = new THREE.DirectionalLight('#9db8ff', 0.8);
    cold.position.set(-9, 5, 3);
    scene3.add(lamp, lamp.target, cold);
    this.build();
    this.fontReady = document.fonts.check('400 60px Lalezar', 'گربه');
    document.fonts.load('400 60px Lalezar', 'گربه').then(() => this.state && this.show(this.state), () => {});
    this.resize();
  }

  mesh(geo, mat, parent = this.scene, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  build() {
    const map = wall();
    this.mesh(new THREE.PlaneGeometry(24, 18), new THREE.MeshStandardMaterial({ map, roughness: 0.85 }), this.scene, 0, 0.2, -2.6).castShadow = false;
    const planks = wood('#7a4a2c', '#3c2114', 1024, 256, 5);
    planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
    planks.repeat.set(2, 3);
    this.mesh(new THREE.PlaneGeometry(30, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.6 }), this.scene, 0, FLOOR, 4.4);
    this.mesh(new RoundedBoxGeometry(24, 0.5, 0.2, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#8a5632', roughness: 0.6 }), this.scene, 0, FLOOR + 0.2, -2.5);

    // a string of lights under the roof
    const wire = new THREE.CatmullRomCurve3([-7, -4.6, -2.3, 0, 2.3, 4.6, 7].map((x, i) => V(x, i % 2 ? 5.05 : 5.6, -1.6)));
    this.mesh(new THREE.TubeGeometry(wire, 80, 0.025, 6), new THREE.MeshStandardMaterial({ color: '#160b22' }));
    this.bulbs = ['#ffd27a', '#ff9d8a', '#8ff0dd', '#c8b6ff'].map((color) => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    const glow = glowTexture();
    for (let i = 0; i < 15; i++) {
      const p = wire.getPoint((i + 0.5) / 15);
      this.mesh(new THREE.SphereGeometry(0.11, 16, 12), this.bulbs[i % 4], this.scene, p.x, p.y - 0.14, p.z).castShadow = false;
      const halo = this.mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: glow, color: this.bulbs[i % 4].color, transparent: true, opacity: 0.33, blending: THREE.AdditiveBlending, depthWrite: false }), this.scene, p.x, p.y - 0.14, p.z + 0.1);
      halo.castShadow = halo.receiveShadow = false;
    }

    // snow behind the window
    this.pane = map.window;
    this.flakes = new THREE.InstancedMesh(new THREE.CircleGeometry(0.034, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 90);
    this.flakes.frustumCulled = false;
    this.scene.add(this.flakes);
    this.crumbs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.3), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 260);
    this.crumbs.frustumCulled = false;
    this.crumbs.castShadow = true;
    this.bits = Array.from({ length: 260 }, (_, i) => {
      this.crumbs.setColorAt(i, new THREE.Color(i % 2 ? DARK : '#fbf6ea'));
      return { life: 0 };
    });
    this.nextBit = 0;
    this.scene.add(this.crumbs);

    this.oak = new THREE.MeshStandardMaterial({ map: wood('#b47a45', '#6a3f1e', 1024, 256, 4), roughness: 0.55 });
    this.boards = [this.easel(), this.easel()];
    this.robot = new Robot();
    this.robot.position.set(-3.75, FLOOR, 1.5);
    this.robot.rotation.y = 0.35;
    this.robot.scale.setScalar(1.12);
    this.scene.add(this.robot);
    // a brush in the hand, a beret on the head
    const hand = this.robot.arms[1];
    const brush = new THREE.Group();
    this.mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.05, 12), new THREE.MeshStandardMaterial({ color: '#d9a05e', roughness: 0.5 }), brush, 0, 0.3, 0);
    this.mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 12), new THREE.MeshStandardMaterial({ color: '#d5dbe0', metalness: 0.9, roughness: 0.3 }), brush, 0, 0.88, 0);
    this.tip = new THREE.MeshPhysicalMaterial({ color: '#e5644e', roughness: 0.3, clearcoat: 1 });
    this.mesh(new THREE.ConeGeometry(0.085, 0.3, 14), this.tip, brush, 0, 1.1, 0);
    brush.position.set(0.07, -0.55, 0.1);
    brush.rotation.set(0.9, 0, -0.5);
    hand.add(brush);
    const felt = new THREE.MeshStandardMaterial({ color: '#c23b4e', roughness: 0.95 });
    const hat = this.mesh(new THREE.SphereGeometry(0.62, 28, 16), felt, this.robot.head, 0.12, 0.98, 0);
    hat.scale.set(1, 0.3, 0.85);
    hat.rotation.z = -0.16;
    this.mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), felt, this.robot.head, 0.16, 1.2, 0);

    // film strip under the canvas: more pictures than one can see at once
    this.reel = new THREE.Group();
    const c = (this.reelCanvas = canvas(256 * FRAMES, 340));
    this.reelMap = texture(c);
    this.reelMap.wrapS = THREE.RepeatWrapping;
    this.reelMap.repeat.x = 10 / FRAMES;
    const long = REEL.w * 10;
    this.mesh(new THREE.PlaneGeometry(long, (REEL.w * 340) / 256), new THREE.MeshStandardMaterial({ map: this.reelMap, roughness: 0.35 }), this.reel, 0.95, REEL.y, 0.5);
    const gate = new THREE.MeshBasicMaterial({ color: '#ffc04d', toneMapped: false });
    for (const [w, h, x, y] of [[REEL.w + 0.16, 0.09, 0, 0.98], [REEL.w + 0.16, 0.09, 0, -0.98], [0.09, 2.05, REEL.w / 2 + 0.04, 0], [0.09, 2.05, -REEL.w / 2 - 0.04, 0]]) this.mesh(new THREE.BoxGeometry(w, h, 0.12), gate, this.reel, 0.95 + x, REEL.y + y, 0.56);
    this.scene.add(this.reel);

    this.signs = Array.from({ length: 3 }, () => {
      const m = this.mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }), this.scene);
      m.castShadow = m.receiveShadow = m.visible = false;
      return m;
    });
  }

  easel() {
    const g = new THREE.Group();
    const wide = 1.1;
    this.mesh(new RoundedBoxGeometry(wide, wide, 0.09, 4, 0.03), this.oak, g);
    const c = canvas(EDGE);
    const map = texture(c);
    const face = this.mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, toneMapped: false }), g, 0, 0, 0.05);
    face.castShadow = false;
    for (const m of [-1, 1]) {
      const leg = this.mesh(new THREE.BoxGeometry(0.055, 1.3, 0.05), this.oak, g, m * 0.34, -0.9, -0.05);
      leg.rotation.z = m * 0.09;
    }
    this.mesh(new THREE.BoxGeometry(1.16, 0.05, 0.16), this.oak, g, 0, -0.575, 0.05);
    this.mesh(new THREE.BoxGeometry(0.07, 0.2, 0.05), this.oak, g, 0, 0.62, -0.02);
    this.scene.add(g);
    return Object.assign(g, { ctx: c.getContext('2d'), map, now: null });
  }

  dispose() {
    this.painter.dispose();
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

  /** Draws on one of the two canvases. */
  put(i, draw) {
    draw(this.boards[i].ctx);
    this.boards[i].map.needsUpdate = true;
  }

  show(state) {
    const old = this.state;
    this.state = state;
    const { p } = state;
    const screen = PAINT_SCREENS[state.s];
    const before = old && old.s === state.s ? old.p : null;
    const ready = document.fonts.check('400 60px Lalezar', 'گربه');
    const fonts = ready !== this.fontReady;
    this.fontReady = ready;
    if (fonts) this.robot.title = undefined;
    this.robot.call(nameOf(state.a));
    if (before === p && !fonts) return;
    if (!before) {
      this.painter.stop();
      this.queue = [];
      this.step = 0;
      this.wet.clear();
    }
    this.layout = screen === 'clean' ? 'two' : screen === 'film' ? 'film' : 'one';
    this.reel.visible = screen === 'film';
    this.signs.forEach((m) => (m.visible = false));
    this[screen](p, before, fonts);
    if (!old || this.calm) this.boards.forEach((b) => (b.now = null)); // no travelling at the start
  }

  // ---- the five screens ----
  snow(p, before) {
    const x = drawing(RIDDLES[p.k]);
    const level = RIDDLE_SNOW[p.lv];
    const wiped = before && before.k === p.k && p.lv > before.lv;
    this.put(0, (g) => (level ? squares(g, cover(x, level, 90 + p.k)) : (paper(g), lines(g, x, INKS[[5, 1, 6][p.k]]))));
    if (wiped) this.crumble(0, level ? 45 : 110);
    this.robot.feel(level ? 'think' : 'happy');
  }

  clean(p) {
    const [i, t] = [SAMPLES[p.d], AMOUNTS[p.n]];
    this.put(0, (g) => squares(g, cover(drawing(i), t, i + 3)));
    this.put(1, (g) => (paper(g), write(g, '…', EDGE / 2, EDGE / 2, 200)));
    this.robot.feel('think');
    this.painter.order({ look: [i, t] }, (_, x, guess) => {
      this.put(1, (g) => (paper(g), lines(g, guess, DARK, EDGE, p.n > 2 ? 0 : 0.6)));
      this.robot.feel(p.n > 2 ? 'wow' : 'happy');
    });
    this.sign(0, 'با برفک', 2.72, -0.72, 2.6, '#cfd8f5');
    this.sign(1, `حدسِ ${nameOf(this.state.a)}`, -2.62, -0.72, 2.9, '#ffc04d');
  }

  paint(p, before, fonts) {
    if (!p.on) {
      this.painter.stop();
      this.queue = [];
      this.step = 0;
      this.last = null;
      for (const [i, until] of this.wet) if (until < this.time || ((p.ink[Math.floor(i / SIDE)] ?? 0) >> (SIDE - 1 - (i % SIDE))) & 1) this.wet.delete(i);
      if (before && sketched(before) && !sketched(p)) this.wet.clear();
      this.sheet();
      this.robot.feel(p.say.length ? 'happy' : 'calm');
      return;
    }
    const same = before?.on && before.seed === p.seed && before.looks === p.looks;
    if (same) return void (fonts && this.last && this.brush(...this.last));
    const looks = LOOKS[p.looks];
    const start = sketched(p) ? null : cover(new Float32Array(DOTS), 1000, snowOf(p.seed));
    this.queue = [];
    this.step = 0;
    this.wait = 0.35;
    if (start) this.put(0, (g) => squares(g, start));
    this.robot.feel('think');
    this.tip.color.set(INKS[p.say[0]]);
    this.painter.order({ words: p.say, seed: snowOf(p.seed), looks, ink: sketched(p) ? p.ink : null }, (step, x, guess) => this.queue.push([step, x, guess]));
  }

  /** One more look of the painter comes onto the canvas. */
  brush(step, x, guess) {
    const { p } = this.state;
    const looks = LOOKS[p.looks];
    const done = step >= looks;
    const color = INKS[p.say[0]];
    const k = step / looks;
    this.last = [step, x, guess];
    this.put(0, (g) => {
      if (done) return paper(g), lines(g, guess, color, EDGE, looks === 1 ? 0 : 1);
      squares(g, x, DARK);
      g.globalAlpha = k * k * 0.75;
      paper(g);
      g.globalAlpha = Math.min(1, k * 1.2);
      lines(g, guess, color, EDGE, 0.4);
      g.globalAlpha = 1;
    });
    this.crumble(0, done ? 60 : 14);
    if (done) this.robot.feel(looks === 1 ? 'wow' : 'happy');
  }

  /** The empty sheet with his own lines. */
  sheet() {
    const { p } = this.state;
    const rows = p.ink.length ? [...p.ink] : Array(SIDE).fill(0);
    for (const i of this.wet.keys()) rows[Math.floor(i / SIDE)] |= 1 << (SIDE - 1 - (i % SIDE));
    this.put(0, (g) => {
      paper(g);
      if (rows.some((r) => r)) lines(g, fromInk(rows), DARK);
      else {
        write(g, p.say.length ? 'این‌جا یه خط بکش' : '؟', EDGE / 2, EDGE / 2, p.say.length ? 74 : 300, '#d9cdb8');
        if (p.say.length) write(g, 'یا بزن «نقاشی کن!»', EDGE / 2, EDGE / 2 + 90, 48, '#d9cdb8');
      }
    });
  }

  film(p, before) {
    const film = `${p.f}${p.same}`;
    if (film !== this.filmKey || !this.frames) {
      this.filmKey = film;
      const u = Uint8Array.from(atob(FILMS[p.f][p.same ? 0 : 1]), (c) => c.charCodeAt(0));
      const inks = [[1, 1], [0, 5], [3, 7]][p.f];
      const g = this.reelCanvas.getContext('2d');
      g.fillStyle = '#140a1f';
      g.fillRect(0, 0, 256 * FRAMES, 340);
      this.frames = Array.from({ length: FRAMES }, (_, f) => {
        const x = Float32Array.from({ length: DOTS }, (_, i) => (((u[(f * DOTS + i) >> 2] >> ((i & 3) * 2)) & 3) / 3) * 2 - 1);
        const c = canvas(384);
        const q = c.getContext('2d');
        paper(q, 384);
        lines(q, x, INKS[inks[f > 3 && f < 9 ? 1 : 0]], 384);
        // the strip runs from right to left, like Persian: so the pictures lie the other way round
        const at = (FRAMES - 1 - f) * 256;
        g.drawImage(c, at + 14, 56, 228, 228);
        g.fillStyle = '#fbf6ea';
        for (let i = 0; i < 4; i++) for (const y of [14, 300]) g.beginPath(), g.roundRect(at + 16 + i * 64, y, 32, 25, 6), g.fill();
        return c;
      });
      this.reelMap.needsUpdate = true;
      this.f = -1;
    }
    if (!before) this.f = -1;
    this.robot.feel(SPEEDS[p.sp] < 12 ? 'think' : p.same ? 'happy' : 'wow');
  }

  safe(p) {
    if (p.end) {
      this.put(0, (g) => paper(g));
      RULES.forEach(([text, color], i) => this.sign(i, text, 0.95, 2.95 - i * 1.8, 5.9, color, 1.3));
      return this.robot.feel('happy');
    }
    this.put(0, (g) => (p.q >= 0 ? scene(g, p.q) : birthday(g, p.found)));
    if (p.q >= 0 && p.v !== null) this.sign(0, p.v === RIGHT[p.q] ? 'آفرین!' : 'مواظب باش!', 0.95, -0.9, 4.6, p.v === RIGHT[p.q] ? '#59b56d' : '#e5644e', 1.4, 0.06);
    this.robot.feel(p.q >= 0 ? (p.v === null ? 'calm' : p.v === RIGHT[p.q] ? 'happy' : 'sad') : p.found.length === SPOTS ? 'happy' : 'think');
  }

  sign(i, text, x, y, w, color, h = 0.95, r = 0) {
    const m = this.signs[i];
    const key = `${text}${color}${this.fontReady}`;
    if (m.key !== key) {
      m.key = key;
      const had = !!m.material.map;
      m.material.map?.dispose();
      m.material.map = strip(text, { w: Math.round((w / h) * 128), size: 82, paper: color, ink: '#1b1408' });
      if (!had) m.material.needsUpdate = true;
    }
    m.visible = true;
    m.scale.set(w, h, 1);
    m.position.set(x, y, 1);
    m.rotation.z = r;
  }

  /** Little squares of snow fall off a canvas. */
  crumble(b, n) {
    if (this.calm || this.small) return;
    const { x, y, w } = PLACES[this.layout][b];
    for (let i = 0; i < n; i++) {
      const bit = this.bits[(this.nextBit = (this.nextBit + 1) % this.bits.length)];
      Object.assign(bit, { life: 1, at: V(x + (Math.random() - 0.5) * w, y + (Math.random() - 0.5) * w, 0.45), v: V((Math.random() - 0.5) * 1.6, Math.random() * 1.8, 0.6 + Math.random() * 1.6), r: Math.random() * 6, s: 0.07 + Math.random() * 0.11 });
    }
  }

  // ---- fingers ----
  /** Where on the big canvas a pixel lies, 0..1 from the upper left; null outside. */
  spot(x, y) {
    const place = PLACES.one[0];
    const q = this.at(x, y, 0.35);
    const [u, v] = [(q.x - place.x) / place.w + 0.5, 0.5 - (q.y - place.y) / place.w];
    return u >= 0 && u < 1 && v >= 0 && v < 1 ? [u, v] : null;
  }

  dotUnder(x, y) {
    const { p } = this.state;
    if (PAINT_SCREENS[this.state.s] !== 'paint' || p.on) return -1;
    const q = this.spot(x, y);
    if (!q) return -1;
    const [c, r] = q.map((n) => Math.floor(n * SIZE - 2));
    return c < 0 || r < 0 || c > SIDE - 2 || r > SIDE - 2 ? -1 : r * SIDE + c;
  }

  wetInk(dots) {
    for (const i of dots) this.wet.set(i, this.time + 2);
    this.sheet();
  }

  mistakeAt(x, y) {
    const q = this.spot(x, y);
    if (!q) return -1;
    return Array.from({ length: SPOTS }, (_, i) => i).findIndex((i) => {
      const [a, b, r] = spotAt(i);
      return !this.state.p.found.includes(i) && Math.hypot(q[0] * 512 - a, q[1] * 512 - b) < r + 6;
    });
  }

  frame(dt) {
    if (!this.state) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const k = this.calm ? 1 : 1 - Math.exp(-6 * dt);
    const screen = PAINT_SCREENS[this.state.s];
    // the painter
    if (screen === 'paint' && this.queue.length && (this.wait -= dt) <= 0) {
      const next = this.queue.shift();
      this.step = next[0];
      this.wait = this.state.p.looks === 1 ? 0.6 : 0.2;
      this.brush(...next);
      this.onChange();
    }
    // the film
    if (screen === 'film') {
      const v = SPEEDS[this.state.p.sp];
      this.reelAt = ((this.reelAt ?? 0) + dt * v) % (FRAMES * 1000);
      const f = Math.floor(this.reelAt) % FRAMES;
      if (f !== this.f) {
        this.f = f;
        this.put(0, (g) => g.drawImage(this.frames[f], 0, 0, EDGE, EDGE));
        if (v < 12) this.onSound('click');
      }
      // stands still in front of the lamp, then jumps on, like a real projector
      const rest = this.reelAt % 1;
      const go = v >= 12 ? 0 : Math.max(0, (rest - 0.75) / 0.25);
      // the plane shows ten pictures; its middle is the border between two of them
      this.reelMap.offset.x = (FRAMES - 1 - (f + go * go * (3 - 2 * go)) + 0.5 - 5) / FRAMES;
    }
    // easels
    const places = PLACES[this.layout];
    this.boards.forEach((b, i) => {
      const goal = places[i];
      b.visible = !!goal;
      if (!goal) return void (b.now = null);
      b.now ??= i ? { ...goal, x: goal.x - 3 } : { ...goal };
      for (const key of ['x', 'y', 'w']) b.now[key] += (goal[key] - b.now[key]) * k;
      b.position.set(b.now.x, b.now.y, 0);
      b.scale.setScalar(b.now.w);
    });
    this.fall(dt);
    this.robot.frame(dt, this.calm);
    const busy = screen === 'paint' && this.state.p.on && this.step < LOOKS[this.state.p.looks];
    if (busy && !this.calm) this.robot.arms[1].rotation.set(-1.5 + Math.sin(this.time * 9) * 0.25, 0, 0.5 + Math.cos(this.time * 7) * 0.35);
    this.look();
    this.renderer.render(this.scene, this.camera);
  }

  fall(dt) {
    const m = (this.dummy ??= new THREE.Object3D());
    const { x, y, w, h } = this.pane;
    for (let i = 0; i < 90; i++) {
      const v = (Math.sin(i * 91.7) * 43758.5) % 1;
      const u = Math.abs((Math.sin(i * 37.3) * 9631.7) % 1);
      const fall = (((this.time * (0.05 + Math.abs(v) * 0.05) + Math.abs(v) * 7) % 1) + 1) % 1;
      m.position.set(x + 0.08 + u * (w - 0.16) + Math.sin(this.time + i) * 0.05, y + (1 - fall) * h, -2.55);
      const top = y + h - w / 2;
      const out = m.position.y > top && Math.hypot(m.position.x - x - w / 2, m.position.y - top) > w / 2 - 0.06;
      m.rotation.set(0, 0, 0);
      m.scale.setScalar(out || m.position.x < x + 0.05 || m.position.x > x + w - 0.05 ? 0 : 0.6 + Math.abs(v) * 0.9);
      m.updateMatrix();
      this.flakes.setMatrixAt(i, m.matrix);
    }
    this.flakes.instanceMatrix.needsUpdate = true;
    this.bits.forEach((b, i) => {
      if (b.life > 0) {
        b.v.y -= 9 * dt;
        b.at.addScaledVector(b.v, dt);
        if (b.at.y < FLOOR + 0.05) (b.at.y = FLOOR + 0.05), b.v.set(0, 0, 0), (b.life -= dt / 1.6);
        m.position.copy(b.at);
        m.rotation.set(b.r * b.at.y, b.r, 0);
        m.scale.setScalar(b.s * Math.min(1, b.life * 2));
      } else m.scale.setScalar(0);
      m.updateMatrix();
      this.crumbs.setMatrixAt(i, m.matrix);
    });
    this.crumbs.instanceMatrix.needsUpdate = true;
  }

  look() {
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(10.9 / 2 / tan, 10.9 / 2 / tan / this.camera.aspect);
    const sway = this.calm ? 0 : 1;
    const center = V(0.05, 0.2, 0);
    this.camera.position.set(0.03 * Math.sin(this.time * 0.3) * sway, 0.05 + 0.012 * Math.sin(this.time * 0.22) * sway, 1).normalize().multiplyScalar(far).add(center);
    this.camera.lookAt(center);
  }

  at(x, y, z = 0) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return ray.ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -z), V(0, 0, 0)) ?? V(0, 0, 0);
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
