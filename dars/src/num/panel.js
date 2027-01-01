// The words beside the lamps, for every state of "the numbers of the computer".
import { NUM_SCREENS, CHOICES, PAINTS, TASKS, THINGS, SHELF, LAST_UNIT, caught, goalOf, MARKS, MOON, lampsOf, metres, shown, solved, sum, ways } from './state.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.id ?? action.v ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const words = (h, p) => `<h1>${h}</h1><p>${p}</p>`;
const form = (type, label, button) =>
  `<form data-send="${type}" class="name"><input name="q" maxlength="6" inputmode="numeric" autocomplete="off" aria-label="${label}" placeholder="${label}"><button class="btn small">${button}</button></form>`;
const chain = (list, now = list.length - 1) => `<div class="chain" dir="ltr">${list.map((x, i) => `<b class="${i === now ? 'now' : ''}">${fa(x).replace('٬', '')}</b>`).join('')}</div>`;
export const digits = (v, k) => [...v.toString(2).padStart(k, '0')].map((c) => fa(+c)).join('');
const bits = (v, k) => `<b class="bits" dir="ltr">${digits(v, k)}</b>`;
const parts = (n, screen) => lampsOf(n, screen).filter((_, i) => (n.v >> i) & 1).reverse();
/** «۸ + ۴ + ۱ = ۱۳» */
export const sumLine = (list) => `${list.map((x) => fa(x)).join(' + ')}${list.length > 1 ? ` = ${fa(sum(list))}` : ''}` || fa(0);
const total = (list) => `<p class="total" dir="ltr">${list.length > 1 ? `${list.map((x) => fa(x)).join(' + ')} = ` : ''}<b>${fa(sum(list))}</b></p>`;

/** Every number the lamps can make: green, twice, or a hole. */
const line = (w, now) => `<div class="made" dir="ltr">${ways(w).map((k, x) => `<i class="${k ? (k > 1 ? 'twice' : 'ok') : 'hole'}${x === now ? ' now' : ''}">${fa(x)}</i>`).join('')}</div>`;

function grow(n) {
  const { w, t } = n;
  if (w.length === 4) return words('۱، ۲، ۴، ۸', 'هر لامپ دقیقاً دو برابرِ قبلیه. این‌جوری از ۰ تا ۱۵ همه‌ی عددها ساخته می‌شه، بدون جاافتاده و بدون تکراری.') + line(w, shown(n, 'grow'));
  if (!n.ask) return words(n.v ? 'روشن: یک' : 'خاموش: صفر', 'یه لامپ داری. فقط دو تا عدد بلده.') + row(btn({ type: 'n.ask' }, 'حالا ۲ رو نشون بده', 'main'));
  const want = sum(w) + 1;
  const pick = row(...CHOICES[w.length - 1].map((v) => `<button class="btn" aria-pressed="${t === v}" data-p="n.try-${v}" data-act='${JSON.stringify({ type: 'n.try', v })}'>${fa(v)}</button>`));
  if (!t) return words(`${fa(want)} جا نمی‌شه!`, 'یه لامپِ تازه می‌ذاریم. روش چه عددی بنویسیم؟ امتحان کن.') + pick;
  const all = ways([...w, t]);
  const [hole, twice] = [all.indexOf(0), all.findIndex((k) => k > 1)];
  const text = hole > 0 ? `<p class="miss">${fa(hole)} جا افتاد! هیچ‌جوری ساخته نمی‌شه.</p>` : twice > 0 ? `<p class="miss">${fa(twice)} دو جور ساخته می‌شه. جا حروم شد!</p>` : '<p class="hint">همه هستن، هر کدوم فقط یه بار!</p>';
  return `<h1>لامپِ ${fa(t)}</h1>${line([...w, t], shown(n, 'grow'))}${text}${pick}${hole < 0 && twice < 0 ? row(btn({ type: 'n.keep' }, 'همین درسته', 'main')) : ''}`;
}

const wheel = (title, places, x, base) =>
  `<div class="wheel"><span>${title}</span><div dir="ltr">${places.map((p) => `<b class="${x < p && p > 1 ? 'off' : ''}"><small>${fa(p)}</small>${x < p && p > 1 ? '' : fa(Math.floor(x / p) % base)}</b>`).join('')}</div></div>`;
function ten(n) {
  const { x } = n;
  const text = x === 0 ? 'بزن روی «یکی بیشتر» و ببین کِی یه خونه‌ی تازه باز می‌شه.'
    : x === 1 ? 'کامپیوتر فقط دو تا رقم داره: ۰ و ۱. همین الان تموم شدن!'
      : x === 9 ? 'رقم‌های ما هم داره تموم می‌شه: ۹ آخریشه.'
        : x === 10 ? 'رقم‌هامون تموم شد، پس خونه‌ی ۱۰ باز شد.'
          : [2, 4, 8].includes(x) ? `جا کم اومد! خونه‌ی ${fa(x)} باز شد.`
            : x >= 16 ? 'خونه‌های ما ده برابر می‌شن، خونه‌های کامپیوتر دو برابر.' : 'ما ده تا رقم داریم، اون فقط دو تا.';
  return `<h1>یکی یکی بشمار</h1>${wheel('ما', [100, 10, 1], x, 10)}${wheel('کامپیوتر', [16, 8, 4, 2, 1], x, 2)}<p class="thin">${text}</p>` +
    row(btn({ type: 'n.plus' }, 'یکی بیشتر', 'main'), x ? btn({ type: 'n.minus' }, 'یکی کمتر', 'small') : '');
}

function scale(n) {
  const { name, kg } = THINGS[n.g];
  const now = shown(n, 'scale');
  if (solved(n, 'scale')) {
    const last = n.g === THINGS.length - 1;
    return `<h1>صاف شد! ${fa(kg)} کیلو</h1>${total(parts(n, 'scale'))}<p>${last ? 'با همین چهار تا وزنه، هر چیزی از ۱ تا ۱۵ کیلو رو می‌تونی بکشی. از هر وزنه فقط یکی لازم داری!' : 'وزنه‌ها همون عددهای لامپ‌هان.'}</p>${last ? '' : row(btn({ type: 'n.next' }, 'بعدی', 'main'))}`;
  }
  return `<h1>${name} چند کیلوئه؟</h1>${total(parts(n, 'scale'))}<p class="${now > kg ? 'miss' : 'hint'}">${now > kg ? 'وزنه‌ها سنگین‌تر شدن! یکی رو بردار.' : now ? `${name} هنوز سنگین‌تره.` : 'بزن روی وزنه‌ها تا ترازو صاف بشه.'}</p>`;
}

function make(n) {
  const goal = goalOf(n, 'make');
  const lamps = lampsOf(n, 'make').length;
  if (goal === null) return words('عددِ خودت', n.no ? 'این تو هشت تا لامپ جا نمی‌شه. یه عدد از ۰ تا ۲۵۵ بنویس.' : 'حالا تو بگو! یه عدد از ۰ تا ۲۵۵.') + form('n.own', 'مثلاً ۲۰۲', 'بذار');
  if (solved(n, 'make')) return `<h1>خودشه! ${fa(goal)}</h1>${total(parts(n, 'make'))}${bits(goal, lamps)}${n.g < TASKS.length ? row(btn({ type: 'n.next' }, n.g < 2 ? 'سخت‌ترش کن' : 'حالا عددِ خودم', 'main')) : '<p class="hint">کامپیوتر عددت رو همین‌جوری نگه می‌داره.</p>'}`;
  const more = goal - n.v;
  return `<h1>${fa(goal)} رو بساز</h1><p class="thin">${fa(lamps)} تا لامپ داری.</p>${total(parts(n, 'make'))}<p class="${more < 0 ? 'miss' : 'hint'}">${more < 0 ? 'زیاد شد! یکی رو خاموش کن.' : n.v ? `${fa(more)} تا دیگه مونده.` : 'از بزرگ‌ترین لامپی که جا می‌شه شروع کن.'}</p>`;
}

function byte(n) {
  if (n.boom) return words('وای، صفر شد!', 'جا تموم شد و از اول شروع کرد. ساعت هم همین کار رو می‌کنه: بعد از ۲۳:۵۹ می‌شه ۰۰:۰۰!') + row(btn({ type: 'n.all' }, 'یه بار دیگه', 'small'));
  if (n.v === 255) return `<h1>۲۵۵، پُرِ پُر!</h1>${total(parts(n, 'byte'))}<p>با صفر می‌شه ۲۵۶ تا عدد. حالا اگه یکی دیگه اضافه کنیم چی می‌شه؟</p>${row(btn({ type: 'n.plus' }, 'یکی اضافه کن', 'main'))}`;
  return `<h1>هشت لامپ: یه بایت</h1><p>بزرگ‌ترین عددی که توش جا می‌شه چنده؟ اول حدس بزن!</p>${total(parts(n, 'byte'))}${row(btn({ type: 'n.all' }, 'همه رو روشن کن', 'main'))}`;
}

const css = (rgb) => `rgb(${rgb.join(' ')})`;
function color(n) {
  const names = ['قرمز', 'سبز', 'آبی'];
  return `<h1>رنگِ خودت</h1><div class="three">${n.rgb.map((x, i) => `<span style="--c:${css([0, 1, 2].map((k) => (k === i ? 255 : 0)))}"><i></i>${names[i]} <b>${fa(x)}</b></span>`).join('')}</div>` +
    `<p>هر ردیف یه بایته: از ۰، یعنی هیچی، تا ۲۵۵، یعنی پرنور. هر نقطه‌ی صفحه‌ی گوشی همین سه تا عدده.</p>` +
    row(...Object.keys(PAINTS).map((id) => btn({ type: 'n.paint', id }, id, 'small')), btn({ type: 'n.dice' }, 'شانسی', 'small'));
}

/** 0.0008 -> «۰٫۸ میلی‌متر», 439804651 -> «۴۳۹٬۸۰۵ کیلومتر» */
export function height(h) {
  const m = metres(h);
  if (m < 0.01) return `${fa(m * 1000, 1)} میلی‌متر`;
  if (m < 1) return `${fa(m * 100)} سانتی‌متر`;
  return m < 1000 ? `${fa(m, m < 10 ? 1 : 0)} متر` : `${fa(m / 1000)} کیلومتر`;
}
function fold(n) {
  const { h } = n;
  const mark = MARKS.find(([x]) => x === h)?.[1];
  const again = btn({ type: 'n.flat' }, 'از اول', 'small');
  if (!h) return words('یه ورق کاغذ', 'هر بار تاش کنی، دو برابر کلفت می‌شه: همون ۱، ۲، ۴، ۸! اگه ۴۲ بار تا بشه، به نظرت تا کجا می‌رسه؟') + row(btn({ type: 'n.fold' }, 'تاش کن', 'main'));
  if (h === MOON) return `<h1>از ماه هم رد شد!</h1><p class="total"><b>${height(h)}</b></p><p>فقط با ۴۲ بار دو برابر کردن. واسه همین چند تا لامپِ کم، عددهای غول‌آسا می‌سازن.</p>${row(again)}`;
  const layers = h < 14 ? chain(Array.from({ length: Math.min(h + 1, 8) }, (_, i) => 1 << (h - Math.min(h, 7) + i))) : '';
  return `<h1>${mark ?? `${fa(h)} تا، ${fa(2 ** h)} لایه`}</h1><p class="total"><b>${height(h)}</b>، با ${fa(h)} بار تا کردن</p>${layers}${h === 7 ? '<p>با دست بیشتر از این سخته. ما تو خیالمون ادامه می‌دیم!</p>' : ''}` +
    row(btn({ type: 'n.fold' }, 'یه تای دیگه', 'main'), h > 6 ? btn({ type: 'n.rise' }, 'بپر بالا') : '', again);
}

function phone(n) {
  if (n.g === SHELF.length - 1) return `<h1>همه دو برابر</h1>${chain([8, 16, 32, 64, 128, 256, 512, 1024])}<p>حافظه پر از خونه‌های شماره‌داره. هر سیمِ تازه برای شماره‌ها، تعدادِ خونه‌ها رو دو برابر می‌کنه. عینِ لامپ‌های خودت!</p>`;
  const fake = fa(SHELF[n.g].find((_, i) => caught(n) && i === n.hit) ?? 0);
  if (caught(n)) return words('گرفتیش!', `${fake} توی خانواده‌ی ۱، ۲، ۴، ۸ نیست. گوشیِ ${fake} گیگی توی مغازه پیدا نمی‌کنی.`) + row(btn({ type: 'n.next' }, n.g ? 'چرا این‌جوریه؟' : 'یه مغازه‌ی دیگه', 'main'));
  if (n.hit !== null) return words('نه، این واقعیه!', `از ۱ هی دو برابر کن: ۱، ۲، ۴، ۸، … می‌رسی به ${fa(SHELF[n.g][n.hit])}. کدوم رو رد می‌کنی؟`);
  return words('کدوم گوشی قلابیه؟', 'روی هر گوشی حافظه‌ش نوشته، به گیگ. یکیشون الکیه. بزن روش!');
}

export const UNITS = [
  ['بیت', 'Bit', 'یه لامپ', 'یه آره یا نه'],
  ['بایت', 'Byte', '۸ بیت', 'یه حرفِ انگلیسی'],
  ['کیلوبایت', 'KB', '۱۰۰۰ بایت', 'نصفِ صفحه نوشته'],
  ['مگابایت', 'MB', '۱۰۰۰ کیلوبایت', 'یه دقیقه آهنگ'],
  ['گیگابایت', 'GB', '۱۰۰۰ مگابایت', 'شونزده ساعت آهنگ'],
  ['ترابایت', 'TB', '۱۰۰۰ گیگابایت', 'نزدیکِ دو سال آهنگ، شب و روز!'],
];
function units(n) {
  const [name, , made, what] = UNITS[n.u];
  return `<h1>${name}</h1><p class="total"><b>${made}</b></p><p>جا برای ${what}</p>${n.u > 1 ? `<p class="thin">مکعبِ قرمز، یه ${UNITS[n.u - 1][0]}ـه.</p>` : ''}` +
    row(n.u < LAST_UNIT ? btn({ type: 'n.up' }, 'بزرگ‌تر', 'main') : '', n.u ? btn({ type: 'n.down' }, 'کوچیک‌تر', 'small') : '');
}

function badge(n) {
  if (n.id === null) return words('کارتِ رمزیِ تو', n.no ? 'فقط یه عدد از ۰ تا ۲۵۵ جا می‌شه. دوباره!' : 'یه عددِ مخصوصِ خودت انتخاب کن، از ۰ تا ۲۵۵. با رنگی که ساختی، روی کارتت روشن می‌شه.') + form('n.id', 'عددِ من', 'بساز');
  return `<h1>این یعنی ${fa(n.id)}</h1>${bits(n.id, 8)}${row('<button class="btn main" data-numcard data-p="numcard">کارتم رو بده</button>', btn({ type: 'n.new' }, 'یه عددِ دیگه', 'small'))}<p class="mission"><b>مأموریت</b>روی کارت جواب رو ننوشتیم. به سه نفر نشونش بده و یادشون بده چجوری بخوننش!</p>`;
}

const PANELS = { grow, ten, scale, make, byte, color, fold, phone, units, badge };
export const numPanel = (state) => PANELS[NUM_SCREENS[state.s]](state.n);
