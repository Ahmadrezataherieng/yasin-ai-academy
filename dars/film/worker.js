// The film studio of the time machine lesson: real AI behind dars.ahmadreza.de/ai/*.
// Its own Worker, so that nothing here can ever stop the live line (relay/).
// Everything a room makes lies in its own Durable Object and is deleted after a week.
import { DurableObject } from 'cloudflare:workers';

const DAY_PICTURES = 24; // for all rooms together: a stranger cannot spend more than this
const DAY_TALKS = 400;
const MAX_MEDIA = 14e6;
const PIECE = 1.5e6;
const WEEK = 7 * 24 * 3600 * 1000;
const WRITER = '@cf/google/gemma-4-26b-a4b-it';
const PAINTER = '@cf/black-forest-labs/flux-2-klein-4b';
const HEAD = { 'Access-Control-Allow-Origin': '*', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' };
const json = (value, status = 200) => Response.json(value, { status, headers: { ...HEAD, 'Cache-Control': 'no-store' } });

async function roomOf(key) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(hash)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

const cut = (v, n) => String(v ?? '').slice(0, n);

async function say(env, messages, max) {
  const r = await env.AI.run(WRITER, { messages, max_tokens: max, max_completion_tokens: max, temperature: 0.7, chat_template_kwargs: { enable_thinking: false } });
  return String(r.response ?? r.choices?.[0]?.message?.content ?? '').trim();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const q = url.searchParams;
    const room = q.get('room') ?? '';
    if (!/^[0-9a-f]{16}$/.test(room)) return json({ error: 'room' }, 400);
    const box = env.FILMS.getByName(room);
    if (url.pathname === '/ai/media') {
      if (request.method === 'POST') {
        const type = cut(request.headers.get('X-Kind') ?? q.get('type'), 60);
        if (!/^(audio|video|image)\/[\w.+-]+(;\s*codecs=[\w.,"+ -]+)?$/.test(type)) return json({ error: 'type' }, 400);
        const bytes = await request.arrayBuffer();
        if (!bytes.byteLength || bytes.byteLength > MAX_MEDIA) return json({ error: 'size' }, 413);
        const id = await box.keep(bytes, type);
        return id ? json({ id }) : json({ error: 'full' }, 429);
      }
      const found = await box.find(cut(q.get('id'), 20));
      return found ? new Response(found.bytes, { headers: { ...HEAD, 'Content-Type': found.type, 'Cache-Control': 'private, max-age=604800, immutable' } }) : json({ error: 'gone' }, 404);
    }
    if (request.method !== 'POST') return json({ error: 'POST' }, 405);
    if ((await roomOf(q.get('key') ?? '')) !== room) return json({ error: 'key' }, 403);
    const a = await request.json().catch(() => ({}));
    const budget = env.FILMS.getByName('budget');
    try {
      if (url.pathname === '/ai/paint') {
        if (!(await budget.spend('pictures', DAY_PICTURES))) return json({ error: 'budget' }, 429);
        const form = new FormData();
        form.append('prompt', cut(a.prompt, 1500));
        form.append('width', '1024');
        form.append('height', '576');
        form.append('seed', String((a.seed >>> 0) % 1e6));
        const ref = a.ref && (await box.find(cut(a.ref, 20)));
        if (ref) form.append('input_image_0', new Blob([ref.bytes], { type: ref.type }));
        const pack = new Response(form);
        const r = await env.AI.run(PAINTER, { multipart: { body: pack.body, contentType: pack.headers.get('content-type') } });
        const bytes = Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0));
        const id = await box.keep(bytes.buffer, bytes[0] === 0x89 ? 'image/png' : 'image/jpeg');
        return json({ id });
      }
      if (url.pathname === '/ai/talk') {
        if (!(await budget.spend('talks', DAY_TALKS))) return json({ error: 'budget' }, 429);
        const messages = (Array.isArray(a.messages) ? a.messages : []).slice(-8).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: cut(m.content, 400) }));
        return json({ text: await say(env, [{ role: 'system', content: cut(a.system, 2500) }, ...messages], 260) });
      }
    } catch (e) {
      return json({ error: 'ai', why: cut(e.message, 200) }, 502);
    }
    return json({ error: 'path' }, 404);
  },
};

export class Film extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS media (id TEXT, n INTEGER, type TEXT, bytes BLOB, PRIMARY KEY (id, n)); CREATE TABLE IF NOT EXISTS days (day TEXT, what TEXT, n INTEGER, PRIMARY KEY (day, what))');
  }
  async keep(bytes, type) {
    if (this.sql.exec('SELECT COALESCE(SUM(LENGTH(bytes)), 0) AS n FROM media').one().n > 150e6) return null;
    const id = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('');
    for (let i = 0; i * PIECE < bytes.byteLength; i++) this.sql.exec('INSERT INTO media VALUES (?, ?, ?, ?)', id, i, type, bytes.slice(i * PIECE, (i + 1) * PIECE));
    await this.ctx.storage.setAlarm(Date.now() + WEEK);
    return id;
  }
  async find(id) {
    const rows = this.sql.exec('SELECT type, bytes FROM media WHERE id = ? ORDER BY n', id).toArray();
    return rows.length ? { type: rows[0].type, bytes: await new Blob(rows.map((r) => r.bytes)).arrayBuffer() } : null;
  }
  spend(what, max) {
    const day = new Date().toISOString().slice(0, 10);
    const n = this.sql.exec('SELECT n FROM days WHERE day = ? AND what = ?', day, what).toArray()[0]?.n ?? 0;
    if (n >= max) return false;
    this.sql.exec('INSERT INTO days VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', day, what);
    return true;
  }
  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}
