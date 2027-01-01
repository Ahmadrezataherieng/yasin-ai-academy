// Pictures, voices and clips. The lesson state only holds their names; the
// bytes are fetched once by every window and phone that needs them:
//   window  <- hub : the blob itself
//   phone  <-> hub : small pieces over the live line, as "point" messages,
//                    which the relay passes on and never stores.
const PIECE = 3400; // letters of base64 per message; the relay takes 4000
const DB = 'dars-media';

export const newId = () => [...crypto.getRandomValues(new Uint8Array(5))].map((b) => b.toString(36).padStart(2, '0')).join('');

const open = () => new Promise((done, no) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('m');
  r.onsuccess = () => done(r.result);
  r.onerror = () => no(r.error);
});
async function store(mode, work) {
  try {
    const db = await open();
    return await new Promise((done) => {
      const q = work(db.transaction('m', mode).objectStore('m'));
      q.onsuccess = () => done(q.result);
      q.onerror = () => done(undefined);
    });
  } catch {} // private window: then it only lives as long as the page
}
export const saveBlob = (id, blob) => store('readwrite', (s) => s.put(blob, id));
export const dropBlob = (id) => store('readwrite', (s) => s.delete(id));
export const loadBlob = (id) => store('readonly', (s) => s.get(id));

const toText = (blob) => new Promise((done) => {
  const r = new FileReader();
  r.onload = () => done(r.result.slice(r.result.indexOf(',') + 1));
  r.readAsDataURL(blob);
});
const toBlob = (text, type) => new Blob([Uint8Array.from(atob(text), (c) => c.charCodeAt(0))], { type });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Sends one blob in pieces. True when everything went out on the same line. */
export async function sendPieces(line, id, blob, extra) {
  const text = await toText(blob);
  const n = Math.ceil(text.length / PIECE);
  const { ws } = line;
  for (let i = 0; i < n; i++) {
    while (ws.bufferedAmount > 40000 && ws.readyState === 1) await wait(40);
    if (line.ws !== ws || ws.readyState !== 1) return false;
    line.send({ k: 'point', md: id, i, n, y: blob.type, b: text.slice(i * PIECE, (i + 1) * PIECE), ...(i === n - 1 && extra ? { a: extra } : {}) });
    if (i % 6 === 5) await wait(12); // clicks go in between
  }
  return true;
}

/** Puts pieces together again. */
export class Collector {
  parts = new Map();
  /** Returns {id, blob, action} with the last piece. */
  take({ md, i, n, y, b, a }) {
    if (!/^[0-9a-z]{6,16}$/.test(md) || !(n > 0 && n < 900) || !(i >= 0 && i < n)) return null;
    let p = this.parts.get(md);
    if (!p || p.n !== n) this.parts.set(md, (p = { n, got: 0, list: Array(n) }));
    if (p.list[i] === undefined) p.got += 1;
    p.list[i] = String(b);
    p.at = Date.now();
    if (a) p.a = a;
    if (p.got < n) return null;
    this.parts.delete(md);
    try {
      return { id: md, blob: toBlob(p.list.join(''), /^(image|audio|video)\/[\w.+-]+(;\s*codecs=[\w.,"+ -]+)?$/.test(y) ? y : 'application/octet-stream'), action: p.a };
    } catch {
      return null;
    }
  }
  busy(id) {
    return Date.now() - (this.parts.get(id)?.at ?? 0) < 4000;
  }
}

const jpeg = (canvas, q) => new Promise((done) => canvas.toBlob(done, 'image/jpeg', q));
function draw(source, w, h, side) {
  const k = Math.min(1, side / Math.max(w, h));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
  c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
  return c;
}
export async function shrink(blob, side, q = 0.8) {
  const image = await createImageBitmap(blob);
  const c = draw(image, image.width, image.height, side);
  image.close();
  return jpeg(c, q);
}

/** A hidden film that can be drawn onto a canvas. */
export function videoOf(blob) {
  const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', loop: true, src: URL.createObjectURL(blob) });
  return new Promise((done, no) => {
    v.onloadeddata = () => done(v);
    v.onerror = () => no(new Error('clip'));
    setTimeout(() => no(new Error('clip')), 15000);
  });
}

/** What a phone gets: a smaller picture, or one still of a clip. Voices stay as they are. */
export async function forPhone(blob) {
  if (blob.type.startsWith('image/')) return shrink(blob, 960, 0.66);
  if (!blob.type.startsWith('video/')) return blob;
  const v = await videoOf(blob);
  const c = draw(v, v.videoWidth, v.videoHeight, 960);
  URL.revokeObjectURL(v.src);
  return jpeg(c, 0.66);
}

let ears;
export const ear = () => (ears ??= new (window.AudioContext ?? window.webkitAudioContext)());
export const listen = async (blob, ctx = ear()) => ctx.decodeAudioData(await blob.arrayBuffer());

/** Any file somebody gives us -> {blob, kind, clip, d}, or null if we cannot use it. */
export async function readFile(file, side = 1600) {
  try {
    if (file.type.startsWith('image/')) return { kind: 'pic', blob: await shrink(file, side, side > 1400 ? 0.86 : 0.72) };
    if (file.type.startsWith('video/') && file.size < 80e6) {
      const v = await videoOf(file);
      const clip = Math.round((Number.isFinite(v.duration) ? v.duration : 8) * 10) / 10;
      URL.revokeObjectURL(v.src);
      return { kind: 'pic', blob: file, clip };
    }
    if (file.type.startsWith('audio/') && file.size < 12e6) return { kind: 'voice', blob: file, d: (await listen(file)).duration };
  } catch {}
  return null;
}
