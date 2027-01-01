// The one list of the whole way: map, stars, big quiz and the sheet for school are all made from it.
//
// ADD YOUR LESSON OR STUDIO HERE, in the block of your part (one line each):
//   id     name of the lesson in LESSONS (state.js), or any name for a studio
//   lab    only for a studio: the address after the #, for example 'lab=gates'
//   pic    a picture from way/pics without .webp (ch01 … ch14, hero)
//   t      name on the map, at most 16 letters
//   learn  what he learned, one quiet sentence for the school sheet (no full stop)
//   did    optional: (state) => true as soon as he has made the thing himself. This is the third star.
//          Without it the third star comes when every page was open.
// A lesson that is not in LESSONS yet stays off the map, so lines may be added early.
// A studio calls `visited(id)` from way/keep.js when it opens and `visited(id, true)` when he has made something.
// Questions for the big quiz: way/questions.js, with the same id.

const PC = [
  { id: 'time', pic: 'ch13', t: 'ماشینِ زمان', learn: 'کارگردانیِ یک فیلمِ کوتاه با کمکِ هوش مصنوعی، از نوشتنِ دستور تا صداگذاری', did: (s) => s.t.film > 0 || s.t.star > 0 },
  { id: 'box', pic: 'ch01', t: 'کامپیوترِ خودم', learn: 'قطعه‌های کامپیوتر و کارِ هر کدام، فرقِ حافظه‌ی موقت (RAM) با حافظه‌ی ماندگار (SSD)', did: (s) => !!s.c.game?.r },
  { id: 'bits', pic: 'ch12', t: 'صفر و یک', learn: 'نوشتنِ حرف‌ها و تصویر با صفر و یک، و فرستادن و خواندنِ پیام با آن', did: (s) => !!s.b.msg },
  { id: 'num', pic: 'ch02', t: 'عددهای کامپیوتر', learn: 'عددهای دودویی، علتِ ۱، ۲، ۴، ۸، و اندازه‌ها از بیت تا ترابایت', did: (s) => s.n.id !== null },
];

const LEARN = [
  { id: 'ai', pic: 'ch03', t: 'هوشِ خودم', learn: 'آموزش دادنِ یک هوش مصنوعیِ واقعی با مثال، و پیدا کردنِ خطاهایش', did: (s) => !!s.a.g },
  // part 5, src/learn/
];

const WORDS = [
  { id: 'talk', pic: 'ch06', t: 'رباتِ سخنگو', learn: 'این‌که مدلِ زبانی کلمه‌ی بعدی را حدس می‌زند، و چرا ممکن است با اطمینان اشتباه بگوید', did: (s) => s.w.bk.length === 12 },
  { id: 'paint', pic: 'ch08', t: 'روزنامه‌ی عجیب', learn: 'این‌که هوش مصنوعی چطور تصویر می‌سازد، و راهِ تشخیصِ خبر و عکسِ ساختگی', did: (s) => s.p.st },
  // part 6, src/lang/
];

const LAB = [
  // part 3, src/lab/
  { id: 'gates', lab: 'lab=gates', pic: 'ch02', t: 'سیم و دروازه', learn: 'دروازه‌های منطقیِ AND، OR، NOT و XOR، و جمع کردنِ دو عدد با آن‌ها' },
  { id: 'cpu', lab: 'lab=cpu', pic: 'ch01', t: 'کامپیوترِ کوچک', learn: 'این‌که پردازنده دستورها را یکی‌یکی از حافظه می‌خواند و اجرا می‌کند' },
  { id: 'net', lab: 'lab=net', pic: 'ch04', t: 'شبکه‌ی عصبی', learn: 'این‌که شبکه‌ی عصبی با کم کردنِ خطا یاد می‌گیرد' },
  { id: 'maze', lab: 'lab=maze', pic: 'ch05', t: 'هزارتو', learn: 'یادگیریِ تقویتی: رباتی که با پاداش راه را پیدا می‌کند' },

  // part 4, src/lab2/
  { id: 'draw', lab: 'lab=draw', pic: 'ch05', t: 'مدل‌ساز', learn: 'آموزش دادنِ یک مدل با نقاشی و دوربین، و سنجیدنِ آن با نمونه‌های ندیده' },
  { id: 'bot', lab: 'lab=bot', pic: 'ch10', t: 'چت‌بات‌ساز', learn: 'ساختنِ چت‌بات با دانشِ خودش، و گذاشتنِ قانون‌های ایمنی' },
  { id: 'filter', lab: 'lab=filter', pic: 'ch05', t: 'فیلترساز', learn: 'این‌که کامپیوتر با ۹ عدد لبه‌های تصویر را پیدا می‌کند' },
  { id: 'game', lab: 'lab=game', pic: 'ch09', t: 'بازی‌ساز', learn: 'خواندن و تغییر دادنِ کدِ جاوااسکریپتِ یک بازی، و پیدا کردنِ خطا' },

];

const END = [
  { id: 'duel', pic: 'ch11', t: 'دوئلِ بزرگ', learn: 'به کار بردنِ همه‌ی درس‌ها در یک مسابقه‌ی عملی، و ساختنِ سؤال برای دیگران', did: (s) => s.d.won },
  { id: 'way', s: 1, pic: 'ch14', t: 'آزمونِ بزرگ', learn: '' },
];

/** The lands of the map, in the order of the way. `short` is the heading on the school sheet. */
export const LANDS = [
  { id: 'pc', t: 'توی دلِ کامپیوتر', short: 'کامپیوتر', color: '#4fc3ff', stops: PC },
  { id: 'learn', t: 'مغزی که یاد می‌گیره', short: 'یادگیریِ ماشین', color: '#9d8bff', stops: LEARN },
  { id: 'words', t: 'حرف، عکس و خبر', short: 'زبان و تصویر', color: '#ff86b8', stops: WORDS },
  { id: 'lab', t: 'کارگاه', short: 'کارهای عملی', color: '#4fe0b5', stops: LAB },
  { id: 'end', t: 'قله', short: 'پایان', color: '#ffc94d', stops: END },
];
