// "Inside its head": one neuron with weights, how it learns, what it cannot do, and two layers that can.
import { act, btn, row, words, hint, whole, press, go, lesson, miss, fa } from './kit.js';
import { INK, GOLD, GREEN, RED, BLUE, GREY, WHITE, PURPLE } from './pen.js';

const IN = [['مشق تمومه', '📚'], ['هوا خوبه', '☀️'], ['دوستم میاد', '🙋']];
const T = 4; // from this sum on it says yes
export const sumOf = (w, on) => w.reduce((s, x, i) => s + (on[i] ? x : 0), 0);
/** The wish: homework first, and then sun or a friend. */
export const wish = (on) => !!(on[0] && (on[1] || on[2]));
export const ROWS = [[1, 1, 0], [1, 0, 1], [1, 1, 1], [1, 0, 0], [0, 1, 1]];
export const right = (w, rows = ROWS) => rows.filter((on) => (sumOf(w, on) >= T) === wish(on)).length;

function neuron(g, w, on, t, { limit = T, names = IN, hit = true} = {}) {
  const s = sumOf(w, on), yes = s >= limit, n = names.length;
  names.forEach(([name, art], i) => {
    const y = 18 + i * (64 / Math.max(1, n - 1)), lit = !!on[i], x = 96;
    g.line([[x - 9, y], [45, 50]], lit ? (w[i] < 0 ? RED : GOLD) : '#b9c6dd', 0.8 + Math.abs(g.ease(`w${i}`, w[i])) * 1.3);
    if (lit) for (let k = 0; k < 2; k++) { const p = (t * 0.7 + k / 2) % 1; g.dot(x - 9 + (54 - x) * p, y + (50 - y) * p, 1.3, WHITE, INK, 0.3); }
    g.dot(x, y, 10, lit ? '#ffe9a3' : WHITE, lit ? GOLD : '#b9c6dd', 1.3); g.emoji(art, x, y - 1, 10);
    g.text(name, x, y + 13.5, 4.6);
    g.dot(70, y + (50 - y) * 0.36, 5, WHITE, INK, 0.7); g.text(w[i] < 0 ? `-${fa(-w[i])}` : w[i], 70, y + (50 - y) * 0.36, 5.6, w[i] < 0 ? RED : INK, { dir: 'ltr' });
    if (hit) g.hit(x - 13, y - 12, 26, 28, act('flip', { i }));
  });
  g.dot(38, 50, 13, yes ? GREEN : WHITE, INK, 1); g.text(s < 0 ? `-${fa(-s)}` : s, 38, 50, 11, yes ? WHITE : INK, { dir: 'ltr' }); g.text(`لازم: ${fa(limit)}`, 38, 69, 5);
  g.line([[24, 50], [19, 50]], yes ? GREEN : '#b9c6dd', 2); g.title(yes ? 'آره!' : 'نه', 9.5, 50, 9, yes ? GREEN : GREY);
}
const flip = (n) => ({ flip: (l, { i }) => (whole(i, 0, n - 1) ? { ...l, on: l.on.map((x, k) => (k === i ? 1 - x : x)), k: (l.k ?? 0) + 1 } : l) });

const vote = {
  id: 'vote', start: () => ({ on: [0, 0, 0], k: 0 }), on: flip(3),
  panel: (l) => { const s = sumOf([3, 1, 1], l.on); return words('بریم پارک؟', 'هر دلیلی که روشن کنی، عددش می‌ره توی دایره. جمعش به ۴ برسه، جواب می‌شه آره.') + (l.k ? hint(s >= 4 ? `${fa(s)} شد. بریم!` : l.on[0] ? 'مشق تمومه، ولی هنوز یکی کمه.' : `فقط ${fa(s)}. بدونِ مشق نمی‌شه!`) : hint('بزن روی دایره‌های کنار.')); },
  beat: (l) => (l.k < 3 ? { title: 'یه سلولِ تصمیم', say: ['تو هم قبل از بیرون رفتن همین حساب رو می‌کنی: چند تا دلیل، که بعضیاشون مهم‌ترن.', 'به این دایره می‌گن نورون، و به عددِ روی سیم می‌گن وزن. وزنِ بیشتر، سیمِ کلفت‌تر.', '> بذار همه‌ی حالت‌ها رو امتحان کنه.'], next: press(...(!l.on[0] ? ['مشق رو روشن کن', 'flip', { i: 0 }] : !l.on[1] ? ['هوای خوب رو روشن کن', 'flip', { i: 1 }] : ['دوست رو روشن یا خاموش کن', 'flip', { i: 2 }])) } : { title: 'وزن یعنی اهمیت', say: ['مشق وزنش ۳ـه، بقیه ۱. پس کی رئیسه؟', 'وزن‌ها رو کی تعیین کرده؟ این بار من. حالا نوبتِ توئه.'], next: go('weigh', 'خودم وزن می‌دم') }),
  note: { name: 'بریم پارک؟', min: 3, goal: 'نورون و وزن رو با یه تصمیمِ آشنا بفهمه.', ask: [['مغزِ من هم همینه؟', 'ایده‌ش از مغز اومده، ولی خیلی ساده‌تره. سلولِ مغز یه موجودِ زنده‌ست، این فقط جمع و ضربه.']] },
  draw: (g, l, t) => neuron(g, [3, 1, 1], l.on, t),
};

const weigh = {
  id: 'weigh', start: () => ({ w: [1, 1, 1] }),
  on: { add: (l, { i, d }) => (whole(i, 0, 2) && Math.abs(d) === 1 && whole(l.w[i] + d, 0, 5) ? { w: l.w.map((x, k) => (k === i ? x + d : x)) } : l) },
  good: (l) => right(l.w) === 5, answer: () => 'مشق ۳، بقیه ۱ یا ۲ (جمعِ دو تای آخر کمتر از ۴)',
  panel: (l) => (right(l.w) === 5 ? words('قانونِ خودت!', 'هر پنج تا درست شد. نورون حالا دقیقاً مثلِ تو تصمیم می‌گیره، و تو فقط سه تا عدد عوض کردی.') : words('پیچ‌ها رو بچرخون', 'قانون: اول مشق، بعد هوای خوب یا دوست. وزن‌ها رو کم و زیاد کن تا هر پنج ردیف سبز بشه.') + hint(`${fa(right(l.w))} تا از ۵ درسته.`)),
  beat: (l) => (right(l.w) === 5 ? { title: 'تنظیم شد', say: ['کلِ دانشِ این نورون همین سه تا عدده. هیچ‌جا ننوشته «اول مشق».', 'تو با دست چرخوندی. حالا ببین خودش چجوری می‌چرخونه.'], next: go('train', 'خودش یاد بگیره') } : { title: 'تو مهندسی', say: ['کدوم ردیف قرمزه؟ جمعش زیاد شده یا کم؟', 'پس وزنِ کی رو عوض کنیم؟'], next: press('یه کمک کوچیک', 'add', l.w[0] < 3 ? { i: 0, d: 1 } : l.w[1] + l.w[2] > 3 ? { i: l.w[1] > l.w[2] ? 1 : 2, d: -1 } : l.w[0] > 3 ? { i: 0, d: -1 } : { i: l.w[1] < 1 ? 1 : 2, d: 1 }) }),
  note: { name: 'پیچ‌های وزن', min: 5, goal: 'با دستِ خودش وزن‌ها رو تنظیم کنه تا نورون قانونش رو یاد بگیره.', ask: [['فقط یه جواب داره؟', 'نه، چند جور می‌شه. شبکه‌های بزرگ هم همین‌جورن: یه عالمه جوابِ خوب.']] },
  draw(g, l) {
    IN.forEach(([name, art], i) => {
      const x = 82 - i * 39;
      g.card(x, 2, 36, 37); g.emoji(art, x + 30, 10, 8); g.text(name, x + 13, 10, 4.1, INK, { max: 22 });
      g.title(l.w[i], x + 18, 27, 13, BLUE);
      g.dot(x + 30, 28, 5.2, GREEN); g.text('+', x + 30, 27.6, 8, WHITE); g.dot(x + 6, 28, 5.2, RED); g.text('−', x + 6, 27.6, 8, WHITE);
      g.hit(x + 18, 17, 18, 22, act('add', { i, d: 1 })); g.hit(x, 17, 18, 22, act('add', { i, d: -1 }));
    });
    ROWS.forEach((on, r) => {
      const y = 49 + r * 10.4, s = sumOf(l.w, on), ok = (s >= T) === wish(on);
      g.card(6, y - 4.4, 108, 8.8, ok ? GREEN : RED);
      on.forEach((v, i) => { g.c.globalAlpha = v ? 1 : 0.15; g.emoji(IN[i][1], 106 - i * 11, y, 7); g.c.globalAlpha = 1; });
      g.text(`باید: ${wish(on) ? 'آره' : 'نه'}`, 63, y, 5); g.text(`جمع ${fa(s)}: ${s >= T ? 'آره' : 'نه'}`, 34, y, 5); g.text(ok ? '✓' : '✗', 12, y, 7, ok ? GREEN : RED);
    });
  },
};

// ---- it turns the screws itself ----
const ORDER = [4, 0, 3, 1, 2];
/** One example: wrong "no" -> every lit wire gets a little thicker, wrong "yes" -> thinner. */
export function lessonStep({ w, k }) {
  const on = ROWS[ORDER[k % 5]], yes = sumOf(w, on) >= T, d = yes === wish(on) ? 0 : yes ? -1 : 1;
  return { w: w.map((x, i) => x + (on[i] ? d : 0)), k: k + 1, d, on };
}
const train = {
  id: 'train', start: () => ({ w: [0, 3, 3], k: 0, d: 0, on: [0, 0, 0], past: [right([0, 3, 3])] }),
  on: { step: (l, { n = 1 }) => { if (!whole(n, 1, 5)) return l; let x = l; for (let i = 0; i < n && x.k < 40; i++) { const y = lessonStep(x); x = { ...y, past: [...x.past, right(y.w)].slice(-24) }; } return x; } },
  good: (l) => right(l.w) === 5,
  panel: (l) => (right(l.w) === 5 ? words('خودش پیداش کرد!', `وزن‌هاش شد ${l.w.map((x) => fa(x)).join('، ')}. هیچ‌کس بهش نگفت. فقط بعد از هر اشتباه، یه ذره چرخوند.`) : words('حالا خودش', l.k ? (l.d ? (l.d > 0 ? 'اشتباه گفت «نه». پس سیم‌های روشن یه ذره <b>کلفت‌تر</b> شدن.' : 'اشتباه گفت «آره». پس سیم‌های روشن یه ذره <b>نازک‌تر</b> شدن.') : 'درست گفت! پس هیچی عوض نشد.') : 'وزن‌هاش الکیه و بیشترِ جواب‌هاش غلط. یه نمونه نشونش بده.') + row(btn(act('step'), 'یه نمونه', 'main'), btn(act('step', { n: 5, v: 5 }), 'پنج تا نمونه'))),
  beat: (l) => (right(l.w) === 5 ? { title: 'یادگیری همینه', say: ['اشتباه کن، یه ذره بچرخون، دوباره. کلِ رازش همینه!', 'توی شبکه‌های بزرگ هم اشتباه رو از آخر به اول می‌فرستن تا هر وزن بفهمه چقدر تقصیرِ اون بوده.'], next: go('stairs', 'یه معما که بلد نیست') } : { title: 'اشتباه کن، بچرخون', say: [l.k ? 'سیم‌ها رو نگاه کن. کدوم عوض شد؟' : 'این نورون هیچی بلد نیست. یکی‌یکی بهش نمونه نشون بده.'], next: press('یه نمونه', 'step') }),
  note: { name: 'خودش می‌چرخونه', min: 4, goal: 'ببینه یادگیری یعنی عوض شدنِ وزن‌ها بعد از اشتباه.', ask: [['این همون Backpropagation ـه؟', 'پدربزرگشه. با یه نورون لازم نیست اشتباه رو عقب بفرستی. با چند لایه لازمه، و اسمِ اون می‌شه Backpropagation.']] },
  draw(g, l, t) {
    neuron(g, l.w, l.on, t, { hit: false });
    if (l.k) { const ok = l.d === 0; g.bubble(26, 21, 46, 12, ok ? 'درست بود!' : 'اشتباه بود!', { color: ok ? GREEN : RED }); }
    g.text('درست از ۵', 20, 79, 4.2, GREY); l.past.forEach((r, i) => g.box(4 + i * 1.9, 97 - r * 2.6, 1.5, Math.max(0.5, r * 2.6), r === 5 ? GREEN : GOLD, 0.4));
  },
};

// ---- two switches, one lamp on the stairs ----
const PAIRS = [[0, 0], [1, 0], [0, 1], [1, 1]];
const light = (a) => a[0] !== a[1];
export const stairsRight = (w, t) => PAIRS.filter((a) => (sumOf(w, a) >= t) === light(a)).length;
const SW = [['کلیدِ پایین', '🔘'], ['کلیدِ بالا', '🔘']];
const stairs = {
  id: 'stairs', start: () => ({ w: [1, 1], t: 1, k: 0 }),
  on: { add: (l, { i, d }) => (whole(i, 0, 1) && Math.abs(d) === 1 && whole(l.w[i] + d, -3, 3) ? { ...l, w: l.w.map((x, j) => (j === i ? x + d : x)), k: l.k + 1 } : l), limit: (l, { d }) => (Math.abs(d) === 1 && whole(l.t + d, 1, 4) ? { ...l, t: l.t + d, k: l.k + 1 } : l) },
  panel: (l) => words('چراغِ راه‌پله', 'دو تا کلید، یه چراغ. هر کدوم رو بزنی چراغ عوض می‌شه. پس فقط وقتی روشنه که <b>یکی</b> از کلیدها زده شده باشه، نه هر دو!') + hint(`${fa(stairsRight(l.w, l.t))} تا از ۴ درسته.`) + (l.k > 5 ? miss('گیر کردی؟ تقصیرِ تو نیست. با یه نورون اصلاً نمی‌شه!') : ''),
  beat: (l) => (l.k > 5 ? { title: 'غیرممکن!', say: ['سه تا از چهار تا، بیشتر نمی‌شه. این معما سالِ ۱۹۶۹ معروف شد و خیلی‌ها از شبکه‌های عصبی ناامید شدن.', 'می‌دونی چجوری حلش می‌کنن؟ یه نورونِ دیگه میارن کمک!'], next: go('layers', 'با کمکِ رفیق‌هاش') } : { title: 'معمای راه‌پله', say: ['توی خونه‌تون یا خونه‌ی یه آشنا چراغِ راه‌پله هست که از پایین و بالا روشن بشه؟', 'همون رو یادِ یه نورون بده. عددها رو عوض کن تا هر چهار تا سبز بشه.', '> نمی‌شه! ولی نگو. بذار خودش گیر کنه.'], next: press('یه وزن رو عوض کن', 'add', { i: 0, d: l.w[0] > 1 ? -1 : 1 }) }),
  note: { name: 'چراغِ راه‌پله', min: 4, goal: 'به دیوارِ یه نورونِ تنها بخوره.', ask: [['واقعاً هیچ راهی نیست؟', 'هیچ. هر دو کلید جدا باید جمع رو زیاد کنن، ولی با هم باید کم بشه. با یه جمعِ ساده نمی‌شه. اسمِ این معما XOR ـه.']] },
  draw(g, l) {
    [['کلیدِ پایین', l.w[0], (d) => act('add', { i: 0, d })], ['کلیدِ بالا', l.w[1], (d) => act('add', { i: 1, d })], ['لازم', l.t, (d) => act('limit', { d })]].forEach(([name, v, a], i) => {
      const x = 82 - i * 39; g.card(x, 2, 36, 34, i === 2 ? PURPLE : null); g.text(name, x + 18, 9, 5); g.title(v < 0 ? `-${fa(-v)}` : v, x + 18, 24, 12, v < 0 ? RED : BLUE);
      g.dot(x + 30, 25, 5.2, GREEN); g.text('+', x + 30, 24.6, 8, WHITE); g.dot(x + 6, 25, 5.2, RED); g.text('−', x + 6, 24.6, 8, WHITE);
      g.hit(x + 18, 13, 18, 23, a(1)); g.hit(x, 13, 18, 23, a(-1));
    });
    PAIRS.forEach((a, r) => {
      const y = 47 + r * 13, s = sumOf(l.w, a), yes = s >= l.t, ok = yes === light(a);
      g.card(6, y - 5.5, 108, 11, ok ? GREEN : RED); a.forEach((v, i) => lever(g, 103 - i * 14, y, v));
      g.text('باید:', 76, y, 5); g.emoji(light(a) ? '💡' : '⚫', 66, y, 7); g.text('گفت:', 46, y, 5); g.emoji(yes ? '💡' : '⚫', 36, y, 7); g.text(ok ? '✓' : '✗', 14, y, 8, ok ? GREEN : RED);
    });
  },
};
const lever = (g, x, y, on, s = 1) => { g.box(x - 4 * s, y - 4 * s, 8 * s, 8 * s, '#e6ebf5', 1.5 * s, GREY, 0.5); g.box(x - 2 * s, y + (on ? -3.2 : -0.2) * s, 4 * s, 3.4 * s, on ? GOLD : GREY, 0.8 * s); };
/** [at least one, both, the lamp] */
export const two = (on) => { const a = +(on[0] + on[1] >= 1), b = +(on[0] + on[1] >= 2); return [a, b, +(a - b >= 1)]; };
const layers = {
  id: 'layers', start: () => ({ on: [0, 0], k: 0 }), on: flip(2),
  panel: (l) => { const [a, b, c] = two(l.on); return words(c ? 'روشن!' : 'خاموش', 'یکی می‌پرسه «کسی زده؟»، یکی می‌پرسه «هر دو زدن؟». آخری می‌گه: اولی آره، دومی نه؟ پس روشن!') + hint(!l.k ? 'بزن روی کلیدها.' : a && b ? 'هر دو زدن، پس دومی جلوش رو گرفت.' : a ? 'فقط یکی زده. عالی!' : 'هیچ‌کس نزده.') + (l.k > 3 ? '<p>این یعنی شبکه: نورون‌ها لایه‌لایه به هم کمک می‌کنن.</p>' : ''); },
  beat: (l) => (l.k > 2 ? { title: 'لایه', say: ['یه نورون نتونست، سه تا با هم تونستن. به این می‌گن شبکه‌ی عصبی.', 'هر لایه جوابِ لایه‌ی قبل رو می‌گیره و یه سؤالِ سخت‌تر می‌پرسه.'], next: go('big', 'شبکه‌های غول') } : { title: 'کارِ گروهی', say: ['هر چهار حالت رو امتحان کن. ببین سیمِ قرمز چی کار می‌کنه.'], next: press('کلیدِ پایین', 'flip', { i: l.k % 2 }) }),
  note: { name: 'لایه‌ها', min: 3, goal: 'ببینه چرا شبکه چند لایه داره.', ask: [['وزنِ منفی یعنی چی؟', 'یعنی «نه، جلوش رو بگیر». سیمِ قرمز.']] },
  draw(g, l, t) {
    const [a, b, c] = two(l.on), P = { s0: [104, 28], s1: [104, 72], a: [66, 28], b: [66, 72], c: [30, 50] };
    const wire = (p, q, on, neg, w) => { g.line([P[p], P[q]], on ? (neg ? RED : GOLD) : '#b9c6dd', on ? w : 1.2); if (on) { const k = (t * 0.8) % 1; g.dot(P[p][0] + (P[q][0] - P[p][0]) * k, P[p][1] + (P[q][1] - P[p][1]) * k, 1.4, WHITE, INK, 0.3); } };
    for (const s of [0, 1]) for (const n of ['a', 'b']) wire(`s${s}`, n, l.on[s], false, 2);
    wire('a', 'c', a, false, 2.6); wire('b', 'c', b, true, 3.4);
    SW.forEach(([name], i) => { const [x, y] = P[`s${i}`]; lever(g, x, y, l.on[i], 2); g.text(name, x, y + 13, 4.6); g.hit(x - 15, y - 14, 30, 32, act('flip', { i })); });
    [['a', 'کسی زده؟', a, GREEN], ['b', 'هر دو زدن؟', b, RED]].forEach(([n, name, v, col]) => { g.dot(...P[n], 10, v ? col : WHITE, INK, 0.9); g.text(v ? 'آره' : 'نه', ...P[n], 6, v ? WHITE : INK); g.text(name, P[n][0], P[n][1] + 14.5, 4.8); });
    if (c) g.dot(...P.c, 21, '#ffc22e55'); g.dot(...P.c, 12, c ? GOLD : WHITE, INK, 1); g.emoji('💡', ...P.c, c ? 14 : 9);
  },
};
export const SIZES = [
  ['نورونِ پارکِ تو', 3, '۳ ثانیه'], ['رباتِ جادوی خودت', 4024, 'بیشتر از یه ساعت'], ['GPT-3، سالِ ۲۰۲۰', 175e9, 'بیشتر از ۵۵۰۰ سال!'],
];
const bigger = {
  id: 'big', start: () => ({ k: 0 }), on: { up: (l) => (l.k < 2 ? { k: l.k + 1 } : l), down: (l) => (l.k ? { k: l.k - 1 } : l) },
  panel: (l) => words(SIZES[l.k][0], `<p class="total"><b>${l.k === 2 ? '۱۷۵ میلیارد' : fa(SIZES[l.k][1])}</b> تا وزن</p>`, `اگه هر ثانیه یکی رو بشمری: <b>${SIZES[l.k][2]}</b>`) + (l.k === 2 ? hint('ولی هر کدومشون همون کارِ نورونِ پارک رو می‌کنه: ضرب، جمع، تمام.') : '') + row(l.k < 2 ? btn(act('up'), 'بزرگ‌تر', 'main') : '', l.k ? btn(act('down'), 'کوچیک‌تر') : ''),
  beat: (l) => (l.k < 2 ? { title: 'چند تا پیچ؟', say: [l.k ? 'رباتی که علامت‌های جادوییت رو می‌خوند، این‌قدر وزن داشت. همه رو هم خودش چرخوند!' : 'نورونِ پارک فقط سه تا وزن داشت. حدس بزن یه چت‌باتِ بزرگ چند تا داره.'], next: press('بزرگ‌تر', 'up') } : { title: 'از اهرام هم قدیمی‌تر', say: ['باید قبل از ساختنِ اهرامِ مصر شروع می‌کردی تا الان شمردنش تموم بشه.', 'و هیچ‌کس نمی‌تونه بگه تک‌تکشون چی کار می‌کنن. واسه همین می‌گن مثلِ یه جعبه‌ی سیاهه.'], next: lesson('eye', 'حالا چشمش رو بسازیم') }),
  note: { name: 'شبکه‌های غول', min: 3, goal: 'بزرگی رو حس کنه، و اینکه زیرش همون نورونِ ساده‌ست.', ask: [['مدل‌های جدیدتر چند تا دارن؟', 'خیلی از شرکت‌ها عددش رو نمی‌گن. GPT-3 رو گفتن: ۱۷۵ میلیارد.'], ['حسابِ ۵۵۰۰ سال درسته؟', 'آره: ۱۷۵ میلیارد تقسیم بر حدودِ ۳۱ و نیم میلیون ثانیه در سال. هرمِ بزرگ نزدیکِ ۴۶۰۰ سالشه.']], family: 'چهار نفر نورون بشن: سه نفر عدد بدن، یکی جمع بزنه و بگه امشب چی بخوریم. وزنِ نظرِ کی از همه بیشتره؟' },
  draw(g, l) {
    const n = [3, 400, 2400][l.k], cols = [3, 25, 60][l.k], s = 96 / cols, rows = Math.ceil(n / cols), z = g.ease('z', 1, 3);
    g.card(8, 4, 104, 92, null, l.k === 2 ? '#17233f' : WHITE);
    const gap = Math.min(s, 84 / rows), y0 = 50 - (rows * gap) / 2;
    for (let i = 0; i < n; i++) g.dot(12 + ((i % cols) + 0.5) * s, y0 + (Math.floor(i / cols) + 0.5) * gap, Math.min(s, gap) * 0.36 * z, [BLUE, GOLD, GREEN, RED][(i * 7 + (i >> 3)) % 4]);
    if (l.k === 1) g.text('هر نقطه: ۱۰ وزن', 60, 91, 4.6); if (l.k === 2) { g.box(12, 84, 96, 10, '#17233f', 2); g.text('هر نقطه: ۷۳ میلیون وزن!', 60, 89, 5.5, GOLD); }
  },
};
export const net = { name: 'توی مغزش چه خبره؟', door: 'نورون، وزن، لایه', screens: [vote, weigh, train, stairs, layers, bigger] };
