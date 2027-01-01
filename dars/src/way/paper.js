// The two pages at the end of the course, drawn on a canvas: the certificate from his brother (A4, lying)
// and the sheet for school (A4, standing). `pagePdf` makes a file for the printer out of them.
// Every text has a name and a value the app works out; the teacher may write something else in its place (desk.js).
import { LESSONS } from '../state.js';
import { still, cover } from '../time/film.js';
import { READY, filled, initialTime } from '../time/state.js';
import { landsOf, learned, starsOf, total } from './state.js';
import { fa } from '../util.js';

const [INK, DEEP, SKY, GOLD, WINE, IVORY] = ['#1b2340', '#14224d', '#2a6fb0', '#c4902c', '#8c2f22', '#fffdf6'];
const TITLE = 'Gulzar'; // a hand-written look (nastaliq)
const TEXT = 'Vazirmatn';
const SIZE = { cert: [1169, 827], sheet: [827, 1169] };

/** His first name as the computer keeps it: ten bytes, eighty beads. */
export const BEADS = [...new TextEncoder().encode('یاسین')].flatMap((x) => [...x.toString(2).padStart(8, '0')].map(Number));

const SMALL = 8; // below this nobody can read it on paper

const today = () => new Date().toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' });

function pen(g) {
  const font = (size, face, weight) => `${weight} ${size}px ${face}, Vazirmatn, Tahoma`;
  const api = {
    font,
    width: (words, size, face = TEXT, weight = 500) => ((g.font = font(size, face, weight)), g.measureText(words).width),
    /** One line, y = its baseline. Gets smaller if it is too wide. */
    line(words, x, y, size, { color = INK, face = TEXT, weight = 500, align = 'center', max = 1e9 } = {}) {
      if (!words) return 0;
      g.direction = 'rtl';
      const w = api.width(words, size, face, weight);
      if (w > max) size *= max / w;
      if (size < SMALL) api.tiny = true;
      g.font = font(size, face, weight);
      Object.assign(g, { textAlign: align, textBaseline: 'alphabetic', fillStyle: color });
      g.fillText(words, x, y);
      return Math.min(w, max);
    },
    rows(words, width, size, face = TEXT, weight = 500) {
      g.direction = 'rtl';
      g.font = font(size, face, weight);
      const out = [];
      for (const part of words.split('\n')) out.push(''), part.split(' ').forEach((word) => {
        const longer = out.at(-1) ? `${out.at(-1)} ${word}` : word;
        if (g.measureText(longer).width > width && out.at(-1)) out.push(word);
        else out[out.length - 1] = longer;
      });
      return out;
    },
    /** Words over several lines; y = first baseline. Returns the baseline after the last one. */
    text(words, x, y, size, { width, height = 1e9, gap = 1.75, ...rest }) {
      if (!words) return y;
      let rows = api.rows(words, width, size, rest.face, rest.weight);
      while (rows.length * size * gap > height && size > 4) rows = api.rows(words, width, (size -= 0.5), rest.face, rest.weight); // a long text gets smaller, it never runs into the next one
      if (size < SMALL) api.tiny = true;
      rows.forEach((row, i) => api.line(row, x, y + i * size * gap, size, { max: width, ...rest }));
      return y + rows.length * size * gap;
    },
  };
  return api;
}

const gold = (g, x0, y0, x1, y1) => {
  const c = g.createLinearGradient(x0, y0, x1, y1);
  [[0, '#8a5a12'], [0.22, '#f3d27a'], [0.45, '#b57d1e'], [0.68, '#ffe9a8'], [1, '#94631a']].forEach(([at, color]) => c.addColorStop(at, color));
  return c;
};

/** Fine lines that swing around each other along a closed frame, like on a banknote. */
function weave(g, { x, y, w, h }, { amp, waves, color, lines = 6, alpha = 0.55 }) {
  const r = amp * 2.2; // round corners
  const sides = [w - 2 * r, (Math.PI * r) / 2, h - 2 * r, (Math.PI * r) / 2];
  const all = 2 * sides.reduce((a, b) => a + b, 0);
  const at = (d) => { // point and outward normal at distance d
    const parts = [
      [sides[0], (t) => [x + r + t, y, 0, -1]], [sides[1], (t) => turn(x + w - r, y + r, t / r - Math.PI / 2)],
      [sides[2], (t) => [x + w, y + r + t, 1, 0]], [sides[3], (t) => turn(x + w - r, y + h - r, t / r)],
      [sides[0], (t) => [x + w - r - t, y + h, 0, 1]], [sides[1], (t) => turn(x + r, y + h - r, t / r + Math.PI / 2)],
      [sides[2], (t) => [x, y + h - r - t, -1, 0]], [sides[3], (t) => turn(x + r, y + r, t / r + Math.PI)],
    ];
    for (const [long, point] of parts) {
      if (d <= long) return point(d);
      d -= long;
    }
    return [x + r, y, 0, -1];
  };
  const turn = (cx, cy, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)];
  g.save();
  Object.assign(g, { strokeStyle: color, lineWidth: 0.55, globalAlpha: alpha });
  const steps = Math.round(all / 1.4);
  for (let k = 0; k < lines; k++) {
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const [px, py, nx, ny] = at((i / steps) * all);
      const a = (i / steps) * waves * 2 * Math.PI;
      const off = amp * Math.sin(a + (k * Math.PI * 2) / lines) * (0.72 + 0.28 * Math.cos(a * 0.5));
      g[i ? 'lineTo' : 'moveTo'](px + nx * off, py + ny * off);
    }
    g.stroke();
  }
  g.restore();
}

/** A flower of one single line. */
function rosette(g, cx, cy, r, { petals, color, alpha = 0.5, width = 0.5, deep = 0.35, turns = 7 }) {
  g.save();
  Object.assign(g, { strokeStyle: color, lineWidth: width, globalAlpha: alpha });
  for (let k = 0; k < turns; k++) {
    g.beginPath();
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * 2 * Math.PI;
      const q = r * (1 - deep / 2 + (deep / 2) * Math.cos(petals * a + (k * 2 * Math.PI) / turns));
      g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q);
    }
    g.stroke();
  }
  g.restore();
}

function star(g, x, y, r, fill) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.42 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

/** The golden seal. The ring around it is his name in zeros and ones, read from the top, clockwise. */
function seal(g, x, y, r) {
  g.save();
  g.shadowColor = '#3a260055';
  g.shadowBlur = r * 0.3;
  g.shadowOffsetY = r * 0.07;
  g.beginPath();
  for (let i = 0; i <= 360; i++) {
    const a = (i / 180) * Math.PI;
    const q = r * (1 + 0.028 * Math.cos(40 * a));
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.fillStyle = gold(g, x - r, y - r, x + r, y + r);
  g.fill();
  g.restore();
  g.beginPath();
  g.arc(x, y, r * 0.93, 0, 7);
  g.fillStyle = DEEP;
  g.fill();
  BEADS.forEach((on, i) => {
    const a = (i / BEADS.length) * 2 * Math.PI - Math.PI / 2;
    g.beginPath();
    g.arc(x + Math.cos(a) * r * 0.83, y + Math.sin(a) * r * 0.83, r * (on ? 0.027 : 0.016), 0, 7);
    g.fillStyle = on ? '#ffe08a' : '#4d62a3';
    g.fill();
  });
  g.beginPath();
  g.arc(x, y, r * 0.72, 0, 7);
  g.fillStyle = gold(g, x + r, y - r, x - r, y + r);
  g.fill();
  rosette(g, x, y, r * 0.69, { petals: 18, color: '#6d4508', alpha: 0.55, width: r * 0.006, deep: 0.5, turns: 5 });
  // a chip with a star: what the course was about
  const c = r * 0.27;
  g.strokeStyle = g.fillStyle = DEEP;
  g.lineWidth = r * 0.032;
  g.lineCap = 'round';
  g.beginPath();
  for (const k of [-0.55, 0, 0.55]) for (const s of [-1, 1]) {
    g.moveTo(x + k * c, y + s * c), g.lineTo(x + k * c, y + s * c * 1.42);
    g.moveTo(x + s * c, y + k * c), g.lineTo(x + s * c * 1.42, y + k * c);
  }
  g.stroke();
  g.beginPath();
  g.roundRect(x - c, y - c, c * 2, c * 2, c * 0.28);
  g.fill();
  star(g, x, y + c * 0.05, c * 0.72, '#ffe08a');
}

const signature = (g, image, x, y, w, h) => {
  if (!image) return;
  const k = Math.min(w / image.width, h / image.height);
  g.drawImage(image, x - (image.width * k) / 2, y - image.height * k, image.width * k, image.height * k);
};

function certificate(g, p, state, { names, sign, T }) {
  const [W, H] = SIZE.cert;
  const back = g.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H / 2, W * 0.66);
  back.addColorStop(0, IVORY);
  back.addColorStop(1, '#f4e8cd');
  g.fillStyle = back;
  g.fillRect(0, 0, W, H);
  rosette(g, W / 2, H * 0.47, 330, { petals: 24, color: GOLD, alpha: 0.13, width: 0.7, deep: 0.62, turns: 9 });
  // the frame
  const edge = { x: 47, y: 47, w: W - 94, h: H - 94 };
  weave(g, edge, { amp: 13, waves: 84, color: DEEP, lines: 7, alpha: 0.62 });
  weave(g, edge, { amp: 9, waves: 126, color: GOLD, lines: 5, alpha: 0.8 });
  for (const [d, width] of [[27, 2.6], [68, 1.1], [73, 0.5]]) {
    g.strokeStyle = gold(g, 0, 0, W, H);
    g.lineWidth = width;
    g.strokeRect(d, d, W - 2 * d, H - 2 * d);
  }
  for (const x of [47, W - 47]) for (const y of [47, H - 47]) {
    g.beginPath();
    g.arc(x, y, 31, 0, 7);
    g.fillStyle = IVORY;
    g.fill();
    rosette(g, x, y, 31, { petals: 12, color: DEEP, alpha: 0.75, width: 0.6, deep: 0.5, turns: 6 });
    rosette(g, x, y, 17, { petals: 8, color: GOLD, alpha: 0.95, width: 0.7, deep: 0.6, turns: 5 });
  }

  p.line(T('cert.title', 'عنوان', 'گواهی‌نامه'), W / 2, 196, 74, { face: TITLE, color: DEEP, weight: 400, max: 760 });
  p.line(T('cert.course', 'اسمِ دوره', 'دوره‌ی آشنایی با کامپیوتر و هوش مصنوعی'), W / 2, 252, 21, { color: GOLD, weight: 700, max: 800 });
  p.line(T('cert.to', 'جمله‌ی بالای اسم', 'این گواهی با افتخار داده می‌شود به'), W / 2, 312, 18, { color: '#4b5168', max: 800 });
  p.line(names.yasin || 'یاسین', W / 2, 406, 78, { face: TITLE, color: WINE, weight: 400, max: 760 });
  g.strokeStyle = gold(g, W / 2 - 260, 0, W / 2 + 260, 0);
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(W / 2 - 250, 452), g.lineTo(W / 2 - 14, 452), g.moveTo(W / 2 + 14, 452), g.lineTo(W / 2 + 250, 452);
  g.stroke();
  star(g, W / 2, 453, 8, GOLD);

  const lands = landsOf(LESSONS);
  const sum = total(lands, state.g);
  const n = learned(lands, state.g).flatMap((x) => x.stops).length;
  // only what is true: every part needs its lesson
  const has = (id) => state.g.f[id] > 1;
  const did = [has('bits') && 'کامپیوتر را از صفر و یک شناخت', has('box') && 'یک کامپیوتر را قطعه به قطعه ساخت', has('ai') && 'یک هوش مصنوعی را با دستِ خودش آموزش داد', (has('talk') || has('paint')) && 'یاد گرفت که هر جوابی را اول خودش بسنجد'].filter(Boolean);
  const words = did.length ? `که ${did.length > 1 ? `${did.slice(0, -1).join('، ')} و ${did.at(-1)}` : did[0]}.` : 'که با کنجکاوی راهِ کامپیوتر و هوش مصنوعی را شروع کرده است.';
  const y = p.text(T('cert.did', 'متنِ اصلی', words, 400), W / 2, 494, 19, { width: 720, height: 72, weight: 500, gap: 1.8 });
  const facts = [n && `${fa(n)} درسِ عملی`, sum.stars && `${fa(sum.stars)} ستاره از ${fa(sum.of)}`, state.g.q && `آزمونِ پایانی: ${fa(state.g.q[0])} از ${fa(state.g.q[1])}`].filter(Boolean);
  p.line(T('cert.facts', 'نمره و امتیاز', facts.join('   •   ')), W / 2, y + 8, 17, { color: SKY, weight: 750, max: 760 });

  const low = H - 128;
  seal(g, W / 2, H - 164, 74);
  const column = (x, words, under) => {
    g.strokeStyle = '#8f8a78';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x - 130, low), g.lineTo(x + 130, low);
    g.stroke();
    p.line(words, x, low + 24, 16, { weight: 700, max: 260 });
    p.line(under, x, low + 45, 12.5, { color: '#6a6c78', max: 260 });
  };
  signature(g, sign, W - 250, low - 4, 230, 92);
  column(W - 250, names.me || 'داداش', T('cert.role', 'زیرِ اسمِ خودت', 'برادر و معلمِ این دوره'));
  column(250, names.date || today(), T('cert.date', 'زیرِ تاریخ', 'تاریخ'));
  if (names.word) { // his own sentence, over the date
    let size = 19;
    while (p.rows(names.word, 250, size, TITLE, 400).length * size > 57) size -= 0.5;
    const rows = p.rows(names.word, 250, size, TITLE, 400);
    rows.forEach((row, i) => p.line(row, 250, low - 22 - (rows.length - 1 - i) * size * 1.79, size, { max: 250, face: TITLE, weight: 400, color: WINE }));
  }
}

function sheet(g, p, state, { names, sign, pictures, T }) {
  const [W, H] = SIZE.sheet;
  const M = 54;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, H);
  // head
  const head = g.createLinearGradient(W, 0, 0, 190);
  head.addColorStop(0, '#14224d');
  head.addColorStop(1, '#1f4f8a');
  g.fillStyle = head;
  g.fillRect(0, 0, W, 176);
  g.save();
  g.beginPath();
  g.rect(0, 0, W, 176);
  g.clip();
  rosette(g, 96, 84, 190, { petals: 20, color: '#9fd0ff', alpha: 0.2, width: 0.7, deep: 0.6, turns: 8 });
  g.restore();
  seal(g, 112, 88, 54);
  p.line(T('sheet.title', 'عنوان', 'گزارشِ یادگیری'), W - M, 76, 34, { max: 520, color: '#fff', weight: 800, align: 'right' });
  p.line(T('sheet.course', 'موضوع', 'کامپیوتر و هوش مصنوعی'), W - M, 112, 20, { max: 520, color: '#ffd98a', weight: 600, align: 'right' });
  p.line(T('sheet.kind', 'خطِ سوم', 'دوره‌ی خانگی، بیرون از برنامه‌ی مدرسه'), W - M, 142, 14, { max: 520, color: '#cfe0f7', align: 'right' });
  g.fillStyle = gold(g, 0, 0, W, 0);
  g.fillRect(0, 176, W, 4);
  // who
  const cells = [[T('sheet.who', 'ستونِ ۱', 'دانش‌آموز'), names.yasin || 'یاسین'], [T('sheet.school', 'ستونِ ۲', 'مدرسه و کلاس'), names.school || '………………'], [T('sheet.by', 'ستونِ ۳', 'آموزش‌دهنده'), T('sheet.me', 'آموزش‌دهنده کیه', names.me ? `${names.me} (برادر)` : 'برادرش')], [T('sheet.date', 'ستونِ ۴', 'تاریخ'), names.date || today()]];
  const cw = (W - 2 * M) / 4;
  cells.forEach(([label, value], i) => {
    const x = W - M - i * cw;
    p.line(label, x, 212, 12, { max: cw - 14, color: '#6a7285', align: 'right' });
    p.line(value, x, 234, 15.5, { weight: 750, align: 'right', max: cw - 14 });
  });
  g.fillStyle = '#e3e7ef';
  g.fillRect(M, 250, W - 2 * M, 1);
  let y = p.text(T('sheet.hello', 'نامه به معلم', 'آموزگارِ گرامی، یاسین در این دوره کامپیوتر و هوش مصنوعی را با کارِ عملی یاد گرفته است: هر موضوع با ساختنِ یک چیز همراه بوده، نه فقط با توضیح. این برگه نشان می‌دهد چه یاد گرفته و چه ساخته است.', 700), W - M, 276, 14, { width: W - 2 * M, height: 130, align: 'right', gap: 1.8 });

  const lands = landsOf(LESSONS);
  const all = learned(lands, state.g).filter((x) => x.id !== 'end');
  // a line he left empty is not on the page; a part without lines neither
  const parts = all.map((land) => ({ ...land, short: T(`sheet.land.${land.id}`, `بخشِ «${land.short}»`, land.short), stops: land.stops.map((x) => ({ ...x, learn: T(`sheet.learn.${x.id}`, x.t, x.learn, 160) })).filter((x) => x.learn) })).filter((land) => land.stops.length);
  const last = learned(lands, state.g).find((x) => x.id === 'end');
  const film = filled(state.t) > 0;
  const foot = H - 128;
  const space = foot - (film ? 158 : 0) - 78 - y;
  const heading = (words, x, at, color = DEEP) => p.line(words, x, at, 17, { max: W - 2 * M, weight: 800, color, align: 'right' });
  const col = (W - 2 * M - 26) / 2;
  const DARK = { pc: '#1b6fa8', learn: '#5a46c0', words: '#b02f70', lab: '#0c7a5c' };

  /** Every land is a card; the cards fill two columns. Returns the height, draws only when asked. */
  const cards = (size, draw) => {
    const tops = [y + 34, y + 34];
    for (const land of parts) {
      const rows = land.stops.map((x) => p.rows(x.learn, col - 46, size));
      const high = 40 + rows.reduce((sum, r) => sum + r.length * size * 1.65 + size * 0.45, 0) + 6;
      const c = tops[0] <= tops[1] ? 0 : 1;
      const right = W - M - c * (col + 26);
      const top = tops[c];
      if (draw) {
        g.beginPath();
        g.roundRect(right - col, top, col, high, 9);
        g.fillStyle = '#f5f7fb';
        g.fill();
        g.fillStyle = DARK[land.id] ?? SKY;
        g.fillRect(right - 4, top + 8, 4, high - 16);
        p.line(land.short, right - 18, top + 27, 15.5, { max: col - 30, weight: 800, color: DARK[land.id] ?? SKY, align: 'right' });
        let at = top + 52;
        rows.forEach((r, i) => {
          const n = starsOf(land.stops[i].id, state.g);
          star(g, right - 23, at - size * 0.34, size * 0.42, n === 3 ? '#e0a526' : '#c9cfdb');
          r.forEach((row, k) => p.line(row, right - 36, at + k * size * 1.65, size, { align: 'right', max: col - 46 }));
          at += r.length * size * 1.65 + size * 0.45;
        });
      }
      tops[c] += high + 14;
    }
    return Math.max(...tops) - y;
  };
  if (parts.length) {
    heading(T('sheet.learned', 'تیترِ درس‌ها', 'چه چیزهایی یاد گرفته است'), W - M, y + 20);
    let size = 15.5;
    while (size > 3.5 && cards(size, false) > space) size -= 0.25;
    y += cards(size, true);
  } else {
    if (!all.length) p.line(T('sheet.none', 'وقتی هنوز درسی نیست', 'هنوز درسی تمام نشده است.'), W / 2, y + 90, 16, { max: W - 2 * M, color: '#6a7285' });
    y += 130;
  }

  if (film) {
    heading(T('sheet.film', 'تیترِ فیلم', `فیلمی که خودش کارگردانی کرده: «${state.t.title || 'ماشینِ زمان'}»`), W - M, y + 20);
    const w = (W - 2 * M - 4 * 10) / 5;
    for (let i = 0; i < 5; i++) {
      const s = state.t.shots[i];
      const image = s.pic && s.pic !== READY ? pictures?.image(s.pic) : null;
      const box = { x: W - M - w - i * (w + 10), y: y + 34, w, h: (w * 9) / 16 };
      g.save();
      g.beginPath();
      g.roundRect(box.x, box.y, box.w, box.h, 5);
      g.clip();
      const shown = image ?? still(i);
      if (shown) cover(g, shown, box);
      g.restore();
    }
    const own = state.t.shots.some((s) => s.pic && s.pic !== READY);
    p.text(T('sheet.filmtext', 'توضیحِ فیلم', own ? 'داستان و انتخابِ تصویرها از خودِ یاسین است؛ برای ساختنِ تصویرها از هوش مصنوعی هم کمک گرفته است.' : 'داستان از خودِ یاسین است؛ تصویرها صحنه‌های آماده‌ی برنامه‌اند.', 300), W - M, y + 34 + (w * 9) / 16 + 22, 12, { width: W - 2 * M, height: 24, align: 'right', color: '#4f586c' });
    y += 158;
  }

  // result and manner of work
  const sum = total(lands, state.g);
  const facts = [[`${fa(sum.stars)} از ${fa(sum.of)}`, 'ستاره‌ی کارِ عملی'], [state.g.q ? `${fa(state.g.q[0])} از ${fa(state.g.q[1])}` : '–', 'آزمونِ پایانی، جواب در بارِ اول'], [last ? 'انجام شد' : '–', 'مسابقه‌ی عملی با برادرش']];
  const fw = (W - 2 * M - 24) / 3;
  const top = Math.min(y + 8, foot - 70);
  facts.forEach(([a, b], i) => {
    const small = T(`sheet.fact${i}`, `کادرِ ${fa(i + 1)}، نوشته`, b);
    const big = T(`sheet.value${i}`, `کادرِ ${fa(i + 1)}، نمره یا امتیاز`, a);
    if (!big && !small) return;
    const x = W - M - i * (fw + 12);
    g.beginPath();
    g.roundRect(x - fw, top, fw, 60, 9);
    g.fillStyle = '#fff6df';
    g.fill();
    p.line(big, x - fw / 2, top + 28, 18, { max: fw - 16, weight: 850, color: '#7a4f06' });
    p.line(small, x - fw / 2, top + 48, 11.5, { max: fw - 16, color: '#6b5a33' });
  });

  // foot
  g.fillStyle = '#e3e7ef';
  g.fillRect(M, foot, W - 2 * M, 1);
  p.text(T('sheet.foot', 'پایینِ صفحه', 'ستاره‌ی طلایی یعنی یاسین آن کار را خودش تا آخر انجام داده است. اگر بخواهید، هر کدام را با کمالِ میل در کلاس نشان می‌دهد.', 400), W - M, foot + 30, 12.5, { width: 440, height: 84, align: 'right', color: '#4f586c' });
  signature(g, sign, M + 120, foot + 74, 190, 62);
  g.fillStyle = '#9aa1b1';
  g.fillRect(M + 15, foot + 78, 210, 0.8);
  p.line(names.me || 'داداش', M + 120, foot + 96, 13, { weight: 700, max: 210 });
}

const picture = (src) => new Promise((done) => {
  if (!src) return done(null);
  const image = new Image();
  image.onload = () => done(image);
  image.onerror = () => done(null);
  image.src = src;
});

/** Draws one page on a new canvas that is `width` dots wide. `names.text` holds what the teacher wrote himself.
 *  On the canvas: `fields` = every text of the page [{id, label, auto, text, most}], `tiny` = something got too small to read. */
export async function drawPage(kind, state, { names = {}, pictures, width = 1400 } = {}) {
  const [W, H] = SIZE[kind];
  await Promise.all([document.fonts.load(`400 40px ${TITLE}`, 'یاسین'), document.fonts.load(`700 20px ${TEXT}`, 'یاسین ۱2')]).catch(() => {});
  const sign = await picture(names.sign);
  const c = Object.assign(document.createElement('canvas'), { width, height: Math.round((width * H) / W) });
  const g = c.getContext('2d');
  g.scale(width / W, width / W);
  const fields = new Map();
  const T = (id, label, auto, most = 120) => {
    const text = names.text?.[id] ?? auto;
    fields.set(id, { id, label, auto, text, most });
    return text;
  };
  const p = pen(g);
  (kind === 'cert' ? certificate : sheet)(g, p, state.t ? state : { ...state, t: initialTime() }, { names, sign, pictures, T });
  Object.assign(c, { fields: [...fields.values()], tiny: !!p.tiny });
  return c;
}

export const pageJpeg = (c, q = 0.94) => new Promise((done) => c.toBlob(done, 'image/jpeg', q));
export const FILES = { cert: 'govahi-yasin.pdf', sheet: 'barge-madrese-yasin.pdf' };

/** An A4 file with the picture on it, for the printer. */
export async function pagePdf(blob) {
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  const c = await createImageBitmap(blob);
  const [w, h] = c.width > c.height ? [841.89, 595.28] : [595.28, 841.89];
  const draw = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  const parts = [];
  const at = [];
  let size = 0;
  const put = (x) => {
    const bytes = typeof x === 'string' ? new TextEncoder().encode(x) : x;
    parts.push(bytes);
    size += bytes.length;
  };
  put('%PDF-1.4\n');
  [
    ['<</Type/Catalog/Pages 2 0 R>>'],
    ['<</Type/Pages/Kids[3 0 R]/Count 1>>'],
    [`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`],
    [`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>`, jpeg],
    [`<</Length ${draw.length}>>`, draw],
  ].forEach(([dict, stream], i) => {
    at.push(size);
    put(`${i + 1} 0 obj\n${dict}\n`);
    if (stream) put('stream\n'), put(stream), put('\nendstream\n');
    put('endobj\n');
  });
  const start = size;
  put(`xref\n0 6\n0000000000 65535 f \n${at.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${start}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
