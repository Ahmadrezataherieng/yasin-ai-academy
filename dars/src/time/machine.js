// The machine and the traveller.
import * as THREE from 'three';
import { Kit, G, V, material } from './kit.js';

export const HUES = ['#1d7f8c', '#c8452f', '#6b46a8'];
const BRASS = '#d9a64e';

const metal = (color, rough = 0.28) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough });

function dialPicture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.translate(256, 256);
  g.fillStyle = '#f7ecd2';
  g.beginPath(); g.arc(0, 0, 254, 0, 7); g.fill();
  g.fillStyle = '#1b2f3a';
  for (let i = 0; i < 60; i++) {
    g.save(); g.rotate((i / 60) * Math.PI * 2);
    g.fillRect(-3, -240, i % 5 ? 4 : 9, i % 5 ? 20 : 40); g.restore();
  }
  g.font = '400 62px Lalezar, Vazirmatn'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['امروز', '۲۵۰۰', '۴۶۰۰', '۵۲۰۰', '۲۷۰۰۰'].forEach((t, i) => {
    const a = (i / 5) * Math.PI * 2;
    g.fillText(t, Math.sin(a) * 142, -Math.cos(a) * 142);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A plate or a sheet with words; write() again whenever they change. */
export function plate(w, h, px = 256) {
  const c = document.createElement('canvas');
  c.width = px * (w / h); c.height = px;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, transparent: true }));
  let now;
  return {
    mesh,
    write(text, ink = '#2a1703', bg = '#e9bf68') {
      if (now === text + ink + bg) return;
      now = text + ink + bg;
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, c.width - 8, c.height - 8, px * 0.2); g.fill(); }
      g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
      let size = px * 0.72;
      do g.font = `400 ${size}px Lalezar, Vazirmatn`; while (g.measureText(text).width > c.width * 0.88 && (size *= 0.94) > 10);
      g.fillText(text, c.width / 2, c.height * 0.56);
      t.needsUpdate = true;
    },
  };
}

export function machine() {
  const root = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: HUES[0], roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.18 });
  const brass = metal(BRASS);
  const dark = new THREE.MeshStandardMaterial({ color: '#14202a', roughness: 0.6, metalness: 0.4 });
  const add = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], parent = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...p); m.rotation.set(...r);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // the egg-shaped cabin with a round opening in front
  const R = 1.0;
  const cabin = new THREE.SphereGeometry(R, 64, 48);
  const pos = cabin.attributes.position;
  const keep = [];
  const idx = cabin.index.array;
  const inside = (i) => pos.getZ(i) > 0 && Math.hypot(pos.getX(i), pos.getY(i) - 0.02) < 0.63;
  for (let i = 0; i < idx.length; i += 3) if (!(inside(idx[i]) && inside(idx[i + 1]) && inside(idx[i + 2]))) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  cabin.setIndex(keep);
  const body = new THREE.Group();
  body.position.y = 1.42;
  root.add(body);
  add(cabin, paint, [0, 0, 0], [0, 0, 0], body).scale.set(1, 1.08, 0.96);
  const lining = add(cabin.clone(), new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.85, side: THREE.BackSide }), [0, 0, 0], [0, 0, 0], body);
  lining.scale.set(0.97, 1.05, 0.93);
  add(G.ring(0.655, 0.075, Math.PI * 2, 72), brass, [0, 0.02, 0.735], [0, 0, 0], body);
  add(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 0.72), new THREE.MeshPhysicalMaterial({ color: '#bfe9f5', roughness: 0.04, transparent: true, opacity: 0.16, clearcoat: 1, depthWrite: false }), [0, 0.02, 0.02], [Math.PI / 2, 0, 0], body).castShadow = false;
  const rivets = new Kit();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    rivets.add(G.ball(0.026, 8), BRASS, [Math.cos(a) * 0.655, Math.sin(a) * 0.655 + 0.02, 0.81]);
  }
  rivets.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 0.25 }), body);
  add(G.ring(1.0, 0.045, Math.PI * 2, 80), brass, [0, -0.36, 0], [Math.PI / 2, 0, 0], body).scale.set(0.96, 0.92, 1);
  add(G.tube(0.3, 0.42, 0.14, 40), brass, [0, 1.08, 0], [0, 0, 0], body);
  // seat and a small lever inside
  add(G.box(0.8, 0.16, 0.5, 0.07), new THREE.MeshStandardMaterial({ color: '#8e2f24', roughness: 0.7 }), [0, -0.52, -0.05], [0, 0, 0], body);
  add(G.box(0.8, 0.7, 0.14, 0.07), new THREE.MeshStandardMaterial({ color: '#8e2f24', roughness: 0.7 }), [0, -0.12, -0.42], [-0.12, 0, 0], body);

  // legs
  for (const a of [0.7, 2.44, 4.0, 5.42]) {
    const x = Math.cos(a), z = Math.sin(a);
    add(G.horn([[x * 0.72, 0.78, z * 0.7], [x * 1.0, 0.5, z * 0.95], [x * 1.12, 0.12, z * 1.05]], 0.085, 0.06), brass);
    add(G.tube(0.17, 0.2, 0.09, 24), dark, [x * 1.12, 0.05, z * 1.05]);
  }
  // rings that turn around it when it flies
  const rings = [];
  for (const [r, tilt] of [[1.62, 0.42], [1.78, -0.36]]) {
    const holder = new THREE.Group();
    holder.position.y = 1.42;
    holder.rotation.set(Math.PI / 2 + tilt, tilt * 0.6, 0);
    root.add(holder);
    const ring = new THREE.Group();
    holder.add(ring);
    add(G.ring(r, 0.035, Math.PI * 2, 96), brass, [0, 0, 0], [0, 0, 0], ring);
    for (let i = 0; i < 3; i++) add(G.ball(0.095, 18), i ? dark : paint, [Math.cos(i * 2.09) * r, Math.sin(i * 2.09) * r, 0], [0, 0, 0], ring);
    rings.push(ring);
  }

  // the four parts, each built around its own middle
  const parts = {};
  const part = (id, home, turn = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.userData = { id, home: V(...home), turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)) };
    root.add(g);
    return (parts[id] = g);
  };
  const dial = part('dial', [-0.9, 1.0, 0.62], [0, -0.85, 0]);
  add(G.tube(0.33, 0.33, 0.13, 48), brass, [0, 0, 0], [Math.PI / 2, 0, 0], dial);
  add(new THREE.CircleGeometry(0.295, 48), new THREE.MeshStandardMaterial({ map: dialPicture(), roughness: 0.4 }), [0, 0, 0.068], [0, 0, 0], dial);
  const needle = new THREE.Group();
  needle.position.z = 0.085;
  dial.add(needle);
  add(G.box(0.028, 0.2, 0.014, 0.006), new THREE.MeshStandardMaterial({ color: '#c23f28', roughness: 0.4 }), [0, 0.09, 0], [0, 0, 0], needle);
  add(G.ball(0.035, 14), brass, [0, 0, 0], [0, 0, 0], needle);

  const glow = new THREE.MeshStandardMaterial({ color: '#ffd58a', emissive: '#ffae2e', emissiveIntensity: 2.2, roughness: 0.3 });
  const core = part('core', [0, 2.86, 0]);
  add(G.tube(0.24, 0.29, 0.1, 32), brass, [0, -0.28, 0], [0, 0, 0], core);
  add(G.tube(0.2, 0.24, 0.09, 32), brass, [0, 0.28, 0], [0, 0, 0], core);
  add(G.tube(0.2, 0.2, 0.5, 32), new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: 0.2, roughness: 0.05, clearcoat: 1, depthWrite: false }), [0, 0, 0], [0, 0, 0], core).castShadow = false;
  add(G.tube(0.075, 0.075, 0.46, 20), glow, [0, 0, 0], [0, 0, 0], core).castShadow = false;
  add(G.ball(0.07, 16), brass, [0, 0.37, 0], [0, 0, 0], core);

  const brain = part('brain', [0.93, 1.02, 0.6], [0, 0.88, 0]);
  add(G.box(0.62, 0.46, 0.2, 0.05), dark, [0, 0, 0], [0, 0, 0], brain);
  add(G.box(0.68, 0.06, 0.24, 0.03), brass, [0, -0.25, 0], [0, 0, 0], brain);
  const screen = plate(0.52, 0.34, 256);
  screen.mesh.position.z = 0.106;
  screen.mesh.material.emissive = new THREE.Color('#fff');
  screen.mesh.material.emissiveMap = screen.mesh.material.map;
  screen.mesh.material.emissiveIntensity = 0.9;
  brain.add(screen.mesh);

  const back = part('back', [0, 0.5, 0.92], [-0.42, 0, 0]);
  add(G.tube(0.2, 0.22, 0.09, 32), brass, [0, 0, 0], [Math.PI / 2, 0, 0], back);
  const red = new THREE.MeshStandardMaterial({ color: '#e0301e', emissive: '#ff2a10', emissiveIntensity: 0.35, roughness: 0.3 });
  const cap = add(new THREE.SphereGeometry(0.155, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), red, [0, 0, 0.035], [Math.PI / 2, 0, 0], back);
  cap.scale.y = 0.6;

  const name = plate(0.86, 0.2, 128);
  name.mesh.position.set(0, 2.235, 0.665);
  name.mesh.rotation.x = -0.72;
  root.add(name.mesh);

  const lamp = new THREE.PointLight('#ffb45a', 4, 5, 2);
  lamp.position.set(0, 1.9, 0.35);
  root.add(lamp);
  return { root, body, parts, rings, needle, glow, red, paint, lamp, screen, name };
}

/** The traveller: a drawn hero, never a real person. kind 0 = child in a helmet, 1 = robot, 2 = cat. */
export function hero() {
  const root = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
  const joint = (x, y, z, parent) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const body = joint(0, 0, 0, root);
  const suit = '#f2ead8', trim = '#e5863a', dark = '#28323a';
  new Kit()
    .add(G.pill(0.2, 0.2, 18), suit, [0, 0.62, 0], [0, 0, 0], [1, 1, 0.82])
    .add(G.ring(0.185, 0.03), trim, [0, 0.47, 0], [Math.PI / 2, 0, 0], [1, 0.84, 1])
    .add(G.box(0.16, 0.1, 0.05, 0.02), dark, [0, 0.67, 0.155])
    .add(G.ball(0.018, 8), '#ff5a3a', [-0.045, 0.67, 0.185]).add(G.ball(0.018, 8), '#5de0c0', [0.005, 0.67, 0.185]).add(G.ball(0.018, 8), '#ffd35a', [0.055, 0.67, 0.185])
    .add(G.box(0.27, 0.32, 0.13, 0.05), trim, [0, 0.66, -0.2])
    .add(G.tube(0.04, 0.04, 0.3, 14), dark, [-0.07, 0.68, -0.28]).add(G.tube(0.04, 0.04, 0.3, 14), dark, [0.07, 0.68, -0.28])
    .mesh(mat, body);
  const limb = (x, y, len, r, end) => {
    const j = joint(x, y, 0, body);
    const k = new Kit().add(G.pill(r, len, 12), suit, [0, -len / 2 - 0.02, 0]);
    end(k, -len - 0.05);
    k.mesh(mat, j);
    return j;
  };
  const glove = (k, y) => k.add(G.ball(0.068, 12), trim, [0, y, 0]);
  const boot = (k, y) => k.add(G.box(0.13, 0.1, 0.2, 0.045), dark, [0, y, 0.035]);
  const arms = [limb(-0.235, 0.78, 0.2, 0.058, glove), limb(0.235, 0.78, 0.2, 0.058, glove)];
  const legs = [limb(-0.095, 0.4, 0.2, 0.075, boot), limb(0.095, 0.4, 0.2, 0.075, boot)];
  const head = joint(0, 1.05, 0, body);
  const heads = [0, 1, 2].map(() => joint(0, 0, 0, head));
  const glass = new THREE.MeshPhysicalMaterial({ color: '#cfeefa', transparent: true, opacity: 0.2, roughness: 0.03, clearcoat: 1, depthWrite: false });
  const eyes = (k, y, z, gap, r = 0.026) => k.add(G.ball(r, 10), '#1c1512', [-gap, y, z]).add(G.ball(r, 10), '#1c1512', [gap, y, z]);
  const child = new Kit()
    .add(G.ball(0.185, 28), '#e2a57e', [0, 0, 0], [0, 0, 0], [1, 1.04, 0.96])
    .add(new THREE.SphereGeometry(0.2, 28, 18, 0, Math.PI * 2, 0, 1.25), '#2a1a12', [0, 0.012, -0.022], [-0.42, 0, 0])
    .add(G.ball(0.075, 14), '#2a1a12', [0.06, 0.155, 0.1], [0, 0, 0.5], [1.4, 0.7, 0.9])
    .add(G.ball(0.075, 14), '#2a1a12', [-0.06, 0.165, 0.095], [0, 0, -0.3], [1.3, 0.7, 0.9])
    .add(G.ball(0.022, 10), '#d48f69', [0, -0.03, 0.182])
    .add(G.ring(0.052, 0.011, Math.PI, 16), '#8c3b30', [0, -0.062, 0.162], [0, 0, Math.PI])
    .add(G.ring(0.2, 0.036), trim, [0, -0.2, 0], [Math.PI / 2, 0, 0]);
  eyes(child, 0.02, 0.166, 0.066).mesh(mat, heads[0]);
  const bowl = new THREE.Mesh(G.ball(0.272, 32), glass);
  heads[0].add(bowl);
  const robot = new Kit().add(G.box(0.42, 0.34, 0.32, 0.09), '#9fb4bd', [0, 0, 0]).add(G.box(0.34, 0.2, 0.03, 0.05), '#10222b', [0, 0, 0.155])
    .add(G.tube(0.012, 0.012, 0.16, 8), dark, [0, 0.24, 0]).add(G.ball(0.035, 12), '#ff5a3a', [0, 0.33, 0])
    .add(G.tube(0.06, 0.06, 0.05, 18), trim, [-0.225, 0, 0], [0, 0, Math.PI / 2]).add(G.tube(0.06, 0.06, 0.05, 18), trim, [0.225, 0, 0], [0, 0, Math.PI / 2]);
  robot.mesh(mat, heads[1]);
  new Kit().add(G.ball(0.04, 14), '#fff', [-0.075, 0.01, 0.17]).add(G.ball(0.04, 14), '#fff', [0.075, 0.01, 0.17])
    .mesh(new THREE.MeshBasicMaterial({ color: '#7ff3e4' }), heads[1], false);
  const cat = new Kit().add(G.ball(0.2, 26), '#e08b3c', [0, 0, 0], [0, 0, 0], [1.08, 0.94, 0.95])
    .add(new THREE.ConeGeometry(0.085, 0.16, 14), '#e08b3c', [-0.12, 0.2, 0], [0, 0, 0.28]).add(new THREE.ConeGeometry(0.085, 0.16, 14), '#e08b3c', [0.12, 0.2, 0], [0, 0, -0.28])
    .add(new THREE.ConeGeometry(0.05, 0.1, 12), '#f3c3a8', [-0.118, 0.195, 0.032], [0, 0, 0.28]).add(new THREE.ConeGeometry(0.05, 0.1, 12), '#f3c3a8', [0.118, 0.195, 0.032], [0, 0, -0.28])
    .add(G.ball(0.07, 14), '#f7ead8', [-0.04, -0.06, 0.16]).add(G.ball(0.07, 14), '#f7ead8', [0.04, -0.06, 0.16]).add(G.ball(0.024, 10), '#c55a52', [0, -0.025, 0.215]);
  eyes(cat, 0.04, 0.172, 0.078, 0.034).add(G.ring(0.19, 0.036), trim, [0, -0.2, 0], [Math.PI / 2, 0, 0]);
  cat.mesh(mat, heads[2]);
  return {
    root, body, arms, legs, head,
    kind(i) { heads.forEach((h, k) => (h.visible = k === i)); },
  };
}
