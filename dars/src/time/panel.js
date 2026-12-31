// What the words beside the picture say, for every state of the time machine.
import { TIME_SCREENS, MACHINE_PARTS, PLACES, EXAMPLES, ROAD, COLUMN, SLOTS, WAYS, examplesOf, isDone } from './state.js';
import { train, guess, wordsOf } from './mind.js';
import { PLACE, PART, T, PIECES, TRY, SLOT, WAY } from './words.js';
import { fa, esc } from '../util.js';
import { HUES } from './machine.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="t-${action.type}-${key || action.id || action.to || action.v || (action.i ?? '') + (action.k ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const words = ({ t, p }) => `<h1>${t}</h1>${p ? `<p>${p}</p>` : ''}`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const places = (make) => `<div class="four">${PLACES.map(make).join('')}</div>`;

let last = {};
/** The brain is learned again on every device; the same examples always give the same one. */
export function brainOf(t) {
  const key = JSON.stringify(examplesOf(t));
  if (last.key !== key) last = { key, brain: train(examplesOf(t)) };
  return last.brain;
}

function job(t) {
  const { at, m } = t;
  const home = btn({ type: 't.home' }, 'برگردیم', isDone(at, m) ? 'main' : '');
  const doit = (v, text, kind) => btn({ type: 't.do', v }, text, kind);
  if (at === 'pers') {
    if (m.k >= COLUMN.length) return words(T.pers[2]) + row(home);
    return words(T.pers[m.no ? 1 : 0]) + `<div class="three">${['bull', 'base', 'drum'].map((v) => doit(v, PIECES[v], 'big')).join('')}</div>` + row(home);
  }
  if (at === 'pyr') {
    const done = m.x >= ROAD;
    const both = m.dryN && m.wetN;
    const score = `<dl class="store"><div class="${m.dryN ? 'full' : ''}"><dt>شن خشک</dt><dd>${m.dryN ? `${fa(m.dryN)} بار` : '؟'}</dd></div><div class="${m.wetN ? 'full' : ''}"><dt>شن خیس</dt><dd>${m.wetN ? `${fa(m.wetN)} بار` : '؟'}</dd></div></dl>`;
    const other = m.wet ? doit('dry', 'شن خشک', done ? 'main' : '') : doit('wet', 'آب بریز!', done ? 'main' : '');
    return words(T.pyr[both && done ? 2 : done ? 1 : 0]) + score + row(done ? '' : doit('pull', `بکش!${m.n ? ` (${fa(m.n)})` : ''}`, 'main'), both && done ? '' : other, home);
  }
  if (at === 'goat') return words(T.goat[m.v]) + row(...[['نگه دار', 0], ['آروم', 1], ['تند!', 2]].map(([x, v]) => btn({ type: 't.do', v }, x, m.v === v ? 'on' : v === m.v + 1 ? 'main' : '', `v${v}`)), home);
  const spot = [[0.42, 0.62], [0.62, 0.72], [0.28, 0.78], [0.78, 0.6], [0.5, 0.36], [0.55, 0.85], [0.86, 0.8], [0.34, 0.5]][m.h.length % 8];
  return words(T.cave[m.h.length ? 1 : 0]) + row(btn({ type: 't.do', v: 'hand', x: spot[0], y: spot[1] }, 'دستم رو بذار', m.h.length ? '' : 'main'),
    `<button class="btn ink" style="--c:#1e1612" aria-pressed="${m.c === 0}" data-p="t-c0" data-act='{"type":"t.do","v":"c0"}'>زغال</button>`, `<button class="btn ink" style="--c:#8a2a17" aria-pressed="${m.c === 1}" data-p="t-c1" data-act='{"type":"t.do","v":"c1"}'>خاک سرخ</button>`, home);
}

function mind(t) {
  const n = t.lab.length;
  if (n < EXAMPLES.length) {
    const dots = EXAMPLES.map((_, i) => `<i class="${i < n ? 'done' : i === n ? 'now' : ''}"></i>`).join('');
    return `<h1>${T.mind.t}</h1><p class="say">«${EXAMPLES[n][0]}»</p>` + places((id, c) => btn({ type: 't.lab', i: n, c }, PLACE[id].fa, '', `l${c}`)) + `<div class="dots">${dots}</div>`;
  }
  if (!t.trained) return words(T.learn) + btn({ type: 't.train' }, 'یاد بگیر!', 'main', 'go');
  const brain = brainOf(t);
  const form = `<form class="ask" data-ask><input name="q" maxlength="36" autocomplete="off" aria-label="جمله‌ی خودت" placeholder="جمله‌ی خودت"><button class="btn">بپرس</button></form>`;
  if (!t.ask) return words(T.test) + `<div class="chips">${TRY.map((x, i) => btn({ type: 't.ask', text: x }, x, 'small', `q${i}`)).join('')}</div>` + form;
  const g = guess(brain, t.ask);
  const again = btn({ type: 't.ask', text: '' }, 'یه جمله‌ی دیگه', 'small', 'again');
  if (!g) {
    return `<h1>بلد نیستم!</h1><p>«${esc(t.ask)}»؟ هیچ‌کدوم از این کلمه‌ها رو نشنیدم. ${wordsOf(t.ask).length ? 'یادم بده مال کجاست:' : ''}</p>` +
      (wordsOf(t.ask).length ? places((id, c) => btn({ type: 't.teach', c }, PLACE[id].fa, 'small', `h${c}`)) : '') + again;
  }
  const bars = PLACES.map((id, i) => `<div class="${i === g.best ? 'best' : ''}"><span>${PLACE[id].fa}</span><i style="--w:${(g.p[i] * 100).toFixed(0)}%"></i><b>٪${fa(Math.round(g.p[i] * 100))}</b></div>`).join('');
  return `<h1>${g.torn ? 'دودلم!' : `${PLACE[PLACES[g.best]].fa}!`}</h1><p>«${esc(t.ask)}» از روی ${g.words.map((w) => `<b class="hot">${esc(w)}</b>`).join(' و ')} فهمیدم.</p><div class="bars">${bars}</div>` +
    row(btn({ type: 't.go', c: g.best }, 'بپر همون‌جا!', 'main'), again);
}

function film(t) {
  const set = Object.keys(SLOTS);
  const open = set.find((k) => t.pr[k] === undefined);
  const line = set.map((k) => `<button class="pick ${t.pr[k] === undefined ? '' : 'set'}" data-p="s-${k}" ${t.pr[k] === undefined ? 'disabled' : `data-act='${JSON.stringify({ type: 't.pick', k, i: t.pr[k] })}'`}>${t.pr[k] === undefined ? SLOT[k].fa : SLOT[k].list[t.pr[k]][0]}</button>`).join('');
  if (open) {
    const left = set.filter((k) => t.pr[k] === undefined).length;
    return `<h1>${T.film.t}</h1><div class="line5">${line}</div><p><b class="hot">${SLOT[open].fa}</b> ${left === 5 ? 'هر چی کمتر بگی، فیلم مه‌آلودتره.' : ''}</p><div class="chips">${SLOT[open].list.map(([x], i) => btn({ type: 't.pick', k: open, i }, x, '', `${open}${i}`)).join('')}</div>`;
  }
  return `<h1>صحنه آماده‌ست!</h1><div class="line5">${line}</div><p>این پنج تا جواب، همون «پرامپت»ه: دستوری که به هوش مصنوعی می‌دی.</p>` + row(btn({ type: 't.film' }, 'صدا، دوربین، حرکت!', 'main', 'roll'), '<button class="btn" data-save>ذخیره‌ی فیلم</button>');
}

export function timePanel(state, stage) {
  const { t } = state;
  switch (TIME_SCREENS[state.s]) {
    case 'mach': {
      const left = MACHINE_PARTS.filter((id) => !t.parts.includes(id));
      const now = t.parts.at(-1);
      if (left.length) return (now ? `<h1>${PART[now].fa}</h1><p>${PART[now].say}</p>` : words(T.mach)) + `<div class="chips">${left.map((id) => btn({ type: 't.part', id }, PART[id].fa)).join('')}</div>`;
      return words(T.ready) + `<div class="row">${HUES.map((c, i) => `<button class="hue" aria-label="رنگ ${fa(i + 1)}" aria-pressed="${t.hue === i}" style="--c:${c}" data-p="hue${i}" data-act='${JSON.stringify({ type: 't.hue', i })}'></button>`).join('')}</div>`;
    }
    case 'fly': {
      if (stage?.flight) {
        if (stage.flight.back) return words(T.home);
        return `<p class="year"><b data-year>۰</b>${T.flying}</p><p>${PLACE[t.at].fa}</p>`;
      }
      if (t.at) return job(t);
      const all = t.stamps.length === PLACES.length;
      return (all ? '<h1>مسافر زمان!</h1><p>هر چهار تا مُهر رو گرفتی.</p>' : words(T.where)) +
        `<div class="tickets">${PLACES.map((id) => `<button class="ticket ${t.stamps.includes(id) ? 'stamped' : ''}" data-p="go-${id}" data-act='${JSON.stringify({ type: 't.fly', to: id })}'><b>${PLACE[id].ago}</b><span>${PLACE[id].fa}</span></button>`).join('')}</div>`;
    }
    case 'film':
      return stage?.film ? '' : film(t);
    case 'make': {
      if (!t.way) return words(T.make) + `<div class="chips">${WAYS.map((id) => btn({ type: 't.way', id }, WAY[id].t)).join('')}</div>`;
      const w = WAY[t.way];
      const next = WAYS[WAYS.indexOf(t.way) + 1];
      return `<h1>${w.t}</h1><ol class="todo">${w.li.map((x) => `<li>${x}</li>`).join('')}</ol>` + row(next ? btn({ type: 't.way', id: next }, WAY[next].t, 'main') : '', btn({ type: 't.way', id: null }, 'همه', 'small', 'all'));
    }
    default:
      return mind(t);
  }
}
