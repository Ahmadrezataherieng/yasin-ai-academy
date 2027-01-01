// The teacher window talks to the two AIs of the film studio (film/worker.js).
// Nobody else does: Yasin's phone only asks for it in the lesson state.
import { shrink } from './media.js';
import { READY } from './time/state.js';
import { WRITER, wishOf, orderOf, brainOrder } from './time/words.js';
import * as news from './paint/words.js';
import { OWN, creature } from './paint/state.js';
import { sheet } from './paint/news.js';
import { teacherKey } from './link.js';

const HOME = 'https://dars.ahmadreza.de/ai';
export const DAY_PICTURES = 24; // the same number as in film/worker.js
const today = () => `dars-pictures-${new Date().toISOString().slice(0, 10)}`; // the day of the server, UTC
export const painted = () => +(localStorage.getItem(today()) ?? 0);

export class Studio {
  constructor(hub, base = window.DARS_AI ?? HOME) {
    Object.assign(this, { hub, base, done: 0 });
    this.orders = this.read(); // picture name -> the English order it came from
    hub.on('state', (s) => this.look(s));
    this.ready = teacherKey().then((who) => (this.who = who));
    this.ping();
  }

  read() {
    try {
      return JSON.parse(localStorage.getItem('dars-orders')) ?? {};
    } catch {
      return {};
    }
  }
  note(id, order) {
    this.orders = Object.fromEntries([...Object.entries(this.orders).slice(-60), [id, order]]);
    localStorage.setItem('dars-orders', JSON.stringify(this.orders));
  }

  /** Is the studio there? Costs nothing. */
  async ping() {
    await this.ready;
    const on = await fetch(`${this.base}/media?room=${this.who.room}&id=none`, { signal: AbortSignal.timeout(9000) }).then((r) => r.json()).then((x) => x.error === 'gone', () => false);
    this.on = on;
    if (on !== this.hub.state.t.ai) this.hub.dispatch({ type: 't.ai', on });
    this.tell(this.hub.state);
    if (!on) setTimeout(() => this.ping(), 20000);
  }

  async call(path, body, type = 'application/json') {
    const r = await fetch(`${this.base}/${path}?room=${this.who.room}&key=${this.who.key}`, { method: 'POST', headers: type === 'application/json' ? {} : { 'X-Kind': type }, body: type === 'application/json' ? JSON.stringify(body) : body, signal: AbortSignal.timeout(45000) });
    const x = await r.json();
    if (x.error) throw new Error(x.error);
    return x;
  }

  /** Two lessons want to know whether the painter is there. */
  tell({ lesson, p, t }) {
    if (lesson === 'time' && this.on !== undefined && t.ai !== this.on) this.hub.dispatch({ type: 't.ai', on: this.on }); // the call starts on the map
    if (lesson === 'paint' && this.on !== undefined && p.ai !== this.on) this.hub.dispatch({ type: 'p.ai', on: this.on });
  }

  look(state) {
    const { lesson, t, p } = state;
    this.tell(state);
    if (p.no < (this.seen ?? 0)) this.seen = 0;
    if (lesson === 'paint' && p.busy !== null && p.no !== this.seen) {
      this.seen = p.no;
      this.press(p, p.busy);
    }
    if (t.no < this.done) this.done = 0; // the lesson has begun anew
    if (lesson !== 'time' || t.no === this.done) return;
    if (t.busy) {
      this.done = t.no;
      this.paint(t, t.busy.i);
    } else if (t.wait) {
      this.done = t.no;
      this.answer(t);
    }
  }

  async paint(t, i) {
    const still = () => this.hub.state.t.busy && this.hub.state.t.no === t.no; // or has somebody pressed on?
    try {
      const { text } = await this.call('talk', { system: WRITER, messages: [{ role: 'user', content: wishOf(t, i) }] });
      if (!still()) return;
      this.hub.dispatch({ type: 't.en', text });
      // only a picture this painter made itself goes back to it, never somebody's photo
      const model = i >= 0 && t.cast !== READY && this.orders[t.cast] ? await this.hub.media(t.cast) : null;
      const ref = model && (await this.call('media', await shrink(model, 500, 0.88), 'image/jpeg')).id;
      const order = orderOf(t, i, text, !!ref);
      const { id } = await this.call('paint', { prompt: order, seed: (Math.random() * 1e6) | 0, ref: ref ?? undefined });
      localStorage.setItem(today(), painted() + 1);
      const picture = await (await fetch(`${this.base}/media?room=${this.who.room}&id=${id}`, { signal: AbortSignal.timeout(30000) })).blob();
      if (!picture.type.startsWith('image/')) throw new Error('picture');
      const name = this.hub.keep(picture);
      this.note(name, order);
      if (still()) this.hub.dispatch({ type: 't.pic', i, id: name });
    } catch (e) {
      if (still()) this.hub.dispatch({ type: 't.fail', why: e.message });
    }
  }

  /** His creature (i = 0) or the photo for its news (1). */
  async press(p, i) {
    const still = () => this.hub.state.p.busy !== null && this.hub.state.p.no === p.no;
    try {
      const { text } = await this.call('talk', { system: news.WRITER, messages: [{ role: 'user', content: news.wishOf({ ...p, ...creature(p) }, i) }] });
      if (!still()) return;
      // the creature it painted itself goes back to it; somebody's own file never does, then the drawing helps
      const old = i && p.pic !== OWN && this.orders[p.pic] ? await this.hub.media(p.pic) : null;
      const ref = (await this.call('media', old ? await shrink(old, 500, 0.88) : await shrink(await sheet(p.ink), 500, 0.9), 'image/jpeg')).id;
      const order = news.orderOf(i, text, old ? 'photo' : 'drawing');
      const { id } = await this.call('paint', { prompt: order, seed: (Math.random() * 1e6) | 0, ref });
      localStorage.setItem(today(), painted() + 1);
      const picture = await (await fetch(`${this.base}/media?room=${this.who.room}&id=${id}`, { signal: AbortSignal.timeout(30000) })).blob();
      if (!picture.type.startsWith('image/')) throw new Error('picture');
      const name = this.hub.keep(picture);
      this.note(name, order);
      if (still()) this.hub.dispatch({ type: 'p.pic', i, id: name });
    } catch (e) {
      if (still()) this.hub.dispatch({ type: 'p.fail', why: e.message });
    }
  }

  async answer(t) {
    const messages = [...(this.before?.bot === brainOrder(t) ? this.before.list : []), { role: 'user', content: t.ask }].slice(-5);
    const text = await this.call('talk', { system: brainOrder(t), messages }).then((x) => x.text, () => '');
    if (this.hub.state.t.no !== t.no) return;
    if (text) this.before = { bot: brainOrder(t), list: [...messages, { role: 'assistant', content: text }] };
    this.hub.dispatch({ type: 't.answer', text: text || 'بیب… سیمم قطع شد! یه بار دیگه بپرس.' });
  }
}
