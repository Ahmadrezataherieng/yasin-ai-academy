// Small tools to build the places: many simple shapes are melted into one mesh
// (quick on a phone) and a shader gives every surface real, uneven grain.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

const NOISE = `
float gh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),
mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float grain(vec3 p){return gn(p)*.5+gn(p*2.7)*.3+gn(p*7.1)*.2;}`;

/** scale: size of the pattern, amount: how blotchy, bump: how rough */
export function material({ scale = 3, amount = 0.35, bump = 0.02, squash = 1, ...rest } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...rest });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 gp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      gp=instanceMatrix*gp;
      #endif
      vG=(modelMatrix*gp).xyz*vec3(1.,${squash.toFixed(2)},1.)*${scale.toFixed(2)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vG;${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat gv=grain(vG);diffuseColor.rgb*=1.+(gv-.5)*2.*${amount.toFixed(3)};`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gv),hy=dFdy(gv);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);float d=dot(dx,r1);
        vec3 g=sign(d)*(hx*r1+hy*r2);normal=normalize(abs(d)*normal+g*${bump.toFixed(3)});}`);
  };
  m.customProgramCacheKey = () => `g${scale}|${amount}|${bump}|${squash}`;
  return m;
}

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();

/** Collects shapes. add(shape, colour, [x,y,z], [rx,ry,rz], scale) */
export class Kit {
  list = [];
  add(geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
    const sc = Array.isArray(s) ? V(...s) : V(s, s, s);
    g.applyMatrix4(M.compose(V(...p), Q.setFromEuler(E.set(...r)), sc));
    return this.put(g, color);
  }
  put(g, color) {
    const c = new THREE.Color(color);
    const n = g.attributes.position.count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.list.push(g);
    return this;
  }
  /** everything of another kit, moved */
  kit(other, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
    const sc = Array.isArray(s) ? V(...s) : V(s, s, s);
    M.compose(V(...p), Q.setFromEuler(E.set(...r)), sc);
    for (const g of other.list) this.list.push(g.clone().applyMatrix4(M));
    return this;
  }
  geometry() {
    return mergeGeometries(this.list);
  }
  mesh(mat, parent, shadow = true) {
    const m = new THREE.Mesh(this.geometry(), mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent?.add(m);
    return m;
  }
}

export const G = {
  box: (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)),
  ball: (r = 1, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)),
  tube: (r1, r2, h, n = 20) => new THREE.CylinderGeometry(r1, r2, h, n),
  pill: (r, h, n = 12) => new THREE.CapsuleGeometry(r, h, 5, n),
  ring: (r, t, arc = Math.PI * 2, n = 40) => new THREE.TorusGeometry(r, t, 10, n, arc),
  lathe: (pts, n = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n),
  /** a rope, horn or trunk that gets thinner */
  horn(points, r1, r2, n = 24) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => V(...p)));
    const g = new THREE.TubeGeometry(curve, n, 1, 9, false);
    const pos = g.attributes.position;
    for (let i = 0; i <= n; i++) {
      const c = curve.getPointAt(i / n);
      const r = r1 + (r2 - r1) * (i / n);
      for (let j = 0; j <= 9; j++) {
        const k = i * 10 + j;
        pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * r, c.y + (pos.getY(k) - c.y) * r, c.z + (pos.getZ(k) - c.z) * r);
      }
    }
    return g;
  },
};

export function random(seed) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    return x / 4294967296;
  };
}

const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const f = x - i, g = y - j;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
export const hills = (x, y) => noise(x, y) * 0.6 + noise(x * 2.1, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3) * 0.13;

/** A piece of land; height(x, z) and colour(x, z, y) decide everything. */
export function land(size, steps, height, colour, mat, parent) {
  const g = new THREE.PlaneGeometry(size, size, steps, steps).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    // finer in the middle, where the camera is
    const s = (v) => Math.sign(v) * (Math.abs(v / (size / 2)) ** 1.7) * (size / 2);
    const x = s(p.getX(i)), z = s(p.getZ(i));
    const y = height(x, z);
    p.setXYZ(i, x, y, z);
    col.set(colour(x, z, y));
    c.set([col.r, col.g, col.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function instances(geo, mat, places, parent, shadow = true) {
  const m = new THREE.InstancedMesh(geo, mat, places.length);
  places.forEach(({ p, r = [0, 0, 0], s = 1 }, i) => {
    const sc = Array.isArray(s) ? V(...s) : V(s, s, s);
    m.setMatrixAt(i, M.compose(V(...p), Q.setFromEuler(E.set(...r)), sc));
  });
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** Sky with a soft sun. */
export function sky(top, low, sun, sunColor, parent) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(140, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(low) }, s: { value: V(...sun).normalize() }, k: { value: new THREE.Color(sunColor) } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 a,b,s,k;${NOISE}
        void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(b,a,pow(h,.4));float g=max(dot(n,s),0.);
        c+=k*(pow(g,900.)*3.+pow(g,24.)*.28+pow(g,4.)*.16);
        vec2 q=n.xz/(h+.22);float w=grain(vec3(q*1.3,3.));c=mix(c,vec3(1.)*max(c.r,max(c.g,c.b))+.06,smoothstep(.55,.8,w)*.55*smoothstep(.02,.25,h));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`,
    }),
  );
  m.renderOrder = -5;
  m.userData.sky = true;
  parent.add(m);
  return m;
}
