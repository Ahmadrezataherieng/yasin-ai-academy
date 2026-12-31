// Runs against a local relay: BASE=http://127.0.0.1:8787 node relay/relay.test.mjs
import assert from 'node:assert/strict';
const base = process.env.BASE ?? 'http://127.0.0.1:8787';
const wsBase = base.replace(/^http/, 'ws');
const key = 'test-key-' + Math.random();
const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)));
const room = [...hash].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');

function open(query) {
  const ws = new WebSocket(`${wsBase}/live?room=${room}${query}`);
  const box = [];
  const waiting = [];
  ws.onmessage = (e) => (waiting.length ? waiting.shift()(e.data) : box.push(e.data));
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
host.close(); guest.close();
console.log('RESULT=OK relay');
process.exit(0);
