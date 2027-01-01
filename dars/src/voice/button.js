// Push to talk between the teacher window and Yasin's phone, for when the call drops out.
// One tap starts, one tap sends. The other side plays the voice when all of it is there, so it never breaks up.
//   talkButton(link, 'host' | 'guest', query)   link: Hub or PhoneFollower; query: who is asking, for the relay
import { voiceUrl } from '../link.js';
import { fa } from '../util.js';
import { ear } from '../media.js';
import { FIRST, nextRate, Receiver, Sender } from './wire.js';
import { Mic, session, why } from './mic.js';

const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const AGAIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.2-5.1M4.5 3.5v4.4h4.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const newId = () => [...crypto.getRandomValues(new Uint8Array(10))].map((b) => (b % 36).toString(36)).join('');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function talkButton(link, me, query) {
  const other = me === 'host' ? 'یاسین' : 'احمدرضا';
  const url = (q) => voiceUrl(`${query}&${q}`);
  const ctx = ear(); // the one that the lessons use for voices too
  session('playback');
  const box = document.createElement('div');
  box.className = `talk ${me}`;
  box.innerHTML = `<div class="row"><button class="speak" data-speak><i>${MIC}</i><span>حرف بزن</span></button><button class="small drop" data-drop aria-label="نفرست، پاکش کن" hidden>✕</button><button class="small again" data-again aria-label="صدای آخر رو دوباره پخش کن" hidden>${AGAIN}</button></div><p role="status" hidden><span></span><button data-do hidden></button></p>`;
  const $ = (q) => box.querySelector(q);
  const [speak, drop, again, say, doIt] = ['.speak', '.drop', '.again', 'p', '[data-do]'].map($);

  let mic = null; // open or opening
  let sender = null;
  let rate = FIRST;
  let webm = true;
  let online = true;
  let quiet = 0;
  let act = null; // what the button in the bubble does
  const coming = new Map(); // id -> Receiver
  const finished = new Set();
  const queue = [];
  let playing = null;
  let last = null;

  function tell(text, how = '', { stay = 0, label = '', run = null } = {}) {
    clearTimeout(quiet);
    say.hidden = !text;
    say.querySelector('span').textContent = text;
    say.dataset.how = how;
    act = run;
    doIt.hidden = !run;
    doIt.textContent = label;
    if (stay) quiet = setTimeout(() => (say.hidden = true), stay);
  }
  const mode = (name) => {
    box.dataset.mode = name;
    drop.hidden = name !== 'on';
    speak.querySelector('span').textContent = { on: 'بفرست', ask: 'صبر کن…' }[name] ?? 'حرف بزن';
  };
  mode('');

  // ---- my voice ----

  async function start() {
    hush();
    sender = null;
    const mine = (mic = new Mic());
    mode('ask');
    tell('');
    ctx.resume().catch(() => {});
    let meter;
    try {
      await mine.open({ ctx, rate, webm });
      if (mic !== mine) return; // left in the meantime
      const s = (sender = new Sender({ id: newId(), type: mine.type, url, onChange: () => sender === s && progress() }));
      s.rate = rate;
      mode('on');
      meter = setInterval(() => {
        box.style.setProperty('--level', Math.min(1, mine.level * 1.6).toFixed(2));
        const sec = Math.floor(mine.seconds);
        const time = `${fa(Math.floor(sec / 60))}:${fa(String(sec % 60).padStart(2, '0'))}`;
        if (sec >= 2 && mine.peak < 0.003) tell('هیچ صدایی نمیاد! شاید میکروفون دستِ تماسِ روبیکاست.', 'bad');
        else if (mine.left < 11) tell(`دارم ضبط می‌کنم… ${fa(Math.ceil(mine.left))} ثانیه مونده`, 'on');
        else tell(`دارم ضبط می‌کنم، حرف بزن… ${time}`, 'on');
      }, 100);
      await mine.record((bytes) => s.push(bytes));
      if (s.failed === 'drop') return tell('پاک شد، چیزی نرفت.', '', { stay: 2500 });
      if (mine.peak < 0.003) {
        s.drop();
        return tell('هیچ صدایی ضبط نشد. اگه با همین دستگاه تماس داری، اول تماس رو قطع کن و دوباره بزن.', 'bad', { stay: 9000 });
      }
      if (mine.seconds < 0.8) {
        s.drop();
        return tell('خیلی کوتاه بود. بزن، حرف بزن، بعد «بفرست».', 'bad', { stay: 4000 });
      }
      s.end();
      progress();
    } catch (e) {
      sender?.drop();
      sender = null;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); // the address with the permission is hidden in full screen
      tell(why(e), 'bad', { stay: 12000 });
    } finally {
      clearInterval(meter);
      mine.close();
      if (mic === mine) mic = null;
      mode('');
      playNext();
    }
  }

  /** Where my voice is. */
  function progress() {
    const s = sender;
    if (!s || !s.ended || s.failed === 'drop' || mic || playing) return;
    if (s.mark) {
      if (s.late !== undefined && !s.counted) (s.counted = true), (rate = nextRate(s.rate, s.late));
      if (s.mark === 'got') tell(`رسید به ${other}`, 'good', { stay: 15000 });
      if (s.mark === 'wait') tell(`رسید. ${other} باید یه بار بزنه روی «گوش کن»`, 'good', { stay: 20000 });
      if (s.mark === 'play') tell(`داره برای ${other} پخش می‌شه`, 'good', { stay: 95000 });
      if (s.mark === 'done') tell(`${other} شنید`, 'good', { stay: 4000 });
    } else if (s.failed) {
      tell(s.failed === 'big' ? 'خیلی طولانی شد و نرفت. کوتاه‌تر بگو.' : 'نرسید، اینترنت گیر کرده.', 'bad', s.failed === 'line' ? { label: 'دوباره بفرست', run: () => (s.again(), progress()) } : { stay: 8000 });
    } else if (s.at < s.size) tell(`داره می‌ره… ${fa(Math.floor((s.at / s.size) * 100))}٪`);
    else tell(online ? `فرستادم، داره می‌رسه به ${other}…` : `فرستادم. ${other} الان وصل نیست؛ تا دو دقیقه منتظرش می‌مونه.`);
  }

  // ---- the other's voice ----

  /** Says what happened to it, one after the other, also over a bad line. */
  let marks = Promise.resolve();
  function mark(id, what) {
    marks = marks.then(async () => {
      for (let i = 0; i < 4; i++) {
        try {
          const r = await fetch(url(`id=${id}&mark=${what}`), { method: 'POST', signal: AbortSignal.timeout(6000) });
          if (r.ok || r.status === 404) return;
        } catch {}
        await wait(600 * (i + 1));
      }
    });
  }

  link.on('voice', (v) => {
    if (v.from === me) return void (v.id === sender?.id && v.mark && v.mark !== 'drop' && sender.heard(v.mark));
    if (finished.has(v.id) || v.mark === 'play' || v.mark === 'done') return; // the page was loaded again
    let r = coming.get(v.id);
    if (v.mark === 'drop') {
      r?.stop();
      coming.delete(v.id);
      finished.add(v.id);
      return arriving();
    }
    if (!r) {
      r = new Receiver({ id: v.id, url, onChange: arriving, onDone: (bytes) => arrived(v.id, bytes) });
      coming.set(v.id, r);
    }
    r.heard = Date.now();
    r.sign(v);
    arriving();
  });
  function arriving() {
    if (mic || playing || queue.length) return;
    const r = [...coming.values()].find((x) => x.end || Date.now() - x.heard < 15000);
    if (r) tell(r.end ? `صدای ${other} داره می‌رسه… ${fa(Math.floor((r.got / r.size) * 100))}٪` : `${other} داره حرف می‌زنه…`, 'hear', { stay: 15000 });
    else if (say.dataset.how === 'hear') tell('');
  }
  async function arrived(id, bytes) {
    coming.delete(id);
    finished.add(id);
    mark(id, 'got');
    try {
      queue.push({ id, sound: await ctx.decodeAudioData(bytes.buffer) });
      playNext();
    } catch {
      tell(`صدای ${other} رسید، ولی این مرورگر بلد نیست پخشش کنه. کروم رو امتحان کن.`, 'bad', { stay: 10000 });
    }
  }
  /** As loud as it goes without breaking: a child far from the phone is heard as well as somebody near. */
  function loudness(sound) {
    const d = sound.getChannelData(0);
    let peak = 0;
    for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    return Math.min(5, 0.95 / Math.max(peak, 0.01));
  }
  async function playNext() {
    if (mic || playing || !queue.length) return;
    const one = queue[0];
    if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), wait(300)]);
    if (mic || playing || queue[0] !== one) return;
    if (ctx.state !== 'running') {
      if (!one.waits) (one.waits = true), mark(one.id, 'wait');
      return tell(`${other} برات حرف زده`, 'hear', { label: 'گوش کن', run: () => ctx.resume().then(playNext) });
    }
    queue.shift();
    session('playback');
    const from = ctx.createBufferSource();
    const gain = ctx.createGain();
    from.buffer = one.sound;
    gain.gain.value = loudness(one.sound);
    from.connect(gain).connect(ctx.destination);
    playing = from;
    last = one;
    again.hidden = false;
    box.dataset.play = '';
    tell(`صدای ${other} داره پخش می‌شه`, 'hear');
    if (!one.played) mark(one.id, 'play');
    from.onended = () => {
      if (playing !== from) return; // I spoke in between
      ended(one);
      tell('');
      playNext();
      if (!playing) progress(), arriving();
    };
    from.start();
  }
  function ended(one) {
    playing = null;
    delete box.dataset.play;
    if (!one.played) mark(one.id, 'done');
    one.played = true;
  }
  /** Nothing may play while the microphone is open, or the other hears himself. What was cut off comes again afterwards. */
  function hush() {
    if (!playing) return;
    const from = playing;
    playing = null;
    delete box.dataset.play;
    from.stop();
    queue.unshift(last);
  }

  // ---- buttons ----

  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (e.detail) b.blur(); // Enter stays the green button of the teacher window
    if (b === doIt) return act?.();
    if (b === drop) return void (sender?.drop(), mic?.stop(0));
    if (b === again) {
      if (!last || mic || playing) return;
      queue.unshift(last);
      return void ctx.resume().then(playNext, playNext);
    }
    if (!mic) start();
    else if (box.dataset.mode === 'on') mic.stop();
  });
  const unlock = () => {
    if (ctx.state !== 'running') ctx.resume().then(playNext, () => {});
  };
  for (const name of ['pointerup', 'keydown']) addEventListener(name, unlock, true); // any tap opens the ears
  link.on('can', (can) => can && (webm = can === 'webm'));
  link.on('guests', (n) => (online = n > 0));
  link.on('host', (on) => (online = on));
  box.state = () => ({ rate, sender, mic, playing: !!playing, last, queue: queue.length, coming: coming.size });
  return box;
}
