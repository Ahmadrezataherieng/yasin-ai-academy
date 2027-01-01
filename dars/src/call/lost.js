// The teacher window: a bar and a sound when Yasin does not see the page any more, so that nobody talks to an empty line.
import { Sound, fa } from '../util.js';
import { headline } from './title.js';

const WORDS = {
  mine: ['اینترنتِ خودت قطعه', 'یاسین این صفحه رو نمی‌بینه. خودش دوباره وصل می‌شه.'],
  gone: ['یاسین قطع شده', 'درس رو نگه دار. بگو اینترنتش رو نگاه کنه و همون لینک رو دوباره باز کنه.'],
  away: ['صفحه‌ی درس جلوی یاسین نیست', 'رفته توی یه برنامه‌ی دیگه یا گوشیش خاموش شده. بگو برگرده به درس.'],
  late: ['صفحه‌ی یاسین عقبه', 'هنوز چیزِ قبلی رو می‌بینه. یه کم صبر کن تا برسه.'],
};
const CALM = 2000; // well for this long means well

/** A clock that also runs while this window is hidden, for example behind the program he shares. */
function everySecond(fn) {
  try {
    const url = URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 1000)'], { type: 'text/javascript' }));
    new Worker(url).onmessage = fn;
  } catch {
    setInterval(fn, 1000);
  }
}

export function lostAlert(root, hub) {
  const box = root.querySelector('.lost');
  const sound = new Sound();
  let now = null; // what the bar says: a key of WORDS or 'back'
  let since = 0;
  let well = 0;
  let known = false; // he pressed «I know»
  root.addEventListener('pointerdown', () => sound.start());

  function show(kind) {
    now = kind;
    box.hidden = !kind || known;
    box.dataset.kind = kind ?? '';
    headline('lost', kind && kind !== 'back' && !known ? `⚠️ ${WORDS[kind][0]}` : '');
    if (!kind) return;
    box.innerHTML = kind === 'back' ? '<b>دوباره وصل شد</b><span>یاسین همین صفحه رو می‌بینه. ادامه بده!</span>' : `<b>${WORDS[kind][0]}</b><em></em><span>${WORDS[kind][1]}</span><button data-known>باشه</button>`;
  }
  function tick() {
    const t = Date.now();
    const wrong = hub.lost();
    if (wrong) {
      well = 0;
      if (wrong !== now) {
        if (!now || now === 'back') (since = t), (known = false);
        const worse = !known && (!now || now === 'back' || now === 'late');
        show(wrong);
        if (worse) [660, 440, 660, 440].forEach((f, i) => sound.tone(f, 0.2, { delay: i * 0.22, type: 'triangle', gain: wrong === 'late' ? 0.08 : 0.2 }));
      }
      const s = Math.round((t - since) / 1000);
      const em = box.querySelector('em');
      if (em) em.textContent = s < 5 ? 'همین الان' : s < 60 ? `از ${fa(s)} ثانیه پیش` : `از ${fa(Math.floor(s / 60))} دقیقه پیش`;
    } else if (now) {
      well ||= t;
      if (now !== 'back' && t - well >= CALM) {
        if (known) return (known = false), show(null);
        show('back');
        sound.tone(660, 0.18, { type: 'triangle' });
        sound.tone(990, 0.3, { type: 'triangle', delay: 0.16 });
      } else if (now === 'back' && t - well >= CALM + 6000) show(null);
    }
  }
  box.addEventListener('click', (e) => {
    if (!e.target.closest('[data-known]')) return;
    known = true;
    hub.leave(now);
    show(now);
  });
  everySecond(tick);
}
