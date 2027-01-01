// Runs against a local relay: BASE=http://127.0.0.1:8787 node relay/relay.test.mjs
import assert from 'node:assert/strict';
const base = process.env.BASE ?? 'http://127.0.0.1:8787';
const wsBase = base.replace(/^http/, 'ws');
const key = 'test-key-' + Math.random();
const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)));
const room = [...hash].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');

function open(query, path = '/live') {
  const ws = new WebSocket(`${wsBase}${path}?room=${room}${query}`);
  ws.binaryType = 'arraybuffer';
  const box = [];
  const waiting = [];
  ws.hosts = []; // is the teacher there? Kept apart from the rest
  ws.onmessage = (e) => String(e.data).startsWith('{"k":"host"') ? ws.hosts.push(JSON.parse(e.data).on) : (waiting.length ? waiting.shift()(e.data) : box.push(e.data));
  ws.next = () =>
    box.length ? Promise.resolve(box.shift())
      : new Promise((ok, no) => { waiting.push(ok); setTimeout(() => no(new Error('no message')), 4000); });
  ws.quiet = () => box.length === 0;
  return new Promise((ok, no) => { ws.onopen = () => ok(ws); ws.onerror = () => no(new Error('refused')); });
}
const send = (ws, m) => ws.send(JSON.stringify(m));

await assert.rejects(open('&key=wrong'), 'a wrong key must be refused');
const host = await open('&key=' + encodeURIComponent(key));
assert.deepEqual(JSON.parse(await host.next()), { k: 'guests', n: 0 });
const guest = await open('');
assert.deepEqual(JSON.parse(await host.next()), { k: 'guests', n: 1 });
send(host, { k: 'state', v: 1, state: { s: 2 } });
assert.equal(JSON.parse(await guest.next()).state.s, 2);
send(guest, { k: 'state', v: 9, state: { s: 4 } }); // a guest cannot steer
send(guest, { k: 'act', a: { type: 'pick', id: 'ram' } });
assert.equal(JSON.parse(await host.next()).k, 'act');
const late = await open('');
assert.equal(JSON.parse(await late.next()).state.s, 2, 'a late phone gets the current page');
assert.deepEqual(JSON.parse(await host.next()), { k: 'guests', n: 2 });
late.close();
assert.deepEqual(JSON.parse(await host.next()), { k: 'guests', n: 1 });
const poll = await (await fetch(`${base}/state?room=${room}`)).json();
assert.equal(JSON.parse(poll.state).state.s, 2);
guest.send('ping');
assert.equal(await guest.next(), 'pong');
// a phone without live lines counts, and it can press
assert.equal(poll.host, true);
await fetch(`${base}/state?room=${room}&id=poll1`);
assert.deepEqual(JSON.parse(await host.next()), { k: 'guests', n: 2 });
await fetch(`${base}/say?room=${room}`, { method: 'POST', body: '{"k":"act","a":{"type":"x"}}\n{"k":"state","v":9}\nrubbish\n{"k":"seen","v":1}' });
assert.equal(JSON.parse(await host.next()).a.type, 'x');
assert.equal(JSON.parse(await host.next()).k, 'seen', 'a phone cannot send a page');
assert.equal((await fetch(`${base}/state?room=${room}`, { method: 'POST' })).status, 405);
const back = await open('&id=poll1'); // its live line is back: still one phone, not two
assert.deepEqual(JSON.parse(await host.next()), { k: 'guests', n: 2 });
back.close();
assert.deepEqual(JSON.parse(await host.next()), { k: 'guests', n: 1 });
// push to talk: pieces, twice the same piece, a wrong place, the listener's answer, nothing for strangers
const voice = (q, body) => fetch(`${base}/voice?room=${room}&${q}`, body ? { method: 'POST', body } : undefined);
const mark = (q) => voice(q, new Uint8Array());
assert.equal((await voice('id=voice1&at=0&key=wrong', Uint8Array.of(1))).status, 403);
assert.equal((await voice('id=voice1&at=5', Uint8Array.of(1))).status, 409);
assert.deepEqual(await (await voice('id=voice1&at=0&y=audio%2Fmp4', Uint8Array.of(1, 2, 3))).json(), { have: 3 });
assert.deepEqual(JSON.parse(await host.next()), { k: 'voice', id: 'voice1', from: 'guest', y: 'audio/mp4', size: 3, end: false, mark: '' });
assert.deepEqual(await (await voice('id=voice1&at=1&end=1', Uint8Array.of(2, 3, 4))).json(), { have: 4 });
assert.equal(JSON.parse(await host.next()).end, true);
assert.deepEqual([...new Uint8Array(await (await voice('id=voice1&at=1')).arrayBuffer())], [2, 3, 4]);
assert.equal((await mark('id=voice1&mark=got')).status, 404, 'only the other side can say that it heard');
const mine = `key=${encodeURIComponent(key)}`;
assert.equal((await mark(`${mine}&id=voice1&mark=play`)).status, 200);
assert.equal(JSON.parse(await host.next()).mark, 'play');
await mark(`${mine}&id=voice1&mark=got`); // too late, changes nothing
assert.equal((await (await fetch(`${base}/state?room=${room}`)).json()).voices[0].mark, 'play');
assert.equal((await voice('id=voice2&at=0', new Uint8Array(2500001))).status, 413);
assert.equal((await mark('id=voice1&mark=drop')).status, 200);
assert.equal(JSON.parse(await host.next()).mark, 'drop');
assert.equal((await voice('id=voice1')).status, 404);
while (!guest.quiet()) await guest.next();
// his computer screen: another pair of sockets in the same room
await assert.rejects(open('&key=wrong', '/screen'), 'a stranger cannot show a screen');
const text = async (ws) => JSON.parse(await ws.next());
const phone = await open('&id=abc&can=vp9', '/screen');
assert.deepEqual(await text(phone), { k: 'off' });
assert.equal((await fetch(`${base}/screen?room=${room}&id=x1&n=0`)).status, 410);
const screen = await open('&key=' + encodeURIComponent(key), '/screen');
assert.deepEqual(await text(screen), { k: 'in', id: 'abc', can: 'vp9' });
assert.deepEqual(await text(phone), { k: 'on' });
assert.deepEqual(await text(guest), { k: 'screen', on: true });
const piece = (kind, last, n) => Uint8Array.of(kind, last, 0, 2, 0, 2, 0, 0, 0, n, 0, 0, 0, 4, n, n);
screen.send(piece(3, 0, 1));
assert.equal((await phone.next()).byteLength, 16);
send(phone, { k: 'ack', n: 1 });
assert.deepEqual(await text(screen), { k: 'ack', id: 'abc', n: 1 });
const slow = fetch(`${base}/screen?room=${room}&id=x1&n=0`); // without sockets: waits until the picture is whole
assert.deepEqual(await text(screen), { k: 'poll', id: 'x1', n: 0 });
screen.send(piece(3, 1, 1));
assert.deepEqual([...new Uint8Array(await (await slow).arrayBuffer())], [3, 1, 0, 2, 0, 2, 0, 0, 0, 1, 0, 0, 0, 4, 1, 1, 1, 1]);
assert.equal((await phone.next()).byteLength, 16);
screen.close();
assert.deepEqual(await text(phone), { k: 'off' });
assert.deepEqual(await text(guest), { k: 'screen', on: false });
phone.close();
host.close();
await new Promise((r) => setTimeout(r, 500));
assert.deepEqual(guest.hosts, [true, false], 'the phone hears that the teacher window is gone');
guest.close();
// the live call: a ring on every phone, one answers, sound both ways and to nobody else
{
  const until = async (ws, k) => { for (;;) { const m = await ws.next(); if (typeof m === 'string' && JSON.parse(m).k === k) return JSON.parse(m); } };
  const k = '&key=' + encodeURIComponent(key);
  await assert.rejects(open('&key=wrong', '/call'));
  await assert.rejects(open('', '/call'), 'a phone must say who it is');
  const phone = await open('&id=aaaa');
  const ringer = await open(k, '/call');
  assert.equal((await until(ringer, 'off')).k, 'off');
  assert.deepEqual(await until(phone, 'ring'), { k: 'ring', on: true, id: '' });
  assert.deepEqual((await (await fetch(`${base}/state?room=${room}`)).json()).ring, { k: 'ring', on: true, id: '' });
  const callee = await open('&id=aaaa', '/call');
  await until(ringer, 'in'), await until(callee, 'on');
  assert.equal((await until(phone, 'ring')).id, 'aaaa');
  ringer.send(Uint8Array.of(1, 2)), callee.send(Uint8Array.of(3));
  assert.deepEqual([...new Uint8Array(await callee.next())], [1, 2]);
  assert.deepEqual([...new Uint8Array(await ringer.next())], [3]);
  ringer.send(new Uint8Array(7000)), send(ringer, { k: 'state', s: 1 }), send(ringer, { k: 'mute', on: true });
  assert.equal(JSON.parse(await callee.next()).k, 'mute', 'nothing big and nothing strange');
  const again = await open('&id=aaaa', '/call'); // the phone was away for a moment
  await until(ringer, 'in'), await until(again, 'on');
  await new Promise((r) => setTimeout(r, 200));
  assert.equal((await (await fetch(`${base}/state?room=${room}`)).json()).ring.id, 'aaaa', 'the old line closing changes nothing');
  ringer.close();
  await until(again, 'off');
  assert.equal((await (await fetch(`${base}/state?room=${room}`)).json()).ring.on, false);
  again.close(), phone.close();
}
console.log('RESULT=OK relay');
process.exit(0);
