// The buttons beside the small show in the teacher window, for the film.
import { TIME_SCREENS, SHOTS, RULES, READY, castReady, filled } from './state.js';
import { CAST, LOOK, SCENE, KIND } from './words.js';
import { starsOf } from './panel.js';
import { fa, esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
const line = (label, x) => `<div class="set"><b>${label}</b>${x}</div>`;
const field = (type, label, max, value = '') => `<form data-send="${type}"><input name="v" maxlength="${max}" autocomplete="off" aria-label="${label}" placeholder="${label}، بعد Enter" value="${esc(value)}"></form>`;
const file = (text) => `<label class="file"><input type="file" accept="image/*,video/*,audio/*" data-pick hidden>${text}</label>`;
const left = (used, day) => `<p class="tip">امروز ${fa(used)} تا از ${fa(day)} تا عکس کشیده شده.</p>`;

/** @param more {mic, used, day, old}: the recorder here, pictures painted today, is there an earlier film? */
export function timeControls(state, { mic = {}, used = 0, day = 24, old = false } = {}) {
  const { t } = state;
  const painter = t.ai ? left(used, day) : '<p class="tip">عکس‌های آماده همین‌جا توی برنامه‌ان و همیشه کار می‌کنن. نقاشِ اینترنتی که بیاد، دکمه‌ی «بکش!» هم اضافه می‌شه.</p>';
  switch (TIME_SCREENS[state.s]) {
    case 'cast': {
      const load = old && !t.mach ? '<button class="main" data-old>فیلمِ قبلی رو بیار</button>' : '';
      const look = line('شکلِ فیلم', LOOK.map(([x], i) => act({ type: 't.look', i }, x, t.look === i ? 'main' : '')).join(''));
      return load + field('t.mach', `ماشین: ${CAST.mach.start}`, 60, t.mach) + field('t.hero', `قهرمان: ${CAST.hero.start}`, 60, t.hero) + look +
        (castReady(t) ? (t.busy ? '' : t.ai ? act({ type: 't.paint' }, t.cast ? 'یکی دیگه بکش' : 'بکش!', t.cast ? '' : 'main') : '') + act({ type: 't.pic', i: -1, id: READY }, 'عکسِ آماده') + file('عکس از فایل') : '') + painter;
    }
    case 'shots': {
      const s = t.shots[t.i];
      const all = line('صحنه', SCENE.map((x, i) => act({ type: 't.shot', i }, `${fa(i + 1)}. ${x.t}`, i === t.i ? 'main' : t.shots[i].pic ? 'known' : '')).join(''));
      return all + field('t.say', SCENE[t.i].start, 84, s.w) + (t.busy || !s.w || !t.ai ? '' : act({ type: 't.paint' }, s.pic ? 'دوباره بکش' : 'بکش!', s.pic ? '' : 'main')) +
        act({ type: 't.pic', i: t.i, id: READY }, 'عکسِ آماده') + file('عکس یا کلیپ از فایل') + painter + '<p class="tip">عکسی که جای دیگه ساختی رو همین‌جا Ctrl+V بزن یا بکش و بنداز.</p>';
    }
    case 'voice': {
      const s = t.shots[t.i];
      const all = line('صحنه', Array.from({ length: SHOTS }, (_, i) => act({ type: 't.shot', i }, fa(i + 1), i === t.i ? 'main' : t.shots[i].vo ? 'known' : '')).join(''));
      const rec = `<button data-mic class="${mic.phase === 'on' ? 'danger' : ''}">${mic.phase === 'on' ? 'تموم شد' : mic.phase ? 'الان…' : 'ضبط با میکروفونِ خودم'}</button>`;
      return all + rec + (s.vo ? act({ type: 't.play', i: t.i }, 'گوش بده') + act({ type: 't.mute', i: t.i }, 'پاکش کن') : '') + file('فایلِ صدا (مثلاً از روبیکا)') + (mic.error ? `<p class="tip warn">${mic.error}</p>` : '');
    }
    case 'show':
      return field('t.title', 'اسمِ فیلم', 30, t.title) + act({ type: 't.film' }, 'پخشِ فیلمِ یاسین', filled(t) ? 'main' : '') + act({ type: 't.film', sample: true }, 'فیلمِ نمونه', filled(t) ? '' : 'main') + act({ type: 't.stop' }, 'قطعش کن') + line('ستاره‌ی بابا', starsOf(t)) +
        '<button data-sheet>برگه‌ی مدرسه</button><p class="tip">«ذخیره‌ی فیلم» روی مانیتورِ بزرگه: یه بار کامل پخش می‌شه و بعد می‌ره توی دانلودها. تا آخر همون پنجره رو جلو نگه دار.</p>';
    default: {
      const kinds = line('اخلاق', KIND.map(([x], i) => act({ type: 't.kind', i }, x, t.kind === i ? 'main' : '')).join(''));
      return field('t.bot', 'اسمِ مغز', 14, t.bot) + (t.bot ? kinds : '') + (t.kind !== null && t.rules.length < RULES ? field('t.rule', `قانونِ ${fa(t.rules.length + 1)}`, 56) : '') + (t.rules.length ? act({ type: 't.unrule' }, 'قانونِ آخر رو بردار') : '') +
        (t.rules.length === RULES && t.ai ? field('t.ask', 'سؤالی که یاسین می‌پرسه', 90) : '');
    }
  }
}
