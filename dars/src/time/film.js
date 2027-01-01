// The film: moving camera over the five pictures, titles, captions, music and
// the voice. Everything depends only on the second, so the screen, the phone
// and the saved file show the same.
import { READY, planOf, lengthOf } from './state.js';
import { SCENE, SAMPLE_TITLE } from './words.js';
import { drawScene } from './scenes.js';
import { fa } from '../util.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
const during = (t, from, to, soft = 0.5) => clamp((t - from) / soft) * clamp((to - t) / soft);
const ease = (x) => x * x * (3 - 2 * x);

// ---- the paper scenes, on a canvas of their own so that weak devices keep up ----
const papers = [];
/** Scene i at second t as an image. A slow device gets fewer new drawings, never a stutter. */
export function paper(i, t, pan = 0) {
  const p = (papers[i] ??= { canvas: Object.assign(document.createElement('canvas'), { width: 1120, height: 630 }), next: 0 });
  const now = performance.now();
  if (now >= p.next || paper.exact) {
    drawScene(p.canvas.getContext('2d'), i, t, { x: 0, y: 0, w: 1120, h: 630 }, pan);
    p.canvas.getContext('2d').getImageData(0, 0, 1, 1); // wait for it, to know what it costs
    const cost = performance.now() - now;
    p.next = performance.now() + (cost < 14 ? 0 : Math.min(1200, cost * 4));
  }
  return p.canvas;
}
const stills = [];
/** A small quiet copy for the film strip. */
export function still(i) {
  if (!stills[i]) {
    stills[i] = Object.assign(document.createElement('canvas'), { width: 640, height: 360 });
    drawScene(stills[i].getContext('2d'), i, 2.3, { x: 0, y: 0, w: 640, h: 360 });
  }
  return stills[i];
}

/** Fills the box with a picture. z = zoom, (px, py) = where the camera looks, -1 to 1. */
export function cover(g, image, { x, y, w, h }, z = 1, px = 0, py = 0, turn = 0) {
  const [iw, ih] = [image.videoWidth || image.width, image.videoHeight || image.height];
  if (!iw) return;
  const k = Math.max(w / iw, h / ih) * z;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.translate(x + w / 2, y + h / 2);
  if (turn) g.rotate(turn);
  g.drawImage(image, (-iw * k) / 2 - (px * (iw * k - w)) / 2, (-ih * k) / 2 - (py * (ih * k - h)) / 2, iw * k, ih * k);
  g.restore();
}

// every scene has its own camera: [zoom from, to, x from, to, y from, to]
const CAMERA = [[1.02, 1.2, 0, 0.1, 0, 0.1], [1.34, 1.1, 0, 0, 0, 0], [1.24, 1.14, 0.85, -0.5, -0.4, 0], [1.08, 1.3, -0.3, 0.25, -0.1, -0.25], [1.3, 1.04, 0.2, 0, 0.1, 0]];

function picture(g, box, i, t, long, { pic, image }) {
  if (pic === READY || !image) return cover(g, paper(i, t, -0.8 + (1.6 * t) / long), box, 1.06);
  const q = ease(clamp(t / long));
  const c = CAMERA[i];
  const at = (k) => c[k] + (c[k + 1] - c[k]) * q;
  const shake = i === 1 ? 0.006 * Math.sin(t * 23) + 0.008 * Math.sin(t * 9) : 0;
  if (image.videoWidth) {
    if (Math.abs(image.currentTime - (t % (image.duration || 1e9))) > 0.35) image.currentTime = t % (image.duration || 1e9);
    if (image.paused) image.play().catch(() => {});
    return cover(g, image, box);
  }
  cover(g, image, box, at(0) + Math.abs(shake) * 3, at(2), at(4), shake);
  // light in the air, so that a still picture breathes
  const { x, y, w, h } = box;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (let k = 0; k < (i === 1 ? 46 : 26); k++) {
    const [a, b, s] = [((k * 73.13) % 17) / 17, ((k * 41.7) % 13) / 13, 0.4 + ((k * 7) % 5) / 5];
    if (i === 1) { // streaks out of the middle of the tunnel
      const r = ((b + t * (0.5 + s * 0.4)) % 1) ** 2 * w * 0.7;
      const d = a * 6.283 + k;
      g.strokeStyle = `rgba(255, 240, 200, ${0.5 * Math.min(1, r / (w * 0.3))})`;
      g.lineWidth = (w / 900) * (1 + (r / w) * 5);
      g.beginPath();
      g.moveTo(x + w / 2 + r * Math.cos(d), y + h / 2 + r * 0.7 * Math.sin(d));
      g.lineTo(x + w / 2 + r * 1.14 * Math.cos(d), y + h / 2 + r * 0.8 * Math.sin(d));
      g.stroke();
      continue;
    }
    g.fillStyle = `rgba(255, 226, 160, ${0.32 * s * (0.5 + 0.5 * Math.sin(t * 1.4 + k))})`;
    g.beginPath();
    g.arc(x + (a + 0.02 * Math.sin(t * 0.5 + k)) * w, y + ((b - t * 0.02 * s + 2) % 1) * h, (w / 560) * s * 1.6, 0, 7);
    g.fill();
  }
  const sweep = g.createLinearGradient(x + w * (q * 2 - 0.7), y, x + w * (q * 2 - 0.1), y + h);
  sweep.addColorStop(0, '#ffdf9000');
  sweep.addColorStop(0.5, '#ffdf9026');
  sweep.addColorStop(1, '#ffdf9000');
  g.fillStyle = sweep;
  g.fillRect(x, y, w, h);
  g.restore();
}

function rows(g, words, width) {
  const out = [''];
  for (const word of words.split(' ')) {
    const longer = out.at(-1) ? `${out.at(-1)} ${word}` : word;
    if (g.measureText(longer).width > width && out.at(-1)) out.push(word);
    else out[out.length - 1] = longer;
  }
  return out;
}

const WHITE = [true, true, false, true]; // the cut after scene 1, 2 and 4 is a flash: the machine jumps

/** One moment of the film. images[i] = the loaded picture of scene i, if it has one of its own. */
export function drawFilm(g, w, h, T, { time, images }) {
  const plan = planOf(time);
  const sample = !!time.sample;
  const all = { x: 0, y: 0, w, h };
  const u = Math.min(w / 100, h / 56);
  const say = (words, y, size, color, alpha, font = 'Lalezar') => {
    if (alpha <= 0) return;
    g.save();
    g.globalAlpha = alpha;
    g.direction = 'rtl';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `${font === 'Lalezar' ? 400 : 700} ${size * u}px ${font}, Vazirmatn`;
    g.shadowColor = '#000d';
    g.shadowBlur = 1.5 * u;
    g.fillStyle = color;
    const long = g.measureText(words).width; // up to a third too long: smaller letters, not a second line
    if (long > w * 0.86 && long < w * 1.25) g.font = `${font === 'Lalezar' ? 400 : 700} ${(size * u * w * 0.85) / long}px ${font}, Vazirmatn`;
    const list = rows(g, words, w * 0.86);
    list.forEach((r, k) => g.fillText(r, w / 2, y + (k - (list.length - 1) / 2) * size * u * 1.35));
    g.restore();
  };
  g.fillStyle = '#050b10';
  g.fillRect(0, 0, w, h);
  const part = plan.find((p) => T < p.to) ?? plan.at(-1);
  const pic = (i) => ({ pic: sample ? READY : time.shots[i].pic ?? READY, image: sample ? null : images[i] });
  const title = sample ? SAMPLE_TITLE : time.title || 'ماشینِ زمانِ یاسین';

  if (part.kind === 'title') {
    const t = T;
    g.save();
    g.globalAlpha = clamp(t / 1.2) * 0.5;
    picture(g, all, 0, t * 0.5, 12, pic(0));
    g.restore();
    const dark = g.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, w * 0.62);
    dark.addColorStop(0, '#050b1066');
    dark.addColorStop(1, '#050b10f5');
    g.fillStyle = dark;
    g.fillRect(0, 0, w, h);
    say(title, h * 0.46, 10.5 + 0.5 * ease(clamp(t / 3.8)), '#ffc04d', during(t, 0.35, 3.7, 0.7));
    say(sample ? 'فیلمِ نمونه' : 'فیلمی از یاسین', h * 0.46 + 10 * u, 3.8, '#fff6e4', during(t, 1.1, 3.7, 0.7));
  } else if (part.kind === 'shot') {
    const { i } = part;
    const t = T - part.from;
    const long = part.to - part.from;
    picture(g, all, i, t, long + 0.5, pic(i));
    if (i > 0 && !WHITE[i - 1] && t < 0.6) { // soft cut
      g.save();
      g.globalAlpha = 1 - t / 0.6;
      const before = plan[plan.indexOf(part) - 1];
      const l = before.to - before.from;
      picture(g, all, i - 1, l + t, l + 0.5, pic(i - 1));
      g.restore();
    }
    const shade = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.58);
    shade.addColorStop(0, '#0000');
    shade.addColorStop(1, '#0009');
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
    const words = sample ? SCENE[i].told : time.shots[i].w;
    if (words) {
      const a = during(t, 0.5, long - 0.15, 0.45);
      const f = g.createLinearGradient(0, h * 0.62, 0, h);
      f.addColorStop(0, '#0000');
      f.addColorStop(1, `rgba(3, 8, 14, ${0.82 * a})`);
      g.fillStyle = f;
      g.fillRect(0, h * 0.62, w, h * 0.38);
      say(words, h * 0.845, w > h ? 3.9 : 5.2, '#fff6e4', a, 'Vazirmatn');
    }
    const flash = i < 4 && WHITE[i] ? clamp((t - long + 0.45) / 0.45) : 0;
    const after = i > 0 && WHITE[i - 1] ? clamp(1 - t / 0.9) : i === 0 ? 0 : 0;
    const white = Math.max(flash, after) ** 1.5;
    if (white > 0) {
      g.fillStyle = `rgba(255, 248, 230, ${white})`;
      g.fillRect(0, 0, w, h);
    }
    if (i === 0 && t < 0.5) {
      g.fillStyle = `rgba(5, 11, 16, ${1 - t / 0.5})`;
      g.fillRect(0, 0, w, h);
    }
  } else {
    const t = T - part.from;
    g.save();
    g.globalAlpha = 0.5 - 0.3 * clamp(t / 2);
    picture(g, all, 4, 5 + t, 12, pic(4));
    g.restore();
    say('پایان', h * 0.3, 11, '#ffc04d', clamp((t - 0.2) / 0.6));
    if (sample) {
      say('نوبتِ توئه!', h * 0.3 + 12 * u, 5.4, '#fff6e4', clamp((t - 1) / 0.6));
      say('این نمونه رو Claude با کد کشیده', h * 0.3 + 20 * u, 2.7, '#a9cfca', clamp((t - 1.8) / 0.6), 'Vazirmatn');
    } else {
      say('نویسنده و کارگردان: یاسین', h * 0.3 + 12 * u, 5, '#fff6e4', clamp((t - 0.9) / 0.6));
      const credit = [time.shots.some((s) => s.vo) && 'قصه با صدای خودِ کارگردان', time.shots.some((s) => s.pic && s.pic !== READY) && 'تصویرها: یاسین گفت، هوش مصنوعی کشید'].filter(Boolean).join('   •   ');
      if (credit) say(credit, h * 0.3 + 19.5 * u, 2.8, '#a9cfca', clamp((t - 1.6) / 0.6), 'Vazirmatn');
      if (time.star) say(`${'★'.repeat(time.star)}${'☆'.repeat(5 - time.star)}`, h * 0.3 + 27 * u, 4.6, '#ffc04d', clamp((t - 2.2) / 0.6), 'Vazirmatn');
    }
  }
  const bar = h * (w > h ? 0.055 : 0.03);
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, bar);
  g.fillRect(0, h - bar, w, bar);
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

/** Music and noises for the whole film, and the voice on top. Returns a node; disconnect it to stop. */
export function filmSound(ctx, out, t0, time, tracks = []) {
  const o = orchestra(ctx, out, t0);
  const plan = planOf(time);
  const full = 1.8;
  const low = 0.55;
  o.bus.gain.setValueAtTime(full, t0);
  const all = ctx.createGain(); // voice and music stop together
  o.bus.disconnect();
  const squeeze = ctx.createDynamicsCompressor();
  o.bus.connect(squeeze).connect(all);
  all.connect(out);
  const TUNES = { 0: [0, 3, 7, 10, 7, 3], 2: [0, 3, 7, 5, 3, 5, 7, 10, 12], 3: [7, 8, 7, 5, 8, 7, 3], 4: [0, 4, 7, 12, 11, 7, 12] };
  for (const p of plan) {
    const long = p.to - p.from;
    if (p.kind === 'title') {
      [146.8, 220, 293.7].forEach((f, i) => o.note(p.from, f, long + 0.8, { gain: 0.05, attack: 0.9 + i * 0.3 }));
      [587.3, 698.5, 880, 1174.7].forEach((f, i) => o.note(0.7 + i * 0.5, f, 1.4, { gain: 0.05 }));
      continue;
    }
    if (p.kind === 'end') {
      [146.8, 220, 293.7, 370, 440, 587.3].forEach((f, i) => o.note(p.from + 0.1 + i * 0.1, f, 4.4, { gain: 0.07 }));
      continue;
    }
    if (p.i === 1) o.tunnel(p.from - 0.1, long);
    else {
      const root = [146.8, 0, 146.8, 138.6, 146.8][p.i];
      const beat = p.i === 2 ? 0.3 : p.i === 3 ? 0.26 : 0.5;
      const tune = TUNES[p.i];
      for (let k = 0, x = 0.25; x < long - 0.5; k++, x += beat) {
        const f = root * 2 * 2 ** (tune[k % tune.length] / 12);
        o.note(p.from + x, f, beat * 2.6, { gain: 0.07, attack: 0.008 });
        if (k % 2 === 0) o.note(p.from + x, f * 2, beat, { type: 'sine', gain: 0.02, attack: 0.005 });
        if (k % 4 === 0) o.note(p.from + x, root, beat * 4, { gain: 0.07 });
        if (p.i === 2 || p.i === 3) o.note(p.from + x, k % 4 === 0 ? 92 : 140, 0.14, { type: 'sine', to: 48, gain: k % 2 ? 0.05 : 0.13, attack: 0.004 }); // a frame drum
      }
    }
    if (p.i === 0) o.lift(p.to - 1.7, 1.75);
    if (p.i === 2 || p.i === 4) o.thud(p.from);
    if (p.i === 3) o.wind(p.to - 0.9, 0.9, 200, 2400, 0.14, 0.9);
    const voice = tracks[p.i];
    if (voice) {
      const s = ctx.createBufferSource();
      s.buffer = voice;
      const g = ctx.createGain();
      let peak = 0.02;
      const data = voice.getChannelData(0);
      for (let k = 0; k < data.length; k += 7) peak = Math.max(peak, Math.abs(data[k]));
      g.gain.value = Math.min(7, 0.85 / peak);
      s.connect(g).connect(all);
      s.start(t0 + p.from + 0.5);
      o.bus.gain.setTargetAtTime(low, t0 + p.from + 0.25, 0.12);
      o.bus.gain.setTargetAtTime(full, t0 + p.from + 0.6 + voice.duration, 0.3);
    }
  }
  return all;
}

/** Puts picture, words and sound together into one video file while the film is running. */
export class Recorder {
  constructor(audio) {
    this.canvas = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 });
    this.ctx = this.canvas.getContext('2d');
    const stream = this.canvas.captureStream(30);
    for (const track of audio?.getAudioTracks() ?? []) stream.addTrack(track);
    const mimeType = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x));
    this.rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 7e6 });
    this.type = mimeType.includes('mp4') ? 'mp4' : 'webm';
    this.bits = [];
    this.rec.ondataavailable = (e) => e.data.size && this.bits.push(e.data);
    this.rec.start(1000);
  }
  frame(T, info) {
    drawFilm(this.ctx, 1280, 720, T, info);
  }
  stop() {
    return new Promise((done) => {
      this.rec.onstop = () => done({ blob: new Blob(this.bits, { type: `video/${this.type}` }), type: this.type });
      this.rec.stop();
    });
  }
}
export { lengthOf, planOf };
