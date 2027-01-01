// What the teacher needs beside the words of a moment, so that he can teach by reading aloud.
// Page name -> row, or page name -> (state) => row when a page has several moments. A row:
//   like  one example everybody knows, read aloud        do    what Yasin does now, for the teacher
//   ok    what to say when he is right                   no    when he is wrong
//   mute  when he is silent (left out = ../stuck.js)     then  what comes next
// The same names on a beat of script.js win over the row.
import { HINTS } from '../stuck.js';
import { time } from './time.js';
import { box } from './box.js';
import { bits } from './bits.js';
import { num } from './num.js';
import { ai } from './ai.js';
import { talk } from './talk.js';
import { paint } from './paint.js';
import { safe } from './safe.js';
import { duel } from './duel.js';

export const COACH = { time, box, bits, num, ai, talk, paint, safe, duel };
const FIELDS = ['like', 'do', 'ok', 'no', 'mute', 'then'];

export function coachOf(state, screen, beat) {
  const page = beat.next?.action === null ? null : COACH[state.lesson]?.[screen]; // null: he is still saying hello
  const row = { ...(typeof page === 'function' ? page(state) : page) };
  for (const key of FIELDS) if (beat[key] !== undefined) row[key] = beat[key];
  if ((row.ok || row.no) && row.mute === undefined) row.mute = HINTS[state.lesson]?.[screen];
  return row;
}
