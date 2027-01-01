// The words beside the ring, for every state of the duel. Each player gets his
// own buttons: Yasin on the phone, his brother on the laptop side. Alone it is Yasin.
import { DUEL_SCREENS, LAMPS, MAX_Q, MIN_Q, STARS, asked, checkOf, offers, owner, picker, progress, right, taskOf, winner } from './state.js';
import { BANK, CARDS, POOLS } from './questions.js';
import { wildPanel } from '../extra/wild.js';
import { fa, esc } from '../util.js';

export const NAMES = ['یاسین', 'داداش'];
export const PLACES = ['', 'اولین نفر! ۲ امتیاز', 'تمومش کردی! ۱ امتیاز'];
const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.ok ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.filter(Boolean).join('')}</div>`;
export const stars = (n) => `<span class="stars" aria-label="${fa(n)} ستاره">${'★'.repeat(n)}<i>${'★'.repeat(STARS - n)}</i></span>`;

const me = (role) => (role === 'phone' || role === 'solo' ? 0 : 1);
const his = (role) => me(role) === 0;
const lead = (role) => role !== 'phone'; // the phone cannot lead through the lesson
/** Panels of one moment start with the same mark, so a tap does not make the words jump. */
const moment = (key, html) => `<!--duel ${key}-->${html}`;

/** The things to tap. `press(i)` gives the attributes of a button; also for the quiz page. */
export function tiles(x, h, no, press, off = false) {
  if (x.kind === 'lamps') return `<div class="bulbs" dir="ltr">${LAMPS.map((v, i) => `<button ${press(i)} ${off ? 'disabled' : ''} aria-pressed="${!!(h & v)}"><b>${fa(v)}</b><i></i></button>`).join('')}</div>`;
  return `<div class="tiles">${x.a.map((text, i) => {
    const at = x.kind === 'pick' ? (h & (1 << i) ? '✓' : '') : x.seq.indexOf(i) < h ? fa(x.seq.indexOf(i) + 1) : '';
    return `<button class="btn ${at ? 'got' : ''} ${no === i ? 'miss' : ''}" ${press(i)} ${off || at ? 'disabled' : ''}>${at ? `<b>${at}</b>` : ''}${text}</button>`;
  }).join('')}</div>`;
}
export const doneText = (x) => (x.kind === 'lamps' ? LAMPS.filter((v) => x.v & v).map((v) => fa(v)).join(' + ') + ` = ${fa(x.v)}` : x.kind === 'pick' ? x.ok.map((i) => x.a[i]).join('، ') : x.seq.map((i, k) => `${fa(k + 1)}. ${x.a[i]}`).join('<br>'));

function race(d, s, role) {
  const r = d.r[s];
  const x = taskOf(d, s);
  const w = me(role);
  const key = `${s} ${r.n} ${r.on} ${r.open} ${r.got[w]}`;
  if (r.open) {
    const head = r.got[0] === 1 ? 'یاسین اول شد!' : r.got[1] ? (r.got[0] ? 'داداش اول شد، یاسین هم حلش کرد!' : 'داداش گرفتش!') : 'جوابش این بود';
    return moment(key, `<h1>${head}</h1><p class="say hot">${doneText(x)}</p><p>${x.p}</p>`);
  }
  if (!r.on) return moment(key, `<h1>آماده؟</h1><p class="say">${x.q}</p><p class="hint">${role === 'phone' ? 'انگشتت آماده باشه! تا بابا بگه «حالا!» دکمه‌ها میان.' : 'بابا می‌گه «حالا!»'}</p>${lead(role) ? row(btn({ type: 'd.start' }, 'حالا!', 'main')) : ''}`);
  if (r.got[w]) return moment(key, `<h1>${PLACES[r.got[w]]}</h1><p class="hint">حالا یاسین هم تمومش کنه، یه امتیاز می‌گیره.</p>`);
  const [n, of] = progress(x, r.h[w]);
  const how = d.cold[w] === 1 ? 'داداش بزرگ‌تره، پنج ثانیه دیرتر شروع می‌کنه!' : d.cold[w] === 2 ? 'نه، این نبود! دو ثانیه صبر…' : x.kind === 'lamps' ? `الان: ${fa(n)} از ${fa(of)}` : r.got[1 - w] ? 'داداش زودتر زد، ولی تو هم تمومش کن!' : `${fa(n)} از ${fa(of)}`;
  return moment(key, `<h1 class="ask-line">${x.q}</h1>${tiles(x, r.h[w], d.cold[w] === 2 ? r.no[w] : -1, (i) => `data-p="d.tap-${i}" data-act='${JSON.stringify({ type: 'd.tap', w, i })}'`, !!d.cold[w])}<p class="hint ${d.cold[w] === 2 ? 'bad' : ''}" role="status">${how}</p>`);
}

function ring(d, s, role) {
  const pool = POOLS[d.pool];
  if (!pool) return `<h1>دوئلِ بزرگ!</h1><p>هر کی ببازه، می‌افته توی این حوض. یاسین، توش چی بریزیم؟</p><div class="tiles">${POOLS.map((x, i) => btn({ type: 'd.pool', i }, x.t, '', `${i}`)).join('')}</div>`;
  return `<h1>حوضِ ${pool.t}!</h1><p>هر دو با هم یه کار رو انجام می‌دید، هر کی روی صفحه‌ی خودش. اولی ۲ امتیاز می‌گیره.</p><p class="hint">اگه داداش زودتر زد، ول نکن! تمومش کنی، یه امتیاز داری.</p>`;
}

/** His quiz so far. */
const list = (d) => `<ol class="mine-q">${d.q.map((x) => `<li>${BANK[x.i].t} <b>${BANK[x.i].a[BANK[x.i].ok]}</b></li>`).join('')}</ol>`;
/** Big answers, one under the other. */
const answers = (type, x) => `<div class="tiles one">${x.a.map((t, i) => btn({ type, i }, t)).join('')}</div>`;
export const giveQuiz = '<button class="btn main" data-quiz>لینکِ مسابقه‌م رو بده</button>';

function trap(d, s, role) {
  const now = asked(d);
  const mine = his(role);
  if (now) {
    const x = BANK[now.i];
    if (role === 'phone') return `<h1>داداش گیر کرد؟</h1><p class="say">${x.t}</p><p class="hint">فقط تو جواب رو می‌بینی: <b class="hot">${x.a[x.ok]}</b></p><p class="hint">لو نده! فقط بخند.</p>`;
    return `<h1 class="ask-line">${x.t}</h1>${answers('d.guess', x)}${role === 'solo' ? '' : '<p class="hint">یاسین جواب رو می‌دونه! داداش، کدومه؟</p>'}`;
  }
  const link = d.q.length >= MIN_Q && giveQuiz;
  if (d.see) {
    const was = d.q.at(-1);
    const x = BANK[was.i];
    const full = d.q.length >= MAX_Q;
    return `<h1>${right(was) ? 'داداش بلد بود!' : 'داداش بلد نبود!'}</h1><p class="say">جواب: ${x.a[x.ok]}</p><p>${x.w}</p><p class="hot">${right(was) ? '۱ امتیاز برای داداش' : '۲ امتیاز برای یاسین'}${full ? '. مسابقه‌ت کامل شد!' : ''}</p>${row(!full && btn({ type: 'd.on' }, 'سؤالِ بعدی', 'main'), link)}`;
  }
  if (!mine) return `<h1>یاسین داره سؤال انتخاب می‌کنه…</h1><p class="hint">داداش، آماده باش! جواب رو برنامه می‌دونه و خودش امتیاز می‌ده.</p>${row(link)}`;
  return `<h1>${d.q.length ? 'بعدی کدوم باشه؟' : 'کدوم رو از داداش بپرسیم؟'}</h1><div class="tiles one">${offers(d).map((i) => btn({ type: 'd.ask', i }, BANK[i].t)).join('')}</div>${row(btn({ type: 'd.more' }, 'سه تای دیگه', 'small'))}`;
}

function oral(d, s, role) {
  if (d.c === null) {
    if (d.used.length >= CARDS.length) return '<h1>تموم شد!</h1><p>هر شش تا ساخته‌ت رو توضیح دادی.</p>';
    const w = picker(d);
    const mine = role === 'solo' || w === 0 || role !== 'phone';
    const cards = CARDS.map((x, i) => `<button class="btn" data-p="d.card-${i}" ${d.used.includes(i) || !mine ? 'disabled' : ''} data-act='${JSON.stringify({ type: 'd.card', i, w })}'>${x.t}</button>`).join('');
    return `<h1>${w ? 'نوبتِ داداش' : 'یاسین، کدوم رو می‌گی؟'}</h1><p>${w ? 'داداش یکی رو توضیح می‌ده، ولی یه جاش رو غلط می‌گه. مچش رو بگیر!' : 'معلم می‌پرسه: این رو چجوری ساختی؟'}</p><div class="tiles">${cards}</div>`;
  }
  const card = CARDS[d.c];
  const w = owner(d);
  const x = checkOf(d);
  if (d.st === null && !d.told) return w
    ? `<h1>مچش رو بگیر!</h1><p class="hint">داداش می‌گه:</p><p class="say">«${card.lie}»</p>${row(btn({ type: 'd.told' }, 'کجاش غلط بود؟', 'main'))}`
    : `<h1>یاسین، توضیح بده!</h1><p class="say">${card.q}</p><p class="hint">با حرف‌های خودت. بعد یه سؤالِ کوچیک داری.</p>${row(btn({ type: 'd.told' }, 'گفتم!', 'main'))}`;
  if (d.st === null) return `<h1 class="ask-line">${x.q}</h1>${his(role) ? answers('d.reply', x) : '<p class="hint">یاسین روی گوشیش جواب می‌ده.</p>'}`;
  return `<h1>${w ? (d.st ? 'مچش رو گرفتی!' : 'این دفعه در رفت!') : stars(d.st)}</h1>${w ? `<p class="hot">${card.fix}</p>` : `<p class="hot">${x.q} ${x.a[x.ok]}</p>`}<p class="hint">توی مدرسه این رو بگو:</p><p>${card.gold}</p>`;
}

function cert(d, s, role) {
  if (!d.won) return `<h1>کی برد؟</h1><p>همه با هم بشمرید: سه، دو، یک…</p>${lead(role) ? row(btn({ type: 'd.win' }, 'اعلام کن!', 'main')) : ''}`;
  const pool = (POOLS[d.pool] ?? POOLS[0]).t;
  return `<h1>${['قهرمان: یاسین!', 'داداش برد!', `هر دو توی ${pool}!`][winner(d)]}</h1><p>یاسین ${fa(d.pts[0])}، داداش ${fa(d.pts[1])}</p>${d.q.length >= MIN_Q ? `<p>مسابقه‌ت رو بفرست برای رفیقات، یا حتی معلمت!</p>${row(giveQuiz)}` : ''}` +
    `<div class="row"><button class="btn small" data-paper="cert">گواهی</button><button class="btn small" data-paper="sheet">برگه‌ی مدرسه</button></div>`;
}

const PANELS = { ring, comp: race, ai: race, trap, wild: wildPanel, oral, cert };
export const duelPanel = (state, role = 'show') => PANELS[DUEL_SCREENS[state.s]](state.d, state.s, role);
