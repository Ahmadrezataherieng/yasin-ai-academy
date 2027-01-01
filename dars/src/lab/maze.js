// Nobody tells the robot the way. He only gets points, and remembers what every step was worth (Q-learning).
import { Walker, reachable, after, N } from './mind.js';
import { fa } from '../util.js';

const map = (...rows) => rows.join('');
export const MAZES = {
  first: map('....#.T', '.##.#..', '.#....#', '.#.##..', '...#...', '.#...#.', 'S#.#...'),
  trap: map('......T', '.####..', '.#..#..', '.#..#x.', '.##x#x.', '.......', 'S..x...'),
  // found by a search over many maps: 97 of 100 robots stay with the apple without curiosity, 99 find the treasure with much
  greedy: map('..#....', '..#.#..', '.....#.', '#.....#', '.##a...', '##....T', 'S......'),
  own: map('......T', '.......', '.......', '.......', '.......', '.......', 'S......'),
};
const tasks = [
  { title: 'رباتی که هیچی بلد نیست', text: 'این ربات نه نقشه داره، نه راه رو بلده. بفرستش دنبالِ گنج و بشمر چند قدم الکی می‌ره.', map: 'first', buttons: ['go'] },
  { title: 'تمرین، تمرین، تمرین', text: 'حالا ۵۰ دور تمرینش بده. بعد بفرستش و ببین چند قدم می‌ره. خونه‌های سبزتر یعنی «از این‌جا به گنج نزدیکم».', map: 'first', buttons: ['train', 'go'] },
  { title: 'راهش رو ببند', text: 'ربات راه رو حفظه. روی یه خونه‌ی سرِ راهش بزن و دیوار بذار. بفرستش؛ بعد دوباره تمرینش بده.', map: 'first', buttons: ['#', 'train', 'go'], ready: true },
  { title: 'تله، راهِ کوتاهِ خطرناک', text: 'تله ۱۰ امتیاز کم می‌کنه. ربات اولش می‌افته توش، ولی یادش می‌مونه. تمرینش بده و ببین کدوم راه رو انتخاب می‌کنه.', map: 'trap', buttons: ['x', 'train', 'go'] },
  { title: 'کنجکاوی', text: 'سیب نزدیکه و ۱ امتیاز داره، گنج دوره و ۱۰ امتیاز. با کنجکاویِ صفر تمرینش بده، بعد با کنجکاویِ زیاد.', map: 'greedy', buttons: ['curious', 'train', 'go'] },
  { title: 'هزارتوی خودت', text: 'سخت‌ترین هزارتویی رو بساز که ربات هنوز بتونه حلش کنه. روی خونه‌ها بزن، بعد تمرینش بده.', map: 'own', buttons: ['#', 'x', '.', 'train', 'go'] },
];
const SETUP = 300; // rounds he has practised before "close his way"

function mount(ctx) {
  const canvas = document.createElement('canvas');
  ctx.view.append(canvas);
  const g = canvas.getContext('2d');
  let W = 1, H = 1, t, at, w, brush, curious, rounds, job, seen, trail, graph, wait, shown;
  let first = 0;
  const box = () => {
    const wide = W > H * 1.25;
    const bare = W < 420 && H < 330; // a small phone: the maze is what counts, the bars get only their line of text
    const size = Math.floor((bare ? Math.min(W - 20, H - 32) : wide ? Math.min(H - 24, W - 230) : Math.min(W - 20, H - 74)) / N);
    if (bare) return { size, x: (W - size * N) / 2, y: 4, wide: false, bare };
    return { size, x: wide ? 14 : (W - size * N) / 2, y: wide ? (H - size * N) / 2 : 8, wide };
  };
  const arrow = (x, y, way, r, alpha) => {
    g.save();
    g.translate(x, y);
    g.rotate((way * Math.PI) / 2);
    g.globalAlpha = alpha;
    g.beginPath();
    g.moveTo(0, -r);
    g.lineTo(r * 0.8, r * 0.55);
    g.lineTo(-r * 0.8, r * 0.55);
    g.fill();
    g.restore();
  };
  const robot = (x, y, s) => {
    g.fillStyle = '#17233f';
    g.fillRect(x - s * 0.02, y - s * 0.43, s * 0.04, s * 0.15);
    g.beginPath();
    g.arc(x, y - s * 0.43, s * 0.055, 0, 7);
    g.fillStyle = '#e8432e';
    g.fill();
    g.beginPath();
    g.roundRect(x - s * 0.31, y - s * 0.3, s * 0.62, s * 0.56, s * 0.15);
    g.fillStyle = '#1f62c4';
    g.fill();
    g.beginPath();
    g.roundRect(x - s * 0.22, y - s * 0.18, s * 0.44, s * 0.25, s * 0.1);
    g.fillStyle = '#fff';
    g.fill();
    g.fillStyle = '#17233f';
    for (const d of [-1, 1]) g.beginPath(), g.arc(x + d * s * 0.1, y - s * 0.055, s * 0.05, 0, 7), g.fill();
    g.fillRect(x - s * 0.22, y + s * 0.27, s * 0.15, s * 0.09);
    g.fillRect(x + s * 0.07, y + s * 0.27, s * 0.15, s * 0.09);
  };
  const thing = (c, x, y, s) => {
    if (c === 'x') {
      g.fillStyle = '#b3200f';
      for (const d of [-0.24, 0, 0.24]) g.beginPath(), g.moveTo(x + (d - 0.12) * s, y + s * 0.26), g.lineTo(x + d * s, y - s * 0.22), g.lineTo(x + (d + 0.12) * s, y + s * 0.26), g.fill();
    } else if (c === 'a') {
      g.fillStyle = '#d5321e';
      for (const d of [-0.1, 0.1]) g.beginPath(), g.arc(x + d * s, y + s * 0.06, s * 0.2, 0, 7), g.fill();
      g.fillStyle = '#17703a';
      g.beginPath();
      g.ellipse(x + s * 0.09, y - s * 0.23, s * 0.12, s * 0.06, -0.6, 0, 7);
      g.fill();
    } else if (c === 'T') {
      g.fillStyle = '#8a4b12';
      g.beginPath();
      g.roundRect(x - s * 0.33, y - s * 0.22, s * 0.66, s * 0.5, s * 0.08);
      g.fill();
      g.fillStyle = '#ffc22e';
      g.fillRect(x - s * 0.33, y - s * 0.03, s * 0.66, s * 0.08);
      g.beginPath();
      g.arc(x, y + s * 0.03, s * 0.1, 0, 7);
      g.fill();
    }
  };
  const paint = () => {
    const b = box();
    const s = b.size;
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < N * N; i++) {
      const [x, y] = [b.x + (i % N) * s, b.y + Math.floor(i / N) * s];
      const c = w.map[i];
      const top = Math.max(...w.q[i]);
      const k = Math.max(0, Math.min(1, top / 10));
      g.beginPath();
      g.roundRect(x + 2, y + 2, s - 4, s - 4, s * 0.16);
      g.fillStyle = c === '#' ? '#3d4d6e' : c === 'x' ? '#ffdcd4' : c === 'T' ? '#ffe9a3' : k > 0 ? `hsl(145 ${30 + 30 * k}% ${94 - 32 * k}%)` : '#fff';
      g.fill();
      if (trail.has(i) && c !== '#') {
        g.lineWidth = 3;
        g.strokeStyle = '#e08a00';
        g.stroke();
      }
      const [mx, my] = [x + s / 2, y + s / 2];
      thing(c, mx, my, s);
      if (top > 0.02 && '.S'.includes(c)) {
        g.fillStyle = '#17233f';
        arrow(mx, my, w.q[i].indexOf(top), s * 0.17, 0.55);
      }
    }
    robot(b.x + (shown.x + 0.5) * s, b.y + (shown.y + 0.5) * s, s);
    // how many steps every round took: the learning curve
    const area = b.wide ? { x: b.x + s * N + 24, y: H / 2 - 90, w: W - (b.x + s * N) - 44, h: 160 } : { x: b.x + 4, y: b.y + s * N + 24, w: s * N - 8, h: b.bare ? 0 : Math.max(16, H - (b.y + s * N) - 30) };
    g.fillStyle = '#17233f';
    g.textAlign = 'right';
    g.direction = 'rtl';
    g.font = `700 ${b.wide ? 16 : 13}px Vazirmatn`;
    g.fillText(graph.length ? `قدم‌های هر دور (${fa(rounds)} دور)` : 'هنوز هیچ دوری تمرین نکرده', area.x + area.w, area.y - 7);
    g.fillStyle = '#dbe6f5';
    g.fillRect(area.x, area.y, area.w, area.h);
    const last = graph.slice(-120);
    const each = area.w / Math.max(50, last.length);
    if (!b.bare) last.forEach(([n, end], i) => {
      const h = Math.max(2, (Math.min(200, n) / 200) ** 0.6 * area.h);
      g.fillStyle = end === 'T' ? '#17703a' : end === 'a' ? '#e08a00' : '#b3200f';
      g.fillRect(area.x + i * each, area.y + area.h - h, Math.max(1, each - 1), h);
    });
  };
  const spot = (i) => ({ x: i % N, y: Math.floor(i / N) });
  const reset = (text) => {
    w = new Walker(MAZES[t.map]);
    rounds = 0;
    graph = [];
    job = '';
    seen = new Set();
    trail = new Set();
    if (t.ready) {
      for (let i = 0; i < SETUP; i++) w.round(0.3);
      rounds = SETUP;
      w.start();
      trail = new Set(way());
      w.start();
    }
    shown = spot(w.at);
    if (text) ctx.say(text);
  };
  /** The way he would take now, without learning anything. */
  const way = () => {
    const list = [w.map.indexOf('S')];
    const copy = new Walker(w.map);
    copy.q = w.q;
    while (!copy.end && copy.steps < 60) list.push(copy.step(0, false));
    return list;
  };
  const verdict = (end, steps) => {
    const n = fa(steps);
    if (at === 0 && end === 'lost') {
      first = steps;
      return ctx.done(`${n} قدم رفت و آخرش گم شد! چون فقط شانسی می‌گرده. بریم تمرینش بدیم.`);
    }
    if (end === 'lost') return ctx.say(reachable(w.map) ? '۲۰۰ قدم رفت و گم شد! هنوز بلد نیست؛ تمرینش بده.' : 'گنج از همه طرف بسته‌ست. ربات هر چقدر هم تمرین کنه نمی‌رسه. یه راه باز کن.', 'bad');
    if (end === 'x') return ctx.say(`بعد از ${n} قدم افتاد توی تله. اینم یادش می‌مونه.`, 'bad');
    if (end === 'a') {
      seen.add('a');
      return ctx.say(`${n} قدم رفت و سیب رو برداشت. اولین چیزِ خوبی که پیدا کرده براش بسه! کنجکاویش رو بیشتر کن.`, 'bad');
    }
    if (at === 0) {
      first = steps;
      return ctx.done(`${n} قدم! کاملاً شانسی. نزدیک‌ترین راه خیلی کوتاه‌تره. بریم تمرینش بدیم.`);
    }
    if (at === 5) {
      const walls = [...w.map].filter((c) => c === '#').length;
      if (!rounds) return ctx.say(`${n} قدم، ولی شانسی. حالا تمرینش بده.`);
      return walls >= 8 ? ctx.done(`حلش کرد، با ${n} قدم و ${fa(walls)} دیوار! حالا می‌تونی یه جوری بسازی که بیشتر از ${n} قدم لازم شه؟`) : ctx.say(`${n} قدم. این که آسون بود! حداقل ۸ تا دیوار بذار.`);
    }
    if (at === 4) return rounds ? ctx.done(`گنج، با ${n} قدم! ${seen.has('a') ? 'بدون کنجکاوی به سیب راضی بود.' : 'حالا «از صفر» رو بزن و بدون کنجکاوی هم امتحان کن.'} آدم‌ها هم همین‌طورن.`) : ctx.say('گنج! ولی شانسی بود. تمرینش بده.');
    if (!rounds) return ctx.say(`${n} قدم، ولی شانسی. حالا تمرینش بده.`);
    if (at === 2 && !seen.has('wall')) return ctx.say(`${n} قدم، از همون راهی که حفظه. حالا وسطِ راهش دیوار بذار.`);
    if (at === 2 && !seen.has('again')) return ctx.say(`با ${n} قدم رسید، ولی بدون تمرینِ تازه. ۵۰ دور تمرینش بده.`);
    const best = shortest();
    if (steps > best + 2) return ctx.say(`${n} قدم. بهتر شد، ولی راهِ کوتاه‌تر هم هست. باز تمرینش بده.`);
    ctx.done([null, `${first ? `دفعه‌ی اول ${fa(first)} قدم بود، ` : ''}حالا فقط ${n} قدم! هیچ‌کس راه رو بهش نگفت.`, `راهِ قبلیش به درد نمی‌خورد، یه راهِ تازه پیدا کرد: ${n} قدم.`, `${n} قدم، بدون این‌که بیفته توی تله. از اشتباهِ خودش یاد گرفت.`][at]);
  };
  const shortest = () => {
    let now = [w.map.indexOf('S')];
    const old = new Set(now);
    for (let n = 0; now.length; n++) {
      if (now.some((i) => w.map[i] === 'T')) return n;
      now = now.flatMap((i) => [0, 1, 2, 3].map((k) => after(w.map, i, k))).filter((i) => w.map[i] !== 'x' && !old.has(i) && old.add(i));
    }
    return Infinity;
  };
  const stop = () => {
    job = '';
    tools();
  };
  const ACT = {
    go() {
      w.start();
      shown = spot(w.at);
      trail = new Set([w.at]);
      job = 'go';
      wait = 0;
      ctx.say('راه افتاد…');
      tools();
    },
    train() {
      w.start();
      trail = new Set();
      job = 50;
      wait = 0;
      ctx.say('داره تمرین می‌کنه. نگاه کن سبزها از گنج شروع می‌شن و می‌رن عقب.');
      tools();
    },
  };
  const tools = () => {
    ctx.tools.replaceChildren();
    if (job) return void ctx.button('بسه، وایسا', () => (w.start(), (shown = spot(w.at)), stop(), ctx.say('وایساد.')), { main: true });
    const names = { '#': 'دیوار', x: 'تله', '.': 'پاک‌کن' };
    for (const id of t.buttons) {
      if (names[id]) ctx.button(names[id], () => ((brush = id), tools(), ctx.say(`روی هر خونه بزنی، ${{ '#': 'دیوار', x: 'تله', '.': 'خالی' }[id]} می‌شه.`)), { on: brush === id }).classList.add('soft');
      else if (id === 'curious') for (const c of [0, 0.8]) ctx.button(`کنجکاوی ${c ? 'زیاد' : 'صفر'}`, () => {
        curious = c;
        reset(c ? `از هر ۱۰ قدم، ${fa(c * 10)} تاش رو الکی امتحان می‌کنه. حافظه‌ش هم پاک شد تا منصفانه باشه.` : 'همیشه فقط همون کاری که بلده. حافظه‌ش هم پاک شد تا منصفانه باشه.');
        tools();
      }, { on: curious === c }).classList.add('soft');
      else ctx.button({ go: 'بفرستش', train: '۵۰ دور تمرین' }[id], ACT[id], { main: id === 'go' });
    }
    if (at) ctx.button('از صفر', () => {
      reset('حافظه‌ش پاک شد و نقشه مثلِ اولش شد.');
      tools();
    }).classList.add('soft');
  };
  const put = (i) => {
    if (!brush || job || !'.#x'.includes(w.map[i])) return brush && !job && ctx.say('این یکی رو نمی‌شه عوض کرد.');
    const c = w.map[i] === brush ? '.' : brush;
    w.map = w.map.slice(0, i) + c + w.map.slice(i + 1);
    w.q[i] = [0, 0, 0, 0];
    if (at === 2 && trail.has(i) && c === '#') seen.add('wall');
    seen.delete('again');
    if (c === '#') trail.delete(i);
    ctx.sound.play('click');
    if (at === 5) ctx.save(w.map);
    if (!reachable(w.map)) ctx.say('حواست باشه: این‌جوری دیگه هیچ راهی به گنج نیست.', 'bad');
    else ctx.say(at === 2 ? (seen.has('wall') ? 'راهش بسته شد. حالا بفرستش ببین چی می‌شه.' : 'این‌جا سرِ راهش نبود. راهش همون خونه‌های نارنجیه.') : 'خوبه. ربات خبر نداره که نقشه عوض شده!');
  };
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const b = box();
    const x = Math.floor((e.clientX - r.left - b.x) / b.size);
    const y = Math.floor((e.clientY - r.top - b.y) / b.size);
    if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x);
  });
  ctx.onSize((a, b) => {
    const k = Math.min(2, devicePixelRatio || 1);
    [W, H] = [a, b];
    canvas.width = a * k;
    canvas.height = b * k;
    g.setTransform(k, 0, 0, k, 0, 0);
  });
  ctx.frame((dt) => {
    if (job === 'go') {
      wait -= dt;
      while (wait < 0 && !w.end) {
        wait += w.steps > 25 ? 0.03 : 0.16; // the long way of a beginner goes quicker
        trail.add(w.step(0, rounds > 0)); // he also learns on the way, or a new wall would hold him for ever
        if (w.steps < 26) ctx.sound.play('tick');
      }
      if (w.end) {
        const { end, steps } = w;
        ctx.sound.play(end === 'T' ? 'good' : 'bad');
        stop();
        verdict(end, steps);
      }
    } else if (job) {
      wait += dt;
      while (job && wait > 0.045) {
        wait -= 0.045;
        const end = w.round(curious);
        graph.push([w.steps, end]);
        rounds++;
        job--;
      }
      if (!job) {
        seen.add('again');
        w.start();
        stop();
        const good = graph.slice(-10).filter(([, e]) => e === 'T').length;
        ctx.say(good > 6 ? `۵۰ دور تموم شد. توی ۱۰ دورِ آخر ${fa(good)} بار به گنج رسید. بفرستش!` : reachable(w.map) ? `توی ۱۰ دورِ آخر ${good ? `فقط ${fa(good)} بار به گنج رسید` : 'یه بار هم به گنج نرسید'}. بفرستش ببین چی یاد گرفته.` : 'هیچ راهی به گنج نیست. یه دیوار رو بردار.');
      }
    }
    const want = spot(w.at);
    const k = Math.min(1, dt * 16);
    shown.x += (want.x - shown.x) * k;
    shown.y += (want.y - shown.y) * k;
    paint();
  });
  return {
    task(i, task) {
      at = i;
      t = task;
      curious = i === 4 ? 0 : 0.3;
      brush = t.buttons.find((b) => '#x'.includes(b));
      reset();
      const mine = i === 5 && ctx.load('');
      if (typeof mine === 'string' && /^[.#xST]{49}$/.test(mine) && mine.indexOf('S') === 42 && mine[6] === 'T') w.map = mine;
      tools();
      if (t.ready) ctx.say('خونه‌های نارنجی، راهیه که حفظه.');
    },
    get walker() {
      return w;
    },
  };
}

export const maze = {
  id: 'maze', title: 'هزارتوی ربات', text: 'دیوار و تله بذار، ربات خودش راه رو یاد می‌گیره.', tasks, mount,
  icon: '<rect x="3" y="3" width="42" height="42" rx="8" fill="#fff" stroke="#3d4d6e" stroke-width="4"/><path d="M14 4v20h10M34 44V24M24 14h10M14 34h10v10" fill="none" stroke="#3d4d6e" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="11" r="5" fill="#ffc22e"/><rect x="5.5" y="35" width="8" height="8" rx="2" fill="#1f62c4"/>',
};
