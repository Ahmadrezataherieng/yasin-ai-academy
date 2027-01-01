// The laptop window: what to say, what to press, the clock, and a small live
// copy of the show that can be used like the show itself.
import { renew, teacherKey } from './link.js';
import { talkButton } from './voice/button.js';
import { callButton } from './live/button.js';
import { helpAlert } from './call/alert.js';
import { signOf } from './call/sign.js';
import { lostAlert } from './call/lost.js';
import { shareButton } from './share/button.js';
import { keepFile } from './show.js';
import { LESSONS, screensOf, scoreOf } from './state.js';
import { BEFORE_CALL } from './content.js';
import { pcBeat, PC_NOTES } from './pc/script.js';
import { pcControls } from './pc/teach.js';
import { giftLink } from './pc/game.js';
import { NOTICES, RESCUE } from './script.js';
import { fa, esc } from './util.js';
import { timeBeat, TIME_BEFORE, TIME_NOTES } from './time/script.js';
import { Studio, DAY_PICTURES, painted } from './studio.js';
import { Voice } from './time/voice.js';
import { Pictures } from './time/stage.js';
import { saveSheet } from './time/sheet.js';
import { TIME_SCREENS, filled } from './time/state.js';
import { readFile } from './media.js';
import { bitsBeat, BITS_NOTES } from './bits/script.js';
import { bitsControls } from './bits/teach.js';
import { isLang, langBeat, langControls, langNotes } from './lang/index.js';
import { numBeat, NUM_NOTES } from './num/script.js';
import { numControls } from './num/teach.js';
import { saveCard } from './num/card.js';
import { LEARN_LESSONS, LEARN_NOTES, learnBeat, learnControls } from './learn/index.js';
import { letterLink } from './bits/letters.js';
import { aiBeat, AI_NOTES } from './ai/script.js';
import { aiControls } from './ai/teach.js';
import { brainCode, brainLink, nameOf } from './ai/state.js';
import { radioLink } from './talk/state.js';
import { talkBeat, TALK_NOTES } from './talk/script.js';
import { talkControls } from './talk/teach.js';
import { paintBeat, PAINT_NOTES } from './paint/script.js';
import { paperBlob } from './paint/news.js';
import { PAINT_SCREENS } from './paint/state.js';
import { paintControls } from './paint/teach.js';
import { duelBeat, DUEL_NOTES } from './duel/script.js';
import { duelControls } from './duel/teach.js';
import { savePaper } from './duel/paper.js';
import { quizLink } from './duel/state.js';
import { wayBeat, WAY_NOTES } from './way/script.js';
import { canLock, isLocked, landsOf, lessonAfter, nextStop } from './way/state.js';
import { storyAt } from './way/story.js';
import { LANDS } from './way/list.js';
import { STUCK_MS, hintFor } from './panel/stuck.js';
import { coachOf } from './panel/coach/index.js';
import { wayControls } from './way/teach.js';
import { desk } from './way/desk.js';
import { timeControls } from './time/teach.js';
import { LESSON_NAMES } from './names.js';
import { orders } from './panel/guide.js';
import { mountGuide } from './extra/guide.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;

/** The lesson after this one. The map leads to the next stop, and the last lesson back to the map, for the big quiz. */
function afterOf(state) {
  if (state.lesson !== 'way') return lessonAfter(LESSONS, state.lesson, state.g);
  const next = nextStop(landsOf(LESSONS), state.g);
  return next && !next.lesson ? next.id : null;
}

/** The list on top: the way in its order, and the extras below. */
function lessonList() {
  const extra = LANDS.filter((land) => land.extra).flatMap((land) => land.stops).map((x) => x.id);
  const main = LESSONS.filter((id) => !extra.includes(id));
  const line = (id, n) => `<option value="${id}">${n}${LESSON_NAMES[id]}</option>`;
  return `${main.map((id, i) => line(id, `${fa(i + 1)}. `)).join('')}<optgroup label="اضافه، فقط اگه دلتون خواست">${LESSONS.filter((id) => extra.includes(id)).map((id) => line(id, '')).join('')}</optgroup>`;
}

/** The buttons that make sense right now. */
function controls(state, more) {
  if (state.lesson === 'way') return wayControls(state);
  if (state.lesson === 'time') return timeControls(state, more);
  if (state.lesson === 'bits') return bitsControls(state);
  if (isLang(state.lesson)) return langControls(state);
  if (state.lesson === 'num') return numControls(state);
  if (LEARN_LESSONS.includes(state.lesson)) return learnControls(state);
  if (state.lesson === 'ai') return aiControls(state, more);
  if (state.lesson === 'talk') return talkControls(state);
  if (state.lesson === 'paint') return paintControls(state, more);
  if (state.lesson === 'duel') return duelControls(state);
  return pcControls(state, more);
}

export function teacher(root, hub) {
  root.className = 'teacher';
  root.innerHTML = `
    <header>
      <p class="knock" role="status" hidden>یاسین زد روی صفحه</p>
      <select class="which" aria-label="کدوم درس">${lessonList()}</select>
      <select class="where" aria-label="کدوم صفحه"></select>
      <div class="clock"><b data-clock>۰۰:۰۰</b><span class="redo"><button data-restart title="همه‌ی درس‌ها، جواب‌ها، امتیازها و تیک‌ها برمی‌گرده به اول، روی گوشیِ یاسین هم">همه از اول</button><button data-again>فقط این درس</button></span></div>
      <div class="links">
        <button class="chip" data-renew data-kind="warn" hidden><i></i><span>نسخه‌ی تازه اومده، بزن</span></button>
        <button class="chip" data-open><i></i><span>مانیتور بزرگ رو باز کن</span></button>
        <button class="chip" data-copy><i></i><span>کپی لینک یاسین</span></button>
        <span data-slot="share"></span>
        <button class="chip" data-drawer="locks" aria-expanded="false" title="کدوم درس و کدوم استودیو برای یاسین باز باشه">قفل‌ها</button>
        <button class="chip" data-drawer="guide" aria-expanded="false">راهنما</button>
        <button class="chip help" data-drawer="help" aria-expanded="false">کمک</button>
      </div>
    </header>
    <div class="alarms"><div class="lost" role="alert" hidden></div><div class="calls" role="alert" hidden></div></div>
    <main>
      <section class="live">
        <div class="gate">
          <button data-act='{"type":"hold"}' data-hold aria-pressed="false"></button>
          <button data-act='{"type":"turn"}' data-turn aria-pressed="false"></button>
          <p class="mark" title="پایینِ گوشیِ یاسین، کنارِ شماره‌ی صفحه، همین شکل هست. بپرس «چه شکلی می‌بینی؟»: اگه همین بود، هر دوتون روی یه صفحه‌اید."></p>
        </div>
        <iframe title="نمایش کوچک"></iframe>
        <div class="do"></div>
        <p class="judge" hidden><b>امتیازِ بابا</b>${['یاسین', 'من'].map((name, i) => `<span>${name}${act({ type: 'score', i, d: -1 }, '−')}<output data-score="${i}">۰</output>${act({ type: 'score', i, d: 1 }, '+')}</span>`).join('')}</p>
      </section>
      <section class="notes"><p class="stuck" role="status" hidden></p><div class="tale"></div><div class="speech"></div><div class="extra"></div></section>
    </main>
    <footer class="road">
      <div class="turns">
        <button data-step="-1"><i aria-hidden="true">→</i>صفحه‌ی قبلی</button>
        <ol class="steps" aria-label="صفحه‌های این درس"></ol>
        <button data-step="1">صفحه‌ی بعدی<i aria-hidden="true">←</i></button>
      </div>
      <button class="leave" data-leave></button>
    </footer>
    <aside class="drawer" data-for="help" hidden>
      <button class="shut" data-shut aria-label="بستن">✕</button>
      <h2>چیزی خراب شد؟</h2>${RESCUE.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
      <h2>روی گوشی یاسین بنویس</h2>
      <form class="message">${NOTICES.map((x) => `<button type="button" data-notice>${x}</button>`).join('')}<input name="text" maxlength="90" aria-label="پیام خودت" placeholder="پیام خودت، بعد Enter"><button type="button" class="main" data-notice-off hidden>پیام رو بردار</button></form>
    </aside>
    <aside class="drawer" data-for="locks" hidden>
      <button class="shut" data-shut aria-label="بستن">✕</button>
      <h2>چی برای یاسین باز باشه؟</h2>
      <p>استودیوی قفل رو یاسین نمی‌تونه باز کنه، نه تنهایی و نه وسطِ درس. درسِ قفل روی نقشه قفل داره و «درسِ بعدی» ازش رد می‌شه؛ خودت از فهرستِ بالا همیشه می‌تونی بازش کنی. همین‌جوری می‌مونه تا خودت عوضش کنی.</p>
      <div data-locks></div>
    </aside>
    <aside class="drawer" data-for="guide" hidden><button class="shut" data-shut aria-label="بستن">✕</button><div data-guide></div></aside>`;
  const $ = (q) => root.querySelector(q);
  $('[data-slot="share"]').append(shareButton(hub));
  teacherKey().then(({ key, room }) => {
    const who = `room=${room}&key=${key}`;
    const talk = talkButton(hub, 'host', who);
    const both = document.createElement('div');
    both.className = 'voices';
    both.append(callButton(hub, who, talk), talk);
    $('.gate').append(both);
  });
  const base = `${location.href.split(/[?#]/)[0]}?v=${Date.now().toString(36)}`; // the small copy and the big window: never an old page out of the browser's cache
  const extra = new URLSearchParams(location.hash.slice(1)).get('relay');
  const tail = extra ? `&relay=${extra}` : '';
  $('iframe').src = `${base}#preview${tail}`;

  // ---- windows and devices ----
  let show = null;
  let guests = 0;
  let line = false;

  async function openShow() {
    if (show && !show.closed) return show.focus();
    let where = 'width=1280,height=760';
    try {
      // With two monitors and permission the window lands on the other one by itself.
      if (screen.isExtended && 'getScreenDetails' in window) {
        const { screens, currentScreen } = await getScreenDetails();
        const other = screens.find((s) => s !== currentScreen);
        if (other) where = `left=${other.availLeft},top=${other.availTop},width=${other.availWidth},height=${other.availHeight}`;
      }
    } catch {}
    show = open(`${base}#show${tail}`, 'dars-show', `popup,${where}`);
    if (!show) note($('[data-open]'), 'مرورگر جلوی پنجره رو گرفت. یه بار دیگه بزن.', 'bad');
  }

  function note(chip, text, kind = '') {
    chip.querySelector('span').textContent = text;
    chip.dataset.kind = kind;
  }

  function devices() {
    const copy = $('[data-copy]');
    if (!line) note(copy, 'اینترنت وصل نیست', 'bad');
    else if (guests) note(copy, guests > 1 ? `یاسین وصله (${fa(guests)} دستگاه)` : 'یاسین وصله', 'good');
    else note(copy, 'یاسین وصل نیست: کپی لینک');
  }

  hub.on('link', () => draw(hub.state));
  hub.on('windows', (n) => note($('[data-open]'), n ? 'مانیتور بزرگ وصله' : 'مانیتور بزرگ رو باز کن', n ? 'good' : ''));
  setInterval(() => hub.emit('windows', hub.count('show')), 2000);
  hub.on('line', (on) => ((line = on), devices()));
  hub.on('guests', (n) => ((guests = n), devices()));
  hub.on('delay', (ms) => {
    if (ms === null || !guests) return;
    note($('[data-copy]'), `یاسین وصله، ${fa(ms / 1000, 1)} ثانیه عقب‌تر`, ms > 2500 ? 'warn' : 'good');
  });
  hub.on('replaced', () => note($('[data-copy]'), 'یه صفحه‌ی معلم دیگه بازه. این یکی خوابه؛ هر دکمه‌ای بزنی بیدار می‌شه.', 'bad'));
  hub.on('newer', (version) => {
    $('[data-renew]').hidden = false;
    $('[data-renew]').dataset.renew = version;
  });

  async function copyLink() {
    const chip = $('[data-copy]');
    try {
      await navigator.clipboard.writeText(hub.link);
      note(chip, 'کپی شد! بفرست برای یاسین', 'good');
    } catch {
      prompt('این لینک رو برای یاسین بفرست:', hub.link);
    }
    setTimeout(devices, 3500);
  }

  // ---- clock ----
  let started = +sessionStorage.getItem('dars-start') || Date.now();
  const tick = () => {
    const s = Math.floor((Date.now() - started) / 1000);
    const two = (n) => fa(n).padStart(2, '۰');
    $('[data-clock]').textContent = `${two(Math.floor(s / 60))}:${two(s % 60)}`;
  };
  setInterval(tick, 1000);
  tick();
  sessionStorage.setItem('dars-start', started);

  // ---- the film: painter, files, this laptop's microphone ----
  const studio = new Studio(hub);
  const pictures = new Pictures(hub, () => {});
  const papers = desk(root, hub, pictures);
  const mic = new Voice(() => draw(hub.state));
  const older = () => {
    try {
      return JSON.parse(localStorage.getItem('dars-film'));
    } catch {
      return null;
    }
  };
  const olderPc = () => {
    try {
      return JSON.parse(localStorage.getItem('dars-pc'));
    } catch {
      return null;
    }
  };
  async function take(file) {
    const { state } = hub;
    if (file && state.lesson === 'paint' && ['make', 'news'].includes(PAINT_SCREENS[state.s])) {
      const got = await readFile(file);
      if (got?.kind === 'pic' && !got.clip) hub.offer(got.blob, { type: 'p.pic' });
      return;
    }
    const screen = state.lesson === 'time' ? TIME_SCREENS[state.s] : '';
    if (!file || !['cast', 'shots', 'voice'].includes(screen)) return;
    const { i } = state.t;
    const got = await readFile(file);
    if (got?.kind === 'pic' && screen !== 'voice') hub.offer(got.blob, { type: 't.pic', i: screen === 'cast' ? -1 : i, ...(got.clip ? { clip: got.clip } : {}) });
    else if (got?.kind === 'voice' && screen === 'voice') hub.offer(got.blob, { type: 't.voice', i, d: got.d });
    else {
      mic.error = screen === 'voice' ? 'این‌جا فایلِ صدا لازمه.' : 'این فایل باز نشد. عکس یا کلیپِ کوتاه بده.';
      $('.do').insertAdjacentHTML('beforeend', `<p class="tip warn">${mic.error}</p>`);
      buttons = '';
      mic.error = '';
    }
  }
  async function record() {
    if (mic.phase) return mic.stop();
    const { i } = hub.state.t;
    hub.dispatch({ type: 't.rec', on: true });
    const got = await mic.record();
    if (got) hub.offer(got.blob, { type: 't.voice', i, d: got.d });
    else hub.dispatch({ type: 't.rec', on: false });
  }
  root.addEventListener('change', (e) => {
    if (!('pick' in e.target.dataset)) return;
    take(e.target.files[0]);
    e.target.value = '';
  });
  addEventListener('paste', (e) => {
    const file = [...(e.clipboardData?.files ?? [])][0];
    if (file) e.preventDefault(), take(file);
  });
  addEventListener('dragover', (e) => e.preventDefault());
  addEventListener('drop', (e) => {
    e.preventDefault();
    take(e.dataTransfer.files[0]);
  });

  // ---- drawing ----
  let greeted = sessionStorage.getItem('dars-greeted') === '1';
  let page = '';
  let buttons = '';
  function draw(state) {
    const html = controls(state, { mic, used: painted(), day: DAY_PICTURES, old: !!older(), oldPc: !!olderPc(), oldAi: !!localStorage.getItem('dars-ai') });
    if (html !== buttons) {
      // somebody may be writing in one field while another part changes
      const typing = $('.do').contains(document.activeElement) && document.activeElement.tagName === 'INPUT' ? document.activeElement : null;
      const [type, words] = [typing?.form.dataset.send, typing?.value];
      $('.do').innerHTML = buttons = html;
      const field = type && $(`.do [data-send="${type}"] input`);
      if (field) (field.value = words), field.focus();
    }
    papers.tell();
    const time = state.lesson === 'time';
    const gate = (q, on, text) => ($(q).setAttribute('aria-pressed', on), ($(q).innerHTML = text));
    gate('[data-hold]', state.hold, state.hold ? '<b>پرده کشیده‌ست: یاسین نمی‌بینه</b><span>بزن تا نشونش بدی</span>' : '<b>یاسین همین رو می‌بینه</b><span>بزن تا پرده کشیده بشه</span>');
    const [shape, name] = signOf(hub.room, state);
    $('.mark').innerHTML = hub.room ? `<b>${shape}</b><span>نشونه: ${name}</span>` : '';
    gate('[data-turn]', state.turn, state.turn ? '<b>یاسین می‌تونه دست بزنه</b><span>بزن تا فقط نگاه کنه</span>' : '<b>یاسین فقط نگاه می‌کنه</b><span>بزن تا خودش هم دست بزنه</span>');
    $('.live').classList.toggle('held', state.hold);
    $('.judge').hidden = state.lesson !== 'duel';
    $('[data-step="-1"]').disabled = state.s === 0;
    $('[data-step="1"]').disabled = state.s === screensOf(state).length - 1;
    unique();
    const now = `${state.lesson} ${state.s} ${afterOf(state)}`;
    if (page === now) return;
    page = now;
    const notes = isLang(state.lesson) ? langNotes(state.lesson) : { way: WAY_NOTES, time: TIME_NOTES, bits: BITS_NOTES, num: NUM_NOTES, ...LEARN_NOTES, ai: AI_NOTES, talk: TALK_NOTES, paint: PAINT_NOTES, duel: DUEL_NOTES }[state.lesson] ?? PC_NOTES;
    $('.which').value = state.lesson;
    $('.where').innerHTML = notes.map((x, i) => `<option value="${i}">صفحه‌ی ${fa(i + 1)} از ${fa(notes.length)}: ${x.name}</option>`).join('');
    $('.where').value = state.s;
    $('.steps').innerHTML = notes.map((x, i) => `<li class="${i < state.s ? 'past' : ''}" ${i === state.s ? 'aria-current="step"' : ''} title="${x.name}">${i === state.s ? x.name : ''}</li>`).join('');
    const again = $('[data-again]');
    again.hidden = state.lesson === 'way';
    again.title = `فقط «${LESSON_NAMES[state.lesson]}» و ستاره‌هاش برمی‌گرده به اول. بقیه‌ی درس‌ها و ستاره‌ها می‌مونن`;
    if (again.classList.contains('sure')) calmAgain();
    const after = afterOf(state);
    unsure();
    $('.leave').disabled = !after;
    $('.leave').innerHTML = after ? `<span>درسِ بعدی</span><b>${LESSON_NAMES[after]}</b>` : '<b>این آخرین درسه</b>';
    const n = notes[state.s];
    const first = state.s === 0;
    const last = state.s === notes.length - 1;
    const story = storyAt(state.lesson, screensOf(state), state.s);
    $('.tale').innerHTML = `${story.open ? `<p class="story"><b>قسمتِ ${fa(story.n)}، بعد از سلام بگو</b>${story.call.open}<em><strong>نقشِ امروزِ یاسین، ${story.call.role}:</strong> ${story.call.act}</em><em><strong>غافلگیری، لو نده:</strong> ${story.call.wow}</em></p>` : ''}${story.skip ? '<p class="story"><b>وقت کمه؟</b>این صفحه رو می‌تونی رد کنی. «صفحه‌ی بعدی» رو بزن، چیزی کم نمی‌شه.</p>' : ''}`;
    $('.extra').innerHTML = `
      ${story.end ? `<p class="story"><b>جمله‌ی آخرِ این قسمت</b>${story.call.end}<em>${state.lesson === 'duel' ? 'آزمون و گواهی توی صفحه‌ی «نقشه» هستن.' : story.next.day > story.call.day ? 'برای امروز عالی بود! اگه هنوز سرحاله، ده دقیقه استراحت و ادامه بدید. اگه نه، بقیه‌ش فردا.' : 'حالا ده دقیقه استراحت. بعدش پایینِ صفحه «درسِ بعدی» رو بزن.'}</em></p>` : ''}
      <h2>باید بدونی</h2>
      <p class="goal">${n.goal} <em>حدود ${fa(n.min)} دقیقه</em></p>
      ${first && (time || ['way', 'box'].includes(state.lesson)) && (time || state.lesson === 'way' || sessionStorage.getItem('dars-travelled') !== '1') ? `<details class="before" ${greeted ? '' : 'open'}><summary>قبل از زنگ</summary><ol>${[...BEFORE_CALL, ...(time ? TIME_BEFORE : [])].map((x) => `<li>${x}</li>`).join('')}</ol></details>` : ''}
      ${n.ask.map(([q, a]) => `<details><summary>اگه پرسید: ${q}</summary><p>${a}</p></details>`).join('')}
      ${last ? `<p class="family"><b>آخرِ درس، با همه‌ی خانواده</b>${n.family}</p>` : ''}`;
  }
  // ---- one button for one thing: what the small show or the green button has is not shown again below ----
  let has = [];
  const key = (b) => b.dataset.act ?? b.dataset.send;
  function unique() {
    const green = nextAction && JSON.stringify(nextAction);
    for (const b of root.querySelectorAll('.do [data-act], .do [data-send]')) b.hidden = has.includes(key(b)) || b.dataset.act === green;
    for (const set of root.querySelectorAll('.do .set')) set.hidden = ![...set.querySelectorAll('button, form, label')].some((b) => !b.hidden);
  }
  hub.on('enter', () => forward());
  hub.on('has', (list) => {
    has = list;
    unique();
  });
  // ---- the words of this moment ----
  let shown = '';
  let nextAction;
  function speak(state) {
    const b = state.lesson === 'way' ? wayBeat(state) : isLang(state.lesson) ? langBeat(state) : state.lesson === 'time' ? timeBeat(state, { greeted }) : state.lesson === 'bits' ? bitsBeat(state) : state.lesson === 'num' ? numBeat(state) : LEARN_LESSONS.includes(state.lesson) ? learnBeat(state) : state.lesson === 'ai' ? aiBeat(state) : state.lesson === 'talk' ? talkBeat(state) : state.lesson === 'paint' ? paintBeat(state) : state.lesson === 'duel' ? duelBeat(state) : pcBeat(state, { greeted, travelled: sessionStorage.getItem('dars-travelled') === '1' });
    const over = b.next?.action?.type === 'lesson' && state.lesson !== 'way'; // to another lesson there is only one way: the button at the bottom
    const next = over ? null : b.next;
    nextAction = next?.quiet ? undefined : next?.action; // quiet: a click, never just Enter
    $('.leave').classList.toggle('ready', over);
    stuck();
    const c = coachOf(state, screensOf(state)[state.s], b);
    const line = (x) => (x.startsWith('>') ? `<p class="way"><b>حواست باشه:</b> ${x.slice(1).trim()}</p>` : `<p class="read">${x}</p>`);
    const html = `<h2>${b.title}</h2><p class="label">این رو بگو</p>${b.say.map(line).join('')}
      ${c.like ? `<div class="like"><b>مثالِ قشنگ، همین رو بخون</b><p class="read">${c.like}</p></div>` : ''}${c.do ? `<p class="does"><b>یاسین الان:</b> ${c.do}</p>` : ''}
      ${next?.quiet ? act(next.action, next.label, 'quiet') : next ? `<button class="go" data-next><span><small>قدمِ بعدی</small>${next.label}</span><kbd>Enter</kbd></button>` : `<p class="wait">${storyAt(state.lesson, screensOf(state), state.s).end && state.s === screensOf(state).length - 1 ? 'این قسمت تموم شد. جمله‌ی آخر همین پایینه: بگو، و برید استراحت.' : over ? 'این درس تموم شد. هر وقت خواستید، پایینِ صفحه «درسِ بعدی» رو بزن.' : state.lesson === LESSONS.at(-1) && state.s === screensOf(state).length - 1 ? 'این آخرین صفحه‌ست.' : state.s === screensOf(state).length - 1 ? 'این صفحه‌ی آخرِ این درسه. کارش که تموم شد، پایینِ صفحه «درسِ بعدی» رو بزن.' : 'صبر کن تا یاسین کارِ این صفحه رو بکنه. اگه خواستی ازش بگذری، «صفحه‌ی بعدی» رو بزن.'}</p>`}
      ${[['ok', 'اگه درست بود، بگو'], ['no', 'اگه اشتباه شد، بگو'], ['mute', 'اگه ساکت موند، بگو']].map(([key, name]) => (c[key] ? `<p class="hear ${key}"><b>${name}:</b> ${c[key]}</p>` : '')).join('')}
      ${(b.hear ?? []).map(([q, a]) => `<p class="hear"><b>اگه گفت «${q}»:</b> ${a}</p>`).join('')}
      ${c.then ? `<p class="then"><b>بعدش چی میاد؟</b> ${c.then}</p>` : ''}`;
    if (html === shown) return;
    shown = html;
    const box = $('.speech');
    box.innerHTML = html;
    unique();
    if (b.title !== box.dataset.title) $('.notes').scrollTop = 0;
    box.dataset.title = b.title;
  }
  // ---- Yasin has done nothing for a minute: one sentence that helps, only here ----
  let moved = Date.now();
  let tapped = false;
  let help = '';
  function stuck() {
    const text = guests && !hub.lost?.() && Date.now() - moved >= STUCK_MS ? hintFor(hub.state, screensOf(hub.state)[hub.state.s], nextAction) : '';
    if (text === help) return;
    help = text;
    $('.stuck').hidden = !text;
    $('.stuck').innerHTML = text && `<b>${tapped ? 'یاسین می‌زنه، ولی یه دقیقه‌ست جلو نمی‌ره' : 'یاسین یه دقیقه‌ست کاری نکرده'}</b>بهش بگو: «${text}»<button data-calm aria-label="باشه، دیدم">باشه</button>`;
  }
  function busy() {
    moved = Date.now();
    tapped = false;
    stuck();
  }
  hub.on('state', busy);
  setInterval(stuck, 1000);
  function forward() {
    if (nextAction) return dispatch(nextAction);
    if (nextAction === null) {
      greeted = true;
      sessionStorage.setItem('dars-greeted', '1');
      $('.before')?.removeAttribute('open');
      speak(hub.state);
    }
  }
  /** To the next lesson. In the middle of this one it takes a second click. */
  let asked = 0;
  function unsure() {
    clearTimeout(asked);
    asked = 0;
    $('.leave').classList.remove('sure');
  }
  function leave() {
    const { state } = hub;
    const after = afterOf(state);
    const rest = state.lesson === 'way' ? 0 : screensOf(state).length - 1 - state.s;
    if (!asked && rest) {
      $('.leave').classList.add('sure');
      $('.leave').innerHTML = `<span>هنوز ${fa(rest)} صفحه مونده</span><b>بازم بریم؟ دوباره بزن</b>`;
      asked = setTimeout(() => ((page = ''), draw(hub.state)), 5000);
      return;
    }
    dispatch({ type: 'lesson', id: after });
  }
  let guide;
  function drawer(name) {
    for (const d of root.querySelectorAll('.drawer')) d.hidden = d.dataset.for !== name || !d.hidden;
    for (const b of root.querySelectorAll('[data-drawer]')) b.setAttribute('aria-expanded', !$(`.drawer[data-for="${b.dataset.drawer}"]`).hidden);
    if (name === 'guide') (guide ??= mountGuide($('[data-guide]'), () => hub.state))();
  }
  helpAlert(root, hub, () => $('.drawer[data-for="help"]').hidden && drawer('help'));
  lostAlert(root, hub);
  let sure = 0;
  const calm = () => {
    const b = $('[data-restart]');
    b.textContent = 'همه از اول';
    b.classList.remove('sure');
  };
  /** Marks of the guide and everything of the studios. His link, and the last film, game and robot (to bring back) stay. */
  function forget() {
    for (const key of Object.keys(localStorage)) if (key === 'dars-rahnama' || key.startsWith('dars-lab')) localStorage.removeItem(key);
    for (const d of root.querySelectorAll('.drawer')) d.hidden = true;
    for (const b of root.querySelectorAll('[data-drawer]')) b.setAttribute('aria-expanded', 'false');
    $('[data-guide]').replaceWith(document.createElement('div'));
    root.querySelector('.drawer[data-for="guide"] > div').dataset.guide = '';
    guide = undefined;
  }
  const calmAgain = () => {
    const b = $('[data-again]');
    b.textContent = 'فقط این درس';
    b.classList.remove('sure');
  };
  /** Only this lesson from the start, after a second click. */
  function again() {
    const b = $('[data-again]');
    if (!b.classList.contains('sure')) {
      b.textContent = 'پاک بشه؟ بزن';
      b.classList.add('sure');
      clearTimeout(b.timer);
      b.timer = setTimeout(calmAgain, 6000);
      return;
    }
    calmAgain();
    hub.dispatch({ type: 'reset', one: true });
  }
  // ---- what is open for Yasin ----
  let locked = '';
  function locks({ g }) {
    const now = String(g.lock ?? '');
    if (locked === now && $('[data-locks]').firstChild) return;
    locked = now;
    const shutNow = landsOf(LESSONS).flatMap((land) => land.stops).filter((x) => canLock(x) && isLocked(x.id, g)).length;
    $('.links [data-drawer="locks"]').textContent = shutNow ? `قفل‌ها: ${fa(shutNow)}` : 'قفل‌ها';
    $('[data-locks]').innerHTML = landsOf(LESSONS).map((land) => {
      const stops = land.stops.filter(canLock);
      const open = stops.some((x) => !isLocked(x.id, g));
      return `<section style="--land:${land.color}"><h3>${land.t}${act({ type: 'm.lock', ids: stops.map((x) => x.id), on: open }, open ? 'همه رو قفل کن' : 'همه رو باز کن')}</h3><div>${stops.map((x) => {
        const shut = isLocked(x.id, g);
        return `<button class="${shut ? 'shut2' : ''}" aria-pressed="${!shut}" data-lock="${x.id}" data-act='${JSON.stringify({ type: 'm.lock', id: x.id })}'><span>${x.t}</span><em>${shut ? 'قفل' : 'باز'}</em></button>`;
      }).join('')}</div></section>`;
    }).join('');
    page = ''; // the next lesson may be another one now
  }
  function restart() {
    const b = $('[data-restart]');
    if (Date.now() - sure > 6000) { // nothing is thrown away by one click
      sure = Date.now();
      b.textContent = 'پاک بشه؟ بزن';
      b.classList.add('sure');
      return void setTimeout(calm, 6000);
    }
    sure = 0;
    calm();
    forget();
    greeted = false;
    sessionStorage.removeItem('dars-greeted');
    sessionStorage.removeItem('dars-travelled');
    hub.seen();
    hub.dispatch({ type: 'reset' });
    hub.dispatch({ type: 'm.clear' }); // the stars too
    hub.dispatch({ type: 'lesson', id: 'way' }); // the call starts with the map
    speak(hub.state);
    started = Date.now();
    sessionStorage.setItem('dars-start', started);
    tick();
  }

  const render = (state) => {
    if (filled(state.t) || state.t.mach) localStorage.setItem('dars-film', JSON.stringify(state.t));
    if (state.lesson === 'box' && state.c.game?.r) localStorage.setItem('dars-pc', JSON.stringify({ game: state.c.game, disk: state.c.disk, name: state.c.name, led: state.c.led }));
    if (state.lesson === 'ai' && state.a.tr && state.s > 0) localStorage.setItem('dars-ai', brainCode(state.a));
    locks(state);
    draw(state);
    speak(state);
    root.querySelectorAll('[data-score]').forEach((o) => (o.textContent = fa(scoreOf(state)[+o.dataset.score])));
    root.querySelectorAll('[data-notice]').forEach((b) => b.setAttribute('aria-pressed', b.textContent === state.notice));
    $('[data-notice-off]').hidden = !state.notice;
  };
  let knock;
  hub.on('point', (m) => {
    if (m.who !== 'guest' || !m.d) return;
    tapped = true;
    $('.knock').hidden = false;
    clearTimeout(knock);
    knock = setTimeout(() => ($('.knock').hidden = true), 4000);
  });

  /** From one lesson to the other. The computer lesson then knows where we come from. */
  function lesson(id) {
    if (id === hub.state.lesson) return;
    if (id === 'box' && filled(hub.state.t)) sessionStorage.setItem('dars-travelled', '1');
    const home = id === 'box' && sessionStorage.getItem('dars-travelled') === '1'; // back from the film: that lesson begins with its own first words
    greeted = !home && (greeted || hub.state.lesson !== 'way'); // hello is said once in a call
    sessionStorage.setItem('dars-greeted', greeted ? '1' : '');
    hub.dispatch({ type: 'lesson', id });
  }
  const dispatch = (a) => a.type === 'lesson' ? lesson(a.id) : hub.dispatch(a.type === 'c.load' ? { ...a, c: olderPc() } : a.type === 'a.load' ? { ...a, code: localStorage.getItem('dars-ai') } : a);
  if (hub.fresh) hub.dispatch({ type: 'lesson', id: 'way' }); // the map is the first page
  hub.on('state', render);
  render(hub.state);
  $('.message').addEventListener('submit', (e) => {
    e.preventDefault();
    const field = e.target.elements.text;
    if (field.value.trim()) dispatch({ type: 'notice', text: field.value.trim() });
    field.value = '';
    field.blur();
  });

  $('.which').addEventListener('change', (e) => {
    dispatch({ type: 'lesson', id: e.target.value });
    e.target.blur();
  });
  $('.where').addEventListener('change', (e) => {
    dispatch({ type: 'go', s: +e.target.value });
    e.target.blur();
  });
  $('.do').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.elements.v;
    const text = input.value.trim();
    input.blur();
    dispatch({ type: e.target.dataset.send, text });
    if (/^(t\.(ask|rule)|b\.(say|ask))$/.test(e.target.dataset.send)) input.value = '';
  });

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.text) {
      const text = orders(hub.state)[+b.dataset.text][2];
      await navigator.clipboard.writeText(text).then(() => (b.textContent = 'کپی شد!'), () => getSelection().selectAllChildren(b.parentElement.querySelector('pre')));
      setTimeout(() => (b.textContent = 'کپی'), 2500);
    }
    if ('mic' in b.dataset) record();
    if ('sheet' in b.dataset) saveSheet(hub.state.t, pictures);
    if ('old' in b.dataset) dispatch({ type: 't.load', t: older() });
    if ('gift' in b.dataset) {
      const url = giftLink(hub.state.c);
      await navigator.clipboard.writeText(url).then(() => (b.textContent = 'کپی شد!'), () => prompt('لینک بازی:', url));
    }
    if ('letter' in b.dataset) {
      const { msg: text, pic, rgb, q } = hub.state.b;
      const url = letterLink({ text, pic, rgb, from: q?.w ? 'داداشِ یاسین' : 'یاسین' });
      await navigator.clipboard.writeText(url).then(() => (b.textContent = 'کپی شد!'), () => prompt('لینک نامه:', url));
    }
    if ('brain' in b.dataset) {
      const url = brainLink(hub.state.a);
      await navigator.clipboard.writeText(url).then(() => (b.textContent = 'کپی شد!'), () => prompt('لینک هوش مصنوعی:', url));
    }
    if ('radio' in b.dataset) {
      const url = radioLink(hub.state.w, nameOf(hub.state.a));
      await navigator.clipboard.writeText(url).then(() => (b.textContent = 'کپی شد!'), () => prompt('لینک ربات:', url));
    }
    if ('news' in b.dataset) {
      keepFile(await paperBlob(hub.state.p, pictures), 'rooznameh-yasin.jpg');
      b.textContent = 'توی دانلودهاست!';
    }
    if ('quiz' in b.dataset) {
      const url = quizLink({ name: 'یاسین', q: hub.state.d.q });
      await navigator.clipboard.writeText(url).then(() => (b.textContent = 'کپی شد!'), () => prompt('لینک مسابقه:', url));
    }
    if (b.dataset.paper) savePaper(b.dataset.paper, hub.state);
    if ('numcard' in b.dataset) saveCard(hub.state.n);
    if (b.dataset.act) dispatch(JSON.parse(b.dataset.act));
    if (b.dataset.drawer) drawer(b.dataset.drawer);
    if ('shut' in b.dataset) drawer();
    if ('leave' in b.dataset) leave();
    if (b.dataset.step) dispatch({ type: 'go', s: hub.state.s + +b.dataset.step });
    if (b.dataset.renew) renew(b.dataset.renew);
    if ('open' in b.dataset) openShow();
    if ('copy' in b.dataset) copyLink();
    if ('next' in b.dataset) forward();
    if ('notice' in b.dataset) dispatch({ type: 'notice', text: b.textContent });
    if ('noticeOff' in b.dataset) dispatch({ type: 'notice', text: hub.state.notice });
    if ('restart' in b.dataset) restart();
    if ('again' in b.dataset) again();
    if ('calm' in b.dataset) busy();
  });
  addEventListener('keydown', (e) => {
    if (['INPUT', 'SELECT'].includes(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const { state } = hub;
    if (e.key === 'Escape') return drawer();
    if (e.key === 'Enter') {
      e.preventDefault();
      return forward();
    }
    const step = { ArrowLeft: 1, PageDown: 1, ArrowRight: -1, PageUp: -1 }[e.key];
    if (step && state.lesson === 'box' && state.c.run) return; // somebody steers the hero
    if (step) return dispatch({ type: 'go', s: state.s + step });
    if (state.lesson === 'duel' && +e.key >= 1 && +e.key <= 6) dispatch({ type: 'd.tap', w: 1, i: +e.key - 1 });
  });
  addEventListener('beforeunload', () => show?.close());
}
