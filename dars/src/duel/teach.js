// The buttons beside the small show in the teacher window, for the duel.
import { DUEL_SCREENS, LAMPS, MAX_Q, MAX_TEXT, MIN_Q, asked, last, owner, picker, progress, taskOf } from './state.js';
import { CARDS, POOLS } from './questions.js';
import { wildControls } from '../extra/wild.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '', off = false) => `<button class="${kind}" ${off ? 'disabled' : ''} data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const ME = ['یاسین', 'من'];

export function duelControls(state) {
  const { d, s } = state;
  const again = act({ type: 'd.again' }, 'دوئل از اول');
  const link = d.q.length >= MIN_Q ? '<button data-quiz>کپیِ لینکِ مسابقه‌ی یاسین</button>' : '';
  switch (DUEL_SCREENS[s]) {
    case 'ring':
      return POOLS.map((x, i) => act({ type: 'd.pool', i }, x.t, d.pool === i ? 'known' : '')).join('') + (d.pts[0] || d.pts[1] || d.q.length ? again : '');
    case 'trap': {
      if (asked(d)) return `<p class="answer">من چی می‌گم؟</p>${act({ type: 'd.guess', ok: true }, 'راسته')}${act({ type: 'd.guess', ok: false }, 'دروغه')}`;
      if (d.q.length >= MAX_Q) return link;
      if (d.dr) return `<details class="peek"><summary>یاسین گوشی نداره؟ این‌جا براش بزن</summary><p>${act({ type: 'd.truth', ok: true }, 'راسته')} ${act({ type: 'd.truth', ok: false }, 'دروغه')}</p></details>${act({ type: 'd.drop' }, 'یه جمله‌ی دیگه')}`;
      return `<form data-send="d.write"><input name="v" maxlength="${MAX_TEXT}" autocomplete="off" aria-label="جمله‌ی یاسین" placeholder="اگه یاسین جمله‌ش رو گفت، تو بنویس"><button>بنویس</button></form>${act({ type: 'd.idea' }, 'یه فکر بده')}${link}`;
    }
    case 'wild':
      return wildControls(d);
    case 'oral': {
      if (d.c === null) return `<p class="answer">نوبتِ <b>${ME[picker(d)]}</b>، کدوم کارت؟</p><div class="numbers">${CARDS.map((card, i) => (d.used.includes(i) ? '' : act({ type: 'd.card', i }, card.t))).join('')}</div>`;
      const back = d.st === null ? '' : act({ type: 'd.back' }, 'برگرد به کارت‌ها', 'main');
      if (owner(d)) return `<p class="answer">یاسین غلطِ من رو پیدا کرد؟</p>${act({ type: 'd.star', i: 3 }, 'آره، مچم رو گرفت', d.st === 3 ? 'known' : '')}${act({ type: 'd.star', i: 0 }, 'نه', d.st === 0 ? 'known' : '')}${back}`;
      return `<p class="answer">ستاره‌ی بابا برای <b>یاسین</b></p>` + [0, 1, 2, 3].map((i) => act({ type: 'd.star', i }, i ? '★'.repeat(i) : 'هیچی', d.st === i ? 'known' : '')).join('') + back;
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
