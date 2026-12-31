// Draws the lesson state in 3D. It never decides anything: `show(state)` sets
// targets, and the loop moves parts, light and camera towards them.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SCREENS } from '../state.js';
import { STOPS } from '../stops.js';
import { computer, room, led, RAM_HOME } from './parts.js';
import { glowTexture } from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const euler = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const pose = (x, y, z, q = euler(0, 0, 0), scale = 1) => ({ p: V(x, y, z), q, s: scale });

const HOME = {
  board: pose(-0.75, 0.55, -0.88),
  cpu: pose(-1.0, 1.3, -0.79),
  cooler: pose(-1.0, 1.3, 0.02),
  ram: pose(-0.35, 1.27, -0.65, RAM_HOME),
  ssd: pose(-1.05, 0.67, -0.83),
  gpu: pose(-0.68, 0.15, -0.2),
  psu: pose(-1.3, -1.87, -0.25),
};

// Every part turned to the viewer, side by side in front of the machine.
const FAN_UP = euler(-1.35, 0, 0.0);
const WIDE = {
  board: pose(0, 0.35, 2.2, euler(-0.08, 0, 0), 1.05),
  cooler: pose(-2.75, 1.3, 2.4, euler(0.12, -0.8, 0), 1.15),
  psu: pose(-2.75, -0.75, 2.4, euler(0.55, 0.5, 0), 0.95),
  ram: pose(2.95, 1.75, 2.4, euler(0.05, -0.25, 0), 1.45),
  ssd: pose(2.85, 0.75, 2.4, euler(0.05, -0.25, 0), 2.0),
  gpu: pose(2.95, -0.75, 2.4, FAN_UP, 0.82),
  cpu: pose(0, -1.75, 2.9, euler(-0.25, 0.25, 0), 2.1),
};
const TALL = {
  board: pose(0, 2.60, 2.2, euler(-0.05, 0, 0), 0.86),
  cooler: pose(-1.35, 0.40, 2.6, euler(0.12, -0.8, 0), 0.95),
  psu: pose(1.2, 0.40, 2.6, euler(0.55, 0.5, 0), 0.8),
  ram: pose(-1.1, -0.90, 2.6, euler(0.05, 0.2, 0), 1.35),
  ssd: pose(1.2, -0.85, 2.6, euler(0.05, -0.2, 0), 1.9),
  gpu: pose(-0.75, -1.90, 2.6, FAN_UP, 0.78),
  cpu: pose(1.4, -1.90, 2.7, euler(-0.25, 0.25, 0), 1.75),
};

const HELD = {
  board: [euler(-0.1, -0.35, 0), 1.0],
  cpu: [euler(-0.3, 0.3, 0), 5.2],
  cooler: [euler(0.15, -0.85, 0), 1.7],
  ram: [euler(0.1, -0.3, 0), 2.1],
  ssd: [euler(0.1, -0.3, 0), 3.2],
  gpu: [euler(-1.2, 0, 0.12), 1.05],
  psu: [euler(0.6, 0.55, 0), 1.65],
};
const HELD_AT = V(0, 0.1, 5.2);

// a camera shot: centre, size that must fit, direction to the camera
const shot = (c, w, h, d) => ({ c: V(...c), w, h, d: V(...d).normalize() });
const SHOTS = {
  closed: [shot([-0.4, -0.05, 0], 6.4, 5.4, [0.42, 0.16, 1]), shot([0, -0.1, 0], 4.9, 5.4, [0.38, 0.2, 1])],
  open: [shot([-0.25, 0.1, 0], 4.9, 4.9, [0.14, 0.1, 1]), shot([0, 0, 0], 4.3, 4.8, [0.1, 0.1, 1])],
  parts: [shot([0.05, 0.05, 2.4], 8.7, 5.1, [0, 0.03, 1]), shot([0, 0.85, 2.4], 5.0, 7.5, [0, 0.03, 1])],
  held: [shot([0, 0.1, 5.2], 3.5, 3.3, [0, 0.06, 1]), shot([0, 0.1, 5.2], 3.3, 3.5, [0, 0.06, 1])],
  desk: [shot([-3.0, 0.15, 0], 11.2, 6.2, [0.1, 0.22, 1]), shot([-5.6, -0.5, 0], 5.9, 5.2, [0.1, 0.32, 1])],
  power: [shot([-3.0, -0.1, 0], 11.2, 5.6, [0.1, 0.14, 1]), shot([-0.1, 0.0, 1], 4.4, 4.4, [0.05, 0.1, 1])],
  race: [shot([-1.0, 1.25, 1.7], 3.2, 2.7, [0.3, 0.25, 1]), shot([-1.0, 1.3, 1.7], 2.5, 2.5, [0.3, 0.25, 1])],
  key: [shot([-5.6, -2.0, 1.9], 3.4, 2.2, [0.05, 0.9, 1]), shot([-5.6, -2.1, 1.9], 2.6, 2.4, [0.05, 0.9, 1])],
  road: [shot([-1.9, 0.7, -0.4], 2.9, 2.6, [-0.35, 0.2, 1]), shot([-1.6, 0.9, -0.4], 2.6, 2.6, [-0.2, 0.2, 1])],
  cpu: [shot([-0.95, 1.25, -0.6], 2.0, 1.7, [0.25, 0.22, 1]), shot([-0.95, 1.25, -0.6], 1.7, 1.7, [0.25, 0.22, 1])],
  ram: [shot([-0.4, 1.3, 0], 2.3, 2.0, [0.2, 0.12, 1]), shot([-0.4, 1.3, 0], 1.9, 2.1, [0.2, 0.12, 1])],
  gpu: [shot([-0.4, 0.1, 0], 3.0, 1.9, [0.1, 0.05, 1]), shot([-0.4, 0.1, 0], 2.6, 2.0, [0.1, 0.05, 1])],
  screen: [shot([-5.6, 0.5, -1.3], 5.9, 3.7, [0.12, 0.04, 1]), shot([-5.6, 0.5, -1.3], 5.6, 3.6, [0.05, 0.04, 1])],
};

/** The journey of one key press. `at` is where the spark waits. */
const STOP_AT = {
  road: V(-2.0, 1.0, -0.55),
  cpu: V(-1.0, 1.3, -0.62),
  ram: V(-0.3, 1.3, 0.55),
  gpu: V(-0.1, 0.2, 0.5),
  screen: V(-5.6, 0.55, -1.15),
};
const RIDE = 1.5; // seconds from stop to stop in a slow trip
const QUICK = 0.13;

export class Stage {
  constructor(canvas, { small = false, calm = false, onStop = () => {} } = {}) {
    this.canvas = canvas;
    this.small = small;
    this.calm = calm;
    this.onStop = onStop;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.ratio = small ? 1 : Math.min(devicePixelRatio || 1, 2);

    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#16423f');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.3, 80);

    this.pc = computer();
    this.room = room();
    scene.add(this.pc.root, this.room.group);
    scene.updateMatrixWorld(true);

    this.key = new THREE.SpotLight('#fff0db', 520, 40, 0.62, 0.7, 2);
    this.key.position.set(4.5, 8, 9.5);
    this.key.target.position.set(-1, 0, 0);
    this.key.castShadow = !small;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 5;
    this.lamp = new THREE.PointLight('#ff9d4a', 60, 16, 2);
    this.lamp.position.set(-1.8, 4.6, -2.6);
    this.inside = new THREE.PointLight('#ffbe6b', 9, 7, 2);
    this.inside.position.set(0.6, 1.6, 0.75);
    this.moon = new THREE.DirectionalLight('#6fa3ff', 0);
    this.moon.position.set(-8, 7, 8);
    scene.add(this.key, this.key.target, this.lamp, this.inside, this.moon);

    const glow = glowTexture();
    const sprite = (color, size) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }));
      s.scale.setScalar(size);
      s.visible = false;
      s.renderOrder = 5;
      scene.add(s);
      return s;
    };
    this.spark = [sprite('#fff1cf', 0.44), ...Array.from({ length: 12 }, (_, i) => sprite('#ffab2e', 0.34 - i * 0.022))];
    this.trail = [];
    this.lampGlow = sprite('#ff9d4a', 9);
    this.lampGlow.material.depthTest = true;
    this.lampGlow.position.set(-1.8, 4.6, -3.9);
    this.lampGlow.visible = true;

    // a dark veil between the part in the hand and everything behind it
    this.veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#071a19', transparent: true, opacity: 0, depthWrite: false }));
    this.veil.position.z = 3.7;
    this.veil.renderOrder = 4;
    scene.add(this.veil);

    this.light = 1; // 1 = power, 0 = dark
    this.lightGoal = 1;
    this.spin = 0;
    this.look = { c: V(0, 0, 0), d: V(0, 0, 1), dist: 14 };
    this.region = { w: 1, h: 1 };
    this.first = true;
    this.clock = 0;
    this.journey = null;
    this.targets = { ...HOME };
    this.doorGoal = V(0, 0, 0);
    this.resize();
  }

  /** `region` is the free part of the window (top left), beside or above the words. */
  resize(region) {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    if (region) this.region = region;
    else if (this.region.w <= 1) this.region = { w, h };
    this.w = w;
    this.h = h;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = this.region.w / this.region.h;
    this.camera.setViewOffset(this.region.w, this.region.h, 0, 0, w, h);
    this.tall = this.region.w / this.region.h < 1.05;
    if (this.state) this.aim();
  }

  show(state) {
    const before = this.state;
    this.state = state;
    const screen = SCREENS[state.s];
    this.screen = screen;

    if (state.trip && state.trip.id !== before?.trip?.id && before) this.startJourney(state.trip);
    if (!state.trip) this.journey = null;
    if (this.journey?.slow) Object.assign(this.journey, { goal: state.trip.stop, over: state.trip.done });

    this.aim();
    this.lightGoal = !state.power || (screen === 'box' && !state.open) ? (screen === 'box' ? 0.45 : 0) : 1;
    this.running = state.power && (screen !== 'box' || state.open);
    this.paint();
    if (this.first) this.settle();
  }

  /** Letters on the chips and on the monitor. */
  paint() {
    const { state, screen } = this;
    const pending = this.journey && !this.journey.done;
    const all = [...state.text];
    const arrived = this.journey?.slow && this.journey.stop === STOPS.length - 1;
    const seen = pending && !arrived ? all.slice(0, -1).join('') : state.text;
    const inRam = pending && this.journey.stop < 3 ? seen : state.text;
    const typing = screen === 'trip' || screen === 'power';
    const signature = [typing, seen, inRam, state.disk, state.power, this.running].join('|');
    if (signature === this.painted) return;
    this.painted = signature;
    this.pc.letters.ram.write(typing ? inRam : '', state.power);
    this.pc.letters.ssd.write(typing ? (state.disk ?? '') : '', true);
    this.room.picture.draw({ text: typing ? seen : '', on: !!this.running, note: typing ? 'منتظرم…' : 'سلام!' });
  }

  aim() {
    const { state, screen, tall } = this;
    const t = {};
    for (const id in HOME) t[id] = HOME[id];
    let name = screen;
    if (screen === 'box') name = state.open ? 'open' : 'closed';
    if (screen === 'parts') {
      Object.assign(t, tall ? TALL : WIDE);
      if (state.sel) {
        const [q, s] = HELD[state.sel];
        t[state.sel] = { p: HELD_AT, q, s };
        name = 'held';
      }
    }
    if (screen === 'trip') {
      name = 'desk';
      t.cooler = pose(0.9, 2.95, 0, euler(0, -0.5, 0));
      if (this.journey) name = this.journey.done ? (tall ? 'screen' : 'desk') : STOPS[Math.max(0, this.journey.stop)];
    }
    if (screen === 'power') {
      t.ram = pose(-0.2, 0.95, 2.1, euler(-0.05, 0, 0), 2.1);
      t.ssd = pose(-0.2, -0.75, 2.1, euler(-0.05, 0, 0), 2.75);
    }
    if (screen === 'race') {
      t.cooler = pose(0.9, 2.95, 0, euler(0, -0.5, 0));
      t.cpu = pose(-1.0, 1.3, 1.7, euler(-0.2, 0.2, 0), 3.2);
    }
    this.targets = t;
    this.veilGoal = screen === 'parts' ? 0.8 : 0;
    this.veilAt = state.sel ? 3.7 : 1.35;
    this.doorGoal = state.open || state.s > 0 ? V(5.6, -0.1, 1.2) : V(0, 0, 0);
    this.shot = SHOTS[name][tall ? 1 : 0];
  }

  startJourney({ ch, slow }) {
    this.journey = { t: 0, step: slow ? RIDE : QUICK, slow, goal: 0, over: false, stop: -1, done: false, from: this.room.keyPlace(ch) };
    this.trail.length = 0;
  }

  distance({ w, h }) {
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    return Math.max(h / 2 / half, w / 2 / (half * this.camera.aspect));
  }

  /** Jump to the end of every movement (first picture, and in checks). */
  settle() {
    this.first = false;
    this.move(1);
    this.light = this.lightGoal;
    this.veil.material.opacity = this.veilGoal;
    this.veil.position.z = this.veilAt;
    this.glow = this.running ? 1 : 0;
    const away = this.doorGoal.x > 1;
    this.pc.door.position.set(this.doorGoal.x, this.doorGoal.y, away ? 2.31 : 1.11);
  }

  move(k) {
    for (const id in this.targets) {
      const { p, q, s } = this.targets[id];
      const part = this.pc.parts[id];
      part.position.lerp(p, k);
      part.quaternion.slerp(q, k);
      part.scale.setScalar(THREE.MathUtils.lerp(part.scale.x, s, k));
    }
    const { look, shot: aim } = this;
    look.c.lerp(aim.c, k);
    look.d.lerp(aim.d, k).normalize();
    look.dist = THREE.MathUtils.lerp(look.dist, this.distance(aim), k);
  }

  frame(dt) {
    dt = Math.min(dt, 0.1);
    this.clock += dt;
    const ease = (speed) => (this.calm ? 1 : 1 - Math.exp(-speed * dt));
    this.move(ease(this.journey && !this.journey.done ? 3.4 : 3.8));

    // the glass first comes towards us, then slides away
    const door = this.pc.door.position;
    const goal = this.doorGoal;
    const base = 1.11;
    const near = goal.x > 1 && door.z < base + 1.0 && door.x < 0.4;
    door.x += ((near ? 0 : goal.x) - door.x) * ease(2.2);
    door.y += (goal.y - door.y) * ease(2.2);
    door.z += (base + (goal.x > 1 ? 1.2 : 0) - door.z) * ease(3);
    this.pc.door.visible = door.x < 5.2;

    this.light += (this.lightGoal - this.light) * ease(this.lightGoal < this.light ? 9 : 2.6);
    const on = this.running ? 1 : 0;
    this.glow = (this.glow ?? on) + (on - (this.glow ?? on)) * ease(on ? 2 : 10);
    this.spin += (on * 15 - this.spin) * ease(on ? 0.9 : 0.7);
    if (!this.calm) for (const r of this.pc.rotors) r.rotation.z += this.spin * dt;
    const L = this.light;
    this.key.intensity = 60 + 560 * L;
    this.lamp.intensity = 55 * L;
    this.lampGlow.material.opacity = 0.42 * L;
    this.moon.intensity = 1.1 * (1 - L);
    this.scene.environmentIntensity = 0.1 + 0.42 * L;
    this.scene.background.set('#16423f').multiplyScalar(0.2 + 0.8 * L);
    this.inside.intensity = 10 * this.glow;
    led.amber.emissiveIntensity = 2.4 * this.glow + 0.02;
    led.teal.emissiveIntensity = 1.8 * this.glow + 0.02;
    this.veil.material.opacity += (this.veilGoal - this.veil.material.opacity) * ease(5);
    this.veil.position.z += (this.veilAt - this.veil.position.z) * ease(6);
    this.veil.visible = this.veil.material.opacity > 0.01;

    // held or floating parts breathe a little, so that they feel real
    const wave = this.calm ? 0 : Math.sin(this.clock * 0.9);
    if (this.screen === 'parts' && !this.calm) {
      const held = this.state.sel && this.pc.parts[this.state.sel];
      if (held) held.rotateY(Math.cos(this.clock * 0.7) * 0.0035);
      for (const id in this.pc.parts) if (this.pc.parts[id] !== held) this.pc.parts[id].position.y += wave * 0.0009;
    }

    this.runJourney(dt);

    const { c, d, dist } = this.look;
    const sway = this.calm ? 0 : Math.sin(this.clock * 0.25) * 0.02;
    this.camera.position.set(c.x + (d.x + sway) * dist, c.y + d.y * dist, c.z + d.z * dist);
    this.camera.lookAt(c);
    this.camera.updateMatrixWorld();
    this.renderer.render(this.scene, this.camera);
  }

  runJourney(dt) {
    const j = this.journey;
    if (!j || j.done) {
      for (const s of this.spark) s.visible = false;
      return;
    }
    j.t += dt;
    // a slow trip rides to the stop named in the state and waits there
    const stop = j.slow ? j.goal : Math.min(STOPS.length - 1, Math.floor(j.t / j.step));
    if (stop !== j.stop) {
      j.stop = stop;
      if (j.slow) j.t = 0;
      this.onStop(STOPS[stop], j.slow);
      if (j.slow) this.aim();
      this.paint();
    }
    const at = (i) => (i <= 0 ? j.from : STOP_AT[STOPS[i]]);
    const go = j.slow ? THREE.MathUtils.smoothstep(j.t / j.step, 0, 1) : THREE.MathUtils.smoothstep((j.t / j.step - stop) / 0.45, 0, 1);
    const a = at(stop - 1);
    const b = at(stop);
    const p = V(0, 0, 0).lerpVectors(a, b, go);
    p.y += Math.sin(go * Math.PI) * Math.min(0.5, a.distanceTo(b) * 0.12);
    p.z += Math.sin(go * Math.PI) * 0.25;
    this.trail.unshift(p);
    this.trail.length = Math.min(this.trail.length, 40);
    const beat = 1 + 0.22 * Math.sin(this.clock * 9);
    this.spark.forEach((s, i) => {
      const q = this.trail[Math.min(this.trail.length - 1, i * 2)];
      s.visible = true;
      s.position.copy(q);
      s.material.opacity = i ? 0.75 - i * 0.055 : 1;
      if (!i) s.scale.setScalar(0.44 * beat);
    });
    if (j.slow ? j.over : j.t >= j.step * (STOPS.length - 0.45)) {
      j.done = true;
      this.onStop(null, j.slow);
      this.aim();
      this.paint();
    }
  }

  // ---- pointing ----

  ray(x, y) {
    const { w, h } = this;
    this.caster ??= new THREE.Raycaster();
    this.caster.setFromCamera(new THREE.Vector2((x / w) * 2 - 1, 1 - (y / h) * 2), this.camera);
    return this.caster;
  }

  /** Which part lies under this point? */
  partAt(x, y) {
    const hit = this.ray(x, y).intersectObjects(Object.values(this.pc.parts), true)[0];
    for (let o = hit?.object; o; o = o.parent) if (o.userData.id) return o.userData.id;
    return null;
  }

  /** The real place a pointer touches, so that a phone with another shape shows it on the same thing. */
  worldAt(x, y) {
    const ray = this.ray(x, y);
    const hit = ray.intersectObjects([this.pc.root, this.room.group], true).find((i) => i.object.visible);
    const p = hit ? hit.point : ray.ray.at(this.look.dist, V(0, 0, 0));
    return [p.x, p.y, p.z].map((n) => Math.round(n * 100) / 100);
  }

  toScreen(point) {
    const v = (Array.isArray(point) ? V(...point) : point.clone()).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
  }

  /** Middle of a part on the screen, for its number. */
  labelAt(id) {
    return this.toScreen(this.pc.parts[id].position);
  }
}
