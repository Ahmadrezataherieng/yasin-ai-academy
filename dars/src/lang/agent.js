// "A robot that gets things done": agents, their tools and their limits.
import { words, row, btn, pick, form, hint, miss, mission, beat, act, go, clean, good, bad, whole, fa, esc, C } from './kit.js';

export const HUNT = [['فکر', 'شاید روی صندلی جا مونده.'], ['کار', 'می‌رم صندلی رو می‌گردم.'], ['نگاه', 'این‌جا نیست.'], ['فکر', 'دیشب توی تخت کتاب خوند؟'], ['کار', 'می‌رم تخت رو می‌گردم.'], ['نگاه', 'این‌جا هم نیست.'], ['فکر', 'پس آخرین بار کی دیدتش؟ خودش!'], ['کار', 'می‌رم پیشِ بابابزرگ.'], ['نگاه', 'روی پیشونیشه!']];
export const TOOLS = { sky: ['هوا', '⛅'], sum: ['ماشین‌حساب', '🧮'], days: ['تقویم', '📅'], map: ['نقشه', '🗺️'], send: ['پیام', '✉️'], buy: ['خرید', '🛒'] };
export const JOBS = [['جمعه هوا خوبه و بیکاریم؟ بریم پیک‌نیک؟', ['sky', 'days'], 'جمعه آفتابیه و هیچ کاری هم نداریم. بریم!'], ['هفت تا بستنی، هر کدوم ۴۵ هزار تومن. چند می‌شه؟', ['sum'], '۳۱۵ هزار تومن.'], ['ببین تا پارک چقدر راهه و به دوستم خبر بده.', ['map', 'send'], 'بیست دقیقه. به دوستت هم گفتم.']];
export const lacking = (l) => JOBS[l.j][1].filter((t) => !l.bag.includes(t));
export const spare = (l) => l.bag.filter((t) => !JOBS[l.j][1].includes(t));
/** What an agent can do, must it ask first?, what happens if he decides wrongly. */
export const DEEDS = [['دیدنِ هوا', '⛅', false, 'برای دیدنِ هوا بیست بار صدات کرد!'], ['خریدن', '🛒', true, 'چهل تا خیار خرید، چون تخفیف داشت!'], ['پاک کردنِ عکس‌ها', '🗑️', true, 'همه‌ی عکس‌های سفر پاک شد، چون «شلوغ» بودن!'], ['جست‌وجو', '🔍', false, 'قبل از هر جست‌وجو می‌پرسه: اجازه هست؟'], ['فرستادنِ پیام', '✉️', true, 'به معلمت نوشت: «فردا نمیام»!']];
export const slip = (l) => DEEDS.findIndex((d, i) => l.law[i] !== d[2]);
const STOPS = ['وقتی کار تموم شد', 'بعد از ده قدم', 'هر وقت گفتم بس'];

export default {
  id: 'agent', name: 'رباتِ کاربلد', about: 'ایجنت: رباتی که فقط حرف نمی‌زنه',
  screens: ['two', 'hunt', 'tools', 'law', 'mine'],
  init: () => ({ a: false, b: false, h: 0, j: 0, bag: [], ran: false, law: DEEDS.map(() => false), day: false, goal: '', kit: [], stop: null, on: false }),
  keep: [],
  on: {
    'l.chat': (l, s) => (s === 'two' && !l.a ? { ...l, a: true } : l),
    'l.do': (l, s) => (s === 'two' && !l.b ? good(l, { b: true }) : l),
    'l.step': (l, s) => (s === 'hunt' && l.h < HUNT.length ? (l.h === HUNT.length - 1 ? good : (x, r) => ({ ...x, ...r }))(l, { h: l.h + 1 }) : l),
    'l.tool': (l, s, a) => (s === 'tools' && Object.hasOwn(TOOLS, a.id) && l.j < JOBS.length && !(l.ran && !lacking(l).length && !spare(l).length) ? { ...l, ran: false, bag: l.bag.includes(a.id) ? l.bag.filter((x) => x !== a.id) : [...l.bag, a.id] } : l),
    'l.run': (l, s) => (s === 'tools' && !l.ran ? (lacking(l).length || spare(l).length ? bad : good)(l, { ran: true }) : l),
    'l.next': (l, s) => (s === 'tools' && l.ran && !lacking(l).length && !spare(l).length && l.j < JOBS.length - 1 ? { ...l, j: l.j + 1, bag: [], ran: false } : l),
    'l.law': (l, s, a) => (s === 'law' && whole(a.i, 0, DEEDS.length - 1) ? { ...l, day: false, law: l.law.map((x, i) => (i === a.i ? !x : x)) } : l),
    'l.day': (l, s) => (s === 'law' && !l.day ? (slip(l) < 0 ? good : bad)(l, { day: true }) : l),
    'l.goal': (l, s, a) => (s === 'mine' && clean(a.text, 30) ? good(l, { goal: clean(a.text, 30), on: false }) : l),
    'l.kit': (l, s, a) => (s === 'mine' && l.goal && Object.hasOwn(TOOLS, a.id) ? { ...l, on: false, kit: l.kit.includes(a.id) ? l.kit.filter((x) => x !== a.id) : [...l.kit, a.id].slice(-3) } : l),
    'l.stop': (l, s, a) => (s === 'mine' && l.goal && whole(a.i, 0, 2) ? { ...l, stop: a.i, on: false } : l),
    'l.on': (l, s) => (s === 'mine' && l.goal && l.kit.length && l.stop !== null && !l.on ? good(l, { on: true }) : l),
    'l.again': (l, s) => (s === 'mine' && l.goal ? { ...l, goal: '', kit: [], stop: null, on: false } : l),
  },
  scene(l, s) {
    if (s === 'two') return { view: [10, 9.2], items: [
      { id: 'ask', x: 0, y: 3.8, w: 8.8, h: 1.2, t: 'بارون میاد! چترم رو پیدا کن.', c: C.yellow },
      { id: 'talker', kind: 'robot', x: 2.5, y: -0.1, h: 3.4, c: C.blue, face: l.a ? 'talk' : 'ok', act: { type: 'l.chat' } },
      { id: 'doer', kind: 'robot', x: -2.5, y: -0.1, h: 3.4, c: C.pink, face: 'ok', act: { type: 'l.do' } },
      { id: `s1${l.a}`, x: 2.5, y: -3.3, w: 4.6, h: 1.9, t: l.a ? 'چترها معمولاً نزدیکِ در هستن.' : 'من حرف می‌زنم', c: C.sky, act: { type: 'l.chat' } },
      { id: `s2${l.b}`, x: -2.5, y: -3.3, w: 4.6, h: 1.9, t: l.b ? 'بیا، پشتِ در بود.' : 'من کار می‌کنم', c: C.rose, act: { type: 'l.do' } },
      ...(l.b ? [{ id: 'umb', kind: 'emoji', x: -2.5, y: 2.35, h: 1.5, z: 0.8, t: '☂️' }] : []),
    ] };
    if (s === 'hunt') {
      const spot = [[0, 0.9], [2.9, 2.2], [-2.9, 2.2], [0, 2.2]][l.h < 2 ? 0 : l.h < 5 ? 1 : l.h < 8 ? 2 : 3];
      const now = HUNT[l.h - 1];
      return { view: [10.4, 9.2], items: [
        { id: 'table', kind: 'emoji', x: 3.7, y: 3.2, h: 1.7, t: '🪑', under: 'صندلی' }, { id: 'cold', kind: 'emoji', x: -3.9, y: 3.2, h: 1.7, t: '🛏️', under: 'تخت' }, { id: 'old', kind: 'emoji', x: 0, y: 3.3, h: 2, t: '👴', under: 'بابابزرگ' },
        ...(l.h === HUNT.length ? [{ id: 'glasses', kind: 'emoji', x: 0, y: 4.1, z: 0.6, h: 0.95, t: '👓' }] : []),
        { id: 'bot', kind: 'robot', x: spot[0] * 0.75, y: 0.2, h: 2.3, c: C.teal, face: l.h === HUNT.length ? 'ok' : now?.[0] === 'نگاه' ? 'oops' : 'ok' },
        ...['فکر', 'کار', 'نگاه'].map((t, i) => ({ id: `o${i}`, x: 3.1 - i * 3.1, y: -2.1, w: 2.6, h: 1, t: `${['💭', '🦾', '👀'][i]} ${t}`, c: now?.[0] === t ? C.yellow : C.white, up: now?.[0] === t })),
        { id: `say${l.h}`, x: 0, y: -3.75, w: 9.2, h: 1.25, t: now ? now[1] : 'عینکم کو؟', c: C.ink, ink: '#fff' },
      ] };
    }
    if (s === 'tools') {
      const done = l.ran && !lacking(l).length;
      return { view: [10.2, 9.4], items: [
        { id: `job${l.j}`, x: 0, y: 3.85, w: 9.4, h: 1.5, t: JOBS[l.j][0], c: C.yellow },
        { id: 'bot', kind: 'robot', x: 0, y: 1.3, h: 2.7, c: C.teal, face: !l.ran ? 'ok' : done ? 'talk' : 'oops' },
        ...Object.entries(TOOLS).map(([id, [name, icon]], i) => ({ id, x: 3.2 - (i % 3) * 3.2, y: -1.55 - Math.floor(i / 3) * 1.75, w: 2.9, h: 1.45, t: `${icon} ${name}`, c: l.bag.includes(id) ? C.mint : C.white, up: l.bag.includes(id), act: { type: 'l.tool', id } })),
      ] };
    }
    if (s === 'law') {
      const at = l.day ? slip(l) : -1;
      return { view: [10.2, 9.2], items: DEEDS.flatMap(([name, icon], i) => [
        { id: `d${i}`, x: 2.1, y: 3.5 - i * 1.75, w: 5.3, h: 1.4, t: `${icon} ${name}`, c: at === i ? C.rose : l.day && at < 0 ? C.mint : C.white, act: { type: 'l.law', i } },
        { id: `w${i}${l.law[i]}`, x: -2.8, y: 3.5 - i * 1.75, w: 3.9, h: 1.4, t: l.law[i] ? 'اول بپرس' : 'خودت بکن', c: l.law[i] ? C.yellow : C.sky, act: { type: 'l.law', i } },
      ]) };
    }
    return { view: [10, 9.4], items: [
      { id: 'bot', kind: 'robot', x: 0, y: l.goal ? 2.6 : 0.2, h: l.goal ? 2.9 : 5, c: l.on ? C.green : C.purple, face: l.on ? 'talk' : 'ok' },
      ...(l.on ? l.kit.map((id, i) => [id, (l.kit.length - 1) * 1.55 - i * 3.1, -0.2]) : l.goal ? Object.keys(TOOLS).map((id, i) => [id, 3.1 - (i % 3) * 3.1, -1.9 - Math.floor(i / 3) * 1.6]) : []).map(([id, x, y]) => ({ id, x, y, w: 2.9, h: 1.3, t: `${TOOLS[id][1]} ${TOOLS[id][0]}`, c: l.kit.includes(id) ? C.mint : C.white, up: !l.on && l.kit.includes(id), act: { type: 'l.kit', id } })),
      ...(l.goal ? [{ id: `g${l.goal}`, x: 0, y: l.on ? -1.75 : -0.15, w: 9, h: 1.35, t: `هدف: ${l.goal}`, c: C.yellow }] : []),
      ...(l.on ? [{ id: 'st', x: 0, y: -3.35, w: 9, h: 1.2, t: `می‌ایستم: ${STOPS[l.stop]}`, c: C.ink, ink: '#fff' }] : []),
    ] };
  },
  panel(l, s) {
    if (s === 'two') return words(l.a && l.b ? 'حرف یا کار؟' : 'دو تا ربات', l.a && l.b ? 'اولی فقط جواب داد. دومی رفت گشت و آورد. به دومی می‌گن <b>ایجنت</b>: هدف بهش می‌دی، خودش قدم‌ها رو پیدا می‌کنه.' : 'از هر دو یه چیز خواستیم. روی هر کدوم بزن ببین چی کار می‌کنه.', l.a && l.b ? '' : row(l.a ? '' : btn({ type: 'l.chat' }, 'اولی', 'main'), l.b ? '' : btn({ type: 'l.do' }, 'دومی', 'main')));
    if (s === 'hunt') return l.h === HUNT.length ? words('روی پیشونیش بود!', 'هیچ‌کس این نُه قدم رو بهش نگفته بود. فقط هدف رو گفتیم، و اون هی دور زد: فکر، کار، نگاه.') : words('عینکِ بابابزرگ', 'ایجنت یه کار می‌کنه، نگاه می‌کنه چی شد، بعد دوباره فکر می‌کنه. تا وقتی که پیدا بشه.', row(btn({ type: 'l.step' }, l.h ? 'قدمِ بعد' : 'شروع', 'main')), l.h ? hint(`قدمِ ${fa(l.h)}`) : '');
    if (s === 'tools') {
      const [less, more] = [lacking(l), spare(l)];
      if (!l.ran) return words('جعبه‌ابزار', 'ربات بدونِ ابزار فقط بلده حرف بزنه. روی ابزارهایی بزن که <b>برای همین کار</b> لازم داره.', row(btn({ type: 'l.run' }, 'برو!', 'main')));
      if (less.length) return words('گیر کرد!', `بدونِ ${less.map((t) => TOOLS[t][1]).join(' ')} نمی‌تونه. یا می‌گه نمی‌شه، یا بدتر: از خودش حدس می‌زنه.`, hint('یه ابزار بهش بده.'));
      if (more.length) return words('کار شد، ولی …', `«${TOOLS[more[0]][0]}» رو برای چی دادی دستش؟ ابزارِ اضافه یعنی دردسرِ اضافه.`, hint('پسش بگیر.'));
      return words(JOBS[l.j][2], 'دقیقاً همون ابزارها، نه کمتر، نه بیشتر.', l.j < JOBS.length - 1 ? row(btn({ type: 'l.next' }, 'کارِ بعدی', 'main')) : '');
    }
    if (s === 'law') return !l.day ? words('قانونِ خونه', 'ایجنت قراره یه روز تنها باشه. کدوم کار رو خودش بکنه و برای کدوم اول بپرسه؟ روی هر خط بزن.', row(btn({ type: 'l.day' }, 'یه روز تنهاش بذار', 'main'))) : slip(l) >= 0 ? words('آخرِ روز …', '', miss(DEEDS[slip(l)][3]), '<p>این قانون رو عوض کن و دوباره امتحان کن.</p>') : words('یه روزِ آروم', 'کارهای بی‌خطر رو خودش کرد. کارهایی که <b>برنمی‌گردن</b> رو اول پرسید. قانونِ طلاییِ ایجنت‌ها همینه.');
    if (!l.goal) return words('ایجنتِ خودت', 'یه رباتِ کاربلد بساز. اول بگو هدفش چیه. فقط یه کار، ولی دقیق!', form('l.goal', 'مثلاً: کوله‌ام رو یادم بنداز', 'بعدی', 30));
    if (l.on) return words('روشن شد!', 'هدف، ابزار، و جایی که می‌ایسته. ایجنت‌های واقعی رو هم با همین سه تا می‌سازن.', row(btn({ type: 'l.again' }, 'یکی دیگه بسازم', 'small')), mission('یه روز ایجنتِ خونه باش: بقیه فقط هدف می‌گن، تو فکر، کار، نگاه. برای کارهای مهم اول بپرس!'));
    return words('ابزار و ترمز', 'از کارت‌ها حداکثر سه تا ابزار بردار. بعد بگو کِی باید بایسته:', row(...STOPS.map((t, i) => pick({ type: 'l.stop', i }, t, l.stop === i))), l.kit.length && l.stop !== null ? row(btn({ type: 'l.on' }, 'روشنش کن', 'main')) : '');
  },
  beat(l, s) {
    if (s === 'two') return l.a && l.b ? beat('ایجنت یعنی چی؟', ['فرقشون چی بود؟', '> بذار با حرفِ خودش بگه. کلیدش اینه: یکی جواب می‌ده، یکی انجام می‌ده.'], go(1, 'ببینیم چجوری فکر می‌کنه')) : beat('دو تا ربات', ['بارون میاد و چترم نیست. اگه به این دو تا بگی، کدوم بیشتر به دردت می‌خوره؟'], l.a ? act('دومی', 'l.do') : act('اولی', 'l.chat'));
    if (s === 'hunt') return l.h === HUNT.length ? beat('فکر، کار، نگاه', ['خودت هم وقتی چیزی گم می‌کنی، دقیقاً همین کار رو می‌کنی!', 'اگه فقط یه بار می‌گشت و نگاه نمی‌کرد، چی می‌شد؟'], go(2, 'ابزار بده دستش')) : beat('بابابزرگ و عینک', ['بابابزرگ عینکش رو گم کرده. حدس بزن کجاست؟', '> نگو! آخرش خیلی می‌خنده.'], act(l.h ? 'قدمِ بعد' : 'شروع', 'l.step'), { answer: 'روی پیشونیِ خودشه.' });
    if (s === 'tools') return l.ran && !lacking(l).length && !spare(l).length ? beat('ابزارِ درست', ['آچار برای پیچه، نه برای سوپ. برای ربات هم همینه.'], l.j < JOBS.length - 1 ? act('کارِ بعدی', 'l.next') : go(3, 'حالا قانون بذار')) : beat('جعبه‌ابزار', [`کار اینه: ${JOBS[l.j][0]}`, 'کدوم ابزار؟ چرا؟', '> بذار یه بار کم یا زیاد بده، نتیجه‌ش بامزه‌ست.'], null, { answer: JOBS[l.j][1].map((t) => TOOLS[t][0]).join(' و ') });
    if (s === 'law') return l.day && slip(l) < 0 ? beat('برمی‌گرده یا نه؟', ['یه سؤالِ طلایی: اگه اشتباه کرد، می‌شه برش گردوند؟ اگه نه، اول باید بپرسه.'], go(4, 'ایجنتِ خودت')) : beat('قانونِ خونه', ['تو رئیسی. الان همه‌چی رو خودش می‌کنه. خوبه؟', 'هر خط رو بزن تا عوض بشه.'], l.day ? null : act('یه روز تنهاش بذار', 'l.day'), { answer: 'اول بپرسه: خرید، پاک کردن، فرستادنِ پیام. خودش: هوا و جست‌وجو.' });
    return l.on ? beat('سازنده‌ی ایجنت', ['هدف، ابزار، ترمز. حالا بگو اگه ترمز نداشت چی می‌شد؟', '> یادِ رباتِ توی حموم بیفته: حلقه‌ی بی‌پایان!']) : beat('ایجنتِ خودش', ['یه کاری که هر روز حوصله‌ش رو نداری چیه؟ همون رو بده به ایجنت.', '> خودش روی گوشی می‌نویسه. بعد ابزار و ترمز.'], l.goal ? null : act('خودت بذار: کوله‌ی فردا', 'l.goal', { text: 'کوله‌ی فردا رو یادم بنداز' }));
  },
  notes: [
    { name: 'دو تا ربات', min: 3, goal: 'فرقِ چت‌بات و ایجنت رو با یه جمله بگه.', ask: [['ایجنتِ واقعی هم داریم؟', 'آره. مثلاً ایجنت‌های کدنویسی که خودشون فایل باز می‌کنن، کد می‌نویسن و امتحان می‌کنن. همین درس رو هم یکی از اون‌ها کمک کرده بسازم!']], family: 'یکی فقط راهنمایی کنه، یکی فقط انجام بده. کدوم سخت‌تره؟' },
    { name: 'فکر، کار، نگاه', min: 3, goal: 'چرخه‌ی ایجنت رو ببینه.', ask: [['اگه هیچ‌وقت پیدا نشه چی؟', 'واسه همین بهش ترمز می‌دن: مثلاً بعد از ده قدم بایست و بگو نشد.']], family: 'یه چیز قایم کنید و پیدا کننده باید بلند بگه: فکر، کار، نگاه.' },
    { name: 'جعبه‌ابزار', min: 4, goal: 'هر کار ابزارِ خودش رو می‌خواد، نه همه‌ی ابزارها رو.', ask: [['ابزار برای ربات واقعاً چیه؟', 'یه برنامه‌ی دیگه که اجازه داره صداش کنه: جست‌وجو، ماشین‌حساب، تقویم.']], family: 'برای درست کردنِ املت دقیقاً چند تا ابزار لازمه؟' },
    { name: 'قانونِ خونه', min: 4, goal: 'کارِ برگشت‌ناپذیر = اول بپرس.', ask: [['چرا برای همه‌چی نپرسه؟', 'اون‌وقت به چه دردی می‌خوره؟ بیست بار صدات می‌کنه.']], family: 'هر کس یه کار بگه، بقیه: خودت بکن، یا اول بپرس؟' },
    { name: 'ایجنتِ خودش', min: 4, goal: 'هدف، ابزار و ترمز رو خودش انتخاب کنه.', ask: [['این واقعاً کار می‌کنه؟', 'این‌جا فقط نقشه‌شه. ولی ایجنتِ واقعی هم با همین نقشه شروع می‌شه.']], family: 'هر کس یه ایجنت برای خونه طراحی کنه. کدوم رو واقعاً لازم داریم؟' },
  ],
};
