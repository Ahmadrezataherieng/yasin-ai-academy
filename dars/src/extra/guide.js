// «راهنمای احمدرضا»: where to start, how far to go, how to make the film with
// Veo, and the links and texts for him alone. Ticks stay in this browser.
import { LESSONS, initial, screensOf } from '../state.js';
import { filled } from '../time/state.js';
import { moveOrder } from '../time/words.js';
import { guideHtml, orders } from '../panel/guide.js';
import { loadBlob } from '../media.js';
import { fa, esc } from '../util.js';
import { LESSON_NAMES } from '../names.js';
import { STAGES, GOALS } from './plan.js';
import { CALLS, CASE } from '../way/story.js';
import { LANDS } from '../way/list.js';
import { NUM_NOTES } from '../num/script.js';
import { TIME_NOTES } from '../time/script.js';
import { BITS_NOTES } from '../bits/script.js';
import { AI_NOTES } from '../ai/script.js';
import { TALK_NOTES } from '../talk/script.js';
import { PAINT_NOTES } from '../paint/script.js';
import { DUEL_NOTES } from '../duel/script.js';
import { langNotes } from '../lang/index.js';

const NOTES = { time: TIME_NOTES, bits: BITS_NOTES, num: NUM_NOTES, ai: AI_NOTES, talk: TALK_NOTES, paint: PAINT_NOTES, duel: DUEL_NOTES };
/** What a page is called in the teacher window. */
const pageName = (id, screen) => (NOTES[id] ?? langNotes(id))[screensOf({ lesson: id }).indexOf(screen)].name;
import { extraStyle } from './css.js';

const KEY = 'dars-rahnama';
const PLAN = Object.fromEntries(STAGES.flatMap((x) => x.rows).filter((x) => LESSONS.includes(x.id)).map((x) => [x.id, x]));
const studio = (id) => LANDS.flatMap((land) => land.stops).find((x) => x.id === id);
/** Every call with its lessons, and the lessons that are in no call. */
export const calls = () => CALLS.map((x) => ({ ...x, id: x.ids[0], rows: x.ids.map((id) => PLAN[id]) }));
export const extras = () => Object.values(PLAN).filter((x) => !CALLS.some((c) => c.ids.includes(x.id)));

/** The page alone, behind #rahnama; the film comes from this browser. */
export function guidePage(root) {
  document.title = 'راهنمای احمدرضا';
  root.className = 'guide';
  const state = initial();
  try {
    const old = JSON.parse(localStorage.getItem('dars-film'));
    if (Array.isArray(old?.shots) && old.shots.length === state.t.shots.length) state.t = { ...state.t, ...old };
  } catch {}
  mountGuide(root, () => state)();
}

/** Puts the guide into el, as a page or as a drawer of the teacher window. Returns the function that draws it. */
export function mountGuide(el, stateNow) {
  extraStyle();
  if (!el.classList.contains('guide')) el.classList.add('guide', 'inside');
  let keep = { done: [], know: [] };
  try {
    keep = { ...keep, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(keep));
    } catch {}
  };
  const rows = calls();
  const isDone = (x) => x.ids.every((id) => keep.done.includes(id));
  let film;
  let moves;

  const title = (x) => x.ids.map((id) => LESSON_NAMES[id]).join(' + ');
  const test = (x) => `<p><b>آخرش بپرس:</b> ${x.test[0]}</p><p><b>جوابِ خوب:</b> ${x.test[1]}</p>`;
  const row = (x, now) => {
    const done = isDone(x);
    return `<details ${done ? 'data-done' : ''} ${x === now ? 'open' : ''}><summary><i>${done ? '✓' : fa(rows.indexOf(x) + 1)}</i>${title(x)}<em>${fa(x.min)} دقیقه</em></summary><div class="in">
      <p><b>بعد از سلام:</b> ${x.open}</p><p><b>نقشِ یاسین، ${x.role}:</b> ${x.act}</p><p><b>غافلگیری، لو نده:</b> ${x.wow}</p>${x.skip.length ? `<p><b>وقت کم بود، رد کن:</b> ${x.skip.map((name) => pageName(x.ids[0], name)).join('، ')}</p>` : ''}${x.rows.map(test).join('')}<p><b>جمله‌ی آخر:</b> ${x.end}</p><p><b>بعداً، تنهایی:</b> ${x.rows.at(-1).home}${x.lab ? ` یا استودیوی «${studio(x.lab).t}» رو باز کن.` : ''}</p>
      <button data-done="${x.id}">${done ? 'هنوز تموم نشده' : 'این قسمت تموم شد'}</button></div></details>`;
  };
  const day = (now) => (n) => {
    const list = rows.filter((x) => x.day === n);
    const min = list.reduce((sum, x) => sum + x.min, 0);
    return `<h3>${n === 1 ? 'روزِ اول' : 'روزِ دوم، یا همون روز اگه سرحال بود'}</h3><p>حدود ${fa(min)} دقیقه درس، و بینِ قسمت‌ها ده دقیقه استراحت: روی هم حدود ${fa(min + 10 * (list.length - 1))} دقیقه.</p>${list.map((x) => row(x, now)).join('')}`;
  };
  const more = (x) => `<details><summary><i>+</i>${LESSON_NAMES[x.id]}<em>${fa(x.min)} دقیقه</em></summary><div class="in"><p>${x.why}</p>${test(x)}<p><b>بعدش:</b> ${x.home}</p></div></details>`;
  function draw() {
    const now = rows.find((x) => !isDone(x));
    const at = el.scrollTop;
    film = stateNow().t;
    moves = film.shots.map((_, i) => moveOrder(film, i));
    el.innerHTML = `<h1>راهنمای تو</h1>
      <p>از کجا شروع کنی، توی هر قسمت چی‌کار کنی، و کِی تمومه. فقط برای خودته، یاسین این صفحه رو نمی‌بینه.</p>
      <div class="now"><b>${now ? `قسمتِ ${fa(rows.indexOf(now) + 1)}: ${title(now)}` : 'همه‌ی قسمت‌ها تموم شد!'}</b>${now ? `الان نوبتِ اینه، از ${fa(rows.length)} قسمت. توی صفحه‌ی معلم، بالا، از لیست انتخابش کن.` : 'حالا لیستِ «آخرش یاسین چی بلده» رو با هم تیک بزنید.'}</div>

      <h2>هر قسمت، همین پنج قدم</h2>
      <ol><li>صفحه‌ی معلم رو باز کن و از لیستِ بالا، درسِ این قسمت رو انتخاب کن.</li>
      <li>لینکِ یاسین رو کپی کن و بفرست. وقتی نوشت «یاسین وصله»، شروع کن.</li>
      <li>نوشته‌ی درشتِ سمتِ یادداشت رو بگو، بعد دکمه‌ی سبز. همین! دکمه‌ی سبز همیشه قدمِ بعدیه.</li>
      <li>قبل از اینکه جواب بدی، تا پنج بشمر. بذار اول خودش حدس بزنه، غلطش هم خوبه.</li>
      <li>آخرش سؤالِ همون قسمت رو بپرس، جمله‌ی آخر رو بگو و ده دقیقه استراحت کنید.</li></ol>
      <p>خسته شد؟ همون‌جا استراحت. وسطِ درس وایسادن اشکال نداره، چیزی پاک نمی‌شه.</p>

      <h2>سریالِ «${CASE}»</h2>
      <p>کلِ دوره یه سریاله و یاسین بازیگرِ نقشِ اوله. هر قسمت یه نقشِ تازه داره، یه غافلگیری و یه سرنخ.</p>
      ${[1, 2].map(day(now)).join('')}
      <h3>اضافه‌ها، فقط اگه دلش بیشتر خواست</h3><p>توی سریال لازم نیستن. روی نقشه توی دو تا «گنج» هستن، و متنِ تو هم براشون آماده‌ست.</p>
      ${extras().map(more).join('')}

      <h2>آخرش یاسین چی بلده؟</h2>
      <p>هر کدوم رو وقتی تیک بزن که خودش، بدونِ کمک، برات توضیح داده. همه تیک خورد، یعنی رسیدید.</p>
      ${GOALS.map(([name, list], g) => `<h3>${name}</h3>${list.map(([id, text], i) => (LESSONS.includes(id) ? `<label class="tick"><input type="checkbox" data-know="${g}.${i}" ${keep.know.includes(`${g}.${i}`) ? 'checked' : ''}><span>${text}</span></label>` : '')).join('')}`).join('')}

      <h2>فیلم با Veo</h2>
      <p>عکسِ هر صحنه‌ی فیلمِ ماشین زمان رو می‌تونی به یه کلیپِ هشت‌ثانیه‌ای تبدیل کنی. بعد از کلاس انجامش بده، نه وسطش: هر کلیپ چند دقیقه طول می‌کشه.</p>
      <ol><li><a href="https://flow.google.com" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">flow.google.com</bdi></a> رو توی کروم باز کن و با حسابِ خودت برو تو. برای ۱۸ سال به بالاست، پس همیشه خودت بزن، نه یاسین.</li>
      <li><bdi dir="ltr">New project</bdi> رو بزن.</li>
      <li>توی جعبه‌ی نوشتن، روی اسمِ مدل بزن، بعد <bdi dir="ltr">Video</bdi>، بعد <bdi dir="ltr">Frames</bdi>.</li>
      <li>عکسِ صحنه رو بنداز روی <bdi dir="ltr">+ Add start frame</bdi>.</li>
      <li>دستورِ همون صحنه رو بچسبون (پایین).</li>
      <li>تنظیم: <bdi dir="ltr">16:9</bdi>، یک خروجی، <bdi dir="ltr">8s</bdi>، مدل <bdi dir="ltr">Veo 3.1 Lite</bdi>. بعد <bdi dir="ltr">Generate</bdi>.</li>
      <li>کلیپ رو دانلود کن. توی درسِ فیلم، همون صحنه رو باز کن و کلیپ رو بنداز روش.</li></ol>
      <p>یاسین کارگردانه: بذار خودش بگه توی هر صحنه چی تکون بخوره، و تو به دستور اضافه‌ش کن. عکسِ واقعیِ خودش رو نده، قهرمانِ کشیده‌شده کافیه.</p>
      <table><tr><th>مدل</th><th>هر کلیپِ ۸ ثانیه‌ای</th><th>پنج صحنه</th></tr>
      <tr><td dir="ltr">Veo 3.1 Lite</td><td>${fa(10)} اعتبار</td><td>${fa(50)}</td></tr><tr><td dir="ltr">Veo 3.1 Fast</td><td>${fa(20)}</td><td>${fa(100)}</td></tr><tr><td dir="ltr">Veo 3.1 Quality</td><td>${fa(100)}</td><td>${fa(500)}</td></tr></table>
      <p>هر حساب روزی ${fa(50)} اعتبارِ مجانی داره و <bdi dir="ltr">Google AI Pro</bdi> ماهی ${fa(1000)} تا. این‌ها از راهنمای گوگله، نوامبر ۲۰۲۶، و ممکنه عوض بشن: قبل از <bdi dir="ltr">Generate</bdi>، عددِ واقعی توی <bdi dir="ltr">Settings</bdi>ِ جعبه‌ی نوشتنه.</p>
      ${filled(film) ? '' : '<p><b>هنوز فیلمی توی این مرورگر نیست.</b> اول درسِ «ماشینِ زمان» رو با یاسین بسازید، عکس‌ها خودشون میان این‌جا.</p>'}
      ${film.shots.map((x, i) => `<details><summary><i>${fa(i + 1)}</i>صحنه‌ی ${fa(i + 1)}<em>${x.pic ? 'عکسش آماده‌ست' : 'هنوز عکس نداره'}</em></summary><div class="in">${x.w ? `<p>${esc(x.w)}</p>` : ''}<pre dir="ltr">${esc(moves[i])}</pre><button data-move="${i}">کپیِ دستور</button>${x.pic && x.pic !== 'ready' ? `<button data-pic="${i}">دانلودِ عکس</button>` : ''}</div></details>`).join('')}

      ${guideHtml(stateNow())}`;
    el.scrollTop = at;
  }
  el.addEventListener('change', (e) => {
    const id = e.target.dataset.know;
    if (!id) return;
    keep.know = e.target.checked ? [...keep.know, id] : keep.know.filter((x) => x !== id);
    save();
  });
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    e.stopPropagation(); // these buttons are not those of the teacher window
    if (b.dataset.done) {
      const id = b.dataset.done;
      const call = rows.find((x) => x.id === id);
      const others = keep.done.filter((x) => !call.ids.includes(x));
      keep.done = isDone(call) ? others : [...others, ...call.ids];
      save();
      return draw();
    }
    const label = b.textContent;
    const say = (text) => ((b.textContent = text), setTimeout(() => (b.textContent = label), 2500));
    if (b.dataset.text || b.dataset.move) {
      const text = b.dataset.text ? orders(stateNow())[+b.dataset.text][2] : moves[+b.dataset.move];
      await navigator.clipboard.writeText(text).then(() => say('کپی شد!'), () => (getSelection().selectAllChildren(b.parentElement.querySelector('pre')), say('با Ctrl+C کپی کن')));
    }
    if (b.dataset.pic) {
      const blob = await loadBlob(film.shots[+b.dataset.pic].pic);
      if (!blob) return say('عکسش دیگه این‌جا نیست');
      const video = blob.type.startsWith('video/');
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `sahne-${+b.dataset.pic + 1}.${video ? 'mp4' : 'jpg'}` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      say(video ? 'این یکی قبلاً کلیپ شده!' : 'توی دانلودهاست!');
    }
  });
  return draw;
}
