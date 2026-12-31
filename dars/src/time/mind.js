// A real, very small AI, built from nothing: it turns a sentence into words,
// gives every word one number per place, and corrects the numbers whenever it
// guesses wrong. No library, no internet. The same examples give the same
// brain on every device.
export const PLACES = ['pers', 'pyr', 'goat', 'cave'];
const STOP = new Set('یه یک با که رو را روش روی توی تو وسط دور بالا بالای پایین می خوام بریم برم بر برو پیش از به بده من ما نشونم نشون ببینم ببینیم بخور بخوره داره دار کنار و در ها های ای ام ش اون این تا بشینیم بلند گنده'.split(' '));
const ROUNDS = 60;

const stem = (w) => {
  for (const end of ['های', 'ها', 'ای', 'ی', 'ه']) if (w.endsWith(end) && w.length - end.length >= 2) return w.slice(0, -end.length);
  return w;
};

/** «فیل پشمالو توی برف» -> [فیل, پشمالو, برف] */
export function wordsOf(text) {
  const clean = String(text).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[^\p{L}\s\u200c]/gu, ' ').replace(/\u200c/g, ' ');
  return [...new Set(clean.split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem).filter((w) => w.length > 1 && !STOP.has(w)))];
}

const chances = (weights, words) => {
  const sums = PLACES.map((_, c) => words.reduce((a, w) => a + (weights[w]?.[c] ?? 0), 0));
  const top = Math.max(...sums);
  const e = sums.map((s) => Math.exp(s - top));
  const all = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / all);
};

/** examples: [[text, place index]…] */
export function train(examples) {
  const data = examples.map(([text, c]) => [wordsOf(text), c]).filter(([w]) => w.length);
  const weights = {};
  for (const [words] of data) for (const w of words) weights[w] ??= PLACES.map(() => 0);
  for (let r = 0; r < ROUNDS; r++)
    for (const [words, right] of data) {
      const p = chances(weights, words);
      for (const w of words) PLACES.forEach((_, c) => (weights[w][c] += 0.4 * ((c === right ? 1 : 0) - p[c])));
    }
  return { weights, fixes: ROUNDS * data.length };
}

/** null = it does not know a single word of the sentence */
export function guess(brain, text) {
  const words = wordsOf(text).filter((w) => brain.weights[w]);
  if (!words.length) return null;
  const p = chances(brain.weights, words);
  const best = p.indexOf(Math.max(...p));
  const second = Math.max(...p.filter((_, i) => i !== best));
  return { p, best, words, torn: p[best] - second < 0.25 };
}
