// The attic at night: an easel with a big canvas, a small robot with a brush,
// snow behind the window and snow on the canvas. Wiped snow really falls off.
// For the news a printed page comes flying in front of it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wood, glowTexture } from '../stage/textures.js';
import { strip, texture } from '../ai/art.js';
import { Robot } from '../ai/robot.js';
import { nameOf } from '../ai/state.js';
import { LEVELS, OWN, PAINT_SCREENS, RIDDLES, RIGHT, creature, makeStep, newsStep } from './state.js';
import { INKS, NUMBER, SEEDS, WORD_INKS } from './words.js';
import { SIZE, cover, drawing } from './mind.js';
import { GRID, code, strokes } from './ink.js';
import { CLIP, PAGE, blurred, clip, page, seal } from './news.js';
import { Painter } from './painter.js';
import { DARK, EDGE, canvas, lines, paper, squares, wall, write } from './art.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FLOOR = -4.45;
const DOTS = SIZE * SIZE;
export const LOOKS = 16; // how often the small painter looks
const WIDE = [1024, 576];
const PLACES = {
  one: [{ x: 0.95, y: 1.15, w: 6.5 }],
  photo: [{ x: 3.55, y: -2.35, w: 2.9 }, { x: 0.35, y: 1.95, w: 8.6 }], // the drawing below, the photo above
  page: [],
};
const SHEETS = { page: { x: 1.15, y: 0.22, h: 9.6, r: -0.02 }, clip: { x: 1.1, y: 0.55, h: 7.3, r: 0.025 } };
const REVEAL = 3; // seconds until the snow is off a photo

/** What of a drawing the small painter would see: 32 x 32 numbers. */
export function dotsOf(list) {
  const c = canvas(SIZE * 4);
  const g = c.getContext('2d', { willReadFrequently: true });
  strokes(g, list, INKS, 0, 0, SIZE * 4, 3.6, '#000');
  const { data } = g.getImageData(0, 0, SIZE * 4, SIZE * 4);
  return Float32Array.from({ length: DOTS }, (_, i) => {
    let a = 0;
    for (let k = 0; k < 16; k++) a += data[((Math.floor(i / SIZE) * 4 + (k >> 2)) * SIZE * 4 + (i % SIZE) * 4 + (k & 3)) * 4 + 3];
    return (a / 16 / 255) * 2 - 1;
  });
}

export class PaintStage {
  constructor(el, { small = false, calm = false, mine = false, pictures, onChange = () => {}, onSound = () => {} } = {}) {
    // mine: this window may see the secret drawing
    Object.assign(this, { canvas: el, calm, mine, pictures, onChange, onSound, small });
    this.renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    this.region = { w: 1, h: 1 };
    this.time = 0;
    this.step = LOOKS; // looks of the painter that are on the canvas by now
    this.queue = [];
    this.wait = 0;
    this.wet = [];
    this.reveal = null;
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
    this.boards = [this.easel(EDGE, EDGE), this.easel(...WIDE)];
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

    // the printed page, and the stamp that comes down on it
    this.print = new THREE.Group();
    this.sheetMesh = this.mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), this.print);
    this.sheetMesh.castShadow = false;
    const shade = this.mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.45 }), this.print, 0.02, -0.02, -0.06);
    shade.castShadow = shade.receiveShadow = false;
    this.print.visible = false;
    this.scene.add(this.print);
    const c = canvas(560, 300);
    this.sealCanvas = c;
    this.seal = this.mesh(new THREE.PlaneGeometry(560, 300), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, toneMapped: false }), this.print);
    this.seal.castShadow = this.seal.receiveShadow = this.seal.visible = false;
  }

  easel(w, h) {
    const g = new THREE.Group();
    const wide = 1.1;
    this.mesh(new RoundedBoxGeometry(wide, wide, 0.09, 4, 0.03), this.oak, g);
    const c = canvas(w, h);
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
    return Object.assign(g, { ctx: c.getContext('2d'), map, now: null, flat: h / w });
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
    this.pictures?.image(p.pic === OWN ? '' : p.pic);
    this.pictures?.image(p.np === OWN ? '' : p.np);
    if (before === p && !fonts) return;
    if (!before) {
      this.painter.stop();
      this.queue = [];
      this.step = LOOKS;
      this.wet = [];
      this.reveal = null;
      this.printed = this.shown = '';
    }
    this[screen](p, before, fonts);
    if (!old || this.calm) this.boards.forEach((b) => (b.now = null)); // no travelling at the start
  }

  // ---- the screens ----
  snow(p, before) {
    this.layout = 'one';
    if (!p.hid) {
      if (before?.hid || (before && p.sk.length < before.sk.length)) this.wet = [];
      this.tip.color.set(INKS[0]);
      this.sheet();
      return this.robot.feel(p.sk.length ? 'think' : 'happy');
    }
    this.wet = [];
    const level = LEVELS[p.lv];
    const x = p.sd < 0 ? dotsOf(p.sk) : drawing(RIDDLES[p.sd]);
    this.put(0, (g) => {
      if (level) return squares(g, cover(x, level, 90 + p.sk.length + p.sd));
      paper(g);
      if (p.sd < 0) strokes(g, p.sk, INKS, 0, 0, EDGE);
      else lines(g, x, WORD_INKS[[5, 1, 4][p.sd]]);
    });
    if (before && (p.lv > before.lv || !before.hid)) this.crumble(0, level ? 45 : 120);
    this.robot.feel(level ? 'think' : 'happy');
  }

  find(p, before, fonts) {
    this.layout = 'one';
    if (p.w < 0) {
      this.put(0, (g) => squares(g, cover(new Float32Array(DOTS), 1000, 7)));
      return this.robot.feel('happy');
    }
    if (before && before.w === p.w && before.n === p.n) return void (fonts && this.last && this.brush(...this.last));
    const seed = SEEDS[p.w][p.n];
    this.queue = [];
    this.step = 0;
    this.wait = 0.5;
    this.put(0, (g) => squares(g, cover(new Float32Array(DOTS), 1000, seed)));
    this.robot.feel('think');
    this.tip.color.set(WORD_INKS[p.w]);
    this.painter.order({ words: [NUMBER[p.w]], seed, looks: LOOKS }, (step, x, guess) => this.queue.push([step, x, guess]));
  }

  /** One more look of the small painter comes onto the canvas. */
  brush(step, x, guess) {
    const done = step >= LOOKS;
    const color = WORD_INKS[this.state.p.w];
    const k = step / LOOKS;
    this.last = [step, x, guess];
    this.put(0, (g) => {
      if (done) return paper(g), lines(g, guess, color);
      squares(g, x, DARK);
      g.globalAlpha = k * k * 0.75;
      paper(g);
      g.globalAlpha = Math.min(1, k * 1.2);
      lines(g, guess, color, EDGE, 0.4);
      g.globalAlpha = 1;
    });
    this.crumble(0, done ? 60 : 14);
    if (done) this.robot.feel('happy');
  }

  make(p, before) {
    const step = makeStep(p);
    if (before && p.ink.length < before.ink.length) this.wet = [];
    this.tip.color.set(INKS[p.pen]);
    if (!p.pic && p.busy === null) {
      this.layout = 'one';
      this.reveal = null;
      this.shown = '';
      this.sheet();
      return this.robot.feel(step === 'ink' ? 'calm' : p.fail ? 'sad' : 'happy');
    }
    this.photo(p, 0);
  }

  news(p) {
    if (newsStep(p) === 'page' && p.busy === null) {
      this.reveal = null;
      this.shown = '';
      this.layout = 'page';
      this.press(`page ${p.np}`, PAGE);
      return this.robot.feel('wow');
    }
    this.photo(p, p.busy === 1 ? 1 : 0);
  }

  /** The easel with a photo: nothing but snow while it is made, then the snow goes. */
  photo(p, i) {
    this.layout = 'photo';
    const id = p.busy !== null ? 'snow' : (i ? p.np : p.pic) || OWN;
    this.put(0, (g) => (paper(g), strokes(g, creature(p).ink, INKS, 0, 0, EDGE)));
    if (id === this.shown && id !== OWN) return;
    this.shown = id;
    this.which = i;
    this.reveal = { id, t: id === 'snow' ? -1 : 0, next: 0 };
    this.robot.feel(id === 'snow' ? 'think' : 'wow');
  }
  image(id, i) {
    if (id !== OWN) return this.pictures?.image(id) ?? null;
    const key = `${i}${this.state.p.ink.join()}`;
    if (this.ownKey !== key) Object.assign(this, { ownKey: key, own: blurred(this.state.p, i) });
    return this.own;
  }
  /** Coloured snow, or the picture `k` (0..1) of the way out of it. */
  flurry(image, k) {
    const [w, h] = [128, 72];
    const c = (this.grain ??= canvas(w, h));
    const t = c.getContext('2d', { willReadFrequently: true });
    if (image) t.drawImage(image, 0, 0, w, h);
    const d = image ? t.getImageData(0, 0, w, h) : t.createImageData(w, h);
    const keep = Math.sqrt(k);
    for (let n = 0; n < d.data.length; n += 4) for (let q = 0; q < 3; q++) d.data[n + q] = (image ? d.data[n + q] * keep : 0) + (1 - keep) * Math.random() * 255;
    for (let n = 3; n < d.data.length; n += 4) d.data[n] = 255;
    t.putImageData(d, 0, 0);
    this.put(1, (g) => {
      g.imageSmoothingEnabled = false;
      g.drawImage(c, 0, 0, ...WIDE);
      g.imageSmoothingEnabled = true;
      if (image && k > 0.45) (g.globalAlpha = (k - 0.45) / 0.55), g.drawImage(image, 0, 0, ...WIDE), (g.globalAlpha = 1);
    });
  }
  develop(dt) {
    const r = this.reveal;
    if (!r || this.layout !== 'photo') return;
    r.next -= dt;
    if (r.id === 'snow') {
      if (r.next <= 0) (r.next = this.small ? 0.25 : 0.1), this.flurry(null, 0);
      return;
    }
    const image = this.image(r.id, this.which);
    if (!image) return void (r.next <= 0 && ((r.next = 0.25), this.flurry(null, 0))); // still on its way
    if (r.t === 0) this.onSound('brush');
    r.t += this.calm ? REVEAL : dt;
    const k = Math.min(1, r.t / REVEAL);
    if (k < 1) {
      if (r.next <= 0) (r.next = 0.09), this.flurry(image, k), this.crumble(1, 10);
      return;
    }
    this.put(1, (g) => g.drawImage(image, 0, 0, ...WIDE));
    this.reveal = null;
    this.robot.feel('happy');
    this.onSound('good');
    this.onChange();
  }

  check(p) {
    this.layout = 'page';
    const answer = p.v === null && !p.end ? null : RIGHT[p.c];
    this.press(`clip ${p.c}`, CLIP, `${answer}`);
    this.robot.feel(p.v === null ? 'think' : p.v === RIGHT[p.c] ? 'happy' : 'sad');
  }

  gift(p, before) {
    this.layout = 'page';
    this.press(`page ${p.np}`, PAGE);
    if (p.st && before && !before.st) (this.hit = 0), this.onSound('open');
    this.robot.feel(p.st ? 'happy' : 'calm');
  }

  /** Prints a page. A new one comes turning in, like in old films. */
  press(key, size, extra = '') {
    const { p } = this.state;
    const image = key.startsWith('page') && p.np ? this.image(p.np, 1) : null;
    const full = `${key}${extra}${!!image}${this.fontReady}${p.ink.length}${p.nm}${p.pl}${p.dd}`;
    if (full === this.printed) return;
    const fresh = !this.printed?.startsWith(key);
    this.printed = full;
    if (this.printCanvas?.width !== size.w || this.printCanvas?.height !== size.h) {
      this.sheetMesh.material.map?.dispose();
      this.printCanvas = canvas(size.w, size.h);
      this.sheetMesh.material.map = texture(this.printCanvas);
      this.sheetMesh.material.needsUpdate = true;
    }
    const g = this.printCanvas.getContext('2d');
    if (size === PAGE) page(g, p, image);
    else clip(g, p.c, extra === 'null' ? null : extra === 'true');
    this.sheetMesh.material.map.needsUpdate = true;
    const goal = SHEETS[size === PAGE ? 'page' : 'clip'];
    for (const m of this.print.children.slice(0, 2)) m.scale.set((goal.h * size.w) / size.h, goal.h, 1);
    this.seal.scale.setScalar(goal.h / size.h);
    this.seal.userData.at = [(330 / size.w - 0.5) * ((goal.h * size.w) / size.h), (0.5 - 830 / size.h) * goal.h];
    this.goal = goal;
    if (fresh) (this.fly = this.calm ? 1 : 0), this.onSound('open');
    const s = this.sealCanvas.getContext('2d');
    s.clearRect(0, 0, 560, 300);
    seal(s, 280, 150, { turn: 0, own: p.np === OWN || !p.np });
    this.seal.material.map.needsUpdate = true;
  }

  /** The sheet he draws on. */
  sheet() {
    const { p } = this.state;
    const snow = PAINT_SCREENS[this.state.s] === 'snow';
    const list = snow ? p.sk : p.ink;
    this.put(0, (g) => {
      paper(g);
      if (snow && !this.mine) return write(g, list.length ? 'داره می‌کشه…' : '؟', EDGE / 2, EDGE / 2, list.length ? 110 : 320, '#b9aecb');
      if (!list.length && !this.wet.length) {
        const text = snow ? ['این‌جا بکش', 'داداشت نمی‌بینه!'] : makeStep(p) === 'ink' ? ['این‌جا بکش', 'نیم‌رخ یا از روبه‌رو، بزرگ'] : ['؟', ''];
        write(g, text[0], EDGE / 2, EDGE / 2 - 20, text[1] ? 92 : 320, '#d9cdb8');
        if (text[1]) write(g, text[1], EDGE / 2, EDGE / 2 + 70, 46, '#d9cdb8');
        return;
      }
      strokes(g, list, INKS, 0, 0, EDGE);
      strokes(g, this.wet.map((w) => w.s), INKS, 0, 0, EDGE);
    });
  }

  /** Little squares of snow fall off a canvas. */
  crumble(b, n) {
    if (this.calm || this.small) return;
    const { x, y, w } = b < 0 ? { x: -0.5, y: -1.2, w: 3.4 } : PLACES[this.layout][b];
    for (let i = 0; i < n; i++) {
      const bit = this.bits[(this.nextBit = (this.nextBit + 1) % this.bits.length)];
      Object.assign(bit, { life: 1, at: V(x + (Math.random() - 0.5) * w, y + (Math.random() - 0.5) * w * (b ? 0.56 : 1), b < 0 ? 1.4 : 0.45), v: V((Math.random() - 0.5) * 1.6, Math.random() * 1.8, 0.6 + Math.random() * 1.6), r: Math.random() * 6, s: 0.07 + Math.random() * 0.11 });
    }
  }

  // ---- fingers ----
  /** The point of the 64 x 64 sheet under a pixel, or null. */
  pointUnder(x, y) {
    const { p } = this.state;
    const screen = PAINT_SCREENS[this.state.s];
    if (screen === 'snow' ? p.hid : screen !== 'make' || makeStep(p) !== 'ink') return null;
    const place = PLACES.one[0];
    const q = this.at(x, y, 0.35);
    const at = [(q.x - place.x) / place.w + 0.5, 0.5 - (q.y - place.y) / place.w].map((n) => Math.floor(n * GRID));
    return at.every((n) => n >= 0 && n < GRID) ? at : null;
  }
  /** His line is seen at once on his own device, before it comes back from the teacher. */
  wetInk(point, fresh) {
    const color = PAINT_SCREENS[this.state.s] === 'snow' ? 0 : this.state.p.pen;
    if (fresh || !this.wet.length) this.wet.push({ s: `${color}` });
    const last = this.wet.at(-1);
    last.s += code(point);
    last.at = this.time;
    this.sheet();
  }

  frame(dt) {
    if (!this.state) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const k = this.calm ? 1 : 1 - Math.exp(-6 * dt);
    const screen = PAINT_SCREENS[this.state.s];
    // the small painter
    if (screen === 'find' && this.queue.length && (this.wait -= dt) <= 0) {
      const next = this.queue.shift();
      this.step = next[0];
      this.wait = 0.2;
      this.brush(...next);
      this.onSound('brush');
      if (this.step >= LOOKS) this.onChange();
    }
    if (this.wet.length && this.wet.some((w) => w.at < this.time - 3)) this.wet = this.wet.filter((w) => w.at >= this.time - 3), this.layout === 'one' && !this.state.p.hid && this.sheet();
    this.develop(dt);
    if (this.layout === 'page' && screen !== 'check' && this.state.p.np) this.press(`page ${this.state.p.np}`, PAGE); // its photo may come later
    this.page(dt);
    // easels
    const places = PLACES[this.layout];
    this.boards.forEach((b, i) => {
      const goal = places[i];
      b.visible = !!goal;
      if (!goal) return void (b.now = null);
      b.now ??= i ? { ...goal, y: goal.y + 4 } : { ...goal };
      for (const key of ['x', 'y', 'w']) b.now[key] += (goal[key] - b.now[key]) * k;
      b.position.set(b.now.x, b.now.y, 0);
      b.scale.set(b.now.w, b.now.w * b.flat, b.now.w);
    });
    this.fall(dt);
    this.robot.frame(dt, this.calm);
    const busy = (screen === 'find' && this.step < LOOKS) || (this.layout === 'photo' && this.reveal);
    if (busy && !this.calm) this.robot.arms[1].rotation.set(-1.5 + Math.sin(this.time * 9) * 0.25, 0, 0.5 + Math.cos(this.time * 7) * 0.35);
    this.look();
    this.renderer.render(this.scene, this.camera);
  }

  page(dt) {
    this.print.visible = this.layout === 'page' && !!this.goal;
    if (!this.print.visible) return;
    const { x, y, r } = this.goal;
    this.fly = Math.min(1, (this.fly ?? 1) + dt / 0.9);
    const e = 1 - (1 - this.fly) ** 3;
    this.print.position.set(x, y, 1.2);
    this.print.scale.setScalar(Math.max(0.02, e));
    this.print.rotation.z = r + (1 - e) * 9;
    const on = PAINT_SCREENS[this.state.s] === 'gift' && this.state.p.st;
    this.seal.visible = on;
    if (!on) return void (this.hit = null);
    const was = this.hit ?? 1;
    this.hit = Math.min(1, was + dt / 0.28);
    if (was < 1 && this.hit >= 1) this.onSound('thud'), this.crumble(-1, 70);
    const k = this.calm ? 1 : this.hit;
    this.seal.position.set(...this.seal.userData.at, 0.05 + (1 - k) * 3);
    this.seal.rotation.z = 0.2 + (1 - k) * 0.5;
    this.seal.material.opacity = 0.3 + 0.7 * k;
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
