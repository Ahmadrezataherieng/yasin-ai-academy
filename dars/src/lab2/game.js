// The game maker: a real game, its real code. A knob changes the code, the code
// changes the game, at once.
import { fa, esc } from '../util.js';
import { studio, btn, tabs, keep, kept } from './ui.js';
import { GAMES, Runner, knobs, turn } from './run.js';

const PICTURES = ['🦊', '🐱', '🐢', '🦖', '🤖', '👻', '🐙', '🚲'];
const THINGS = ['🍕', '🧦', '🍉', '🎈', '⚽', '🌵', '🧀', '👟'];
const SKIES = [['skyblue', 'آبی'], ['lightgreen', 'سبز'], ['midnightblue', 'شب'], ['pink', 'صورتی'], ['gold', 'طلایی']];
const NAMES = {
  hero: ['قهرمان', PICTURES], food: ['خوراکی', THINGS], enemy: ['دشمن', THINGS], sky: ['آسمون', SKIES.map((s) => s[0])],
  speed: ['تندی', 1, 15, 1], size: ['اندازه', 20, 160, 10], every: ['چند قدم یه‌بار', 5, 120, 5], goal: ['برد با چند امتیاز', 1, 50, 1], seconds: ['چند ثانیه وقت', 5, 120, 5],
};

export function gameStudio(box, { sound, made = () => {} }) {
  const old = kept('game');
  let which = GAMES.find((x) => x.id === old?.which) ?? GAMES[0];
  const codes = Object.fromEntries(GAMES.map((x) => [x.id, typeof old?.codes?.[x.id] === 'string' ? old.codes[x.id].slice(0, 20000) : x.code]));
  let tab = 'knobs';
  let run = null;
  let now = null; // the last picture of the game
  let state = 'ready'; // ready, on, win, lose, wrong
  let note = '';
  let hot = '';
  let me = { x: 200, y: 340 };
  let tap = null;
  let keys = new Set();
  let rest = 0;
  let last = performance.now();
  let alive = true;
  const code = () => codes[which.id];
  const save = () => keep('game', { which: which.id, codes });

  const ui = studio(box, 'game', {
    which(v) { takeCode(); which = GAMES.find((x) => x.id === v); save(); hot = ''; note = ''; halt(); side(); },
    tab(v) { takeCode(); tab = v; side(); },
    start() { takeCode(); start(); },
    reset() { codes[which.id] = which.code; hot = ''; note = 'کدِ اول برگشت.'; save(); halt(); side(); },
    knob(v) {
      const [name, way] = v.split(':');
      const k = knobs(code()).find((x) => x.name === name);
      if (!k) return;
      let value;
      if (typeof k.value === 'string') {
        const list = NAMES[name]?.[1] ?? PICTURES;
        value = list[(list.indexOf(k.value) + +way + list.length) % list.length] ?? list[0];
      } else {
        const [, min, max, by] = NAMES[name] ?? [0, -999, 999, 1];
        value = Math.min(max, Math.max(min, +(k.value + way * by).toFixed(2)));
      }
      codes[which.id] = turn(code(), name, value);
      hot = name;
      save();
      side();
      ui.$(`[data-v="${v}"]`)?.focus();
      if (state !== 'ready') start();
      else halt();
    },
  }, sound);

  ui.page.innerHTML = `<div class="two"><div class="card"><div class="line2" data-which></div><canvas class="play" width="800" height="800" tabindex="0" aria-label="صفحه‌ی بازی"></canvas>
    <div class="line2"><b class="grow" data-score aria-live="polite"></b>${btn('start', 'شروع', 'main')}</div></div><div class="card" data-side></div></div>`;
  const canvas = ui.$('canvas');
  const g = canvas.getContext('2d');

  function takeCode() {
    const t = ui.$('textarea');
    if (t && t.value !== code()) (codes[which.id] = t.value), save();
  }
  function halt() { run?.stop(); run = null; now = null; state = 'ready'; paint(); }
  function start() {
    run?.stop();
    now = null;
    tap = null;
    me = { x: 200, y: 340 };
    state = 'on';
    rest = 0;
    say('');
    run = new Runner(code(), {
      picture(d) {
        now = d;
        d.sounds.forEach((s) => sound.play(s));
        if (d.end === 'win') made();
        if (d.end) (state = d.end), run.stop(), sound.play(d.end === 'win' ? 'good' : 'bad');
        paint();
      },
      wrong(text, line) {
        state = 'wrong';
        sound.play('bad');
        if (tab !== 'code') (tab = 'code'), side();
        say(line ? `خطِ ${fa(line)}: ${text}` : text, 'bad');
        const t = ui.$('textarea');
        if (line && t) {
          const rows = t.value.split('\n');
          const at = rows.slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
          t.focus({ preventScroll: true });
          t.setSelectionRange(at, at + rows[line - 1].length);
          t.scrollTop = (line - 4) * 25;
        }
        ui.$('[data-note]').scrollIntoView({ block: 'nearest' });
        paint();
      },
    });
    paint();
  }
  function say(text, kind = 'small') {
    note = text;
    const n = ui.$('[data-note]');
    if (n) (n.textContent = text), (n.className = kind);
  }

  function paint() {
    const s = canvas.width / 400;
    g.setTransform(s, 0, 0, s, 0, 0);
    g.fillStyle = '#bfe6f5';
    g.fillRect(0, 0, 400, 400);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.direction = 'rtl';
    for (const [what, a, b, c, d] of now?.out ?? []) {
      if (what === 'b') (g.fillStyle = '#fff'), (g.fillStyle = a), g.fillRect(0, 0, 400, 400);
      else if (!(d > 0 && d < 2000)) continue;
      else if (what === 'p') (g.font = `${d}px Vazirmatn, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`), (g.fillStyle = '#17233f'), g.fillText(a, b, c);
      else (g.fillStyle = a), g.beginPath(), g.arc(b, c, d / 2, 0, 7), g.fill();
    }
    if (state !== 'on') {
      g.fillStyle = '#17233fd9';
      g.fillRect(0, 140, 400, 120);
      g.fillStyle = '#fff';
      g.font = '400 44px Lalezar, Vazirmatn';
      g.fillText({ ready: which.name, win: 'بردی!', lose: 'این دفعه نشد!', wrong: 'کد گیر کرد' }[state], 200, 182);
      g.font = '700 19px Vazirmatn';
      g.fillText({ ready: which.text, win: 'حالا سخت‌ترش کن.', lose: 'بزن تا از اول، یا آسون‌ترش کن.', wrong: 'کدِ کنار رو نگاه کن.' }[state], 200, 230);
    }
    ui.$('[data-score]').textContent = now ? `امتیاز: ${fa(now.score)}` : '';
    ui.$('[data-do=start]').textContent = state === 'ready' ? 'شروع' : 'از اول';
    canvas.dataset.state = state;
  }

  function side() {
    ui.$('[data-which]').innerHTML = GAMES.map((x) => btn('which', x.name, x === which ? 'on' : 'calm', x.id)).join('');
    const list = knobs(code());
    ui.el.classList.toggle('stay', tab === 'knobs'); // the game stays in sight while the knobs are scrolled
    ui.$('[data-side]').innerHTML = `${tabs([['knobs', 'پیچ‌ها'], ['code', 'کد']], tab)}${tab === 'knobs'
      ? `<p class="say">هر پیچ، یه خط از کدِ واقعیه.</p>${list.map((k) => `<div class="knob ${hot === k.name ? 'hot' : ''}"><div><b>${NAMES[k.name]?.[0] ?? esc(k.name)}</b><code>${esc(k.line)}</code></div>${btn('knob', '−', 'calm', `${k.name}:-1`)}<output>${typeof k.value === 'number' ? fa(k.value, 2) : esc(SKIES.find((s) => s[0] === k.value)?.[1] ?? k.value)}</output>${btn('knob', '+', 'calm', `${k.name}:1`)}</div>`).join('') || '<p>توی کد هیچ خطی مثل let speed = 4 نیست، پس پیچی هم نیست.</p>'}`
      : `<p class="say">عوضش کن و «اجرا» رو بزن. خرابش کنی هم مهم نیست.</p><p class="${state === 'wrong' ? 'bad' : 'small'}" data-note aria-live="polite">${esc(note)}</p><textarea class="code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="کدِ بازی">${esc(code())}</textarea>
        <div class="line2">${btn('start', 'اجرا', 'main')}${btn('reset', 'کدِ اول رو برگردون', 'calm')}</div>`}`;
    ui.el.querySelectorAll('[data-side] [data-do=knob]').forEach((b) => b.setAttribute('aria-label', `${NAMES[b.dataset.v.split(':')[0]]?.[0] ?? b.dataset.v.split(':')[0]} ${b.textContent === '+' ? 'بیشتر' : 'کمتر'}`));
  }

  const where = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 400, y: ((e.clientY - r.top) / r.height) * 400 };
  };
  const hold = (v) => Math.min(385, Math.max(15, v));
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'on') return takeCode(), start();
    tap = where(e);
    me.x = hold(tap.x);
  });
  canvas.addEventListener('pointermove', (e) => (me.x = hold(where(e).x)));
  const arrows = (e) => {
    if (!/^Arrow(Left|Right)$/.test(e.key) || e.target.matches?.('input, textarea')) return;
    if (state === 'on') e.preventDefault();
    if (e.type === 'keydown') keys.add(e.key);
    else keys.delete(e.key);
  };
  addEventListener('keydown', arrows);
  addEventListener('keyup', arrows);
  ui.el.addEventListener('input', (e) => e.target.matches('textarea') && takeCode());

  const loop = (t) => {
    if (!alive) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    if (state !== 'on' || !run) return;
    me.x = hold(me.x + (keys.has('ArrowRight') - keys.has('ArrowLeft')) * 420 * dt);
    rest = Math.min(0.1, rest + dt);
    const n = Math.floor(rest * 60 + 1e-6);
    if (n && run.step(n, { ...me, tap })) (rest -= n / 60), (tap = null);
  };
  side();
  paint();
  requestAnimationFrame(loop);
  return () => {
    takeCode();
    alive = false;
    run?.stop();
    removeEventListener('keydown', arrows);
    removeEventListener('keyup', arrows);
    box.replaceChildren();
  };
}
