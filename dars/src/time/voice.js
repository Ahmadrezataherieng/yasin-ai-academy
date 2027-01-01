// Records one voice, with a count-down and a stop after 15 seconds.
import { MAX_VOICE } from './state.js';
import { ear, listen } from '../media.js';

const WHY = { NotAllowedError: 'گوشی اجازه نداد. بالای صفحه «اجازه به میکروفون» رو بزن.', NotFoundError: 'میکروفونی پیدا نشد.', NotReadableError: 'میکروفون دستِ یه برنامه‌ی دیگه‌ست. زنگ رو روی یه گوشیِ دیگه بگیر.' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export class Voice {
  phase = ''; // '' | 'ask' | '3' '2' '1' | 'on'
  error = '';
  constructor(onChange) {
    this.onChange = onChange;
  }
  set(phase, error = '') {
    Object.assign(this, { phase, error });
    this.onChange();
  }
  /** Resolves with {blob, d}, or null. */
  async record() {
    if (this.phase) return this.stop(), null;
    this.set('ask');
    let stream;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Object.assign(new Error(), { name: 'NotFoundError' });
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      for (const n of ['3', '2', '1']) {
        this.set(n);
        await wait(650);
        if (this.phase !== n) throw Object.assign(new Error(), { name: 'stop' });
      }
      const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((x) => MediaRecorder.isTypeSupported(x));
      this.rec = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 });
      const bits = [];
      this.rec.ondataavailable = (e) => e.data.size && bits.push(e.data);
      const end = new Promise((done) => (this.rec.onstop = done));
      this.rec.start();
      this.from = performance.now();
      this.set('on');
      const limit = setTimeout(() => this.stop(), MAX_VOICE * 1000);
      await end;
      clearTimeout(limit);
      const blob = new Blob(bits, { type: this.rec.mimeType || mimeType });
      const sound = await listen(blob, ear());
      const data = sound.getChannelData(0);
      let peak = 0;
      for (let i = 0; i < data.length; i += 5) peak = Math.max(peak, Math.abs(data[i]));
      if (sound.duration < 0.6 || peak < 0.012) return this.set('', 'هیچ صدایی نیومد. اگه با همین گوشی زنگ زدی، صدا رو از یه گوشیِ دیگه ضبط کن.'), null;
      this.set('');
      return { blob, d: sound.duration };
    } catch (e) {
      this.set('', e.name === 'stop' ? '' : WHY[e.name] ?? 'ضبط نشد. یه بار دیگه بزن.');
      return null;
    } finally {
      for (const track of stream?.getTracks() ?? []) track.stop();
      this.rec = null;
    }
  }
  stop() {
    if (this.rec?.state === 'recording') this.rec.stop();
    else if (/^[321]$/.test(this.phase)) this.phase = 'no';
  }
}
