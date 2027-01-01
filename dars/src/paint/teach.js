// The buttons beside the small show in the teacher window, for "the strange newspaper".
import { LEVELS, MAX_PICTURES, PAINT_SCREENS, RIGHT, makeStep, newsStep } from './state.js';
import { ASK, WORDS, copyOrder } from './words.js';
import { RIDDLE_NAMES } from './panel.js';
import { nameOf } from '../ai/state.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const form = (type, max, text) => `<form data-send="${type}"><input name="v" maxlength="${max}" autocomplete="off" aria-label="${text}" placeholder="${text}، بعد Enter"></form>`;
const file = '<label class="file">عکس از لپ‌تاپ<input type="file" accept="image/*" data-pick hidden></label>';
const tools = (p, { used, day }) => `<p class="answer">${p.ai ? `نقاش بیداره. امروز با فیلم ${fa(used)} عکس از ${fa(day)} تا ساخته، توی این درس ${fa(p.made)} از ${fa(MAX_PICTURES)}.` : 'نقاشِ بزرگ نیست. عکسِ تارِ خودمون، یا عکسی که با Gemini ساختی.'}</p>`;

export function paintControls(state, more = { used: 0, day: 0 }) {
  const { p } = state;
  const ask = (step) => form(`p.${step}`, 40, ASK[step].t) + act({ type: `p.${step}` }, 'یکی آماده');
  const back = (text) => act({ type: 'p.back' }, text);
  const painting = (again) => (p.busy !== null ? act({ type: 'p.own' }, 'طول کشید؟ عکسِ تارِ خودمون') : act({ type: 'p.paint' }, again ? 'یه بار دیگه بساز' : 'بساز!', again ? '' : 'main') + act({ type: 'p.own' }, 'عکسِ تارِ خودمون')) + file + tools(p, more);
  switch (PAINT_SCREENS[state.s]) {
    case 'snow':
      if (!p.hid) return act({ type: 'p.hide' }, p.sk.length ? 'بره زیرِ برفک' : 'یکی آماده', 'main') + form('a.name', 8, `اسم ربات (الان: ${esc(nameOf(state.a))})`);
      return (p.sd < 0 ? '' : `<p class="answer">جواب (نگو!): <b>${RIDDLE_NAMES[p.sd]}</b></p>`) + (p.lv < LEVELS.length - 1 ? act({ type: 'p.wipe' }, 'یه کم پاک کن', 'main') : act({ type: 'p.fresh' }, 'یاسین دوباره بکشه', 'main') + act({ type: 'p.ready' }, 'یکی آماده'));
    case 'find':
      return WORDS.map((x, i) => act({ type: 'p.say', i }, x, p.w === i ? 'known' : '')).join('');
    case 'make': {
      const step = makeStep(p);
      if (p.busy !== null) return painting();
      if (step === 'ink') return act({ type: 'p.ok' }, p.ink.length ? 'نقاشی تمومه' : 'نقاشیِ آماده', 'main') + act({ type: 'p.undo' }, 'خطِ آخر پاک') + back('قبلی رو عوض کن');
      if (step === 'go') return painting() + back('نقاشی رو عوض کن');
      if (step === 'pic') return (p.ai && p.made < MAX_PICTURES - 1 ? form('p.wish', 40, 'یه چیز اضافه یا عوض بشه') : '') + painting(true) + back('از نقاشی دوباره');
      return ask(step) + (step === 'bd' ? '' : back('قبلی رو عوض کن'));
    }
    case 'news': {
      const step = newsStep(p);
      if (p.busy !== null) return painting();
      if (step === 'pl' || step === 'dd') return ask(step) + (step === 'dd' ? back('جاش رو عوض کن') : '');
      return painting(step === 'page') + back('خبر رو عوض کن');
    }
    case 'check':
      if (p.end) return '';
      if (p.v !== null) return act({ type: 'p.next' }, p.c < RIGHT.length - 1 ? 'خبرِ بعدی' : 'جمع‌بندی', 'main');
      return `<p class="answer">جواب (نگو!): <b>${RIGHT[p.c] ? 'راسته' : 'الکیه'}</b></p>` + act({ type: 'p.vote', v: true }, 'گفت: راسته') + act({ type: 'p.vote', v: false }, 'گفت: الکیه') + (p.src ? '' : act({ type: 'p.src' }, 'کی گفته؟'));
    default:
      return p.st ? '<button data-news class="main">نگه داشتنِ عکسِ روزنامه</button>' : act({ type: 'p.stamp' }, 'مُهر بزن', 'main');
  }
}

/** Orders to copy into Gemini, for when the painter is asleep. */
export function paintCopies(state) {
  const { p } = state;
  const how = 'توی برنامه‌ی Gemini بذار، عکس رو ذخیره کن و با «عکس از لپ‌تاپ» بیارش. نقاشیِ یاسین رو هم می‌تونی همراهش بدی.';
  if (PAINT_SCREENS[state.s] === 'make' && p.ok) return [['عکسِ موجود', how, copyOrder(p, 0)]];
  return PAINT_SCREENS[state.s] === 'news' && p.pl && p.dd ? [['عکسِ خبر', how, copyOrder(p, 1)]] : [];
}
