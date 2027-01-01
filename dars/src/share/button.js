// The button in the teacher window: shows his computer screen on Yasin's phone.
// Use: somewhere.append(shareButton(hub)). Everything else is in this folder.
import { teacherKey, lineUrl } from '../link.js';
import { fa } from '../util.js';
import { look } from './look.js';

export function shareButton(hub) {
  look();
  const box = document.createElement('span');
  box.className = 'share';
  box.innerHTML = `<button class="chip" data-share aria-pressed="false"><i></i><span></span></button><button class="chip" data-share-hold aria-pressed="false" hidden><i></i><span></span></button>`;
  const [go, pause] = box.children;
  let run = null;
  let word = 0;
  const say = (button, text, kind = '') => {
    button.querySelector('span').textContent = text;
    button.dataset.kind = kind;
  };
  const idle = () => say(go, 'صفحه‌ام رو نشون بده');
  idle();

  function stop() {
    if (!run) return;
    run.worker.terminate(); // closes its line too, and the phone goes back to the lesson
    run.track.stop();
    run = null;
    go.setAttribute('aria-pressed', 'false');
    pause.hidden = true;
    idle();
  }
  function fail(text) {
    stop();
    say(go, text, 'bad');
    clearTimeout(word);
    word = setTimeout(() => run || idle(), 9000);
  }

  async function start() {
    clearTimeout(word);
    if (!navigator.mediaDevices?.getDisplayMedia || !globalThis.MediaStreamTrackProcessor) return fail('این مرورگر بلد نیست. با کرومِ لپ‌تاپ باز کن.');
    let stream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'monitor', width: { max: 1920 }, height: { max: 1200 }, frameRate: { ideal: 12, max: 15 } },
        audio: false, selfBrowserSurface: 'exclude', surfaceSwitching: 'include', monitorTypeSurfaces: 'include',
      });
    } catch (e) {
      return e.name === 'NotAllowedError' ? idle() : fail('صفحه باز نشد. یه بار دیگه بزن.');
    }
    if (run) return stream.getTracks().forEach((t) => t.stop());
    const [track] = stream.getVideoTracks();
    track.contentHint = 'text';
    const url = URL.createObjectURL(new Blob([SHARE_WORKER], { type: 'text/javascript' })); // see build.mjs
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    run = { worker, track, held: false, line: false };
    go.setAttribute('aria-pressed', 'true');
    pause.hidden = false;
    hold(false);
    say(go, 'قطع کن (دارم وصل می‌شم)', 'warn');
    track.onended = stop; // «Stop sharing» of the browser
    worker.onerror = (e) => (e.preventDefault(), fail('نشد. یه بار دیگه بزن.'));
    worker.onmessage = ({ data }) => {
      if (!run) return;
      if ('line' in data) {
        run.line = data.line;
        if (data.code === 4001) return fail('یه صفحه‌ی معلم دیگه داره نشون می‌ده.');
        if (!data.line && data.fails >= 5 && !run.ever) return fail('خطِ تصویر وصل نشد.');
        run.ever ||= data.line;
        if (!data.line) say(go, 'قطع کن (خط رفت، دوباره وصل می‌شم)', 'bad');
      } else {
        run.stats = data;
        if (!run.line || run.held) return;
        const late = data.delay ?? 0;
        if (!data.phones) say(go, 'قطع کن (یاسین هنوز وصل نیست)', 'warn');
        else say(go, late > 2500 ? `قطع کن (${fa(late / 1000)} ثانیه عقب‌تره)` : 'قطع کن (یاسین می‌بینه)', late > 2500 ? 'warn' : 'good');
      }
    };
    const { key, room } = await teacherKey();
    const { readable } = new MediaStreamTrackProcessor({ track, maxBufferSize: 2 });
    worker.postMessage({ url: lineUrl('/screen', `room=${room}&key=${key}`), readable }, [readable]);
  }

  function hold(on) {
    run.held = on;
    run.worker.postMessage({ hold: on });
    pause.setAttribute('aria-pressed', on);
    say(pause, on ? 'ادامه بده' : 'مکث', on ? 'warn' : '');
    if (on) say(go, 'قطع کن (یاسین عکسِ قبلی رو می‌بینه)', 'warn');
  }

  go.onclick = () => (run ? stop() : start());
  pause.onclick = () => run && hold(!run.held);
  hub.on('replaced', stop);
  addEventListener('pagehide', stop);
  box.stats = () => run?.stats;
  return box;
}
