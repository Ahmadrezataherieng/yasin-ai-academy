// The teacher window: what Yasin needs, since when, and «seen». It stays until it is pressed.
import { CALLS } from './words.js';
import { Sound, fa } from '../util.js';

const clock = (at) => new Date(at).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false });
const since = (at) => {
  const min = Math.floor((Date.now() - at) / 60000);
  return min < 1 ? 'همین الان' : `${fa(min)} دقیقه پیش`;
};

/** `write` opens the place where he can write something on the phone. */
export function helpAlert(root, hub, write) {
  const box = root.querySelector('.calls');
  const sound = new Sound();
  const title = document.title;
  let newest;
  root.addEventListener('pointerdown', () => sound.start());
  const draw = ({ open }) => {
    root.classList.toggle('called', !!open.length);
    box.hidden = !open.length;
    const html = open.length ? `<ul>${open.map((c) => `<li><b>یاسین: «${CALLS[c.what].say}»</b><em>${since(c.at)}، ساعت ${clock(c.at)}${c.n > 1 ? `، ${fa(c.n)} بار` : ''}</em><span>${CALLS[c.what].tip}</span></li>`).join('')}</ul><button data-write>براش بنویس</button><button class="main" data-seen>دیدم</button>` : '';
    if (html !== box.html) box.innerHTML = box.html = html;
    document.title = open.length ? `🔔 یاسین: ${CALLS[open[0].what].say}` : title;
    if (open.length && open[0].id !== newest) [880, 1175].forEach((f, i) => sound.tone(f, 0.25, { delay: i * 0.18, type: 'triangle', gain: 0.2 }));
    newest = open[0]?.id;
  };
  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-seen]')) hub.seen();
    if (e.target.closest('[data-write]')) write();
  });
  hub.on('calls', draw);
  setInterval(() => draw(hub.calls), 10000);
  draw(hub.calls);
}
