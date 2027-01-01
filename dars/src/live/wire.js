// How a live call travels. No browser needed, so that it can be tested alone.
// One message: kind 1 | how many frames | life of the sender (2) | number of the first frame (4) | the last one heard from the other (4) | frames: length (2) + Opus.
// A message without frames only says «I am here, and this is how far I have heard».
export const HEAD = 12;
export const FRAME_MS = 20;
export const BUNDLE = 3; // frames in one message: 60 ms

export function pack({ life, seq, ack, frames = [] }) {
  const out = new Uint8Array(HEAD + frames.reduce((n, f) => n + 2 + f.length, 0));
  const v = new DataView(out.buffer);
  v.setUint8(0, 1), v.setUint8(1, frames.length), v.setUint16(2, life), v.setUint32(4, seq), v.setUint32(8, ack);
  let at = HEAD;
  for (const f of frames) v.setUint16(at, f.length), out.set(f, at + 2), (at += 2 + f.length);
  return out;
}
/** null for anything that is not such a message. */
export function unpack(buffer) {
  if (buffer.byteLength < HEAD) return null;
  const v = new DataView(buffer);
  if (v.getUint8(0) !== 1) return null;
  const frames = [];
  let at = HEAD;
  for (let i = v.getUint8(1); i > 0; i--) {
    if (at + 2 > buffer.byteLength) return null;
    const n = v.getUint16(at);
    if (at + 2 + n > buffer.byteLength) return null;
    frames.push(new Uint8Array(buffer, at + 2, n));
    at += 2 + n;
  }
  return { life: v.getUint16(2), seq: v.getUint32(4), ack: v.getUint32(8), frames };
}

const TOP = 96000;
const LOW = 16000;
/** How much the line carries, from how long the answers take. Never lets more than about a second pile up on the way. */
export class Pace {
  rate = 48000;
  base = Infinity; // the quickest answer: the way alone, without waiting
  rtt = 0;
  way = []; // [last frame of the message, when it left]
  changed = 0;
  calm = 0;
  sent(seq, now) {
    this.changed ||= now;
    this.calm ||= now;
    this.way.push([seq, now]);
  }
  heard(ack, now) {
    while (this.way.length && this.way[0][0] <= ack) this.rtt = now - this.way.shift()[1];
    if (this.rtt) this.base = Math.min(this.base * 1.0005, this.rtt);
  }
  waits(now) {
    return this.way.length ? now - this.way[0][1] : 0;
  }
  /** More of it would only come later: leave these words out. */
  stuck(now) {
    if (this.waits(now) > 8000) this.way = []; // it never arrived, the other was away: try again
    return this.waits(now) > (this.base < Infinity ? Math.max(1000, this.base + 700) : 2500);
  }
  late(now) {
    return this.base < Infinity ? Math.max(this.rtt, this.waits(now)) - this.base : 0;
  }
  /** Bits per second from now on. */
  step(now) {
    const late = this.late(now);
    if (late > 120) this.calm = now;
    if (late > 350 && now - this.changed > 1200) (this.rate = Math.max(LOW, Math.round(this.rate * 0.6))), (this.changed = now);
    else if (now - this.calm > 5000 && now - this.changed > 5000) (this.rate = Math.min(TOP, Math.round(this.rate * 1.4))), (this.changed = now);
    return this.rate;
  }
}

/**
 * Between the line and the loudspeaker. Waits a little so that late frames do not tear holes, waits longer when the
 * line is bad, and leaves out quiet moments when it has fallen behind. All numbers in samples at 48 kHz.
 */
const MS = 48;
const FADE = 5 * MS;
export class Buffer {
  constructor() {
    this.list = [];
    this.at = 0; // in the first frame
    this.size = 0;
    this.target = 120 * MS;
    this.playing = false;
    this.gaps = 0;
    this.skipped = 0;
    this.least = Infinity; // the emptiest in this while
    this.clock = 0;
    this.fade = 0; // samples since the sound came back
    this.last = 0;
  }
  push(frame) {
    this.list.push(frame);
    this.size += frame.length;
    if (this.size > this.target + 400 * MS) while (this.size > this.target + 60 * MS && this.list.length > 2) this.leave(1);
  }
  /** Leaves out the i-th frame; the one behind it takes over softly. */
  leave(i) {
    const gone = this.list.splice(i, 1)[0];
    const next = this.list[i];
    if (next) for (let k = 0; k < FADE && k < gone.length; k++) next[k] = (gone[k] * (FADE - k) + next[k] * k) / FADE;
    this.size -= gone.length;
    this.skipped++;
  }
  pull(out) {
    out.fill(0);
    if (!this.playing) {
      if (this.size < this.target) return this.slope(out);
      this.playing = true;
      this.fade = 0;
    }
    for (let i = 0; i < out.length; i++) {
      if (!this.list.length) {
        this.playing = false;
        this.gaps++;
        this.target = Math.min(900 * MS, this.target * 1.5); // the line needs more time
        this.least = Infinity;
        this.clock = 0;
        return this.slope(out, i);
      }
      const f = this.list[0];
      out[i] = f[this.at] * (this.fade < FADE ? this.fade++ / FADE : 1);
      this.last = out[i];
      this.size--;
      if (++this.at >= f.length) this.list.shift(), (this.at = 0);
    }
    this.least = Math.min(this.least, this.size);
    if ((this.clock += out.length) > 3000 * MS) {
      // for three seconds there was always more than needed: a little less waiting from now on
      const keep = Math.max(50 * MS, this.target * 0.5);
      this.spare = Math.max(0, Math.floor((this.least - keep) / 960));
      if (this.least > keep) this.target = Math.max(80 * MS, this.target * 0.95);
      this.least = Infinity;
      this.clock = 0;
    }
    if (this.spare > 0 && this.list.length > 2 && this.quiet(this.list[1])) this.leave(1), this.spare--;
  }
  quiet(f) {
    for (let i = 0; i < f.length; i += 7) if (Math.abs(f[i]) > 0.02) return false;
    return true;
  }
  /** No click when the sound stops. */
  slope(out, from = 0) {
    for (let i = from; i < out.length; i++) out[i] = this.last *= 0.97;
  }
}
