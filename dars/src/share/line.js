// A socket for pictures that comes back by itself. Used by the laptop (in a worker) and by the phone.
export class Line {
  constructor(url, { open, message, close }) {
    Object.assign(this, { url, on: { open, message, close }, wait: 600, fails: 0 });
    this.connect();
  }
  connect() {
    clearTimeout(this.timer);
    clearInterval(this.beat);
    if (this.ws) {
      this.ws.onopen = this.ws.onmessage = this.ws.onclose = null;
      this.ws.close();
    }
    const ws = (this.ws = new WebSocket(this.url));
    ws.binaryType = 'arraybuffer';
    const patience = setTimeout(() => this.lost(4000), 9000);
    ws.onopen = () => {
      clearTimeout(patience);
      this.wait = 600;
      this.fails = 0;
      this.heard = Date.now();
      this.beat = setInterval(() => {
        if (Date.now() - this.heard > 25000) return this.lost(4000);
        if (ws.readyState === 1) ws.send('ping'); // a line that is just closing says nothing
      }, 8000);
      this.on.open?.();
    };
    ws.onmessage = (e) => {
      this.heard = Date.now();
      if (e.data === 'pong') return;
      if (typeof e.data !== 'string') return this.on.message(e.data);
      try {
        this.on.message(JSON.parse(e.data));
      } catch {}
    };
    ws.onclose = (e) => (clearTimeout(patience), this.lost(e.code));
  }
  /** Does not wait for a dead line to say that it is dead. */
  lost(code) {
    clearInterval(this.beat);
    this.ws.onopen = this.ws.onmessage = this.ws.onclose = null;
    this.ws.close();
    this.fails += 1;
    if (!this.ended && code !== 4001) {
      this.timer = setTimeout(() => this.connect(), this.wait);
      this.wait = Math.min(this.wait * 1.7, 8000);
    }
    this.on.close?.(code);
  }
  get live() {
    return this.ws.readyState === 1;
  }
  wake() {
    if (this.ended || (this.live && Date.now() - this.heard < 10000)) return;
    this.wait = 600;
    this.connect();
  }
  send(data) {
    if (this.live) this.ws.send(data instanceof Uint8Array ? data : JSON.stringify(data));
  }
  end() {
    this.ended = true;
    clearTimeout(this.timer);
    clearInterval(this.beat);
    this.ws.onopen = this.ws.onmessage = this.ws.onclose = null;
    this.ws.close();
  }
}
