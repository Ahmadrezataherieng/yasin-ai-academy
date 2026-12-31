// The show window: the 3D stage plus a few big words. The same code runs on
// the big monitor, in the teacher's preview and on Yasin's phone.
import { SCREENS, PART_IDS, screensOf, question, yearsFor, RACE_SECONDS } from './state.js';
import { PARTS, MISSES, TRIP, TEXT, BUTTONS as B } from './content.js';
import { Stage } from './stage/stage.js';
import { STOPS } from './stops.js';
import { SIDE } from './ai/mind.js';
import { fa, esc, big, measureRate, keyCode, Sound } from './util.js';
import { TimeStage, FILM_SECONDS } from './time/stage.js';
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
import { drawOver, flightSound, filmSound, Recorder, LOOKS } from './time/film.js';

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
    root.innerHTML = `<canvas class="world"></canvas><canvas class="over" hidden></canvas><div class="tags"></div>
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

    root.addEventListener('pointerdown', () => this.sound.start());
    root.addEventListener('click', (e) => this.click(e));
    root.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = e.target.elements.q.value.trim();
      if (text) this.act({ type: e.target.dataset.send ?? 't.ask', text });
    });
    if (role !== 'phone') addEventListener('keydown', (e) => this.key(e));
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
        ? new TimeStage(canvas, { small, calm, onChange: () => this.staged() })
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

  /** The time machine has begun or ended a flight or the film. */
  staged() {
    const { stage } = this;
    const film = !!stage.film;
    const full = film || !!stage.flight;
    if (this.root.classList.contains('full') !== full) {
      this.root.classList.toggle('full', full);
      this.layout();
    }
    if (film !== this.filming) this.film(film);
    if (stage.flight && !this.flying) this.music = this.sound.make((ctx, out) => flightSound(ctx, out, stage.flight.back));
    this.flying = !!stage.flight;
    if (!full && this.music) this.quiet();
    this.write();
  }

  quiet() {
    const { music } = this;
    this.music = null;
    setTimeout(() => music.disconnect(), 1500);
  }

  async film(on) {
    this.filming = on;
    const { pr } = this.state.t;
    this.$('.world').style.filter = on ? LOOKS[pr.style ?? 0] : '';
    if (on) {
      const tape = this.wish && this.sound.ctx?.createMediaStreamDestination();
      this.music = this.sound.make((ctx, out) => {
        if (tape) out.connect(tape);
        return filmSound(ctx, out, ctx.currentTime + 0.05);
      });
      if (this.wish) this.recorder = new Recorder(this.state.t, tape?.stream);
      this.wish = false;
    } else if (this.recorder) {
      const { recorder } = this;
      this.recorder = null;
      const whole = this.last - this.filmAt > (FILM_SECONDS - 1) * 1000;
      const { blob, type } = await recorder.stop();
      if (!whole) return; // somebody turned the page
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `mashin-zaman-yasin.${type}` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    this.filmAt = this.last;
  }

  /** Flash, year, captions: everything on top of the time machine's pictures. */
  cover() {
    const { stage } = this;
    const over = this.$('.over');
    const { film } = stage;
    over.hidden = !film && !(stage.white > 0.01);
    const year = this.panel.querySelector('[data-year]');
    if (year) year.textContent = fa(Math.round(stage.year / 10) * 10);
    if (over.hidden) return;
    const k = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(this.root.clientWidth * k);
    const h = Math.round(this.root.clientHeight * k);
    if (over.width !== w || over.height !== h) Object.assign(over, { width: w, height: h });
    const ctx = over.getContext('2d');
    if (film) {
      const info = { t: film.t, part: film.part, year: stage.year, white: stage.white, time: this.state.t };
      drawOver(ctx, w, h, info);
      this.recorder?.frame(stage.canvas, info);
    } else {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = `rgba(255, 248, 230, ${Math.min(1, stage.white)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  layout() {
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    if (!w || !h) return;
    const wide = w / h > 1.15;
    this.root.classList.toggle('wide', wide);
    this.root.style.setProperty('--u', `${wide ? Math.min(w / 100, h / 56) : Math.min(w / 46, h / 88)}px`);
    this.stage?.resize(this.root.classList.contains('full') ? { w, h } : wide ? { w: w * 0.64, h } : { w, h: h * 0.55 });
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
      if (this.stage.busy) return;
      if (this.screen === 'mach') {
        const id = this.stage.partAt(e.offsetX, e.offsetY);
        if (id) this.act({ type: 't.part', id });
      } else if (this.state.t.at === 'cave') {
        const spot = this.stage.wallAt(e.offsetX, e.offsetY);
        if (spot) this.act({ type: 't.do', v: 'hand', ...spot });
      }
      return;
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
    if (old && old.lesson !== state.lesson) this.root.classList.remove('full');
    this.stage?.show(state);
    if (state.lesson === 'time' && this.stage && (!!this.filming !== !!this.stage.film || !!this.flying !== !!this.stage.flight)) this.staged();
    this.write();
    const score = this.$('.points');
    score.hidden = state.lesson === 'duel' || !state.score[0] && !state.score[1];
    score.innerHTML = `<span>یاسین <b>${fa(state.score[0])}</b></span><span>داداش <b>${fa(state.score[1])}</b></span>`;
    const notice = this.$('.notice');
    notice.hidden = !state.notice;
    notice.textContent = state.notice;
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

  hear(old, now) {
    const p = (n) => this.sound.play(n);
    if (old.lesson !== now.lesson) return;
    if (now.lesson === 'time') {
      const [a, b] = [old.t, now.t];
      if (b.parts.length > a.parts.length) p(b.parts.length === 4 ? 'good' : 'on');
      if (b.stamps.length > a.stamps.length) p('good');
      else if (a.at === b.at && b.m && b.m !== a.m) p(b.m.no > (a.m.no ?? 0) ? 'bad' : b.at === 'pers' || b.at === 'pyr' ? 'thud' : 'hop');
      if (b.lab.length > a.lab.length || (b.pr !== a.pr && b.pr)) p('click');
      if (b.trained && !a.trained) p('good');
      if (b.ask && b.ask !== a.ask) p('hop');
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
    const html = state.lesson === 'time' ? timePanel(state, this.stage) : state.lesson === 'bits' ? bitsPanel(state) : state.lesson === 'ai' ? aiPanel(state, this.stage) : state.lesson === 'talk' ? talkPanel(state, this.stage) : state.lesson === 'paint' ? paintPanel(state, this.stage) : state.lesson === 'duel' ? duelPanel(state, this.role) : panel(state);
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
      if (this.lesson === 'time') this.cover();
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
