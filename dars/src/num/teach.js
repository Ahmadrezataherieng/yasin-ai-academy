// The buttons beside the small show in the teacher window, for "the numbers of the computer".
import { NUM_SCREENS, CHOICES, LAST_UNIT, PAINTS, SHELF, TASKS, caught, fakeOf, MOON, goalOf, solved } from './state.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const field = (type, label) => `<form data-send="${type}"><input name="v" maxlength="6" autocomplete="off" aria-label="${label}" placeholder="${label}، بعد Enter"></form>`;
const list = (v) => [128, 64, 32, 16, 8, 4, 2, 1].filter((w) => v & w).map((w) => fa(w)).join('، ') || 'هیچ‌کدوم';
const answer = (text) => `<p class="answer">${text}</p>`;

export function numControls(state) {
  const { n } = state;
  const screen = NUM_SCREENS[state.s];
  switch (screen) {
    case 'grow':
      if (n.w.length === 4) return '';
      if (!n.ask) return act({ type: 'n.ask' }, '۲ رو نشون بده', 'main');
      return CHOICES[n.w.length - 1].map((v) => act({ type: 'n.try', v }, `لامپِ ${fa(v)}`, n.t === v ? 'known' : '')).join('') + (n.t === 1 << n.w.length ? act({ type: 'n.keep' }, 'همین درسته', 'main') : '');
    case 'ten':
      return act({ type: 'n.plus' }, 'یکی بیشتر', 'main') + act({ type: 'n.minus' }, 'یکی کمتر') + (n.x < 16 ? act({ type: 'n.jump' }, 'بپر به جای مهمِ بعدی') : '');
    case 'scale':
    case 'make': {
      const goal = goalOf(n, screen);
      if (goal === null) return field('n.own', 'عددِ یاسین');
      return answer(`${screen === 'scale' ? 'وزنه‌ها' : 'لامپ‌ها'}: <b>${list(goal)}</b>`) + (solved(n, screen) ? (n.g < (screen === 'scale' ? 2 : TASKS.length) ? act({ type: 'n.next' }, 'بعدی', 'main') : screen === 'make' ? field('n.own', 'یه عددِ دیگه') : '') : act({ type: 'n.help' }, 'یه کمک کوچیک'));
    }
    case 'byte':
      return act({ type: 'n.all' }, 'همه روشن', 'main') + act({ type: 'n.plus' }, 'یکی اضافه');
    case 'color':
      return Object.keys(PAINTS).map((id) => act({ type: 'n.paint', id }, id)).join('') + act({ type: 'n.dice' }, 'شانسی', 'main');
    case 'fold':
      return (n.h < MOON ? act({ type: 'n.fold' }, 'یه تای دیگه', 'main') + act({ type: 'n.rise' }, 'بپر به جای بعدی') : '') + act({ type: 'n.flat' }, 'از اول');
    case 'phone':
      if (n.g === SHELF.length - 1) return '';
      return answer(`قلابی: <b>${fa(SHELF[n.g][fakeOf(n.g)])}</b>`) + (caught(n) ? act({ type: 'n.next' }, 'بعدی', 'main') : SHELF[n.g].map((x, i) => act({ type: 'n.pick', i }, fa(x))).join(''));
    case 'units':
      return (n.u < LAST_UNIT ? act({ type: 'n.up' }, 'بزرگ‌تر', 'main') : '') + (n.u ? act({ type: 'n.down' }, 'کوچیک‌تر') : '');
    default:
      return n.id === null ? field('n.id', 'عددِ یاسین') : answer(`لامپ‌های ${fa(n.id)}: <b>${list(n.id)}</b>`) + '<button class="main" data-numcard>ذخیره‌ی کارت</button>' + act({ type: 'n.new' }, 'یه عددِ دیگه') + '<p><a href="#nameh2" target="_blank">نامه‌ی مخفی، مرحله‌ی ۲: برای یاسین یکی بنویس</a></p>';
  }
}
