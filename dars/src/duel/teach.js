// The buttons beside the small show in the teacher window, for the duel.
import { DUEL_SCREENS, last, owner, picker, question } from './state.js';
import { CARDS } from './questions.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const ME = ['یاسین', 'من'];

export function duelControls(state) {
  const { d, s } = state;
  const again = act({ type: 'd.again' }, 'دوئل از اول');
  switch (DUEL_SCREENS[s]) {
    case 'oral':
      if (d.c !== null) return `<p class="answer">ستاره‌ی بابا برای <b>${ME[owner(d)]}</b></p>` + [0, 1, 2, 3].map((i) => act({ type: 'd.star', i }, i ? '★'.repeat(i) : 'هیچی', d.st === i ? 'known' : '')).join('') + (d.st === null ? '' : act({ type: 'd.back' }, 'برگرد به کارت‌ها', 'main'));
      return `<p class="answer">نوبتِ <b>${ME[picker(d)]}</b>، کدوم کارت؟</p><div class="numbers">${CARDS.map((card, i) => (d.used.includes(i) ? '' : act({ type: 'd.card', i }, `<b>${fa(i + 1)}</b>${card.t}`))).join('')}</div>`;
    case 'cert':
      return (d.won ? '' : act({ type: 'd.win' }, 'اعلام کن!', 'main')) + (d.won ? '<button data-paper="cert">ذخیره‌ی گواهی</button><button data-paper="sheet">برگه‌ی جواب‌ها</button>' : '') + again;
    default: {
      if (s === 0 && !d.go) return act({ type: 'd.go' }, 'زنگ رو بزن!', 'main') + (d.pts[0] || d.pts[1] ? again : '');
      const x = question(d, s);
      const { lk, open } = d.r[s];
      if (open) return last(d, s) ? '' : act({ type: 'd.next' }, 'سؤالِ بعدی', 'main');
      const side = (w) => {
        if (lk[w] !== null) return `<div class="set"><b>${ME[w]}</b>قفل کرد ${act({ type: 'd.free', w }, 'اشتباهی زد، پس بگیر')}</div>`;
        return `<div class="set"><b>${ME[w]}</b>${x.a.map((text, v) => act({ type: 'd.lock', w, v }, text)).join('')}${s === 0 || d.x[w] === 2 ? '' : act({ type: 'd.dbl', w }, d.x[w] ? 'دوبله!' : 'دوبل', d.x[w] ? 'known' : '')}</div>`;
      };
      return side(0) + side(1) + act({ type: 'd.open' }, 'باز کن!', lk.every((v) => v !== null) ? 'main' : '') + `<details class="peek"><summary>جواب رو ببینم؟ (تقلب!)</summary><p>${x.a[x.r]}</p></details>`;
    }
  }
}
