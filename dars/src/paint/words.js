// All words of "the strange newspaper" that everybody sees, and what the big
// painter is told. What only the teacher reads aloud is in script.js.

// ---- the small painter ----
/** What he can ask for; NUMBER is where the network learned the word (the flower came out badly). */
export const WORDS = ['گربه', 'ماهی', 'خونه', 'خورشید', 'بستنی', 'آدم‌برفی', 'صورتک'];
export const NUMBER = [0, 1, 2, 3, 5, 6, 7];
export const WORD_INKS = ['#a8481c', '#0d6875', '#74362b', '#c06a00', '#86386f', '#2c5a9a', '#9a6a00'];
/** Snow in which this small network finds something good. */
export const SEEDS = [[10, 13, 30, 14, 3], [9, 19, 39, 7, 14], [2, 3, 16, 13, 22], [14, 24, 2, 11, 37], [13, 22, 20, 25, 30], [17, 13, 22, 6, 9], [14, 10, 36, 20, 32]];

// ---- his creature ----
export const INKS = ['#2a2320', '#d9731a', '#2f86d6', '#3a9a4a', '#f2b820', '#e0457b'];
export const INK_NAMES = ['سیاه', 'نارنجی', 'آبی', 'سبز', 'زرد', 'صورتی'];
export const ASK = {
  bd: { t: 'چه حیوونیه؟', p: 'هر حیوونی که دوست داری.', hint: 'مثلاً: لاک‌پشت' },
  ad: { t: 'چی داره که بقیه ندارن؟', p: 'این‌جاش مالِ خودته. عجیب‌تر، بهتر!', hint: 'مثلاً: چرخِ ماشینِ مسابقه' },
  nm: { t: 'اسمش چیه؟', p: 'تو کشفش کردی، تو اسم می‌ذاری.', hint: 'مثلاً: لاکی‌توربو' },
  pl: { t: 'کجا دیدنش؟', p: 'توی…', hint: 'مثلاً: صفِ نونوایی' },
  dd: { t: 'داشت چی‌کار می‌کرد؟', p: 'هر چی خنده‌دارتر، روزنامه بیشتر فروش می‌ره!', hint: 'مثلاً: بربری می‌خرید' },
};
export const READY = { bd: 'گربه', ad: 'بالِ پروانه‌ی آبی', nm: 'پیشی‌پر', pl: 'آشپزخونه‌ی مامان', dd: 'کتلت می‌دزدید', ink: ['2TcKSAM5R8aHeSf', '2ShHiAnDuMtTk', '2cckStMyRvanecf', '2chmitnquitbk', '4ETEVBVAUASBRERET', '4uTuVrVqUqSrRuRuT', '1ekdpbtYvWvTtRpQkRfTbWZYZbbdfek', '1iOhSeVZXVXQVNSMONKQHVFZFeHhKiO', '1OJN8UF', '1aFh8gJ', '0TMTO', '0bMbO', '5WRYRXSWR', '0TUVVXTZVbU', '0MQEO', '0MSFU', '0iQqO', '0iSpU', '1UvTz', '1avbz', '1dqkwo-rx'] };
export const PAPER_NAME = 'روزنامه‌ی عجیب';

/** Three strange pieces of news, checked on 1.1.2027. True or not: RIGHT in state.js. */
export const CLIPS = [
  { t: 'پنگوئنی که ژنرال شد!', q: 'یه پنگوئن توی باغ‌وحش، ژنرالِ گاردِ پادشاهِ نروژه.', src: 'خودِ باغ‌وحشِ ادینبورگ نوشته. کتابِ گینس هم ثبتش کرده.', p: 'اسمش سِر نیلز اولافه و از سربازها سان می‌بینه!' },
  { t: 'کانگورو پشتِ درِ هواپیما', q: 'یه کانگورو با کارتِ پرواز توی دستش منتظره سوار شه.', src: 'از یه صفحه‌ای اومده که کارش ساختنِ ویدیو با هوش مصنوعیه.', p: 'سالِ ۲۰۲۵ میلیون‌ها نفر این ویدیو رو دیدن و خیلی‌ها باورش کردن.' },
  { t: 'پی‌پیِ مکعبی!', q: 'وُمبَت، یه حیوونِ استرالیایی، پی‌پیِ چهارگوش می‌کنه.', src: 'چند تا دانشمند روش تحقیق کردن و جایزه‌ی ایگ‌نوبل گرفتن.', p: 'شاید چون چهارگوش قِل نمی‌خوره و همون‌جا می‌مونه، مثلِ تابلوی «این‌جا خونه‌ی منه»!' },
];

// ---- for the AIs ----
/** AI 1 turns his Persian words into an English picture order. */
export const WRITER = `You write orders for an image model. A ten-year-old boy has invented a funny creature and tells about it in Persian. Turn his words into ONE vivid English image prompt of 30 to 55 words.
Say first what kind of animal it is and describe its strange extra part so that it is clearly seen. If a place and an action are told, the creature is at exactly this place and does exactly this, the action is clearly seen.
Leave out the creature's name. Add nothing that changes the idea. If he names a real person, write "a friendly grown-up" or "a child" instead. Family picture, friendly and funny, nobody is hurt or afraid, no weapons. No text or letters in the picture. Answer with the prompt only.`;

/** What AI 1 gets: the creature (i = 0) or its news (1). */
export const wishOf = (p, i) => `حیوان: ${p.bd}. چیزِ عجیبش: ${p.ad}.${p.wish ? ` این هم حتماً دیده بشه: ${p.wish}.` : ''}${i ? ` جا: توی ${p.pl}. داره چی‌کار می‌کنه: ${p.dd}.` : ''}`;

const REAL = 'Photograph of a real living animal, natural fur, feathers or skin, real light and shadow, very detailed, slightly funny face, whole body in the picture.';
/** The whole order for the painter. `ref`: '' | 'drawing' (his own) | 'photo' (the creature from before). */
export const orderOf = (i, en, ref) => [
  ref === 'drawing' ? "The reference image is a child's drawing of an invented animal. Turn it into a real living animal in a photograph: keep its shape, its pose, its strange parts and its colours, but nothing may look drawn, no outlines, no paper" : '',
  ref === 'photo' ? 'Take only the animal from the reference image, it looks exactly the same, with the same strange parts and colours. The place around it is completely new' : '',
  en,
  i ? 'Looks like a surprised snapshot for a newspaper, taken with a phone' : 'It stands in a green meadow in warm evening light, soft background',
  REAL,
  'Wide 16:9 picture, one animal only, no text, no letters, no frame.',
].filter(Boolean).join('. ').replace(/\.[.\s]*\./g, '.').replace(/\s+/g, ' ').trim();

/** The same for copying into Gemini, which understands the Persian words itself. */
export const copyOrder = (p, i) => `Make one picture, 16:9. ${orderOf(i, `An invented animal, told in Persian by a child: «${wishOf(p, i)}»`, '')}`;
