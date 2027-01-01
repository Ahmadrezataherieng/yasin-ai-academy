// The one story that holds the whole way together: «the secret of the painter without eyes».
// It is a series and he plays the lead: every part is one episode with a new role for him. In the first one something
// paints his sentences. Who? Every episode ends with a question and brings one clue; the one about pictures closes the case.
// One row = one episode, in the order of the way, with a break after it. Day 1 is enough for one day; day 2 is for
// tomorrow, or for the same day when everybody is still fresh.
//   ids    lessons of this episode (names of LESSONS); the last one also has the big quiz and the two pages
//   day    1 or 2
//   min    minutes with talking and laughing, without the pages in `skip`, an estimate
//   skip   pages that may be left out when time runs short; nothing later needs them
//   open   the first sentence, after hello
//   role   whom he plays today, at most 14 letters; it is written on his map
//   act    the little scene he plays, one or two minutes, somewhere in the episode
//   wow    the surprise: wait for it, never tell it before (only for the teacher)
//   clue   what he knows about the painter now; it is written on his map when the episode is done
//   end    the last sentence of the episode, the question that stays open. It is read on the page `at`, else on the last one
//   lab    the one studio that fits for the time alone
// Lessons that are in no row are extras: list.js puts them into lands with `extra`.

export const CASE = 'رازِ نقاشِ بی‌چشم';

export const CALLS = [
  {
    ids: ['time'], day: 1, min: 40, at: 'show', skip: ['mind'],
    role: 'کارگردان',
    act: 'قبل از ضبطِ صدا، صحنه‌ی رسیدن به تخت جمشید رو بازی کنه: در رو باز کن، خشکت بزنه، بعد دیالوگت رو بگو.',
    open: 'یاسین، امروز من معلم نیستم، تو هم کارگردانی، هم بازیگرِ نقشِ اول. تا آخرِ این قسمت یه فیلم ساختی که هیچ‌جای دنیا نیست.',
    wow: 'جمله‌ی خودش جلوی چشمش عکس می‌شه.',
    clue: 'یکی عکس‌هام رو کشید که نه چشم داره، نه دست.',
    end: 'می‌دونی کی این عکس‌ها رو کشید؟ یه نقاش که نه چشم داره نه دست. این تازه قسمتِ اولِ سریالِ ماست: «رازِ نقاشِ بی‌چشم». نقشِ اولش تویی! قسمتِ بعد درِ جعبه‌ش رو باز می‌کنیم.',
  },
  {
    ids: ['box'], day: 1, min: 30, lab: 'lab-game', skip: [],
    role: 'مهندس',
    act: 'وقتی برق رفت، مثلِ فیلم‌های فضایی داد بزنه: «برق رفت! همه سرِ جاتون! خودم درستش می‌کنم!»',
    open: 'قسمتِ دوم! یادته نقاشمون چشم نداشت؟ نقاش توی یه کامپیوتر زندگی می‌کنه. امروز یکی مثلِ خونه‌ش رو خودت می‌سازی.',
    wow: 'برق می‌ره و بازیش می‌پره. از قبل لو نده!',
    clue: 'توی یه کامپیوتره و فقط دستور اجرا می‌کنه.',
    end: 'توی اون سیم‌ها فقط دو تا چیز رد می‌شه: روشن و خاموش. پس چجوری اسمِ تو رو نوشت؟ قسمتِ بعد می‌فهمیم.',
  },
  {
    ids: ['bits'], day: 1, min: 25, at: 'stamp', lab: 'lab-gates', skip: ['letter'],
    role: 'جاسوس',
    act: 'با چراغ‌قوه یا پلک زدن، بدونِ حرف، یه «آره» و یه «نه» به بابا برسونه.',
    open: 'امروز نقشِ جاسوس رو داری. زبونِ سریِ نقاش رو یاد می‌گیریم. کلِ الفباش فقط دو تا حرف داره.',
    wow: 'با پنج تا لامپ همه‌چی خوب پیش می‌ره، تا می‌رسه به «ی» توی اسمِ خودش.',
    clue: 'فقط دو تا حرف بلده: روشن و خاموش.',
    end: 'یه معما: اگه یه کاغذ رو ۴۲ بار از وسط تا کنی، کلفتیش تا کجا می‌رسه؟ تا زانو؟ تا سقف؟ فقط حدس بزن، جوابش قسمتِ بعد!',
  },
  {
    ids: ['num'], day: 1, min: 30, lab: 'lab-cpu', skip: ['ten', 'scale', 'color', 'phone'],
    role: 'کارآگاه',
    act: 'توی مغازه‌ی گوشی، نقشِ کارآگاهی رو بازی کنه که مچِ فروشنده رو می‌گیره. فروشنده تویی.',
    open: 'خب، کاغذِ ۴۲ بار تاشده به کجا رسید؟ حدست رو نگه دار، یه کم دیگه جوابش رو می‌بینی.',
    wow: 'کاغذ از ماه رد می‌شه.',
    clue: 'همه‌چیز براش عدده، حتی رنگ.',
    end: 'حالا یه چیزِ عجیب: نقاش فقط عدد بلده. پس از کجا می‌دونه گربه چه شکلیه؟ کسی یادش داده! قسمتِ بعد تو معلم می‌شی، شاگردت هم یه رباته که هیچی بلد نیست.',
  },
  {
    ids: ['ai'], day: 1, min: 30, lab: 'lab-draw', skip: ['game'],
    role: 'معلم',
    act: 'نقشِ معلمِ سخت‌گیر رو بازی کنه و از رباتش امتحان بگیره. تو صدای ربات باش.',
    open: 'معلم یاسین، شاگردت رسید! مغزش خالیِ خالیه. امروز یه چیزی یادش می‌دی که هیچ هوش مصنوعیِ دیگه‌ای بلد نیست.',
    wow: 'ربات علامتِ خودش رو می‌شناسه. بعد فقط یه کم می‌چرخونیش و گول می‌خوره.',
    clue: 'از روی نمونه یاد گرفته، نه از روی قانون.',
    end: 'رباتت از روی نمونه‌های تو یاد گرفت، نقاشمون هم همین‌جوری. ولی یه چیز مونده: نقاش جمله‌های تو رو هم خوند! مگه حرف بلده؟ قسمتِ بعد رباتت با صدای خودت حرف می‌زنه.',
  },
  {
    ids: ['talk'], day: 2, min: 30, lab: 'lab-bot', skip: ['sense'],
    role: 'گوینده',
    act: 'هر تیکه رو با یه حس بگه: ترسیده، خوشحال، عصبانی. صداش می‌شه صدای ربات.',
    open: 'امروز رباتت زبون باز می‌کنه. با صدای کی؟ با صدای خودت!',
    wow: 'با صدای یاسین جمله‌ای می‌گه که یاسین هیچ‌وقت نگفته.',
    clue: 'نمی‌فهمه، حدس می‌زنه بعدش چی میاد.',
    end: 'کارآگاه، همه‌ی سرنخ‌ها جمع شد: عدد، نمونه، حدس. قسمتِ بعد مچِ نقاش رو می‌گیریم و پرونده رو می‌بندیم!',
  },
  {
    ids: ['paint'], day: 2, min: 30, skip: ['check'],
    role: 'خبرنگار',
    act: 'خبرِ فوریِ روزنامه‌ش رو مثلِ گوینده‌ی اخبار اجرا کنه. آخرش بگه: «این یک شوخی بود!»',
    open: 'این قسمت پرونده بسته می‌شه. می‌ریم پشتِ سرِ نقاش وایمیستیم و نگاه می‌کنیم چطوری می‌کشه.',
    wow: 'از توی برفکِ خالی یه گربه درمیاد.',
    clue: 'رازش رو گرفتم: از توی برفک، عکس رو حدس می‌زنه!',
    end: 'پرونده بسته شد، راز رو فهمیدی! ولی حالا که هر کسی می‌تونه عکس و صدا بسازه، از کجا بفهمیم کی راست می‌گه؟ قسمتِ بعد سپرِ خودت رو می‌سازی.',
  },
  {
    ids: ['safe'], day: 2, min: 20, skip: ['letter'],
    role: 'رئیس',
    act: 'یه زنگِ مشکوک رو دوتایی بازی کنید: تو کلاهبرداری، یاسین نقشِ کسیه که گول نمی‌خوره.',
    open: 'حالا که راز رو می‌دونی، رئیس تویی. الان یاد می‌گیری چجوری هیچ‌کس، نه آدم نه ربات، گولت نزنه.',
    wow: 'یه آدم توی ویدیو حرفی رو می‌زنه که هیچ‌وقت نزده.',
    clue: 'حالا رئیس منم: گول نمی‌خورم و رازهام رو نمی‌گم.',
    end: 'فقط یه نفر مونده که باید شکستش بدی: من! قسمتِ بعد، دوئل. بابا هم داوره.',
  },
  {
    ids: ['duel'], day: 2, min: 45, skip: ['wild', 'oral'],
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
  const next = CALLS[CALLS.indexOf(call) + 1] ?? null;
  return { call, next, skip: call.skip.includes(screens[s]), n: CALLS.indexOf(call) + 1, open: call.ids[0] === id && s === 0, end };
}
/** The episode that is next; null = the series is over. */
export const nextCall = (done) => CALLS.find((x) => !x.ids.every(done)) ?? null;
/** Clues he has: one for each call that is done. `done(id)` = is this lesson finished? */
export const cluesOf = (done) => CALLS.filter((x) => x.clue && x.ids.every(done)).map((x) => x.clue);
export const CLUES = CALLS.filter((x) => x.clue).length;
