// One page for school: what was made, how, and with which tools. As a picture.
import { READY } from './state.js';
import { LOOK, SCENE } from './words.js';
import { cover, still } from './film.js';
import { fa } from '../util.js';

const W = 1240;
const H = 1754;

function wrap(g, words, width) {
  const out = [''];
  for (const word of String(words).split(' ')) {
    const longer = out.at(-1) ? `${out.at(-1)} ${word}` : word;
    if (g.measureText(longer).width > width && out.at(-1)) out.push(word);
    else out[out.length - 1] = longer;
  }
  return out;
}

export async function drawSheet(t, pictures, orders = {}) {
  await Promise.all(['400 60px Lalezar', '600 30px Vazirmatn'].map((f) => document.fonts.load(f, 'یاسین'))).catch(() => {});
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const g = c.getContext('2d');
  const write = (words, x, y, size, { color = '#12322f', font = 'Vazirmatn', weight = 600, width = 1100, max = 3, gap = 1.5, rtl = true } = {}) => {
    g.font = `${weight} ${size}px ${font}, Vazirmatn`;
    g.direction = rtl ? 'rtl' : 'ltr';
    g.textAlign = rtl ? 'right' : 'left';
    g.textBaseline = 'top';
    g.fillStyle = color;
    const rows = wrap(g, words, width);
    rows.slice(0, max).forEach((r, i) => g.fillText(i === max - 1 && rows.length > max ? `${r}…` : r, x, y + i * size * gap));
    return y + Math.min(rows.length, max) * size * gap;
  };
  g.fillStyle = '#faf6ec';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#16423f';
  g.fillRect(0, 0, W, 232);
  write(t.title || 'ماشینِ زمانِ یاسین', W - 70, 38, 84, { color: '#ffc04d', font: 'Lalezar', weight: 400, max: 1, gap: 1.3 });
  write('فیلمی از یاسین، ساخته‌شده با کمکِ هوش مصنوعی', W - 70, 158, 32, { color: '#fff6e4' });
  let y = 268;
  const box = { w: 336, h: 189 };
  for (let i = 0; i < 5; i++) {
    const s = t.shots[i];
    const image = s.pic && s.pic !== READY ? pictures.image(s.pic) : still(i);
    if (image) cover(g, image, { x: W - 70 - box.w, y, ...box });
    const x = W - 70 - box.w - 34;
    let yy = write(`${fa(i + 1)}. ${SCENE[i].t}`, x, y - 4, 36, { font: 'Lalezar', weight: 400, color: '#a33420', max: 1, gap: 1.35, width: 690 });
    yy = write(s.w || SCENE[i].told, x, yy, 27, { width: 690, max: 2 });
    const how = !s.pic || s.pic === READY ? 'عکسِ آماده' : orders[s.pic] ?? 'عکس یا کلیپی که خودمون گذاشتیم';
    if (orders[s.pic]) write(how, 70, yy + 8, 17, { rtl: false, color: '#56625f', weight: 500, width: 690, max: 4, gap: 1.35 });
    else write(how, x, yy + 8, 20, { color: '#56625f', width: 690, max: 1 });
    y += box.h + 24;
  }
  g.fillStyle = '#efe9da';
  g.fillRect(70, y + 4, W - 140, 2);
  y += 22;
  y = write('چطوری ساختمش؟', W - 70, y, 42, { font: 'Lalezar', weight: 400, color: '#14504b', max: 1 });
  const real = t.shots.some((s) => orders[s.pic]);
  const steps = [
    'قصه رو خودم گفتم: پنج صحنه، هر کدوم یه جمله.',
    real ? 'یه هوش مصنوعی جمله‌م رو کرد یه دستورِ دقیقِ انگلیسی. به این دستور می‌گن «پرامپت».' : 'صحنه‌ها رو توی برنامه‌ی فیلم‌ساز چیدم.',
    ...(real ? [`یه هوش مصنوعیِ دیگه از روی پرامپت نقاشی کشید، به شکلِ «${LOOK[t.look ?? 0][0]}». هر کدوم رو نخواستم، دوباره کشید.`] : []),
    ...(t.shots.some((s) => s.vo) ? ['قصه رو با صدای خودم ضبط کردم.'] : []),
    'برنامه عکس‌ها، صدا و آهنگ رو کرد یه فیلم.',
  ];
  steps.forEach((x, i) => (y = write(`${fa(i + 1)}. ${x}`, W - 70, y + 2, 25, { max: 2, gap: 1.45 })));
  if (real) y = write('ابزارها: Gemma 4 (نوشتنِ پرامپت)، FLUX.2 klein (نقاشی)، روی Cloudflare Workers AI', W - 70, y + 10, 22, { color: '#56625f', max: 1 });
  write('تخت جمشیدِ این فیلم خیال‌پردازیه، عکسِ واقعی نیست.', W - 70, Math.min(H - 52, y + 8), 21, { color: '#a33420', max: 1 });
  return c;
}

export async function saveSheet(t, pictures) {
  let orders = {};
  try {
    orders = JSON.parse(localStorage.getItem('dars-orders')) ?? {};
  } catch {}
  const all = () => t.shots.filter((s) => s.pic && s.pic !== READY).map((s) => pictures.get(s.pic)); // asks for them too
  for (let i = 0; i < 80 && !all().every((x) => x.image || x.lost); i++) await new Promise((r) => setTimeout(r, 100));
  const c = await drawSheet(t, pictures, orders);
  const blob = await new Promise((done) => c.toBlob(done, 'image/png'));
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'barge-madrese-yasin.png' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
