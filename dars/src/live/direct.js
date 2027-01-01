// The short way: straight from device to device, without the relay. Many networks do not allow it, so the call
// never waits for it. It is used only while it is clearly good, and the relay carries the voice until then.
const SERVERS = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }]; // free, without key; they only tell a device its own address

export class Direct {
  good = false; // what I hear on it
  streak = 0;
  tries = 0;
  /** `say` sends to the other side, `onGood` tells when to listen here. `first`: this side asks. */
  constructor({ stream, first, say, onGood }) {
    Object.assign(this, { stream, first, say, onGood });
    this.sound = new Audio();
    this.sound.autoplay = true;
    this.sound.muted = true;
    this.beat = setInterval(() => this.look(), 1000);
  }
  get able() {
    return !!window.RTCPeerConnection && !window.DARS_NO_DIRECT;
  }
  /** The other side is there, maybe with a new page. */
  async start() {
    if (!this.able || !this.first) return;
    this.make();
    const { pc } = this;
    try {
      await pc.setLocalDescription(await pc.createOffer());
      this.say({ k: 'rtc', d: pc.localDescription });
    } catch {}
  }
  make() {
    this.drop();
    const pc = (this.pc = new RTCPeerConnection({ iceServers: SERVERS }));
    this.early = [];
    this.at = Date.now();
    for (const t of this.stream().getTracks()) pc.addTrack(t, this.stream());
    pc.onicecandidate = ({ candidate }) => candidate && this.say({ k: 'rtc', c: candidate });
    pc.ontrack = ({ track }) => {
      this.sound.srcObject = new MediaStream([track]);
      this.sound.play().catch(() => {});
    };
    pc.onconnectionstatechange = () => {
      if (pc !== this.pc) return;
      if (pc.connectionState === 'connected') for (const s of pc.getSenders()) {
        const p = s.getParameters();
        for (const e of p.encodings ?? []) e.maxBitrate = 64000;
        s.setParameters(p).catch(() => {});
      } else if (pc.connectionState !== 'connecting') this.judge(false);
    };
  }
  async take({ d, c }) {
    if (!this.able) return;
    try {
      if (d?.type === 'offer') {
        this.make();
        await this.pc.setRemoteDescription(d);
        await this.pc.setLocalDescription(await this.pc.createAnswer());
        this.say({ k: 'rtc', d: this.pc.localDescription });
      } else if (d) await this.pc.setRemoteDescription(d);
      if (d) for (const x of this.early.splice(0)) await this.pc.addIceCandidate(x);
      else if (this.pc?.remoteDescription) await this.pc.addIceCandidate(c);
      else this.early?.push(c);
    } catch {}
  }
  newTrack(track) {
    for (const s of this.pc?.getSenders() ?? []) s.replaceTrack(track).catch(() => {});
  }
  async look() {
    const { pc } = this;
    if (!pc) return;
    if (pc.connectionState !== 'connected' && this.first && this.tries < 4 && Date.now() - this.at > 30000) return this.tries++, this.start();
    if (pc.connectionState !== 'connected') return this.judge(false);
    let now;
    for (const s of (await pc.getStats()).values()) if (s.type === 'inbound-rtp' && s.kind === 'audio') now = s;
    if (!now || pc !== this.pc) return;
    const old = this.old ?? now;
    this.old = now;
    const sec = (now.timestamp - old.timestamp) / 1000;
    if (sec < 0.5) return;
    const got = now.packetsReceived - old.packetsReceived;
    const lost = Math.max(0, now.packetsLost - old.packetsLost);
    const share = lost / Math.max(1, got + lost);
    if (got / sec < 25 || share > 0.08) return this.judge(false);
    this.streak = share < 0.03 ? this.streak + 1 : 0;
    if (this.streak >= 3) this.judge(true);
  }
  judge(good) {
    if (!good) this.streak = this.good ? -8 : Math.min(0, this.streak); // once bad: wait longer before the next change
    if (good === this.good) return;
    this.good = good;
    this.sound.muted = !good;
    this.onGood(good);
  }
  drop() {
    this.judge(false);
    this.old = null;
    if (this.pc) (this.pc.onconnectionstatechange = this.pc.ontrack = this.pc.onicecandidate = null), this.pc.close();
    this.pc = null;
    this.sound.srcObject = null;
  }
  close() {
    clearInterval(this.beat);
    this.drop();
  }
}
