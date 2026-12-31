// All words of the time machine lesson that everybody sees, and the prompts.
// The words only the teacher reads aloud are in script.js.
export const TIME_TITLE = 'ماشین زمانِ یاسین';

export const PLACE = {
  pers: { fa: 'تخت جمشید', ago: '۲٬۵۰۰', card: 'شاه داره کاخ می‌سازه' },
  pyr: { fa: 'مصر، پای هرم', ago: '۴٬۶۰۰', card: 'سنگ‌های گنده رو کی می‌کشه؟' },
  goat: { fa: 'شهر سوخته', ago: '۵٬۲۰۰', card: 'بزی که می‌پره!' },
  cave: { fa: 'غار عصر یخ', ago: '۲۷٬۰۰۰', card: 'ماموت و آتیش' },
};

export const PART = {
  dial: { fa: 'ساعت سال‌ها', say: 'می‌گه کجای زمان بریم.' },
  core: { fa: 'انرژی', say: 'بدون این، فقط یه توپ گنده‌ست.' },
  brain: { fa: 'مغز', say: 'یه کامپیوتره. فعلاً خنگه، بعداً یادش می‌دیم!' },
  back: { fa: 'دکمه‌ی برگشت', say: 'مهم‌ترین قطعه! وگرنه شب خونه نیستی.' },
};

export const T = {
  mach: { t: 'بساز تا بپریم!', p: 'چهار تا قطعه توی هواست. کدوم رو اول بذاریم؟' },
  ready: { t: 'آماده‌ی پرواز!', p: 'رنگش رو هم خودت انتخاب کن.' },
  where: { t: 'کجا بریم؟', p: 'هر بلیت، یه زمانه.' },
  flying: 'سال پیش',
  home: { t: 'برگشت به خونه', p: 'محکم بشین!' },
  pers: [
    { t: 'یه ستون بساز!', p: 'اینجا هنوز هیچی خراب نشده، تازه دارن می‌سازنش! از پایین شروع کن.' },
    { t: 'نه! می‌افته!', p: 'ستون از زمین شروع می‌شه و می‌ره بالا. الان نوبت کدومه؟' },
    { t: 'دو تا گاو، بیست متر بالا!', p: 'پشت‌به‌پشت نشستن و سقف روی کمرشونه. با طناب و زور آدم، بدون جرثقیل برقی!' },
  ],
  pyr: [
    { t: 'سنگ رو بکش!', p: 'اول روی شنِ خشک بکش و بشمار. بعد شن رو خیس کن، دوباره بکش.' },
    { t: 'رسید!', p: 'حالا اون یکی شن رو امتحان کن. کدوم آسون‌تره؟' },
    { t: 'آب، زور رو نصف کرد!', p: 'شنِ یه کم خیس، سفت می‌شه و سورتمه توش فرو نمی‌ره. دانشمندها همین رو آزمایش کردن.' },
  ],
  goat: [
    { t: 'این بز زنده‌ست؟', p: 'پنج تا نقاشی دور یه جامه. جام رو بچرخون ببین چی می‌شه.' },
    { t: 'آروم می‌چرخه', p: 'هنوز فقط نقاشیه. تندترش کن!' },
    { t: 'پرید! این یه فیلمه!', p: 'فیلم یعنی عکس‌های پشت سر هم، تند تند. همین فکر، ۵٬۲۰۰ سال پیش، توی ایران!' },
  ],
  cave: [
    { t: 'دستت رو جا بذار', p: 'روی دیوار غار بزن. دست رو می‌ذاشتن و دورش رنگ فوت می‌کردن.' },
    { t: 'من اینجا بودم!', p: 'دست‌های واقعیِ این‌جوری هنوز هم روی دیوار غارها هست، بعدِ ۲۷٬۰۰۰ سال.' },
  ],
  film: { t: 'کارگردان تویی!', p: '' },
  make: { t: 'حالا فیلم واقعی', p: 'ماشین و قصه رو داریم. حالا چهار تا چیز که باید بدونیم:' },
  mind: { t: 'به ماشین یاد بده', p: 'این جمله مال کدوم زمانه؟' },
  learn: { t: 'حالا تمرین می‌کنه', p: 'هشت تا مثال ازت گرفت. هنوز هیچی بلد نیست، تا دکمه رو بزنی.' },
  test: { t: 'مغزش روشن شد!', p: 'حالا یه جمله‌ی تازه بهش بگو، ببین می‌فهمه کجا بره.' },
};

export const PIECES = { base: 'پایه', drum: 'تنه', bull: 'سرِ گاو' };
export const TRY = ['بریم پیش فیل پشمالو', 'بزه رو نشونم بده', 'برف روی ستون', 'پیتزا می‌خوام'];

/** The choices of the director: what the button says, and what the film AI gets (English works best there). */
export const SLOT = {
  where: { fa: 'کجا؟', list: [
    ['تخت جمشید', 'Persepolis in ancient Persia, 500 BC, while it is being built: tall fluted limestone columns with double-bull capitals, cedar roof beams, wooden scaffolding, workers in long colourful robes, mountains behind'],
    ['مصر', 'Egypt 2600 BC: a half-finished stone pyramid with a building ramp, workers in white linen kilts pulling a stone block on a wooden sledge over wet sand, palm trees'],
    ['شهر سوخته', 'Shahr-e Sukhteh in eastern Iran, 3200 BC: a town of mud-brick houses, a potter painting a leaping goat on a clay goblet, a glowing kiln'],
    ['غار عصر یخ', 'an Ice Age cave 27,000 years ago: firelight, painted horses and hand stencils on the rock, woolly mammoths walking through snow outside the entrance'],
  ] },
  who: { fa: 'کی؟', list: [
    ['فضانورد', 'a small cartoon astronaut in a white suit with orange stripes and a mirrored golden visor, face never visible'],
    ['ربات', 'a small friendly cartoon robot with a box-shaped head, glowing turquoise eyes and a white suit with orange stripes'],
    ['گربه', 'a small orange cartoon cat walking on two legs in a white space suit with orange stripes'],
  ] },
  does: { fa: 'چیکار کنه؟', list: [
    ['از ذوق بپره', 'jumps up and down with joy, arms in the air'],
    ['دست تکون بده', 'waves happily at the people, and they wave back in surprise'],
    ['بترسه و دربره', 'gets a big funny fright and runs back to the time machine'],
  ] },
  cam: { fa: 'دوربین؟', list: [
    ['روبه‌رو', 'wide shot at eye level, the camera slowly moves forward'],
    ['از بالا', 'high drone shot, the camera slowly circles above'],
    ['خیلی نزدیک', 'close-up of the hero, shallow depth of field, slow push-in'],
  ] },
  style: { fa: 'چه شکلی؟', list: [
    ['سینمایی', 'high-quality 3D animated feature film, warm golden light, rich detail'],
    ['کارتونی', 'bright hand-drawn cartoon, bold colours, clean outlines'],
    ['قدیمی', 'black-and-white silent film from the 1920s, film grain, light flicker'],
  ] },
};

const get = (pr, k) => SLOT[k].list[pr[k] ?? 0][1];
const MACHINE = 'a round turquoise time machine: a ball-shaped cabin with one big round window, four brass legs, two brass rings turning around it and a glowing amber lamp on top';
const END = 'No dialogue, no subtitles, no text in the picture.';

/** One picture first: the hero and the machine, so that they look the same in every shot. */
export const heroPrompt = (pr) =>
  `Reference picture on a plain light grey background. ${get(pr, 'style')}. Full body: ${get(pr, 'who')}, standing next to ${MACHINE}. Soft even light. No text.`;

export function shotPrompts(pr) {
  const who = get(pr, 'who');
  const look = `Style: ${get(pr, 'style')}.`;
  const same = 'Use the reference picture: hero and machine look exactly the same.';
  return [
    ['صحنه‌ی ۱: سوار شدن', `${look} A cosy workshop at night with a green wall and a wooden floor. The hero, ${who}, climbs into ${MACHINE}, sits down and presses a big red button. The rings begin to turn, the lamp glows brighter, tools shake on the shelf. Camera: slow push-in. Sound: a rising electric hum, rattling tools. ${same} ${END}`],
    ['صحنه‌ی ۲: تونل زمان', `${look} The time machine races through a swirling tunnel of turquoise and golden light, tumbling gently; old clocks and calendar pages fly past. Through the round window we see the hero holding on tight. Camera: follows from the front. Sound: whooshing wind, fast ticking clocks. ${same} ${END}`],
    ['صحنه‌ی ۳: رسیدیم!', `${look} Place: ${get(pr, 'where')}. The time machine lands with a bounce and a cloud of dust. The hero, ${who}, hops out and ${get(pr, 'does')}. Camera: ${get(pr, 'cam')}. Sound: a soft thud, distant voices, wind. Historically accurate clothes and buildings, nothing modern except the hero and the machine. ${same} ${END}`],
    ['صحنه‌ی ۴: برگشت', `${look} Back in the same cosy workshop. The time machine appears in a flash of light and lands softly. The hero, ${who}, climbs out covered in dust, puts a small clay souvenir on the shelf, turns to the camera and gives a thumbs-up. Camera: slowly moves back. Sound: hum fading out, one last tick of a clock. ${same} ${END}`],
  ];
}

export const WAY = {
  tools: { t: 'بهترین‌ها کدومن؟', li: ['فیلم: Google Flow با مدل Omni Flash', 'عکس: Nano Banana', 'قصه و برنامه: Claude یا Gemini', 'صدا: خودت! از همه بهتره'] },
  steps: { t: 'فیلم در پنج قدم', li: ['قصه رو بگو: کی، کجا، چی می‌شه', 'یه عکس از قهرمان و ماشین بساز', 'چهار صحنه‌ی ۸ ثانیه‌ای بساز', 'صحنه‌ها رو پشت هم بچسبون', 'یاسین قصه رو تعریف می‌کنه، صداش رو بذار روش'] },
  own: { t: 'هوش مصنوعیِ خودمون', li: ['پله‌ی ۱: مغز کوچیک، از صفر. همین امروز!', 'پله‌ی ۲: یه مغز آماده که دستورش رو ما می‌نویسیم', 'پله‌ی ۳: برنامه‌ای که قصه می‌گیره و خودش صحنه‌ها رو سفارش می‌ده'] },
  safe: { t: 'چهار تا قانون', li: ['عکس واقعی خودت رو نده، قهرمان نقاشی‌شده بساز', 'اسم مدرسه و آدرس رو ننویس', 'حرف‌های تاریخی‌ش رو چک کن، گاهی چرت می‌گه', 'به معلمت بگو با هوش مصنوعی ساختی'] },
};
