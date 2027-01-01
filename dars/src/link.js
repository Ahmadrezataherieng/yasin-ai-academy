// Carries the lesson between windows and devices.
//   teacher (hub)  -> big monitor, preview  : window messages, no internet needed
//   teacher (hub)  -> Yasin's phone         : the small relay on the internet
// Only the hub changes the state. Everyone else asks for an action.
import { initial, reduce, forPhones, GUEST_ACTIONS } from './state.js';
import { initialPc } from './pc/state.js';
import { initialBits } from './bits/state.js';
import { initialNum } from './num/state.js';
import { initialLang } from './lang/index.js';
import { initialAi } from './ai/state.js';
import { initialTalk } from './talk/state.js';
import { initialPaint } from './paint/state.js';
import { keepDuel } from './duel/state.js';
import { initialTime } from './time/state.js';
import { answerOf, noCalls, seeCalls, takeCall } from './call/inbox.js';
import { Watch } from './call/watch.js';
import { Collector, dropBlob, forPhone, loadBlob, newId, saveBlob, sendPieces } from './media.js';

const isPaper = (state, id) => Object.values(state?.m?.give ?? {}).includes(id);
const APP = 'yasin-dars';
const MINE = typeof VERSION === 'number' ? VERSION : 0; // seconds of the build, see build.mjs

/** Loads the newest page. The address changes a little, so no old copy comes out of a cache. */
export function renew(version) {
  location.replace(`${location.href.split(/[?#]/)[0]}?v=${version}${location.hash}`);
}
/** A window that is older than the teacher's renews itself, once per version. */
function keepUp(version) {
  if (!(version > MINE) || sessionStorage.getItem('dars-renewed') === String(version)) return false;
  sessionStorage.setItem('dars-renewed', version);
  renew(version);
  return true;
}
const HOME = 'https://dars.ahmadreza.de';

const params = new URLSearchParams(location.hash.slice(1));
const local = params.get('relay');
const RELAY = local && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(local) ? local : HOME;
export const lineUrl = (path, query) => `${RELAY.replace(/^http/, 'ws')}${path}?${query}`;
/** Where voices go, see voice/wire.js. */
export const voiceUrl = (query) => `${RELAY}/voice?${query}`;
const CAN = globalThis.document?.createElement('audio').canPlayType('audio/webm; codecs=opus') ? 'webm' : 'mp4'; // older iPhones know no webm
const socketUrl = (query) => lineUrl('/live', query);

class Emitter {
  handlers = {};
  on(name, fn) {
    (this.handlers[name] ??= []).push(fn);
    return this;
  }
  emit(name, value) {
    for (const fn of this.handlers[name] ?? []) fn(value);
  }
}

const read = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** A socket that comes back by itself. */
class Line extends Emitter {
  constructor(query) {
    super();
    this.query = query;
    this.wait = 700;
    this.connect();
  }
  connect() {
    clearTimeout(this.timer);
    clearInterval(this.beat);
    if (this.ws) { // never two lines at once
      this.ws.onopen = this.ws.onmessage = this.ws.onclose = null;
      this.ws.close();
    }
    this.stopped = false;
    let opened = false;
    const ws = (this.ws = new WebSocket(socketUrl(this.query)));
    const patience = setTimeout(() => ws.close(), 9000);
    ws.onopen = () => {
      opened = true;
      clearTimeout(patience);
      this.wait = 700;
      this.heard = Date.now();
      this.beat = setInterval(() => {
        if (Date.now() - this.heard > 32000) return ws.close();
        if (ws.readyState === 1) ws.send('ping'); // a line that is just closing says nothing
      }, 10000);
      this.emit('open');
    };
    ws.onmessage = (e) => {
      this.heard = Date.now();
      if (e.data !== 'pong') this.emit('message', read(e.data));
    };
    ws.onclose = (e) => {
      clearTimeout(patience);
      clearInterval(this.beat);
      this.emit('close', { opened, code: e.code });
      if (e.code === 4001) return void (this.stopped = true);
      this.timer = setTimeout(() => this.connect(), this.wait);
      this.wait = Math.min(this.wait * 1.7, 15000);
    };
  }
  /** The device was asleep or offline: do not wait for the next try. */
  wake() {
    if (this.stopped || (this.ws.readyState === 1 && Date.now() - this.heard < 12000)) return;
    this.wait = 700;
    this.connect();
  }
  send(message) {
    if (this.ws.readyState !== 1) return false;
    this.ws.send(JSON.stringify(message));
    return true;
  }
}

export async function teacherKey() {
  let key = localStorage.getItem('dars-key');
  if (!key) {
    key = [...crypto.getRandomValues(new Uint8Array(18))].map((b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('dars-key', key);
  }
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  const room = [...new Uint8Array(hash)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
  return { key, room };
}

/** Owns the lesson. `online` also opens the line to Yasin's phone. */
export class Hub extends Emitter {
  constructor({ online = false } = {}) {
    super();
    this.windows = new Map(); // window -> 'show' | 'preview'
    this.state = this.restore();
    this.calls = this.waiting();
    this.watch = new Watch();
    this.v = Date.now() % 1e9;
    this.sent = new Map();
    this.shelf = new Map(); // pictures and voices, name -> blob
    this.small = new Map(); // what phones get of them
    this.sending = new Map();
    this.inbox = new Collector();
    addEventListener('message', (e) => this.fromWindow(e));
    if (online) this.goOnline();
  }

  restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem('dars-state'));
      if (saved) return { ...initial(), ...saved, notice: '', hold: false, c: { ...initialPc(), ...saved.c, run: null }, t: { ...initialTime(), ...saved.t, busy: null, rec: false, wait: false, play: null, film: 0 }, b: { ...initialBits(), ...saved.b }, n: { ...initialNum(), ...saved.n }, l: { ...initialLang(saved.lesson), ...saved.l }, a: { ...initialAi(), ...saved.a }, w: { ...initialTalk(), ...saved.w, rec: -1, film: 0 }, p: { ...initialPaint(), ...saved.p, busy: null }, d: keepDuel(saved.d) };
    } catch {}
    this.fresh = true; // a new call, not a page that was only loaded again
    return initial();
  }

  // ---- Yasin's help button, see call/. It is not a part of the lesson: no turn, no curtain, no lesson changes it ----
  waiting() {
    try {
      return { ...noCalls(), ...JSON.parse(sessionStorage.getItem('dars-calls')) };
    } catch {
      return noCalls();
    }
  }
  call(next) {
    if (next !== this.calls) {
      this.calls = next;
      try {
        sessionStorage.setItem('dars-calls', JSON.stringify(next));
      } catch {}
      this.emit('calls', next);
    }
    this.share(); // also for a repeated call: the phone has missed the answer
  }
  seen() {
    this.call(seeCalls(this.calls));
  }
  /** What keeps Yasin from seeing this page, or null. See call/watch.js. */
  lost() {
    const { line, watch } = this;
    if (!line || line.stopped) return null; // another teacher window leads
    const now = Date.now();
    watch.online(line.ws.readyState === 1 && navigator.onLine !== false && now - line.heard < 18000, now);
    return watch.look(now);
  }
  leave(kind) {
    if (kind === 'gone') this.watch.forget(); // one that is only dark comes back and is the same
  }

  async goOnline() {
    const { key, room } = await teacherKey();
    this.room = room;
    this.link = `${HOME}/?v=${MINE.toString(36)}#y=${room}${local ? `&relay=${local}` : ''}`;
    this.emit('link', this.link);
    this.line = new Line(`room=${room}&key=${key}`);
    this.line.on('open', () => {
      this.emit('line', true);
      this.share();
    });
    this.line.on('close', ({ code }) => {
      this.emit('line', false);
      this.emit('guests', 0);
      if (code === 4001) this.emit('replaced');
    });
    this.line.on('message', (m) => {
      if (m?.k === 'guests') this.watch.count(m.n, Date.now());
      else if (m && m.k !== 'host') this.watch.heard(m, Date.now());
      if (m?.k === 'guests') this.emit('guests', m.n);
      else if (m?.k === 'voice') this.emit('voice', m); // see voice/
      else if (m?.k === 'seen') this.newer(m.ver), this.emit('can', m.can), m.v !== -1 && this.emit('delay', this.sent.has(m.v) ? performance.now() - this.sent.get(m.v) : null);
      else if (m?.k === 'point' && m.want) this.serve(m.want);
      else if (m?.k === 'point' && m.got) this.emit('got', m.got);
      else if (m?.k === 'point' && m.md) this.receive(m);
      else if (m?.k === 'point') this.point({ ...m, who: 'guest' }, null);
      else if (m?.k === 'act' && m.a?.type === 'help') this.call(takeCall(this.calls, m.a));
      else if (m?.k === 'act' && m.a?.type === 'nocall') this.emit('nocall', m.a.why); // see live/
      else if (m?.k === 'act' && this.state.turn && !this.state.hold && GUEST_ACTIONS.has(m.a?.type)) this.dispatch(/^d\.|^c\.claim/.test(m.a.type) ? { ...m.a, w: 0 } : m.a); // in the duel and in the game the phone is always Yasin
    });
  }

  fromWindow(e) {
    const m = e.data;
    if (m?.app !== APP || !e.source || e.source === window) return;
    if (m.k === 'hello') {
      this.newer(m.ver);
      const isNew = !this.windows.has(e.source);
      this.windows.set(e.source, m.role);
      if (isNew || m.fresh) this.post(e.source, { k: 'state', ver: MINE, state: this.state });
      this.emit('windows', this.count('show'));
    } else if (this.windows.has(e.source)) {
      if (m.k === 'act') this.dispatch(m.a);
      if (m.k === 'has') this.emit('has', m.list);
      if (m.k === 'enter') this.emit('enter');
      if (m.k === 'want') this.media(m.id).then((blob) => blob && this.post(e.source, { k: 'media', id: m.id, blob }));
      if (m.k === 'offer') this.offer(m.blob, m.a);
      if (m.k === 'point') this.point({ ...m, app: undefined, who: 'teacher' }, e.source);
    }
  }

  // ---- pictures and voices, see media.js ----

  /** The blob with this name, or undefined. */
  async media(id) {
    if (!this.shelf.has(id)) {
      const old = await loadBlob(id);
      if (old) this.shelf.set(id, old);
    }
    return this.shelf.get(id);
  }
  keep(blob, id = newId()) {
    this.shelf.set(id, blob);
    saveBlob(id, blob);
    return id;
  }
  /** Forgets it here; a phone that asks for it gets nothing any more. */
  drop(id) {
    this.shelf.delete(id), this.small.delete(id);
    return dropBlob(id);
  }
  /** A new picture or voice together with what should happen to it. */
  offer(blob, action) {
    this.dispatch({ ...action, id: this.keep(blob) });
  }
  /** A phone asks for something it has not got. All phones hear the answer, so once is enough. */
  async serve(ids) {
    for (const id of [].concat(ids).slice(0, 12)) {
      if (typeof id !== 'string' || Date.now() - (this.sending.get(id) ?? 0) < 3000) continue;
      this.sending.set(id, Infinity);
      try {
        if (!this.small.has(id)) {
          const blob = await this.media(id);
          if (blob) this.small.set(id, isPaper(this.state, id) ? blob : await forPhone(blob)); // a certificate is for the printer: never smaller
        }
        if (this.small.has(id)) await sendPieces(this.line, id, this.small.get(id));
      } catch {}
      this.sending.set(id, Date.now());
    }
  }
  /** A piece of something Yasin's phone made. */
  receive(m) {
    const done = this.state.turn && this.inbox.take(m);
    if (!done || !GUEST_ACTIONS.has(done.action?.type) || this.shelf.has(done.id)) return;
    this.keep(done.blob, done.id);
    this.dispatch({ ...done.action, id: done.id });
  }

  count(role) {
    for (const w of this.windows.keys()) if (w.closed) this.windows.delete(w);
    return [...this.windows.values()].filter((r) => r === role).length;
  }

  post(target, message) {
    try {
      target.postMessage({ app: APP, ...message }, '*');
    } catch {
      this.windows.delete(target);
    }
  }

  dispatch(action) {
    const next = reduce(this.state, action);
    if (this.line?.stopped && action.type !== 't.ai') this.line.connect(); // the teacher window that is used is the real one
    if (next === this.state) return;
    this.state = next;
    if (!this.visit) try {
      sessionStorage.setItem('dars-state', JSON.stringify(next));
    } catch {}
    this.share();
    this.emit('state', next);
  }

  /** Somebody already has a newer page than this window. */
  newer(version) {
    if (version > MINE) this.emit('newer', version);
  }

  share() {
    for (const w of this.windows.keys()) this.post(w, { k: 'state', ver: MINE, state: this.state });
    if (!this.line) return;
    this.v += 1;
    this.sent.set(this.v, performance.now());
    if (this.sent.size > 40) this.sent.delete(this.sent.keys().next().value);
    const message = { k: 'state', v: this.v, ver: MINE, state: forPhones(this.state) };
    const help = answerOf(this.calls);
    // the relay hangs up at 4000 letters: a very full page goes without the answer
    const sent = this.line.send(help && JSON.stringify(message).length < 3800 ? { ...message, help } : message);
    if (sent) this.watch.shared(this.v, `${this.state.lesson} ${this.state.s}`, Date.now());
  }

  point(m, from) {
    for (const w of this.windows.keys()) if (w !== from) this.post(w, m);
    if (m.who !== 'guest') this.line?.send(m);
    this.emit('point', m);
  }
}

/** The big monitor or the small preview: follows the window that opened it. */
export class WindowFollower extends Emitter {
  constructor(role) {
    super();
    const master = parent !== window ? parent : opener;
    let last = 0;
    addEventListener('message', (e) => {
      if (e.source !== master || e.data?.app !== APP) return;
      last = Date.now();
      if (e.data.k === 'state' && keepUp(e.data.ver)) return;
      if (e.data.k === 'state') this.emit('state', (this.state = e.data.state));
      if (e.data.k === 'point') this.emit('point', e.data);
      if (e.data.k === 'media') this.waiting.get(e.data.id)?.done(e.data.blob);
    });
    this.waiting = new Map();
    this.post = (m) => master.postMessage({ app: APP, ...m }, '*');
    const hello = () => this.post({ k: 'hello', role, ver: MINE, fresh: !last });
    hello();
    setInterval(hello, 1500);
  }
  media(id) {
    if (!this.waiting.has(id)) {
      let done;
      const blob = new Promise((r) => (done = r));
      this.waiting.set(id, { blob, done });
      this.post({ k: 'want', id });
    }
    return this.waiting.get(id).blob;
  }
  offer(blob, a) {
    this.post({ k: 'offer', blob, a });
  }
  dispatch(a) {
    this.post({ k: 'act', a });
  }
  sendPoint(m) {
    this.post({ k: 'point', ...m });
  }
}

/** The same phone is the same after a reload, or it would look like one that left and another one that came. */
function myId() {
  const id = Math.random().toString(36).slice(2, 12).padEnd(4, '0');
  try {
    if (!localStorage.getItem('dars-me')) localStorage.setItem('dars-me', id);
    return localStorage.getItem('dars-me');
  } catch {
    return id;
  }
}

/** Yasin's phone. Uses the live line, and asks again and again if that is blocked. */
export class PhoneFollower extends Emitter {
  constructor(room) {
    super();
    this.room = room;
    this.shelf = new Map();
    this.waiting = new Map();
    this.inbox = new Collector();
    setInterval(() => this.askMedia(), 2500);
    this.me = myId();
    this.taps = 0;
    addEventListener('pointerdown', () => this.taps++, true);
    setInterval(() => this.beat(), 5000);
    document.addEventListener('visibilitychange', () => this.beat());
    this.line = new Line(`room=${room}&id=${this.me}`);
    this.line.on('open', () => {
      clearInterval(this.poll);
      this.poll = null;
      this.emit('line', 'live');
    });
    this.line.on('close', () => {
      if (this.poll) return;
      this.emit('line', 'lost');
      this.askAgain();
    });
    setTimeout(() => this.line.ws.readyState === 0 && this.askAgain(), 3500); // some filters let a live line hang: do not wait for it
    this.line.on('message', (m) => this.take(m));
    addEventListener('online', () => this.line.wake());
    addEventListener('pageshow', () => this.line.wake());
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && this.line.wake());
  }
  /** What this phone shows. v: the page that has just come, or -1 for «I am still here». */
  sign(v = -1) {
    const { state } = this;
    return { k: 'seen', v, ver: MINE, id: this.me, have: this.v, can: CAN, page: `${state.lesson} ${state.s}`, taps: this.taps, vis: document.visibilityState === 'visible', slow: !!this.poll };
  }
  beat() {
    if (this.state && !this.bag?.length) this.tell(this.sign());
  }
  askAgain() {
    if (this.poll) return;
    this.poll = setInterval(() => this.ask(), 1300);
    this.ask();
  }
  async ask() {
    if (this.asking) return; // one after the other, or an old page overtakes a new one
    this.asking = true;
    try {
      const answer = await (await fetch(`${RELAY}/state?room=${this.room}&id=${this.me}`, { cache: 'no-store', signal: AbortSignal.timeout(9000) })).json();
      if (!this.poll) return; // the live line came back in the meantime
      this.emit('line', 'slow');
      if ('host' in answer) this.emit('host', answer.host);
      for (const v of answer.voices ?? []) this.emit('voice', v);
      if (answer.screen) this.emit('screen', true);
      this.emit('ring', answer.ring ?? { on: false }); // see live/
      this.take(read(answer.state));
    } catch {
      if (this.poll) this.emit('line', 'lost');
    } finally {
      this.asking = false;
    }
  }
  /** To the teacher: on the live line, or in small bundles without it. Of the finger only the taps. */
  tell(m) {
    if (this.line.send(m)) return;
    if (!this.poll || (m.k === 'point' && !m.d)) return;
    (this.bag ??= []).push(JSON.stringify(m));
    this.post();
  }
  async post() {
    if (this.posting) return;
    this.posting = true;
    while (this.bag.length) {
      const some = [];
      while (this.bag.length && some.join('\n').length + this.bag[0].length < 9000) some.push(this.bag.shift());
      if (!some.length) this.bag.shift(); // too long for any line
      else await fetch(`${RELAY}/say?room=${this.room}`, { method: 'POST', body: some.join('\n'), signal: AbortSignal.timeout(9000) }).catch(() => {});
    }
    this.posting = false;
    this.ask();
  }
  take(m) {
    if (m?.k === 'host') this.emit('host', m.on);
    if (m?.k === 'voice') this.emit('voice', m); // see voice/
    if (m?.k === 'ring') this.emit('ring', m); // see live/
    if (m?.k === 'screen') this.emit('screen', m.on); // see share/viewer.js
    if (m?.k === 'state') {
      if (keepUp(m.ver) || m.v === this.v) return;
      this.v = m.v;
      if (m.help) this.emit('help', m.help);
      this.emit('state', (this.state = m.state));
      this.tell(this.sign(m.v));
    }
    if (m?.k === 'point' && m.md) {
      const done = !this.shelf.has(m.md) && this.inbox.take(m);
      if (done) this.got(done.id, done.blob);
    } else if (m?.k === 'point' && !m.want) this.emit('point', m);
  }
  /** His own pages stay on his phone, so he has them after a reload too. */
  async paper(id) {
    const old = !this.shelf.has(id) && (await loadBlob(id));
    if (old) this.got(id, old);
    const blob = await this.media(id);
    saveBlob(id, blob);
    this.tell({ k: 'point', got: id, d: 1 });
    return blob;
  }
  /** How much of it has come, 0 to 1. */
  part(id) {
    const p = this.inbox.parts.get(id);
    return p ? p.got / p.n : 0;
  }
  got(id, blob) {
    this.shelf.set(id, blob);
    this.waiting.get(id)?.done(blob);
    this.waiting.delete(id);
  }
  /** Gives the blob as soon as it has come. */
  media(id) {
    if (this.shelf.has(id)) return Promise.resolve(this.shelf.get(id));
    if (!this.waiting.has(id)) {
      let done;
      const blob = new Promise((r) => (done = r));
      this.waiting.set(id, { blob, done });
      setTimeout(() => this.askMedia(), 60);
    }
    return this.waiting.get(id).blob;
  }
  askMedia() {
    const ids = [...this.waiting.keys()].filter((id) => !this.inbox.busy(id)).slice(0, 12);
    if (ids.length && this.inbox.parts.size < 2) this.line.send({ k: 'point', want: ids });
  }
  /** Something this phone made goes to the teacher, again if the line broke. */
  async offer(blob, a) {
    const id = newId();
    this.got(id, blob);
    const there = () => JSON.stringify([this.state?.t, this.state?.w]).includes(id);
    for (let i = 0; i < 4 && !there(); i++) {
      const sent = await sendPieces(this.line, id, blob, a);
      for (let k = 0; k < (sent ? 20 : 6) && !there(); k++) await new Promise((r) => setTimeout(r, 400));
    }
    return there();
  }
  dispatch(a) {
    if (this.state?.turn) this.tell({ k: 'act', a });
  }
  sendPoint(m) {
    this.tell({ k: 'point', ...m });
  }
  /** The help button. It may always speak, and it is never in the bag twice. */
  help(a) {
    if (!this.bag?.some((x) => x.includes('"type":"help"'))) this.tell({ k: 'act', a: { type: 'help', ...a } });
  }
}

/** One device alone: the same show without anybody else. */
export class Solo extends Hub {
  sendPoint() {}
}
