// The ring: a big board, a pool full of what Yasin chose, two players on one rope and
// the robot with its whistle in between. Every point pulls the rope; whoever
// loses in the end really falls in.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wood, glowTexture } from '../stage/textures.js';
import { strip, texture } from '../ai/art.js';
import { Robot } from '../ai/robot.js';
import { nameOf } from '../ai/state.js';
import { DUEL_SCREENS, asked, progress, right, taskOf, winner } from './state.js';
import { POOLS } from './questions.js';
import { BOARD, COLORS, cardBox, drawBoard } from './paper.js';
import { fa } from '../util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FLOOR = -4.2;
const PLATE = { x: 0, y: 2.05, w: 8.5, h: (8.5 * BOARD.h) / BOARD.w };
const ROPE = 1.02; // height over the floor
const STAND = 3.35; // the players' place, left and right of the pool
const SIDE = [1, -1]; // Yasin on the right, like in the score
const DROPS = 220;

/** A small player: big head, strong arms. Looks at +z, holds the rope towards the pool. */
class Player extends THREE.Group {
  constructor(i) {
    super();
    this.i = i;
    this.dir = SIDE[i]; // away from the pool
    const skin = new THREE.MeshPhysicalMaterial({ color: '#e9b68f', roughness: 0.55, clearcoat: 0.25 });
    const shirt = new THREE.MeshPhysicalMaterial({ color: COLORS[i], roughness: 0.55, clearcoat: 0.3 });
    const trousers = new THREE.MeshStandardMaterial({ color: '#27345f', roughness: 0.8 });
    const shoe = new THREE.MeshPhysicalMaterial({ color: '#fbf6ea', roughness: 0.4, clearcoat: 0.6 });
    const hair = new THREE.MeshStandardMaterial({ color: '#2b1a12', roughness: 0.85 });
    const add = (geo, mat, x, y, z, parent = this) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    this.lean = new THREE.Group();
    this.add(this.lean);
    const tall = i ? 1.14 : 1;
    this.scale.setScalar(tall * 1.02);
    this.legs = [-1, 1].map((m) => {
      const leg = new THREE.Group();
      leg.position.set(m * 0.2, 0.62, 0);
      this.lean.add(leg);
      add(new THREE.CapsuleGeometry(0.15, 0.32, 6, 14), trousers, 0, -0.24, 0, leg);
      add(new RoundedBoxGeometry(0.3, 0.2, 0.44, 4, 0.09), shoe, 0, -0.52, 0.06, leg);
      return leg;
    });
    add(new RoundedBoxGeometry(0.82, 0.86, 0.56, 5, 0.22), shirt, 0, 1.0, 0, this.lean);
    this.head = new THREE.Group();
    this.head.position.set(0, 1.42, 0);
    this.lean.add(this.head);
    add(new THREE.SphereGeometry(0.54, 32, 24), skin, 0, 0.42, 0, this.head).scale.set(1, 0.96, 0.92);
    for (const m of [-1, 1]) add(new THREE.SphereGeometry(0.12, 14, 12), skin, m * 0.53, 0.38, 0, this.head);
    add(new THREE.SphereGeometry(0.575, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.47), hair, 0, 0.45, -0.05, this.head).rotation.x = -0.28;
    for (let k = 0; k < (i ? 4 : 6); k++) add(new THREE.SphereGeometry(0.15, 12, 10), hair, -0.34 + k * (i ? 0.23 : 0.14), 0.86 + Math.sin(k * 2.3) * 0.05, 0.22, this.head);
    const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
    this.pen = c.getContext('2d');
    this.look = texture(c);
    // the face is a piece of a ball just in front of the head
    const mask = add(new THREE.SphereGeometry(0.55, 32, 24, Math.PI / 2 - 0.85, 1.7, 0.75, 1.55), new THREE.MeshStandardMaterial({ map: this.look, transparent: true, roughness: 0.6 }), 0, 0.42, 0, this.head);
    mask.scale.set(1, 0.96, 0.93);
    mask.castShadow = false;
    // both arms reach for the rope
    this.arms = [-1, 1].map((m) => {
      const arm = new THREE.Group();
      arm.position.set(-this.dir * 0.3, 1.22, m * 0.3);
      this.lean.add(arm);
      add(new THREE.CapsuleGeometry(0.11, 0.34, 6, 14), shirt, 0, -0.2, 0, arm);
      add(new THREE.SphereGeometry(0.14, 16, 12), skin, 0, -0.5, 0, arm);
      return arm;
    });
    const cream = new THREE.MeshPhysicalMaterial({ color: '#fffdf4', roughness: 0.25, clearcoat: 1 });
    this.cream = add(new THREE.SphereGeometry(0.66, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), cream, 0, 0.5, 0, this.head);
    this.cream.visible = false;
    this.joy = 0;
    this.feel('calm');
  }

  feel(mood) {
    if (mood === 'happy' && this.mood !== 'happy') this.joy = 1;
    if (mood === this.mood) return;
    this.mood = mood;
    const g = this.pen;
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = g.fillStyle = '#2a1a14';
    g.lineCap = 'round';
    g.lineWidth = 9;
    for (const m of [-1, 1]) {
      const x = 128 + m * 45;
      g.beginPath();
      if (mood === 'happy') g.arc(x, 112, 17, Math.PI * 1.1, Math.PI * 1.9), g.stroke();
      else if (mood === 'pull') g.moveTo(x - 15, 92 + (m < 0 ? 0 : 14)), g.lineTo(x + 15, 92 + (m < 0 ? 14 : 0)), g.stroke(), g.beginPath(), g.ellipse(x, 114, 9, 9, 0, 0, 7), g.fill();
      else {
        g.ellipse(x, 106, 12, mood === 'wow' ? 20 : 16, 0, 0, 7), g.fill();
        g.fillStyle = '#fff';
        g.beginPath(), g.arc(x + 4, 99, 5, 0, 7), g.fill();
        g.fillStyle = '#2a1a14';
      }
      if (this.i && mood !== 'pull') g.beginPath(), g.moveTo(x - 18, 74), g.lineTo(x + 18, 72), g.stroke();
      g.fillStyle = 'rgba(220,90,70,.32)';
      g.beginPath(), g.arc(128 + m * 72, 146, 17, 0, 7), g.fill();
      g.fillStyle = '#2a1a14';
    }
    g.beginPath();
    if (mood === 'happy') g.arc(128, 146, 32, 0.1, Math.PI - 0.1), g.closePath(), (g.fillStyle = '#7a2020'), g.fill(), g.stroke();
    else if (mood === 'pull') g.roundRect(102, 150, 52, 20, 8), (g.fillStyle = '#fff'), g.fill(), g.stroke();
    else if (mood === 'wow') g.ellipse(128, 164, 13, 17, 0, 0, 7), g.fill();
    else if (mood === 'sad') g.arc(128, 182, 24, Math.PI * 1.2, Math.PI * 1.8), g.stroke();
    else g.arc(128, 144, 24, 0.35, Math.PI - 0.35), g.stroke();
    this.look.needsUpdate = true;
  }

  frame(dt, time, calm) {
    const t = calm ? 0 : time + this.i * 1.3;
    this.joy = Math.max(0, this.joy - dt / 1.2);
    const free = this.fall > 0;
    const strain = this.mood === 'pull' ? 1 : 0;
    this.lean.rotation.z = free ? 0 : -this.dir * (0.16 + strain * 0.12) + (calm ? 0 : Math.sin(t * (2 + strain * 11)) * (0.012 + strain * 0.014));
    this.lean.position.y = calm || free ? 0 : Math.abs(Math.sin(this.joy * Math.PI * 3)) * 0.3 * this.joy;
    this.head.rotation.set(0, -this.dir * 0.12 + (calm ? 0 : Math.sin(t * 0.8) * 0.06), 0);
    this.legs.forEach((leg, k) => (leg.rotation.z = free ? 0 : (k ? 0.2 : -0.2) - this.dir * 0.1));
    this.arms.forEach((arm, k) => {
      if (free) arm.rotation.set(0, 0, this.dir * 2.6 + Math.sin(time * 15 + k * 2) * 0.4);
      else if (this.cheer) arm.rotation.set(k ? -0.5 : 0.5, 0, -this.dir * 2.7 + (calm ? 0 : Math.sin(time * 8 + k) * 0.25));
      else arm.rotation.set(k ? 0.45 : -0.45, 0, -this.dir * 1.3);
    });
  }
}

export class DuelStage {
  constructor(el, { small = false, calm = false, onSound = () => {} } = {}) {
    Object.assign(this, { canvas: el, calm, onSound, small });
    this.renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    this.region = { w: 1, h: 1 };
    this.time = 0;
    this.pull = 0; // where the rope is
    this.finale = -1; // seconds since the winner is known
    this.turn = 0; // the board turns round when it gets new words
    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#ffcf98');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.7;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    const lamp = (this.key = new THREE.SpotLight('#fff6e6', 1900, 0, 0.6, 0.8, 2));
    lamp.position.set(-3, 11, 16);
    lamp.target.position.set(0, -2, 0);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.02;
    Object.assign(lamp.shadow.camera, { near: 5, far: 40 });
    const cold = new THREE.DirectionalLight('#8fb0ff', 1.1);
    cold.position.set(8, 5, -2);
    scene.add(lamp, lamp.target, cold);
    this.build();
    this.fontReady = document.fonts.check('400 60px Lalezar', 'یاسین');
    document.fonts.load('400 60px Lalezar', 'یاسین').then(() => this.state && this.show(this.state), () => {});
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
    // curtain with real folds
    const folds = new THREE.PlaneGeometry(30, 15, 240, 1);
    const at = folds.attributes.position;
    for (let i = 0; i < at.count; i++) at.setZ(i, Math.sin(at.getX(i) * 4.2) * 0.28 + Math.sin(at.getX(i) * 9.1) * 0.08);
    folds.computeVertexNormals();
    this.mesh(folds, new THREE.MeshStandardMaterial({ color: '#ff8a4a', roughness: 0.75 }), this.scene, 0, 2, -3.6).castShadow = false;
    const planks = wood('#f0c48b', '#cf9a5a', 1024, 256, 5);
    planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
    planks.repeat.set(2, 3);
    this.mesh(new THREE.PlaneGeometry(34, 15).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.5 }), this.scene, 0, FLOOR, 4);

    // the board with its running lights
    this.board = new THREE.Group();
    this.board.position.set(PLATE.x, PLATE.y, -0.6);
    this.scene.add(this.board);
    this.mesh(new RoundedBoxGeometry(PLATE.w + 0.62, PLATE.h + 0.62, 0.3, 4, 0.14), new THREE.MeshPhysicalMaterial({ color: '#c8452f', roughness: 0.35, clearcoat: 0.8 }), this.board, 0, 0, -0.1);
    const c = Object.assign(document.createElement('canvas'), { width: BOARD.w, height: BOARD.h });
    this.pen = c.getContext('2d');
    this.words = texture(c);
    this.plate = this.mesh(new THREE.PlaneGeometry(PLATE.w, PLATE.h), new THREE.MeshBasicMaterial({ map: this.words, toneMapped: false }), this.board, 0, 0, 0.07);
    this.plate.castShadow = false;
    this.bulbs = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false }));
    const ball = new THREE.SphereGeometry(0.085, 12, 10);
    const [W, H] = [PLATE.w / 2 + 0.16, PLATE.h / 2 + 0.16];
    const round = [];
    for (let i = 0; i < 18; i++) round.push([-W + (i * 2 * W) / 18, H]);
    for (let i = 0; i < 10; i++) round.push([W, H - (i * 2 * H) / 10]);
    for (let i = 0; i < 18; i++) round.push([W - (i * 2 * W) / 18, -H]);
    for (let i = 0; i < 10; i++) round.push([-W, -H + (i * 2 * H) / 10]);
    round.forEach(([x, y], i) => (this.mesh(ball, this.bulbs[i % 2], this.board, x, y, 0.1).castShadow = false));

    // the pool
    const rim = this.mesh(new THREE.TorusGeometry(1.75, 0.2, 18, 64).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#2f7fd0', roughness: 0.25, clearcoat: 1 }), this.scene, 0, FLOOR + 0.16, 0.9);
    rim.scale.set(1, 1, 0.72);
    this.yoghurt = this.mesh(new THREE.CircleGeometry(1.7, 64).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#fffdf4', roughness: 0.18, clearcoat: 1 }), this.scene, 0, FLOOR + 0.17, 0.9);
    this.yoghurt.scale.set(1, 1, 0.72);
    this.waves = [0, 1].map(() => {
      const m = this.mesh(new THREE.TorusGeometry(1, 0.045, 8, 48).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, clearcoat: 1 }), this.scene, 0, FLOOR + 0.18, 0.9);
      m.visible = false;
      return m;
    });
    // the robot on its box
    this.mesh(new RoundedBoxGeometry(1.5, 0.95, 0.9, 4, 0.1), new THREE.MeshPhysicalMaterial({ color: '#24407e', roughness: 0.4, clearcoat: 0.6 }), this.scene, 0, FLOOR + 0.47, -0.95);
    this.robot = new Robot();
    this.robot.position.set(0, FLOOR + 0.95, -0.95);
    this.robot.scale.setScalar(0.92);
    this.scene.add(this.robot);
    this.robot.arms[1].add(this.flagPole());

    // players and rope
    this.players = [0, 1].map((i) => {
      const p = new Player(i);
      p.position.set(SIDE[i] * STAND, FLOOR, 0.9);
      this.scene.add(p);
      return p;
    });
    const hemp = document.createElement('canvas');
    hemp.width = hemp.height = 64;
    const g = hemp.getContext('2d');
    g.fillStyle = '#d9b27a';
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = '#8f6636';
    g.lineWidth = 9;
    for (let i = -64; i < 128; i += 32) g.beginPath(), g.moveTo(i, 64), g.lineTo(i + 64, 0), g.stroke();
    const map = texture(hemp);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 22);
    this.rope = new THREE.Group();
    this.scene.add(this.rope);
    this.cord = this.mesh(new THREE.CylinderGeometry(0.075, 0.075, 7.4, 14).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ map, roughness: 0.9 }), this.rope);
    this.ribbon = this.mesh(new THREE.ConeGeometry(0.2, 0.62, 4), new THREE.MeshStandardMaterial({ color: '#e5342e', roughness: 0.6, side: THREE.DoubleSide }), this.rope, 0, -0.32, 0);
    this.ribbon.rotation.x = Math.PI;
    this.mesh(new THREE.TorusGeometry(0.1, 0.05, 10, 20).rotateY(Math.PI / 2), this.ribbon.material, this.rope);

    // names and points in front, the locked answers over the heads
    const sign = (w, h, x, y, z) => {
      const m = this.mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }), this.scene, x, y, z);
      m.castShadow = m.receiveShadow = false;
      return m;
    };
    this.names = [0, 1].map((i) => sign(2.5, 0.62, SIDE[i] * 2.75, FLOOR + 0.34, 3.4));
    this.signs = [0, 1].map((i) => sign(3.3, 0.82, SIDE[i] * 2.75, FLOOR + 3.02, 1.6));

    // drops of yoghurt, confetti at the end
    this.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 }), DROPS);
    this.drops.frustumCulled = false;
    this.bits = Array.from({ length: DROPS }, () => ({ life: 0 }));
    for (let i = 0; i < DROPS; i++) this.drops.setColorAt(i, new THREE.Color('#ffffff'));
    this.scene.add(this.drops);
    this.next = 0;
    const glow = glowTexture();
    this.halos = [0, 1].map((i) => {
      const m = this.mesh(new THREE.PlaneGeometry(5.5, 5.5), new THREE.MeshBasicMaterial({ map: glow, color: COLORS[i], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), this.scene, SIDE[i] * STAND, FLOOR + 1.3, -0.4);
      m.castShadow = m.receiveShadow = false;
      return m;
    });
  }

  flagPole() {
    const g = new THREE.Group();
    this.mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 10), new THREE.MeshStandardMaterial({ color: '#f3ead6' }), g, 0, 0.3, 0);
    this.flag = new THREE.MeshStandardMaterial({ color: '#fff6e4', side: THREE.DoubleSide, roughness: 0.7 });
    this.mesh(new THREE.PlaneGeometry(0.55, 0.36), this.flag, g, 0.28, 0.5, 0);
    g.position.set(0.07, -0.55, 0.12);
    g.rotation.x = Math.PI;
    return g;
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
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(5.05 / tan, 4.95 / (tan * this.camera.aspect));
    this.camera.position.set(0, 0.5, far + 1);
    this.camera.lookAt(0, -0.05, 0);
    this.camera.updateProjectionMatrix();
  }

  sign(m, words, ink, paper) {
    const key = `${words}|${ink}|${paper}|${this.fontReady}`;
    m.visible = !!words;
    if (!words || m.key === key) return;
    m.key = key;
    m.material.map?.dispose();
    m.material.map = strip(words, { ink, paper, w: 640, h: 160, size: 96 });
    m.material.needsUpdate = true;
  }

  show(state) {
    const old = this.state;
    this.state = state;
    const { d, s } = state;
    const screen = DUEL_SCREENS[s];
    const same = old && old.s === s;
    this.fontReady = document.fonts.check('400 60px Lalezar', 'یاسین');
    if (this.lastFont !== this.fontReady) this.robot.title = undefined;
    this.robot.call(nameOf(state.a));

    const r = d.r[s];
    const own = screen === 'trap' ? [d.q.length, !!asked(d), d.see] : screen === 'wild' ? [d.m.i * 2 + (d.m.x[0] && d.m.x[1] ? 1 : 0), d.m.st] : 0;
    const key = JSON.stringify([s, r?.n, r?.open, own, d.c, d.told, d.st, d.used.length, d.won, screen === 'cert' ? d.pts : 0, this.fontReady]);
    if (key !== this.boardKey) {
      // new words come with a turn of the board; stars, shown answers and fonts do not
      const other = JSON.stringify([s, r?.n, own && own[0], d.c, d.won]);
      this.boardKey = key;
      if (this.turnKey && other !== this.turnKey && !this.calm) this.turn = 1;
      else this.paint();
      this.turnKey = other;
    }
    this.lastFont = this.fontReady;

    this.goal = Math.max(-0.6, Math.min(0.6, (d.pts[0] - d.pts[1]) * 0.15));
    const pool = POOLS[d.pool];
    this.liquid = pool?.c ?? POOLS[0].c;
    this.yoghurt.visible = !!pool || s > 0;
    for (const m of [this.yoghurt, ...this.waves]) m.material.color.set(this.liquid);
    for (const p of this.players) p.cream.material.color.set(this.liquid);
    if (pool && old && old.d.pool !== d.pool && !this.calm) this.splash(70, 0, [this.liquid]), (this.wave = 1);
    const x = r ? taskOf(d, s) : null;
    const quiz = screen === 'trap' && (d.see || asked(d)) ? d.q.at(-1) : null;
    const now = quiz && quiz.g === null;
    let wins = null; // who was good, when something has just been shown
    if (r?.open) wins = r.got.map((g) => g > 0);
    else if (quiz && !now) wins = [!right(quiz), right(quiz)];
    else if (screen === 'oral' && d.st !== null) wins = (d.used.length - 1) % 2 ? [d.st > 0, d.st === 0] : [d.st > 0, false];
    else if (screen === 'wild' && d.m.st[0] && d.m.st[1]) wins = d.m.st.map((n, k) => n >= d.m.st[1 - k]);
    for (const i of [0, 1]) {
      this.sign(this.names[i], `${['یاسین', 'داداش'][i]}  ${fa(d.pts[i])}`, '#14203f', COLORS[i]);
      const [n, of] = r?.on ? progress(x, r.h[i]) : [0, 0];
      const busy = r?.on && !r.open;
      if (r?.got[i]) this.sign(this.signs[i], r.got[i] === 1 ? 'اول!' : 'حلش کرد!', '#fff', '#1d8a55');
      else if (busy && d.cold[i]) this.sign(this.signs[i], d.cold[i] === 1 ? 'صبر…' : 'اشتباه!', '#fff', d.cold[i] === 1 ? '#4a5478' : '#b5382f');
      else if (busy) this.sign(this.signs[i], x.kind === 'lamps' ? `الان ${fa(n)}` : `${fa(n)} از ${fa(of)}`, '#40260a', '#ffc04d');
      else if (quiz && !now && i) this.sign(this.signs[i], wins[1] ? 'درست گفت!' : 'بلد نبود!', '#fff', wins[1] ? '#1d8a55' : '#b5382f');
      else this.sign(this.signs[i], '', '', '');
      const p = this.players[i];
      const ahead = d.pts[i] - d.pts[1 - i];
      if (screen !== 'cert' || !d.won) {
        const think = (now && i === 1) || (screen === 'oral' && d.c !== null && d.st === null && (d.used.length - 1) % 2 === i);
        p.feel(wins ? (wins[i] ? 'happy' : wins[1 - i] ? 'sad' : 'calm') : busy ? (d.cold[i] === 2 ? 'wow' : r.got[i] ? 'happy' : 'pull') : think ? 'wow' : ahead >= 3 ? 'happy' : 'calm');
        this.halos[i].want = wins ? (wins[i] ? 0.55 : 0) : busy ? 0.3 : 0;
      }
    }
    this.shown = !!wins;
    if (wins) {
      this.robot.feel(wins[0] || wins[1] ? 'happy' : 'sad');
      const first = r ? (r.got[0] === 1 ? 0 : r.got[1] ? 1 : 2) : wins[0] ? 0 : wins[1] ? 1 : 2;
      this.flag.color.set(first === 2 ? '#fff6e4' : COLORS[first]);
    } else this.robot.feel(screen === 'cert' ? (d.won ? 'happy' : 'think') : r || now ? 'think' : 'happy');

    if (d.won && screen === 'cert') {
      if (this.finale < 0) {
        this.finale = same ? 0 : 99; // who comes later sees the end at once
        const w = winner(d);
        this.out = w === 2 ? [0, 1] : [1 - w];
        if (this.calm) this.finale = 99;
      }
    } else if (this.finale >= 0 || !this.out) this.stand();
  }

  /** Everybody dry and back on the rope. */
  stand() {
    this.finale = -1;
    this.out = [];
    for (const p of this.players) {
      p.fall = 0;
      p.cheer = p.wet = false;
      p.cream.visible = false;
      p.position.y = FLOOR;
    }
  }

  paint() {
    drawBoard(this.pen, this.state);
    this.words.needsUpdate = true;
  }

  splash(n, x, colors, up = 1) {
    for (let i = 0; i < n; i++) {
      const b = this.bits[this.next];
      const a = Math.random() * 6.28;
      const v = 0.6 + Math.random() * 2.2;
      Object.assign(b, { life: 2.6, x, y: FLOOR + 0.3, z: 0.9, vx: Math.cos(a) * v, vz: Math.sin(a) * v * 0.8, vy: (3 + Math.random() * 5.5) * up, size: 0.5 + Math.random() * 1.2 });
      this.drops.setColorAt(this.next, new THREE.Color(colors[i % colors.length]));
      this.next = (this.next + 1) % DROPS;
    }
    this.drops.instanceColor.needsUpdate = true;
  }

  /** The end: a last pull, a jump, a splash, and up again with a white hat. */
  end(dt) {
    const before = this.finale;
    this.finale += dt;
    const t = this.finale;
    const when = (x) => before < x && t >= x;
    this.players.forEach((p, i) => {
      if (!this.out.includes(i)) {
        p.fall = 0;
        p.cheer = t > 1;
        p.feel(t > 1 ? 'happy' : 'pull');
        return;
      }
      const u = Math.max(0, Math.min(1, (t - 0.9) / 0.75));
      const shift = this.out.length === 2 ? SIDE[i] * 0.62 : 0;
      if (t < 1.65) {
        p.fall = u;
        p.feel(u ? 'wow' : 'pull');
        p.position.set(SIDE[i] * STAND + (shift - SIDE[i] * STAND) * u + this.pull * (1 - u), FLOOR + Math.sin(u * Math.PI) * 1.7 - u * u * 0.6, 0.9);
      } else {
        // under, then the head comes out
        const v = Math.min(1, Math.max(0, (t - 2.35) / 0.5));
        const y = -2.6 + (1 - (1 - v) ** 3) * 1.5;
        p.fall = 0;
        p.wet = true;
        p.cream.visible = true;
        p.feel('happy');
        p.position.set(shift, FLOOR + y + (this.calm ? 0 : Math.sin(this.time * 2 + i) * 0.04), 0.9);
      }
    });
    if (when(1.65)) {
      this.onSound('thud');
      this.onSound('off');
      for (const i of this.out) this.splash(this.out.length === 2 ? 60 : 110, this.out.length === 2 ? SIDE[i] * 0.62 : 0, [this.liquid]);
      this.wave = 1;
    }
    if (when(2.6)) {
      this.onSound('good');
      this.splash(90, 0, ['#ffc04d', '#38c6b4', '#ff7a5c', '#8fb0ff', '#ffffff'], 1.5);
    }
  }

  frame(dt) {
    if (!this.state) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const k = this.calm ? 1 : 1 - Math.exp(-4 * dt);
    if (this.finale < 0) {
      this.pull += (this.goal - this.pull) * k;
      this.players.forEach((p, i) => p.position.set(SIDE[i] * STAND + this.pull, FLOOR, 0.9));
    }
    if (this.finale >= 0) this.end(dt);
    this.rope.visible = this.finale < 0.9;
    this.rope.position.set(this.pull, FLOOR + ROPE, 0.9);
    this.ribbon.rotation.z = this.calm ? 0 : Math.sin(this.time * 2.4) * 0.12;
    for (const p of this.players) p.frame(dt, this.time, this.calm);
    this.halos.forEach((h) => (h.material.opacity += ((h.want ?? 0) - h.material.opacity) * k));
    this.signs.forEach((m, i) => (m.position.x = SIDE[i] * 2.75 + this.pull * 0.4));

    if (this.turn > 0) {
      const half = this.turn > 0.5;
      this.turn = Math.max(0, this.turn - dt / 0.5);
      if (half && this.turn <= 0.5) this.paint();
      this.board.rotation.x = this.turn > 0.5 ? (1 - this.turn) * Math.PI : -this.turn * Math.PI;
    } else this.board.rotation.x = 0;
    const beat = this.calm ? 1 : Math.floor(this.time * 3) % 2;
    this.bulbs.forEach((m, i) => m.color.set(i === beat ? '#fff0b8' : '#a8661f'));

    this.robot.frame(dt, this.calm);
    if (this.shown || this.state.d.won) this.robot.arms[1].rotation.set(0, 0, 2.6 + (this.calm ? 0 : Math.sin(this.time * 7) * 0.18));

    const m = (this.dummy ??= new THREE.Object3D());
    this.bits.forEach((b, i) => {
      if (b.life > 0) {
        b.life -= dt;
        b.vy -= 9 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        if (b.y < FLOOR + 0.05) (b.y = FLOOR + 0.05), (b.vx = b.vz = b.vy = 0);
        m.position.set(b.x, b.y, b.z);
        m.scale.setScalar(b.size * Math.min(1, b.life * 2));
      } else m.scale.setScalar(0);
      m.updateMatrix();
      this.drops.setMatrixAt(i, m.matrix);
    });
    this.drops.instanceMatrix.needsUpdate = true;
    this.wave = Math.max(0, (this.wave ?? 0) - dt / 2.2);
    this.waves.forEach((w, i) => {
      const u = 1 - this.wave - i * 0.22;
      w.visible = this.wave > 0 && u > 0 && u < 1;
      w.scale.set(0.3 + u * 1.3, 1, (0.3 + u * 1.3) * 0.72);
    });
    this.renderer.render(this.scene, this.camera);
  }

  ray(x, y) {
    const r = (this.caster ??= new THREE.Raycaster());
    r.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return r;
  }

  /** The card under a finger, or -1. */
  cardAt(x, y) {
    const hit = this.ray(x, y).intersectObject(this.plate)[0];
    if (!hit) return -1;
    const [px, py] = [hit.uv.x * BOARD.w, (1 - hit.uv.y) * BOARD.h];
    for (let i = 0; i < 6; i++) {
      const b = cardBox(i);
      if (Math.abs(px - b.x) < b.w / 2 && Math.abs(py - b.y) < b.h / 2) return i;
    }
    return -1;
  }

  worldAt(x, y) {
    const p = this.ray(x, y).ray.intersectPlane(new THREE.Plane(V(0, 0, 1), 0), V(0, 0, 0)) ?? V(0, 0, 0);
    return [p.x, p.y, 0].map((n) => Math.round(n * 100) / 100);
  }

  toScreen(point) {
    const v = V(...point).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
  }
}
