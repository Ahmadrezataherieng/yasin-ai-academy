// The one list of the whole way: map, stars, big quiz and the sheet for school are all made from it.
//
// ADD YOUR LESSON OR STUDIO HERE, in the block of your part (one line each):
//   id     name of the lesson in LESSONS (state.js), or any name for a studio
//   lab    only for a studio: the address after the #, for example 'lab=gates'; its picture is the icon of the studio
//   pic    a picture from way/pics without .webp (ch01 … ch14, hero)
//   t      name on the map, at most 16 letters
//   learn  what he learned, one quiet sentence for the school sheet (no full stop)
//   did    optional: (state) => true as soon as he has made the thing himself. This is the third star.
//          Without it the third star comes when every page was open.
// A lesson that is not in LESSONS yet stays off the map, so lines may be added early.
// Studios get their stars from lab/frame.js: one for opening, two for half of the tasks, three for all of them or for his own work.
// Questions for the big quiz: way/questions.js, with the same id.

const PC = [
  { id: 'time', pic: 'ch13', t: 'ماشینِ زمان', learn: 'کارگردانیِ یک فیلمِ کوتاه با کمکِ هوش مصنوعی، از نوشتنِ دستور تا صداگذاری', did: (s) => s.t.film > 0 || s.t.star > 0 },
  { id: 'box', pic: 'ch01', t: 'کامپیوترِ خودم', learn: 'قطعه‌های کامپیوتر و کارِ هر کدام، فرقِ حافظه‌ی موقت (RAM) با حافظه‌ی ماندگار (SSD)', did: (s) => !!s.c.game?.r },
  { id: 'bits', pic: 'ch12', t: 'صفر و یک', learn: 'نوشتنِ حرف‌ها و تصویر با صفر و یک، و فرستادن و خواندنِ پیام با آن', did: (s) => !!s.b.msg },
  { id: 'num', pic: 'ch02', t: 'عددهای کامپیوتر', learn: 'عددهای دودویی، علتِ ۱، ۲، ۴، ۸، و اندازه‌ها از بیت تا ترابایت', did: (s) => s.n.id !== null },
];

const AI = [
  { id: 'ai', pic: 'ch03', t: 'هوشِ خودم', learn: 'آموزش دادنِ یک هوش مصنوعیِ واقعی با مثال، و پیدا کردنِ خطاهایش', did: (s) => !!s.a.g },
  { id: 'talk', pic: 'ch06', t: 'رباتِ سخنگو', learn: 'این‌که مدلِ زبانی کلمه‌ی بعدی را حدس می‌زند، و چرا ممکن است با اطمینان اشتباه بگوید', did: (s) => s.w.bk.length === 12 },
  { id: 'paint', pic: 'ch08', t: 'روزنامه‌ی عجیب', learn: 'این‌که هوش مصنوعی چطور تصویر می‌سازد، و راهِ تشخیصِ خبر و عکسِ ساختگی', did: (s) => s.p.st },
  { id: 'safe', pic: 'ch12', t: 'سپرِ من', learn: 'شناختنِ ویدیوی ساختگی، چک کردن از راهِ دوم، و نگه داشتنِ چیزهای خصوصی' },
];

// Good, but not needed for the story (story.js): the way goes past them, and they are there when he wants more.
const LEARN = [
  { id: 'see', pic: 'ch02', t: 'چشمِ کامپیوتر', learn: 'این‌که کامپیوتر سیب و گربه را فقط به شکلِ عدد می‌بیند' },
  { id: 'ways', pic: 'ch06', t: 'سه راهِ یادگیری', learn: 'یادگیری با جواب، بدونِ جواب، و با جایزه (سه روشِ یادگیریِ ماشین)' },
  { id: 'fair', pic: 'ch12', t: 'رباتِ منصف', learn: 'این‌که نمونه‌های ناقص باعثِ قضاوتِ نادرست می‌شوند (سوگیری)' },
  { id: 'over', pic: 'ch13', t: 'حفظ یا فهم؟', learn: 'فرقِ حفظ کردن و فهمیدن در یادگیریِ ماشین، و امتحان با نمونه‌ی تازه' },
  { id: 'net', pic: 'ch04', t: 'شبکه‌ی عصبی', learn: 'نورون، وزن و لایه در شبکه‌ی عصبی' },
  { id: 'eye', pic: 'ch05', t: 'چشمِ ربات', learn: 'این‌که ماشین با فیلترهای کوچک، خط و شکل را در عکس پیدا می‌کند' },
];

const WORDS = [
  { id: 'words', pic: 'hero', t: 'نقشه‌ی کلمه‌ها', learn: 'این‌که متن برای مدلِ زبانی به تکه و عدد تبدیل می‌شود و معنی یعنی نزدیکی' },
  { id: 'heat', pic: 'ch03', t: 'حرارتِ ربات', learn: 'نقشِ شانس در جوابِ مدل، و ارزشِ جوابِ «نمی‌دانم»' },
  { id: 'bug', pic: 'ch09', t: 'شکارِ باگ', learn: 'پیدا کردنِ خطا در کد: ترتیب، حلقه‌ی بی‌پایان، و روشِ نصف کردن' },
  { id: 'agent', pic: 'ch10', t: 'رباتِ کاربلد', learn: 'این‌که یک ایجنت با ابزار کار می‌کند و کجا باید اول اجازه بگیرد' },
  { id: 'zoo', pic: 'ch11', t: 'کدوم هوش؟', learn: 'انتخابِ هوش مصنوعیِ مناسب برای هر کار' },
];

const LAB = [
  { id: 'lab-gates', lab: 'lab=gates', t: 'گیت‌های منطقی', learn: 'ساختنِ مدارِ منطقی با دروازه‌های «و»، «یا» و «نه»' },
  { id: 'lab-cpu', lab: 'lab=cpu', t: 'مغزِ کامپیوتر', learn: 'اجرای قدم‌به‌قدمِ دستورها در پردازنده' },
  { id: 'lab-net', lab: 'lab=net', t: 'شبکه‌ی یادگیر', learn: 'آموزشِ یک شبکه‌ی عصبیِ کوچک با دستِ خودش' },
  { id: 'lab-maze', lab: 'lab=maze', t: 'هزارتوی ربات', learn: 'یاد دادنِ راهِ هزارتو به ربات با جایزه' },
  { id: 'lab-draw', lab: 'lab=draw', t: 'مدل‌ساز', learn: 'ساختنِ یک مدلِ تشخیصِ نقاشی و سنجیدنِ دقتِ آن' },
  { id: 'lab-bot', lab: 'lab=bot', t: 'چت‌بات‌ساز', learn: 'ساختنِ یک چت‌بات که فقط دانسته‌های خودش را می‌گوید' },
  { id: 'lab-filter', lab: 'lab=filter', t: 'فیلترساز', learn: 'تغییرِ عکس با فیلترِ سه در سه' },
  { id: 'lab-game', lab: 'lab=game', t: 'بازی‌ساز', learn: 'تغییر دادنِ کدِ واقعیِ یک بازی' },
];

const END = [
  { id: 'duel', pic: 'ch11', t: 'دوئلِ بزرگ', learn: 'به کار بردنِ همه‌ی درس‌ها در یک مسابقه‌ی عملی، و سؤال پرسیدن از دیگران', did: (s) => s.d.won },
  { id: 'quiz', lesson: 'way', s: 1, pic: 'ch10', t: 'آزمونِ بزرگ', learn: '' },
  { id: 'papers', lesson: 'way', s: 2, pic: 'ch14', t: 'گواهی‌نامه', learn: '' },
];

/** The lands of the map, in the order of the way. `short` is the heading on the school sheet. `extra` = the way goes past it. */
export const LANDS = [
  { id: 'pc', t: 'توی دلِ کامپیوتر', short: 'کامپیوتر', color: '#4fc3ff', stops: PC },
  { id: 'ai', t: 'مغزی که یاد می‌گیره', short: 'هوش مصنوعی', color: '#9d8bff', stops: AI },
  { id: 'lab', t: 'کارگاه', short: 'کارهای عملی', color: '#4fe0b5', extra: true, stops: LAB },
  { id: 'learn', t: 'گنجِ یادگیری', short: 'یادگیریِ ماشین', color: '#ffa25e', extra: true, stops: LEARN },
  { id: 'words', t: 'گنجِ زبان و کد', short: 'زبان و کد', color: '#ff86b8', extra: true, stops: WORDS },
  { id: 'end', t: 'قله', short: 'پایان', color: '#ffc94d', stops: END },
];
