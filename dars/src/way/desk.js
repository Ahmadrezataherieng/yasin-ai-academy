// Names, signature and every text of the two pages. They are kept only in the browser of the teacher's laptop:
// never in the lesson's state and never in this (public) repository. When he presses «give it to Yasin», the two
// finished pictures go to the phone through the relay, which passes them on and keeps nothing (media.js).
import { FILES, drawPage, pageJpeg, pagePdf } from './paper.js';
import { keepFile } from '../show.js';
import { esc } from '../util.js';

const KEY = 'dars-names';
/** Field: [label, example, only on this page]. */
export const NAMES = {
  yasin: ['اسمِ کاملِ یاسین', 'اسم و فامیلی'],
  me: ['اسمِ کاملِ خودت', 'اسم و فامیلی'],
  school: ['مدرسه و کلاس', 'می‌تونه خالی بمونه', 'sheet'],
  date: ['تاریخ', 'خالی بمونه، تاریخِ امروز میاد'],
  word: ['یه جمله از طرفِ خودت', 'می‌تونه خالی بمونه', 'cert'],
};
export function names() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}
function keep(change) {
  localStorage.setItem(KEY, JSON.stringify({ ...names(), ...change }));
}

/** Cuts a signature out of a photo: paper becomes clear, ink stays in one dark blue. */
export function inkOnly(c) {
  const g = c.getContext('2d', { willReadFrequently: true });
  const { width: w, height: h } = c;
  const image = g.getImageData(0, 0, w, h);
  const p = image.data;
  const clear = p.some((v, i) => i % 4 === 3 && v < 20); // drawn here, or cut out already
  // paper is never lit evenly: compare every dot with the brightness around it
  const light = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) light[i] = p[i * 4] * 0.3 + p[i * 4 + 1] * 0.59 + p[i * 4 + 2] * 0.11;
  const sum = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) for (let x = 0, row = 0; x < w; x++) sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + (row += light[y * w + x]);
  const r = Math.round(Math.max(w, h) / 16);
  let box = [w, h, -1, -1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const [x0, y0, x1, y1] = [Math.max(0, x - r), Math.max(0, y - r), Math.min(w, x + r + 1), Math.min(h, y + r + 1)];
    const around = (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    const a = clear ? p[i * 4 + 3] : Math.max(0, Math.min(255, ((around - light[i]) / Math.max(40, around) - 0.16) * 1100));
    [p[i * 4], p[i * 4 + 1], p[i * 4 + 2], p[i * 4 + 3]] = [22, 38, 92, a];
    if (a > 90) box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
  }
  if (box[2] < 0) return null;
  g.putImageData(image, 0, 0);
  const out = document.createElement('canvas');
  [out.width, out.height] = [box[2] - box[0] + 9, box[3] - box[1] + 9];
  out.getContext('2d').drawImage(c, 4 - box[0], 4 - box[1]);
  return out.toDataURL('image/png');
}

const TABS = { cert: 'گواهی', sheet: 'برگه‌ی مدرسه' };
/** Ids of the pages that have arrived on his phone. */
const arrived = new Set(JSON.parse(sessionStorage.getItem('dars-arrived') ?? '[]'));

/** The buttons of the two pages in the teacher window, and the editor they open. */
export function desk(root, hub, pictures) {
  const page = (kind, width) => drawPage(kind, hub.state, { names: names(), pictures, width });
  const now = () => JSON.stringify([names(), hub.state.g, hub.state.t?.title]); // what the pages are made of

  // ---- the editor ----
  const box = Object.assign(document.createElement('dialog'), { className: 'editor' });
  box.innerHTML = `<header>${Object.entries(TABS).map(([id, t]) => `<button data-tab="${id}">${t}</button>`).join('')}<p>هر چی بنویسی همون لحظه ذخیره می‌شه. یاسین این‌جا رو نمی‌بینه.</p><button class="main" data-done>تموم شد</button></header>
    <div class="paper"><canvas aria-label="پیش‌نمایش"></canvas><p class="warn" role="status" hidden>متن زیاد شده و روی کاغذ خیلی ریز می‌شه. یه کم کوتاهش کن.</p></div>
    <form class="desk" data-desk autocomplete="off"><h3>اسم‌ها</h3>${Object.entries(NAMES).map(([id, [label, hint, only]]) => `<label ${only ? `data-only="${only}"` : ''}><span>${label}</span><input name="${id}" maxlength="${id === 'word' ? 160 : 60}" placeholder="${hint}"></label>`).join('')}
      <h3>امضا</h3><div class="sign"><canvas data-sign width="600" height="200" aria-label="جای امضا"></canvas><p>این‌جا با موس یا انگشت امضا کن، یا عکسِ امضات رو بده.</p>
      <label class="file">عکسِ امضا<input type="file" accept="image/*" data-signfile></label><button type="button" data-signoff>امضا رو پاک کن</button></div>
      <h3>نمره و همه‌ی متن‌ها</h3><p class="tip">هر خطی رو خالی کنی، از صفحه برداشته می‌شه.</p><div class="texts"></div></form>`;
  root.append(box);
  const $ = (q) => box.querySelector(q);
  let kind = 'cert';
  let later = 0;
  let turn = 0;
  const draw = () => {
    clearTimeout(later);
    later = setTimeout(paint, 160);
  };
  async function paint() {
    const mine = ++turn;
    const c = await page(kind, 1500);
    if (mine !== turn) return; // he has typed on
    const view = $('.paper canvas');
    [view.width, view.height] = [c.width, c.height];
    view.getContext('2d').drawImage(c, 0, 0);
    $('.warn').hidden = !c.tiny;
    const texts = $('.texts');
    const ids = `${kind} ${c.fields.map((x) => x.id)}`;
    if (texts.ids !== ids) {
      texts.ids = ids;
      texts.innerHTML = [...c.fields].sort((a, b) => b.label.includes('نمره') - a.label.includes('نمره')).map((x) => `<div class="text"><label><span>${esc(x.label)}</span>${x.most > 120 ? `<textarea name="${x.id}" rows="${x.most > 200 ? 4 : 2}" maxlength="${x.most}"></textarea>` : `<input name="${x.id}" maxlength="${x.most}">`}</label><button type="button" data-auto="${x.id}" hidden>برگرد به قبلی</button></div>`).join('');
    }
    for (const x of c.fields) {
      const field = texts.querySelector(`[name="${x.id}"]`);
      if (field !== document.activeElement && field.value !== x.text) field.value = x.text;
      const back = texts.querySelector(`[data-auto="${x.id}"]`);
      back.hidden = x.text === x.auto;
      back.title = x.auto;
    }
    tell();
  }
  function open(which) {
    kind = which;
    for (const b of box.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed', b.dataset.tab === kind);
    for (const x of box.querySelectorAll('[data-only]')) x.hidden = x.dataset.only !== kind;
    const mine = names();
    for (const id of Object.keys(NAMES)) $(`[name="${id}"]`).value = mine[id] ?? '';
    box.dataset.kind = kind;
    if (!box.open) box.showModal();
    showSign(box);
    $('form').scrollTop = 0;
    paint();
  }
  const write = (id, text) => {
    const all = { ...names().text };
    if (text === null) delete all[id];
    else all[id] = text;
    keep({ text: all });
  };
  box.addEventListener('keydown', (e) => e.stopPropagation()); // Enter and the arrows turn no page while he writes
  box.addEventListener('paste', (e) => e.stopPropagation());
  box.addEventListener('close', () => tell());
  box.addEventListener('submit', (e) => (e.preventDefault(), e.stopPropagation()));
  box.addEventListener('input', (e) => {
    const { name, value } = e.target;
    if (!name) return;
    if (name in NAMES) keep({ [name]: value.trim() });
    else write(name, value.trim());
    draw();
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.tab) open(b.dataset.tab);
    if ('done' in b.dataset) box.close();
    if ('signoff' in b.dataset) keep({ sign: '' }), draw(), showSign(box);
    if (b.dataset.auto) write(b.dataset.auto, null), b.focus(), paint();
  });

  const pad = (e) => e.target.closest?.('[data-sign]');
  const place = (c, e) => {
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * c.width, ((e.clientY - r.top) / r.height) * c.height];
  };
  let last = null;
  box.addEventListener('pointerdown', (e) => {
    const c = pad(e);
    if (!c) return;
    if (!c.fresh) c.getContext('2d').clearRect(0, 0, c.width, c.height), (c.fresh = true); // a new signature, not one more line on the old one
    c.setPointerCapture(e.pointerId);
    last = place(c, e);
  });
  box.addEventListener('pointermove', (e) => {
    const c = pad(e);
    if (!c || !last) return;
    const g = c.getContext('2d');
    const now = place(c, e);
    Object.assign(g, { strokeStyle: '#16265c', lineWidth: 6, lineCap: 'round' });
    g.beginPath();
    g.moveTo(...last);
    g.lineTo(...now);
    g.stroke();
    last = now;
  });
  box.addEventListener('pointerup', (e) => {
    const c = pad(e);
    if (!c || !last) return;
    last = null;
    const copy = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height });
    copy.getContext('2d').drawImage(c, 0, 0);
    const sign = inkOnly(copy);
    if (sign) keep({ sign }), draw();
  });
  box.addEventListener('change', async (e) => {
    if (!e.target.matches('[data-signfile]') || !e.target.files[0]) return;
    const image = await createImageBitmap(e.target.files[0]).catch(() => null);
    e.target.value = '';
    const tip = box.querySelector('.sign p');
    if (!image) return void (tip.textContent = 'این عکس باز نشد. یه عکسِ JPG یا PNG بده.');
    const k = Math.min(1, 1000 / Math.max(image.width, image.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * k), height: Math.round(image.height * k) });
    c.getContext('2d').drawImage(image, 0, 0, c.width, c.height);
    const sign = inkOnly(c);
    if (!sign) return void (tip.textContent = 'توی این عکس امضایی پیدا نکردم. روی کاغذِ سفید با خودکارِ پررنگ امضا کن.');
    keep({ sign });
    draw();
    showSign(box);
  });
  // ---- giving the pages to him ----
  /** The line under the buttons: who has what. */
  function tell() {
    const line = root.querySelector('[data-deskline]');
    if (!line) return;
    const { give } = hub.state.m;
    const old = give && sessionStorage.getItem('dars-given') !== now();
    const words = !give ? 'یاسین هنوز هیچی نمی‌بینه. اسم‌ها و امضا فقط توی همین مرورگرن، تا وقتی «بده به یاسین» رو بزنی.'
      : old ? 'بعد از دادن چیزی عوض شده. یاسین هنوز نسخه‌ی قبلی رو داره؛ «دوباره بده به یاسین» رو بزن.'
        : Object.values(give).every((id) => arrived.has(id)) ? 'هر دو صفحه به گوشیِ یاسین رسید. خودش می‌تونه ذخیره‌شون کنه.'
          : 'داره می‌ره به گوشیِ یاسین. اگه تا دو دقیقه نرسید، PDF رو خودت براش بفرست.';
    if (line.textContent !== words) line.textContent = words;
    line.classList.toggle('warn', !!old);
  }
  hub.on('got', (id) => {
    arrived.add(id);
    sessionStorage.setItem('dars-arrived', JSON.stringify([...arrived].slice(-20)));
    tell();
  });
  const forget = () => Object.values(hub.state.m.give ?? {}).forEach((id) => hub.drop(id));
  let giving = false;
  async function give() {
    if (giving) return;
    giving = true;
    try {
      const made = now();
      // 200 dots per inch: sharp on paper, and still small enough for a weak line
      const blobs = await Promise.all([['cert', 2339], ['sheet', 1654]].map(async ([kind, width]) => pageJpeg(await page(kind, width), 0.82)));
      forget();
      const [cert, sheet] = blobs.map((blob) => hub.keep(blob));
      sessionStorage.setItem('dars-given', made);
      hub.dispatch({ type: 'm.give', cert, sheet });
    } finally {
      giving = false;
    }
  }

  let sure = 0;
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.edit) open(b.dataset.edit);
    if ('give' in b.dataset || b.dataset.act === '{"type":"m.give"}') give();
    if ('takeback' in b.dataset) forget(), hub.dispatch({ type: 'm.give', off: true });
    if ('clear' in b.dataset) {
      if (Date.now() - sure > 6000) {
        sure = Date.now();
        b.textContent = 'همه‌ی ستاره‌ها پاک می‌شن. مطمئنی؟';
        return void setTimeout(() => (b.textContent = 'همه‌ی ستاره‌ها از اول'), 6000);
      }
      sure = 0;
      hub.dispatch({ type: 'm.clear' });
      b.textContent = 'پاک شد';
    }
    if (b.dataset.pdf) {
      const words = b.textContent;
      b.textContent = 'دارم می‌سازمش…';
      const { pdf } = b.dataset;
      keepFile(await pagePdf(await pageJpeg(await page(pdf, pdf === 'cert' ? 3508 : 2480))), FILES[pdf]);
      b.textContent = words;
    }
  });
  return { tell };
}
function showSign(root) {
  const c = root.querySelector('[data-sign]');
  if (!c) return;
  c.fresh = false;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  const { sign } = names();
  if (!sign) return;
  const image = new Image();
  image.onload = () => {
    const k = Math.min((c.width - 40) / image.width, (c.height - 30) / image.height);
    g.drawImage(image, (c.width - image.width * k) / 2, (c.height - image.height * k) / 2, image.width * k, image.height * k);
  };
  image.src = sign;
}
