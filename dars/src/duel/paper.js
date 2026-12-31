// Everything that is written on the big board, the certificate for Yasin and
// the sheet with the golden answers. Also saved as pictures.
import { DUEL_SCREENS, STARS, owner, question, winner } from './state.js';
import { CARDS, SETS } from './questions.js';
import { fa } from '../util.js';

export const BOARD = { w: 1040, h: 600 };
const FONT = 'Lalezar, Vazirmatn, Tahoma';
const NIGHT = '#0d1533';
const GOLD = '#ffc04d';
const CREAM = '#fff6e4';
export const COLORS = ['#38c6b4', '#ff7a5c'];

export function text(g, words, x, y, size, color = CREAM, { width = 960, align = 'center', font = FONT, weight = 400 } = {}) {
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.direction = 'rtl';
  g.fillStyle = color;
  g.fillText(words, x, y, width);
}

/** Breaks words into lines and returns them. */
function lines(g, words, width, size, font, weight) {
  g.font = `${weight} ${size}px ${font}`;
  g.direction = 'rtl';
  const out = [''];
  for (const word of words.split(' ')) {
    const longer = out.at(-1) ? `${out.at(-1)} ${word}` : word;
    if (g.measureText(longer).width > width && out.at(-1)) out.push(word);
    else out[out.length - 1] = longer;
  }
  return out;
}

/** As big as it can be inside a box, middle on y. */
function block(g, words, x, y, w, h, { size = 84, color = CREAM, align = 'center', font = FONT, weight = 400, gap = 1.25 } = {}) {
  let rows;
  for (; size > 18; size -= 3) {
    rows = lines(g, words, w, size, font, weight);
    if (rows.length * size * gap <= h && rows.every((r) => g.measureText(r).width <= w)) break;
  }
  rows.forEach((r, i) => text(g, r, x, y + (i - (rows.length - 1) / 2) * size * gap, size, color, { width: w + 4, align, font, weight }));
}

function star(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.fill();
}

const pill = (g, x, y, w, h, color, r = h / 2) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, r);
  g.fill();
};

function hello(g, { w, h }) {
  for (const m of [0, 1]) { // right half Yasin, left half his brother
    g.fillStyle = ['#0f4f55', '#5a1f2c'][m];
    g.beginPath();
    if (m) g.moveTo(0, 0), g.lineTo(w * 0.57, 0), g.lineTo(w * 0.43, h), g.lineTo(0, h);
    else g.moveTo(w, 0), g.lineTo(w * 0.57, 0), g.lineTo(w * 0.43, h), g.lineTo(w, h);
    g.fill();
  }
  text(g, 'یاسین', w * 0.77, h * 0.5, 150, CREAM, { width: 400 });
  text(g, 'داداش', w * 0.23, h * 0.5, 150, CREAM, { width: 400 });
  g.fillStyle = GOLD;
  g.beginPath();
  [[0.555, 0.06], [0.44, 0.55], [0.505, 0.55], [0.445, 0.94], [0.57, 0.42], [0.505, 0.42]].forEach(([x, y]) => g.lineTo(w * x, h * y));
  g.fill();
}

function ask(g, { w, h }, d, s) {
  const x = question(d, s);
  const { n, open, lk } = d.r[s];
  const head = s === 0 ? 'سؤالِ گرم کردن' : `${s === 1 ? 'راندِ کامپیوتر' : 'راندِ هوش مصنوعی'}، سؤال ${fa(n + 1)} از ${fa(SETS[s].length)}`;
  text(g, head, w / 2, 58, 42, '#8fe9dd');
  if (!open) return block(g, x.q, w / 2, h * 0.54, w - 110, h * 0.68, { size: 92 });
  block(g, x.q, w / 2, h * 0.31, w - 120, h * 0.26, { size: 50, color: '#b9c3ea' });
  pill(g, w / 2, h * 0.7, w - 100, 210, lk.includes(x.r) ? '#1d7a4f' : '#7a2f3b', 44);
  block(g, x.a[x.r], w / 2, h * 0.705, w - 190, 190, { size: 104, color: '#fff' });
}

/** Where card i is: used for drawing and for pressing. */
export const cardBox = (i) => ({ x: 860 - (i % 3) * 320, y: 122 + Math.floor(i / 3) * 178, w: 292, h: 156 });
function oral(g, { w, h }, d) {
  if (d.c === null) {
    CARDS.forEach((card, i) => {
      const b = cardBox(i);
      const at = d.used.indexOf(i);
      pill(g, b.x, b.y, b.w, b.h, at < 0 ? GOLD : '#26315f', 24);
      if (at < 0) text(g, fa(i + 1), b.x, b.y + 8, 104, '#40260a');
      else {
        text(g, card.t, b.x, b.y - 18, 44, COLORS[at % 2], { width: b.w - 24 });
        text(g, ['یاسین', 'داداش'][at % 2], b.x, b.y + 38, 32, '#b9c3ea');
      }
    });
    return;
  }
  text(g, `کارتِ ${fa(d.c + 1)}: نوبتِ ${['یاسین', 'داداش'][owner(d)]}`, w / 2, 58, 42, COLORS[owner(d)]);
  block(g, CARDS[d.c].q, w / 2, h * (d.st === null ? 0.54 : 0.43), w - 110, h * (d.st === null ? 0.68 : 0.46), { size: 92 });
  if (d.st !== null) for (let i = 0; i < STARS; i++) star(g, w / 2 + (1 - i) * 130, h * 0.82, 56, i < d.st ? GOLD : '#26315f');
}

export function certificate(g, { w, h }, d) {
  const k = h / 600;
  g.fillStyle = '#fbf3df';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#14504b';
  g.lineWidth = 14 * k;
  g.strokeRect(20 * k, 20 * k, w - 40 * k, h - 40 * k);
  g.strokeStyle = '#d99a24';
  g.lineWidth = 3 * k;
  g.strokeRect(38 * k, 38 * k, w - 76 * k, h - 76 * k);
  const put = (words, y, size, color, width = w - 160 * k, x = w / 2) => text(g, words, x, y * k, size * k, color, { width });
  put('گواهیِ دوئلِ بزرگ', 98, 54, '#14504b');
  put('یاسین', 216, 150, '#a33420');
  put('کارشناسِ کامپیوتر و هوش مصنوعیِ خانواده', 326, 46, '#2a2320');
  put(`${winner(d) === 0 ? 'برنده‌ی دوئل' : winner(d) === 2 ? 'مساوی با داداش' : 'رقیبِ سرسختِ داداش'} با ${fa(d.pts[0])} امتیاز`, 388, 38, '#2a2320');
  const day = new Date().toLocaleDateString('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' });
  put('داور: بابا', 482, 36, '#14504b', 250 * k, w * 0.79);
  put(day, 530, 28, '#6b5a3c', 250 * k, w * 0.79);
  put('معلم و رقیب: داداش', 482, 36, '#14504b', 280 * k, w * 0.22);
  // the seal
  const [x, y, r] = [w / 2, 492 * k, 62 * k];
  g.fillStyle = '#c8452f';
  g.beginPath();
  for (let i = 0; i < 40; i++) {
    const a = (i * Math.PI) / 20;
    g.lineTo(x + Math.cos(a) * r * (i % 2 ? 0.9 : 1), y + Math.sin(a) * r * (i % 2 ? 0.9 : 1));
  }
  g.fill();
  star(g, x, y, 36 * k, '#ffd98a');
}

export function drawBoard(g, state) {
  const { d, s } = state;
  const size = BOARD;
  const screen = DUEL_SCREENS[s];
  g.fillStyle = NIGHT;
  g.fillRect(0, 0, size.w, size.h);
  if (screen === 'ring' && !d.go) hello(g, size);
  else if (screen === 'oral') oral(g, size, d);
  else if (screen === 'cert') {
    if (d.won) certificate(g, size, d);
    else {
      text(g, 'و برنده کسی نیست جز…', size.w / 2, 170, 74, '#8fe9dd');
      text(g, '؟', size.w / 2, 400, 330, GOLD);
    }
  } else ask(g, size, d, s);
}

function sheet(g, { w }) {
  g.fillStyle = '#fbf3df';
  g.fillRect(0, 0, w, 1754);
  text(g, 'سؤال‌های مدرسه و جواب‌های طلایی', w / 2, 92, 72, '#14504b', { width: w - 120 });
  CARDS.forEach((card, i) => {
    const y = 172 + i * 171;
    pill(g, w / 2, y + 76, w - 100, 158, i % 2 ? '#f3e4c2' : '#e6efe0', 22);
    text(g, `${fa(i + 1)}. ${card.q}`, w - 84, y + 34, 38, '#a33420', { width: w - 170, align: 'right' });
    block(g, card.gold, w - 84, y + 102, w - 170, 92, { size: 29, color: '#2a2320', align: 'right', font: 'Vazirmatn, Tahoma', weight: 500, gap: 1.5 });
  });
}

/** Saves the certificate or the sheet as a picture on this device. */
export async function savePaper(kind, state) {
  const c = document.createElement('canvas');
  [c.width, c.height] = kind === 'cert' ? [2080, 1200] : [1240, 1754];
  await Promise.all(['400 60px Lalezar', '500 30px Vazirmatn'].map((f) => document.fonts.load(f, 'یاسین'))).catch(() => {});
  const g = c.getContext('2d');
  if (kind === 'cert') certificate(g, { w: c.width, h: c.height }, state.d);
  else sheet(g, { w: c.width });
  const blob = await new Promise((done) => c.toBlob(done, 'image/png'));
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: kind === 'cert' ? 'govahi-yasin.png' : 'javab-haye-talayi.png' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
