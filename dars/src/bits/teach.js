// The buttons beside the small show in the teacher window, for "zero and one".
import { BITS_SCREENS, GOALS, PICTURES, solved } from './state.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const field = (type, label) => `<form data-send="${type}"><input name="v" maxlength="10" autocomplete="off" aria-label="${label}" placeholder="${label}، بعد Enter"></form>`;

export function bitsControls(state) {
  const { b } = state;
  switch (BITS_SCREENS[state.s]) {
    case 'lamp':
      return (b.n < 8 ? act({ type: 'b.more' }, 'یه لامپ دیگه', 'main') : '') + (b.n > 1 ? act({ type: 'b.less' }, 'یکی کمتر') : '');
    case 'num':
      if (!GOALS[b.g]) return act({ type: 'b.plus' }, 'یکی اضافه کن', 'main') + act({ type: 'b.all', on: true }, 'همه روشن') + act({ type: 'b.all', on: false }, 'همه خاموش');
      return `<p class="answer">لامپ‌های <b>${fa(GOALS[b.g][0])}</b>: ${[128, 64, 32, 16, 8, 4, 2, 1].filter((w) => GOALS[b.g][0] & w).map((w) => fa(w)).join('، ')}</p>` +
        (solved(b) ? act({ type: 'b.next' }, 'بعدی', 'main') : act({ type: 'b.help' }, 'یه کمک کوچیک'));
    case 'trick':
      if (b.k === null || b.k === 5) return act({ type: 'b.trick' }, b.k === null ? 'شروع' : 'از اول', 'main') + (b.k === 5 && b.yes && !b.secret ? act({ type: 'b.secret' }, 'رازش رو بگو') : '');
      return `<p class="answer">کارت ${fa(b.k + 1)} از ۵</p>` + act({ type: 'b.say', k: b.k, on: true }, 'هست', 'main') + act({ type: 'b.say', k: b.k, on: false }, 'نیست');
    case 'char':
      return act({ type: 'b.word', text: 'YASIN' }, 'YASIN') + act({ type: 'b.word', text: 'یاسین' }, 'یاسین') + act({ type: 'b.rub' }, 'حرف آخر رو پاک کن') + field('b.word', 'اسم یا کلمه');
    default:
      return Object.keys(PICTURES).map((id) => act({ type: 'b.pic', id }, { smile: 'لبخند', heart: 'قلب', cat: 'گربه' }[id])).join('') + act({ type: 'b.pic', id: 'none' }, 'خالی') +
        [[1, 'قرمز'], [2, 'سبز'], [4, 'آبی']].map(([i, x]) => act({ type: 'b.rgb', i }, x, b.rgb & i ? 'known' : '')).join('') + act({ type: 'b.end' }, b.end ? 'برگرد به عکس' : 'جمع‌بندی', b.end ? '' : 'main');
  }
}
