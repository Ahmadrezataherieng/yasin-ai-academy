// What a friend sees who opens the link of Yasin's quiz: three tasks to do with
// the fingers, then the sentences he wrote, true or false. After that everybody
// can make a quiz of their own. Light, without 3D.
import { MAX_Q, MAX_TEXT, MIN_Q, cleanName, move, quizLink, tidy, whyOf } from './state.js';
import { AI, COMPUTER, IDEAS } from './questions.js';
import { doneText, tiles } from './panel.js';
import { fa, esc, Sound } from '../util.js';

const KEY = 'dars-mosabeghe';
const TASKS = [COMPUTER[0], COMPUTER[1], AI[0]];

export function quizPage(root, quiz) {
  const sound = new Sound();
  const steps = quiz ? [...TASKS, ...quiz.q] : [];
  let i = -1; // -1 = the first page
  let h = 0;
  let no = -1;
  let clean = true; // this task without a wrong tap
  let over = false; // the answer is shown
  let good = false;
  let points = 0;
  let writing = !quiz;
  let wait = 0;
  let link = '';
  const mine = { name: '', q: [] };
  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old) (mine.name = cleanName(old.name)), (mine.q = old.q.filter((x) => tidy(x.t)).slice(0, MAX_Q).map((x) => ({ t: tidy(x.t), ok: !!x.ok })));
  } catch {}
  let idea = 0;
  root.className = 'gift quiz';
  root.addEventListener('pointerdown', () => sound.start());

  const first = () => `<h1>مسابقه‌ی ${esc(quiz.name)}</h1><p class="by">سه تا کار با انگشت، بعد ${fa(quiz.q.length)} تا جمله که ${esc(quiz.name)} خودش نوشته. ببینیم چند تا رو می‌گیری!</p><div class="row"><button class="btn main" data-next>شروع!</button></div>`;
  function step() {
    const x = steps[i];
    const where = `<p class="by">${fa(i + 1)} از ${fa(steps.length)}</p>`;
    const next = `<div class="row"><button class="btn main" data-next>${i === steps.length - 1 ? 'چند شدم؟' : 'بعدی'}</button></div>`;
    if (x.kind) {
      if (over) return `${where}<h1>${good ? 'آفرین!' : 'شد، ولی با اشتباه'}</h1><p class="message">${doneText(x)}</p><p class="by">${x.p}</p>${next}`;
      return `${where}<h1>${x.q}</h1>${tiles(x, h, no, (k) => `data-tap="${k}"`)}<p class="by ${no >= 0 ? 'miss' : ''}" role="status">${no >= 0 ? 'این نبود. یکی دیگه!' : x.kind === 'lamps' ? `الان: ${fa(h)} از ${fa(x.v)}` : ''}</p>`;
    }
    if (over) return `${where}<h1>${good ? 'درست گفتی!' : `${esc(quiz.name)} گولت زد!`}</h1><p class="message">${esc(x.t)}</p><p class="by"><b>${x.ok ? 'راسته.' : 'دروغه.'}</b> ${whyOf(x) || `چرا؟ از ${esc(quiz.name)} بپرس!`}</p>${next}`;
    return `${where}<h1>راست یا دروغ؟</h1><p class="message">${esc(x.t)}</p><div class="row"><button class="btn" data-say="1">راسته</button><button class="btn" data-say="0">دروغه</button></div>`;
  }
  const end = () => `<h1>${fa(points)} از ${fa(steps.length)}</h1><p class="by">${points === steps.length ? 'همه رو گرفتی! این رو به همه بگو.' : points >= steps.length / 2 ? `خیلی خوب بود! عددت رو برای ${esc(quiz.name)} بفرست.` : `${esc(quiz.name)} این دفعه برد. یه بارِ دیگه؟`}</p>
      <div class="row"><button class="btn main" data-write>مسابقه‌ی خودم رو بسازم</button><button class="btn" data-again>دوباره</button></div>`;
  const write = () => `<h1>مسابقه‌ی تو</h1><p class="by">حداقل ${fa(MIN_Q)} تا جمله بنویس، راست یا دروغ. بعد لینکش رو بفرست.</p>
      ${mine.q.length ? `<ol class="mine-q">${mine.q.map((x, k) => `<li>${esc(x.t)} <b>${x.ok ? 'راست' : 'دروغ'}</b> <button data-cut="${k}" aria-label="پاکش کن">×</button></li>`).join('')}</ol>` : ''}
      <form class="write"><label>اسمت<input name="from" maxlength="14" autocomplete="off" value="${esc(mine.name)}"></label>
      ${mine.q.length < MAX_Q ? `<label>جمله‌ی ${fa(mine.q.length + 1)}<input name="text" maxlength="${MAX_TEXT}" autocomplete="off" placeholder="درباره‌ی هر چیزی که بلدی"></label>` : ''}</form>
      ${mine.q.length < MAX_Q ? '<div class="row"><button class="btn" data-add="1">راسته</button><button class="btn" data-add="0">دروغه</button><button class="btn" data-idea>یه فکر بده</button></div>' : ''}
      <div class="row"><button class="btn main" data-send ${mine.q.length < MIN_Q ? 'disabled' : ''}>لینکش رو بده</button></div><p class="by" role="status">${link}</p>`;

  function draw() {
    root.innerHTML = writing ? write() : i < 0 ? first() : i >= steps.length ? end() : step();
    document.title = quiz && !writing ? `مسابقه‌ی ${quiz.name}` : 'مسابقه‌ی من';
  }
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(mine));
    } catch {}
  };
  const show = (ok) => ((over = true), (good = ok), ok && points++, sound.play(ok ? 'good' : 'bad'), draw());
  const open = (n) => ((i = n), (h = 0), (no = -1), (clean = true), (over = false), draw());

  root.addEventListener('submit', (e) => e.preventDefault());
  root.addEventListener('input', (e) => {
    if (e.target.name === 'from') (mine.name = cleanName(e.target.value)), keep();
  });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const { tap, say, add, cut } = b.dataset;
    const text = root.querySelector('[name=text]');
    if (tap !== undefined) {
      if (over || performance.now() < wait) return;
      const m = move(steps[i], h, +tap);
      if (!m) return;
      if (m.miss) return (no = +tap), (clean = false), (wait = performance.now() + 900), sound.play('bad'), draw();
      h = m.h;
      no = -1;
      if (m.done) return show(clean);
      sound.play('hop');
      return draw();
    }
    if (say !== undefined) return show(!!+say === steps[i].ok);
    if ('next' in b.dataset) return open(i + 1);
    if ('again' in b.dataset) return (points = 0), open(0);
    if ('write' in b.dataset) return (writing = true), draw();
    if ('idea' in b.dataset) return void (text.value = IDEAS[idea++ % IDEAS.length].t);
    if (add !== undefined) {
      const t = tidy(text.value);
      if (!t) return text.focus();
      mine.q.push({ t, ok: !!+add });
      link = '';
      return keep(), draw();
    }
    if (cut !== undefined) return mine.q.splice(+cut, 1), (link = ''), keep(), draw();
    if ('send' in b.dataset) {
      const name = mine.name || 'یه دوست';
      const url = quizLink({ name, q: mine.q });
      try {
        if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ title: `مسابقه‌ی ${name}`, text: 'این مسابقه رو خودم ساختم. چند می‌شی؟', url });
        await navigator.clipboard.writeText(url);
        link = 'کپی شد! حالا بفرستش.';
        draw();
      } catch (error) {
        if (error?.name !== 'AbortError') prompt('این لینکته:', url);
      }
    }
  });
  draw();
}
