// The sums of a row of lamps, as a hint for the teacher: 13 -> «۸ + ۴ + ۱».
import { fa } from '../../util.js';

export const lampsFor = (v) => [...Array(12).keys()].reverse().filter((i) => (v >> i) & 1).map((i) => fa(1 << i)).join(' + ');
/** The lamp to press now: first what is too much, then the biggest that is missing. */
export const nextLamp = (v, goal) => {
  const wrong = v & ~goal || goal & ~v;
  return wrong ? 1 << (31 - Math.clz32(wrong)) : 0;
};
export const forYou = (text) => `(جواب، فقط برای تو: ${text})`;
