// The calls for help that wait in the teacher window. Pure: a list goes in, a list comes out.
//   open  [{ what, id, at, n }]  one line for each kind, however often he presses
//   seen  ids his brother has marked as seen; the phone asks for its own id only
import { CALLS } from './words.js';

const ID = /^[0-9a-z]{4,12}$/;
const OLD = 180; // seconds: a call that was on its way longer says nothing about now
const KEEP = 3;

export const noCalls = () => ({ open: [], seen: [] });

export function takeCall(box, m, now = Date.now()) {
  if (!Object.hasOwn(CALLS, m?.what) || !ID.test(m.id) || !(m.ago >= 0 && m.ago <= OLD)) return box;
  if (box.seen.includes(m.id) || box.open.some((x) => x.id === m.id)) return box; // the phone repeats itself until it has an answer
  const before = box.open.find((x) => x.what === m.what);
  const call = { what: m.what, id: m.id, at: now - m.ago * 1000, n: (before?.n ?? 0) + 1 };
  return { ...box, open: [call, ...box.open.filter((x) => x !== before)] };
}

export const seeCalls = (box) => (box.open.length ? { open: [], seen: [...box.open.map((x) => x.id), ...box.seen].slice(0, KEEP) } : box);

/** What the phone has to know. It travels with the state, so it also arrives over the slow line. */
export const answerOf = (box) => (box.open.length + box.seen.length ? { got: box.open.map((x) => x.id), seen: box.seen } : undefined);
