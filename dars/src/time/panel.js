// What the words beside the picture say, for every state of the film.
import { TIME_SCREENS, SHOTS, RULES, READY, castReady, filled, nextEmpty, voices } from './state.js';
import { CAST, LOOK, SCENE, KIND, RULE_IDEAS, ASK_IDEAS } from './words.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="t-${action.type}-${key || (action.i ?? '') + (action.k ?? '') + (action.n ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => (x.some(Boolean) ? `<div class="row">${x.filter(Boolean).join('')}</div>` : '');
const dots = (n, now, done) => `<div class="dots">${Array.from({ length: n }, (_, i) => `<i class="${i === now ? 'now' : done(i) ? 'done' : ''}"></i>`).join('')}</div>`;
const form = (type, hint, max, value = '') => `<form class="ask" data-send="${type}"><input name="q" maxlength="${max}" autocomplete="off" enterkeyhint="done" aria-label="${hint}" placeholder="${hint}" value="${esc(value)}"><button class="btn main">ثبت</button></form>`;
const ideas = (type, list) => `<div class="ideas"><span>یا یکی از اینا:</span>${list.map((x, i) => btn({ type, text: x }, x, 'small', `idea${i}`)).join('')}</div>`;
const quote = (w) => `<p class="quote">«${esc(w)}»</p>`;
/** His words on the way into English: that is a prompt. */
const order = (en) => (en ? `<p class="order" dir="ltr"><b>Prompt</b>${esc(en)}</p>` : '');
const FAIL = { ai: 'نقاش جواب نداد. دوباره بزن، یا عکسِ آماده بذار.', budget: 'نقاش امروز ۲۴ تا کشید و خوابش برد! عکسِ آماده بذار یا خودت روی کاغذ بکش.' };
const photo = '<label class="btn"><input type="file" accept="image/*" data-pick hidden>عکسِ نقاشیِ کاغذیم</label>';

function painting(t, i) {
  const words = i < 0 ? `${t.mach}، ${t.hero}` : t.shots[i].w;
  return `<h1>${t.en ? 'حالا داره می‌کشه…' : 'داره می‌فهمه چی گفتی…'}</h1>${quote(words)}${order(t.en) || '<p class="hint">اول جمله‌ت رو می‌کنه یه دستورِ دقیق برای نقاش.</p>'}`;
}

function cast(t) {
  const set = (k, x) => `<button class="pick set" data-p="s-${k}" data-act='${JSON.stringify({ type: 't.edit', k })}'>${esc(x)}</button>`;
  const line = [t.mach && set('mach', t.mach), t.hero && set('hero', t.hero), t.look !== null && set('look', LOOK[t.look][0])].filter(Boolean).join('');
  const open = t.ed ?? (!t.mach ? 'mach' : !t.hero ? 'hero' : t.look === null ? 'look' : null);
  if (open) {
    const c = CAST[open];
    if (open === 'look') return `<h1>${c.ask}</h1><p>${c.hint}</p><div class="chips">${LOOK.map(([x], i) => btn({ type: 't.look', i }, x, t.look === i ? 'on' : '')).join('')}</div>`;
    return `<h1>${c.ask}</h1><p>${c.hint}</p>${form(`t.${open}`, c.start, 60, t[open])}${ideas(`t.${open}`, c.ideas)}`;
  }
  if (t.busy) return painting(t, -1);
  if (!t.cast) {
    return `<h1>بکشیمش؟</h1><div class="line5">${line}</div>${t.fail ? `<p class="miss">${FAIL[t.fail]}</p>` : t.ai ? '<p>هر کدوم رو خواستی عوض کن. بعد بزن تا هوش مصنوعی بکشدش!</p>' : '<p>نقاش الان خوابه. با عکسِ آماده می‌ریم جلو.</p>'}` +
      row(t.ai && btn({ type: 't.paint' }, 'بکش!', 'main', 'go'), btn({ type: 't.pic', i: -1, id: READY }, 'عکسِ آماده', t.ai ? '' : 'main', 'ready'));
  }
  return `<h1>این ماشینِ توئه!</h1><div class="line5">${line}</div>${t.cast === READY ? '' : order(t.en)}` +
    row(btn({ type: 't.go', to: 'shots' }, 'همینه! بریم فیلم‌برداری', 'main', 'go'), t.ai && btn({ type: 't.paint' }, 'یکی دیگه بکش', '', 'again'));
}

function shots(t) {
  const { i } = t;
  const s = t.shots[i];
  const scene = SCENE[i];
  const no = `<b class="no">صحنه‌ی ${fa(i + 1)} از ${fa(SHOTS)}</b>`;
  if (t.busy?.i === i) return no + painting(t, i);
  if (!s.w || t.ed === 'w') {
    if (s.pic && t.ed !== 'w') return `${no}<h1>${scene.t}</h1><p>عکسش رسید. حالا بگو توش چه خبره.</p>${form('t.say', scene.start, 84)}`;
    return `${no}<h1>${scene.ask}</h1>${form('t.say', scene.start, 84, s.w)}${ideas('t.say', scene.ideas)}`;
  }
  const words = btn({ type: 't.edit', k: 'w' }, 'جمله رو عوض کن', 'small');
  if (!s.pic) {
    return `${no}<h1>${scene.t}</h1>${quote(s.w)}${t.fail ? `<p class="miss">${FAIL[t.fail]}</p>` : ''}` +
      row(t.ai && btn({ type: 't.paint' }, 'بکش!', 'main', 'go'), btn({ type: 't.pic', i, id: READY }, 'عکسِ آماده', t.ai ? '' : 'main', 'ready'), photo) + row(words);
  }
  const next = nextEmpty(t);
  return `${no}${quote(s.w)}${s.pic === READY ? '' : order(t.en)}` +
    row(next < 0 ? btn({ type: 't.go', to: 'voice' }, 'هر پنج تا آماده‌ست! بریم صدا', 'main', 'go') : btn({ type: 't.shot', i: next }, `صحنه‌ی ${fa(next + 1)}`, 'main', 'next'), t.ai && btn({ type: 't.paint' }, 'دوباره بکش', '', 'again')) + row(photo, words);
}

function voice(t, mic) {
  const { i } = t;
  const s = t.shots[i];
  const no = `<b class="no">صدای صحنه‌ی ${fa(i + 1)}</b>`;
  const bar = dots(SHOTS, i, (k) => t.shots[k].vo);
  const words = `<p class="quote big">«${esc(s.w || SCENE[i].told)}»</p>`;
  const error = mic.error ? `<p class="miss">${mic.error}</p>` : '';
  if (mic.phase === 'on') return `${no}${words}<button class="mic on" data-mic><i></i>تموم شد</button>${bar}`;
  if (mic.phase) return `${no}${words}<p class="count">${mic.phase === 'ask' ? '…' : fa(mic.phase)}</p>${bar}`;
  if (t.rec) return `${no}${words}<p class="hint">داره ضبط می‌شه. همه ساکت!</p>${bar}`;
  const next = t.shots.findIndex((x, k) => !x.vo && k > i);
  if (!s.vo) return `${no}${words}<button class="mic" data-mic><i></i>ضبط کن</button>${error || '<p class="hint">از روش نخون، با حال تعریف کن! تا ۱۵ ثانیه.</p>'}${bar}` + row(next >= 0 && btn({ type: 't.shot', i: next }, 'این یکی بی‌صدا', 'small', 'skip'), btn({ type: 't.go', to: 'show' }, 'بریم اکران', 'small', 'go'));
  return `${no}${words}` + row(btn({ type: 't.play', i }, `گوش بده (${fa(Math.round(s.d))} ثانیه)`), btn({ type: 't.mute', i }, 'دوباره ضبط کن')) + error + bar +
    row(next < 0 ? btn({ type: 't.go', to: 'show' }, 'صداها آماده‌ست! بریم اکران', 'main', 'go') : btn({ type: 't.shot', i: next }, `صحنه‌ی ${fa(next + 1)}`, 'main', 'next'));
}

export const starsOf = (t, kind = '') => `<div class="stars5" role="group" aria-label="ستاره‌های بابا">${[1, 2, 3, 4, 5].map((n) => `<button class="${kind}" data-p="star${n}" aria-label="${fa(n)} ستاره" aria-pressed="${t.star >= n}" data-act='${JSON.stringify({ type: 't.star', n })}'>★</button>`).join('')}</div>`;

function premiere(t) {
  const own = filled(t);
  const sample = btn({ type: 't.film', sample: true }, 'فیلمِ نمونه', own ? 'small' : 'main', 'sample');
  if (!own) return `<h1>سینما هنوز خالیه!</h1><p>اول از صفحه‌ی قبل صحنه‌ها رو بساز. تا اون موقع، نمونه رو ببین.</p>${row(sample)}`;
  const facts = `<p class="hint">${fa(own)} صحنه، ${voices(t) ? `${fa(voices(t))} صدا` : 'بی‌صدا'}</p>`;
  if (!t.title) return `<h1>اسمِ فیلم چی باشه؟</h1>${form('t.title', 'اسمِ فیلم', 30)}${ideas('t.title', ['یاسین در تخت جمشید', 'پیتزا برای شاه', 'شبی که زمان برگشت'])}`;
  return `<h1>${esc(t.title)}</h1>${facts}${row(btn({ type: 't.film' }, t.film ? 'یه بار دیگه' : 'چراغ‌ها خاموش، پخش!', 'main', 'roll'))}` +
    (t.film ? `<p>بابا، چند ستاره؟</p>${starsOf(t)}` : '') +
    row('<button class="btn save" data-save>ذخیره‌ی فیلم</button>', '<button class="btn small" data-sheet>برگه‌ی مدرسه</button>', btn({ type: 't.title', text: '' }, 'اسمِ دیگه', 'small', 'name'));
}

function brain(t) {
  if (!t.bot) return `<h1>مغزِ ماشینت اسمش چیه؟</h1><p>حالا خودت یه هوش مصنوعی می‌سازی که حرف بزنه.</p>${form('t.bot', 'اسمش', 14)}${ideas('t.bot', ['بیب‌بیب', 'انارک', 'قُلی'])}`;
  const name = esc(t.bot);
  if (t.kind === null) return `<h1>${name} چه اخلاقی داره؟</h1><div class="chips">${KIND.map(([x], i) => btn({ type: 't.kind', i }, x)).join('')}</div>`;
  const card = `<ol class="rules">${[KIND[t.kind][0], ...t.rules].map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
  if (t.rules.length < RULES) {
    return `<h1>قانونِ ${fa(t.rules.length + 1)} از ${fa(RULES)}</h1>${card}${form('t.rule', `${name} همیشه باید…`, 56)}${ideas('t.rule', RULE_IDEAS.filter((x) => !t.rules.includes(x)).slice(0, 3))}`;
  }
  if (!t.ai) return `<h1>${name} آماده‌ست!</h1>${card}<p>این سه تا قانون رو می‌دیم به یه مغزِ بزرگ. از همین لحظه ${name}ه!</p>`;
  const talk = t.ask ? `<p class="me">${esc(t.ask)}</p><p class="it ${t.wait ? 'think' : ''}">${t.wait ? '<i></i><i></i><i></i>' : esc(t.ans)}</p>` : card;
  return `<h1>${t.ask ? name : `${name} بیدار شد!`}</h1>${talk}${t.wait ? '' : form('t.ask', `از ${name} بپرس`, 90) + (t.ask ? row(btn({ type: 't.unrule' }, 'یه قانون رو عوض کن', 'small')) : ideas('t.ask', ASK_IDEAS.slice(0, 2)))}`;
}

export function timePanel(state, stage, mic = {}) {
  const { t } = state;
  if (stage?.film) return '';
  switch (TIME_SCREENS[state.s]) {
    case 'cast': return cast(t);
    case 'shots': return shots(t);
    case 'voice': return voice(t, mic);
    case 'show': return premiere(t);
    default: return brain(t);
  }
}
export { castReady };
