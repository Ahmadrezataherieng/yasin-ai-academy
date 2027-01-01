// One sign for both: the teacher window and Yasin's phone show the same picture when they are on the same page of the same call.
// Every page has another one, so «what do you see?» also finds an old page or an old link.
import { LESSONS } from '../state.js';

export const SIGNS = [['🍎', 'سیب'], ['⭐', 'ستاره'], ['🐟', 'ماهی'], ['🌳', 'درخت'], ['🚗', 'ماشین'], ['🌙', 'ماه'], ['⚽', 'توپ'], ['🌹', 'گل'], ['🔑', 'کلید'], ['🐘', 'فیل'], ['🎈', 'بادکنک']];

export function signOf(room, { lesson, s }) {
  const start = parseInt(String(room).slice(0, 6), 16) || 0;
  return SIGNS[(start + LESSONS.indexOf(lesson) * 3 + s) % SIGNS.length];
}
