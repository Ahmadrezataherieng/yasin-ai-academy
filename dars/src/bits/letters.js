// The secret alphabet: every Persian letter has a number, in the order of the
// alphabet. 0 is the space between two words. 31 is the most five lamps can
// show, so the last letter (ی) needs a sixth one. That is the heart of the lesson.
export const ABC = [...'ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی'];
export const LAMPS = 6;
export const MAX_TEXT = 24;
export const MAX_FROM = 14;

export const numberOf = (ch) => ABC.indexOf(ch) + 1; // 0 = space
export const letterOf = (n) => ABC[n - 1] ?? '';

const SAME = { آ: 'ا', أ: 'ا', إ: 'ا', ٱ: 'ا', ي: 'ی', ى: 'ی', ئ: 'ی', ك: 'ک', ؤ: 'و', ة: 'ه', ۀ: 'ه' };
/** Only letters that have a number, and single spaces. */
export const plain = (text, max = MAX_TEXT) =>
  [...[...String(text ?? '')].map((c) => SAME[c] ?? c).map((c) => (/[\s\u200c]/.test(c) ? ' ' : c)).filter((c) => c === ' ' || ABC.includes(c)).join('').replace(/ +/g, ' ').trim()].slice(0, max).join('').trim();

/** The next letter that has to be read, spaces are free. */
export function skip(text, i) {
  while (text[i] === ' ') i++;
  return i;
}
/** [start, letters] of the word around place i, at most eight letters at once. */
export function wordAt(text, i) {
  let a = Math.min(i, text.length - 1);
  while (a > 0 && text[a - 1] !== ' ') a--;
  let b = a;
  while (b < text.length && text[b] !== ' ') b++;
  while (i - a >= 8) a += 8;
  return [a, [...text.slice(a, Math.min(b, a + 8))]];
}

/** 13 -> [8, 4, 1] */
export const parts = (v) => [128, 64, 32, 16, 8, 4, 2, 1].filter((w) => v & w);

// ---- the link: 1.<one sign per letter>.<picture: 16 hex digits><colour>.<name> ----

const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const letterCode = ({ text, pic, rgb, from }) =>
  `1.${[...text].map((c) => SIGNS[c === ' ' ? 0 : numberOf(c)]).join('')}.${pic.map((r) => r.toString(16).padStart(2, '0')).join('')}${rgb}.${encodeURIComponent(from)}`;

export function readLetter(code) {
  const [v, letters, seal, ...rest] = String(code ?? '').split('.');
  if (v !== '1' || !/^[A-Za-g]{1,24}$/.test(letters ?? '') || !/^[0-9a-f]{16}[1-7]$/.test(seal ?? '')) return null;
  const text = plain([...letters].map((c) => letterOf(SIGNS.indexOf(c)) || ' ').join(''));
  if (!text) return null;
  let from = rest.join('.');
  try {
    from = decodeURIComponent(from);
  } catch {}
  return { text, pic: seal.slice(0, 16).match(/../g).map((x) => parseInt(x, 16)), rgb: +seal[16], from: cleanName(from) || 'یه دوست' };
}
export const cleanName = (name) => [...String(name ?? '').replace(/[\u0000-\u001f]/g, '').trim()].slice(0, MAX_FROM).join('');

const HOME = 'https://dars.ahmadreza.de/';
export const letterLink = (letter) => `${/^https?:$/.test(location.protocol) ? location.origin + '/' : HOME}#nameh=${letterCode(letter)}`;
