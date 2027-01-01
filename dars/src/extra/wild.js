// The creativity round of the duel: a mad question, both write in secret, and
// their father gives stars. There is no right answer. Its state is d.m; pure.
import { fa, esc } from '../util.js';

export const WILD = [
  'یخچالتون هوش مصنوعی داره. نصفه‌شب بازش می‌کنی. بهت چی می‌گه؟',
  'کفشت زبون باز کرده! اولین شکایتش چیه؟',
  'یه دکمه اختراع کن که روی هیچ ریموتی نیست. چی‌کار می‌کنه؟',
  'ربات می‌پرسه: آدم‌ها چرا می‌خندن؟ جوابش رو بده.',
  'یه کار پیدا کن که فقط رباتِ خیلی تنبل بلده.',
];
export const MAX_WILD = 70; // letters in an answer
export const WILD_ROUNDS = 2;

export const initialWild = (i = 0, n = 0) => ({ i, n, x: ['', ''], st: [null, null] });
export const bothWrote = (m) => !!(m.x[0] && m.x[1]);
export const judgedWild = (m) => m.st[0] !== null && m.st[1] !== null;
const tidy = (text) => [...String(text ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/ +/g, ' ').trim()].slice(0, MAX_WILD).join('').trim();
const pair = (list, w, v) => list.map((x, i) => (i === w ? v : x));

/** -> {m, add: points for each} or null when nothing changes. */
export function reduceWild(m, act) {
  const none = [0, 0];
  switch (act.type) {
    case 'd.dream': // the phone always sends w = 0; a window without w is his brother
    case 'd.dream0': // his brother writes for him, when there is no phone
    case 'd.dream1': { // two people on one device
      const w = act.type === 'd.dream' ? (act.w === 0 ? 0 : 1) : +act.type.at(-1);
      const text = tidy(act.text);
      return text && !m.x[w] ? { m: { ...m, x: pair(m.x, w, text) }, add: none } : null;
    }
    case 'd.judge': {
      if (!bothWrote(m) || ![0, 1].includes(act.w) || ![1, 2, 3].includes(act.i) || m.st[act.w] === act.i) return null;
      return { m: { ...m, st: pair(m.st, act.w, act.i) }, add: pair(none, act.w, act.i - (m.st[act.w] ?? 0)) };
    }
    case 'd.swap': // another question, as long as nobody has written
      return m.x[0] || m.x[1] ? null : { m: initialWild((m.i + 1) % WILD.length, m.n), add: none };
    case 'd.wild': // one more round
      return judgedWild(m) && m.n + 1 < WILD_ROUNDS ? { m: initialWild((m.i + 1) % WILD.length, m.n + 1), add: none } : null;
    default:
      return null;
  }
}
export const WILD_GUEST = ['d.dream'];

// ---- words in the show ----
const NAMES = ['یاسین', 'داداش'];
const json = (x) => esc(JSON.stringify(x));
const marks = (m, w, kind) => `<div class="row">${[1, 2, 3].map((i) => `<button class="${kind}" data-p="d.judge-${w}${i}" aria-label="${fa(i)} ستاره برای ${NAMES[w]}" aria-pressed="${m.st[w] === i}" data-act='${json({ type: 'd.judge', w, i })}'>${'★'.repeat(i)}</button>`).join('')}</div>`;
const writer = (type, label, holder = 'هر چی عجیب‌تر، بهتر!') => `<form class="ask" data-send="${type}"><input name="q" maxlength="${MAX_WILD}" autocomplete="off" aria-label="${label}" placeholder="${holder}"><button class="btn main">بفرست</button></form>`;

export function wildPanel(d, s, role) {
  const { m } = d;
  const mine = role === 'phone' || role === 'solo' ? 0 : 1;
  const lead = role !== 'phone';
  if (!bothWrote(m)) {
    const alone = role === 'solo' && m.x[0];
    const wrote = m.x[mine] && !alone;
    return `<h1>دوئلِ خیال</h1><p class="say">${WILD[m.i]}</p>` +
      (wrote ? `<p class="hot">فرستادی! حالا ${mine ? 'یاسین' : 'داداش'} داره می‌نویسه…</p>`
        : alone ? `<p class="hint">حالا یکی دیگه بنویسه. جوابِ تو رو نمی‌بینه.</p>${writer('d.dream1', 'جوابِ نفرِ دوم')}`
          : `<p class="hint">${m.x[1 - mine] ? 'اون یکی نوشت! نوبتِ توئه.' : 'یواشکی بنویس. جوابِ درست نداریم، بابا به خیالت ستاره می‌ده.'}</p>${writer('d.dream', 'جوابِ تو')}`);
  }
  const box = (w) => `<p class="say"><b class="hot">${NAMES[w]}:</b> ${esc(m.x[w])}</p>${lead ? marks(m, w, 'btn small') : m.st[w] ? `<p class="stars">${'★'.repeat(m.st[w])}</p>` : ''}`;
  return `<h1>${judgedWild(m) ? (m.st[0] === m.st[1] ? 'هر دو خیال‌باز!' : `${NAMES[m.st[0] > m.st[1] ? 0 : 1]} عجیب‌تر بود!`) : 'بابا، چند تا ستاره؟'}</h1>${box(0)}${box(1)}`;
}

/** What is on the board of the ring. */
export const wildBoard = (m) => (bothWrote(m) ? { rows: m.x.map((t, w) => ({ t, st: m.st[w] })) } : { ask: WILD[m.i] });

// ---- the teacher window ----
const act = (action, text, kind = '') => `<button class="${kind}" data-act='${json(action)}'>${text}</button>`;
const wildMore = (d) => (judgedWild(d.m) && d.m.n + 1 < WILD_ROUNDS ? act({ type: 'd.wild' }, 'یه دورِ دیگه') : '');
export function wildControls(d) {
  const { m } = d;
  const field = (type, label) => `<form data-send="${type}"><input name="v" maxlength="${MAX_WILD}" autocomplete="off" aria-label="${label}" placeholder="${label}"><button>بفرست</button></form>`;
  if (!bothWrote(m)) {
    return (m.x[1] ? '<p class="answer">مالِ تو رسید. منتظرِ یاسین.</p>' : field('d.dream', 'جوابِ من')) +
      (m.x[0] ? '<p class="answer">یاسین نوشت!</p>' : `<details class="peek"><summary>یاسین گوشی نداره؟ این‌جا براش بنویس</summary>${field('d.dream0', 'جوابِ یاسین')}</details>`) +
      (m.x[0] || m.x[1] ? '' : act({ type: 'd.swap' }, 'یه سؤالِ دیگه'));
  }
  const side = (w) => `<div class="set"><b>${w ? 'من' : 'یاسین'}</b>${[1, 2, 3].map((i) => act({ type: 'd.judge', w, i }, '★'.repeat(i), m.st[w] === i ? 'known' : '')).join('')}</div>`;
  return side(0) + side(1) + wildMore(d);
}

export function wildBeat(d, go) {
  const { m } = d;
  if (!bothWrote(m)) return {
    title: 'دوئلِ خیال',
    say: [...(m.n ? ['یه دورِ دیگه!'] : ['تا این‌جا جوابِ درست داشتیم. حالا یه راند که هیچ جوابِ درستی نداره!']), `«${WILD[m.i]}»`, 'هر دو یواشکی می‌نویسیم. بابا بعدش به هر کدوم از یک تا سه ستاره می‌ده.', '> تو هم واقعاً بنویس، پایینِ نمایش. جواب‌ها وقتی هر دو رسید با هم رو می‌شن.'],
    hear: [['هیچی به ذهنم نمی‌رسه', 'اولین چیزی که میاد رو بنویس، حتی اگه مسخره‌ست. مخصوصاً اگه مسخره‌ست!']],
    next: null,
  };
  if (!judgedWild(m)) return { title: 'بابا داوری می‌کنه', say: ['بابا، لطفاً با صدای گوینده‌ی خبر بخونید!', `یاسین: «${esc(m.x[0])}»`, `من: «${esc(m.x[1])}»`, '> ستاره‌ی هر کدوم رو پایینِ نمایش بزن. هر ستاره یه امتیازه.'], next: null };
  const end = ['یه چیز رو دیدی؟ هوش مصنوعی از جمله‌های آشنا جواب می‌سازه. این خیالِ عجیب از توی سرِ خودت اومد.', 'اگه خواستی، بعداً همین سؤال رو از یه چت‌بات هم بپرسیم و ببینیم کی بامزه‌تره.'];
  return { title: 'خیالِ کی برد؟', say: [...end, ...(m.n + 1 < WILD_ROUNDS ? ['> هنوز حال دارید؟ کنارِ نمایش «یه دورِ دیگه» هست.'] : [])], next: go };
}
export const WILD_NOTE = { name: 'دوئلِ خیال', min: 5, goal: 'یاسین ببینه خیالِ خودش ارزش داره، نه فقط جوابِ درست.', ask: [['هوش مصنوعی هم خلاقه؟', 'می‌تونه چیزِ تازه از تیکه‌های آشنا بسازه. ولی اینکه کدومش برای ما بامزه یا قشنگه رو آدم‌ها می‌گن.']], family: 'بقیه هم جوابِ خودشون رو بلند بگن. ستاره با بابا.' };
