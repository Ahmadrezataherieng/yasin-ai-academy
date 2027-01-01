// Yasin's phone: one small button, always in the same corner, over everything (curtain, «only watch», computer screen).
import { CALLS } from './words.js';

const AGAIN = 4000; // until it has arrived the phone repeats it
const GIVE_UP = 60000;

/** `link` is the PhoneFollower. */
export function helpButton(link) {
  const box = document.createElement('div');
  box.className = 'sos';
  box.innerHTML = `<p role="status" hidden></p>
    <div class="ways" role="dialog" aria-label="کمک" hidden><b>چی شده؟</b>${Object.entries(CALLS).map(([id, c]) => `<button data-call="${id}">${c.say}</button>`).join('')}<button class="no" data-call="">هیچی، ببند</button></div>
    <button class="ask-help" aria-expanded="false">کمک</button>`;
  document.body.append(box);
  const [word, ways, main] = box.children;
  let call = null;
  let timer = 0;
  let quiet = 0;

  const open = (on) => {
    ways.hidden = !on;
    box.classList.toggle('open', on);
    main.setAttribute('aria-expanded', on);
  };
  const say = (text, how, stay) => {
    clearTimeout(quiet);
    word.textContent = text;
    word.hidden = false;
    box.dataset.how = how;
    if (stay) quiet = setTimeout(() => (word.hidden = true), stay);
  };
  const send = () => link.help({ id: call.id, what: call.what, ago: Math.round((Date.now() - call.at) / 1000) });

  function press(what) {
    call = { what, id: Math.random().toString(36).slice(2, 8).padEnd(6, '0'), at: Date.now() };
    say('دارم به احمدرضا خبر می‌دم…', 'going');
    clearInterval(timer);
    timer = setInterval(() => {
      if (Date.now() - call.at < GIVE_UP) return send();
      clearInterval(timer);
      call = null;
      say('نرسید. توی تماس بهش بگو، یا دوباره بزن.', 'lost', 12000);
    }, AGAIN);
    send();
  }

  link.on('help', ({ got = [], seen = [] }) => {
    if (!call) return;
    if (seen.includes(call.id)) {
      call = null;
      clearInterval(timer);
      say('احمدرضا دید!', 'seen', 5000);
    } else if (got.includes(call.id) && !call.there) {
      call.there = true;
      clearInterval(timer);
      say('رسید! احمدرضا الان می‌بینه.', 'there', 5000);
    }
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b === main) return open(ways.hidden);
    if (b?.dataset.call) press(b.dataset.call);
    if (b || e.target === box) open(false);
  });
}
