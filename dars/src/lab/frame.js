// The studios: places to build and try things, alone, without a teacher. This file is the frame they share:
// the shelf (#lab) and one open studio (#lab=<id>). Never scrolls, one task at a time, nothing is locked.
//
// A studio is { id, title, text, icon, tasks, mount }:
//   icon   inner SVG for viewBox 0 0 48 48
//   tasks  [{ title, text, ...own things }], one screen each
//   mount(ctx) builds the picture once and returns { task(i, task), close() }
//     task() is called for every screen, also the first; close() when the studio is left
// ctx:
//   view   the big picture (fill it with one svg or canvas; its size changes, see onSize)
//   tools  the place for buttons, emptied before every task
//   button(label, press, { main, danger, on }) makes a button in tools and returns it
//   say(text, kind)  the one line of answer; kind '' | 'good' | 'bad'
//   done(text)       this task is done: a star, the next button lights up
//   frame(fn(dt))    runs on every picture until the studio closes, dt in seconds (at most 0.1)
//   onSize(fn(w, h)) now and whenever the picture changes its size
//   load(fallback), save(value)  a small thing that stays in this browser
//   sound  Sound of util.js, already started by the first touch
// His brother can close studios (teacher window, kept on Yasin's phone by lab/alone.js): they stay on the shelf with a lock.
// A studio that brings its own page is { id, name, note, icon, open(box) } instead: it gets the bar on top and
// an empty box, and returns a function that stops everything.
import { STUDIOS } from './studios.js';
import { visited } from '../way/keep.js';
import { fa, Sound } from '../util.js';

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
};
export const LOCKS = 'dars-locks';
const closed = (id) => store.get(LOCKS, []).includes(`lab-${id}`);
const inHash = (id) => (location.hash = id ? `#lab=${id}` : '#lab');
let to = inHash; // how to get to another studio: a new address, or inside the page of the call
const starKey = (id) => `dars-lab-stars-${id}`;

/** Which tasks are done, for the shelf and for the map: { gates: [0, 2], … } */
export const labStars = () => Object.fromEntries(STUDIOS.map((s) => [s.id, store.get(starKey(s.id), []).filter((i) => i < s.tasks.length)]));

/** The stars of the map: one for opening, two for half of the tasks, three for all. */
const level = (s, done) => (done && done >= s.tasks.length ? 3 : done && done * 2 >= s.tasks.length ? 2 : 1);
/** Before the map opens: tasks that were done earlier count too. */
export function countStars() {
  const stars = labStars();
  for (const s of STUDIOS) if (stars[s.id].length) visited(s.id, level(s, stars[s.id].length));
}

const sound = new Sound();
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5 8 12l6.5 7"/></svg>';
const LOUD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path class="wave" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="mute" d="m16 9.5 5 5m0-5-5 5"/></svg>';
let close = null;

function shelf(root) {
  document.title = 'استودیوهای یاسین';
  const stars = labStars();
  root.className = 'lab shelf';
  root.innerHTML = `<h1>استودیوها</h1><p>این‌جا خودت می‌سازی و امتحان می‌کنی. هیچی خراب نمی‌شه، پس هر چی به ذهنت رسید بزن.</p>
    <div class="cards">${STUDIOS.map((s) => `<button data-studio="${s.id}" ${closed(s.id) ? 'class="shut" disabled' : ''}><svg viewBox="0 0 48 48" aria-hidden="true">${s.icon}</svg><b>${s.title}</b><span>${s.text}</span><i>${closed(s.id) ? 'هنوز قفله؛ احمدرضا بازش می‌کنه' : !s.tasks.length ? '' : stars[s.id].length ? `${fa(stars[s.id].length)} از ${fa(s.tasks.length)} ستاره` : 'تازه'}</i></button>`).join('')}</div>`;
  root.onclick = (e) => {
    const b = e.target.closest('[data-studio]');
    if (b) to(b.dataset.studio);
  };
}

const bar = (studio) => `<header><button data-home aria-label="همه‌ی استودیوها">${ARROW}<span>استودیوها</span></button><h1>${studio.title}</h1><button data-sound aria-label="صدا">${LOUD}</button></header>`;

function open(root, studio) {
  document.title = studio.title;
  root.className = `lab open ${studio.open ? 'plain' : ''}`;
  root.dataset.studio = studio.id;
  visited(studio.id);
  if (studio.open) return openPlain(root, studio);
  root.innerHTML = `${bar(studio)}
    <div class="view" dir="ltr"></div>
    <section><h2></h2><p class="text"></p><div class="tools"></div><p class="answer" aria-live="polite"></p>
    <nav><button data-go="-1">قبلی</button><div class="dots"></div><button data-go="1">بعدی</button></nav></section>`;
  const $ = (q) => root.querySelector(q);
  const [view, tools, answer] = ['.view', '.tools', '.answer'].map($);
  const { tasks } = studio;
  let done = labStars()[studio.id];
  let at = Math.min(tasks.length - 1, Math.max(0, store.get(`dars-lab-at-${studio.id}`, 0) | 0));
  let frames = [];
  let sizes = [];
  let alive = true;
  let last = performance.now();
  const say = (text = '', kind = '') => {
    if (answer.textContent === text && answer.dataset.kind === kind) return;
    answer.textContent = text;
    answer.dataset.kind = kind;
  };
  const dots = () => {
    $('.dots').innerHTML = tasks.map((t, i) => `<button data-at="${i}" class="${i === at ? 'now' : ''} ${done.includes(i) ? 'star' : ''}" aria-label="${fa(i + 1)}: ${t.title}"><svg viewBox="0 0 24 24"><path d="m12 2.5 2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.600 6.800-.8z"/></svg></button>`).join('');
    $('[data-go="1"]').textContent = at === tasks.length - 1 ? 'استودیوها' : 'بعدی';
    $('[data-go="1"]').classList.toggle('lit', done.includes(at));
    $('[data-go="-1"]').disabled = !at;
  };
  const ctx = {
    view, tools, say, sound,
    button(label, press, { main, danger, on } = {}) {
      const b = document.createElement('button');
      b.className = `btn ${main ? 'main' : ''} ${danger ? 'danger' : ''} ${on ? 'on' : ''}`;
      b.textContent = label;
      b.addEventListener('click', () => press(b));
      tools.append(b);
      return b;
    },
    done(text) {
      if (text) say(text, 'good');
      if (done.includes(at)) return;
      done = [...done, at];
      store.set(starKey(studio.id), done);
      visited(studio.id, level(studio, done.length));
      sound.play('good');
      dots();
    },
    frame: (fn) => frames.push(fn),
    onSize(fn) {
      sizes.push(fn);
      fn(view.clientWidth, view.clientHeight);
    },
    load: (fallback) => store.get(`dars-lab-${studio.id}`, fallback),
    save: (value) => store.set(`dars-lab-${studio.id}`, value),
  };
  const watch = new ResizeObserver(() => sizes.forEach((fn) => fn(view.clientWidth, view.clientHeight)));
  watch.observe(view);
  const tick = (now) => {
    if (!alive) return;
    requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    for (const fn of frames) fn(dt);
  };
  const work = studio.mount(ctx);
  const go = (i) => {
    at = Math.min(tasks.length - 1, Math.max(0, i));
    store.set(`dars-lab-at-${studio.id}`, at);
    $('h2').textContent = tasks[at].title;
    $('.text').textContent = tasks[at].text;
    tools.replaceChildren();
    say();
    dots();
    work.task(at, tasks[at]);
  };
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    sound.start();
    if (b.matches('[data-home]')) to();
    else if (b.matches('[data-sound]')) {
      sound.on = !sound.on;
      b.classList.toggle('off', !sound.on);
    } else if (b.dataset.at) go(+b.dataset.at);
    else if (b.dataset.go) {
      if (+b.dataset.go > 0 && at === tasks.length - 1) to();
      else go(at + +b.dataset.go);
    }
  };
  $('[data-sound]').classList.toggle('off', !sound.on);
  go(at);
  requestAnimationFrame(tick);
  window.dars = { ...window.dars, lab: { studio, work, ctx, go } };
  return () => {
    alive = false;
    watch.disconnect();
    work.close?.();
    frames = sizes = [];
    delete root.dataset.studio;
  };
}

function openPlain(root, studio) {
  root.innerHTML = `${bar(studio)}<div class="box"></div>`;
  root.onclick = (e) => {
    sound.start();
    if (e.target.closest('[data-home]')) to();
    const loud = e.target.closest('[data-sound]');
    if (loud) loud.classList.toggle('off', !(sound.on = !sound.on));
  };
  root.querySelector('[data-sound]').classList.toggle('off', !sound.on);
  const stop = studio.open(root.querySelector('.box'), { sound, made: () => visited(studio.id, 3) });
  window.dars = { ...window.dars, lab: { studio } };
  return () => {
    stop?.();
    delete root.dataset.studio;
  };
}

/** Stops what is open. */
export function closeLab() {
  close?.();
  close = null;
}

/** `which` is the id of a studio; anything else opens the shelf. */
export function labPage(root, which, goTo = inHash) {
  to = goTo;
  close?.();
  close = null;
  const studio = STUDIOS.find((s) => s.id === which && !closed(s.id));
  if (studio) close = open(root, studio);
  else shelf(root);
}
