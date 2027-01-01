// One page, five faces. The part after # decides which one opens.
import { Hub, Solo, WindowFollower, PhoneFollower } from './link.js';
import { Show } from './show.js';
import { teacher } from './teacher.js';
import { readGift } from './pc/game.js';
import { giftPage } from './pc/gift.js';
import { readLetter } from './bits/letters.js';
import { letterPage } from './bits/letter.js';
import { readQuiz } from './duel/state.js';
import { quizPage } from './duel/quiz.js';
import { bringStars, keepWay } from './way/keep.js';
import { asciiPage, readAscii } from './extra/ascii.js';
import { guidePage } from './extra/guide.js';
import { duelClock } from './duel/clock.js';
import { countStars, labPage } from './lab/frame.js';
import { initial } from './state.js';
import { LESSON_NAMES } from './names.js';
import { helpButton } from './call/button.js';
import { talkButton } from './voice/button.js';
import { answerCard } from './live/button.js';
import { watchScreen } from './share/viewer.js';
import { TALK_SCREENS, initialTalk, readRadio } from './talk/state.js';
import { LEARN, LEARN_LESSONS } from './learn/index.js';
import { LANG, LANG_LESSONS } from './lang/index.js';
import { AI_SCREENS, initialAi, readBrain } from './ai/state.js';

const root = document.getElementById('app');
const hash = new URLSearchParams(location.hash.slice(1));
const inside = parent !== window;

async function wakeLock() {
  const ask = () => document.visibilityState === 'visible' && navigator.wakeLock?.request('screen').catch(() => {});
  document.addEventListener('visibilitychange', ask);
  ask();
}

function door(title, text, choices) {
  root.className = 'door';
  root.innerHTML = `<h1>${title}</h1><p>${text}</p><div>${choices.map(([id, label, small]) => `<button data-id="${id}"><b>${label}</b><span>${small ?? ''}</span></button>`).join('')}</div>`;
  return new Promise((done) => root.addEventListener('click', function pick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    root.removeEventListener('click', pick);
    done(b.dataset.id);
  }));
}

function phone(room) {
  const link = new PhoneFollower(room);
  watchScreen(link, root);
  helpButton(link);
  const talk = talkButton(link, 'guest', `room=${room}`);
  document.body.append(talk, answerCard(link, `room=${room}&id=${link.me}`, talk));
  const show = new Show(root, link, 'phone');
  countStars();
  bringStars(link);
  window.dars = { link, show };
  const bar = document.createElement('div');
  bar.className = 'line';
  bar.textContent = 'دارم به احمدرضا وصل می‌شم…';
  const alone = document.createElement('div');
  alone.className = 'line alone';
  alone.textContent = 'احمدرضا الان این‌جا نیست. اگه داره باهات حرف می‌زنه، بگو لینکِ تازه بفرسته.';
  root.append(bar, alone);
  const wait = () => {
    if (!link.state) bar.textContent = 'منتظرم احمدرضا درس رو شروع کنه…';
  };
  link.on('line', (how) => {
    bar.hidden = how === 'live' && !!link.state;
    root.classList.toggle('cut', how === 'lost'); // no sign without a line, see call/sign.js
    bar.textContent = how === 'lost' ? 'اینترنت قطع شد. خودم دوباره وصل می‌شم…' : how === 'slow' ? 'خط یدکی: یه کم دیرتر می‌رسه' : '';
    if (how === 'live') wait();
  });
  // the last page stays in the post office for a day: without this line an old link looks like a lesson
  let gone;
  let here;
  link.on('host', (on) => {
    if (on === here) return;
    here = on;
    clearTimeout(gone);
    root.classList.remove('alone');
    if (!on) gone = setTimeout(() => root.classList.add('alone'), 5000); // his page may only be loading again
  });
  link.on('state', () => (bar.hidden = !bar.textContent.startsWith('خط')));
}

/** What a friend sees who opens the link of Yasin's AI: the game at the gate, with that brain. */
function brainPage(mind) {
  const hub = new Solo();
  hub.visit = true; // a visit does not touch a lesson that is open in this browser
  hub.state = { ...initial(), lesson: 'ai', s: AI_SCREENS.indexOf('game'), a: { ...initialAi(), ...mind, gift: true } };
  document.title = `${mind.name}، هوش مصنوعیِ یاسین`;
  const show = new Show(root, hub, 'solo');
  root.classList.add('gifted');
  root.addEventListener('click', (e) => {
    if (!e.target.closest('[data-own]')) return;
    location.hash = '#solo&lesson=ai'; // opens the new page, see hashchange
  });
  window.dars = { hub, show };
}

/** What a friend sees who opens the link of Yasin's talking robot. */
function radioPage({ name, bk }) {
  const hub = new Solo();
  hub.visit = true;
  hub.state = { ...initial(), lesson: 'talk', s: TALK_SCREENS.indexOf('talk'), a: { ...initialAi(), name }, w: { ...initialTalk(), bk, gift: true } };
  document.title = `رادیو ${name}، رباتِ سخنگوی یاسین`;
  const show = new Show(root, hub, 'solo');
  root.classList.add('gifted');
  root.addEventListener('click', (e) => {
    if (!e.target.closest('[data-own]')) return;
    location.hash = '#solo&lesson=talk';
  });
  window.dars = { hub, show };
}

// Another address after the # is another page, also in a tab that is open already.
// Only between two studios nothing has to be loaded again.
addEventListener('hashchange', () => {
  const to = new URLSearchParams(location.hash.slice(1));
  if (root.classList.contains('lab') && to.has('lab')) labPage(root, to.get('lab'));
  else location.reload();
});

async function start() {
  const present = hash.has('bazi') && readGift(hash.get('bazi'));
  if (present) return giftPage(root, present);
  if (hash.has('nameh')) return letterPage(root, readLetter(hash.get('nameh')));
  if (hash.has('nameh2')) return asciiPage(root, readAscii(hash.get('nameh2')));
  if (hash.has('rahnama')) return guidePage(root);
  if (hash.has('mosabeghe')) return quizPage(root, readQuiz(hash.get('mosabeghe')));
  if (hash.has('lab')) return labPage(root, hash.get('lab'));
  const mind = hash.has('jadu') && readBrain(hash.get('jadu'));
  if (mind) return brainPage(mind);
  const radio = hash.has('radio') && readRadio(hash.get('radio'));
  if (radio) return radioPage(radio);
  const room = hash.get('y');
  if (room && /^[0-9a-f]{16}$/.test(room)) {
    if (sessionStorage.getItem('dars-in') !== '1') await door('سلام یاسین!', 'بزن تا وصل شی. بعدش هر کاری احمدرضا بکنه، همین‌جا می‌بینی.', [['go', 'بزن بریم!']]);
    sessionStorage.setItem('dars-in', '1'); // a page that renews itself goes straight on
    if (navigator.userActivation?.isActive) document.documentElement.requestFullscreen?.().catch(() => {});
    wakeLock();
    return phone(room);
  }
  if (hash.has('preview') && inside) return (window.dars = { show: new Show(root, new WindowFollower('preview'), 'preview') });
  if (hash.has('show') && opener) {
    window.dars = { show: new Show(root, new WindowFollower('show'), 'show') };
    return wakeLock();
  }
  const handheld = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
  if (hash.has('teacher') && handheld) {
    await door('این‌جا صفحه‌ی معلمه', 'مالِ لپ‌تاپه و روی گوشی همراه کسی عوض نمی‌شه. برای دنبال کردن درس، توی صفحه‌ی معلم روی لپ‌تاپ «کپی لینک» رو بزن و اون لینک رو روی گوشی باز کن.', [['go', 'باشه، ولی همین رو باز کن']]);
  }
  const who = hash.has('teacher') ? 'teacher' : hash.has('solo') ? 'solo'
    : await door('سلام! کجا بریم؟', handheld ? 'یاسین، برای دنبال کردن درس از لینکی که احمدرضا فرستاده بیا تو.' : 'درس کامپیوتر و هوش مصنوعیِ یاسین', [
        ['teacher', 'من احمدرضام', 'صفحه‌ی معلم، برای لپ‌تاپ'],
        ['way', 'نقشه‌ی راه', 'همه‌ی درس‌ها، ستاره‌ها و آزمونِ بزرگ'],
        ['time', LESSON_NAMES.time, 'فقط خودِ درس، بدون یادداشت'],
        ['box', LESSON_NAMES.box, 'فقط خودِ درس، بدون یادداشت'],
        ['bits', LESSON_NAMES.bits, 'فقط خودِ درس، بدون یادداشت'],
        ['num', LESSON_NAMES.num, 'چرا ۱، ۲، ۴، ۸؟ تا ترابایت'],
        ['ai', LESSON_NAMES.ai, 'فقط خودِ درس، بدون یادداشت'],
        ...LEARN_LESSONS.map((id) => [id, LESSON_NAMES[id], LEARN[id].door]),
        ['talk', LESSON_NAMES.talk, 'فقط خودِ درس، بدون یادداشت'],
        ['paint', LESSON_NAMES.paint, 'فقط خودِ درس، بدون یادداشت'],
        ...LANG_LESSONS.map((id) => [id, LESSON_NAMES[id], LANG[id].about]),
        ['duel', LESSON_NAMES.duel, 'مسابقه‌ی عملی، و مسابقه‌ی خودت'],
        ['nameh', 'نامه‌ی مخفی', 'با لامپ بنویس و بفرست'],
        ['nameh2', 'نامه‌ی مخفی ۲', 'با صفر و یکِ واقعی'],
        ['rahnama', 'راهنمای احمدرضا', 'از کجا شروع کنی، تا کجا بری'],
        ['lab', 'استودیوها', 'خودت بساز و امتحان کن'],
      ]);
  if (who === 'lab') {
    history.replaceState(null, '', '#lab');
    return labPage(root);
  }
  if (who === 'nameh') return letterPage(root, null);
  if (who === 'nameh2') return asciiPage(root, null);
  if (who === 'rahnama') return guidePage(root);
  if (who === 'teacher') {
    const hub = new Hub({ online: true });
    window.dars = { hub };
    if (!hash.has('teacher')) history.replaceState(null, '', '#teacher');
    duelClock(hub);
    countStars();
    keepWay(hub);
    teacher(root, hub);
  } else {
    const hub = new Solo();
    const lesson = who === 'solo' ? hash.get('lesson') : who;
    duelClock(hub);
    countStars();
    keepWay(hub);
    if (lesson) hub.dispatch({ type: 'lesson', id: lesson });
    window.dars = { hub, show: new Show(root, hub, 'solo') };
  }
}

document.fonts.load('800 40px Vazirmatn', 'یاسین').catch(() => {}).then(start);
