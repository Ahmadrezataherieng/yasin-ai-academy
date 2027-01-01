// A real, tiny language model: it has read four sentences, counts which piece
// stands how often in each place, and speaks by guessing one piece after the
// other. It never looks at the other pieces, so it builds sentences nobody ever
// wrote, and often nonsense (the smarter one is in sense.js). Pure and the
// same on every device.

export const LINES = 4; // sentences in the book
export const COLS = 3; // who · went into where · and did what
export const GO = LINES * COLS; // the slot of «رفت توی», which stands in every sentence
export const GO_TEXT = 'رفت توی';
/** Sentences that lie ready when nobody has an idea. They make sense: the nonsense has to come from the robot. */
export const READY = ['مامان', 'بازار', 'سبزی خرید', 'بابا', 'آشپزخونه', 'ماکارونی پخت', 'گربه', 'حیاط', 'موش گرفت', 'داداشم', 'استخر', 'شنا کرد'];

/** Always four whole sentences: what he wrote, then the ready ones. */
export const bookOf = ({ bk }) => [...bk, ...READY.slice(bk.length)];
/** The same piece twice is one piece: its first place in the book. */
export const slotOf = (book, i) => book.findIndex((x, k) => k % COLS === i % COLS && x === book[i]);
export const slotsOf = (book, col) => [...new Set(Array.from({ length: LINES }, (_, l) => slotOf(book, l * COLS + col)))];
export const lineOf = (book, l) => Array.from({ length: COLS }, (_, c) => slotOf(book, l * COLS + c));

/** What may come next in this column: [{i, n, p}], most frequent first. A sentence he liked counts once more. */
export function chances(w, col) {
  const book = bookOf(w);
  const n = new Map(slotsOf(book, col).map((i) => [i, 0]));
  const read = [...Array.from({ length: LINES }, (_, l) => lineOf(book, l)), ...w.like];
  for (const line of read) if (n.has(line[col])) n.set(line[col], n.get(line[col]) + 1);
  return [...n].map(([i, k]) => ({ i, n: k, p: k / read.length })).sort((a, b) => b.n - a.n || a.i - b.i);
}

/** The same "dice" on every device: 0 … 1 from two numbers. */
export function dice(seed, i) {
  let x = Math.imul(seed + 11, 0x9e3779b1) ^ Math.imul(i + 7, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
  return ((x ^ (x >>> 15)) >>> 0) / 2 ** 32;
}
export function nextPiece(w, col, x) {
  const list = chances(w, col);
  for (const { i, p } of list) if ((x -= p) < 0) return i;
  return list[0].i;
}
export const whole = (w, seed) => Array.from({ length: COLS }, (_, c) => nextPiece(w, c, dice(seed, c)));

const same = (a, b) => a.length === b.length && a.every((x, k) => x === b[k]);
/** Word for word in the book? */
export const inBook = (w, say) => Array.from({ length: LINES }, (_, l) => lineOf(bookOf(w), l)).some((line) => same(line, say));
/** How many sentences can come out, and how many of them nobody wrote. */
export function possible(w) {
  const book = bookOf(w);
  const all = [0, 1, 2].reduce((k, c) => k * slotsOf(book, c).length, 1);
  return { all, fresh: all - new Set(Array.from({ length: LINES }, (_, l) => lineOf(book, l).join())).size };
}
/** A sentence that is not in the book, or null if the book allows none. */
export function invented(w, seed) {
  if (!possible(w).fresh) return null;
  for (let k = 0; k < 400; k++) {
    const say = whole(w, seed * 401 + k);
    if (!inBook(w, say)) return say;
  }
  return null;
}
export function sentence(w, say) {
  const book = bookOf(w);
  return [book[say[0]], say.length > 1 && `${GO_TEXT} ${book[say[1]]}`, say.length > 2 && `و ${book[say[2]]}`].filter(Boolean).join(' ');
}
/** The radio show: up to four new sentences, the liked ones first. */
export function showOf(w) {
  const out = w.like.filter((say) => !inBook(w, say));
  for (let k = 0; out.length < 4 && k < 90; k++) {
    const say = invented(w, w.film * 97 + k);
    // somebody else each time, as long as there is somebody else
    if (say && !out.some((x) => same(x, say) || (k < 60 && (x[0] === say[0] || x[1] === say[1])))) out.push(say);
  }
  return (out.length ? out : [lineOf(bookOf(w), 0)]).slice(0, 4);
}

/** What is heard for the pieces `say`, one after the other, with times in seconds. */
export function speech(w, say, from = 0) {
  const book = bookOf(w);
  const out = [];
  let at = 0;
  for (let k = from; k < say.length; k++) {
    for (const i of k === 1 ? [GO, say[1]] : [say[k]]) {
      const text = i === GO ? GO_TEXT : k === 2 ? `و ${book[i]}` : book[i];
      const v = w.vo[i] || null;
      const d = v ? v[2] - v[1] : 0.2 + [...text.replace(/\s/g, '')].length * 0.085;
      out.push({ i, k, text, v, at, d });
      at += d + 0.07;
    }
  }
  return out;
}
