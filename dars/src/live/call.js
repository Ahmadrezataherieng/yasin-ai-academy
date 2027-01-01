// One live call, the same on both sides. First over the relay (/call, a line of its own, so that clicks never wait
// behind the voice), and beside it the direct way, see direct.js.
//   state: 'ask' microphone | 'ring' nobody there yet | 'on' | 'gap' the line is away | 'end', then `why`
import { Line } from '../share/line.js';
import { BUNDLE, Pace, pack, unpack } from './wire.js';
import { Direct } from './direct.js';
import { Sound } from './sound.js';

const RING = 75000;
const GAP = 3000; // so long without a sign of life and it says so
const LOST = 45000;

export class Call {
  state = 'ask';
  why = '';
  muted = false;
  otherMuted = false;
  since = 0;
  constructor({ url, me, onChange }) {
    Object.assign(this, { url, me, onChange });
    this.sound = new Sound();
    this.life = Math.floor(Math.random() * 65536);
    this.seq = 0;
    this.bag = [];
    this.pace = new Pace();
    this.ear = { life: -1, seq: 0 };
    this.begun = Date.now();
    this.heardAt = 0;
    this.quietAt = 0;
    this.gapList = [];
  }

  /** In a tap. Throws what the microphone says. */
  async start() {
    try {
      await this.sound.open((p) => this.packet(p));
    } catch (e) {
      this.end('mic');
      throw e;
    }
    if (this.state === 'end') return this.sound.close();
    this.direct = new Direct({
      first: this.me === 'host',
      stream: () => this.sound.stream,
      say: (m) => this.line?.send(m),
      onGood: (good) => {
        this.sound.hush(good);
        this.line?.send({ k: 'way', direct: good });
        this.onChange();
      },
    });
    this.sound.onTrack = (t) => this.direct.newTrack(t);
    this.set('ring');
    this.line = new Line(this.url, {
      open: () => this.opened(),
      message: (m) => (m instanceof ArrayBuffer ? this.voice(m) : this.sign(m)),
      close: (code) => (code === 4001 ? this.end('other') : this.look()),
    });
    this.beat = setInterval(() => this.look(), 500);
  }
  opened() {
    this.pace = new Pace();
    this.otherDirect = false; // it says so again
    if (this.direct.good) this.line.send({ k: 'way', direct: true });
    if (this.muted) this.line.send({ k: 'mute', on: true });
    this.hello();
  }
  set(state) {
    if (this.state === 'end' || state === this.state) return;
    this.state = state;
    if (state === 'on') this.since ||= Date.now();
    this.onChange();
  }

  // ---- mine ----
  packet(p) {
    if (!this.line) return;
    this.bag.push(p);
    this.seq++;
    const now = Date.now();
    if (this.sound.rate && !this.otherDirect) this.sound.setRate(this.pace.step(now));
    // as long as nobody listens, the relay needs no sound; with the direct way neither
    if (!this.heardAt || this.otherDirect || !this.line.live || this.pace.stuck(now)) {
      if (this.bag.length > 5) this.bag.shift(); // the newest tenth of a second waits
      if (now - this.quietAt > 250 && this.heardAt) this.hello();
      return;
    }
    if (this.bag.length < BUNDLE) return;
    const frames = this.bag.splice(0);
    this.line.send(pack({ life: this.life, seq: this.seq - frames.length, ack: this.ear.seq, frames }));
    this.quietAt = now;
    this.pace.sent(this.seq - 1, now);
  }
  /** A sign of life without sound. */
  hello() {
    this.quietAt = Date.now();
    this.line.send(pack({ life: this.life, seq: this.seq, ack: this.ear.seq }));
  }

  // ---- the other's ----
  voice(buffer) {
    const m = unpack(buffer);
    if (!m) return;
    const now = Date.now();
    this.heardAt = now;
    this.off = 0;
    if (m.life !== this.ear.life) {
      this.ear = { life: m.life, seq: 0 }; // a new page over there
      this.pace = new Pace();
      this.otherDirect = false;
      this.hello();
      this.direct.start();
    }
    this.pace.heard(m.ack, now);
    m.frames.forEach((f, i) => {
      if (m.seq + i < this.ear.next) return;
      this.ear.next = m.seq + i + 1;
      this.sound.play(f, m.seq + i);
    });
    this.ear.next ??= m.seq;
    this.ear.seq = Math.max(this.ear.seq, this.ear.next - 1);
    this.set('on');
  }
  sign(m) {
    if (m.k === 'rtc') this.direct.take(m);
    if (m.k === 'way') this.otherDirect = !!m.direct;
    if (m.k === 'mute') (this.otherMuted = !!m.on), this.onChange();
    if (m.k === 'bye') this.end('bye');
    if (m.k === 'off' && this.me === 'guest') this.off ||= Date.now(); // the teacher window is not there
    if (m.k === 'on' || m.k === 'in') (this.off = 0), (this.pace.way = []), this.hello(); // what left in between is lost
    if (m.k === 'in' && this.muted) this.line.send({ k: 'mute', on: true });
  }

  look() {
    if (this.state === 'end') return;
    const now = Date.now();
    if (!this.heardAt) {
      if (now - this.begun > RING) this.end('nobody');
      else if (this.off && now - this.off > 8000) this.end('bye');
      return;
    }
    const age = this.direct.good ? 0 : now - this.heardAt;
    if (age > LOST || (this.off && now - this.off > 12000)) return this.end('lost');
    if (age > GAP) this.set('gap');
    if (this.direct.good && this.state === 'gap') this.set('on');
    if (now - this.quietAt > 450) this.hello(); // also when the microphone gives nothing
    const { gaps } = this.sound.stats;
    if (gaps !== this.gapsWere) (this.gapsWere = gaps), this.gapList.push(now);
    this.gapList = this.gapList.filter((t) => now - t < 10000);
    const weak = !this.direct.good && (this.gapList.length > 2 || this.pace.stuck(now) || this.pace.rtt > 1400);
    if (weak !== this.weak) (this.weak = weak), this.onChange();
  }
  mute(on) {
    this.muted = on;
    this.sound.mute(on);
    this.line?.send({ k: 'mute', on });
    this.onChange();
  }
  hangUp() {
    this.line?.send({ k: 'bye' });
    this.end('me');
  }
  end(why) {
    if (this.state === 'end') return;
    this.state = 'end';
    this.why = why;
    clearInterval(this.beat);
    this.line?.end();
    this.direct?.close();
    this.sound.close();
    this.onChange();
  }
}
