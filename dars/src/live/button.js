// The live call as people see it.
//   callButton(hub, query, talk)     the teacher window: «زنگ بزن» beside «حرف بزن»
//   answerCard(link, query, talk)    Yasin's phone: it rings, one big button, then a small bar where «حرف بزن» was
// While a call is on, «حرف بزن» is away: two things at once cannot hold the microphone.
import { lineUrl } from '../link.js';
import { ear } from '../media.js';
import { fa } from '../util.js';
import { why as micWhy } from '../voice/mic.js';
import { Call } from './call.js';
import { canCall } from './sound.js';

const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}>${d}</svg>`;
const PHONE = svg('<path d="M6.6 2.8 9.4 7 7.6 9.5a14 14 0 0 0 6.9 6.9L17 14.6l4.2 2.8c.4 2.2-1.4 4-3.6 3.8C10 20.5 3.5 14 2.8 6.4 2.6 4.2 4.4 2.4 6.6 2.800z" fill="currentColor"/>');
const DOWN = svg('<path d="M6.6 2.8 9.4 7 7.6 9.5a14 14 0 0 0 6.9 6.9L17 14.6l4.2 2.8c.4 2.2-1.4 4-3.6 3.8C10 20.5 3.5 14 2.8 6.4 2.6 4.2 4.4 2.4 6.6 2.800z" fill="currentColor" transform="rotate(135 12 12)"/>');
const mic = (off) => svg(`<rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500v3${off ? 'M3.5 3.500l17 17' : ''}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`);
const time = (since) => {
  const s = Math.floor((Date.now() - since) / 1000);
  return `${fa(Math.floor(s / 60))}:${String(fa(s % 60)).padStart(2, '۰')}`;
};

/** Two soft tones, again and again. Needs ears that a tap has opened; otherwise it stays silent. */
function ringing(tones, every) {
  const ctx = ear();
  const ring = () => {
    navigator.vibrate?.([250, 120, 250]);
    if (ctx.state !== 'running') return;
    tones.forEach((f, i) => {
      const t = ctx.currentTime + i * 0.22;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(g).connect(ctx.destination);
      o.start(t), o.stop(t + 0.42);
    });
  };
  ring();
  const timer = setInterval(ring, every);
  return () => clearInterval(timer);
}

/** The bar of a running call, the same on both sides. */
function bar(me, query) {
  const box = document.createElement('div');
  box.className = `live-call ${me}`;
  box.innerHTML = `<div class="row" hidden><button class="round" data-mute aria-pressed="false"></button><b role="timer"></b><button class="round down" data-down aria-label="قطع کن">${DOWN}</button></div><p role="status" hidden></p>`;
  const [row, say] = [box.querySelector('.row'), box.querySelector('p')];
  const [mute, clock] = row.children;
  const self = { box, row, call: null };
  let quiet = 0;
  self.tell = (text, how = '', stay = 0) => {
    clearTimeout(quiet);
    say.hidden = !text;
    say.textContent = text;
    say.dataset.how = how;
    if (stay) quiet = setTimeout(() => (say.hidden = true), stay);
  };
  const draw = () => {
    const c = self.call;
    row.hidden = !c;
    document.body.classList.toggle('in-call', !!c);
    if (!c) return;
    box.dataset.state = c.weak && c.state === 'on' ? 'weak' : c.state;
    clock.textContent = c.since ? time(c.since) : '…';
    mute.setAttribute('aria-pressed', c.muted);
    mute.setAttribute('aria-label', c.muted ? 'میکروفونت بسته‌ست، بازش کن' : 'میکروفونت رو ببند');
    if (mute.dataset.was !== String(c.muted)) (mute.innerHTML = mic(c.muted)), (mute.dataset.was = c.muted);
    box.style.setProperty('--level', c.muted ? 0 : Math.min(1, c.sound.level * 1.6).toFixed(2));
    self.look?.(c);
  };
  self.open = async (onState) => {
    const c = (self.call = new Call({ url: lineUrl('/call', query), me, onChange: () => {
      if (self.call !== c) return;
      if (c.state === 'end') self.call = null;
      draw();
      onState(c);
    } }));
    draw();
    await c.start();
  };
  setInterval(() => self.call && draw(), 200);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && e.detail) b.blur(); // Enter stays the green button of the teacher window
    if (b === mute) self.call?.mute(!self.call.muted), draw();
    if (b?.matches('[data-down]')) self.call?.hangUp();
  });
  if (me === 'host') addEventListener('pagehide', () => self.call?.hangUp()); // a phone that loads its page again comes back into the call
  const wake = () => {
    if (!self.call) return;
    self.call.line?.wake();
    if (self.call.sound.ctx?.state !== 'running') self.call.sound.ctx?.resume().catch(() => {});
  };
  addEventListener('online', wake);
  addEventListener('pointerup', wake, true);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && wake());
  /** What is going on, in words; the same three troubles on both sides. */
  self.words = (c, other) => {
    if (c.state === 'gap') return ['خط قطع شد، دارم دوباره وصلش می‌کنم…', 'bad'];
    if (c.sound.ctx?.state !== 'running') return ['یه بار بزن روی صفحه تا صدا بیاد.', 'bad'];
    if (!c.muted && c.since && Date.now() - c.since > 4000 && c.sound.peak < 0.0005) return ['هیچ صدایی از میکروفونت نمیاد! شاید دستِ یه برنامه‌ی دیگه‌ست.', 'bad'];
    if (c.otherMuted) return [`${other} میکروفونش رو بسته`, ''];
    if (c.weak) return ['خط ضعیفه، شاید یه کم بریده‌بریده بشه.', 'weak'];
    return ['', ''];
  };
  self.update = (c, other) => {
    const [text, how] = self.words(c, other);
    if (text !== self.said) self.tell((self.said = text), how);
  };
  box.state = () => {
    const c = self.call;
    return c && { state: c.state, direct: !!c.direct?.good, otherDirect: !!c.otherDirect, weak: !!c.weak, rate: c.pace.rate, rtt: Math.round(c.pace.rtt), ...c.sound.stats, heard: c.ear.seq, sent: c.seq, peak: c.sound.peak };
  };
  box.self = self;
  return self;
}

export function callButton(hub, query, talk) {
  const self = bar('host', query);
  const start = document.createElement('button');
  start.className = 'ring-him';
  start.innerHTML = `<i>${PHONE}</i><span>زنگ بزن</span>`;
  self.box.prepend(start);
  let online = false;
  let stop = null;
  const calm = () => (stop?.(), (stop = null));
  self.look = (c) => c.since && self.update(c, 'یاسین');

  const WHY = {
    bye: ['یاسین قطع کرد.', ''],
    me: ['تماس تموم شد.', ''],
    nobody: ['جواب نداد. با «حرف بزن» براش صدا بفرست.', 'bad'],
    lost: ['خط برنگشت و تماس قطع شد. دوباره زنگ بزن، یا با «حرف بزن» براش صدا بفرست.', 'bad'],
    other: ['تماس توی یه پنجره‌ی دیگه‌ست.', 'bad'],
  };
  async function ring() {
    if (self.call) return;
    if (!canCall()) return self.tell('این مرورگر تماسِ زنده بلد نیست. کرومِ تازه رو باز کن، یا «حرف بزن» رو بزن.', 'bad', 9000);
    if (talk.state().mic) return self.tell('اول صدایی که داری ضبط می‌کنی رو بفرست یا پاک کن.', 'bad', 5000);
    self.said = '';
    ear().resume().catch(() => {});
    start.hidden = true;
    try {
      await self.open((c) => {
        if (c.state === 'ring') {
          self.tell(online ? 'داره زنگ می‌خوره… یاسین باید «جواب بده» رو بزنه.' : 'گوشی یاسین الان وصل نیست. منتظرش می‌مونم…', 'on');
          stop ??= ringing([440, 440], 3500);
        } else calm();
        if (c.state === 'on' && self.was !== 'on') self.tell('وصل شد، حرف بزن!', 'good', 2500);
        self.was = c.state;
        if (c.state === 'end') {
          start.hidden = false;
          if (WHY[c.why]) self.tell(...WHY[c.why], 9000);
        }
      });
    } catch (e) {
      start.hidden = false;
      self.tell(micWhy(e), 'bad', 12000);
    }
  }
  start.addEventListener('click', (e) => {
    if (e.detail) start.blur();
    ring();
  });
  hub.on('guests', (n) => {
    online = n > 0;
  });
  hub.on('nocall', (why) => {
    if (!self.call || self.call.since) return;
    const text = {
      no: 'یاسین گفت الان نه.',
      line: 'اینترنتِ یاسین خطِ زنده رو بسته. «حرف بزن» رو بزن، اون از همه‌جا رد می‌شه.',
      old: 'گوشیِ یاسین تماسِ زنده بلد نیست. «حرف بزن» رو بزن، اون روی همه‌ی گوشی‌ها کار می‌کنه.',
      mic: 'یاسین جواب داد، ولی میکروفونش باز نشد. بگو «اجازه» رو بزنه، بعد دوباره زنگ بزن.',
    }[why];
    if (!text) return;
    self.call.hangUp();
    self.tell(text, 'bad', 15000);
  });
  return self.box;
}

export function answerCard(link, query, talk) {
  const self = bar('guest', query);
  const card = document.createElement('div');
  card.className = 'ring-card';
  card.hidden = true;
  card.setAttribute('role', 'alertdialog');
  card.innerHTML = `<i>${PHONE}</i><b></b><button class="yes" data-yes>جواب بده</button><button class="no" data-no>الان نه</button>`;
  self.box.append(card);
  let stop = null;
  let refused = false; // this ringing
  let told = '';
  self.look = (c) => c.since && self.update(c, 'احمدرضا');
  const show = (on, text = 'احمدرضا داره زنگ می‌زنه') => {
    card.querySelector('b').textContent = text;
    if (card.hidden === !on) return;
    card.hidden = !on;
    stop?.();
    stop = on ? ringing([880, 1108], 2600) : null;
  };
  const no = (why) => link.tell({ k: 'act', a: { type: 'nocall', why } });

  link.on('ring', ({ on, id }) => {
    if (!on) {
      refused = false;
      told = '';
      return show(false);
    }
    if (self.call || refused || (id && id !== link.me)) return show(false); // another phone has it
    const cannot = !canCall() ? 'old' : link.poll ? 'line' : '';
    if (!cannot) return show(true);
    if (told) return;
    told = cannot;
    no(cannot);
    self.tell('احمدرضا زنگ زد، ولی این‌جا تماسِ زنده نمی‌شه. «حرف بزن» رو بزن و بهش بگو.', 'bad', 12000);
  });
  async function answer() {
    if (talk.state().mic) return show(true, 'اول صدات رو بفرست، بعد جواب بده');
    show(false);
    self.said = '';
    self.was = '';
    try {
      await self.open((c) => {
        if (c.state === 'ring') self.tell('دارم وصل می‌شم…', 'on');
        if (c.state === 'on' && self.was !== 'on') self.tell('وصل شدی، حرف بزن!', 'good', 2500);
        self.was = c.state;
        if (c.state !== 'end') return;
        if (c.why === 'me') refused = true;
        if (c.why !== 'mic') self.tell(c.why === 'lost' || c.why === 'nobody' ? 'خط برنگشت. با «حرف بزن» بهش بگو.' : 'تماس تموم شد.', c.why === 'lost' ? 'bad' : '', 6000);
      });
    } catch (e) {
      no('mic');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); // the address with the permission is hidden in full screen
      self.tell(micWhy(e), 'bad', 12000);
    }
  }
  card.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.matches('[data-yes]')) answer();
    if (b?.matches('[data-no]')) (refused = true), show(false), no('no');
  });
  return self.box;
}
