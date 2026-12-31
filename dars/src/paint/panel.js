// The words beside the easel, for every state of "how an AI paints and films".
import { AMOUNTS, LOOKS, PAINT_SCREENS, RIDDLES, RIDDLE_SNOW, RIGHT, SPEEDS, SPOTS, sketched } from './state.js';
import { WORDS } from './words.js';
import { nameOf } from '../ai/state.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.v ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const pick = (type, names, now, field = 'i') => row(...names.map((x, i) => btn({ type, [field]: i }, x, 'small').replace('<button', `<button aria-pressed="${i === now}"`)));

export const MISSION = 'یه عکس یا ویدیوی عجیب پیدا کن و مثل کارآگاه بپرس: کی ساخته؟ از کجا اومده؟';
export const RIDDLE_TEXT = [
  { t: 'بستنی بود!', p: 'کی زودتر از همه دیدش؟' },
  { t: 'ماهی بود!', p: 'مغزتون از چند تا نقطه یه ماهی ساخت.' },
  { t: 'دوچرخه بود!', p: 'هر چی برفک کمتر، حدس راحت‌تر. هوش مصنوعی هم نقاشی رو همین‌جوری یاد می‌گیره.' },
];
export const SAMPLE_NAMES = ['گربه', 'گل', 'آدم‌برفی'];
export const AMOUNT_NAMES = ['کم', 'نصفه', 'زیاد', 'فقط برفک'];
export const LOOK_NAMES = LOOKS.map((n) => `${fa(n)} بار`);
export const FILM_NAMES = ['ماهی', 'گربه‌ی قیفی', 'خورشید'];
export const SPOT_TEXT = ['دستش شیش تا انگشت داره!', 'ساعت دو تا ۶ داره، ولی ۱۲ نداره!', 'گربه سه تا گوش داره!', 'شمع روی هواست، به کیک نچسبیده!'];

/** Five situations: what happens, two answers, and why. RIGHT in state.js says which one is good. */
export const CASES = [
  { t: 'جایزه‌ی مجانی!', q: 'توی یه ویدیو، یه فوتبالیستِ معروف می‌گه: «شماره‌ی کارتِ بابات رو بفرست، یه پلی‌استیشن ببر!»', a: ['زود می‌فرستم', 'ساختگیه'], p: 'هوش مصنوعی می‌تونه صورت و صدای هر کسی رو بسازه. به این می‌گن <b class="hot">دیپ‌فیک</b>.' },
  { t: 'داداش زنگ زد؟', q: 'یه شماره‌ی غریبه زنگ می‌زنه. صدای داداشه: «زود پول بفرست، به کسی هم نگو!»', a: ['قطع می‌کنم، به خودش زنگ می‌زنم', 'زود پول می‌فرستم'], p: 'صدا رو می‌شه با چند ثانیه ضبط ساخت. «زود باش» و «به کسی نگو» یعنی خطر!' },
  { t: 'عکسِ دوستت', q: 'می‌خوای عکس دوستت رو با هوش مصنوعی خنده‌دار کنی.', a: ['اول ازش اجازه می‌گیرم', 'بی‌خبر می‌سازم و می‌فرستم'], p: 'عکسِ هر کس مالِ خودشه. اگه با تو همین کار رو می‌کردن، می‌خندیدی؟' },
  { t: 'رباتِ فضول', q: 'یه چت‌بات می‌پرسه: «اسم مدرسه‌ت چیه؟ خونه‌تون کجاست؟»', a: ['می‌گم، ربات که آدم نیست', 'نمی‌گم'], p: 'آدرس، مدرسه، رمز و عکسِ خصوصی رو به ربات نمی‌گیم. معلوم نیست کجا ذخیره می‌شه.' },
  { t: 'مشقِ فردا', q: 'فردا انشا داری و حوصله نداری.', a: ['خودم می‌نویسم، بعد نظرش رو می‌پرسم', 'می‌دم کلش رو بنویسه'], p: 'اگه اون بنویسه، مغزِ اون ورزش کرده، نه مالِ تو!' },
];

function snow(p) {
  const x = RIDDLE_TEXT[p.k];
  const clean = p.lv === RIDDLE_SNOW.length - 1;
  if (clean) return `<h1>${x.t}</h1><p>${x.p}</p>${p.k < RIDDLES.length - 1 ? row(btn({ type: 'p.wipe' }, 'یکی دیگه', 'main')) : ''}`;
  return `<h1>${['زیر این برفک چیه؟', 'حالا چی؟', 'دیگه معلومه، نه؟'][p.lv]}</h1><p>${p.lv ? 'چشم‌هاتون رو ریز کنید، یا برید عقب‌تر.' : 'یه نقاشی این زیر قایم شده. هر کی زودتر بگه، برنده‌ست.'}</p>${row(btn({ type: 'p.wipe' }, 'یه کم پاک کن', 'main'))}`;
}

function clean(p, nm) {
  const [t, text] = [
    ['این که آسونه!', `برفکِ کم. ${nm} راحت می‌گه زیرش چی بوده.`],
    ['هنوز می‌بینه!', `سمت راست رو نگاه کن، بعد حدسِ ${nm} رو.`],
    [`تو می‌بینی؟ ${nm} می‌بینه!`, 'چون هزاران نقاشیِ برفکی دیده و برای هر کدوم حدس زده.'],
    ['این دیگه فقط برفکه', 'نمی‌دونه چیه، پس یه چیزِ گردِ محو می‌گه. حالا اگه یه کلمه هم بهش بگیم چی؟'],
  ][p.n];
  return `<h1>${t}</h1><p>${text}</p><div class="knobs"><span>چقدر برفک؟</span>${pick('p.snow', AMOUNT_NAMES, p.n)}<span>کدوم نقاشی؟</span>${pick('p.draw', SAMPLE_NAMES, p.d)}</div>`;
}

const both = (p) => p.say.map((i) => WORDS[i]).join(' و ');
function paint(p, nm, stage) {
  const total = LOOKS[p.looks];
  const step = stage ? stage.step : p.on ? total : 0;
  const busy = p.on && step < total;
  const [t, text] = busy ? ['داره برفک رو پاک می‌کنه…', `بار ${fa(step)} از ${fa(total)}. هر بار حدس می‌زنه زیرش چیه.`]
    : p.on ? (p.looks === 0 ? ['محو شد!', 'باید یواش‌یواش پاک کنه، نه یه‌ضرب.']
      : p.say.length > 1 ? ['قاطی‌پاتی!', `${both(p)} با هم. تا حالا ندیده بودش!`]
        : [`یه ${both(p)}یِ تازه!`.replace('هیِ', 'ه‌ی'), 'این نقاشی قبلاً هیچ‌جای دنیا نبود!'])
      : p.say.length ? [`بکش: ${both(p)}`, sketched(p) ? 'از خط‌های تو شروع می‌کنه و کاملش می‌کنه.' : 'می‌تونی اول خودت با انگشت روی صفحه یه خط بکشی.']
        : [`${nm}، نقاشی بکش!`, 'یه کلمه انتخاب کن. دو تا هم می‌شه!'];
  const chips = row(...WORDS.map((x, i) => btn({ type: 'p.say', i }, x, 'small').replace('<button', `<button aria-pressed="${p.say.includes(i)}"`)));
  const main = busy ? '' : row(...(p.say.length ? [btn({ type: 'p.go' }, p.on ? 'یکی دیگه' : 'نقاشی کن!', 'main')] : []), ...(p.on || sketched(p) ? [btn({ type: 'p.wash' }, 'صفحه‌ی خالی')] : []));
  return `<h1>${t}</h1><p>${text}</p>${chips}${main}${p.on && !busy ? `<div class="knobs"><span>چند بار نگاه کنه؟</span>${pick('p.looks', LOOK_NAMES, p.looks)}</div>` : ''}`;
}

function film(p) {
  const [t, text] = !p.same && p.sp >= 2 ? ['چرا می‌پره؟', 'چون هر عکس از یه برفکِ جدا اومده. عکس‌ها از هم خبر ندارن!']
    : p.same && p.sp >= 2 ? ['حالا شد فیلم!', p.sp === 3 ? 'فیلم سینما هم ۲۴ تاست. همه‌ی عکس‌ها از یه برفک اومدن.' : 'همه‌ی عکس‌ها از یه برفک اومدن، پس به هم می‌خورن.']
      : ['فیلم یا عکس؟', p.sp ? 'هنوز تک‌تک می‌بینی. تندترش کن!' : 'فیلم یعنی عکس، پشت سر هم. الان هر ثانیه یکی.'];
  return `<h1>${t}</h1><p>${text}</p><div class="knobs"><span>چند عکس در ثانیه؟</span>${pick('p.speed', SPEEDS.map((x) => fa(x)), p.sp)}<span>برفک</span>${row(...[[false, 'هر عکس یکی'], [true, 'همه یکی']].map(([x, name]) => btn({ type: 'p.same', v: x }, name, 'small').replace('<button', `<button aria-pressed="${x === p.same}"`)))}<span>فیلم</span>${pick('p.film', FILM_NAMES, p.f)}</div>`;
}

function safe(p, nm) {
  if (p.end) return `<h1>سه تا قانونِ طلایی</h1><p>هوش مصنوعی ابزارِ خفنیه، به شرطی که رئیس تو باشی.</p><div class="mission"><b>مأموریت مخفی</b>${MISSION}</div>`;
  if (p.q >= 0) {
    const c = CASES[p.q];
    if (p.v === null) return `<h1>${c.t}</h1><p class="say">${c.q}</p><div class="answers">${c.a.map((x, v) => btn({ type: 'p.vote', v }, x)).join('')}</div>`;
    return `<h1>${p.v === RIGHT[p.q] ? 'آفرین، زرنگ!' : 'آخ، گولت زد!'}</h1><p>${c.p}</p><p class="hint">${fa(p.hits)} درست از ${fa(p.q + 1)}</p>`;
  }
  const last = p.found.at(-1);
  if (p.found.length === SPOTS) return `<h1>هر ${fa(SPOTS)} تا رو گرفتی!</h1><p>${SPOT_TEXT[last]}</p><p class="hint">ولی مواظب باش: عکس‌های امروز دیگه معمولاً این اشتباه‌ها رو ندارن.</p>`;
  return `<h1>کارآگاه، بیا!</h1><p>${last === undefined ? `این عکس ${fa(SPOTS)} تا اشتباه داره. پیداشون کن و بزن روشون.` : SPOT_TEXT[last]}</p><p class="hint">${fa(p.found.length)} از ${fa(SPOTS)}</p>`;
}

const PANELS = { snow, clean, paint, film, safe };
export const paintPanel = (state, stage) => PANELS[PAINT_SCREENS[state.s]](state.p, esc(nameOf(state.a)), stage);
