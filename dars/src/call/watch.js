// Does Yasin see what his brother shows? Pure: news goes in with the time, look() says what is wrong.
//   'mine' his own line is gone · 'gone' the phone is gone · 'away' another app or a dark phone · 'late' it shows something old
// A phone says every 5 seconds that it is there (link.js, PhoneFollower.beat).
const ID = /^[0-9a-z]{4,16}$/;
const MINE = 6000;
const LEFT = 6000; // the relay counts nobody any more
const QUIET = [14000, 25000]; // nothing heard: live line, slow line
const AWAY = 8000;
const LATE = [10000, 16000];

export class Watch {
  devices = new Map(); // id -> { at, have, page, taps, vis, hid, slow }
  sent = []; // [v, when] of the last pages that left
  guests = 0;
  line = true;

  heard(m, now) {
    this.any = now;
    if (m?.k !== 'seen' || !ID.test(m.id ?? '')) return;
    const old = this.devices.get(m.id);
    if (!old && this.devices.size >= 12) return;
    const vis = m.vis !== false;
    this.devices.set(m.id, { at: now, have: Number(m.have) || 0, page: String(m.page), taps: Math.max(old?.taps ?? 0, Number(m.taps) || 0), vis, hid: vis ? 0 : old?.hid || now, slow: !!m.slow });
  }
  shared(v, page, now) {
    if (page !== this.page) [this.page, this.turned] = [page, now];
    this.sent.push([v, now]);
    if (this.sent.length > 200) this.sent.splice(0, 100);
  }
  count(n, now) {
    if (n) this.empty = 0;
    else this.empty ||= now;
    this.guests = n;
  }
  online(on, now) {
    if (on === this.line) return;
    this.line = on;
    this.cut = on ? 0 : now;
    if (!on) return;
    this.empty = this.guests ? 0 : now; // everybody gets time to come back
    this.turned = now;
    this.sent = this.sent.slice(-1).map(([v]) => [v, now]);
    for (const d of this.devices.values()) d.at = now;
  }
  /** The device that counts is the one that is pressed most. A TV or the father's phone may come and go. */
  get main() {
    return [...this.devices].sort(([, a], [, b]) => b.taps - a.taps || b.at - a.at)[0];
  }
  /** «I know»: that phone is not waited for any more. */
  forget() {
    if (this.main) this.devices.delete(this.main[0]);
  }
  look(now) {
    const d = this.main?.[1];
    if (!d) return null; // nobody has joined yet
    if (!this.line) return now - this.cut > MINE ? 'mine' : null;
    const heard = this.guests <= 1 ? Math.max(d.at, this.any ?? 0) : d.at; // a long voice message can hold up the sign of life
    if (this.empty && now - this.empty > LEFT) return 'gone';
    if (now - heard > QUIET[+d.slow]) return d.vis ? 'gone' : 'away';
    if (!d.vis) return now - d.hid > AWAY ? 'away' : null;
    const before = now - LATE[+d.slow];
    const due = this.sent.findLast(([, at]) => at <= before)?.[0] ?? 0;
    return d.have < due || (d.page !== this.page && this.turned <= before) ? 'late' : null;
  }
}
