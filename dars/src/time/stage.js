// The cutting room: one big picture in the projector's light and a strip of
// film under it that fills up, scene by scene. During the film it is the cinema.
import { READY, SHOTS, TIME_SCREENS, lengthOf, planOf } from './state.js';
import { cover, drawFilm, paper, still } from './film.js';
import { listen, videoOf } from '../media.js';
import { fa } from '../util.js';

/** Loads what the state only names. */
export class Pictures {
  constructor(link, ready) {
    Object.assign(this, { link, ready, all: new Map() });
  }
  get(id) {
    if (!id || id === READY) return null;
    let x = this.all.get(id);
    if (!x) {
      this.all.set(id, (x = { at: 0 }));
      this.link.media(id).then(async (blob) => {
        if (!blob) return void (x.lost = true);
        if (blob.type.startsWith('image/')) x.image = await createImageBitmap(blob);
        else if (blob.type.startsWith('video/')) x.image = await videoOf(blob);
        else x.voice = await listen(blob);
        x.at = performance.now();
        this.ready();
      }).catch((e) => ((x.lost = true), console.warn('media', e)));
    }
    return x;
  }
  image(id) {
    return this.get(id)?.image ?? null;
  }
  voice(id) {
    return this.get(id)?.voice ?? null;
  }
}

const noise = () => {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 36 });
  const g = c.getContext('2d');
  return () => {
    const d = g.createImageData(64, 36);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random();
      d.data.set([40 + v * 190, 70 + Math.random() * 130, 80 + Math.random() * 120, 255], i);
    }
    g.putImageData(d, 0, 0);
    return c;
  };
};

export class FilmStage {
  key = { castShadow: false };
  film = null;
  clock = 0;
  constructor(canvas, { small = false, calm = false, pictures, onChange = () => {} } = {}) {
    Object.assign(this, { canvas, small, calm, pictures, onChange, g: canvas.getContext('2d'), ratio: small ? 1 : Math.min(devicePixelRatio || 1, 2), snow: noise(), tiny: Object.assign(document.createElement('canvas'), { width: 8, height: 8 }) });
  }
  dispose() {
    this.gone = true;
  }

  resize(region) {
    this.region = region ?? this.region;
    const { clientWidth: w, clientHeight: h } = this.canvas;
    Object.assign(this.canvas, { width: Math.round(w * this.ratio), height: Math.round(h * this.ratio) });
    Object.assign(this, { w, h });
  }

  show(state) {
    const { t } = state;
    this.screen = TIME_SCREENS[state.s];
    for (const s of t.shots) this.pictures.get(s.pic), this.pictures.get(s.vo);
    this.pictures.get(t.cast);
    const started = this.t && t.film !== this.t.film && t.film > 0;
    this.t = t;
    if (started) this.film = t.sample === null ? null : { t: 0, no: t.film, time: t, long: lengthOf(planOf(t)) };
    if (this.film && t.film !== this.film.no) this.film = null;
    const pic = this.now();
    if (pic !== this.last) {
      this.last = pic;
      this.fresh = this.clock;
    }
  }

  /** The picture in the big frame. */
  now() {
    const { t, screen } = this;
    return screen === 'cast' || screen === 'mind' ? t.cast : screen === 'show' ? t.shots[2].pic ?? t.shots.find((s) => s.pic)?.pic ?? null : t.shots[t.i].pic;
  }

  info() {
    const { time } = this.film;
    return { time, images: time.shots.map((s) => this.pictures.image(s.pic)) };
  }

  frame(dt) {
    this.clock += dt;
    const { g } = this;
    if (!this.t || !this.w || this.gone) return;
    g.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    if (this.film) {
      this.film.t += dt;
      if (this.film.t >= this.film.long) {
        this.film = null;
        return this.onChange();
      }
      return drawFilm(g, this.w, this.h, this.film.t, this.info());
    }
    this.room(g);
  }

  room(g) {
    const { w, h, clock, t } = this;
    const r = this.region;
    const back = g.createLinearGradient(0, 0, 0, h);
    back.addColorStop(0, '#bfe6ff');
    back.addColorStop(1, '#f0f9ff');
    g.fillStyle = back;
    g.fillRect(0, 0, w, h);
    // the boxes: big picture 16:9, strip below
    const strip = Math.min(r.h * 0.24, (r.w * 0.94) / 5 / 1.5);
    const top = w < r.w * 1.3 && w < 700 ? 52 : r.h * 0.07; // on a phone the points are above
    const room = r.h - strip - top - r.h * 0.075;
    const bw = Math.min(r.w * 0.92, (room * 16) / 9);
    const box = { w: bw, h: (bw * 9) / 16, x: w - r.w > 4 ? (r.w - bw) / 2 : (w - bw) / 2, y: 0 };
    box.y = top + Math.max(0, (room - box.h) / 2);
    this.box = box;
    // light of the projector
    const beam = g.createLinearGradient(0, h, 0, box.y);
    beam.addColorStop(0, '#ffc04d00');
    beam.addColorStop(1, '#ffc04d2e');
    const glow = g.createRadialGradient(box.x + box.w / 2, box.y + box.h / 2, box.h * 0.3, box.x + box.w / 2, box.y + box.h / 2, box.w * 0.85);
    glow.addColorStop(0, '#ffd34dcc');
    glow.addColorStop(1, '#ffc04d00');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    g.save();
    g.shadowColor = '#17233f66';
    g.shadowBlur = 30;
    g.shadowOffsetY = 12;
    g.fillStyle = '#ffffff';
    const e = Math.max(4, box.w * 0.008);
    g.beginPath();
    g.roundRect(box.x - e, box.y - e, box.w + 2 * e, box.h + 2 * e, e * 1.6);
    g.fill();
    g.restore();
    this.big(g, box);
    this.strip(g, { x: box.x + box.w / 2, y: box.y + box.h + e + (r.h - box.y - box.h - e) * 0.46 - strip / 2, h: strip, w: r.w * 0.94 });
    if (this.screen === 'voice' && t.rec) {
      g.fillStyle = `rgba(229, 62, 50, ${0.6 + 0.4 * Math.sin(clock * 6)})`;
      g.beginPath();
      g.arc(box.x + box.w - e * 5, box.y + e * 5, e * 2, 0, 7);
      g.fill();
    }
  }

  big(g, box) {
    const { t, clock, screen } = this;
    const i = screen === 'cast' || screen === 'mind' ? 0 : screen === 'show' ? 2 : t.i;
    const pic = this.now();
    const image = this.pictures.image(pic);
    const busy = t.busy && (t.busy.i === -1 ? screen === 'cast' : screen === 'shots' && t.busy.i === t.i);
    const slow = 1.06 + 0.05 * Math.sin(clock * 0.25);
    if (busy) { // out of the snow, like the painter in the sixth lesson
      if (!this.snowAt || clock - this.snowAt > 0.09) (this.snowAt = clock), (this.snowed = this.snow());
      g.imageSmoothingEnabled = false;
      cover(g, this.snowed, box);
      g.imageSmoothingEnabled = true;
      const x = box.x + ((clock * 0.35) % 1.3) * box.w;
      const light = g.createLinearGradient(x - box.w * 0.3, 0, x, 0);
      light.addColorStop(0, '#ffc04d00');
      light.addColorStop(1, '#ffdf90b0');
      g.save();
      g.beginPath();
      g.rect(box.x, box.y, box.w, box.h);
      g.clip();
      g.fillStyle = light;
      g.fillRect(x - box.w * 0.3, box.y, box.w * 0.3, box.h);
      g.restore();
    } else if (pic === READY || (image && pic)) {
      const source = pic === READY ? (this.small || this.calm ? still(i) : paper(i, clock)) : image;
      const since = clock - Math.max(this.fresh ?? 0, 0);
      const age = image?.width ? Math.max(0, since) : 9;
      if (age < 1.3 && !this.calm) { // from big squares to the sharp picture
        const n = Math.max(6, Math.round(6 * 24 ** (age / 1.3)));
        Object.assign(this.tiny, { width: n, height: Math.round((n * 9) / 16) });
        cover(this.tiny.getContext('2d'), source, { x: 0, y: 0, w: this.tiny.width, h: this.tiny.height }, slow);
        g.imageSmoothingEnabled = false;
        cover(g, this.tiny, box);
        g.imageSmoothingEnabled = true;
      } else {
        if (source.videoWidth && source.paused) source.play().catch(() => {});
        cover(g, source, box, slow);
      }
    } else { // nothing yet: only a hint of where we are
      cover(g, still(i), box, slow);
      g.fillStyle = pic ? '#ffffffa0' : '#ffffffb8';
      g.fillRect(box.x, box.y, box.w, box.h);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.direction = 'rtl';
      g.fillStyle = '#c8321a';
      const say = pic ? 'عکس داره می‌رسه…' : '؟';
      g.font = `400 ${box.h * (pic ? 0.11 : 0.5)}px Lalezar, Vazirmatn`;
      g.fillText(say, box.x + box.w / 2, box.y + box.h * 0.53);
    }
  }

  strip(g, { x, y, h, w }) {
    const { t, screen } = this;
    const cw = Math.min(w / SHOTS, h * 1.55);
    const width = cw * SHOTS;
    const left = x - width / 2;
    g.fillStyle = '#05100f';
    g.fillRect(left - h * 0.1, y, width + h * 0.2, h);
    g.fillStyle = '#fff6e4cc';
    const hole = h * 0.07;
    for (let k = 0.5; k < SHOTS * 5; k++) for (const yy of [y + h * 0.045, y + h * 0.885]) g.fillRect(left + (k * width) / (SHOTS * 5) - hole * 0.7, yy, hole * 1.4, hole);
    this.cells = [];
    for (let i = 0; i < SHOTS; i++) { // the film runs from right to left, like our writing
      const box = { x: left + (SHOTS - 1 - i) * cw + h * 0.04, y: y + h * 0.16, w: cw - h * 0.08, h: h * 0.68 };
      this.cells.push(box);
      const s = t.shots[i];
      const image = s.pic === READY ? still(i) : this.pictures.image(s.pic);
      if (image) cover(g, image, box);
      else {
        g.fillStyle = s.w ? '#ffe08a' : '#dcecff';
        g.fillRect(box.x, box.y, box.w, box.h);
        g.fillStyle = '#1f62c4';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = `400 ${box.h * 0.62}px Lalezar, Vazirmatn`;
        g.fillText(fa(i + 1), box.x + box.w / 2, box.y + box.h * 0.55);
      }
      if (s.vo) { // this scene has its voice
        const q = box.h * 0.16;
        g.fillStyle = '#e5644e';
        g.beginPath();
        g.arc(box.x + box.w - q * 1.5, box.y + q * 1.5, q, 0, 7);
        g.fill();
        g.fillStyle = '#fff';
        g.beginPath();
        g.roundRect(box.x + box.w - q * 1.78, box.y + q * 0.85, q * 0.56, q * 0.9, q * 0.28);
        g.fill();
      }
      if (t.i === i && (screen === 'shots' || screen === 'voice')) {
        g.strokeStyle = '#ffc04d';
        g.lineWidth = Math.max(3, h * 0.05);
        g.strokeRect(box.x, box.y, box.w, box.h);
      }
    }
  }

  cellAt(x, y) {
    return (this.cells ?? []).findIndex((c) => x >= c.x - 4 && x <= c.x + c.w + 4 && y >= c.y - 12 && y <= c.y + c.h + 12);
  }
  // the pointing hand: a place in the big picture is the same place everywhere
  worldAt(x, y) {
    const b = this.box ?? { x: 0, y: 0, w: 1, h: 1 };
    const r = (n) => Math.round(n * 1000) / 1000;
    return [r((x - b.x) / b.w), r((y - b.y) / b.h), 0];
  }
  toScreen([x, y]) {
    const b = this.box;
    return b ? { x: b.x + x * b.w, y: b.y + y * b.h } : null;
  }
}
