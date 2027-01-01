// One page: which kind of AI for which job? The names are only in the teacher's notes.
import { words, hint, miss, mission, beat, act, good, bad, whole, fa, C } from './kit.js';

/** What somebody needs, and the kind of AI that does it. */
export const PAIRS = [
  ['یه قصه رو فیلم کن', '🎬', 'فیلم‌ساز'], ['بی‌راننده برسونم', '🚕', 'راننده'], ['شکلِ یه ذره‌ی بدن چیه؟', '🧬', 'زیست‌شناس'],
  ['این نامه یعنی چی؟', '💬', 'هم‌صحبت'], ['یه عکس که وجود نداره', '🎨', 'نقاش'], ['یه آهنگِ تازه', '🎵', 'آهنگساز'],
];
export const MIX = [3, 5, 0, 4, 2, 1]; // the order on the other side
const TINT = [C.sky, C.mint, C.rose, C.cream, '#d5c2ff', '#ffcb94'];

export default {
  id: 'zoo', name: 'باغ‌وحشِ هوش مصنوعی', about: 'هر کار، یه هوش مصنوعیِ خودش',
  screens: ['match'],
  init: () => ({ a: null, b: null, got: [], tries: 0 }),
  keep: [],
  on: {
    'l.left': (l, s, a) => pair(l, 'a', a.i),
    'l.right': (l, s, a) => pair(l, 'b', a.i),
    'l.again': (l) => (l.got.length === PAIRS.length ? { ...l, a: null, b: null, got: [], tries: 0 } : l),
  },
  scene(l) {
    const y = (i) => 4.1 - i * 1.63;
    return { view: [11, 10.2], items: [
      ...l.got.map((k) => ({ id: `k${k}`, kind: 'line', a: [0.8, y(k)], b: [-1.2, y(MIX.indexOf(k))], c: C.green, z: 0.1 })),
      ...PAIRS.map(([need], i) => ({ id: `a${i}`, x: 2.85, y: y(i), w: 4.9, h: 1.35, t: need, c: l.got.includes(i) ? TINT[i] : l.a === i ? C.yellow : C.white, up: l.a === i, act: { type: 'l.left', i } })),
      ...MIX.map((k, i) => ({ id: `b${k}`, x: -3.3, y: y(i), w: 4.1, h: 1.35, t: `${PAIRS[k][1]} ${PAIRS[k][2]}`, c: l.got.includes(k) ? TINT[k] : l.b === k ? C.yellow : C.white, up: l.b === k, act: { type: 'l.right', i: k } })),
    ] };
  },
  panel(l) {
    if (l.got.length === PAIRS.length) return words('باغ‌وحش کامله!', `با ${fa(l.tries)} تا امتحان. هیچ‌کدوم همه‌کاره نیست: رباتی که شطرنج بلده، لزوماً بلد نیست تخم‌مرغ نیمرو کنه.`, mission('از بزرگ‌ترها بپرس امروز کجا از هوش مصنوعی استفاده کردن، حتی بدونِ اینکه بدونن.'));
    return words('کدوم به دردِ کی می‌خوره؟', 'هوش مصنوعی یکی نیست، یه باغ‌وحشه! یه کار رو بزن، بعد هوش مصنوعیِ خودش رو.', l.miss ? miss('این یکی اون کار رو بلد نیست.') : hint(`${fa(l.got.length)} تا از ${fa(PAIRS.length)}`));
  },
  beat(l) {
    const left = PAIRS.findIndex((_, i) => !l.got.includes(i));
    return left < 0 ? beat('کدوم رو دوست داری؟', ['اگه قرار بود یکی رو خودت بسازی، کدوم بود؟ یا یه حیوونِ تازه به این باغ‌وحش اضافه می‌کردی؟'])
      : beat('باغ‌وحش', ['هر کدوم از این‌ها یه جور چیز دیده و یه جور کار یاد گرفته.', 'یه کار رو انتخاب کن و بگو کی از پسش برمیاد.', '> وسطش می‌تونی اسمِ واقعی‌شون رو بگی. پایین، توی «اگه پرسید» هست.'], null, { answer: PAIRS.filter((_, i) => !l.got.includes(i)).map((x) => `${x[0]}: ${x[2]}`).join('، ') });
  },
  notes: [
    { name: 'باغ‌وحش', min: 5, goal: 'بدونه هوش مصنوعی یه چیزِ واحد نیست و هر کدوم کارِ خودش رو بلده.', ask: [
      ['فیلم‌ساز کیه؟', 'مثلاً Veo از گوگل. از یه جمله یا عکس، فیلمِ کوتاه با صدا می‌سازه.'],
      ['راننده کیه؟', 'Waymo. آخرِ ۲۰۲۶ حدودِ هفت هزار تاکسیِ بی‌راننده توی ۱۵ شهرِ آمریکا داشت.'],
      ['زیست‌شناس کیه؟', 'AlphaFold. شکلِ سه‌بعدیِ پروتئین‌ها رو حدس می‌زنه. سازنده‌هاش سالِ ۲۰۲۴ توی جایزه‌ی نوبلِ شیمی سهیم شدن.'],
      ['هم‌صحبت کیه؟', 'Gemini، ChatGPT، Claude. متن می‌خونن و می‌نویسن، عکس هم می‌فهمن.'],
      ['نقاش و آهنگساز؟', 'نقاش مثلاً Nano Banana توی Gemini، آهنگساز مثلاً Lyria یا Suno.'],
      ['چرا یکی همه رو بلد نیست؟', 'چون از چیزهای مختلف یاد گرفتن: یکی از متن، یکی از جاده، یکی از پروتئین. مدل‌های تازه دارن چند تا کار رو با هم یاد می‌گیرن.'],
    ], family: 'هر کس یه کارِ خونه بگه، بقیه براش یه هوش مصنوعیِ خیالی اختراع کنن.' },
  ],
};
function pair(l, side, i) {
  if (!whole(i, 0, PAIRS.length - 1) || l.got.includes(i)) return l;
  const next = { ...l, [side]: l[side] === i ? null : i, miss: false };
  if (next.a === null || next.b === null) return next;
  const done = { a: null, b: null, tries: l.tries + 1 };
  return next.a === next.b ? good(l, { ...done, got: [...l.got, i], miss: false }) : bad(l, { ...done, miss: true });
}
