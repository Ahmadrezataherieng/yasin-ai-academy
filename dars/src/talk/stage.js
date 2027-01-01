// The radio studio: a wall that shows the map of the pieces, and the robot at
// the microphone. The stage speaks: it goes through the pieces of a sentence
// at the speed of the voice and tells the show what has to be heard.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wood } from '../stage/textures.js';
import { strip, texture } from '../ai/art.js';
import { Robot } from '../ai/robot.js';
import { nameOf } from '../ai/state.js';
import { fa } from '../util.js';
import { COLS, GO, GO_TEXT, LINES, bookOf, chances, lineOf, sentence, showOf, slotOf, slotsOf, speech } from './mind.js';
import { judge, odd, simple } from './sense.js';
import { TALK_SCREENS, full } from './state.js';
import { ENDS, pieceText } from './panel.js';

const W = 1600;
const H = 920;
const WALL = { w: 9.6, h: 5.52, y: 2.05 };
const COLOURS = ['#ffc04d', '#62d5c3', '#ff8a5c'];
const X = [1330, 800, 270]; // columns on the wall, the first one on the right, like Persian
const FONT = (size, weight = 800) => `${weight} ${size}px Vazirmatn, sans-serif`;
const TITLE = 2.4; // seconds of the radio show before and after the sentences
const PAUSE = 0.9;
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const ease = (x) => x * x * (3 - 2 * x);
const clamp = (x) => Math.max(0, Math.min(1, x));

/** What the robot says right now: a name for the moment and the pieces. */
export function lineNow(state) {
  const { w } = state;
  const screen = TALK_SCREENS[state.s];
  if (screen === 'talk') return { key: `t${w.no}`, say: w.say };
  if (screen === 'fake') return w.trap ? { key: `x${w.tn}-${w.no}`, say: w.trap.s } : { key: 'ask', say: w.ask ? w.say : [] };
  return { key: screen, say: [] };
}
/** The plan of the radio show: [{at, say, list, d}] and its length. */
export function airtime(w) {
  let at = TITLE;
  const lines = showOf(w).map((say) => {
    const list = speech(w, say);
    const d = list.at(-1).at + list.at(-1).d;
    const line = { at, say, list, d };
    at += d + PAUSE;
    return line;
  });
  return { lines, long: at + TITLE };
}

export class TalkStage {
  told = 0; // pieces of the sentence that are out
  saying = null; // {list, t, end} while he speaks
  air = null; // the radio show: {id, t, lines, long}
  constructor(el, { small = false, calm = false, onChange = () => {}, onSay = () => {}, onAir = () => {}, mouth = null } = {}) {
    Object.assign(this, { canvas: el, calm, small, onChange, onSay, onAir, mouth });
    this.renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    this.region = { w: 1, h: 1 };
    this.time = 0;
    this.open = 0; // how far the mouth is open
    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#ffd3e4');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.7;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const lamp = (this.key = new THREE.SpotLight('#fff1e2', 900, 0, 0.5, 0.8, 2));
    lamp.position.set(-4.5, 6.5, 10);
    lamp.target.position.set(0, -1.6, 1.4);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.02;
    this.pink = new THREE.PointLight('#ff4f8b', 40, 14, 2);
    this.pink.position.set(5, -0.6, 1.6);
    const teal = new THREE.PointLight('#3fd8c8', 40, 14, 2);
    teal.position.set(-5, -0.6, 1.6);
    scene.add(lamp, lamp.target, this.pink, teal);
    this.build();
    this.look = new THREE.Vector4(0, 0.7, 0, 0);
  }

  build() {
    const add = (geo, mat, x, y, z, parent = this.scene) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const dark = new THREE.MeshStandardMaterial({ color: '#ff9cc4', roughness: 0.85 });
    add(new THREE.PlaneGeometry(40, 24), dark, 0, 3, -0.9);
    const slat = new THREE.MeshStandardMaterial({ map: wood('#ffe1b8', '#e9b679', 512, 512, 4), roughness: 0.6 });
    for (const m of [-1, 1]) for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.2, 9, 0.24), slat, m * (5.45 + i * 0.42), 2, -0.7);
    // the wall with the map
    add(new RoundedBoxGeometry(WALL.w + 0.36, WALL.h + 0.36, 0.3, 4, 0.14), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, metalness: 0.5 }), 0, WALL.y, -0.3);
    this.paper = canvas(W, H);
    this.g = this.paper.getContext('2d');
    this.map = texture(this.paper);
    this.wall = add(new THREE.PlaneGeometry(WALL.w, WALL.h), new THREE.MeshBasicMaterial({ map: this.map, toneMapped: false }), 0, WALL.y, -0.14);
    this.wall.castShadow = false;
    // desk, microphone, sign
    const top = new THREE.MeshPhysicalMaterial({ map: wood('#efc18a', '#cb9558', 1024, 512, 9), roughness: 0.4, clearcoat: 0.5 });
    add(new RoundedBoxGeometry(12, 0.3, 3.4, 4, 0.1), top, 0, -3.3, 1.9);
    add(new THREE.BoxGeometry(12, 3, 2.6), dark, 0, -4.9, 1.7);
    this.robot = new Robot();
    this.robot.scale.setScalar(0.94);
    this.robot.position.set(0, -3.15, 1.55);
    this.scene.add(this.robot);
    const steel = new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.95, roughness: 0.25 });
    const black = new THREE.MeshStandardMaterial({ color: '#17141f', roughness: 0.6 });
    const mic = (this.mic = new THREE.Group());
    mic.position.set(1.02, -3.15, 2.5);
    this.scene.add(mic);
    add(new THREE.CylinderGeometry(0.34, 0.38, 0.09, 40), black, 0, 0.05, 0, mic);
    add(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 12), steel, 0, 0.55, 0, mic);
    const head = new THREE.Group();
    head.position.set(-0.08, 1.2, 0);
    head.rotation.z = 0.5;
    mic.add(head);
    add(new THREE.CapsuleGeometry(0.19, 0.3, 8, 28), steel, 0, 0, 0, head);
    for (let i = 0; i < 5; i++) add(new THREE.TorusGeometry(0.195, 0.012, 8, 40).rotateX(Math.PI / 2), black, 0, 0.06 + i * 0.055, 0, head);
    this.sign = add(new RoundedBoxGeometry(2, 0.56, 0.2, 4, 0.1), new THREE.MeshStandardMaterial({ color: '#e0324f', emissive: '#ff2f55', emissiveIntensity: 0.15, roughness: 0.4 }), -3.3, -2.86, 2.1);
    const word = add(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: strip('روی آنتن', { paper: null, ink: '#fff6e4', w: 512, h: 128, size: 92 }), transparent: true, toneMapped: false }), 0, 0, 0.105, this.sign);
    word.castShadow = false;
  }

  dispose() {
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [o.material].flat()) m?.map?.dispose(), m?.dispose();
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  resize(region = this.region) {
    this.region = region;
    // the canvas fills the window; the region is the part beside the words
    this.w = this.canvas.clientWidth || 1;
    this.h = this.canvas.clientHeight || 1;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = region.w / region.h;
    this.camera.setViewOffset(region.w, region.h, 0, 0, this.w, this.h);
    this.aim(1);
  }

  /** The wall and the robot always fit; in the show the camera goes closer. */
  aim(k) {
    const { aspect } = this.camera;
    const half = Math.tan((this.camera.fov * Math.PI) / 360);
    const on = this.air && !this.calm && aspect > 1.3 ? [0, 1, -1, 0.4][this.air.shot % 4] : 0;
    const room = this.air ? 9 : 9.5;
    const dist = Math.max(room / 2 / half, 10.1 / 2 / half / aspect) * (this.air ? (on ? 0.94 : 1) : 1);
    const goal = new THREE.Vector4(on * 0.9, (this.air ? 0.72 : 0.62), dist, on * 1.6);
    if (!this.at || k === 1) this.at = goal.clone();
    else this.at.lerp(goal, k);
    const drift = this.calm ? 0 : Math.sin(this.time * 0.3) * 0.12;
    this.camera.position.set(this.at.w + drift, this.at.y + 0.2, this.at.z);
    this.camera.lookAt(this.at.x, this.at.y, 0);
    this.camera.updateProjectionMatrix();
  }

  show(state) {
    const first = !this.state;
    const old = this.state;
    this.state = state;
    const { w } = state;
    this.robot.call(nameOf(state.a));
    const now = lineNow(state);
    if (now.key !== this.key2) {
      this.key2 = now.key;
      this.told = 0;
      this.saying = null;
    }
    if (first) this.told = now.say.length; // somebody who comes later does not hear it again
    if (this.told > now.say.length) this.told = now.say.length;
    if (w.film && w.film !== this.air?.id) {
      this.air = { id: w.film, t: 0, next: 0, shot: 0, ...airtime(w) };
      this.saying = null;
      this.onAir(true);
    } else if (!w.film && this.air && w.done !== this.air.id) this.land(); // stopped by hand; otherwise every window plays to its own end
    if (!old || old.w !== w || old.s !== state.s) this.fresh = true;
  }
  land() {
    const whole = !!this.air.over;
    this.air = null;
    this.saying = null;
    this.onAir(false, whole);
  }

  /** Speaks what is not out yet. */
  speak(dt) {
    const { w } = this.state;
    if (this.air) {
      const { air } = this;
      air.t += dt;
      const line = air.lines[air.next];
      if (line && air.t >= line.at) {
        air.next += 1;
        air.shot += 1;
        air.line = line;
        this.saying = { list: line.list, t: 0, end: line.d };
        this.onSay(line.list);
      }
      if (air.t >= air.long - TITLE) air.shot = 0;
      if (air.t >= air.long && !air.over) (air.over = true), this.onAir(null, air.id);
      if (air.over && !w.film) this.land();
    } else if (!this.saying) {
      const { say } = lineNow(this.state);
      if (this.told >= say.length) return;
      const all = TALK_SCREENS[this.state.s] === 'fake'; // whole sentences in one go
      const list = speech(w, all ? say : say.slice(0, this.told + 1), this.told);
      const last = list.at(-1);
      this.saying = { list, t: 0, end: last.at + last.d + (all ? 0.15 : 0.1), upto: all ? say.length : this.told + 1 };
      this.onSay(list);
      this.onChange();
    }
    if (!this.saying) return;
    this.saying.t += dt;
    if (this.saying.t < this.saying.end) return;
    const { upto } = this.saying;
    this.saying = null;
    if (upto) (this.told = upto), this.onChange();
    this.fresh = true;
  }
  /** The piece that is being said this moment. */
  get word() {
    const s = this.saying;
    return s ? s.list.find((x) => s.t >= x.at && s.t < x.at + x.d + 0.07) ?? null : null;
  }

  frame(dt) {
    dt = Math.min(dt, 0.25);
    this.time += dt;
    if (!this.state) return;
    this.speak(dt);
    const { w } = this.state;
    const screen = TALK_SCREENS[this.state.s];
    const talking = !!this.word;
    this.robot.feel(talking ? 'happy' : screen === 'fake' && w.trap?.a === null ? 'think' : screen === 'talk' && w.say.length < COLS ? 'think' : screen === 'sense' ? (w.tap < 0 ? 'think' : 'happy') : screen === 'guess' ? (w.open ? 'happy' : 'think') : w.done || (screen === 'fake' && w.ask) ? 'happy' : 'calm');
    const big = this.robot.scale.x + ((this.air ? 1.3 : 0.94) - this.robot.scale.x) * (1 - Math.exp(-5 * dt));
    this.robot.scale.setScalar(big);
    this.mic.scale.setScalar(big / 0.94);
    this.mic.position.x = 1.02 * (big / 0.94);
    this.robot.frame(dt, this.calm);
    const shake = talking && !this.calm ? Math.abs(Math.sin(this.time * 17)) : 0;
    this.open += (shake - this.open) * Math.min(1, dt * 30);
    this.robot.head.position.y = 1.36 + this.open * 0.07;
    this.robot.head.rotation.x += this.open * 0.06;
    this.sign.material.emissiveIntensity = talking || this.air || this.mouth?.phase === 'on' || w.rec >= 0 ? 1.1 + Math.sin(this.time * 5) * 0.2 : 0.12;
    this.pink.intensity = 34 + this.open * 30;
    this.tick = (this.tick ?? 0) + dt;
    const moving = this.saying || this.air || this.mouth?.phase === 'on' || this.time < 1.5;
    if (this.fresh || (moving && this.tick > 0.045)) {
      this.tick = 0;
      this.fresh = false;
      this.draw();
      this.map.needsUpdate = true;
    }
    this.aim(1 - Math.exp(-3.2 * dt));
    this.renderer.render(this.scene, this.camera);
  }

  // ---- the wall ----

  /** Where the pieces stand: slot -> box. */
  places() {
    const { w } = this.state;
    const book = bookOf(w);
    const out = new Map();
    const low = TALK_SCREENS[this.state.s] === 'talk' ? 640 : 800;
    for (let c = 0; c < COLS; c++) {
      const list = slotsOf(book, c).filter((i) => TALK_SCREENS[this.state.s] !== 'book' || i < w.bk.length);
      const step = (low - 130) / LINES;
      list.forEach((i, k) => out.set(i, { x: X[c], y: 130 + step * (k + 0.5) + ((LINES - list.length) * step) / 2, w: 400, h: Math.min(118, step - 22) }));
    }
    return out;
  }

  text(t, x, y, size, color = '#fff6e4', wide = W - 120, weight = 800) {
    const { g } = this;
    g.direction = 'rtl';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = FONT(size, weight);
    const k = Math.min(1, wide / g.measureText(t).width);
    if (k < 1) g.font = FONT(size * k, weight);
    g.fillStyle = color;
    g.fillText(t, x, y);
  }
  box(x, y, w, h, r, fill, line) {
    const { g } = this;
    g.beginPath();
    g.roundRect(x - w / 2, y - h / 2, w, h, r);
    if (fill) (g.fillStyle = fill), g.fill();
    if (line) (g.strokeStyle = line), (g.lineWidth = 6), g.stroke();
  }
  thread(a, b, color, width, alpha) {
    const { g } = this;
    const mid = (a.x + b.x) / 2;
    g.globalAlpha = alpha;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.bezierCurveTo(mid, a.y, mid, b.y, b.x, b.y);
    g.stroke();
    g.globalAlpha = 1;
  }
  waves(y, height, level, color) {
    const { g } = this;
    g.fillStyle = color;
    for (let i = 0; i < 64; i++) {
      const bell = Math.sin(((i + 0.5) / 64) * Math.PI);
      const v = this.calm ? 0.5 : 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + this.time * 9) * Math.sin(i * 0.63 - this.time * 6));
      const h = 8 + height * bell * v * level;
      g.beginPath();
      g.roundRect(190 + i * 19.2, y - h / 2, 11, h, 5.5);
      g.fill();
    }
  }
  back() {
    const { g } = this;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#5a2fb8');
    sky.addColorStop(1, '#38207f');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffffff0d';
    for (let x = 40; x < W; x += 60) for (let y = 40; y < H; y += 60) g.fillRect(x, y, 3, 3);
  }

  draw() {
    this.back();
    const { w } = this.state;
    if (this.air) return this.onair();
    const screen = TALK_SCREENS[this.state.s];
    if (screen === 'guess') return this.half(w);
    if (screen === 'book') return this.pieces(w, {});
    if (screen === 'voice') return this.studio(w);
    if (screen === 'talk') return this.choose(w);
    if (screen === 'sense') return this.weigh(w);
    if (screen === 'fake') return this.doubt(w);
    this.poster(w);
  }

  half(w) {
    const x = ENDS[w.k];
    const sure = x.ends.length === 1;
    this.text(w.open && sure ? `${x.start} ${x.ends[0]}` : `${x.start} …`, W / 2, w.open && !sure ? 210 : 420, 110);
    if (w.open && !sure) x.ends.forEach((t, i) => {
      const [cx, cy] = [i % 2 ? 440 : 1160, 440 + (i >> 1) * 220];
      this.box(cx, cy, 620, 160, 44, '#3a2190', COLOURS[i % 3]);
      this.text(t, cx, cy + 4, 84, COLOURS[i % 3], 560);
    });
    if (!w.open) this.text('؟', W / 2, 690, 220, '#ffc04d');
  }

  /** The map: every piece once, threads between pieces that stood together. */
  pieces(w, { on = null, lit = [], share = null, voiced = false }) {
    const book = bookOf(w);
    const spot = this.places();
    const writing = TALK_SCREENS[this.state.s] === 'book';
    const many = writing ? Math.ceil(w.bk.length / COLS) : LINES;
    const lines = [...Array.from({ length: many }, (_, l) => lineOf(book, l)), ...w.like];
    const thick = new Map();
    for (const line of lines) for (let c = 0; c < 2; c++) if (spot.has(line[c]) && spot.has(line[c + 1])) thick.set(`${line[c]}-${line[c + 1]}`, (thick.get(`${line[c]}-${line[c + 1]}`) ?? 0) + 1);
    for (let c = 0; c < 2; c++) for (const a of slotsOf(book, c)) for (const b of slotsOf(book, c + 1)) {
      if (!spot.has(a) || !spot.has(b)) continue;
      const ends = [{ x: spot.get(a).x - 200, y: spot.get(a).y }, { x: spot.get(b).x + 200, y: spot.get(b).y }];
      const n = thick.get(`${a}-${b}`) ?? 0;
      if (n) this.thread(...ends, COLOURS[c], 4 + n * 5, lit.length ? 0.35 : 0.8);
      else if (!writing || full(w)) this.thread(...ends, '#ffffff', 2.5, 0.13);
    }
    for (let c = 0; c < lit.length - 1; c++) {
      const [a, b] = [spot.get(lit[c]), spot.get(lit[c + 1])];
      this.thread({ x: a.x - 200, y: a.y }, { x: b.x + 200, y: b.y }, '#fff6e4', 14, 1);
    }
    for (const [i, { x, y, w: bw, h }] of spot) {
      const c = i % COLS;
      const hot = lit.includes(i) || on === i;
      const dim = (lit.length || share) && !hot && !(share && share.has(i));
      this.g.globalAlpha = dim ? 0.38 : 1;
      this.box(x, y, bw, h, 30, hot ? COLOURS[c] : '#3a2190', COLOURS[c]);
      this.text(book[i], share?.has(i) ? x + 48 : x, y + 3, 60, hot ? '#231203' : '#fff6e4', bw - (share?.has(i) ? 150 : 50));
      if (voiced && w.vo[i]) this.dot(x - bw / 2 + 4, y - h / 2 + 4);
      if (writing && full(w)) this.tag(x + bw / 2 - 34, y - h / 2, fa(i + 1), COLOURS[c]);
      if (share?.has(i)) this.tag(x - bw / 2 + 40, y, `${fa(Math.round(share.get(i) * 100))}٪`, '#fff6e4', 128, 62, 46);
      this.g.globalAlpha = 1;
    }
    const heads = ['کی؟', GO_TEXT, 'و …'];
    heads.forEach((t, c) => this.text(t, X[c], 66, 58, COLOURS[c], 400));
  }
  dot(x, y) {
    this.box(x, y, 44, 44, 22, '#59d48a');
    this.text('♪', x, y + 2, 34, '#0c2b1a');
  }
  tag(x, y, t, color, wide = 66, high = 50, size = 36) {
    this.box(x, y, wide, high, high / 2, color);
    this.text(t, x, y + 3, size, '#231203', wide);
  }

  studio(w) {
    const mouth = this.mouth?.phase === 'on' ? this.mouth : null;
    const slot = mouth ? mouth.slot : w.rec;
    if (slot < 0) return this.pieces(w, { voiced: true });
    this.text('بلند بگو:', W / 2, 130, 64, '#62d5c3');
    this.text(pieceText(w, slot), W / 2, 370, 190, '#ffc04d');
    this.waves(690, 300, mouth ? clamp(mouth.level * 9) : 0.35, '#ff4f8b');
  }

  choose(w) {
    const word = this.word;
    const out = w.say.slice(0, this.told + (this.saying ? 1 : 0));
    const col = this.told;
    const share = col < COLS && !this.saying ? new Map(chances(w, col).map(({ i, p }) => [i, p])) : null;
    this.pieces(w, { lit: out, on: word?.i, share });
    this.box(W / 2, 800, W - 90, 170, 50, '#2a1566', this.saying ? '#ff4f8b' : '#ffffff22');
    this.text(out.length ? sentence(w, out) + (out.length < COLS ? ' …' : '') : '…', W / 2, 804, 88, '#fff6e4', W - 190);
  }

  /** The smarter robot: the whole sentence, and where it has read this deed. */
  weigh(w) {
    const book = bookOf(w);
    const says = judge(w, w.odd);
    const known = w.tap >= 0;
    const bad = known && odd(says) ? says.col : -1;
    const red = '#ff4f6a';
    const y = known ? 150 : 430;
    this.text(known ? 'رباتِ باهوش‌تر' : 'کدوم تیکه نمی‌خوره؟', W / 2, known ? 48 : 150, known ? 50 : 90, '#62d5c3');
    w.odd.forEach((i, c) => {
      const mark = c === bad ? red : known || w.tap < 0 ? COLOURS[c] : '#ffffff';
      this.box(X[c], y, 480, known ? 120 : 190, 34, c === bad ? red : '#3a2190', mark);
      this.text(pieceText(w, i).replace(/^/, c === 1 ? `${GO_TEXT} ` : ''), X[c], y + 4, known ? 56 : 68, c === bad ? '#1a0a12' : '#fff6e4', 440);
    });
    if (!known) return this.text('؟', W / 2, 720, 190, '#ffc04d');
    const bars = says.kind === 'animal' ? [['آدم', 1, false], [says.who, 0, true]] : says.bars;
    if (!bars.length) {
      this.text(says.kind === 'thing' ? `توی «${says.where}»؟ هیچ‌وقت!` : says.kind === 'fits' ? 'جور درمیاد' : 'این رو نخوندم. تو بگو!', W / 2, 500, 110, '#ffc04d');
    } else {
      this.text(says.kind === 'animal' ? `کی «${says.did}»؟` : `کجا «${says.did}»؟`, W / 2, 284, 66, '#ffc04d');
      bars.forEach(([name, p, mine], k) => {
        const at = 385 + k * 112;
        const color = mine && !p ? red : '#59d48a';
        this.text(name, 1330, at + 4, 60, mine && !p ? red : '#fff6e4', 430);
        this.box(700, at, 760, 62, 31, '#2a1566');
        if (p) this.box(1080 - Math.max(62, 760 * p) / 2, at, Math.max(62, 760 * p), 62, 31, color);
        this.text(`${fa(Math.round(p * 100))}٪`, 190, at + 4, 60, mine && !p ? red : '#fff6e4', 200);
      });
    }
    const c = bad < 0 ? 1 : bad;
    this.text(`رباتِ ساده به «${book[w.odd[c]]}» ${fa(Math.round(simple(w, w.odd, c) * 100))}٪ شانس داده بود، بدونِ نگاه به بقیه.`, W / 2, 868, 46, '#cfc2ff');
  }

  doubt(w) {
    const say = w.trap ? w.trap.s : w.ask ? w.say : null;
    if (w.end) {
      this.text('صداش خودِ یاسینه؟', W / 2, 230, 110);
      this.text('حرفش چی؟', W / 2, 400, 110, '#ffc04d');
      this.waves(660, 200, 0.5, '#62d5c3');
      return;
    }
    if (!say) {
      this.text(`دیروز ${bookOf(w)[0]} کجا بود؟`, W / 2, 380, 130);
      this.text('؟', W / 2, 660, 200, '#ffc04d');
      return;
    }
    this.text(`«${sentence(w, say)}»`, W / 2, 300, 120, '#fff6e4');
    if (this.saying || !w.trap || w.trap.a === null) return this.waves(610, 300, this.saying ? 1 : 0.12, '#ff4f8b');
    const { v } = w.trap;
    this.g.save();
    this.g.translate(W / 2, 620);
    this.g.rotate(-0.07);
    this.box(0, 0, 900, 230, 50, v ? '#59d48a' : '#ff4f6a');
    this.text(v ? 'یاسین نوشته!' : 'ربات ساخته!', 0, 6, 130, '#1a0a12');
    this.g.restore();
  }

  poster(w) {
    const nm = nameOf(this.state.a);
    this.text(`رادیو ${nm}`, W / 2, 270, 200, '#ffc04d');
    this.text('حرف‌های عجیبِ یه رباتِ ساده', W / 2, 470, 76, '#fff6e4');
    this.waves(700, 220, 0.6, '#62d5c3');
  }

  onair() {
    const { air } = this;
    const { w } = this.state;
    if (air.t < TITLE || !air.line) return this.poster(w);
    if (air.t > air.long - TITLE) {
      this.text('نویسنده: یاسین', W / 2, 260, 130, '#ffc04d');
      this.text(w.vo.some(Boolean) ? 'صدا: خودِ یاسین' : 'صدا: بوقِ ربات', W / 2, 440, 100);
      this.text(`این جمله‌ها رو ${nameOf(this.state.a)} ساخته، نه آدم!`, W / 2, 680, 76, '#62d5c3');
      return;
    }
    const k = this.calm ? 1 : ease(clamp((air.t - air.line.at) / 0.35));
    const list = air.line.list;
    const now = this.word;
    const rows = [list.filter((x) => x.k === 0), list.filter((x) => x.k === 1), list.filter((x) => x.k === 2)];
    rows.forEach((row, r) => {
      const began = !this.saying || this.saying.t >= row[0].at;
      if (!began) return;
      this.g.globalAlpha = k;
      this.text(row.map((x) => x.text).join(' '), W / 2, 150 + r * 180, row.includes(now) ? 168 : 138, row.includes(now) ? COLOURS[r] : '#fff6e4');
      this.g.globalAlpha = 1;
    });
    this.waves(660, 130, now ? 1 : 0.08, '#ff4f8b');
  }

  // ---- pointing ----

  ray(x, y) {
    const r = new THREE.Raycaster();
    r.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return r;
  }
  /** The piece under the finger, or -1. */
  pieceAt(x, y) {
    const uv = this.ray(x, y).intersectObject(this.wall)[0]?.uv;
    if (!uv) return -1;
    const [px, py] = [uv.x * W, (1 - uv.y) * H];
    for (const [i, b] of this.places()) if (Math.abs(px - b.x) < b.w / 2 && Math.abs(py - b.y) < b.h / 2 + 8) return i;
    return -1;
  }
  worldAt(x, y) {
    const p = this.ray(x, y).ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), new THREE.Vector3()) ?? new THREE.Vector3();
    return p.toArray().map((n) => Math.round(n * 100) / 100);
  }
  toScreen(p) {
    const v = new THREE.Vector3(...p).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
  }
}
