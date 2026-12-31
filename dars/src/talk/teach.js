// The buttons beside the small show in the teacher window, for "how an AI talks".
import { TALK_SCREENS, PLACES, RIDDLES, TRUTH, WATCH, ended } from './state.js';
import { AMOUNTS, MAX_GLUE } from './mind.js';
import { TEXTS } from './panel.js';
import { nameOf } from '../ai/state.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const form = (type, max, text) => `<form data-send="${type}"><input name="v" maxlength="${max}" autocomplete="off" aria-label="${text}" placeholder="${text}، بعد Enter"></form>`;

export function talkControls(state) {
  const { w } = state;
  switch (TALK_SCREENS[state.s]) {
    case 'guess':
      return (w.open && w.k >= RIDDLES - 1 ? '' : act({ type: 'w.open' }, w.open ? 'یکی دیگه' : 'نشون بده', 'main')) + form('a.name', 8, `اسم ربات (الان: ${esc(nameOf(state.a))})`);
    case 'read':
      return (w.n < AMOUNTS.length - 1 ? act({ type: 'w.read' }, w.n ? 'بازم بخون' : 'بخون!', 'main') : '') + WATCH.map((x, i) => act({ type: 'w.watch', i }, x, i === w.q ? 'known' : '')).join('') + (w.own.length ? act({ type: 'w.forget' }, 'جمله‌ی آخر رو پاک کن') : '') + form('w.own', 40, 'جمله‌ی یاسین برای کتاب');
    case 'write':
      return (ended(w) ? act({ type: 'w.again' }, 'یه قصه‌ی دیگه', 'main') : act({ type: 'w.next' }, 'کلمه‌ی بعدی', 'main') + act({ type: 'w.run' }, 'تا آخر بگو')) +
        [1, 2, 3].map((i) => act({ type: 'w.mem', i }, `یادش: ${fa(i)} کلمه`, i === w.mem ? 'known' : '')).join('') + ['کم', 'معمولی', 'زیاد'].map((x, i) => act({ type: 'w.heat', i }, `جرئت ${x}`, i === w.heat ? 'known' : '')).join('');
    case 'piece':
      return act({ type: 'w.glue', n: Math.min(MAX_GLUE, w.glue + 1) }, 'یه چسب', 'main') + act({ type: 'w.glue', n: Math.min(MAX_GLUE, w.glue + 15) }, '۱۵ تا') + act({ type: 'w.glue', n: MAX_GLUE }, 'همه') + act({ type: 'w.glue', n: 0 }, 'همه جدا') + TEXTS.map((text, i) => act({ type: 'w.text', text }, ['جمله‌ی اول', 'گربه و پنیر', 'یه کلمه‌ی آلمانی'][i])).join('') + form('w.text', 36, 'جمله‌ی خودت');
    default:
      if (w.end) return '';
      if (w.quiz >= 0) return w.vote === null ? `<p class="answer">جواب (نگو!): <b>${TRUTH[w.quiz] ? 'راسته' : 'ساختگیه'}</b></p>` + act({ type: 'w.vote', v: true }, 'گفت: راسته') + act({ type: 'w.vote', v: false }, 'گفت: ساختگیه') : act({ type: 'w.quiz' }, w.quiz < TRUTH.length - 1 ? 'بعدی' : 'جمع‌بندی', 'main');
      return PLACES.map((text) => act({ type: 'w.ask', text }, text, text === w.who ? 'known' : '')).join('') + (w.more ? '' : act({ type: 'w.teach' }, 'اسپانیا رو یادش بده')) + act({ type: 'w.quiz' }, 'راست یا ساختگی؟', 'main') + form('w.ask', 14, 'پایتختِ کجا؟');
  }
}
