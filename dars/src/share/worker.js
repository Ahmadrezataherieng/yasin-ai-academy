// Takes the pictures of the screen, makes them small and sends them. It works beside the page:
// the teacher window is hidden while he shows another site, and hidden pages are slowed down.
import { CODEC, DELTA, KEY, Pace, SHARP, STILL, fit, pack } from './wire.js';
import { Line } from './line.js';

const pace = new Pace();
const phones = new Map(); // id -> { can, n: has everything up to here, at, poll }
let line, encoder, size, canvas;
let latest = null; // the newest picture of the screen
let fresh = false; // not sent yet
let changed = 0; // when it came
let lastQ = 99;
let n = 0;
let busy = false;
let hold = false;
let needKey = true;
let sent = 0;
let stills = false; // this browser cannot make the video

const now = () => performance.now();

async function read(readable) {
  const reader = readable.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (hold) {
      value.close();
      continue;
    }
    latest?.close();
    latest = value;
    fresh = true;
    changed = now();
    pump();
  }
}

function scaled(w, h) {
  if (latest.displayWidth === w && latest.displayHeight === h) return latest;
  if (canvas?.width !== w || canvas.height !== h) canvas = new OffscreenCanvas(w, h);
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(latest, 0, 0, w, h);
  return canvas;
}

function ship(kind, w, h, bytes) {
  n += 1;
  pace.sent(n, bytes.length, now());
  for (const piece of pack({ kind, n, w, h }, bytes)) line.send(piece);
}

async function video(w, h, q) {
  if (encoder?.state !== 'configured' || size !== `${w}x${h}`) {
    if (encoder && encoder.state !== 'closed') encoder.close();
    encoder = new VideoEncoder({
      output(chunk) {
        const bytes = new Uint8Array(chunk.byteLength);
        chunk.copyTo(bytes);
        ship(chunk.type === 'key' ? KEY : DELTA, w, h, bytes);
      },
      error() {},
    });
    encoder.configure({ codec: CODEC, width: w, height: h, bitrateMode: 'quantizer', latencyMode: 'realtime', contentHint: 'text' });
    size = `${w}x${h}`;
    needKey = true;
  }
  const frame = new VideoFrame(scaled(w, h), { timestamp: Math.round(now() * 1000) });
  const keyFrame = needKey;
  needKey = false;
  encoder.encode(frame, { keyFrame, vp9: { quantizer: q } });
  frame.close();
  await encoder.flush();
}

async function still(w, h, q) {
  const from = scaled(w, h);
  let c = from;
  if (from === latest) {
    c = canvas = canvas?.width === w && canvas.height === h ? canvas : new OffscreenCanvas(w, h);
    c.getContext('2d').drawImage(latest, 0, 0);
  }
  needKey = false;
  const blob = await c.convertToBlob({ type: 'image/webp', quality: q === SHARP ? 0.92 : 0.8 });
  ship(STILL, w, h, new Uint8Array(await blob.arrayBuffer()));
}

async function pump() {
  if (busy || hold || !latest || !phones.size || !line.live) return;
  const calm = now() - changed > 450;
  if (!fresh && !needKey && !(calm && lastQ > SHARP)) return;
  if (!pace.free(now()) || now() - sent < 75) return;
  busy = true;
  sent = now();
  const q = !calm ? pace.q : lastQ > 26 && lastQ < 99 && !needKey ? 24 : SHARP; // on a weak line in two steps, so that he can scroll on
  const plain = stills || [...phones.values()].some((p) => p.can !== 'vp9');
  const before = fresh;
  fresh = false;
  try {
    const [w, h] = fit(latest.displayWidth, latest.displayHeight);
    if (plain) await still(w, h, q);
    else await video(w, h, q);
    lastQ = q;
  } catch {
    // no video here (or not any more): pictures do it too
    if (!plain) stills = true;
    fresh = before;
    needKey = true;
    try {
      encoder?.close();
    } catch {}
    encoder = null;
  }
  busy = false;
}

/** What everybody has. A phone that went silent does not hold up the others. */
function arrived() {
  const all = [...phones.values()];
  const awake = all.filter((p) => now() - p.at < 15000);
  if (all.length) pace.arrived(Math.min(...(awake.length ? awake : all).map((p) => p.n)), now());
  pump();
}

function hear(m) {
  if (m.k === 'in') {
    phones.set(m.id, { can: m.can, n, at: now() });
    needKey = true;
  }
  if (m.k === 'out') phones.delete(m.id);
  if (m.k === 'poll') {
    const old = phones.get(m.id);
    if (!old || m.n === 0) needKey = true;
    phones.set(m.id, { can: 'still', poll: true, at: now(), n: old ? Math.max(old.n, m.n) : n });
  }
  const phone = phones.get(m.id);
  if (phone && m.k === 'ack') (phone.n = Math.max(phone.n, Math.min(m.n, n))), (phone.at = now());
  if (phone && m.k === 'need') needKey = true;
  arrived();
}

self.onmessage = async ({ data }) => {
  if ('hold' in data) {
    hold = data.hold;
    return;
  }
  stills = !(await globalThis.VideoEncoder?.isConfigSupported({ codec: CODEC, width: 1920, height: 1080, bitrateMode: 'quantizer', latencyMode: 'realtime' }).then((s) => s.supported, () => false));
  line = new Line(data.url, {
    open() {
      phones.clear();
      pace.clear();
      needKey = true;
      self.postMessage({ line: true });
    },
    message: hear,
    close: (code) => self.postMessage({ line: false, code, fails: line?.fails ?? 1 }),
  });
  setInterval(pump, 60);
  setInterval(() => {
    for (const [id, p] of phones) if (p.poll && now() - p.at > 20000) phones.delete(id);
    arrived();
    const open = pace.flight[0] ? now() - pace.flight[0].at : 0; // on a broken line the last answer says nothing
    self.postMessage({ phones: phones.size, delay: pace.delay === null ? null : Math.max(pace.delay, open), rate: Math.round(pace.rate), q: lastQ, n, stills });
  }, 1000);
  read(data.readable);
};
