// The show window: the 3D stage plus a few big words. The same code runs on
// the big monitor, in the teacher's preview and on Yasin's phone.
import { SCREENS, PART_IDS, question, yearsFor, RACE_SECONDS } from './state.js';
import { PARTS, MISSES, TRIP, TEXT, BUTTONS as B } from './content.js';
import { Stage } from './stage/stage.js';
import { STOPS } from './stops.js';
import { fa, esc, big, measureRate, keyCode, Sound } from './util.js';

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
      if (race.twist) return words(TEXT.twist) + `<div class="mission"><b>${TEXT.mission.t}</b>${TEXT.mission.p}</div>`;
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
    root.innerHTML = `<canvas aria-label="یک کامپیوتر سه‌بعدی روی میز"></canvas><div class="tags"></div>
      <section class="panel" data-p="panel" aria-live="polite"></section>
      <nav class="page"><button data-go="1" aria-label="${B.next}">${arrow}</button><b></b><button data-go="-1" aria-label="${B.prev}">${arrow}</button></nav>
      <div class="hand" hidden>${hand}</div><div class="curtain"></div><p class="points" hidden></p><p class="notice" role="status" hidden></p>`;
    this.root = root;
    this.$ = (q) => root.querySelector(q);
    this.panel = this.$('.panel');
    this.tags = this.$('.tags');
    this.hand = this.$('.hand');

    try {
      this.stage = new Stage(this.$('canvas'), {
        small: role === 'preview',
        calm,
        onStop: (stop, slow) => {
          if (slow && stop) this.sound.play(stop === 'screen' ? 'good' : 'hop');
        },
      });
    } catch (error) {
      console.warn('no 3D on this device', error);
      root.classList.add('flat');
    }

    this.tags.innerHTML = PART_IDS.map((id) => `<button class="tag" data-id="${id}" data-act='${JSON.stringify({ type: 'pick', id })}'><b>${fa(PARTS[id].n)}</b><span>${PARTS[id].fa}</span></button>`).join('');
    this.tagList = [...this.tags.children];

    root.addEventListener('pointerdown', () => this.sound.start());
    root.addEventListener('click', (e) => this.click(e));
    if (role !== 'phone') addEventListener('keydown', (e) => this.key(e));
    this.watchPointer();

    link.on('state', (s) => this.render(s)).on('point', (m) => this.point(m));
    if (link.state) this.render(link.state);
    new ResizeObserver(() => this.layout()).observe(root);
    this.layout();
    requestAnimationFrame((t) => this.loop(t));
  }

  layout() {
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    if (!w || !h) return;
    const wide = w / h > 1.15;
    this.root.classList.toggle('wide', wide);
    this.root.style.setProperty('--u', `${wide ? Math.min(w / 100, h / 56) : Math.min(w / 46, h / 88)}px`);
    this.stage?.resize(wide ? { w: w * 0.64, h } : { w, h: h * 0.55 });
  }

  allowed() {
    return this.role !== 'phone' || this.state?.turn;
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
    const act = e.target.closest('[data-act]');
    if (act) return this.act(JSON.parse(act.dataset.act));
    if (e.target.tagName !== 'CANVAS' || !this.stage) return;
    if (SCREENS[this.state.s] === 'parts' && !this.state.sel) {
      const id = this.stage.partAt(e.offsetX, e.offsetY);
      if (id) this.act({ type: 'pick', id });
    } else if (SCREENS[this.state.s] === 'box') this.act({ type: 'open' });
  }

  key(e) {
    if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const screen = SCREENS[this.state.s];
    const typing = screen === 'trip' || screen === 'power';
    const step = { ArrowLeft: 1, PageDown: 1, ArrowRight: -1, PageUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      return this.link.dispatch({ type: 'go', s: this.state.s + step });
    }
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
    if (screen === 'race' && this.state.race && !this.state.race.end && +e.key >= 1 && +e.key <= 3) {
      return this.act({ type: 'answer', i: this.state.race.i, c: 3 - +e.key });
    }
    if (!typing && e.code === 'KeyF') this.fullscreen();
    if (!typing && e.code === 'KeyM') this.sound.on = !this.sound.on;
  }

  fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  render(state) {
    const old = this.state;
    this.state = state;
    this.stage?.show(state);
    this.write();
    const score = this.$('.points');
    score.hidden = !state.score[0] && !state.score[1];
    score.innerHTML = `<span>یاسین <b>${fa(state.score[0])}</b></span><span>داداش <b>${fa(state.score[1])}</b></span>`;
    const notice = this.$('.notice');
    notice.hidden = !state.notice;
    notice.textContent = state.notice;
    this.root.dataset.screen = SCREENS[state.s];
    this.root.classList.toggle('dark', !state.power);
    this.root.classList.toggle('mine', !!state.turn);
    this.$('.page b').textContent = `${fa(state.s + 1)} از ${fa(SCREENS.length)}`;
    for (const tag of this.tagList) {
      const id = tag.dataset.id;
      tag.classList.toggle('known', state.known.includes(id));
      tag.classList.toggle('wrong', state.miss?.id === id);
    }
    this.tags.hidden = SCREENS[state.s] !== 'parts' || !!state.sel;
    if (state.race && !state.race.end && state.race.id !== old?.race?.id) this.raceAt = performance.now();
    if (old) this.hear(old, state);
  }

  hear(old, now) {
    const p = (n) => this.sound.play(n);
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
    const html = panel(state);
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
