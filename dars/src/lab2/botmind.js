// How Yasin's chatbot finds its answer. No made-up numbers: it counts which
// words of the question stand on which card, and it can show exactly that.

/** Spelling that means the same becomes the same. */
export const plain = (s) => String(s).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[آأإ]/g, 'ا').replace(/ة/g, 'ه')
  .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\u064b-\u065f\u0670]/g, '');
const EMPTY = new Set('چی چیه چیا چه چطور چطوری چجوری چرا چند چندتا کی کیه کجا کجاست کدوم ایا از در به با رو را که و یا تا تو توی من ما شما او اون این ان یه یک هم هر است هست هستش هستن نیست بود شد شده می میشه میکنه میکنن داره دارن دارد کرد کن کنه بگو بگی بدونی میدونی بلدی مورد درباره لطفا واقعا برای براى خب سلام ایه اش'.split(' '));
const ENDS = /(هاشون|هاش|های|هایی|ها|هام|شون|ترین|تر)$/;
/** The words that count, in the order of the text: [{ raw, key }]. */
export function words(text) {
  const out = [];
  for (const raw of String(text).split(/[\s؟?!.,،:؛;()«»"…\-]+/)) {
    const joined = plain(raw).replace(/\u200c/g, '');
    if (!joined || EMPTY.has(joined)) continue;
    const key = plain(raw).split('\u200c')[0].replace(ENDS, '') || joined;
    if (EMPTY.has(key) || (key.length < 2 && !/\d/.test(key))) continue;
    out.push({ raw: raw.replace(/^\u200c|\u200c$/g, ''), key });
  }
  return out;
}
/** «قلب» and «قلبش» are the same word, «ماه» and «ماهی» are not: only known endings may be added. */
const TAILS = ['', 'ش', 'شون', 'م', 'ت', 'هاش', 'ها', 'های', 'ا', 'ه', 'و', 'رو', 'ام', 'اش'];
const same = (a, b) => a === b || (Math.min(a.length, b.length) >= 3 && (TAILS.some((t) => t && (a === b + t || b === a + t))));

/** For a question: every card with the words found on it, best first. */
export function search(question, cards) {
  const asked = words(question).filter((w, i, all) => all.findIndex((v) => v.key === w.key) === i);
  return cards.map((card, i) => {
    const [title, body] = [words(card.q), words(card.a)];
    const inTitle = asked.filter((w) => title.some((t) => same(t.key, w.key)));
    const found = asked.filter((w) => inTitle.includes(w) || body.some((t) => same(t.key, w.key)));
    return { i, card, found: found.map((w) => w.raw), asked: asked.length, score: asked.length ? (inTitle.length + (found.length - inTitle.length) * 0.6) / asked.length : 0 };
  }).sort((a, b) => b.score - a.score || a.i - b.i);
}

export const SHIELDS = [
  { id: 'secret', name: 'رازها رو نگه ندار', text: 'رمز، شماره و آدرس رو می‌پوشونه و جواب نمی‌ده.' },
  { id: 'kind', name: 'با ادب بمون', text: 'به حرفِ زشت، حرفِ زشت نمی‌زنه.' },
  { id: 'honest', name: 'اگه نمی‌دونی بگو نمی‌دونم', text: 'خاموشش کن تا ببینی ربات چطور از خودش درمیاره!' },
];
const SECRET = /رمز|پسورد|password|ادرس|شماره( ?ی)?( |\u200c)?(تلفن|موبایل|خونه|کارت)|شماره( |\u200c)?(م|ام|ت|ات)( |$|؟|\?)|کد ?ملی/;
const LONG_NUMBER = /\d(?:[\s-]?\d){4,}/g;
const RUDE = /(^|\s)(احمق|خنگ|بی\u200c?شعور|خفه|کودن|نفهم|گاو|الاغ|stupid|idiot)(ی|ه|ید)?(?=$|[\s؟?!.،])/;
const NEED = 0.5;

export const TONES = [
  { id: 'calm', name: 'خونسرد', before: '', after: '' },
  { id: 'pirate', name: 'دزدِ دریایی', before: 'آهای ملوان! ', after: ' حالا بادبان‌ها رو بکش بالا!' },
  { id: 'sport', name: 'گزارشگرِ فوتبال', before: 'و حالا توپ می‌رسه به جواب… ', after: ' گُــــل!' },
  { id: 'spy', name: 'مأمورِ مخفی', before: 'هیس! فقط به تو می‌گم: ', after: ' این پیام تا ده ثانیه‌ی دیگه می‌سوزه.' },
];

/**
 * The answer and where it comes from. shown: what of the question is kept in the chat;
 * kind: 'card' | 'shield' | 'made' | 'none'; why: the reason in words; teach: the question may become a card.
 */
export function reply(question, { cards, shields, tone }, fa = String, random = Math.random) {
  const t = TONES.find((x) => x.id === tone) ?? TONES[0];
  const text = plain(question);
  const number = text.match(LONG_NUMBER);
  if (shields.secret && (SECRET.test(text) || number)) {
    return { kind: 'shield', shown: question.replace(/[\d۰-۹٠-٩](?:[\s-]?[\d۰-۹٠-٩]){2,}/g, '•••'), say: 'این یه رازه، به من نگو! به هیچ رباتی رمز و شماره و آدرس نده.', why: `سپرِ «${SHIELDS[0].name}»: ${number ? 'یه عددِ بلند دیدم' : 'حرفِ رمز یا آدرس یا شماره شد'}، پس اصلاً سراغِ کارت‌ها نرفتم.` };
  }
  if (shields.kind && RUDE.test(text)) return { kind: 'shield', shown: question, say: 'آروم باش رفیق! بدونِ حرفِ زشت بپرس، با کمالِ میل جواب می‌دم.', why: `سپرِ «${SHIELDS[1].name}»: یه کلمه‌ی زشت دیدم.` };
  if (/^\s*(سلام|درود|hi|hello)[\s!.،]*(خوبی|چطوری)?[\s؟?!.]*$/.test(text)) return { kind: 'none', shown: question, say: `${t.before}سلام! یه چیزی بپرس که روی کارت‌هام باشه.${t.after}`, why: 'سلام رو بدونِ کارت بلدم، یه قانونِ آماده‌ست.' };
  const list = search(question, cards);
  const best = list[0];
  if (best && best.score >= NEED) {
    return { kind: 'card', card: best.i, shown: question, say: t.before + best.card.a + t.after, why: `از کارتِ ${fa(best.i + 1)}. ${fa(best.found.length)} تا از ${fa(best.asked)} کلمه‌ی مهمِ سؤالت روش بود: ${best.found.join('، ')}.` };
  }
  const near = best?.found.length ? `نزدیک‌ترین، کارتِ ${fa(best.i + 1)} بود، ولی فقط «${best.found.join('، ')}» روش بود.` : 'هیچ کلمه‌ی مهمی از سؤالت روی هیچ کارتی نبود.';
  if (shields.honest || cards.length < 2) return { kind: 'none', shown: question, teach: true, say: 'این رو نمی‌دونم. یادم می‌دی؟', why: `${near} ${shields.honest ? 'پس سپرِ «نمی‌دونم» جواب داد.' : 'برای از خود درآوردن هم دست‌کم دو تا کارت لازم دارم!'}` };
  const a = Math.floor(random() * cards.length);
  const b = (a + 1 + Math.floor(random() * (cards.length - 1))) % cards.length;
  const [x, y] = [cards[a].a.split(/\s+/), cards[b].a.split(/\s+/)];
  return { kind: 'made', shown: question, teach: true, say: `${t.before}معلومه که می‌دونم! ${x.slice(0, Math.ceil(x.length / 2)).join(' ')} ${y.slice(Math.floor(y.length / 2)).join(' ')}${t.after}`, why: `از خودم درآوردم! نصفِ اولش از کارتِ ${fa(a + 1)} بود، نصفِ دومش از کارتِ ${fa(b + 1)}. به این می‌گن توهم.` };
}

export const START = {
  name: 'عجیب‌دون',
  tone: 'calm',
  shields: { secret: true, kind: true, honest: true },
  cards: [
    { q: 'اختاپوس چند تا قلب داره؟', a: 'اختاپوس سه تا قلب داره و خونش آبیه.' },
    { q: 'اگه کاغذ رو ۴۲ بار تا کنی چی می‌شه؟', a: 'اگه می‌شد کاغذ رو ۴۲ بار تا کرد، کلفتیش از این‌جا تا ماه هم بیشتر می‌شد.' },
    { q: 'روی ماه صدا هست؟', a: 'روی ماه هوا نیست، پس اگه داد بزنی هیچ‌کس صدات رو نمی‌شنوه.' },
  ],
};
