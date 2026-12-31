// Paints beside the page, so that the picture on the screen never stands still.
import { drawing, cover, fromInk, paint, wipe } from './mind.js';

export function work({ words, seed, looks, ink, look }, send) {
  if (look) {
    const [i, t] = look;
    const x = cover(drawing(i), t, i + 3);
    return send(1, x, wipe(x, t, 0, [], 1)[1]);
  }
  paint(words, seed, looks, ink ? fromInk(ink) : null, send);
}
if (typeof WorkerGlobalScope !== 'undefined') onmessage = ({ data }) => work(data, (step, x, guess) => postMessage({ id: data.id, step, x, guess }));
