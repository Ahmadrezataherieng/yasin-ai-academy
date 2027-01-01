// «راهنمای احمدرضا»: where to start, how far to go, how to make the film with
// Veo, and the links and texts for him alone. Ticks stay in this browser.
import { LESSONS, initial } from '../state.js';
import { filled } from '../time/state.js';
import { moveOrder } from '../time/words.js';
import { guideHtml, orders } from '../panel/guide.js';
import { loadBlob } from '../media.js';
import { fa, esc } from '../util.js';
import { LESSON_NAMES } from '../names.js';
import { STAGES, GOALS } from './plan.js';
import { extraStyle } from './css.js';

const KEY = 'dars-rahnama';
const there = (x) => LESSONS.includes(x.id);
export const calls = () => STAGES.map((s) => ({ ...s, rows: s.rows.filter(there) })).filter((s) => s.rows.length);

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
  const stages = calls();
  const rows = stages.flatMap((s) => s.rows);
  let film;
  let moves;

  const row = (x, now) => {
    const done = keep.done.includes(x.id);
    return `<details ${done ? 'data-done' : ''} ${x === now ? 'open' : ''}><summary><i>${done ? '✓' : fa(rows.indexOf(x) + 1)}</i>${LESSON_NAMES[x.id]}<em>${fa(x.min)} دقیقه</em></summary><div class="in">
      <p>${x.why}</p><p><b>آخرِ تماس بپرس:</b> ${x.test[0]}</p><p><b>جوابِ خوب:</b> ${x.test[1]}</p><p><b>تا تماسِ بعد:</b> ${x.home}</p>
      <button data-done="${x.id}">${done ? 'هنوز تموم نشده' : 'این تماس تموم شد'}</button></div></details>`;
  };
  function draw() {
    const now = rows.find((x) => !keep.done.includes(x.id));
    const at = el.scrollTop;
    film = stateNow().t;
    moves = film.shots.map((_, i) => moveOrder(film, i));
    el.innerHTML = `<h1>راهنمای تو</h1>
      <p>از کجا شروع کنی، هر تماس چی‌کار کنی، و کِی تمومه. فقط برای خودته، یاسین این صفحه رو نمی‌بینه.</p>
      <div class="now"><b>${now ? `تماسِ بعدی: ${LESSON_NAMES[now.id]}` : 'همه‌ی تماس‌ها تموم شد!'}</b>${now ? `تماسِ ${fa(rows.indexOf(now) + 1)} از ${fa(rows.length)}. توی صفحه‌ی معلم، بالا، از لیست انتخابش کن.` : 'حالا لیستِ «آخرش یاسین چی بلده» رو با هم تیک بزنید.'}</div>

      <h2>هر تماس، همین پنج قدم</h2>
      <ol><li>ده دقیقه قبلش صفحه‌ی معلم رو باز کن و درس رو یه بار تنها بزن جلو.</li>
      <li>لینکِ یاسین رو کپی کن و بفرست. وقتی نوشت «یاسین وصله»، شروع کن.</li>
      <li>نوشته‌ی درشتِ سمتِ یادداشت رو بگو، بعد دکمه‌ی سبز. همین! دکمه‌ی سبز همیشه قدمِ بعدیه.</li>
      <li>قبل از اینکه جواب بدی، تا پنج بشمر. بذار اول خودش حدس بزنه، غلطش هم خوبه.</li>
      <li>آخرش سؤالِ همون تماس رو بپرس. با حرفِ خودش گفت؟ تیکش رو بزن. نگفت؟ دفعه‌ی بعد با همون شروع کن.</li></ol>
      <p>هفته‌ای یکی دو تماس بسه. خسته شد، همون‌جا تمومش کن. وسطِ درس وایسادن اشکال نداره.</p>

      <h2>برنامه، از صفر تا آخر</h2>
      ${stages.map((s) => `<h3>${s.t}</h3><p>${s.goal}</p>${s.rows.map((x) => row(x, now)).join('')}`).join('')}

      <h2>آخرش یاسین چی بلده؟</h2>
      <p>هر کدوم رو وقتی تیک بزن که خودش، بدونِ کمک، برات توضیح داده. همه تیک خورد، یعنی رسیدید.</p>
      ${GOALS.map(([name, list], g) => `<h3>${name}</h3>${list.map(([id, text], i) => (LESSONS.includes(id) ? `<label class="tick"><input type="checkbox" data-know="${g}.${i}" ${keep.know.includes(`${g}.${i}`) ? 'checked' : ''}><span>${text}</span></label>` : '')).join('')}`).join('')}

      <h2>فیلم با Veo</h2>
      <p>عکسِ هر صحنه‌ی فیلمِ ماشین زمان رو می‌تونی به یه کلیپِ هشت‌ثانیه‌ای تبدیل کنی. بعد از تماس انجامش بده، نه وسطش: هر کلیپ چند دقیقه طول می‌کشه.</p>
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
      ${filled(film) ? '' : '<p><b>هنوز فیلمی توی این مرورگر نیست.</b> اول درسِ «فیلمِ ماشین زمان» رو با یاسین بسازید، عکس‌ها خودشون میان این‌جا.</p>'}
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
      keep.done = keep.done.includes(id) ? keep.done.filter((x) => x !== id) : [...keep.done, id];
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
