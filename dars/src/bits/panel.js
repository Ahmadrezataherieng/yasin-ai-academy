// The words beside the lamps, for every state of "zero and one".
import { BITS_SCREENS, GOALS, PICTURES, bytesOf, binary, cardOf, solved } from './state.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.id ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const digits = (s) => [...s].map((c) => fa(+c)).join('');
export const bits = (v, n) => `<b class="bits" dir="ltr">${digits(binary(v, n))}</b>`;

export const MESSAGES = ['هنوز نه', 'بیا شام!', 'بدو، یخ کرد!', 'پیتزاست!!!'];
export const MISSION = 'یه پیغام مخفی با عدد برام بفرست! حرف‌ها شماره دارن: A می‌شه ۶۵، B می‌شه ۶۶، C می‌شه ۶۷ و همین‌جوری تا Z که ۹۰ـه.';

/** 13 -> «۸ + ۴ + ۱» */
export const sumOf = (v) => [128, 64, 32, 16, 8, 4, 2, 1].filter((w) => v & w).map((w) => fa(w)).join(' + ');

function lamp({ n, v }) {
  const more = btn({ type: 'b.more' }, 'یه لامپ دیگه', 'main');
  const head = `<h1>${fa(n)} لامپ، ${fa(2 ** n)} پیغام</h1>`;
  if (n <= 2) {
    const list = MESSAGES.slice(0, 2 ** n).map((m, i) => `<li class="${i === v ? 'now' : ''}">${bits(i, n)}<span>${m}</span></li>`).join('');
    return `${head}<ul class="codes">${list}</ul>${row(more)}`;
  }
  const chain = Array.from({ length: n }, (_, i) => `<b class="${i === n - 1 ? 'now' : ''}">${fa(2 ** (i + 1))}</b>`).join('');
  return `${head}<p>${n === 8 ? 'به این هشت تا لامپ می‌گن یه «بایت». کامپیوتر همه‌چی رو با همین هشت‌تایی‌ها می‌نویسه.' : 'هر لامپ تازه، پیغام‌ها رو دو برابر می‌کنه.'}</p><div class="chain" dir="ltr">${chain}</div>${n < 8 ? row(more) : ''}`;
}

function num(b) {
  const goal = GOALS[b.g];
  const sum = `<p class="total" dir="ltr">${b.v ? `${sumOf(b.v)} = <b>${fa(b.v)}</b>` : `<b>${fa(0)}</b>`}</p>`;
  if (!goal) {
    if (b.spill) return `<h1>جا نشد!</h1><p>۲۵۵ به‌علاوه‌ی ۱ می‌شه ۲۵۶، ولی لامپ نهم نداریم. پس همه خاموش شدن و برگشتیم به صفر.</p>${row(btn({ type: 'b.plus' }, 'یکی اضافه کن', 'main'))}`;
    return `<h1>بشمار!</h1>${sum}<p>هر بار یکی اضافه کن و ببین لامپ‌ها چجوری نوبت عوض می‌کنن.</p>${row(btn({ type: 'b.plus' }, 'یکی اضافه کن', 'main'), btn({ type: 'b.all', on: b.v !== 255 }, b.v === 255 ? 'همه خاموش' : 'همه روشن'))}`;
  }
  if (solved(b)) return `<h1>خودشه!</h1>${sum}<p>آدم می‌نویسه ${fa(goal[0])}. کامپیوتر می‌نویسه:</p>${bits(b.v, goal[1])}${row(btn({ type: 'b.next' }, b.g === GOALS.length - 1 ? 'حالا بشماریم' : 'عدد بعدی', 'main'))}`;
  const over = b.v > goal[0];
  return `<h1>عدد ${fa(goal[0])} رو بساز</h1>${sum}<p class="${over ? 'miss' : 'hint'}">${over ? 'زیاد شد! یکی رو خاموش کن.' : b.v ? `${fa(goal[0] - b.v)} تا دیگه مونده.` : 'هر لامپ ارزش خودش رو داره. روشن کن تا جمعشون بشه ' + fa(goal[0]) + '.'}</p>`;
}

function trick(b) {
  if (b.k === null) return `<h1>ذهنت رو می‌خونم</h1><p>یه عدد از ۱ تا ۳۱ انتخاب کن. به هیچ‌کس نگو! فقط پنج بار بگو «هست» یا «نیست».</p>${row(btn({ type: 'b.trick' }, 'انتخاب کردم', 'main'))}`;
  if (b.k < 5) {
    return `<h1>عددت این‌جا هست؟</h1><div class="card16">${cardOf(b.k).map((x) => `<b>${fa(x)}</b>`).join('')}</div>` +
      row(btn({ type: 'b.say', k: b.k, on: true }, 'هست', 'main', 'y'), btn({ type: 'b.say', k: b.k, on: false }, 'نیست', '', 'n'));
  }
  if (!b.yes) return `<h1>ای کلک!</h1><p>هیچ‌جا نبود؟ پس عددت از ۱ تا ۳۱ نیست!</p>${row(btn({ type: 'b.trick' }, 'از اول', 'main'))}`;
  if (!b.secret) return `<h1>عددت ${fa(b.yes)} بود!</h1><p>درسته؟</p>${row(btn({ type: 'b.secret' }, 'چجوری فهمیدی؟!', 'main'))}`;
  return `<h1>رازش اینه</h1><p>هر کارت یه لامپه. «هست» یعنی لامپ روشن.</p><p class="total" dir="ltr">${sumOf(b.yes)} = <b>${fa(b.yes)}</b></p><p class="hint">فقط عدد اولِ کارت‌هایی که گفت «هست» رو جمع کن!</p>${row(btn({ type: 'b.trick' }, 'حالا تو اجرا کن', 'main'))}`;
}

const KEYS = [...'YASIN', ...'یاسین'].filter((c, i, all) => all.indexOf(c) === i);
function char(b) {
  const pad = `<div class="pad">${KEYS.map((ch) => `<button data-p="b-k${ch}" data-act='${JSON.stringify({ type: 'b.key', ch })}'>${ch}</button>`).join('')}</div>`;
  const presets = row(btn({ type: 'b.word', text: 'YASIN' }, 'YASIN', '', 'en'), btn({ type: 'b.word', text: 'یاسین' }, 'یاسین', '', 'fa'), b.word ? btn({ type: 'b.word', text: '' }, 'پاک کن', '', 'no') : '');
  if (!b.word) return `<h1>حرف‌ها هم عددن!</h1><p>روی هر حرف بزن تا ببینی کامپیوتر چی می‌نویسه.</p>${pad}${presets}`;
  const ch = [...b.word].at(-1);
  const bytes = bytesOf(ch);
  const what = bytes.length === 1 ? `شماره‌ی ${fa(bytes[0])}` : `دو تا عدد: ${bytes.map((x) => fa(x)).join(' و ')}`;
  return `<h1>«${esc(ch)}» یعنی ${what}</h1><p>«${esc(b.word)}» تا الان ${fa(bytesOf(b.word).length * 8)} تا لامپ لازم داره.</p>${pad}${presets}`;
}

export const MIX = ['خاموش', 'قرمز', 'سبز', 'زرد', 'آبی', 'بنفش', 'فیروزه‌ای', 'سفید'];
const NAMES = { smile: 'لبخند', heart: 'قلب', cat: 'گربه' };
function pic(b) {
  if (b.end) return `<h1>همه‌چی عدده!</h1><p>حرف، عکس، آهنگ، بازی. توی کامپیوتر همه‌شون می‌شن ردیفِ عدد، و هر عدد می‌شه چند تا لامپ.</p><div class="mission"><b>مأموریت مخفی</b>${MISSION}</div>`;
  const colors = [[1, 'قرمز', '#e5533d'], [2, 'سبز', '#4cc35a'], [4, 'آبی', '#4b83ff']]
    .map(([i, name, c]) => `<button class="btn ink" style="--c:${c}" aria-pressed="${!!(b.rgb & i)}" data-p="rgb${i}" data-act='${JSON.stringify({ type: 'b.rgb', i })}'>${name}</button>`).join('');
  const empty = b.pic.every((x) => !x);
  const same = Object.keys(PICTURES).find((id) => PICTURES[id].every((x, r) => x === b.pic[r]));
  return `<h1>${same ? `${NAMES[same]}!` : 'با لامپ نقاشی کن'}</h1><p>${empty ? 'روی لامپ‌ها بزن. هر لامپ یه نقطه‌ی عکسه.' : `برای کامپیوتر این عکس فقط هشت تا عدده. رنگش الان: <b class="hot">${MIX[b.rgb]}</b>`}</p>` +
    row(...Object.keys(PICTURES).map((id) => btn({ type: 'b.pic', id }, NAMES[id], 'small')), btn({ type: 'b.pic', id: 'none' }, 'خالی', 'small')) + row(colors);
}

const PANELS = { lamp, num, trick, char, pic };
export const bitsPanel = (state) => PANELS[BITS_SCREENS[state.s]](state.b);
