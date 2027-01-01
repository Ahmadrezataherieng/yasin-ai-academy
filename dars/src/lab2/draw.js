// The model maker: show examples, let it learn, test it live. Drawings or the
// camera; nothing leaves the device, photos are gone when the page is closed.
import { SIDE, dotAt, isEmpty, pack, unpack, boxed, isPacked } from '../ai/mind.js';
import { fa, esc } from '../util.js';
import { studio, btn, tabs, keep, kept, square } from './ui.js';
import { CAM, Training, exam, seeDrawing, seePhoto } from './net.js';

const COLORS = ['#f2a900', '#12a594', '#e8432e', '#5b6ee8', '#c43a90'];
const MOST = 5;
const ENOUGH = 3;
const FULL = 40; // examples of one name
const fresh = (names) => ({ kinds: names.map((name) => ({ name, list: [] })), model: null, stale: false });

export function drawStudio(box, { sound, made = () => {} }) {
  const old = kept('draw');
  const good = Array.isArray(old) && old.length >= 2 && old.length <= MOST && old.every((k) => typeof k?.name === 'string' && Array.isArray(k.list) && k.list.every(isPacked));
  const sets = { pen: fresh(['سیب', 'ماهی', 'ستاره']), cam: fresh(['دستِ باز', 'مشت', 'هیچی']) };
  if (good) sets.pen.kinds = old;
  let mode = 'pen';
  let open = -1; // the name whose examples are shown
  let rows = Array(SIDE).fill(0);
  let note = '';
  let training = null;
  let stream = null;
  let photo = null; // a picture from the gallery instead of the camera
  let back = true;
  let asked = 0; // only the newest wish for a camera counts
  let timer = 0;
  let burst = 0;
  let gone = false;
  const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true });
  const tiny = Object.assign(document.createElement('canvas'), { width: CAM, height: CAM });
  const set = () => sets[mode];
  const look = () => (mode === 'pen' ? seeDrawing : seePhoto);
  const ready = () => set().kinds.every((k) => k.list.length >= ENOUGH);

  const ui = studio(box, 'draw', {
    tab(v) {
      if (v === mode) return;
      stopWork();
      mode = v;
      open = -1;
      note = '';
      if (mode === 'cam') camera();
      else stopCamera();
      draw();
    },
    wipe() { rows.fill(0); paint(); guess(); },
    show(v) { open = open === +v ? -1 : +v; draw(); },
    drop(v) { set().kinds[open].list.splice(+v, 1); changed(); },
    more() {
      if (set().kinds.length >= MOST) return;
      set().kinds.push({ name: `اسمِ ${fa(set().kinds.length + 1)}`, list: [] });
      open = set().kinds.length - 1;
      set().model = null;
      changed();
      ui.$('[data-name]')?.select();
    },
    less() {
      if (set().kinds.length <= 2) return say('دست‌کم دو تا اسم لازمه. با یکی که انتخابی در کار نیست!');
      set().kinds.splice(open, 1);
      open = -1;
      set().model = null;
      changed();
    },
    ready() {
      const kinds = ['apple', 'fish', 'star'];
      sets.pen.kinds = ['سیب', 'ماهی', 'ستاره'].map((name, k) => ({ name, list: Array.from({ length: 6 }, (_, i) => pack(boxed(kinds[k], i))) }));
      sets.pen.model = null;
      open = -1;
      note = 'هر کدوم ۶ تا نقاشی از آدم‌های دیگه گرفت. حالا «آموزش بده» رو بزن.';
      changed();
    },
    learn,
    flip() { back = !back; photo = null; camera(); },
    live() { photo = null; camera(); },
  }, sound);
  const say = (text) => { note = text; const n = ui.$('[data-note]'); if (n) n.textContent = text; };

  function changed() {
    if (training) stopWork();
    set().stale = !!set().model;
    if (mode === 'pen') keep('draw', sets.pen.kinds);
    draw();
  }

  function stopWork() { training = null; clearInterval(burst); burst = 0; }

  // ---- one more example ----
  function add(i) {
    const kind = set().kinds[i];
    if (!kind) return;
    if (kind.list.length >= FULL) return say(`«${kind.name}» ${fa(FULL)} تا نمونه داره، بسه! یه اسمِ دیگه رو تقویت کن.`);
    if (mode === 'pen') {
      if (isEmpty(rows)) return say(`اول یه «${kind.name}» بکش، بعد + رو بزن.`);
      kind.list.push(pack(rows));
      rows = Array(SIDE).fill(0);
    } else {
      const now = shot();
      if (!now) return say('هنوز عکسی نیست. دوربین رو روشن کن یا از گالری عکس بده.');
      kind.list.push(now);
    }
    sound.play('hop');
    note = ready() ? '' : `خوبه! هر اسم دست‌کم ${fa(ENOUGH)} تا نمونه می‌خواد.`;
    if (!burst) return changed();
    say(note); // a held button stays the same button under the finger
    ui.$(`[data-do=show][data-v="${i}"]`).textContent = `${fa(kind.list.length)} تا`;
  }
  function shot() {
    const from = photo ?? (stream && video.videoWidth ? video : null);
    if (!from) return null;
    const g = tiny.getContext('2d', { willReadFrequently: true });
    const [w, h] = [from.videoWidth || from.width, from.videoHeight || from.height];
    const s = Math.min(w, h);
    g.imageSmoothingQuality = 'high';
    g.drawImage(from, (w - s) / 2, (h - s) / 2, s, s, 0, 0, CAM, CAM);
    const d = g.getImageData(0, 0, CAM, CAM).data;
    return Uint8Array.from({ length: CAM * CAM * 3 }, (_, i) => d[Math.floor(i / 3) * 4 + (i % 3)]);
  }

  // ---- learning, in bites, so that the curve is the real one ----
  function learn() {
    if (training) return;
    const thin = set().kinds.find((k) => k.list.length < ENOUGH);
    if (thin) return say(`«${thin.name}» فقط ${fa(thin.list.length)} تا نمونه داره. دست‌کم ${fa(ENOUGH)} تا نشونش بده.`);
    const here = set();
    const groups = here.kinds.map((k) => k.list.slice());
    const eyes = look();
    training = new Training(groups, eyes);
    const mine = training;
    note = 'داره یاد می‌گیره…';
    draw();
    const go = () => {
      if (gone || training !== mine) return;
      mine.bite(Math.ceil(mine.steps / 45));
      curve(mine.curve, mine.steps / Math.ceil(mine.steps / 45));
      if (!mine.ready) return requestAnimationFrame(go);
      training = null;
      here.model = { net: mine.net, curve: mine.curve, exam: exam(groups, eyes) };
      here.stale = false;
      made();
      const mark = here.model.exam;
      note = mark ? `امتحان با ${fa(mark.all)} تا نمونه که ندیده بود: ${fa(mark.right)} تا درست.${mark.right < mark.all * 0.75 ? ' نمونه‌ی بیشتر و جورواجورتر بهش بده.' : ''}` : 'یاد گرفت! از هر اسم ۴ تا نمونه داشته باشه، امتحانِ واقعی هم می‌گیرم.';
      sound.play('good');
      draw();
    };
    requestAnimationFrame(go);
  }
  function curve(list, all) {
    const c = ui.$('.curve');
    if (!c) return;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    const top = Math.max(0.5, ...list);
    g.strokeStyle = '#b81e5b';
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.beginPath();
    list.forEach((v, i) => g.lineTo(8 + (i / Math.max(1, all - 1)) * (c.width - 16), 10 + (1 - v / top) * (c.height - 20)));
    g.stroke();
  }

  // ---- live answer ----
  function guess() {
    const { model, kinds } = set();
    const x = model && (mode === 'pen' ? !isEmpty(rows) && pack(rows) : shot());
    const p = x ? model.net.run(look()(x)).p : kinds.map(() => 0);
    const best = x ? p.indexOf(Math.max(...p)) : -1;
    ui.el.querySelectorAll('.meter').forEach((m, i) => {
      m.classList.toggle('top', i === best);
      m.querySelector('i').style.transform = `scaleX(${p[i] ?? 0})`;
      m.querySelector('b').textContent = x ? `${fa(Math.round(p[i] * 100))}٪` : '';
    });
    const says = ui.$('[data-says]');
    if (says) says.textContent = !model ? '' : !x ? (mode === 'pen' ? 'بکش، ببین چی می‌گه.' : '') : p[best] > 0.75 ? `می‌گم «${kinds[best].name}»!` : `شاید «${kinds[best].name}»، ولی مطمئن نیستم.`;
  }

  // ---- the sheet ----
  function paint() {
    const c = ui.$('.pad2');
    if (!c) return;
    const g = c.getContext('2d');
    const k = c.width / SIDE;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    if (mode === 'pen') {
      g.fillStyle = '#17233f';
      for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) if (dotAt(rows, x, y)) g.fillRect(x * k, y * k, k + 0.5, k + 0.5);
      return;
    }
    const from = photo ?? (stream && video.videoWidth ? video : null);
    if (!from) {
      g.fillStyle = '#3c4a66';
      g.font = '700 26px Vazirmatn';
      g.textAlign = 'center';
      g.direction = 'rtl';
      return g.fillText('دوربین هنوز روشن نیست', c.width / 2, c.height / 2);
    }
    const [w, h] = [from.videoWidth || from.width, from.videoHeight || from.height];
    const s = Math.min(w, h);
    g.drawImage(from, (w - s) / 2, (h - s) / 2, s, s, 0, 0, c.width, c.height);
  }
  let last = null;
  const spot = (e) => {
    const r = ui.$('.pad2').getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * SIDE, ((e.clientY - r.top) / r.height) * SIDE];
  };
  function ink(a, b) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2) + 1;
    for (let i = 0; i <= n; i++) {
      const [x, y] = [a[0] + ((b[0] - a[0]) * i) / n - 0.5, a[1] + ((b[1] - a[1]) * i) / n - 0.5];
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const [u, v] = [Math.floor(x + dx), Math.floor(y + dy)];
        if (u >= 0 && v >= 0 && u < SIDE && v < SIDE) rows[v] |= 1 << (SIDE - 1 - u);
      }
    }
    paint();
  }
  const down = (e) => {
    const plus = e.target.closest('[data-add]');
    if (plus && e.button === 0) {
      e.preventDefault();
      const i = +plus.dataset.add;
      clearInterval(burst);
      burst = mode === 'cam' && stream ? setInterval(() => add(i), 260) : 0; // held: one after the other
      return add(i);
    }
    if (!e.target.closest('.pad2') || mode !== 'pen') return;
    try { e.target.setPointerCapture(e.pointerId); } catch {}
    last = spot(e);
    ink(last, last);
  };
  const move = (e) => {
    if (!last) return;
    const now = spot(e);
    ink(last, now);
    last = now;
    guess();
  };
  const up = () => {
    if (burst) clearInterval(burst), (burst = 0), changed();
    if (last) (last = null), guess();
  };
  ui.el.addEventListener('pointerdown', down);
  ui.el.addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  ui.el.addEventListener('contextmenu', (e) => e.target.closest('[data-add], .pad2') && e.preventDefault());
  ui.el.addEventListener('keydown', (e) => {
    const plus = e.target.closest('[data-add]');
    if (plus && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(), add(+plus.dataset.add);
  });
  ui.el.addEventListener('input', (e) => {
    if (!e.target.matches('[data-name]') || !set().kinds[open]) return;
    set().kinds[open].name = e.target.value.trim().slice(0, 16) || `اسمِ ${fa(open + 1)}`;
    ui.el.querySelectorAll('.meter span')[open].textContent = set().kinds[open].name;
    if (mode === 'pen') keep('draw', sets.pen.kinds);
  });
  ui.el.addEventListener('change', async (e) => {
    if (e.target.type !== 'file' || !e.target.files[0]) return;
    try {
      photo = await square(e.target.files[0], 400);
      stopCamera();
      note = 'این عکس اومد. بگو کدوم اسمه.';
    } catch {
      note = 'این فایل عکس نبود. یکی دیگه انتخاب کن.';
    }
    if (!gone && mode === 'cam') draw();
  });

  // ---- camera ----
  async function camera() {
    stopCamera();
    const mine = ++asked;
    try {
      const got = await navigator.mediaDevices.getUserMedia({ video: { facingMode: back ? 'environment' : 'user', width: 640, height: 480 }, audio: false });
      if (gone || mine !== asked || mode !== 'cam') return got.getTracks().forEach((t) => t.stop());
      stream = got;
      video.srcObject = got;
      await video.play();
      photo = null;
      note = '+ رو نگه دار تا پشتِ سر هم عکس بگیره.';
      timer = setInterval(() => { paint(); guess(); }, 90);
    } catch (e) {
      if (gone || mine !== asked || mode !== 'cam') return;
      note = e?.name === 'NotAllowedError' ? 'اجازه‌ی دوربین داده نشد. توی مرورگر اجازه بده، یا از گالری عکس بده.' : 'دوربینی پیدا نشد. به‌جاش از گالری عکس بده.';
    }
    draw();
  }
  function stopCamera() {
    asked++;
    clearInterval(timer);
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
  }

  function draw() {
    const { kinds, model, stale } = set();
    const shown = kinds[open];
    const empty = mode === 'pen' && kinds.every((k) => !k.list.length);
    ui.page.innerHTML = `${tabs([['pen', 'با نقاشی'], ['cam', 'با دوربین']], mode)}
      <div class="two"><div class="card"><p class="say">${mode === 'pen' ? 'یکی بکش، بعد + جلوی اسمش رو بزن.' : 'یه چیزی جلوی دوربین بگیر و + جلوی اسمش رو نگه دار.'}</p>
      <canvas class="pad2" width="448" height="448" aria-label="${mode === 'pen' ? 'کاغذِ نقاشی' : 'تصویرِ دوربین'}"></canvas>
      <div class="line2">${mode === 'pen' ? btn('wipe', 'پاکش کن', 'calm') : `${photo || !stream ? btn('live', 'دوربین رو روشن کن', 'calm') : btn('flip', 'اون‌یکی دوربین', 'calm')}<label class="b calm" style="display:grid;place-items:center">عکس از گالری<input type="file" accept="image/*" hidden></label>`}<b class="grow" data-says aria-live="polite"></b></div>
      ${mode === 'cam' ? '<p class="small">عکس‌ها فقط توی همین دستگاه می‌مونن و با بستنِ صفحه پاک می‌شن.</p>' : ''}</div>
      <div class="card">${kinds.map((k, i) => `<div class="kind" style="--c:${COLORS[i]}"><div class="meter"><i></i><span>${esc(k.name)}</span><b></b></div><button type="button" class="b calm" data-do="show" data-v="${i}" aria-expanded="${open === i}" aria-label="نمونه‌های ${esc(k.name)}">${fa(k.list.length)} تا</button><button type="button" class="b" data-add="${i}" aria-label="یه نمونه برای ${esc(k.name)}">+</button></div>
      ${open === i ? `<div class="line2"><input class="grow" data-name maxlength="16" value="${esc(k.name)}" aria-label="اسم"><button type="button" class="b calm" data-do="less">حذفِ اسم</button></div>${shown.list.length ? `<div class="thumbs">${shown.list.map((_, j) => `<button type="button" data-do="drop" data-v="${j}" aria-label="حذفِ نمونه‌ی ${fa(j + 1)}"><canvas width="${mode === 'pen' ? SIDE : CAM}" height="${mode === 'pen' ? SIDE : CAM}"></canvas></button>`).join('')}</div><p class="small">روی هر نمونه بزنی، پاک می‌شه.</p>` : ''}` : ''}`).join('')}
      <div class="line2">${btn('learn', training ? 'داره یاد می‌گیره…' : stale ? 'دوباره آموزش بده' : 'آموزش بده', 'main')}${kinds.length < MOST ? btn('more', 'یه اسمِ تازه', 'calm') : ''}${empty ? btn('ready', 'نمونه‌ی آماده بده', 'calm') : ''}</div>
      <p class="small" data-note aria-live="polite">${esc(note)}</p>
      ${training || model ? '<canvas class="curve" width="600" height="110" aria-label="نمودارِ اشتباه"></canvas><p class="small">این خط، اشتباه‌هاشه. هر چی پایین‌تر، بهتر.</p>' : ''}
      ${model && !stale ? '<p class="small">یه چیزِ بی‌ربط نشونش بده! باز هم یکی از همین اسم‌ها رو می‌گه، چون جز این‌ها هیچی ندیده.</p>' : ''}</div></div>`;
    ui.el.querySelectorAll('.thumbs canvas').forEach((c, j) => {
      const g = c.getContext('2d');
      const x = shown.list[j];
      const d = g.createImageData(c.width, c.height);
      const r = mode === 'pen' ? unpack(x) : null;
      for (let i = 0; i < c.width * c.height; i++) {
        const rgb = r ? Array(3).fill(dotAt(r, i % SIDE, Math.floor(i / SIDE)) ? 30 : 255) : x.slice(i * 3, i * 3 + 3);
        d.data.set([...rgb, 255], i * 4);
      }
      g.putImageData(d, 0, 0);
    });
    if (training || model) curve((training ?? model).curve, training ? 45 : model.curve.length);
    paint();
    guess();
  }
  draw();
  return () => {
    gone = true;
    stopWork();
    stopCamera();
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    box.replaceChildren();
  };
}
