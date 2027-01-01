// The small robot that learns. Feet at 0, about 2.3 high, looks at +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { face, strip, texture } from './art.js';

export class Robot extends THREE.Group {
  constructor() {
    super();
    const shell = new THREE.MeshPhysicalMaterial({ color: '#f0a63a', roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    const cream = new THREE.MeshPhysicalMaterial({ color: '#f7ead0', roughness: 0.4, clearcoat: 0.6 });
    const steel = new THREE.MeshStandardMaterial({ color: '#8d9a9c', metalness: 0.9, roughness: 0.35 });
    const rubber = new THREE.MeshStandardMaterial({ color: '#25302f', roughness: 0.7 });
    const add = (geo, mat, x, y, z, parent = this) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    this.body = new THREE.Group();
    this.add(this.body);
    add(new RoundedBoxGeometry(0.98, 0.78, 0.66, 5, 0.17), shell, 0, 0.86, 0, this.body);
    add(new RoundedBoxGeometry(0.74, 0.36, 0.1, 4, 0.05), cream, 0, 0.88, 0.31, this.body);
    this.plate = add(new THREE.PlaneGeometry(0.68, 0.27), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6 }), 0, 0.88, 0.366, this.body);
    this.plate.castShadow = false;
    add(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 20), steel, 0, 1.3, 0, this.body);

    this.head = new THREE.Group();
    this.head.position.y = 1.36;
    this.body.add(this.head);
    add(new RoundedBoxGeometry(1.24, 0.92, 0.8, 6, 0.24), shell, 0, 0.44, 0, this.head);
    add(new RoundedBoxGeometry(1.02, 0.68, 0.12, 5, 0.06), rubber, 0, 0.43, 0.37, this.head);
    this.screen = Object.assign(document.createElement('canvas'), { width: 320, height: 208 });
    this.faceMap = texture(this.screen);
    add(new THREE.PlaneGeometry(0.93, 0.6), new THREE.MeshBasicMaterial({ map: this.faceMap, toneMapped: false }), 0, 0.43, 0.437, this.head).castShadow = false;
    for (const m of [-1, 1]) add(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 24).rotateZ(Math.PI / 2), cream, m * 0.66, 0.43, 0, this.head);
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 8), steel, 0, 1.0, 0, this.head);
    this.lamp = new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffae2b', emissiveIntensity: 0.4 });
    add(new THREE.SphereGeometry(0.085, 20, 14), this.lamp, 0, 1.18, 0, this.head);

    this.arms = [-1, 1].map((m) => {
      const arm = new THREE.Group();
      arm.position.set(m * 0.55, 1.08, 0);
      this.body.add(arm);
      add(new THREE.SphereGeometry(0.13, 20, 14), steel, 0, 0, 0, arm);
      add(new THREE.CapsuleGeometry(0.075, 0.36, 6, 14), cream, m * 0.05, -0.27, 0, arm);
      add(new THREE.SphereGeometry(0.125, 20, 14), rubber, m * 0.07, -0.55, 0, arm);
      return arm;
    });
    this.legs = [-1, 1].map((m) => {
      const leg = new THREE.Group();
      leg.position.set(m * 0.25, 0.52, 0);
      this.add(leg);
      add(new THREE.CapsuleGeometry(0.1, 0.22, 6, 14), steel, 0, -0.2, 0, leg);
      add(new RoundedBoxGeometry(0.32, 0.2, 0.5, 4, 0.09), rubber, 0, -0.42, 0.07, leg);
      return leg;
    });
    this.mood = '';
    this.time = 0;
    this.joy = this.kicking = 0;
  }

  call(name) {
    if (name === this.title) return;
    this.title = name;
    this.plate.material.map?.dispose();
    this.plate.material.map = strip(name, { paper: null, ink: '#8a2f1c', w: 320, h: 128, size: 118 });
    this.plate.material.needsUpdate = true;
  }

  feel(mood) {
    if (mood === 'happy' && this.mood !== 'happy') this.joy = 1;
    if (mood !== this.mood) this.wake = true;
    this.mood = mood;
  }

  kick() {
    this.kicking = 1;
  }

  frame(dt, calm) {
    this.time += dt;
    const t = calm ? 0 : this.time;
    const blink = !calm && this.time % 3.7 < 0.13;
    if (this.wake || blink !== this.blink) {
      face(this.screen.getContext('2d'), this.mood, blink);
      this.faceMap.needsUpdate = true;
      this.blink = blink;
      this.wake = false;
    }
    this.joy = Math.max(0, this.joy - dt / 1.3);
    this.kicking = Math.max(0, this.kicking - dt / 0.5);
    const hop = calm ? 0 : Math.abs(Math.sin(this.joy * Math.PI * 3)) * 0.34 * this.joy;
    const swing = Math.sin(this.kicking * Math.PI * 2) * 1.05;
    this.body.position.y = hop + Math.sin(t * 2.1) * 0.012;
    this.legs.forEach((leg, i) => {
      leg.position.y = 0.52 + hop * 0.8;
      leg.rotation.x = i ? swing : 0;
    });
    this.head.rotation.set(this.mood === 'think' ? -0.12 : Math.sin(t * 0.9) * 0.03, Math.sin(t * 0.6) * 0.12, this.mood === 'think' ? 0.14 : this.mood === 'sad' ? -0.08 : 0);
    this.arms.forEach((arm, i) => {
      const m = i ? 1 : -1;
      const up = Math.min(1, this.joy * 3);
      arm.rotation.z = m * (0.18 + up * 2.3) + (this.mood === 'think' && i ? 0.25 : 0);
      arm.rotation.x = this.mood === 'think' && i ? -1.9 : Math.sin(t * 1.4 + i) * 0.05;
    });
    this.lamp.emissiveIntensity = this.mood === 'think' ? 1.6 + Math.sin(t * 9) * 1.2 : this.mood === 'happy' ? 2.4 : 0.5;
  }
}
