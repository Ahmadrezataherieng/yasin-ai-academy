// The laptop window: what to say, what to press, the clock, and a small live
// copy of the show that can be used like the show itself.
import { SCREENS, PART_IDS } from './state.js';
import { TITLE, NOTES, PARTS, BEFORE_CALL, BUTTONS as B } from './content.js';
import { fa, esc, measureRate } from './util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;

/** The buttons that make sense right now. */
function controls(state) {
  switch (SCREENS[state.s]) {
    case 'box':
      return act({ type: 'open' }, state.open ? 'در رو ببند' : B.open, state.open ? '' : 'main');
    case 'parts': {
      if (state.sel) return act({ type: 'back' }, state.known.length < PART_IDS.length ? B.nextRiddle : B.backAll, 'main');
      const answer = state.riddle
        ? `<p class="answer">جواب این معما: <b>شماره‌ی ${fa(PARTS[state.riddle].n)}</b>، ${PARTS[state.riddle].fa}</p>`
        : '<p class="answer">همه پیدا شدن. حالا آزادید.</p>';
      return answer + `<div class="numbers">${[...PART_IDS].sort((a, b) => PARTS[a].n - PARTS[b].n).map((id) => act({ type: 'pick', id }, `<b>${fa(PARTS[id].n)}</b>${PARTS[id].fa}`, state.known.includes(id) ? 'known' : '')).join('')}</div>`;
    }
    case 'trip':
      return act({ type: 'key', ch: 'ی', slow: true }, 'یه «ی» بزن، آروم', state.trip ? '' : 'main') + act({ type: 'erase', all: true }, B.erase);
    case 'power':
      if (!state.power) return act({ type: 'on' }, B.on, 'main');
      return act({ type: 'write', text: 'یاسین' }, 'بنویس «یاسین»', state.text ? '' : 'main') + act({ type: 'save' }, B.save) + act({ type: 'cut' }, B.cut, 'danger');
    case 'race':
      if (!state.race) return act({ type: 'raceStart' }, B.start, 'main');
      if (!state.race.end) return '<p class="answer">جواب یاسین رو روی خودِ نمایش بزن، یا با کلیدهای ۱ و ۲ و ۳، از چپ.</p>';
      return (state.race.twist ? '' : act({ type: 'twist' }, B.twist, 'main')) + act({ type: 'raceStart' }, B.again);
  }
  return '';
}

export function teacher(root, hub) {
  root.className = 'teacher';
  root.innerHTML = `
    <header>
      <h1>${TITLE}</h1>
      <div class="clock"><b data-clock>۰۰:۰۰</b><button data-clock-reset>از اول</button></div>
      <div class="links">
        <button class="chip" data-open><i></i><span>باز کردن نمایش روی مانیتور بزرگ</span></button>
        <button class="chip" data-copy><i></i><span>کپی لینک یاسین</span></button>
        <button class="chip" data-act='{"type":"turn"}' data-turn aria-pressed="false"><i></i><span>نوبت یاسین: خاموش</span></button>
      </div>
    </header>
    <main>
      <section class="live">
        <iframe title="نمایش کوچک"></iframe>
        <div class="do" aria-live="polite"></div>
        <footer>${'<button data-step="-1">صفحه‌ی قبلی</button><button data-step="1" class="main">صفحه‌ی بعدی</button>'}</footer>
      </section>
      <section class="notes"></section>
    </main>
    <nav class="tabs">${NOTES.map((n, i) => `<button data-s="${i}"><b>${fa(i + 1)}</b>${n.name}</button>`).join('')}</nav>`;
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
    else note(copy, 'کپی لینک یاسین');
  }

  hub.on('windows', (n) => note($('[data-open]'), n ? 'مانیتور بزرگ وصله' : 'باز کردن نمایش روی مانیتور بزرگ', n ? 'good' : ''));
  setInterval(() => hub.emit('windows', hub.count('show')), 2000);
  hub.on('line', (on) => ((line = on), devices()));
  hub.on('guests', (n) => ((guests = n), devices()));
  hub.on('delay', (ms) => {
    if (ms === null || !guests) return;
    note($('[data-copy]'), `یاسین وصله، ${fa(ms / 1000, 1)} ثانیه عقب‌تر`, ms > 2500 ? 'warn' : 'good');
  });
  hub.on('replaced', () => note($('[data-copy]'), 'یه پنجره‌ی معلم دیگه بازه. این یکی رو ببند.', 'bad'));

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

  // ---- drawing ----
  let page = -1;
  function draw(state) {
    $('.do').innerHTML = controls(state);
    const turn = $('[data-turn]');
    turn.setAttribute('aria-pressed', state.turn);
    note(turn, state.turn ? 'نوبت یاسین: خودش می‌تونه بزنه' : 'نوبت یاسین: خاموش', state.turn ? 'good' : '');
    $('[data-step="-1"]').disabled = state.s === 0;
    $('[data-step="1"]').disabled = state.s === SCREENS.length - 1;
    if (page === state.s) return;
    page = state.s;
    root.querySelectorAll('[data-s]').forEach((b, i) => b.setAttribute('aria-current', i === page ? 'step' : 'false'));
    const n = NOTES[page];
    $('.notes').innerHTML = `
      <p class="goal"><b>هدف این صفحه</b>${n.goal} <em>حدود ${fa(n.min)} دقیقه</em></p>
      ${page === 0 ? `<details class="before" open><summary>قبل از زنگ</summary><ol>${BEFORE_CALL.map((x) => `<li>${x}</li>`).join('')}</ol></details>` : ''}
      <h2>چی بگی</h2><ol class="say">${n.say.map((x) => `<li>${x}</li>`).join('')}</ol>
      <h2>اگه پرسید</h2>${n.ask.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
      ${n.site ? `<p class="site"><a href="${n.site.url}" target="_blank" rel="noopener noreferrer">یه کلیک: ${n.site.name}</a>${n.site.text}</p>` : ''}
      <p class="family"><b>برای همه‌ی خانواده</b>${n.family}</p>`;
    $('.notes').scrollTop = 0;
  }
  hub.on('state', draw);
  draw(hub.state);

  const dispatch = (a) => hub.dispatch(a.type === 'raceStart' ? { ...a, seed: (Math.random() * 2 ** 32) >>> 0, rate: measureRate() } : a);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.act) dispatch(JSON.parse(b.dataset.act));
    if (b.dataset.s) dispatch({ type: 'go', s: +b.dataset.s });
    if (b.dataset.step) dispatch({ type: 'go', s: hub.state.s + +b.dataset.step });
    if ('open' in b.dataset) openShow();
    if ('copy' in b.dataset) copyLink();
    if ('clockReset' in b.dataset) {
      started = Date.now();
      sessionStorage.setItem('dars-start', started);
      tick();
    }
  });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const { state } = hub;
    const step = { ArrowLeft: 1, PageDown: 1, ArrowRight: -1, PageUp: -1 }[e.key];
    if (step) return dispatch({ type: 'go', s: state.s + step });
    if (['trip', 'power'].includes(SCREENS[state.s])) {
      if (e.key === 'Backspace') dispatch({ type: 'erase' });
      else if ([...e.key].length === 1 && !(e.key === ' ' && e.target.tagName === 'BUTTON')) dispatch({ type: 'key', ch: e.key, slow: SCREENS[state.s] === 'trip' && !state.trip });
    }
    if (SCREENS[state.s] === 'race' && state.race && !state.race.end && +e.key >= 1 && +e.key <= 3) dispatch({ type: 'answer', i: state.race.i, c: 3 - +e.key });
  });
  addEventListener('beforeunload', () => show?.close());
}
