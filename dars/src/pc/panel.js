// The words and buttons beside the machine.
import { PC_SCREENS, LEDS, missing, nextRule, same } from './state.js';
import { HEROES, GOODS, BADS, COLORS, COLOR_NAMES } from './sprites.js';
import { RULES, SPEEDS } from './game.js';
import { PART, NO_PLACE, RULE } from './words.js';
import { needs } from './state.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', more = '') =>
  `<button class="btn ${kind}" ${more} data-p="${action.type}-${action.id ?? action.i ?? action.v ?? ''}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const words = (h, p) => `<h1>${h}</h1><p>${p}</p>`;
const choose = (type, list, now) => list.map(([name], i) => btn({ type, i }, name, 'small', `aria-pressed="${i === now}"`)).join('');

function build(c, stage) {
  const power = (text, kind = 'main') => btn({ type: 'c.power' }, text, kind);
  const count = `<p class="hint">${fa(c.in.length)} از ۷ قطعه توی جعبه‌ست</p>`;
  if (c.no) return words('جا نداره!', NO_PLACE[needs(c, c.no.id)] ?? '') + count;
  const sym = missing(c);
  if (c.on) {
    if (!sym) {
      return words('زنده شد!', 'کامپیوتری که خودت ساختی روشن شد و بهت سلام کرد. چراغش چه رنگی باشه؟') +
        row(...LEDS.map((color, i) => `<button class="dot" style="background:${color}" aria-label="رنگ ${fa(i + 1)}" aria-pressed="${i === c.led}" data-p="led${i}" data-act='{"type":"c.led","i":${i}}'></button>`));
    }
    const cooked = sym === 'cooler' && stage?.cooked;
    return words(cooked ? 'خاموش شد!' : PART[sym].sign, cooked ? PART.cooler.over : PART[sym].say) +
      (sym === 'cooler' ? '<p class="heat" dir="ltr"><b data-heat>۳۰</b>°C</p>' : '') + '<p class="hint">کدوم قطعه کمه؟ بکشش توی جعبه.</p>';
  }
  const last = c.in.at(-1);
  if (!last) return words(c.n ? 'کدوم کمه؟' : 'یه جعبه‌ی خالی', c.n ? PART.psu.say : 'این هفت تا قطعه رو بکش توی جعبه. هر وقت خواستی روشنش کن و ببین چی می‌شه.') + power('روشنش کن');
  return `<h1>${PART[last].fa}</h1><b class="en" dir="ltr">${PART[last].en}</b><p>${PART[last].job}</p>${count}${power('روشنش کن')}`;
}

const swatches = (c) => `<div class="inks">${COLORS.map((color, v) => `<button style="background:${color || '#fff6e4'}" class="${v ? '' : 'rub'}" aria-label="${COLOR_NAMES[v]}" aria-pressed="${v === c.pen}" data-p="ink${v}" data-act='{"type":"c.pen","v":${v}}'></button>`).join('')}</div>`;

const make = (c) =>
  '<h1>قهرمانِ بازیت</h1><p class="thin">رنگ رو بردار و روی صفحه نقاشی کن. یا یکی از این‌ها رو عوض کن.</p>' + swatches(c) +
  row(...HEROES.map(([name], i) => btn({ type: 'c.hero', i }, name, 'small')), btn({ type: 'c.hero', i: -1 }, 'از صفر', 'small')) +
  `<div class="picks"><span>بگیره:</span>${choose('c.good', GOODS, c.game.g)}</div><div class="picks"><span>در بره:</span>${choose('c.bad', BADS, c.game.b)}</div>`;

const playing = (c, what) =>
  words(c.run.by ? (c.run.w ? 'داداش داره بازی می‌کنه' : 'یاسین داره بازی می‌کنه') : 'انگشتت رو بذار روی بازی', c.run.by ? what : 'هر کی اول روی صفحه بزنه، بازی مالِ اونه. بعد بکش این‌ور و اون‌ور.') +
  btn({ type: 'c.stop' }, 'بسه', 'danger');

function rules(c) {
  const { r, sp } = c.game;
  const next = nextRule(r);
  if (c.run) return playing(c, next < 0 ? 'همه‌ی قانون‌ها رو داره.' : RULE[next].off);
  const list = RULE.map((x, i) => `<button data-p="rule${i}" aria-pressed="${!!(r & (1 << i))}" data-act='{"type":"c.rule","i":${i}}'><span>وقتی <b>${x.when}</b></span><span>${x.then}</span></button>`).join('');
  return `<h1>${r ? (next < 0 ? 'بازیت کامله!' : `${fa(RULES.length - [...r.toString(2)].filter((x) => x === '1').length)} تا قانون مونده`) : 'قانون‌هاش رو بگو'}</h1><div class="rules">${list}</div>` +
    row(btn({ type: 'c.play' }, 'امتحانش کن', 'main'), ...(r & 2 ? [btn({ type: 'c.speed', i: (sp + 1) % 3 }, `سرعت: ${SPEEDS[sp]}`, 'small')] : []));
}

export const inRam = (c) => (c.game ? c.name : '');
function power(c) {
  const box = (name, text) => `<div class="${text ? 'full' : ''}"><dt>${name}</dt><dd>${esc(text) || 'خالی'}</dd></div>`;
  const store = `<dl class="store">${box('RAM', inRam(c))}${box('SSD', c.disk ? c.name : '')}</dl>`;
  if (!c.on) return words(c.disk ? 'برق رفت، ولی…' : 'برق رفت!', c.disk ? 'RAM همه‌چی یادش رفت. ولی SSD رو نگاه کن: بازیت هنوز اون توئه!' : 'RAM خالی شد. SSD هم چیزی نداشت که یادش باشه.') + store + btn({ type: 'c.back' }, 'برق اومد', 'main');
  if (!c.game) return words('بازیت پرید!', 'کامپیوتر روشن شد، ولی هیچ بازی‌ای یادش نیست.') + store + btn({ type: 'c.redo' }, 'دوباره بسازش', 'main');
  if (c.fresh) return words('برگشت!', 'از SSD برداشت، گذاشت روی RAM، پردازنده خوندش و کارت گرافیک کشیدش.') + store;
  const saved = c.disk && same(c.disk, c.game);
  return words(saved ? 'حالا دو جا هست' : 'هنوز ذخیره نشده', saved ? 'یکی روی RAM برای همین الان، یکی توی SSD برای همیشه.' : 'بازیت فقط روی RAM ـه. اگه برق بره چی می‌شه؟') + store +
    row(saved ? '' : btn({ type: 'c.save' }, 'ذخیره کن'), btn({ type: 'c.cut' }, 'برق رو قطع کن!', 'danger'));
}

export const MISSION = 'لینک رو برای سه نفر بفرست و بپرس رکوردشون چند شد.';
function gift(c) {
  if (c.run) return playing(c, 'نوبتِ اون یکی که شد، دوباره شروع رو بزنید.');
  const [a, b] = c.best;
  const played = a || b;
  return `<h1>${esc(c.name)}</h1>` + (played ? '' : `<form data-send="c.name" class="name"><input name="q" maxlength="24" autocomplete="off" aria-label="اسم بازی" placeholder="اسم بازیت چیه؟"><button class="btn small">بذار</button></form>`) +
    `<div class="score"><span>یاسین<b>${fa(a)}</b></span><span>داداش<b>${fa(b)}</b></span></div>` +
    row(btn({ type: 'c.play' }, played ? 'یه دور دیگه' : 'شروع مسابقه', played ? '' : 'main'), '<button class="btn main" data-gift data-p="gift">لینکِ بازیم رو بده</button>') +
    (played ? `<p class="mission"><b>مأموریت</b>${MISSION}</p>` : '');
}

export function pcPanel(state, stage) {
  return { build, make, rules, power, gift }[PC_SCREENS[state.s]](state.c, stage);
}
