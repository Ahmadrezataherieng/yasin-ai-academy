// The machine in 3D: parts that are put in by hand, a monitor that shows the
// drawing sheet and the game. It only draws the state; the one thing it knows
// by itself is the heat of a processor without a cooler.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PC_SCREENS, PARTS, LEDS, missing, needs } from './state.js';
import { SIZE, COLORS, unpack } from './sprites.js';
import { drawGame } from './game.js';
import { computer, room, led, RAM_HOME } from '../stage/parts.js';
import { glowTexture } from '../stage/textures.js';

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
// the loose parts wait left and right of the case, turned to the viewer
const FAN_UP = euler(-1.35, 0, 0);
const LOOSE = {
  board: pose(-3.35, 1.35, 1.4, euler(-0.08, 0.15, 0), 0.56),
  cooler: pose(-3.35, -0.35, 1.4, euler(0.12, -0.8, 0), 0.8),
  psu: pose(-3.35, -1.72, 1.4, euler(0.55, 0.5, 0), 0.66),
  ram: pose(3.35, 2.0, 1.4, euler(0.05, -0.2, 0), 1.25),
  ssd: pose(3.35, 0.98, 1.4, euler(0.05, -0.2, 0), 1.8),
  cpu: pose(3.35, -0.3, 1.4, euler(-0.25, 0.25, 0), 1.9),
  gpu: pose(3.35, -1.68, 1.4, FAN_UP, 0.66),
};
/** How far under the middle of a part its name stands. */
const UNDER = { board: 1.02, cooler: 0.72, psu: 0.6, ram: 0.42, ssd: 0.4, cpu: 0.6, gpu: 0.5 };

// a camera shot: centre, size that must fit, direction to the camera
const shot = (c, w, h, d) => ({ c: V(...c), w, h, d: V(...d).normalize() });
const GLASS = V(-5.6, 0.57, -1.317); // middle of the monitor's picture
const PICTURE = { w: 5.32, h: 2.99, px: 1280, py: 720 };
const FIELD = { x: 300, y: 20, s: 680 }; // the square for the sheet and the game
const SHOTS = {
  build: [shot([0, 0, 0.6], 9.4, 5.6, [0.03, 0.06, 1]), shot([0, 0, 0.6], 9.0, 5.6, [0.02, 0.05, 1])],
  alive: [shot([-3.0, 0.15, 0], 11.2, 6.2, [0.1, 0.16, 1]), shot([-3.1, 0.1, 0], 10.4, 5.6, [0.1, 0.16, 1])],
  monitor: [shot([-5.6, 0.57, -1.3], 5.5, 3.15, [0, 0, 1]), shot([-5.6, 0.57, -1.3], 2.95, 2.95, [0, 0, 1])],
  power: [shot([-3.0, -0.1, 0], 11.2, 5.6, [0.1, 0.14, 1]), shot([-2.9, 0.0, 0.5], 11.0, 5.4, [0.05, 0.1, 1])],
};
/** The way of the game out of the SSD: wardrobe, desk, boss, painter, screen. */
const WAY = [V(-0.2, -0.75, 2.4), V(-0.2, 0.95, 2.4), V(-1.0, 1.3, 0.2), V(-0.1, 0.2, 0.6), V(-5.6, 0.57, -1.1)];
const LEG = 0.95; // seconds from one to the next
const DRAG = 2.4; // the plane in front of the case on which a part is carried

export class PcStage {
  constructor(canvas, { small = false, calm = false, onChange = () => {}, onSound = () => {} } = {}) {
    Object.assign(this, { canvas, small, calm, onChange, onSound });
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = !small;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.ratio = small ? 1 : Math.min(devicePixelRatio || 1, 2);

    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#16423f');
    scene.environment = new THREE.PMREMGenerator(this.renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.3, 80);
    this.pc = computer();
    this.room = room();
    this.pc.door.visible = false;
    this.room.group.children.at(-1).visible = false; // the mug stands where the parts wait
    scene.add(this.pc.root, this.room.group);

    // a loose part must not shine, so every part gets its own lights
    this.shine = {};
    for (const id of PARTS) {
      const own = { amber: led.amber.clone(), teal: led.teal.clone() };
      this.shine[id] = Object.values(own);
      this.pc.parts[id].traverse((o) => {
        for (const name of ['amber', 'teal']) if (o.material === led[name]) o.material = own[name];
      });
    }
    this.rotors = this.pc.rotors.map((rotor) => {
      let o = rotor;
      while (o && !o.userData.id) o = o.parent;
      return { rotor, id: o?.userData.id ?? null, v: 0 };
    });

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
    this.inside = new THREE.PointLight('#ffbe6b', 0, 7, 2);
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
    this.spark = [sprite('#fff1cf', 0.6), ...Array.from({ length: 12 }, (_, i) => sprite('#ffab2e', 0.44 - i * 0.028))];
    this.fire = sprite('#ff2a10', 2.4);
    this.fire.position.set(-1, 1.3, -0.5);

    // where the part in the hand belongs
    this.ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffc04d', transparent: true, opacity: 0.35, depthTest: false, depthWrite: false }));
    this.ghost.visible = false;
    this.ghost.renderOrder = 6;
    scene.add(this.ghost);

    const c = (this.sheet = Object.assign(document.createElement('canvas'), { width: PICTURE.px, height: PICTURE.py }));
    this.g = c.getContext('2d');
    this.picture = new THREE.CanvasTexture(c);
    this.picture.colorSpace = THREE.SRGBColorSpace;
    this.picture.anisotropy = 8;
    this.glass = this.room.monitor.children.find((m) => m.geometry.type === 'PlaneGeometry');
    this.glass.material.map = this.picture;

    this.light = 1;
    this.glow = 0;
    this.heat = 30;
    this.cooked = false;
    this.wet = null;
    this.carried = null;
    this.view = null; // the game while somebody plays
    this.ride = null;
    this.look = { c: V(0, 0, 0), d: V(0, 0, 1), dist: 14 };
    this.region = { w: 1, h: 1 };
    this.first = true;
    this.clock = 0;
    this.targets = { ...HOME };
    this.resize();
  }

  dispose() {
    this.picture.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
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
    const before = this.state?.c;
    const old = this.screen;
    this.state = state;
    const { c } = state;
    this.screen = PC_SCREENS[state.s];
    this.sym = missing(c);
    // started again, or something changed: the heat begins anew
    if (!c.on || !before?.on || before.n !== c.n) {
      this.heat = 30;
      this.cooked = false;
      this.beeps = 0;
      this.since = 0;
    }
    if (c.fresh && before && !before.fresh && old === 'power') this.ride = { t: 0 };
    if (!c.fresh || this.screen !== 'power') this.ride = null;
    if (c.game?.h !== before?.game?.h) this.wet = null;
    if (!c.run) this.view = null;
    for (const m of [led, ...Object.values(this.shine).map(([amber]) => ({ amber }))]) m.amber.emissive.set(LEDS[c.led]);
    this.inside.color.set(LEDS[c.led]).lerp(new THREE.Color('#fff0db'), 0.35);
    this.pc.cables.visible = c.in.includes('psu') && c.in.includes('board');
    this.pc.root.children.forEach((o) => o.isGroup && !o.userData.id && o !== this.pc.door && o !== this.pc.cables && o !== this.pc.root.children[0] && (o.visible = c.in.includes('ram')));
    this.pc.letters.ram.write(this.screen === 'power' && c.game && !this.ride ? 'بازی' : '', c.on);
    this.pc.letters.ssd.write(this.screen === 'power' && c.disk ? 'بازی' : '', true);
    this.aim();
    this.dirty = true;
    if (this.first) this.settle();
  }

  /** Is there electricity in the machine right now? */
  get running() {
    return this.state.c.on && !(this.sym === 'psu' || this.sym === 'board') && !this.cooked;
  }

  aim() {
    const { state, screen, tall } = this;
    const t = {};
    let name = screen;
    for (const id of PARTS) t[id] = screen !== 'build' || state.c.in.includes(id) ? HOME[id] : LOOSE[id];
    if (screen === 'build' && state.c.on && (!this.sym || this.sym === 'ssd' || this.sym === 'gpu')) name = 'alive';
    if (['make', 'rules', 'gift'].includes(screen)) name = 'monitor';
    if (screen === 'power') {
      t.ram = pose(-0.2, 0.95, 2.1, euler(-0.05, 0, 0), 2.1);
      t.ssd = pose(-0.2, -0.75, 2.1, euler(-0.05, 0, 0), 2.75);
    }
    this.targets = t;
    // with the camera far away a loose SSD or graphics card must still be in reach
    if (name === 'alive' && this.sym) t[this.sym] = pose(tall ? -3.9 : -2.8, tall ? -1.6 : -1.5, 2.2, this.sym === 'gpu' ? FAN_UP : euler(0.05, 0, 0), this.sym === 'gpu' ? 0.7 : 2);
    this.shot = SHOTS[name][tall ? 1 : 0];
  }

  distance({ w, h }) {
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    return Math.max(h / 2 / half, w / 2 / (half * this.camera.aspect));
  }

  /** Jump to the end of every movement (first picture, and in checks). */
  settle() {
    this.first = false;
    this.move(1);
    this.glow = this.running ? 1 : 0;
  }

  move(k) {
    for (const id in this.targets) {
      const { p, q, s } = this.targets[id];
      const part = this.pc.parts[id];
      const mine = this.carried?.id === id;
      part.position.lerp(mine ? this.carried.at : p, mine ? Math.max(k, 0.35) : k);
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
    this.move(ease(4.2));
    const { c } = this.state;
    const on = this.running ? 1 : 0;
    const dark = this.screen === 'power' && !c.on;
    this.light += ((dark ? 0 : 1) - this.light) * ease(dark ? 9 : 2.6);
    this.glow += (on - this.glow) * ease(on ? 2 : 10);
    this.troubles(dt);

    for (const r of this.rotors) {
      const turn = on && (!r.id || c.in.includes(r.id));
      r.v += ((turn ? 15 : 0) - r.v) * ease(turn ? 0.9 : 0.7);
      if (!this.calm) r.rotor.rotation.z += r.v * dt;
    }
    const L = this.light;
    this.key.intensity = 60 + 560 * L;
    this.lamp.intensity = 55 * L;
    this.moon.intensity = 1.1 * (1 - L);
    this.scene.environmentIntensity = 0.1 + 0.42 * L;
    this.scene.background.set('#16423f').multiplyScalar(0.2 + 0.8 * L);
    this.inside.intensity = 10 * this.glow;
    led.amber.emissiveIntensity = 2.4 * this.glow + 0.02;
    led.teal.emissiveIntensity = 1.8 * this.glow + 0.02;
    for (const id of PARTS) for (const m of this.shine[id]) m.emissiveIntensity = (c.in.includes(id) ? 2.2 * this.glow : 0) + 0.02;
    if (this.screen === 'build' && !this.calm) PARTS.forEach((id, i) => c.in.includes(id) || this.carried?.id === id || (this.pc.parts[id].position.y += Math.sin(this.clock * 1.1 + i) * 0.0012));

    this.runSpark(dt);
    this.paint(dt);
    const { c: at, d, dist } = this.look;
    const sway = this.calm || this.shot === SHOTS.monitor[0] || this.shot === SHOTS.monitor[1] ? 0 : Math.sin(this.clock * 0.25) * 0.015;
    this.camera.position.set(at.x + (d.x + sway) * dist, at.y + d.y * dist, at.z + d.z * dist);
    this.camera.lookAt(at);
    this.camera.updateMatrixWorld();
    this.renderer.render(this.scene, this.camera);
  }

  /** What a machine does when something is missing. */
  troubles(dt) {
    const { c } = this.state;
    const hot = c.on && this.sym === 'cooler';
    if (hot && !this.cooked) {
      this.heat = Math.min(100, this.heat + dt * 15);
      if (this.heat >= 100) {
        this.cooked = true;
        this.onSound('off');
        this.onChange();
      }
    }
    this.fire.visible = hot && this.heat > 40;
    this.fire.material.opacity = this.cooked ? 0.25 : (this.heat - 40) / 60;
    if (c.on && this.sym === 'ram' && this.beeps < 3) {
      this.since += dt;
      if (this.since > 0.9) {
        this.since = 0;
        this.beeps += 1;
        this.onSound('beep');
      }
    }
  }

  runSpark(dt) {
    if (!this.ride) return void this.spark.forEach((s) => (s.visible = false));
    this.ride.t += dt;
    const end = (WAY.length - 1) * LEG;
    if (this.ride.t > end + 0.3) {
      this.ride = null;
      this.dirty = true;
      this.pc.letters.ram.write('بازی', true);
      return;
    }
    this.spark.forEach((s, i) => {
      const t = Math.max(0, Math.min(end - 0.001, this.ride.t - i * 0.03)) / LEG;
      const k = Math.floor(t);
      const go = THREE.MathUtils.smoothstep(t - k, 0.1, 0.9);
      s.visible = true;
      s.position.lerpVectors(WAY[k], WAY[k + 1], go);
      s.position.z += Math.sin(go * Math.PI) * 0.4;
      s.material.opacity = i ? 0.75 - i * 0.055 : 1;
    });
  }

  // ---- the monitor ----

  paint(dt) {
    const { c } = this.state;
    this.bootAt = this.running ? (this.bootAt ?? 0) + dt : 0;
    const booting = this.screen === 'build' && this.bootAt < 3;
    if (!this.dirty && !this.view && !booting && !this.ride) return;
    this.dirty = false;
    const { g } = this;
    const { px: w, py: h } = PICTURE;
    g.globalAlpha = 1;
    const live = this.running && !['cpu', 'cooler', 'ram', 'gpu'].includes(this.sym);
    g.fillStyle = '#050607';
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.direction = 'rtl';
    const text = (t, x, y, size, color, weight = 800) => {
      g.fillStyle = color;
      g.font = `${weight} ${size}px Vazirmatn, sans-serif`;
      g.fillText(t, x, y);
    };
    if (live && this.sym === 'ssd') {
      text('هیچ برنامه‌ای پیدا نکردم!', w / 2, h / 2 - 30, 62, '#fff6e4');
      g.direction = 'ltr';
      text('No bootable device', w / 2, h / 2 + 60, 36, '#7ff3e4', 600);
    } else if (live) {
      const sky = g.createLinearGradient(0, 0, w, h);
      sky.addColorStop(0, '#14504b');
      sky.addColorStop(1, LEDS[c.led]);
      g.fillStyle = sky;
      if (this.screen === 'build') {
        const k = Math.min(1, this.bootAt / 1.8);
        if (k < 1) {
          g.fillStyle = '#10302e';
          g.fillRect(w / 2 - 260, h / 2 + 70, 520, 22);
          g.fillStyle = LEDS[c.led];
          g.fillRect(w / 2 + 260 - 520 * k, h / 2 + 70, 520 * k, 22);
          text('دارم بیدار می‌شم…', w / 2, h / 2 - 10, 56, '#fff6e4');
        } else {
          g.fillRect(0, 0, w, h);
          text('سلام یاسین!', w / 2, h / 2 - 40, 150, '#fff6e4');
          text('من کامپیوترِ توام. ممنون که من رو ساختی!', w / 2, h / 2 + 90, 48, '#fff6e4', 650);
        }
      } else if (!c.game || this.ride) {
        g.fillRect(0, 0, w, h);
        text(this.ride ? 'دارم بازیت رو میارم…' : 'هیچ بازی‌ای یادم نیست!', w / 2, h / 2, 72, '#fff6e4');
      } else {
        g.fillRect(0, 0, w, h);
        this.desk(g, c, text);
      }
    }
    this.picture.needsUpdate = true;
  }

  desk(g, c, text) {
    const { x, y, s } = FIELD;
    if (this.screen === 'make') {
      const dots = this.wet ?? unpack(c.game.h);
      const d = s / SIZE;
      for (let i = 0; i < 256; i++) {
        g.fillStyle = COLORS[dots[i]] || (((i % 16) + (i >> 4)) & 1 ? '#f1e9d6' : '#fbf5e6');
        g.fillRect(x + (i % 16) * d, y + (i >> 4) * d, d + 0.5, d + 0.5);
      }
      g.strokeStyle = '#12322f30';
      g.lineWidth = 1.5;
      for (let i = 0; i <= 16; i++) {
        g.beginPath();
        g.moveTo(x + i * d, y);
        g.lineTo(x + i * d, y + s);
        g.moveTo(x, y + i * d);
        g.lineTo(x + s, y + i * d);
        g.stroke();
      }
      drawGame(g, { ...c.game, h: this.wet ? c.game.h : c.game.h }, null, 1005, 220, 250);
      text('توی بازی', 1130, 190, 32, '#fff6e4');
    } else {
      const wait = c.run && !c.run.by ? 'بزن روی بازی!' : !c.run && c.end?.score != null && this.screen !== 'power' ? `${c.end.w ? 'داداش' : 'یاسین'}: ${Number(c.end.score).toLocaleString('fa-IR')} امتیاز` : '';
      drawGame(g, c.game, this.view, x, y, s, wait);
    }
  }

  // ---- pointing ----

  ray(x, y) {
    this.caster ??= new THREE.Raycaster();
    this.caster.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return this.caster;
  }
  /** Place on the square of the monitor, 0..1 each way (also outside of it), or null. */
  fieldAt(x, y) {
    const p = this.ray(x, y).ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -GLASS.z), V(0, 0, 0));
    if (!p) return null;
    const px = ((p.x - GLASS.x) / PICTURE.w + 0.5) * PICTURE.px;
    const py = (0.5 - (p.y - GLASS.y) / PICTURE.h) * PICTURE.py;
    return { x: (px - FIELD.x) / FIELD.s, y: (py - FIELD.y) / FIELD.s };
  }
  dotAt(x, y) {
    const f = this.screen === 'make' && this.fieldAt(x, y);
    return f && f.x >= 0 && f.x < 1 && f.y >= 0 && f.y < 1 ? Math.floor(f.y * SIZE) * SIZE + Math.floor(f.x * SIZE) : -1;
  }
  /** Ink that this device has not heard back yet. */
  wetInk(dots, v) {
    this.wet ??= unpack(this.state.c.game.h);
    for (const i of dots) this.wet[i] = v;
    this.dirty = true;
  }

  /** The loose part under this point. */
  partAt(x, y) {
    if (this.screen !== 'build') return null;
    const loose = PARTS.filter((id) => !this.state.c.in.includes(id)).map((id) => this.pc.parts[id]);
    let o = this.ray(x, y).intersectObjects(loose, true)[0]?.object;
    while (o && !o.userData.id) o = o.parent;
    return o?.userData.id ?? null;
  }
  planeAt(x, y) {
    const p = this.ray(x, y).ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -DRAG), V(0, 0, 0)) ?? V(0, 0, 0);
    return [p.x, p.y, DRAG].map((n) => Math.round(n * 100) / 100);
  }
  /** Somebody holds this part, here or on another device. null = let go. */
  carry(id, at) {
    if (!id || this.state.c.in.includes(id)) {
      this.carried = null;
      this.ghost.visible = false;
      return;
    }
    this.carried = { id, at: V(...at) };
    const home = needs(this.state.c, id) ? null : HOME[id];
    this.ghost.visible = !!home;
    if (!home) return;
    this.sizes ??= {};
    if (!this.sizes[id]) { // measured once, as it will sit in the case
      const part = this.pc.parts[id];
      const keep = [part.position.clone(), part.quaternion.clone(), part.scale.x];
      part.position.copy(home.p);
      part.quaternion.copy(home.q);
      part.scale.setScalar(1);
      part.updateMatrixWorld(true);
      this.sizes[id] = new THREE.Box3().setFromObject(part);
      part.position.copy(keep[0]);
      part.quaternion.copy(keep[1]);
      part.scale.setScalar(keep[2]);
      part.updateMatrixWorld(true);
    }
    this.sizes[id].getCenter(this.ghost.position);
    this.sizes[id].getSize(this.ghost.scale);
  }
  /** Is this point over the case? */
  overCase(x, y) {
    const a = this.toScreen(V(-2.2, 2.4, 1));
    const b = this.toScreen(V(2.2, -2.4, 1));
    return x > a.x && x < b.x && y > a.y && y < b.y;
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
  /** Under a part, for its name. */
  labelAt(id) {
    const p = this.pc.parts[id].position.clone();
    p.y -= UNDER[id] * (this.targets[id] === LOOSE[id] ? 1 : 0.8);
    return this.toScreen(p);
  }
}
