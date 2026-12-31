// The places the machine can go to. Every builder returns
// { group, tick(dt, clock, job), sun, fog, … }; `job` is state.t.m.
import * as THREE from 'three';
import { Kit, G, V, material, random, hills, noise, land, instances, sky } from './kit.js';

const ease = (a, b, speed, dt) => a + (b - a) * (1 - Math.exp(-speed * dt));

/** Simple person in a long robe or a kilt; joints let it walk and pull. */
function person({ skin = '#a8714a', cloth = '#e9dcc0', hair = '#1d1410', long = true, hat = null } = {}) {
  const mat = person.mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const k = new Kit()
    .add(G.pill(0.17, 0.32, 14), long ? cloth : skin, [0, 1.12, 0], [0, 0, 0], [1.05, 1, 0.72])
    .add(G.tube(0.05, 0.06, 0.1, 10), skin, [0, 1.48, 0])
    .add(G.ball(0.13, 18), skin, [0, 1.62, 0], [0, 0, 0], [0.92, 1.1, 1])
    .add(new THREE.SphereGeometry(0.142, 18, 12, 0, Math.PI * 2, 0, 1.5), hair, [0, 1.635, -0.02], [-0.35, 0, 0])
    .add(G.ball(0.02, 8), skin, [0, 1.6, 0.13]).add(G.ball(0.014, 6), '#120d0a', [-0.045, 1.64, 0.117]).add(G.ball(0.014, 6), '#120d0a', [0.045, 1.64, 0.117])
    .add(G.lathe([[0.19, 0.95], [0.21, 0.8], [long ? 0.27 : 0.23, long ? 0.09 : 0.5], [0, long ? 0.09 : 0.5]], 20), cloth, [0, 0, 0], [0, 0, 0], [1, 1, 0.8])
    .add(G.ring(0.185, 0.025), '#7c4a26', [0, 0.95, 0], [Math.PI / 2, 0, 0], [1.02, 0.74, 1]);
  if (hat) k.add(G.tube(0.15, 0.135, 0.17, 18), hat, [0, 1.77, -0.015]);
  k.mesh(mat, body);
  const limb = (x, y, len, r, c, parent) => {
    const j = new THREE.Group();
    j.position.set(x, y, 0);
    parent.add(j);
    new Kit().add(G.pill(r, len, 10), c, [0, -len / 2, 0]).add(G.ball(r * 1.15, 10), skin, [0, -len - 0.04, 0.01]).mesh(mat, j);
    return j;
  };
  const arms = [limb(-0.21, 1.33, 0.46, 0.048, long ? cloth : skin, body), limb(0.21, 1.33, 0.46, 0.048, long ? cloth : skin, body)];
  const legs = [limb(-0.09, 0.78, 0.68, 0.06, skin, root), limb(0.09, 0.78, 0.68, 0.06, skin, root)];
  for (const l of legs) l.visible = !long;
  if (long) new Kit().add(G.box(0.1, 0.07, 0.2, 0.03), '#5a3a24', [-0.08, 0.05, 0.05]).add(G.box(0.1, 0.07, 0.2, 0.03), '#5a3a24', [0.08, 0.05, 0.05]).mesh(mat, root);
  return { root, body, arms, legs };
}

// ---------- 2,500 years ago: Persepolis ----------

function fluted(r1, r2, h, n = 32) {
  const g = new THREE.CylinderGeometry(r2, r1, h, n * 4, 6, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const a = Math.atan2(z, x);
    const k = 1 - 0.055 * Math.abs(Math.sin((a * n) / 2)) ** 0.7;
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

const STONE = '#c3b397', STONE2 = '#a8977a';

/** Half a bull, looking along +x: the famous top of the columns. */
function bull(kit, side) {
  const at = (x, y, z) => [x * side, y, z];
  const turn = side > 0 ? 0 : Math.PI;
  kit.add(G.box(0.95, 0.62, 0.6, 0.2), STONE, at(0.42, 0.34, 0))
    .add(G.ball(0.36, 22), STONE, at(0.82, 0.42, 0), [0, 0, 0], [0.8, 1.1, 0.92])
    .add(G.horn([at(0.72, 0.5, 0), at(0.98, 0.86, 0), at(1.05, 1.12, 0)], 0.3, 0.2), STONE)
    .add(G.box(0.44, 0.26, 0.27, 0.1), STONE, at(1.24, 1.13, 0), [0, turn, side > 0 ? -0.35 : -0.35])
    .add(G.box(0.14, 0.17, 0.23, 0.06), '#a8583f', at(1.45, 1.03, 0), [0, turn, -0.35])
    .add(G.box(0.3, 0.12, 0.36, 0.05), '#31638c', at(1.02, 1.27, 0));
  for (const s of [-1, 1]) {
    kit.add(G.horn([at(1.05, 1.27, 0.13 * s), at(1.1, 1.42, 0.3 * s), at(1.2, 1.62, 0.25 * s), at(1.24, 1.7, 0.14 * s)], 0.055, 0.015), '#e8d49a')
      .add(G.ball(0.08, 12), STONE, at(0.98, 1.2, 0.24 * s), [0, 0, 0.3 * s], [0.6, 0.55, 1.5])
      .add(G.ball(0.035, 10), '#1c1a18', at(1.28, 1.2, 0.125 * s))
      .add(G.pill(0.115, 0.36, 12), STONE, at(0.95, 0.12, 0.2 * s), [0, 0, Math.PI / 2 + 0.1 * side])
      .add(G.pill(0.085, 0.2, 10), STONE2, at(1.12, -0.03, 0.2 * s), [0, 0, Math.PI / 2 + 0.5 * side])
      .add(G.box(0.13, 0.11, 0.15, 0.04), '#31638c', at(1.02, -0.07, 0.2 * s));
  }
  for (let i = 0; i < 3; i++) kit.add(G.ring(0.27 - i * 0.03, 0.028), i % 2 ? '#a8583f' : '#c99a3d', at(0.88 + i * 0.06, 0.62 + i * 0.12, 0), [Math.PI / 2, 0, 0.5 * side]);
}

const H = { base: 0.95, drum: 2.15, bull: 1.15 };
const R = 0.56;
function columnPart(kind) {
  const k = new Kit();
  if (kind === 'base') {
    k.add(G.box(1.75, 0.2, 1.75, 0.04), STONE2, [0, 0.1, 0])
      .add(G.lathe([[0, 0.2], [0.86, 0.2], [0.9, 0.3], [0.84, 0.5], [0.72, 0.7], [0.66, 0.78], [0, 0.78]], 48), STONE)
      .add(G.ring(0.63, 0.085, Math.PI * 2, 48), STONE2, [0, 0.85, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 24; i++) k.add(G.ball(0.07, 8), STONE2, [Math.cos(i * 0.2618) * 0.86, 0.46, Math.sin(i * 0.2618) * 0.86], [0, 0, 0], [0.7, 2.4, 0.7]);
  } else if (kind === 'drum') k.add(fluted(R, R * 0.96, H.drum), STONE, [0, H.drum / 2, 0]).add(G.tube(R * 0.95, R * 0.95, 0.02, 40), STONE2, [0, H.drum - 0.01, 0]).add(G.tube(R * 0.95, R * 0.95, 0.02, 40), STONE2, [0, 0.01, 0]);
  else {
    bull(k, 1); bull(k, -1);
    k.add(G.box(0.5, 0.3, 0.74, 0.06), STONE2, [0, 0.62, 0]);
  }
  return k;
}

export function persepolis() {
  const group = new THREE.Group();
  const stone = material({ scale: 2.2, amount: 0.2, bump: 0.03 });
  sky('#1c5fae', '#dcae86', [-0.75, 0.3, -0.55], '#ffbf73', group);
  const plain = material({ scale: 0.55, amount: 0.28, bump: 0.05 });
  land(240, 110, (x, z) => {
    const far = Math.max(0, Math.hypot(x, z) - 38);
    return -2.6 + hills(x * 0.06, z * 0.06) * 2 + (z < 6 ? Math.min(1, far / 45) * (Math.abs(noise(x * 0.05 + 3, z * 0.045) - 0.5) * -26 + hills(x * 0.05 + 3, z * 0.06) * 44) : 0);
  }, (x, z, y) => (y > 3 ? (hills(x * 0.15, y * 0.3) > 0.5 ? '#8f6748' : '#a67a55') : hills(x * 0.2, z * 0.2) > 0.52 ? '#7f8646' : '#b08a55'), plain, group);

  const floor = new Kit();
  floor.add(G.box(46, 3, 32, 0.1), '#bba98a', [0, -1.5, -8]);
  floor.mesh(material({ scale: 0.9, amount: 0.12, bump: 0.02 }), group);
  const slabs = [];
  const rnd = random(7);
  for (let i = -11; i <= 11; i++) for (let j = -11; j <= 3; j++) slabs.push({ p: [i * 2 + (j % 2) * 0.9, 0.0 + rnd() * 0.012, j * 2], s: [1.96, 0.05, 1.96] });
  instances(new Kit().add(G.box(1, 1, 1, 0.012), '#bfb094').geometry(), stone, slabs, group);

  // finished columns in the back, with cedar beams on top
  const col = new Kit().kit(columnPart('base'));
  for (let i = 0; i < 3; i++) col.kit(columnPart('drum'), [0, H.base + i * H.drum, 0]);
  col.kit(columnPart('bull'), [0, H.base + 3 * H.drum, 0]);
  const spots = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if (!(i > 3 && j === 0)) spots.push({ p: [-11.5 + i * 4.4, 0.03, -7.5 - j * 4.2] });
  instances(col.geometry(), stone, spots, group);
  const top = H.base + 3 * H.drum + 0.72;
  const wood = new Kit();
  for (let j = 0; j < 4; j++) wood.add(G.box(j ? 25 : 16.5, 0.42, 0.5, 0.05), '#7a4526', [j ? -0.5 : -4.9, top + 0.2, -7.5 - j * 4.2]);
  for (let i = 0; i < 13; i++) wood.add(G.box(0.34, 0.3, 14, 0.05), '#8b5230', [-12.4 + i * 2, top + 0.56, -13.8]);
  wood.add(G.box(27, 0.25, 14.6, 0.05), '#a8794c', [-0.3, top + 0.82, -13.9]);
  // wooden scaffold and a crane beside the new column
  const cx = 3.1, cz = -2.7;
  for (const [x, z] of [[-1.35, -1.35], [1.35, -1.35]]) wood.add(G.tube(0.07, 0.08, 7.6, 10), '#8a5a33', [cx + x, 3.8, cz + z]);
  for (let i = 1; i < 4; i++) wood.add(G.box(3, 0.09, 0.62, 0.02), '#a8754a', [cx, i * 1.95, cz - 1.42]).add(G.tube(0.045, 0.045, 3.2, 8), '#8a5a33', [cx, i * 1.95 - 0.75, cz - 1.35], [0, 0, i % 2 ? 0.55 : -0.55]);
  wood.mesh(material({ scale: 5, amount: 0.25, bump: 0.01, squash: 0.2 }), group);
  const trees = [];
  for (let i = 0; i < 34; i++) trees.push({ p: [-42 + i * 2.6 + rnd() * 2, -2.6 + rnd() * 0.4, -34 - rnd() * 14], s: 0.8 + rnd() * 0.7 });
  instances(new Kit().add(G.lathe([[0, 5.6], [0.32, 4.4], [0.62, 2.4], [0.55, 0.9], [0.1, 0.4], [0, 0.4]], 12), '#355a34').add(G.tube(0.1, 0.13, 0.6, 8), '#5a3d26', [0, 0.3, 0]).geometry(), material({ scale: 4, amount: 0.4, bump: 0.05 }), trees, group);
  // stone pots and spare blocks
  const bits = new Kit().add(G.box(1.2, 0.7, 0.8), STONE2, [6.6, 0.37, -1.2], [0, 0.4, 0]).add(G.box(0.8, 0.5, 0.7), STONE, [6.3, 0.98, -1.25], [0, -0.2, 0]);
  bits.add(G.lathe([[0, 0], [0.2, 0], [0.36, 0.32], [0.3, 0.62], [0.17, 0.74], [0.23, 0.82], [0, 0.82]], 24), '#b9683d', [-3.3, 0.03, -2.6]).add(G.lathe([[0, 0], [0.16, 0], [0.28, 0.26], [0.23, 0.5], [0.13, 0.6], [0.18, 0.66], [0, 0.66]], 24), '#a85a34', [-3.95, 0.03, -2.2]);
  bits.mesh(stone, group);

  const people = [
    [person({ cloth: '#b5452f', hat: '#e8dcc0' }), 5.0, -1.4, -0.9], [person({ cloth: '#2f6d8c' }), 1.0, -4.2, 0.6],
    [person({ cloth: '#d8a13c', hat: '#6b3a22', skin: '#8f5b3a' }), -4.6, -3.6, 0.9], [person({ cloth: '#6b8f4e' }), -5.5, -3.9, 1.4],
  ].map(([p, x, z, r]) => { p.root.position.set(x, 0.03, z); p.root.rotation.y = r; group.add(p.root); return p; });

  // the column that Yasin builds
  const pieces = ['base', 'drum', 'drum', 'bull'].map((kind, i) => {
    const m = columnPart(kind).mesh(stone, group);
    m.userData.y = [0.03, H.base + 0.03, H.base + H.drum + 0.03, H.base + 2 * H.drum + 0.03][i];
    m.position.set(cx, m.userData.y + 9, cz);
    if (i === 3) m.rotation.y = 0.35;
    return m;
  });
  const wrong = { t: 9, no: 0 };
  return {
    group, sun: { p: [-9, 9, 5], color: '#ffd9a0', i: 3.3 }, hemi: ['#86b4e6', '#9a7648', 0.62], fog: ['#e2b98c', 60, 230], light: 0.2,
    tick(dt, clock, job) {
      pieces.forEach((m, i) => {
        const on = i < (job?.k ?? 0);
        m.visible = on || m.position.y < m.userData.y + 8.5;
        m.position.y = on ? Math.max(m.userData.y, m.position.y - Math.max(1.2, (m.position.y - m.userData.y) * 3.2) * dt) : m.userData.y + 9;
      });
      if (job && job.no !== wrong.no) { if (job.no) wrong.t = 0; wrong.no = job.no; }
      wrong.t += dt;
      people.forEach((p, i) => {
        const cheer = job?.k >= 4 ? 1 : 0;
        const w = Math.sin(clock * (cheer ? 7 : 1.7) + i * 1.8);
        p.arms[0].rotation.set(cheer ? 0 : -0.5 + w * 0.3, 0, cheer ? -2.6 + w * 0.25 : -0.1);
        p.arms[1].rotation.set(cheer ? 0 : i ? 0.2 * w : -1.4 + 0.15 * w, 0, cheer ? 2.6 - w * 0.25 : 0.1);
        p.body.position.y = cheer * Math.abs(w) * 0.12;
        p.body.rotation.y = wrong.t < 1 ? Math.sin(wrong.t * 22) * 0.35 * (1 - wrong.t) : 0;
      });
    },
    settle(job) { pieces.forEach((m, i) => (m.position.y = m.userData.y + (i < (job?.k ?? 0) ? 0 : 9))); },
  };
}

// ---------- 4,600 years ago: a pyramid is growing ----------

export function pyramid() {
  const group = new THREE.Group();
  sky('#1d68b8', '#e9c596', [0.7, 0.34, -0.6], '#ffcf87', group);
  const sand = material({ scale: 1.1, amount: 0.1, bump: 0.035, squash: 1 });
  const dune = (x, z) => {
    const far = Math.min(1, Math.max(0, Math.hypot(x, z + 4) - 9) / 16);
    return far * (hills(x * 0.05, z * 0.07) * 5 - 1.7) + 0.05 * Math.sin(x * 2.2 + hills(x * 0.4, z * 0.4) * 9) * (0.25 + far);
  };
  land(240, 150, dune, (x, z) => (hills(x * 0.12, z * 0.12) > 0.52 ? '#d29f5c' : '#c48d4b'), sand, group);
  const stone = material({ scale: 1.6, amount: 0.24, bump: 0.05 });
  const rnd = random(11);
  const blocks = [];
  const px = 3, pz = -40, layers = 15;
  for (let l = 0; l < layers; l++) {
    const n = 20 - l;
    for (let i = 0; i < n; i++) for (const side of [0, 1, 2]) {
      const a = (i - (n - 1) / 2) * 1.32, b = ((n - 1) / 2) * 1.32;
      if (l === layers - 1 && rnd() < 0.55) continue;
      const [x, z] = side === 0 ? [a, b] : side === 1 ? [b, a] : [-b, a];
      blocks.push({ p: [px + x, l * 1.0 + 0.2, pz + z], r: [0, (rnd() - 0.5) * 0.04, 0], s: [1.3, 0.99 + rnd() * 0.03, 1.3] });
    }
  }
  instances(new Kit().add(G.box(1, 1, 1, 0.05), '#d6ab6c').geometry(), stone, blocks, group);
  const more = new Kit();
  more.add(new THREE.BoxGeometry(24, 16, 24), '#b98f5a', [px, 7, pz], [0, 0, 0], [0.3, 0.92, 0.3]);
  // the building ramp and an older, smooth pyramid far away
  const ramp = new THREE.CylinderGeometry(0.72, 1, 1, 4, 1).rotateY(Math.PI / 4);
  more.add(ramp, '#b98646', [px - 14.5, 2.2, pz + 6], [0.3, 0, 0], [3.2, 3.2, 30]);
  more.add(new THREE.ConeGeometry(17, 15, 4), '#ecd3a4', [-34, 5, -82], [0, 0.6, 0]).add(new THREE.ConeGeometry(9, 8, 4), '#e4c690', [-56, 2.5, -80], [0, 0.6, 0]);
  more.mesh(stone, group);
  // palms
  const palm = new Kit().add(G.horn([[0, 0, 0], [0.15, 1.6, 0], [0.5, 3.4, 0]], 0.17, 0.11), '#8a6238');
  for (let i = 0; i < 11; i++) {
    const a = i * 0.571, c = Math.cos(a), s = Math.sin(a), d = 1 + (i % 3) * 0.2;
    palm.add(G.horn([[0.5, 3.4, 0], [0.5 + c * 0.8 * d, 3.95, s * 0.8 * d], [0.5 + c * 1.7 * d, 3.1, s * 1.7 * d]], 0.11, 0.02), i % 2 ? '#4d7a35' : '#5f8f3d', [0, 0, 0]);
  }
  instances(palm.geometry(), material({ scale: 5, amount: 0.3, bump: 0.03 }), [[-9, -9, 1.1], [-10.6, -8, 0.85], [-8.4, -11, 0.95], [11.5, -12, 1.2], [13, -10.5, 0.9]].map(([x, z, s], i) => ({ p: [x, dune(x, z) - 0.05, z], r: [0, i * 2, 0], s })), group);

  // the track, the sledge with the stone, the workers
  const track = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 1.75, 90, 10).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8d6236', roughness: 0.45, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
  {
    const p = track.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, 0.065 + 0.012 * noise(p.getX(i) * 4, p.getZ(i) * 4));
    track.geometry.computeVertexNormals();
    const c = document.createElement('canvas'); c.width = 512; c.height = 64;
    const g = c.getContext('2d');
    const im = g.createImageData(512, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 512; x++) {
      const e = Math.min(1, Math.min(y, 63 - y) / 14) * Math.min(1, Math.min(x, 511 - x) / 26);
      const v = Math.min(255, Math.max(0, (e * 1.5 - hills(x * 0.07, y * 0.12) * 0.75) * 330));
      im.data.set([v, v, v, 255], (y * 512 + x) * 4);
    }
    g.putImageData(im, 0, 0);
    track.material.alphaMap = new THREE.CanvasTexture(c);
  }
  track.position.set(0.6, 0, -2.6);
  track.receiveShadow = true;
  group.add(track);
  const sledge = new THREE.Group();
  group.add(sledge);
  const wood = material({ scale: 6, amount: 0.25, bump: 0.01 });
  const sl = new Kit();
  for (const z of [-0.55, 0.55]) sl.add(G.box(2.5, 0.14, 0.17, 0.05), '#7d4d28', [0, 0.16, z]).add(G.horn([[1.2, 0.16, z], [1.45, 0.2, z], [1.6, 0.42, z]], 0.085, 0.06), '#7d4d28');
  for (let i = 0; i < 4; i++) sl.add(G.box(0.17, 0.09, 1.3, 0.03), '#94603a', [-0.95 + i * 0.63, 0.27, 0]);
  sl.mesh(wood, sledge);
  new Kit().add(G.box(1.75, 1.2, 1.12, 0.05), '#ead0a0', [0, 0.92, 0]).mesh(stone, sledge);
  new Kit().add(G.horn([[0.9, 0.5, 0.57], [0.92, 1.0, 0.6], [0.9, 1.54, 0.4], [0.9, 1.56, -0.4], [0.92, 1.0, -0.6], [0.9, 0.5, -0.57]], 0.035, 0.035, 50), '#cbb07a')
    .add(G.horn([[1.55, 0.36, 0], [3.2, 0.78, 0.06], [6.6, 1.02, 0]], 0.03, 0.03, 40), '#cbb07a').mesh(wood, sledge);
  const crew = [0, 1, 2, 3, 4, 5].map((i) => {
    const p = person({ long: false, cloth: '#f3ead2', skin: ['#7d4a2c', '#8f5a38', '#6b3f27'][i % 3] });
    p.root.position.set(2.75 + Math.floor(i / 2) * 1.35 + (i % 2) * 0.3, 0.03, i % 2 ? 0.34 : -0.3);
    p.root.rotation.y = Math.PI / 2;
    sledge.add(p.root);
    return p;
  });
  const pourer = person({ long: false, cloth: '#f3ead2', skin: '#7d4a2c' });
  pourer.root.position.set(1.75, 0.35, 0.62);
  pourer.root.rotation.y = Math.PI / 2;
  sledge.add(pourer.root);
  const jug = new Kit().add(G.lathe([[0, 0], [0.1, 0], [0.2, 0.17], [0.15, 0.36], [0.08, 0.43], [0.11, 0.48], [0, 0.48]], 20), '#b8643a', [0, -0.5, 0.18]).mesh(stone, pourer.arms[1]);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshStandardMaterial({ color: '#9fd8f0', roughness: 0.1 }), 26);
  sledge.add(drops);
  const M = new THREE.Matrix4();
  const goal = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc04d' }));
  goal.position.set(1.7, 0.09, -2.6);
  goal.scale.set(1.35, 1, 0.9);
  group.add(goal);
  let at = 0, pull = 0;
  return {
    group, sun: { p: [8, 9, 4], color: '#ffe6b8', i: 3.4 }, hemi: ['#8fbdec', '#b98848', 0.62], fog: ['#e8c48e', 70, 240], light: 0.18,
    tick(dt, clock, job) {
      const x = job?.x ?? 0;
      const before = at;
      at = x < at - 0.5 ? ease(at, x, 5, dt) : Math.min(x, at + dt * 1.7);
      const going = at > before + 1e-5 ? 1 : 0;
      pull = ease(pull, going, 8, dt);
      sledge.position.set(-4.7 + at * 0.8, 0, -2.6);
      track.material.opacity = ease(track.material.opacity, job?.wet ? 0.95 : 0, 4, dt);
      const step = clock * 6;
      crew.forEach((p, i) => {
        const w = Math.sin(step + (i % 2) * Math.PI);
        p.body.rotation.x = 0.12 + 0.42 * pull;
        for (const a of p.arms) a.rotation.x = -1.15 + 0.35 * pull;
        p.legs[0].rotation.x = w * 0.55 * pull - 0.25 * pull; p.legs[1].rotation.x = -w * 0.55 * pull - 0.25 * pull;
      });
      pourer.root.visible = !!job?.wet;
      jug.rotation.x = 1.0;
      pourer.arms[1].rotation.x = -0.9; pourer.arms[0].rotation.x = -0.7;
      drops.visible = !!job?.wet;
      for (let i = 0; i < 26; i++) {
        const t = (clock * 1.7 + i / 26) % 1;
        drops.setMatrixAt(i, M.makeTranslation(2.45 + t * 0.4 + Math.sin(i * 9) * 0.05, 1.18 - t * t * 1.1, 0.42 + Math.cos(i * 7) * 0.07));
      }
      drops.instanceMatrix.needsUpdate = true;
      goal.visible = !!job && x < 8;
      goal.material.color.setScalar(0.85 + 0.15 * Math.sin(clock * 4)).multiply(new THREE.Color('#ffc04d'));
    },
    settle(job) { at = job?.x ?? 0; },
  };
}

// ---------- 5,200 years ago: the Burnt City and its goat ----------

/** The leaping goat, drawn new after the pictures on the old goblet. */
function goat(g, x, y, s, f) {
  const jump = [0, 0.32, 0.75, 1, 0.5][f];
  const lift = [0, 0.12, 0.36, 0.5, 0.16][f];
  const tilt = [0.04, -0.34, -0.62, -0.5, 0.2][f];
  g.save();
  g.translate(x, y - lift * s); g.scale(s * 1.42, s); g.rotate(tilt * 0.8);
  g.fillStyle = g.strokeStyle = '#3d1c12';
  g.lineCap = g.lineJoin = 'round';
  g.beginPath(); // body: slim waist, strong chest
  g.moveTo(-0.3, -0.09); g.quadraticCurveTo(0, 0.02, 0.27, -0.13); g.quadraticCurveTo(0.33, 0.06, 0.2, 0.11);
  g.quadraticCurveTo(0, 0.05, -0.2, 0.12); g.quadraticCurveTo(-0.36, 0.08, -0.3, -0.09); g.fill();
  g.lineWidth = 0.075; g.beginPath(); g.moveTo(0.24, -0.07); g.lineTo(0.35, -0.27); g.stroke();
  g.beginPath(); g.moveTo(0.3, -0.33); g.lineTo(0.51, -0.24); g.lineTo(0.49, -0.19); g.lineTo(0.33, -0.22); g.fill();
  g.lineWidth = 0.03; g.beginPath(); g.moveTo(0.45, -0.19); g.lineTo(0.43, -0.12); g.stroke();
  g.lineWidth = 0.036;
  for (const d of [0, 0.05]) { g.beginPath(); g.moveTo(0.33 + d, -0.32); g.bezierCurveTo(0.3 + d, -0.62, 0.02 + d, -0.72, -0.12 + d, -0.48); g.stroke(); }
  g.lineWidth = 0.035; g.beginPath(); g.moveTo(-0.3, -0.07); g.lineTo(-0.4, -0.17); g.stroke();
  const leg = (a, b, c) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.stroke(); };
  g.lineWidth = 0.034;
  const k = jump;
  leg([0.2, 0.08], [0.24 + 0.12 * k, 0.24 - 0.09 * k], [0.21 + 0.1 * k, 0.42 - 0.18 * k]);
  leg([0.15, 0.09], [0.14 + 0.16 * k, 0.26 - 0.06 * k], [0.13 + 0.12 * k, 0.42 - 0.12 * k]);
  leg([-0.22, 0.08], [-0.27 - 0.12 * k, 0.24], [-0.22 - 0.24 * k, 0.42 - 0.02 * k]);
  leg([-0.27, 0.05], [-0.33 - 0.12 * k, 0.22], [-0.3 - 0.24 * k, 0.42 - 0.05 * k]);
  g.restore();
}
function tree(g, x, y, s) {
  g.strokeStyle = g.fillStyle = '#3d1c12';
  g.lineCap = 'round';
  g.lineWidth = s * 0.035;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 1.0); g.stroke();
  for (let i = 0; i < 6; i++) for (const d of [-1, 1]) {
    const h = y - s * (0.28 + i * 0.13), r = s * (0.27 - i * 0.032);
    g.lineWidth = s * 0.022;
    g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + d * r * 0.6, h - s * 0.02, x + d * r, h - s * 0.1); g.stroke();
    for (let j = 1; j < 4; j++) { g.beginPath(); g.ellipse(x + (d * r * j) / 3.2, h - (s * 0.1 * j) / 4 - s * 0.025, s * 0.032, s * 0.014, -d * 0.6, 0, 7); g.fill(); }
  }
}

function gobletSkin() {
  const c = document.createElement('canvas');
  c.width = 2560; c.height = 512;
  const g = c.getContext('2d');
  const im = g.createImageData(256, 64);
  for (let i = 0; i < 256 * 64; i++) {
    const n = hills((i % 256) * 0.09, Math.floor(i / 256) * 0.16) * 34 - 17;
    im.data.set([222 + n, 186 + n, 138 + n * 0.8, 255], i * 4);
  }
  const small = document.createElement('canvas'); small.width = 256; small.height = 64;
  small.getContext('2d').putImageData(im, 0, 0);
  g.drawImage(small, 0, 0, 2560, 512);
  g.fillStyle = '#3d1c12';
  for (const [y, h] of [[34, 9], [52, 4], [440, 5], [456, 12]]) g.fillRect(0, y, 2560, h);
  for (let f = 0; f < 5; f++) {
    tree(g, f * 512 + 446, 424, 330);
    goat(g, f * 512 + 185 + [0, 8, 24, 40, 14][f], 345, 215, f);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export function burntCity() {
  const group = new THREE.Group();
  sky('#2468ab', '#e6b487', [0.75, 0.3, -0.5], '#ffbf70', group);
  const mud = material({ scale: 2.4, amount: 0.24, bump: 0.05 });
  land(200, 110, (x, z) => {
    const far = Math.min(1, Math.max(0, Math.hypot(x, z) - 24) / 30);
    return hills(x * 0.2, z * 0.2) * 0.12 - 0.1 + far * (hills(x * 0.05, z * 0.05) * 4 - 1.6);
  }, (x, z) => (hills(x * 0.15, z * 0.15) > 0.55 ? '#ad7d4c' : '#9c6d42'), material({ scale: 1.2, amount: 0.25, bump: 0.05 }), group);
  // mud-brick houses, stacked up like a small town
  const town = new Kit();
  const holes = new Kit();
  const poles = new Kit();
  const rnd = random(23);
  const house = (x, z, w, h, d, y = 0) => {
    const c = ['#b98550', '#a87543', '#c5935a', '#ad7f52'][Math.floor(rnd() * 4)];
    town.add(G.box(w, h, d, 0.09), c, [x, y + h / 2, z]).add(G.box(w + 0.12, 0.17, d + 0.12, 0.06), '#a97646', [x, y + h, z]);
    holes.add(G.box(0.72, 1.35, 0.1, 0.05), '#3a2415', [x + (rnd() - 0.5) * (w - 1.4), y + 0.7, z + d / 2 + 0.01]);
    if (w > 2.6) holes.add(G.box(0.4, 0.4, 0.1, 0.04), '#3a2415', [x + w * 0.32, y + h * 0.68, z + d / 2 + 0.01]);
    for (let i = 0; i < w / 0.6 - 1; i++) poles.add(G.tube(0.06, 0.06, 0.4, 8), '#6d4526', [x - w / 2 + 0.5 + i * 0.6, y + h - 0.28, z + d / 2 + 0.12], [Math.PI / 2, 0, 0]);
  };
  for (const [x, z, w, h, d] of [[-8, -9, 4, 2.7, 4], [-3.6, -10.5, 3.6, 3.4, 3.4], [0.8, -9.6, 3.8, 2.5, 3.6], [5.4, -10.8, 4.2, 3.1, 4], [10, -9, 4, 2.6, 3.8], [-12.6, -11, 4, 3.4, 4], [14.6, -11.5, 4, 3.3, 4]]) house(x, z, w, h, d);
  for (const [x, z, w, h, d, y] of [[-6, -14, 5, 3, 4, 2.2], [0, -15, 5.4, 2.8, 4, 2.7], [6.6, -15.4, 5, 3, 4, 2.6], [-12, -16, 5, 2.9, 4, 2.4], [2.6, -20, 5, 3, 4, 5.0], [-4.4, -20, 5, 3, 4, 4.8]]) { town.add(G.box(w + 1, y, d + 1.6, 0.1), '#ad7c4c', [x, y / 2, z]); house(x, z, w, h, d, y); }
  town.mesh(mud, group);
  holes.mesh(mud, group);
  poles.mesh(mud, group);
  // potter's place: awning, table, shelf with pots, kiln
  const wood = material({ scale: 6, amount: 0.28, bump: 0.01 });
  new Kit().add(G.tube(0.66, 0.7, 0.13, 40), '#8a5a35', [0, 0.86, -1.7]).add(G.tube(0.16, 0.24, 0.8, 20), '#6d4526', [0, 0.42, -1.7]).add(G.tube(0.62, 0.66, 0.12, 40), '#8a5a35', [0, 0.1, -1.7])
    .add(G.box(2.3, 0.09, 0.52, 0.03), '#8a5a35', [-3.6, 0.95, -4.6]).add(G.box(2.3, 0.09, 0.52, 0.03), '#8a5a35', [-3.6, 0.3, -4.6]).add(G.box(0.12, 1, 0.5), '#6d4526', [-4.65, 0.5, -4.6]).add(G.box(0.12, 1, 0.5), '#6d4526', [-2.55, 0.5, -4.6])
    .mesh(wood, group);
  const pots = new Kit();
  const pot = (x, y, z, s, c) => pots.add(G.lathe([[0, 0], [0.16, 0], [0.3, 0.24], [0.27, 0.44], [0.16, 0.56], [0.2, 0.64], [0.15, 0.64], [0, 0.3]], 26), c, [x, y, z], [0, 0, 0], s);
  [[-4.35, 0.99, 1, '#c98a55'], [-3.75, 0.99, 0.8, '#b06a3e'], [-3.2, 0.99, 1.05, '#d8a672'], [-4.2, 0.34, 0.85, '#b06a3e'], [-3.5, 0.34, 0.95, '#c98a55'], [-2.9, 0.34, 0.75, '#d8a672']].forEach(([x, y, s, c]) => pot(x, y, -4.6, s, c));
  pot(2.4, 0, -3.4, 1.5, '#b06a3e'); pot(3.1, 0, -3.8, 1.2, '#c98a55');
  pots.mesh(mud, group);
  new Kit().add(G.lathe([[1.1, 0], [1.15, 0.7], [0.85, 1.4], [0.35, 1.75], [0.3, 1.95], [0, 1.95]], 30), '#a56e42', [5.2, 0, -5.4]).add(G.ball(0.42, 18), '#24140b', [4.75, 0.38, -4.45], [0, 0, 0], [1, 1, 0.4]).mesh(mud, group);
  const fire = new THREE.PointLight('#ff8a35', 14, 6, 2);
  fire.position.set(4.6, 0.6, -3.9);
  group.add(fire);
  const potter = person({ cloth: '#a63f2e' });
  potter.root.position.set(-1.55, 0, -2.35);
  potter.root.rotation.y = 1.05;
  group.add(potter.root);
  const friend = person({ cloth: '#3f7a74', skin: '#94603c' });
  friend.root.position.set(1.75, 0, -2.75);
  friend.root.rotation.y = -0.95;
  group.add(friend.root);

  const cup = new THREE.Group();
  cup.position.set(0, 0.93, -1.7);
  group.add(cup);
  const skin = gobletSkin();
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.42, 1.0, 96, 1, true), new THREE.MeshStandardMaterial({ map: skin, roughness: 0.7 }));
  wall.position.y = 0.72;
  wall.castShadow = true;
  cup.add(wall);
  new Kit().add(G.ring(0.595, 0.025, Math.PI * 2, 80), '#c99c6c', [0, 1.22, 0], [Math.PI / 2, 0, 0])
    .add(G.lathe([[0, 0], [0.3, 0], [0.27, 0.06], [0.16, 0.1], [0.2, 0.15], [0.42, 0.225]], 60), '#c99c6c')
    .add(new THREE.CylinderGeometry(0.58, 0.4, 0.98, 60, 1, true).scale(-1, 1, 1), '#8a6240', [0, 0.72, 0]).mesh(mud, cup);
  let turn = 0, hold = 0;
  return {
    group, sun: { p: [6, 7, 7], color: '#ffdca6', i: 3.1 }, hemi: ['#8db6de', '#9a6c40', 0.65], fog: ['#e3b684', 50, 190], light: 0.2,
    tick(dt, clock, job) {
      const v = job?.v ?? 0;
      if (v === 1) turn += dt * 0.55;
      if (v === 2) {
        // like a real film: show a picture, then the next one, never the way between
        hold += dt;
        if (hold > 0.15) { hold %= 0.15; turn = (Math.round(turn / ((Math.PI * 2) / 5)) + 1) * ((Math.PI * 2) / 5); }
      }
      if (v === 0 && !job) turn += dt * 0.2;
      cup.rotation.y = -turn - 0.15 * 0;
      fire.intensity = 12 + 5 * Math.sin(clock * 11) * Math.sin(clock * 7.3);
      potter.arms[1].rotation.x = -1.35 + (v ? 0.25 * Math.sin(clock * (v * 4)) : 0); potter.arms[0].rotation.x = -0.9; potter.body.rotation.x = 0.14;
      const joy = v === 2 ? Math.abs(Math.sin(clock * 5)) : 0;
      friend.root.position.y = joy * 0.14;
      friend.arms[0].rotation.set(v === 2 ? 0 : -0.3, 0, v === 2 ? -2.5 : -0.12); friend.arms[1].rotation.set(v === 2 ? 0 : -0.5, 0, v === 2 ? 2.5 : 0.12);
    },
    settle() {},
  };
}

// ---------- 27,000 years ago: a cave in the Ice Age ----------

function mammoth(parent, mat) {
  const root = new THREE.Group();
  parent.add(root);
  const C = '#5b3a24', D = '#472b1a';
  const k = new Kit();
  k.add(G.ball(1, 26), C, [0, 2.05, 0], [0, 0, 0.12], [1.5, 1.12, 0.92]).add(G.ball(0.8, 22), C, [0.85, 2.72, 0], [0, 0, 0], [0.95, 0.95, 0.85])
    .add(G.ball(0.62, 22), C, [1.75, 2.75, 0], [0, 0, 0], [0.88, 1.15, 0.85]).add(G.ball(0.34, 16), D, [1.72, 3.38, 0], [0, 0, 0], [1, 0.9, 1])
    .add(G.horn([[2.1, 2.6, 0], [2.55, 1.9, 0], [2.55, 1.1, 0], [2.85, 0.75, 0]], 0.3, 0.09), C)
    .add(G.horn([[-1.4, 2.2, 0], [-1.75, 1.8, 0], [-1.75, 1.2, 0]], 0.09, 0.04), D);
  for (const s of [-1, 1]) k.add(G.horn([[2.05, 2.3, 0.3 * s], [2.6, 1.55, 0.62 * s], [3.35, 1.45, 0.62 * s], [3.65, 2.1, 0.3 * s]], 0.12, 0.03, 30), '#f1e4c3')
    .add(G.ball(0.3, 14), D, [1.45, 2.75, 0.55 * s], [0.3 * s, 0, 0], [0.75, 1.1, 0.3]).add(G.ball(0.05, 8), '#140c07', [2.12, 2.9, 0.4 * s]);
  // long wool
  const rnd = random(5);
  for (let i = 0; i < 150; i++) {
    const a = rnd() * 6.283, x = (rnd() - 0.5) * 2.7;
    const z = Math.sin(a) > 0 ? 1 : -1;
    k.add(new THREE.ConeGeometry(0.13, 0.8 + rnd() * 0.5, 5), rnd() < 0.5 ? C : D, [x, 1.35 + rnd() * 0.75 + (x > 0.4 ? 0.3 : 0), z * (0.72 + rnd() * 0.16) * Math.sqrt(1 - (x / 1.62) ** 2 * 0.6)], [Math.PI + z * 0.16, 0, (rnd() - 0.5) * 0.35]);
  }
  k.mesh(mat, root);
  const legs = [[0.95, 0.42], [0.95, -0.42], [-0.85, 0.42], [-0.85, -0.42]].map(([x, z]) => {
    const j = new THREE.Group();
    j.position.set(x, 1.7, z);
    root.add(j);
    new Kit().add(G.tube(0.36, 0.3, 1.6, 16), D, [0, -0.85, 0]).add(G.tube(0.33, 0.36, 0.14, 16), '#33200f', [0, -1.62, 0.02]).mesh(mat, j);
    return j;
  });
  return { root, legs };
}

const WALL = { w: 6.4, h: 3.4, pw: 1536, ph: 816 };

function handShape(g, x, y, s, flip, angle) {
  g.save();
  g.translate(x, y); g.rotate(angle); g.scale(flip ? -s : s, s);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(0, 0.16, 0.25, 0.29, 0, 0, 7); g.fill();
  const finger = (x1, y1, x2, y2, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  finger(-0.17, 0.02, -0.27, -0.42, 0.115); finger(-0.05, -0.05, -0.08, -0.58, 0.12); finger(0.08, -0.04, 0.12, -0.54, 0.118); finger(0.19, 0.04, 0.29, -0.36, 0.1);
  finger(-0.19, 0.2, -0.47, -0.06, 0.125); finger(0, 0.3, 0.01, 0.62, 0.3);
  g.restore();
}

export function cave() {
  const group = new THREE.Group();
  const rock = material({ scale: 1.5, amount: 0.34, bump: 0.12 });
  const snow = material({ scale: 0.7, amount: 0.06, bump: 0.03, roughness: 0.75 });
  // outside: snow, blue evening, mammoths
  sky('#234a7d', '#f0b98c', [-0.62, 0.1, -0.75], '#ffb27a', group);
  land(200, 100, (x, z) => (z > -9 ? -0.35 : -0.25 + Math.min(1, (-9 - z) / 40) * (hills(x * 0.05, z * 0.05) * 16 - 4) + hills(x * 0.2, z * 0.2) * 0.4), () => '#dfe9f4', snow, group);
  const mam = [[-9.5, -19, 0.35, 1], [-15.5, -24, 0.2, 0.85], [-6, -27, 0.5, 0.6]].map(([x, z, r, s]) => {
    const m = mammoth(group, material({ scale: 5, amount: 0.35, bump: 0.08 }));
    m.root.position.set(x, -0.2, z); m.root.rotation.y = r; m.root.scale.setScalar(s); m.x = x;
    return m;
  });
  // the cave: a bent rock shell, open to the left at the back
  const shell = new THREE.SphereGeometry(1, 110, 70);
  const p = shell.attributes.position;
  const keep = [];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 7.6, y = p.getY(i) * 4.6, z = p.getZ(i) * 6.4;
    const n = hills(x * 0.45 + 9, y * 0.6 + z * 0.45) * 1.5 + noise(x * 1.7, y * 1.7 + z) * 0.32;
    const f = 1 - n * 0.13;
    x *= f; z *= f; y *= f;
    p.setXYZ(i, x, Math.max(-0.02, y + 0.6), z);
  }
  const idx = shell.index.array;
  const open = (i) => {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    return z > 3.0 || (z < -1.3 && Math.hypot((x + 5.0) / 2.5, (y - 0.9) / 2.35) < 1 + 0.16 * noise(y * 3, x * 3));
  };
  for (let i = 0; i < idx.length; i += 3) if (![0, 1, 2].some((j) => open(idx[i + j]))) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  shell.setIndex(keep);
  shell.computeVertexNormals();
  const k = new Kit().put(shell.toNonIndexed(), '#9a7656');
  for (const g of k.list) { g.deleteAttribute('uv'); }
  const rm = material({ scale: 1.5, amount: 0.34, bump: 0.12 });
  rm.side = THREE.DoubleSide;
  k.mesh(rm, group);
  land(26, 60, (x, z) => (z < -7.5 ? -0.6 : hills(x * 0.7, z * 0.7) * 0.16 - 0.07), () => '#7d5c42', rock, group);
  const stones = [];
  const rnd = random(31);
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, r = 3.9 + rnd() * 1.7; stones.push({ p: [Math.cos(a) * r, 0.05, Math.sin(a) * r * 0.8 - 0.3], r: [rnd() * 3, rnd() * 3, 0], s: [0.25 + rnd() * 0.45, 0.2 + rnd() * 0.3, 0.25 + rnd() * 0.4] }); }
  instances(new Kit().add(new THREE.IcosahedronGeometry(1, 1), '#86644a').geometry(), rock, stones, group);

  // the painted wall
  const paper = document.createElement('canvas');
  paper.width = WALL.pw; paper.height = WALL.ph;
  const g = paper.getContext('2d');
  const tex = new THREE.CanvasTexture(paper);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(WALL.w, WALL.h, 70, 40);
  const gp = geo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), y = gp.getY(i);
    gp.setZ(i, hills(x * 0.8 + 4, y * 0.8 + 4) * 0.42 - (x / 3.2) ** 2 * -0.5 - Math.max(0, y) * -0.16);
  }
  geo.computeVertexNormals();
  const wallMat = material({ scale: 2.6, amount: 0.3, bump: 0.05 });
  wallMat.vertexColors = false;
  wallMat.map = tex;
  wallMat.transparent = true;
  const wall = new THREE.Mesh(geo, wallMat);
  wall.position.set(1.15, 2.0, -3.75);
  wall.rotation.y = -0.1;
  wall.receiveShadow = true;
  wall.userData.wall = true;
  group.add(wall);

  function paint(hands) {
    const { pw: W, ph: Hh } = WALL;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, Hh);
    g.fillStyle = '#b8946e';
    g.fillRect(0, 0, W, Hh);
    const stroke = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    // a horse and an ibex in charcoal and ochre, like the ones people really painted then
    g.save(); g.translate(1130, 235); g.scale(1.15, 1.15);
    g.fillStyle = '#8c4a2499'; g.beginPath(); g.moveTo(-190, -10); g.bezierCurveTo(-120, -70, 30, -50, 95, -62); g.bezierCurveTo(120, -120, 170, -140, 200, -112); g.lineTo(245, -62); g.lineTo(225, -46); g.lineTo(178, -66); g.bezierCurveTo(160, -20, 130, 30, 90, 40); g.bezierCurveTo(0, 62, -100, 60, -165, 42); g.closePath(); g.fill();
    stroke([[-190, -10], [-110, -52], [0, -52], [95, -62], [130, -112], [175, -138], [205, -108], [245, -62], [225, -46], [178, -66], [140, 0], [92, 40]], 7, '#241812');
    stroke([[92, 40], [100, 90], [92, 142]], 8, '#241812'); stroke([[62, 46], [58, 96], [68, 138]], 7, '#241812'); stroke([[62, 48], [-40, 62], [-130, 50]], 6, '#241812');
    stroke([[-130, 50], [-128, 100], [-142, 140]], 8, '#241812'); stroke([[-165, 40], [-176, 90], [-168, 138]], 8, '#241812'); stroke([[-190, -8], [-222, 30], [-226, 82]], 11, '#241812');
    for (let i = 0; i < 9; i++) stroke([[92 + i * 9, -66 - i * 8], [84 + i * 9, -92 - i * 8]], 6, '#241812');
    g.restore();
    g.save(); g.translate(300, 640); g.scale(0.8, 0.8);
    stroke([[-120, 0], [-60, -36], [40, -34], [92, -70], [120, -66], [142, -40], [104, -32], [78, 4], [70, 30], [-10, 34], [-104, 32], [-120, 0]], 7, '#6d2a17');
    stroke([[100, -72], [84, -130], [30, -156], [-14, -132]], 9, '#6d2a17'); stroke([[70, 30], [74, 100]], 7, '#6d2a17'); stroke([[-100, 32], [-106, 100]], 7, '#6d2a17'); stroke([[44, 32], [40, 98]], 6, '#6d2a17'); stroke([[-74, 34], [-68, 98]], 6, '#6d2a17');
    g.restore();
    const r = random(77);
    const spray = (hx, hy, c, s, flip, ang) => {
      const lay = document.createElement('canvas'); lay.width = lay.height = 340;
      const q = lay.getContext('2d');
      const ink = c ? [122, 36, 20] : [30, 22, 18];
      const grad = q.createRadialGradient(170, 170, 40, 170, 170, 165);
      grad.addColorStop(0, `rgba(${ink},.95)`); grad.addColorStop(0.55, `rgba(${ink},.8)`); grad.addColorStop(1, `rgba(${ink},0)`);
      q.fillStyle = grad; q.fillRect(0, 0, 340, 340);
      q.fillStyle = `rgba(${ink},.55)`;
      for (let i = 0; i < 700; i++) { const a = r() * 6.283, d = 60 + r() ** 0.7 * 110; q.beginPath(); q.arc(170 + Math.cos(a) * d, 170 + Math.sin(a) * d, 0.7 + r() * 2.1, 0, 7); q.fill(); }
      q.globalCompositeOperation = 'destination-out'; q.fillStyle = q.strokeStyle = '#000';
      handShape(q, 170, 172, 150 * s, flip, ang);
      g.drawImage(lay, hx - 170, hy - 170);
    };
    spray(560, 210, 1, 0.92, true, -0.2); spray(210, 300, 0, 0.9, false, 0.15);
    hands.forEach(([x, y, c], i) => spray(x * W, y * Hh, c, 1.02, i % 2 === 1, ((x * 97 + y * 53) % 0.6) - 0.3));
    // soft edge into the rock
    g.globalCompositeOperation = 'destination-in';
    const fade = document.createElement('canvas'); fade.width = 192; fade.height = 102;
    const fg = fade.getContext('2d');
    const im = fg.createImageData(192, 102);
    for (let y = 0; y < 102; y++) for (let x = 0; x < 192; x++) {
      const e = Math.min(x, 191 - x, (y) * 1.1, (101 - y) * 1.1) / 16;
      im.data[(y * 192 + x) * 4 + 3] = Math.max(0, Math.min(1, e * 1.4 - hills(x * 0.1, y * 0.1) * 0.8)) * 255;
    }
    fg.putImageData(im, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(fade, 0, 0, W, Hh);
    g.globalCompositeOperation = 'source-over';
    tex.needsUpdate = true;
  }
  paint([]);

  // the fire
  const logs = new Kit();
  for (let i = 0; i < 6; i++) logs.add(G.tube(0.06, 0.07, 0.8, 9), '#3b2416', [Math.cos(i * 1.05) * 0.2, 0.2, Math.sin(i * 1.05) * 0.2], [Math.sin(i * 1.05) * 0.9, 0, -Math.cos(i * 1.05) * 0.9]);
  for (let i = 0; i < 11; i++) logs.add(new THREE.IcosahedronGeometry(0.14, 1), '#6b5344', [Math.cos(i * 0.571) * 0.55, 0.09, Math.sin(i * 0.571) * 0.55], [i, i * 2, 0]);
  const hearth = new THREE.Group();
  hearth.position.set(-1.75, 0.05, -1.4);
  group.add(hearth);
  logs.mesh(rock, hearth);
  const flameMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);gl_Position=projectionMatrix*(c+vec4(position.x,position.y,0.,0.));}',
    fragmentShader: `varying vec2 u;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 p=u*2.-1.;p.y=u.y;float q=n(vec2(p.x*2.6,p.y*2.4-t*2.3))*.6+n(vec2(p.x*6.,p.y*5.-t*4.))*.4;
      float s=(1.-p.y)*(.75-.25*p.y)-abs(p.x+(q-.5)*.5*p.y)*1.15;float a=smoothstep(.0,.42,s*(.55+q)-p.y*.12)*smoothstep(0.,.07,u.y);
      vec3 c=mix(vec3(1.,.22,.03),vec3(1.,.82,.38),smoothstep(.15,.75,s*q*1.7));gl_FragColor=vec4(c*1.35,a);}`,
  });
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.5).translate(0, 0.72, 0), flameMat);
  hearth.add(flame);
  const fire = new THREE.PointLight('#ff9a45', 40, 16, 1.6);
  fire.position.set(-1.35, 1.35, -0.6);
  fire.castShadow = false;
  group.add(fire);
  const fill = new THREE.PointLight('#ffb677', 15, 9, 1.8);
  fill.position.set(1.5, 2.6, 0.6);
  group.add(fill);
  const elder = person({ cloth: '#7a5638', skin: '#7c4d30', hair: '#2a1b12' });
  elder.root.position.set(-2.95, 0, -2.05);
  elder.root.rotation.y = 1.2;
  group.add(elder.root);
  let painted = '';
  return {
    group, wall, sun: { p: [-8, 6, -8], color: '#ffb98a', i: 1.1 }, hemi: ['#5d7ca8', '#5a3b28', 0.55], fog: ['#c2a59c', 30, 120], light: 0.13,
    tick(dt, clock, job) {
      const key = JSON.stringify(job?.h ?? []);
      if (key !== painted) { painted = key; paint(job?.h ?? []); }
      flameMat.uniforms.t.value = clock;
      const f = 0.86 + 0.14 * noise(clock * 7, 1) + 0.1 * noise(clock * 17, 5);
      fire.intensity = 42 * f; fill.intensity = 15 * f;
      mam.forEach((m, i) => {
        m.root.position.x = m.x + ((clock * 0.32 + i) % 9) - 3;
        m.legs.forEach((l, j) => (l.rotation.z = Math.sin(clock * 1.6 + i + (j === 0 || j === 3 ? 0 : Math.PI)) * 0.22));
        m.root.position.y = -0.2 + Math.abs(Math.sin(clock * 1.6 + i)) * 0.05;
      });
      elder.arms[0].rotation.x = -1.0 + 0.1 * Math.sin(clock); elder.arms[1].rotation.x = -1.1 + 0.1 * Math.cos(clock * 1.2); elder.body.rotation.x = 0.16;
    },
    settle() {},
  };
}

// ---------- the workshop, and the tunnel between the times ----------

export function workshop() {
  const group = new THREE.Group();
  const wood = material({ scale: 3, amount: 0.3, bump: 0.02, squash: 0.25 });
  const wallM = material({ scale: 1.2, amount: 0.16, bump: 0.03 });
  const k = new Kit();
  for (let i = -9; i <= 9; i++) k.add(G.box(0.96, 0.1, 20, 0.02), i % 2 ? '#7b4f32' : '#8a5a39', [i, -0.05, 0]);
  k.mesh(wood, group);
  new Kit().add(G.box(20, 9, 0.3), '#1f5650', [0, 4.4, -4.9]).add(G.box(0.3, 9, 14), '#1b4c47', [-8.6, 4.4, 0]).mesh(wallM, group);
  const f = new Kit();
  // work bench, shelves, tools
  f.add(G.box(4.4, 0.14, 1.1, 0.03), '#a06a40', [4.6, 1.05, -3.9]).add(G.box(0.16, 1, 0.9), '#7a4c2c', [2.7, 0.5, -3.9]).add(G.box(0.16, 1, 0.9), '#7a4c2c', [6.5, 0.5, -3.9]).add(G.box(3.6, 0.1, 0.8), '#7a4c2c', [4.6, 0.35, -3.9]);
  f.add(G.box(3.8, 0.09, 0.5), '#a06a40', [-4.6, 2.9, -4.5]).add(G.box(3.8, 0.09, 0.5), '#a06a40', [-4.6, 1.9, -4.5]).add(G.box(3.8, 0.09, 0.5), '#a06a40', [-4.6, 0.9, -4.5]).add(G.box(0.1, 3, 0.5), '#7a4c2c', [-6.5, 1.5, -4.5]).add(G.box(0.1, 3, 0.5), '#7a4c2c', [-2.7, 1.5, -4.5]);
  const rnd = random(3);
  const tones = ['#c8452f', '#e5a13a', '#2f7f8c', '#d9c9a4', '#6b8f4e', '#7d5aa0'];
  for (const y of [0.95, 1.95, 2.95]) for (let x = -6.25; x < -2.95; ) {
    const w = 0.09 + rnd() * 0.13;
    if (rnd() < 0.8) f.add(G.box(w - 0.015, 0.42 + rnd() * 0.3, 0.34, 0.015), tones[Math.floor(rnd() * 6)], [x + w / 2, y + 0.3, -4.5], [0, 0, rnd() < 0.12 ? 0.16 : 0]);
    else { f.add(G.ball(0.17, 16), tones[Math.floor(rnd() * 6)], [x + 0.22, y + 0.2, -4.45]); x += 0.3; }
    x += w;
  }
  f.add(G.box(0.7, 0.42, 0.36, 0.04), '#c8452f', [5.8, 1.34, -3.85]).add(G.tube(0.02, 0.02, 0.4, 8), '#d9a64e', [5.8, 1.62, -3.85], [0, 0, Math.PI / 2]).add(G.tube(0.12, 0.1, 0.26, 18), '#f0e6cf', [3.4, 1.25, -3.7]).add(G.ring(0.075, 0.02), '#f0e6cf', [3.53, 1.25, -3.7]);
  f.mesh(wood, group);
  // the plan on the wall
  const c = document.createElement('canvas'); c.width = 1024; c.height = 720;
  const g = c.getContext('2d');
  g.fillStyle = '#1d4f86'; g.fillRect(0, 0, 1024, 720);
  g.strokeStyle = '#ffffff22'; for (let i = 0; i < 1024; i += 40) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 720); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  g.strokeStyle = '#eaf4ff'; g.lineWidth = 5;
  g.beginPath(); g.ellipse(512, 350, 170, 185, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(512, 350, 105, 0, 7); g.stroke();
  g.beginPath(); g.ellipse(512, 350, 290, 70, -0.35, 0, 7); g.stroke(); g.beginPath(); g.ellipse(512, 350, 300, 60, 0.4, 0, 7); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(512 + s * 110, 490); g.lineTo(512 + s * 190, 610); g.stroke(); }
  g.fillStyle = '#eaf4ff'; g.font = '400 58px Lalezar, Vazirmatn'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('نقشه‌ی فوق سری', 512, 84);
  g.font = '600 32px Vazirmatn'; g.fillText('دست نزن! مال یاسینه', 512, 680);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.18), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  plan.position.set(4.6, 3.1, -4.73); plan.rotation.z = -0.02;
  group.add(plan);
  const lamp = new THREE.PointLight('#ffb566', 38, 13, 1.8);
  lamp.position.set(-4.4, 4.3, -2.6);
  group.add(lamp);
  return { group, sun: { p: [5, 9, 8], color: '#fff0db', i: 2.9 }, hemi: ['#a8d4cc', '#7a5236', 0.8], fog: ['#16423f', 20, 60], light: 0.5, tick() {}, settle() {} };
}

/** Signs that fly past on the way back in time: [years ago, words] */
export const SIGNS = [[60, 'اولین آدم روی ماه رسیده بود'], [141, 'اولین ماشین'], [570, 'چاپ کتاب با حروف فلزی'], [1000, 'زمان ابن‌سینا'], [2500, 'تخت جمشید'], [4600, 'اهرام مصر'], [5200, 'جام شهر سوخته'], [11500, 'شروع کشاورزی'], [27000, 'دست روی دیوار غار']];

export function tunnel() {
  const group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { t: { value: 0 }, dir: { value: 1 } },
    vertexShader: 'varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 q;uniform float t;${/* same grain as everywhere */ ''}
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float w=12.;
      return mix(mix(h(vec2(mod(i.x,w),i.y)),h(vec2(mod(i.x+1.,w),i.y)),f.x),mix(h(vec2(mod(i.x,w),i.y+1.)),h(vec2(mod(i.x+1.,w),i.y+1.)),f.x),f.y);}
      void main(){float a=atan(q.y,q.x)/6.28318+.5;float z=q.z*.055+t*1.5;float tw=a+z*.05;
      float c=n(vec2(fract(tw)*12.,z*1.1));float s=pow(n(vec2(fract(tw)*12.*1.,z*.35+7.)),2.);
      float line=smoothstep(.93,1.,h(vec2(floor(a*150.),floor(z*.9))))*smoothstep(0.,.3,fract(z*.9))*smoothstep(1.,.5,fract(z*.9));
      vec3 col=mix(vec3(.015,.07,.09),vec3(.05,.42,.42),c*.9);col+=vec3(.95,.42,.08)*s*s*1.5;col+=vec3(1.,.9,.65)*line*1.4;
      float d=clamp((-q.z-8.)/60.,0.,1.);col=mix(col,vec3(1.,.8,.45)*1.2,pow(d,3.));gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
      }`,
  });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 80, 64, 1, true).rotateX(Math.PI / 2), mat);
  tube.position.z = -28;
  group.add(tube);
  const signs = SIGNS.map(([y, text], i) => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    const g = c.getContext('2d');
    g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = '#ffd27a'; g.font = '400 118px Lalezar, Vazirmatn'; g.fillText(`${y.toLocaleString('fa-IR')} سال پیش`, 512, 112);
    g.fillStyle = '#fff'; g.font = '750 66px Vazirmatn'; g.fillText(text, 512, 214);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.position.set(i % 2 ? 1.5 : -1.3, i % 3 ? 1.75 : 2.2, -200);
    group.add(m);
    return { m, y };
  });
  return { group, mat, signs, sun: { p: [2, 5, 6], color: '#ffe0a8', i: 2.6 }, hemi: ['#8ff0e4', '#ff9d4a', 1.6], fog: ['#0c2b2a', 60, 200], light: 0.5, tick() {}, settle() {} };
}
