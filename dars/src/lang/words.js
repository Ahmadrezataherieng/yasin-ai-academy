// "The map of words": how a text becomes pieces, numbers and places on a map.
import { words, row, btn, pick, form, hint, miss, mission, beat, act, go, clean, good, bad, fa, esc, C } from './kit.js';

// A small table of pieces. Real ones have 100,000 and more, and are counted from text.
const TABLE = 'کتاب خونه خانه هند دون ونه ها های هام هایی می نمی رو را ما من تو او این اون که از به با تا در بر و ی م ت ش مون تون شون داره داریم دارم دارن دارد بود بودم شد شدم رفت رفتم رفتیم گفت گفتم خورد خوردم خوردیم کرد کردم کن کنم کنه کنیم زد بزن گل گلاب آب نون نان ماه خور شید خورشید ستاره سیب گربه سگ اسب موش ماهی شیر پلنگ مامان بابا داداش خواهر برادر دوست دوستم مدرسه معلم درس توپ بازی فوتبال کامپیوتر ربات گوشی خوش مزه خوشمزه بزرگ کوچیک کوچک تر ترین خیلی یه یک دو سه چهار پنج امروز دیروز فردا شب روز صبح هوا گرم سرد باد بارون برف دریا کوه درخت در بان باغ بون باغبون پرواز آسمون ماشین قرمز سبز زرد سفید سیاه هوش مصنوعی یاسین سلام چی چرا کجا کی هست نیست خوب بد دوستت دوستش ندارم نداره پنیر چای بستنی سوپ پلو کباب ماست دست پا چشم سر دل ' .trim().split(/\s+/);
const PIECES = new Set(TABLE);
const LONG = Math.max(...TABLE.map((x) => x.length));
export const LINE = 'هندونه‌های کتابخونه خوشمزه‌ترن';
/** The longest piece of the table that fits, again and again; what is in no piece stays a letter. */
export function cut(text) {
  const out = [];
  for (const word of text.split(/[\s\u200c،.!؟?,:؛]+/)) {
    for (let i = 0; i < word.length;) {
      let k = Math.min(LONG, word.length - i);
      while (k > 1 && !PIECES.has(word.slice(i, i + k))) k--;
      out.push(word.slice(i, i + k));
      i += k;
    }
  }
  return out;
}
export const number = (piece) => (PIECES.has(piece) ? 1000 + [...PIECES].indexOf(piece) * 37 : 100 + (piece.codePointAt(0) % 900));

// The map: to the right it is hot, up it can be eaten. 0 to 100 each.
export const MINE = ['tea', 'ice', 'sun', 'snow', 'soup'];
export const THINGS = {
  tea: ['چای', '☕', 85, 72], ice: ['بستنی', '🍦', 10, 90], sun: ['خورشید', '☀️', 96, 12], snow: ['برف', '❄️', 8, 22], soup: ['سوپ', '🍲', 76, 93],
  melon: ['هندونه', '🍉', 30, 82], fire: ['آتیش', '🔥', 74, 6], fridge: ['کولر', '🌬️', 24, 5], bread: ['نونِ داغ', '🍞', 62, 80], rock: ['سنگ', '🪨', 48, 24],
};
export const placeOf = (l, id) => l.at[id] ?? [THINGS[id][2], THINGS[id][3]];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const nearest = (l, p, ids) => ids.reduce((best, id) => (far(placeOf(l, id), p) < far(placeOf(l, best), p) ? id : best));
/** The step from the sun to the snow, taken from the tea. */
export function landing(l) {
  const [a, b, c] = ['sun', 'snow', 'tea'].map((id) => placeOf(l, id));
  return [0, 1].map((k) => Math.max(0, Math.min(100, c[k] + b[k] - a[k])));
}
export const arrived = (l) => nearest(l, landing(l), ['ice', 'soup', 'melon', 'bread', 'rock', 'fridge']);
const QUEST = [['یه چیزِ خنک که می‌شه خوردش', (x, y) => x < 50 && y > 50], ['یه چیزِ داغ که اگه بخوریش می‌سوزی', (x, y) => x > 50 && y < 50], ['یه چیزِ داغ برای وقتی سرما خوردی', (x, y) => x > 50 && y > 50]];

const X = (v) => -3.9 + v * 0.078;
const Y = (v) => -3.9 + v * 0.078;
const sheet = () => [
  { id: 'map', x: 0, y: 0, w: 9.3, h: 9.3, z: -0.5, c: '#fffdf4' },
  { id: 'ax', kind: 'line', a: [-4.3, 0], b: [4.3, 0], c: '#b9c6db' }, { id: 'ay', kind: 'line', a: [0, -4.3], b: [0, 4.3], c: '#b9c6db' },
  { id: 'hot', x: 3.9, y: 0.02, w: 1.25, h: 0.7, t: 'داغ', c: C.red, ink: '#fff' }, { id: 'cold', x: -3.9, y: 0.02, w: 1.25, h: 0.7, t: 'سرد', c: C.blue, ink: '#fff' },
  { id: 'eat', x: 0, y: 4.25, w: 2.3, h: 0.7, t: 'خوردنی', c: C.green, ink: '#fff' }, { id: 'not', x: 0, y: -4.25, w: 2.3, h: 0.7, t: 'نخوردنی', c: '#5d6a82', ink: '#fff' },
];
const thing = (l, id, rest = {}) => ({ id, kind: 'emoji', x: X(placeOf(l, id)[0]), y: Y(placeOf(l, id)[1]), h: 1.25, t: THINGS[id][1], under: THINGS[id][0], ...rest });
const tapped = (x, y) => [Math.round((x + 3.9) / 0.078), Math.round((y + 3.9) / 0.078)].map((v) => Math.max(4, Math.min(96, v)));
const TINTS = [C.sky, C.mint, C.rose, C.cream, '#d5c2ff'];

export function flow(list, { size = 1.1, top = 0, wide = 9.4, gap = 0.22, width = (t) => Math.max(1, [...t].length * 0.5 + 0.55) } = {}) { // pieces in lines, from the right
  const lines = [[]];
  let used = 0;
  for (const x of list) {
    const w = width(x.t) * size;
    if (used + w > wide && lines.at(-1).length) lines.push([]), (used = 0);
    lines.at(-1).push({ ...x, w, h: size });
    used += w + gap;
  }
  return lines.flatMap((line, r) => {
    const total = line.reduce((a, x) => a + x.w, 0) + gap * (line.length - 1);
    let right = total / 2;
    return line.map((x) => {
      const at = { ...x, x: right - x.w / 2, y: top + ((lines.length - 1) / 2 - r) * (size + 0.45) };
      right -= x.w + gap;
      return at;
    });
  });
}

export default {
  id: 'words', name: 'نقشه‌ی کلمه‌ها', about: 'هوش مصنوعی متن رو چجوری می‌بینه؟',
  screens: ['cut', 'see', 'map', 'step', 'find'],
  init: () => ({ text: LINE, cut: false, own: false, see: 0, ans: null, at: {}, sel: null, go: false, guess: null, tap: null, q: 0 }),
  keep: ['at'],
  on: {
    'l.cut': (l, s) => (s === 'cut' && !l.cut ? good(l, { cut: true }) : l),
    'l.text': (l, s, a) => (s === 'cut' && clean(a.text) ? good(l, { text: clean(a.text), cut: true, own: true }) : l),
    'l.count': (l, s, a) => (s === 'see' && [1, 2, 3].includes(a.v) && l.ans !== 2 ? (a.v === 2 ? good : bad)(l, { ans: a.v }) : l),
    'l.see': (l, s) => (s === 'see' && l.ans === 2 && l.see < 2 ? good(l, { see: l.see + 1 }) : l),
    'l.take': (l, s, a) => (s === 'map' && MINE.includes(a.id) && l.sel !== a.id ? { ...l, sel: a.id } : l),
    'l.put': (l, s, a) => {
      if (![a.x, a.y].every((v) => Number.isInteger(v) && v >= 0 && v <= 100)) return l;
      if (s === 'map') {
        const id = l.sel ?? MINE.find((x) => !l.at[x]);
        return id ? { ...l, at: { ...l.at, [id]: [a.x, a.y] }, sel: null } : l;
      }
      if (s !== 'find') return l;
      const hit = QUEST[l.q]?.[1](a.x, a.y);
      return hit ? good(l, { tap: [a.x, a.y], q: l.q + 1 }) : l.q < QUEST.length ? bad(l, { tap: [a.x, a.y] }) : { ...l, tap: [a.x, a.y] };
    },
    'l.fill': (l, s) => (s === 'map' && MINE.some((id) => !l.at[id]) ? { ...l, sel: null, at: { ...Object.fromEntries(MINE.map((id) => [id, placeOf(l, id)])) } } : l),
    'l.guess': (l, s, a) => (s === 'step' && !l.go && ['ice', 'soup'].includes(a.id) ? { ...l, guess: a.id } : l),
    'l.walk': (l, s) => (s === 'step' && !l.go ? good(l, { go: true }) : l),
  },
  scene(l, s) {
    if (s === 'cut') {
      const list = cut(l.text).slice(0, 24);
      if (!l.cut) return { view: [10, 7], items: [{ id: 'all', x: 0, y: 0.2, w: 9.4, h: 1.7, t: l.text, c: C.white, act: { type: 'l.cut' } }, { id: 'sc', kind: 'emoji', x: 0, y: -2, h: 1.6, t: '✂️', act: { type: 'l.cut' } }] };
      return { view: [10, 7.4], items: flow(list.map((t, i) => ({ id: `p${i}`, t, c: TINTS[i % 5] })), { size: list.length > 14 ? 0.95 : 1.2 }) };
    }
    if (s === 'see') {
      const you = { id: 'you', x: 0, y: 2.3, w: 6.4, h: 1.9, t: 'آناناس', c: C.cream };
      const tag = (id, x, y, t) => ({ id, x, y, w: 2.9, h: 0.75, t, c: C.ink, ink: '#fff' });
      if (!l.see) return { view: [9, 8.4], items: [{ ...you, y: 0.3 }, tag('t1', 0, 1.85, 'تو می‌بینی')] };
      const low = l.see === 1 ? [{ id: 'n', x: 0, y: -1.9, w: 6.4, h: 1.9, t: fa(number('آناناس') % 9000 + 4127).replace('٬', ''), c: C.sky }] : [...'آناناس'].map((t, i) => ({ id: `n${i}`, x: 3.5 - i * 1.4, y: -1.9, w: 1.2, h: 1.9, t, c: t === 'ن' ? C.yellow : C.sky }));
      return { view: [9, 8.4], items: [{ ...you, y: 1.5 }, tag('t1', 0, 3.05, 'تو می‌بینی'), tag('t2', 0, -0.35, 'ربات می‌بینه'), ...low] };
    }
    const items = sheet();
    if (s === 'map') {
      const placed = MINE.filter((id) => l.at[id]);
      if (placed.length === 5) for (const id of MINE) items.push({ id: `l-${id}`, kind: 'line', a: placeOf(l, id).map(X), b: placeOf(l, nearest(l, placeOf(l, id), MINE.filter((x) => x !== id))).map(X), c: C.yellow, z: 0.05 });
      placed.forEach((id) => items.push(thing(l, id, { act: { type: 'l.take', id }, up: l.sel === id })));
    } else if (s === 'step') {
      const line = (id, a, b, c) => items.push({ id, kind: 'line', a: a.map(X), b: b.map(X), c, z: 0.08, arrow: true });
      line('first', placeOf(l, 'sun'), placeOf(l, 'snow'), C.blue);
      if (l.go) line('second', placeOf(l, 'tea'), landing(l), C.red);
      for (const id of l.go ? [...MINE, 'melon', 'bread', 'rock', 'fridge'] : ['sun', 'snow', 'tea']) items.push(thing(l, id, { up: l.go && id === arrived(l) }));
    } else {
      const all = Object.keys(THINGS);
      const hit = l.tap && nearest(l, l.tap, all);
      if (l.tap) items.push({ id: 'pin', kind: 'line', a: l.tap.map(X), b: placeOf(l, hit).map(X), c: C.red, z: 0.08, arrow: true });
      all.forEach((id) => items.push(thing(l, id, { h: 1.1, up: id === hit })));
    }
    return { view: [10, 10], items, tap: s === 'step' ? null : (x, y) => { const [a, b] = tapped(x, y); return { type: 'l.put', x: a, y: b }; } };
  },
  panel(l, s) {
    if (s === 'cut') {
      const n = cut(l.text).length;
      return !l.cut ? words('قیچی!', 'تو کلمه می‌خونی. هوش مصنوعی اول جمله رو تیکه‌تیکه می‌کنه. فکر می‌کنی از کجا می‌بُره؟', row(btn({ type: 'l.cut' }, 'ببُر', 'main')))
        : words(`${fa(n)} تا تیکه`, l.own ? 'تیکه‌های پرتکرار رو درسته برداشت. جایی که نشناخت، رسید به حرفِ تکی.' : '«کتاب» و «خونه» رو جدا بلده، پس «کتابخونه» رو هم بلده! به هر تیکه می‌گن <b>توکن</b>.', form('l.text', 'جمله‌ی خودت', 'ببُر'));
    }
    if (s === 'see') {
      if (!l.see) return words('چند تا «ن» داره؟', 'خیلی آسونه. ولی باهوش‌ترین ربات‌ها هم گاهی همین رو اشتباه می‌گن!', row(...[1, 2, 3].map((v) => pick({ type: 'l.count', v }, fa(v), l.ans === v))), l.ans === 2 ? row(btn({ type: 'l.see' }, 'از چشمِ ربات ببین', 'main')) : l.ans ? miss('یه بار دیگه بشمر.') : '');
      return l.see === 1 ? words('فقط یه عدد!', 'برای ربات هر تیکه یه شماره‌ست. توی یه شماره که «ن» نیست! واسه همین توی شمردنِ حرف‌ها گیج می‌شه.', row(btn({ type: 'l.see' }, 'کمکش کن', 'main')))
        : words('حرف‌حرف بده!', 'اگه حرف‌ها رو جدا بنویسی، هر حرف یه تیکه می‌شه و راحت می‌شمره. یه کلکِ واقعی که همین امروز هم به درد می‌خوره.');
    }
    if (s === 'map') {
      const next = l.sel ?? MINE.find((id) => !l.at[id]);
      if (next) return words(`${THINGS[next][0]} ${THINGS[next][1]} کجاست؟`, 'چقدر داغه؟ چقدر خوردنیه؟ روی نقشه بزن و بذارش سرِ جاش.', hint(`${fa(MINE.filter((id) => l.at[id]).length)} تا از ${fa(5)}`));
      const pal = nearest(l, placeOf(l, 'tea'), MINE.filter((x) => x !== 'tea'));
      return words('هر کلمه یه آدرس داره', `توی نقشه‌ی تو نزدیک‌ترین به چای، <b>${THINGS[pal][0]}</b>ـه. ربات معنی رو این‌جوری می‌فهمه: کی به کی نزدیکه.`, hint('روی یکی بزن تا جاش رو عوض کنی.'));
    }
    if (s === 'step') return !l.go ? words('حساب با کلمه‌ها!', 'خورشید با یه قدم می‌شه برف. اگه <b>همون قدم</b> رو از چای برداریم، کجا می‌رسیم؟', row(...['ice', 'soup'].map((id) => pick({ type: 'l.guess', id }, `${THINGS[id][1]} ${THINGS[id][0]}`, l.guess === id))), row(btn({ type: 'l.walk' }, 'قدم بزن', 'main')))
      : words(`رسید به ${THINGS[arrived(l)][0]}!`, arrived(l) === 'ice' ? 'چای، منهای داغی، می‌شه بستنی. با کلمه‌ها جمع و تفریق کردی!' : 'این نقشه‌ی خودته، پس جوابش هم مالِ خودته. جای کلمه‌ها رو عوض کنی، جواب هم عوض می‌شه.', hint('نقشه‌ی واقعی به‌جای ۲ تا سؤال، صدها و هزارها سؤال داره.'));
    return l.q < QUEST.length ? words(QUEST[l.q][0], 'اسمش رو نگو. فقط بزن روی جای درستِ نقشه.', l.tap && l.no ? miss('اون‌جا یه حالِ دیگه‌ست. ببین داغه یا سرد؟') : l.q ? hint(`پیداش کرد: ${THINGS[nearest(l, l.tap, Object.keys(THINGS))][0]}`) : '')
      : words('از روی معنی پیدا کرد', `الان نزدیک‌ترین: <b>${THINGS[nearest(l, l.tap, Object.keys(THINGS))][0]}</b>. هر جا خواستی بزن.`, mission('یه نقشه روی کاغذ بکش: از ترسناک تا بامزه، از کوچیک تا بزرگ. اسمِ حیوون‌ها رو بچین و ببین کی همسایه‌ی کیه.'));
  },
  beat(l, s) {
    if (s === 'cut') return !l.cut ? beat('قیچیِ جمله', ['ربات جمله رو یه‌جا نمی‌بینه. اول قیچیش می‌کنه.', 'به نظرت از کجا می‌بُره؟ از فاصله‌ها؟ یا یه جای عجیب؟', '> بذار حدس بزنه، بعد خودش روی قیچی بزنه.'], act('ببُر', 'l.cut'))
      : beat('تیکه، نه کلمه', ['دیدی «هندونه» و «کتابخونه» رو از وسط برید؟ با چند هزار تا تیکه می‌تونه هر کلمه‌ای رو بسازه، حتی کلمه‌ای که تا حالا ندیده.', 'حالا تو یه کلمه‌ی من‌درآوردی بنویس ببینیم چی کارش می‌کنه!'], go(1, 'یه سؤالِ خیلی آسون'));
    if (s === 'see') return !l.see ? beat('کلکِ آناناس', ['«آناناس» چند تا «ن» داره؟', '> جواب ۲ـه. بعدش ازش بپرس: چرا یه رباتِ باهوش ممکنه این رو اشتباه بگه؟'], l.ans === 2 ? act('از چشمِ ربات ببین', 'l.see') : act('۲ تا', 'l.count', { v: 2 }), { answer: 'آ، ن، ا، ن، ا، س: دو تا.' })
      : l.see === 1 ? beat('عدد به‌جای کلمه', ['ربات اصلاً حرف نمی‌بینه. فقط یه شماره می‌بینه، مثلِ شماره‌ی پیراهن.', 'تو از شماره‌ی پیراهن می‌تونی بفهمی اسمِ بازیکن چند تا «ن» داره؟ اونم نمی‌تونه!'], act('کمکش کن', 'l.see')) : beat('حالا می‌تونه', ['پس اگه یه روز ربات توی شمردنِ حرف‌ها اشتباه کرد، بهش بگو: حرف‌حرف بنویس.'], go(2, 'پس معنی رو از کجا می‌فهمه؟'));
    if (s === 'map') return MINE.some((id) => !l.at[id]) || l.sel ? beat('نقشه‌ی معنی', ['شماره که معنی نداره. پس ربات برای هر کلمه یه جا روی نقشه پیدا می‌کنه.', 'تو جای ربات باش: هر چیزی رو بذار جایی که فکر می‌کنی درسته.', '> جوابِ غلط نداریم. اگه یه جای عجیب گذاشت بپرس چرا.'], act('بقیه رو تو بچین', 'l.fill')) : beat('همسایه‌ها', ['خطِ زرد می‌گه هر کلمه به کی نزدیک‌تره.', 'ببین، هیچ‌کس به نقشه نگفته سوپ و چای شبیه‌ان. فقط جاشون نزدیکه!'], go(3, 'حالا یه کارِ عجیب'));
    if (s === 'step') return !l.go ? beat('یه قدم روی نقشه', ['این فلش رو ببین: از خورشید تا برف. یعنی «سردش کن».', 'همین فلش رو بذار روی چای. چای رو سرد کنی چی می‌شه؟'], act('قدم بزن', 'l.walk')) : beat('جمع و تفریق با کلمه', ['با کلمه‌ها حساب کردی! یه مثالِ معروفش: شاه، منهای مرد، به‌اضافه‌ی زن. چی می‌شه؟'], go(4, 'بازیِ آخر'), { hear: [['ملکه', 'دقیقاً! نقشه‌های واقعی هم به همین می‌رسن.']] });
    return l.q < QUEST.length ? beat('بدونِ اسم پیداش کن', ['من یه چیزی می‌گم، اسمش رو نمی‌گم. تو جاش رو روی نقشه پیدا کن.', `«${QUEST[l.q][0]}»`, '> جست‌وجوی هوشمند هم همین کار رو می‌کنه: دنبالِ معنی می‌گرده، نه دنبالِ خودِ کلمه.'], null, { answer: ['بالا، سمتِ سرد', 'پایین، سمتِ داغ', 'بالا، سمتِ داغ'][l.q] }) : beat('تموم شد', ['حالا تو بگو: ربات یه جمله رو چجوری می‌فهمه؟', '> سه تا کلمه کافیه: تیکه، عدد، نقشه.']);
  },
  notes: [
    { name: 'قیچیِ جمله', min: 3, goal: 'بدونه متن اول تیکه‌تیکه می‌شه و تیکه لزوماً کلمه نیست.', ask: [['تیکه‌ها رو کی انتخاب کرده؟', 'یه برنامه کلی متن رو می‌شمره و تیکه‌هایی رو که زیاد کنارِ هم میان نگه می‌داره. جدولِ این‌جا کوچیک و نمونه‌ست؛ جدول‌های واقعی معمولاً ده‌ها هزار تا بیشتر از صد هزار تیکه دارن.'], ['فارسی و انگلیسی فرق داره؟', 'آره. فارسی خیلی وقت‌ها تیکه‌های بیشتری می‌شه، چون متنِ فارسی کمتر دیده.']], family: 'هر کس اسمِ خودش رو بنویسه: کی کمترین تیکه رو داره؟' },
    { name: 'کلکِ آناناس', min: 3, goal: 'بفهمه ربات عدد می‌بینه، نه حرف.', ask: [['یعنی ربات نمی‌تونه بشمره؟', 'خیلی‌هاشون الان بهتر شدن، چون اول حرف‌ها رو جدا می‌نویسن. ولی هنوز هم گاهی اشتباه می‌کنن.'], ['شماره‌ها معنی دارن؟', 'نه، فقط شماره‌ی ردیفِ جدوله. معنی روی نقشه‌ست.']], family: 'از یه هوش مصنوعیِ واقعی بپرسید یه کلمه‌ی دراز چند تا «ا» داره و چکش کنید.' },
    { name: 'نقشه‌ی معنی', min: 5, goal: 'خودش کلمه‌ها رو بچینه و ببینه معنی یعنی نزدیکی.', ask: [['نقشه‌ی واقعی چند تا سؤال داره؟', 'صدها یا هزارها. ما فقط ۲ تاش رو می‌تونیم بکشیم. و سؤال‌ها رو آدم ننوشته، خودش از متن پیدا کرده.']], family: 'هر کس چای رو کجا می‌ذاره؟ نقشه‌هاتون رو مقایسه کنید.' },
    { name: 'حساب با کلمه', min: 3, goal: 'ببینه یه قدمِ یکسان روی نقشه، یه تغییرِ معنیِ یکسانه.', ask: [['همیشه درست در میاد؟', 'نه، تقریبیه. ولی اون‌قدر جواب می‌ده که همه رو شگفت‌زده کرد.']], family: 'معما بسازید: «بچه‌گربه» منهای «گربه» به‌اضافه‌ی «سگ»؟' },
    { name: 'بدونِ اسم', min: 4, goal: 'خودش با معنی جست‌وجو کنه.', ask: [['گوگل هم همینه؟', 'یه بخشش آره. واسه همین با «اون فیلمی که کشتی غرق می‌شه» هم پیداش می‌کنه.']], family: 'یکی یه چیز رو بدونِ اسم توصیف کنه، بقیه روی نقشه نشونش بدن.' },
  ],
};
