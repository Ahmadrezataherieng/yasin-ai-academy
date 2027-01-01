// The buttons beside the small show in the teacher window, for "build a computer".
import { PC_SCREENS, PARTS, missing, nextRule } from './state.js';
import { HEROES } from './sprites.js';
import { PART, RULE } from './words.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;

export function pcControls(state, { oldPc } = {}) {
  const { c } = state;
  if (c.run) return `<p class="answer">${c.run.by ? 'بازی داره می‌ره. امتیاز خودش ثبت می‌شه.' : 'خودت هم می‌تونی بازی کنی: روی نمایش بزن و موس رو این‌ور و اون‌ور ببر.'}</p>` + act({ type: 'c.stop' }, 'بسه', 'danger');
  switch (PC_SCREENS[state.s]) {
    case 'build': {
      const sym = missing(c);
      return (c.on && sym ? `<p class="answer">جواب: <b>${PART[sym].fa}</b></p>` : '') + act({ type: 'c.power' }, c.on ? 'خاموش کن' : 'روشن کن', c.on ? '' : 'main') +
        `<div class="numbers">${PARTS.map((id) => (c.in.includes(id) ? act({ type: 'c.out', id }, `${PART[id].fa} ✓`, 'known') : act({ type: 'c.put', id }, PART[id].fa))).join('')}</div>` +
        '<p class="tip">بزن روی اسم: می‌ره توی جعبه. دوباره بزن: میاد بیرون.</p>' + (oldPc && !c.in.length ? act({ type: 'c.load' }, 'کامپیوترِ قبلی رو بیار') : '');
    }
    case 'make':
      return '<p class="answer">یاسین روی گوشیش می‌کشه. تو هم روی نمایشِ کوچیک می‌تونی بکشی.</p>' + HEROES.map(([name], i) => act({ type: 'c.hero', i }, name)).join('') + act({ type: 'c.hero', i: -1 }, 'صفحه‌ی خالی');
    case 'rules': {
      const next = nextRule(c.game.r);
      return act({ type: 'c.play' }, 'امتحانش کن', 'main') + (next < 0 ? '' : act({ type: 'c.rule', i: next }, `قانونِ ${fa(next + 1)}: ${RULE[next].then}`));
    }
    case 'power':
      if (!c.on) return act({ type: 'c.back' }, 'برق اومد', 'main');
      return c.game ? act({ type: 'c.save' }, 'ذخیره کن') + act({ type: 'c.cut' }, 'برق رو قطع کن', 'danger') : act({ type: 'c.redo' }, 'دوباره بسازش', 'main');
    default:
      return `<form data-send="c.name"><input name="v" maxlength="24" autocomplete="off" aria-label="اسم بازی" placeholder="اسم بازی، بعد Enter"></form>` + act({ type: 'c.play' }, 'شروع مسابقه', 'main') + '<button data-gift>کپی لینک بازی</button>';
  }
}
