// The words beside the wall, for every state of "how a machine learns".
import { AI_SCREENS, KINDS, RULES, SAMPLES, labelsOf, nameOf, finished, isEmpty } from './state.js';
import { MINE, AMOUNTS, EXAM, brain, guess, heaps, kicks, prizeFor } from './mind.js';
import { fa, esc } from '../util.js';

const btn = (action, text, kind = '', key = '') =>
  `<button class="btn ${kind}" data-p="${action.type}-${key || (action.i ?? action.id ?? '')}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const meter = (part, text) => `<div class="meter"><i style="width:${Math.round(part * 100)}%"></i><b>${text}</b></div>`;

export const MISSION = 'توی خونه یا گوشی یه هوش مصنوعی پیدا کن و بگو از کدوم راه یاد گرفته.';

const PUZZLES = [
  ['چی چهار تا پا داره، ولی گربه نیست؟', 'میز؟!', 'چهار تا پا داره دیگه! پس به قانونِ ما، گربه‌ست.'],
  ['کی سبیل داره، ولی گربه نیست؟', 'بابابزرگ؟!', 'سبیل داره! حالا باید براش غذای گربه بخریم.'],
  ['کی گوشِ تیز داره، ولی گربه نیست؟', 'خفاش!', 'گوشش از گربه هم تیزتره.'],
  ['باشه، هر سه تا با هم! حالا دیگه درسته؟', 'روباه!', 'پا داره، سبیل داره، گوش تیز هم داره. ولی گربه نیست.'],
  ['خب این یکی چی؟', 'گربه‌ی خوابالو', 'پاش معلوم نیست، گوشش خوابیده. قانون می‌گه گربه نیست. ولی هست!'],
];

function rule(a) {
  const nm = esc(nameOf(a));
  if (a.k >= RULES) return `<h1>گربه توی قانون جا نمی‌شه</h1><p>پس به‌جای قانون، بهش <b class="hot">نمونه</b> نشون می‌دیم و می‌ذاریم خودش راهش رو پیدا کنه.</p><p class="hint">به این می‌گن یادگیری ماشین. هوش مصنوعیِ امروز همینه.</p>`;
  const [q, name, text] = PUZZLES[a.k];
  if (!a.open) return `<h1>${q}</h1>${a.k ? '' : `<p>به ${nm} یه قانون یاد دادیم: «هر چی چهار تا پا داره، گربه‌ست.»</p>`}${row(btn({ type: 'a.rule' }, 'برگردون!', 'main'))}`;
  return `<h1>${name}</h1><p>${text}</p>${row(btn({ type: 'a.rule' }, a.k === RULES - 1 ? 'پس چی‌کار کنیم؟' : 'یه قانون دیگه', 'main'))}`;
}

const STAGES = ['هیچی یاد نگرفته', 'فقط ۶ تای تو', '۶۰ تا نقاشی', '۵۴۰ تا نقاشی'];
function teach(a) {
  const nm = esc(nameOf(a));
  const i = a.lab.length;
  if (i < MINE.length) return `<h1>این چیه؟</h1><p>${i ? `${nm} هر چی تو بگی باور می‌کنه.` : `تو معلمی! ${nm} هنوز نمی‌دونه گربه چیه. این‌ها نقاشیِ آدم‌های واقعیه.`}</p>${row(...KINDS.map((name, kind) => btn({ type: 'a.label', i, kind }, name, 'main', `k${kind}`)))}<p class="hint">${fa(i + 1)} از ${fa(MINE.length)}</p>`;
  if (a.n < 0) return `<h1>دمت گرم، آقا معلم!</h1><p>اول ببینیم ${nm} قبل از یاد گرفتن چند می‌شه. ${fa(EXAM.length)} تا نقاشی که تا حالا ندیده.</p>${row(btn({ type: 'a.train' }, 'امتحان بگیر', 'main'))}`;
  const { right } = brain(AMOUNTS[a.n], labelsOf(a), a.prank);
  const mark = meter(right / EXAM.length, `${fa(right)} از ${fa(EXAM.length)}`);
  if (a.prank) return `<h1>یکی اسم‌ها رو قاطی کرده!</h1>${mark}<p>به گربه گفتن ماهی، به ماهی گفتن گربه. ${nm} همون رو یاد گرفته، تازه خیلی هم مطمئنه.</p>${row(btn({ type: 'a.prank' }, 'درستش کن', 'main'))}`;
  const next = ['حالا یاد بگیر: ۶ تا', 'حالا ۶۰ تا', 'حالا ۵۴۰ تا'][a.n];
  const text = ['شانسی یه چیزی می‌گه، مثل وقتی درس نخوندی.', 'با همون شش تای تو!', 'بچه‌های دیگه هم اسم گذاشتن. سوزنِ قرمز یعنی اشتباه.', 'هیچ‌کدوم از این‌ها رو قبلاً ندیده بود.'][a.n];
  return `<h1>${STAGES[a.n]}</h1>${mark}<p>${text}</p>${row(next ? btn({ type: 'a.train' }, next, 'main') : btn({ type: 'a.prank' }, 'شیطونی: اسم‌ها رو قاطی کن'))}`;
}

function alone(a) {
  const nm = esc(nameOf(a));
  if (a.w < 0) return `<h1>این بار هیچ‌کس اسم‌ها رو نمی‌گه!</h1><p>${fa(27)} تا نقاشی، بدون اسم. ${nm} نمی‌دونه گربه چیه، ماهی چیه. به نظرت می‌تونه مرتبشون کنه؟</p>${row(btn({ type: 'a.round' }, 'اندازه بگیر', 'main'))}`;
  if (a.w === 0) return `<h1>فقط دو تا اندازه</h1><p>${nm} از هر نقاشی دو چیز می‌پرسه: چقدر پهنه؟ چقدر خط داره؟ شبیه‌ها کنار هم میفتن.</p>${row(btn({ type: 'a.round' }, `${fa(a.c)} تا آهن‌ربا بنداز`, 'main'))}`;
  if (!finished(a)) return `<h1>دور ${fa(a.w)}</h1><p>هر نقاشی می‌چسبه به نزدیک‌ترین آهن‌ربا. بعد آهن‌ربا میاد وسطِ نقاشی‌های خودش. دوباره!</p>${row(btn({ type: 'a.round' }, 'یه دور دیگه', 'main'))}`;
  const h = heaps(a.c, a.w);
  const names = Array.from({ length: a.c }, (_, k) => `<button class="btn heap" style="--c:var(--h${k})" data-p="heap${k}" data-act='${JSON.stringify({ type: 'a.call', k })}'>${a.call[k] ? KINDS[a.call[k] - 1] : `دسته‌ی ${fa(k + 1)}؟`} <small>${fa(h.owner.filter((x) => x === k).length)}</small></button>`);
  const named = a.call.slice(0, a.c).every(Boolean);
  return `<h1>${named ? 'اسم رو تو گذاشتی!' : 'خودش دسته کرد!'}</h1><p>${named ? `${nm} فقط فهمید کی شبیهِ کیه. به این می‌گن یادگیری بدون نظارت.` : 'ولی نمی‌دونه اسمشون چیه. روی هر دسته بزن و اسم بذار.'}</p>${row(...names)}${row(...[2, 3, 4].filter((c) => c !== a.c).map((c) => btn({ type: 'a.heaps', c }, `با ${fa(c)} تا آهن‌ربا`, 'small', `c${c}`)))}`;
}

const SIZES = ['یه ذره', 'متوسط', 'خیلی'];
const knob = (x) => `<span class="knob" style="--a:${Math.round(x * 130)}deg"></span>`;
function prize(a, stage) {
  const nm = esc(nameOf(a));
  const seen = (list) => list.slice(0, stage?.shots?.length === list.length ? stage.landed : list.length);
  if (!a.bot) {
    const done = seen(a.mine);
    const last = done.length ? prizeFor(done.at(-1) / 5, a.round) : null;
    const turn = `<div class="turn">${btn({ type: 'a.turn', d: -1 }, '◀', '', 'l')}${knob(a.aim / 5)}${btn({ type: 'a.turn', d: 1 }, '▶', '', 'r')}${btn({ type: 'a.kick' }, '<bdi>شوت!</bdi>', 'main')}</div>`;
    if (last === 100) return `<h1>صد! خوردی به ستاره!</h1><p>با ${fa(done.length)} تا شوت. حالا نوبت ${nm}ـه. اون هم فقط امتیاز رو می‌شنوه.</p>${row(btn({ type: 'a.bot' }, `${nm}، شوت کن!`, 'main'))}`;
    return `<h1>${last === null ? 'یه ستاره پشت پرده‌ست' : `${fa(last)} امتیاز`}</h1><p>${last === null ? 'کجاست؟ نمی‌گم! فقط بعد از هر شوت امتیاز می‌گیری. هر چی نزدیک‌تر، بیشتر.' : `${done.length > 1 ? (prizeFor(done.at(-2) / 5, a.round) < last ? 'گرم‌تر شد!' : prizeFor(done.at(-2) / 5, a.round) > last ? 'سردتر شد!' : 'فرقی نکرد.') : 'خوبه یا بد؟ یه جای دیگه رو امتحان کن.'} پیچ رو بچرخون و دوباره بزن.`}</p><div dir="ltr">${turn}</div>`;
  }
  const all = kicks(a.size, a.bot, a.round);
  const done = seen(all);
  const last = done.at(-1);
  const hit = last?.prize === 100;
  const best = done.reduce((s, x) => Math.max(s, x.prize), 0);
  const sizes = row(...SIZES.map((name, i) => `<button class="btn small" aria-pressed="${a.size === i}" data-p="size${i}" data-act='${JSON.stringify({ type: 'a.size', i })}'>${name}</button>`));
  const text = hit ? `${a.size === 0 ? 'رسید، ولی چقدر طول کشید!' : 'امتحان کرد، امتیاز گرفت، پیچ رو چرخوند.'} به این می‌گن یادگیری با جایزه.`
    : a.size === 2 && done.length > 5 ? 'هی از روی ستاره می‌پره! قدمِ گنده هیچ‌وقت به صد نمی‌رسه.'
      : 'یه کم می‌چرخونه. امتیاز بیشتر شد؟ همون طرف ادامه می‌ده. کمتر شد؟ برمی‌گرده.';
  return `<h1>${hit ? `صد! با ${fa(done.length)} شوت` : `شوتِ ${fa(done.length)}: ${fa(last?.prize ?? 0)} امتیاز`}</h1>${meter(best / 100, `بهترین: ${fa(best)}`)}<p>${text}</p>${hit || a.bot >= 40 ? '' : row(btn({ type: 'a.bot' }, 'یه شوت', 'main', 'one'), btn({ type: 'a.bot', many: true }, 'ده تا شوت', '', 'ten'))}<p class="hint">هر بار چقدر پیچ رو بچرخونه؟</p>${sizes}`;
}

export const SAMPLE_NAMES = { cat: 'گربه', apple: 'سیب', fish: 'ماهی', house: 'خونه' };
/** What the taught brain says about the drawing on the sheet. */
export const answer = (a) => guess(brain(AMOUNTS.at(-1), labelsOf(a)).net, a.ink);
export const sampleOn = (a) => Object.keys(SAMPLES).find((id) => SAMPLES[id]().every((r, y) => r === a.ink[y])) ?? null;

function draw(a) {
  const nm = esc(nameOf(a));
  if (a.end) return `<h1>سه تا راهِ یاد گرفتن</h1><p>هوش مصنوعی برنامه‌ایه که از نمونه‌ها یاد می‌گیره. جادو نیست!</p><div class="mission"><b>مأموریت مخفی</b>${MISSION}</div>`;
  const tools = row(...Object.keys(SAMPLES).map((id) => btn({ type: 'a.sample', id }, SAMPLE_NAMES[id], 'small')), isEmpty(a.ink) ? '' : btn({ type: 'a.clean' }, 'پاک کن', 'small'));
  if (isEmpty(a.ink)) return `<h1>بکش تا بگم چیه!</h1><p>با انگشت یا موس روی کاغذ بکش: گربه، سیب یا ماهی. مغزِ ${nm} همونه که خودت یادش دادی.</p>${tools}`;
  const { p, best } = answer(a);
  const sure = p[best];
  const house = sampleOn(a) === 'house';
  return `<h1>${house ? `خونه؟ می‌گه ${KINDS[best]}!` : sure > 0.85 ? `${KINDS[best]}!` : sure > 0.6 ? `فکر کنم ${KINDS[best]}` : 'مطمئن نیستم…'}</h1><div class="guess">${KINDS.map((name, i) => `<span>${name}</span><i style="--p:${p[i].toFixed(3)}" class="${i === best ? 'now' : ''}"></i><b>${fa(Math.round(p[i] * 100))}٪</b>`).join('')}</div><p>${house ? 'چون فقط سه تا کلمه بلده. چیزی که یادش ندادیم رو نمی‌شناسه، ولی با اعتمادبه‌نفس جواب می‌ده!' : 'با هر خط که می‌کشی، نظرش عوض می‌شه.'}</p>${tools}`;
}

const PANELS = { rule, teach, alone, prize, draw };
export const aiPanel = (state, stage) => PANELS[AI_SCREENS[state.s]](state.a, stage);
