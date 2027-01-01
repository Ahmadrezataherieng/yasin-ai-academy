// Secret letter, stage 2: the world's own alphabet. Every letter is one byte
// (ASCII, A = 65), so the message can also travel as plain zeros and ones.
// A page of its own behind #nameh2=…, light, without 3D. Nothing leaves the
// device except the link that somebody shares.
import { fa, esc, Sound } from '../util.js';
import { extraStyle } from './css.js';

export const MAX_MSG = 24;
export const MAX_NAME = 14;
const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
const KEY = 'dars-nameh2';

/** Only signs with a place in the table that are fun to read: letters, digits, space, ! ? . , */
export const plainAscii = (text) => [...String(text ?? '')].filter((c) => /[A-Za-z0-9 !?.,]/.test(c)).join('').replace(/ +/g, ' ').trim().slice(0, MAX_MSG).trim();
export const byteOf = (c) => c.charCodeAt(0).toString(2).padStart(8, '0');
export const bytesOf = (text) => [...text].map(byteOf).join(' ');
export const partsOf = (v) => WEIGHTS.filter((w) => v & w);
const isLetter = (c) => /[A-Za-z]/.test(c);
/** The next letter to read; spaces, digits and marks are free. */
export function nextLetter(text, i) {
  while (i < text.length && !isLetter(text[i])) i++;
  return i;
}
export const cleanName = (name) => [...String(name ?? '').replace(/[\u0000-\u001f]/g, '').trim()].slice(0, MAX_NAME).join('').trim();

const b64 = (s) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const asciiCode = ({ text, from }) => `1.${b64(text)}.${encodeURIComponent(from)}`;
export function readAscii(code) {
  try {
    const [, body, name] = String(code).match(/^1\.([\w-]{1,40})\.(.*)$/);
    const text = atob(body.replace(/-/g, '+').replace(/_/g, '/'));
    if (plainAscii(text) !== text || !isLetter(text[nextLetter(text, 0)] ?? '')) return null;
    let from = name;
    try {
      from = decodeURIComponent(name);
    } catch {}
    return { text, from: cleanName(from) || 'یه دوست' };
  } catch {
    return null;
  }
}
const HOME = 'https://dars.ahmadreza.de/';
export const asciiLink = (letter) => `${/^https?:$/.test(location.protocol) ? location.origin + '/' : HOME}#nameh2=${asciiCode(letter)}`;

const lights = (v) => `<div class="lights byte" dir="ltr">${WEIGHTS.map((w) => `<span class="${v & w ? 'on' : ''}"><b>${fa(w)}</b><i></i></span>`).join('')}</div>`;
const sum = (v) => `<b dir="ltr">${partsOf(v).map((w) => fa(w)).join(' + ')}</b>`;
const table = (small) => `<div class="abc latin" dir="ltr">${Array.from({ length: 26 }, (_, i) => {
  const c = String.fromCharCode((small ? 97 : 65) + i);
  return `<button data-ch="${c}"><b>${c}</b><i>${fa(c.charCodeAt(0))}</i></button>`;
}).join('')}</div>`;

export function asciiPage(root, letter) {
  const sound = new Sound();
  // what is open: 'hello' (the trick), 'read', 'done', 'write'
  let page = 'hello';
  let demo = 65; // A
  let i = letter ? nextLetter(letter.text, 0) : 0;
  let no = 0;
  const mine = { from: '', text: '' };
  try {
    Object.assign(mine, JSON.parse(localStorage.getItem(KEY)) ?? {});
  } catch {}
  extraStyle();
  root.className = 'gift nameh nameh2';
  root.addEventListener('pointerdown', () => sound.start());

  const hello = () => {
    const small = demo >= 97;
    return `<h1>${letter ? `یه نامه‌ی مخفی از ${esc(letter.from)}` : 'نامه‌ی مخفی، مرحله‌ی ۲'}</h1>
      <p class="by">رمزِ قبلی فقط مالِ خودمون بود. این یکی رو همه‌ی کامپیوترهای دنیا بلدن. اسمش <b dir="ltr">ASCII</b>ـه: هر حرف، یه بایت.</p>
      <p class="big" dir="ltr"><b>${String.fromCharCode(demo)}</b> = ${fa(demo)}</p>${lights(demo)}
      <p class="by">${small ? 'دیدی؟ فقط لامپِ ۳۲ روشن شد و حرف کوچیک شد!' : 'لامپِ ۶۴ می‌گه «من یه حرفم». بقیه می‌گن حرفِ چندم.'}</p>
      <div class="row"><button class="btn" data-case>${small ? 'لامپِ ۳۲ رو خاموش کن' : 'لامپِ ۳۲ رو بزن'}</button><button class="btn" data-more>حرفِ بعدی</button></div>
      <div class="row"><button class="btn main" data-go>${letter ? 'نامه رو باز کن' : 'نامه‌ی خودم رو بنویسم'}</button></div>`;
  };
  function reading() {
    const c = letter.text[i];
    const v = c.charCodeAt(0);
    const hint = !no ? 'لامپ‌های روشن رو جمع کن، بعد حرفش رو بزن.' : no === 1 ? `نه! این‌ها رو جمع کن: ${sum(v)}` : `جمعش می‌شه ${fa(v)}. حرفِ شماره‌ی ${fa(v)} کدومه؟`;
    return `${lights(v)}<p class="so-far" dir="ltr">${[...letter.text].map((x, k) => `<b class="${k === i ? 'now' : ''}">${k < i || !isLetter(x) ? (x === ' ' ? '&nbsp;' : esc(x)) : '·'}</b>`).join('')}</p>
      <p class="by ${no ? 'miss' : ''}" role="status">${hint}</p>${table(v >= 97)}
      <button class="plainly" data-open>خسته شدم، خودت بخونش</button>`;
  }
  const done = () => `<h1>رمز باز شد!</h1><p class="message" dir="ltr">${esc(letter.text)}</p>
      <p class="bin" dir="ltr">${bytesOf(letter.text)}</p>
      <p class="by">از طرفِ ${esc(letter.from)}. هر ${fa(8)} تا صفر و یک، یه حرف. کلِ نامه ${fa(letter.text.length)} بایته.</p>
      <div class="row"><button class="btn main" data-write>با صفر و یک جواب بده</button><button class="btn" data-again>دوباره بخون</button></div>`;
  const write = () => `<h1>نامه‌ی صفر و یکیِ تو</h1>
      <form class="write"><label>پیغامت، با حرفِ انگلیسی<input name="text" dir="ltr" maxlength="${MAX_MSG}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Salam dadash" value="${esc(mine.text)}"></label>
      <label>اسمِ خودت<input name="from" maxlength="${MAX_NAME}" autocomplete="off" value="${esc(mine.from)}"></label></form>
      <p class="bin" dir="ltr" data-bin></p><p class="by" data-count role="status"></p>
      <div class="row"><button class="btn main" data-send>لینکِ نامه رو بده</button><button class="btn" data-bits>فقط صفر و یک رو کپی کن</button></div>`;

  function count() {
    const line = root.querySelector('[data-count]');
    if (!line) return;
    const text = plainAscii(mine.text);
    root.querySelector('[data-bin]').textContent = bytesOf(text);
    line.textContent = text ? `${fa(text.length)} بایت، یعنی ${fa(text.length * 8)} تا صفر و یک. فاصله هم یه بایته!`
      : mine.text.trim() ? 'حرفِ فارسی توی جدولِ ASCII جا نداره. با حرفِ انگلیسی بنویس، مثلاً Salam.' : 'هر چی بنویسی، این‌جا صفر و یک می‌شه.';
  }
  function draw() {
    root.innerHTML = { hello, read: reading, done, write }[page]();
    document.title = letter && page !== 'write' ? `نامه‌ی مخفی از ${letter.from}` : 'نامه‌ی مخفی، مرحله‌ی ۲';
    count();
  }
  const ready = () => {
    const text = plainAscii(mine.text);
    if (text && isLetter(text[nextLetter(text, 0)] ?? '')) return text;
    root.querySelector('[data-count]').textContent = 'اول یه پیغام با حرفِ انگلیسی بنویس، مثلاً Salam.';
    root.querySelector('[name=text]').focus();
    return '';
  };
  const copy = (b, text, label) => navigator.clipboard.writeText(text).then(() => (b.textContent = 'کپی شد!'), () => prompt(label, text));
  async function send(b) {
    const text = ready();
    if (!text) return;
    const url = asciiLink({ text, from: cleanName(mine.from) || 'یه دوست' });
    if (navigator.share) {
      try {
        return await navigator.share({ title: 'نامه‌ی مخفی', text: 'برات یه نامه با صفر و یک نوشتم. می‌تونی بخونیش؟', url });
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    await copy(b, url, 'این لینکِ نامه‌ته:');
  }

  root.addEventListener('submit', (e) => (e.preventDefault(), document.activeElement?.blur()));
  root.addEventListener('input', (e) => {
    if (!(e.target.name in mine)) return;
    mine[e.target.name] = e.target.value;
    try {
      localStorage.setItem(KEY, JSON.stringify(mine));
    } catch {}
    count();
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const has = (name) => name in b.dataset;
    if (has('send')) return void send(b);
    if (has('bits')) {
      const text = ready();
      return void (text && copy(b, bytesOf(text), 'این صفر و یک‌های نامه‌ته:'));
    }
    if (b.dataset.ch) {
      const right = b.dataset.ch === letter.text[i];
      if (right) (i = nextLetter(letter.text, i + 1)), (no = 0);
      else no += 1;
      if (i >= letter.text.length) page = 'done';
      sound.play(!right ? 'bad' : page === 'done' ? 'good' : 'hop');
      return draw();
    }
    if (has('case')) demo ^= 32;
    else if (has('more')) demo = (demo & 96) + ((demo & 31) % 26) + 1;
    else if (has('go')) page = letter ? 'read' : 'write';
    else if (has('open')) page = 'done';
    else if (has('again')) (page = 'read'), (i = nextLetter(letter.text, 0)), (no = 0);
    else if (has('write')) page = 'write';
    else return;
    sound.play('click');
    draw();
  });
  draw();
}
