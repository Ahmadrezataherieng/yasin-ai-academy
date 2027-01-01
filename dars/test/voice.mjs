// Push to talk both ways, over good, weak, broken and filtered lines, with a made-up microphone.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/voice.mjs [folder for pictures]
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

// A voice: syllables of a 140 Hz throat with overtones up to 9 kHz, 4 seconds, 48 kHz.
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
const file = `/tmp/voice-${process.pid}.wav`;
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
      if (at - Date.now() > 300) from.pause(), setTimeout(() => from.resume(), at - Date.now() - 200);
      setTimeout(() => to.destroyed || to.write(d), at - Date.now() + way.lag);
    });
  };
  pipe(near, far), pipe(far, near);
}).listen(0);
const cut = () => { for (const s of all) s.destroy(); };

const args = ['--disable-3d-apis', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${file}`];
const browser = await chromium.launch({ args });
const errors = [];
const laptop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
await laptop.addInitScript(() => (window.DARS_AI = '/no-ai'));
const teacher = await laptop.newPage();
teacher.on('pageerror', (e) => errors.push(`teacher ${e.message}`));
await teacher.goto(`${base}#teacher&relay=${RELAY.origin}`);
await teacher.waitForFunction(() => window.dars?.hub.link && window.dars.hub.line.ws.readyState === 1 && document.querySelector('.talk'));
const room = (await teacher.evaluate(() => window.dars.hub.link)).match(/y=([0-9a-f]{16})/)[1];
async function newPhone(init, view = { width: 360, height: 640 }) {
  const context = await browser.newContext({ viewport: view, hasTouch: true, isMobile: true });
  if (init) await context.addInitScript(init);
  const p = await context.newPage();
  p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => errors.push(`phone ${e.message}`));
  await p.goto(`${base}#y=${room}&relay=http://127.0.0.1:${line.address().port}`);
  await p.click('.door button');
  await p.waitForFunction(() => window.dars?.show?.state);
  return p;
}
const picture = async (p, name) => out && p.screenshot({ path: `${out}/${name}.png` });
const says = (p, text, timeout = 30000) => p.waitForFunction((t) => { const e = document.querySelector('.talk p'); return !e.hidden && e.textContent.includes(t); }, text, { timeout });
const state = (p) => p.evaluate(() => { const s = document.querySelector('.talk').state(); return { ...s, sender: s.sender && { size: s.sender.size, at: s.sender.at, mark: s.sender.mark, late: s.sender.late }, mic: !!s.mic, last: s.last?.id, d: s.last?.sound.duration }; });
const press = (p) => p.click('.talk .speak');
async function speak(p, ms, name) {
  await press(p);
  await says(p, 'دارم ضبط می‌کنم');
  await wait(ms);
  if (name) await picture(p, name);
  await press(p);
}
/** What arrived: loudness, and how much of it is in the high tones that make a voice clear. */
const sound = (p) => p.evaluate(() => {
  const s = document.querySelector('.talk').state().last.sound;
  const d = s.getChannelData(0);
  const power = (f) => { // over loud windows only
    let sum = 0;
    for (let at = 24000; at + 2048 < d.length; at += 4096) {
      let a = 0, b = 0;
      for (let i = 0; i < 2048; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 2048), q = (2 * Math.PI * f * i) / s.sampleRate; a += d[at + i] * w * Math.cos(q); b += d[at + i] * w * Math.sin(q); }
      sum += a * a + b * b;
    }
    return sum;
  };
  const band = (lo, hi) => { let sum = 0, n = 0; for (let f = lo; f < hi; f += 47) (sum += power(f)), n++; return 10 * Math.log10(sum / n); };
  let peak = 0;
  for (const x of d) peak = Math.max(peak, Math.abs(x));
  return { peak, d: s.duration, low: band(300, 1000), mid: band(3000, 4000), high: band(7000, 8000), none: band(15000, 17000) };
});

const phone = await newPhone();
if (process.env.ONLY !== 'weak') {
  // 1. he speaks, Yasin hears
  await picture(phone, '1-phone');
  await picture(teacher, '1-teacher');
  await speak(teacher, 4500, '2-teacher-speaks');
  const t0 = Date.now();
  await says(phone, 'داره پخش می‌شه');
  console.log('heard', Date.now() - t0, 'ms after «send»');
  await picture(phone, '3-phone-hears');
  await says(teacher, 'داره برای یاسین پخش می‌شه');
  await picture(teacher, '4-teacher-played');
  const s = await sound(phone);
  console.log(s);
  assert.ok(s.d > 4.4 && s.d < 6.5, `all of it: ${s.d}`);
  assert.ok(s.peak > 0.02);
  assert.ok(s.high > s.none + 12, 'the high tones are there');
  await says(teacher, 'یاسین شنید');
  // 2. Yasin speaks, he hears; then once more from the button
  await speak(phone, 2500, '5-phone-speaks');
  await says(teacher, 'صدای یاسین داره پخش می‌شه');
  await picture(teacher, '6-teacher-hears');
  await says(phone, 'احمدرضا شنید');
  await picture(phone, '7-phone-heard');
  await teacher.click('.talk .again');
  await says(teacher, 'داره پخش می‌شه');
  // 3. he speaks while something plays: silence first, and the rest comes again afterwards
  await press(teacher);
  await says(teacher, 'دارم ضبط می‌کنم');
  assert.equal((await state(teacher)).playing, false);
  assert.equal((await state(teacher)).queue, 1);
  const before = (await state(phone)).last;
  await teacher.click('.talk .drop'); // and does not send it
  await says(teacher, 'داره پخش می‌شه');
  await wait(3500);
  assert.equal((await state(phone)).last, before, 'what was thrown away is not heard');
  assert.equal((await state(phone)).coming, 0);
  // 4. both at once: nothing plays into an open microphone
  await press(phone), await press(teacher);
  await says(phone, 'دارم ضبط می‌کنم'), await says(teacher, 'دارم ضبط می‌کنم');
  await wait(1500);
  await press(teacher);
  await wait(2500);
  assert.equal((await state(phone)).playing, false);
  await press(phone);
  await says(phone, 'صدای احمدرضا داره پخش می‌شه');
  await says(teacher, 'صدای یاسین داره پخش می‌شه');
  await wait(3500);
  // 5. Enter stays the green button
  const at = await teacher.evaluate(() => JSON.stringify([window.dars.hub.state.lesson, window.dars.hub.state.s]));
  await teacher.keyboard.press('Enter');
  assert.notEqual(await teacher.evaluate(() => JSON.stringify([window.dars.hub.state.lesson, window.dars.hub.state.s])), at);
  assert.equal((await state(teacher)).mic, false);
  // 6. a phone that is asleep: the voice waits for it
  const later = await newPhone();
  await later.context().close();
  console.log('ok good line');

  // 7. microphone refused, and one that gives only silence
  const shut = await newPhone(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error(), { name: 'NotAllowedError' })); });
  await press(shut);
  await says(shut, 'اجازه‌ی میکروفون بسته‌ست');
  await picture(shut, '8-phone-refused');
  await shut.context().close();
  const mute = await newPhone(() => { navigator.mediaDevices.getUserMedia = async () => { const c = new AudioContext(); return c.createMediaStreamDestination().stream; }; });
  await press(mute);
  await says(mute, 'هیچ صدایی نمیاد');
  await press(mute);
  await says(mute, 'هیچ صدایی ضبط نشد');
  await mute.context().close();
  // 8. ears that nobody has opened yet: a big button, and he knows it
  const deaf = await newPhone(() => {
    let on = false;
    const real = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'state').get;
    Object.defineProperty(AudioContext.prototype, 'state', { get() { return on ? real.call(this) : 'suspended'; } });
    window.openEars = () => (on = true);
  });
  await phone.context().close();
  await speak(teacher, 1500);
  await says(deaf, 'برات حرف زده');
  await picture(deaf, '9-phone-tap');
  await says(teacher, 'باید یه بار بزنه');
  await deaf.evaluate(() => window.openEars());
  await deaf.tap('.talk [data-do]');
  await says(deaf, 'داره پخش می‌شه');
  await deaf.context().close();
  console.log('ok hints');
}

if (process.env.ONLY !== 'good') {
  await phone.context().close();
  // 9. a weak line, 20 kB/s and a quarter of a second, cut in the middle of the voice
  Object.assign(way, { rate: 20000, lag: 250 });
  const far = await newPhone();
  await press(teacher);
  await says(teacher, 'دارم ضبط می‌کنم');
  await wait(3000);
  way.cut = true, cut();
  await wait(2500);
  way.cut = false;
  await wait(1500);
  let t = Date.now();
  await press(teacher);
  await says(far, 'داره پخش می‌شه', 60000);
  console.log('weak and cut: heard after', Date.now() - t, 'ms');
  assert.ok((await state(far)).d > 6.8, 'nothing is missing');
  await wait(8000);
  // the other way, cut as well
  await press(far);
  await says(far, 'دارم ضبط می‌کنم');
  await wait(2000);
  way.cut = true, cut();
  await wait(2000);
  way.cut = false;
  await press(far);
  t = Date.now();
  await says(teacher, 'صدای یاسین داره پخش می‌شه', 60000);
  console.log('back: heard after', Date.now() - t, 'ms');
  assert.ok((await state(teacher)).d > 3.8);
  await says(far, 'احمدرضا شنید', 30000);
  await far.context().close();
  // 10. no live lines at all
  Object.assign(way, { rate: 40000, lag: 150, noSockets: true });
  const plain = await newPhone();
  await speak(teacher, 2500);
  t = Date.now();
  await says(plain, 'داره پخش می‌شه', 40000);
  console.log('filtered: heard after', Date.now() - t, 'ms');
  await says(teacher, 'یاسین شنید');
  await speak(plain, 2500);
  await says(teacher, 'صدای یاسین داره پخش می‌شه', 40000);
  await says(plain, 'احمدرضا شنید');
  await plain.context().close();
  // 11. he speaks to nobody, then the phone comes
  await speak(teacher, 1500);
  await says(teacher, 'الان وصل نیست');
  const late = await newPhone();
  await says(late, 'داره پخش می‌شه');
  await late.context().close();
  console.log('ok bad lines');
}
assert.deepEqual(errors, []);
console.log('RESULT=OK voice');
await browser.close();
pages.close(), line.close();
process.exit(0);
