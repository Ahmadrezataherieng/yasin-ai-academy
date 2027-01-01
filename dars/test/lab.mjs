// The studios with real hands: every task of every studio is solved by pressing, on a phone and on a laptop.
//   npm run build && node test/lab.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('../index.html', import.meta.url).href;
const browser = await chromium.launch();

async function play(name, options) {
  const context = await browser.newContext(options);
  const errors = [];
  const studio = async (id) => {
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => !/^(file|data|blob):/.test(r.url()) && errors.push(`asks the net: ${r.url()}`));
    await page.goto(`${url}#lab=${id}`);
    await page.waitForSelector('nav .dots button');
    const tool = (text) => page.locator('.tools button', { hasText: text }).first().click();
    const next = () => page.click('nav [data-go="1"]');
    const answer = () => page.textContent('.answer');
    const good = async (i, ms = 20000) => {
      await page.waitForFunction((i) => document.querySelector(`.dots [data-at="${i}"]`).classList.contains('star'), i, { timeout: ms }).catch(async () => assert.fail(`${name} ${id} ${i}: ${await answer()}`));
      const over = await page.evaluate(() => [...document.querySelectorAll('.lab, .lab section')].some((x) => x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2));
      assert.ok(!over, `${name} ${id} ${i}: too much for one screen`);
      const small = await page.evaluate(() => [...document.querySelectorAll('.lab button:not(.dots *)')].filter((b) => b.offsetHeight && (b.offsetHeight < 43 || b.offsetWidth < 43)).length);
      assert.equal(small, 0, `${name} ${id} ${i}: small buttons`);
    };
    return { page, tool, next, answer, good };
  };

  const doGates = async () => {
    const { page, tool, next, good } = await studio('gates');
    const key = (i) => page.click(`[data-in="${i}"]`);
    for (const i of [0, 1, 2, 3]) {
      await key(0);
      if (i !== 2) await key(1), await key(0);
      await good(i);
      await next();
    }
    await key(0), await key(1), await key(0);
    for (const g of ['AND', 'OR', 'XOR', 'NAND']) await page.locator('.tools button', { hasText: new RegExp(`^${g}$`) }).click();
    await good(4);
    await next();
    await key(0), await key(1), await good(5), await next();
    await page.focus('[data-gate="g"]');
    await page.keyboard.press('Enter'); // AND -> OR, by keyboard
    for (let i = 0; i < 3; i++) await page.click('[data-gate="h"]'); // OR -> AND
    await good(6);
    await next(); // back to the shelf without loading the page again
    await page.waitForSelector('.shelf [data-studio="gates"]');
    assert.match(await page.textContent('[data-studio="gates"] i'), /۷ از ۷/);
  };
  const doCpu = async () => {
    const { page, tool, next, answer, good } = await studio('cpu');
    for (let i = 0; i < 12; i++) await tool('یه قدم');
    await good(0), await next();
    await page.click('[data-box="6"]');
    for (let i = 0; i < 5; i++) await page.locator('.tools button', { hasText: /^\+۱$/ }).click();
    await tool('آماده‌ست'), await tool('خودش بره'), await good(1), await next();
    await tool('خودش بره');
    await page.waitForFunction(() => document.querySelector('.answer').dataset.kind === 'bad');
    await page.click('[data-box="2"]'), await tool('خونه +'), await tool('آماده‌ست'), await tool('خودش بره'), await good(2), await next();
    await tool('خودش بره'), await good(3), await tool('وایسا'), await next();
    for (const [box, what, times] of [[0, 'بیار از', 6], [1, 'جمع کن با', 6], [2, 'بذار توی', 9]]) {
      await page.click(`[data-box="${box}"]`), await tool(what);
      for (let i = 0; i < times; i++) await tool('خونه +');
    }
    await tool('آماده‌ست'), await tool('خودش بره'), await good(4);
    assert.match(await answer(), /پردازنده/);
  };
  const doNet = async () => {
    const { page, tool, next, good } = await studio('net');
    const knob = (i, v) => page.locator('.knob input').nth(i).evaluate((el, v) => ((el.value = v), el.dispatchEvent(new Event('input', { bubbles: true }))), v);
    await knob(0, 3), await knob(1, -3), await good(0), await next();
    await tool('یاد بگیر'), await good(1), await next();
    await tool('یاد بگیر'), await good(2), await next();
    for (let i = 0; i < 4; i++) await tool('سلول +');
    await tool('یاد بگیر'), await good(3, 30000), await next();
    const box = await page.locator('.view canvas').boundingBox();
    const wide = box.width > box.height * 1.1;
    const s = wide ? Math.min(box.height - 190, box.width * 0.52) : Math.min(box.width * 0.58, box.height - 118);
    const spot = (x, y) => page.mouse.click(box.x + (wide ? 44 : 30) + x * s, box.y + 14 + y * s);
    for (const [x, y] of [[0.2, 0.2], [0.3, 0.35], [0.15, 0.5], [0.3, 0.7]]) await spot(x, y);
    await tool('دوست ندارم');
    for (const [x, y] of [[0.8, 0.2], [0.7, 0.45], [0.85, 0.6], [0.7, 0.8]]) await spot(x, y);
    await tool('یاد بگیر'), await good(4);
  };
  const doMaze = async () => {
    const { page, tool, next, answer, good } = await studio('maze');
    const idle = () => page.waitForFunction(() => !document.querySelector('.tools').textContent.includes('وایسا'), null, { timeout: 30000 });
    const train = async () => (await tool('۵۰ دور'), await idle());
    const send = async () => (await tool('بفرستش'), await idle());
    const star = (i) => page.evaluate((i) => document.querySelector(`.dots [data-at="${i}"]`).classList.contains('star'), i);
    const press = (i) => page.evaluate((i) => {
      const c = document.querySelector('.view canvas');
      const r = c.getBoundingClientRect();
      const [W, H, N] = [r.width, r.height, 7];
      const wide = W > H * 1.25;
      const size = Math.floor((wide ? Math.min(H - 24, W - 230) : Math.min(W - 20, H - 74)) / N);
      const [x, y] = [wide ? 14 : (W - size * N) / 2, wide ? (H - size * N) / 2 : 8];
      c.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + x + ((i % N) + 0.5) * size, clientY: r.top + y + (Math.floor(i / N) + 0.5) * size }));
    }, i);
    const learn = async (i) => {
      for (let k = 0; k < 6 && !(await star(i)); k++) await train(), await send();
      await good(i, 100);
      await next();
    };
    await send();
    await good(0, 100), await next();
    await learn(1);
    // a wall on his way that leaves another way open
    for (const i of [16, 17, 18, 11, 23, 22]) {
      await press(i);
      if (/بسته شد/.test(await answer())) break;
      await press(i);
    }
    assert.match(await answer(), /بسته شد/);
    await learn(2), await learn(3);
    await train(), await send();
    await tool('کنجکاوی زیاد');
    await learn(4);
    for (const i of [1, 8, 15, 22, 29, 10, 17, 24, 31, 38]) await press(i);
    for (let k = 0; k < 6 && !(await star(5)); k++) await train(), await send();
    await good(5, 100);
    await page.reload(); // his own maze is still there
    await page.waitForFunction(() => window.dars?.lab);
    assert.equal(await page.evaluate(() => [...window.dars.lab.work.walker.map].filter((c) => c === '#').length), 10);
  };
  await Promise.all([doGates, doCpu, doNet, doMaze].map(async (f) => (await f(), console.log('ok', name, f.name))));
  assert.deepEqual(errors, []);
  await context.close();
}
await Promise.all([
  play('phone', { viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true }),
  play('laptop', { viewport: { width: 1366, height: 700 } }),
]).finally(() => browser.close());
console.log('ALL OK');
