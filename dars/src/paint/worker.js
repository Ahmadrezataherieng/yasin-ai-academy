// Paints beside the page, so that the picture on the screen never stands still.
import { paint } from './mind.js';

export const work = ({ words, seed, looks }, send) => paint(words, seed, looks, null, send);
if (typeof WorkerGlobalScope !== 'undefined') onmessage = ({ data }) => work(data, (step, x, guess) => postMessage({ id: data.id, step, x, guess }));
