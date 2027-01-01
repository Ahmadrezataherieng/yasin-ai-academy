// The teacher's own controls for the map, the quiz and the two pages.
import { WAY_SCREENS, recapOf, recapOn } from './state.js';
import { esc } from '../util.js';

const act = (action, text, kind = '') => `<button class="${kind}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;

/** desk.js does the work behind these buttons and fills in the line [data-deskline]. */
export function wayControls(state) {
  const screen = WAY_SCREENS[state.s];
  if (screen === 'map') return `<button data-drawer="locks">قفلِ درس‌ها و استودیوها</button>${state.m.old || recapOn(state) ? act({ type: 'm.skip' }, 'امروز سؤال نپرس') : recapOf(state.g) >= 0 ? act({ type: 'm.recap' }, 'یه سؤال از دفعه‌ی قبل') : ''}<button data-clear>همه‌ی ستاره‌ها از اول</button>`;
  if (screen === 'quiz') return state.m.q ? act({ type: 'm.start' }, 'آزمون از اول') : '';
  return `<button class="main" data-edit="cert">ویرایش و امضای گواهی</button><button class="main" data-edit="sheet">ویرایشِ برگه‌ی مدرسه</button>
    ${state.m.give ? '<button data-give>دوباره بده به یاسین</button><button data-takeback>از یاسین پس بگیر</button>' : ''}
    <button data-pdf="cert">PDF گواهی برای خودم</button><button data-pdf="sheet">PDF برگه برای خودم</button>
    <p class="tip" data-deskline></p>`;
}
