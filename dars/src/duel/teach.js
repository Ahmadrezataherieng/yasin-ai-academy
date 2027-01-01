// The buttons beside the small show in the teacher window, for the duel.
import { DUEL_SCREENS, LAMPS, MAX_Q, MIN_Q, asked, checkOf, last, offers, owner, picker, progress, taskOf } from './state.js';
import { BANK, CARDS, POOLS } from './questions.js';
import { wildControls } from '../extra/wild.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '', off = false) => `<button class="${kind}" ${off ? 'disabled' : ''} data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const ME = ['یاسین', 'من'];

const forHim = (html) => `<details class="peek"><summary>یاسین گوشی نداره؟ این‌جا براش بزن</summary>${html}</details>`;

export function duelControls(state) {
  const { d, s } = state;
  const again = act({ type: 'd.again' }, 'دوئل از اول');
  const link = d.q.length >= MIN_Q ? '<button data-quiz>کپیِ لینکِ مسابقه‌ی یاسین</button>' : '';
  switch (DUEL_SCREENS[s]) {
    case 'ring':
      return POOLS.map((x, i) => act({ type: 'd.pool', i }, x.t, d.pool === i ? 'known' : '')).join('') + (d.pts[0] || d.pts[1] || d.q.length ? again : '');
    case 'trap': {
      const now = asked(d);
      if (now) return BANK[now.i].a.map((t, i) => act({ type: 'd.guess', i }, t)).join('');
      if (d.see) return (d.q.length < MAX_Q ? act({ type: 'd.on' }, 'سؤالِ بعدی', 'main') : '') + link;
      return forHim(`<p>${offers(d).map((i) => act({ type: 'd.ask', i }, BANK[i].t)).join(' ')} ${act({ type: 'd.more' }, 'سه تای دیگه')}</p>`) + link;
    }
    case 'wild':
      return wildControls(d);
    case 'oral': {
      if (d.c === null) return `<p class="answer">نوبتِ <b>${ME[picker(d)]}</b>، کدوم کارت؟</p><div class="numbers">${CARDS.map((card, i) => (d.used.includes(i) ? '' : act({ type: 'd.card', i }, card.t))).join('')}</div>`;
      const back = d.st === null ? '' : act({ type: 'd.back' }, 'برگرد به کارت‌ها', 'main');
      if (d.st !== null) return back;
      if (!d.told) return '';
      const x = checkOf(d);
      return forHim(`<p>${x.q}<br>${x.a.map((t, i) => act({ type: 'd.reply', i }, t)).join(' ')}</p>`);
    }
    case 'cert':
      return (d.won ? `${link}<button data-paper="cert">گواهی</button><button data-paper="sheet">برگه‌ی مدرسه</button>` : act({ type: 'd.win' }, 'اعلام کن!', 'main')) + again;
    default: {
      const r = d.r[s];
      const x = taskOf(d, s);
      if (r.open) return last(d, s) ? '' : act({ type: 'd.next' }, 'کارِ بعدی', 'main');
      if (!r.on) return act({ type: 'd.start' }, 'حالا!', 'main');
      const side = (w) => {
        const [n, of] = progress(x, r.h[w]);
        if (r.got[w]) return `<div class="set"><b>${ME[w]}</b>تموم کرد!</div>`;
        const names = x.kind === 'lamps' ? LAMPS.map((v) => fa(v)) : x.a;
        return `<div class="set"><b>${ME[w]} ${fa(n)}/${fa(of)}</b>${names.map((text, i) => act({ type: 'd.tap', w, i }, text, (x.kind === 'lamps' ? r.h[w] & LAMPS[i] : x.kind === 'pick' ? r.h[w] & (1 << i) : x.seq.indexOf(i) < r.h[w]) ? 'known' : '', !!d.cold[w])).join('')}</div>`;
      };
      return `${side(1)}<details class="peek"><summary>یاسین گوشی نداره؟ این‌جا براش بزن</summary>${side(0)}</details>${act({ type: 'd.open' }, 'جواب رو نشون بده')}`;
    }
  }
}
