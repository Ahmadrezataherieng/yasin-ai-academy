// The world of these six lessons: thick cards, pictures, bars, lines and a robot in front
// of a bright wall. A lesson only lists what is there (`scene`); things fly to their place.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { langScene } from './index.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WALL = { words: '#a9dcff', heat: '#ffc9a3', bug: '#bfe8b0', agent: '#d3c8ff', zoo: '#ffe08a', safe: '#a8e6dc' };
const PX = 120; // dots of a text for one unit

/** Breaks a text into lines of at most `wide`. */
function lines(g, text, wide) {
  const out = [''];
  for (const word of text.split(' ')) {
    const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
    if (g.measureText(next).width > wide && out.at(-1)) out.push(word);
    else out[out.length - 1] = next;
  }
  return out;
}

export class LangStage {
  constructor(canvas, { small = false, calm = false } = {}) {
    Object.assign(this, { canvas, calm, things: new Map(), pictures: new Map(), shapes: new Map(), paints: new Map(), time: 0, region: { w: 1, h: 1 } });
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1 : 2);
    const scene = (this.scene = new THREE.Scene());
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.3;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
    const sun = (this.key = new THREE.DirectionalLight('#fff', 1.5)); // `key`: show.js takes its shadow away on a slow device
    sun.position.set(-5, 9, 13);
    sun.castShadow = true;
    sun.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
    sun.shadow.radius = 5;
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshStandardMaterial({ roughness: 1 }));
    this.wall.position.z = -0.9;
    this.wall.receiveShadow = true;
    scene.add(sun, new THREE.AmbientLight('#fff', 1.25), this.wall);
    this.view = null;
    document.fonts.load('400 60px Lalezar', 'یاسین').then(() => this.rewrite(), () => {});
    this.resize();
  }

  dispose() {
    for (const map of this.pictures.values()) map.dispose();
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

  /** The font has come: write everything again. */
  rewrite() {
    for (const map of this.pictures.values()) map.dispose();
    this.pictures.clear();
    for (const m of this.things.values()) m.look = '';
    if (this.state) this.show(this.state);
  }

  show(state) {
    const page = `${state.lesson} ${state.s}`;
    if (page !== this.page) { // another page: nothing flies over from the old one
      for (const m of this.things.values()) this.scene.remove(m);
      this.things.clear();
      this.page = page;
      this.view = null;
    }
    this.state = state;
    this.plan = langScene(state);
    this.wall.material.color.set(WALL[state.lesson]);
    const there = new Set();
    this.plan.items.forEach((item, order) => {
      there.add(item.id);
      let m = this.things.get(item.id);
      if (!m) {
        m = new THREE.Group();
        m.now = { x: item.x ?? 0, y: item.y ?? 0, z: 0, s: this.calm ? 1 : 0.01, h: item.kind === 'bar' ? 0.01 : 1, wait: this.calm ? 0 : order * 0.025 };
        this.things.set(item.id, m);
        this.scene.add(m);
      }
      m.item = item;
      m.gone = false;
      this.dress(m);
    });
    for (const [id, m] of this.things) if (!there.has(id)) m.gone = true;
    this.still = 0;
  }

  // ---- how things look ----
  paint(color) {
    if (!this.paints.has(color)) this.paints.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
    return this.paints.get(color);
  }
  box(w, h, d, r) {
    const key = [w, h, d, r].map((x) => x.toFixed(2)).join();
    if (!this.shapes.has(key)) this.shapes.set(key, new RoundedBoxGeometry(w, h, d, 4, r));
    return this.shapes.get(key);
  }
  face(map, w, h, z) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }));
    m.position.z = z;
    m.renderOrder = 2;
    return m;
  }
  solid(geo, color) {
    const m = new THREE.Mesh(geo, this.paint(color));
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  dress(m) {
    const { act, up, x, y, z, ...rest } = m.item;
    if (m.item.kind === 'line') return this.line(m);
    const look = JSON.stringify(m.item.kind === 'bar' ? [rest.w, rest.c] : rest);
    if (m.look === look) return;
    m.look = look;
    m.clear();
    const { kind, w, h, t, c } = m.item;
    if (kind === 'bar') m.add((m.bar = this.solid(this.box(w, 1, 0.5, 0.06), c)));
    else if (kind === 'emoji') {
      m.add(this.face(this.picture(t, 1.15, 1.15, { emoji: true }), h * 1.15, h * 1.15, 0.2));
      if (m.item.under) {
        const tag = this.face(this.picture(m.item.under, 2.6, 0.62, { size: 0.5, pill: true }), 2.6, 0.62, 0.3);
        tag.position.y = -h / 2 - 0.3;
        m.add(tag);
      }
    } else if (kind === 'robot') this.robot(m);
    else {
      m.add(this.solid(this.box(w, h, 0.34, Math.min(0.16, h / 4)), c));
      if (t) m.add(this.face(this.picture(t, w, h, { ink: m.item.ink, code: m.item.code }), w, h, 0.18));
    }
  }

  line(m) {
    const { a, b, c, arrow } = m.item;
    const look = JSON.stringify([a, b, c]);
    if (m.look === look) return;
    m.look = look;
    m.clear();
    const long = Math.max(0.01, Math.hypot(b[0] - a[0], b[1] - a[1]));
    const turn = new THREE.Group();
    const rod = this.solid(new THREE.CylinderGeometry(arrow ? 0.09 : 0.05, arrow ? 0.09 : 0.05, long, 12).rotateZ(Math.PI / 2), c);
    turn.add(rod);
    if (arrow) {
      const tip = this.solid(new THREE.ConeGeometry(0.28, 0.6, 20).rotateZ(-Math.PI / 2), c);
      tip.position.x = long / 2 - 0.25;
      turn.add(tip);
    }
    turn.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    turn.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    m.add(turn);
    m.now.s = 1;
  }

  robot(m) {
    const { h, c, face } = m.item;
    const g = new THREE.Group();
    const part = (w, t, d, r, color, x, y, z = 0) => {
      const p = this.solid(this.box(w, t, d, r), color);
      p.position.set(x, y, z);
      g.add(p);
      return p;
    };
    part(1.5, 1.1, 0.9, 0.25, '#f4f8ff', 0, -0.72);
    part(0.5, 0.34, 0.1, 0.05, c, 0, -0.66, 0.46);
    m.arms = [-1, 1].map((side) => part(0.32, 0.9, 0.36, 0.15, c, side * 0.98, -0.68));
    part(1.9, 1.35, 1.1, 0.34, c, 0, 0.58);
    part(1.56, 0.98, 0.12, 0.06, '#14233f', 0, 0.56, 0.54);
    for (const side of [-1, 1]) part(0.2, 0.5, 0.5, 0.09, '#f4f8ff', side * 1.02, 0.58);
    part(0.09, 0.3, 0.09, 0.03, '#f4f8ff', 0, 1.36);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), this.paint('#ffc22e'));
    ball.position.y = 1.56;
    g.add(ball, this.face(this.smile(face), 1.5, 0.92, 0.62));
    g.children.at(-1).position.y = 0.56;
    g.scale.setScalar(h / 3);
    m.add(g);
  }

  smile(kind) {
    return this.cached(`robot ${kind}`, 300, 184, (g) => {
      g.fillStyle = g.strokeStyle = kind === 'oops' ? '#ff9d8a' : '#7ef0d8';
      g.lineWidth = 15;
      g.lineCap = 'round';
      const arc = (x, y, r, a, b) => (g.beginPath(), g.arc(x, y, r, a, b), g.stroke());
      for (const x of [85, 215]) {
        if (kind === 'oops') (g.beginPath(), g.moveTo(x - 20, 46), g.lineTo(x + 20, 82), g.moveTo(x + 20, 46), g.lineTo(x - 20, 82), g.stroke());
        else (g.beginPath(), g.ellipse(x, 64, 17, 25, 0, 0, 7), g.fill());
      }
      if (kind === 'oops') arc(150, 160, 26, Math.PI * 1.15, Math.PI * 1.85);
      else if (kind === 'talk') (g.beginPath(), g.ellipse(150, 132, 30, 20, 0, 0, 7), g.fill());
      else arc(150, 106, 34, 0.3, Math.PI - 0.3);
    });
  }

  cached(key, w, h, drawn) {
    if (!this.pictures.has(key)) {
      const c = document.createElement('canvas');
      [c.width, c.height] = [w, h];
      drawn(c.getContext('2d'));
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      this.pictures.set(key, map);
    }
    return this.pictures.get(key);
  }

  /** A text that fills its card, in as many lines as it needs. */
  picture(text, w, h, { ink = '#17233f', code = false, emoji = false, pill = false, size } = {}) {
    return this.cached(JSON.stringify([text, w, h, ink, code, emoji, pill]), Math.round(w * PX), Math.round(h * PX), (g) => {
      const [W, H] = [w * PX, h * PX];
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      if (emoji) {
        g.font = `${H * 0.8}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
        return void g.fillText(text, W / 2, H * 0.55);
      }
      g.direction = code ? 'ltr' : 'rtl';
      const font = (px) => (g.font = code ? `700 ${px}px ui-monospace, Consolas, "DejaVu Sans Mono", monospace` : `400 ${px}px Lalezar, Vazirmatn, "Segoe UI Emoji", "Noto Color Emoji"`);
      const wide = W - Math.min(46, W * 0.2);
      let px = Math.min((size ?? 0.66) * PX, H * (pill ? 0.72 : 0.62));
      let list;
      for (; px > 20; px -= 2) {
        font(px);
        list = lines(g, text, wide);
        if (list.length * px * 1.22 < H * 0.94 && list.every((x) => g.measureText(x).width <= wide)) break;
      }
      if (pill) {
        const long = g.measureText(text).width + 34;
        g.fillStyle = '#ffffffe8';
        g.beginPath();
        g.roundRect((W - long) / 2, 2, long, H - 4, H / 2);
        g.fill();
      }
      g.fillStyle = ink;
      list.forEach((x, i) => g.fillText(x, W / 2, H / 2 + (i - (list.length - 1) / 2) * px * 1.2 + px * 0.06));
    });
  }

  // ---- every moment ----
  frame(dt) {
    if (!this.plan) return;
    const step = Math.min(dt, 0.1);
    this.time += step;
    const k = this.calm ? 1 : 1 - Math.exp(-9 * step);
    for (const [id, m] of this.things) {
      const { item, now } = m;
      if (now.wait > 0) now.wait -= step;
      const size = m.gone ? 0 : now.wait > 0 ? 0.01 : item.up ? 1.05 : 1;
      now.s += (size - now.s) * k;
      if (m.gone && now.s < 0.05) {
        this.scene.remove(m);
        this.things.delete(id);
        continue;
      }
      const goal = { x: item.x ?? 0, y: item.y ?? 0, z: (item.z ?? (item.kind === 'emoji' ? 0.25 : 0)) + (item.up ? 0.45 : 0), h: item.h ?? 1 };
      for (const d of ['x', 'y', 'z', 'h']) now[d] += (goal[d] - now[d]) * k;
      m.position.set(now.x, now.y, now.z);
      m.scale.setScalar(Math.max(0.01, now.s));
      if (item.kind === 'bar') m.bar.scale.y = Math.max(0.02, now.h);
      if (this.calm) continue;
      if (item.kind === 'robot') {
        m.rotation.y = Math.sin(this.time * 0.9 + now.x) * 0.16;
        m.position.y += Math.sin(this.time * 2 + now.x) * 0.05;
        m.arms.forEach((a, i) => (a.rotation.x = Math.sin(this.time * 2.4 + i * 3) * 0.25));
      }
      if (item.talk) m.scale.y *= 1 + Math.abs(Math.sin(this.time * 9)) * 0.05 * Math.max(0, Math.sin(this.time * 1.3));
    }
    const [w, h, cx = 0, cy = 0] = this.plan.view;
    this.view ??= { w, h, cx, cy };
    for (const [d, to] of Object.entries({ w, h, cx, cy })) this.view[d] += (to - this.view[d]) * k;
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(this.view.h / 2 / tan, this.view.w / 2 / tan / this.camera.aspect) + 0.5;
    this.camera.position.set(this.view.cx, this.view.cy - far * 0.06, far);
    this.camera.lookAt(this.view.cx, this.view.cy, 0);
    this.renderer.render(this.scene, this.camera);
  }

  // ---- fingers ----
  at(x, y) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return ray.ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -0.17), V(0, 0, 0)) ?? V(0, 0, 0);
  }
  /** What a press on this pixel does, or null. */
  pick(x, y) {
    if (!this.plan || x > this.region.w || y > this.region.h) return null;
    const p = this.at(x, y);
    const half = (i) => (i.kind === 'emoji' ? [i.h / 2, i.h / 2] : i.kind === 'robot' ? [i.h / 3, i.h / 2] : [i.w / 2, i.h / 2]);
    const hit = this.plan.items.filter((i) => i.act && Math.abs(p.x - i.x) < half(i)[0] + 0.1 && Math.abs(p.y - i.y) < half(i)[1] + 0.1).at(-1);
    return hit ? hit.act : this.plan.tap && Math.abs(p.x) < 4.7 && Math.abs(p.y) < 4.7 ? this.plan.tap(p.x, p.y) : null;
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
