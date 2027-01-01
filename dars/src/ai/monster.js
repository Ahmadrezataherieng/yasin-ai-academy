// The monsters in front of the gate. Feet at 0, about 1.7 high, look at +z.
import * as THREE from 'three';

const KINDS = [
  { skin: '#7c5cff', belly: '#c9bbff', horns: 2, eyes: 2, spots: '#5a3fd0' },
  { skin: '#37b36b', belly: '#c6f2cf', horns: 1, eyes: 1, spots: '#238a4d' },
  { skin: '#ff6f91', belly: '#ffd3dc', horns: 3, eyes: 3, spots: '#d84a70' },
];

export class Monster extends THREE.Group {
  constructor(n) {
    super();
    const kind = KINDS[n % KINDS.length];
    this.skin = new THREE.MeshPhysicalMaterial({ color: kind.skin, roughness: 0.62, sheen: 1, sheenColor: kind.belly, sheenRoughness: 0.4 });
    const light = new THREE.MeshStandardMaterial({ color: kind.belly, roughness: 0.7 });
    const bone = new THREE.MeshPhysicalMaterial({ color: '#f6e7c4', roughness: 0.35, clearcoat: 0.5 });
    const white = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.12, clearcoat: 1 });
    const black = new THREE.MeshPhysicalMaterial({ color: '#15101c', roughness: 0.15, clearcoat: 1 });
    const spot = new THREE.MeshStandardMaterial({ color: kind.spots, roughness: 0.7 });
    const mouth = new THREE.MeshStandardMaterial({ color: '#4a1228', roughness: 0.6 });
    const add = (geo, mat, x, y, z, parent = this.body) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    this.body = new THREE.Group();
    this.add(this.body);
    const round = new THREE.SphereGeometry(0.72, 40, 30);
    const p = round.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 0.72;
      const wide = 1 + 0.16 * (1 - y) * 0.5 + 0.035 * Math.sin(p.getX(i) * 13) * Math.sin(p.getY(i) * 11) * Math.sin(p.getZ(i) * 12);
      p.setXYZ(i, p.getX(i) * wide, p.getY(i) * 1.02, p.getZ(i) * wide * 0.92);
    }
    round.computeVertexNormals();
    add(round, this.skin, 0, 0.86, 0);
    add(new THREE.SphereGeometry(0.5, 30, 20).scale(1, 1, 0.5), light, 0, 0.66, 0.5);
    for (const [x, y, r] of [[-0.5, 1.2, 0.11], [0.56, 1.02, 0.13], [0.4, 1.38, 0.08]]) add(new THREE.SphereGeometry(r, 16, 12).scale(1, 1, 0.4), spot, x, y, 0.42).lookAt(x * 4, y + (y - 0.86) * 3, 3);
    this.pupils = [];
    const places = { 1: [[0, 1.16, 0.25]], 2: [[-0.24, 1.18, 0.19], [0.24, 1.18, 0.19]], 3: [[-0.33, 1.1, 0.15], [0, 1.26, 0.18], [0.33, 1.1, 0.15]] }[kind.eyes];
    for (const [x, y, r] of places) {
      add(new THREE.SphereGeometry(r, 24, 18), white, x, y, 0.55);
      this.pupils.push(add(new THREE.SphereGeometry(r * 0.52, 18, 14), black, x, y, 0.55 + r * 0.62));
    }
    add(new THREE.SphereGeometry(0.24, 24, 12, 0, 7, Math.PI / 2, Math.PI / 2).scale(1, 0.95, 0.35), mouth, 0, 0.82, 0.63);
    for (const x of [-0.11, 0.11]) add(new THREE.ConeGeometry(0.05, 0.11, 12).rotateX(Math.PI), bone, x, 0.775, 0.71);
    for (const x of { 1: [0], 2: [-0.36, 0.36], 3: [-0.4, 0, 0.4] }[kind.horns]) add(new THREE.ConeGeometry(0.11, 0.38, 20), bone, x, 1.62 - Math.abs(x) * 0.32, 0).rotation.z = -x * 1.3;
    this.feet = [-1, 1].map((m) => add(new THREE.SphereGeometry(0.2, 20, 14).scale(1, 0.6, 1.3), this.skin, m * 0.3, 0.1, 0.14, this));
    this.arms = [-1, 1].map((m) => add(new THREE.CapsuleGeometry(0.1, 0.32, 6, 14), this.skin, m * 0.8, 0.86, 0.12));
    this.time = n;
    this.laugh = 0;
  }

  frame(dt, walking) {
    this.time += dt;
    this.laugh = Math.max(0, this.laugh - dt / 1.1);
    const step = this.time * 7;
    const hop = this.laugh ? Math.abs(Math.sin(this.laugh * 14)) * 0.3 : walking ? Math.abs(Math.sin(step)) * 0.12 : 0;
    this.body.position.y = hop;
    this.body.scale.set(1 + 0.05 * Math.cos(step * 2), 1 - 0.05 * Math.cos(step * 2), 1);
    this.body.rotation.z = Math.sin(step) * 0.06;
    this.feet.forEach((f, i) => (f.position.y = 0.1 + Math.max(0, Math.sin(step + i * Math.PI)) * 0.2));
    this.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (this.laugh ? 2.5 : 0.7 + Math.sin(step + i * 3) * 0.25)));
    for (const e of this.pupils) e.position.x += (Math.sin(this.time * 1.7) * 0.03 - (e.slid ?? 0)) * 0.2, (e.slid = (e.slid ?? 0) + (Math.sin(this.time * 1.7) * 0.03 - (e.slid ?? 0)) * 0.2);
  }

  dispose() {
    this.traverse((o) => (o.geometry?.dispose(), o.material?.dispose()));
  }
}
