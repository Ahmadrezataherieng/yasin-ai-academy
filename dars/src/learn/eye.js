// "The computer's eye": a 3 x 3 window of weights finds edges, edges become shapes, shapes a face.
import { act, btn, row, words, hint, whole, press, go, lesson, fa } from './kit.js';
import { FILTERS, cat, faceScore, FACE, filtered, patch, sumAt } from './math.js';
import { INK, GOLD, GREEN, RED, BLUE, WHITE, GREY } from './pen.js';

const N = 16;
const PIC = cat(N).map((v) => Math.round(v / 10)); // small numbers, easy to add up
const SIDE = FILTERS.side.k;
const neg = (v) => (v < 0 ? `-${fa(-v)}` : fa(v));
const lens = {
  id: 'lens', start: () => ({ x: null, y: null, k: 0 }),
  on: { look: (l, { x, y }) => (whole(x, 1, N - 2) && whole(y, 1, N - 2) && (x !== l.x || y !== l.y) ? { x, y, k: l.k + 1 } : l) },
  panel(l) {
    if (l.x === null) return words('یه ذره‌بینِ عجیب', 'فقط ۹ تا نقطه رو می‌بینه و یه سؤال می‌پرسه: «سمتِ راست با چپ فرق داره؟» بزن روی عکس.');
    const s = Math.round(sumAt(PIC, N, l.x, l.y, FILTERS.side));
    return words(Math.abs(s) > 20 ? 'لبه پیدا شد!' : Math.abs(s) > 6 ? 'یه چیزایی هست' : 'هیچ خبری نیست', `<p class="total">جمع: <b dir="ltr">${neg(s)}</b></p>`, Math.abs(s) > 20 ? 'راست و چپش خیلی فرق داره. یعنی این‌جا یه خطه!' : 'راست و چپ تقریباً یکیه، پس همدیگه رو خنثی می‌کنن.') + hint('یه لبه‌ی دیگه پیدا کن!');
  },
  beat: (l) => (l.k < 2 ? { title: 'ذره‌بینِ نُه‌تایی', say: ['یادته عکس فقط عدده؟ حالا می‌خوایم توی اون عددها خط پیدا کنیم.', 'ستونِ راست رو با مثبت می‌شمره، چپ رو با منفی. اگه دو طرف یکی باشن، می‌شه صفر.', 'بزن روی گوش یا کنارِ صورتِ گربه.'], next: press('کنارِ صورت', 'look', l.k ? { x: 8, y: 11 } : { x: 2, y: 9 }) } : { title: 'لبه', say: ['عددِ بزرگ یعنی لبه. عددِ کوچیک یعنی دیوارِ صاف.', 'به این ذره‌بین می‌گن فیلتر. وزن داره، درست مثلِ نورون!'], next: go('run', 'روی کلِ عکس بکشش') }),
  note: { name: 'ذره‌بین', min: 4, goal: 'بفهمه فیلتر یعنی ۹ تا وزن که دنبالِ یه چیز می‌گردن.', ask: [['چرا منفی؟', 'که بتونه فرق رو بگیره: راست منهای چپ.'], ['عددهای عکس چرا تا ۲۵ـن؟', 'این‌جا تقسیم بر ده کردیم که راحت جمع بزنی.']] },
  draw(g, l) {
    const s = 68 / N;
    g.card(50, 3, 68, 70); g.dots(PIC.map((v) => v * 10), N, 50, 4, 68);
    g.hit(50, 4, 68, 68, (fx, fy, moving) => { const a = act('look', { x: Math.min(N - 2, Math.max(1, Math.floor(fx * N))), y: Math.min(N - 2, Math.max(1, Math.floor(fy * N))) }); return moving && a.x === l.x && a.y === l.y ? null : a; }, true);
    if (l.x === null) return g.emoji('🔍', 25, 38, 26);
    const x = g.ease('x', l.x, 14), y = g.ease('y', l.y, 14);
    g.box(50 + (x - 1) * s, 4 + (y - 1) * s, s * 3, s * 3, null, 1, RED, 1.4);
    const p = patch(PIC, N, l.x, l.y);
    p.forEach((v, i) => { const [a, b] = [3 + (i % 3) * 14, 6 + Math.floor(i / 3) * 14]; const w = SIDE[i]; g.box(a, b, 13, 13, `rgb(${v * 10} ${v * 10} ${v * 10})`, 1.5, w > 0 ? GREEN : w < 0 ? RED : GREY, 1.3); g.text(v, a + 6.5, b + 6.8, 6, v > 12 ? INK : WHITE); });
    g.text('−', 9.5, 54, 10, RED); g.text('۰', 23.5, 54, 7, GREY); g.text('+', 37.5, 54, 10, GREEN);
    const col = (c) => p[c] + p[c + 3] + p[c + 6];
    g.text(`${fa(col(2))} − ${fa(col(0))} = ${neg(col(2) - col(0))}`, 60, 86, 10, INK, { dir: 'ltr' });
  },
};

const BIG = cat(40);
const MADE = Object.fromEntries(Object.entries(FILTERS).map(([id, f]) => [id, filtered(BIG, 40, f)]));
const IDS = Object.keys(FILTERS);
const TELL = { side: 'کنارهای صورت رو پیدا کرد.', flat: 'بالا و پایین‌ها رو پیدا کرد. همون سؤال، ولی چرخیده.', all: 'فقط جاهایی که رنگ عوض می‌شه. انگار با گچ کشیدیش!', soft: 'این یکی دنبالِ چیزی نمی‌گرده: میانگینِ ۹ تا همسایه. عکسِ تار همینه!' };
const run = {
  id: 'run', start: () => ({ f: null, k: 0 }), on: { use: (l, { i }) => (whole(i, 0, 3) ? { f: IDS[i], k: l.k + 1 } : l) },
  panel: (l) => words(l.f ? FILTERS[l.f].name : 'روی کلِ عکس', l.f ? TELL[l.f] : 'حالا ذره‌بین از روی همه‌ی نقطه‌ها رد می‌شه و هر بار یه عدد می‌نویسه. یه فیلتر انتخاب کن.') + row(...IDS.map((id, i) => btn(act('use', { i }), FILTERS[id].name, '', l.f === id))),
  beat: (l) => (l.k < 2 ? { title: 'جارو کردنِ عکس', say: [l.k ? 'یکی دیگه رو هم امتحان کن. فرقشون چیه؟' : 'یه فیلتر، کلِ عکس. ببین از گربه چی می‌مونه.', 'به این کار می‌گن کانولوشن. اسمش سخته، خودش آسونه: بکش، جمع بزن، بنویس.'], next: press('یه فیلتر', 'use', { i: l.k ? 2 : 0 }) } : { title: 'عینکِ خط‌بین', say: ['همین ۹ تا عدد، کلِ عکس رو عوض کرد. فیلترِ عکسِ گوشیت هم همین کار رو می‌کنه.'], next: go('draw', 'حالا عکسِ خودت') }),
  note: { name: 'کلِ عکس', min: 3, goal: 'ببینه یه فیلتر چطور از یه عکس خط درمیاره.', ask: [['چقدر حسابه؟', 'این‌جا ۱۶۰۰ نقطه، هر کدوم ۹ تا ضرب. یه عکسِ گوشی میلیون‌ها نقطه داره، واسه همین کارتِ گرافیک لازمه.']] },
  draw(g, l, t) {
    if (this.seen !== l.k) { this.seen = l.k; this.at = t; }
    const p = Math.min(1, (t - (this.at ?? 0)) / 2.2);
    g.text('عکس', 90, 11, 6); g.text('چیزی که پیدا کرد', 30, 11, 6);
    g.card(61.5, 18, 57, 57); g.dots(BIG, 40, 62.5, 19, 55); g.card(1.5, 18, 57, 57, null, '#0c1222');
    if (!l.f) return g.text('؟', 30, 47, 24, GOLD);
    const upto = Math.floor(p * 1600); g.dots(MADE[l.f].map((v, i) => (i < upto ? v : 12)), 40, 2.5, 19, 55);
    if (p < 1) { const x = (upto % 40) * 1.375, y = Math.floor(upto / 40) * 1.375; g.box(60 + x, 16.5 + y, 6, 6, null, 1, RED, 1.2); g.box(x, 16.5 + y, 6, 6, null, 1, GOLD, 1.2); }
    FILTERS[l.f].k.forEach((w, i) => { const x = 51 + (i % 3) * 6.2, y = 79 + Math.floor(i / 3) * 6.2; g.box(x, y, 5.8, 5.8, w > 0 ? '#c9efcf' : w < 0 ? '#ffd5cd' : '#e6ebf5', 1); g.text(neg(w), x + 2.9, y + 3, 3.8, INK, { dir: 'ltr' }); });
  },
};

const M = 16;
const paint = (side, l) => (fx, fy, moving) => {
  const i = Math.min(side - 1, Math.max(0, Math.floor(fy * side))) * side + Math.min(side - 1, Math.max(0, Math.floor(fx * side)));
  return moving && l.ink[i] === '1' ? null : act('ink', { i, v: moving ? 1 : l.ink[i] === '1' ? 0 : 1 });
};
const inkOn = (n) => ({
  ink: (l, { i, v }) => (whole(i, 0, n * n - 1) && whole(v, 0, 1) && l.ink[i] !== String(v) ? { ...l, ink: l.ink.slice(0, i) + v + l.ink.slice(i + 1), set: null } : l),
  wipe: (l) => ({ ...l, ink: '0'.repeat(n * n), set: null }),
});
const SUN = Array.from({ length: M * M }, (_, i) => { const [x, y] = [(i % M) - 7.5, Math.floor(i / M) - 7.5], d = Math.hypot(x, y); return +(d < 4.2 || (d > 5.2 && d < 7.6 && (Math.abs(x) < 1 || Math.abs(y) < 1 || Math.abs(Math.abs(x) - Math.abs(y)) < 0.5))); }).join('');
const draw = {
  id: 'draw', start: () => ({ ink: '0'.repeat(M * M), f: 'all' }),
  on: { ...inkOn(M), use: (l, { i }) => (whole(i, 0, 2) ? { ...l, f: IDS[i] } : l), sun: (l) => ({ ...l, ink: SUN }) },
  panel: (l) => words('نقاشیِ خودت', l.ink.includes('1') ? 'هر چی بکشی، فیلتر همون لحظه نگاهش می‌کنه. یه مربعِ پُر بکش: توش خالی می‌شه و فقط دورش می‌مونه!' : 'با انگشت روی صفحه‌ی سفید بکش.') + row(...IDS.slice(0, 3).map((id, i) => btn(act('use', { i }), FILTERS[id].name, 'small', l.f === id))) + row(btn(act('sun'), 'یه خورشید', 'small main'), btn(act('wipe'), 'پاک کن', 'small')),
  beat: (l) => (l.ink.includes('1') ? { title: 'زنده', say: ['فیلتر رو عوض کن. کدوم خط‌هات ناپدید شدن؟ چرا؟', '> خطِ افقی با «لبه‌های کناری» تقریباً غیب می‌شه.'], next: go('stack', 'از خط تا گربه') } : { title: 'تو بکش', say: ['یه چیزی بکش، مثلاً یه خونه. سمتِ چپ، چشمِ کامپیوتره.'], next: press('یه خورشید بکش', 'sun') }),
  note: { name: 'نقاشیِ خودت', min: 5, goal: 'با نقاشیِ خودش بفهمه هر فیلتر دنبالِ یه جور خطه.', ask: [['می‌تونم خودم فیلتر بسازم؟', 'آره! توی استودیو یه سازنده‌ی فیلتر هست که هر ۹ تا عدد رو خودت می‌نویسی.']] },
  draw(g, l) {
    const img = [...l.ink].map((x) => (x === '1' ? 30 : 250)), made = l.ink.includes('1') ? filtered(img, M, FILTERS[l.f]) : img.map(() => 12);
    g.text('بکش!', 90, 12, 6.5); g.text('چشمِ کامپیوتر', 30, 12, 6.5);
    g.card(61, 20, 58, 58, BLUE); g.dots(img, M, 62, 21, 56, { grid: 0.03 }); g.card(1, 20, 58, 58, null, '#0c1222'); g.dots(made, M, 2, 21, 56);
    g.hit(62, 21, 56, 56, paint(M, l), true);
  },
};

const STEPS = [['خط', 'لایه‌ی اول فقط خط می‌بینه: صاف، کج، خوابیده. همین فیلترهای خودت!'], ['شکل', 'لایه‌ی دوم خط‌ها رو کنارِ هم می‌ذاره: گوشه، گردی، نوک‌تیز.'], ['تیکه', 'لایه‌ی سوم از شکل‌ها تیکه می‌سازه: گوش، چشم، سبیل.'], ['گربه!', 'دو تا گوشِ نوک‌تیز، دو تا چشم، سبیل. لایه‌ی آخر می‌گه: گربه!']];
const stack = {
  id: 'stack', start: () => ({ k: 0 }), on: { up: (l) => (l.k < 3 ? { k: l.k + 1 } : l), look: (l, { i }) => (whole(i, 0, 3) ? { k: i } : l) },
  panel: (l) => words(STEPS[l.k][0], STEPS[l.k][1]) + (l.k < 3 ? row(btn(act('up'), 'لایه‌ی بعدی', 'main')) : hint('هیچ‌کس این فیلترها رو ننوشته. شبکه خودش از کلی عکس یادشون گرفته.')),
  beat: (l) => (l.k < 3 ? { title: `لایه‌ی ${fa(l.k + 1)}`, say: [l.k ? 'به نظرت لایه‌ی بعدی چی می‌سازه؟' : 'یادته نورون‌ها لایه‌لایه به هم کمک می‌کردن؟ چشم هم همین‌جوریه.'], next: press('لایه‌ی بعدی', 'up') } : { title: 'از خط تا گربه', say: ['خط، شکل، تیکه، گربه. مثلِ حرف، کلمه، جمله، قصه.', 'مغزِ خودت هم اولش دنبالِ خط می‌گرده. دو تا دانشمند سالِ ۱۹۸۱ برای کشفِ همین جایزه‌ی نوبل گرفتن.'], next: go('face', 'حالا گولش بزن') }),
  note: { name: 'از خط تا گربه', min: 3, goal: 'ببینه چیزهای پیچیده از چیزهای ساده ساخته می‌شن.', ask: [['اون دو نفر کی بودن؟', 'David Hubel و Torsten Wiesel. دیدن بعضی سلول‌های بیناییِ گربه فقط به خط‌های کج یا صاف جواب می‌دن. بله، واقعاً گربه!'], ['واقعاً این‌قدر مرتبه؟', 'این نقشه ساده شده‌ست. لایه‌های واقعی قاطی‌ترن، ولی اولی‌ها واقعاً خط می‌بینن.']] },
  draw(g, l) {
    for (let k = 0; k < 4; k++) {
      const x = 92 - k * 29.5, on = l.k >= k, a = g.ease(`a${k}`, on ? 1 : 0.18, 5);
      g.card(x, 20, 26, 60, l.k === k ? GOLD : null); g.c.globalAlpha = a;
      const c = x + 13, L = (p, w = 1.6) => g.line(p.map(([u, v]) => [c + u, v]), INK, w);
      if (k === 0) { L([[-6, 30], [6, 30]]); L([[0, 38], [0, 48]]); L([[-5, 62], [5, 53]]); L([[-5, 66], [5, 75]]); }
      if (k === 1) { L([[-6, 39], [0, 28], [6, 39]]); g.dot(c, 51, 5, null, INK, 1.6); L([[-6, 64], [0, 69], [6, 64]]); L([[-6, 69], [0, 74], [6, 69]]); }
      if (k === 2) { g.shape([[c - 7, 41], [c - 1, 26], [c + 6, 41]], '#8b8f9c'); g.shape([[c - 3.5, 39], [c - 0.5, 31], [c + 3, 39]], '#f2b8c0'); g.oval(c, 52, 6, 4.5, '#b9e07a'); g.oval(c, 52, 1.4, 4, INK); for (const d of [-3, 0, 3]) L([[-8, 69 + d * 1.2], [7, 68 + d * 0.4]], 0.7); }
      if (k === 3) g.emoji('🐱', c, 50, 22);
      g.c.globalAlpha = 1; g.text(STEPS[k][0], c, 88, 5.5, on ? INK : GREY); g.hit(x, 18, 26, 74, act('look', { i: k }));
      if (k) g.text('‹', x + 27.8, 50, 9, GREY);
    }
  },
};

const at = (list) => Array.from({ length: 144 }, (_, i) => +list.some(([x, y]) => y * 12 + x === i)).join('');
export const THINGS = [
  ['پریزِ برق', at([[3, 4], [8, 4], [3, 5], [8, 5]])],
  ['جلوی ماشین', at([[2, 4], [3, 4], [8, 4], [9, 4], [3, 8], [4, 9], [5, 9], [6, 9], [7, 9], [8, 8]])],
  ['یه درخت', at([[5, 2], [6, 2], [4, 3], [5, 3], [6, 3], [7, 3], [4, 4], [5, 4], [6, 4], [7, 4], [5, 5], [6, 5], [5, 6], [6, 6], [5, 7], [6, 7], [5, 8], [6, 8]])],
];
export const FOUND = 70;
const face = {
  id: 'face', start: () => ({ ink: '0'.repeat(144), set: null }),
  on: { ...inkOn(12), thing: (l, { i }) => (whole(i, 0, 2) ? { ink: THINGS[i][1], set: i } : l) },
  good: (l) => faceScore([...l.ink].map(Number)) >= FOUND,
  answer: () => 'دو تا چشم بالا و چند نقطه‌ی خمیده پایین',
  panel(l) {
    const p = faceScore([...l.ink].map(Number)), dots = [...l.ink].filter((x) => x === '1').length;
    return words(!dots ? 'صورت‌یاب رو گول بزن' : p >= FOUND ? 'صورت پیدا شد!' : 'نه، صورت نیست', dots ? `<p class="total"><b>${fa(p)}٪</b> شبیهِ صورت، با ${fa(dots)} تا نقطه</p>` : 'این ماشین دنبالِ دو تا چشم و یه دهن می‌گرده. با کمترین نقطه کاری کن بگه «صورت!»', ...(dots ? [p >= FOUND ? 'با کمتر از این هم می‌تونی؟' : 'کجاش کمه؟ نقطه بذار یا بردار.'] : []))
      + row(...THINGS.map(([name], i) => btn(act('thing', { i }), name, 'small', l.set === i)), btn(act('wipe'), 'پاک کن', 'small'));
  },
  beat: (l) => (faceScore([...l.ink].map(Number)) >= FOUND ? { title: 'گول خورد!', say: ['چند تا نقطه، و ماشین مطمئنه یه آدم دیده. اون نمی‌دونه صورت چیه، فقط دنبالِ الگو می‌گرده.', 'تو هم توی ابرها و جلوی ماشین‌ها صورت می‌بینی! چشمِ تو هم گول می‌خوره.'], next: lesson('talk', 'بریم سراغ حرف زدن') } : { title: 'گولش بزن', say: ['با چند تا نقطه ماشین می‌گه «صورت»؟ رکورد بزن!', 'جلوی یه ماشین رو هم امتحان کن. به نظرت صورت می‌بینه؟'], next: press('جلوی ماشین', 'thing', { i: 1 }) }),
  note: { name: 'صورت‌یاب', min: 5, goal: 'با کمترین نقطه ماشین رو گول بزنه و بفهمه فقط الگو می‌بینه.', ask: [['قفلِ صورتِ گوشی هم گول می‌خوره؟', 'خیلی سخت‌تر. بعضی گوشی‌ها گودی و برآمدگیِ صورت رو هم اندازه می‌گیرن، نه فقط عکس.'], ['اسمِ این دیدنِ صورت توی چیزها چیه؟', 'پاریدولیا. همه‌ی آدم‌ها دارن.']], family: 'توی خونه بگردید: کی بیشتر صورتِ قایم‌شده پیدا می‌کنه؟ توی شیرِ آب، پریز، کیف …' },
  draw(g, l) {
    const ink = [...l.ink].map(Number), p = faceScore(ink), yes = p >= FOUND, s = 78 / 12;
    g.card(38, 3, 80, 80, yes ? GREEN : null);
    for (let i = 0; i < 144; i++) { const [x, y] = [39 + (i % 12) * s, 4 + Math.floor(i / 12) * s]; g.box(x + 0.3, y + 0.3, s - 0.6, s - 0.6, ink[i] ? INK : '#eef3fb', 1); }
    g.hit(39, 4, 78, 78, paint(12, l), true);
    g.text('دنبالِ این', 18, 8, 5); g.card(5, 13, 26, 26, null, '#0c1222'); FACE.forEach((v, i) => v && g.box(6 + (i % 12) * 2, 14 + Math.floor(i / 12) * 2, 2, 2, GOLD, 0.3));
    g.robot(18, 62, 0.85, yes ? 1 : 0);
    g.bar(8, 89, 104, 7, g.ease('p', p / 100), yes ? GREEN : GOLD); const x = 112 - 104 * (1 - FOUND / 100); g.line([[x, 87], [x, 98]], RED, 1);
  },
};
export const eye = { name: 'چشمِ کامپیوتر', door: 'فیلتر، خط و صورت', screens: [lens, run, draw, stack, face] };
