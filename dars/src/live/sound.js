// Microphone -> Opus, and Opus -> loudspeaker, both at once. The browser takes the other's voice out of the microphone.
import { hold } from '../voice/mic.js';

export const canCall = () => !!(window.AudioEncoder && window.AudioDecoder && window.AudioWorkletNode && navigator.mediaDevices?.getUserMedia);
const OPUS = { codec: 'opus', sampleRate: 48000, numberOfChannels: 1 };

export class Sound {
  level = 0;
  peak = 0;
  muted = false;
  stats = { depth: 0, target: 0, gaps: 0, skipped: 0 };
  t = 0;

  /** Must begin in a tap. `onPacket` gets 20 ms of Opus each time. */
  async open(onPacket) {
    hold('play-and-record');
    this.onPacket = onPacket;
    const ctx = (this.ctx = new AudioContext({ sampleRate: 48000, latencyHint: 'interactive' }));
    ctx.resume().catch(() => {});
    const url = URL.createObjectURL(new Blob([CALL_WORKLET], { type: 'text/javascript' }));
    await Promise.all([ctx.audioWorklet.addModule(url), this.listen()]);
    URL.revokeObjectURL(url);
    if (this.closed) return this.stop();
    this.mic = new AudioWorkletNode(ctx, 'call-mic', { numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' });
    this.ear = new AudioWorkletNode(ctx, 'call-ear', { numberOfInputs: 0, outputChannelCount: [1] });
    this.gain = ctx.createGain();
    this.ear.connect(this.gain).connect(ctx.destination);
    this.mic.connect(ctx.destination); // it gives out nothing, but without this some browsers do not run it
    this.source();
    this.mic.port.onmessage = ({ data }) => this.take(data);
    this.ear.port.onmessage = ({ data }) => (this.stats = data);
    this.encoder = new AudioEncoder({
      output: (chunk) => {
        const bytes = new Uint8Array(chunk.byteLength);
        chunk.copyTo(bytes);
        this.onPacket(bytes);
      },
      error: () => (this.broken = true),
    });
    this.setRate(48000);
    this.newDecoder();
  }

  async listen() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    if (this.closed) return stream.getTracks().forEach((t) => t.stop());
    this.stream = stream;
    const [track] = stream.getTracks();
    track.enabled = !this.muted;
    track.onended = () => this.again();
  }
  source() {
    this.from?.disconnect();
    this.from = this.ctx.createMediaStreamSource(this.stream);
    this.from.connect(this.mic);
  }
  /** The microphone was taken away (earphones pulled out, another program): try until it is back. */
  async again() {
    while (!this.closed) {
      try {
        await this.listen();
        if (this.closed) return;
        this.source();
        return this.onTrack?.(this.stream.getTracks()[0]);
      } catch {}
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  setRate(rate) {
    if (rate === this.rate || this.encoder.state === 'closed') return;
    this.rate = rate;
    this.encoder.configure({ ...OPUS, bitrate: rate });
  }
  take(frame) {
    let top = 0;
    for (const x of frame) top = Math.max(top, Math.abs(x));
    this.peak = Math.max(this.peak, top);
    this.level = Math.max(top, this.level * 0.85);
    if (this.encoder.state !== 'configured' || this.encoder.encodeQueueSize > 25) return;
    const data = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: frame.length, numberOfChannels: 1, timestamp: this.t, data: frame });
    this.t += 20000;
    this.encoder.encode(data);
    data.close();
  }

  newDecoder() {
    this.decoder = new AudioDecoder({
      output: (data) => {
        const frame = new Float32Array(data.numberOfFrames);
        data.copyTo(frame, { planeIndex: 0, format: 'f32-planar' });
        data.close();
        this.ear.port.postMessage(frame, [frame.buffer]);
      },
      error: () => !this.closed && this.newDecoder(), // a broken frame: go on with the next
    });
    this.decoder.configure(OPUS);
  }
  play(packet, seq) {
    if (this.decoder?.state !== 'configured') return;
    this.decoder.decode(new EncodedAudioChunk({ type: 'key', timestamp: seq * 20000, duration: 20000, data: packet }));
  }
  /** Quiet while the direct line plays. */
  hush(on) {
    this.gain?.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, 0.02);
  }
  mute(on) {
    this.muted = on;
    for (const t of this.stream?.getTracks() ?? []) t.enabled = !on;
  }
  close() {
    this.closed = true;
    this.stop();
  }
  stop() {
    for (const t of this.stream?.getTracks() ?? []) (t.onended = null), t.stop();
    for (const x of [this.encoder, this.decoder]) if (x && x.state !== 'closed') x.close();
    if (this.ctx?.state !== 'closed') this.ctx?.close().catch(() => {});
    hold(null);
  }
}
