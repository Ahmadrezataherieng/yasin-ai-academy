// Draws the time machine lesson. Like ../stage/stage.js it decides nothing:
// show(state) sets goals, frame(dt) moves everything towards them.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TIME_SCREENS, PLACES } from './state.js';
import { glowTexture } from '../stage/textures.js';
import { V } from './kit.js';
import { machine, hero, HUES } from './machine.js';
import { persepolis, pyramid, burntCity, cave, workshop, tunnel } from './places.js';

const BUILD = { home: workshop, pers: persepolis, pyr: pyramid, goat: burntCity, cave, tunnel };
export const YEARS = { home: 0, pers: 2500, pyr: 4600, goat: 5200, cave: 27000 };
const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
const mix = THREE.MathUtils.lerp;

const shot = (c, w, h, d) => ({ c: V(...c), w, h, d: V(...d).normalize() });
// [wide window, tall window]
const SHOTS = {
  mach: [shot([0, 1.55, 0.4], 5.6, 4.4, [0.12, 0.13, 1]), shot([0, 1.5, 0.4], 4.1, 4.3, [0.1, 0.16, 1])],
  home: [shot([0, 1.6, 0], 5.2, 4.3, [-0.3, 0.12, 1]), shot([0, 1.6, 0], 4.2, 4.3, [-0.25, 0.14, 1])],
  pers: [shot([0.1, 3.75, -2.6], 12.5, 9.2, [-0.12, 0.02, 1]), shot([0.4, 3.75, -2.6], 9.4, 9.2, [-0.05, 0.02, 1])],
  pyr: [shot([-0.6, 2.3, -3], 13, 7.2, [0.06, 0.1, 1]), shot([0, 2.2, -3], 10.8, 7.4, [0.05, 0.12, 1])],
  goat: [shot([0.1, 1.55, -1.7], 3.2, 2.1, [0.22, 0.08, 1]), shot([0.05, 1.6, -1.7], 2.3, 2.1, [0.2, 0.08, 1])],
  cave: [shot([0.35, 1.85, -3.4], 7.9, 4.6, [0.04, 0.02, 1]), shot([0.95, 1.95, -3.4], 5.7, 4.3, [0.04, 0.02, 1])],
};
// what the camera does in the film, for every place: from behind, from high above, very near
const FILM = {
  pers: [shot([-0.9, 1.8, -2], 9.4, 6.5, [0.14, 0.02, 1]), shot([-0.8, 1.6, -4], 19, 13, [-0.5, 0.42, 1]), shot([-2.4, 1.02, 0.9], 2.2, 1.35, [0.25, 0.03, 1])],
  pyr: [shot([-1.6, 2.35, -2.5], 9, 5.6, [0.0, 0.03, 1]), shot([-2.4, 1.4, -4.5], 15, 10, [0.35, 0.36, 1]), shot([-2.4, 1.02, 0.9], 2.2, 1.35, [0.3, 0.03, 1])],
  goat: [shot([-0.6, 1.9, -3], 7.4, 4.8, [0.12, 0.05, 1]), shot([-0.5, 1.6, -5], 17, 11, [-0.5, 0.6, 1]), shot([-2.4, 1.02, 0.9], 2.2, 1.35, [0.2, 0.03, 1])],
  cave: [shot([-0.6, 1.8, -3], 7.4, 4.4, [0.05, 0.02, 1]), shot([-0.6, 1.3, -1.6], 6.6, 4.6, [0.3, 0.42, 1]), shot([-0.4, 1.02, 0.6], 2.2, 1.35, [0.1, 0.03, 1])],
};
const PARK = { // machine and hero in each place: x, z, turn, size
  home: [0, 0, 0, 1], pers: [-3.1, -0.6, 0.42, 1], pyr: [-4.3, 0.1, 0.45, 0.8], goat: [-3.5, -3.0, 0.5, 0.8], cave: [2.9, -0.55, -0.5, 0.66],
};
const HERO = { pers: [-1.35, 0.5, 0.25], pyr: [-2.7, 0.7, 0.5], goat: [-1.75, -1.5, 0.6], cave: [0.95, -2.1, 0.3] };
const FLOAT = { dial: V(-1.45, 2.75, 1.5), core: V(1.42, 2.8, 1.5), brain: V(1.5, 0.55, 1.7), back: V(-1.5, 0.55, 1.7) };
const FLOAT_TALL = { dial: V(-1.1, 2.95, 1.5), core: V(1.15, 2.95, 1.5), brain: V(1.05, 0.28, 1.7), back: V(-1.1, 0.28, 1.7) };

export const GO = 7.6; // seconds of a flight there
const HOME = 3.2; // and of the short way home
export const FILM_SECONDS = 26;

export class TimeStage {
  constructor(canvas, { small = false, calm = false, onChange = () => {} } = {}) {
    Object.assign(this, { canvas, small, calm, onChange });
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.ratio = small ? 1 : Math.min(devicePixelRatio || 1, 2);
    const scene = (this.scene = new THREE.Scene());
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    scene.fog = new THREE.Fog('#16423f', 20, 60);
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 320);
    this.key = new THREE.DirectionalLight('#fff', 3);
    this.key.castShadow = !small;
    this.key.shadow.mapSize.set(2048, 2048);
    Object.assign(this.key.shadow.camera, { left: -13, right: 13, top: 14, bottom: -9, near: 1, far: 60 });
    this.key.shadow.bias = -0.0005;
    this.key.shadow.normalBias = 0.035;
    this.hemi = new THREE.HemisphereLight('#fff', '#555', 1);
    scene.add(this.key, this.key.target, this.hemi);
    this.places = {};
    this.m = machine();
    this.hero = hero();
    this.hero.root.scale.setScalar(1.05);
    scene.add(this.m.root, this.hero.root);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffc46b', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.glow.scale.setScalar(2.4);
    scene.add(this.glow);
    // dust at the landing
    const n = 60;
    this.dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)),
      new THREE.PointsMaterial({ map: glowTexture(), size: 0.9, color: '#e8cfa4', transparent: true, opacity: 0, depthWrite: false }));
    this.dust.frustumCulled = false;
    scene.add(this.dust);
    this.clock = 0;
    this.land = 9; // seconds since the last landing
    this.region = { w: 1, h: 1 };
    this.look = { c: V(0, 1.5, 0), d: V(0, 0.1, 1), dist: 9 };
    this.first = true;
    this.year = 0;
    this.white = 0;
    this.haze = 0;
    this.resize();
  }

  dispose() {
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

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
  }

  place(id) {
    if (!this.places[id]) {
      this.places[id] = BUILD[id]();
      this.places[id].group.visible = false;
      this.scene.add(this.places[id].group);
    }
    return this.places[id];
  }

  /** Switch the world: only one place is ever drawn. */
  enter(id) {
    if (this.where === id) return;
    this.where = id;
    const p = this.place(id);
    for (const k in this.places) this.places[k].group.visible = k === id;
    p.settle(this.state?.t.at === id ? this.state.t.m : null);
    this.key.color.set(p.sun.color);
    this.key.intensity = p.sun.i;
    this.sunAt = V(...p.sun.p).normalize().multiplyScalar(28);
    this.hemi.color.set(p.hemi[0]);
    this.hemi.groundColor.set(p.hemi[1]);
    this.hemi.intensity = p.hemi[2];
    this.scene.fog.color.set(p.fog[0]);
    this.scene.background = new THREE.Color(p.fog[0]);
    this.scene.environmentIntensity = p.light;
    this.cut = true; // the camera jumps, it does not fly through walls
  }

  goal(state) {
    if (this.screen === 'fly') return state.t.at ?? 'home';
    if (this.screen === 'film') return PLACES[state.t.pr.where] ?? 'home';
    return 'home';
  }

  get busy() {
    return !!(this.flight || this.film);
  }

  show(state) {
    const old = this.state;
    this.state = state;
    const { t } = state;
    this.screen = TIME_SCREENS[state.s];
    this.hero.kind(this.screen === 'film' ? (t.pr.who ?? 0) : (this.heroKind ?? 0));
    this.m.paint.color.set(HUES[t.hue]);
    this.m.name.write(t.name || 'ماشین زمان');
    const brainy = t.trained ? 'هوشمند!' : t.parts.includes('brain') ? 'آماده' : '؟';
    this.m.screen.write(this.screen === 'mind' && !t.trained ? 'خنگ' : brainy, '#7ff3e4', '#08201f');
    const to = this.goal(state);
    if (this.first) {
      this.first = false;
      this.enter(to);
      this.settle();
      return;
    }
    if (this.screen !== 'film' || t.film === null) this.film = null;
    if (this.screen === 'fly' && t.n !== old.t.n && !this.calm) {
      this.flight = { t: 0, from: this.where === 'tunnel' ? 'home' : this.where, to, long: t.at ? GO : HOME, back: !t.at, y0: YEARS[this.where] ?? 0 };
      if (t.at) this.place(t.at);
      this.onChange();
    } else if (this.screen === 'film' && t.film && t.film !== old.t.film) {
      this.film = { t: 0 };
      this.enter('home');
      this.place(to);
      this.place('tunnel');
      this.onChange();
    } else if (this.flight && this.flight.to !== to) this.flight = null;
    if (!this.busy && this.where !== to) {
      this.enter(to);
      this.land = 9;
    }
  }

  settle() {
    this.land = 9;
    this.settled = true;
  }

  // ---- one picture ----

  frame(dt) {
    dt = Math.min(dt, 0.1);
    this.clock += dt;
    this.land += dt;
    if (!this.state) return;
    this.white = Math.max(0, this.white - dt * 1.6);
    let act = null;
    if (this.film) act = this.runFilm(dt);
    else if (this.flight) this.runFlight(dt);
    const inTunnel = this.where === 'tunnel';
    const { t } = this.state;
    const here = this.places[this.where];
    here.tick(dt, this.clock, this.screen === 'fly' && t.at === this.where ? t.m : null);

    this.poseMachine(dt, inTunnel);
    this.poseHero(dt, inTunnel, act);

    // the sun follows the place
    this.key.position.copy(this.sunAt);
    this.key.target.position.set(0, 1, -2);

    // an unclear prompt = a foggy world
    let fog = 0;
    if (this.screen === 'film' && !this.film) fog = 1 - Object.values(t.pr).filter((x) => x !== undefined).length / 5;
    this.haze += (fog - this.haze) * (1 - Math.exp(-2.5 * dt));
    const { fog: f } = here;
    this.scene.fog.near = mix(f[1], 2, this.haze ** 0.6);
    this.scene.fog.far = mix(f[2], this.haze > 0.01 ? 16 : f[2], this.haze ** 0.5);
    here.group.traverse((o) => { if (o.userData.sky) o.visible = this.haze < 0.35; });

    this.aimCamera(dt, inTunnel);
    this.settled = false;
    this.renderer.render(this.scene, this.camera);
  }

  runFlight(dt) {
    const f = this.flight;
    f.t += dt;
    const lift = f.back ? 0.9 : 1.7;
    const out = f.long - 0.35;
    f.u = Math.min(1, Math.max(0, (f.t - lift) / (out - lift)));
    if (f.t < lift) f.phase = 'lift';
    else if (f.t < out) {
      if (f.phase !== 'tunnel') { f.phase = 'tunnel'; this.white = 1; this.enter('tunnel'); this.onChange(); }
      const e = f.back ? 1 - (1 - f.u) ** 2 : f.u ** 1.6;
      this.year = mix(f.y0, YEARS[f.to], e);
      this.runTunnel(f.back ? -1 : 1, f.y0, YEARS[f.to], f.u, f.t);
    } else {
      this.flight = null;
      this.year = YEARS[f.to];
      this.arrive(f.to);
      this.onChange();
    }
  }

  arrive(to) {
    this.white = 1;
    this.land = 0;
    this.enter(to);
    this.places[to].settle(null);
  }

  runTunnel(dir, from, to, u, time) {
    const { mat, signs } = this.places.tunnel;
    mat.uniforms.t.value = time * dir * 0.9;
    const passing = signs.filter((s) => s.y > Math.min(from, to) && s.y < Math.max(from, to));
    signs.forEach((s) => (s.m.visible = false));
    if (dir < 0) return;
    passing.forEach((s, i) => {
      const at = (i + 0.75) / (passing.length + 0.4);
      const z = -46 + (u - at + 0.34) * 150;
      s.m.visible = z < 3 && z > -46;
      s.m.position.z = z;
      s.x ??= s.m.position.x;
      s.m.position.x = s.x * (this.tall ? 0.5 : 1);
      s.m.material.opacity = smooth(-46, -30, z);
    });
  }

  /** Our own small film: workshop, take-off, tunnel, the place, the end. */
  runFilm(dt) {
    const f = this.film;
    f.t += dt;
    const { pr } = this.state.t;
    const to = PLACES[pr.where ?? 0];
    const cut = (from, till) => f.t >= from && f.t < till;
    if (cut(0, 6.4)) { f.part = f.t < 3.6 ? 'open' : 'lift'; this.year = 0; }
    else if (cut(6.4, 12.4)) {
      if (f.part !== 'tunnel') { f.part = 'tunnel'; this.white = 1; this.enter('tunnel'); this.onChange(); }
      const u = (f.t - 6.4) / 6;
      this.year = YEARS[to] * u ** 1.6;
      this.runTunnel(1, 0, YEARS[to], u, f.t);
    } else if (f.t < FILM_SECONDS) {
      if (f.part === 'tunnel' || !['place', 'end'].includes(f.part)) { f.part = 'place'; this.year = YEARS[to]; this.arrive(to); this.onChange(); }
      if (f.t > 22 && f.part === 'place') { f.part = 'end'; this.onChange(); }
    } else {
      this.film = null;
      this.enter(this.goal(this.state));
      this.onChange();
    }
    return this.film ? (pr.does ?? 1) : null;
  }

  poseMachine(dt, inTunnel) {
    const { m, clock } = this;
    const { t } = this.state;
    const ease = (s) => (this.settled || this.calm ? 1 : 1 - Math.exp(-s * dt));
    const lifting = this.flight?.phase === 'lift' || this.film?.part === 'lift';
    const lt = this.film ? this.film.t - 3.6 : this.flight?.t ?? 0;
    const speed = inTunnel ? 7 : lifting ? 1 + lt * 5 : this.land < 2 ? 7 * (1 - this.land / 2) : t.parts.length === 4 ? 0.35 : 0;
    this.spin = (this.spin ?? 0) + (speed - (this.spin ?? 0)) * ease(4);
    m.rings.forEach((r, i) => (r.rotation.z += this.spin * dt * (i ? -1.15 : 1)));
    m.needle.rotation.z -= (0.12 + this.spin * 1.4) * dt;
    const full = t.parts.includes('core') || this.screen !== 'mach';
    m.glow.emissiveIntensity = full ? 1.8 + 0.4 * Math.sin(clock * 3) + this.spin * 0.8 : 0.5;
    m.lamp.intensity = full ? 4 + this.spin : 1.2;
    m.red.emissiveIntensity = 0.35 + 0.35 * Math.max(0, Math.sin(clock * 3.2));
    if (inTunnel) {
      const w = this.calm ? 0 : 1;
      m.root.position.set(Math.sin(clock * 1.3) * 0.5 * w, -1.75 + Math.sin(clock * 1.9) * 0.28 * w, -4.5);
      m.root.rotation.set(0.1 + Math.sin(clock * 1.7) * 0.1, Math.sin(clock * 0.9) * 0.4 + 0.15, Math.sin(clock * 1.1) * 0.2);
      m.root.scale.setScalar(1);
    } else {
      const [x, z, turn, size] = PARK[this.where];
      const up = lifting ? smooth(0.8, 2.8, lt) * 1.7 : this.land < 1.1 && !this.calm ? (1 - Math.min(1, this.land / 0.62)) ** 2 * 5 + Math.max(0, Math.sin((this.land - 0.62) * 8) * 0.12 * (1.1 - this.land)) : 0;
      const shake = lifting ? 0.02 * Math.min(1.5, lt) : 0;
      m.root.position.set(x + Math.sin(clock * 47) * shake, 0.02 + up, z + Math.cos(clock * 53) * shake);
      m.root.rotation.set(0, turn + (lifting ? lt * lt * 0.25 : 0), Math.sin(clock * 31) * shake);
      m.root.scale.setScalar(size);
    }
    // parts fly to their place
    const home = this.screen !== 'mach';
    const float = this.tall ? FLOAT_TALL : FLOAT;
    for (const id in m.parts) {
      const part = m.parts[id];
      const on = home || t.parts.includes(id);
      const goal = on ? part.userData.home : float[id];
      const k = ease(on ? 4.2 : 3);
      part.position.lerp(on ? goal : V(goal.x, goal.y + (this.calm ? 0 : Math.sin(clock * 1.4 + goal.x) * 0.06), goal.z), k);
      const free = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05, Math.sin(clock * 0.8 + goal.y) * 0.3, 0));
      part.quaternion.slerp(on ? part.userData.turn : free, k);
      const s = on ? 1 : 1.35;
      part.scale.setScalar(mix(part.scale.x, s, k));
    }
    m.parts.core.getWorldPosition(this.glow.position);
    this.glow.material.opacity = full ? Math.min(0.9, 0.28 + this.spin * 0.08) : 0;
    this.glow.scale.setScalar((2 + this.spin * 0.25) * m.root.scale.x);

    const dust = this.land < 2.2 && !inTunnel && !this.calm;
    this.dust.visible = dust;
    if (dust) {
      const p = this.dust.geometry.attributes.position;
      const [x, z] = PARK[this.where];
      const u = Math.max(0, this.land - 0.45);
      for (let i = 0; i < p.count; i++) {
        const a = i * 2.4, r = 0.6 + (1 - Math.exp(-u * 2.6)) * (1.2 + (i % 7) * 0.28);
        p.setXYZ(i, x + Math.cos(a) * r, 0.12 + (i % 5) * 0.09 * u * 1.6, z + Math.sin(a) * r);
      }
      p.needsUpdate = true;
      this.dust.material.opacity = u > 0 ? 0.42 * (1 - smooth(0.2, 1.75, u)) : 0;
    }
  }

  poseHero(dt, inTunnel, act) {
    const { hero: h, m, clock, land } = this;
    h.arms.forEach((a) => a.rotation.set(0, 0, 0));
    h.legs.forEach((l) => l.rotation.set(0, 0, 0));
    h.head.rotation.set(0, 0, 0);
    h.body.position.y = 0;
    h.body.rotation.set(0, 0, 0);
    const out = !inTunnel && this.where !== 'home' && (this.land > 1.25 || this.calm);
    if (!out) {
      // sitting in the cabin
      m.root.updateMatrixWorld();
      h.root.position.copy(m.root.localToWorld(V(0, 0.62, 0.06)));
      h.root.quaternion.copy(m.root.quaternion);
      h.root.scale.setScalar(0.92 * m.root.scale.x);
      h.legs.forEach((l) => l.rotation.set(-1.35, 0, 0));
      const wild = inTunnel ? 1 : this.flight || this.film?.part === 'lift' ? 0.5 : 0;
      h.arms[0].rotation.set(-0.7 - wild * 1.5, 0, -0.25 + Math.sin(clock * 13) * 0.2 * wild);
      h.arms[1].rotation.set(wild ? -0.7 - wild * 1.5 : -0.5, 0, wild ? 0.25 - Math.sin(clock * 12) * 0.2 : 0.3);
      if (!wild) h.arms[1].rotation.set(0, 0, 2.5 + Math.sin(clock * 5) * 0.3 * (Math.sin(clock * 0.5) > 0 ? 1 : 0));
      h.head.rotation.set(0, Math.sin(clock * 0.7) * 0.25, Math.sin(clock * 9) * 0.06 * wild);
      return;
    }
    const [px, pz] = PARK[this.where];
    const [hx, hz, turn] = HERO[this.where];
    const near = this.film && (this.state.t.pr.cam ?? 0) === 2;
    const spot = near ? (this.where === 'cave' ? [-0.4, 0.6, 0.15] : [-2.4, 0.9, 0.2]) : this.film && this.where !== 'cave' ? [hx - 0.1, hz + 0.6, turn] : [hx, hz, turn];
    const u = smooth(1.25, 1.95, land);
    h.root.scale.setScalar(1.05);
    h.root.position.set(mix(px, spot[0], u), 0.03 + Math.sin(u * Math.PI) * 0.75, mix(pz, spot[1], u));
    h.root.rotation.set(0, spot[2], 0);
    if (u < 1) {
      h.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * 2.2));
      h.legs.forEach((l, i) => l.rotation.set(i ? 0.6 : -0.7, 0, 0));
      return;
    }
    const s = land - 1.95;
    h.head.rotation.y = Math.sin(clock * 0.8) * 0.35;
    h.body.position.y = Math.abs(Math.sin(clock * 1.6)) * 0.012;
    if (act === null) {
      const { t } = this.state;
      const happy = t.stamps.includes(this.where) && this.screen === 'fly';
      const w = Math.sin(clock * 6);
      if (happy) { h.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * (2.5 + w * 0.2))); h.body.position.y = Math.abs(w) * 0.13; }
      else { h.arms[1].rotation.set(-1.45 + w * 0.05, 0, 0.35); h.arms[0].rotation.set(0.1, 0, -0.12); }
      return;
    }
    if (act === 0) { // jumps for joy
      const k = Math.abs(Math.sin(s * 4.4));
      h.body.position.y = k * 0.42;
      h.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * (1.2 + k * 1.5)));
      h.legs.forEach((l, i) => l.rotation.set((i ? 1 : -1) * k * 0.6, 0, 0));
    } else if (act === 1) { // waves at everybody
      h.arms[1].rotation.set(0, 0, 2.5 + Math.sin(s * 9) * 0.4);
      h.arms[0].rotation.set(0, 0, -0.15);
      h.body.rotation.z = Math.sin(s * 4.5) * 0.05;
      h.body.rotation.y = Math.sin(s * 0.9) * 0.5;
    } else { // gets a fright and runs back to the machine
      const run = near ? 0 : smooth(2.2, 4.6, s);
      const w = Math.sin(s * 17);
      if (s < 2.2) { h.body.position.y = Math.max(0, Math.sin(s * 5)) * 0.12; h.arms.forEach((a, i) => a.rotation.set(-0.4, 0, (i ? 1 : -1) * 2.7)); h.head.rotation.set(-0.15, Math.sin(s * 22) * 0.12, 0); }
      else {
        h.root.position.x = mix(spot[0], px + 0.2, run); h.root.position.z = mix(spot[1], pz + 1.15, run);
        if (run < 1) h.root.rotation.y = Math.atan2(px + 0.2 - spot[0], pz + 1.15 - spot[1]);
        h.arms.forEach((a, i) => a.rotation.set((i ? 1 : -1) * w * (run < 1 ? 1.1 : 0.2) - 0.3, 0, (i ? 1 : -1) * 0.3));
        h.legs.forEach((l, i) => l.rotation.set((i ? -1 : 1) * w * (run < 1 ? 0.95 : 0.25), 0, 0));
        h.body.rotation.x = run < 1 ? 0.2 : 0;
      }
    }
  }

  distance({ w, h }) {
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    return Math.max(h / 2 / half, w / 2 / (half * this.camera.aspect));
  }

  currentShot(inTunnel) {
    const i = this.tall ? 1 : 0;
    if (inTunnel) return shot([0, 0.05, -4.5], 5.4, 4.8, [0, 0.03, 1]);
    if (this.where === 'home') {
      if (this.film) {
        const u = this.film.t;
        return u < 3.6 ? shot([0, 1.55, 0.5], 3.0 + u * 0.35, 2.1 + u * 0.3, [0.75 - u * 0.16, 0.08, 1]) : shot([0, 2.0, 0], 6, 4.5, [-0.35, 0.02, 1]);
      }
      if (this.flight) return shot([0, 1.95, 0], 5.6, 5, [-0.25, 0.08, 1]);
      return SHOTS[this.screen === 'mach' ? 'mach' : 'home'][i];
    }
    if (this.screen === 'film') {
      const { cam = 0, does = 1 } = this.state.t.pr;
      // the second half of the scene: near to the hero, or the other way round
      if (this.film && this.land > 5.4 && does !== 2) {
        if (!this.film.cut2) this.film.cut2 = this.cut = true;
        const v = Math.min(1, (this.land - 5.4) / 4.5);
        if (cam !== 2) {
          const p = this.hero.root.position;
          return shot([p.x + 0.25, 1.15, p.z], 3.9 - v * 0.5, 2.25 - v * 0.25, [0.5 - v * 0.2, 0.05, 1]);
        }
        const far = FILM[this.where][0];
        return { ...far, w: far.w * (0.9 + v * 0.2), h: far.h * (0.9 + v * 0.2) };
      }
      const s = FILM[this.where][cam];
      const u = this.film ? Math.min(1, this.land / 9) : 0;
      const turn = this.film ? (u - 0.5) * 0.32 : 0;
      const zoom = this.film ? 1.1 - u * 0.2 : 1;
      return { c: s.c, w: s.w * zoom * (this.tall ? 0.72 : 1), h: s.h * zoom, d: V(s.d.x + turn, s.d.y, s.d.z).normalize() };
    }
    // first look around, then go to the job
    if (this.land < 3.4 && !this.calm) {
      const s = FILM[this.where][0];
      return { ...s, w: s.w * (this.tall ? 0.8 : 1.15), h: s.h * 1.15 };
    }
    return SHOTS[this.where][i];
  }

  aimCamera(dt, inTunnel) {
    const aim = this.currentShot(inTunnel);
    const k = this.cut || this.settled || this.calm ? 1 : 1 - Math.exp(-(this.film ? 5 : 2.4) * dt);
    this.cut = false;
    const { look } = this;
    look.c.lerp(aim.c, k);
    look.d.lerp(aim.d, k).normalize();
    look.dist = mix(look.dist, this.distance(aim), k);
    const { c, d, dist } = look;
    const sway = this.calm ? 0 : Math.sin(this.clock * 0.3) * 0.025;
    const lift = this.flight?.phase === 'lift' ? this.flight.t : this.film?.part === 'lift' ? this.film.t - 3.6 : 0;
    const q = this.calm ? 0 : lift * 0.012 + (this.land > 0.6 && this.land < 1 ? (1 - this.land) * 0.16 : 0);
    this.camera.position.set(c.x + (d.x + sway) * dist + Math.sin(this.clock * 61) * q, Math.max(0.25, c.y + d.y * dist + Math.cos(this.clock * 67) * q), c.z + d.z * dist);
    this.camera.lookAt(c);
    this.camera.updateMatrixWorld();
  }

  // ---- pointing ----

  ray(x, y) {
    this.caster ??= new THREE.Raycaster();
    this.caster.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return this.caster;
  }

  partAt(x, y) {
    const hit = this.ray(x, y).intersectObjects(Object.values(this.m.parts), true)[0];
    for (let o = hit?.object; o; o = o.parent) if (o.userData.id) return o.userData.id;
    return null;
  }

  /** Where on the painted wall? {x, y} from 0 to 1, or null */
  wallAt(x, y) {
    const wall = this.places.cave?.wall;
    const uv = wall && this.where === 'cave' && this.ray(x, y).intersectObject(wall)[0]?.uv;
    return uv ? { x: Math.min(0.92, Math.max(0.08, uv.x)), y: Math.min(0.86, Math.max(0.16, 1 - uv.y)) } : null;
  }

  worldAt(x, y) {
    // a flat curtain at the depth of the scene is enough for a pointer, and quick
    const { ray } = this.ray(x, y);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(this.look.d, this.look.c);
    const p = ray.intersectPlane(plane, V(0, 0, 0)) ?? this.look.c;
    return [p.x, p.y, p.z].map((n) => Math.round(n * 100) / 100);
  }

  toScreen(point) {
    const v = (Array.isArray(point) ? V(...point) : point.clone()).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
  }
}
