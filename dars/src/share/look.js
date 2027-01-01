// The style of this folder, so that it stays in one place.
const CSS = `
[data-slot="share"], .share { display: contents; }
.share [aria-pressed="true"] { font-weight: 750; }
.screen { position: fixed; inset: 0; z-index: 40; overflow: hidden; background: #101827; touch-action: none; user-select: none; -webkit-user-select: none; direction: ltr; }
.screen canvas { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; }
.screen p { position: absolute; top: max(12px, env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); width: max-content; max-width: 88vw; padding: 9px 18px; border-radius: 14px; background: #17233ff2; color: #fff; box-shadow: 0 0 0 2px #ffffff8c; font: 700 17px/1.7 Vazirmatn, Tahoma, sans-serif; direction: rtl; text-align: center; pointer-events: none; }
.screen div { position: absolute; right: max(10px, env(safe-area-inset-right)); bottom: max(10px, env(safe-area-inset-bottom)); display: flex; gap: 8px; }
.screen button { width: 44px; height: 44px; border-radius: 14px; background: #101827b8; color: #fff; font: 700 25px/1 system-ui, sans-serif; border: 1px solid #ffffff59; }`;
let done = false;
export function look() {
  if (done) return;
  done = true;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
}
