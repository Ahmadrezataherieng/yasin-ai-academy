// Between two calls: when his brother's page is not there, Yasin's phone opens the studios by itself,
// and goes back to the lesson by itself as soon as his brother is there. Lessons stay for the call.
import { LOCKS, closeLab, labPage } from './frame.js';

const COLD = 5000; // the link was opened and nobody is there; his page may only be loading again
const MIDDLE = 12000; // there was a call a moment ago: more patience with his internet
const BACK = 2600; // long enough to read that he is here

export function aloneTime(link, show) {
  let here; // is the teacher window there? undefined = not known yet
  let met = false; // was it there since this page is open?
  let timer = 0;
  let box = null;
  let title = '';

  const line = (text) => {
    const p = box.querySelector('.hint');
    p.textContent = text;
  };
  const go = (id) => {
    if (!box) return;
    labPage(box.lastElementChild, id, go);
    box.classList.toggle('inside', !!id);
  };
  function open() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'alonebox';
    box.innerHTML = '<p class="hint" role="status"></p><div></div>';
    document.body.append(box);
    document.body.classList.add('no-call'); // nobody would hear the buttons for help and talking
    line('احمدرضا الان این‌جا نیست. تا بیاد، خودت بساز و بازی کن. وقتی بیاد، خودم می‌برمت پیشش.');
    title = document.title;
    show.asleep = true;
    go();
  }
  function shut() {
    closeLab();
    box?.remove();
    document.body.classList.remove('no-call');
    box = null;
    document.title = title;
    show.asleep = false;
  }

  link.on('host', (on) => {
    if (on === here) return;
    here = on;
    clearTimeout(timer);
    if (on) {
      met = true;
      if (!box) return;
      box.classList.add('back');
      line('احمدرضا اومد! بریم پیشش…');
      timer = setTimeout(shut, BACK);
    } else if (box) {
      box.classList.remove('back');
      line('احمدرضا الان این‌جا نیست. وقتی بیاد، خودم می‌برمت پیشش.');
    } else timer = setTimeout(open, met ? MIDDLE : COLD);
  });
  // what his brother has closed stays closed on this phone after the call too
  link.on('state', ({ g }) => {
    const shutNow = JSON.stringify((g?.lock ?? []).filter((id) => id.startsWith('lab-')));
    try {
      if (localStorage.getItem(LOCKS) === shutNow) return;
      localStorage.setItem(LOCKS, shutNow);
    } catch {
      return;
    }
    if (box && !box.classList.contains('inside')) go(); // the shelf shows it at once
  });
}
