// One painting at a time. A new order stops the old one.
import { TABLE, BYTES, DRAWINGS } from './weights.js';
import { work } from './worker.js';

let url;
export class Painter {
  order(job, each) {
    this.stop();
    const id = (this.id = (this.id ?? 0) + 1);
    const got = (step, x, guess) => id === this.id && each(step, x, guess);
    const here = () => setTimeout(() => id === this.id && work(job, got), 30); // an old browser: slower, but it paints
    try {
      url ??= URL.createObjectURL(new Blob([`self.PAINTER=${JSON.stringify({ TABLE, BYTES, DRAWINGS })};`, PAINT_WORKER], { type: 'text/javascript' })); // see build.mjs
      if (!this.worker) this.worker = new Worker(url);
      this.busy = true;
      this.worker.onerror = (e) => (e.preventDefault(), this.stop(), (this.id = id), here());
      this.worker.onmessage = ({ data }) => {
        if (data.step >= (job.looks ?? 1)) this.busy = false;
        got(data.step, data.x, data.guess);
      };
      this.worker.postMessage({ ...job, id });
    } catch {
      here();
    }
  }
  stop() {
    this.id = (this.id ?? 0) + 1;
    if (this.busy) this.worker?.terminate(), (this.worker = null); // it cannot hear us while it paints
    this.busy = false;
  }
  dispose() {
    this.stop();
    this.worker?.terminate();
    this.worker = null;
  }
}
