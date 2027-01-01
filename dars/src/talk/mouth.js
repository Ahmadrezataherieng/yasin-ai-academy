// Records many short pieces in a row: he reads what is on the screen, the
// microphone notices by itself when he is done, and the next piece comes.
import { ear, listen } from '../media.js';

const WHY = { NotAllowedError: 'گوشی اجازه نداد. بالای صفحه «اجازه به میکروفون» رو بزن.', NotFoundError: 'میکروفونی پیدا نشد.', NotReadableError: 'میکروفون دستِ یه برنامه‌ی دیگه‌ست. زنگ رو روی یه گوشیِ دیگه بگیر.' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** From where to where somebody speaks, in seconds, or null. */
export function spoken(data, rate) {
  const n = Math.round(rate / 100);
  const loud = [];
  for (let i = 0; i + n <= data.length; i += n) {
    let sum = 0;
    for (let k = i; k < i + n; k++) sum += data[k] * data[k];
    loud.push(Math.sqrt(sum / n));
  }
  const top = Math.max(0, ...loud);
  if (top < 0.008) return null;
  const on = loud.map((x) => x > top * 0.09);
  // a click or a breath long before the word is not the word: the longest stretch counts
  const parts = [];
  on.forEach((x, i) => {
    if (!x || !(on[i + 1] || on[i - 1])) return;
    const part = parts.at(-1);
    if (part && i - part[1] < 45) part[1] = i;
    else parts.push([i, i]);
  });
  const [first, last] = parts.sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0] ?? [0, 0];
  if (last - first < 6) return null;
  return [Math.max(0, first / 100 - 0.04), Math.min(data.length / rate, last / 100 + 0.09)];
}

export class Mouth {
  phase = ''; // '' | 'ask' | 'on'
  slot = -1;
  level = 0;
  error = '';
  constructor(onChange) {
    this.onChange = onChange;
  }
  set(x) {
    Object.assign(this, x);
    this.onChange();
  }
  stop() {
    this.over = true;
  }
  /** next() names the next slot (-1 = done); got(slot, {blob, a, b}) takes each piece. */
  async session(next, got) {
    if (this.phase) return this.stop();
    this.over = false;
    this.set({ phase: 'ask', error: '', slot: next() });
    let stream;
    let error = '';
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Object.assign(new Error(), { name: 'NotFoundError' });
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      const ctx = ear();
      await ctx.resume?.();
      const ears = ctx.createAnalyser();
      ears.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(ears);
      const data = new Float32Array(1024);
      this.hear = () => {
        ears.getFloatTimeDomainData(data);
        return (this.level = Math.sqrt(data.reduce((a, x) => a + x * x, 0) / 1024));
      };
      this.set({ phase: 'on' });
      await wait(250);
      let floor = 1; // how loud the quiet room is
      for (let i = 0; i < 8; i++) (floor = Math.min(floor, this.hear())), await wait(30);
      const gate = Math.min(0.05, Math.max(0.012, floor * 2.6));
      while (!this.over) {
        const slot = next();
        if (slot < 0) break;
        this.set({ slot });
        const piece = await this.one(stream, gate);
        if (this.over && !piece) break;
        if (!piece) {
          error = 'چیزی نشنیدم. یه کم نزدیک‌تر بگو و دوباره بزن.';
          break;
        }
        got(slot, piece);
      }
    } catch (e) {
      error = WHY[e.name] ?? 'ضبط نشد. یه بار دیگه بزن.';
    }
    for (const track of stream?.getTracks() ?? []) track.stop();
    this.level = 0;
    this.set({ phase: '', slot: -1, error });
  }
  async one(stream, gate) {
    const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((x) => MediaRecorder.isTypeSupported(x));
    const rec = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 });
    const bits = [];
    rec.ondataavailable = (e) => e.data.size && bits.push(e.data);
    const end = new Promise((done) => (rec.onstop = done));
    rec.start();
    const from = performance.now();
    let loud = 0;
    let quiet = 0;
    let last = from;
    while (!this.over) {
      await wait(25);
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (this.hear() > gate) (loud += dt), (quiet = 0);
      else quiet += dt;
      if (loud > 110 && quiet > 480) break; // he is done
      if (loud > 3500 || now - from > 7000) break;
    }
    rec.stop();
    await end;
    if (loud <= 110) return null;
    const blob = new Blob(bits, { type: rec.mimeType || mimeType });
    const sound = await listen(blob, ear()).catch(() => null);
    const cut = sound && spoken(sound.getChannelData(0), sound.sampleRate);
    return cut && { blob, a: cut[0], b: Math.min(cut[1], cut[0] + 4) };
  }
}
