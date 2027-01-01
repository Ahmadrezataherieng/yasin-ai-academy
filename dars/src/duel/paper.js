// Everything that is written on the big board, the certificate for Yasin and
// the sheet with the golden answers. Also saved as pictures.
import { DUEL_SCREENS, LAMPS, MAX_Q, STARS, asked, owner, taskOf, winner } from './state.js';
import { CARDS, SETS, WORDS } from './questions.js';
import { wildBoard } from '../extra/wild.js';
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

const lamp = (g, x, y, r, on) => {
  g.fillStyle = on ? GOLD : '#26315f';
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  if (!on) return;
  g.fillStyle = '#fffbe6';
  g.beginPath();
  g.arc(x - r * 0.15, y - r * 0.2, r * 0.45, 0, 7);
  g.fill();
};

function task(g, { w, h }, d, s) {
  const x = taskOf(d, s);
  const { n, open } = d.r[s];
  const set = SETS[DUEL_SCREENS[s]];
  text(g, `${DUEL_SCREENS[s] === 'comp' ? 'راندِ کامپیوتر' : 'راندِ هوش مصنوعی'}، ${fa(n + 1)} از ${fa(set.length)}`, w / 2, 58, 42, '#8fe9dd');
  if (!open) return block(g, x.q, w / 2, h * 0.54, w - 110, h * 0.68, { size: 100 });
  block(g, x.q, w / 2, h * 0.25, w - 120, h * 0.16, { size: 54, color: '#b9c3ea' });
  if (x.kind === 'lamps') {
    LAMPS.forEach((v, i) => {
      const at = w / 2 + (i - 2) * 180;
      lamp(g, at, h * 0.57, 66, x.v & v);
      text(g, fa(v), at, h * 0.8, 70, x.v & v ? GOLD : '#5f6da8');
    });
    return;
  }
  const list = x.kind === 'pick' ? x.ok.map((i) => x.a[i]) : x.seq.map((i, k) => `${fa(k + 1)}. ${x.a[i]}`);
  const high = (h * 0.62) / list.length;
  list.forEach((words, i) => {
    const y = h * 0.35 + high * (i + 0.5);
    pill(g, w / 2, y, w - 120, high - 14, '#1d7a4f', 26);
    block(g, words, w / 2, y + 4, w - 190, high - 24, { size: 76, color: '#fff', gap: 1.1 });
  });
}

/** His own quiz on the board: the sentence is as big as it can be. */
function trap(g, { w, h }, d) {
  const now = asked(d);
  const was = d.q.at(-1);
  text(g, `مسابقه‌ی یاسین${now || !d.q.length ? '' : `، ${fa(d.q.length)} از ${fa(MAX_Q)}`}`, w / 2, 58, 46, '#8fe9dd');
  if (now) return block(g, now.t, w / 2, h * 0.5, w - 110, h * 0.56, { size: 100 }), text(g, 'راست یا دروغ؟', w / 2, h * 0.89, 62, GOLD);
  if (d.dr || !was) {
    block(g, d.dr || 'حالا یاسین سؤال می‌سازه', w / 2, h * 0.5, w - 110, h * 0.56, { size: 100, color: d.dr ? CREAM : GOLD });
    return;
  }
  block(g, was.t, w / 2, h * 0.36, w - 120, h * 0.34, { size: 70, color: '#b9c3ea' });
  pill(g, w / 2, h * 0.76, 460, 170, was.ok ? '#1d7a4f' : '#a33436', 44);
  text(g, was.ok ? 'راست بود!' : 'دروغ بود!', w / 2, h * 0.77, 96, '#fff');
}

function wild(g, { w, h }, d) {
  const now = wildBoard(d.m);
  if (now.ask) return text(g, 'دوئلِ خیال', w / 2, 62, 50, '#8fe9dd'), block(g, now.ask, w / 2, h * 0.55, w - 110, h * 0.62, { size: 92, color: GOLD });
  now.rows.forEach((x, i) => {
    const y = h * (0.27 + i * 0.48);
    pill(g, w / 2, y, w - 60, h * 0.43, '#26315f', 30);
    block(g, x.t, w / 2, y - (x.st ? 34 : 0), w - 130, h * (x.st ? 0.24 : 0.36), { size: 60, color: COLORS[i] });
    for (let k = 0; k < (x.st ?? 0); k++) star(g, w / 2 + (k - (x.st - 1) / 2) * 76, y + 78, 30, GOLD);
  });
}

/** Where card i is: used for drawing and for pressing. */
export const cardBox = (i) => ({ x: 860 - (i % 3) * 320, y: 165 + Math.floor(i / 3) * 268, w: 292, h: 236 });
function oral(g, { w, h }, d) {
  if (d.c === null) {
    CARDS.forEach((card, i) => {
      const b = cardBox(i);
      const at = d.used.indexOf(i);
      pill(g, b.x, b.y, b.w, b.h, at < 0 ? GOLD : '#26315f', 24);
      block(g, card.t, b.x, b.y + (at < 0 ? 4 : -22), b.w - 36, b.h - 60, { size: 66, color: at < 0 ? '#40260a' : COLORS[at % 2] });
      if (at >= 0) text(g, ['یاسین', 'داداش'][at % 2], b.x, b.y + 88, 32, '#b9c3ea');
    });
    return;
  }
  const card = CARDS[d.c];
  const who = owner(d);
  text(g, `${card.t}: نوبتِ ${['یاسین', 'داداش'][who]}`, w / 2, 58, 42, COLORS[who]);
  if (who) return block(g, d.st === null ? card.lie : card.fix, w / 2, h * 0.55, w - 110, h * 0.68, { size: 84, color: d.st === null ? CREAM : '#8fe9dd' });
  block(g, card.q, w / 2, h * (d.st === null ? 0.54 : 0.43), w - 110, h * (d.st === null ? 0.68 : 0.46), { size: 92 });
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
  if (screen === 'ring') hello(g, size);
  else if (screen === 'trap') trap(g, size, d);
  else if (screen === 'wild') wild(g, size, d);
  else if (screen === 'oral') oral(g, size, d);
  else if (screen === 'cert') {
    if (d.won) certificate(g, size, d);
    else {
      text(g, 'و برنده کسی نیست جز…', size.w / 2, 170, 74, '#8fe9dd');
      text(g, '؟', size.w / 2, 400, 330, GOLD);
    }
  } else task(g, size, d, s);
}

function sheet(g, { w }) {
  g.fillStyle = '#fbf3df';
  g.fillRect(0, 0, w, 1754);
  text(g, 'ساخته‌های من، و جوابش برای معلم', w / 2, 84, 66, '#14504b', { width: w - 120 });
  CARDS.forEach((card, i) => {
    const y = 146 + i * 168;
    pill(g, w / 2, y + 76, w - 100, 156, i % 2 ? '#f3e4c2' : '#e6efe0', 22);
    text(g, `${card.t}: ${card.q}`, w - 84, y + 34, 37, '#a33420', { width: w - 170, align: 'right' });
    block(g, card.gold, w - 84, y + 102, w - 170, 92, { size: 29, color: '#2a2320', align: 'right', font: 'Vazirmatn, Tahoma', weight: 500, gap: 1.5 });
  });
  text(g, 'کلمه‌هایی که معلم‌ها دوست دارن', w / 2, 1206, 48, '#14504b', { width: w - 120 });
  WORDS.forEach(([word, what], i) => {
    const y = 1272 + i * 51;
    text(g, word, w - 84, y, 30, '#a33420', { width: 400, align: 'right' });
    text(g, what, w - 510, y, 27, '#2a2320', { width: w - 590, align: 'right', font: 'Vazirmatn, Tahoma', weight: 500 });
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
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: kind === 'cert' ? 'govahi-yasin.png' : 'barge-madrese.png' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
