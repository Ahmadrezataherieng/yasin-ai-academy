// How a picture of the screen travels, and how fast. Plain functions, no browser needed.
// Every picture goes through the relay as binary pieces with a small head:
//   kind (1 whole picture, 2 only what changed, 3 a still image), last piece?, width, height, number, bytes of the picture
export const KEY = 1, DELTA = 2, STILL = 3;
export const HEAD = 14;
export const PIECE = 32000; // small, so that a slow line shows progress and never looks dead
export const CODEC = 'vp09.00.40.08';

export function pack({ kind, n, w, h }, bytes) {
  const out = [];
  for (let at = 0; at === 0 || at < bytes.length; at += PIECE) {
    const part = bytes.subarray(at, at + PIECE);
    const message = new Uint8Array(HEAD + part.length);
    const v = new DataView(message.buffer);
    v.setUint8(0, kind);
    v.setUint8(1, at + PIECE >= bytes.length ? 1 : 0);
    v.setUint16(2, w);
    v.setUint16(4, h);
    v.setUint32(6, n);
    v.setUint32(10, bytes.length);
    message.set(part, HEAD);
    out.push(message);
  }
  return out;
}

/** Puts the pieces together again. */
export class Parts {
  take(buffer) {
    if (buffer.byteLength < HEAD) return null;
    const v = new DataView(buffer);
    const head = { kind: v.getUint8(0), w: v.getUint16(2), h: v.getUint16(4), n: v.getUint32(6), size: v.getUint32(10) };
    if (this.now?.n !== head.n) this.now = { ...head, got: 0, list: [] };
    const { now } = this;
    now.list.push(new Uint8Array(buffer, HEAD));
    now.got += buffer.byteLength - HEAD;
    if (!v.getUint8(1)) return null;
    this.now = null;
    if (now.got !== now.size) return null; // the line broke in the middle
    const bytes = new Uint8Array(now.size);
    let at = 0;
    for (const part of now.list) bytes.set(part, at), (at += part.length);
    return { kind: now.kind, n: now.n, w: now.w, h: now.h, bytes };
  }
  /** How much of a big picture is here, 0 to 1. */
  get share() {
    return this.now ? this.now.got / this.now.size : 1;
  }
}

/** The size that is sent: never bigger than the screen, never more than full HD, even numbers. */
export function fit(w, h) {
  const k = Math.min(1, 1920 / Math.max(w, h), 1200 / Math.min(w, h));
  return [w, h].map((x) => Math.max(2, Math.round((x * k) / 2) * 2));
}

export const SHARP = 16; // quality when the screen stands still (0 best, 63 worst)
const GOOD = 24, LIMIT = 34; // while something moves; at LIMIT small text is still easy to read, see test/share.mjs

/**
 * Decides when the next picture may leave. A weak line gets fewer pictures, not blurred ones:
 * a new one waits until the earlier ones have really arrived on the phone.
 */
export class Pace {
  constructor() {
    this.rate = 60000; // bytes a second, learned from the answers of the phone
    this.trip = 300; // the quickest answer so far, ms
    this.q = GOOD;
    this.clear();
  }
  clear() {
    this.flight = [];
    this.last = 0;
    this.delay = null;
  }
  sent(n, size, now) {
    this.flight.push({ n, size, at: now });
  }
  /** The slowest phone has everything up to picture n. */
  arrived(n, now) {
    while (this.flight.length && this.flight[0].n <= n) {
      const { size, at } = this.flight.shift();
      this.delay = now - at;
      this.trip = Math.min(this.trip * 1.02 + 1, this.delay); // the way may become longer
      const took = Math.max(15, now - Math.max(at + this.trip, this.last));
      const seen = (size * 1000) / took;
      if (size > 8000 || seen > this.rate) this.rate = Math.min(4e6, Math.max(4000, this.rate * 0.6 + seen * 0.4));
      if (this.delay > 1200) this.q = Math.min(LIMIT, this.q + 3);
      else if (this.delay < 500) this.q = Math.max(GOOD, this.q - 1);
      this.last = now;
    }
  }
  free(now) {
    if (!this.flight.length) return true;
    if (now - this.flight[0].at > this.trip * 2 + 400) return false; // the line got worse: first let it arrive
    const open = this.flight.reduce((sum, f) => sum + f.size, 0);
    return this.flight.length < 8 && open < Math.min(120000, Math.max(9000, this.rate * 0.4));
  }
}
