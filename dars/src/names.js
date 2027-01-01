// What every lesson is called: the same words on the map, in the teacher window and in the guide.
import { LANDS } from './way/list.js';

export const LESSON_NAMES = { way: 'نقشه، آزمون، گواهی', ...Object.fromEntries(LANDS.flatMap((land) => land.stops).filter((x) => !x.lab && !x.lesson).map((x) => [x.id, x.t])) };
