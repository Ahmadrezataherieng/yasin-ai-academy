// The station of words: a big board for the sentence, stacks of crates for the
// words that could come next, and a toy train that carries the chosen ones.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wood, glowTexture } from '../stage/textures.js';
import { strip, texture } from '../ai/art.js';
import { Robot } from '../ai/robot.js';
import { nameOf } from '../ai/state.js';
import { fa } from '../util.js';
import { AMOUNTS, BOOK, END, capital, followers, pieces, wordsOf } from './mind.js';
import { TALK_SCREENS, TRUTH, ended, optionsOf, watched } from './state.js';
import { CLAIMS, ENDS, SAMPLE } from './panel.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FLOOR = -1.45;
const COLUMNS = [4.35, 2.15, -0.05, -2.25]; // the first one on the right, like Persian
const HIGH = 3; // tallest stack
const PAINT = ['#ffc04d', '#4fb3a5', '#e5744e', '#8f8bd8'];
const SLOT = 2.55;
const NEXT_X = -4.4; // where the next, empty wagon waits
const TRACK = { y: -4.35, z: 2.3 };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const mess = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const show = (word) => (word === END ? 'نقطه' : word);

/** What is on the platform, the board and the train. `told` words of the story are out by now. */
export function plan(state, told) {
  const { w } = state;
  const screen = TALK_SCREENS[state.s];
  const out = { screen, board: '', crates: [], cargo: [], gap: false, strips: [], blocks: [], mood: 'calm', pick: null };
  const chance = (list, pick) => {
    const seen = list.filter(([word, p], i) => i < 4 && (p > 0.01 || word === pick));
    const chosen = list.find(([word]) => word === pick);
    if (chosen && !seen.includes(chosen)) seen[Math.min(3, seen.length)] = chosen;
    return seen.map(([word, p]) => ({ word, h: Math.max(0.78, p * HIGH), n: 1, label: p < 0.01 ? 'خیلی کم' : `${fa(Math.round(p * 100))}٪` }));
  };
  if (screen === 'guess') {
    const x = ENDS[w.k];
    const words = x.start.split(' ');
    const sure = x.ends.length === 1;
    out.board = w.open && sure ? `${x.start} ${x.ends[0]}` : `${x.start}\u00a0…`;
    out.cargo = w.open && sure ? [...words, x.ends[0]] : words;
    out.gap = !(w.open && sure);
    if (w.open && !sure) out.crates = x.ends.map((word) => ({ word, h: 1.25, n: 1, label: '' }));
    out.mood = w.open ? (sure ? 'happy' : 'wow') : 'think';
  } else if (screen === 'read') {
    const total = AMOUNTS[w.n] + w.own.length;
    const word = watched(w);
    out.board = w.own.length && w.q < 0 ? w.own.at(-1) : w.n ? BOOK[AMOUNTS[w.n] - 1].join(' ') : 'کتابِ قصه';
    out.cargo = total ? [word] : [];
    out.gap = total > 0;
    if (total) {
      const list = followers(word, w.own, AMOUNTS[w.n]);
      const most = Math.max(4, ...list.map(([, n]) => n));
      const mine = w.own.length && w.q < 0 ? wordsOf(w.own.at(-1))[1] ?? END : null;
      const seen = list.slice(0, 4);
      const own = list.find(([x]) => x === mine);
      if (own && !seen.includes(own)) seen[3] = own;
      out.crates = seen.map(([x, n]) => ({ word: x, h: (n * HIGH) / most, n, label: `${fa(n)} بار`, glow: x === mine }));
    }
    out.mood = total ? (w.own.length ? 'happy' : 'think') : 'calm';
  } else if (screen === 'write') {
    const said = w.say.slice(0, told).filter((x) => x !== END);
    const done = ended(w) && told >= w.say.length;
    out.cargo = said;
    out.board = said.join(' ') + (done ? '.' : said.length ? '\u00a0…' : 'یه قصه بگو!');
    out.gap = !done;
    out.pick = told < w.say.length ? w.say[told] : null;
    if (!done) out.crates = chance(optionsOf(w, w.say.slice(0, told)), out.pick);
    out.mood = done ? (w.heat === 2 ? 'wow' : 'happy') : 'think';
  } else if (screen === 'piece') {
    out.board = w.tx || SAMPLE;
    out.blocks = pieces(w.tx || SAMPLE, w.glue);
    out.mood = w.glue ? 'happy' : 'think';
  } else if (w.end) {
    out.board = 'هوش مصنوعی حدس می‌زنه';
    out.strips = ['کلی متن می‌خونه', 'کلمه‌ی بعدی رو حدس می‌زنه', 'گاهی از خودش درمیاره، پس چک کن!'].map((text, i) => ({ text, x: 1.05, y: 1.75 - i * 1.25, w: 8.4, paper: PAINT[i] }));
    out.mood = 'happy';
  } else if (w.quiz >= 0) {
    out.board = CLAIMS[w.quiz].q;
    if (w.vote !== null) out.strips = [{ text: TRUTH[w.quiz] ? 'راسته!' : 'ساختگیه!', x: 1.05, y: 0.3, w: 6, h: 1.9, paper: TRUTH[w.quiz] ? '#59b56d' : '#e5644e', r: 0.07 }];
    else out.strips = [{ text: 'راست؟', x: 3.2, y: 0.3, w: 3.7, h: 1.3, paper: '#59b56d', r: 0.05 }, { text: 'ساختگی؟', x: -0.9, y: 0.3, w: 3.7, h: 1.3, paper: '#e5644e', r: -0.05 }];
    out.mood = w.vote === null ? 'calm' : w.vote === TRUTH[w.quiz] ? 'wow' : 'happy';
  } else if (w.who) {
    const { list } = capital(w.who, w.more);
    out.board = `پایتختِ ${w.who}، ${list[0][0]}!`;
    out.cargo = ['پایتختِ', w.who, list[0][0]];
    out.crates = chance(list);
    out.pick = list[0][0];
    out.mood = 'happy';
  } else {
    out.board = 'پایتختِ کجا؟';
    out.cargo = ['پایتختِ'];
    out.gap = true;
  }
  return out;
}

export class TalkStage {
  constructor(el, { small = false, calm = false, onChange = () => {} } = {}) {
    Object.assign(this, { canvas: el, calm, onChange, small });
    this.renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    this.region = { w: 1, h: 1 };
    this.time = 0;
    this.told = 0;
    this.wait = 0;
    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#0c2b2a');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.4;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    const lamp = (this.key = new THREE.SpotLight('#ffdcae', 1000, 0, 0.6, 0.8, 2));
    lamp.position.set(-4, 11, 14);
    lamp.target.position.set(0.4, -0.5, 0);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.02;
    Object.assign(lamp.shadow.camera, { near: 5, far: 40 });
    const cold = new THREE.DirectionalLight('#8fb4ff', 0.7);
    cold.position.set(8, 5, 4);
    scene.add(lamp, lamp.target, cold);
    this.maps = new Map(); // text -> texture
    this.build();
    this.robot = new Robot();
    this.robot.position.set(-4.65, FLOOR, 0.1);
    this.robot.rotation.y = 0.35;
    this.robot.scale.setScalar(0.93);
    scene.add(this.robot);
    this.fontReady = false;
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

  /** The same words on many crates share one picture. */
  words(text, o = {}) {
    const key = `${text}|${JSON.stringify(o)}`;
    let map = this.maps.get(key);
    if (map) this.maps.delete(key);
    else map = strip(text, o);
    this.maps.set(key, map); // newest last
    if (this.maps.size > 160) {
      const [old, gone] = this.maps.entries().next().value;
      gone.dispose();
      this.maps.delete(old);
    }
    return map;
  }

  build() {
    // evening sky with hills, seen between the posts
    const c = canvas(1024, 1024);
    const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 1024);
    [[0, '#0a1f38'], [0.42, '#27406b'], [0.56, '#8a5a78'], [0.64, '#e58a5e'], [0.7, '#f5b86a']].forEach(([at, color]) => sky.addColorStop(at, color));
    g.fillStyle = sky;
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 130; i++) (g.fillStyle = `rgba(255,248,225,${0.25 + mess(i, 3) * 0.7})`), g.beginPath(), g.arc(mess(i, 1) * 1024, mess(i, 2) * 460, 0.6 + mess(i, 4) * 1.5, 0, 7), g.fill();
    for (const [base, height, color, k] of [[640, 70, '#5d4a6b', 1], [690, 60, '#2f3a56', 2], [735, 40, '#152a38', 3]]) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, 1024);
      for (let x = 0; x <= 1024; x += 8) g.lineTo(x, base - Math.abs(Math.sin(x * 0.006 * k + k * 2)) * height - Math.sin(x * 0.021 + k) * 9);
      g.lineTo(1024, 1024);
      g.fill();
    }
    const back = this.mesh(new THREE.PlaneGeometry(46, 34), new THREE.MeshBasicMaterial({ map: texture(c), toneMapped: false }), this.scene, 0, 1.6, -13);
    back.castShadow = back.receiveShadow = false;

    const oak = new THREE.MeshStandardMaterial({ map: wood('#8a5a34', '#4a2a15', 1024, 256, 4), roughness: 0.6 });
    const dark = new THREE.MeshStandardMaterial({ map: wood('#5a3a26', '#2c1a0f', 1024, 256, 7), roughness: 0.6 });
    const iron = new THREE.MeshStandardMaterial({ color: '#26343a', metalness: 0.7, roughness: 0.45 });
    // platform with a yellow line
    this.mesh(new THREE.BoxGeometry(40, 3.2, 3.6), new THREE.MeshStandardMaterial({ color: '#4b5a62', roughness: 0.9 }), this.scene, 0, FLOOR - 1.6, -0.75);
    this.mesh(new THREE.BoxGeometry(40, 0.1, 0.34), new THREE.MeshStandardMaterial({ color: '#e9b949', roughness: 0.7 }), this.scene, 0, FLOOR + 0.01, 0.8);
    // posts and roof beam
    for (const x of [-6.1, 6.3]) {
      this.mesh(new THREE.BoxGeometry(0.36, 9, 0.36), dark, this.scene, x, 3, -1.6);
    }
    this.mesh(new THREE.BoxGeometry(16, 0.4, 0.6), dark, this.scene, 0.1, 5.55, -1.3);
    // the board, on two chains
    this.mesh(new RoundedBoxGeometry(11.1, 2.36, 0.3, 4, 0.12), oak, this.scene, 0.1, 3.72, -1.1);
    for (const x of [-4.4, 4.6]) this.mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.8, 8), iron, this.scene, x, 5.2, -1.1);
    this.boardCanvas = canvas(1600, 312);
    this.boardMap = texture(this.boardCanvas);
    this.mesh(new THREE.PlaneGeometry(10.65, 2.076), new THREE.MeshBasicMaterial({ map: this.boardMap, toneMapped: false }), this.scene, 0.1, 3.72, -0.94).castShadow = false;
    const glow = glowTexture();
    for (const x of [-5.3, 5.5]) {
      this.mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false }), this.scene, x, 5.05, -0.9).castShadow = false;
      const halo = this.mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: glow, color: '#ffb850', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), this.scene, x, 5.05, -0.7);
      halo.castShadow = halo.receiveShadow = false;
    }
    // track
    this.mesh(new THREE.PlaneGeometry(44, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2c3a3c', roughness: 1 }), this.scene, 0, TRACK.y - 0.2, 6);
    for (let x = -10; x <= 10; x += 0.85) this.mesh(new THREE.BoxGeometry(0.36, 0.14, 1.9), dark, this.scene, x, TRACK.y - 0.13, TRACK.z);
    for (const z of [-0.55, 0.55]) this.mesh(new THREE.BoxGeometry(44, 0.13, 0.1), iron, this.scene, 0, TRACK.y, TRACK.z + z);

    // the train
    this.train = new THREE.Group();
    this.scene.add(this.train);
    this.iron = iron;
    this.oak = oak;
    this.wagons = [];
    this.loco = this.buildLoco();
    this.crateGeo = new RoundedBoxGeometry(1, 1, 1, 3, 0.05);
    this.face = new THREE.PlaneGeometry(1, 1);
    this.paints = PAINT.map((color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.5 }));
    this.lit = new THREE.MeshPhysicalMaterial({ color: '#fff0c4', emissive: '#ffb52e', emissiveIntensity: 0.65, roughness: 0.4 });
    this.columns = COLUMNS.map((x, c) => {
      const boxes = Array.from({ length: 8 }, () => {
        const m = this.mesh(this.crateGeo, this.paints[c], this.scene, x, FLOOR, -0.55);
        m.visible = false;
        return Object.assign(m, { h: 0 });
      });
      return { x, boxes, face: this.sign(1.92), label: this.sign(1.75) };
    });
    this.signs = [];
    this.blocks = [];
  }

  sign(w) {
    const m = this.mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }), this.scene);
    m.castShadow = m.receiveShadow = m.visible = false;
    m.scale.set(w, 0.66, 1);
    return m;
  }

  wheels(parent, xs, r = 0.3) {
    const geo = (this.wheelGeo ??= new THREE.CylinderGeometry(1, 1, 0.16, 28).rotateX(Math.PI / 2));
    const red = (this.wheelMat ??= new THREE.MeshPhysicalMaterial({ color: '#c8402c', roughness: 0.4, clearcoat: 0.6 }));
    const hub = (this.hubMat ??= new THREE.MeshStandardMaterial({ color: '#f0cf8c', roughness: 0.4 }));
    return xs.map((x) => {
      const m = this.mesh(geo, red, parent, x, r + 0.06, 0.72);
      m.scale.set(r, r, 1);
      this.mesh(new THREE.BoxGeometry(1.5, 0.24, 0.2), hub, m);
      return m;
    });
  }

  buildLoco() {
    const g = new THREE.Group();
    const red = new THREE.MeshPhysicalMaterial({ color: '#d8492f', roughness: 0.35, clearcoat: 0.8 });
    const teal = new THREE.MeshPhysicalMaterial({ color: '#1f7a72', roughness: 0.35, clearcoat: 0.8 });
    const brass = new THREE.MeshStandardMaterial({ color: '#e6b657', metalness: 0.8, roughness: 0.3 });
    this.mesh(new RoundedBoxGeometry(2.5, 0.3, 1.2, 3, 0.08), this.oak, g, 0, 0.62, 0);
    this.mesh(new RoundedBoxGeometry(1, 1.5, 1.15, 4, 0.1), red, g, -0.65, 1.5, 0);
    this.mesh(new RoundedBoxGeometry(1.3, 0.16, 1.4, 3, 0.07), teal, g, -0.65, 2.3, 0);
    this.mesh(new THREE.PlaneGeometry(0.55, 0.5), new THREE.MeshBasicMaterial({ color: '#ffdf9a', toneMapped: false }), g, -0.65, 1.75, 0.585).castShadow = false;
    this.mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.4, 32).rotateZ(Math.PI / 2), teal, g, 0.5, 1.25, 0);
    this.mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.1, 32).rotateZ(Math.PI / 2), brass, g, 0.35, 1.25, 0);
    this.mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.62, 24), red, g, 0.8, 1.95, 0);
    this.wheels(g, [-0.7, 0.1, 0.8], 0.33);
    g.position.set(12, TRACK.y, TRACK.z);
    this.train.add(g);
    // three small clouds
    this.smoke = Array.from({ length: 4 }, () => {
      const m = this.mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshStandardMaterial({ color: '#f3ede2', transparent: true, opacity: 0.6, roughness: 1 }), g);
      m.castShadow = false;
      return m;
    });
    return g;
  }

  wagon(i) {
    return (this.wagons[i] ??= (() => {
      const g = new THREE.Group();
      this.mesh(new RoundedBoxGeometry(2.25, 0.26, 1.25, 3, 0.08), this.oak, g, 0, 0.6, 0);
      this.mesh(new THREE.BoxGeometry(0.4, 0.08, 0.12), this.iron, g, 1.27, 0.55, 0);
      this.wheels(g, [-0.65, 0.65]);
      const box = this.mesh(this.crateGeo, this.paints[i % 4], g, 0, 1.28, 0);
      box.scale.set(2.08, 1.1, 1.1);
      const face = this.mesh(this.face, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }), g, 0, 1.28, 0.57);
      face.castShadow = false;
      face.scale.set(1.96, 0.9, 1);
      Object.assign(g, { box, face, x: null });
      this.train.add(g);
      return g;
    })());
  }

  dispose() {
    for (const map of this.maps.values()) map.dispose();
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
    const old = this.state;
    this.state = state;
    const { say } = state.w;
    const before = old?.w.say ?? [];
    const same = old && old.s === state.s && before.every((x, i) => x === say[i]);
    if (!same) this.told = old && old.s === state.s ? 0 : say.length;
    if (this.calm) this.told = say.length;
    this.told = Math.min(this.told, say.length);
    if (this.told < say.length && same && before.length === this.told) this.wait = 0.55;
    const ready = document.fonts.check('400 60px Lalezar', 'گربه');
    if (ready !== this.fontReady) {
      this.fontReady = ready;
      for (const map of this.maps.values()) map.dispose();
      this.maps.clear();
      this.robot.title = undefined;
      this.written = undefined;
      for (const g of this.wagons) g.word = undefined;
    }
    this.robot.call(nameOf(state.a));
    this.set();
  }

  set() {
    const p = (this.plan = plan(this.state, this.told));
    this.robot.feel(p.mood);
    if (p.board !== this.written) this.chalk(p.board);
    // crates
    this.columns.forEach((col, c) => {
      const goal = p.crates[c];
      col.goal = goal;
      const lit = goal && (goal.glow || goal.word === p.pick);
      col.boxes.forEach((m, i) => (m.material = lit ? this.lit : this.paints[(c + i * 0) % 4]));
      if (goal && col.word !== goal.word) for (const m of col.boxes) m.h = 0;
      col.word = goal?.word;
      col.face.visible = !!goal;
      col.label.visible = !!goal?.label;
      if (!goal) return;
      this.dress(col.face, this.words(show(goal.word), { w: 352, h: 128, size: 92, paper: null, ink: '#231708' }));
      if (goal.label) this.dress(col.label, this.words(goal.label, { w: 340, h: 128, size: 100, paper: null, ink: '#fff6e4' }));
    });
    // train: only the last words are in the picture
    const n = p.cargo.length;
    const empty = p.gap || !n;
    this.train.visible = !p.blocks.length && !p.strips.length;
    const first = NEXT_X + (empty ? SLOT : 0.8);
    p.cargo.forEach((word, i) => {
      const g = this.wagon(i);
      g.goal = first + (n - 1 - i) * SLOT;
      if (g.word !== word || !g.visible) {
        g.word = word;
        this.dress(g.face, this.words(show(word), { w: 448, h: 206, size: 122, paper: null, ink: '#231708' }));
        const from = this.columns.find((col) => col.word === word || (this.lastPick === word && col.x === this.lastX));
        g.jump = this.calm ? 1 : 0;
        g.from = this.lastPick === word ? this.lastX : from?.x ?? null;
      }
      g.loaded = true;
    });
    const spare = this.wagon(n);
    spare.word = undefined;
    spare.loaded = false;
    spare.goal = empty ? NEXT_X : null;
    this.wagons.forEach((g, i) => {
      g.visible = i < n || (i === n && empty);
      if (!g.visible) g.x = null;
      g.box.visible = g.face.visible = !!g.loaded;
    });
    this.loco.goal = first + Math.max(n, 0) * SLOT + 0.1;
    if (!n) this.loco.goal = NEXT_X + SLOT + 0.1;
    this.lastPick = null;
    // big strips
    p.strips.forEach((s, i) => {
      const h = s.h ?? 1.0;
      const m = (this.signs[i] ??= this.sign(1));
      this.dress(m, this.words(s.text, { w: Math.round((s.w / h) * 128), size: 82, paper: s.paper, ink: '#1b1408' }));
      m.visible = true;
      m.scale.set(s.w, h, 1);
      m.position.set(s.x, s.y, 1.1);
      m.rotation.z = s.r ?? 0;
    });
    this.signs.slice(p.strips.length).forEach((m) => (m.visible = false));
    this.lay(p.blocks);
  }

  dress(m, map) {
    if (m.material.map === map) return;
    const had = !!m.material.map;
    m.material.map = map;
    if (!had) m.material.needsUpdate = true;
  }

  chalk(text) {
    this.written = text;
    const g = this.boardCanvas.getContext('2d');
    const [W, H] = [1600, 312];
    g.fillStyle = '#10181b';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#1a262a';
    for (let x = 0; x < W; x += 80) for (const y of [8, 160]) g.beginPath(), g.roundRect(x + 3, y, 74, 144, 8), g.fill();
    g.direction = 'rtl';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffc862';
    const words = text.split(' ');
    let size = 176;
    let lines;
    for (; ; size -= 8) {
      g.font = `400 ${size}px Lalezar, Vazirmatn, Tahoma`;
      lines = [''];
      for (const x of words) {
        const next = `${lines.at(-1)} ${x}`.trim();
        if (g.measureText(next).width > W - 80 && lines.at(-1)) lines.push(x);
        else lines[lines.length - 1] = next;
      }
      if (size < 60 || (lines.length * size * 1.08 < H + 14 && lines.every((l) => g.measureText(l).width <= W - 60))) break;
    }
    lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.08 + size * 0.05));
    this.boardMap.needsUpdate = true;
  }

  /** The sentence in pieces, each with its number. */
  lay(list) {
    const wide = (t) => 0.55 + 0.34 * [...t].length;
    const place = (k) => {
      const rows = [[]];
      let left = 8.7 / k;
      for (const b of list) {
        const q = wide(b.t) + 0.12;
        if (left < q) rows.push([]), (left = 8.7 / k);
        rows.at(-1).push(b);
        left -= q;
      }
      return rows;
    };
    let k = 1.35;
    let rows = place(k);
    while (rows.length * 1.5 * k > 5.6 && k > 0.5) rows = place((k -= 0.05));
    let i = 0;
    const latin = /^[\x20-\x7e]+$/.test(this.plan.board);
    rows.forEach((r, y) => {
      let x = 5.4;
      if (latin) r.reverse(); // left to right
      for (const b of r) {
        const q = wide(b.t) * k;
        const m = (this.blocks[i] ??= (() => {
          const box = this.mesh(this.crateGeo, this.paints[0], this.scene);
          box.face = this.sign(1);
          return box;
        })());
        const key = `${b.t}${b.id}`;
        if (m.key !== key) (m.key = key), (m.pop = this.calm ? 1 : 0);
        m.material = this.paints[b.word % 4];
        m.visible = m.face.visible = true;
        m.size = [q, 1.32 * k, 0.6];
        m.position.set(x - q / 2, 1.75 - 0.66 * k - y * 1.46 * k, 1.5);
        m.face.position.copy(m.position).add(V(0, 0, 0.32));
        m.face.scale.set(q * 0.96, 1.26 * k, 1);
        this.dress(m.face, this.token(b, q / k));
        x -= q + 0.12 * k;
        i++;
      }
    });
    this.blocks.slice(i).forEach((m) => ((m.visible = m.face.visible = false), (m.key = '')));
  }

  token(b, w) {
    const key = `token ${b.t} ${b.id}`;
    if (!this.maps.has(key)) {
      const c = canvas(Math.round(w * 100), 132);
      const g = c.getContext('2d');
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.direction = 'rtl';
      g.fillStyle = '#231708';
      g.font = '400 66px Lalezar, Vazirmatn, Tahoma';
      g.fillText(b.t, c.width / 2, 46, c.width - 10);
      g.font = '800 34px Vazirmatn, Tahoma';
      g.fillText(fa(b.id).replace('٬', ''), c.width / 2, 103, c.width - 10);
      this.maps.set(key, texture(c));
    }
    return this.maps.get(key);
  }

  /** The word of the stack under a pixel. */
  crateAt(x, y) {
    const p = this.at(x, y);
    const c = this.columns.findIndex((col) => col.goal && Math.abs(p.x - col.x) < 1.05 && p.y > FLOOR - 0.2 && p.y < FLOOR + col.goal.h + 0.9);
    return c < 0 ? null : this.columns[c].goal.word;
  }

  frame(dt) {
    if (!this.plan) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const k = this.calm ? 1 : 1 - Math.exp(-7 * dt);
    const { say } = this.state.w;
    if (this.told < say.length && (this.wait -= dt) <= 0) {
      this.lastPick = say[this.told];
      this.lastX = this.columns.find((col) => col.word === this.lastPick)?.x ?? null;
      this.told++;
      this.wait = 0.8;
      const pick = this.lastPick;
      this.set();
      if (pick !== END) this.robot.joy = Math.max(this.robot.joy, 0.3);
      this.onChange();
    }
    this.columns.forEach((col) => {
      const { goal } = col;
      const each = goal ? goal.h / goal.n : 0;
      let top = 0;
      col.boxes.forEach((m, i) => {
        const h = goal && i < Math.min(goal.n, 8) ? each : 0;
        m.h += (h - m.h) * k;
        m.visible = m.h > 0.02;
        m.scale.set(1.98, Math.max(0.01, m.h - 0.03), 1.05);
        m.position.y = FLOOR + 0.06 + top + m.h / 2;
        top += m.h;
      });
      if (!goal) return;
      const tall = Math.min(0.7, Math.max(0.4, each));
      col.face.scale.set(tall * 2.75, tall, 1);
      col.face.position.set(col.x, FLOOR + 0.06 + Math.max(0.16, Math.min(each, top) / 2), -0.01);
      col.label.position.set(col.x, FLOOR + 0.44 + top, -0.1);
    });
    let speed = 0;
    const slide = (g) => {
      g.x ??= g.goal - 5;
      const d = (g.goal - g.x) * k * 0.8;
      g.x += d;
      speed = Math.max(speed, Math.abs(d) / Math.max(dt, 1e-3));
      g.position.set(g.x, TRACK.y, TRACK.z);
      g.traverse((m) => m.geometry === this.wheelGeo && (m.rotation.z -= d / 0.3));
    };
    this.wagons.forEach((g) => {
      if (!g.visible) return;
      slide(g);
      if (!g.loaded) return;
      g.jump = Math.min(1, (g.jump ?? 1) + dt / 0.5);
      const t = 1 - (1 - g.jump) ** 2;
      const dx = g.from === null || g.from === undefined ? 0 : (g.from - g.x) * (1 - t);
      for (const [m, z] of [[g.box, 0], [g.face, 0.57]]) m.position.set(dx, 1.28 + (1 - t) * 1.9 + Math.sin(t * Math.PI) * 1.1, z - (1 - t) * 1.6);
    });
    this.loco.x ??= this.loco.goal;
    slide(this.loco);
    this.smoke.forEach((m, i) => {
      const t = (this.time * (0.25 + Math.min(1, speed) * 0.2) + i / 4) % 1;
      m.position.set(0.8 - t * 0.9, 2.35 + t * 1.3, 0);
      m.scale.setScalar(0.35 + t * 1.1);
      m.material.opacity = 0.5 * (1 - t);
    });
    for (const m of this.blocks) {
      if (!m.visible) continue;
      m.pop = Math.min(1, (m.pop ?? 1) + dt / 0.35);
      const s = m.pop < 1 ? 1 + Math.sin(m.pop * Math.PI) * 0.16 : 1;
      m.scale.set(m.size[0] * s, m.size[1] * s, m.size[2]);
    }
    this.robot.frame(dt, this.calm);
    this.look();
    this.renderer.render(this.scene, this.camera);
  }

  look() {
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(10.7 / 2 / tan, 11.9 / 2 / tan / this.camera.aspect);
    const sway = this.calm ? 0 : 1;
    const center = V(0.1, -0.05, 0);
    this.camera.position.set(0.03 * Math.sin(this.time * 0.3) * sway, 0.045 + 0.012 * Math.sin(this.time * 0.22) * sway, 1).normalize().multiplyScalar(far).add(center);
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
