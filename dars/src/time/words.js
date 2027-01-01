// All words of the time machine film that everybody sees, and what the painter
// and the brain are told. What only the teacher reads aloud is in script.js.

export const LOOK = [
  ['فیلم سینمایی', 'Cinematic digital painting, film concept art of an illustrated adventure, clearly painted, volumetric golden light, rich detail'],
  ['کارتون سه‌بعدی', 'High-end 3D animated feature film still, warm expressive characters, soft global illumination, rich detail'],
  ['نقاشی ایرانی', 'Persian miniature painting in the style of old Shahnameh manuscripts, lapis blue, gold leaf, fine ink outlines, flat decorative perspective, full picture without border'],
];

export const CAST = {
  mach: { ask: 'ماشین زمانت چه شکلیه؟', hint: 'هر چی عجیب‌تر، بهتر!', start: 'ماشینم مثلِ…', ideas: ['یه انارِ گنده‌ی مسی با چرخ‌دنده', 'ماشین لباسشویی با بال و چراغ', 'یه لاک‌پشتِ فلزی با پنجره‌ی گرد'] },
  hero: { ask: 'مسافرِ زمان تویی! چه شکلی باشی؟', hint: 'مو، لباس، وسیله… نقاش فقط از روی حرفات می‌کشدت!', start: 'موی مشکی، لباسِ…', ideas: ['موی مشکی، کلاهِ خلبانی، شالِ قرمز', 'عینکِ گنده و کوله‌ی نارنجی', 'لباسِ فضانوردی و کفشِ ورزشی'] },
  look: { ask: 'فیلمت چه شکلی باشه؟', hint: 'هر سه تاش یه قصه‌ست، ولی سه جور نقاشی.' },
};

export const SCENE = [
  { t: 'شروع', ask: 'کجا روشنش می‌کنی؟ کی داره نگاه می‌کنه؟', start: 'شب بود. ماشینم رو…', ideas: ['توی حیاط روشنش کردم، بابا از پنجره نگاه می‌کرد', 'روی پشت‌بوم روشنش کردم، همه‌ی گربه‌ها در رفتن'], told: 'این ماشینِ منه. امشب می‌خوام باهاش برم خیلی دور.' },
  { t: 'تونلِ زمان', ask: 'توی تونل چی از کنارت رد می‌شه؟', start: 'محکم نشستم و…', ideas: ['ساعت‌ها برعکس می‌چرخیدن و یه دایناسور دست تکون داد', 'سال‌ها مثل برف می‌ریختن و من جیغ می‌زدم'], told: 'محکم نشستم! سال‌ها داشتن برعکس می‌رفتن.' },
  { t: '۲٬۵۰۰ سال پیش', ask: 'رسیدی تخت جمشید! اول چی می‌بینی؟', start: 'در رو باز کردم و دیدم…', ideas: ['کارگرها داشتن یه ستونِ گنده می‌بردن بالا', 'یه عالمه سرباز با دهنِ باز نگاهم می‌کردن'], told: 'رسیدم تخت جمشید! هنوز داشتن می‌ساختنش.' },
  { t: 'یه اتفاق!', ask: 'به کی می‌رسی؟ اون چی‌کار می‌کنه؟', start: 'یهو یکی اومد و…', ideas: ['یه نگهبان اومد، گوشیم رو نشونش دادم، ترسید', 'به شاه پیتزا دادم، گفت یکی دیگه بده'], told: 'یه نگهبان جلوم رو گرفت. گوشیم رو دید، ترسید!' },
  { t: 'برگشت به خونه', ask: 'با چی برمی‌گردی؟ کی باور می‌کنه؟', start: 'برگشتم خونه، ولی…', ideas: ['با یه جامِ طلایی برگشتم، هیچ‌کس باور نکرد', 'یه بزِ کوچولو هم باهام اومده بود!'], told: 'برگشتم خونه. هیچ‌کس باور نکرد، ولی این جام چی؟' },
];
export const SAMPLE_TITLE = 'ماشینِ فیروزه‌ای';

export const KIND = [
  ['شوخ', 'خیلی شوخ و بامزه‌ای، بیشترِ جواب‌هات یه شوخیِ کوچیک داره'],
  ['ترسو', 'خیلی ترسویی، از هر سفری می‌ترسی ولی آخرش قبول می‌کنی'],
  ['پُز بده', 'کمی مغروری و از سفرهای زمانت پُز می‌دی، ولی مهربونی'],
  ['معلم', 'مثل یه معلمِ مهربون آروم توضیح می‌دی و آخرش یه سؤالِ کوچیک می‌پرسی'],
];
export const RULE_IDEAS = ['همیشه اولش بگو «بیب بیب!»', 'اگه چیزی رو نمی‌دونی، بگو نمی‌دونم', 'جوابت رو با یه جوک تموم کن', 'به من بگو کاپیتان'];
export const ASK_IDEAS = ['تخت جمشید رو کی ساخت؟', 'با من میای پیش دایناسورها؟', 'ستون‌ها چقدر بلند بودن؟'];

// ---- for the AIs ----

/** AI 1 turns the child's Persian words into an English picture order. */
export const WRITER = `You write orders for an image model. A ten-year-old boy called Yasin says in Persian what should be seen in his time machine film. Turn his words into ONE vivid English image prompt of 35 to 60 words.
Begin with what happens in this scene: who does what. Then the place, the light, the camera. Everybody and everything he names must be seen in the picture, also the funny things. Add nothing that changes the story. If he names a place or a time of day, use exactly that.
The hero is Yasin himself as a drawn character: write "a cartoon ten-year-old Iranian boy" with the hair, clothes and things he tells, never his name. He stands beside his time machine with his whole body in the picture, unless Yasin says something else. Describe the machine in three to six words.
Long ago always means ancient Persia, Persepolis, never Egypt and never pyramids. A king there is a Persian king with a long curled black beard, a tall golden crown and a purple robe. A pilot hat is a brown leather aviator cap with goggles.
Family film, friendly, nobody is hurt. No text or letters in the picture. Answer with the prompt only.`;

const PERSEPOLIS = 'Place: the stone terrace of Persepolis in ancient Persia, tall slender limestone columns with carved double bulls on top, stairs with carved guards, dry brown mountains. People in long pleated Persian robes.';
const PLACE = ['', 'Place: inside a swirling glowing tunnel of time.', PERSEPOLIS, PERSEPOLIS, ''];
const SAME = 'Take only the time machine and the boy from the reference image, they look exactly the same. The background is completely new, nothing of the background of the reference image is left. The boy is clearly seen in front, only one boy.';
const look = (t) => LOOK[t.look ?? 0][1];

/** What AI 1 gets for the machine (i = -1) or a scene. */
export const wishOf = (t, i) => (i < 0
  ? `ماشین زمان: ${t.mach}. قهرمان: ${t.hero}. هر دو کنارِ هم وایسادن، کامل پیدا هستن، توی یه استودیوی خالی.`
  : `قهرمان: ${t.hero}. ماشین زمان: ${t.mach}. صحنه (${SCENE[i].t}): ${t.shots[i].w}`);

/** The whole order for the painter: AI 1's sentence, the place, the same hero, the look. */
export const orderOf = (t, i, en, same = false) => [en, i < 0 ? 'Full view of the time machine with the boy standing next to it, both complete in the picture, in an empty film studio with a plain dark teal backdrop and warm spotlights.' : `${PLACE[i]} ${same ? SAME : ''}`, look(t), 'Wide 16:9 picture, no text, no letters.'].join('. ').replace(/\.[.\s]*\./g, '.').replace(/\s+/g, ' ').trim();

/** The same order for copying into Gemini: it understands the Persian words itself. */
export const copyOrder = (t, i) => `Make one picture, 16:9. ${orderOf(t, i, `The scene, told in Persian by the young director: «${i < 0 ? `${t.mach || '…'}، ${t.hero || '…'}` : t.shots[i].w || '…'}»`)}${i < 0 ? '' : ` Hero: «${t.hero}». Time machine: «${t.mach}».`}`;
/** For Google Flow: the finished picture starts to move. */
const MOVE = ['The lamp of the machine lights up, steam rises, the hero climbs in. Slow push-in.', 'The machine races through the tunnel and tumbles a little, clocks fly past. The camera follows from the front.', 'Dust settles, the hero steps out and looks around, people turn their heads. Slow crane up.', 'The people react with surprise, the hero laughs. Gentle handheld camera.', 'Morning light grows, the hero waves into the camera. The camera slowly moves back.'];
export const moveOrder = (t, i) => `Animate this picture, 8 seconds. ${look(t)}. ${MOVE[i]} Everybody keeps the same face, clothes and size. Sound: fitting noises only, no speech. No text.`;

const FACTS = 'چیزهایی که مطمئنی: ساختنِ تخت جمشید حدود ۲۵۰۰ سال پیش به دستورِ داریوش شروع شد و پسرش خشایارشا ادامه داد. نزدیکِ شیراز و مرودشته. تالارِ آپادانا ۷۲ ستون داشت، هر کدوم حدود ۲۰ متر، و ۱۳ تاش هنوز سرپاست. روی لوح‌های گِلی حسابِ جیره‌ی کارگرها رو می‌نوشتن. اسکندر آتیشش زد.';
/** The brain: nothing but a good instruction. Yasin writes the important part himself. */
export const brainOrder = (t) => [
  `تو مغزِ یه ماشین زمان هستی و اسمت «${t.bot || 'بی‌اسم'}»ه. سازنده‌ت یاسینه، یه پسرِ ده‌ساله‌ی ایرانی.`,
  t.mach ? `شکلِ ماشینت: ${t.mach}.` : '',
  `شخصیتت: ${KIND[t.kind ?? 0][1]}.`,
  t.rules.length ? `قانون‌هایی که یاسین نوشته و همیشه رعایت می‌کنی:\n${t.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}` : '',
  FACTS,
  'فارسیِ خودمونی و ساده حرف بزن، حداکثر سه جمله‌ی کوتاه، بدون ایموجی و علامتِ ستاره. اگه از چیزی مطمئن نیستی، بگو نمی‌دونم. حرفت همیشه مناسبِ بچه‌ها باشه. آدرس، شماره و رمز نپرس.',
].filter(Boolean).join('\n');
