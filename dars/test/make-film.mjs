// Paints the three little films of the sixth lesson with the painter itself
// and writes src/paint/frames.js: node test/make-film.mjs (about a minute)
// Every film twice: all pictures from the same snow, and each from its own.
import { writeFileSync } from 'node:fs';
import { START, plan, snow, wipe } from '../src/paint/mind.js';

export const FRAMES = 12;
const STEPS = 16;
const FILMS = [[[1, 1], 41], [[0, 5], 10], [[3, 7], 31]].map(([words, seed], i) => ({ words, seed: +(process.argv[2 + i] ?? seed) }));
const wave = (f) => (1 - Math.cos((f / FRAMES) * 2 * Math.PI)) / 2;

function frame({ words, seed }, f, same) {
  const [one, two] = [snow(seed), snow(seed + 500)];
  const a = (f / FRAMES) * 2 * Math.PI;
  // the same snow, stirred a little in a circle, so the film can go round for ever
  const r = words[0] === words[1] ? 0.55 : 0.12;
  let x = same ? one.map((v, i) => (v + r * (Math.cos(a) * two[i] + Math.sin(a) * two[(i + 377) % two.length])) / Math.sqrt(1 + r * r)) : snow(seed * 100 + f);
  const levels = plan(STEPS, START);
  let guess;
  const share = Math.min(1, Math.max(0, wave(f) * 1.5 - 0.25));
  const list = share === 0 ? [[words[0]], [1]] : share === 1 ? [[words[1]], [1]] : [words, [1 - share, share]];
  for (let i = 0; i < STEPS; i++) [x, guess] = wipe(x, levels[i], levels[i + 1], list[0], 2.5, list[1]);
  return guess;
}
const pack = (list) => {
  const out = Buffer.alloc((list.length * 1024) / 4);
  list.forEach((x, f) => x.forEach((v, i) => (out[(f * 1024 + i) >> 2] |= Math.round(((v + 1) / 2) * 3) << ((i & 3) * 2))));
  return out.toString('base64');
};
const all = FILMS.map((film) => [true, false].map((same) => pack(Array.from({ length: FRAMES }, (_, f) => frame(film, f, same)))));
writeFileSync(process.env.OUT ?? new URL('../src/paint/frames.js', import.meta.url), `// Painted by test/make-film.mjs: three films, 12 pictures each, 2 bits per dot.\n// [from the same snow, each from its own snow]\nexport const FRAMES = ${FRAMES};\nexport const FILMS = ${JSON.stringify(all)};\n`);
