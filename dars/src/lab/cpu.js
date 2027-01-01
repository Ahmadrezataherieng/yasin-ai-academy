// The small computer: ten boxes of memory and a processor with three little boxes of its own. One press is one
// thing only: fetch, understand, or do. He can change every number and every instruction.
import { boot, step, DO } from './logic.js';
import { fa } from '../util.js';

const SAY = { LOAD: 'بیار از', ADD: 'جمع کن با', STORE: 'بذار توی', JUMP: 'بپر به', HALT: 'تموم' };
const SUM = [['LOAD', 6], ['ADD', 7], ['STORE', 8], ['HALT', 0], 0, 0, 3, 4, 0, 0];
const tasks = [
  { title: 'کامپیوتر فقط سه کار می‌کنه', text: 'خونه‌های ۰ تا ۳ دستورن، خونه‌های ۶ تا ۸ عدد. «یه قدم» رو بزن و دنبالِ نورها برو تا جواب برسه به خونه‌ی ۸.', ram: SUM, ok: (c) => c.phase === 'halt' && c.ram[8] === 7, end: 'گرفتی؟ بردار، بفهم، انجام بده. همین سه تا، از ماشین‌حساب تا گوشی.' },
  { title: 'عددهای خودت', text: 'روی خونه‌ی ۶ و ۷ بزن و عددشون رو عوض کن. کاری کن جواب بشه ۱۲. برنامه همونه، فقط حافظه فرق می‌کنه.', ram: SUM, ok: (c) => c.phase === 'halt' && c.ram[8] === 12, end: 'برنامه عوض نشد، جواب عوض شد! برای همین یه برنامه به دردِ همه می‌خوره.' },
  { title: 'باگ رو شکار کن', text: 'این برنامه باید ۵ + ۲ + ۱ رو حساب کنه و بذاره توی خونه‌ی ۹، ولی اشتباه درمیاد. روی دستورها بزن و درستش کن.', ram: [['LOAD', 6], ['ADD', 7], ['ADD', 7], ['STORE', 9], ['HALT', 0], 0, 5, 2, 1, 0], ok: (c) => c.phase === 'halt' && c.ram[9] === 8 && c.ram[6] === 5 && c.ram[7] === 2 && c.ram[8] === 1, end: 'باگ رو گرفتی! کامپیوتر اشتباه نکرده بود؛ دقیقاً همون چیزِ غلط رو انجام داد که نوشته بود.' },
  { title: 'دستوری که تموم نمی‌شه', text: '«بپر به ۱» یعنی برگرد عقب. «خودش بره» رو بزن و ببین خونه‌ی ۸ چی می‌شه وقتی کسی جلوش رو نگیره.', ram: [['LOAD', 8], ['ADD', 7], ['STORE', 8], ['JUMP', 1], 0, 0, 0, 10, 0, 0], ok: (c) => c.ram[8] >= 100, end: 'از ۱۰۰ گذشت! گوشیت هر ثانیه چند میلیارد از این قدم‌ها برمی‌داره.' },
  { title: 'برنامه‌ی خودت', text: 'یه برنامه بنویس که عددِ خونه‌ی ۶ رو دو برابر کنه و بذاره توی خونه‌ی ۹. روی هر خونه بزن تا عوضش کنی.', ram: [['HALT', 0], ['HALT', 0], ['HALT', 0], ['HALT', 0], 0, 0, 21, 0, 0, 0], ok: (c) => c.phase === 'halt' && c.ram[6] > 0 && c.ram[9] === (2 * c.ram[6]) % 256, end: 'تو همین الان به زبونِ خودِ پردازنده برنامه نوشتی. خیلی از برنامه‌نویس‌ها هم این کار رو نکردن!' },
];

// where things are in the picture, 400 wide
const box = (i) => ({ x: 306 - (i % 2) * 92, y: 44 + Math.floor(i / 2) * 58 });
const REG = { pc: { x: 14, y: 68 }, ir: { x: 14, y: 138 }, hand: { x: 14, y: 232 } };
const middle = (where) => (typeof where === 'number' ? { x: box(where).x + 44, y: box(where).y + 26 } : { x: REG[where].x + 72, y: REG[where].y + 27 });
const word = (v) => (Array.isArray(v) ? (v[0] === 'HALT' ? SAY.HALT : `${SAY[v[0]]} ${fa(v[1])}`) : fa(v));

function mount(ctx) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 400 340');
  ctx.view.append(svg);
  let t, ram, c, pick, run, wait, ride;
  const paint = () => {
    const PHASE = { fetch: 0, decode: 1, do: 2 };
    const light = c.last;
    svg.innerHTML = `
      <rect x="4" y="6" width="166" height="328" rx="20" fill="#17233f"/><text x="87" y="40" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">CPU پردازنده</text>
      ${[['pc', 'نوبتِ خونه‌ی', fa(c.pc)], ['ir', 'دستورِ الان', c.ir ? word(c.ir) : '…'], ['hand', 'توی دستش', fa(c.hand)]].map(([id, label, value]) => `<g transform="translate(${REG[id].x} ${REG[id].y})"><text x="134" y="-5" direction="rtl" font-size="12.5" font-weight="700" fill="#c6d6f2">${label}</text><rect width="146" height="44" rx="12" fill="${c.to === id ? '#ffe08a' : '#fff'}"/><text x="73" y="29" direction="rtl" text-anchor="middle" font-size="18" font-weight="800" fill="#17233f">${value}</text></g>`).join('')}
      ${['بردار', 'بفهم', 'انجام بده'].map((w, i) => `<g transform="translate(${[120, 72, 12][i]} 294)"><rect width="${[42, 42, 54][i]}" height="27" rx="9" fill="${light !== undefined && PHASE[light] === i ? '#ffc22e' : '#2d3d63'}"/><text x="${[21, 21, 27][i]}" y="18" text-anchor="middle" font-size="11.5" font-weight="750" fill="${light !== undefined && PHASE[light] === i ? '#17233f' : '#c6d6f2'}">${w}</text></g>`).join('')}
      <text x="302" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#17233f">RAM حافظه</text>
      ${c.ram.map((v, i) => {
        const p = box(i);
        const code = Array.isArray(v);
        const hot = c.from === i || c.to === i;
        return `<g class="press" data-box="${i}" role="button" tabindex="0" aria-label="خونه‌ی ${fa(i)}: ${word(v)}" transform="translate(${p.x} ${p.y})"><rect width="88" height="52" rx="12" fill="${hot ? '#ffe08a' : code ? '#dfe8ff' : '#fff'}" stroke="${pick === i ? '#b02a10' : c.pc === i && c.phase !== 'halt' ? '#e08a00' : '#a9b9d2'}" stroke-width="${pick === i || (c.pc === i && c.phase !== 'halt') ? 4 : 1.5}"/><text x="80" y="15" direction="rtl" font-size="11" font-weight="700" fill="#4b5875">خونه‌ی ${fa(i)}</text><text x="44" y="39" direction="rtl" text-anchor="middle" font-size="${code ? 15 : 20}" font-weight="800" fill="#17233f">${word(v)}</text></g>`;
      }).join('')}<g class="rider" hidden><rect x="-40" y="-16" width="80" height="32" rx="16" fill="#c8321a"/><text y="6" direction="rtl" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff"></text></g>`;
  };
  const TROUBLE = { end: 'از ته حافظه رد شد! یه «تموم» یا «بپر به» کم داره.', number: 'این‌جا عدد بود، نه دستور. پردازنده گیج شد و وایساد. آخرِ برنامه «تموم» بذار.', order: 'خواست با یه دستور حساب کنه! شماره‌ی خونه رو درست کن.' };
  const tell = () => {
    const v = c.ir && word(c.ir);
    if (c.trouble) return ctx.say(TROUBLE[c.trouble], 'bad');
    if (c.phase === 'halt') return t.ok(c) ? ctx.done(t.end) : ctx.say('برنامه تموم شد، ولی این جواب رو نمی‌خواستیم. یه چیزی رو عوض کن و دوباره راهش بنداز.', 'bad');
    if (t.ok(c)) ctx.done(t.end);
    else if (c.last === 'fetch') ctx.say(`بردار: دستورِ خونه‌ی ${fa(c.from)} اومد توی پردازنده.`);
    else if (c.last === 'decode') ctx.say(c.ir[0] === 'HALT' ? 'بفهم: می‌گه کار تمومه.' : `بفهم: «${v}». پس با خونه‌ی ${fa(c.ir[1])} کار داره.`);
    else if (c.last === 'do') ctx.say(`انجام بده: ${{ LOAD: `${fa(c.hand)} رو برداشت توی دستش.`, ADD: `حالا ${fa(c.hand)} توی دستشه.`, STORE: `${fa(c.hand)} رو گذاشت توی خونه‌ی ${fa(c.ir[1])}.`, JUMP: `برگشت سرِ خونه‌ی ${fa(c.pc)}.` }[c.ir[0]]}`);
  };
  const fresh = () => {
    c = boot(ram);
    ride = null;
    run = false;
  };
  const move = () => {
    if (c.phase === 'halt') fresh();
    const last = c.phase;
    c = { ...step(c), last };
    pick = null;
    const carried = last === 'do' ? (c.ir[0] === 'JUMP' ? fa(c.pc) : fa(c.hand)) : last === 'fetch' && c.ir ? word(c.ir) : '';
    ride = c.from !== null && c.to !== null && c.from !== undefined ? { a: middle(c.from), b: middle(c.to), k: 0, text: carried } : null;
    ctx.sound.play(c.trouble ? 'bad' : last === 'do' ? 'hop' : 'click');
    if (c.phase === 'halt') run = false;
    paint();
    tell();
    if (c.phase === 'halt' || !run) tools();
  };
  const set = (v) => {
    ram[pick] = v;
    fresh();
    paint();
    tools();
    ctx.sound.play('click');
  };
  const tools = () => {
    ctx.tools.replaceChildren();
    if (pick !== null) {
      const v = ram[pick];
      if (Array.isArray(v)) {
        for (const d of DO) ctx.button(SAY[d], () => set([d, d === 'HALT' ? 0 : v[1]]), { on: v[0] === d }).classList.add('soft');
        if (v[0] !== 'HALT') {
          ctx.button('خونه −', () => set([v[0], (v[1] + 9) % 10])).ariaLabel = 'خونه‌ی قبلی';
          ctx.button('خونه +', () => set([v[0], (v[1] + 1) % 10])).ariaLabel = 'خونه‌ی بعدی';
        }
        ctx.button('بشه عدد', () => set(0)).classList.add('soft');
      } else {
        for (const d of [-10, -1, 1, 10]) ctx.button(`${d > 0 ? '+' : '−'}${fa(Math.abs(d))}`, () => set((v + d + 256) % 256)).dir = 'ltr';
        ctx.button('بشه دستور', () => set(['LOAD', 6])).classList.add('soft');
      }
      ctx.button('آماده‌ست', () => {
        pick = null;
        paint();
        tools();
      }, { main: true });
      return ctx.say(`داری خونه‌ی ${fa(pick)} رو عوض می‌کنی.`);
    }
    ctx.button(run ? 'وایسا' : c.phase === 'halt' ? 'دوباره از اول' : 'یه قدم', () => {
      if (run) {
        run = false;
        return tools();
      }
      move();
    }, { main: true });
    if (!run) {
      ctx.button('خودش بره', () => {
        if (c.phase === 'halt') fresh();
        run = true;
        wait = 0;
        tools();
      });
      ctx.button('از اول', () => {
        ram = structuredClone(t.ram);
        fresh();
        paint();
        tools();
        ctx.say('همه‌چی مثلِ اولش شد.');
      }).classList.add('soft');
    }
  };
  const choose = (e) => {
    const b = e.target.closest('[data-box]');
    if (!b) return;
    pick = pick === +b.dataset.box ? null : +b.dataset.box;
    fresh();
    paint();
    tools();
    if (pick === null) ctx.say();
  };
  svg.addEventListener('click', choose);
  svg.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const at = e.target.closest('[data-box]')?.dataset.box;
    choose(e);
    svg.querySelector(`[data-box="${at}"]`)?.focus();
  });
  ctx.frame((dt) => {
    if (run && (wait -= dt) < 0) {
      wait = Math.max(0.05, 0.6 - c.steps * 0.03); // starts slowly, then faster and faster
      move();
    }
    const rider = svg.querySelector('.rider');
    if (!rider || !ride) return;
    ride.k = Math.min(1, ride.k + dt / 0.55);
    const k = 1 - (1 - ride.k) ** 3;
    rider.removeAttribute('hidden');
    rider.querySelector('text').textContent = ride.text;
    rider.setAttribute('transform', `translate(${ride.a.x + (ride.b.x - ride.a.x) * k} ${ride.a.y + (ride.b.y - ride.a.y) * k})`);
    if (ride.k === 1) {
      ride = null;
      rider.setAttribute('hidden', '');
    }
  });
  return {
    task(_, task) {
      t = task;
      ram = structuredClone(t.ram);
      pick = null;
      fresh();
      paint();
      tools();
      ctx.say('یه قدم، فقط یه کار.');
    },
  };
}

export const cpu = {
  id: 'cpu', title: 'مغزِ کامپیوتر', text: 'قدم‌به‌قدم ببین پردازنده چی کار می‌کنه و براش برنامه بنویس.', tasks, mount,
  icon: '<path d="M16 4v40M24 4v40M32 4v40M4 16h40M4 24h40M4 32h40" stroke="#8a9bb8" stroke-width="3"/><rect x="9" y="9" width="30" height="30" rx="6" fill="#17233f"/><rect x="17" y="17" width="14" height="14" rx="3" fill="#ffc22e"/>',
};
