// The laptop window: what to say, what to press, the clock, and a small live
// copy of the show that can be used like the show itself.
import { renew } from './link.js';
import { keepFile } from './show.js';
import { LESSONS, screensOf, scoreOf } from './state.js';
import { BEFORE_CALL } from './content.js';
import { pcBeat, PC_NOTES } from './pc/script.js';
import { pcControls } from './pc/teach.js';
import { giftLink } from './pc/game.js';
import { NOTICES, RESCUE } from './script.js';
import { fa, esc } from './util.js';
import { timeBeat, copies, TIME_BEFORE, TIME_NOTES } from './time/script.js';
import { Studio, DAY_PICTURES, painted } from './studio.js';
import { Voice } from './time/voice.js';
import { Pictures } from './time/stage.js';
import { saveSheet } from './time/sheet.js';
import { TIME_SCREENS, filled } from './time/state.js';
import { readFile } from './media.js';
import { bitsBeat, BITS_NOTES } from './bits/script.js';
import { bitsControls } from './bits/teach.js';
import { numBeat, NUM_NOTES } from './num/script.js';
import { numControls } from './num/teach.js';
import { saveCard } from './num/card.js';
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
import { paintControls, paintCopies } from './paint/teach.js';
import { duelBeat, DUEL_NOTES } from './duel/script.js';
import { duelControls } from './duel/teach.js';
import { savePaper } from './duel/paper.js';
import { quizLink } from './duel/state.js';
import { wayBeat, WAY_NOTES } from './way/script.js';
import { wayControls } from './way/teach.js';
import { desk, fillDesk } from './way/desk.js';
import { timeControls } from './time/teach.js';

const LESSON_NAMES = { way: 'نقشه، آزمون، گواهی', time: 'فیلمِ ماشین زمان', box: 'کامپیوترِ خودم', bits: 'صفر و یک', num: 'عددهای کامپیوتر', ai: 'هوش مصنوعیِ خودم', talk: 'رباتِ سخنگو', paint: 'روزنامه‌ی عجیب', duel: 'دوئلِ بزرگ' };
const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;

const orders = (state) => (state.lesson === 'time' ? copies(state) : state.lesson === 'paint' ? paintCopies(state) : []);

/** The buttons that make sense right now. */
function controls(state, more) {
  if (state.lesson === 'way') return wayControls(state);
  if (state.lesson === 'time') return timeControls(state, more);
  if (state.lesson === 'bits') return bitsControls(state);
  if (state.lesson === 'num') return numControls(state);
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
      <select class="which" aria-label="کدوم درس">${LESSONS.map((id, i) => `<option value="${id}">${fa(i + 1)}. ${LESSON_NAMES[id]}</option>`).join('')}</select>
      <div class="clock"><b data-clock>۰۰:۰۰</b><button data-restart>درس از اول</button></div>
      <div class="links">
        <button class="chip" data-renew data-kind="warn" hidden><i></i><span>نسخه‌ی تازه اومده، بزن</span></button>
        <button class="chip" data-open><i></i><span>باز کردن نمایش روی مانیتور بزرگ</span></button>
        <button class="chip" data-copy><i></i><span>کپی لینک یاسین</span></button>
        <button class="chip" data-act='{"type":"turn"}' data-turn aria-pressed="false"><i></i><span>نوبت یاسین: خاموش</span></button>
      </div>
    </header>
    <main>
      <section class="live">
        <iframe title="نمایش کوچک"></iframe>
        <div class="do"></div>
        <p class="judge"><b>امتیازِ بابا</b>${['یاسین', 'من'].map((name, i) => `<span>${name}${act({ type: 'score', i, d: -1 }, '−')}<output data-score="${i}">۰</output>${act({ type: 'score', i, d: 1 }, '+')}</span>`).join('')}</p>
        <details class="message"><summary>صدا قطع شد؟ روی گوشی یاسین بنویس</summary><form>${NOTICES.map((x) => `<button type="button" data-notice>${x}</button>`).join('')}<input name="text" maxlength="90" aria-label="پیام خودت" placeholder="پیام خودت، بعد Enter"><button type="button" class="main" data-notice-off hidden>پیام رو بردار</button></form></details>
        <footer>${'<button data-step="-1">صفحه‌ی قبلی</button><button data-step="1" class="main">صفحه‌ی بعدی</button>'}</footer>
      </section>
      <section class="notes"><div class="speech"></div><div class="extra"></div></section>
    </main>
    <nav class="tabs">${Array.from({ length: Math.max(...LESSONS.map((lesson) => screensOf({ lesson }).length)) }, (_, i) => `<button data-s="${i}"></button>`).join('')}</nav>`;
  const $ = (q) => root.querySelector(q);
  const base = location.href.split('#')[0];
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

  hub.on('windows', (n) => note($('[data-open]'), n ? 'مانیتور بزرگ وصله' : 'باز کردن نمایش روی مانیتور بزرگ', n ? 'good' : ''));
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
  desk(root, hub, pictures, () => $('iframe').contentWindow.dars?.show.pages(true));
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
    if (html.includes('data-desk') && !$('.do').filled) fillDesk(root);
    $('.do').filled = html.includes('data-desk');
    const time = state.lesson === 'time';
    const turn = $('[data-turn]');
    turn.setAttribute('aria-pressed', state.turn);
    note(turn, state.turn ? 'نوبت یاسین: خودش می‌تونه بزنه' : 'نوبت یاسین: خاموش', state.turn ? 'good' : '');
    $('[data-step="-1"]').disabled = state.s === 0;
    $('[data-step="1"]').disabled = state.s === screensOf(state).length - 1;
    const now = `${state.lesson} ${state.s} ${orders(state).map((x) => x[2]).join()}`;
    if (page === now) return;
    page = now;
    const notes = { way: WAY_NOTES, time: TIME_NOTES, bits: BITS_NOTES, num: NUM_NOTES, ai: AI_NOTES, talk: TALK_NOTES, paint: PAINT_NOTES, duel: DUEL_NOTES }[state.lesson] ?? PC_NOTES;
    $('.which').value = state.lesson;
    root.querySelectorAll('[data-s]').forEach((b, i) => {
      b.setAttribute('aria-current', i === state.s ? 'step' : 'false');
      b.hidden = i >= notes.length;
      if (!b.hidden) b.innerHTML = `<b>${fa(i + 1)}</b>${notes[i].name}`;
    });
    const n = notes[state.s];
    const first = state.s === 0;
    const texts = orders(state);
    $('.extra').innerHTML = `
      ${texts.length ? `<h2>برای کپی کردن</h2>${texts.map(([title, how, text], i) => `<div class="copy"><b>${title}</b><button data-text="${i}">کپی</button><p>${how}</p><pre dir="ltr">${esc(text)}</pre></div>`).join('')}` : ''}
      <p class="goal"><b>هدف این صفحه</b>${n.goal} <em>حدود ${fa(n.min)} دقیقه</em></p>
      ${first && (time || ['way', 'box'].includes(state.lesson)) && (time || state.lesson === 'way' || sessionStorage.getItem('dars-travelled') !== '1') ? `<details class="before" ${greeted ? '' : 'open'}><summary>قبل از زنگ</summary><ol>${[...BEFORE_CALL, ...(time ? TIME_BEFORE : [])].map((x) => `<li>${x}</li>`).join('')}</ol></details>` : ''}
      <h2>اگه پرسید</h2>${n.ask.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
      ${n.site ? `<p class="site"><a href="${n.site.url}" target="_blank" rel="noopener noreferrer">یه کلیک: ${n.site.name}</a>${n.site.text}</p>` : ''}
      <h2>اگه گیر کردی</h2>${RESCUE.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
      <p class="family"><b>برای همه‌ی خانواده</b>${n.family}</p>`;
  }
  // ---- the words of this moment ----
  let shown = '';
  let nextAction;
  function speak(state) {
    const b = state.lesson === 'way' ? wayBeat(state) : state.lesson === 'time' ? timeBeat(state, { greeted }) : state.lesson === 'bits' ? bitsBeat(state) : state.lesson === 'num' ? numBeat(state) : state.lesson === 'ai' ? aiBeat(state) : state.lesson === 'talk' ? talkBeat(state) : state.lesson === 'paint' ? paintBeat(state) : state.lesson === 'duel' ? duelBeat(state) : pcBeat(state, { greeted, travelled: sessionStorage.getItem('dars-travelled') === '1' });
    nextAction = b.next?.quiet ? undefined : b.next?.action; // quiet: a click, never just Enter
    const line = (x) => (x.startsWith('>') ? `<p class="way">${x.slice(1).trim()}</p>` : `<p class="read">${x}</p>`);
    const html = `<h2>${b.title}</h2>${b.say.map(line).join('')}
      ${b.next?.quiet ? act(b.next.action, b.next.label, 'quiet') : b.next ? `<button class="go" data-next>${b.next.label}<kbd>Enter</kbd></button>` : ''}
      ${(b.hear ?? []).map(([q, a]) => `<p class="hear"><b>اگه گفت «${q}»:</b> ${a}</p>`).join('')}`;
    if (html === shown) return;
    shown = html;
    const box = $('.speech');
    box.innerHTML = html;
    if (b.title !== box.dataset.title) $('.notes').scrollTop = 0;
    box.dataset.title = b.title;
  }
  function forward() {
    if (nextAction) return dispatch(nextAction);
    if (nextAction === null) {
      greeted = true;
      sessionStorage.setItem('dars-greeted', '1');
      $('.before')?.removeAttribute('open');
      speak(hub.state);
    }
  }
  let sure = 0;
  function restart() {
    const b = $('[data-restart]');
    if ((filled(hub.state.t) || hub.state.c.in.length) && Date.now() - sure > 6000) { // a film is not thrown away by one click
      sure = Date.now();
      b.textContent = 'هر چی ساختید پاک می‌شه. مطمئنی؟';
      return void setTimeout(() => (b.textContent = 'درس از اول'), 6000);
    }
    sure = 0;
    b.textContent = 'درس از اول';
    greeted = false;
    sessionStorage.removeItem('dars-greeted');
    sessionStorage.removeItem('dars-travelled');
    hub.dispatch({ type: 'reset' });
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
    draw(state);
    speak(state);
    root.querySelectorAll('[data-score]').forEach((o) => (o.textContent = fa(scoreOf(state)[+o.dataset.score])));
    root.querySelectorAll('[data-notice]').forEach((b) => b.setAttribute('aria-pressed', b.textContent === state.notice));
    $('[data-notice-off]').hidden = !state.notice;
  };
  let knock;
  hub.on('point', (m) => {
    if (m.who !== 'guest' || !m.d) return;
    $('.knock').hidden = false;
    clearTimeout(knock);
    knock = setTimeout(() => ($('.knock').hidden = true), 4000);
  });

  /** From one lesson to the other. The computer lesson then knows where we come from. */
  function lesson(id) {
    if (id === hub.state.lesson) return;
    if (id === 'box' && filled(hub.state.t)) sessionStorage.setItem('dars-travelled', '1');
    greeted = id === 'time' && greeted;
    if (!greeted) sessionStorage.removeItem('dars-greeted');
    hub.dispatch({ type: 'lesson', id });
  }
  const dispatch = (a) => a.type === 'lesson' ? lesson(a.id) : hub.dispatch(a.type === 'c.load' ? { ...a, c: olderPc() } : a.type === 'a.load' ? { ...a, code: localStorage.getItem('dars-ai') } : a);
  if (!sessionStorage.getItem('dars-state')) hub.dispatch({ type: 'lesson', id: 'way' }); // the map is the first page
  hub.on('state', render);
  render(hub.state);
  $('.message form').addEventListener('submit', (e) => {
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
    if (b.dataset.s) dispatch({ type: 'go', s: +b.dataset.s });
    if (b.dataset.step) dispatch({ type: 'go', s: hub.state.s + +b.dataset.step });
    if (b.dataset.renew) renew(b.dataset.renew);
    if ('open' in b.dataset) openShow();
    if ('copy' in b.dataset) copyLink();
    if ('next' in b.dataset) forward();
    if ('notice' in b.dataset) dispatch({ type: 'notice', text: b.textContent });
    if ('noticeOff' in b.dataset) dispatch({ type: 'notice', text: hub.state.notice });
    if ('restart' in b.dataset) restart();
  });
  addEventListener('keydown', (e) => {
    if (['INPUT', 'SELECT'].includes(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const { state } = hub;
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
