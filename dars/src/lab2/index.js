// Studios B: four places with a page of their own inside the shared frame (src/lab/frame.js).
import { drawStudio } from './draw.js';
import { botStudio } from './bot.js';
import { filterStudio } from './filter.js';
import { gameStudio } from './game.js';

export const LAB2 = [
  { id: 'draw', name: 'مدل‌ساز', note: 'نقاشی یا دوربین: خودت یادش بده، با درصد جواب می‌ده.', open: drawStudio,
    icon: '<rect x="6" y="8" width="26" height="32" rx="4" fill="#fff" stroke="#3c4fd0" stroke-width="3"/><path d="M12 30q3-14 8-7t7-5" fill="none" stroke="#b81e5b" stroke-width="3.5" stroke-linecap="round"/><path d="m28 34 12-15 5 4-12 15-7 3z" fill="#ffc22e" stroke="#7a4b00" stroke-width="2" stroke-linejoin="round"/>' },
  { id: 'bot', name: 'چت‌بات‌ساز', note: 'رباتی که فقط چیزهایی رو می‌دونه که تو یادش دادی.', open: botStudio,
    icon: '<path d="M8 10h32a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H24l-9 8v-8H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="#ffd3e4" stroke="#a8246f" stroke-width="3" stroke-linejoin="round"/><circle cx="17" cy="21" r="3.2" fill="#a8246f"/><circle cx="31" cy="21" r="3.2" fill="#a8246f"/><path d="M18 28q6 4 12 0" fill="none" stroke="#a8246f" stroke-width="3" stroke-linecap="round"/>' },
  { id: 'filter', name: 'فیلترساز', note: 'با ۹ تا عدد، عکس رو تار، تیز یا فقط لبه کن.', open: filterStudio,
    icon: '<rect x="5" y="5" width="38" height="38" rx="6" fill="#fff" stroke="#6b3ac4" stroke-width="3"/><path d="M18 5v38M30 5v38M5 18h38M5 30h38" stroke="#6b3ac4" stroke-width="2.5"/><rect x="18" y="18" width="12" height="12" fill="#ffc22e" stroke="#6b3ac4" stroke-width="2.5"/>' },
  { id: 'game', name: 'بازی‌ساز', note: 'یه بازیِ واقعی با کدِ واقعی. عوضش کن و بازی کن.', open: gameStudio,
    icon: '<rect x="4" y="13" width="40" height="24" rx="12" fill="#bdf0de" stroke="#0b7566" stroke-width="3"/><path d="M15 20v10M10 25h10" stroke="#0b7566" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="28" r="3" fill="#c0390f"/><circle cx="36" cy="22" r="3" fill="#ffc22e"/>' },
];
