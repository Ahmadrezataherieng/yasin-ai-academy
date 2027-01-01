// Names and signature for the two pages. They are kept only in the browser of the teacher's laptop:
// never in the lesson's state, so they never reach the relay, a phone or this (public) repository.
import { drawPage, pagePdf } from './paper.js';

const KEY = 'dars-names';
/** Field: [label, example]. */
export const NAMES = {
  yasin: ['اسمِ کاملِ یاسین', 'اسم و فامیلی'],
  me: ['اسمِ کاملِ خودت', 'اسم و فامیلی'],
  school: ['مدرسه و کلاس', 'می‌تونه خالی بمونه'],
  date: ['تاریخ', 'خالی بمونه، تاریخِ امروز میاد'],
  word: ['یه جمله از طرفِ خودت', 'می‌تونه خالی بمونه'],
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

/** Calls back when another window changed the names. */
export const onNames = (fn) => addEventListener('storage', (e) => e.key === KEY && fn());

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

/** The fields, the signature and the two files in the teacher window. `changed` redraws the small copies there. */
export function desk(root, hub, pictures, changed) {
  const pad = (e) => e.target.closest?.('[data-sign]');
  const place = (c, e) => {
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * c.width, ((e.clientY - r.top) / r.height) * c.height];
  };
  let last = null;
  root.addEventListener('input', (e) => {
    if (!e.target.closest('[data-desk]')) return;
    keep({ [e.target.name]: e.target.value.trim() });
    changed();
  });
  root.addEventListener('submit', (e) => e.target.matches('[data-desk]') && (e.preventDefault(), e.stopPropagation(), document.activeElement?.blur()), true);
  root.addEventListener('pointerdown', (e) => {
    const c = pad(e);
    if (!c) return;
    if (!c.fresh) c.getContext('2d').clearRect(0, 0, c.width, c.height), (c.fresh = true); // a new signature, not one more line on the old one
    c.setPointerCapture(e.pointerId);
    last = place(c, e);
  });
  root.addEventListener('pointermove', (e) => {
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
  root.addEventListener('pointerup', (e) => {
    const c = pad(e);
    if (!c || !last) return;
    last = null;
    const copy = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height });
    copy.getContext('2d').drawImage(c, 0, 0);
    const sign = inkOnly(copy);
    if (sign) keep({ sign }), changed();
  });
  root.addEventListener('change', async (e) => {
    if (!e.target.matches('[data-signfile]') || !e.target.files[0]) return;
    const image = await createImageBitmap(e.target.files[0]).catch(() => null);
    e.target.value = '';
    const tip = root.querySelector('.sign p');
    if (!image) return void (tip.textContent = 'این عکس باز نشد. یه عکسِ JPG یا PNG بده.');
    const k = Math.min(1, 1000 / Math.max(image.width, image.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * k), height: Math.round(image.height * k) });
    c.getContext('2d').drawImage(image, 0, 0, c.width, c.height);
    const sign = inkOnly(c);
    if (!sign) return void (tip.textContent = 'توی این عکس امضایی پیدا نکردم. روی کاغذِ سفید با خودکارِ پررنگ امضا کن.');
    keep({ sign });
    changed();
    showSign(root);
  });
  let sure = 0;
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('signoff' in b.dataset) keep({ sign: '' }), changed(), showSign(root);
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
      const kind = b.dataset.pdf;
      const url = URL.createObjectURL(await pagePdf(await drawPage(kind, hub.state, { names: names(), pictures, width: kind === 'cert' ? 3508 : 2480 })));
      const a = Object.assign(document.createElement('a'), { href: url, download: kind === 'cert' ? 'govahi-yasin.pdf' : 'barge-madrese-yasin.pdf' });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      b.textContent = words;
    }
  });
}
/** Puts what is kept on this laptop into the fields and on the pad. */
export function fillDesk(root) {
  const mine = names();
  for (const field of root.querySelectorAll('[data-desk] input')) field.value = mine[field.name] ?? '';
  showSign(root);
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
