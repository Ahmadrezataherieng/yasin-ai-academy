// The teacher's own controls for the map, the quiz and the two pages.
import { WAY_SCREENS } from './state.js';
import { NAMES } from './desk.js';
import { esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;

/** The fields are empty here; fillDesk() in desk.js puts in what is kept on this laptop. */
export function wayControls(state) {
  const screen = WAY_SCREENS[state.s];
  if (screen === 'map') return '<button data-clear>همه‌ی ستاره‌ها از اول</button>';
  if (screen === 'quiz') return state.m.q ? act({ type: 'm.start' }, 'آزمون از اول') : '';
  return `<form class="desk" data-desk>${Object.entries(NAMES).map(([id, [label, hint]]) => `<label><span>${label}</span><input name="${id}" maxlength="${id === 'word' ? 90 : 40}" placeholder="${hint}" autocomplete="off"></label>`).join('')}</form>
    <div class="sign"><canvas data-sign width="600" height="200" aria-label="جای امضا"></canvas><p>این‌جا با موس یا انگشت امضا کن، یا عکسِ امضات رو بده.</p>
    <label class="file">عکسِ امضا<input type="file" accept="image/*" data-signfile></label><button data-signoff>امضا رو پاک کن</button></div>
    <button class="main" data-pdf="cert">PDF گواهی</button><button class="main" data-pdf="sheet">PDF برگه‌ی مدرسه</button>
    <p class="tip">اسم‌ها و امضا فقط توی همین مرورگر می‌مونن.</p>`;
}
