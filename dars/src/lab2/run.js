// Runs the code that Yasin writes. It lives in a thread of its own without net
// and without the page: an endless loop cannot freeze anything, and the page
// only gets a list of things to paint.

// One line on purpose: the line numbers of an error are then the lines of his code plus one.
const BEFORE = `'use strict';
for (const n of ['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','indexedDB','caches','Worker','BroadcastChannel','WebTransport']) { try { Object.defineProperty(self, n, { value: undefined }) } catch {} }
let time = 0, score = 0, player = { x: 200, y: 340 }, tapped = null;
let __out = [], __end = '', __sounds = [];
const __send = self.postMessage.bind(self);
const __put = (...a) => { if (__out.length < 3000) __out.push(a) };
const random = (a = 0, b = 1) => a + Math.random() * (b - a);
const near = (a, b, size = 40) => Math.hypot(a.x - b.x, a.y - b.y) < size * 0.7;
const background = (color) => __put('b', String(color));
const picture = (what, x, y, size = 40) => __put('p', String(what).slice(0, 40), +x, +y, +size);
const circle = (color, x, y, size = 20) => __put('c', String(color), +x, +y, +size);
const sound = (name = 'hop') => { __sounds.push(String(name)) };
const win = () => { __end = __end || 'win' };
const lose = () => { __end = __end || 'lose' };
`.replace(/\n/g, ' ');
const AFTER = `
;self.onmessage = ({ data }) => {
  const { n, x, y, tap } = data;
  for (let i = 0; i < n && !__end; i++) {
    __out = [];
    player.x = x; player.y = y; tapped = i ? null : tap;
    step();
    time++;
  }
  __send({ out: __out, score: Number(score) || 0, end: __end, sounds: __sounds.splice(0, 3) });
};
if (typeof step !== 'function') throw new Error('no step');
__send({ ready: true });`;

/** What went wrong, in his words. */
export function explain(message = '') {
  const m = message.replace(/^Uncaught\s*/, '');
  const name = m.match(/(?:Error: )?['"]?([\w$]+)['"]? (?:is not defined|has already been declared)|(?:variable|Identifier): ?'?([\w$]+)/);
  const who = name?.[1] ?? name?.[2];
  if (/no step/.test(m) || (who === 'step' && /not defined/.test(m))) return 'تابعِ step پیدا نشد. بدونِ اون بازی نمی‌دونه چی کار کنه.';
  if (/not defined|Can't find variable/.test(m)) return `«${who}» رو نمی‌شناسم. شاید یه حرفش جا افتاده؟`;
  if (/already been declared|redeclaration|duplicate/i.test(m)) return `اسمِ «${who ?? ''}» قبلاً گرفته شده. یه اسمِ دیگه بذار.`;
  if (/constant|read-only|readonly/i.test(m)) return 'چیزی که با const ساختی عوض نمی‌شه. به‌جاش let بنویس.';
  if (/not a function/.test(m)) return 'یه چیزی رو مثل دستور صدا زدی، ولی دستور نیست. اسمش رو نگاه کن.';
  if (/end of input|missing \)|missing }|expected '?[)}]/i.test(m)) return 'یه پرانتز یا آکولاد بسته نشده. تعدادِ { و } رو بشمار.';
  if (/Invalid or unexpected token|unterminated|string/i.test(m)) return 'یه نشونه‌ی غریبه هست، یا یه \' بسته نشده.';
  if (/undefined|null/.test(m)) return 'یه چیزی هنوز خالیه، ولی کد ازش استفاده کرده.';
  if (/SyntaxError|Unexpected/i.test(m)) return 'این‌جا رو نفهمیدم. یه نشونه کم یا زیاده.';
  return 'این خط جور درنیومد.';
}

export class Runner {
  /** on: { picture(data), wrong(text, line) } */
  constructor(code, on) {
    this.on = on;
    this.url = URL.createObjectURL(new Blob([`${BEFORE}\n${code}\n${AFTER}`], { type: 'text/javascript' }));
    this.worker = new Worker(this.url);
    this.lines = code.split('\n').length;
    this.busy = true; // until it says that it is ready
    this.watch(2500);
    this.worker.onmessage = ({ data }) => {
      clearTimeout(this.timer);
      this.busy = false;
      if (!data.ready) on.picture(data);
    };
    this.worker.onerror = (e) => {
      e.preventDefault();
      this.stop();
      on.wrong(explain(e.message), Math.min(this.lines, Math.max(1, (e.lineno || 2) - 1)));
    };
  }
  watch(ms) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.stop();
      this.on.wrong('یه حلقه هیچ‌وقت تموم نمی‌شه! نگهش داشتم. ببین کِی باید بایسته.', 0);
    }, ms);
  }
  /** n steps of 1/60 second. false = it is still busy with the last ones. */
  step(n, input) {
    if (this.busy || this.dead) return false;
    this.busy = true;
    this.watch(1500);
    this.worker.postMessage({ n, ...input });
    return true;
  }
  stop() {
    this.dead = true;
    clearTimeout(this.timer);
    this.worker.terminate();
    URL.revokeObjectURL(this.url);
  }
}

// ---- the ready games: short enough to read, every `let` on top is a knob ----
const TOP = (rest) => `let hero = '🦊'
let speed = 4
let size = 60
let sky = 'skyblue'
${rest}`;
export const GAMES = [
  { id: 'catch', name: 'بگیرش', text: 'انگشتت رو بکش و پیتزاها رو بگیر.', code: TOP(`let food = '🍕'
let every = 40
let goal = 10
let seconds = 30
let things = []

function step() {
  background(sky)
  picture(hero, player.x, player.y, size)
  if (time % every === 0) {
    things.push({ x: random(30, 370), y: 0 })
  }
  for (const thing of things) {
    thing.y = thing.y + speed
    picture(food, thing.x, thing.y, 40)
    if (near(thing, player, size)) {
      thing.y = 9999
      score = score + 1
      sound('hop')
    }
  }
  if (score >= goal) win()
  if (time > seconds * 60) lose()
}
`) },
  { id: 'dodge', name: 'فرار کن', text: 'جورابِ بوگندو بهت نخوره!', code: TOP(`let enemy = '🧦'
let every = 25
let goal = 20
let things = []

function step() {
  background(sky)
  picture(hero, player.x, player.y, size)
  if (time % every === 0) {
    things.push({ x: random(20, 380), y: 0 })
  }
  for (const thing of things) {
    thing.y = thing.y + speed
    picture(enemy, thing.x, thing.y, 40)
    if (near(thing, player, size)) lose()
  }
  score = things.filter(t => t.y > 400).length
  if (score >= goal) win()
}
`) },
  { id: 'tap', name: 'بزنش', text: 'قبل از این‌که در بره، روش بزن.', code: TOP(`let goal = 10
let seconds = 30
let target = { x: 200, y: 200 }
let way = { x: 1, y: 0.7 }

function step() {
  background(sky)
  target.x = target.x + way.x * speed
  target.y = target.y + way.y * speed
  if (target.x < 30 || target.x > 370) way.x = -way.x
  if (target.y < 30 || target.y > 370) way.y = -way.y
  picture(hero, target.x, target.y, size)
  if (tapped && near(tapped, target, size)) {
    score = score + 1
    sound('hop')
    target = { x: random(60, 340), y: random(60, 340) }
  }
  if (score >= goal) win()
  if (time > seconds * 60) lose()
}
`) },
];

/** The knobs are read from the code itself: every `let name = number or 'text'` at the start of a line. */
export const knobs = (code) => [...code.matchAll(/^let (\w+) = (-?\d+(?:\.\d+)?|'[^'\n]*')[ \t]*;?[ \t]*$/gm)].map((m) => ({ name: m[1], value: m[2][0] === "'" ? m[2].slice(1, -1) : +m[2], line: m[0] }));
export const turn = (code, name, value) => code.replace(new RegExp(`^(let ${name} = )(-?\\d+(?:\\.\\d+)?|'[^'\\n]*')`, 'm'), (_, a) => a + (typeof value === 'number' ? value : `'${value}'`));
