// Builds the robot that talks in three windows, with a (pretended) microphone on the phone, keeps its show as a film and opens its link.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/talk.mjs [folder for pictures]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { forPhones } from '../src/state.js';
import { write } from './write.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const relay = process.env.RELAY ?? 'http://127.0.0.1:8787';

// the voice: 0.6 s of sound, 1.1 s of quiet, again and again
const RATE = 16000;
const wav = Buffer.alloc(44 + RATE * 1.7 * 2);
wav.write('RIFF', 0), wav.writeUInt32LE(wav.length - 8, 4), wav.write('WAVEfmt ', 8), wav.writeUInt32LE(16, 16), wav.writeUInt16LE(1, 20), wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(RATE, 24), wav.writeUInt32LE(RATE * 2, 28), wav.writeUInt16LE(2, 32), wav.writeUInt16LE(16, 34), wav.write('data', 36), wav.writeUInt32LE(wav.length - 44, 40);
for (let i = 0; i < RATE * 0.6; i++) wav.writeInt16LE(Math.round(11000 * Math.sin(i / 9) * (0.6 + 0.4 * Math.sin(i / 700))), 44 + i * 2);
const voice = `${tmpdir()}/dars-voice.wav`;
await writeFile(voice, wav);

const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${voice}`, '--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const watch = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
};
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, permissions: ['microphone'] });

await laptop.addInitScript(() => (window.DARS_AI = '/no-ai')); // the real painter stays out of it
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
await teacher.goto(`${base}#teacher&relay=${relay}`);
const [show] = await Promise.all([teacher.waitForEvent('popup'), teacher.click('[data-open]')]);
watch(show, 'show');
await show.waitForFunction(() => window.dars?.show.state);
await teacher.waitForFunction(() => window.dars.hub.link && window.dars.hub.line?.ws.readyState === 1);
const link = await teacher.evaluate(() => window.dars.hub.link);
const phone = await mobile.newPage();
watch(phone, 'phone');
await phone.goto(base + '#' + link.split('#')[1]);
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show.state);

const views = { show, phone, preview: teacher.frames()[1] };
const state = (page) => page.evaluate(() => JSON.stringify(window.dars.show.state));
async function same(label) {
  const truth = async (name) => {
    const all = await teacher.evaluate(() => window.dars.hub.state);
    return JSON.stringify(name === 'phone' ? forPhones(all) : all);
  };
  for (const [name, page] of Object.entries(views)) {
    for (let i = 0, want; (await state(page)) !== (want = await truth(name)); i++) {
      assert.ok(i < 60, `${label}: ${name} shows ${await state(page)} instead of ${want} ${errors.join()}`);
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  if (out) {
    await new Promise((r) => setTimeout(r, 2200));
    await Promise.all([teacher, show, phone].map((p, i) => p.screenshot({ path: `${out}/${label}-${['teacher', 'show', 'phone'][i]}.png` })));
  }
  console.log('ok', label);
}
const press = (page, action) => page.locator(`[data-act='${JSON.stringify(action)}']`).first().dispatchEvent('click');
const has = (what, arg) => teacher.waitForFunction(what, arg, { timeout: 90000 });
const enter = () => teacher.keyboard.press('Enter');

await teacher.selectOption('.which', 'talk');
await has(() => window.dars.hub.state.lesson === 'talk' && window.dars.hub.state.turn);
for (let i = 0; i < 4; i++) await enter(); // two half sentences, then the book
await has(() => window.dars.hub.state.s === 1);
// he writes on the phone, his brother helps, the green button helps
const words = ['من', 'کلاس', 'گل زد', 'بابا', 'توی یخچال', 'و خوابید'];
for (const [i, text] of words.entries()) {
  await phone.fill('.ask input', text);
  await phone.click('.ask button');
  await has((n) => window.dars.hub.state.w.bk.length === n, i + 1);
}
await write(teacher, 'w.put', 'معلممون');
await has(() => window.dars.hub.state.w.bk.length === 7);
await teacher.evaluate(() => document.activeElement.blur());
for (let i = 8; i <= 12; i++) await enter(), await has((n) => window.dars.hub.state.w.bk.length === n, i);
assert.equal(await teacher.evaluate(() => window.dars.hub.state.w.bk[4]), 'یخچال');
await same('1-book');

// one press: all pieces, one after the other, cross from the phone to everybody
await enter();
await phone.click('.mic');
await has(() => window.dars.hub.state.w.rec >= 0);
await has(() => window.dars.hub.state.w.vo.filter(Boolean).length === 13 && window.dars.hub.state.w.rec === -1);
const lengths = await teacher.evaluate(() => window.dars.hub.state.w.vo.map(([, a, b]) => b - a));
assert.ok(lengths.every((d) => d > 0.35 && d < 1.3), `pieces: ${lengths.map((d) => d.toFixed(2))}`);
await same('2-voice');

// it speaks: everybody really has the voice
await enter();
await has(() => window.dars.hub.state.s === 3);
await enter();
await has(() => window.dars.hub.state.w.say.length === 1);
for (const page of [show, phone]) {
  await page.waitForFunction(() => window.dars.show.stage.told === 1, null, { timeout: 60000 });
  await page.waitForFunction(() => window.dars.show.state.w.vo.every((v) => window.dars.show.pictures.voice(v[0])), null, { timeout: 60000 });
}
// he takes the next piece with his finger, on the wall
const spot = await phone.evaluate(() => {
  const { stage } = window.dars.show;
  const b = stage.places().get(4);
  return stage.toScreen([(b.x / 1600 - 0.5) * 9.6, 2.05 + (0.5 - b.y / 920) * 5.52, -0.14]);
});
await phone.touchscreen.tap(spot.x, spot.y);
await has(() => window.dars.hub.state.w.say[1] === 4);
await press(teacher, { type: 'w.run' });
await has(() => window.dars.hub.state.w.say.length === 3);
await phone.waitForFunction(() => window.dars.show.stage.told === 3, null, { timeout: 60000 });
if (await teacher.evaluate(() => window.dars.hub.state.w.ok === null)) await press(phone, { type: 'w.sure', v: false }), await has(() => window.dars.hub.state.w.ok === false);
await press(phone, { type: 'w.like' });
await has(() => window.dars.hub.state.w.like.length === 1);
await same('3-talk');

// which piece does not fit? He says it on the phone, then the smarter robot
await enter();
await has(() => window.dars.hub.state.s === 4);
await phone.locator('[data-p="w.tap-1"]').tap();
await has(() => window.dars.hub.state.w.tap === 1);
await same('3-sense');

// it makes things up, then Yasin sets a trap
await enter();
await enter();
await has(() => window.dars.hub.state.w.ask);
await phone.waitForFunction(() => window.dars.show.stage.told === 3, null, { timeout: 60000 });
await press(phone, { type: 'w.trap', v: false });
await has(() => window.dars.hub.state.w.trap);
await phone.waitForFunction(() => /لو نده/.test(document.querySelector('.panel').textContent));
assert.ok(!/لو نده/.test(await show.locator('.panel').textContent()));
await press(teacher, { type: 'w.vote', v: true });
await has(() => window.dars.hub.state.w.fool === 1);
await same('4-trap');
await press(teacher, { type: 'w.end' });
await enter();
await enter();
await has(() => window.dars.hub.state.s === 6);
await same('5-gift');

// the show is kept as a film on the laptop, with sound
const [film] = await Promise.all([show.waitForEvent('download', { timeout: 120000 }), show.click('[data-save]')]);
const path = `${out ?? tmpdir()}/${film.suggestedFilename()}`;
await film.saveAs(path);
const size = (await readFile(path)).length;
assert.ok(size > 100000, `film of ${size} bytes`);
await has(() => !window.dars.hub.state.w.film);
console.log('ok film', path, size);
await same('6-after');

// another lesson and back: nothing is lost
await teacher.selectOption('.which', 'paint');
await has(() => window.dars.hub.state.lesson === 'paint' && window.dars.hub.state.turn);
await teacher.selectOption('.which', 'talk');
await has(() => window.dars.hub.state.lesson === 'talk' && window.dars.hub.state.w.vo.filter(Boolean).length === 13);

// the link: the robot without the voice; a friend gives it an own one
await teacher.selectOption('.where', '6');
await teacher.click('.do [data-radio]');
const radio = await teacher.evaluate(() => navigator.clipboard.readText());
assert.match(radio, /^https:\/\/dars\.ahmadreza\.de\/#radio=1\./);
const friend = await mobile.newPage();
watch(friend, 'friend');
await friend.goto(base + '#' + radio.split('#')[1]);
await friend.waitForFunction(() => window.dars?.hub.state.w.gift && window.dars.hub.state.w.bk[4] === 'یخچال');
await press(friend, { type: 'w.run' });
await friend.waitForFunction(() => window.dars.show.stage.told === 3, null, { timeout: 60000 });
if (out) await friend.screenshot({ path: `${out}/7-friend.png` });
await press(friend, { type: 'go', s: 2 });
await friend.click('.mic');
await friend.waitForFunction(() => window.dars.hub.state.w.vo.filter(Boolean).length === 13, null, { timeout: 90000 });
await press(friend, { type: 'go', s: 3 });
await friend.waitForFunction(() => window.dars.show.screen === 'talk');
console.log('ok link', radio.length);

assert.deepEqual(errors.filter((e) => !/no-ai|404|favicon/.test(e)), []);
await browser.close();
server.close();
console.log('RESULT=OK');
