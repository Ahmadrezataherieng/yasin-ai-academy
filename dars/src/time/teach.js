// The buttons beside the small show in the teacher window, for the time machine.
import { TIME_SCREENS, MACHINE_PARTS, PLACES, SLOTS, WAYS, COLUMN, ROAD, EXAMPLES } from './state.js';
import { PLACE, PART, PIECES, SLOT, WAY, TRY } from './words.js';
import { HUES } from './machine.js';
import { guess } from './mind.js';
import { brainOf } from './panel.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const line = (label, x) => `<p class="set"><b>${label}</b>${x}</p>`;
const field = (type, label, value = '') => `<form data-send="${type}"><input name="v" maxlength="36" autocomplete="off" aria-label="${label}" placeholder="${label}، بعد Enter" value="${esc(value)}"></form>`;

export function timeControls(state) {
  const { t } = state;
  switch (TIME_SCREENS[state.s]) {
    case 'mach': {
      const left = MACHINE_PARTS.filter((id) => !t.parts.includes(id));
      const colors = HUES.map((c, i) => `<button class="hue" aria-label="رنگ ${fa(i + 1)}" aria-pressed="${t.hue === i}" style="--c:${c}" data-act='${JSON.stringify({ type: 't.hue', i })}'></button>`).join('');
      return left.map((id) => act({ type: 't.part', id }, PART[id].fa)).join('') + (t.parts.length ? act({ type: 't.apart' }, 'بازش کن') : '') +
        line('رنگ', colors) + field('t.name', 'اسم روی ماشین', t.name);
    }
    case 'fly': {
      const tickets = line(t.at ? 'بپر به' : 'مقصد', PLACES.filter((id) => id !== t.at).map((id) => act({ type: 't.fly', to: id }, PLACE[id].fa, t.stamps.includes(id) ? 'known' : '')).join(''));
      if (!t.at) return tickets;
      const { m } = t;
      const job = { type: 't.do' };
      const jobs = t.at === 'pers' ? (m.k < COLUMN.length ? Object.keys(PIECES).map((v) => act({ ...job, v }, PIECES[v], v === COLUMN[m.k] ? 'main' : '')).join('') : '')
        : t.at === 'pyr' ? (m.x < ROAD ? act({ ...job, v: 'pull' }, 'بکش!', 'main') : '') + act({ ...job, v: 'dry' }, 'شن خشک') + act({ ...job, v: 'wet' }, 'آب بریز')
          : t.at === 'goat' ? ['نگه دار', 'آروم', 'تند'].map((x, v) => act({ ...job, v }, x, v === m.v + 1 ? 'main' : '')).join('')
            : act({ ...job, v: 'c0' }, 'زغال') + act({ ...job, v: 'c1' }, 'خاک سرخ') + act({ ...job, v: 'wipe' }, 'دیوار رو پاک کن');
      return jobs + act({ type: 't.home' }, 'برگردیم خونه') + tickets;
    }
    case 'film': {
      const open = Object.keys(SLOTS).find((k) => t.pr[k] === undefined);
      const choose = (k) => line(SLOT[k].fa, SLOT[k].list.map(([x], i) => act({ type: 't.pick', k, i }, x, t.pr[k] === i ? 'main' : '')).join(''));
      return open ? choose(open) : act({ type: 't.film' }, 'صدا، دوربین، حرکت!', 'main') + Object.keys(SLOTS).map(choose).join('');
    }
    case 'make':
      return WAYS.map((id) => act({ type: 't.way', id }, WAY[id].t, t.way === id ? 'main' : '')).join('');
    default: {
      if (t.lab.length < EXAMPLES.length) return PLACES.map((id, c) => act({ type: 't.lab', i: t.lab.length, c }, PLACE[id].fa)).join('') + act({ type: 't.fill' }, 'بقیه رو خودت پر کن');
      if (!t.trained) return act({ type: 't.train' }, 'یاد بگیر!', 'main') + act({ type: 't.forget' }, 'از اول');
      const teach = t.ask && !guess(brainOf(t), t.ask) ? line('یادش بده', PLACES.map((id, c) => act({ type: 't.teach', c }, PLACE[id].fa)).join('')) : '';
      return field('t.ask', 'جمله‌ای که یاسین می‌گه') + teach + TRY.map((x) => act({ type: 't.ask', text: x }, x)).join('') + act({ type: 't.forget' }, 'همه‌چی یادش بره');
    }
  }
}
