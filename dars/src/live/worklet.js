// Runs beside the page, in the sound thread: cuts the microphone into frames, and plays what comes.
import { Buffer } from './wire.js';

const FRAME = 960; // 20 ms at 48 kHz

registerProcessor('call-mic', class extends AudioWorkletProcessor {
  frame = new Float32Array(FRAME);
  at = 0;
  process([input]) {
    const x = input[0];
    for (let i = 0; i < 128; i++) {
      this.frame[this.at++] = x ? x[i] : 0;
      if (this.at < FRAME) continue;
      this.port.postMessage(this.frame, [this.frame.buffer]);
      this.frame = new Float32Array(FRAME);
      this.at = 0;
    }
    return true;
  }
});

registerProcessor('call-ear', class extends AudioWorkletProcessor {
  buffer = new Buffer();
  n = 0;
  constructor() {
    super();
    this.port.onmessage = ({ data }) => this.buffer.push(data);
  }
  process(_, [[out]]) {
    const b = this.buffer;
    b.pull(out);
    for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i])); // after a hole Opus can jump
    if (++this.n % 188 === 0) this.port.postMessage({ depth: b.size / 48, target: b.target / 48, gaps: b.gaps, skipped: b.skipped }); // twice a second
    return true;
  }
});
