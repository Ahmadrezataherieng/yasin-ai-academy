// "Hunting bugs": a robot that does exactly what is written, and code an AI got wrong.
import { words, row, btn, pick, hint, miss, mission, beat, act, go, good, bad, whole, fa, C } from './kit.js';

export const STEPS = [
  ['آب رو جوش بیار', '🔥'], ['چای خشک رو بریز توی قوری', '🍃'], ['آبِ جوش رو بریز توی قوری', '🫖'], ['پنج دقیقه صبر کن', '⏳'], ['چای رو بریز توی لیوان', '☕'],
];
const NEEDS = [[], [], [0, 1], [2], [3]];
const OOPS = ['', '', 'آبِ جوش یا چایِ خشک ندارم!', 'صبر کردم … ولی توی قوری که هنوز هیچی نیست!', 'هیچی نریخت! چای هنوز آماده نیست.'];
/** The place of the first line that cannot work yet, or -1. */
export const stuck = (list) => list.findIndex((x, i) => NEEDS[x].some((n) => list.indexOf(n) > i));
export const WASH = [1, 2, 10, 1000, 1000000];
export const AGES = [8, 10, 13];
export const SIGNS = { '>': (a) => a > 10, '<': (a) => a < 10, '>=': (a) => a >= 10 };
const WISH = (a) => a >= 10; // what the sign on the wall says
export const BULBS = 16;
export const DEAD = [11, 4, 14];
/** What the AI wrote, and what it writes after his hint. */
export const first = (a, b, c) => { let best = a; if (b > best) best = b; return best; }; // c was forgotten
export const second = (a, b, c) => { let best = a; if (b > best) best = b; if (c > best) best = c; return best; };

const code = (id, x, y, w, t, rest = {}) => ({ id, x, y, w, h: 0.95, t, c: '#14233f', ink: '#e7f0ff', code: true, ...rest });

export default {
  id: 'bug', name: 'شکارِ باگ', about: 'کامپیوتر دقیقاً همونی رو می‌کنه که نوشتی',
  screens: ['tea', 'wash', 'gate', 'half', 'big'],
  init: () => ({ list: [4, 1, 0, 3, 2], sel: null, ran: false, w: 0, fixed: false, cure: null, sign: '>', seen: [], g: 0, lo: 0, hi: BULBS - 1, asks: 0, last: null, n: [3, 7, 5], run: null, caught: false, v2: false }),
  keep: [],
  on: {
    'l.line': (l, s, a) => {
      if (s !== 'tea' || !whole(a.i, 0, 4) || (l.ran && stuck(l.list) < 0)) return l;
      if (l.sel === null) return { ...l, sel: a.i, ran: false };
      const list = [...l.list];
      [list[l.sel], list[a.i]] = [list[a.i], list[l.sel]];
      return { ...l, list, sel: null, ran: false };
    },
    'l.run': (l, s) => {
      if (s === 'tea') return (stuck(l.list) < 0 ? good : bad)(l, { ran: true, sel: null });
      return s === 'big' ? { ...l, run: (l.v2 ? second : first)(...l.n), caught: l.caught || (!l.v2 && first(...l.n) !== second(...l.n)), ...(first(...l.n) !== second(...l.n) ? { ok: l.ok + 1 } : {}) } : l;
    },
    'l.help': (l, s) => {
      if (s !== 'tea') return l;
      const i = l.list.findIndex((x, k) => x !== k);
      if (i < 0) return l;
      const list = [...l.list];
      const k = list.indexOf(i);
      [list[i], list[k]] = [list[k], list[i]];
      return { ...l, list, sel: null, ran: false };
    },
    'l.wash': (l, s) => (s === 'wash' && !l.fixed && l.w < WASH.length ? { ...l, w: l.w + 1 } : l),
    'l.cure': (l, s, a) => (s !== 'wash' || !l.w || l.fixed || !whole(a.i, 0, 2) ? l : a.i === 1 ? good(l, { cure: 1, fixed: true }) : bad(l, { cure: a.i })),
    'l.age': (l, s, a) => (s === 'gate' && AGES.includes(a.v) ? { ...l, seen: [...new Set([...l.seen, a.v])], g: a.v, ...(SIGNS[l.sign](a.v) === WISH(a.v) ? { ok: l.ok + 1 } : { no: l.no + 1 }) } : l),
    'l.sign': (l, s, a) => (s === 'gate' && Object.hasOwn(SIGNS, a.v) && a.v !== l.sign ? { ...l, sign: a.v, seen: [], g: 0 } : l),
    'l.bulb': (l, s, a) => {
      if (s !== 'half' || !whole(a.i, 0, BULBS - 1) || l.lo === l.hi || a.i < l.lo || a.i > l.hi) return l;
      const on = a.i < DEAD[l.g % DEAD.length];
      const next = { ...l, asks: l.asks + 1, last: a.i, lo: on ? a.i + 1 : l.lo, hi: on ? l.hi : a.i };
      return next.lo === next.hi ? good(next) : next;
    },
    'l.more': (l, s) => (s === 'half' && l.lo === l.hi ? { ...l, g: l.g + 1, lo: 0, hi: BULBS - 1, asks: 0, last: null } : l),
    'l.up': (l, s, a) => (s === 'big' && whole(a.i, 0, 2) ? { ...l, n: l.n.map((x, i) => (i === a.i ? (x + 1) % 10 : x)), run: null } : l),
    'l.tell': (l, s) => (s === 'big' && l.caught && !l.v2 ? { ...l, v2: true, run: null } : l),
  },
  scene(l, s) {
    if (s === 'tea') {
      const at = l.ran ? stuck(l.list) : -1;
      const fine = l.ran && at < 0;
      return { view: [10.4, 9], items: [
        ...l.list.map((x, i) => ({ id: `s${x}`, x: 0.9, y: 3.2 - i * 1.55, w: 8, h: 1.3, t: `${STEPS[x][1]} ${STEPS[x][0]}`, c: at === i ? C.rose : l.sel === i ? C.yellow : l.ran && (at < 0 || i < at) ? C.mint : C.white, up: l.sel === i, act: { type: 'l.line', i } })),
        ...l.list.map((_, i) => ({ id: `n${i}`, x: 4.3 - 8.8, y: 3.2 - i * 1.55, w: 0.9, h: 0.9, t: fa(i + 1), c: C.ink, ink: '#fff' })),
      ].concat(fine ? [{ id: 'cup', kind: 'emoji', x: 2.8, y: -4.15, h: 1.1, t: '🎉' }] : []) };
    }
    if (s === 'wash') return { view: [10, 9], items: [
      { id: 'bot', kind: 'robot', x: 2.4, y: 0.1, h: 4.3, c: C.teal, face: l.fixed ? 'ok' : l.w > 2 ? 'oops' : 'ok' },
      ...Array.from({ length: l.fixed ? 0 : Math.min(9, l.w * 2) }, (_, i) => ({ id: `f${i}`, kind: 'emoji', x: 2.4 + Math.sin(i * 2.1) * (1.4 + i * 0.1), y: 1.6 + Math.cos(i * 1.3) * 1.5, h: 0.9, z: 1.2, t: '🫧' })),
      ...[['۱. موهات رو بشور'], ['۲. آب بکش'], [l.fixed ? '۳. یه بارِ دیگه تکرار کن' : '۳. تکرار کن']].map(([t], i) => ({ id: `w${i}${i === 2 && l.fixed}`, x: -2.35, y: 2.6 - i * 1.3, w: 4.9, h: 1.05, t, c: i === 2 ? (l.fixed ? C.mint : C.yellow) : C.white })),
      { id: 'count', x: -2.35, y: -2.5, w: 4.9, h: 1.5, t: l.fixed ? 'تموم شد!' : l.w ? `بارِ ${fa(WASH[l.w - 1])}` : 'هنوز شروع نکرده', c: C.ink, ink: '#fff' },
    ] };
    if (s === 'gate') return { view: [10, 9], items: [
      { id: 'sign', x: 0, y: 3.4, w: 8.6, h: 1.3, t: '🎢 از ۱۰ سال به بالا', c: C.yellow },
      code('code', 0, 1.7, 8.6, `if (age ${l.sign} 10) open()`, { h: 1.3 }),
      ...AGES.flatMap((v, i) => {
        const x = 3 - i * 3;
        const seen = l.seen.includes(v);
        const on = SIGNS[l.sign](v);
        return [{ id: `k${v}`, kind: 'emoji', x, y: -1, h: 1.9, t: ['👦', '🧒', '🧑'][i], under: `${fa(v)} ساله`, act: { type: 'l.age', v }, up: l.g === v }, { id: `r${v}${seen && on}`, x, y: -3.5, w: 2.5, h: 0.95, t: !seen ? '؟' : on ? 'بفرما' : 'برو خونه', c: !seen ? C.grey : on === WISH(v) ? C.mint : C.rose, act: { type: 'l.age', v } }];
      }),
    ] };
    if (s === 'half') {
      const dead = DEAD[l.g % DEAD.length];
      const done = l.lo === l.hi;
      const spot = (i) => ({ x: 4 - (i % 4) * 2.65, y: 3.1 - Math.floor(i / 4) * 2.05 });
      const wire = Array.from({ length: BULBS - 1 }, (_, i) => ({ id: `z${i}`, kind: 'line', a: [spot(i).x, spot(i).y], b: [spot(i + 1).x, spot(i + 1).y], c: '#4b5875', z: -0.1 }));
      return { view: [10.6, 9.2], items: [...wire, ...Array.from({ length: BULBS }, (_, i) => {
        const known = i < l.lo ? 'on' : i > l.hi || (i === l.hi && l.asks && i >= dead) ? 'off' : '';
        return { id: `u${i}`, ...spot(i), w: 1.35, h: 1.35, t: done && i === dead ? '💥' : known === 'on' ? '💡' : fa(i + 1), c: done && i === dead ? C.red : known === 'on' ? '#ffe27a' : known === 'off' ? '#8996ad' : C.white, act: { type: 'l.bulb', i }, up: i === l.last };
      })] };
    }
    const right = second(...l.n);
    return { view: [10, 9.4], items: [
      ...(l.v2 ? ['best = a', 'if (b > best) best = b', 'if (c > best) best = c'] : ['best = a', 'if (b > best) best = b']).map((t, i) => code(`c${i}`, 0, 3.9 - i * 1.1, 8.8, t, i === 2 ? { c: '#1d5a3c' } : {})),
      ...l.n.map((v, i) => ({ id: `v${i}`, x: -3 + i * 3, y: -0.9, w: 2.1, h: 2.1, t: fa(v), c: [C.sky, C.cream, C.rose][i], act: { type: 'l.up', i } })),
      ...['a', 'b', 'c'].map((t, i) => code(`m${i}`, -3 + i * 3, -2.45, 1, t, { h: 0.8 })),
      { id: 'out', x: 0, y: -3.95, w: 8.6, h: 1.2, t: l.run === null ? 'بزرگ‌ترین = ؟' : `بزرگ‌ترین = ${fa(l.run)}`, c: l.run === null ? C.grey : l.run === right ? C.mint : C.rose, act: { type: 'l.run' } },
    ] };
  },
  panel(l, s) {
    if (s === 'tea') {
      const at = stuck(l.list);
      if (l.ran && at < 0) return words('نوشِ جان!', 'همون پنج تا خط بود. فقط ترتیبش عوض شد. ترتیب، خودش یه بخشِ برنامه‌ست.');
      return words('چایِ عجیب', l.ran ? '' : 'این دستورِ چایِ رباته. ربات فکر نمی‌کنه، خط‌به‌خط اجرا می‌کنه. جای خط‌ها رو درست کن: یکی رو بزن، بعد اون یکی رو.', l.ran ? miss(`خطِ ${fa(at + 1)}: ${OOPS[l.list[at]]}`) + '<p>دو تا خط رو بزن تا جاشون عوض بشه.</p>' : '', row(btn({ type: 'l.run' }, 'اجرا کن', 'main'), btn({ type: 'l.help' }, 'کمک', 'small')));
    }
    if (s === 'wash') return l.fixed ? words('بالاخره اومد بیرون', 'این باگ اسم داره: <b>حلقه‌ی بی‌پایان</b>. برنامه باید بدونه کِی تموم می‌شه.') : words('باگِ روی شامپو', l.w < 3 ? 'روی بعضی شامپوها نوشته: بشور، آب بکش، تکرار کن. ربات هم اجرا می‌کنه!' : 'هنوز توی حمومه! کسی نگفت کِی بس کنه. کدوم خط نجاتش می‌ده؟', l.w < WASH.length ? row(btn({ type: 'l.wash' }, l.w ? 'ادامه بده' : 'شروع', 'main')) : '', l.w > 2 ? row(...['تندتر تکرار کن', 'یه بارِ دیگه تکرار کن', 'همیشه تکرار کن'].map((t, i) => pick({ type: 'l.cure', i }, t, l.cure === i))) : '', l.cure !== null ? miss('باز هم نمی‌دونه کِی تموم می‌شه.') : '');
    if (s === 'gate') {
      const wrong = l.seen.find((v) => SIGNS[l.sign](v) !== WISH(v));
      const all = AGES.every((v) => l.seen.includes(v));
      if (all && wrong === undefined) return words('همه راضی!', 'علامتِ <bdo dir="ltr">&gt;=</bdo> یعنی «بزرگ‌تر یا مساوی». باگ فقط جا موندنِ یه مساوی بود!', hint('برنامه‌نویس‌ها همیشه عددِ لبِ مرز رو امتحان می‌کنن.'));
      return words(wrong !== undefined ? `${fa(wrong)} ساله گیر کرد!` : 'دربونِ شهربازی', wrong !== undefined ? 'تابلو یه چیز می‌گه، کد یه چیزِ دیگه. علامت رو عوض کن و دوباره هر سه رو امتحان کن.' : 'کد باید همون کاری رو بکنه که تابلو می‌گه. روی هر سه نفر بزن و امتحانش کن.', wrong !== undefined || l.sign !== '>' ? row(...Object.keys(SIGNS).map((v) => pick({ type: 'l.sign', v }, `<bdo dir="ltr">${v.replace('<', '&lt;').replace('>', '&gt;')}</bdo>`, l.sign === v))) : '');
    }
    if (s === 'half') return l.lo === l.hi ? words(`لامپِ ${fa(l.hi + 1)}!`, `با ${fa(l.asks)} تا سؤال، از بینِ ۱۶ تا. ${l.asks > 4 ? 'با ۴ تا هم می‌شه. چجوری؟' : 'استادی! هر بار نصف کردی: ۱۶، ۸، ۴، ۲، ۱.'}`, row(btn({ type: 'l.more' }, 'یه ریسه‌ی دیگه', 'main'))) : words('ریسه‌ی خراب', l.asks ? `از این‌جا به بعد رو هنوز نمی‌دونیم: ${fa(l.hi - l.lo + 1)} تا لامپ مونده.` : 'یکی سوخته و برق به بعدی‌هاش نمی‌رسه. روی یه لامپ بزن تا ببینی برق تا اون‌جا میاد یا نه. با کمترین سؤال پیداش کن!', l.asks ? hint(`سؤال‌ها: ${fa(l.asks)}`) : '');
    if (l.v2) return words(l.run === null ? 'نسخه‌ی دوم' : 'حالا درسته', l.run === null ? 'هوش مصنوعی یه خط اضافه کرد. باور نکن، دوباره امتحان کن!' : 'تو باگِ یه هوش مصنوعی رو گرفتی. کدش رو اون نوشت، ولی مغزِ کار تو بودی.', row(btn({ type: 'l.run' }, 'اجرا کن', 'main')), l.run !== null ? mission('این هفته یه دستور برای مامان یا بابا بنویس (مثلاً ساندویچ). دقیقاً همون رو اجرا کنن، بدونِ فکر!') : '');
    if (l.caught) return words('مچش رو گرفتی!', `بزرگ‌ترین ${fa(second(...l.n))} بود، اون گفت ${fa(l.run ?? first(...l.n))}. کدوم عدد رو اصلاً نگاه نکرده؟`, row(btn({ type: 'l.tell' }, 'بهش بگو درستش کنه', 'main')));
    return words('هوش مصنوعی کد نوشته', `می‌گه این کد بزرگ‌ترین عدد رو پیدا می‌کنه. ${l.run === null ? 'سه تا عدد پیدا کن که لوش بدن! روی عددها بزن تا عوض بشن.' : 'این دفعه درست گفت. یه سه‌تاییِ بدجنس‌تر امتحان کن!'}`, row(btn({ type: 'l.run' }, 'اجرا کن', 'main')));
  },
  beat(l, s) {
    if (s === 'tea') return l.ran && stuck(l.list) < 0 ? beat('ترتیب مهمه', ['ربات احمق نیست، فقط حرف‌گوش‌کنه. باگ یعنی ما یه چیز رو بد گفتیم.'], go(1, 'باگِ روی شامپو')) : beat('چایِ رباتی', ['این ربات هیچی رو خودش حدس نمی‌زنه. دقیقاً همون که نوشته.', 'اول اجرا کن ببین کجا گند می‌زنه، بعد درستش کن.', '> روی دو تا خط بزنه، جاشون عوض می‌شه.'], l.ran ? act('یه کمک', 'l.help') : act('اجرا کن', 'l.run'), { answer: 'آب جوش، چای خشک (این دو تا جابه‌جا هم می‌شن)، آب توی قوری، صبر، لیوان.' });
    if (s === 'wash') return l.fixed ? beat('حلقه‌ی بی‌پایان', ['وقتی یه برنامه هنگ می‌کنه، خیلی وقت‌ها همینه: یه جایی داره تا ابد تکرار می‌شه.'], go(2, 'باگِ یه‌حرفی')) : beat('شامپو', ['تو روی شامپو چی می‌خونی؟ آدم می‌فهمه منظورش دو باره. ربات چی؟', l.w ? 'کِی میاد بیرون؟' : 'بزن شروع!'], l.w < 3 ? act('ادامه بده', 'l.wash') : act('یه بارِ دیگه تکرار کن', 'l.cure', { i: 1 }));
    if (s === 'gate') return l.sign === '>=' && AGES.every((v) => l.seen.includes(v)) ? beat('لبِ مرز', ['فقط یه علامتِ = کم بود و یه نفر پشتِ در موند.', 'شکارچیِ باگ همیشه می‌پرسه: درست روی خودِ عدد چی می‌شه؟'], go(3, 'کارآگاهِ لامپ‌ها')) : beat('دربون', ['این کدِ واقعیه، همین‌جا هم داره اجرا می‌شه. یعنی: اگه سن بزرگ‌تر از ۱۰ بود، در رو باز کن.', 'تابلو رو بخون. هر سه نفر رو امتحان کن. به کی ظلم می‌شه؟'], l.sign === '>=' ? act('بقیه رو هم امتحان کن', 'l.age', { v: AGES.find((v) => !l.seen.includes(v)) }) : l.seen.includes(10) ? act('بزرگ‌تر یا مساوی', 'l.sign', { v: '>=' }) : act('۱۰ ساله رو امتحان کن', 'l.age', { v: 10 }), { answer: 'علامتِ <bdo dir="ltr">&gt;=</bdo>، یعنی بزرگ‌تر یا مساوی.' });
    if (s === 'half') return l.lo === l.hi ? beat('نصف کن، نصف کن', ['با نصف کردن، توی یه برنامه‌ی هزار خطی هم با ۱۰ تا سؤال باگ رو پیدا می‌کنی!', 'چرا ده تا؟ یادته ۲، ۴، ۸، ۱۶ …؟'], go(4, 'حالا مچِ هوش مصنوعی رو بگیر')) : beat('ریسه', ['می‌تونی یکی‌یکی بری، ولی یه راهِ خیلی زرنگ‌تر هست. اولین سؤالت رو کجا می‌زنی؟', '> نگو وسط! بذار خودش کشف کنه. دفعه‌ی دوم حتماً بهتر می‌شه.'], act('وسطش رو بپرس', 'l.bulb', { i: Math.floor((l.lo + l.hi) / 2) }), { answer: `لامپِ ${fa(DEAD[l.g % DEAD.length] + 1)} سوخته.` });
    return l.v2 ? beat('اعتماد، ولی با امتحان', ['هوش مصنوعی الان کلی کد می‌نویسه. کارِ آدمِ حرفه‌ای چیه؟ امتحان کردن و پیدا کردنِ جایی که می‌شکنه.'], l.run === null ? act('اجرا کن', 'l.run') : undefined) : l.caught ? beat('گیر افتاد', ['کدوم خط جا افتاده؟', '> کد فقط a و b رو نگاه می‌کنه. c رو یادش رفته.'], act('بهش بگو', 'l.tell')) : beat('کدِ هوش مصنوعی', ['این کد رو مثلاً یه هوش مصنوعی نوشته و خیلی هم مطمئنه.', 'تو فقط با عوض کردنِ عددها ثابت کن که غلطه.'], l.run === null && l.n[2] !== 5 ? act('اجرا کن', 'l.run') : act('عددِ سوم رو زیاد کن', 'l.up', { i: 2 }), { answer: 'c باید از هر دو تا بزرگ‌تر باشه، مثلاً ۳، ۷، ۹.' });
  },
  notes: [
    { name: 'چایِ رباتی', min: 4, goal: 'بفهمه کامپیوتر منظور رو نمی‌فهمه، فقط نوشته رو اجرا می‌کنه.', ask: [['چرا بهش می‌گن باگ؟', 'باگ یعنی حشره. سالِ ۱۹۴۷ توی کامپیوترِ Harvard Mark II واقعاً یه شب‌پره پیدا کردن و چسبوندنش توی دفتر! خودِ کلمه از قبل‌تر هم بود.']], family: 'یکی ربات بشه، بقیه با دستور ببرنش تا آشپزخونه.' },
    { name: 'باگِ شامپو', min: 3, goal: 'حلقه‌ی بی‌پایان رو بشناسه.', ask: [['کامپیوتر خسته نمی‌شه؟', 'نه، ولی بقیه‌ی کارها معطل می‌مونن. همونه که می‌گیم هنگ کرد.']], family: 'توی خونه یه دستورِ دیگه پیدا کنید که نمی‌گه کِی تموم می‌شه.' },
    { name: 'لبِ مرز', min: 4, goal: 'فرقِ «بزرگ‌تر» و «بزرگ‌تر یا مساوی» رو با یه آدمِ واقعی حس کنه.', ask: [['برنامه‌نویس‌های واقعی هم این اشتباه رو می‌کنن؟', 'هر روز! یکی از معروف‌ترین باگ‌های دنیاست.']], family: 'قانون‌های خونه رو چک کنید: «قبل از ۸» یعنی خودِ ۸ هم می‌شه؟' },
    { name: 'ریسه', min: 4, goal: 'راهِ نصف کردن رو خودش کشف کنه.', ask: [['اسمش چیه؟', 'جست‌وجوی دودویی. توی دفترِ تلفن هم همین کار رو می‌کردن.']], family: 'یه عدد بینِ ۱ و ۱۰۰ توی ذهنت. با حداکثر ۷ تا سؤال پیداش کنید.' },
    { name: 'مچ‌گیری', min: 5, goal: 'خودش ورودی‌ای پیدا کنه که کدِ غلط رو لو بده.', ask: [['پس کدِ هوش مصنوعی به درد نمی‌خوره؟', 'چرا، خیلی هم کمک می‌کنه. ولی باید امتحانش کنی، همون‌طور که کدِ خودت رو.']], family: 'هر کس یه «دستورِ ساندویچ» بنویسه و یکی دیگه عیناً اجراش کنه.' },
  ],
};
