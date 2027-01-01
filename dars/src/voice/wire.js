// How a voice travels. No browser needed, so that it can be tested alone.
// Everything is plain requests to the relay's /voice: they also work where live lines are blocked.
// A voice goes out while it is being spoken, in small pieces that are counted in bytes. Whatever
// breaks on the way goes on from the last byte that arrived, so a bad line costs time and never sound.
const PIECE = 24000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Kilobits for the next voice. Clear as on a CD as long as the line carries it. `late` = seconds between the last word and its arrival. */
export const FIRST = 96000;
export function nextRate(rate, late) {
  if (late > 6) return Math.max(32000, rate / 2);
  return late < 2.5 ? Math.min(128000, rate * 2) : rate;
}

const join = (list) => {
  const all = new Uint8Array(list.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of list) all.set(p, at), (at += p.length);
  return all;
};

/** Sends one voice. `url(query)` gives the address, `onChange` hears about progress. */
export class Sender {
  at = 0; // bytes that are in the relay
  size = 0;
  parts = [];
  ended = false;
  failed = '';
  mark = '';
  constructor({ id, type, url, onChange = () => {}, patience = 60000, nudge = 6000 }) {
    Object.assign(this, { id, url, onChange, patience, nudge });
    this.query = `id=${id}&y=${encodeURIComponent(type)}`;
    this.moved = Date.now();
    this.run();
  }
  push(bytes) {
    this.parts.push(bytes);
    this.size += bytes.length;
    this.wake?.();
  }
  end() {
    this.ended = true;
    this.endedAt = this.moved = Date.now();
    this.wake?.();
  }
  drop() {
    this.failed = 'drop';
    this.wake?.();
    fetch(this.url(`id=${this.id}&mark=drop`), { method: 'POST' }).catch(() => {});
  }
  /** What the listener did with it. */
  heard(mark) {
    if (mark === this.mark) return;
    this.mark = mark;
    if (mark === 'got') this.late = (Date.now() - this.endedAt) / 1000;
    this.wake?.();
    this.onChange();
  }
  /** Once more after giving up. The bytes are all still here. */
  again() {
    this.failed = '';
    this.moved = Date.now();
    this.run();
  }
  slice() {
    if (this.parts.length > 1) this.parts = [join(this.parts)];
    return (this.parts[0] ?? new Uint8Array()).subarray(this.at, this.at + PIECE);
  }
  async run() {
    let pause = 400;
    let told = false; // the last piece is in the relay
    while (!this.failed && !this.mark) {
      if ((told || (!this.ended && this.at === this.size))) {
        // nothing to send: sleep until there is. After the end knock again now and then, until the other side has it.
        await Promise.race([new Promise((r) => (this.wake = r)), ...(told ? [wait(this.nudge)] : [])]);
        if (this.failed || this.mark) return;
        if (!told && this.at === this.size && !this.ended) continue;
      }
      const some = this.slice();
      const last = this.ended && this.at + some.length === this.size;
      try {
        const answer = await fetch(this.url(`${this.query}&at=${this.at}${last ? '&end=1' : ''}`), { method: 'POST', body: some, signal: AbortSignal.timeout(20000) });
        if (answer.status === 413) return this.fail('big');
        if (!answer.ok && answer.status !== 409) throw new Error(answer.status);
        const { have } = await answer.json();
        told = answer.ok && last;
        if (have !== this.at || !some.length) this.moved = Date.now();
        this.at = Math.min(have, this.size);
        pause = 400;
        this.onChange();
      } catch {
        if (this.ended && Date.now() - this.moved > this.patience) return this.fail('line');
        await wait(pause);
        pause = Math.min(pause * 1.7, 4000);
      }
    }
  }
  fail(why) {
    if (this.failed) return;
    this.failed = why;
    this.onChange();
  }
}

/** Fetches one voice, also while it is still being spoken. */
export class Receiver {
  got = 0;
  size = 0;
  end = false;
  parts = [];
  constructor({ id, url, onDone, onChange = () => {} }) {
    Object.assign(this, { id, url, onDone, onChange });
  }
  /** The relay says how much there is. */
  sign({ size, end, y }) {
    Object.assign(this, { size: Math.max(size, this.size), end: this.end || end, type: y });
    if (!this.running) this.run();
  }
  stop() {
    this.stopped = true;
  }
  async run() {
    this.running = true;
    let pause = 400;
    while (!this.stopped && this.got < this.size) {
      const before = this.got;
      try {
        await this.fetch();
      } catch {}
      if (this.got > before) pause = 400;
      else if (this.gone) break; // the sender notices and brings it again, then there is a new sign
      else await wait(pause), (pause = Math.min(pause * 1.7, 4000));
    }
    this.gone = this.running = false;
    if (this.stopped || !this.end || this.got < this.size || this.done) return;
    this.done = true;
    this.onDone(join(this.parts));
  }
  async fetch() {
    const stop = new AbortController();
    let timer;
    const alive = () => (clearTimeout(timer), (timer = setTimeout(() => stop.abort(), 12000)));
    alive();
    try {
      const answer = await fetch(this.url(`id=${this.id}&at=${this.got}`), { cache: 'no-store', signal: stop.signal });
      if (answer.status === 404) this.gone = true;
      if (!answer.ok) return;
      const reader = answer.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return;
        alive();
        this.parts.push(value); // what is here stays, even if the line breaks now
        this.got += value.length;
        this.onChange();
      }
    } finally {
      clearTimeout(timer);
    }
  }
}
