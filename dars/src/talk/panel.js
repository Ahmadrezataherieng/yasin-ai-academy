// The words beside the radio studio, for every state of "the robot that talks".
import { MAX_PIECE, RIDDLES, TALK_SCREENS, TRAPS, full, liked, missing, wanted } from './state.js';
import { COLS, GO, GO_TEXT, LINES, bookOf, chances, inBook, possible, sentence } from './mind.js';
import { SENTENCES, judge, odd, repaired } from './sense.js';
import { nameOf } from '../ai/state.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.v ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.filter(Boolean).join('')}</div>`;
const go = (name) => ({ type: 'go', s: TALK_SCREENS.indexOf(name) });

/** The sentences without an end. */
export const ENDS = [
  { start: 'یکی بود، یکی', ends: ['نبود!'] },
  { start: 'بابا در یخچال رو باز کرد و دید', ends: ['پنیر', 'هیچی', 'یه پنگوئن', 'یاسین!'] },
];
export const ASKS = ['کی؟', 'رفت توی کجا؟', 'و چیکار کرد؟'];
const HINTS = ['مثلاً: مامان', 'مثلاً: بازار', 'مثلاً: سبزی خرید'];

function guess(w) {
  if (!w.open) return `<h1>بقیه‌ش رو بگو!</h1><p>${w.k ? 'هر کی هر چی به ذهنش رسید، داد بزنه!' : 'هر کی زودتر بگه، برنده‌ست.'}</p>${row(btn({ type: 'w.open' }, 'نشون بده', 'main'))}`;
  if (w.k < RIDDLES - 1) return `<h1>نبود!</h1><p>مغزت کلمه‌ی بعدی رو از قبل آماده داشت.</p>${row(btn({ type: 'w.open' }, 'یکی دیگه', 'main'))}`;
  return `<h1>حدسِ کلمه‌ی بعدی</h1><p>ChatGPT هم همین بازی رو می‌کنه. یه کلمه حدس می‌زنه، بعد کلمه‌ی بعدی، بعد کلمه‌ی بعدی.</p><p class="hint">الان یه ربات می‌سازیم که همین کار رو می‌کنه. با صدای خودت!</p>`;
}

function book(w, nm) {
  const i = w.bk.length;
  if (full(w)) {
    const { all } = possible(w);
    return `<h1>کتابِ ${nm} تموم شد</h1><p>تو ${fa(LINES)} تا جمله نوشتی. ولی از این تیکه‌ها ${fa(all)} تا جمله درمیاد! همه‌ش هم جور درنمیاد.</p><p class="hint">به هر تیکه می‌گن <b class="hot">توکن</b>. ربات هر کدوم رو با شماره‌ش می‌شناسه.</p>${row(btn({ type: 'w.undo' }, 'آخری رو عوض کن', 'small'))}`;
  }
  const col = i % COLS;
  const line = w.bk.slice(i - col);
  const so = [line[0] && esc(line[0]), col > 0 && GO_TEXT, line[1] && esc(line[1]), col > 1 && 'و'].filter(Boolean).join(' ');
  return `<b class="no">جمله‌ی ${fa(Math.floor(i / COLS) + 1)} از ${fa(LINES)}</b><h1>${so ? `${so} …` : ASKS[0]}</h1><p>${so ? ASKS[col] : 'یه جمله‌ی معمولی بنویس، مثلِ زندگیِ واقعی. عجیب‌هاش با ربات!'}</p>
    <form class="ask" data-send="w.put"><input name="q" maxlength="${MAX_PIECE}" autocomplete="off" aria-label="${ASKS[col]}" placeholder="${HINTS[col]}"><button class="btn main">بنویس</button></form>${row(btn({ type: 'w.ready' }, 'یکی تو بگو', 'small'), i > 0 && btn({ type: 'w.undo' }, 'قبلی رو عوض کن', 'small'))}`;
}

export const pieceText = (w, i) => (i === GO ? GO_TEXT : i % COLS === 2 ? `و ${bookOf(w)[i]}` : bookOf(w)[i]);
function voice(w, nm, mouth) {
  const all = wanted(w).length;
  const left = missing(w).length;
  const bar = `<p class="hint">${fa(all - left)} تیکه از ${fa(all)}</p>`;
  if (mouth?.phase === 'on' && mouth.slot >= 0) return `<b class="no">بلند بگو:</b><p class="quote big">«${esc(pieceText(w, mouth.slot))}»</p><button class="mic on" data-mic data-p="mic"><i></i>صبر کن</button><p class="hint">گفتی؟ خودش می‌ره بعدی.</p>${bar}`;
  if (mouth?.phase) return `<h1>میکروفون…</h1><p>اگه گوشی پرسید، بزن «اجازه بده».</p>`;
  if (w.rec >= 0) return `<b class="no">یاسین داره می‌گه:</b><p class="quote big">«${esc(pieceText(w, w.rec))}»</p><p class="hint">هیس! همه ساکت.</p>${bar}`;
  const error = mouth?.error ? `<p class="miss">${mouth.error}</p>` : '';
  if (!left) return `<h1>${nm} صدای تو رو داره!</h1><p>${fa(all)} تیکه صدا. هر کدوم رو فقط یه بار گفتی.</p>${row(w.gift && btn(go('talk'), 'حالا حرف بزن!', 'main', 'go'), btn({ type: 'w.mute' }, 'از اول ضبط کن', 'small'))}`;
  return `<h1>${left < all ? 'ادامه بدیم؟' : 'صدات رو بده به ربات'}</h1><p>هر تیکه میاد، بلند بخونش. بعدی خودش میاد.</p><button class="mic" data-mic data-p="mic"><i></i>${left < all ? 'ادامه' : 'ضبط کن'}</button>${error}${bar}${w.gift ? row(btn(go('talk'), 'بی‌خیال، بوق بزنه', 'small', 'go')) : ''}`;
}

const hasVoice = (w) => w.vo.some(Boolean);
function talk(w, nm, stage) {
  const told = stage ? stage.told : w.say.length;
  const busy = told < w.say.length;
  const extra = w.gift ? row(!hasVoice(w) && btn(go('voice'), 'صدای خودم رو بهش بدم', 'small', 'go'), '<button class="btn small" data-own="talk">رباتِ خودم رو بسازم</button>', w.ok === false && btn(go('sense'), 'یه رباتِ باهوش‌تر چی می‌گه؟', 'small', 'sense')) : '';
  if (busy) return `<h1>${esc(sentence(w, w.say.slice(0, told + 1)))}</h1><p>تیکه به تیکه. خودش هم نمی‌دونه آخرش چی می‌شه!</p>`;
  if (w.say.length === COLS) {
    const old = inBook(w, w.say);
    const like = liked(w);
    if (!old && w.ok === null) return `<h1>این حرف جور درمیاد؟</h1><p class="say">«${esc(sentence(w, w.say))}»</p>${row(btn({ type: 'w.sure', v: false }, 'نه، عجیبه!', 'main'), btn({ type: 'w.sure', v: true }, 'آره، می‌شه'))}<p class="hint">این رو هیچ‌کس ننوشته. ربات تیکه‌ها رو چسبونده، خودش نمی‌دونه یعنی چی.</p>${extra}`;
    return `<h1>${old ? 'این رو تو نوشته بودی!' : w.ok ? 'شانسی جور دراومد!' : 'مچش رو گرفتی!'}</h1><p class="say">«${esc(sentence(w, w.say))}»</p>${row(btn({ type: 'w.run' }, 'یکی دیگه', 'main'), like ? '' : btn({ type: 'w.like' }, 'خوشم اومد!'))}<p class="hint">${like ? 'جایزه گرفت! خط‌هاش کلفت‌تر شد، پس بیشتر از این‌ها می‌گه.' : old ? 'شانسی، عینِ کتابت دراومد.' : w.ok ? 'خودش نفهمیده. فقط تاس انداخته و این بار خوب افتاده.' : 'این رباتِ ساده فقط می‌شمره. اصلاً به بقیه‌ی جمله نگاه نمی‌کنه!'}</p>${extra}`;
  }
  const { length } = w.say;
  const best = chances(w, length);
  return `<h1>${length ? `${esc(sentence(w, w.say))} …` : `${nm}، یه چیزی بگو!`}</h1><p>${best[0].n > best.at(-1).n ? 'درصدِ بیشتر، شانسِ بیشتر.' : 'شانسِ همه یکیه.'} بذار تاس بندازه، یا خودت روی یه تیکه بزن.</p>${row(btn({ type: 'w.next' }, 'تیکه‌ی بعدی', 'main'), btn({ type: 'w.run' }, 'تا آخر بگو'))}${extra}`;
}

/** Why the smarter robot says so. */
export function reason({ kind, who, where, did, bars, mine }) {
  const best = bars.find(([, , here]) => !here)?.[0];
  if (kind === 'place') return `«${did}» رو بیشتر با «${best}» خونده. با «${where}» حتی یه بار هم نه!`;
  if (kind === 'thing') return `هیچ‌کس نمی‌ره توی «${where}»!${best ? ` «${did}» رو بیشتر با «${best}» خونده.` : ''}`;
  if (kind === 'animal') return `«${who}» حیوونه. «${did}» رو فقط برای آدم‌ها خونده.`;
  if (kind === 'fits') return mine ? 'این رو توی کتابِ خودت خونده.' : bars.length ? `«${did}» و «${where}» رو با هم خونده.` : `«${did}» همه‌جا می‌شه.`;
  return 'این تیکه‌ها رو با هم نخونده. نمی‌دونه، پس الکی هم نمی‌گه. تو بهتر می‌دونی!';
}
function sense(w) {
  const text = esc(sentence(w, w.odd));
  const back = w.gift ? row(btn(go('talk'), 'برگرد پیشِ رباتم', 'small', 'go')) : '';
  if (w.tap < 0) return `<h1>کدوم تیکه نمی‌خوره؟</h1><p class="say">«${text}»</p>${row(...w.odd.map((i, c) => btn({ type: 'w.tap', i: c }, esc(bookOf(w)[i]))))}<p class="hint">اول تو بگو. بعد از یه رباتِ باهوش‌تر می‌پرسیم.</p>${back}`;
  const says = judge(w, w.odd);
  const bad = odd(says);
  return `<h1>${bad ? 'این یکی فهمید!' : says.kind === 'new' ? 'این رو بلد نیست!' : 'به نظرش جور درمیاد'}</h1><p>${esc(reason(says))}</p>${says.fix ? `<p class="say">«${esc(repaired(says))}»</p>` : ''}${row(btn({ type: 'w.other' }, 'یکی دیگه', 'main'))}<p class="hint">رباتِ باهوش‌تر ${fa(SENTENCES)} تا جمله خونده و کلِ جمله رو می‌بینه.</p>${back}`;
}

function fake(w, nm, stage, mouth, role) {
  const who = esc(bookOf(w)[0]);
  const quiet = stage && stage.told < (w.trap ? 3 : w.say.length);
  if (w.end) {
    const rules = '<div class="mission"><b>رمزِ خانوادگی</b>یه کلمه‌ی عجیب که فقط خونه‌ی ما بلده. هر کی با صدای یکی از ما زنگ زد و چیزِ عجیب خواست، اول رمز رو بپرس!</div>';
    return `<h1>${w.safe ? 'رمز رو داریم!' : 'صدا هم ساختگی می‌شه'}</h1>${rules}${w.safe ? '<p class="hint">این‌جا ننویسیدش، بلند هم نگید. درِ گوشی!</p>' : row(btn({ type: 'w.safe' }, 'رمز رو انتخاب کردیم', 'main'))}`;
  }
  const mine = role === 'phone' || role === 'solo';
  if (w.trap) {
    const { v, a } = w.trap;
    if (a === null) return `<h1>${quiet ? 'گوش کن…' : 'خودش نوشته یا ربات ساخته؟'}</h1><p class="say">«${esc(sentence(w, w.trap.s))}»</p>${quiet ? '' : row(btn({ type: 'w.vote', v: true }, 'یاسین نوشته', 'main'), btn({ type: 'w.vote', v: false }, 'ربات ساخته', 'danger'))}<p class="hint">${mine ? `یاسین، لو نده! این یکی ${v ? 'واقعیه' : 'ساختگیه'}.` : 'یاسین جواب رو می‌دونه. داداش و بابا حدس می‌زنن.'}</p>`;
    const won = a !== v;
    return `<h1>${won ? 'گول خوردن!' : 'مچت رو گرفتن!'}</h1><p>${v ? 'این رو خودِ یاسین نوشته بود.' : 'صدا، صدای یاسین بود. جمله، کارِ ربات.'}</p>${w.tn < TRAPS ? `<p class="hint">یاسین، تله‌ی بعدی:</p>${trap()}` : `<p class="hint">${fa(w.fool)} بار از ${fa(TRAPS)} بار گولشون زدی.</p>`}`;
  }
  if (!w.ask) return `<h1>دیروز ${who} کجا بود؟</h1><p>از ${nm} بپرسیم. ببینیم می‌گه «نمی‌دونم»؟</p>${row(btn({ type: 'w.ask' }, 'بپرس', 'main'))}`;
  if (quiet) return `<h1>${nm} جواب می‌ده…</h1><p>خیلی هم مطمئنه!</p>`;
  return `<h1>از خودش درآورد!</h1><p>«${esc(sentence(w, w.say))}» ربات خبر نداره دیروز چی شده. فقط تیکه‌ی بعدی رو گفته.</p><p class="hint">یاسین، حالا برای داداشت تله بذار:</p>${trap()}`;
}
const trap = () => row(btn({ type: 'w.trap', v: true }, 'جمله‌ی واقعی', 'main'), btn({ type: 'w.trap', v: false }, 'جمله‌ی ساختگی', 'danger'));

function gift(w, nm) {
  return `<h1>رادیو ${nm}</h1><p>رباتِ ساده، حرف‌های عجیبش رو می‌گه${hasVoice(w) ? '، با صدای یاسین' : ''}.</p>${row(btn({ type: 'w.film' }, 'برنامه رو پخش کن', 'main'), '<button class="btn" data-save data-p="save">ضبطش کن و نگه دار</button>')}<div class="row"><button class="btn" data-radio data-p="radio">لینکِ رباتم</button></div><p class="hint">توی لینک صدات نیست، فقط جمله‌هات. هر کی بازش کنه، صدای خودش رو بهش می‌ده.</p>`;
}

const PANELS = { guess, book, voice, talk, sense, fake, gift };
export function talkPanel(state, stage, mouth, role) {
  const nm = esc(nameOf(state.a));
  const { w } = state;
  const name = TALK_SCREENS[state.s];
  if (name === 'voice') return voice(w, nm, mouth);
  return name === 'fake' ? fake(w, nm, stage, mouth, role) : PANELS[name](w, nm, stage);
}
