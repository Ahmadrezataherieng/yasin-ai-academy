// The buttons beside the small show in the teacher window, for "the robot that talks".
import { MAX_PIECE, RIDDLES, TALK_SCREENS, TRAPS, full, missing } from './state.js';
import { COLS, bookOf, inBook, slotsOf } from './mind.js';
import { ASKS } from './panel.js';
import { nameOf } from '../ai/state.js';
import { esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const form = (type, max, text) => `<form data-send="${type}"><input name="v" maxlength="${max}" autocomplete="off" aria-label="${text}" placeholder="${text}، بعد Enter"></form>`;
const traps = () => act({ type: 'w.trap', v: true }, 'تله: واقعی') + act({ type: 'w.trap', v: false }, 'تله: ساختگی');

export function talkControls(state) {
  const { w } = state;
  switch (TALK_SCREENS[state.s]) {
    case 'guess':
      return (w.open && w.k >= RIDDLES - 1 ? '' : act({ type: 'w.open' }, w.open ? 'یکی دیگه' : 'نشون بده', 'main')) + form('a.name', 8, `اسم ربات (الان: ${esc(nameOf(state.a))})`);
    case 'book':
      return (full(w) ? '' : form('w.put', MAX_PIECE, ASKS[w.bk.length % COLS]) + act({ type: 'w.ready' }, 'یه تیکه‌ی آماده')) + (w.bk.length ? act({ type: 'w.undo' }, 'آخری رو پاک کن') : '');
    case 'voice':
      return `<p class="answer">${missing(w).length ? 'یاسین دکمه‌ی قرمز رو روی گوشیش می‌زنه. اگه نشد، خودت توی پنجره‌ی نمایش بزن.' : 'همه‌ی صداها رسید.'}</p>` + (w.vo.some(Boolean) ? act({ type: 'w.mute' }, 'همه‌ی صداها از اول') : '') + (w.rec >= 0 ? act({ type: 'w.rec', i: -1 }, 'گیر کرده؟ ولش کن') : '');
    case 'talk':
      return (w.say.length < COLS ? act({ type: 'w.next' }, 'تیکه‌ی بعدی', 'main') + act({ type: 'w.run' }, 'تا آخر بگو') + slotsOf(bookOf(w), w.say.length).map((i) => act({ type: 'w.pick', i }, esc(bookOf(w)[i]))).join('') : act({ type: 'w.run' }, 'یکی دیگه', 'main') + (w.ok === null && !inBook(w, w.say) ? act({ type: 'w.sure', v: false }, 'نه، عجیبه!') + act({ type: 'w.sure', v: true }, 'آره، می‌شه') : act({ type: 'w.like' }, 'خوشش اومد')) + act({ type: 'w.again' }, 'تیکه به تیکه'));
    case 'sense':
      return w.tap < 0 ? w.odd.map((i, c) => act({ type: 'w.tap', i: c }, esc(bookOf(w)[i]))).join('') : act({ type: 'w.other' }, 'یکی دیگه', 'main');
    case 'fake':
      if (w.end) return w.safe ? '' : act({ type: 'w.safe' }, 'رمز رو انتخاب کردیم', 'main');
      if (!w.ask) return act({ type: 'w.ask' }, 'بپرس', 'main');
      if (w.trap?.a === null) return act({ type: 'w.vote', v: true }, 'حدسم: یاسین نوشته') + act({ type: 'w.vote', v: false }, 'حدسم: ربات ساخته');
      return (w.tn < TRAPS ? traps() : '') + act({ type: 'w.end' }, 'جمع‌بندی', w.tn ? 'main' : '');
    default:
      return w.film ? act({ type: 'w.stop' }, 'قطعش کن', 'danger') : act({ type: 'w.film' }, 'پخش کن', 'main') + '<button data-radio>کپی لینکِ ربات</button>';
  }
}
