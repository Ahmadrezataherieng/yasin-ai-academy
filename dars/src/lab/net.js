// A network that really learns: taste, not pictures. Every face is one glass somebody has tasted; the colour behind
// it is what the network thinks. Learning is real backpropagation (mind.js), the curve is its real error.
import { Net } from './mind.js';
import { fa } from '../util.js';

// [sugar, lemon or heat, liked?], everything from -1 to 1
export const RECIPES = {
  lemonade: [[-0.8, -0.1, 0], [-0.55, 0.5, 0], [-0.2, 0.2, 0], [0.1, 0.75, 0], [-0.75, 0.85, 0], [0.4, 0.9, 0], [-0.4, -0.05, 0], [0.8, 0.1, 1], [0.5, -0.5, 1], [0.1, -0.6, 1], [-0.35, -0.85, 1], [0.75, -0.8, 1], [0.35, -0.05, 1], [0.85, 0.5, 1]],
  tea: [[0, 0, 1], [0.3, 0.2, 1], [-0.3, 0.15, 1], [0.1, -0.35, 1], [-0.2, -0.25, 1], [0.05, 0.4, 1], [0.38, -0.12, 1], [-0.85, 0, 0], [0.88, 0.05, 0], [0, 0.88, 0], [0.05, -0.88, 0], [-0.7, 0.7, 0], [0.72, 0.68, 0], [-0.68, -0.7, 0], [0.7, -0.72, 0], [-0.8, -0.35, 0], [0.4, 0.85, 0], [-0.4, -0.85, 0]],
};
const tasks = [
  { title: 'خودت مغزش باش', text: 'هر صورتک یه لیوان لیموناده. پیچ‌ها رو بچرخون تا خوشمزه‌ها روی نارنجی بیفتن و بدمزه‌ها روی آبی.', data: 'lemonade', high: 'خیلی ترش', low: 'بی‌لیمو', hidden: 0, hand: true },
  { title: 'حالا خودش یاد بگیره', text: 'همون کار، ولی تو دست نزن. «یاد بگیر» رو بزن: خطا رو می‌بینه و پیچ‌ها رو خودش یه ذره می‌چرخونه، صدها بار.', data: 'lemonade', high: 'خیلی ترش', low: 'بی‌لیمو', hidden: 0 },
  { title: 'چای، سخت‌تر از لیموناد', text: 'چای یخ بده، چای جوش هم بده، وسطش خوبه. یه سلولِ تنها فقط بلده یه خطِ صاف بکشه. ببین به چه روزی می‌افته.', data: 'tea', high: 'داغ', low: 'یخ', hidden: 0, stuck: true },
  { title: 'سلول‌ها تیم می‌شن', text: 'سلولِ وسط اضافه کن. هر کدوم یه خط می‌کشه و با هم دورِ جای خوب رو می‌گیرن. با کمترین سلول حلش کن.', data: 'tea', high: 'داغ', low: 'یخ', hidden: 1, cells: true },
  { title: 'سلیقه‌ی خودت', text: 'روی صفحه بزن و بگو چه چایی رو دوست داری و چه چایی رو نه. بعد بذار سلیقه‌ت رو یاد بگیره.', data: null, high: 'داغ', low: 'یخ', hidden: 5, cells: true, own: true },
];
const LIKE = '#d97900';
const NOT = '#1f62c4';
const MOST = 8;

function mount(ctx) {
  const canvas = document.createElement('canvas');
  ctx.view.append(canvas);
  const g = canvas.getContext('2d');
  const small = Object.assign(document.createElement('canvas'), { width: 32, height: 32 });
  const sg = small.getContext('2d');
  let W = 1, H = 1, t, net, points, curve, steps, run, kind, fresh, known, hidden;
  const box = () => {
    const wide = W > H * 1.1;
    // a small phone: the two pictures are what counts, the error gets only its line of text
    const bare = H < 330;
    const s = bare ? Math.min(W * 0.58, H - 50) : wide ? Math.min(H - 190, W * 0.52) : Math.min(W * 0.58, H - 118);
    return { wide, s, x: wide ? 44 : 30, y: 14, net: { x: (wide ? 44 : 30) + s + 14, w: W - s - (wide ? 76 : 52) }, curve: { x: wide ? 44 : 14, y: s + (wide ? 76 : 64), w: W - (wide ? 76 : 28), h: bare ? 0 : H - s - (wide ? 92 : 74) } };
  };
  const face = (x, y, r, like, wrong) => {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fillStyle = like ? LIKE : NOT;
    g.fill();
    g.lineWidth = wrong ? 3.5 : 2;
    g.strokeStyle = wrong ? '#b3200f' : '#fff';
    g.stroke();
    g.fillStyle = g.strokeStyle = '#fff';
    for (const d of [-1, 1]) g.beginPath(), g.arc(x + d * r * 0.34, y - r * 0.22, r * 0.13, 0, 7), g.fill();
    g.lineWidth = 1.6;
    g.beginPath();
    like ? g.arc(x, y + r * 0.08, r * 0.45, 0.35, Math.PI - 0.35) : g.arc(x, y + r * 0.75, r * 0.42, Math.PI + 0.5, -0.5);
    g.stroke();
  };
  const field = () => {
    const pic = sg.createImageData(32, 32);
    for (let i = 0; i < 1024; i++) {
      const o = net.think(((i % 32) / 31) * 2 - 1, 1 - (Math.floor(i / 32) / 31) * 2).out;
      const k = Math.abs(o - 0.5) * 2 * 0.62 + 0.06;
      const c = o > 0.5 ? [255, 168, 40] : [70, 140, 235];
      for (let j = 0; j < 3; j++) pic.data[i * 4 + j] = 255 + (c[j] - 255) * k;
      pic.data[i * 4 + 3] = 255;
    }
    sg.putImageData(pic, 0, 0);
  };
  const label = (text, x, y, size = 13, align = 'center', color = '#17233f') => {
    g.font = `700 ${size}px Vazirmatn`;
    g.textAlign = align;
    g.direction = 'rtl';
    g.fillStyle = color;
    g.fillText(text, x, y);
  };
  const paint = () => {
    const b = box();
    g.clearRect(0, 0, W, H);
    field();
    g.imageSmoothingEnabled = true;
    g.drawImage(small, b.x, b.y, b.s, b.s);
    g.lineWidth = 2;
    g.strokeStyle = '#17233f';
    g.strokeRect(b.x, b.y, b.s, b.s);
    const r = Math.max(9, b.s / 30);
    for (const [x, y, like] of points) face(b.x + ((x + 1) / 2) * b.s, b.y + ((1 - y) / 2) * b.s, r, like, net.think(x, y).out > 0.5 !== !!like);
    const big = b.wide ? 16 : 13;
    label('خیلی شیرین', b.x + b.s, b.y + b.s + big + 6, big, 'right');
    label('بی‌شکر', b.x, b.y + b.s + big + 6, big, 'left');
    g.save();
    g.translate(b.x - 9, b.y);
    g.rotate(-Math.PI / 2);
    label(t.high, 0, 0, big, 'right');
    label(t.low, -b.s, 0, big, 'left');
    g.restore();
    // the network
    const { w } = b.net;
    const X = [b.net.x + 15, b.net.x + w / 2, b.net.x + w - 15];
    const IN = [b.y + b.s * 0.3, b.y + b.s * 0.7];
    const cell = (x, y, size, value, text) => {
      g.beginPath();
      g.arc(x, y, size, 0, 7);
      g.fillStyle = value === null ? '#fff' : value > 0 ? '#ffcf80' : '#a9c8f5';
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#17233f';
      g.stroke();
      if (text) label(text, x, y + size + big + 2, big - 1);
    };
    const line = (x1, y1, x2, y2, q) => {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.lineWidth = Math.min(11, 1 + Math.abs(q) * 1.9);
      g.strokeStyle = q > 0 ? LIKE : NOT;
      g.globalAlpha = 0.8;
      g.stroke();
      g.globalAlpha = 1;
    };
    const OUT = b.y + b.s / 2;
    const mid = net.w.map((_, i) => b.y + (b.s * (i + 0.5)) / net.hidden);
    if (net.hidden) net.w.forEach((row, i) => (IN.forEach((y, k) => line(X[0], y, X[1], mid[i], row[k])), line(X[1], mid[i], X[2], OUT, net.v[i])));
    else IN.forEach((y, k) => line(X[0], y, X[2], OUT, net.v[k]));
    IN.forEach((y, k) => cell(X[0], y, 10, null, ['شکر', t.low === 'یخ' ? 'گرما' : 'لیمو'][k]));
    const size = Math.min(11, (b.s / Math.max(4, net.hidden)) * 0.36);
    mid.forEach((y, i) => cell(X[1], y, size, net.v[i]));
    cell(X[2], OUT, 13, null, 'نظرش');
    // the error
    const c = b.curve;
    g.fillStyle = '#e3ecf8';
    g.fillRect(c.x, c.y, c.w, c.h);
    if (c.h > 0 || c.y < H) label(steps ? `خطا بعد از ${fa(steps)} بار تمرین` : 'خطا', c.x + c.w, c.y - 6, big, 'right');
    if (curve.length > 1 && c.h > 0) {
      const top = Math.max(0.8, ...curve);
      g.beginPath();
      curve.forEach((e, i) => g.lineTo(c.x + (i / Math.max(60, curve.length - 1)) * c.w, c.y + c.h - 3 - (Math.min(e, top) / top) * (c.h - 8)));
      g.lineWidth = 3.5;
      g.lineJoin = 'round';
      g.strokeStyle = '#b3200f';
      g.stroke();
    }
  };
  const again = (say) => {
    net = new Net(hidden);
    if (t.hand) net.v = [-1, 1, 0];
    [curve, steps, run] = [[], 0, false];
    if (say) ctx.say(say);
    fresh = true;
  };
  const both = () => points.some((p) => p[2]) && points.some((p) => !p[2]);
  const check = (end) => {
    const wrong = net.wrong(points);
    if (t.hand) {
      if (!wrong) ctx.done('همه درست! این پیچ‌ها اسمشون «وزن»ه. هوش مصنوعی یعنی یه عالمه از همین پیچ‌ها.');
      else ctx.say(`${fa(wrong)} لیوان هنوز اشتباهه (دورشون قرمزه).`);
      return;
    }
    if (t.stuck) {
      if (steps >= 360) {
        run = false;
        tools();
        ctx.done(`${fa(steps)} بار تمرین و هنوز ${fa(wrong)} تا اشتباه! تقصیرِ تمرین نیست؛ با یه خطِ صاف نمی‌شه دورِ وسط رو گرفت.`);
      } else ctx.say(`هنوز ${fa(wrong)} تا اشتباه داره…`);
      return;
    }
    if (!wrong && curve.at(-1) < 0.16) {
      run = false;
      tools();
      const n = fa(net.hidden);
      if (t.own) return points.length >= 8 ? ctx.done('سلیقه‌ت رو یاد گرفت! حالا بقیه‌ی صفحه رو ببین: درباره‌ی چای‌هایی هم نظر داره که هیچ‌وقت نچشیدی.') : ctx.say(`یاد گرفت. ولی با ${fa(points.length)} تا نمونه؟ حداقل ۸ تا بذار که سلیقه‌ت رو بشناسه.`);
      if (t.cells) return ctx.done(net.hidden > 3 ? `با ${n} سلول حل شد! حالا با کمتر هم می‌تونی؟` : `فقط با ${n} سلول! سه تا خط، یه مثلث دورِ جای خوب. کمتر از این نمی‌شه.`);
      return ctx.done(`بعد از ${fa(steps)} بار تمرین، همه درست. هیچ‌کس نگفت پیچ‌ها رو کجا بذاره.`);
    }
    if (steps >= 1500) {
      run = false;
      tools();
      return ctx.say(wrong ? `گیر کرد، ${fa(wrong)} تا اشتباه موند. ${net.hidden < 3 && t.cells ? 'یه سلول اضافه کن.' : '«از صفر» رو بزن؛ گاهی شروعِ بد داره.'}` : 'همه درست، فقط هنوز خیلی مطمئن نیست.', wrong ? 'bad' : '');
    }
    if (end) ctx.say(wrong ? `وایساد. هنوز ${fa(wrong)} تا اشتباه.` : 'وایساد. همه درسته.');
    else ctx.say(wrong ? `هنوز ${fa(wrong)} تا اشتباه داره…` : 'همه درست! داره مطمئن‌تر می‌شه…');
  };
  const tools = () => {
    ctx.tools.replaceChildren();
    if (t.hand) {
      ['شکر', 'لیمو', 'هُل'].forEach((name, i) => {
        const l = document.createElement('label');
        l.className = 'knob';
        l.innerHTML = `<span>${name}</span><input type="range" min="-5" max="5" step="0.1" dir="ltr" value="${net.v[i]}"><b dir="ltr"></b>`;
        const input = l.querySelector('input');
        const show = () => (l.querySelector('b').textContent = fa(net.v[i], 1));
        input.addEventListener('input', () => {
          net.v[i] = +input.value;
          show();
          fresh = true;
          check();
        });
        show();
        ctx.tools.append(l);
      });
      return;
    }
    if (t.own && !run) {
      for (const [k, name] of [[1, 'دوست دارم'], [0, 'دوست ندارم']]) ctx.button(name, () => ((kind = k), tools(), ctx.say(`حالا روی صفحه بزن و چای‌هایی رو بذار که ${k ? 'دوست داری' : 'دوست نداری'}.`)), { on: kind === k }).classList.add(k ? 'tasty' : 'yuck');
    }
    ctx.button(run ? 'بسه، وایسا' : 'یاد بگیر', () => {
      if (run) {
        run = false;
        check(true);
      } else if (!both()) return ctx.say('اول از هر دو جور بذار: چند تا که دوست داری، چند تا که نه.', 'bad');
      else {
        if (steps >= 1500 || (t.stuck && steps >= 360)) again();
        run = true;
      }
      tools();
    }, { main: true });
    if (run) return;
    if (t.cells) {
      const set = (n) => {
        hidden = n;
        again(n === 1 ? 'یه سلولِ وسط. یعنی هنوز یه خط.' : `${fa(n)} سلولِ وسط، یعنی ${fa(n)} تا خط. از صفر شروع می‌کنه.`);
        tools();
      };
      ctx.button('سلول −', () => set(hidden - 1)).disabled = hidden <= 1;
      ctx.button('سلول +', () => set(hidden + 1)).disabled = hidden >= MOST;
    }
    ctx.button('از صفر', () => (again('همه‌ی وزن‌هاش دوباره الکی شد.'), tools())).classList.add('soft');
    if (t.own) ctx.button('پاک کن', () => {
      points = [];
      ctx.save(points);
      again('صفحه خالی شد.');
      tools();
    }).classList.add('soft');
  };
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const b = box();
    const x = ((e.clientX - r.left - b.x) / b.s) * 2 - 1;
    const y = 1 - ((e.clientY - r.top - b.y) / b.s) * 2;
    if (Math.abs(x) > 1 || Math.abs(y) > 1) return;
    if (!t.own) {
      const o = net.think(x, y).out;
      return ctx.say(`این لیوان رو نچشیده، ولی می‌گه ${fa(o * 100)}٪ خوشمزه‌ست.`);
    }
    if (points.length >= 60) return ctx.say('بسه، دیگه جا نیست! «یاد بگیر» رو بزن.');
    points.push([+x.toFixed(2), +y.toFixed(2), kind]);
    ctx.save(points);
    ctx.sound.play(kind ? 'hop' : 'click');
    fresh = true;
    if (steps && !run) curve = [], (steps = 0), (net.m = null), (net.t = 0);
    ctx.say(both() ? `${fa(points.length)} تا نمونه داری. هر وقت خواستی «یاد بگیر» رو بزن.` : `خوبه. یادت باشه از اون یکی جور هم بذاری: «${kind ? 'دوست ندارم' : 'دوست دارم'}».`);
  });
  ctx.onSize((a, b) => {
    const k = Math.min(2, devicePixelRatio || 1);
    [W, H] = [a, b];
    canvas.width = a * k;
    canvas.height = b * k;
    g.setTransform(k, 0, 0, k, 0, 0);
    fresh = true;
  });
  let beat = 0;
  ctx.frame((dt) => {
    if (run) {
      beat += dt;
      while (beat > 0.03) {
        beat -= 0.03;
        for (let i = 0; i < 3; i++) net.learn(points), steps++;
        curve.push(net.slope(points).loss);
      }
      check();
      fresh = true;
    }
    if (fresh) paint();
    fresh = false;
  });
  document.fonts.ready.then(() => (fresh = true));
  return {
    task(_, task) {
      t = task;
      hidden = t.hidden;
      kind = 1;
      known = t.own && ctx.load([]);
      points = t.own ? (Array.isArray(known) ? known.filter((p) => Array.isArray(p) && p.length === 3) : []) : RECIPES[t.data];
      again();
      tools();
      if (t.hand) check();
      else ctx.say(t.own ? '' : 'هنوز هیچی بلد نیست: پیچ‌هاش الکی چرخیده.');
    },
  };
}

export const net = {
  id: 'net', title: 'شبکه‌ی یادگیر', text: 'یه مغزِ کوچیک که جلوی چشمت مزه‌ها رو یاد می‌گیره.', tasks, mount,
  icon: '<path d="M9 14 24 9l15 15M9 34l15 5 15-15M9 14l15 30M9 34 24 9M9 14l15 10 15 0M9 34l15-10" stroke="#8a9bb8" stroke-width="2.5" fill="none"/><g stroke="#17233f" stroke-width="2"><circle cx="9" cy="14" r="5" fill="#fff"/><circle cx="9" cy="34" r="5" fill="#fff"/><circle cx="24" cy="9" r="5" fill="#ffc22e"/><circle cx="24" cy="24" r="5" fill="#a9c8f5"/><circle cx="24" cy="39" r="5" fill="#ffc22e"/><circle cx="39" cy="24" r="6" fill="#12b5a5"/></g>',
};
