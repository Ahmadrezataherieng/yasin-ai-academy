// What a friend sees who opens the link of a secret letter: first only lamps,
// then the message, then the same machine for the answer. Light, without 3D.
import { MAX_FROM, MAX_TEXT, cleanName, letterLink, numberOf, plain, skip, wordAt } from './letters.js';
import { INKS, sumOf, table } from './panel.js';
import { fa, esc, Sound } from '../util.js';

const COLORS = ['', '#ff5a45', '#4fd964', '#ffc04d', '#5b92ff', '#d873ff', '#4fe3e0', '#fff3da'];
const KEY = 'dars-nameh';

const seal = (pic, rgb, press) =>
  `<div class="seal" style="--c:${COLORS[rgb]}">${pic.flatMap((r, y) => [7, 6, 5, 4, 3, 2, 1, 0].map((x) => `<i class="${(r >> x) & 1 ? 'on' : ''}"${press ? ` data-dot="${y * 8 + x}"` : ''}></i>`)).join('')}</div>`;

export function letterPage(root, letter) {
  const sound = new Sound();
  let i = letter ? 0 : -1;
  let no = 0;
  let writing = !letter;
  const mine = { from: '', text: '', pic: Array(8).fill(0), rgb: 3 };
  try {
    Object.assign(mine, JSON.parse(localStorage.getItem(KEY)) ?? {});
  } catch {}
  root.className = 'gift nameh';
  root.addEventListener('pointerdown', () => sound.start());

  function reading() {
    const { text, from } = letter;
    const v = numberOf(text[i]);
    const [start, word] = wordAt(text, i);
    const hint = !no ? 'عددِ بالای لامپ‌های روشن رو جمع کن، بعد حرفش رو توی جدول بزن.' : no === 1 ? `نه! این‌ها رو جمع کن: <b dir="ltr">${sumOf(v)}</b>` : `جمعش می‌شه ${fa(v)}. حرفِ شماره‌ی ${fa(v)} کدومه؟`;
    return `<h1>یه نامه‌ی مخفی از ${esc(from)}</h1>
      <div class="lights" dir="ltr">${[32, 16, 8, 4, 2, 1].map((w) => `<span class="${v & w ? 'on' : ''}"><b>${fa(w)}</b><i></i></span>`).join('')}</div>
      <div class="slots">${word.map((ch, k) => `<b class="${start + k < i ? 'got' : start + k === i ? 'now' : ''}">${start + k < i ? ch : ''}</b>`).join('')}</div>
      <p class="by ${no ? 'miss' : ''}" role="status">${hint}</p>${table(true)}
      <button class="plainly" data-open>خسته شدم، خودت بخونش</button>`;
  }
  const done = () => `<h1>رمز باز شد!</h1><p class="message">${esc(letter.text)}</p>${seal(letter.pic, letter.rgb)}
      <p class="by">از طرفِ ${esc(letter.from)}. هر حرف یه عدد بود و هر عدد چند تا لامپ. کامپیوتر هم همین‌جوری می‌نویسه.</p>
      <div class="row"><button class="btn main" data-write>با رمز جواب بده</button><button class="btn" data-again>دوباره بخون</button></div>`;
  const write = () => `<h1>نامه‌ی مخفیِ تو</h1>
      <form class="write"><label>پیغامت<input name="text" maxlength="${MAX_TEXT}" autocomplete="off" placeholder="دو سه کلمه، فقط حرفِ فارسی" value="${esc(mine.text)}"></label>
      <label>اسمِ خودت<input name="from" maxlength="${MAX_FROM}" autocomplete="off" value="${esc(mine.from)}"></label></form>
      <p class="by" data-count></p><p class="by">مُهرت رو هم بکش:</p>${seal(mine.pic, mine.rgb, true)}
      <div class="row">${INKS.map(([n, name, c]) => `<button class="btn ink" style="--c:${c}" aria-pressed="${!!(mine.rgb & n)}" data-ink="${n}">${name}</button>`).join('')}</div>
      <div class="row"><button class="btn main" data-send>لینکِ نامه رو بده</button></div>`;

  function count() {
    const line = root.querySelector('[data-count]');
    if (!line) return;
    const text = plain(mine.text);
    line.textContent = text ? `این می‌ره: «${text}»، یعنی ${fa([...text].filter((c) => c !== ' ').length * 6)} تا لامپ` : 'عدد و علامت و حرفِ انگلیسی توی رمزمون نیست.';
  }
  function draw() {
    root.innerHTML = writing ? write() : i >= letter.text.length ? done() : reading();
    document.title = letter && !writing ? `نامه‌ی مخفی از ${letter.from}` : 'نامه‌ی مخفی';
    count();
  }
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(mine));
    } catch {}
  };
  async function send(button) {
    const text = plain(mine.text);
    if (!text) return root.querySelector('[name=text]').focus();
    const url = letterLink({ ...mine, text, from: cleanName(mine.from) || 'یه دوست' });
    try {
      if (navigator.share) return await navigator.share({ title: 'نامه‌ی مخفی', text: 'برات یه نامه‌ی مخفی نوشتم. می‌تونی رمزش رو باز کنی؟', url });
      await navigator.clipboard.writeText(url);
      button.textContent = 'کپی شد!';
    } catch (error) {
      if (error?.name !== 'AbortError') prompt('این لینکِ نامه‌ته:', url);
    }
  }

  root.addEventListener('submit', (e) => (e.preventDefault(), document.activeElement?.blur()));
  root.addEventListener('input', (e) => {
    if (!(e.target.name in mine)) return;
    mine[e.target.name] = e.target.value;
    keep();
    count();
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.act) {
      const right = JSON.parse(b.dataset.act).ch === letter.text[i];
      if (right) (i = skip(letter.text, i + 1)), (no = 0);
      else no += 1;
      sound.play(!right ? 'bad' : i >= letter.text.length ? 'good' : 'hop');
      return draw();
    }
    if ('open' in b.dataset) i = letter.text.length;
    else if ('again' in b.dataset) i = no = 0;
    else if ('write' in b.dataset) writing = true;
    else if (b.dataset.ink) {
      if (mine.rgb === +b.dataset.ink) return; // never quite dark
      mine.rgb ^= +b.dataset.ink;
      keep();
    } else if ('send' in b.dataset) return void send(b);
    else return;
    sound.play('click');
    draw();
  });
  // the seal is painted with the finger
  let brush = null;
  const paint = (e) => {
    const cell = document.elementFromPoint(e.clientX, e.clientY);
    const n = cell?.dataset?.dot;
    if (n === undefined) return;
    const [row, bit] = [n >> 3, 1 << (n & 7)];
    brush ??= !(mine.pic[row] & bit);
    if (!!(mine.pic[row] & bit) === brush) return;
    mine.pic[row] ^= bit;
    cell.classList.toggle('on', brush);
    sound.play('click');
    keep();
  };
  root.addEventListener('pointerdown', (e) => ((brush = null), paint(e)));
  root.addEventListener('pointermove', (e) => e.buttons && brush !== null && paint(e));
  addEventListener('pointerup', () => (brush = null));
  draw();
}
