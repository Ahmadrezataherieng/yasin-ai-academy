// The microphone for push to talk. It is open only while somebody speaks.
const LONGEST = 90; // seconds
const TAIL = 250; // ms that are still recorded after the button, or the last word is cut

const inApp = () => /; wv\)|\bFBA[NV]\b|Instagram|Telegram|Rubika/i.test(navigator.userAgent);
export function why(e) {
  if (inApp()) return 'این صفحه توی یه برنامه‌ی دیگه باز شده و میکروفون نداره. لینک رو کپی کن و توی کروم یا سافاری باز کن.';
  if (e.name === 'NotAllowedError' || e.name === 'SecurityError') return 'اجازه‌ی میکروفون بسته‌ست. کنار آدرسِ بالای صفحه بزن، «میکروفون» رو اجازه بده و دوباره بزن.';
  if (e.name === 'NotReadableError' || e.name === 'AbortError') return 'میکروفون الان دستِ یه برنامه‌ی دیگه‌ست. اول تماسِ روبیکا رو قطع کن و دوباره بزن.';
  if (e.name === 'NotFoundError') return 'میکروفونی پیدا نشد.';
  return 'ضبط شروع نشد. یه بار دیگه بزن.';
}
/** iPhones play loud and also with the silent switch on only when the page says what it does. */
let held = null;
export const session = (type) => {
  try {
    navigator.audioSession.type = held ?? type;
  } catch {}
};
/** During a live call (see live/) nothing else may change it. */
export const hold = (type) => {
  held = type;
  session('playback');
};

export class Mic {
  level = 0; // 0 to 1, for the picture
  peak = 0; // the loudest so far: 0 means that another program holds the microphone
  /** `onBytes` gets the sound while it is being recorded. `webm`: can the other side play it? */
  async open({ ctx, rate, webm = true }) {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Object.assign(new Error(), { name: inApp() ? 'NotAllowedError' : 'NotFoundError' });
    session('play-and-record');
    // No echo canceller: nothing plays meanwhile, and it makes voices thin. The other two only take away hiss and bring up a quiet voice.
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true, channelCount: 1, sampleRate: 48000 } });
    const opus = ['audio/webm;codecs=opus', 'audio/webm'];
    const aac = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4'];
    this.type = [...(webm ? [...opus, ...aac] : [...aac, ...opus]), 'audio/ogg;codecs=opus'].find((x) => MediaRecorder.isTypeSupported(x)) ?? '';
    this.rec = new MediaRecorder(this.stream, { ...(this.type && { mimeType: this.type }), audioBitsPerSecond: rate });
    this.type = this.rec.mimeType || this.type;
    this.ear = ctx.createMediaStreamSource(this.stream);
    const meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    this.ear.connect(meter);
    const wave = new Float32Array(meter.fftSize);
    this.beat = setInterval(() => {
      meter.getFloatTimeDomainData(wave);
      const top = wave.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
      this.peak = Math.max(this.peak, top);
      this.level = Math.max(top, this.level * 0.7);
    }, 60);
  }
  /** Records until stop() or the longest time. Resolves when all bytes are out. */
  async record(onBytes) {
    const { rec } = this;
    let chain = Promise.resolve();
    rec.ondataavailable = (e) => {
      if (e.data.size) chain = chain.then(async () => onBytes(new Uint8Array(await e.data.arrayBuffer())));
    };
    const end = new Promise((done) => (rec.onstop = done));
    rec.start(500);
    this.from = performance.now();
    const limit = setTimeout(() => this.stop(0), LONGEST * 1000);
    await end;
    clearTimeout(limit);
    await chain;
  }
  get seconds() {
    return this.from ? (performance.now() - this.from) / 1000 : 0;
  }
  get left() {
    return LONGEST - this.seconds;
  }
  stop(tail = TAIL) {
    setTimeout(() => this.rec?.state === 'recording' && this.rec.stop(), tail);
  }
  close() {
    clearInterval(this.beat);
    this.ear?.disconnect();
    for (const t of this.stream?.getTracks() ?? []) t.stop();
    session('playback');
  }
}
