// The map, the big quiz and the two pages, as the show draws them.
import { LESSONS } from '../state.js';
import { STUDIOS } from '../lab/studios.js';
import { PICS } from './pics.js';
import { WAY_SCREENS, hasStars, episode, foundClues, isLocked, landsOf, nextStop, questionOf, questionsFor, recapOn, starsOf, total } from './state.js';
import { CALLS, CASE, CLUES } from './story.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '', more = '') => `<button class="btn ${kind}" data-p="${action.type}-${action.i ?? action.id ?? ''}" data-act='${esc(JSON.stringify(action))}' ${more}>${text}</button>`;
const stars = (n) => `<span class="gold3" aria-label="${fa(n)} ستاره از ۳">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const f = (n) => Math.round(n * 10) / 10;

/** Where n stops lie on a winding road inside w x h, the first one on the right. */
export function road(n, w, h, cols) {
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const many = Math.min(cols, n - row * cols); // the last row may be shorter
    const k = i % cols;
    const step = w / (rows === 1 ? many : cols);
    const x = (k + 0.5) * step;
    const col = row % 2 ? cols - 1 - k : k; // stops under each other move together, so names never touch the next row
    const wave = rows === 1 ? (k % 2 ? 0.13 : -0.13) * h : (col % 2 ? 0.03 : -0.03) * h - (w > h ? 2.2 : 0);
    return { x: f(row % 2 ? x : w - x), y: f(((row + 0.5) * h) / rows + wave) };
  });
}
const WIDE = [94, 33];
const TALL = [42, 56];
function shape(n, wide) {
  const [w, h] = wide ? WIDE : TALL;
  const cols = wide ? (n <= 5 ? Math.max(n, 1) : Math.ceil(n / 2)) : n <= 4 ? 2 : n <= 6 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  return { w, h, at: road(n, w, h, cols), d: f(Math.min(wide ? 17 : 15, (w / cols) * 0.72, (h / rows) * (rows === 1 ? 0.55 : 0.56))) };
}
function way({ w, h, at }, lit, kind) {
  const line = (a, b) => (Math.abs(a.x - b.x) < 2 ? `M${a.x} ${a.y}L${b.x} ${b.y}` : `M${a.x} ${a.y}C${f((a.x + b.x) / 2)} ${a.y} ${f((a.x + b.x) / 2)} ${b.y} ${b.x} ${b.y}`);
  return `<svg class="${kind}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${at.slice(1).map((b, i) => `<path class="${lit[i + 1] ? 'lit' : ''}" d="${line(at[i], b)}"/>`).join('')}</svg>`;
}

/** The picture of a studio is its icon on a round bright plate. */
const icon = (lab) => {
  const s = STUDIOS.find((x) => `lab=${x.id}` === lab);
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -16 80 80"><rect x="-16" y="-16" width="80" height="80" fill="#dff7ee"/>${s?.icon ?? ''}</svg>`)}`;
};

function map({ m, g }) {
  const lands = landsOf(LESSONS);
  const land = lands[m.land] ?? lands[0];
  const sum = total(lands, g);
  const next = nextStop(lands, g);
  const n = land.stops.length;
  const [wide, tall] = [shape(n, true), shape(n, false)];
  const lit = land.stops.map((x) => starsOf(x.id, g) > 0);
  const tabs = lands.map((x, i) => `<button class="${i === m.land ? 'now' : ''}" style="--land:${x.color}" data-p="m.land-${i}" data-act='{"type":"m.land","i":${i}}' aria-label="${x.t}"><i></i><span>${x.short}</span></button>`).join('');
  const clues = foundClues(g);
  const ep = episode(g);
  const clue = `<p class="clue"><b>${ep ? `قسمتِ ${fa(CALLS.indexOf(ep) + 1)}، نقشِ تو: ${ep.role}` : 'سریال تموم شد!'}</b><span>${clues.length ? `سرنخِ ${fa(clues.length)} از ${fa(CLUES)}: ${clues.at(-1)}` : `سریالِ «${CASE}»`}</span></p>`;
  const list = land.stops.map((x, i) => {
    const [a, b] = [wide.at[i], tall.at[i]];
    const shut = isLocked(x.id, g);
    const go = shut && x.lab ? 'aria-disabled="true"' : x.lab ? `data-lab="${x.lab}"` : `data-act='${JSON.stringify(x.lesson ? { type: 'go', s: x.s } : { type: 'lesson', id: x.id })}'`;
    return `<button class="stop ${next?.id === x.id ? 'here' : ''} ${lit[i] ? 'lit' : ''} ${shut ? 'shut' : ''}" data-p="stop-${x.id}" ${go} style="--x:${b.x};--y:${b.y};--wx:${a.x};--wy:${a.y}"><img src="${x.lab ? icon(x.lab) : PICS[x.pic] ?? PICS.hero}" alt="" draggable="false"><b>${x.t}</b>${shut ? '<em class="lock" aria-label="هنوز قفله"></em>' : hasStars(x) ? stars(starsOf(x.id, g)) : ''}</button>`;
  }).join('');
  return `<!--map ${m.land}--><div class="top"><h1>${land.t}</h1><p class="sum2"><span><i class="star"></i>${fa(sum.stars)} از ${fa(sum.of)}${sum.bonus ? ` + ${fa(sum.bonus)}` : ''}</span><span>${fa(sum.points)} امتیاز</span></p></div>${clue}
    <div class="land" style="--land:${land.color};--d:${tall.d};--wd:${wide.d}">${way(tall, lit, 'tall')}${way(wide, lit, 'broad')}${list}</div>
    <nav class="lands">${tabs}</nav>`;
}

const LAMP = (v, on, i) => `<button class="lampb ${on ? 'on' : ''}" data-p="m.tap-${i}" data-act='{"type":"m.tap","i":${i}}' aria-pressed="${!!on}"><i></i><b>${fa(v)}</b></button>`;

function quiz({ m: { q }, g }) {
  const lands = landsOf(LESSONS);
  const stops = lands.flatMap((x) => x.stops);
  if (!q) {
    const n = questionsFor(lands, g).length;
    return `<!--quiz start--><img class="round big" src="${PICS.ch10}" alt=""><h1>آزمونِ بزرگ</h1><p>${fa(n)} تا سؤال از همه‌ی چیزهایی که ساختی. عجله نکن: هر کدوم رو همون بارِ اول درست بزنی، می‌شه یه امتیازِ کامل.</p>${act({ type: 'm.start' }, 'شروع کنیم', 'main')}`;
  }
  const all = q.l.length;
  if (q.end) {
    const n = starsOf('quiz', { q: [q.ok, all] });
    return `<!--quiz end--><img class="round big" src="${PICS.ch14}" alt=""><h1>${fa(q.ok)} از ${fa(all)}</h1>${stars(n)}<p>${n === 3 ? 'عالی! دیگه می‌تونی اینا رو به بقیه یاد بدی.' : n === 2 ? 'خیلی خوب بود! یکی دو تا رو دوباره نگاه کنیم، کامل می‌شه.' : 'تا آخرش رفتی، آفرین. یه بارِ دیگه بزنی خیلی بهتر می‌شه.'}</p><div class="row">${act({ type: 'go', s: WAY_SCREENS.indexOf('papers') }, 'گواهی‌نامه رو ببینیم', 'main teacher')}${act({ type: 'm.start' }, 'یه بارِ دیگه')}</div>`;
  }
  return question(q, stops, `<em>${fa(q.i + 1)} از ${fa(all)}</em>`, `quiz ${q.i}`, q.i < all - 1 ? 'بعدی' : 'نتیجه');
}

/** The one question from last time, before the map. */
const recap = ({ m: { re } }) => question(re, landsOf(LESSONS).flatMap((x) => x.stops), '<em>از دفعه‌ی قبل</em>', 'recap', 'بریم سراغِ نقشه');

function question(q, stops, mark, name, on) {
  const x = questionOf(q);
  const stop = stops.find((y) => y.id === x.of);
  const kind = x.kind ?? 'pick';
  const head = `<p class="of"><img class="round" src="${PICS[stop?.pic] ?? PICS.hero}" alt=""><span>${stop?.t ?? ''}</span>${mark}</p><h1>${x.q}</h1>`;
  let body;
  if (kind === 'lamps') {
    body = `<div class="lampsb">${Array.from({ length: x.n }, (_, i) => LAMP(2 ** i, q.x & (1 << i), i)).join('')}</div>${q.r ? '' : act({ type: 'm.check' }, 'همینه!', 'main')}${!q.r && q.no.includes(q.x) ? `<p class="miss">الان ${fa(q.x)} شده. یه بارِ دیگه حساب کن.</p>` : ''}`;
  } else {
    body = `<div class="answers k-${kind}">${x.a.map((t, i) => {
      if (q.r && kind === 'pick' && i !== x.ok) return ''; // room for the reason
      const at = kind === 'order' ? q.x.indexOf(i) : -1;
      const good = kind === 'order' ? at >= 0 : q.r && i === x.ok;
      const bad = !q.r && q.no.includes(i);
      return `<button class="answer ${good ? 'good' : bad ? 'bad' : ''}" data-p="m.tap-${i}" data-act='{"type":"m.tap","i":${i}}' ${q.r || good || (bad && kind === 'pick') ? 'disabled' : ''}>${kind === 'order' ? `<i>${at >= 0 ? fa(at + 1) : ''}</i>` : ''}<span>${t}</span></button>`;
    }).join('')}</div>${!q.r && q.no.length ? `<p class="miss">${kind === 'order' ? 'این یکی هنوز نوبتش نیست.' : 'این نبود. یکی دیگه رو امتحان کن.'}</p>` : ''}`;
  }
  return `<!--${name} ${q.r}-->${head}${body}${q.r ? `<p class="why">${q.no.length ? '' : '<b>آفرین!</b> '}${x.why}</p>${act({ type: 'm.next' }, on, 'main')}` : ''}`;
}

/** He sees the pages when his brother has given them to him, never while they are still being written. */
function papers({ m }, role) {
  if (!m.give && role !== 'solo') return `<!--papers wait--><img class="round big" src="${PICS.ch14}" alt=""><h1>گواهیت داره آماده می‌شه…</h1><p>احمدرضا داره امضاش می‌کنه. یه لحظه صبر کن!</p>`;
  const page = (id, t, save) => `<div class="doc ${id}"><button data-p="doc-${id}" data-act='{"type":"m.big","id":"${id}"}' aria-label="${m.big ? 'بزن تا کوچیک بشه' : t}"><canvas data-doc="${id}"></canvas></button><button class="btn main" data-savedoc="${id}" disabled>${save}</button></div>`;
  const both = { cert: page('cert', 'گواهی از داداشت', 'گواهی رو ذخیره کن'), sheet: page('sheet', 'برگه‌ی مدرسه', 'برگه‌ی مدرسه رو ذخیره کن') };
  if (m.big) return `<!--papers ${m.big}--><div class="docs one">${both[m.big]}</div>`;
  return `<!--papers--><h1>اینا مالِ خودته، یاسین!</h1><div class="docs">${both.cert}${both.sheet}</div>`;
}

export const wayPanel = (state, role) => recapOn(state) ? recap(state) : ({ map, quiz, papers })[WAY_SCREENS[state.s]](state, role);
