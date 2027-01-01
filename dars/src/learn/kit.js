// What all short lessons share: small pieces of HTML and the quiz screen.
import { fa, esc } from '../util.js';
export { fa, esc };

export const act = (name, rest = {}) => ({ type: `learn.${name}`, ...rest });
export const btn = (action, text, kind = '', on) =>
  `<button class="btn ${kind}" data-p="${action.type}-${action.i ?? action.v ?? ''}" ${on === undefined ? '' : `aria-pressed="${on}"`} data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
export const row = (...x) => `<div class="row">${x.join('')}</div>`;
export const words = (h, ...p) => `<h1>${h}</h1>${p.map((x) => (x.startsWith('<') ? x : `<p>${x}</p>`)).join('')}`;
export const hint = (t) => `<p class="hint">${t}</p>`;
export const miss = (t) => `<p class="miss">${t}</p>`;
export const big = (t) => `<p class="total"><b>${t}</b></p>`;
export const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
export const press = (label, name, rest) => ({ label, action: act(name, rest) });
/** To the next screen of the same lesson; stage.js and script.js fill in the number. */
export const go = (to, label) => ({ label, to });
export const lesson = (id, label) => ({ label, action: { type: 'lesson', id } });

/** One card after the other: a small story, two or three answers, and why. */
export function quiz({ id, title, cards, end, beat, note, draw }) {
  const now = (l) => cards[l.g];
  return {
    id, note, cards,
    start: () => ({ g: 0, hit: null }),
    on: {
      pick: (l, { i, told }) => (now(l) && l.hit !== now(l).ok && whole(i, 0, now(l).a.length - 1) ? { ...l, hit: i, ...(told ? { told: true } : {}) } : l),
      next: (l) => (now(l) && l.hit === now(l).ok ? { g: l.g + 1, hit: null } : l),
    },
    good: (l) => !!now(l) && l.hit === now(l).ok,
    bad: (l) => !!now(l) && l.hit !== null && l.hit !== now(l).ok,
    answer: (l) => now(l)?.a[now(l).ok],
    panel(l) {
      const c = now(l);
      if (!c) return words(end[0], end[1]);
      const right = l.hit === c.ok;
      return `<p class="hint">${title}${cards.length > 1 ? ` ${fa(l.g + 1)} از ${fa(cards.length)}` : ''}</p><p class="say">${c.q}</p>` +
        (right ? `<p>${c.why}</p>${row(btn(act('next'), l.g < cards.length - 1 ? 'بعدی' : 'تموم شد', 'main'))}`
          : `${row(...c.a.map((t, i) => btn(act('pick', { i }), t, '', l.hit === i)))}${l.hit === null ? '' : miss(c.no?.[l.hit] ?? 'نه، یه بار دیگه فکر کن.')}`);
    },
    beat(l) {
      const c = now(l);
      if (!c) return beat;
      if (l.hit === c.ok) return { title: l.told ? 'جواب این بود' : 'آره!', say: [c.why, ...(c.more ? [c.more] : [])], next: press('بعدی', 'next') };
      return { title: cards.length > 1 ? `${title} ${fa(l.g + 1)}` : title, say: [l.hit === null ? c.q : 'نه کاملاً. یه بار دیگه بخونش.', '> اول بذار بگه چرا، بعد بزنه.'], next: press('جواب رو نشون بده', 'pick', { i: c.ok, told: true }) };
    },
    draw,
  };
}
