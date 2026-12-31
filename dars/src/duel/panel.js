// The words beside the ring, for every state of the duel. Each player gets his
// own buttons: Yasin on the phone, his brother on the laptop side.
import { DUEL_SCREENS, ORAL_TURNS, STARS, owner, picker, question, winner } from './state.js';
import { CARDS } from './questions.js';
import { fa, esc } from '../util.js';

export const NAMES = ['یاسین', 'داداش'];
const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.v ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
export const stars = (n) => `<span class="stars" aria-label="${fa(n)} ستاره">${'★'.repeat(n)}<i>${'★'.repeat(STARS - n)}</i></span>`;

/** Who presses on this device? Alone: first Yasin, then his brother. */
const me = (role, lk) => (role === 'phone' ? 0 : role === 'solo' ? (lk[0] === null ? 0 : 1) : 1);
const lead = (role) => role !== 'phone'; // the phone cannot lead through the lesson

function asking(d, s, role) {
  const { lk } = d.r[s];
  const x = question(d, s);
  const w = me(role, lk);
  const both = lk.every((v) => v !== null);
  if (both) return `<h1>هر دو قفل!</h1><p>دیگه نمی‌شه عوضش کرد. بابا بگه «باز کن»!</p>${lead(role) ? row(btn({ type: 'd.open' }, 'باز کن!', 'main')) : ''}`;
  if (lk[w] !== null) return `<h1>قفل شد!</h1><p>${NAMES[w]}: ${x.a[lk[w]]}</p><p class="hint">منتظرِ ${NAMES[1 - w]}…</p>`;
  const dbl = s === 0 || d.x[w] === 2 ? '' : btn({ type: 'd.dbl', w }, d.x[w] ? 'دوبله! امتیازش دو برابره' : 'دوبلش کن (فقط یه بار)', 'small').replace('<button', `<button aria-pressed="${d.x[w] === 1}"`);
  return `<h1>${NAMES[w]}، انتخاب کن</h1><div class="answers">${x.a.map((text, v) => btn({ type: 'd.lock', w, v }, `<b>${fa(v + 1)}</b>${text}`)).join('')}</div>${dbl}${lk[1 - w] !== null && role !== 'solo' ? `<p class="hint">${NAMES[1 - w]} قفل کرده. زود باش!</p>` : ''}`;
}

export function verdict(d, s) {
  const { r } = question(d, s);
  const [a, b] = d.r[s].lk.map((v) => v === r);
  return a && b ? 'هر دو درست!' : a ? 'یاسین زد توی خال!' : b ? 'داداش گرفتش!' : 'هیچ‌کدوم!';
}

function opened(d, s) {
  const x = question(d, s);
  return `<h1>${verdict(d, s)}</h1><p class="say">جواب: <b class="hot">${x.a[x.r]}</b></p><p>${x.p}</p>`;
}

const quiz = (d, s, role) => (d.r[s].open ? opened(d, s) : asking(d, s, role));

function ring(d, s, role) {
  if (d.go) return quiz(d, s, role);
  return `<h1>دوئلِ بزرگ!</h1><p>یاسین و داداش، با سؤال‌هایی که توی مدرسه می‌پرسن. بابا داوره.</p><p class="hint">هر کی ببازه، می‌افته توی حوضِ ماست!</p>${lead(role) ? row(btn({ type: 'd.go' }, 'زنگ رو بزن!', 'main')) : ''}`;
}

function oral(d, s, role) {
  if (d.c === null) {
    if (d.used.length >= CARDS.length) return '<h1>کارت‌ها تموم شد!</h1><p>همه‌ی سؤال‌های مدرسه رو جواب دادید.</p>';
    const w = picker(d);
    const mine = role === 'solo' || w === (role === 'phone' ? 0 : 1);
    const cards = CARDS.map((_, i) => `<button class="btn" data-p="d.card-${i}" ${d.used.includes(i) || !mine ? 'disabled' : ''} data-act='${JSON.stringify({ type: 'd.card', i, w })}'>${fa(i + 1)}</button>`).join('');
    return `<h1>${mine && role === 'phone' ? 'یاسین، یه کارت!' : `نوبتِ ${NAMES[w]}`}</h1><p>${d.used.length >= ORAL_TURNS ? 'هر کی باز هم جرئت داره، یه کارتِ دیگه!' : 'یه شماره بگو. سؤالش رو با حرف‌های خودت توضیح بده.'}</p><div class="cards9">${cards}</div>`;
  }
  const card = CARDS[d.c];
  if (d.st === null) return `<h1>${NAMES[owner(d)]}، توضیح بده!</h1><p class="say">${card.q}</p><p class="hint">با حرف‌های خودت. بابا از سه ستاره نمره می‌ده.</p>`;
  return `<h1>${stars(d.st)}</h1><p class="hint">جوابِ طلایی برای مدرسه:</p><p>${card.gold}</p>`;
}

function cert(d, s, role) {
  if (!d.won) return `<h1>کی برد؟</h1><p>همه با هم بشمرید: سه، دو، یک…</p>${lead(role) ? row(btn({ type: 'd.win' }, 'اعلام کن!', 'main')) : ''}`;
  const w = winner(d);
  return `<h1>${['قهرمان: یاسین!', 'داداش برد!', 'مساوی! هر دو توی ماست!'][w]}</h1><p>یاسین ${fa(d.pts[0])}، داداش ${fa(d.pts[1])}</p><p>این گواهی مالِ یاسینه. برگه‌ی دوم جوابِ همه‌ی سؤال‌های مدرسه‌ست.</p>` +
    `<div class="row"><button class="btn main" data-paper="cert">ذخیره‌ی گواهی</button><button class="btn" data-paper="sheet">برگه‌ی جواب‌ها</button></div>`;
}

const PANELS = { ring, comp: quiz, ai: quiz, oral, cert };
export const duelPanel = (state, role = 'show') => PANELS[DUEL_SCREENS[state.s]](state.d, state.s, role);
