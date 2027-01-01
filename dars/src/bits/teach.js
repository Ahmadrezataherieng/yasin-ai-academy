// The buttons beside the small show in the teacher window, for "zero and one".
import { BITS_SCREENS, GOALS, PICTURES, MAX_WIRE, goalOf, over, solved, stuck } from './state.js';
import { numberOf, parts } from './letters.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const field = (type, label, max) => `<form data-send="${type}"><input name="v" maxlength="${max}" autocomplete="off" aria-label="${label}" placeholder="${label}، بعد Enter"></form>`;
export const SECRETS = ['پیتزا', 'بستنی', 'گل زدم', 'دوستت دارم'];
const lamps = (v) => parts(v).map((w) => fa(w)).join('، ');

function reading(b) {
  const ch = b.q.t[b.q.i];
  return `<details><summary>جوابِ این ردیف</summary><p class="answer"><b>${ch}</b>، شماره‌ی ${fa(numberOf(ch))}: لامپ‌های ${lamps(numberOf(ch))}</p></details>` + act({ type: 'b.open' }, 'همه‌ش رو باز کن');
}

export function bitsControls(state) {
  const { b } = state;
  switch (BITS_SCREENS[state.s]) {
    case 'wire':
      return (b.n < MAX_WIRE ? act({ type: 'b.more' }, 'یه لامپ دیگه', 'main') : '') + (b.n > 1 ? act({ type: 'b.less' }, 'یکی کمتر') : act({ type: 'b.third' }, 'پیغامِ سوم؟')) + (b.n === 2 ? field('b.say', 'پیغامِ خالیِ بعدی', 18) : '');
    case 'code':
      return `<p class="answer">لامپ‌های «${GOALS[b.g]}» (${fa(goalOf(b))}): <b>${goalOf(b) === 32 && !b.six ? 'جا نمی‌شه!' : lamps(goalOf(b))}</b></p>` +
        (stuck(b) ? act({ type: 'b.six' }, 'لامپِ ششم', 'main') : solved(b) ? (b.g < GOALS.length - 1 ? act({ type: 'b.next' }, 'حرف بعدی', 'main') : '') : act({ type: 'b.help' }, 'یه کمک کوچیک'));
    case 'name':
      if (b.q && !over(b.q)) return reading(b);
      return `<p class="tip">کلمه‌ی مخفی برای یاسین:</p>${SECRETS.map((text) => act({ type: 'b.ask', text }, text)).join('')}${field('b.ask', 'کلمه‌ی خودت', 24)}` +
        (b.wall ? act({ type: 'b.clear' }, 'از اول بفرسته') : act({ type: 'b.help' }, 'یه کمک کوچیک') + act({ type: 'b.rub' }, 'حرف آخر رو پاک کن'));
    case 'stamp':
      return Object.keys(PICTURES).map((id) => act({ type: 'b.pic', id }, { smile: 'لبخند', heart: 'قلب', cat: 'گربه' }[id])).join('') + act({ type: 'b.pic', id: 'none' }, 'خالی') +
        [[1, 'قرمز'], [2, 'سبز'], [4, 'آبی']].map(([i, x]) => act({ type: 'b.rgb', i }, x, b.rgb & i ? 'known' : '')).join('');
    default:
      if (b.q && !over(b.q)) return reading(b);
      return b.msg ? '<button class="main" data-letter>کپی لینک نامه</button>' + act({ type: 'b.again' }, 'یه نامه‌ی دیگه') : '<p class="answer">یاسین روی گوشیش می‌نویسه. تا نفرستاده، تو چیزی نمی‌بینی.</p>';
  }
}
