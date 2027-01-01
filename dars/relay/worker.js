// The small post office between the teacher's laptop and Yasin's phone.
// It forwards tiny messages ("page 2", "key ی", "pointer here"). On /screen it also
// forwards pictures of his computer screen while he shares it; they are never stored.
// On /call it passes on the sound of a live call, both ways, without keeping any of it (dars/src/live/).
// On /voice it passes on what one of the two says (push to talk, see dars/src/voice/).
// A voice stays only in memory, for two minutes, and is never written anywhere.
//
// One room = one Durable Object. A room's name is derived from the teacher's
// secret key, so only the holder of the key can steer it and nothing has to be
// stored about people. The last state is kept so that a phone that lost its
// connection is right again as soon as it is back; it is deleted after a day.
import { DurableObject } from 'cloudflare:workers';

const MAX_MESSAGE = 4000;
const MAX_PICTURE = 200000; // one piece of a picture, see dars/src/share/wire.js
const HEAD = 14;
const MAX_SOUND = 6000; // one message of a live call, 60 ms
const MAX_TALK = 20000; // what two devices tell each other to find the direct way
const MAX_GUESTS = 8;
const POLL_MS = 7000; // a phone that asked /state within this time is there
const MAX_VOICE = 2500000; // bytes of one voice: 90 seconds at the best quality are about 1.1 million
const MAX_VOICES = 4; // from each side
const VOICE_PIECE = 96000; // one answer, so that a weak line never has to start a big one again
const VOICE_MS = 120000;
const KEEP_MS = 24 * 3600 * 1000;
const ROOM = /^[0-9a-f]{16}$/;

const CORS = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
const json = (value, status = 200) => Response.json(value, { status, headers: CORS });

const fromGuest = (line) => {
  try {
    return ['act', 'point', 'seen'].includes(JSON.parse(line)?.k);
  } catch {
    return false;
  }
};

export async function roomOf(key) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(hash)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && !(request.method === 'POST' && ['/say', '/voice'].includes(url.pathname))) return new Response('GET only', { status: 405 });
    if (['/live', '/state', '/say', '/screen', '/voice', '/call'].includes(url.pathname)) {
      const room = url.searchParams.get('room') ?? '';
      if (!ROOM.test(room)) return json({ error: 'room' }, 400);
      if (['/live', '/voice', '/call'].includes(url.pathname) || (url.pathname === '/screen' && request.headers.has('Upgrade'))) {
        if (url.pathname !== '/voice' && request.headers.get('Upgrade') !== 'websocket') return json({ error: 'websocket expected' }, 426);
        const key = url.searchParams.get('key');
        if (key !== null && (await roomOf(key)) !== room) return json({ error: 'key' }, 403);
      }
      return env.ROOMS.getByName(room).fetch(request);
    }
    if (url.pathname === '/') return page(env, ctx);
    if (url.pathname === '/test') return new Response(TEST_PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } });
    return new Response('Not found', { status: 404 });
  },
};

/** The lesson page itself comes from the public repository, at the version named in PAGE_REF. */
async function page(env, ctx) {
  const source = `https://raw.githubusercontent.com/Ahmadrezataherieng/yasin-ai-academy/${env.PAGE_REF}/dars/index.html`;
  const cache = caches.default;
  let response = await cache.match(source);
  if (!response) {
    const upstream = await fetch(source);
    if (!upstream.ok) return new Response('The page is resting. Try again in a minute.', { status: 502 });
    response = new Response(upstream.body, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        'X-Robots-Tag': 'noindex',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    });
    ctx.waitUntil(cache.put(source, response.clone()));
  }
  // Cloudflare makes four hours of the five minutes, and an old copy in a browser shows another lesson than the teacher.
  response = new Response(response.body, response);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/state') {
      this.polled(url.searchParams.get('id'));
      return json({ state: (await this.ctx.storage.get('state')) ?? null, screen: this.shown, host: this.hosted(), voices: this.voiceSigns(), ring: this.ringSign() });
    }
    if (url.pathname === '/say') return this.say(request);
    if (url.pathname === '/screen') return this.screen(request, url);
    if (url.pathname === '/voice') return this.voice(request, url);
    if (url.pathname === '/call') return this.call(url);

    const host = url.searchParams.has('key');
    if (host) for (const old of this.ctx.getWebSockets('host')) old.close(4001, 'replaced');
    else if (this.ctx.getWebSockets('guest').length >= MAX_GUESTS) return json({ error: 'full' }, 429);

    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [host ? 'host' : 'guest']);
    if (!host) {
      const last = await this.ctx.storage.get('state');
      if (last) server.send(last);
      if (this.shown) server.send('{"k":"screen","on":true}');
      const ring = this.ringSign();
      if (ring.on) server.send(JSON.stringify(ring));
      server.send(JSON.stringify({ k: 'host', on: this.hosted() }));
      this.forget(url.searchParams.get('id')); // its live line is back
    } else this.send('guest', '{"k":"host","on":true}');
    for (const v of this.voiceSigns()) server.send(JSON.stringify(v));
    this.count();
    return new Response(null, { status: 101, webSocket: client });
  }

  // ---- a phone whose internet blocks live lines: it asks /state again and again, and presses through /say ----

  polled(id) {
    if (!/^[0-9a-z]{4,16}$/.test(id ?? '')) return;
    this.polls ??= new Map();
    const { size } = this.polls;
    if (!this.polls.has(id) && size >= MAX_GUESTS) return;
    clearTimeout(this.polls.get(id));
    this.polls.set(id, setTimeout(() => (this.polls.delete(id), this.count()), POLL_MS));
    if (this.polls.size !== size) this.count();
  }
  forget(id) {
    clearTimeout(this.polls?.get(id));
    this.polls?.delete(id);
  }
  /** One message in each line. The same kinds as on the live line. */
  async say(request) {
    if (request.method !== 'POST') return json({ error: 'POST expected' }, 405);
    const text = await request.text();
    if (text.length > 4 * MAX_MESSAGE) return json({ error: 'too big' }, 413);
    for (const line of text.split('\n')) if (line.length <= MAX_MESSAGE && fromGuest(line)) this.send('host', line);
    return json({ ok: true });
  }

  // ---- push to talk: a voice comes in pieces while it is being spoken, the other side fetches it ----
  // POST ?id&at=<byte>      the next piece; &end=1 with the last one. Answers how much is here.
  //                         The last one again: the sign goes out again, if nobody has heard it yet.
  // POST ?id&mark=drop      he did not want to send it
  // POST ?id&mark=got|wait|play|done    what the listener does with it
  // GET  ?id&at=<byte>      everything from there on

  sign(v) {
    return { k: 'voice', id: v.id, from: v.from, y: v.y, size: v.size, end: v.end, mark: v.mark };
  }
  /** Both sides get all signs: of the other's voices to fetch them, of their own to see what happened. */
  voiceSigns() {
    return [...(this.voices?.values() ?? [])].map((v) => this.sign(v));
  }
  tellVoice(v) {
    const sign = JSON.stringify(this.sign(v));
    this.send('host', sign);
    this.send('guest', sign);
  }
  async voice(request, url) {
    const q = url.searchParams;
    const id = q.get('id') ?? '';
    const at = Number(q.get('at')) || 0;
    if (!/^[0-9a-z]{6,16}$/.test(id) || !Number.isSafeInteger(at) || at < 0) return json({ error: 'id' }, 400);
    this.voices ??= new Map();
    const side = q.has('key') ? 'host' : 'guest'; // the key was checked at the door
    const body = request.method === 'POST' && !q.has('mark') ? new Uint8Array(await request.arrayBuffer()) : null;
    let v = this.voices.get(id);
    if (request.method === 'GET') {
      if (!v) return json({ error: 'gone' }, 404);
      this.keepVoice(v);
      const parts = [];
      let from = 0;
      let left = VOICE_PIECE;
      for (const part of v.parts) {
        const some = part.subarray(Math.max(0, at - from), Math.max(0, at - from) + left);
        if (some.length) parts.push(some), (left -= some.length);
        from += part.length;
        if (!left) break;
      }
      return new Response(new Blob(parts), { headers: { ...CORS, 'Content-Type': 'application/octet-stream' } });
    }
    if (q.has('mark')) {
      if (v && side === v.from && q.get('mark') === 'drop') return (v.mark = 'drop'), this.tellVoice(v), this.dropVoice(v), json({ ok: true });
      const rank = ['', 'got', 'wait', 'play', 'done'];
      if (!v || side === v.from) return json({ error: 'gone' }, 404);
      if (rank.indexOf(q.get('mark')) > rank.indexOf(v.mark)) (v.mark = q.get('mark')), this.tellVoice(v);
      return json({ ok: true });
    }
    if (!v) {
      if (at > 0) return json({ have: 0 }, 409); // it was forgotten here: once more from the start
      const mine = [...this.voices.values()].filter((o) => o.from === side);
      if (mine.length >= MAX_VOICES) this.dropVoice(mine[0]);
      const y = q.get('y') ?? '';
      v = { id, from: side, y: /^audio\/[\w.+-]+(;\s*codecs=[\w.,"-]+)?$/.test(y) ? y : 'audio/webm', size: 0, end: false, mark: '', parts: [] };
      this.voices.set(id, v);
    }
    if (v.from !== side) return json({ error: 'id' }, 403);
    this.keepVoice(v);
    if (at > v.size) return json({ have: v.size }, 409);
    const fresh = body.subarray(v.size - at); // a piece that comes twice counts once
    if (v.size + fresh.length > MAX_VOICE) return json({ error: 'too big' }, 413);
    const before = v.size + v.end;
    if (fresh.length && !v.end) v.parts.push(fresh.slice()), (v.size += fresh.length);
    if (q.get('end') === '1') v.end = true;
    if (v.size + v.end !== before || (v.end && !v.mark)) this.tellVoice(v);
    return json({ have: v.size });
  }
  keepVoice(v) {
    clearTimeout(v.timer);
    v.timer = setTimeout(() => this.voices.delete(v.id), VOICE_MS);
  }
  dropVoice(v) {
    clearTimeout(v.timer);
    this.voices.delete(v.id);
  }

  // ---- the live call: he rings, one phone answers, then everything goes straight across ----

  one(tag) {
    return this.ctx.getWebSockets(tag).find((ws) => ws.readyState === 1 && !ws.deserializeAttachment()?.replaced);
  }
  /** `id`: the phone that has answered. */
  ringSign() {
    return { k: 'ring', on: !!this.one('ringer'), id: this.one('callee')?.deserializeAttachment()?.id ?? '' };
  }
  call(url) {
    const host = url.searchParams.has('key');
    const id = (url.searchParams.get('id') ?? '').replace(/[^0-9a-z]/g, '').slice(0, 12);
    if (!host && !id) return json({ error: 'id' }, 400);
    const tag = host ? 'ringer' : 'callee';
    for (const ws of this.ctx.getWebSockets(tag)) ws.serializeAttachment({ replaced: true }), ws.close(4001, 'replaced');
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [tag]);
    server.serializeAttachment({ id });
    const other = this.one(host ? 'callee' : 'ringer');
    if (other) other.send(host ? '{"k":"on"}' : '{"k":"in"}');
    server.send(other ? '{"k":"on"}' : '{"k":"off"}');
    this.send('guest', JSON.stringify(this.ringSign()));
    return new Response(null, { status: 101, webSocket: client });
  }
  across(tags, message) {
    const sound = typeof message !== 'string';
    if (sound ? message.byteLength > MAX_SOUND : message.length > MAX_TALK) return;
    if (!sound) {
      try {
        if (!['rtc', 'way', 'mute', 'bye'].includes(JSON.parse(message)?.k)) return;
      } catch {
        return;
      }
    }
    this.send(tags.includes('ringer') ? 'callee' : 'ringer', message);
  }

  /** Is the teacher window there? */
  hosted(leaving) {
    return this.ctx.getWebSockets('host').some((ws) => ws !== leaving && ws.readyState === 1);
  }

  // ---- his computer screen: pictures go to the phones, their answers go back ----

  get shown() {
    return this.ctx.getWebSockets('screen').some((ws) => ws.readyState === 1);
  }

  screen(request, url) {
    const id = (url.searchParams.get('id') ?? '').replace(/[^0-9a-z]/g, '').slice(0, 12);
    if (!request.headers.has('Upgrade')) return this.still(id, Number(url.searchParams.get('n')) || 0);
    const host = url.searchParams.has('key');
    const old = this.ctx.getWebSockets(host ? 'screen' : 'watch').filter((ws) => host || ws.deserializeAttachment()?.id === id);
    if (!host && !id) return json({ error: 'id' }, 400);
    if (!host && !old.length && this.ctx.getWebSockets('watch').length >= MAX_GUESTS) return json({ error: 'full' }, 429);
    for (const ws of old) ws.serializeAttachment({ replaced: true }), ws.close(4001, 'replaced');
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [host ? 'screen' : 'watch']);
    if (host) {
      this.pieces = null;
      for (const ws of this.ctx.getWebSockets('watch')) if (ws.readyState === 1) server.send(JSON.stringify({ k: 'in', ...ws.deserializeAttachment() }));
      this.send('watch', '{"k":"on"}');
      this.send('guest', '{"k":"screen","on":true}');
    } else {
      const me = { id, can: url.searchParams.get('can') === 'vp9' ? 'vp9' : 'still' };
      server.serializeAttachment(me);
      server.send(this.shown ? '{"k":"on"}' : '{"k":"off"}');
      this.send('screen', JSON.stringify({ k: 'in', ...me }));
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  /** For a phone without sockets: the newest still image, as soon as there is one it does not have. */
  async still(id, n) {
    if (!this.shown) return json({ off: true }, 410);
    if (!id) return json({ error: 'id' }, 400);
    this.send('screen', JSON.stringify({ k: 'poll', id, n }));
    const ready = () => this.whole && this.whole.n !== n;
    if (!ready()) await new Promise((done) => ((this.waiting ??= new Set()).add(done), setTimeout(done, 8000)));
    return ready() ? new Response(this.whole.body, { headers: { ...CORS, 'Content-Type': 'application/octet-stream' } }) : new Response(null, { status: 204, headers: CORS });
  }

  picture(message) {
    if (message.byteLength < HEAD || message.byteLength > MAX_PICTURE) return;
    this.send('watch', message);
    const v = new DataView(message);
    if (v.getUint8(0) !== 3) return;
    const n = v.getUint32(6);
    if (this.pieces?.n !== n) this.pieces = { n, list: [new Uint8Array(message, 0, HEAD)] };
    this.pieces.list.push(new Uint8Array(message, HEAD));
    if (!v.getUint8(1)) return;
    const head = this.pieces.list[0].slice();
    head[1] = 1; // all of it in one piece
    this.whole = { n, body: new Blob([head, ...this.pieces.list.slice(1)]) };
    this.pieces = null;
    for (const done of this.waiting ?? []) done();
    this.waiting = null;
  }

  async webSocketMessage(ws, message) {
    const tags = this.ctx.getTags(ws);
    if (tags.includes('ringer') || tags.includes('callee')) return this.across(tags, message);
    if (tags.includes('screen')) return typeof message === 'string' ? undefined : this.picture(message);
    if (typeof message !== 'string' || message.length > MAX_MESSAGE) return ws.close(1009, 'too big');
    let kind;
    try {
      kind = JSON.parse(message)?.k;
    } catch {
      return;
    }
    if (tags.includes('watch')) {
      const { id } = ws.deserializeAttachment() ?? {};
      const n = Number(JSON.parse(message).n) || 0;
      if (id && (kind === 'ack' || kind === 'need')) this.send('screen', JSON.stringify({ k: kind, id, n }));
      return;
    }
    if (tags.includes('host')) {
      if (kind === 'state') {
        await this.ctx.storage.put('state', message);
        await this.ctx.storage.setAlarm(Date.now() + KEEP_MS);
      } else if (kind !== 'point') return;
      this.send('guest', message);
    } else if (kind === 'act' || kind === 'point' || kind === 'seen') {
      this.send('host', message);
    }
  }

  webSocketClose(ws, code) {
    try {
      ws.close(code === 1005 || code === 1006 ? 1000 : code);
    } catch {}
    this.left(ws);
  }

  webSocketError(ws) {
    this.left(ws);
  }

  left(ws) {
    const tags = this.ctx.getTags(ws);
    const me = ws.deserializeAttachment();
    if (me?.replaced) return;
    if (tags.includes('ringer') || tags.includes('callee')) {
      ws.serializeAttachment({ replaced: true }); // it is no longer the one
      if (tags.includes('ringer')) this.send('callee', '{"k":"off"}');
      this.send('guest', JSON.stringify(this.ringSign()));
    } else if (tags.includes('watch')) this.send('screen', JSON.stringify({ k: 'out', id: me?.id }));
    else if (tags.includes('screen')) {
      this.whole = this.pieces = null;
      this.send('watch', '{"k":"off"}');
      this.send('guest', '{"k":"screen","on":false}');
    } else {
      if (tags.includes('host') && !this.hosted(ws)) this.send('guest', '{"k":"host","on":false}');
      this.count(ws);
    }
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }

  send(tag, message) {
    for (const ws of this.ctx.getWebSockets(tag)) {
      try {
        ws.send(message);
      } catch {}
    }
  }

  count(leaving) {
    const n = this.ctx.getWebSockets('guest').filter((ws) => ws !== leaving && ws.readyState === 1).length + (this.polls?.size ?? 0);
    this.send('host', JSON.stringify({ k: 'guests', n }));
  }
}

/** One look on Yasin's phone tells whether this address and the live line work on his internet. */
const TEST_PAGE = `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>امتحان خط</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:18px;padding:24px;background:#123c3a;color:#fff6e4;font:700 24px/1.7 Vazirmatn,Tahoma,sans-serif;text-align:center}b{font-size:44px;color:#ffc04d}p{margin:0;padding:12px 18px;border-radius:16px;background:#0c2b2a}</style>
<b>باز شد!</b><p id="a">خط زنده: دارم امتحان می‌کنم…</p><p id="z">خط یدکی: دارم امتحان می‌کنم…</p><p style="background:none;font-size:18px">از این صفحه یه عکس بگیر و برای احمدرضا بفرست</p>
<script>
const room='0000000000000000',set=(id,t,ok)=>{const e=document.getElementById(id);e.textContent=t;e.style.background=ok?'#1f7a4d':'#8c2f2f'};
const fa=n=>Math.round(n).toLocaleString('fa-IR');
let t0,done=0;const ws=new WebSocket('wss://'+location.host+'/live?room='+room);
ws.onopen=()=>{t0=performance.now();ws.send('ping')};
ws.onmessage=()=>{if(done)return;done=1;set('a','خط زنده: وصل شد، '+fa(performance.now()-t0)+' هزارم ثانیه',1);ws.close()};
const no=()=>{if(!done){done=1;set('a','خط زنده: وصل نشد',0)}};ws.onerror=no;setTimeout(no,15000);
const t1=performance.now();fetch('/state?room='+room).then(r=>r.json()).then(()=>set('z','خط یدکی: وصل شد، '+fa(performance.now()-t1)+' هزارم ثانیه',1)).catch(()=>set('z','خط یدکی: وصل نشد',0));
</script></html>`;
