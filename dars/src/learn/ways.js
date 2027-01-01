// Three ways of learning, each tried with one's own hands: socks, buttons and a clapping trainer.
import { act, btn, row, words, hint, whole, press, go, lesson, quiz, fa } from './kit.js';
import { hash, kmeans, mean } from './math.js';
import { INK, GREEN, RED, BLUE, WHITE, GREY, PINK, COLORS, PURPLE } from './pen.js';

// ---- with a teacher: whose sock? ----
export const SOCKS = [27, 15, 25, 18, 29, 14];
const PLAIN = SOCKS.map((cm) => (cm > 21 ? 0 : 1)); // 0 = father, 1 = child
export const NEW = [24, 16, 28, 20];
const WHO = ['مالِ بابا', 'مالِ بچه'];
const SOCK = [BLUE, PINK];
/** The border the machine finds itself: halfway between the two means. */
export function border(tags) {
  const [a, b] = [0, 1].map((w) => SOCKS.filter((_, i) => tags[i] === w));
  return a.length && b.length ? (mean(a) + mean(b)) / 2 : null;
}
export function judge(tags, cm) {
  const at = border(tags);
  if (at === null) return tags[0] ?? 0;
  const long = mean(SOCKS.filter((_, i) => tags[i] === 0)) > at ? 0 : 1;
  return cm > at ? long : 1 - long;
}
function sock(g, x, y, s, color, t) {
  const { c } = g;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.roundRect(-3, -9, 6, 14, 1.5); c.fillStyle = color; c.fill(); c.beginPath(); c.roundRect(-3, 1, 13, 6.5, 3.2); c.fill();
  g.oval(8, 4.4, 2, 2.9, '#ffffff8c'); g.oval(-1.2, 4.8, 1.8, 2.3, '#ffffff8c'); g.box(-3, -5, 6, 1.4, '#ffffffb0', 0.2); g.box(-3, -2.6, 6, 1.4, '#ffffffb0', 0.2);
  g.box(-3.6, -10, 7.2, 3, WHITE, 1, color, 0.7);
  c.restore();
  if (t) g.text(t, x + s, y + 11.5 * s, 4.6);
}
const cm = (x) => 10 + ((x - 10) / 22) * 100;
function ruler(g, y, tags, until) {
  g.box(8, y, 104, 9, '#ffe9a3', 2);
  for (let i = 10; i <= 32; i++) g.line([[cm(i), y], [cm(i), y + (i % 5 ? 2 : 4)]], '#8a6a14', 0.5), i % 5 === 0 && g.text(i, cm(i), y + 6.6, 3.8, '#5c4300');
  SOCKS.slice(0, until).forEach((v, i) => tags[i] !== undefined && sock(g, cm(v) - 1, y - 9, 0.62, SOCK[tags[i]]));
}
const tag = {
  id: 'tag', start: () => ({ tags: [] }),
  on: { say: (l, { v }) => (whole(v, 0, 1) && l.tags.length < 6 ? { ...l, tags: [...l.tags, v] } : l) },
  panel: (l) => (l.tags.length === 6 ? words('شش تا نمونه با جواب', 'تو معلم بودی: هر بار گفتی مالِ کیه. به این می‌گن <b class="hot">یادگیری با نظارت</b>.')
    : words('این جوراب مالِ کیه؟', `${fa(SOCKS[l.tags.length])} سانته. تو بگو، ماشین فقط گوش می‌ده.`) + row(...WHO.map((t, v) => btn(act('say', { v }), t, v ? '' : 'main')))),
  beat: (l) => (l.tags.length === 6 ? { title: 'معلم تو بودی', say: ['ماشین شش بار شنید «این مالِ باباست، این مالِ بچه‌ست».', 'هیچ قانونی بهش نگفتیم. حالا ببینیم خودش چی فهمیده.'], next: go('line', 'امتحانش کن') }
    : { title: 'کوهِ جوراب', say: l.tags.length ? ['بعدی! مالِ کیه؟'] : ['فکر کن یه ماشین داری که جوراب‌ها رو جدا می‌کنه. ولی هنوز هیچی بلد نیست.', 'تو معلمشی. به هر جوراب نگاه کن و بگو مالِ کیه.'], next: press('خودت بگو', 'say', { v: PLAIN[l.tags.length] }) }),
  note: { name: 'معلمِ جوراب', min: 3, goal: 'خودش معلم باشه: نمونه به‌علاوه‌ی جواب.', ask: [['چرا «نظارت»؟', 'چون یکی بالای سرشه و جوابِ درست رو می‌گه. انگلیسیش Supervised Learning.'], ['رباتِ جادوم هم همین بود؟', 'دقیقاً. تو کشیدی و گفتی این کدوم علامته.']] },
  draw(g, l) {
    const i = l.tags.length;
    if (i < 6) { g.card(35, 4, 50, 46); sock(g, 55, 24, SOCKS[i] / 15, GREY); g.text(`${fa(SOCKS[i])} سانت`, 72, 44, 5.5); } else g.robot(60, 26, 1.25, 1);
    ruler(g, 78, l.tags, i);
  },
};
const line = {
  id: 'line', start: (old) => ({ tags: old.tags?.length === 6 ? old.tags : PLAIN, n: 0, flip: false }),
  on: { new: (l) => ({ ...l, n: (l.n + 1) % (NEW.length + 1) || 1 }), flip: (l) => ({ ...l, tags: l.tags.map((x) => 1 - x), flip: !l.flip, n: l.n || 1 }) },
  panel: (l) => (l.n ? words(`${WHO[judge(l.tags, NEW[l.n - 1])]}!`, border(l.tags) === null ? 'همه‌ی نمونه‌ها یه جواب داشتن، پس همیشه همون رو می‌گه. اصلاً نمی‌دونه جوابِ دیگه‌ای هم هست!' : l.flip ? 'همه‌ی جواب‌ها رو برعکس گفتی، اون هم همه رو برعکس یاد گرفت! ماشین نمی‌فهمه معلمش داره شوخی می‌کنه.' : `${fa(NEW[l.n - 1])} سانت، و هیچ‌وقت ندیده بودش. مرزِ قرمز رو خودش پیدا کرده.`) : words('یه جورابِ تازه', 'این رو هیچ‌وقت ندیده. ببینیم درست می‌گه؟'))
    + row(btn(act('new'), 'یه جورابِ تازه', 'main'), l.n ? btn(act('flip'), l.flip ? 'جواب‌ها رو درست کن' : 'جواب‌ها رو برعکس کن') : ''),
  beat: (l) => (!l.n ? { title: 'امتحان', say: ['حالا یه جوراب که توی درس نبود.'], next: press('یه جوراب بده', 'new') }
    : l.flip ? { title: 'معلمِ بدجنس', say: ['ماشین به معلمش اعتمادِ کامل داره. معلم اشتباه کنه، اون هم اشتباه یاد می‌گیره.', 'پس وقتی یه هوش مصنوعی چرت می‌گه، بپرس: از کی یاد گرفته؟'], next: go('group', 'حالا بدونِ معلم') }
      : { title: 'مرز رو پیدا کرد', say: ['ما هیچ‌وقت نگفتیم مرز کجاست. خودش از وسطِ نمونه‌ها درآورد.', 'یه سؤالِ بدجنس: اگه همه‌ی جواب‌ها رو برعکس می‌گفتی چی؟'], next: press('برعکس کن', 'flip') }),
  note: { name: 'مرزِ جوراب‌ها', min: 3, goal: 'ببینه ماشین روی چیزِ ندیده جواب می‌ده، و معلمِ بد یعنی شاگردِ بد.', ask: [['اگه بابا پاش کوچیک باشه؟', 'اون‌وقت ماشین اشتباه می‌کنه. یه عدد کم بوده، مثلاً رنگ یا طرح.']] },
  draw(g, l, t) {
    const at = border(l.tags), v = l.n ? NEW[l.n - 1] : null;
    g.robot(20, 24, 1.1, l.n ? 1 : 0);
    if (v) { g.card(48, 3, 64, 40); sock(g, 66, 20, v / 17, SOCK[judge(l.tags, v)]); g.text(`${fa(v)} سانت`, 94, 15, 6); g.text(WHO[judge(l.tags, v)], 94, 27, 7, SOCK[judge(l.tags, v)]); }
    else g.bubble(78, 22, 56, 20, 'یه جورابِ تازه بده!', { tail: -24 });
    ruler(g, 78, l.tags, 6);
    if (at !== null) g.line([[cm(at), 52], [cm(at), 90]], RED, 1.6, [3, 2]);
    if (v) { const x = g.ease('v', cm(v)); g.shape([[x - 3, 96], [x + 3, 96], [x, 88.5]], INK); }
  },
};

// ---- without a teacher: a jar of buttons ----
export const BUTTONS = [[2, 8], [2.6, 7.2], [1.7, 7], [8.2, 7.6], [7.5, 8.4], [8.8, 8.6], [8, 2], [7.3, 1.5], [8.7, 2.6], [2.2, 2.4], [1.5, 1.6], [2.8, 1.8]];
const rounds = 4;
export const groups = (l) => (l.c ? kmeans(BUTTONS, l.c, rounds) : null);
const COUNT = { 2: 'دو', 3: 'سه', 4: 'چهار' };
const group = {
  id: 'group', start: () => ({ c: 0 }),
  on: { sort: (l, { v }) => (whole(v, 2, 4) ? { c: v } : l) },
  panel: (l) => (l.c ? words(`${COUNT[l.c]} دسته شد!`, 'هیچ‌کس نگفت کدوم به کدوم می‌خوره. فقط شبیه‌ها رو کنارِ هم گذاشت. به این می‌گن <b class="hot">یادگیری بدون نظارت</b>.') + hint('ولی اسمِ دسته‌ها رو نمی‌دونه. اسم رو تو می‌ذاری.') : words('یه شیشه پر از دکمه', 'این‌جا معلم نداریم. فقط بگو چند دسته بشه، بقیه‌ش با خودش.'))
    + row(...[2, 3, 4].map((v) => btn(act('sort', { v }), `${COUNT[v]} دسته`, '', l.c === v))),
  beat: (l) => (l.c ? { title: 'خودش فهمید', say: ['اسمِ این دسته‌ها چیه؟ تو بگو!', '> مثلاً بزرگ‌های روشن، کوچیک‌های تیره. ماشین اسمش رو نمی‌دونه، فقط می‌دونه شبیهن.', 'با یه عددِ دیگه هم امتحان کن. کدومش به نظرت درست‌تره؟'], next: go('trick', 'راهِ سوم') }
    : { title: 'بدونِ معلم', say: ['همه‌ی خونه‌ها یه شیشه دکمه دارن. اگه بگم مرتبشون کن، چی کار می‌کنی؟', 'ماشین هم همین کار رو می‌کنه، بدون اینکه کسی جواب رو بگه.'], next: press('چهار دسته', 'sort', { v: 4 }) }),
  note: { name: 'شیشه‌ی دکمه', min: 3, goal: 'ببینه ماشین بدونِ جواب هم می‌تونه دسته پیدا کنه.', ask: [['به چه درد می‌خوره؟', 'مثلاً گالریِ بعضی گوشی‌ها عکس‌های یه نفر رو کنارِ هم می‌ذاره، بدون اینکه اسمش رو بدونه. بعد می‌پرسه: این کیه؟'], ['کدوم تعداد درسته؟', 'جوابِ قطعی نداره. این‌جا چهار از همه قشنگ‌تره، چون دکمه‌ها واقعاً چهار جورن.']] },
  draw(g, l, t) {
    const who = groups(l);
    g.card(8, 3, 104, 94, '#b9d7ea', '#f4fbff');
    BUTTONS.forEach(([size, light], i) => {
      const cell = (i * 5) % 12, x0 = 24 + (cell % 4) * 23 + hash(i) * 8, y0 = 20 + Math.floor(cell / 4) * 26 + hash(i + 40) * 9;
      const k = who ? who[i] : 0, mates = who ? who.map((w, j) => (w === k ? j : -1)).filter((j) => j >= 0) : [], n = mates.indexOf(i);
      const cols = l.c === 2 ? 3 : 2, cx = l.c === 3 ? [26, 60, 94][k] : k % 2 ? 86 : 34, cy = l.c === 4 ? (k > 1 ? 74 : 27) : 50;
      const x = g.ease(`x${i}`, who ? cx + ((n % cols) - (cols - 1) / 2) * 15 : x0, 5), y = g.ease(`y${i}`, who ? cy + (Math.floor(n / cols) - (Math.ceil(mates.length / cols) - 1) / 2) * 16 : y0, 5);
      const r = 2.6 + size * 0.48, dark = `hsl(${who ? [212, 4, 145, 265][k] : 30} ${who ? 60 : 25}% ${22 + light * 6}%)`;
      g.dot(x, y + 0.8, r, '#17233f22'); g.dot(x, y, r, dark, '#17233f55', 0.5);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.dot(x + a * r * 0.28, y + b * r * 0.28, r * 0.13, INK);
    });
  },
};

// ---- with applause: which trick does he like? ----
const TRICKS = ['چرخیدن', 'پریدن', 'تعظیم'];
export const chances = (l) => l.p.map((x) => x / (l.p[0] + l.p[1] + l.p[2]));
const trick = {
  id: 'trick', start: () => ({ p: [1, 1, 1], last: null, k: 0, told: true }),
  on: {
    do: (l) => {
      if (!l.told) return l;
      let r = hash(l.k * 3 + 2), i = 0;
      const c = chances(l);
      while (i < 2 && (r -= c[i]) > 0) i++;
      return { ...l, last: i, k: l.k + 1, told: false };
    },
    clap: (l, { v }) => (whole(v, 0, 1) && !l.told ? { ...l, told: true, v, p: l.p.map((x, i) => (i === l.last ? Math.max(0.05, +(x * (v ? 2 : 0.4)).toFixed(3)) : x)) } : l),
  },
  panel(l) {
    const best = Math.max(...chances(l));
    if (l.told && best > 0.85) return words('یاد گرفت!', `حالا تقریباً همیشه همونی رو می‌کنه که تو دوست داری: ${TRICKS[chances(l).indexOf(best)]}. فقط با دست زدنِ تو! به این می‌گن <b class="hot">یادگیری تقویتی</b>.`) + row(btn(act('do'), 'یه بار دیگه', 'main'));
    if (!l.told) return words(TRICKS[l.last], 'خوشت اومد؟ فقط همین رو بهش بگو. نگو چی می‌خوای.') + row(btn(act('clap', { v: 1 }), 'آفرین! 👏', 'main'), btn(act('clap', { v: 0 }), 'نه 👎'));
    return words(l.k ? 'یه بار دیگه' : 'رباتِ سیرک', l.k ? 'شانسِ حرکت‌ها عوض شد. ببین این بار چی کار می‌کنه.' : 'توی دلت یکی از سه حرکت رو انتخاب کن و بهش نگو. فقط دست بزن یا نزن.') + row(btn(act('do'), 'یه حرکت بکن', 'main'));
  },
  beat(l) {
    if (l.told && Math.max(...chances(l)) > 0.85) return { title: 'با جایزه', say: [`بعد از ${fa(l.k)} بار فهمید چی دوست داری. نه جواب گفتی، نه قانون.`, 'نوزاد هم همین‌جوری راه رفتن یاد می‌گیره: می‌افته، بلند می‌شه، یه کم بهتر.'], next: go('which', 'کدوم به کدومه؟') };
    return l.told ? { title: 'رباتِ سیرک', say: [l.k ? 'درصدها رو نگاه کن. یکیشون داره بزرگ می‌شه!' : 'یکی از سه تا حرکت رو توی دلت انتخاب کن، به من هم نگو. ببینیم ربات می‌فهمه یا نه.'], next: press('یه حرکت', 'do') } : { title: TRICKS[l.last], say: ['همونه که می‌خواستی؟ دست بزن یا بگو نه.', '> یاسین خودش روی گوشی جواب می‌ده.'], next: undefined };
  },
  note: { name: 'رباتِ سیرک', min: 4, goal: 'با جایزه یه حرکت یادِ ربات بده و ببینه شانس‌ها عوض می‌شن.', ask: [['چرا گاهی هنوز اشتباه می‌کنه؟', 'چون شانسه، نه دستور. یه کم امتحان کردنِ چیزهای دیگه هم خوبه، شاید راهِ بهتری پیدا کنه.']] },
  draw(g, l, t) {
    if (this.seen !== l.k) { this.seen = l.k; g.since = t; }
    const s = Math.max(0, Math.min(1, (t - (g.since ?? -9)) / 1.3)), a = l.last === null || s >= 1 ? 0 : s, up = Math.sin(a * Math.PI);
    g.oval(60, 62, 26 - (l.last === 1 ? up * 8 : 0), 4, '#17233f22');
    g.robot(60, 36 - (l.last === 1 ? up * 16 : 0), 1.25, l.told && l.k ? (l.v ? 1 : -1) : 0, l.last === 0 ? a * Math.PI * 2 : l.last === 2 ? up * 0.7 : 0, PURPLE);
    if (l.told && l.k) g.emoji(l.v ? '👏' : '👎', 98, 28, 16);
    chances(l).forEach((p, i) => { const x = 110 - i * 37; g.text(TRICKS[i], x - 14, 74, 5.5); g.bar(x - 30, 80, 32, 6, g.ease(`p${i}`, p), COLORS[i]); g.text(`${fa(Math.round(p * 100))}٪`, x - 14, 93, 6, COLORS[i]); });
  },
};
const KINDS = ['معلم جواب رو می‌گه', 'خودش دسته می‌کنه', 'با جایزه و اشتباه'];
const ART = ['🐄', '🔩', '🚲', '📮', '🚶'];
const which = quiz({
  id: 'which', title: 'کدوم راهه؟',
  cards: [
    { q: 'به یه بچه عکس نشون می‌دی: «این گاوه، این اسبه.»', a: KINDS, ok: 0, why: 'با هر عکس، جواب هم گفتی. با نظارت!' },
    { q: 'یه سطل پیچ و مهره داری. شبیه‌ها رو می‌ذاری کنارِ هم، بدون اینکه اسمشون رو بدونی.', a: KINDS, ok: 1, why: 'هیچ‌کس اسم نگفت. بدون نظارت!' },
    { q: 'دوچرخه‌سواری: می‌افتی، دوباره، این بار یه کم دورتر می‌ری.', a: KINDS, ok: 2, why: 'کسی نمی‌تونه با کلمه یادت بده. خودِ افتادن و رفتن معلمته. تقویتی!' },
    { q: 'هزار تا ایمیل که روی هر کدوم نوشته «تبلیغ» یا «مهم».', a: KINDS, ok: 0, why: 'جواب روی هر نمونه نوشته شده. با نظارت! صندوقِ تبلیغاتِ ایمیلت هم همین‌جوری یاد گرفته.' },
    { q: 'یه ربات یاد می‌گیره راه بره: جلو رفت امتیاز، افتاد امتیازِ منفی.', a: KINDS, ok: 2, why: 'امتیاز همون دست زدنِ توئه. تقویتی!' }],
  end: ['سه تا راه، یه هدف', 'با جواب، بدونِ جواب، با جایزه. هوش مصنوعی‌های بزرگ معمولاً هر سه رو قاطی می‌کنن.'],
  beat: { title: 'سه تا راه', say: ['تو خودت کدوم چیزها رو با کدوم راه یاد گرفتی؟ یه مثال برای هر کدوم بگو.'], next: lesson('fair', 'وقتی ربات بی‌انصاف می‌شه') },
  note: { name: 'کدوم راهه؟', min: 4, goal: 'سه راه رو توی زندگیِ خودش پیدا کنه.', ask: [['اسم‌های انگلیسیشون؟', 'Supervised، Unsupervised، Reinforcement.']], family: 'یکی توی دلش یه کار انتخاب کنه، مثلاً نشستن روی زمین. بقیه فقط دست بزنن یا ساکت باشن تا نفرِ وسط پیداش کنه.' },
  draw(g, l, t) {
    if (l.g > 4) return [BLUE, GREEN, PURPLE].forEach((c, i) => { g.card(4 + i * 39, 26, 34, 46, c); g.emoji(['🧑‍🏫', '🧩', '👏'][i], 21 + i * 39, 44, 20); g.text(['با جواب', 'بدونِ جواب', 'با جایزه'][i], 21 + i * 39, 64, 5.5, c); });
    g.card(28, 12, 64, 64); g.emoji(ART[l.g], 60, 44 + Math.sin(t * 2) * 1.5, 42);
    for (let i = 0; i < 5; i++) g.dot(76 - i * 8, 88, 2.2, i < l.g || (i === l.g && l.hit === which.cards[i].ok) ? GREEN : '#b9c6dd');
  },
});
export const ways = { name: 'سه جور یاد گرفتن', door: 'با معلم، بی‌معلم، با جایزه', screens: [tag, line, group, trick, which] };
