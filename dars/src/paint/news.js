// Everything that is printed: Yasin's newspaper, the three pieces of news from
// the world, and the blurred "photo" for when the big painter is asleep.
import { brush } from '../ai/art.js';
import { canvas } from './art.js';
import { strokes } from './ink.js';
import { CLIPS, INKS, PAPER_NAME, READY } from './words.js';
import { OWN, creature } from './state.js';

export const PAGE = { w: 1080, h: 1350 };
export const CLIP = { w: 1000, h: 930 };
const INK = '#221c1a';
const TITLE = 'Lalezar, Vazirmatn, Tahoma';
const TEXT = 'Vazirmatn, Tahoma';

function say(g, words, x, y, size, { color = INK, width = 1000, align = 'center', font = TITLE, weight = 400 } = {}) {
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.direction = 'rtl';
  g.fillStyle = color;
  g.fillText(words, x, y, width);
}
/** Words in lines inside a box, as big as they fit. Returns how high they are. */
function block(g, words, x, y, w, h, size, { gap = 1.5, least = 20, ...rest } = {}) {
  const { font = TITLE, weight = 400 } = rest;
  let rows;
  for (; ; size -= 2) {
    g.font = `${weight} ${size}px ${font}`;
    rows = [''];
    for (const word of words.split(' ')) {
      const longer = rows.at(-1) ? `${rows.at(-1)} ${word}` : word;
      if (rows.at(-1) && g.measureText(longer).width > w) rows.push(word);
      else rows[rows.length - 1] = longer;
    }
    if (size <= least || (rows.length * size * gap <= h && rows.every((r) => g.measureText(r).width <= w))) break;
  }
  rows.forEach((r, i) => say(g, r, x, y + (i + 0.5) * size * gap, size, { ...rest, width: w }));
  return rows.length * size * gap;
}
function newsprint(g, w, h) {
  g.fillStyle = '#f4ecd8';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const r = Math.abs((Math.sin(i * 127.1) * 43758.5) % 1);
    const s = Math.abs((Math.sin(i * 311.7) * 24634.6) % 1);
    g.fillStyle = i % 3 ? 'rgba(120, 90, 50, .07)' : 'rgba(255, 255, 255, .25)';
    g.fillRect(r * w, s * h, 2 + r * 5, 2);
  }
}
const rule = (g, x, y, w, t = 3) => ((g.fillStyle = INK), g.fillRect(x, y, w, t));
function fit(g, image, x, y, w, h) {
  const k = Math.max(w / image.width, h / image.height);
  const [a, b] = [w / k, h / k];
  g.drawImage(image, (image.width - a) / 2, (image.height - b) / 2, a, b, x, y, w, h);
}
const today = () => {
  try {
    return new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  } catch {
    return 'همین امروز';
  }
};

/** The stamp of somebody who does not want to fool anybody. */
export function seal(g, x, y, { turn = -0.2, own = false } = {}) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.fillStyle = 'rgba(255, 246, 228, .82)';
  g.beginPath(), g.roundRect(-250, -92, 500, 184, 26), g.fill();
  g.strokeStyle = '#d3261a';
  g.lineWidth = 12;
  g.beginPath(), g.roundRect(-250, -92, 500, 184, 26), g.stroke();
  g.lineWidth = 4;
  g.beginPath(), g.roundRect(-232, -74, 464, 148, 16), g.stroke();
  say(g, 'خبرِ الکی!', 0, -26, 82, { color: '#d3261a', width: 430 });
  say(g, own ? 'عکسش هم ساختگیه' : 'عکسش رو هوش مصنوعی ساخته', 0, 42, 36, { color: '#d3261a', width: 430 });
  g.restore();
}

/** The front page. `photo`: the picture or null. */
export function page(g, p, photo, { stamped = false } = {}) {
  const { w, h } = PAGE;
  const x = creature(p);
  newsprint(g, w, h);
  say(g, PAPER_NAME, w / 2, 92, 140, { width: 860 });
  rule(g, 48, 172, w - 96, 6);
  say(g, today(), w - 48, 200, 29, { align: 'right', font: TEXT, weight: 700, width: 330 });
  say(g, 'سردبیر: یاسین', w / 2, 200, 29, { font: TEXT, weight: 800, width: 300 });
  say(g, 'قیمت: یه بستنی', 48, 200, 29, { align: 'left', font: TEXT, weight: 700, width: 330 });
  rule(g, 48, 224, w - 96, 3);
  block(g, `${x.nm} توی ${x.pl} دیده شد!`, w / 2, 236, w - 96, 130, 92, { gap: 1.25 });
  g.save();
  g.translate(48, 376);
  if (photo) fit(g, photo, 0, 0, 984, 554);
  else {
    g.fillStyle = '#d8cdb2';
    g.fillRect(0, 0, 984, 554);
    say(g, 'جای عکس', 492, 277, 90, { color: '#a99c7d' });
  }
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.strokeRect(0, 0, 984, 554);
  g.restore();
  // what happened, and the drawing of the witness
  const top = 956;
  const long = 620;
  const used = block(g, `شاهدها می‌گن یه ${x.bd} با ${x.ad} داشت ${x.dd}.`, w - 48, top, long, 190, 42, { align: 'right', font: TEXT, weight: 800, gap: 1.45 });
  block(g, 'کارشناس‌ها گفتن: «والا ما هم نمی‌دونیم چیه!» از مردم خواهش شده آروم باشن و باهاش سلفی نگیرن.', w - 48, top + used + 14, long, 250 - used, 31, { align: 'right', font: TEXT, weight: 500, gap: 1.5, least: 24 });
  g.fillStyle = '#fffdf6';
  g.fillRect(48, top + 4, 316, 264);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.strokeRect(48, top + 4, 316, 264);
  strokes(g, x.ink, INKS, 78, top + 6, 256);
  say(g, 'نقاشیِ شاهدِ عینی', 206, top + 292, 27, { font: TEXT, weight: 800, width: 316 });
  rule(g, 48, 1276, w - 96, 3);
  say(g, 'گمشده: یه لنگه جورابِ داداش. یابنده لطفاً اول بشوردش!', w / 2, 1312, 31, { font: TEXT, weight: 700, width: w - 110 });
  if (stamped) seal(g, 330, 830, { own: p.np === OWN || !p.np });
}

// ---- the news from the world ----
const ART = [
  (g) => { // a penguin with medals in front of soldiers
    const { oval, shape, poly, path } = brush(g);
    g.fillStyle = '#a9d3e8';
    g.fillRect(0, 0, 900, 470);
    g.fillStyle = '#7fae6b';
    g.fillRect(0, 380, 900, 90);
    for (const x of [90, 210, 690, 810]) {
      shape('#1f2b4d', () => g.roundRect(x - 42, 190, 84, 210, 20));
      oval('#f1c39c', x, 150, 36, 40);
      shape('#14141c', () => g.roundRect(x - 42, 82, 84, 56, 16));
      path([[x, 210], [x, 380]], 5);
    }
    shape('#22222c', () => g.ellipse(450, 290, 112, 168, 0, 0, 7));
    oval('#fffdf4', 450, 320, 78, 128);
    shape('#22222c', () => g.ellipse(450, 140, 74, 70, 0, 0, 7));
    oval('#ffb52e', 404, 168, 16, 30, 0.4, false);
    oval('#ffb52e', 496, 168, 16, 30, -0.4, false);
    oval('#fff', 424, 130, 15, 17, 0, false), oval('#fff', 476, 130, 15, 17, 0, false);
    oval('#111', 427, 132, 8, 9, 0, false), oval('#111', 473, 132, 8, 9, 0, false);
    poly('#ffb52e', [[434, 152], [466, 152], [450, 186]]);
    shape('#22222c', () => g.ellipse(332, 300, 24, 90, 0.35, 0, 7));
    shape('#22222c', () => g.ellipse(568, 300, 24, 90, -0.35, 0, 7));
    oval('#ffb52e', 410, 456, 42, 15), oval('#ffb52e', 490, 456, 42, 15);
    for (const [x, c] of [[420, '#e5644e'], [450, '#4f7fe0'], [480, '#e5644e']]) poly(c, [[x - 11, 244], [x + 11, 244], [x + 11, 274], [x, 284], [x - 11, 274]]), oval('#ffd23e', x, 300, 15, 15);
  },
  (g) => { // a kangaroo at the gate
    const { oval, shape, poly, path, curve, eye } = brush(g);
    g.fillStyle = '#d9dfe8';
    g.fillRect(0, 0, 900, 470);
    shape('#8fc4ea', () => g.roundRect(40, 40, 360, 240, 14));
    shape('#fff', () => (g.moveTo(80, 200), g.quadraticCurveTo(110, 150, 180, 156), g.lineTo(360, 156), g.quadraticCurveTo(376, 190, 340, 204), g.lineTo(100, 214), g.closePath()));
    poly('#e5644e', [[330, 156], [366, 90], [384, 92], [370, 160]]);
    for (let i = 0; i < 5; i++) oval('#5a86b8', 160 + i * 36, 178, 8, 9, 0, false);
    g.fillStyle = '#aab2c0';
    g.fillRect(0, 400, 900, 70);
    shape('#3c5a86', () => g.roundRect(700, 230, 160, 190, 12));
    say(g, 'پرواز', 780, 290, 50, { color: '#fff' });
    curve(600, 400, 720, 440, 690, 340, 46);
    shape('#c68a52', () => g.ellipse(540, 320, 84, 124, 0.1, 0, 7));
    oval('#e7bf8f', 524, 340, 48, 80, 0.1, false);
    shape('#c68a52', () => g.ellipse(486, 436, 74, 22, 0, 0, 7));
    shape('#c68a52', () => g.ellipse(478, 64, 20, 54, -0.25, 0, 7));
    shape('#c68a52', () => g.ellipse(532, 62, 20, 54, 0.2, 0, 7));
    shape('#c68a52', () => g.ellipse(496, 148, 62, 52, -0.15, 0, 7));
    shape('#d9a06a', () => g.ellipse(452, 170, 36, 26, -0.1, 0, 7));
    oval('#2a2320', 424, 162, 11, 9, 0, false);
    eye(484, 138, 11);
    path([[500, 260], [430, 290]], 24);
    g.save();
    g.translate(396, 276), g.rotate(-0.2);
    shape('#fff', () => g.roundRect(-62, -34, 124, 68, 8));
    say(g, 'کارتِ پرواز', 0, 2, 27);
    g.restore();
  },
  (g) => { // a wombat and its cubes
    const { oval, shape, eye, path } = brush(g);
    g.fillStyle = '#f3cf8e';
    g.fillRect(0, 0, 900, 470);
    g.fillStyle = '#c98d55';
    g.fillRect(0, 350, 900, 120);
    oval('#ffe9ae', 130, 100, 54, 54, 0, false);
    shape('#8a6a4e', () => g.ellipse(520, 260, 210, 130, 0, 0, 7));
    for (const x of [400, 470, 590, 660]) shape('#7a5b41', () => g.roundRect(x - 28, 340, 56, 70, 18));
    shape('#8a6a4e', () => g.ellipse(310, 236, 104, 92, 0, 0, 7));
    shape('#8a6a4e', () => g.ellipse(248, 150, 24, 32, -0.4, 0, 7)), shape('#8a6a4e', () => g.ellipse(362, 148, 24, 32, 0.4, 0, 7));
    shape('#3a2a22', () => g.ellipse(292, 246, 36, 26, 0, 0, 7));
    eye(258, 206, 11), eye(334, 206, 11);
    path([[270, 292], [292, 302], [318, 290]], 7);
    for (const [x, y] of [[770, 372], [838, 372], [804, 314]]) {
      shape('#5a3a22', () => g.rect(x - 30, y - 24, 60, 54));
      shape('#7a5230', () => (g.moveTo(x - 30, y - 24), g.lineTo(x - 14, y - 42), g.lineTo(x + 46, y - 42), g.lineTo(x + 30, y - 24), g.closePath()));
      shape('#472c18', () => (g.moveTo(x + 30, y - 24), g.lineTo(x + 46, y - 42), g.lineTo(x + 46, y + 12), g.lineTo(x + 30, y + 30), g.closePath()));
    }
  },
];
export function clip(g, i, answer) {
  const { w, h } = CLIP;
  newsprint(g, w, h);
  rule(g, 50, 34, w - 100, 6);
  block(g, CLIPS[i].t, w / 2, 52, w - 100, 150, 104, { gap: 1.25 });
  g.save();
  g.translate(50, 214);
  g.beginPath(), g.rect(0, 0, 900, 470), g.clip();
  ART[i](g);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.strokeRect(50, 214, 900, 470);
  block(g, CLIPS[i].q, w / 2, 712, w - 130, 170, 50, { font: TEXT, weight: 750, gap: 1.5 });
  rule(g, 50, 896, w - 100, 3);
  if (answer === null) return;
  const color = answer ? '#2d8a45' : '#d3261a';
  g.save();
  g.translate(270, 620);
  g.rotate(-0.16);
  g.fillStyle = 'rgba(255, 250, 238, .9)';
  g.strokeStyle = color;
  g.lineWidth = 14;
  g.beginPath(), g.roundRect(-210, -84, 420, 168, 24), g.fill(), g.stroke();
  say(g, answer ? 'راست بود!' : 'الکی بود!', 0, 8, 104, { color, width: 380 });
  g.restore();
}

// ---- the photo of somebody whose hands were shaking ----
/** His own drawing stands at night in a meadow (0) or in a street (1), caught by a torch. */
export function blurred(p, i) {
  const c = canvas(1024, 576);
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 576);
  [[0, '#0d1526'], [0.7, '#22324a'], [1, '#17221c']].forEach(([at, color]) => sky.addColorStop(at, color));
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 576);
  g.fillStyle = '#e9e4c8';
  g.beginPath(), g.arc(840, 96, 40, 0, 7), g.fill();
  if (i) {
    for (let k = 0; k < 7; k++) {
      const top = 130 + ((k * 73) % 110);
      g.fillStyle = k % 2 ? '#141a28' : '#1a2233';
      g.fillRect(k * 150 - 10, top, 146, 400);
      for (let n = 0; n < 6; n++) (g.fillStyle = (k * 5 + n * 3) % 4 ? '#0e1420' : '#e6b85c'), g.fillRect(k * 150 + 18 + (n % 2) * 62, top + 26 + Math.floor(n / 2) * 74, 32, 42);
    }
    g.fillStyle = '#2b2c33';
    g.fillRect(0, 452, 1024, 124);
  } else {
    for (let k = 0; k < 12; k++) {
      const x = k * 96 - 20;
      const top = 120 + ((k * 61) % 120);
      g.fillStyle = k % 2 ? '#0c1613' : '#111f1a';
      g.beginPath(), g.moveTo(x - 70, 470), g.lineTo(x + 20, top), g.lineTo(x + 110, 470), g.fill();
    }
    g.fillStyle = '#1d2a1c';
    g.fillRect(0, 452, 1024, 124);
  }
  const torch = g.createRadialGradient(512, 310, 30, 512, 330, 340);
  torch.addColorStop(0, 'rgba(255, 236, 180, .85)');
  torch.addColorStop(1, 'rgba(255, 236, 180, 0)');
  g.fillStyle = torch;
  g.fillRect(0, 0, 1024, 576);
  const { ink } = creature(p);
  const t = canvas(1024, 576);
  const q = t.getContext('2d');
  strokes(q, ink, INKS, 282, 66, 460, 5.4, '#2b2118');
  strokes(q, ink, INKS, 282, 66, 460, 3.1);
  for (const [dx, a] of [[-9, 0.35], [7, 0.4], [0, 1]]) (g.globalAlpha = a), g.drawImage(t, dx, 0); // a shaking hand
  g.globalAlpha = 1;
  const f = canvas(1024, 576);
  const e = f.getContext('2d');
  if ('filter' in e) e.filter = 'blur(2.2px)';
  e.drawImage(c, 0, 0);
  if ('filter' in e) e.filter = 'none';
  for (let k = 0; k < 9000; k++) {
    const r = Math.abs((Math.sin(k * 12.9898) * 43758.5453) % 1);
    const s = Math.abs((Math.sin(k * 78.233) * 24634.6345) % 1);
    e.fillStyle = k % 2 ? 'rgba(255, 255, 255, .09)' : 'rgba(0, 0, 0, .14)';
    e.fillRect(r * 1024, s * 576, 3, 3);
  }
  e.fillStyle = '#e5392c';
  e.beginPath(), e.arc(56, 48, 13, 0, 7), e.fill();
  e.font = '700 30px ui-monospace, Consolas, monospace';
  e.textAlign = 'left';
  e.direction = 'ltr';
  e.fillStyle = '#fff';
  e.fillText('REC 23:07', 82, 58);
  return f;
}

/** The sheet with his drawing for the big painter. */
export async function sheet(ink) {
  const c = canvas(768);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 768, 768);
  strokes(g, ink.length ? ink : READY.ink, INKS, 24, 24, 720);
  return new Promise((done) => c.toBlob(done, 'image/jpeg', 0.9));
}

/** The finished front page as a picture file. */
export async function paperBlob(p, pictures) {
  await Promise.all(['400 60px Lalezar', '500 30px Vazirmatn', '800 30px Vazirmatn'].map((f) => document.fonts.load(f, 'یاسین'))).catch(() => {});
  const c = canvas(PAGE.w, PAGE.h);
  page(c.getContext('2d'), p, p.np === OWN ? blurred(p, 1) : p.np ? pictures.image(p.np) : null, { stamped: p.st });
  return new Promise((done) => c.toBlob(done, 'image/jpeg', 0.92));
}
