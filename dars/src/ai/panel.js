// The words beside the glass, for every state of "his own AI". The comment at
// the start names the moment: only a new moment moves the words (show.js).
import { AI_SCREENS, ROUND, brainOf, hungry, kindName, nameOf, needOf, sayOf } from './state.js';
import { KNOBS, NONE, SMALL, SIDE, dotAt, isEmpty, unpack } from './mind.js';
import { POWERS } from './signs.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.id ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
export const colorOf = (a, k) => (k === NONE ? '#b9b4cc' : POWERS[a.sp[k]]?.color ?? '#fff6e4');
const tint = (a, k) => `<b class="ink" style="--c:${colorOf(a, k)}">${kindName(a, k)}</b>`;

/** A kept drawing as a small picture. */
const drawnOnce = new Map();
function mini(text) {
  if (!drawnOnce.has(text)) {
    const rows = unpack(text.slice(1));
    const edge = (SIDE - SMALL) / 2;
    let d = '';
    for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) if (dotAt(rows, x, y)) {
      const from = x;
      while (dotAt(rows, x + 1, y)) x++;
      d += `M${from - edge + 1.5} ${y - edge + 1.5}h${x - from + 0.01}`;
    }
    drawnOnce.set(text, `<svg viewBox="0 0 22 22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>`);
  }
  return drawnOnce.get(text);
}
/** Which sign means what. */
const legend = (a) => `<div class="signs">${a.sp.map((_, k) => `<span style="color:${colorOf(a, k)}">${a.ex[k] ? mini(a.ex[k]) : ''}<b>${kindName(a, k)}</b></span>`).join('')}</div>`;
const bars = (a, { p, best }) => `<div class="guess">${p.map((x, k) => `<span>${kindName(a, k)}</span><i style="--p:${x.toFixed(3)};--c:${colorOf(a, k)}" class="${k === best ? 'now' : ''}"></i><b>${fa(Math.round(x * 100))}٪</b>`).join('')}</div>`;
const moment = (key, html) => `<!--${key}-->${html}`;
const wipe = (a, what = 'یه نمونه‌ی آماده', id) => row(isEmpty(a.ink) ? btn({ type: 'a.sample', ...(id ? { id } : {}) }, what, 'small') : btn({ type: 'a.clean' }, 'پاک کن', 'small'));

const WHICH = ['اولی', 'دومی', 'سومی'];
function signs(a) {
  const nm = esc(nameOf(a));
  const i = a.ex.length;
  if (a.sp.length === i && i < 3) {
    return moment(`power${i}`, `<h1>${i ? `قدرتِ ${WHICH[i]}؟` : 'سه تا قدرت، سه تا علامتِ سری'}</h1><p>${i ? 'این یکی چی باشه؟' : `${nm} نگهبانِ قلعه‌ست. تو علامت می‌کشی، اون باید بفهمه کدوم قدرت رو بزنه. اولیش چی باشه؟`}</p>${row(...POWERS.map(({ name, color }, k) => (a.sp.includes(k) ? '' : `<button class="btn power" style="--c:${color}" data-p="power${k}" data-act='${JSON.stringify({ type: 'a.power', i: k })}'>${name}</button>`)))}${i && !a.tr ? row(btn({ type: 'a.back' }, 'قبلی رو عوض کن', 'small')) : ''}`);
  }
  if (i < 3) {
    return moment(`draw${i}`, `<h1>علامتِ سریِ ${tint(a, i)}</h1><p>${i ? 'یه شکلِ دیگه، که با قبلی قاطی نشه.' : 'از خودت دربیار! هر شکلی دوست داری، فقط ساده باشه که بعداً تند بکشیش.'} روی شیشه بکش.</p>${isEmpty(a.ink) ? '' : row(btn({ type: 'a.keep' }, 'همین خوبه', 'main'))}${wipe(a)}`);
  }
  if (isEmpty(a.ink)) return moment('quiz', `<h1>این‌ها رو فقط تو بلدی</h1>${legend(a)}<p>هیچ هوش مصنوعی‌ای توی دنیا این علامت‌ها رو ندیده. یکیشون رو دوباره بکش، ببین ${nm} می‌شناسه؟</p>${wipe(a)}`);
  if (a.tr) return moment('known', `<h1>می‌گه: ${tint(a, sayOf(a).best)}</h1>${bars(a, sayOf(a))}${wipe(a)}`);
  return moment('blank', `<h1>نمی‌دونه!</h1>${bars(a, sayOf(a))}<p>فقط شانسی یه چیزی می‌گه. مغزش ${fa(4000)} تا پیچِ ریز داره، ولی هنوز هیچ‌کس تنظیمشون نکرده.</p>${wipe(a)}`);
}

const version = (a) => (a.ok + a.no ? `<p class="hint">مغزِ شماره‌ی ${fa(a.ver)}: ${fa(a.ok)} تا درست، ${fa(a.no)} تا غلط</p>` : '');
const learnBtn = (text) => row(btn({ type: 'a.train' }, text, 'main'));
const learning = (a) => moment(`learn${a.ver}`, `<h1>داره یاد می‌گیره…</h1><div class="meter"><i data-learn style="width:0"></i><b data-learned></b></div><p>یه نمونه می‌بینه، جواب می‌ده، اشتباهش رو می‌بینه و همه‌ی پیچ‌ها رو یه ذره می‌چرخونه. بعد نمونه‌ی بعدی. همین!</p><p class="hint">فیلم نیست. همین الان، روی همین دستگاه داره یاد می‌گیره.</p>`);

/** He drew something and the brain has answered: he tells the truth. */
function told(a, kinds) {
  const say = sayOf(a);
  return moment('told', `<h1>${say.p[say.best] > 0.85 ? '' : say.p[say.best] > 0.6 ? 'فکر کنم ' : 'شاید '}${tint(a, say.best)}${say.p[say.best] > 0.85 ? '!' : '؟'}</h1>${bars(a, say)}<p>راستش چی بود؟</p>${row(...kinds.map((k) => `<button class="btn truth" style="--c:${colorOf(a, k)}" data-p="tell${k}" data-act='${JSON.stringify({ type: 'a.tell', k })}'>${kindName(a, k)}</button>`), btn({ type: 'a.clean' }, 'پاک کن', 'small'))}`);
}
const last = (a) => (a.v ? (a.v[0] === a.v[1] ? 'درست گفت!' : `گول خورد! ${kindName(a, a.v[0])} بود، گفت ${kindName(a, a.v[1])}.`) : '');

function teach(a, stage) {
  const nm = esc(nameOf(a));
  if (stage?.learning != null) return learning(a);
  if (!a.tr) return moment('empty', `<h1>کلاسِ ${nm}</h1>${legend(a)}<p>سه تا نمونه داریم، از هر علامت یکی. قانون لازم نیست! فقط نشونش می‌دیم و می‌گیم کدوم، کدومه.</p>${learnBtn('یاد بگیر!')}`);
  if (!isEmpty(a.ink)) return told(a, [0, 1, 2]);
  const more = a.ex.length - a.tr;
  return moment(`test${a.ok + a.no}`, `<h1>${last(a) || 'امتحانش کن!'}</h1>${legend(a)}<p>${a.v ? `${more ? `این هم رفت توی نمونه‌هاش. الان ${fa(a.ex.length)} تا داره.` : ''} یکی دیگه بکش، یه کم فرق داشته باشه.` : 'یکی از علامت‌هات رو دوباره بکش. لازم نیست مثلِ قبلی باشه.'}</p>${version(a)}${more > 1 ? row(btn({ type: 'a.train' }, `با ${fa(a.ex.length)} تا نمونه دوباره یاد بگیر`, '')) : ''}${wipe(a)}`);
}

function fool(a, stage) {
  const nm = esc(nameOf(a));
  if (stage?.learning != null) return learning(a);
  if (!isEmpty(a.ink)) return told(a, [0, 1, 2, NONE]);
  if (a.st === 3 && !a.box) return moment('box', `<h1>«هیچ‌کدوم» هم جوابه!</h1><p>${nm} اصلاً نمی‌دونست می‌شه بگه «هیچ‌کدوم». ولی یه نمونه کمه. یه جعبه داریم با ۱۱۴ تا نقاشیِ آدم‌های دیگه: خونه، کلید، چتر… همه‌ش «هیچ‌کدوم»!</p>${row(btn({ type: 'a.box' }, 'جعبه رو باز کن', 'main'))}`);
  if (hungry(a) && (a.v?.[0] !== a.v?.[1] || a.box !== a.bx)) {
    return a.box !== a.bx
      ? moment('boxed', `<h1>${fa(a.ex.length + 114)} تا نمونه!</h1><p>علامت‌های خودت و نقاشی‌های مردم. حالا باید فرقشون رو پیدا کنه.</p>${learnBtn('یاد بگیر!')}`)
      : moment(`fooled${a.ex.length}`, `<h1>${last(a)}</h1><p>تقصیرِ ${nm} نیست، تا حالا این‌جوریش رو ندیده بود. حالا رفت توی نمونه‌هاش.</p>${version(a)}${learnBtn('با نمونه‌ی تازه یاد بگیر')}`);
  }
  const text = [
    ['گولش بزن!', 'یکی از علامت‌ها رو کج بکش، خیلی ریز، یا چپه. هر کی گولش بزنه، یه امتیاز!', 'یه علامتِ چرخیده', 'odd'],
    [last(a) || 'دوباره همون!', 'همون جوری دوباره بکش. این بار می‌فهمه؟', 'یه علامتِ چرخیده', 'odd'],
    [last(a), 'حالا یه چیزِ بی‌ربط بکش که اصلاً علامتِ ما نیست: خونه، قلب، صورتک…', 'یه نقاشیِ بی‌ربط', 'strange'],
    [last(a), 'یه چیزِ بی‌ربطِ دیگه بکش.', 'یه نقاشیِ بی‌ربط', 'strange'],
    [last(a) || 'حالا زرنگ شد', 'باز هم گولش بزن، یا برید سراغِ قلعه!', 'یه نقاشیِ بی‌ربط', 'strange'],
  ][a.bx && a.st < 4 ? 3 : a.st];
  return moment(`trick${a.st}${a.ok + a.no}`, `<h1>${text[0]}</h1>${legend(a)}<p>${text[1]}</p>${version(a)}${wipe(a, text[2], text[3])}`);
}

const WHO = ['یاسین', 'داداش'];
const results = (a) => (a.best.some((x) => x !== null) ? `<div class="score">${a.best.map((x, w) => `<span><b>${x === null ? '—' : `${fa(x)} از ${fa(ROUND)}`}</b>${WHO[w]}</span>`).join('')}</div>` : '');
function game(a) {
  const nm = esc(nameOf(a));
  const { g } = a;
  const start = a.gift ? row(btn({ type: 'a.go', w: 0 }, g ? 'دوباره' : 'شروع', 'main', 'w0')) : row(btn({ type: 'a.go', w: 0 }, 'یاسین بازی کنه', a.best[0] === null ? 'main' : '', 'w0'), btn({ type: 'a.go', w: 1 }, 'داداش بازی کنه', a.best[0] !== null && a.best[1] === null ? 'main' : '', 'w1'));
  if (!g) return moment('gate', `<h1>${a.gift ? `هوش مصنوعیِ یاسین: ${nm}` : 'هیولاها دارن میان!'}</h1>${legend(a)}<p>${a.gift ? 'یاسین این علامت‌ها رو از خودش درآورده و خودش به این ربات یاد داده.' : ''} بالای سرِ هر هیولا نوشته از چی می‌ترسه. علامتش رو بکش و دستت رو بردار، ${nm} می‌زنه.</p>${results(a.gift ? { best: [] } : a)}${start}`);
  if (g.n >= ROUND) return moment('over', `<h1>${g.hits === ROUND ? 'قلعه نجات پیدا کرد!' : g.hits > ROUND / 2 ? 'قلعه هنوز سرِ پاست!' : 'هیولاها پیتزاها رو خوردن!'}</h1><p>${a.gift ? 'تو' : WHO[g.w]} ${fa(g.hits)} تا از ${fa(ROUND)} هیولا رو فراری ${a.gift ? 'دادی' : 'داد'}.</p>${a.gift ? '' : results(a)}${start}${a.gift ? row('<button class="btn" data-own>من هم یکی می‌سازم</button>') : ''}`);
  const need = needOf(g.id, g.n);
  const [no, spell, right] = g.last;
  const says = !no ? 'دستت رو که برداری، می‌زنه.' : spell === -2 ? 'رسید به دروازه! بعدی…' : spell === -1 ? 'مطمئن نیستم چی کشیدی. یه بار دیگه!' : right ? `${kindName(a, spell)}! خورد بهش!` : `زدم ${kindName(a, spell)}، خوشش اومد! دوباره بکش.`;
  return moment(`war${g.id}${g.n}`, `<h1>از ${tint(a, need)} می‌ترسه!</h1>${legend(a)}<p class="${no && !right ? 'miss' : 'hint'}">${nm}: ${says}</p><p>هیولای ${fa(g.n + 1)} از ${fa(ROUND)}، فراری: ${fa(g.hits)}</p>`);
}

export const MISSION = 'لینک رو برای دو نفر بفرست. خطِ اون‌ها رو هم می‌خونه؟';
function gift(a) {
  const nm = esc(nameOf(a));
  if (a.end) return moment('ways', `<h1>سه جور یاد گرفتن</h1><p><b class="hot">با نظارت:</b> تو گفتی کدوم، کدومه. مغزِ ${nm} همینه.</p><p><b class="hot">بدون نظارت:</b> هیچ‌کس اسم نمی‌گه، خودش شبیه‌ها رو دسته می‌کنه. مثل مرتب کردنِ لگو.</p><p><b class="hot">با پاداش:</b> امتحان می‌کنه و امتیاز می‌گیره. مثل تو، وقتی یه بازیِ تازه می‌کنی.</p>${row(btn({ type: 'a.end' }, 'برگرد', 'small'))}`);
  const own = a.ex.slice(0, a.tr).filter((x) => +x[0] !== NONE).length;
  const { box } = brainOf(a);
  return moment('gift', `<h1>${nm}، ساختِ یاسین</h1><p>${fa(own)} تا نمونه از دستِ خودت${box ? `، ${fa(box)} تا از جعبه` : ''} و ${fa(KNOBS)} تا پیچ. هر کی لینک رو باز کنه، همون لحظه از نمونه‌های تو یاد می‌گیره.</p>${row('<button class="btn main" data-brain data-p="brain">لینکش رو بده</button>')}<p class="mission"><b>مأموریت</b>${MISSION}</p>`);
}

const PANELS = { sign: signs, teach, fool, game, gift };
export const aiPanel = (state, stage) => PANELS[AI_SCREENS[state.s]](state.a, stage);
