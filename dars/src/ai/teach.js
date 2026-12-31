// The buttons beside the small show in the teacher window, for "how a machine learns".
import { AI_SCREENS, KINDS, RULES, SAMPLES, finished, nameOf } from './state.js';
import { MINE, AMOUNTS, PRIZE_AT } from './mind.js';
import { SAMPLE_NAMES } from './panel.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const naming = (a) => `<form data-send="a.name"><input name="v" maxlength="8" autocomplete="off" aria-label="اسم ربات" placeholder="اسم ربات (الان: ${esc(nameOf(a))})، بعد Enter"></form>`;

export function aiControls(state) {
  const { a } = state;
  switch (AI_SCREENS[state.s]) {
    case 'rule':
      return (a.k < RULES ? act({ type: 'a.rule' }, a.open ? 'بعدی' : 'برگردون!', 'main') : '') + naming(a);
    case 'teach':
      if (a.lab.length < MINE.length) return `<p class="answer">خود یاسین بگه این چیه</p>` + KINDS.map((name, kind) => act({ type: 'a.label', i: a.lab.length, kind }, name)).join('');
      return (a.n < AMOUNTS.length - 1 ? act({ type: 'a.train' }, a.n < 0 ? 'امتحان بگیر' : `یاد بگیر: ${fa(AMOUNTS[a.n + 1])} تا`, 'main') : act({ type: 'a.prank' }, a.prank ? 'اسم‌ها رو درست کن' : 'اسم‌ها رو قاطی کن', a.prank ? 'main' : 'danger'));
    case 'alone':
      if (!(a.w > 0 && finished(a))) return act({ type: 'a.round' }, a.w < 0 ? 'اندازه بگیر' : a.w ? 'یه دور دیگه' : 'آهن‌رباها رو بنداز', 'main');
      return Array.from({ length: a.c }, (_, k) => act({ type: 'a.call', k }, `دسته‌ی ${fa(k + 1)}: ${a.call[k] ? KINDS[a.call[k] - 1] : 'اسم بذار'}`)).join('') + [2, 3, 4].map((c) => act({ type: 'a.heaps', c }, `با ${fa(c)} آهن‌ربا`, c === a.c ? 'known' : '')).join('');
    case 'prize': {
      const spot = PRIZE_AT[a.round % 4] * 5;
      return `<p class="answer">جای ستاره (نگو!): <b>${fa(Math.abs(spot))} تا به ${spot > 0 ? 'راست' : 'چپ'}</b> از وسط. پیچ الان: ${a.aim ? `${fa(Math.abs(a.aim))} تا به ${a.aim > 0 ? 'راست' : 'چپ'}` : 'وسط'}</p>` +
        (a.bot ? act({ type: 'a.bot' }, 'یه شوت', 'main') + act({ type: 'a.bot', many: true }, 'ده تا شوت') : act({ type: 'a.turn', d: 1 }, 'پیچ به راست') + act({ type: 'a.turn', d: -1 }, 'پیچ به چپ') + act({ type: 'a.kick' }, 'شوت!', 'main') + act({ type: 'a.bot' }, 'نوبت ربات')) +
        act({ type: 'a.curtain' }, a.shut ? 'پرده بالا' : 'پرده پایین') + act({ type: 'a.again' }, 'ستاره‌ی تازه');
    }
    default:
      return (a.end ? '' : Object.keys(SAMPLES).map((id) => act({ type: 'a.sample', id }, SAMPLE_NAMES[id])).join('') + act({ type: 'a.clean' }, 'پاک کن')) + act({ type: 'a.end' }, a.end ? 'برگرد به نقاشی' : 'جمع‌بندی', a.end ? '' : 'main');
  }
}
