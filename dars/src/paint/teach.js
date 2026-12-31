// The buttons beside the small show in the teacher window, for "how an AI paints and films".
import { LOOKS, PAINT_SCREENS, RIDDLES, RIDDLE_SNOW, RIGHT, SPEEDS, SPOTS, sketched } from './state.js';
import { AMOUNT_NAMES, CASES, FILM_NAMES, SAMPLE_NAMES } from './panel.js';
import { WORDS } from './words.js';
import { nameOf } from '../ai/state.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const pick = (type, names, now) => names.map((x, i) => act({ type, i }, x, i === now ? 'known' : '')).join('');

export function paintControls(state) {
  const { p } = state;
  switch (PAINT_SCREENS[state.s]) {
    case 'snow': {
      const clean = p.lv === RIDDLE_SNOW.length - 1;
      return `<p class="answer">جواب (نگو!): <b>${['بستنی', 'ماهی', 'دوچرخه'][p.k]}</b></p>` +
        (clean && p.k === RIDDLES.length - 1 ? '' : act({ type: 'p.wipe' }, clean ? 'یکی دیگه' : 'یه کم پاک کن', 'main')) +
        `<form data-send="a.name"><input name="v" maxlength="8" autocomplete="off" aria-label="اسم ربات" placeholder="اسم ربات (الان: ${esc(nameOf(state.a))})، بعد Enter"></form>`;
    }
    case 'clean':
      return pick('p.snow', AMOUNT_NAMES.map((x) => (x.startsWith('فقط') ? x : `برفک ${x}`)), p.n) + pick('p.draw', SAMPLE_NAMES, p.d);
    case 'paint':
      return (p.say.length ? act({ type: 'p.go' }, p.on ? 'یکی دیگه' : 'نقاشی کن!', 'main') : '') + (p.on || sketched(p) ? act({ type: 'p.wash' }, 'صفحه‌ی خالی') : '') +
        WORDS.map((x, i) => act({ type: 'p.say', i }, x, p.say.includes(i) ? 'known' : '')).join('') + (p.on ? pick('p.looks', LOOKS.map((n) => `${fa(n)} بار نگاه`), p.looks) : '');
    case 'film':
      return pick('p.speed', SPEEDS.map((n) => `${fa(n)} عکس`), p.sp) + [[false, 'هر عکس یه برفک'], [true, 'همه یه برفک']].map(([v, x]) => act({ type: 'p.same', v }, x, v === p.same ? 'known' : '')).join('') + pick('p.film', FILM_NAMES, p.f);
    default:
      if (p.end) return '';
      if (p.q >= 0) return p.v === null ? `<p class="answer">جواب (نگو!): <b>${CASES[p.q].a[RIGHT[p.q]]}</b></p>` + CASES[p.q].a.map((x, v) => act({ type: 'p.vote', v }, `گفت: ${x}`)).join('') : act({ type: 'p.quiz' }, p.q < RIGHT.length - 1 ? 'بعدی' : 'جمع‌بندی', 'main');
      return ['دست', 'ساعت', 'گوش گربه', 'شمع'].slice(0, SPOTS).map((x, i) => act({ type: 'p.spot', i }, x, p.found.includes(i) ? 'known' : '')).join('') + act({ type: 'p.quiz' }, 'پنج تا ماجرا', p.found.length === SPOTS ? 'main' : '');
  }
}
