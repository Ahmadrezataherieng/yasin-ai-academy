// A real, small language model: it reads sentences, counts which word follows
// which, and writes by guessing the next word again and again. Plus the real
// way big models cut words into pieces (byte pair encoding). Pure and the same
// on every device.

const BASE = `یه روز یه اژدهای کوچولو از خواب بیدار شد|یاسین رفت توی جنگل|ربات خیلی مهربون بود|اژدهای کوچولو خیلی گرسنه بود|یاسین یه بستنی بزرگ خورد|گربه رفت توی یخچال|یه روز یه ربات رفت توی مدرسه|ربات یه گربه‌ی کوچولو پیدا کرد|گربه خیلی گرسنه بود|گربه رفت توی آشپزخونه و همه‌ی پنیر رو خورد|یاسین رفت توی مدرسه|اژدهای کوچولو رفت توی جنگل|یاسین یه اژدهای مهربون دید|اژدهای مهربون گفت بیا با هم بازی کنیم|یاسین گفت بیا با هم بستنی بخوریم|ربات گفت من بلدم پرواز کنم|گربه گفت من خیلی گرسنه بودم|یه شب یه ستاره افتاد توی حیاط|یه شب یه ربات افتاد توی استخر|یاسین ستاره رو گذاشت توی جیبش|یاسین و ربات رفتن توی فضا|توی فضا یه گربه‌ی بزرگ دیدن|گربه‌ی بزرگ گفت من بلدم بستنی درست کنم|همه با هم خندیدن و بستنی خوردن|یه روز یه گربه از خواب بیدار شد|ربات یه ستاره پیدا کرد|ربات از خواب بیدار شد و خندید|اژدهای مهربون همه‌ی بستنی رو خورد|یاسین خیلی خندید|یه شب یه گربه رفت توی کفش بابا`;
export const BOOK = BASE.split('|').map((s) => s.split(' '));
export const AMOUNTS = [0, 6, 14, BOOK.length];
export const END = '.';
export const MAX_WORDS = 14;
export const HEATS = [0.3, 1, 3];
const START = '^';

export const wordsOf = (text) => String(text ?? '').replace(/[.،,؛;!؟?:«»"()]/g, ' ').trim().split(/\s+/).filter(Boolean);

const kept = new Map();
/** Remembers the last few results; the same question comes many times a second. */
function keep(key, make) {
  if (!kept.has(key)) {
    if (kept.size > 60) kept.delete(kept.keys().next().value);
    kept.set(key, make());
  }
  return kept.get(key);
}

/** Everything the robot has read, as counts: context (0 to 3 words) -> next word -> how often. */
export function model(own = [], amount = BOOK.length) {
  return keep(`m${amount}|${own.join('|')}`, () => {
    const counts = new Map();
    for (const s of [...BOOK.slice(0, amount), ...own.map(wordsOf)]) {
      const w = [START, START, START, ...s, END];
      for (let i = 3; i < w.length; i++) {
        for (let n = 0; n <= 3; n++) {
          const key = w.slice(i - n, i).join(' ');
          if (!counts.has(key)) counts.set(key, new Map());
          const m = counts.get(key);
          m.set(w[i], (m.get(w[i]) ?? 0) + 1);
        }
      }
    }
    return counts;
  });
}

const ranked = (map) => [...map].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));

/** What came after a word, counted: [[word, times], …] */
export const followers = (word, own, amount) => ranked(new Map([...(model(own, amount).get(word) ?? [])].map(([w, n]) => [w, n])));

/**
 * Chances for the next word: [[word, chance], …], best first.
 * memory = how many words it looks back, heat = how brave it is.
 */
export function chances(words, { own = [], memory = 2, heat = 1 } = {}) {
  return keep(`c${memory}${heat}${words.join(' ')}|${own.join('|')}`, () => {
    const counts = model(own);
    const past = [START, START, START, ...words];
    const sum = new Map();
    let left = 1;
    for (let n = memory; n >= 0; n--) {
      const m = counts.get(past.slice(past.length - n).join(' ').trim());
      if (!m) continue;
      const all = [...m.values()].reduce((a, b) => a + b, 0);
      const part = n ? left * 0.95 : left; // a little from shorter memories
      left -= part;
      for (const [w, c] of m) if (n || w !== END) sum.set(w, (sum.get(w) ?? 0) + (part * c) / all);
    }
    const hot = [...sum].map(([w, p]) => [w, p ** (1 / HEATS[heat])]);
    const total = hot.reduce((a, [, p]) => a + p, 0);
    return ranked(new Map(hot.map(([w, p]) => [w, p / total])));
  });
}

/** The same "dice" on every device: 0 … 1 from two numbers. */
export function dice(seed, i) {
  let x = Math.imul(seed + 11, 0x9e3779b1) ^ Math.imul(i + 7, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
  return ((x ^ (x >>> 15)) >>> 0) / 2 ** 32;
}

export function choose(list, x) {
  for (const [w, p] of list) if ((x -= p) < 0) return w;
  return list[0][0];
}

// ---- facts: why it makes things up ----
const FACTS = [['ایران', 'تهرانه'], ['ایران', 'تهرانه'], ['ایران', 'تهرانه'], ['آلمان', 'برلینه'], ['آلمان', 'برلینه'], ['فرانسه', 'پاریسه'], ['ژاپن', 'توکیوئه']];
export const SPAIN = ['اسپانیا', 'مادریده'];
/** The next word after «پایتختِ …». Never seen the country? Then whatever usually stands there. */
export function capital(place, more = false) {
  const facts = more ? [...FACTS, SPAIN] : FACTS;
  const seen = facts.filter(([c]) => c === place);
  const from = seen.length ? seen : facts;
  const m = new Map();
  for (const [, city] of from) m.set(city, (m.get(city) ?? 0) + 1 / from.length);
  return { list: ranked(m), known: seen.length > 0 };
}

// ---- pieces ----
const MORE = 'یاسین کتاب دوست داره کتاب کتاب ها دوست ها بازی بازی می کنه می خوره می خوابه می دوه می خنده بچه ها گربه ها سگ ها توپ ها اژدها ها داداش داداش داداش'.split(' ');
const LETTERS = [...'اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئءأؤةًٌٍَُِّabcdefghijklmnopqrstuvwxyz'];
export const MAX_GLUE = 90;
const glued = [];
let parts = null;
const glue = (p, a, b) => {
  const out = [];
  for (let i = 0; i < p.length; i++) p[i] === a && p[i + 1] === b ? (out.push(a + b), i++) : out.push(p[i]);
  return out;
};
/** The first n rules «these two stand together so often, make them one», learnt from the book. */
export function rules(n) {
  if (!parts) {
    const c = new Map();
    for (const w of [...BOOK.flat(), ...MORE]) for (const p of w.split('\u200c')) if (p) c.set(p, (c.get(p) ?? 0) + 1);
    parts = [...c].map(([w, k]) => ({ p: [...w], k }));
  }
  while (glued.length < n) {
    const c = new Map();
    for (const { p, k } of parts) for (let i = 0; i + 1 < p.length; i++) c.set(`${p[i]}\n${p[i + 1]}`, (c.get(`${p[i]}\n${p[i + 1]}`) ?? 0) + k);
    const [pair, times] = ranked(c)[0];
    const [a, b] = pair.split('\n');
    glued.push({ a, b, times });
    for (const x of parts) x.p = glue(x.p, a, b);
  }
  return glued.slice(0, n);
}
/** A sentence as pieces with their numbers: [{t, id, word}] */
export function pieces(text, n) {
  const list = rules(n);
  return wordsOf(text).flatMap((w, word) => w.split('\u200c').filter(Boolean).flatMap((part) => list.reduce((p, { a, b }) => glue(p, a, b), [...part.toLowerCase()]).map((t) => ({ t, id: idOf(t), word }))));
}
const idOf = (t) => {
  if ([...t].length === 1) return LETTERS.indexOf(t) + 1 || 99;
  return 100 + glued.findIndex(({ a, b }) => a + b === t);
};
