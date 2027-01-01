// The one story that holds the whole way together: «the secret of the painter without eyes».
// It is a series and he plays the lead: every call is one episode with a new role for him. In the first one something
// paints his sentences. Who? Every episode ends with a question and brings one clue; the one about pictures closes the case.
// One row = one call, in the order of the way.
//   ids    lessons of this call (names of LESSONS); the last call also has the big quiz and the two pages
//   min    minutes with talking and laughing, an estimate
//   open   the first sentence, after hello
//   role   whom he plays today, at most 14 letters; it is written on his map
//   act    the little scene he plays, one or two minutes, somewhere in the call
//   wow    the surprise: wait for it, never tell it before (only for the teacher)
//   clue   what he knows about the painter now; it is written on his map when the call is done
//   end    the last sentence of the call, the question that stays open. It is read on the page `at`, else on the last one
//   lab    the one studio that fits until the next call
// Lessons that are in no call are extras: list.js puts them into the land `more`.

export const CASE = 'رازِ نقاشِ بی‌چشم';

export const CALLS = [
  {
    ids: ['time'], min: 40, at: 'show',
    role: 'کارگردان',
    act: 'قبل از ضبطِ صدا، صحنه‌ی رسیدن به تخت جمشید رو بازی کنه: در رو باز کن، خشکت بزنه، بعد دیالوگت رو بگو.',
    open: 'یاسین، امروز من معلم نیستم، تو هم کارگردانی، هم بازیگرِ نقشِ اول. تا آخرِ این تماس یه فیلم ساختی که هیچ‌جای دنیا نیست.',
    wow: 'جمله‌ی خودش جلوی چشمش عکس می‌شه.',
    clue: 'یکی عکس‌هام رو کشید که نه چشم داره، نه دست.',
    end: 'می‌دونی کی این عکس‌ها رو کشید؟ یه نقاش که نه چشم داره نه دست. این تازه قسمتِ اولِ سریالِ ماست: «رازِ نقاشِ بی‌چشم». نقشِ اولش تویی! قسمتِ بعد درِ جعبه‌ش رو باز می‌کنیم.',
  },
  {
    ids: ['box'], min: 35, lab: 'lab-game',
    role: 'مهندس',
    act: 'وقتی برق رفت، مثلِ فیلم‌های فضایی داد بزنه: «برق رفت! همه سرِ جاتون! خودم درستش می‌کنم!»',
    open: 'قسمتِ دوم! یادته نقاشمون چشم نداشت؟ نقاش توی یه کامپیوتر زندگی می‌کنه. امروز یکی مثلِ خونه‌ش رو خودت می‌سازی.',
    wow: 'برق می‌ره و بازیش می‌پره. از قبل لو نده!',
    clue: 'توی یه کامپیوتره و فقط دستور اجرا می‌کنه.',
    end: 'توی اون سیم‌ها فقط دو تا چیز رد می‌شه: روشن و خاموش. پس چجوری اسمِ تو رو نوشت؟ دفعه‌ی بعد می‌فهمیم.',
  },
  {
    ids: ['bits'], min: 35, lab: 'lab-gates',
    role: 'جاسوس',
    act: 'با چراغ‌قوه یا پلک زدن، بدونِ حرف، یه «آره» و یه «نه» به بابا برسونه.',
    open: 'امروز نقشِ جاسوس رو داری. زبونِ سریِ نقاش رو یاد می‌گیریم. کلِ الفباش فقط دو تا حرف داره.',
    wow: 'با پنج تا لامپ همه‌چی خوب پیش می‌ره، تا می‌رسه به «ی» توی اسمِ خودش.',
    clue: 'فقط دو تا حرف بلده: روشن و خاموش.',
    end: 'یه معما ببر با خودت: اگه یه کاغذ رو ۴۲ بار از وسط تا کنی، کلفتیش تا کجا می‌رسه؟ تا زانو؟ تا سقف؟ فقط حدس بزن، جوابش دفعه‌ی بعد!',
  },
  {
    ids: ['num'], min: 42, lab: 'lab-cpu',
    role: 'کارآگاه',
    act: 'توی مغازه‌ی گوشی، نقشِ کارآگاهی رو بازی کنه که مچِ فروشنده رو می‌گیره. فروشنده تویی.',
    open: 'خب، کاغذِ ۴۲ بار تاشده به کجا رسید؟ حدست رو نگه دار، وسطِ تماس جوابش رو می‌بینی.',
    wow: 'کاغذ از ماه رد می‌شه.',
    clue: 'همه‌چیز براش عدده، حتی رنگ.',
    end: 'حالا یه چیزِ عجیب: نقاش فقط عدد بلده. پس گربه رو از کجا می‌شناسه؟ دفعه‌ی بعد از چشمِ اون نگاه می‌کنیم.',
  },
  {
    ids: ['see'], min: 25, lab: 'lab-filter',
    role: 'کامپیوتر',
    act: 'نقشِ کامپیوتر رو بازی کنه: چشم بسته، صدای رباتی، فقط از روی عددها بگه چی جلوشه.',
    open: 'امروز تو کامپیوتری. من یه میوه نشونت می‌دم، ولی فقط عددهاش رو می‌بینی!',
    wow: 'گربه فقط یه قدم می‌ره و یه عالمه عدد عوض می‌شه.',
    clue: 'به جای چشم، یه جدولِ پر از عدد داره.',
    end: 'هیچ‌کس نمی‌تونه برای گربه قانون بنویسه. پس نقاش از کجا یاد گرفته؟ دفعه‌ی بعد تو معلم می‌شی، شاگردت هم یه رباتیه که هیچی بلد نیست.',
  },
  {
    ids: ['ai'], min: 35, lab: 'lab-draw',
    role: 'معلم',
    act: 'نقشِ معلمِ سخت‌گیر رو بازی کنه و از رباتش امتحان بگیره. تو صدای ربات باش.',
    open: 'معلم یاسین، شاگردت رسید! مغزش خالیِ خالیه. امروز یه چیزی یادش می‌دی که هیچ هوش مصنوعیِ دیگه‌ای بلد نیست.',
    wow: 'ربات علامتِ خودش رو می‌شناسه. بعد فقط یه کم می‌چرخونیش و گول می‌خوره.',
    clue: 'از روی نمونه یاد گرفته، نه از روی قانون.',
    end: 'یه ربات می‌شناسم که به سیبِ سبز می‌گه گلابی، خیلی هم مطمئنه! تقصیرِ کیه؟ دفعه‌ی بعد تو قاضی هستی.',
  },
  {
    ids: ['ways', 'fair'], min: 38, lab: 'lab-maze',
    role: 'قاضی',
    act: 'نقشِ قاضی رو بازی کنه و حکمِ رباتِ میوه‌فروش رو بلند بخونه. تو وکیلِ ربات باش.',
    open: 'امروز دو تا کار داریم: یه کوه جوراب، و یه رباتِ بی‌انصاف. آخرش تو حکم می‌دی.',
    wow: 'هیچ خطی از کد عوض نمی‌شه، فقط چند تا سیبِ تازه، و ربات منصف می‌شه.',
    clue: 'چیزی که ندیده رو بلد نیست.',
    end: 'یه چیز رو هنوز نفهمیدیم: نقاش جمله‌های تو رو خوند! مگه حرف بلده؟ دفعه‌ی بعد رباتت با صدای خودت حرف می‌زنه.',
  },
  {
    ids: ['talk'], min: 38, lab: 'lab-bot',
    role: 'گوینده',
    act: 'هر تیکه رو با یه حس بگه: ترسیده، خوشحال، عصبانی. صداش می‌شه صدای ربات.',
    open: 'امروز رباتت زبون باز می‌کنه. با صدای کی؟ با صدای خودت!',
    wow: 'با صدای یاسین جمله‌ای می‌گه که یاسین هیچ‌وقت نگفته.',
    clue: 'نمی‌فهمه، حدس می‌زنه بعدش چی میاد.',
    end: 'کارآگاه، همه‌ی سرنخ‌ها جمع شد: عدد، نمونه، حدس. دفعه‌ی بعد مچِ نقاش رو می‌گیریم و پرونده رو می‌بندیم!',
  },
  {
    ids: ['paint'], min: 35,
    role: 'خبرنگار',
    act: 'خبرِ فوریِ روزنامه‌ش رو مثلِ گوینده‌ی اخبار اجرا کنه. آخرش بگه: «این یک شوخی بود!»',
    open: 'امروز پرونده بسته می‌شه. می‌ریم پشتِ سرِ نقاش وایمیستیم و نگاه می‌کنیم چطوری می‌کشه.',
    wow: 'از توی برفکِ خالی یه گربه درمیاد.',
    clue: 'رازش رو گرفتم: از توی برفک، عکس رو حدس می‌زنه!',
    end: 'پرونده بسته شد، راز رو فهمیدی! ولی حالا که هر کسی می‌تونه عکس و صدا بسازه، از کجا بفهمیم کی راست می‌گه؟ دفعه‌ی بعد سپرِ خودت رو می‌سازی.',
  },
  {
    ids: ['agent', 'safe'], min: 38,
    role: 'رئیس',
    act: 'یه تماسِ مشکوک رو دوتایی بازی کنید: تو کلاهبرداری، اون نقشِ کسی که گول نمی‌خوره.',
    open: 'حالا که راز رو می‌دونی، رئیس می‌شی. امروز یه ربات برات کار می‌کنه، بعد هم یاد می‌گیری هیچ‌کس گولت نزنه.',
    wow: 'توی یه نامه‌ی معمولی یه دستورِ قایم‌شده هست و ربات گوش می‌کنه.',
    clue: 'حالا براش رئیسم: من می‌گم، اون انجام می‌ده.',
    end: 'فقط یه نفر مونده که باید شکستش بدی: من! دفعه‌ی بعد، دوئل. بابا هم داوره.',
  },
  {
    ids: ['duel'], min: 45,
    role: 'قهرمان',
    act: 'مثلِ قهرمان‌ها وارد بشه: خودش رو معرفی کنه و برای تو کُری بخونه.',
    open: 'قسمتِ آخرِ سریال! تو همه‌ی رازها رو بلدی، من هم همه‌ی کلک‌ها رو. ببینیم کی می‌افته توی حوض!',
    wow: 'مُهرِ طلاییِ گواهی، اسمِ خودشه با صفر و یک.',
    clue: '',
    end: 'حالا بریم سراغِ آزمونِ بزرگ و بعدش گواهیت. فصلِ دومِ سریال رو خودت کارگردانی می‌کنی: یکی از رفیقات رو بشون و همین‌ها رو یادش بده.',
  },
];

export const callOf = (id) => CALLS.find((x) => x.ids.includes(id)) ?? null;
/** What the teacher reads besides the words of the lesson: the first and the last sentence of the call. */
export function storyAt(id, screens, s) {
  const call = callOf(id);
  if (!call) return {};
  const end = call.ids.at(-1) === id && s >= (call.at ? screens.indexOf(call.at) : screens.length - 1);
  return { call, n: CALLS.indexOf(call) + 1, open: call.ids[0] === id && s === 0, end };
}
/** The episode that is next; null = the series is over. */
export const nextCall = (done) => CALLS.find((x) => !x.ids.every(done)) ?? null;
/** Clues he has: one for each call that is done. `done(id)` = is this lesson finished? */
export const cluesOf = (done) => CALLS.filter((x) => x.clue && x.ids.every(done)).map((x) => x.clue);
export const CLUES = CALLS.filter((x) => x.clue).length;
