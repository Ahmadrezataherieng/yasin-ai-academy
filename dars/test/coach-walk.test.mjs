// The words to read aloud at every moment the green button passes, not only on a fresh page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf } from '../src/state.js';
import { COACH, coachOf } from '../src/panel/coach/index.js';
import { aiBeat } from '../src/ai/script.js';
import { talkBeat } from '../src/talk/script.js';
import { paintBeat } from '../src/paint/script.js';
import { duelBeat } from '../src/duel/script.js';
import { langBeat } from '../src/lang/index.js';

const BEATS = { ai: aiBeat, talk: talkBeat, paint: paintBeat, safe: langBeat, duel: duelBeat };
for (const [id, beatOf] of Object.entries(BEATS)) test(`${id}: every moment has its words`, () => {
  if (!Object.keys(COACH[id]).length) return;
  let s = reduce(initial(), { type: 'lesson', id });
  const pages = screensOf(s);
  let moments = 0;
  for (let i = 0; i < 400; i++) {
    const beat = beatOf(s);
    const row = coachOf(s, pages[s.s], beat);
    for (const key of ['like', 'do', 'ok', 'no', 'mute', 'then']) assert.ok(typeof row[key] === 'string' && row[key].length > 8 && !/undefined|NaN|null|\[object/.test(row[key]), `${id} ${pages[s.s]} «${beat.title}» ${key}: ${row[key]}`);
    assert.ok(row.like.length < 330, `${id} ${pages[s.s]} «${beat.title}»: too long`);
    moments++;
    let next = beat.next?.action?.type === 'lesson' ? s : beat.next?.action ? reduce(s, beat.next.action) : s;
    if (next === s) next = s.s < pages.length - 1 ? reduce(s, { type: 'go', s: s.s + 1 }) : s; // Yasin's own move
    if (next === s || next.lesson !== id) break;
    s = next;
  }
  assert.ok(s.s === pages.length - 1 && moments >= pages.length, `${id} stopped on ${pages[s.s]}`);
});
