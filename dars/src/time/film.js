// The film around the 3D pictures: title, year, captions, the end, the look
// and the sound. Drawn the same way on the screen and into the saved file.
import { PLACES } from './state.js';
import { FILM_SECONDS } from './stage.js';
import { PLACE } from './words.js';
import { fa } from '../util.js';

/** The look of each style, as a filter for the 3D picture. */
export const LOOKS = ['contrast(1.06) saturate(1.05)', 'saturate(1.35) contrast(1.1)', 'grayscale(1) sepia(.38) contrast(1.22)'];

const clamp = (x) => Math.max(0, Math.min(1, x));
const during = (t, from, to, soft = 0.5) => clamp((t - from) / soft) * clamp((to - t) / soft);

/** Everything on top of the picture. t = seconds of the film. */
export function drawOver(ctx, w, h, { t, part, year, white, time }) {
  const u = Math.min(w / 100, h / 56, w / 60);
  const old = time.pr.style === 2;
  ctx.clearRect(0, 0, w, h);
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const say = (text, x, y, size, color, alpha) => {
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.font = `400 ${size * u}px Lalezar, Vazirmatn`;
    ctx.shadowColor = '#000c';
    ctx.shadowBlur = 1.6 * u;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  };
  if (white > 0) {
    ctx.fillStyle = `rgba(255, 248, 230, ${clamp(white)})`;
    ctx.fillRect(0, 0, w, h);
  }
  const shade = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  shade.addColorStop(0, '#0000');
  shade.addColorStop(1, old ? '#000d' : '#0008');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
  if (old) {
    const tick = Math.floor(t * 14);
    const rnd = (n) => Math.abs(Math.sin(tick * 91.7 + n * 47.3) * 9973) % 1;
    ctx.fillStyle = `rgba(0, 0, 0, ${rnd(1) * 0.13})`;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff5';
    if (rnd(2) > 0.4) ctx.fillRect(rnd(3) * w, 0, 0.12 * u, h);
    for (let i = 0; i < 5; i++) ctx.fillRect(rnd(5 + i) * w, rnd(15 + i) * h, 0.3 * u, 0.2 * u);
  }
  const bar = h * 0.085;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, bar);
  ctx.fillRect(0, h - bar, w, bar);

  const wide = w > h;
  // a soft shadow behind the words
  const words = Math.max(during(t, 0.5, 3.5), during(t, 6.6, 12.5));
  if (words) {
    const g = ctx.createLinearGradient(0, h * 0.5, 0, h);
    g.addColorStop(0, '#0000');
    g.addColorStop(1, `rgba(3, 14, 14, ${0.85 * words})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h - bar);
  }
  say(`ماشین زمانِ ${time.name || 'یاسین'}`, w / 2, h * 0.82, 8, '#ffc04d', during(t, 0.5, 3.5));
  if (part === 'tunnel') {
    say(fa(Math.round(year / 10) * 10), w / 2, h * 0.75, 10, '#fff6e4', during(t, 6.6, 12.5));
    say('سال پیش', w / 2, h * 0.75 + 7 * u, 3.6, '#ffc04d', during(t, 6.6, 12.5));
  }
  const place = PLACE[PLACES[time.pr.where ?? 0]];
  say(`${place.fa}، ${place.ago} سال پیش`, w / 2, bar + (wide ? 5 : 7) * u, wide ? 5 : 4.6, '#fff6e4', during(t, 13.6, 18.5));
  const night = clamp((t - 22.6) / 1.1);
  if (night) {
    ctx.fillStyle = `rgba(4, 12, 12, ${night})`;
    ctx.fillRect(0, 0, w, h);
    const a = during(t, 23.3, FILM_SECONDS + 1);
    say('پایان', w / 2, h * 0.42, 10, '#ffc04d', a);
    say('کارگردان: یاسین', w / 2, h * 0.42 + 9 * u, 3.8, '#fff6e4', a);
  }
}

/** Hiss for wind and rockets. */
function noise(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Small orchestra: every sound is computed, no files. Returns a node; disconnect it to stop. */
function orchestra(ctx, out, t0) {
  const bus = ctx.createGain();
  bus.gain.value = 1.8;
  const squeeze = ctx.createDynamicsCompressor();
  bus.connect(squeeze).connect(out);
  const hiss = noise(ctx);
  const note = (at, freq, long, { type = 'triangle', gain = 0.1, to = freq, attack = 0.02 } = {}) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0 + at);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t0 + at + long);
    g.gain.setValueAtTime(0.0001, t0 + at);
    g.gain.exponentialRampToValueAtTime(gain, t0 + at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + long);
    o.connect(g).connect(bus);
    o.start(t0 + at);
    o.stop(t0 + at + long + 0.05);
  };
  const wind = (at, long, from, to, gain, swell = 0.4) => {
    const s = ctx.createBufferSource();
    s.buffer = hiss;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(from, t0 + at);
    f.frequency.exponentialRampToValueAtTime(to, t0 + at + long);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0 + at);
    g.gain.exponentialRampToValueAtTime(gain, t0 + at + long * swell);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + long);
    s.connect(f).connect(g).connect(bus);
    s.start(t0 + at);
    s.stop(t0 + at + long + 0.05);
  };
  const lift = (at, long) => {
    note(at, 55, long, { type: 'sawtooth', to: 260, gain: 0.07, attack: long * 0.8 });
    note(at, 110, long, { to: 880, gain: 0.05, attack: long * 0.8 });
    wind(at, long, 180, 2600, 0.16, 0.9);
  };
  const tunnel = (at, long) => {
    wind(at, long, 2400, 500, 0.22, 0.1);
    for (let i = 0, x = 0; x < long - 0.3; i++, x += Math.max(0.09, 0.42 - i * 0.022)) note(at + x, i % 2 ? 1500 : 1900, 0.05, { type: 'square', gain: 0.02, attack: 0.003 });
    note(at, 82, long, { type: 'sawtooth', gain: 0.035, attack: 0.5 });
  };
  const thud = (at) => {
    note(at, 130, 0.7, { type: 'sine', to: 34, gain: 0.3, attack: 0.01 });
    wind(at, 1.1, 900, 120, 0.3, 0.05);
  };
  return { bus, note, wind, lift, tunnel, thud };
}

export function flightSound(ctx, out, back) {
  const o = orchestra(ctx, out, ctx.currentTime + 0.03);
  if (back) {
    o.lift(0, 0.95);
    o.tunnel(0.9, 2);
    o.thud(3.25);
  } else {
    o.lift(0, 1.75);
    o.tunnel(1.7, 5.6);
    o.thud(7.8);
  }
  return o.bus;
}

/** Music for the 26 seconds. It has to fit the cuts in TimeStage.runFilm. */
export function filmSound(ctx, out, t0) {
  const o = orchestra(ctx, out, t0);
  const hum = [146.8, 174.6, 220];
  hum.forEach((f, i) => o.note(0, f, 4.4, { gain: 0.045, attack: 1.2 + i * 0.3 }));
  [587.3, 698.5, 880, 1174.7].forEach((f, i) => o.note(0.6 + i * 0.55, f, 1.3, { gain: 0.05 }));
  o.lift(3.6, 2.85);
  o.tunnel(6.4, 6);
  o.thud(12.65);
  // a small tune in D, played like on strings
  const tune = [[0, 293.7], [0.45, 349.2], [0.9, 440], [1.8, 392], [2.25, 349.2], [2.7, 392], [3.6, 440], [4.05, 523.3], [4.5, 587.3], [5.4, 523.3], [5.85, 440], [6.3, 392], [7.2, 349.2], [7.65, 329.6], [8.1, 293.7]];
  for (const [at, f] of tune) {
    o.note(13.8 + at, f, 1.1, { gain: 0.11, attack: 0.008 });
    o.note(13.8 + at, f * 2, 0.6, { type: 'sine', gain: 0.03, attack: 0.005 });
  }
  [[0, 146.8], [1.8, 130.8], [3.6, 174.6], [5.4, 130.8], [7.2, 146.8]].forEach(([at, f]) => {
    o.note(13.8 + at, f, 1.9, { gain: 0.09 });
    o.note(13.8 + at + 0.9, f * 1.5, 0.9, { gain: 0.045 });
  });
  [146.8, 293.7, 440, 587.3].forEach((f, i) => o.note(23.2 + i * 0.09, f, 2.7, { gain: 0.08 }));
  return o.bus;
}

/** Puts picture, look, words and sound together into one video file. */
export class Recorder {
  constructor(time, audio) {
    this.canvas = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 });
    this.over = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 });
    this.ctx = this.canvas.getContext('2d');
    this.look = LOOKS[time.pr.style ?? 0];
    const stream = this.canvas.captureStream(30);
    for (const track of audio?.getAudioTracks() ?? []) stream.addTrack(track);
    const mimeType = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x));
    this.rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 7e6 });
    this.type = mimeType.includes('mp4') ? 'mp4' : 'webm';
    this.bits = [];
    this.rec.ondataavailable = (e) => e.data.size && this.bits.push(e.data);
    this.rec.start(1000);
  }
  /** Call right after the stage has drawn. */
  frame(source, info) {
    compose(this.ctx, this.over, source, this.look, info);
  }
  stop() {
    return new Promise((done) => {
      this.rec.onstop = () => done({ blob: new Blob(this.bits, { type: `video/${this.type}` }), type: this.type });
      this.rec.stop();
    });
  }
}

export function compose(ctx, over, source, look, info) {
  const { width: w, height: h } = ctx.canvas;
  const k = Math.max(w / source.width, h / source.height);
  ctx.filter = look;
  ctx.drawImage(source, (w - source.width * k) / 2, (h - source.height * k) / 2, source.width * k, source.height * k);
  ctx.filter = 'none';
  drawOver(over.getContext('2d'), w, h, info);
  ctx.drawImage(over, 0, 0);
}
