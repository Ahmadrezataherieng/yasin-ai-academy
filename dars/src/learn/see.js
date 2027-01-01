// "What does a computer see?": the number 1, an apple and a cat become numbers.
import { act, btn, row, words, hint, whole, press, go, lesson, quiz, miss, fa } from './kit.js';
import { cat, near } from './math.js';
import { INK, GOLD, GREEN, RED, BLUE, WHITE, GREY } from './pen.js';

// ---- three kinds of 1 ----
const ONE = ['00000000', '00011000', '00111000', '00011000', '00011000', '00011000', '00111100', '00000000'].join('').split('').map((x) => (x === '1' ? 20 : 250));
const KINDS = [
  { name: 'یه دونه', made: '۱', text: 'وقتی می‌شمره، ۱ یعنی فقط یه لامپِ روشن.' },
  { name: 'نوشته‌ی 1', made: '۴۹', text: 'وقتی تایپش می‌کنی، می‌شه شماره‌ی ۴۹ توی جدولِ حرف‌ها. همون جدولِ رمزی!' },
  { name: 'عکسِ 1', made: '۶۴ تا عدد', text: 'وقتی عکسش رو می‌گیری، فقط یه جدول از نقطه‌های پررنگ و کم‌رنگه. خودش نمی‌دونه این یه ۱ـه!' },
];
const ones = {
  id: 'ones', start: () => ({ k: null }),
  on: { look: (l, { i }) => (whole(i, 0, 2) ? { ...l, k: i } : l) },
  panel: (l) => (l.k === null ? words('این سه تا یکی‌ان؟', 'برای تو آره: هر سه تاش ۱ـه. حالا بزن روی هر کدوم و ببین کامپیوتر چی نگه می‌داره.') : words(KINDS[l.k].name, `<p class="total">کامپیوتر: <b>${KINDS[l.k].made}</b></p>`, KINDS[l.k].text)),
  beat: (l) => (l.k === null
    ? { title: 'سه تا ۱', say: ['یاسین، یه سؤالِ عجیب: ۱ چیه؟', 'یه دونه سیب، یه ۱ که تایپ می‌کنی، یه ۱ که با خودکار می‌نویسی. برای تو هر سه یکیه. برای کامپیوتر، سه تا چیزِ کاملاً جدا!', '> بذار خودش روی هر سه تا بزنه.'], next: press('اولی رو باز کن', 'look', { i: 0 }) }
    : l.k < 2 ? { title: KINDS[l.k].name, say: [KINDS[l.k].text, 'بعدی رو بزن.'], next: press('بعدی', 'look', { i: l.k + 1 }) }
      : { title: 'عکس فقط جدوله', say: ['این یکی از همه عجیب‌تره: ۶۴ تا عدد، و هیچ‌جاش ننوشته «۱».', 'پس کامپیوتر از کجا بفهمه توی عکس چیه؟ همین سؤال کلِ هوش مصنوعیه.'], next: go('fruit', 'حالا یه سیب') }),
  note: { name: 'سه تا ۱', min: 3, goal: 'ببینه کامپیوتر معنی نداره، فقط عدد داره.', ask: [['چرا ۴۹؟', 'توی جدولِ ASCII رقمِ 0 شماره‌ی ۴۸ـه و 1 می‌شه ۴۹. یه قرارداده، همین.'], ['پس چطور با ۱ جمع می‌کنه؟', 'با اولی. نوشته رو اول به عدد تبدیل می‌کنه.']] },
  draw(g, l) {
    KINDS.forEach((_, i) => {
      const x = 3 + i * 39, on = l.k === i;
      g.card(x, 14, 36, 44, on ? GOLD : null);
      if (i === 0) g.fruit('apple', 'red', x + 18, 36, 2.3);
      if (i === 1) g.text('1', x + 18, 35, 30, INK, { weight: 700, dir: 'ltr' });
      if (i === 2) { g.box(x + 5, 21, 26, 30, '#fdf7e3', 1); g.line([[x + 13, 30], [x + 19, 25], [x + 18, 45]], BLUE, 2.4); }
      g.hit(x, 14, 36, 44, act('look', { i }));
    });
    if (l.k === null) return g.text('؟  ؟  ؟', 60, 78, 12, GREY);
    const bits = l.k === 0 ? 1 : 49;
    if (l.k < 2) for (let i = 0; i < 8; i++) { const on = (bits >> i) & 1; g.dot(102 - i * 12, 78, 5, on ? GOLD : '#c6d2e6', INK, 0.7); g.text(on, 102 - i * 12, 90, 5); }
    else g.dots(ONE, 8, 42, 62, 36, { numbers: 1, grid: 0.04 });
  },
};

// ---- fruit from three numbers ----
export const FRUITS = { سیب: ['🍎', 180, 9, 9], موز: ['🍌', 120, 1, 0], هندونه: ['🍉', 5000, 9, 1], 'توت‌فرنگی': ['🍓', 20, 5, 10], لیمو: ['🍋', 80, 7, 0] };
const names = Object.keys(FRUITS);
const ASKED = [1, 2, 3];
const fruit = {
  id: 'fruit', start: () => ({ g: 0, hit: null }),
  on: {
    pick: (l, { i, told }) => (l.g < 3 && whole(i, 0, 4) && l.hit !== ASKED[l.g] ? { ...l, hit: i, ...(told ? { told: true } : {}) } : l),
    next: (l) => (l.g < 3 && l.hit === ASKED[l.g] ? { g: l.g + 1, hit: null } : l),
  },
  good: (l) => l.g < 3 && l.hit === ASKED[l.g], bad: (l) => l.g < 3 && l.hit !== null && l.hit !== ASKED[l.g],
  answer: (l) => names[ASKED[l.g]],
  panel(l) {
    if (l.g === 3) return words('سیب یعنی [۱۸۰، ۹، ۹]', 'کامپیوتر مزه نمی‌فهمه. براش هر میوه یه ردیف عدده. به این عددها می‌گن <b class="hot">ویژگی</b>.');
    if (l.hit === ASKED[l.g]) return words(`${l.told ? 'این بود: ' : 'آره، '}${names[l.hit]}!`, l.told ? 'عددها رو یه بار دیگه نگاه کن. کدومش لوش می‌ده؟' : 'فقط از روی سه تا عدد شناختیش. کامپیوتر هم دقیقاً همین کار رو می‌کنه.') + row(btn(act('next'), l.g < 2 ? 'یه میوه‌ی دیگه' : 'پس سیب چیه؟', 'main'));
    return words('این کدوم میوه‌ست؟', 'عکسش رو نشونت نمی‌دم. فقط سه تا عدد داری. بزن روی میوه.') + (l.hit === null ? '' : miss(`${names[l.hit]}؟ وزنش ${fa(FRUITS[names[l.hit]][1])} گرمه. نمی‌خوره.`));
  },
  beat(l) {
    if (l.g === 3) return { title: 'ویژگی', say: ['تو الان با چشمِ کامپیوتر میوه شناختی: بدون رنگ، بدون بو، فقط با عدد.', 'به عددهایی که یه چیز رو تعریف می‌کنن می‌گن ویژگی.', 'دوستت رو فقط با سه تا عدد تعریف کن ببینم!'], next: go('near', 'میوه‌ها روی نقشه') };
    return this.good(l) ? { title: l.told ? `${names[l.hit]} بود` : 'شناختی!', say: [l.told ? 'کدوم عدد لوش می‌ده؟ با هم نگاه کنیم.' : 'از کجا فهمیدی؟ کدوم عدد لوش داد؟'], next: press('بعدی', 'next') } : { title: 'میوه‌ی مخفی', say: ['تصور کن هیچ‌وقت میوه ندیدی و فقط یه ترازو و یه خط‌کش داری.', 'عددها رو بلند بخون و حدس بزن.'], next: press('جواب رو نشون بده', 'pick', { i: ASKED[l.g], told: true }) };
  },
  note: { name: 'میوه‌ی مخفی', min: 4, goal: 'خودش یه چیز رو فقط از روی عدد بشناسه.', ask: [['گردی رو کی اندازه می‌گیره؟', 'آدم‌ها، یا یه برنامه که قد و پهنا رو با هم مقایسه می‌کنه. عددهای این‌جا رو ما تقریبی گذاشتیم.']] },
  draw(g, l, t) {
    const who = l.g === 3 ? 0 : ASKED[l.g], f = FRUITS[names[who]], open = l.g === 3 || l.hit === who;
    g.card(8, 5, 104, 50);
    if (open) g.emoji(f[0], 28, 30, 30); else { g.box(14, 14, 28, 32, INK, 4); g.text('؟', 28, 30, 20, GOLD); }
    [['وزن', `${fa(f[1])} گرم`, null], ['گردی', f[2], BLUE], ['قرمزی', f[3], RED]].forEach(([name, v, c], i) => {
      const y = 15 + i * 15;
      g.text(name, 106, y, 6, INK, { align: 'right' });
      if (!c) return g.text(v, 48, y, 8, INK, { align: 'left' });
      g.bar(60, y - 2.2, 26, 4.4, g.ease(name, v / 10), c); g.text(v, 48, y, 7, INK, { align: 'left' });
    });
    if (l.g === 3) return g.title('[ ۱۸۰ ، ۹ ، ۹ ]', 60, 76, 15, RED);
    names.forEach((n, i) => {
      const x = 2 + i * 23.6, on = l.hit === i;
      g.card(x, 64, 21.5, 28, on ? (i === who ? GREEN : RED) : null);
      g.emoji(FRUITS[n][0], x + 10.7, 77 + Math.sin(t * 2 + i) * 0.6, 14); g.text(n, x + 10.7, 88.5, 4.2);
      g.hit(x, 62, 21.5, 32, act('pick', { i }));
    });
  },
};

// ---- the map: what lies close is alike ----
const SPOTS = names.map((n) => [FRUITS[n][2] * 10, FRUITS[n][3] * 10]);
export const nearest = (l) => near([l.x, l.y], SPOTS);
const map = { x: 14, y: 6, w: 98, h: 80 };
const on = ([x, y]) => [map.x + 6 + (x / 100) * (map.w - 12), map.y + map.h - 6 - (y / 100) * (map.h - 12)];
const nearby = {
  id: 'near', start: () => ({ x: null, y: null }),
  on: { put: (l, { x, y }) => (whole(x, 0, 100) && whole(y, 0, 100) ? { x, y } : l) },
  panel: (l) => (l.x === null ? words('نقشه‌ی میوه‌ها', 'هر میوه یه نقطه شد: هر چی گردتر، راست‌تر. هر چی قرمزتر، بالاتر. یه جای خالی بزن و یه میوه‌ی تازه بساز!')
    : words(`شبیهِ ${names[nearest(l).i]}ـه!`, `گردی ${fa(Math.round(l.x / 10))}، قرمزی ${fa(Math.round(l.y / 10))}. کامپیوتر نزدیک‌ترین میوه رو پیدا کرد و همون رو گفت.`) + (nearest(l).d > 30 ? hint('ولی خیلی دوره! کامپیوتر بازم یه چیزی می‌گه، حتی اگه میوه‌ت اصلاً وجود نداشته باشه.') : '')),
  beat: (l) => (l.x === null ? { title: 'نزدیک یعنی شبیه', say: ['عددها رو کشیدم روی نقشه. ببین کی کنارِ کیه.', 'یه جای خالی رو بزن: یه میوه‌ی تازه که هیچ‌کس ندیده. کامپیوتر می‌گه چیه.'], next: press('یه میوه بذار', 'put', { x: 85, y: 75 }) }
    : { title: 'خط‌کش به جای چشم', say: ['فقط فاصله‌ها رو اندازه گرفت. نزدیک‌ترین برنده‌ست.', 'می‌تونی یه جایی پیدا کنی که جوابش خنده‌دار بشه؟'], next: go('zoom', 'حالا یه گربه') }),
  note: { name: 'نقشه‌ی میوه‌ها', min: 4, goal: 'بفهمه «شبیه بودن» برای کامپیوتر یعنی «نزدیک بودن».', ask: [['فقط با دو تا عدد؟', 'این‌جا آره، که روی صفحه جا بشه. برنامه‌های واقعی صدها عدد دارن، ولی کارشون همینه: فاصله.']] },
  draw(g, l) {
    g.card(map.x, map.y, map.w, map.h);
    for (let i = 1; i < 5; i++) { g.line([[map.x + i * map.w / 5, map.y + 3], [map.x + i * map.w / 5, map.y + map.h - 3]], '#e3eaf6', 0.5); g.line([[map.x + 3, map.y + i * map.h / 5], [map.x + map.w - 3, map.y + i * map.h / 5]], '#e3eaf6', 0.5); }
    g.text('گردتر →', 62, 93, 5.5, BLUE, { dir: 'ltr' });
    g.c.save(); g.c.translate(7, 46); g.c.rotate(-Math.PI / 2); g.text('قرمزتر', 0, 0, 5.5, RED); g.c.restore();
    g.hit(map.x, map.y, map.w, map.h, (fx, fy) => act('put', { x: Math.round(Math.min(1, Math.max(0, (fx * map.w - 6) / (map.w - 12))) * 100), y: Math.round(Math.min(1, Math.max(0, 1 - (fy * map.h - 6) / (map.h - 12))) * 100) }));
    if (l.x !== null) {
      const me = on([g.ease('x', l.x), g.ease('y', l.y)]), best = nearest(l).i;
      SPOTS.forEach((s, i) => g.line([me, on(s)], i === best ? GREEN : '#b9c6dd', i === best ? 1.8 : 0.6, i === best ? [] : [2, 2]));
      const [x, y] = on(SPOTS[best]); g.dot(x, y, 8.5, '#d8f5e0', GREEN, 1);
      g.dot(...me, 5, GOLD, INK, 0.8); g.text('؟', ...me, 6);
    }
    SPOTS.forEach((s, i) => g.emoji(FRUITS[names[i]][0], ...on(s), 12));
  },
};

// ---- into the picture ----
const CAT = cat(32);
const VIEW = [[0, 0, 32], [6, 10, 12], [9, 14, 5]];
const zoom = {
  id: 'zoom', start: () => ({ k: 0 }),
  on: { in: (l) => (l.k < 2 ? { k: l.k + 1 } : l), out: (l) => (l.k ? { k: l.k - 1 } : l) },
  panel: (l) => words(['یه گربه. مگه نه؟', 'نزدیک‌تر…', 'گربه کو؟'][l.k], ['تو توی یه لحظه فهمیدی. حالا بریم جایی که کامپیوتر هست: توی خودِ عکس.', 'این چشمشه. همه‌ش مربع‌های کوچیکه. به هر کدوم می‌گن <b class="hot">پیکسل</b>.', 'فقط عدد! صفر یعنی سیاه، ۲۵۵ یعنی سفید. کامپیوتر هیچ‌وقت «گربه» نمی‌بینه، فقط همین جدول رو داره.'][l.k])
    + row(l.k < 2 ? btn(act('in'), 'نزدیک‌تر', 'main') : '', l.k ? btn(act('out'), 'دورتر') : ''),
  beat: (l) => [
    { title: 'گربه', say: ['این چیه؟ چقدر طول کشید بفهمی؟', 'حالا بیا بریم توی عکس. اون‌قدر نزدیک که دیگه گربه‌ای نباشه.'], next: press('نزدیک‌تر', 'in') },
    { title: 'پیکسل', say: ['این چشمِ گربه‌ست. هنوز معلومه؟'], next: press('نزدیک‌تر', 'in') },
    { title: 'فقط عدد', say: ['این تهِ ماجراست. کامپیوتر این رو می‌بینه، نه گربه رو.', 'این عکسِ کوچیک ۱۰۲۴ تا عدد داره. عکسِ گوشیت میلیون‌ها نقطه داره، هر نقطه سه تا عدد.'], next: go('secret', 'حالا تو کامپیوتر باش') }][l.k],
  note: { name: 'توی عکس', min: 3, goal: 'با چشمِ خودش ببینه عکس یه جدوله.', ask: [['عکسِ رنگی چی؟', 'سه تا جدول روی هم: قرمز، سبز، آبی.']] },
  draw(g, l) {
    const see = [0, 1, 2].map((i) => g.ease(`z${i}`, VIEW[l.k][i], 5));
    g.card(16, 4, 88, 92); g.dots(CAT, 32, 18, 6, 84, { see, numbers: Math.max(0, Math.min(1, (7 - see[2]) / 1.5)), grid: see[2] < 20 ? 0.05 : 0 });
    if (l.k < 2) { const [a, b, s] = VIEW[l.k + 1], k = 84 / see[2]; g.box(18 + (a - see[0]) * k, 6 + (b - see[1]) * k, s * k, s * k, null, 1.5, GOLD, 1.6); }
    g.hit(16, 4, 88, 92, act('in'));
  },
};

// ---- he is the computer: a picture that only exists as numbers ----
const HIDDEN = [
  { a: ['قلب', 'خونه', 'ماهی'], ok: 1, p: ['00011000', '00111100', '01111110', '11111111', '01000010', '01011010', '01011010', '01111110'] },
  { a: ['چتر', 'درخت', 'قلب'], ok: 0, p: ['00111100', '01111110', '11111111', '11111111', '00010000', '00010000', '00010100', '00011100'] },
];
const secret = quiz({
  id: 'secret', title: 'عکسِ مخفی',
  cards: HIDDEN.map((h, i) => ({ q: i ? 'این یکی چی؟ ۹ پررنگه، ۰ سفیده.' : 'تو کامپیوتری و فقط عدد داری. ۹ یعنی پررنگ، ۰ یعنی سفید. عکس چیه؟', a: h.a, ok: h.ok, why: 'رنگ‌ها رو روشن کردم. ببین، عددهای بزرگ شکلش رو ساختن!', no: {} })),
  end: ['سخت بود، نه؟', 'تو باید ردیف به ردیف می‌گشتی. کامپیوتر این کار رو توی یه چشم به هم زدن می‌کنه، ولی نمی‌دونه «خونه» یعنی چی.'],
  beat: { title: 'تو کامپیوتر بودی', say: ['چجوری پیداش کردی؟ دنبالِ چی گشتی؟', 'دنبالِ شکل گشتی، نه تک‌تکِ عددها. کامپیوتر هم باید همین رو یاد بگیره.'], next: go('step', 'یه کلکِ آخر') },
  note: { name: 'عکسِ مخفی', min: 4, goal: 'خودش حس کنه شناختن از روی عدد چقدر سخته.', ask: [['می‌شه خودم بسازم؟', 'آره! روی کاغذِ شطرنجی یه شکل بکش، بعد فقط عددهاش رو برای یکی بخون.']] },
  draw(g, l) {
    const c = HIDDEN[Math.min(l.g, 1)], open = g.ease(`open${l.g}`, l.hit === c.ok || l.g > 1 ? 1 : 0, 4);
    g.card(15, 3, 90, 94);
    c.p.forEach((r, j) => [...r].forEach((v, i) => {
      const [x, y] = [18 + i * 10.6, 7.5 + j * 10.6];
      g.box(x, y, 9.8, 9.8, '#eef3fb', 1.5);
      if (v === '1') { g.c.globalAlpha = open; g.box(x, y, 9.8, 9.8, BLUE, 1.5); g.c.globalAlpha = 1; }
      g.text(v === '1' ? 9 : 0, x + 4.9, y + 5, 6, v === '1' && open > 0.5 ? WHITE : INK);
    }));
  },
});

// ---- one step to the side, and hundreds of numbers change ----
const A = cat(16);
export const changed = (dx) => cat(16, dx).filter((v, i) => v !== A[i]).length;
const step = {
  id: 'step', start: () => ({ dx: 0 }),
  on: { move: (l, { d }) => (Math.abs(d) === 1 && Math.abs(l.dx + d) < 4 ? { dx: l.dx + d } : l) },
  panel: (l) => (l.dx ? words('همون گربه؟', `<p class="total"><b>${fa(changed(l.dx))}</b> تا از ۲۵۶ عدد عوض شد!</p>`, 'برای تو هیچی عوض نشده. برای کامپیوتر تقریباً یه عکسِ دیگه‌ست.') + hint('پس نمی‌شه براش قانون نوشت. باید از کلی نمونه یاد بگیره.') : words('یه قدم اون‌ورتر', 'گربه رو فقط یه نقطه جابه‌جا کن. به نظرت چند تا عدد عوض می‌شه؟'))
    + row(btn(act('move', { d: 1, v: 1 }), 'یه قدم به راست', 'main'), btn(act('move', { d: -1, v: -1 }), 'یه قدم به چپ')),
  beat: (l) => (l.dx ? { title: 'چرا باید یاد بگیره', say: ['ببین چند تا عدد عوض شد، فقط با یه قدم!', 'حالا گربه‌ی خوابیده، گربه‌ی سیاه، گربه از پشت. هیچ‌کس نمی‌تونه برای همه‌ش قانون بنویسه.', 'واسه همین به جای قانون، بهش نمونه نشون می‌دیم. یعنی یاد می‌گیره.'], next: lesson('ai', 'بریم به یه ربات یاد بدیم') }
    : { title: 'یه قدم', say: ['اگه گربه یه ذره بره اون‌ورتر، هنوز گربه‌ست؟', 'اول حدس بزن چند تا عدد عوض می‌شه، بعد بزن.'], next: press('یه قدم', 'move', { d: 1 }) }),
  note: { name: 'یه قدم', min: 3, goal: 'بفهمه چرا با قانون نمی‌شه و یادگیری لازمه.', ask: [['پس گوشی چطور صورتم رو می‌شناسه؟', 'با کلی عددِ یادگرفته که به جای تک‌تکِ نقطه‌ها، دنبالِ شکل‌ها می‌گردن. توی درسِ «چشمِ ربات» می‌بینیمش.']], family: 'هر کی یه چیزِ توی خونه رو فقط با سه تا عدد تعریف کنه، مثلاً وزن و قد و تعدادِ پایه. بقیه حدس بزنن.' },
  draw(g, l) {
    const now = cat(16, l.dx), diff = now.map((v, i) => v !== A[i]);
    [['قبل', A, 63], ['الان', now, 3]].forEach(([name, img, x], k) => {
      g.card(x, 14, 54, 54); g.dots(img, 16, x + 2, 16, 50); g.text(name, x + 27, 8, 6);
      if (k && l.dx) diff.forEach((d, i) => d && g.box(x + 2 + (i % 16) * 3.125, 16 + Math.floor(i / 16) * 3.125, 3.125, 3.125, null, 0.2, RED, 0.45));
    });
    g.bar(10, 80, 100, 7, g.ease('bar', changed(l.dx) / 256), RED); g.text(`${fa(changed(l.dx))} از ۲۵۶`, 60, 93, 6);
  },
};
export const see = { name: 'کامپیوتر چی می‌بینه؟', door: 'عددِ ۱، سیب و گربه', screens: [ones, fruit, nearby, zoom, secret, step] };
