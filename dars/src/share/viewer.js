// Yasin's phone: the computer screen of his brother, over the lesson. Two fingers make it bigger.
// A browser without the video decoder, or a line without sockets, gets still images instead.
import { CODEC, KEY, Parts, STILL } from './wire.js';
import { Line } from './line.js';
import { lineUrl } from '../link.js';
import { fa } from '../util.js';
import { look } from './look.js';

/** Opens and closes by itself. `link` is the PhoneFollower. */
export function watchScreen(link, root) {
  let open = null;
  link.on('screen', (on) => {
    if (on && !open) open = new Viewer(root, link.room, () => (open = null));
  });
}

const canVideo = () => globalThis.VideoDecoder?.isConfigSupported({ codec: CODEC }).then((s) => s.supported, () => false) ?? Promise.resolve(false);

export class Viewer {
  constructor(root, room, gone) {
    look();
    Object.assign(this, { room, gone, parts: new Parts(), id: crypto.randomUUID().slice(0, 8), n: 0, zoom: { k: 1, x: 0, y: 0 }, fingers: new Map() });
    this.box = document.createElement('div');
    this.box.className = 'screen';
    this.box.innerHTML = `<canvas></canvas><p role="status">صفحه‌ی کامپیوترِ احمدرضا داره میاد…</p>
      <div><button data-zoom="1.5" aria-label="بزرگ‌تر">+</button><button data-zoom="0.667" aria-label="کوچک‌تر">−</button><button data-full aria-label="تمام‌صفحه">⛶</button></div>`;
    root.parentElement.append(this.box);
    this.canvas = this.box.querySelector('canvas');
    this.g = this.canvas.getContext('2d', { alpha: false });
    this.touch();
    this.resize = () => this.place();
    this.wake = () => document.visibilityState === 'visible' && this.line?.wake();
    addEventListener('resize', this.resize);
    addEventListener('online', this.wake);
    document.addEventListener('visibilitychange', this.wake);
    this.ticker = setInterval(() => this.tick(), 500);
    this.begin();
  }

  async begin() {
    const can = (await canVideo()) ? 'vp9' : 'still';
    if (this.ended) return;
    this.line = new Line(lineUrl('/screen', `room=${this.room}&id=${this.id}&can=${can}`), {
      open: () => {
        this.live = true;
        this.polling = false;
        this.parts = new Parts();
        this.keyed = false;
      },
      message: (m) => this.take(m),
      close: () => {
        this.live = false;
        if (this.line.fails >= 2) this.poll();
      },
    });
  }

  take(m) {
    if (m.k === 'off') this.off ??= Date.now();
    if (m.k === 'on') this.off = null;
    if (!(m instanceof ArrayBuffer)) return;
    this.came = Date.now();
    const picture = this.parts.take(m);
    if (!picture) return;
    this.line.send({ k: 'ack', n: picture.n });
    this.show(picture);
  }

  show({ kind, n, w, h, bytes }) {
    this.n = n;
    this.off = null;
    if (kind === STILL) {
      createImageBitmap(new Blob([bytes])).then((image) => n >= (this.drawn ?? 0) && this.draw(image, w, h, n)).catch(() => {});
      return;
    }
    if (!this.keyed && kind !== KEY) return;
    try {
      if (!this.keyed || this.decoder?.state !== 'configured' || this.size !== `${w}x${h}`) {
        if (kind !== KEY) return this.again();
        if (this.decoder && this.decoder.state !== 'closed') this.decoder.close();
        this.decoder = new VideoDecoder({ output: (frame) => this.draw(frame, w, h, frame.timestamp), error: () => this.again() });
        this.decoder.configure({ codec: CODEC, optimizeForLatency: true });
        this.size = `${w}x${h}`;
        this.keyed = true;
      }
      this.decoder.decode(new EncodedVideoChunk({ type: kind === KEY ? 'key' : 'delta', timestamp: n, data: bytes }));
    } catch {
      this.again();
    }
  }
  again() {
    this.keyed = false;
    this.line.send({ k: 'need' });
  }

  draw(image, w, h, n) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      Object.assign(this.canvas, { width: w, height: h });
      this.place();
    }
    this.g.drawImage(image, 0, 0, w, h);
    image.close();
    this.drawn = n;
  }

  /** Sockets are blocked: ask for one image after the other. */
  async poll() {
    if (this.polling) return;
    this.polling = true;
    while (this.polling && !this.ended) {
      try {
        const answer = await fetch(`${lineUrl('/screen', `room=${this.room}&id=${this.id}&n=${this.n}`).replace(/^ws/, 'http')}`, { cache: 'no-store', signal: AbortSignal.timeout(40000) });
        if (!this.polling) return;
        this.came = Date.now();
        if (answer.status === 200) {
          const picture = new Parts().take(await answer.arrayBuffer());
          if (picture) this.show(picture);
        } else if (answer.status === 410) {
          this.off ??= Date.now();
          await new Promise((r) => setTimeout(r, 1500));
        } else if (answer.status !== 204) throw answer;
      } catch {
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  }

  tick() {
    if (this.off && Date.now() - this.off > 4000) return this.end();
    const word = this.box.querySelector('p');
    const share = this.parts.share;
    let text = '';
    if (this.off) text = 'احمدرضا داره دوباره وصل می‌شه…';
    else if (this.line && !this.live && Date.now() - (this.came ?? 0) > 6000) text = 'اینترنت قطع شد. خودم دوباره وصل می‌شم…';
    else if (this.drawn === undefined) text = share < 1 ? `داره میاد… ${fa(share * 100)}٪` : 'صفحه‌ی کامپیوترِ احمدرضا داره میاد…';
    else if (!this.told) {
      this.hint ??= Date.now();
      text = innerHeight > innerWidth ? 'گوشی رو بخوابون تا بزرگ‌تر شه. با دو انگشت هم می‌تونی بزرگش کنی.' : 'با دو انگشت بزرگش کن، یا دو بار بزن روش.';
      if (Date.now() - this.hint > 7000) this.told = true;
    }
    word.textContent = text;
    word.hidden = !text;
  }

  // ---- bigger and smaller ----
  place() {
    const { width: w, height: h } = this.canvas;
    const { clientWidth: W, clientHeight: H } = this.box;
    const z = this.zoom;
    const fit = Math.min(W / w, H / h);
    z.k = Math.min(Math.max(1, 2.5 / fit), Math.max(1, z.k));
    const k = fit * z.k;
    const keep = (at, full, room) => (full <= room ? (room - full) / 2 : Math.min(0, Math.max(room - full, at)));
    z.x = keep(z.x, w * k, W);
    z.y = keep(z.y, h * k, H);
    this.canvas.style.transform = `translate(${z.x}px,${z.y}px) scale(${k})`;
  }
  /** The point under the finger stays under the finger. */
  by(f, x, y) {
    const z = this.zoom;
    const fit = Math.min(this.box.clientWidth / this.canvas.width, this.box.clientHeight / this.canvas.height);
    const k = Math.min(Math.max(1, 2.5 / fit), Math.max(1, z.k * f));
    z.x = x - ((x - z.x) * k) / z.k;
    z.y = y - ((y - z.y) * k) / z.k;
    z.k = k;
    this.place();
  }
  touch() {
    const { box, fingers } = this;
    let tap = { at: 0 };
    const middle = () => {
      const p = [...fingers.values()];
      const [a, b = a] = p;
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
    };
    box.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      box.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size > 1) return void (tap.at = 0);
      if (e.timeStamp - tap.at < 320 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 30) {
        this.by(this.zoom.k > 1.2 ? 0.01 : 2.5, e.clientX, e.clientY);
        tap.at = 0;
      } else tap = { at: e.timeStamp, x: e.clientX, y: e.clientY };
    });
    box.addEventListener('pointermove', (e) => {
      if (!fingers.has(e.pointerId)) return;
      const a = middle();
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const b = middle();
      this.zoom.x += b.x - a.x;
      this.zoom.y += b.y - a.y;
      this.by(a.d > 20 && b.d > 20 ? b.d / a.d : 1, b.x, b.y);
    });
    for (const name of ['pointerup', 'pointercancel']) box.addEventListener(name, (e) => fingers.delete(e.pointerId));
    box.addEventListener('click', async (e) => {
      const b = e.target.closest('button');
      if (b?.dataset.zoom) this.by(+b.dataset.zoom, box.clientWidth / 2, box.clientHeight / 2);
      if (b && 'full' in b.dataset) {
        try {
          if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
          await screen.orientation.lock('landscape');
        } catch {} // an iPhone: he turns it himself
      }
    });
  }

  end() {
    this.ended = true;
    this.polling = false;
    clearInterval(this.ticker);
    this.line?.end();
    if (this.decoder && this.decoder.state !== 'closed') this.decoder.close();
    removeEventListener('resize', this.resize);
    removeEventListener('online', this.wake);
    document.removeEventListener('visibilitychange', this.wake);
    screen.orientation?.unlock?.();
    this.box.remove();
    this.gone();
  }
}
