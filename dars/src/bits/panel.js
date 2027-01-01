// The words beside the lamps, for every state of "zero and one".
import { BITS_SCREENS, GOALS, NAME, PICTURES, MAX_WIRE, binary, goalOf, nextOfName, over, solved, stuck } from './state.js';
import { ABC, letterOf, numberOf, parts, wordAt } from './letters.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.id ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const words = (h, p) => `<h1>${h}</h1><p>${p}</p>`;
const digits = (s) => [...s].map((c) => fa(+c)).join('');
const form = (type, label, button, max) =>
  `<form data-send="${type}" class="name"><input name="q" maxlength="${max}" autocomplete="off" aria-label="${label}" placeholder="${label}"><button class="btn small">${button}</button></form>`;
export const bits = (v, n) => `<b class="bits" dir="ltr">${digits(binary(v, n))}</b>`;
/** 13 -> «۸ + ۴ + ۱» */
export const sumOf = (v) => parts(v).map((w) => fa(w)).join(' + ');
const total = (v) => `<p class="total" dir="ltr">${v ? (parts(v).length > 1 ? `${sumOf(v)} = ` : '') + `<b>${fa(v)}</b>` : `<b>${fa(0)}</b>`}</p>`;

/** All 32 letters with their numbers; `press` = letters are answers, `hot` = light this one up. */
export const table = (press, hot = '') =>
  `<div class="abc">${ABC.map((ch, i) => {
    const inner = `<b>${ch}</b><i>${fa(i + 1)}</i>`;
    return press ? `<button data-p="abc${i}" data-act='${JSON.stringify({ type: 'b.guess', ch })}'>${inner}</button>` : `<span class="${ch === hot ? 'now' : ''}">${inner}</span>`;
  }).join('')}</div>`;

function wire(b) {
  const { n, v, m } = b;
  if (n > 2) {
    const chain = Array.from({ length: n }, (_, i) => `<b class="${i === n - 1 ? 'now' : ''}">${fa(2 ** (i + 1))}</b>`).join('');
    return words(`${fa(n)} لامپ، ${fa(2 ** n)} پیغام`, n === MAX_WIRE ? 'سی‌ودو تا پیغام! الفبای فارسی هم سی‌ودو تا حرفه. پس هر حرف می‌تونه یه پیغام باشه!' : 'هر لامپ تازه، پیغام‌ها رو دو برابر می‌کنه.') +
      `<div class="chain" dir="ltr">${chain}</div>${n < MAX_WIRE ? row(btn({ type: 'b.more' }, 'یه لامپ دیگه', 'main')) : ''}`;
  }
  const list = `<ul class="codes">${m.slice(0, 2 ** n).map((text, i) => `<li class="${i === v ? 'now' : ''}">${bits(i, n)}<span>${esc(text) || '…'}</span></li>`).join('')}</ul>`;
  if (n === 1) {
    if (b.full) return words('جا نیست!', 'یه لامپ فقط دو تا حال داره: خاموش و روشن. پیغامِ سوم رو با چی بگه؟') + list + row(btn({ type: 'b.more' }, 'یه لامپ دیگه بذار', 'main'));
    return `<h1>${v ? 'آره!' : 'نه!'}</h1><p class="thin">صدا قطع شده. فقط همین یه لامپ رو داری. بزن روش و جواب بده.</p>${list}${row(btn({ type: 'b.third' }, 'می‌خوام بگم «نمی‌دونم»'))}`;
  }
  const free = m.indexOf('');
  if (free >= 0) return `<h1>حالا چهار تا جا داریم</h1>${list}<p class="thin">پیغامِ ${fa(free + 1)} چی باشه؟ خودت بنویس.</p>${form('b.say', 'پیغامِ خودت', 'بذار', 18)}${row(...['نمی‌دونم', 'گشنمه', 'یه جوک بگو'].filter((x) => !m.includes(x)).map((text) => btn({ type: 'b.say', text }, text, 'small', text)))}`;
  return `<h1>${esc(m[v])}</h1>${list}${row(btn({ type: 'b.more' }, 'پیغامِ بیشتر می‌خوام'))}`;
}

function code(b) {
  const ch = GOALS[b.g];
  const goal = goalOf(b);
  if (stuck(b)) return words('«ی» جا نشد!', 'همه روشنن، ولی جمعشون فقط ۳۱ شد. این «ه»ـه! شماره‌ی «ی» ۳۲ـه.') + total(b.v) + row(btn({ type: 'b.six' }, 'یه لامپ دیگه بذار', 'main'));
  if (solved(b)) {
    const last = b.g === GOALS.length - 1;
    return `<h1>این «${ch}»ـه!</h1>${total(b.v)}<p>کامپیوتر «${ch}» رو این‌جوری می‌نویسه:</p>${bits(b.v, b.six ? 6 : 5)}${last ? '<p class="hint">لامپِ ششم تنهایی ۳۲ می‌ارزه. یه لامپ، و همه‌چی جا شد!</p>' : row(btn({ type: 'b.next' }, 'حرف بعدی', 'main'))}`;
  }
  const more = goal - b.v;
  return `<h1>حرفِ «${ch}» رو بساز</h1><p class="thin">${b.g ? `«${ch}» حرفِ شماره‌ی ${fa(goal)} الفباست.` : `الفبا رو بشمار: ا یک، ب دو، پ سه. پس «${ch}» یعنی ${fa(goal)}.`}</p>${total(b.v)}<p class="${more < 0 ? 'miss' : 'hint'}">${more < 0 ? 'زیاد شد! یکی رو خاموش کن.' : b.v ? `${fa(more)} تا دیگه مونده.` : 'لامپ‌هایی رو روشن کن که جمعشون این بشه.'}</p>`;
}

const slots = (text, upto = text.length, size = '') => `<div class="slots ${size}">${[...text].map((ch, i) => (ch === ' ' ? '<s></s>' : `<b class="${i < upto ? 'got' : i === upto ? 'now' : ''}">${i < upto ? ch : ''}</b>`)).join('')}</div>`;

/** Somebody reads a secret: the lamps are on the wall, he finds the letter. */
function read(b, title) {
  const { t, i, no } = b.q;
  const [start, word] = wordAt(t, i);
  const v = numberOf(t[i]);
  const hint = !no ? `${start ? '' : 'عددِ لامپ‌های روشنِ این ردیف رو جمع کن، بعد حرفش رو بزن.'}` : no === 1 ? `نه! این‌ها رو جمع کن: <b dir="ltr">${sumOf(v)}</b>` : `جمعش می‌شه ${fa(v)}. حرفِ شماره‌ی ${fa(v)} کدومه؟`;
  return `<h1>${title}</h1>${slots(word.join(''), i - start)}${hint ? `<p class="thin ${no ? 'miss' : ''}">${hint}</p>` : ''}${table(true)}`;
}

function name(b) {
  if (b.q) return over(b.q) ? words('خوندیش!', `داداشت با لامپ نوشته بود: <b class="hot">${esc(b.q.t)}</b>`) + row(btn({ type: 'b.clear' }, 'حالا من یه کلمه بفرستم', 'small')) : read(b, 'این چه کلمه‌ایه؟');
  if (b.wall) return words(`«${b.word}» با لامپ`, `${fa(b.word.length)} تا حرف، ${fa(b.word.length)} تا ردیف، ${fa(b.word.length * 6)} تا لامپ. هر کی رمزِ ما رو ندونه، فقط چند تا لامپ می‌بینه!`) + row(btn({ type: 'b.clear' }, 'یه کلمه‌ی دیگه', 'small'));
  const want = nextOfName(b);
  const now = letterOf(b.v);
  const text = want ? `${b.word ? 'حرفِ بعدی' : 'اولین حرف'}: «${want}»، شماره‌ی ${fa(numberOf(want))}` : 'هر کلمه‌ای دوست داری بفرست.';
  return `<h1>${b.word ? 'بعدی!' : 'اسمت رو بفرست'}</h1>${b.word ? slots(b.word + (want ? NAME.slice(b.word.length) : ' '), b.word.length, 'small') : ''}<p class="thin">${text}</p>${table(false, now)}` +
    row(now ? btn({ type: 'b.send' }, `«${now}» رو بفرست`, 'main') : '<span class="hint">با لامپ‌ها عددش رو بساز</span>', b.word ? btn({ type: 'b.rub' }, 'پاکِ آخری', 'small') : '', b.word.length > 1 && !want ? btn({ type: 'b.wall' }, 'تمومه', 'small') : '');
}

export const MIX = ['خاموش', 'قرمز', 'سبز', 'زرد', 'آبی', 'بنفش', 'فیروزه‌ای', 'سفید'];
export const INKS = [[1, 'قرمز', '#e5533d'], [2, 'سبز', '#4cc35a'], [4, 'آبی', '#4b83ff']];
const NAMES = { smile: 'لبخند', heart: 'قلب', cat: 'گربه' };
function stamp(b) {
  const colors = INKS.map(([i, text, c]) => `<button class="btn ink" style="--c:${c}" aria-pressed="${!!(b.rgb & i)}" data-p="rgb${i}" data-act='${JSON.stringify({ type: 'b.rgb', i })}'>${text}</button>`).join('');
  const empty = b.pic.every((x) => !x);
  return `<h1>مُهرِ مخصوصِ خودت</h1><p>${empty ? 'زیرِ نامه‌ی مخفی باید مُهر بزنی. انگشتت رو بکش روی لامپ‌ها و نقاشیش کن.' : `مُهرت برای کامپیوتر فقط هشت تا عدده. رنگش الان: <b class="hot">${MIX[b.rgb]}</b>`}</p>` +
    row(colors) + row(...Object.keys(PICTURES).map((id) => btn({ type: 'b.pic', id }, NAMES[id], 'small')), btn({ type: 'b.pic', id: 'none' }, 'خالی', 'small'));
}

export const MISSION = 'لینک رو برای سه نفر بفرست. هر کی رمزش رو بخونه، از همون صفحه می‌تونه با رمز جواب بده.';
function letter(b, role) {
  const link = '<button class="btn main" data-letter data-p="letter">لینکِ نامه‌م رو بده</button>';
  if (!b.msg) {
    return words('نامه‌ی مخفی', 'یه پیغامِ کوتاه بنویس، دو سه کلمه. داداشت فقط لامپ می‌بینه و باید رمزش رو باز کنه!') +
      form('b.letter', 'پیغامِ مخفی', 'بفرست', 24);
  }
  if (b.q && !over(b.q)) {
    if (role === 'phone' && b.q.w === 0) return words('رفت! حالا ببین می‌تونه؟', 'داداشت داره رمزت رو می‌خونه. هیچی نگو!') + slots(b.q.t, b.q.i, 'small');
    return read(b, b.q.w ? 'نامه‌ی داداشت' : 'یاسین چی نوشته؟');
  }
  return words(`«${esc(b.msg)}»`, `${fa([...b.msg.replaceAll(' ', '')].length)} تا حرف و یه مُهر، همه‌ش فقط با خاموش و روشن. این نامه مالِ توئه.`) +
    row(link, btn({ type: 'b.again' }, 'یه نامه‌ی دیگه', 'small')) + `<p class="mission"><b>مأموریت</b>${MISSION}</p>`;
}

const PANELS = { wire, code, name, stamp, letter };
export const bitsPanel = (state, role) => PANELS[BITS_SCREENS[state.s]](state.b, role);
