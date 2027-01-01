// What the teacher needs outside the call. It opens from «راهنما» in the teacher window.
// The guide "from where to where" goes into GUIDE; the rest is for after the call.
import { esc } from '../util.js';
import { copies, TIME_NOTES } from '../time/script.js';
import { TIME_SCREENS } from '../time/state.js';
import { paintCopies } from '../paint/teach.js';
import { PAINT_SCREENS } from '../paint/state.js';
import { AI_NOTES } from '../ai/script.js';
import { TALK_NOTES } from '../talk/script.js';
import { PAINT_NOTES } from '../paint/script.js';

/** HTML of the guide itself, shown first. */
export const GUIDE = '';

const SITES = [...TIME_NOTES, ...AI_NOTES, ...TALK_NOTES, ...PAINT_NOTES].flatMap((n) => n.site ?? []);

/** Every text to copy, once. [title, where and with which settings, text] */
export const orders = (state) => [
  ...TIME_SCREENS.flatMap((name, s) => (name === 'shots' ? state.t.shots.flatMap((_, i) => copies({ ...state, s, t: { ...state.t, i } })) : copies({ ...state, s }))),
  ...PAINT_SCREENS.flatMap((_, s) => paintCopies({ ...state, s })),
];

export const guideHtml = (state) => `${GUIDE}
  <h2>بعد از کلاس: متن‌های آماده برای کپی</h2>
  ${orders(state).map(([title, how, text], i) => `<details class="copy"><summary>${title}</summary><p>${how}</p><button data-text="${i}">کپی</button><pre dir="ltr">${esc(text)}</pre></details>`).join('')}
  <h2>سایت‌های بیرونی، برای خودت</h2>
  ${SITES.map((x) => `<p class="site"><a href="${x.url}" target="_blank" rel="noopener noreferrer">${x.name}</a>${x.text.replace(/^\.\s*/, '')}</p>`).join('')}`;
