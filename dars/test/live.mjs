// The live call, over good, weak, broken and filtered lines, with a made-up microphone.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/live.mjs [folder for pictures]
//   ONLY=good (60 s) | ONLY=weak (80 s)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { connect, createServer as tcp } from 'node:net';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const pages = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${pages.address().port}/`;
const RELAY = new URL(process.env.RELAY ?? 'http://127.0.0.1:8787');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Four seconds of a voice with overtones, 48 kHz.
const R = 48000, N = R * 4;
const wav = Buffer.alloc(44 + N * 2);
wav.write('RIFF', 0), wav.writeUInt32LE(36 + N * 2, 4), wav.write('WAVEfmt ', 8), wav.writeUInt32LE(16, 16), wav.writeUInt16LE(1, 20), wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(R, 24), wav.writeUInt32LE(R * 2, 28), wav.writeUInt16LE(2, 32), wav.writeUInt16LE(16, 34), wav.write('data', 36), wav.writeUInt32LE(N * 2, 40);
for (let i = 0, ph = 0; i < N; i++) {
  const t = i / R;
  ph += (2 * Math.PI * (140 + 25 * Math.sin(t * 5))) / R;
  let x = 0;
  for (let h = 1; h < 62; h++) x += Math.sin(ph * h) / h ** 0.9;
  wav.writeInt16LE(Math.round(Math.max(0, Math.sin(t * 2 * Math.PI * 2.5)) * x * 5000), 44 + i * 2);
}
const file = `/tmp/live-${process.pid}.wav`;
await writeFile(file, wav);

// The way to Iran: so many bytes a second each way, a delay, may refuse sockets, may be cut.
const way = { rate: Infinity, lag: 0, noSockets: false, cut: false };
const all = new Set();
const line = tcp((near) => {
  if (way.cut) return near.destroy();
  const far = connect(+RELAY.port, RELAY.hostname);
  all.add(near);
  near.on('error', () => far.destroy()), far.on('error', () => near.destroy());
  near.on('close', () => (all.delete(near), far.destroy())), far.on('close', () => setTimeout(() => near.destroy(), way.lag + 50));
  const pipe = (from, to) => {
    let at = 0;
    from.on('data', (d) => {
      if (from === near && way.noSockets && /upgrade: websocket/i.test(d.toString('latin1'))) return near.destroy();
      at = Math.max(at, Date.now()) + (d.length / way.rate) * 1000;
      setTimeout(() => to.destroyed || to.write(d), at - Date.now() + way.lag);
    });
  };
  pipe(near, far), pipe(far, near);
}).listen(0);
const cut = () => { for (const s of all) s.destroy(); };

const args = ['--disable-3d-apis', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${file}`, '--autoplay-policy=no-user-gesture-required'];
const browser = await chromium.launch({ args });
const errors = [];
const watch = (p, name) => (p.on('pageerror', (e) => errors.push(`${name} ${e.message}`)), p.setDefaultTimeout(20000));
const noDirect = () => (window.DARS_NO_DIRECT = true);
const laptop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
await laptop.addInitScript(() => { window.DARS_AI = '/no-ai'; window.DARS_NO_DIRECT = true; });
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
await teacher.goto(`${base}#teacher&relay=${RELAY.origin}`);
await teacher.waitForFunction(() => window.dars?.hub.link && window.dars.hub.line.ws.readyState === 1 && document.querySelector('.ring-him'));
const room = (await teacher.evaluate(() => window.dars.hub.link)).match(/y=([0-9a-f]{16})/)[1];
async function newPhone(init, view = { width: 360, height: 640 }) {
  const context = await browser.newContext({ viewport: view, hasTouch: true, isMobile: true });
  if (init) await context.addInitScript(init);
  const p = await context.newPage();
  watch(p, 'phone');
  await p.goto(`${base}#y=${room}&relay=http://127.0.0.1:${line.address().port}`);
  await p.click('.door button');
  await p.waitForFunction(() => window.dars?.show?.state);
  return p;
}
const picture = async (p, name) => out && p.screenshot({ path: `${out}/${name}.png` });
const says = (p, text, timeout = 20000) => p.waitForFunction((t) => { const e = document.querySelector('.live-call p'); return !e.hidden && e.textContent.includes(t); }, text, { timeout });
const state = (p) => p.evaluate(() => document.querySelector('.live-call').state());
const is = (p, s, timeout = 20000) => p.waitForFunction((x) => document.querySelector('.live-call').state()?.state === x, s, { timeout });
const ring = (p) => p.click('.ring-him');
const yes = (p) => p.click('[data-yes]');
/** What really comes out of the loudspeaker of the page in `ms`: how loud, how much is missing. */
const hear = (p, ms) => p.evaluate(async (time) => {
  const { sound } = document.querySelector('.live-call').self.call;
  const a = sound.ctx.createAnalyser();
  a.fftSize = 32768;
  sound.gain.connect(a);
  const d = new Float32Array(a.fftSize);
  let dead = 0, n = 0, peak = 0;
  for (const end = performance.now() + time; performance.now() < end; n++) {
    await new Promise((r) => setTimeout(r, 680)); // as long as the piece
    a.getFloatTimeDomainData(d);
    let top = 0;
    for (const x of d) top = Math.max(top, Math.abs(x));
    if (top < 0.01) dead++;
    peak = Math.max(peak, top);
  }
  const f = new Float32Array(a.frequencyBinCount);
  a.getFloatFrequencyData(f);
  const band = (lo, hi) => { const w = sound.ctx.sampleRate / a.fftSize; const s = f.slice(Math.floor(lo / w), Math.floor(hi / w)); return Math.max(...s); };
  sound.gain.disconnect(a);
  return { dead, n, peak, high: band(5000, 7000), low: band(200, 1000) };
}, ms);

if (process.env.ONLY !== 'weak') {
  const phone = await newPhone(noDirect);
  await picture(teacher, '1-teacher');
  // 1. it rings, nobody answers yet; «not now»
  await ring(teacher);
  await says(teacher, 'داره زنگ می‌خوره');
  await phone.waitForSelector('.ring-card:not([hidden])');
  await wait(300);
  await picture(teacher, '2-teacher-rings'), await picture(phone, '2-phone-rings');
  await phone.click('[data-no]');
  await says(teacher, 'یاسین گفت الان نه');
  assert.equal(await state(teacher), null);
  // 2. the call: both speak at once and both hear
  await ring(teacher);
  await yes(phone);
  await is(phone, 'on'), await is(teacher, 'on');
  await wait(3000);
  await picture(teacher, '3-teacher-on'), await picture(phone, '3-phone-on');
  const [a, b] = await Promise.all([hear(teacher, 5000), hear(phone, 5000)]);
  console.log('teacher hears', a, '\nphone hears', b, '\n', await state(teacher), await state(phone));
  for (const x of [a, b]) assert.ok(x.peak > 0.05 && x.dead === 0 && x.high > x.low - 35, JSON.stringify(x));
  for (const p of [teacher, phone]) { const s = await state(p); assert.ok(s.depth < 350 && s.gaps < 3 && !s.direct, JSON.stringify(s)); }
  assert.equal(await phone.isVisible('.talk .speak'), false, 'two things cannot hold the microphone');
  // 3. the microphone off: silence over there, and he knows why
  await phone.click('[data-mute]');
  await says(teacher, 'یاسین میکروفونش رو بسته');
  await wait(1200);
  assert.ok((await hear(teacher, 1400)).peak < 0.01);
  await phone.click('[data-mute]');
  await wait(1200);
  assert.ok((await hear(teacher, 1400)).peak > 0.05);
  // 4. Enter stays the green button, the lesson goes on meanwhile
  const at = await teacher.evaluate(() => JSON.stringify([window.dars.hub.state.lesson, window.dars.hub.state.s]));
  await teacher.keyboard.press('Enter');
  assert.notEqual(await teacher.evaluate(() => JSON.stringify([window.dars.hub.state.lesson, window.dars.hub.state.s])), at);
  assert.equal((await state(teacher)).state, 'on');
  // 5. a second phone stays quiet; Yasin loads his page again: it rings again and goes on
  const second = await newPhone(noDirect);
  await wait(800);
  assert.equal(await second.isVisible('.ring-card'), false);
  await second.context().close();
  await phone.reload();
  await phone.waitForSelector('.door button, .ring-card:not([hidden])');
  if (await phone.isVisible('.door button')) await phone.click('.door button');
  await yes(phone);
  await is(phone, 'on');
  await wait(2500);
  assert.ok((await hear(phone, 1400)).peak > 0.05);
  assert.ok((await hear(teacher, 1400)).peak > 0.05);
  // 6. he hangs up, Yasin hangs up
  await phone.click('[data-down]');
  await says(teacher, 'یاسین قطع کرد');
  await wait(500);
  assert.equal(await phone.isVisible('.ring-card'), false);
  assert.equal(await phone.isVisible('.talk .speak'), true);
  await ring(teacher), await yes(phone), await is(teacher, 'on');
  await teacher.click('[data-down]');
  await says(phone, 'تماس تموم شد');
  assert.equal(await phone.evaluate(() => document.querySelector('.live-call').state()), null);
  await phone.context().close();
  console.log('ok good line');
  // 7. a phone that cannot, a phone that may not
  const old = await newPhone(() => { delete window.AudioEncoder; });
  await ring(teacher);
  await says(teacher, 'تماسِ زنده بلد نیست'), await says(old, 'حرف بزن');
  await picture(old, '4-phone-old');
  await old.context().close();
  const shut = await newPhone(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error(), { name: 'NotAllowedError' })); });
  await ring(teacher), await yes(shut);
  await says(shut, 'اجازه‌ی میکروفون بسته‌ست'), await says(teacher, 'میکروفونش باز نشد');
  await shut.context().close();
  // 8. the direct way takes over by itself, and the relay when it breaks
  await laptop.addInitScript(() => (window.DARS_NO_DIRECT = false));
  await teacher.evaluate(() => (window.DARS_NO_DIRECT = false));
  const near = await newPhone(null, { width: 740, height: 360 });
  await ring(teacher);
  await near.waitForSelector('.ring-card:not([hidden])');
  await picture(near, '5-phone-wide');
  await yes(near);
  const direct = (p, on) => p.waitForFunction((x) => { const s = document.querySelector('.live-call').state(); return s && s.direct === x && s.otherDirect === x; }, on, { timeout: 25000 });
  await direct(teacher, true), await direct(near, true);
  console.log('direct after', await near.evaluate(() => Date.now() - document.querySelector('.live-call').self.call.since), 'ms');
  const quiet = (await state(near)).heard;
  await wait(1500);
  assert.ok((await state(near)).heard - quiet < 5, 'the relay rests');
  await near.evaluate(() => document.querySelector('.live-call').self.call.direct.pc.close());
  await direct(teacher, false);
  await wait(3500);
  assert.ok((await hear(teacher, 2000)).peak > 0.05, 'back over the relay');
  assert.equal((await state(teacher)).state, 'on');
  await teacher.click('[data-down]');
  await near.context().close();
  console.log('ok direct');
}

if (process.env.ONLY !== 'good') {
  await teacher.evaluate(() => (window.DARS_NO_DIRECT = true));
  // 9. a weak line, 9 kB/s and a quarter of a second, and the lesson beside it
  Object.assign(way, { rate: 9000, lag: 250 });
  const far = await newPhone(noDirect);
  await ring(teacher), await yes(far);
  await is(far, 'on'), await is(teacher, 'on');
  await wait(12000);
  const s = [await state(teacher), await state(far)];
  console.log('weak', s);
  const [a, b] = await Promise.all([hear(teacher, 7000), hear(far, 7000)]);
  console.log(a, b);
  for (const x of [a, b]) assert.ok(x.peak > 0.05 && x.dead <= 1, JSON.stringify(x));
  for (const x of s) assert.ok(x.rtt < 1700 && x.depth < 1300, JSON.stringify(x));
  // 10. cut for five seconds: it says so and comes back, without the old sound
  way.cut = true, cut();
  await is(teacher, 'gap'), await is(far, 'gap');
  await says(teacher, 'خط قطع شد');
  await picture(far, '6-phone-gap');
  await wait(2000);
  way.cut = false;
  await is(teacher, 'on'), await is(far, 'on');
  await wait(5000);
  for (const p of [teacher, far]) { assert.ok((await hear(p, 2800)).peak > 0.05); assert.ok((await state(p)).depth < 1300); }
  await teacher.click('[data-down]');
  await says(far, 'تماس تموم شد');
  await far.context().close();
  console.log('ok weak');
  // 11. no live lines at all
  Object.assign(way, { rate: 40000, lag: 150, noSockets: true });
  const plain = await newPhone(noDirect);
  await ring(teacher);
  await says(teacher, 'خطِ زنده رو بسته'), await says(plain, 'حرف بزن');
  await plain.context().close();
  console.log('ok filtered');
}
assert.deepEqual(errors, []);
console.log('RESULT=OK live');
await browser.close();
pages.close(), line.close();
process.exit(0);
