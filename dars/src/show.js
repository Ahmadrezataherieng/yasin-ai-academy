// The show window: the 3D stage plus a few big words. The same code runs on
// the big monitor, in the teacher's preview and on Yasin's phone.
import { SCREENS, PART_IDS, screensOf, question, yearsFor, RACE_SECONDS } from './state.js';
import { PARTS, MISSES, TRIP, TEXT, BUTTONS as B } from './content.js';
import { Stage } from './stage/stage.js';
import { STOPS } from './stops.js';
import { SIDE } from './ai/mind.js';
import { fa, esc, big, measureRate, keyCode, Sound } from './util.js';
import { FilmStage, Pictures } from './time/stage.js';
import { Voice } from './time/voice.js';
import { saveSheet } from './time/sheet.js';
import { readFile, ear } from './media.js';
import { BitsStage } from './bits/stage.js';
import { solved } from './bits/state.js';
import { bitsPanel } from './bits/panel.js';
import { AiStage } from './ai/stage.js';
import { aiPanel } from './ai/panel.js';
import { TalkStage } from './talk/stage.js';
import { talkPanel } from './talk/panel.js';
import { PaintStage } from './paint/stage.js';
import { paintPanel } from './paint/panel.js';
import { DuelStage } from './duel/stage.js';
import { duelPanel } from './duel/panel.js';
import { savePaper } from './duel/paper.js';
import { picker } from './duel/state.js';
import { timePanel } from './time/panel.js';
import { filmSound, Recorder } from './time/film.js';
import { TIME_SCREENS } from './time/state.js';

const LETTERS = [...'یاسنمدرهب'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const button = (action, text, kind = '') =>
  `<button class="btn ${kind}" data-p="b-${action.type}${action.id ?? ''}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const words = ({ t, p }) => `<h1>${t}</h1>${p ? `<p>${p}</p>` : ''}`;

/** What the panel says for a state. Pure text, so it is easy to test. */
export function panel(state) {
  const { trip } = state;
  const stop = trip?.slow && !trip.done ? STOPS[trip.stop] : null;
  switch (SCREENS[state.s]) {
    case 'box':
      return state.open ? words(TEXT.boxOpen) : words(TEXT.boxShut) + button({ type: 'open' }, B.open, 'main');
    case 'parts': {
      if (state.sel) {
        const part = PARTS[state.sel];
        const left = state.known.length < PART_IDS.length;
        return `<h1>${part.fa}</h1><b class="en" dir="ltr">${part.en}</b><p>${part.fact}</p>` + button({ type: 'back' }, left ? B.nextRiddle : B.backAll, 'main');
      }
      if (!state.riddle) return words(TEXT.allKnown);
      const miss = state.miss ? `<p class="miss">${MISSES[(state.miss.n - 1) % MISSES.length]}</p>` : `<p class="hint">${TEXT.riddle.hint}</p>`;
      return `<h1>${TEXT.riddle.t}</h1><p class="say">«${PARTS[state.riddle].riddle}»</p>${miss}`;
    }
    case 'trip': {
      if (stop) {
        const code = fa(keyCode(state.trip.ch));
        const s = TRIP[stop];
        const dots = STOPS.map((x) => `<i class="${x === stop ? 'now' : ''}"></i>`).join('');
        return `<h1>${s.t}</h1><p>${s.p(esc(state.trip.ch), code)}</p><div class="dots">${dots}</div>` + button({ type: 'hop' }, stop === 'screen' ? B.tripEnd : B.hop, 'main');
      }
      return words(state.trip ? TEXT.tripDone : TEXT.trip) + pad(state) +
        `<div class="row">${button({ type: 'erase', all: true }, B.erase)}${state.trip ? button({ type: 'key', ch: 'ی', slow: true }, B.slow) : ''}</div>`;
    }
    case 'power': {
      const kept = !!state.disk;
      if (!state.power) return words(kept ? TEXT.cutKept : TEXT.cutLost) + store(state) + button({ type: 'on' }, B.on, 'main');
      const text = !state.text ? TEXT.backLost : state.disk === state.text ? (state.fresh ? TEXT.backKept : TEXT.saved) : TEXT.unsaved;
      const actions = state.text
        ? (state.disk === state.text ? '' : button({ type: 'save' }, B.save)) + button({ type: 'cut' }, B.cut, 'danger')
        : button({ type: 'write', text: 'یاسین' }, B.rewrite, 'main');
      return words(text) + store(state) + `<div class="row">${actions}</div>`;
    }
    case 'race': {
      const { race } = state;
      if (!race) return words(TEXT.race) + button({ type: 'raceStart' }, B.start, 'main');
      if (!race.end) {
        const q = question(race.seed, race.i);
        const tiles = q.choices.map((c, i) => `<button class="tile" data-p="c${i}" data-act='${JSON.stringify({ type: 'answer', i: race.i, c: i })}'>${fa(c)}</button>`).join('');
        return `<div class="time"><i style="animation-duration:${RACE_SECONDS}s"></i></div><div class="sum" dir="ltr">${fa(q.a)} + ${fa(q.b)}</div><div class="tiles">${tiles}</div>` +
          `<div class="score"><span>تو<b>${fa(race.ok)}</b></span><span>کامپیوتر<b data-count>۰</b></span></div>`;
      }
      if (race.twist) return words(TEXT.twist);
      const years = yearsFor(race.rate, race.ok);
      return `<h1>تو ${fa(race.ok)} تا، کامپیوتر ${big(race.rate * RACE_SECONDS)}!</h1><p>اگه رئیس هم با سرعت تو حساب می‌کرد، این همه جمع حدود ${big(Math.max(1, Math.round(years)))} سال طول می‌کشید. بدون ناهار!</p>` +
        `<div class="row">${button({ type: 'twist' }, B.twist, 'main')}${button({ type: 'raceStart' }, B.again)}</div>`;
    }
  }
  return '';
}

const pad = (state) =>
  `<div class="pad">${LETTERS.map((ch) => `<button data-p="k${ch}" data-act='${JSON.stringify({ type: 'key', ch, slow: !state.trip })}'>${ch}</button>`).join('')}</div>`;

const store = (state) =>
  `<dl class="store"><div class="${state.text ? 'full' : ''}"><dt>RAM</dt><dd>${esc(state.text) || 'خالی'}</dd></div><div class="${state.disk ? 'full' : ''}"><dt>SSD</dt><dd>${esc(state.disk ?? '') || 'خالی'}</dd></div></dl>`;

export class Show {
  /**
   * @param root   element to fill
   * @param link   Hub, WindowFollower or PhoneFollower
   * @param role   'solo' | 'show' | 'preview' | 'phone'
   */
  constructor(root, link, role) {
    this.link = link;
    this.role = role;
    this.sound = new Sound();
    this.sound.on = role !== 'preview';
    root.className = `show ${role}`;
    root.innerHTML = `<canvas class="world"></canvas><div class="tags"></div>
      <section class="panel" data-p="panel" aria-live="polite"></section>
      <nav class="page"><button data-go="1" aria-label="${B.next}">${arrow}</button><b></b><button data-go="-1" aria-label="${B.prev}">${arrow}</button></nav>
      <div class="hand" hidden>${hand}</div><div class="curtain"></div><p class="points" hidden></p><p class="notice" role="status" hidden></p>`;
    this.root = root;
    this.$ = (q) => root.querySelector(q);
    this.panel = this.$('.panel');
    this.tags = this.$('.tags');
    this.hand = this.$('.hand');

    this.tags.innerHTML = PART_IDS.map((id) => `<button class="tag" data-id="${id}" data-act='${JSON.stringify({ type: 'pick', id })}'><b>${fa(PARTS[id].n)}</b><span>${PARTS[id].fa}</span></button>`).join('');
    this.tagList = [...this.tags.children];
    this.pictures = new Pictures(link, () => this.write());
    this.mic = new Voice(() => this.write());

    root.addEventListener('pointerdown', () => (this.sound.start(), role !== 'preview' && ear().resume?.().then(() => this.tell())));
    root.addEventListener('click', (e) => this.click(e));
    root.addEventListener('change', (e) => 'pick' in e.target.dataset && this.takeFile(e.target));
    root.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = e.target.elements.q.value.trim();
      if (text) this.act({ type: e.target.dataset.send ?? 't.ask', text });
      document.activeElement?.blur(); // the keyboard goes away
    });
    if (role !== 'phone') addEventListener('keydown', (e) => (role !== 'preview' && ear().resume?.(), this.key(e)));
    this.watchPointer();
    this.lamps();
    this.paper();

    link.on('state', (s) => this.render(s)).on('point', (m) => this.point(m));
    if (link.state) this.render(link.state);
    new ResizeObserver(() => this.layout()).observe(root);
    this.layout();
    requestAnimationFrame((t) => this.loop(t));
  }

  /** Each lesson has its own 3D world. Only one is alive at a time. */
  world(lesson) {
    if (this.lesson === lesson) return;
    this.lesson = lesson;
    this.root.dataset.lesson = lesson;
    this.root.classList.remove('flat', 'full');
    if (this.stage) {
      if (this.stage.dispose) this.stage.dispose();
      else {
        this.stage.renderer.dispose();
        this.stage.renderer.forceContextLoss();
      }
      this.stage = null;
      this.$('.world').replaceWith(Object.assign(document.createElement('canvas'), { className: 'world' }));
    }
    const canvas = this.$('.world');
    const small = this.role === 'preview';
    try {
      this.stage = lesson === 'time'
        ? new FilmStage(canvas, { small, calm, pictures: this.pictures, onChange: () => this.staged() })
        : lesson === 'bits' ? new BitsStage(canvas, { small, calm })
        : lesson === 'ai' ? new AiStage(canvas, { small, calm, onChange: () => this.write() })
        : lesson === 'talk' ? new TalkStage(canvas, { small, calm, onChange: () => (this.sound.play('hop'), this.write()) })
        : lesson === 'paint' ? new PaintStage(canvas, { small, calm, onChange: () => (this.sound.play('brush'), this.write()), onSound: (name) => this.sound.play(name) })
        : lesson === 'duel' ? new DuelStage(canvas, { small, calm, onSound: (name) => this.sound.play(name) })
        : new Stage(canvas, { small, calm, onStop: (stop, slow) => slow && stop && this.sound.play(stop === 'screen' ? 'good' : 'hop') });
    } catch (error) {
      console.warn('no 3D on this device', error);
      this.root.classList.add('flat');
    }
    this.pace = this.frames = undefined;
    this.layout();
  }

  /** The film has begun or is over. */
  staged() {
    const film = this.stage?.film ?? null;
    if (film === this.filming) return;
    this.hush(); // the one before, if somebody starts it again
    const { recorder } = this;
    this.recorder = null;
    if (recorder) this.finish(recorder, !film);
    this.filming = film;
    this.root.classList.toggle('full', !!film);
    this.layout();
    if (film) {
      const tape = this.wish && ear().createMediaStreamDestination();
      const tracks = film.time.sample ? [] : film.time.shots.map((x) => this.pictures.voice(x.vo));
      this.music = this.soundOf((ctx, out) => {
        const node = filmSound(ctx, out, ctx.currentTime + 0.05, film.time, tracks);
        if (tape) node.connect(tape);
        return node;
      });
      if (this.wish) this.recorder = new Recorder(tape?.stream);
      this.wish = false;
    }
    this.write();
  }

  /** Sound that is made of more than a beep. All of it runs through one ear (media.js). */
  soundOf(make) {
    if (!this.sound.on) return null;
    const ctx = ear();
    ctx.resume?.();
    return make(ctx, ctx.destination);
  }

  hush() {
    this.music?.disconnect();
    this.music = null;
  }

  async finish(recorder, whole) {
    const { blob, type } = await recorder.stop();
    if (!whole || !this.whole) return; // somebody stopped it in the middle
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `film-yasin.${type}` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  /** Yasin's voice, or a picture of his drawing, on the way to everybody. */
  async record() {
    if (!this.allowed()) return;
    if (this.mic.phase) return void this.mic.stop();
    const { i } = this.state.t;
    this.act({ type: 't.rec', on: true });
    const got = await this.mic.record();
    if (got) {
      this.busy('صدات داره می‌ره…');
      await this.link.offer(got.blob, { type: 't.voice', i, d: got.d });
      this.busy('');
    }
    this.act({ type: 't.rec', on: false });
  }
  async takeFile(input) {
    const file = input.files[0];
    input.value = '';
    if (!file || !this.allowed()) return;
    const { i } = this.state.t;
    this.busy('عکست داره می‌ره…');
    const got = await readFile(file, this.role === 'phone' ? 1100 : 1600);
    if (got?.kind === 'pic') await this.link.offer(got.blob, { type: 't.pic', i, ...(got.clip ? { clip: got.clip } : {}) });
    this.busy(got?.kind === 'pic' ? '' : 'این فایل باز نشد. یه عکس انتخاب کن.');
    if (!got) setTimeout(() => this.busy(''), 4000);
  }
  /** A line only this device sees. */
  busy(text) {
    this.own = text;
    this.tell();
  }
  tell() {
    const notice = this.$('.notice');
    // a browser keeps quiet until somebody has touched the window
    const mute = this.lesson === 'time' && this.role === 'show' && this.screen !== 'cast' && ear().state !== 'running';
    const text = this.state?.notice || this.own || (mute ? 'یه بار روی این صفحه کلیک کن تا صدا بیاد' : '');
    notice.hidden = !text;
    notice.textContent = text;
  }

  layout() {
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    if (!w || !h) return;
    const wide = w / h > 1.15;
    this.root.classList.toggle('wide', wide);
    this.root.style.setProperty('--u', `${wide ? Math.min(w / 100, h / 56) : Math.min(w / 46, h / 88)}px`);
    this.stage?.resize(this.root.classList.contains('full') ? { w, h } : wide ? { w: w * 0.64, h } : { w, h: h * (this.root.dataset.lesson === 'time' ? 0.45 : 0.55) });
  }

  allowed() {
    return this.role !== 'phone' || this.state?.turn;
  }

  get screen() {
    return screensOf(this.state)[this.state.s];
  }

  /** Fills in what only the device that acts can know. */
  act(action) {
    if (!this.allowed()) return;
    if (action.type === 'raceStart') action = { ...action, seed: (Math.random() * 2 ** 32) >>> 0, rate: measureRate() };
    this.link.dispatch(action);
  }

  click(e) {
    const go = e.target.closest('[data-go]');
    if (go) return this.link.dispatch({ type: 'go', s: this.state.s + +go.dataset.go });
    if (e.target.closest('[data-save]')) {
      this.wish = !!window.MediaRecorder && !!this.stage;
      return this.act({ type: 't.film' });
    }
    if (e.target.closest('[data-mic]')) return void this.record();
    if (e.target.closest('[data-sheet]')) return void saveSheet(this.state.t, this.pictures);
    const paper = e.target.closest('[data-paper]');
    if (paper) return void savePaper(paper.dataset.paper, this.state);
    const act = e.target.closest('[data-act]');
    if (act) return this.act(JSON.parse(act.dataset.act));
    if (e.target.tagName !== 'CANVAS' || !this.stage || this.lesson === 'bits' || this.lesson === 'ai') return; // see lamps() and paper()
    if (this.lesson === 'talk') {
      const word = this.screen === 'write' && this.stage.told >= this.state.w.say.length ? this.stage.crateAt(e.offsetX, e.offsetY) : null;
      return void (word && this.act({ type: 'w.pick', word }));
    }
    if (this.lesson === 'duel') {
      const i = this.screen === 'oral' && this.state.d.c === null ? this.stage.cardAt(e.offsetX, e.offsetY) : -1;
      const w = picker(this.state.d);
      return void (i >= 0 && (this.role !== 'phone' || w === 0) && this.act({ type: 'd.card', i, w }));
    }
    if (this.lesson === 'paint') {
      const i = this.screen === 'safe' && this.state.p.q < 0 ? this.stage.mistakeAt(e.offsetX, e.offsetY) : -1;
      return void (i >= 0 && this.act({ type: 'p.spot', i }));
    }
    if (this.lesson === 'time') {
      const i = this.stage.film ? -1 : this.stage.cellAt(e.offsetX, e.offsetY);
      return void (i >= 0 && this.act({ type: 't.shot', i }));
    }
    if (this.screen === 'parts' && !this.state.sel) {
      const id = this.stage.partAt(e.offsetX, e.offsetY);
      if (id) this.act({ type: 'pick', id });
    } else if (this.screen === 'box') this.act({ type: 'open' });
  }

  key(e) {
    if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const { screen } = this;
    const typing = screen === 'trip' || screen === 'power' || screen === 'char';
    const step = { ArrowLeft: 1, PageDown: 1, ArrowRight: -1, PageUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      return this.link.dispatch({ type: 'go', s: this.state.s + step });
    }
    if (screen === 'char' && e.key === 'Backspace') return this.act({ type: 'b.rub' });
    if (screen === 'char' && [...e.key].length === 1) return this.act({ type: 'b.key', ch: e.key });
    if (typing && e.key === 'Backspace') return this.act({ type: 'erase' });
    if (typing && [...e.key].length === 1) {
      e.preventDefault();
      return this.act({ type: 'key', ch: e.key, slow: screen === 'trip' && !this.state.trip });
    }
    if (screen === 'parts' && !this.state.sel) {
      const n = '۰۱۲۳۴۵۶۷'.indexOf(e.key) > 0 ? '۰۱۲۳۴۵۶۷'.indexOf(e.key) : +e.key;
      const id = PART_IDS.find((x) => PARTS[x].n === n);
      if (id) return this.act({ type: 'pick', id });
    }
    if (this.lesson === 'duel' && +e.key >= 1 && +e.key <= 3) return this.act({ type: 'd.lock', w: this.role === 'solo' && this.state.d.r[this.state.s]?.lk[0] === null ? 0 : 1, v: +e.key - 1 });
    if (screen === 'race' && this.state.race && !this.state.race.end && +e.key >= 1 && +e.key <= 3) {
      return this.act({ type: 'answer', i: this.state.race.i, c: 3 - +e.key });
    }
    if (this.filming && e.key === 'Escape') return this.act({ type: 't.stop' });
    if (!typing && e.code === 'KeyF') this.fullscreen();
    if (!typing && e.code === 'KeyM') this.sound.on = !this.sound.on;
  }

  /** Lamps are pressed or, in the picture, painted by dragging. */
  lamps() {
    let brush = null;
    const hit = (e) => (this.lesson === 'bits' && this.stage && e.target.tagName === 'CANVAS' ? this.stage.lampAt(e.offsetX, e.offsetY) : -1);
    this.root.addEventListener('pointerdown', (e) => {
      const i = hit(e);
      if (i < 0) return;
      if (this.screen !== 'pic') return this.act({ type: 'b.flip', i });
      brush = !((this.state.b.pic[i >> 3] >> (i & 7)) & 1);
      this.act({ type: 'b.dot', i, on: brush });
    });
    this.root.addEventListener('pointermove', (e) => {
      if (brush === null) return;
      const i = e.buttons ? hit(e) : -1;
      if (i >= 0 && !!((this.state.b.pic[i >> 3] >> (i & 7)) & 1) !== brush) this.act({ type: 'b.dot', i, on: brush });
    });
    addEventListener('pointerup', () => (brush = null));
  }

  /** Drawing on the big sheet: seen here at once, sent on in small bundles. */
  paper() {
    let last = -1;
    let dots = [];
    let timer = null;
    const send = () => {
      timer = null;
      if (dots.length) this.act({ type: this.lesson === 'paint' ? 'p.ink' : 'a.ink', d: dots });
      dots = [];
    };
    const stroke = (e) => {
      const i = (this.lesson === 'ai' || this.lesson === 'paint') && this.stage && e.target.tagName === 'CANVAS' && this.allowed() ? this.stage.dotUnder(e.offsetX, e.offsetY) : -1;
      if (i < 0) return (last = -1);
      const from = last < 0 ? i : last;
      const [x0, y0, x1, y1] = [from % SIDE, Math.floor(from / SIDE), i % SIDE, Math.floor(i / SIDE)];
      const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      const fresh = [];
      for (let k = 0; k <= steps; k++) {
        const dot = Math.round(y0 + ((y1 - y0) * k) / steps) * SIDE + Math.round(x0 + ((x1 - x0) * k) / steps);
        fresh.push(dot, dot + 1, dot + SIDE, dot + SIDE + 1); // a pen two dots wide
      }
      last = i;
      this.stage.wetInk(fresh);
      dots = [...new Set([...dots, ...fresh])];
      timer ??= setTimeout(send, 90);
    };
    this.root.addEventListener('pointerdown', (e) => {
      last = -1;
      stroke(e);
    });
    this.root.addEventListener('pointermove', (e) => last >= 0 && e.buttons && stroke(e));
    addEventListener('pointerup', () => (last = -1));
  }

  fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  render(state) {
    const old = this.state;
    this.state = state;
    this.world(state.lesson);
    if (state.lesson !== 'time' && this.filming) this.hush(), (this.filming = this.recorder = null);
    this.stage?.show(state);
    if (state.lesson === 'time' && (this.stage?.film ?? null) !== (this.filming ?? null)) this.staged();
    this.write();
    const score = this.$('.points');
    score.hidden = state.lesson === 'duel' || !state.score[0] && !state.score[1];
    score.innerHTML = `<span>یاسین <b>${fa(state.score[0])}</b></span><span>داداش <b>${fa(state.score[1])}</b></span>`;
    this.tell();
    this.root.dataset.screen = this.screen;
    this.root.classList.toggle('dark', !state.power);
    this.root.classList.toggle('mine', !!state.turn);
    this.$('.page b').textContent = `${fa(state.s + 1)} از ${fa(screensOf(state).length)}`;
    for (const tag of this.tagList) {
      const id = tag.dataset.id;
      tag.classList.toggle('known', state.known.includes(id));
      tag.classList.toggle('wrong', state.miss?.id === id);
    }
    this.tags.hidden = this.screen !== 'parts' || !!state.sel;
    if (state.race && !state.race.end && state.race.id !== old?.race?.id) this.raceAt = performance.now();
    if (old) this.hear(old, state);
  }

  playVoice(id) {
    const buffer = this.pictures.voice(id);
    if (!buffer) return;
    this.soundOf((ctx, out) => {
      const node = ctx.createBufferSource();
      const g = ctx.createGain();
      const data = buffer.getChannelData(0);
      let peak = 0.02;
      for (let k = 0; k < data.length; k += 7) peak = Math.max(peak, Math.abs(data[k]));
      g.gain.value = Math.min(7, 0.85 / peak);
      node.buffer = buffer;
      node.connect(g).connect(out);
      node.start();
    });
  }

  hear(old, now) {
    const p = (n) => this.sound.play(n);
    if (old.lesson !== now.lesson) return;
    if (now.lesson === 'time') {
      const [a, b] = [old.t, now.t];
      if (b.play?.no > (a.play?.no ?? 0)) this.playVoice(b.shots[b.play.i].vo);
      if (b.busy && !a.busy) p('brush');
      else if (b.fail && !a.fail) p('bad');
      else if (b.cast !== a.cast && b.cast) p('good');
      else if (b.shots.some((x, i) => (x.pic && x.pic !== a.shots[i].pic) || (x.vo && x.vo !== a.shots[i].vo)) || b.star > a.star || (b.ans && !a.ans)) p('good');
      else if (b.rec || a.rec || b.film !== a.film) return; // quiet, please
      else if (b !== a) p('click');
      return;
    }
    if (now.lesson === 'bits') {
      const [a, b] = [old.b, now.b];
      if (old.s !== now.s || a === b) return;
      if (b.spill && !a.spill) p('off');
      else if ((now.s === 1 && solved(b) && !solved(a)) || (b.k === 5 && a.k === 4) || (b.secret && !a.secret)) p('good');
      else p('click');
      return;
    }
    if (now.lesson === 'ai') {
      const [a, b] = [old.a, now.a];
      if (old.s !== now.s || a === b) return;
      if (b.ink !== a.ink) return void (b.ink.every((r) => !r) && p('click'));
      if (b.mine.length > a.mine.length || b.bot > a.bot) p('thud');
      else if (b.prank && !a.prank) p('off');
      else if (b.n > a.n || (b.k > a.k && b.k === 5) || (b.end && !a.end)) p('good');
      else if (b.open && !a.open) p('bad');
      else p('click');
      return;
    }
    if (now.lesson === 'talk') {
      const [a, b] = [old.w, now.w];
      if (old.s !== now.s || a === b || b.say.length > a.say.length) return; // the train makes its own sound
      if (b.vote !== null && a.vote === null) p(b.hits > a.hits ? 'good' : 'bad');
      else if ((b.open && !a.open) || b.own.length > a.own.length || (b.end && !a.end) || (b.more && !a.more)) p('good');
      else if (b.n > a.n) p('thud');
      else p(b.glue > a.glue ? 'hop' : 'click');
      return;
    }
    if (now.lesson === 'paint') {
      const [a, b] = [old.p, now.p];
      if (old.s !== now.s || a === b || b.ink !== a.ink) return;
      if (b.v !== null && a.v === null) p(b.hits > a.hits ? 'good' : 'bad');
      else if (b.found.length > a.found.length || (b.end && !a.end) || (b.same && !a.same) || (now.s === 0 && b.lv === 3 && a.lv === 2)) p('good');
      else p(now.s === 0 ? 'brush' : 'click');
      return;
    }
    if (now.lesson === 'duel') {
      const [a, b] = [old.d, now.d];
      if (old.s !== now.s || a === b) return;
      const [x, y] = [a.r[now.s], b.r[now.s]];
      if (b.go && !a.go) [0, 0.35, 0.7].forEach((delay) => this.sound.tone(1250, 0.6, { delay, type: 'triangle', gain: 0.12 }));
      else if (y?.open && !x.open) p(b.pts[0] > a.pts[0] || now.s === 0 ? 'good' : 'bad');
      else if (b.st !== a.st && b.st) p('good');
      else p(y && y.lk.some((v, i) => v !== x.lk[i]) ? 'thud' : 'click');
      return;
    }
    if (old.open !== now.open) p('open');
    if (now.sel && !old.sel) p('good');
    if (now.miss && now.miss.n !== old.miss?.n) p('bad');
    if (old.power && !now.power) p('off');
    if (!old.power && now.power) p('on');
    if (now.disk !== old.disk) p('good');
    if (now.race?.ok > (old.race?.ok ?? 0) && now.race.id === old.race?.id) p('hop');
    if (now.race?.no > (old.race?.no ?? 0)) p('bad');
    if (now.race?.end && !old.race?.end) p('good');
    if (now.text.length > old.text.length) p('click');
  }

  write() {
    const { state } = this;
    if (!state) return;
    const html = state.lesson === 'time' ? timePanel(state, this.stage, this.mic) : state.lesson === 'bits' ? bitsPanel(state) : state.lesson === 'ai' ? aiPanel(state, this.stage) : state.lesson === 'talk' ? talkPanel(state, this.stage) : state.lesson === 'paint' ? paintPanel(state, this.stage) : state.lesson === 'duel' ? duelPanel(state, this.role) : panel(state);
    if (html === this.html) return;
    // the racing bar must not start again with every answer
    const running = state.race && !state.race.end && this.panel.querySelector('.time');
    this.html = html;
    if (running) {
      const next = document.createElement('div');
      next.innerHTML = html;
      for (const part of ['.sum', '.tiles', '.score span:first-child']) this.panel.querySelector(part).replaceWith(next.querySelector(part));
      return;
    }
    this.panel.innerHTML = html;
    this.panel.classList.remove('in');
    void this.panel.offsetWidth;
    this.panel.classList.add('in');
  }

  // ---- the hand: where the other one is pointing ----

  watchPointer() {
    if (this.role === 'solo') return;
    let last = 0;
    let trail = null;
    const send = (e, down) => {
      const box = this.root.getBoundingClientRect();
      const el = e.target.closest?.('[data-p]');
      if (el) {
        const r = el.getBoundingClientRect();
        const f = (n) => Math.round(n * 1000) / 1000;
        return this.link.sendPoint({ e: [el.dataset.p, f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)], d: down });
      }
      if (this.stage) this.link.sendPoint({ w: this.stage.worldAt(e.clientX - box.left, e.clientY - box.top), d: down });
    };
    const move = (e) => {
      if (this.role === 'phone' && !e.buttons && e.type === 'pointermove') return;
      clearTimeout(trail);
      const wait = 85 - (performance.now() - last);
      if (wait <= 0 || e.type === 'pointerdown') {
        last = performance.now();
        send(e, e.buttons ? 1 : 0);
      } else trail = setTimeout(() => ((last = performance.now()), send(e, e.buttons ? 1 : 0)), wait);
    };
    this.root.addEventListener('pointermove', move);
    this.root.addEventListener('pointerdown', move);
  }

  point(m) {
    this.pointing = m;
    this.hand.hidden = false;
    this.hand.classList.toggle('guest', m.who === 'guest');
    this.hand.classList.toggle('press', !!m.d);
    clearTimeout(this.handTimer);
    this.handTimer = setTimeout(() => {
      this.hand.hidden = true;
      this.pointing = null;
      this.at = null;
    }, 4500);
  }

  placeHand(dt) {
    const m = this.pointing;
    if (!m) return;
    let goal = null;
    if (m.w && this.stage) goal = this.stage.toScreen(m.w);
    if (m.e) {
      const el = this.root.querySelector(`[data-p="${CSS.escape(m.e[0])}"]`);
      if (el) {
        const box = this.root.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        goal = { x: r.left - box.left + r.width * m.e[1], y: r.top - box.top + r.height * m.e[2] };
      }
    }
    if (!goal) return;
    const k = 1 - Math.exp(-16 * dt);
    this.at ??= goal;
    this.at = { x: this.at.x + (goal.x - this.at.x) * k, y: this.at.y + (goal.y - this.at.y) * k };
    this.hand.style.transform = `translate(${this.at.x}px, ${this.at.y}px)`;
  }

  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    this.last ??= now - 100;
    const dt = (now - this.last) / 1000;
    if (this.role === 'preview' && dt < 0.045) return; // the preview may be slower
    this.last = now;
    if (!this.state) return;
    if (this.stage) {
      this.stage.frame(dt);
      if (this.stage.film && this.recorder) this.recorder.frame(this.stage.film.t, this.stage.info());
      if (this.stage.film) this.whole = this.stage.film.t > this.stage.film.long - 0.5;
      this.keepQuick(dt);
      if (!this.tags.hidden) {
        for (const tag of this.tagList) {
          const { x, y } = this.stage.labelAt(tag.dataset.id);
          tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        }
      }
    }
    this.placeHand(dt);
    const count = this.state.race && !this.state.race.end && this.panel.querySelector('[data-count]');
    if (count) count.textContent = big(this.state.race.rate * Math.min(RACE_SECONDS, (now - this.raceAt) / 1000));
  }

  /** A weak device gets a softer picture instead of a jerky one. */
  keepQuick(dt) {
    if (dt <= 0 || dt > 0.5) return;
    this.pace = (this.pace ?? 0.016) * 0.96 + dt * 0.04;
    this.frames = (this.frames ?? 0) + 1;
    if (this.frames > 60 && this.pace > 0.034 && this.role !== 'preview') {
      this.frames = 0;
      if (this.stage.ratio > 0.75) this.stage.ratio = Math.max(0.75, this.stage.ratio * 0.75);
      else if (this.stage.key.castShadow) this.stage.key.castShadow = false;
      else return;
      this.stage.resize();
    }
  }
}

const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const hand = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M4 3l31 25-14 2 9 17-8 4-9-17L4 45z" fill="#fff6e4" stroke="#0c2b2a" stroke-width="3.5" stroke-linejoin="round"/></svg>';
