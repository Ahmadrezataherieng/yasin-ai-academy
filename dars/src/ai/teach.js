// The buttons beside the small show in the teacher window, for "his own AI".
import { AI_SCREENS, ROUND, hungry, kindName, nameOf, needOf } from './state.js';
import { NONE, isEmpty } from './mind.js';
import { POWERS } from './signs.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const naming = (a) => `<form data-send="a.name"><input name="v" maxlength="8" autocomplete="off" aria-label="اسم ربات" placeholder="اسم ربات (الان: ${esc(nameOf(a))})، بعد Enter"></form>`;
const sample = (text, id, kind = '') => act({ type: 'a.sample', ...(id ? { id } : {}) }, text, kind);

export function aiControls(state, { oldAi } = {}) {
  const { a } = state;
  const drawn = !isEmpty(a.ink);
  const wipe = drawn ? act({ type: 'a.clean' }, 'شیشه رو پاک کن') : '';
  const truth = (kinds) => `<p class="answer">خود یاسین بگه راستش چی بود${a.q >= 0 ? `. جواب: <b>${kindName(a, a.q)}</b>` : ''}</p>` + kinds.map((k) => act({ type: 'a.tell', k }, kindName(a, k), k === a.q ? 'main' : '')).join('') + wipe;
  const learn = hungry(a) ? act({ type: 'a.train' }, `یاد بگیر (${fa(a.ex.length)} نمونه${a.box ? ' + جعبه' : ''})`, a.box !== a.bx || !a.tr ? 'main' : '') : '';
  switch (AI_SCREENS[state.s]) {
    case 'sign': {
      const i = a.ex.length;
      const old = oldAi ? act({ type: 'a.load' }, 'هوش مصنوعیِ قبلی رو بیار') : '';
      if (i < 3 && a.sp.length === i) return `<p class="answer">خود یاسین قدرت رو انتخاب کنه</p>` + POWERS.map(({ name }, k) => (a.sp.includes(k) ? '' : act({ type: 'a.power', i: k }, name))).join('') + naming(a) + old;
      if (i < 3) return (drawn ? act({ type: 'a.keep' }, 'همین خوبه', 'main') : sample('یه علامتِ آماده')) + wipe + act({ type: 'a.back' }, 'قدرت رو عوض کن');
      return (drawn ? wipe : sample('یه علامتِ آماده')) + act({ type: 'a.fresh' }, 'سه تا علامت از اول', 'danger') + naming(a) + old;
    }
    case 'teach':
      return (!a.tr ? '' : drawn ? truth([0, 1, 2]) : sample('یه علامتِ آماده')) + learn;
    case 'fool':
      return (drawn ? truth([0, 1, 2, NONE]) : sample('یه علامتِ چرخیده', 'odd') + sample('یه نقاشیِ بی‌ربط', 'strange') + sample('یه علامتِ معمولی')) + (a.st >= 3 && !a.box ? act({ type: 'a.box' }, 'جعبه رو باز کن', 'main') : '') + learn;
    case 'game': {
      const { g } = a;
      if (!g || g.n >= ROUND) return act({ type: 'a.go', w: 0 }, 'یاسین بازی کنه', a.best[0] === null ? 'main' : '') + act({ type: 'a.go', w: 1 }, 'تو بازی کنی', a.best[0] !== null && a.best[1] === null ? 'main' : '');
      return `<p class="answer">${g.w ? 'نوبتِ توئه. با موس روی شیشه‌ی نمایش بکش.' : 'یاسین روی گوشیش می‌کشه.'} الان <b>${kindName(a, needOf(g.id, g.n))}</b> لازمه.</p>` + (drawn ? act({ type: 'a.cast', id: g.id, n: g.n }, 'بزن!', 'main') + wipe : sample('علامتِ درست رو بکش')) + act({ type: 'a.stop' }, 'بازی رو ببند');
    }
    default:
      return '<button class="main" data-brain>کپی لینکِ هوش مصنوعی</button>' + act({ type: 'a.end' }, a.end ? 'برگرد به لینک' : 'سه جور یاد گرفتن') + naming(a);
  }
}
