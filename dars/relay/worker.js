// The small post office between the teacher's laptop and Yasin's phone.
// It forwards tiny messages ("page 2", "key ی", "pointer here"), never video.
//
// One room = one Durable Object. A room's name is derived from the teacher's
// secret key, so only the holder of the key can steer it and nothing has to be
// stored about people. The last state is kept so that a phone that lost its
// connection is right again as soon as it is back; it is deleted after a day.
import { DurableObject } from 'cloudflare:workers';

const MAX_MESSAGE = 4000;
const MAX_GUESTS = 8;
const KEEP_MS = 24 * 3600 * 1000;
const ROOM = /^[0-9a-f]{16}$/;

const CORS = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
const json = (value, status = 200) => Response.json(value, { status, headers: CORS });

export async function roomOf(key) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(hash)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method !== 'GET') return new Response('GET only', { status: 405 });
    if (url.pathname === '/live' || url.pathname === '/state') {
      const room = url.searchParams.get('room') ?? '';
      if (!ROOM.test(room)) return json({ error: 'room' }, 400);
      if (url.pathname === '/live') {
        if (request.headers.get('Upgrade') !== 'websocket') return json({ error: 'websocket expected' }, 426);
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
  return response;
}

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/state') return json({ state: (await this.ctx.storage.get('state')) ?? null });

    const host = url.searchParams.has('key');
    if (host) for (const old of this.ctx.getWebSockets('host')) old.close(4001, 'replaced');
    else if (this.ctx.getWebSockets('guest').length >= MAX_GUESTS) return json({ error: 'full' }, 429);

    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [host ? 'host' : 'guest']);
    if (!host) {
      const last = await this.ctx.storage.get('state');
      if (last) server.send(last);
    }
    this.count();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    if (typeof message !== 'string' || message.length > MAX_MESSAGE) return ws.close(1009, 'too big');
    let kind;
    try {
      kind = JSON.parse(message)?.k;
    } catch {
      return;
    }
    if (this.ctx.getTags(ws).includes('host')) {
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
    this.count(ws);
  }

  webSocketError(ws) {
    this.count(ws);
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
    const n = this.ctx.getWebSockets('guest').filter((ws) => ws !== leaving && ws.readyState === 1).length;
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
