// The gate studio: wires with running current, tables that fill up as he tries, a mystery box, a machine that adds,
// and a burglar alarm he designs himself.
import { solve, table } from './logic.js';
import { fa } from '../util.js';

const A = { id: 'a', x: 52, y: 92 };
const B = { id: 'b', x: 52, y: 208 };
const two = (type, a, b, lamp) => ({ inputs: [{ ...A, label: a }, { ...B, label: b }], gates: [{ id: 'g', type, x: 200, y: 150, in: ['a', 'b'] }], lamps: [{ from: 'g', x: 342, y: 150, label: lamp }] });
const WORD = { AND: 'هر دو', OR: 'یکی بسه', XOR: 'فقط یکی', NOT: 'برعکس', NAND: 'نه هر دو' };
const COLOR = { AND: '#1f62c4', OR: '#8a3fc2', XOR: '#b3441c', NOT: '#0b7566', NAND: '#5b6478' };
const HIDDEN = ['OR', 'AND', 'XOR', 'NAND'];

const tasks = [
  { title: 'گیتِ AND: هر دو با هم', text: 'گاوصندوق بانک دو تا کلید داره، دستِ دو نفر. کلیدها رو بزن و هر ۴ حالت رو پیدا کن. کِی باز می‌شه؟', circuit: two('AND', 'کلید ۱', 'کلید ۲', 'گاوصندوق'), end: 'همینه! AND فقط وقتی می‌گه ۱ که هر دو ۱ باشن.' },
  { title: 'گیتِ OR: یکی هم بسه', text: 'خونه دو تا در داره، کنار هر در یه دکمه‌ی زنگ. هر ۴ حالت رو امتحان کن: زنگ کِی ساکت می‌مونه؟', circuit: two('OR', 'درِ جلو', 'درِ حیاط', 'زنگ'), end: 'OR می‌گه: یکی هم بسه. فقط با دو تا صفر ساکته.' },
  { title: 'گیتِ NOT: همه‌چی برعکس', text: 'درِ یخچال یه دکمه‌ی قایم‌شده داره. در بسته باشه، دکمه فشرده‌ست. ببین با چراغِ توش چی کار می‌کنه.', circuit: { inputs: [{ id: 'a', x: 52, y: 150, label: 'درِ بسته' }], gates: [{ id: 'g', type: 'NOT', x: 200, y: 150, in: ['a'] }], lamps: [{ from: 'g', x: 342, y: 150, label: 'چراغ یخچال' }] }, end: 'NOT هر چی بگیره برعکسش می‌کنه. در باز، چراغ روشن!' },
  { title: 'گیتِ XOR: فقط یکی', text: 'چراغِ راه‌پله یه کلید پایین داره و یکی بالا. هر کدوم رو بزنی، چراغ عوض می‌شه. هر ۴ حالت رو پیدا کن.', circuit: two('XOR', 'کلید پایین', 'کلید بالا', 'چراغ راه‌پله'), end: 'XOR وقتی ۱ می‌شه که دو تا کلید با هم فرق دارن.' },
  { title: 'جعبه‌ی مرموز', text: 'یه گیت توی این جعبه قایم شده. با کلیدها بازجوییش کن، بعد بگو کدومه. هر بار یکی دیگه‌ست.', mystery: true, circuit: two('OR', 'کلید ۱', 'کلید ۲', 'جواب') },
  { title: 'ماشینی که جمع بلده', text: 'گیت‌ها عدد نمی‌شناسن، ولی این دو تا با هم جمع می‌زنن! کاری کن ۱ + ۱ رو حساب کنه.', circuit: { inputs: [{ ...A, y: 84, label: 'عدد اول' }, { ...B, y: 204, label: 'عدد دوم' }], gates: [{ id: 'c', type: 'AND', x: 200, y: 84, in: ['a', 'b'] }, { id: 's', type: 'XOR', x: 200, y: 204, in: ['a', 'b'] }], lamps: [{ from: 'c', x: 342, y: 84, label: 'این لامپ ۲ تاست' }, { from: 's', x: 342, y: 204, label: 'این لامپ ۱ دونه‌ست' }] }, adder: true },
  { title: 'دزدگیرِ خودت', text: 'در یا پنجره باز شه، آژیر بزنه، ولی فقط وقتی دزدگیر روشنه. روی دو تا گیت بزن تا عوض شن و درستش کنی.', own: true, circuit: { inputs: [{ id: 'a', x: 48, y: 62, label: 'در باز' }, { id: 'b', x: 48, y: 150, label: 'پنجره باز' }, { id: 'c', x: 48, y: 238, label: 'دزدگیر روشن' }], gates: [{ id: 'g', type: 'AND', x: 160, y: 106, in: ['a', 'b'], swap: true }, { id: 'h', type: 'OR', x: 258, y: 172, in: ['g', 'c'], swap: true }], lamps: [{ from: 'h', x: 352, y: 172, label: 'آژیر' }] } },
];
const SWAP = ['AND', 'OR', 'XOR', 'NAND'];
const ALARM = (a, b, c) => (a | b) & c;

const GATE_W = 74;
function wire(from, to, k) {
  const mid = from.x + (to.x - from.x) * k;
  return `M${from.x} ${from.y}H${mid}V${to.y}H${to.x}`;
}

function draw(t, c, bits, seen) {
  const v = solve(c, bits);
  const spot = {};
  const wires = [];
  for (const p of c.inputs) spot[p.id] = { x: p.x + 26, y: p.y };
  for (const g of c.gates) {
    g.in.forEach((id, i) => {
      const y = g.in.length === 1 ? g.y : g.y + (i ? 15 : -15);
      // where two wires cross they turn at different places
      const k = c.gates.length > 1 && !t.own ? (id === 'a' ? 0.66 : 0.36) : 0.5;
      wires.push([wire(spot[id], { x: g.x - GATE_W / 2, y }, k), v[id]]);
    });
    spot[g.id] = { x: g.x + GATE_W / 2, y: g.y };
  }
  for (const l of c.lamps) wires.push([wire(spot[l.from], { x: l.x - 21, y: l.y }, 0.5), v[l.from]]);
  const gate = (g) => {
    const hidden = t.mystery && !t.solved;
    return `<g ${g.swap ? `data-gate="${g.id}" role="button" tabindex="0" aria-label="گیت ${g.type}، بزن تا عوض شه" class="press"` : ''} transform="translate(${g.x} ${g.y})">
      <path d="M-37 -32H6Q37 -32 37 0T6 32H-37Z" fill="${hidden ? '#17233f' : COLOR[g.type]}" ${g.swap ? 'stroke="#ffc22e" stroke-width="4"' : ''}/>
      <text y="${hidden ? 10 : -1}" x="-2" font-size="${hidden ? 30 : 17}" font-weight="800" fill="#fff" text-anchor="middle">${hidden ? '؟' : g.type}</text>${hidden ? '' : `<text y="18" x="-3" font-size="12.5" font-weight="700" fill="#fff" text-anchor="middle">${WORD[g.type]}</text>`}</g>`;
  };
  const sum = t.adder ? `<g class="sum"><rect x="92" y="250" width="216" height="42" rx="14" fill="#17233f"/><text x="200" y="279" direction="ltr" text-anchor="middle" font-size="24" font-weight="800" fill="#ffe08a">${fa(bits[0])} + ${fa(bits[1])} = ${fa(2 * v.c + v.s)}</text></g>` : '';
  const rows = table(c);
  const cell = 400 / rows.length;
  const book = t.adder ? '' : `<g transform="translate(0 302)">${rows.map((r, i) => {
    const known = seen.has(r.bits.join(''));
    const now = r.bits.join('') === bits.join('');
    return `<g transform="translate(${i * cell + 3} 0)"><rect width="${cell - 6}" height="44" rx="10" fill="${known ? (r.out[0] ? '#ffe08a' : '#fff') : '#dbe6f5'}" stroke="${now ? '#17233f' : '#0000'}" stroke-width="2.5"/>
      <text x="${(cell - 6) / 2}" y="${rows.length > 4 ? 18 : 28}" text-anchor="middle" font-size="${rows.length > 4 ? 12.5 : 16}" font-weight="750" fill="#17233f" direction="ltr">${rows.length > 4 ? r.bits.map((b) => fa(b)).join(' ') : `${r.bits.map((b) => fa(b)).join(' ')} → ${known ? fa(r.out[0]) : '؟'}`}</text>
      ${rows.length > 4 ? `<text x="${(cell - 6) / 2}" y="37" text-anchor="middle" font-size="15" font-weight="850" fill="#17233f">${known ? fa(r.out[0]) : '؟'}</text>` : ''}</g>`;
  }).join('')}</g>`;
  return `<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffd84a" stop-opacity=".95"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient></defs>
    ${wires.map(([d, on]) => `<path d="${d}" fill="none" stroke="${on ? '#e08a00' : '#a9b9d2'}" stroke-width="7" stroke-linejoin="round"/>${on ? `<path class="flow" d="${d}" fill="none" stroke="#fff3b0" stroke-width="3.5" stroke-linejoin="round"/>` : ''}`).join('')}
    ${c.inputs.map((p, i) => `<g class="press" data-in="${i}" role="switch" aria-checked="${!!bits[i]}" aria-label="${p.label}" tabindex="0" transform="translate(${p.x} ${p.y})"><rect x="-46" y="-42" width="92" height="84" fill="#0000"/><rect x="-28" y="-17" width="56" height="34" rx="17" fill="${bits[i] ? '#e08a00' : '#8493ad'}"/><circle cx="${bits[i] ? 11 : -11}" r="13" fill="#fff"/><text x="${bits[i] ? 11 : -11}" y="6" text-anchor="middle" font-size="16" font-weight="850" fill="#17233f">${fa(bits[i])}</text><text y="35" text-anchor="middle" font-size="13.5" font-weight="700" fill="#17233f">${p.label}</text></g>`).join('')}
    ${c.gates.map(gate).join('')}
    ${c.lamps.map((l) => `<g transform="translate(${l.x} ${l.y})">${v[l.from] ? '<circle r="46" fill="url(#glow)"/>' : ''}<circle r="21" fill="${v[l.from] ? '#ffd02e' : '#c3cfe2'}" stroke="#17233f" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="850" fill="#17233f">${fa(v[l.from])}</text><text y="${t.adder ? -32 : 42}" text-anchor="middle" font-size="13" font-weight="700" fill="#17233f">${l.label}</text></g>`).join('')}${sum}${book}`;
}

function mount(ctx) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '-4 0 408 352');
  ctx.view.append(svg);
  let t, c, bits, seen, last;
  const paint = () => {
    const focus = document.activeElement?.closest?.('[data-in],[data-gate]');
    const key = focus && svg.contains(focus) ? (focus.dataset.in ? `[data-in="${focus.dataset.in}"]` : `[data-gate="${focus.dataset.gate}"]`) : '';
    svg.innerHTML = draw(t, c, bits, seen);
    if (key) svg.querySelector(key)?.focus({ preventScroll: true });
  };
  const all = () => seen.size === 2 ** bits.length;
  const judge = () => {
    if (t.adder) {
      const n = bits[0] + bits[1];
      if (n === 2) ctx.done('۱ + ۱ شد یه «دو تایی» و صفر تا «یه دونه». یعنی ۲! همه‌ی جمع‌های گوشیت از همین دو تا گیت شروع می‌شه.');
      else ctx.say(n ? '۱ + ۰ می‌شه ۱. حالا هر دو رو ۱ کن.' : 'صفر به‌علاوه‌ی صفر، صفره.');
    } else if (t.own) {
      const wrong = table(c).filter((r) => r.out[0] !== ALARM(...r.bits)).length;
      if (!wrong) ctx.done('دزدگیرت درست کار می‌کنه! اول OR، بعد AND. حالا کلیدها رو بزن و مثل یه دزد امتحانش کن.');
      else if (all() || bits.includes(1)) {
        const now = solve(c, bits).h;
        const want = ALARM(...bits);
        ctx.say(now === want ? `توی این حالت درسته، ولی هنوز توی ${fa(wrong)} حالتِ دیگه اشتباه می‌کنه.` : now ? 'الان بی‌خودی آژیر می‌زنه!' : 'الان باید آژیر بزنه، ولی ساکته!', now === want ? '' : 'bad');
      } else ctx.say(`هنوز توی ${fa(wrong)} حالت از ۸ تا اشتباه می‌کنه. کلیدها رو بزن تا ببینی کجا.`);
    } else if (t.mystery) {
      if (!t.solved) ctx.say(all() ? 'هر ۴ جواب رو داری. حالا حدس بزن!' : `${fa(seen.size)} تا از ۴ حالت رو دیدی.`);
    } else if (all()) ctx.done(t.end);
    else ctx.say(`${fa(seen.size)} تا از ${fa(2 ** bits.length)} حالت رو پیدا کردی.`);
  };
  const flip = (i) => {
    bits = bits.map((b, k) => (k === i ? 1 - b : b));
    seen.add(bits.join(''));
    ctx.sound.play(bits[i] ? 'hop' : 'click');
    paint();
    judge();
  };
  const press = (e) => {
    const input = e.target.closest('[data-in]');
    const gate = e.target.closest('[data-gate]');
    if (input) flip(+input.dataset.in);
    if (gate) {
      const g = c.gates.find((x) => x.id === gate.dataset.gate);
      g.type = SWAP[(SWAP.indexOf(g.type) + 1) % SWAP.length];
      seen = new Set([bits.join('')]);
      ctx.sound.play('click');
      paint();
      judge();
    }
  };
  svg.addEventListener('click', press);
  svg.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    ctx.sound.start();
    press(e);
  });
  const mystery = () => {
    t.solved = false;
    const rest = HIDDEN.filter((g) => g !== last);
    c.gates[0].type = last = rest[Math.floor(Math.random() * rest.length)];
    bits = [0, 0];
    seen = new Set(['00']);
    ctx.tools.replaceChildren();
    for (const name of ['AND', 'OR', 'XOR', 'NAND']) {
      ctx.button(name, (b) => {
        if (t.solved) return;
        if (name !== c.gates[0].type) {
          const miss = table(c).find((r) => seen.has(r.bits.join('')) && r.out[0] !== table({ ...c, gates: [{ ...c.gates[0], type: name }] }).find((x) => x.bits.join('') === r.bits.join('')).out[0]);
          ctx.sound.play('bad');
          return ctx.say(miss ? `${name} نیست: با ${fa(miss.bits[0])} و ${fa(miss.bits[1])} باید یه چیز دیگه می‌گفت.` : `${name} نیست. یه حالت رو هنوز ندیدی که لوش می‌ده.`, 'bad');
        }
        t.solved = true;
        paint();
        b.classList.add('main');
        ctx.button('یه جعبه‌ی دیگه', mystery);
        ctx.done();
        ctx.say(seen.size === 4 ? `آفرین کارآگاه! ${name} بود.` : `${name} بود! ولی با ${fa(seen.size)} تا سرنخ یه کم شانسی هم بود.`, 'good');
      }).dir = 'ltr';
    }
    ctx.say('NAND یعنی NOT و AND با هم: فقط وقتی هر دو ۱ باشن، می‌گه ۰.');
    paint();
  };
  return {
    task(_, task) {
      t = { ...task };
      c = structuredClone(task.circuit);
      bits = c.inputs.map(() => 0);
      seen = new Set([bits.join('')]);
      if (t.mystery) return mystery();
      paint();
      judge();
    },
  };
}

export const gates = {
  id: 'gates', title: 'گیت‌های منطقی', text: 'با کلید و لامپ فکر کردن رو به برق یاد بده.', tasks, mount,
  icon: '<path d="M4 16h12M4 32h12M34 24h6" stroke="#e08a00" stroke-width="4" stroke-linecap="round"/><path d="M14 9h9q14 0 14 15T23 39h-9z" fill="#1f62c4"/><circle cx="42" cy="24" r="5" fill="#ffd02e" stroke="#17233f" stroke-width="2"/>',
};
