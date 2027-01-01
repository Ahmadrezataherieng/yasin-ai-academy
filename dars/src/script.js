// Words that belong to every lesson. Each lesson has its own script.js with one
// "beat" per state: what to read aloud, what Yasin may answer, the one button.
//
//   say   sentences to read aloud; a line that starts with ">" is a stage direction
//   hear  [what he may answer, what to reply]
//   next  { label, action }   (action: null = only the teacher window goes on)

/** The first words of the call. The time machine opens the call, so it says these. */
export const HELLO = {
  title: 'سلام و امتحان صدا',
  say: [
    'سلام یاسین! سلام بابا! سلام به همه‌ی تماشاچی‌ها!',
    'اول یه امتحان. یاسین، اگه صدام رو داری، انگشتت رو بذار روی صفحه‌ی گوشی.',
    '> صبر کن تا بالای همین صفحه بنویسه «یاسین زد روی صفحه».',
    'دیدمت! از الان هر کاری من این‌جا بکنم، همون لحظه روی گوشیت می‌بینی.',
    'امروز یه کامپیوتر رو با دستِ خودت می‌سازی. بعد هم روی همون کامپیوتر بازیِ خودت رو می‌سازی و لینکش رو می‌دی به دوستات!',
  ],
  next: { label: 'سلام کردیم، بریم بسازیم', action: null },
};

/** Lines for Yasin's screen when the voice is gone. */
export const NOTICES = ['صدام قطع شد، یه لحظه صبر کن', 'الان دوباره زنگ می‌زنم', 'صدام رو داری؟ بزن روی صفحه', 'آفرین یاسین!'];

export const RESCUE = [
  ['صدا بریده‌بریده می‌شه', 'کوتاه حرف بزن و بعد از هر جمله وایسا. یکی از پیام‌های پایین همین‌جا رو بزن، روی گوشیش بزرگ میاد.'],
  ['صدا کلاً رفت', 'بالای نمایشِ کوچک «حرف بزن» رو بزن، بگو، بعد «بفرست»؛ یاسین چند ثانیه بعد کامل می‌شنوه و با دکمه‌ی خودش جواب می‌ده. یا پیام «الان دوباره زنگ می‌زنم» رو بفرست و از نو زنگ بزن. درس همون‌جا که بود می‌مونه.'],
  ['صفحه‌ی یاسین گیر کرده', 'بگو صفحه رو ببنده و همون لینک رو دوباره باز کنه. خودش میاد همون‌جایی که هستید. اگه باز هم نشد، VPN رو خاموش یا روشن کنه.'],
  ['حوصله‌ش سر رفت', 'از فهرستِ درس‌ها بالای صفحه برو سراغِ یه درسِ دیگه. بقیه می‌مونه برای دفعه‌ی بعد، هیچ اشکالی نداره.'],
];
