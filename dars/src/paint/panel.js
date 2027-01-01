// The words beside the easel, for every state of "the strange newspaper".
import { LEVELS, MAX_PICTURES, OWN, PAINT_SCREENS, RIDDLES, RIGHT, creature, makeStep, newsStep } from './state.js';
import { ASK, CLIPS, INKS, INK_NAMES, WORDS } from './words.js';
import { nameOf } from '../ai/state.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.v ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.filter(Boolean).join('')}</div>`;

export const RIDDLE_NAMES = ['دوچرخه', 'بستنی', 'ماهی'];
const LONG = { bd: 18, ad: 24, nm: 12, pl: 20, dd: 26 };
/** «گربه‌ی», «خرسِ», «آهوی» */
const of = (x) => (/([^ا]ه)$/.test(x) ? `${x}‌ی` : /[او]$/.test(x) ? `${x}ی` : /ی$/.test(x) ? x : `${x}ِ`);
export const asked = (p, step) => (step === 'ad' ? `${of(p.bd)} تو چی داره که بقیه ندارن؟` : step === 'dd' ? 'داشت چی‌کار می‌کرد؟' : ASK[step].t);
const question = (p, step) => `<h1>${esc(asked(p, step))}</h1><p>${ASK[step].p}</p>
  <form class="ask" data-send="p.${step}"><input name="q" maxlength="${LONG[step]}" autocomplete="off" aria-label="${ASK[step].t}" placeholder="${ASK[step].hint}"><button class="btn main">بنویس</button></form>${row(btn({ type: `p.${step}` }, 'یکی تو بگو', 'small'), step !== 'bd' && step !== 'pl' && btn({ type: 'p.back' }, 'قبلی رو عوض کن', 'small'))}`;

function snow(p, nm, stage, role) {
  const mine = role === 'phone' || role === 'solo';
  if (!p.hid) {
    if (!mine) return `<h1>یاسین یه راز می‌کشه</h1><p>فقط خودش می‌بیندش. بعد قایمش می‌کنیم زیرِ برفک، و بقیه باید حدس بزنن!</p>`;
    return `<h1>یه چیزی بکش!</h1><p>با انگشت، بزرگ و ساده. داداشت نمی‌بیندش!</p>${row(p.sk.length && btn({ type: 'p.hide' }, 'بره زیرِ برفک', 'main'), p.sk.length ? btn({ type: 'p.undo' }, 'خطِ آخر پاک', 'small') : btn({ type: 'p.hide' }, 'حسش نیست، یکی آماده بده', 'small'))}`;
  }
  if (p.lv < LEVELS.length - 1) return `<h1>${['زیرِ این برفک چیه؟', 'حالا چی؟', 'دیگه معلومه، نه؟'][p.lv]}</h1><p>${p.lv ? 'چشم‌هاتون رو ریز کنید، یا برید عقب‌تر.' : 'هر کی زودتر بگه، یه امتیاز داره.'}</p>${row(btn({ type: 'p.wipe' }, 'یه کم پاک کن', 'main'))}`;
  return `<h1>${p.sd < 0 ? 'این بود!' : `${RIDDLE_NAMES[p.sd]} بود!`}</h1><p>مغزت توی نقطه‌های شلوغ دنبالِ یه شکل می‌گرده. نقاشِ هوش مصنوعی هم همین کار رو می‌کنه.</p>${row(btn({ type: 'p.fresh' }, 'دوباره می‌کشم', 'main'), btn({ type: 'p.ready' }, 'یکی آماده'))}`;
}

function find(p, nm, stage) {
  const busy = p.w >= 0 && stage && stage.step < 16;
  const words = row(...WORDS.map((x, i) => btn({ type: 'p.say', i }, x, 'small').replace('<button', `<button aria-pressed="${p.w === i}"`)));
  if (p.w < 0) return `<h1>این زیر هیچی نیست!</h1><p>برفکِ خالیه. ولی ما به ${nm} دروغ می‌گیم: «این زیر یه چیزی هست، پیداش کن!»</p>${words}`;
  if (busy) return `<h1>داره می‌گرده…</h1><p>${nm} ذره‌ذره برفک رو پاک می‌کنه و دنبالِ ${WORDS[p.w]} می‌گرده.</p>${words}`;
  return `<h1>از هیچی، ${WORDS[p.w]}!</h1><p>${p.n ? 'برفکِ تازه، نقاشیِ تازه. هیچ‌وقت دوتاش یکی نمی‌شه.' : 'این نقاشی رو هیچ‌کس نکشیده بود. دوباره بزن، ببین همین میاد؟'}</p>${words}`;
}

const wait = (nm) => `<h1>صبر کن…</h1><p>نقاشِ بزرگ داره از توی برفک درش میاره. چند ثانیه طول می‌کشه.</p><p class="hint">${nm} فقط هفت تا کلمه بلد بود. این یکی میلیون‌ها عکس دیده.</p>`;
const trouble = (p) => `<h1>نقاش خوابش برد!</h1><p>${p.fail === 'budget' ? 'امروز زیاد نقاشی کرده، خسته‌ست.' : 'جواب نمی‌ده.'} خودمون یه عکسِ تار می‌گیریم!</p>${row(btn({ type: 'p.own' }, 'عکسِ تارِ خودمون', 'main'), p.fail !== 'budget' && btn({ type: 'p.paint' }, 'دوباره بیدارش کن', 'small'))}`;

function make(p, nm, stage) {
  const step = makeStep(p);
  if (p.busy !== null) return wait(nm);
  if (p.fail) return trouble(p);
  if (step === 'ink') {
    const pens = `<div class="inks six">${INKS.map((c, i) => `<button style="background:${c}" aria-label="${INK_NAMES[i]}" aria-pressed="${i === p.pen}" data-p="p.pen-${i}" data-act='{"type":"p.pen","i":${i}}'></button>`).join('')}</div>`;
    return `<h1>${esc(p.nm)} رو بکش!</h1><p>یه ${esc(p.bd)} با ${esc(p.ad)}.</p>${pens}${row(btn({ type: 'p.ok' }, p.ink.length ? 'تموم شد!' : 'یکی آماده بده', p.ink.length ? 'main' : 'small'), btn({ type: 'p.undo' }, 'خطِ آخر پاک', 'small'), !p.ink.length && btn({ type: 'p.back' }, 'اسمش رو عوض کن', 'small'))}`;
  }
  if (step === 'go') return `<h1>حالا واقعیش کنیم!</h1><p>نقاشی و حرف‌هات می‌ره پیشِ یه نقاشِ خیلی بزرگ. اون از رو‌شون یه عکس می‌سازه.</p>${row(btn({ type: 'p.paint' }, 'واقعیش کن!', 'main'), btn({ type: 'p.back' }, 'نقاشیم رو عوض کنم', 'small'))}`;
  if (step !== 'pic') return question(p, step);
  if (stage?.reveal) return `<h1>داره میاد…</h1><p>از توی برفک!</p>`;
  if (p.pic === OWN) return `<h1>گیرش انداختیم!</h1><p>${esc(p.nm)}، نصفِ شب، با دستِ لرزون. همه‌ی عکسِ هیولاها همین‌جوری تارن!</p>${row(p.ai && p.made < MAX_PICTURES && btn({ type: 'p.paint' }, 'بدیم نقاشِ بزرگ', 'small'), btn({ type: 'p.back' }, 'نقاشیم رو عوض کنم', 'small'))}`;
  const more = p.ai && p.made < MAX_PICTURES - 1;
  return `<h1>${esc(p.nm)} زنده شد!</h1><p>${p.wish ? 'حرفت رو گوش کرد؟ هر چی دقیق‌تر بگی، بیشتر مالِ خودته.' : 'کدوم‌هاش رو تو گفتی؟ کدوم‌ها رو خودش از خودش درآورد؟'}</p>${more ? `<form class="ask" data-send="p.wish"><input name="q" maxlength="40" autocomplete="off" aria-label="چی عوض بشه؟" placeholder="یه چیز اضافه کن: کلاهِ قرمز"><button class="btn main">عوضش کن</button></form>` : ''}`;
}

function news(p, nm, stage) {
  const step = newsStep(p);
  if (p.busy !== null) return wait(nm);
  if (p.fail) return trouble(p);
  if (step === 'pl' || step === 'dd') return (step === 'pl' ? '<b class="no">خبرِ فوری!</b>' : '') + question(p, step);
  if (step === 'go') return `<h1>عکسِ خبر رو بگیریم</h1><p>${esc(creature(p).nm)} توی ${esc(p.pl)}، ${esc(p.dd)}!</p>${row(btn({ type: 'p.paint' }, 'عکس بگیر!', 'main'), btn({ type: 'p.back' }, 'عوضش کنم', 'small'))}`;
  return `<h1>چاپ شد!</h1><p>سردبیر یاسین، روزنامه‌ت دراومد. بلند بخونش، مثلِ اخبار!</p><p class="hint">اگه این رو بی‌توضیح بفرستی، چند نفر باورش می‌کنن؟</p>${row(btn({ type: 'p.back' }, 'خبر رو عوض کنم', 'small'))}`;
}

function check(p) {
  const x = CLIPS[p.c];
  const source = `<p class="quote"><b>کی گفته؟</b> ${x.src}</p>`;
  if (p.end) return `<h1>سه تا سؤالِ کارآگاه</h1><div class="mission"><b>قبل از باور کردن بپرس:</b>۱. کی گفته؟<br>۲. جای دیگه هم نوشتن؟<br>۳. ازم چی می‌خواد؟</div><p class="hint">${fa(p.hits)} درست از ${fa(RIGHT.length)}</p>`;
  if (p.v === null) return `<h1>راسته یا الکی؟</h1>${p.src ? source : '<p>با چشم نمی‌شه فهمید. می‌تونی اول بپرسی کی گفته.</p>'}${row(btn({ type: 'p.vote', v: true }, 'راسته', 'main'), btn({ type: 'p.vote', v: false }, 'الکیه', 'danger'))}${p.src ? '' : row(btn({ type: 'p.src' }, 'کی گفته؟'))}`;
  return `<h1>${p.v === RIGHT[p.c] ? 'آفرین، کارآگاه!' : 'ای وای، گول خوردی!'}</h1><p>${x.p}</p>${p.src ? '' : source}${row(btn({ type: 'p.next' }, p.c < RIGHT.length - 1 ? 'خبرِ بعدی' : 'جمع‌بندی', 'main'))}`;
}

function gift(p, nm, stage, role) {
  if (!p.st) return `<h1>مُهرِ راستگویی</h1><p>خبرت الکیه و خیلی هم خنده‌داره. ولی یه شوخیِ خوب، آخرش می‌گه شوخی بود.</p>${row(btn({ type: 'p.stamp' }, 'مُهر بزن!', 'main'))}`;
  const send = role === 'phone' || role === 'solo' ? 'بفرست برای دوستات' : 'عکسِ روزنامه رو نگه دار';
  return `<h1>روزنامه‌ی یاسین</h1><p>خودت فکرش رو کردی، خودت کشیدیش، خودت نوشتیش. نقاش فقط کمک کرد.</p><div class="row"><button class="btn main" data-news data-p="news">${send}</button></div>`;
}

const PANELS = { snow, find, make, news, check, gift };
export const paintPanel = (state, stage, role) => PANELS[PAINT_SCREENS[state.s]](state.p, esc(nameOf(state.a)), stage, role);
