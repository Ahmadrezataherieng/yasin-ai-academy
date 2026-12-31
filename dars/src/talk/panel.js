// The words beside the station, for every state of "how an AI talks".
import { TALK_SCREENS, WATCH, PLACES, RIDDLES, TRUTH, ended, watched } from './state.js';
import { AMOUNTS, BOOK, END, MAX_GLUE, capital, followers, pieces, rules, wordsOf } from './mind.js';
import { nameOf } from '../ai/state.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.n ?? action.v ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const form = (type, max, text) => `<form class="ask" data-send="${type}"><input name="q" maxlength="${max}" autocomplete="off" aria-label="${text}" placeholder="${text}"><button class="btn">بزن</button></form>`;
const pressed = (html, on) => html.replace('<button', `<button aria-pressed="${on}"`);

export const MISSION = 'از یه هوش مصنوعی یه چیزی بپرس که جوابش رو خودت می‌دونی. مچش رو بگیر!';
export const SAMPLE = 'یاسین کتاب‌های اژدهاها رو دوست داره';
export const TEXTS = [SAMPLE, 'گربه‌ی گرسنه پنیر می‌خوره', 'Erdbeere'];

/** The sentences without an end: start, possible ends, title and text afterwards. */
export const ENDS = [
  { start: 'یکی بود، یکی', ends: ['نبود'], t: 'همه گفتن «نبود»!', p: 'چون هزار بار شنیدینش. کسی فکر نکرد، خودش اومد.' },
  { start: 'یه توپ دارم قلقلیه، سرخ و سفید و', ends: ['آبیه'], t: 'آبیه!', p: 'یه کلمه بیشتر بهش نمیاد. مغزت از قبل بلد بود.' },
  { start: 'بابا در یخچال رو باز کرد و دید', ends: ['پنیر', 'هیچی', 'یه پنگوئن', 'یاسین'], t: 'این یکی چند تا جواب داره!', p: 'بعضی کلمه‌ها بیشتر بهش میان، بعضی کمتر. ولی «دوچرخه‌سواری» اصلاً نمیاد!' },
];

/** Four things an AI could say with full confidence. */
export const CLAIMS = [
  { q: 'اختاپوس سه تا قلب داره.', a: 'واقعاً سه تا داره! عجیب بود، ولی درست.' },
  { q: 'از روی ماه می‌شه دیوار چین رو با چشم دید.', a: 'نه، از اون‌جا دیده نمی‌شه. ولی آدم‌ها این رو کلی جا نوشتن، هوش مصنوعی هم از نوشته‌ها یاد می‌گیره.' },
  { q: 'توی سیاره‌ی زهره، یه دور چرخیدن دور خودش از یه سالش طولانی‌تره.', a: 'درسته! زهره خیلی تنبله. ۲۴۳ روز طول می‌کشه تا یه دور بچرخه، ولی سالش ۲۲۵ روزه.' },
  { q: 'طبق یه تحقیق در سال ۲۰۱۹، گربه‌ها سه‌شنبه‌ها ۱۲ درصد بیشتر می‌خوابن.', a: 'از خودمون درآوردیم! عدد و سال داشت، پس راست به نظر می‌اومد. هوش مصنوعی هم همین‌جوری گول می‌زنه.' },
];

function guess(w) {
  const x = ENDS[w.k];
  if (!w.open) return `<h1>${w.k ? 'این یکی چی؟' : 'بقیه‌ش رو بگو!'}</h1><p>${w.k === 2 ? 'همه با هم، هر کی هر چی به ذهنش رسید!' : 'هر کی زودتر کلمه‌ی آخر رو بگه، برنده‌ست.'}</p>${row(btn({ type: 'w.open' }, 'نشون بده', 'main'))}`;
  return `<h1>${x.t}</h1><p>${x.p}</p>${w.k < RIDDLES - 1 ? row(btn({ type: 'w.open' }, 'یکی دیگه', 'main')) : '<p class="hint">ChatGPT هم همین بازی رو می‌کنه: حدسِ کلمه‌ی بعدی.</p>'}`;
}

function read(w, nm) {
  const total = AMOUNTS[w.n] + w.own.length;
  if (!total) return `<h1>${nm} هنوز هیچی نخونده</h1><p>بهش یه کتابِ قصه می‌دیم. فقط یه کار می‌کنه: می‌شمره بعد از هر کلمه، چه کلمه‌ای اومده.</p>${row(btn({ type: 'w.read' }, 'بخون!', 'main'))}`;
  const word = esc(watched(w));
  const best = followers(watched(w), w.own, AMOUNTS[w.n])[0];
  const names = [...(w.own.length && !WATCH.includes(wordsOf(w.own.at(-1))[0]) ? [[-1, wordsOf(w.own.at(-1))[0]]] : []), ...WATCH.map((x, i) => [i, x])];
  const chips = row(...names.map(([i, x]) => pressed(btn({ type: 'w.watch', i }, esc(x), 'small', `q${i}`), x === watched(w))));
  return `<h1>بعد از «${word}» چی اومد؟</h1><p>${best ? `هر جعبه یعنی یه بار. بیشتر از همه: «${best[0] === END ? 'نقطه' : esc(best[0])}».` : `${nm} تا حالا این کلمه رو ندیده.`} ${fa(total)} جمله خونده.</p>${chips}${w.n < AMOUNTS.length - 1 ? row(btn({ type: 'w.read' }, 'بازم بخون', 'main')) : form('w.own', 40, 'یه جمله‌ی خودت')}`;
}

const MEMS = ['۱ کلمه', '۲ کلمه', '۳ کلمه'];
const HEATS = ['کم', 'معمولی', 'زیاد'];
/** Is the finished sentence word for word in the book? */
export const copied = (w) => {
  const s = w.say.filter((x) => x !== END).join(' ');
  return [...BOOK.map((x) => x.join(' ')), ...w.own].includes(s);
};
export function verdict(w) {
  if (w.heat === 2) return ['قاطی کرد!', 'جرئتِ زیاد یعنی کلمه‌های عجیب رو هم انتخاب می‌کنه. خنده‌داره، ولی به درد نمی‌خوره.'];
  if (copied(w)) return ['این رو حفظ کرده بود!', 'همین جمله توی کتابش هست. چون کتابش خیلی کوچیکه.'];
  if (w.mem === 1) return ['حافظه‌ی ماهی قرمز!', 'فقط کلمه‌ی آخر یادشه، پس وسط راه یادش می‌ره داشت چی می‌گفت.'];
  return ['یه جمله‌ی تازه!', 'این جمله توی کتابش نبود. خودش ساخت، کلمه به کلمه.'];
}
function write(w, nm, stage) {
  const told = stage ? stage.told : w.say.length;
  const done = ended(w) && told >= w.say.length;
  const busy = told < w.say.length;
  const [t, p] = done ? verdict(w)
    : busy ? ['داره می‌نویسه…', 'هر بار فقط یه کلمه. خودش هم نمی‌دونه آخرش چی می‌شه!']
      : told ? ['بعدیش چی باشه؟', 'جعبه‌ی بلندتر، شانس بیشتر. روی یه جعبه بزن، یا بذار خودش تاس بندازه.']
        : [`${nm}، یه قصه بگو!`, 'بین این کلمه‌ها تاس می‌ندازه. جعبه‌ی بلندتر، شانس بیشتر.'];
  const knobs = `<div class="knobs"><span>چند کلمه یادش بمونه؟</span>${row(...MEMS.map((x, i) => pressed(btn({ type: 'w.mem', i: i + 1 }, x, 'small'), w.mem === i + 1)))}<span>جرئت</span>${row(...HEATS.map((x, i) => pressed(btn({ type: 'w.heat', i }, x, 'small'), w.heat === i)))}</div>`;
  return `<h1>${t}</h1><p>${p}</p>${row(...(done ? [btn({ type: 'w.again' }, 'یه قصه‌ی دیگه', 'main')] : busy ? [] : [btn({ type: 'w.next' }, 'کلمه‌ی بعدی', 'main'), btn({ type: 'w.run' }, 'تا آخر بگو')]))}${knobs}`;
}

function piece(w, nm) {
  const text = w.tx || SAMPLE;
  const all = pieces(text, w.glue);
  const last = rules(w.glue).at(-1);
  const max = w.glue >= MAX_GLUE;
  return `<h1>${w.glue ? `${fa(all.length)} تا تیکه` : `${fa(all.length)} تا حرفِ تنها`}</h1><p>${!w.glue ? `${nm} کلمه نمی‌بینه، فقط عدد می‌بینه. هر حرف یه عدد. ولی این‌جوری خیلی زیاد می‌شه!` : max && /^[\x20-\x7e]+$/.test(text) ? `${nm} این زبون رو هیچ‌وقت نخونده. پس فقط حرف‌به‌حرف می‌بینه.` : max ? 'هر تیکه یه عدد داره. به این تیکه‌ها می‌گن <b class="hot">توکن</b>.' : `«${last.a}» و «${last.b}» ${fa(last.times)} بار کنار هم بودن. پس چسبیدن: «${last.a + last.b}».`}</p>${row(...(max ? [btn({ type: 'w.glue', n: 0 }, 'همه رو جدا کن')] : [btn({ type: 'w.glue', n: w.glue + 1 }, 'یه چسب', 'main', 'one'), btn({ type: 'w.glue', n: Math.min(MAX_GLUE, w.glue + 15) }, '۱۵ تا', '', 'ten'), btn({ type: 'w.glue', n: MAX_GLUE }, 'همه', '', 'all')]))}${form('w.text', 36, 'جمله‌ی خودت')}`;
}

function lie(w, nm) {
  if (w.end) return `<h1>باهوشه، ولی حدس می‌زنه</h1><p>کلمه‌ی بعدی رو حدس می‌زنه. بیشتر وقت‌ها درست، گاهی از خودش.</p><div class="mission"><b>مأموریت مخفی</b>${MISSION}</div>`;
  if (w.quiz >= 0) {
    const c = CLAIMS[w.quiz];
    if (w.vote === null) return `<h1>راست یا ساختگی؟</h1><p class="say">«${c.q}»</p>${row(btn({ type: 'w.vote', v: true }, 'راسته', 'main'), btn({ type: 'w.vote', v: false }, 'ساختگیه', 'danger'))}<p class="hint">${fa(w.quiz + 1)} از ${fa(CLAIMS.length)}</p>`;
    return `<h1>${w.vote === TRUTH[w.quiz] ? 'آفرین، درست گفتی!' : 'گولت زد!'}</h1><p>${c.a}</p><p class="hint">${fa(w.hits)} درست از ${fa(w.quiz + 1)}</p>`;
  }
  const chips = row(...PLACES.map((x) => pressed(btn({ type: 'w.ask', text: x }, x, 'small', x), x === w.who)));
  const ask = form('w.ask', 14, 'یه جای دیگه');
  if (!w.who) return `<h1>از ${nm} سؤال بپرس</h1><p>توی کتابش پایتختِ چند تا کشور رو هم خونده. بپرس پایتختِ کجا چیه.</p>${chips}${ask}`;
  const { list, known } = capital(w.who, w.more);
  return `<h1>«${esc(list[0][0])}!»</h1><p>${known ? 'این رو توی کتابش خونده بود، پس درست گفت.' : 'این رو نخونده بود! ولی نگفت «نمی‌دونم». کلمه‌ای رو گفت که معمولاً اون‌جا میاد.'}</p>${chips}${ask}`;
}

const PANELS = { guess, read, write, piece, lie };
export const talkPanel = (state, stage) => PANELS[TALK_SCREENS[state.s]](state.w, esc(nameOf(state.a)), stage);
