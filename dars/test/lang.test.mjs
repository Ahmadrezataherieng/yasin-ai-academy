import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, forPhones, screensOf, GUEST_ACTIONS, LESSONS } from '../src/state.js';
import { LANG, LANG_LESSONS, LANG_GUEST, langBeat, langControls, langNotes, langPanel, langScene } from '../src/lang/index.js';
import { cut, landing } from '../src/lang/words.js';
import { ASKS, FOOD, HEATS, draw, warm } from '../src/lang/heat.js';
import { BULBS, DEAD, first, second, stuck } from '../src/lang/bug.js';
import { MIX, PAIRS } from '../src/lang/zoo.js';
import { MOMENTS } from './lang-moments.mjs';

const open = (id) => reduce(initial(), { type: 'lesson', id });
const play = (id, actions) => actions.reduce(reduce, open(id));

test('every moment has words, a picture and a teacher\'s line', () => {
  for (const [id, moments] of Object.entries(MOMENTS)) for (const [name, actions] of Object.entries(moments)) {
    let state = open(id);
    for (const a of actions) {
      const next = reduce(state, a);
      assert.notEqual(next, state, `${id}/${name}: ${JSON.stringify(a)} does nothing`);
      state = next;
    }
    const where = `${id}/${name}`;
    const all = langPanel(state) + JSON.stringify(langBeat(state)) + langControls(state);
    assert.ok(!/undefined|NaN|\[object/.test(all), where);
    assert.ok(langBeat(state).say.length && langBeat(state).title, where);
    const { items } = langScene(state);
    assert.equal(new Set(items.map((x) => x.id)).size, items.length, `${where}: two things with one name`);
    assert.deepEqual(JSON.parse(JSON.stringify(state)), state, where);
    assert.ok(JSON.stringify(forPhones(state)).length < 3000, where);
  }
});
test('five pages with notes each, the zoo is one page', () => {
  for (const id of LANG_LESSONS) {
    assert.ok(LESSONS.includes(id));
    assert.equal(LANG[id].screens.length, id === 'zoo' ? 1 : 5);
    assert.equal(langNotes(id).length, LANG[id].screens.length);
  }
});
test('the teacher\'s «next» always does something and leads to the end', () => {
  for (const id of LANG_LESSONS) {
    let state = open(id);
    for (let i = 0; i < 80; i++) {
      const { next } = langBeat(state);
      if (!next) { // here he has to do it himself: take the answer from the moments
        if (state.s === screensOf(state).length - 1) break;
        state = reduce(state, { type: 'go', s: state.s + 1 });
        continue;
      }
      const after = reduce(state, next.action);
      assert.notEqual(after, state, `${id} ${state.s} ${next.label}`);
      state = after;
      assert.ok(i < 79, `${id} ${state.s} goes round in circles`);
    }
  }
});
test('every button of a panel does something', () => {
  for (const [id, moments] of Object.entries(MOMENTS)) for (const [name, actions] of Object.entries(moments)) {
    const state = play(id, actions);
    for (const [, json] of langPanel(state).matchAll(/aria-pressed="false"[^>]*data-act='([^']*)'|class="btn [^"]*"[^>]*data-act='([^']*)'/g)) void json;
    for (const m of langPanel(state).matchAll(/<button([^>]*)data-act='([^']*)'/g)) {
      if (m[1].includes('aria-pressed="true"')) continue;
      const a = JSON.parse(m[2].replaceAll('&quot;', '"').replaceAll('&gt;', '>').replaceAll('&lt;', '<'));
      assert.ok(GUEST_ACTIONS.has(a.type));
      assert.notEqual(reduce(state, a), state, `${id}/${name}: ${m[2]} is a dead button`);
    }
  }
});
test('strange input changes nothing and breaks nothing', () => {
  for (const id of LANG_LESSONS) for (let s = 0; s < LANG[id].screens.length; s++) for (const type of LANG_GUEST) for (const x of [undefined, null, -1, 99, 1.5, '__proto__', {}, '<b>']) {
    const state = reduce({ ...open(id) }, { type: 'go', s });
    const next = reduce(state, { type, i: x, v: x, id: x, text: x, x, y: x });
    assert.ok(!/undefined|NaN|<b>"/.test(langPanel(next)), `${id} ${s} ${type} ${String(x)}`);
    langScene(next);
  }
});
test('what he types is never read as HTML', () => {
  for (const [id, s, type] of [['words', 0, 'l.text'], ['agent', 4, 'l.goal'], ['safe', 0, 'l.text']]) {
    const state = reduce(reduce(open(id), { type: 'go', s }), { type, text: '<img src=x onerror=1>' });
    assert.ok(!langPanel(state).includes('<img'));
  }
});
test('words: pieces join to the same text, the map keeps his places', () => {
  assert.deepEqual(cut('کتابخونه'), ['کتاب', 'خونه']);
  assert.equal(cut('سلام قژقژک').join(''), 'سلامقژقژک');
  const state = play('words', [{ type: 'go', s: 2 }, { type: 'l.put', x: 90, y: 90 }, { type: 'go', s: 3 }]);
  assert.deepEqual(state.l.at.tea, [90, 90]);
  assert.ok(landing(state.l).every((x) => x >= 0 && x <= 100));
});
test('heat: cold is always the same, hot is not, chances stay chances', () => {
  const p = FOOD.map((x) => x[2]);
  for (const [, t] of HEATS) assert.ok(Math.abs(warm(p, t).reduce((a, b) => a + b) - 1) < 1e-9);
  assert.deepEqual(warm(p, 1).map((x) => x.toFixed(4)), p.map((x) => x.toFixed(4)));
  assert.ok(warm(p, 0.12)[0] > 0.99 && warm(p, 4)[3] > 0.15);
  const n = [0, 0, 0, 0];
  let seed = 7;
  for (let k = 0, i; k < 4000; k++) ([seed, i] = draw(p, seed)), n[i]++;
  n.forEach((x, i) => assert.ok(Math.abs(x / 4000 - p[i]) < 0.03, `${n}`));
  assert.ok(ASKS.every((x) => (x[2] >= 60) === x[3]));
});
test('bugs: the tea works only in order, half and half needs four questions', () => {
  assert.equal(stuck([0, 1, 2, 3, 4]), -1);
  assert.equal(stuck([1, 0, 2, 3, 4]), -1);
  assert.ok(stuck([4, 1, 0, 3, 2]) >= 0);
  for (let g = 0; g < DEAD.length; g++) {
    let state = play('bug', [{ type: 'go', s: 3 }]);
    for (let k = 0; k < g; k++) {
      while (state.l.lo !== state.l.hi) state = reduce(state, { type: 'l.bulb', i: (state.l.lo + state.l.hi) >> 1 });
      state = reduce(state, { type: 'l.more' });
    }
    while (state.l.lo !== state.l.hi) state = reduce(state, { type: 'l.bulb', i: (state.l.lo + state.l.hi) >> 1 });
    assert.equal(state.l.hi, DEAD[g]);
    assert.equal(state.l.asks, Math.log2(BULBS));
  }
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) for (let c = 0; c < 10; c++) {
    assert.equal(second(a, b, c), Math.max(a, b, c));
    assert.equal(first(a, b, c), Math.max(a, b));
  }
});
test('zoo: both sides have the same six', () => assert.deepEqual([...MIX].sort(), PAIRS.map((_, i) => i)));
