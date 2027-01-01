// The show window: the 3D stage plus a few big words. The same code runs on
// the big monitor, in the teacher's preview and on Yasin's phone.
import { screensOf } from './state.js';
import { BUTTONS as B } from './content.js';
import { PcStage } from './pc/stage.js';
import { PARTS } from './pc/state.js';
import { PART } from './pc/words.js';
import { pcPanel } from './pc/panel.js';
import { Game, readSnap, giftLink } from './pc/game.js';
import { SIDE } from './ai/mind.js';
import { fa, Sound } from './util.js';
import { FilmStage, Pictures } from './time/stage.js';
import { Voice } from './time/voice.js';
import { saveSheet } from './time/sheet.js';
import { readFile, ear } from './media.js';
import { BitsStage } from './bits/stage.js';
import { over } from './bits/state.js';
import { LangStage } from './lang/stage.js';
import { LANG_LESSONS, isLang, langPanel } from './lang/index.js';
import { NumStage } from './num/stage.js';
import { numPanel } from './num/panel.js';
import { solved as numSolved, caught } from './num/state.js';
import { saveCard } from './num/card.js';
import { LEARN_LESSONS, learnPanel, learnSound } from './learn/index.js';
import { LearnStage } from './learn/stage.js';
import { letterLink } from './bits/letters.js';
import { bitsPanel } from './bits/panel.js';
import { AiStage } from './ai/stage.js';
import { paperBlob } from './paint/news.js';
import { aiPanel } from './ai/panel.js';
import { brainLink, nameOf } from './ai/state.js';
import { TalkStage } from './talk/stage.js';
import { talkPanel } from './talk/panel.js';
import { code } from './paint/ink.js';
import { Mouth } from './talk/mouth.js';
import { missing, radioLink } from './talk/state.js';
import { PaintStage } from './paint/stage.js';
import { paintPanel } from './paint/panel.js';
import { DuelStage } from './duel/stage.js';
import { duelPanel } from './duel/panel.js';
import { savePaper } from './duel/paper.js';
import { picker, quizLink } from './duel/state.js';
import { wayPanel } from './way/panel.js';
import { recapOn } from './way/state.js';
import { FILES, drawPage, pageJpeg, pagePdf } from './way/paper.js';
import { names } from './way/desk.js';
import { timePanel } from './time/panel.js';
import { signOf } from './call/sign.js';
import { filmSound, Recorder } from './time/film.js';
import { TIME_SCREENS } from './time/state.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      <div class="hand" hidden>${hand}</div><div class="curtain"></div><div class="held" role="status" hidden><b>یه لحظه…</b><span>احمدرضا داره یه چیزی آماده می‌کنه</span></div><button class="home" data-act='{"type":"lesson","id":"way"}' hidden>نقشه</button><p class="points" hidden></p><p class="notice" role="status" hidden></p>`;
    this.root = root;
    this.$ = (q) => root.querySelector(q);
    this.panel = this.$('.panel');
    this.tags = this.$('.tags');
    this.hand = this.$('.hand');

    this.tags.innerHTML = PARTS.map((id) => `<button class="tag" data-id="${id}" data-act='${JSON.stringify({ type: 'c.put', id })}'><span>${PART[id].fa}</span></button>`).join('');
    this.tagList = [...this.tags.children];
    this.pictures = new Pictures(link, () => this.write());
    this.mic = new Voice(() => this.write());
    this.mouth = new Mouth(() => this.write());

    root.addEventListener('pointerdown', () => (this.sound.start(), role !== 'preview' && ear().resume?.().then(() => this.tell())));
    root.addEventListener('click', (e) => this.click(e));
    root.addEventListener('change', (e) => 'pick' in e.target.dataset && this.takeFile(e.target));
    root.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = e.target.elements.q.value.trim();
      if (text) this.act({ type: e.target.dataset.send ?? 't.ask', text, ...(['bits', 'duel'].includes(this.lesson) ? { w: this.role === 'phone' || this.role === 'solo' ? 0 : 1 } : {}) });
      document.activeElement?.blur(); // the keyboard goes away
    });
    // after a press in the small copy the keyboard is there: Enter still means the green button
    if (role === 'preview') addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.repeat || e.target.tagName === 'INPUT') return;
      e.preventDefault();
      link.post({ k: 'enter' });
    });
    if (role !== 'phone') addEventListener('keydown', (e) => (role !== 'preview' && ear().resume?.(), this.key(e)));
    this.watchPointer();
    this.lamps();
    this.paper();
    this.strokes();
    this.pixels();
    this.parts();
    this.player();

    if (role === 'preview') setInterval(() => this.report(), 300);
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
      this.stage = lesson === 'way' ? null // no 3D on the map
        : lesson === 'time'
        ? new FilmStage(canvas, { small, calm, pictures: this.pictures, onChange: () => this.staged() })
        : lesson === 'bits' ? new BitsStage(canvas, { small, calm })
        : isLang(lesson) ? new LangStage(canvas, { small, calm })
        : lesson === 'num' ? new NumStage(canvas, { small, calm })
        : LEARN_LESSONS.includes(lesson) ? new LearnStage(canvas, { small, calm })
        : lesson === 'ai' ? new AiStage(canvas, { small, calm, onChange: () => this.write(), onSound: (name) => this.sound.play(name), onMiss: (x) => this.act({ type: 'a.miss', ...x }) })
        : lesson === 'talk' ? new TalkStage(canvas, { small, calm, mouth: this.mouth, onChange: () => this.write(), onSay: (list) => this.say(list), onAir: (on, id) => this.onair(on, id) })
        : lesson === 'paint' ? new PaintStage(canvas, { small, calm, mine: this.role === 'phone' || this.role === 'solo', pictures: this.pictures, onChange: () => this.write(), onSound: (name) => this.sound.play(name) })
        : lesson === 'duel' ? new DuelStage(canvas, { small, calm, onSound: (name) => this.sound.play(name) })
        : new PcStage(canvas, { small, calm, onChange: () => this.write(), onSound: (name) => this.sound.play(name) });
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
    const mute = ((this.lesson === 'time' && this.screen !== 'cast') || (this.lesson === 'talk' && ['talk', 'fake', 'gift'].includes(this.screen))) && this.role === 'show' && ear().state !== 'running';
    const text = this.state?.notice || this.own || (mute ? 'یه بار روی این صفحه کلیک کن تا صدا بیاد' : '');
    notice.hidden = !text;
    notice.textContent = text;
  }

  layout() {
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    if (!w || !h) return;
    const wide = w / h > 1.15;
    for (const tag of this.tagList) tag.wide = undefined;
    this.root.classList.toggle('wide', wide);
    this.root.style.setProperty('--u', `${wide ? Math.min(w / 100, h / 56) : Math.min(w / 46, h / 88)}px`);
    this.stage?.resize(this.root.classList.contains('full') ? { w, h } : wide ? { w: w * 0.64, h } : { w, h: h * (this.root.dataset.lesson === 'time' ? 0.45 : this.root.dataset.lesson === 'box' ? 0.5 : ['bits', 'num', ...LEARN_LESSONS].includes(this.root.dataset.lesson) ? 0.46 : 0.55) });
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
    this.link.dispatch(action);
  }

  click(e) {
    if (this.dragged) return void (this.dragged = false); // a part was carried, this is not a press
    const lab = e.target.closest('[data-lab]');
    if (lab) return void (this.allowed() && (this.role === 'solo' ? (location.hash = `#${lab.dataset.lab}`) : open(`${location.href.split('#')[0]}#${lab.dataset.lab}`)));
    const go = e.target.closest('[data-go]');
    if (go) return this.link.dispatch({ type: 'go', s: this.state.s + +go.dataset.go });
    if (e.target.closest('[data-save]') && this.lesson === 'talk') {
      this.wish = !!window.MediaRecorder && !!this.stage;
      return this.act({ type: 'w.film' });
    }
    if (e.target.closest('[data-radio]')) return void this.radio(e.target.closest('[data-radio]'));
    if (e.target.closest('[data-mic]') && this.lesson === 'talk') return void this.take();
    if (e.target.closest('[data-save]')) {
      this.wish = !!window.MediaRecorder && !!this.stage;
      return this.act({ type: 't.film' });
    }
    if (e.target.closest('[data-mic]')) return void this.record();
    if (e.target.closest('[data-sheet]')) return void saveSheet(this.state.t, this.pictures);
    if (e.target.closest('[data-gift]')) return void this.gift(e.target.closest('[data-gift]'));
    if (e.target.closest('[data-brain]')) return void this.mind(e.target.closest('[data-brain]'));
    if (e.target.closest('[data-quiz]')) return void this.quiz(e.target.closest('[data-quiz]'));
    if (e.target.closest('[data-letter]')) return void this.letter(e.target.closest('[data-letter]'));
    if (e.target.closest('[data-news]')) return void this.newspaper(e.target.closest('[data-news]'));
    if (e.target.closest('[data-numcard]')) return void saveCard(this.state.n, this.role === 'phone' || this.role === 'solo');
    const paper = e.target.closest('[data-paper]');
    if (paper) return void savePaper(paper.dataset.paper, this.state);
    const mine = e.target.closest('[data-savedoc]');
    if (mine) return void this.saveDoc(mine);
    const act = e.target.closest('[data-act]');
    if (act) return this.act(JSON.parse(act.dataset.act));
    if (e.target.tagName !== 'CANVAS' || !this.stage || ['bits', 'num', 'ai', ...LEARN_LESSONS, ...LANG_LESSONS].includes(this.lesson)) return; // see lamps() and paper()
    if (this.lesson === 'talk') {
      if (this.state.w.film) return;
      const i = this.screen === 'talk' && this.stage.told >= this.state.w.say.length ? this.stage.pieceAt(e.offsetX, e.offsetY) : -1;
      return void (i >= 0 && this.act({ type: 'w.pick', i }));
    }
    if (this.lesson === 'duel') {
      const i = this.screen === 'oral' && this.state.d.c === null ? this.stage.cardAt(e.offsetX, e.offsetY) : -1;
      const w = picker(this.state.d);
      return void (i >= 0 && (this.role !== 'phone' || w === 0) && this.act({ type: 'd.card', i, w }));
    }
    if (this.lesson === 'paint') return; // see strokes()
    if (this.lesson === 'time') {
      const i = this.stage.film ? -1 : this.stage.cellAt(e.offsetX, e.offsetY);
      return void (i >= 0 && this.act({ type: 't.shot', i }));
    }
    if (this.screen === 'build') {
      const id = this.stage.partAt(e.offsetX, e.offsetY);
      if (id) this.act({ type: 'c.put', id });
    }
  }

  key(e) {
    if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const { screen } = this;
    if (this.state.c?.run && this.lesson === 'box' && /^Arrow(Left|Right)$/.test(e.key)) return e.preventDefault(), this.steer(e.key);
    const step = { ArrowLeft: 1, PageDown: 1, ArrowRight: -1, PageUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      return this.link.dispatch({ type: 'go', s: this.state.s + step });
    }
    if (this.lesson === 'duel' && +e.key >= 1 && +e.key <= 6) return this.act({ type: 'd.tap', w: this.role === 'solo' ? 0 : 1, i: +e.key - 1 });
    if (this.lesson === 'talk' && this.state.w.film && e.key === 'Escape') return this.act({ type: 'w.stop' });
    if (this.filming && e.key === 'Escape') return this.act({ type: 't.stop' });
    if (e.code === 'KeyF') this.fullscreen();
    if (e.code === 'KeyM') this.sound.on = !this.sound.on;
  }

  /** Lamps are pressed or, in the picture, painted by dragging. */
  lamps() {
    let brush = null;
    const hit = (e) => (this.lesson === 'bits' && this.stage && e.target.tagName === 'CANVAS' ? this.stage.lampAt(e.offsetX, e.offsetY) : -1);
    this.root.addEventListener('pointerdown', (e) => {
      if (['num', ...LEARN_LESSONS, ...LANG_LESSONS].includes(this.lesson) && this.stage && e.target.tagName === 'CANVAS') {
        const action = this.stage.pick(e.offsetX, e.offsetY);
        return void (action && this.act(action));
      }
      const i = hit(e);
      if (i < 0) return;
      if (this.screen !== 'stamp') return this.act({ type: 'b.flip', i });
      brush = !((this.state.b.pic[i >> 3] >> (i & 7)) & 1);
      this.act({ type: 'b.dot', i, on: brush });
    });
    this.root.addEventListener('pointermove', (e) => {
      if (e.buttons && this.stage && e.target.tagName === 'CANVAS' && LEARN_LESSONS.includes(this.lesson)) {
        const action = this.stage.pick(e.offsetX, e.offsetY, true);
        return void (action && this.act(action));
      }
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
      if (dots.length) this.act({ type: 'a.ink', d: dots });
      dots = [];
    };
    // in the game the robot fires by itself as soon as the hand rests
    let fire = null;
    const rest = () => {
      if (last < 0 || this.lesson !== 'ai' || this.screen !== 'game') return;
      const { g } = this.state.a;
      clearTimeout(fire);
      fire = setTimeout(() => {
        clearTimeout(timer);
        send();
        if (g && this.state.a.g?.id === g.id && this.state.a.g.n === g.n) this.act({ type: 'a.cast', id: g.id, n: g.n });
      }, 900);
    };
    const stroke = (e) => {
      const i = this.lesson === 'ai' && this.stage && e.target.tagName === 'CANVAS' && this.allowed() ? this.stage.dotUnder(e.offsetX, e.offsetY) : -1;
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
      clearTimeout(fire);
      stroke(e);
    });
    this.root.addEventListener('pointermove', (e) => last >= 0 && e.buttons && stroke(e));
    for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => (rest(), (last = -1)));
  }

  /** Drawing with lines: seen here at once, sent on in small bundles. */
  strokes() {
    let last = null;
    let points = '';
    let fresh = true;
    let timer = null;
    const send = () => {
      clearTimeout(timer);
      timer = null;
      if (points) this.act({ type: 'p.ink', d: points, n: fresh });
      fresh = false;
      points = '';
    };
    const under = (e) => (this.lesson === 'paint' && this.stage && e.target.tagName === 'CANVAS' && this.allowed() ? this.stage.pointUnder(e.offsetX, e.offsetY) : null);
    const put = (at, first) => {
      last = at;
      points += code(at);
      this.stage.wetInk(at, first);
      timer ??= setTimeout(send, 90);
    };
    this.root.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || (e.pointerType === 'touch' && !e.isPrimary)) return;
      send();
      last = null;
      const at = under(e);
      if (!at) return;
      fresh = true;
      put(at, true);
    });
    this.root.addEventListener('pointermove', (e) => {
      if (!last || !e.buttons || (e.pointerType === 'touch' && !e.isPrimary)) return;
      const at = under(e);
      if (at && Math.hypot(at[0] - last[0], at[1] - last[1]) >= 2) put(at, false);
    });
    for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => last && (send(), (last = null)));
  }

  /** His front page as a picture: into his friends' chat, or into Downloads. */
  async newspaper(button) {
    const blob = await paperBlob(this.state.p, this.pictures);
    const file = new File([blob], 'rooznameh-yasin.jpg', { type: 'image/jpeg' });
    try {
      if (this.role !== 'show' && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: 'روزنامه‌ی یاسین' });
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
    keepFile(blob, file.name);
    button.textContent = 'توی دانلودهاست!';
  }

  // ---- the computer he builds: carrying parts, drawing dots, playing ----

  /** A part follows the finger and goes in where it is let go over the case. */
  parts() {
    const at = (e) => {
      const box = this.root.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };
    let from = null;
    this.root.addEventListener('pointerdown', (e) => {
      this.dragged = false;
      if (this.lesson !== 'box' || this.screen !== 'build' || !this.stage || !this.allowed() || e.button > 0) return;
      const [x, y] = at(e);
      const id = e.target.closest('.tag')?.dataset.id ?? (e.target.tagName === 'CANVAS' ? this.stage.partAt(x, y) : null);
      from = id ? { id, x, y } : null;
    });
    addEventListener('pointermove', (e) => {
      if (!from) return;
      const [x, y] = at(e);
      if (!this.dragging && Math.hypot(x - from.x, y - from.y) < 9) return;
      this.dragging = from.id;
      this.stage?.carry(from.id, this.stage.planeAt(x, y));
    });
    const end = (e) => {
      if (!from) return;
      const { id } = from;
      from = null;
      if (!this.dragging) return; // only a press, see click()
      const [x, y] = at(e);
      this.dragging = null;
      this.dragged = e.type === 'pointerup';
      setTimeout(() => (this.dragged = false), 60);
      this.stage?.carry(null);
      if (e.type === 'pointerup' && this.stage?.overCase(x, y)) this.act({ type: 'c.put', id });
      this.link.sendPoint({ w: this.stage?.planeAt(x, y) ?? [0, 0, 0], d: 0 });
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
  }

  /** The hero is drawn dot by dot: seen here at once, sent on in small bundles. */
  pixels() {
    let last = -1;
    let dots = [];
    let timer = null;
    const send = () => {
      timer = null;
      if (dots.length) this.act({ type: 'c.ink', v: this.state.c.pen, d: dots });
      dots = [];
    };
    const stroke = (e) => {
      const i = this.lesson === 'box' && this.screen === 'make' && this.stage && e.target.tagName === 'CANVAS' && this.allowed() ? this.stage.dotAt(e.offsetX, e.offsetY) : -1;
      if (i < 0) return (last = -1);
      const a = last < 0 ? i : last;
      const [x0, y0, x1, y1] = [a % 16, a >> 4, i % 16, i >> 4];
      const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      const fresh = Array.from({ length: steps + 1 }, (_, k) => Math.round(y0 + ((y1 - y0) * k) / steps) * 16 + Math.round(x0 + ((x1 - x0) * k) / steps));
      last = i;
      this.stage.wetInk(fresh, this.state.c.pen);
      dots = [...new Set([...dots, ...fresh])];
      timer ??= setTimeout(send, 90);
    };
    this.root.addEventListener('pointerdown', (e) => ((last = -1), stroke(e)));
    this.root.addEventListener('pointermove', (e) => e.buttons && stroke(e));
    addEventListener('pointerup', () => (last = -1));
  }

  /** Whoever touches the field first, plays; that device counts and tells the others. */
  player() {
    this.me = Math.random().toString(36).slice(2, 10);
    const steer = (e) => {
      const run = this.lesson === 'box' && this.state?.c.run;
      if (!run || !this.stage || e.target.tagName !== 'CANVAS') return;
      if (run.by && run.by !== this.me) return;
      const f = this.stage.fieldAt(e.offsetX, e.offsetY);
      if (!f) return;
      this.want = f.x;
      if (this.game) this.game.want = f.x;
      if (!run.by && e.type === 'pointerdown') this.claim();
    };
    this.root.addEventListener('pointerdown', steer);
    this.root.addEventListener('pointermove', steer);
  }
  claim() {
    this.act({ type: 'c.claim', by: this.me, w: this.role === 'phone' || this.role === 'solo' ? 0 : 1 });
  }
  steer(key) {
    if (!this.state.c.run.by) return this.claim();
    if (this.game) this.game.want = Math.min(0.94, Math.max(0.06, this.game.x + (key === 'ArrowLeft' ? -0.24 : 0.24)));
  }
  play(dt) {
    const { game, stage } = this;
    if (!stage || this.lesson !== 'box') return;
    if (game) {
      const [score, lives] = [game.score, game.lives];
      for (let left = Math.min(dt, 0.25); left > 0; left -= 1 / 60) game.step(Math.min(left, 1 / 60));
      if (game.score > score) this.sound.play('hop');
      if (game.lives < lives) this.sound.play('bad');
      stage.view = game;
      const now = performance.now();
      if (now - (this.told ?? 0) > 90 || game.over) {
        this.told = now;
        this.link.sendPoint({ g: [game.id, ...game.snap()] });
      }
      if (game.over && !game.sent) {
        game.sent = true;
        this.act({ type: 'c.done', id: game.id, score: game.score });
      }
    } else if (this.seen && this.state.c.run?.id === this.seen.id) {
      // between two messages everything moves on evenly
      const { a, b, at } = this.seen;
      const k = Math.min(1.5, (performance.now() - at) / 95);
      const mix = (u, v) => (u === undefined ? v : u + (v - u) * k);
      stage.view = { ...b, x: mix(a?.x, b.x), things: b.things.map((x) => ({ ...x, y: mix(a?.things.find((o) => o.n === x.n)?.y, x.y) })) };
    }
  }
  /** The game of somebody else, a few times a second. */
  watch([id, ...rest]) {
    const b = readSnap(rest);
    if (!b || this.state?.c?.run?.id !== id || this.game) return;
    const a = this.seen?.id === id ? this.seen.b : null;
    if (a && b.score > a.score) this.sound.play('hop');
    if (a && b.lives < a.lives) this.sound.play('bad');
    this.seen = { id, a, b, at: performance.now() };
  }
  /** His game as a link: the phone's own window for sending, or the clipboard. */
  gift(button) {
    const { name } = this.state.c;
    return this.give(button, { title: name, text: `${name} رو خودم ساختم! رکوردت چند می‌شه؟`, url: giftLink(this.state.c) });
  }
  /** His secret letter as a link. */
  letter(button) {
    const { msg: text, pic, rgb, q } = this.state.b;
    return this.give(button, { title: 'نامه‌ی مخفی', text: 'برات یه نامه‌ی مخفی نوشتم. می‌تونی رمزش رو باز کنی؟', url: letterLink({ text, pic, rgb, from: q?.w ? 'داداشِ یاسین' : 'یاسین' }) });
  }
  /** His own quiz as a link. */
  quiz(button) {
    return this.give(button, { title: 'مسابقه‌ی یاسین', text: 'این مسابقه رو خودم چیدم. چند می‌شی؟', url: quizLink({ name: 'یاسین', q: this.state.d.q }) });
  }
  /** His own AI as a link. */
  mind(button) {
    const { a } = this.state;
    return this.give(button, { title: nameOf(a), text: `${nameOf(a)} رو خودم ساختم و خودم بهش یاد دادم! ببین خطِ تو رو هم می‌خونه؟`, url: brainLink(a) });
  }
  /** His talking robot as a link: the sentences, never the voice. */
  radio(button) {
    const nm = nameOf(this.state.a);
    return this.give(button, { title: `رادیو ${nm}`, text: `${nm} رو خودم ساختم! جمله‌هایی می‌گه که هیچ‌کس ننوشته. صدای خودت رو بهش بده!`, url: radioLink(this.state.w, nm) });
  }

  // ---- the robot that talks ----

  /** One piece after the other from his microphone. */
  async take() {
    if (!this.allowed()) return;
    if (this.mouth.phase) return void this.mouth.stop();
    const done = new Set();
    let sending = Promise.resolve();
    let told = -2;
    await this.mouth.session(() => {
      const i = this.lesson === 'talk' && this.screen === 'voice' ? missing(this.state.w).find((x) => !done.has(x)) ?? -1 : -1;
      if (i !== told) this.act({ type: 'w.rec', i: (told = i) });
      return i;
    }, (i, { blob, a, b }) => {
      done.add(i);
      this.sound.play('click');
      sending = sending.then(() => this.link.offer(blob, { type: 'w.voice', i, a, b })).catch(() => {});
    });
    this.act({ type: 'w.rec', i: -1 });
    this.busy('صدات داره می‌ره…');
    await sending;
    this.busy('');
  }
  /** The stage says these pieces now: his voice, or a beeping robot where it is missing. */
  say(list) {
    if (!this.sound.on) return;
    const voices = list.map((x) => x.v && this.pictures.voice(x.v[0]));
    this.soundOf((ctx, out) => {
      const now = ctx.currentTime + 0.02;
      const to = ctx.createGain();
      to.connect(out);
      if (this.tape) to.connect(this.tape);
      list.forEach((x, k) => {
        const at = now + x.at;
        const g = ctx.createGain();
        g.connect(to);
        if (voices[k]) {
          const data = voices[k].getChannelData(0);
          const { sampleRate } = voices[k];
          let peak = 0.02;
          for (let i = Math.floor(x.v[1] * sampleRate); i < Math.min(data.length, x.v[2] * sampleRate); i += 5) peak = Math.max(peak, Math.abs(data[i]));
          const loud = Math.min(8, 0.85 / peak);
          g.gain.setValueAtTime(0, at);
          g.gain.linearRampToValueAtTime(loud, at + 0.015);
          g.gain.setValueAtTime(loud, at + x.d - 0.03);
          g.gain.linearRampToValueAtTime(0, at + x.d);
          const node = ctx.createBufferSource();
          node.buffer = voices[k];
          node.connect(g);
          node.start(at, x.v[1], x.d);
          return;
        }
        const n = Math.max(2, Math.round([...x.text].length / 2));
        for (let i = 0; i < n; i++) {
          const o = ctx.createOscillator();
          o.type = 'square';
          o.frequency.value = 190 + ((x.text.charCodeAt(i * 2) || 7) * 53) % 260;
          const s = at + (i * x.d) / n;
          const e = ctx.createGain();
          e.gain.setValueAtTime(0, s);
          e.gain.linearRampToValueAtTime(0.07, s + 0.01);
          e.gain.linearRampToValueAtTime(0, s + (x.d / n) * 0.85);
          o.connect(e).connect(g);
          o.start(s);
          o.stop(s + x.d / n);
        }
      });
    });
  }
  /** The radio show begins (true), is over (null) or was stopped (false). */
  onair(on, x) {
    if (on === null) return this.act({ type: 'w.stop', id: x });
    this.root.classList.toggle('full', on);
    this.layout();
    this.whole = !on && x;
    if (on) {
      if (this.wish) this.record3d();
      this.jingle();
    } else this.reel?.();
    this.wish = false;
    this.write();
  }
  jingle() {
    this.soundOf((ctx, out) => [392, 523, 659, 784, 1047].forEach((f, i) => {
      const t = ctx.currentTime + 0.25 + i * 0.16;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g).connect(out);
      if (this.tape) g.connect(this.tape);
      o.start(t);
      o.stop(t + 0.75);
    }));
  }
  /** Keeps the show as a film: the picture of the stage with its sound. */
  record3d() {
    const mimeType = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x));
    const canvas = this.$('.world');
    try {
      // always the same size, whatever the window is
      const copy = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 });
      const g = copy.getContext('2d');
      const stream = copy.captureStream(30);
      this.tape = ear().createMediaStreamDestination();
      for (const track of this.tape.stream.getAudioTracks()) stream.addTrack(track);
      const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6e6 });
      const bits = [];
      let whole = false;
      rec.ondataavailable = (e) => e.data.size && bits.push(e.data);
      this.copy = () => {
        const k = Math.max(1280 / canvas.width, 720 / canvas.height);
        g.drawImage(canvas, (1280 - canvas.width * k) / 2, (720 - canvas.height * k) / 2, canvas.width * k, canvas.height * k);
      };
      rec.onstop = () => {
        if (!whole) return;
        const type = mimeType.includes('mp4') ? 'mp4' : 'webm';
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(bits, { type: `video/${type}` })), download: `radio-yasin.${type}` });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      };
      this.reel = () => {
        whole = this.whole;
        this.reel = this.copy = this.tape = null;
        rec.stop();
      };
      rec.start(1000);
    } catch (error) {
      console.warn('no film', error);
      this.reel = this.copy = this.tape = null;
      this.busy('این دستگاه نمی‌تونه ضبط کنه. روی لپ‌تاپ ضبطش کنید.');
      setTimeout(() => this.busy(''), 5000);
    }
  }
  async give(button, what) {
    const { url } = what;
    try {
      if (navigator.share && this.role !== 'show' && this.role !== 'preview') return await navigator.share(what);
      await navigator.clipboard.writeText(url);
      button.textContent = 'کپی شد!';
    } catch (error) {
      if (error?.name !== 'AbortError') prompt('این لینکته:', url);
    }
  }

  fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  /** The small copy tells the teacher window which buttons it has, so that nothing stands there twice. */
  report() {
    const list = [...this.root.querySelectorAll('.panel [data-act], .panel [data-send], .tags [data-act]')].filter((b) => b.offsetWidth && !b.disabled).map((b) => b.dataset.act ?? b.dataset.send);
    if (String(list) === this.told) return;
    this.told = String(list);
    this.link.post({ k: 'has', list });
  }

  render(state) {
    const old = this.state;
    const held = !!state.hold && (this.role === 'phone' || this.role === 'show');
    this.$('.held').hidden = !held;
    if (held !== !!this.dimmed) this.sound.on = !held; // M still switches the sound off by hand
    this.dimmed = held;
    this.state = state;
    if (old?.lesson === 'talk' && state.lesson !== 'talk') this.mouth.stop(), this.reel?.();
    this.world(state.lesson);
    if (state.lesson !== 'time' && this.filming) this.hush(), (this.filming = this.recorder = null);
    this.stage?.show(state);
    if (state.lesson === 'time' && (this.stage?.film ?? null) !== (this.filming ?? null)) this.staged();
    this.write();
    const score = this.$('.points');
    score.hidden = state.lesson === 'duel' || !state.score[0] && !state.score[1];
    score.innerHTML = `<span>یاسین <b>${fa(state.score[0])}</b></span><span>داداش <b>${fa(state.score[1])}</b></span>`;
    this.tell();
    this.root.dataset.screen = state.lesson === 'way' && recapOn(state) ? 'quiz' : this.screen; // the question from last time looks like one of the quiz
    this.$('.home').hidden = this.role !== 'solo' || this.link.visit || state.lesson === 'way';
    this.root.classList.toggle('dark', state.lesson === 'box' && this.screen === 'power' && !state.c.on);
    this.root.classList.toggle('mine', !!state.turn);
    this.$('.page b').textContent = `${fa(state.s + 1)} از ${fa(screensOf(state).length)}`;
    if (this.role === 'phone') this.$('.page b').prepend(Object.assign(document.createElement('i'), { className: 'mark', textContent: signOf(this.link.room, state)[0] }));
    const pc = state.lesson === 'box' ? state.c : null;
    for (const tag of this.tagList) tag.hidden = !pc || pc.in.includes(tag.dataset.id);
    this.tags.hidden = this.screen !== 'build';
    if (!pc?.run || pc.run.id !== this.game?.id) this.game = null;
    if (pc?.run?.by === this.me && !this.game) this.game = Object.assign(new Game(pc.game), { id: pc.run.id, want: this.want ?? 0.5 });
    if (old) this.hear(old, state);
    if (this.role === 'preview') this.report();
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
    if (now.lesson === 'way') {
      const [a, b] = [old.m, now.m];
      if (a === b) return;
      if (b.q && a.q && b.q.no.length > a.q.no.length) p('bad');
      else if (b.q?.end ? !a.q?.end : b.q?.r && !a.q?.r) p('good');
      else p('hop');
      return;
    }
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
      if ((b.full && !a.full) || (b.q?.no ?? 0) > (a.q?.no ?? 0)) p('bad');
      else if ((over(b.q) && !over(a.q)) || (b.wall && !a.wall && !b.q)) p('good');
      else if (b.word.length > a.word.length || (b.q && a.q && b.q.i > a.q.i) || b.n > a.n || (b.six && !a.six)) p('hop');
      else if (b.q && !a.q) p('open');
      else p('click');
      return;
    }
    if (isLang(now.lesson)) {
      const [a, b] = [old.l, now.l];
      if (old.s === now.s && a !== b) p(b.no > a.no ? 'bad' : b.ok > a.ok ? 'good' : 'click');
      return;
    }
    if (now.lesson === 'num') {
      const [a, b] = [old.n, now.n];
      if (old.s !== now.s || a === b) return;
      const right = (n) => numSolved(n, this.screen) || (this.screen === 'phone' && caught(n)) || n.id !== null;
      if (b.no > a.no || (b.boom && !a.boom)) p('bad');
      else if ((right(b) && !right(a)) || b.w.length > a.w.length) p('good');
      else if (b.u > a.u) p('open');
      else if (b.x > a.x || b.h > a.h || (b.t && b.t !== a.t)) p('hop');
      else p(this.screen === 'scale' ? 'thud' : 'click');
      return;
    }
    if (LEARN_LESSONS.includes(now.lesson)) return void (old.s === now.s && old.learn !== now.learn && p(learnSound(old, now)));
    if (now.lesson === 'ai') {
      const [a, b] = [old.a, now.a];
      if (old.s !== now.s || a === b) return;
      if (b.g || a.g) return; // the field makes its own sounds
      if (b.v && b.v !== a.v) return p(b.v[0] === b.v[1] ? 'good' : 'bad');
      if (b.ex.length > a.ex.length || b.box !== a.box) p('open');
      else if (b.sp.length > a.sp.length) p('hop');
      else if (b.ink === a.ink || b.ink.every((r) => !r) || b.q !== a.q) p('click');
      return;
    }
    if (now.lesson === 'talk') {
      const [a, b] = [old.w, now.w];
      if (old.s !== now.s || a === b || this.mouth.phase || b.rec >= 0 || a.rec >= 0 || b.vo !== a.vo) return; // quiet, please
      if (b.say !== a.say || b.film !== a.film || (b.trap && b.trap.a === null)) return; // the robot speaks
      if (b.trap && b.trap.a !== a.trap?.a) p(b.fool > a.fool ? 'good' : 'bad');
      else if ((b.open && !a.open) || b.like.length > a.like.length || (b.end && !a.end) || (b.safe && !a.safe) || (b.bk.length === 12 && a.bk.length < 12)) p('good');
      else p(b.bk.length > a.bk.length ? 'hop' : 'click');
      return;
    }
    if (now.lesson === 'paint') {
      const [a, b] = [old.p, now.p];
      if (old.s !== now.s || a === b || b.ink.length > a.ink.length || b.sk.length > a.sk.length) return;
      if (b.v !== null && a.v === null) p(b.hits > a.hits ? 'good' : 'bad');
      else if (b.fail && !a.fail) p('bad');
      else if (b.pic !== a.pic || b.np !== a.np || b.st !== a.st || b.c !== a.c) return; // the stage makes these sounds
      else if (b.hid && b.lv === 3 && a.lv === 2) p('good');
      else if (b.ink === a.ink && b.sk === a.sk) p(b.lv !== a.lv || b.hid !== a.hid || b.busy !== a.busy ? 'brush' : b.nm !== a.nm || b.dd !== a.dd ? 'hop' : 'click');
      return;
    }
    if (now.lesson === 'duel') {
      const [a, b] = [old.d, now.d];
      if (old.s !== now.s || a === b) return;
      const [x, y] = [a.r[now.s], b.r[now.s]];
      const mine = this.role === 'phone' || this.role === 'solo' ? 0 : 1; // the steps of the other one are quiet
      if (y?.on && !x.on) [0, 0.35, 0.7].forEach((delay) => this.sound.tone(1250, 0.6, { delay, type: 'triangle', gain: 0.12 }));
      else if (b.pts[0] + b.pts[1] > a.pts[0] + a.pts[1]) p('good');
      else if (b.pool !== a.pool) p('thud');
      else if (y && y.h[1 - mine] !== x.h[1 - mine]) return;
      else if (b.cold.some((c, i) => c !== a.cold[i])) b.cold[mine] === 2 && p('bad');
      else p(y && y.h[mine] !== x.h[mine] ? 'hop' : 'click');
      return;
    }
    const [a, b] = [old.c, now.c];
    if (old.s !== now.s || a === b || b.game?.h !== a.game?.h) return;
    if (b.no && b.no.n !== a.no?.n) p('bad');
    else if (b.in.length !== a.in.length) p('thud');
    else if (now.s === 0 && b.on !== a.on) p(!b.on ? 'off' : b.in.length === 7 ? 'good' : b.in.includes('psu') && b.in.includes('board') ? 'on' : 'click');
    else if (now.s === 3 && b.on !== a.on) p(b.on ? 'on' : 'off');
    else if (b.disk !== a.disk || (a.run && !b.run && b.end.score !== null) || (b.game?.r ?? 0) > (a.game?.r ?? 0)) p('good');
    else p('click');
  }

  write() {
    const { state } = this;
    if (!state) return;
    const html = state.lesson === 'way' ? wayPanel(state, this.role) : isLang(state.lesson) ? langPanel(state) : state.lesson === 'time' ? timePanel(state, this.stage, this.mic) : state.lesson === 'bits' ? bitsPanel(state, this.role) : state.lesson === 'num' ? numPanel(state) : LEARN_LESSONS.includes(state.lesson) ? learnPanel(state) : state.lesson === 'ai' ? aiPanel(state, this.stage) : state.lesson === 'talk' ? talkPanel(state, this.stage, this.mouth, this.role) : state.lesson === 'paint' ? paintPanel(state, this.stage, this.role) : state.lesson === 'duel' ? duelPanel(state, this.role) : pcPanel(state, this.stage);
    if (html === this.html) return void this.pages();
    this.html = html;
    const typed = this.panel.contains(document.activeElement) && document.activeElement.name === 'q' ? document.activeElement.value : null;
    this.panel.innerHTML = html;
    this.pages();
    const field = typed !== null && this.panel.querySelector('[name=q]');
    if (field) (field.value = typed), field.focus();
    // some panels name their moment: numbers may change without the words jumping
    const moment = html.match(/^<!--(.*?)-->/)?.[1];
    if (moment && moment === this.moment) return;
    this.moment = moment;
    this.panel.classList.remove('in');
    void this.panel.offsetWidth;
    this.panel.classList.add('in');
  }

  /** The finished page as his brother gave it. Alone on one device (`#solo`) it is drawn here. */
  async doc(kind, width) {
    if (this.role === 'solo') return pageJpeg(await drawPage(kind, this.state, { names: names(), pictures: this.pictures, width }));
    const id = this.state.m.give?.[kind];
    return id && (this.link.paper ? this.link.paper(id) : this.link.media(id));
  }
  /** Shows the two pages of the end. */
  async pages() {
    for (const c of this.panel.querySelectorAll('[data-doc]')) {
      const kind = c.dataset.doc;
      const now = this.role === 'solo' ? JSON.stringify(this.state.g) : this.state.m.give?.[kind];
      if (c.drawn === now) continue;
      c.drawn = now;
      const save = this.panel.querySelector(`[data-savedoc="${kind}"]`);
      const words = (c.words ??= save.textContent);
      save.disabled = true;
      const count = setInterval(() => (save.textContent = `داره می‌رسه… ${this.link.part ? `${fa(Math.round(this.link.part(now) * 100))}٪` : ''}`), 400);
      const blob = await this.doc(kind, 1700);
      clearInterval(count);
      if (!blob || c.drawn !== now) continue;
      save.textContent = words;
      const page = await createImageBitmap(blob);
      // as many dots as the screen shows: a big picture drawn small in one step gets rough
      const width = Math.min(page.width, Math.round((c.clientWidth || 600) * Math.min(3, Math.max(2, devicePixelRatio))));
      [c.width, c.height] = [width, Math.round((width * page.height) / page.width)];
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(page, 0, 0, c.width, c.height);
      save.disabled = false;
    }
  }
  /** A page as a PDF into his downloads. An iPhone asks where to put it. */
  async saveDoc(button) {
    const kind = button.dataset.savedoc;
    const pdf = await pagePdf(await this.doc(kind, 2480));
    const file = new File([pdf], FILES[kind], { type: 'application/pdf' });
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
      try {
        return await navigator.share({ files: [file] });
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    keepFile(pdf, file.name);
    button.textContent = 'توی دانلودهاست!';
  }

  // ---- the hand: where the other one is pointing ----

  watchPointer() {
    if (this.role === 'solo') return;
    let last = 0;
    let trail = null;
    const send = (e, down) => {
      if (this.game) return; // the game itself is on the line
      const box = this.root.getBoundingClientRect();
      if (this.dragging && this.stage?.planeAt) return this.link.sendPoint({ w: this.stage.planeAt(e.clientX - box.left, e.clientY - box.top), c: this.dragging, d: down });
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
    if (m.g) return this.watch(m.g);
    if (this.lesson === 'box' && !this.dragging) this.stage?.carry(m.c ?? null, m.w);
    this.pointing = m;
    this.hand.hidden = false;
    this.hand.classList.toggle('guest', m.who === 'guest');
    this.hand.classList.toggle('press', !!m.d);
    clearTimeout(this.handTimer);
    this.handTimer = setTimeout(() => {
      this.hand.hidden = true;
      this.pointing = null;
      this.at = null;
      if (!this.dragging && this.lesson === 'box') this.stage?.carry(null);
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
    if (!this.state || this.asleep) return; // asleep: the studios are open over it, see lab/alone.js
    if (this.stage) {
      this.stage.frame(dt);
      this.copy?.();
      if (this.stage.film && this.recorder) this.recorder.frame(this.stage.film.t, this.stage.info());
      if (this.stage.film) this.whole = this.stage.film.t > this.stage.film.long - 0.5;
      this.keepQuick(dt);
      if (!this.tags.hidden) {
        for (const tag of this.tagList) {
          if (tag.hidden) continue;
          const { x: mid, y } = this.stage.labelAt(tag.dataset.id);
          const half = (tag.wide ??= tag.offsetWidth) / 2;
          const x = Math.min(this.stage.region.w - half, Math.max(half, mid)); // names stay in the picture
          tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        }
      }
    }
    this.placeHand(dt);
    this.play(dt);
    if (this.stage?.learning != null) {
      const bar = this.panel.querySelector('[data-learn]');
      if (bar) {
        bar.style.width = `${(this.stage.learning * 100).toFixed(1)}%`;
        bar.nextElementSibling.textContent = `${fa(Math.round(this.stage.learned * 100))}٪ از نمونه‌ها درست`;
      }
    }
    const heat = this.stage?.heat && this.panel.querySelector('[data-heat]');
    if (heat) heat.textContent = fa(Math.round(this.stage.heat));
  }

  /** A weak device gets a softer picture instead of a jerky one. */
  keepQuick(dt) {
    if (dt <= 0 || dt > 0.5) return;
    this.pace = (this.pace ?? 0.016) * 0.96 + dt * 0.04;
    this.frames = (this.frames ?? 0) + 1;
    if (this.frames > 60 && this.pace > 0.034 && this.role !== 'preview') {
      this.frames = 0;
      if (this.stage.ratio > 0.75) this.stage.ratio = Math.max(0.75, this.stage.ratio * 0.75);
      else if (this.stage.key?.castShadow) this.stage.key.castShadow = false;
      else return;
      this.stage.resize();
    }
  }
}

export function keepFile(blob, name) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const hand = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M4 3l31 25-14 2 9 17-8 4-9-17L4 45z" fill="#fff6e4" stroke="#0c2b2a" stroke-width="3.5" stroke-linejoin="round"/></svg>';
