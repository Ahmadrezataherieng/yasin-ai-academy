// "The crazy knob": chance, temperature, and why a robot invents things.
import { words, row, btn, pick, hint, miss, mission, beat, act, go, good, bad, roll, fa, C } from './kit.js';

export const FOOD = [['نون و پنیر', '🧀', 0.55], ['تخم‌مرغ', '🍳', 0.25], ['حلیم', '🥣', 0.15], ['جوراب', '🧦', 0.05]];
export const HEATS = [['یخ', 0.12, C.blue], ['معمولی', 1, C.teal], ['آتیش', 4, C.red]];
/** What the knob really does: small T makes the favourite stronger, big T makes all alike. */
export function warm(list, t) {
  const top = Math.max(...list);
  const p = list.map((x) => (x / top) ** (1 / t));
  const all = p.reduce((a, b) => a + b, 0);
  return p.map((x) => x / all);
}
export function draw(list, seed) {
  const [next, x] = roll(seed);
  let sum = 0;
  const i = list.findIndex((p) => (sum += p) > x);
  return [next, i < 0 ? list.length - 1 : i];
}
const TALE = [
  [['یه گربه', 0.6], ['یه پیرمرد', 0.25], ['یه یخچال', 0.1], ['یه ابرِ عصبانی', 0.05]],
  [['رفت مغازه', 0.6], ['رفت مدرسه', 0.25], ['رفت ته دریا', 0.1], ['رفت توی یه پرتقال', 0.05]],
  [['شیر خرید', 0.6], ['چرت زد', 0.25], ['با ماه شطرنج زد', 0.1], ['قابلمه رو بوسید', 0.05]],
  [['و برگشت خونه.', 0.6], ['و خندید.', 0.25], ['و تبدیل به قاشق شد.', 0.1], ['و زمستون رو قورت داد.', 0.05]],
];
export const JOBS = [['پولِ خریدِ امروز رو جمع بزن', '🧾', 0], ['یه اسمِ خنده‌دار برای جوجه پیدا کن', '🐥', 2], ['بگو این دارو رو چند بار بخورم', '💊', 0], ['یه موجودِ عجیب برای قصه بساز', '👾', 2]];
/** Question, what it would say, how sure it is, can it know that at all? */
export const ASKS = [['پایتختِ ایران؟', 'تهران', 96, true], ['آب کِی یخ می‌زنه؟', 'صفر درجه', 91, true], ['بزرگ‌ترین حیوونِ دنیا؟', 'نهنگِ آبی', 84, true], ['الان توی جیبم چیه؟', 'کلید', 31, false], ['اسمِ گربه‌ی همسایه؟', 'پیشی', 22, false]];
export const LINES = [10, 60, 99];
export const answered = (l) => ASKS.map((x) => l.line !== null && x[2] >= LINES[l.line]);
export const sane = (l) => l.line !== null && answered(l).every((on, i) => on === ASKS[i][3]);

const bars = (list, { base = -2.6, tall = 5, act: press, counts } = {}) => list.flatMap(([name, icon, p], i) => {
  const x = (list.length - 1) * 1.2 - i * 2.4;
  const h = Math.max(0.08, p * tall);
  return [
    { id: `b${i}`, kind: 'bar', x, y: base + h / 2, w: 1.7, h, c: [C.blue, C.teal, C.purple, C.pink][i] },
    { id: `e${i}`, kind: 'emoji', x, y: base - 0.85, h: 1.3, t: icon, under: name, act: press },
    { id: `n${i}`, x, y: base + h + 0.5, w: 1.7, h: 0.75, t: counts ? `${fa(counts[i])} بار` : `٪${fa(Math.round(p * 100))}`, c: C.white },
  ];
});
const knob = (l) => row(...HEATS.map(([name], i) => pick({ type: 'l.heat', i }, `${['🧊', '🙂', '🔥'][i]} ${name}`, l.heat === i)));

export default {
  id: 'heat', name: 'دکمه‌ی دیوونگی', about: 'چرا جوابش هر بار فرق می‌کنه؟',
  screens: ['jar', 'knob', 'tale', 'fit', 'sure'],
  init: () => ({ seed: 7, out: [], heat: 1, n: null, tale: null, tried: [], j: 0, wrong: false, line: null }),
  keep: ['seed'],
  on: {
    'l.say': (l, s) => {
      if (s !== 'jar') return l;
      const [seed, i] = draw(FOOD.map((x) => x[2]), l.seed);
      return { ...l, seed, out: [...l.out, i].slice(-8) };
    },
    'l.heat': (l, s, a) => (['knob', 'tale'].includes(s) && HEATS[a.i] && l.heat !== a.i ? { ...l, heat: a.i, n: null, tale: null } : l),
    'l.ten': (l, s) => {
      if (s !== 'knob') return l;
      const p = warm(FOOD.map((x) => x[2]), HEATS[l.heat][1]);
      const n = [0, 0, 0, 0];
      let { seed } = l;
      for (let k = 0, i; k < 20; k++) ([seed, i] = draw(p, seed)), n[i]++;
      return good(l, { seed, n, tried: [...new Set([...l.tried, l.heat])] });
    },
    'l.tale': (l, s) => {
      if (s !== 'tale') return l;
      let { seed } = l;
      const tale = TALE.map((list) => { let i; [seed, i] = draw(warm(list.map((x) => x[1]), HEATS[l.heat][1]), seed); return i; });
      return good(l, { seed, tale });
    },
    'l.job': (l, s, a) => (s !== 'fit' || l.j >= JOBS.length || ![0, 2].includes(a.v) ? l : a.v === JOBS[l.j][2] ? good(l, { j: l.j + 1, wrong: false }) : bad(l, { wrong: true })),
    'l.line': (l, s, a) => {
      if (s !== 'sure' || LINES[a.i] === undefined || l.line === a.i) return l;
      const next = { ...l, line: a.i };
      return (sane(next) ? good : bad)(next);
    },
  },
  scene(l, s) {
    if (s === 'jar') return { view: [10, 9.6, 0, 0.3], items: [{ id: 'q', x: 0, y: 4, w: 9, h: 1.3, t: `صبحونه ${l.out.length ? FOOD[l.out.at(-1)][0] : '…'} خوردم`, c: C.cream }, ...bars(FOOD, { act: { type: 'l.say' } })] };
    if (s === 'knob') {
      const p = warm(FOOD.map((x) => x[2]), HEATS[l.heat][1]);
      return { view: [10, 9.6, 0, 0.3], items: [{ id: 'q', x: 0, y: 4.1, w: 5, h: 1.1, t: `حرارت: ${HEATS[l.heat][0]}`, c: HEATS[l.heat][2], ink: '#fff' }, ...bars(FOOD.map(([a, b], i) => [a, b, p[i]]), { counts: l.n, tall: 4.6 })] };
    }
    if (s === 'tale') return { view: [10, 8.6], items: [
      { id: 'bot', kind: 'robot', x: 0, y: 2.35, h: 2.6, c: HEATS[l.heat][2], face: l.tale ? 'talk' : 'ok' },
      ...(l.tale ? l.tale.map((i, k) => ({ id: `t${k}-${i}-${l.heat}`, x: 0, y: 0.3 - k * 1.15, w: 7.6, h: 0.98, t: TALE[k][i][0], c: [C.white, C.sky, C.cream, C.rose][i] })) : [{ id: 'wait', x: 0, y: -1.2, w: 6, h: 1.3, t: 'یکی بود، یکی نبود …', c: C.white, act: { type: 'l.tale' } }])] };
    if (s === 'fit') return { view: [10, 8], items: JOBS.map(([t, icon, v], i) => ({ id: `j${i}`, x: 0, y: 2.9 - i * 1.9, w: 8.8, h: 1.55, t: `${icon} ${t}`, c: i < l.j ? (v ? C.rose : C.sky) : i === l.j ? C.yellow : C.white, up: i === l.j })) };
    const on = answered(l);
    return { view: [10.4, 9.6], items: [...ASKS.flatMap(([q, a, p], i) => {
      const y = 3.6 - i * 1.85;
      const w = 9.2 * (p / 100);
      return [{ id: `q${i}`, x: 2.25, y: y + 0.32, w: 5, h: 0.95, t: q, c: C.white }, { id: `a${i}`, x: -2.75, y: y + 0.32, w: 4.3, h: 0.95, t: l.line === null ? '…' : on[i] ? a : 'نمی‌دونم', c: l.line === null ? C.grey : on[i] === ASKS[i][3] ? C.mint : C.rose }, { id: `r${i}`, kind: 'bar', x: 4.75 - w / 2, y: y - 0.42, w, h: 0.28, c: p > 50 ? C.green : C.red }];
    }), ...(l.line === null ? [] : [{ id: 'cutline', kind: 'line', a: [4.75 - 0.092 * LINES[l.line], 4.5], b: [4.75 - 0.092 * LINES[l.line], -4.7], c: C.ink, z: 0.5 }])] };
  },
  panel(l, s) {
    if (s === 'jar') return words('یه تاسِ کج', l.out.length ? `گفت: ${l.out.map((i) => FOOD[i][1]).join(' ')}` : 'ربات برای کلمه‌ی بعدی تاس می‌ندازه. ولی تاسش کجه: نون و پنیر خیلی بیشتر میاد.', row(btn({ type: 'l.say' }, l.out.length ? 'یه بار دیگه' : 'تاس بنداز', 'main')), l.out.length > 3 ? hint('سؤال همونه، جواب هی عوض می‌شه!') : '');
    if (s === 'knob') return words('حرارت رو بچرخون', l.n ? ['بیستا جواب، تقریباً همه‌ش یکی! مطمئن، ولی حوصله‌سربر.', 'بیشترش معمولی، گاهی یه چیزِ تازه.', 'جوراب هم اومد توی بشقاب! خلاق، ولی خطرناک.'][l.heat].replace('بیستا', 'بیست تا') : 'یخ باشه، ستونِ بلند بلندتر می‌شه. آتیش باشه، همه هم‌قد می‌شن.', knob(l), row(btn({ type: 'l.ten' }, 'بیست بار بگو', 'main')));
    if (s === 'tale') return words('قصه‌گوی دیوونه', l.tale ? ['قصه‌ی یخ: درسته، ولی خوابمون برد.', 'معمولی: یه کم غافلگیری.', 'آتیش! این رو هیچ‌کس تا حالا نگفته.'][l.heat] : 'همون ربات، همون کلمه‌ها. فقط دکمه رو بچرخون و گوش کن.', knob(l), row(btn({ type: 'l.tale' }, 'قصه بگو', 'main')));
    if (s === 'fit') return l.j < JOBS.length ? words('یخ یا آتیش؟', JOBS[l.j][0], row(btn({ type: 'l.job', v: 0 }, '🧊 یخ'), btn({ type: 'l.job', v: 2 }, '🔥 آتیش')), l.wrong ? miss(JOBS[l.j][2] ? 'این‌جوری همیشه همون جوابِ تکراری رو می‌ده.' : 'این‌جا نباید شانسی جواب بده!') : '') : words('دستت اومد', 'کارِ دقیق یخ می‌خواد، کارِ خلاق آتیش. آدمِ حرفه‌ای می‌دونه کِی کدوم.');
    return words(sane(l) ? 'رباتِ راستگو!' : 'از کِی بگه «نمی‌دونم»؟', l.line === null ? 'نوارِ هر سؤال یعنی چقدر مطمئنه. کوتاه باشه، داره حدس می‌زنه! خط رو کجا بکشیم؟' : ['همه رو جواب داد، حتی چیزی که محاله بدونه. به این می‌گن <b>توهم</b>.', 'سؤال‌های واقعی رو جواب داد، الکی‌ها رو گفت نمی‌دونم.', 'اون‌قدر ترسو شد که پایتختِ ایران رو هم نگفت!'][l.line], row(...LINES.map((x, i) => pick({ type: 'l.line', i }, `٪${fa(x)}`, l.line === i))), sane(l) ? mission('حواست باشه: ربات گاهی با اطمینان هم غلط می‌گه. امروز یه جوابش رو از یه جای دیگه چک کن.') : '');
  },
  beat(l, s) {
    if (s === 'jar') return l.out.length < 4 ? beat('تاسِ کج', ['یادته رباتِ سخنگو تیکه‌ی بعدی رو شانسی برمی‌داشت؟ حالا شانسش رو می‌بینیم.', 'صبحونه چی خوردم؟ حدس بزن بعدی چی میاد!', '> چند بار بزنه. جوراب خیلی کم میاد، ولی میاد.'], act('تاس بنداز', 'l.say')) : beat('یه سؤال، چند تا جواب', ['همون سؤال بود، ولی جواب عوض شد. پس اگه دو نفر یه چیز بپرسن، ممکنه دو تا جواب بگیرن!'], go(1, 'می‌شه شانس رو عوض کرد؟'));
    if (s === 'knob') return l.tried.length < 2 ? beat('دکمه‌ی دیوونگی', ['این دکمه توی ربات‌های واقعی هم هست. اسمش Temperature ـه، یعنی حرارت.', 'اول یخ رو بزن و بیست بار بپرس. بعد آتیش.'], l.heat === 1 && !l.n ? act('یخش کن', 'l.heat', { i: 0 }) : l.n ? act('آتیشش کن', 'l.heat', { i: 2 }) : act('بیست بار بگو', 'l.ten')) : beat('یخ و آتیش', ['کدوم بهتره؟', '> جوابِ درست: بستگی داره. بذار خودش بهش برسه.'], go(2, 'بدیمش دستِ قصه‌گو'));
    if (s === 'tale') return beat('قصه‌گو', l.tale ? ['این قصه رو با صدای گزارشگرِ فوتبال بخون!', 'کدوم حرارت قصه‌ی بهتری می‌سازه؟'] : ['چهار تا تیکه‌ست، هر کدوم با همون تاس.', 'حرارت رو خودت انتخاب کن.'], l.tale ? go(3, 'حالا کارِ جدی') : act('قصه بگو', 'l.tale'));
    if (s === 'fit') return l.j < JOBS.length ? beat('کدوم برای کدوم؟', [`کارِ بعدی: ${JOBS[l.j][0]}. یخ یا آتیش؟`, 'چرا؟'], null, { answer: JOBS[l.j][2] ? 'آتیش، چون جوابِ تازه می‌خوایم.' : 'یخ، چون فقط یه جوابِ درست داره.' }) : beat('رئیسِ دکمه', ['عالی. الان تو بیشتر از خیلی از آدم‌بزرگ‌ها از این دکمه سر در میاری.'], go(4, 'یه خطرِ پنهون'));
    return sane(l) ? beat('«نمی‌دونم» هم جوابه', ['رباتی که می‌گه نمی‌دونم، از رباتی که همیشه جواب داره بهتره. آدم‌ها هم همین‌طور!', '> یادش بنداز: اطمینان، مدرک نیست. چیزِ مهم رو همیشه از جای دوم چک کن.']) : beat('خطِ نمی‌دونم', ['ربات از توی جیبِ من خبر نداره، ولی چون باید یه کلمه‌ی بعدی بگه، یه چیزی می‌گه. دروغ نمی‌گه، حدس می‌زنه!', 'خط رو یه جا بکش که راست‌ها بمونن و الکی‌ها برن.'], act('٪۶۰ رو امتحان کن', 'l.line', { i: 1 }), { answer: '٪۶۰. با ٪۱۰ الکی جواب می‌ده، با ٪۹۹ هیچی نمی‌گه.' });
  },
  notes: [
    { name: 'تاسِ کج', min: 3, goal: 'بفهمه جواب با شانس انتخاب می‌شه، ولی شانسِ نابرابر.', ask: [['این درصدها از کجا اومده؟', 'این‌جا من گذاشتم. توی مدلِ واقعی از روی متن‌هایی که خونده یاد گرفته می‌شن، و برای هر کلمه از نو حساب می‌شن.']], family: 'هر کس حدس بزنه بعدی چیه. کی بیشتر درست می‌گه؟' },
    { name: 'حرارت', min: 4, goal: 'با دستِ خودش ببینه حرارت ستون‌ها رو چجوری عوض می‌کنه.', ask: [['توی ChatGPT یا Gemini هم هست؟', 'توی خودِ اپ معمولاً پنهونه. برنامه‌نویس‌ها توی بعضی مدل‌ها می‌تونن عوضش کنن، مثلاً توی Google AI Studio.'], ['یخِ کامل یعنی همیشه یه جواب؟', 'تقریباً. محتمل‌ترین رو برمی‌داره.']], family: 'یکی رباتِ یخ بشه، یکی آتیش. به یه سؤال جواب بدید.' },
    { name: 'قصه‌گو', min: 4, goal: 'فرقِ جوابِ امن و جوابِ خلاق رو حس کنه.', ask: [['چرا قصه‌ی آتیشی گاهی بی‌معنیه؟', 'چون به کلمه‌های کم‌احتمال هم جایزه می‌ده. خیلی بالا بره، دیگه فقط چرته.']], family: 'هر کس یه خط به قصه اضافه کنه، یکی در میون یخ و آتیش.' },
    { name: 'یخ یا آتیش', min: 3, goal: 'خودش تصمیم بگیره کجا دقت مهمه.', ask: [['پس برای دارو از ربات بپرسیم؟', 'نه! حتی رباتِ یخ هم ممکنه غلط بگه. برای دارو دکتر، داروساز و بروشور.']], family: 'هر کس یه کار بگه، بقیه داد بزنن یخ یا آتیش.' },
    { name: 'توهم', min: 4, goal: 'بدونه ربات حدس رو با همون لحنِ راست می‌گه، و «نمی‌دونم» جوابِ خوبیه.', ask: [['ربات‌های واقعی این خط رو دارن؟', 'نه به این سادگی. سازنده‌ها تمرینشون می‌دن که وقتی مطمئن نیستن بگن، ولی هنوز کامل حل نشده.'], ['اگه نوار بلند باشه حتماً درسته؟', 'نه! می‌تونه با اطمینان هم اشتباه کنه. نوار مدرک نیست.']], family: 'هر کس یه چیز بگه که ربات محاله بدونه.' },
  ],
};
