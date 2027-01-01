// The 3 x 3 filter: nine numbers of his own, the picture changes at once, and
// the magnifier shows the real sum behind a single dot.
import { fa } from '../util.js';
import { studio, btn, square, keep, kept } from './ui.js';
import { JOBS, READY, SIZE, filter, near, share } from './kernel.js';

const MOST = 9;
/** Ready pictures, painted in code: with standing, lying, round and slanted edges. */
const SCENES = {
  house(g) {
    g.fillStyle = '#8fd3ff'; g.fillRect(0, 0, 96, 66);
    g.fillStyle = '#4fae5b'; g.fillRect(0, 66, 96, 30);
    g.fillStyle = '#ffd23e'; g.beginPath(); g.arc(78, 17, 10, 0, 7); g.fill();
    g.fillStyle = '#f4e4c8'; g.fillRect(20, 42, 46, 36);
    g.fillStyle = '#c2402a'; g.beginPath(); g.moveTo(13, 43); g.lineTo(43, 17); g.lineTo(73, 43); g.fill();
    g.fillStyle = '#6a3f22'; g.fillRect(37, 56, 13, 22);
    g.fillStyle = '#2c5f9e'; g.fillRect(24, 50, 9, 9); g.fillRect(54, 50, 9, 9);
  },
  cat(g) {
    g.fillStyle = '#d9c7ff'; g.fillRect(0, 0, 96, 96);
    g.fillStyle = '#e8862e';
    for (const s of [1, -1]) { g.beginPath(); g.moveTo(48 + s * 30, 46); g.lineTo(48 + s * 27, 13); g.lineTo(48 + s * 6, 30); g.fill(); }
    g.beginPath(); g.arc(48, 54, 30, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(48, 68, 14, 10, 0, 0, 7); g.fill();
    g.fillStyle = '#1c2a18'; for (const x of [36, 60]) { g.beginPath(); g.ellipse(x, 48, 4, 7, 0, 0, 7); g.fill(); }
    g.fillStyle = '#d4486a'; g.beginPath(); g.moveTo(43, 61); g.lineTo(53, 61); g.lineTo(48, 67); g.fill();
    g.strokeStyle = '#3b2412'; g.lineWidth = 1.3;
    for (const s of [1, -1]) for (const d of [-3, 2, 7]) { g.beginPath(); g.moveTo(48 + s * 16, 66 + d / 3); g.lineTo(48 + s * 41, 64 + d); g.stroke(); }
  },
};

export function filterStudio(box, { sound }) {
  const old = kept('filter');
  const safe = Array.isArray(old?.k) && old.k.length === 9 && old.k.every((v) => Number.isInteger(v) && Math.abs(v) <= MOST);
  let k = safe ? old.k : READY[0].k.slice();
  const done = new Set(Array.isArray(old?.done) ? old.done.filter((i) => JOBS[i]) : []);
  let cell = 4;
  let spot = [20, 42];
  let note = '';
  let pressed = false;
  let asked = 0;
  const from = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE });
  const g = from.getContext('2d', { willReadFrequently: true });
  SCENES.house(g);
  let data = g.getImageData(0, 0, SIZE, SIZE).data;
  let result = data;

  const ui = studio(box, 'filter', {
    ready(v) { k = READY.find((r) => r.id === v).k.slice(); show(); },
    cell(v) { cell = +v; show(); },
    less() { k[cell] = Math.max(-MOST, k[cell] - 1); show(); },
    more() { k[cell] = Math.min(MOST, k[cell] + 1); show(); },
    zero() { k.fill(0); show(); },
    scene(v) { asked++; SCENES[v](g); note = ''; load(); },
  }, sound);
  function load() { data = g.getImageData(0, 0, SIZE, SIZE).data; show(); }

  ui.page.innerHTML = `<p class="say">کامپیوتر برای هر نقطه، خودش و ۸ تا همسایه‌ش رو در این ۹ تا عدد ضرب می‌کنه و جمع می‌زنه.</p>
    <div class="two"><div class="card"><div class="pics"><figure><canvas width="${SIZE}" height="${SIZE}" data-pic="0" aria-label="عکسِ اول"></canvas>قبل</figure><figure><canvas width="${SIZE}" height="${SIZE}" data-pic="1" aria-label="عکس بعد از فیلتر"></canvas>بعد</figure></div>
      <p class="small">انگشتت رو روی عکس بکش: ذره‌بین حسابِ همون نقطه رو نشون می‌ده.</p><p class="sum2" data-sum></p>
      <div class="line2">${btn('scene', 'خونه', 'calm', 'house')}${btn('scene', 'گربه', 'calm', 'cat')}<label class="b calm" style="display:grid;place-items:center">عکسِ خودم<input type="file" accept="image/*" hidden></label></div><p class="small" data-note aria-live="polite"></p></div>
    <div class="card"><div class="nine">${k.map((_, i) => `<button type="button" data-do="cell" data-v="${i}"></button>`).join('')}</div>
      <div class="line2" style="justify-content:center">${btn('more', '+۱')}<b data-cell style="min-width:4.5em;text-align:center"></b>${btn('less', '−۱')}${btn('zero', 'همه صفر', 'calm')}</div>
      <div class="line2">${READY.map((r) => btn('ready', r.name, 'calm', r.id)).join('')}</div><p class="small" data-what></p>
      <div data-jobs style="display:grid;gap:6px"></div></div></div>`;

  function show() {
    result = filter(data, k);
    ui.el.querySelectorAll('.nine button').forEach((b, i) => {
      b.textContent = `${k[i] < 0 ? '−' : ''}${fa(Math.abs(k[i]))}`;
      b.className = `${k[i] > 0 ? 'plus' : k[i] < 0 ? 'minus' : ''} ${i === cell ? 'on' : ''}`;
      b.setAttribute('aria-label', `خونه‌ی ${fa(i + 1)}: ${k[i] < 0 ? 'منفی ' : ''}${fa(Math.abs(k[i]))}`);
    });
    ui.$('[data-cell]').textContent = `خونه‌ی ${fa(cell + 1)}`;
    const ready = READY.find((r) => r.k.every((v, i) => v === k[i]));
    ui.el.querySelectorAll('[data-do=ready]').forEach((b) => b.classList.toggle('on', b.dataset.v === ready?.id));
    ui.$('[data-what]').textContent = ready?.text ?? 'این فیلترِ خودته!';
    ui.$('[data-note]').textContent = note;
    JOBS.forEach((j, i) => { if (!done.has(i) && j.ok(k)) done.add(i), sound.play('good'); });
    ui.$('[data-jobs]').innerHTML = JOBS.map((j, i) => `<div class="job ${done.has(i) ? 'ok' : ''}"><i>${done.has(i) ? '✓' : fa(i + 1)}</i>${j.text}</div>`).join('');
    keep('filter', { k, done: [...done] });
    paint();
  }
  function paint() {
    const [x, y] = spot;
    ui.el.querySelectorAll('[data-pic]').forEach((c, i) => {
      const p = c.getContext('2d');
      p.putImageData(new ImageData(new Uint8ClampedArray(i ? result : data), SIZE, SIZE), 0, 0);
      p.lineWidth = 1;
      p.strokeStyle = '#fff';
      p.strokeRect(x - 2.5, y - 2.5, 6, 6);
      p.strokeStyle = '#d4145a';
      p.strokeRect(x - 1.5, y - 1.5, 4, 4);
    });
    // the sum for the red part of the dot, number by number
    const spots = near(x, y);
    const parts = spots.map((at, i) => [data[at * 4], k[i]]).filter(([, w]) => w);
    const sum = parts.reduce((s, [v, w]) => s + v * w, 0);
    const by = share(k);
    const real = result[(y * SIZE + x) * 4];
    const num = (v) => `${v < 0 ? '−' : ''}${fa(Math.abs(v))}`;
    ui.$('[data-sum]').textContent = `${parts.length ? parts.map(([v, w], i) => `${i ? (w < 0 ? ' − ' : ' + ') : w < 0 ? '−' : ''}${fa(v)}×${fa(Math.abs(w))}`).join('') : '۰'} = ${num(sum)}${by > 1 ? ` ÷ ${fa(by)} = ${fa(Math.round(sum / by))}` : ''}${sum / by < 0 ? ' → ۰' : Math.round(sum / by) > 255 ? ' → ۲۵۵' : ''}`;
    ui.$('[data-sum]').dataset.real = real;
  }
  const look = (e) => {
    const c = e.target.closest?.('[data-pic]');
    if (!c || (e.type === 'pointermove' && !pressed && e.pointerType !== 'mouse')) return;
    const r = c.getBoundingClientRect();
    spot = [e.clientX - r.left, e.clientY - r.top].map((v, i) => Math.min(SIZE - 1, Math.max(0, Math.floor((v / (i ? r.height : r.width)) * SIZE))));
    paint();
  };
  ui.el.addEventListener('pointerdown', (e) => { pressed = true; look(e); });
  ui.el.addEventListener('pointermove', look);
  const up = () => (pressed = false);
  addEventListener('pointerup', up);
  ui.el.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const mine = ++asked;
    try {
      const c = await square(file, SIZE);
      if (mine !== asked) return;
      g.drawImage(c, 0, 0);
      note = 'عکست فقط همین‌جاست، هیچ‌جا فرستاده نمی‌شه.';
    } catch {
      note = 'این فایل عکس نبود. یکی دیگه انتخاب کن.';
    }
    e.target.value = '';
    load();
  });
  show();
  return () => {
    removeEventListener('pointerup', up);
    box.replaceChildren();
  };
}
