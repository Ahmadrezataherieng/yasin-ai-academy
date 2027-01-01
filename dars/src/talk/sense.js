// The smarter robot: it has read many everyday sentences and looks at the whole
// sentence at once. It knows nothing by magic: it counts how often a deed and a
// place stood together in the sentences below. What it has never read it does
// not judge, it asks. Pure and the same everywhere.
import { GO_TEXT, LINES, bookOf, chances, dice, invented, lineOf, whole } from './mind.js';

/** What it has read: «somebody went into <place> and <deed>». A deed that stands twice was read twice. */
const READ = `
بازار: سبزی خرید، سبزی خرید، میوه خرید، لباس خرید، کفش خرید، ماهی خرید، مرغ خرید، آجیل خرید، پارچه خرید، فرش خرید، طلا خرید، قیمت پرسید، چونه زد
سبزی‌فروشی: سبزی خرید، کاهو خرید، نعنا خرید
میوه‌فروشی: میوه خرید، سیب خرید، هندونه خرید، موز خرید، انار خرید، پرتقال خرید، سبزی خرید
سوپرمارکت: شیر خرید، ماست خرید، پنیر خرید، بستنی خرید، چیپس خرید، نوشابه خرید، تخم مرغ خرید، ماکارونی خرید، برنج خرید، شکلات خرید، قند خرید، سبزی خرید
مغازه: شکلات خرید، لباس خرید، کفش خرید، اسباب بازی خرید، بستنی خرید، توپ خرید، دفتر خرید، مداد خرید، گوشی خرید، کتاب خرید، قیمت پرسید، کار کرد
نونوایی: نون خرید، نون پخت، توی صف وایساد، سنگک خرید، بربری خرید
قصابی: گوشت خرید، مرغ خرید
قنادی: شیرینی خرید، کیک خرید، کیک پخت
کتاب‌فروشی: کتاب خرید، دفتر خرید، مداد خرید
داروخونه: دارو خرید، قرص خرید، قرص گرفت، دارو گرفت
مدرسه: درس خوند، درس خوند، دیکته نوشت، مشق نوشت، امتحان داد، نمره گرفت، کتاب خوند، درس داد، نقاشی کشید، فوتبال بازی کرد، زنگ زد، ریاضی خوند، چیز یاد گرفت، غذا خورد، ساندویچ خورد، بستنی خورد
کلاس: درس خوند، دیکته نوشت، دیکته نوشت، درس داد، امتحان داد، مشق نوشت، نقاشی کشید، سؤال پرسید، ریاضی خوند، چیز یاد گرفت
دانشگاه: درس خوند، درس خوند، تحصیل کرد، تحصیل کرد، امتحان داد، مدرک گرفت، درس داد، سؤال پرسید، کتاب خوند، چیز یاد گرفت، کار کرد، غذا خورد، ناهار خورد
کتابخونه: کتاب خوند، کتاب خوند، کتاب گرفت، درس خوند، کتاب برداشت
آشپزخونه: ماکارونی پخت، غذا پخت، غذا پخت، شام پخت، ناهار پخت، سوپ پخت، کیک پخت، آش پخت، برنج پخت، پیتزا پخت، پیتزا درست کرد، غذا درست کرد، چایی درست کرد، سالاد درست کرد، چایی ریخت، ظرف شست، سبزی شست، میوه شست، غذا خورد، آب خورد، پیاز خرد کرد، سیب زمینی سرخ کرد
خونه: خوابید، غذا خورد، غذا پخت، تلویزیون دید، فیلم دید، مشق نوشت، درس خوند، کتاب خوند، لباس عوض کرد، لباس شست، استراحت کرد، جارو کرد، نقاشی کشید، مهمون دعوت کرد، نماز خوند، میوه خورد، شام خورد، ناهار خورد، بستنی خورد، کیک خورد، کار کرد
اتاق: خوابید، خوابید، مشق نوشت، درس خوند، کتاب خوند، لباس عوض کرد، لباس پوشید، لباس برداشت، نقاشی کشید، تخت مرتب کرد، فیلم دید، استراحت کرد، نماز خوند، جارو کرد
کمد: لباس برداشت، لباس گذاشت، کفش برداشت، قایم شد
حموم: دوش گرفت، دوش گرفت، لباس شست، مو شست، خودش رو شست
دستشویی: دست شست، صورت شست، مسواک زد
حیاط: توپ بازی کرد، فوتبال بازی کرد، گل زد، گل کاشت، ماشین شست، دوچرخه سوار شد، لباس پهن کرد، آتیش روشن کرد، کباب پخت، غذا خورد، بستنی خورد، موش گرفت
انباری: موش گرفت، جارو کرد، جعبه گذاشت، دوچرخه برداشت
کوچه: توپ بازی کرد، فوتبال بازی کرد، گل زد، دوچرخه سوار شد
خیابون: ماشین دید، تاکسی گرفت، تاکسی سوار شد، قدم زد، بستنی خورد
کوه: قدم زد، ورزش کرد، آتیش روشن کرد، چادر زد، برف بازی کرد
باغ: سیب چید، میوه چید، گل چید، درخت کاشت، گل کاشت، میوه خورد، کباب پخت
باغچه: گل کاشت، سبزی کاشت، سبزی چید، گل چید، آب داد
پارک: تاب سوار شد، سرسره سوار شد، توپ بازی کرد، فوتبال بازی کرد، دوچرخه سوار شد، بستنی خورد، قدم زد، ورزش کرد، ساندویچ خورد، غذا خورد، میوه خورد، کتاب خوند
جنگل: آتیش روشن کرد، چادر زد، قارچ چید، قدم زد، کباب پخت، درخت دید، خرس دید
استخر: شنا کرد، شنا کرد، شیرجه زد، آب بازی کرد، شنا یاد گرفت
دریا: شنا کرد، ماهی گرفت، قایق سوار شد، آب بازی کرد، صدف جمع کرد
ورزشگاه: گل زد، گل زد، فوتبال بازی کرد، فوتبال دید، مسابقه داد، تیمش رو تشویق کرد، ورزش کرد
زمین فوتبال: گل زد، فوتبال بازی کرد، پنالتی زد، مسابقه داد
باشگاه: ورزش کرد، ورزش کرد، وزنه زد، تمرین کرد
سینما: فیلم دید، فیلم دید، پاپ کورن خورد، بلیت خرید
رستوران: غذا خورد، کباب خورد، پیتزا خورد، شام خورد، ناهار خورد، نوشابه خورد، غذا سفارش داد، ماهی خورد، غذا پخت، کار کرد
کافه: قهوه خورد، کیک خورد، بستنی خورد، چایی خورد
بیمارستان: آمپول زد، دکتر دید، عمل کرد، قرص گرفت، مریض دید، کار کرد
مطب: دکتر دید، آمپول زد، مریض دید
بانک: پول گرفت، پول داد، حساب باز کرد، وام گرفت، قبض داد
اداره: کار کرد، کار کرد، نامه نوشت، امضا کرد، جلسه گذاشت
ایستگاه: بلیت خرید، سوار قطار شد، سوار اتوبوس شد
فرودگاه: سوار هواپیما شد، بلیت خرید، چمدون داد، هواپیما دید
قطار: بلیت نشون داد، خوابید، کتاب خوند
ماشین: رانندگی کرد، کمربند بست، آهنگ گوش داد، خوابید
پارکینگ: ماشین پارک کرد، ماشین شست
تعمیرگاه: ماشین تعمیر کرد
مسجد: نماز خوند، نماز خوند، دعا کرد
آرایشگاه: مو کوتاه کرد، مو رنگ کرد
باغ وحش: شیر دید، فیل دید، میمون دید، خرس دید، حیوون دید
موزه: تابلو دید، مجسمه دید
مهمونی: شام خورد، شیرینی خورد، کیک خورد، هدیه داد، میوه خورد
فضا: ستاره دید، زمین دید، سفینه سوار شد، معلق موند
ماه: پرچم گذاشت، زمین دید، سنگ جمع کرد`;
/** Things people do anywhere: no place makes them strange. */
const ANYWHERE = 'خندید، گریه کرد، آواز خوند، رقصید، عطسه کرد، حرف زد، دوید، فرار کرد، گم شد، افتاد، جیغ زد، داد زد، دست زد، عکس گرفت، فیلم گرفت، نشست، ترسید، جوک گفت، بازی کرد، وایساد، منتظر موند، خوشحال شد، خسته شد، گیر کرد، سوت زد، خوشحالی کرد';
/** What the animals in its sentences did. */
const ANIMAL = 'خوابید، غذا خورد، آب خورد، شیر خورد، ماهی خورد، گوشت خورد، موش گرفت، ماهی گرفت، دوید، بازی کرد، توپ بازی کرد، پرید، فرار کرد، شنا کرد، لونه ساخت، نشست، دعوا کرد، میو کرد، گم شد، افتاد، ترسید، قایم شد، گیر کرد، وایساد، آب بازی کرد، جیغ زد';
const ANIMALS = 'گربه سگ موش مرغ خروس جوجه اسب گاو الاغ ماهی گنجشک کلاغ کبوتر فیل پنگوئن خرس خرگوش لاکپشت دایناسور طوطی میمون گوسفند مورچه مارمولک زرافه ببر پلنگ روباه گرگ زنبور پشه قورباغه نهنگ کوسه'.split(' ');
/** Nobody walks into these. */
const THINGS = 'یخچال فریزر قابلمه ماهیتابه دیگ قوری کتری لیوان بشقاب قاشق بطری کیف جیب کفش جوراب کلاه گوشی موبایل تلویزیون کشو جعبه چمدون سطل لباسشویی ظرفشویی مایکروفر فر توپ کتاب مدادتراش ساعت لامپ گلدون ساندویچ پیتزا'.split(' ');
const ALIKE = { کتابخانه: 'کتابخونه', آشپزخانه: 'آشپزخونه', خانه: 'خونه', نانوایی: 'نونوایی', حمام: 'حموم', توالت: 'دستشویی', سوپری: 'سوپرمارکت', بقالی: 'سوپرمارکت', فروشگاه: 'سوپرمارکت', استادیوم: 'ورزشگاه', داروخانه: 'داروخونه', اتاقم: 'اتاق', مدرسمون: 'مدرسه', کلاسمون: 'کلاس', خونمون: 'خونه', دفتر: 'اداره', رستوران: 'رستوران', شیرینیفروشی: 'قنادی', لباسا: 'لباس', لباساش: 'لباس', غذاش: 'غذا', مشقاش: 'مشق', مشقش: 'مشق', خواند: 'خوند', نان: 'نون', چای: 'چایی', درسش: 'درس' };

const plain = (x) => x.replace(/[أآإ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[\u064b-\u0655]/g, '');
const KNOWN = new Map(Object.entries(ALIKE).map(([a, b]) => [plain(a), plain(b)]));
const same = (x) => KNOWN.get(x) ?? x;
const FILL = new Set(plain('یه یک رو را و از با به توی تو برای خیلی کلی چند تا شو ش خودش خودشو زیاد دو سه بعد').split(' '));
/** The words of a text that carry meaning; the last one of a deed is its verb. */
function words(text) {
  return plain(text).split(/\s+/).flatMap((x) => {
    const whole = same(x.replace(/\u200c/g, ''));
    const first = same(x.split('\u200c')[0].replace(/^(?=.*\u200c)می$/, ''));
    return FILL.has(whole) ? [] : [x.includes('\u200c') && !/فروشی$/.test(x) && first ? first : whole];
  }).filter(Boolean);
}
const split = (x) => x.split('،').map((t) => t.trim());
const deed = (text) => {
  const w = words(text);
  return { verb: (w.at(-1) ?? '').replace(/(..)ه$/, '$1'), rest: w.slice(0, -1) };
};
/** The same deed: the same verb, and about the same thing. */
const alike = (a, b) => a.verb === b.verb && (a.rest.length && b.rest.length ? a.rest.some((x) => b.rest.includes(x)) : a.rest.length === b.rest.length);
const key = (name) => words(name).join(' ');
const PLACES = new Map(READ.trim().split('\n').map((line) => {
  const [name, deeds] = line.split(': ');
  return [key(name), { name, deeds: split(deeds).map(deed) }];
}));
const anywhere = split(ANYWHERE).map(deed);
const animal = split(ANIMAL).map(deed);
/** How many sentences it has read, without his own. */
export const SENTENCES = [...PLACES.values()].reduce((n, p) => n + p.deeds.length, 0) + anywhere.length + animal.length;

function placeOf(text) {
  const w = words(text);
  for (const k of [w.join(' '), w.join(''), w.slice(0, 2).join(' '), ...w]) if (PLACES.has(k)) return k;
  return null;
}
const has = (list, text) => words(text).some((x) => list.some((t) => plain(t) === x));

/**
 * What the smarter robot says about a sentence.
 * kind: 'fits' | 'thing' (nobody goes in there) | 'animal' (animals do not do that) | 'place' (that is done elsewhere) | 'new' (never read).
 * col: the piece that does not fit; bars: [[place, share, this one?]] counted in what it read; fix: [who, where], what fits better (or null).
 * mine: he wrote it himself.
 */
export function judge(w, say) {
  const book = bookOf(w);
  const [who, where, did] = say.map((i) => book[i]);
  const own = Array.from({ length: LINES }, (_, l) => lineOf(book, l));
  const d = deed(did);
  const here = placeOf(where);
  const spot = here ?? key(where);
  const read = new Map(); // place -> [name, how often this deed stood there]
  for (const [k, p] of PLACES) {
    const n = p.deeds.filter((x) => alike(x, d)).length;
    if (n) read.set(k, [p.name, n]);
  }
  const everywhere = anywhere.some((x) => alike(x, d));
  const all = [...read.values()].reduce((n, [, k]) => n + k, 0);
  const share = (k) => (all ? (read.get(k)?.[1] ?? 0) / all : 0);
  const top = [...read].sort((a, b) => b[1][1] - a[1][1]).map(([k]) => k).filter((k) => k !== spot);
  const bars = all ? [...top.slice(0, share(spot) ? 2 : 3).map((k) => [read.get(k)[0], share(k), false]), [where, share(spot), true]].sort((a, b) => b[1] - a[1]) : [];
  const out = (kind, col = -1, fix = null, mine = false) => ({ kind, col, fix, bars, who, where, did, mine });
  const better = !share(spot) && top.length ? read.get(top[0])[0] : null;
  if (own.some((line) => line.every((x, k) => x === say[k]))) return out('fits', -1, null, true);
  const thing = !here && has(THINGS, where);
  if (has(ANIMALS, who) && (everywhere || all) && !animal.some((x) => alike(x, d)) && !own.some(([a, , c]) => a === say[0] && c === say[2])) return out('animal', 0, here || better ? ['یه آدم', here && everywhere ? null : better] : null);
  if (share(spot)) return out('fits');
  if (thing) return out('thing', 1, better && [null, better]);
  if (everywhere && here) return out('fits');
  if (own.some(([, b, c]) => b === say[1] && c === say[2])) return out('fits', -1, null, true);
  if (here && better) return out('place', 1, [null, better]);
  return out('new');
}
export const odd = ({ kind }) => kind === 'thing' || kind === 'animal' || kind === 'place';

/** The sentence with the better piece in it. */
export function repaired({ who, where, did, fix }) {
  const [a, b, c] = [fix?.[0] ?? who, fix?.[1] ?? where, did];
  return `${a} ${GO_TEXT} ${b} و ${c}`;
}
/** How likely the simple robot finds this piece: it does not look at the others. */
export const simple = (w, say, col) => chances(w, col).find((x) => x.i === say[col])?.p ?? 0;

/** A strange sentence of the simple robot; `but` was seen a moment ago. */
export function oddOne(w, seed, but = null) {
  for (let k = 0; k < 300; k++) {
    const say = whole(w, seed * 307 + k);
    if (odd(judge(w, say)) && say.join() !== but?.join()) return say;
  }
  return but ?? invented(w, seed) ?? lineOf(bookOf(w), Math.floor(dice(seed, 3) * LINES));
}
