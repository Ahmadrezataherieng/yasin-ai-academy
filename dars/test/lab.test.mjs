import { test } from 'node:test';
import assert from 'node:assert/strict';
import { table, solve, boot, step } from '../src/lab/logic.js';
import { Net, Walker, reachable, N } from '../src/lab/mind.js';
import { MAZES } from '../src/lab/maze.js';
import { RECIPES } from '../src/lab/net.js';
import { gates } from '../src/lab/gates.js';
import { cpu } from '../src/lab/cpu.js';

const dice = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const run = (ram, max = 300) => {
  let c = boot(ram);
  while (c.phase !== 'halt' && c.steps < max) c = step(c);
  return c;
};

test('gates: every table, and the two gates that add', () => {
  const out = (i) => table(gates.tasks[i].circuit).map((r) => r.out[0]).join('');
  assert.deepEqual([0, 1, 2, 3].map(out), ['0001', '0111', '10', '0110']);
  for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    const v = solve(gates.tasks[5].circuit, [a, b]);
    assert.equal(2 * v.c + v.s, a + b);
  }
});

test('processor: three separate things per instruction, and every task can be solved', () => {
  const [sum, own, bug, loop, free] = cpu.tasks;
  let c = boot(sum.ram);
  assert.deepEqual([1, 2, 3].map(() => (c = step(c)).phase), ['decode', 'do', 'fetch']);
  assert.ok(sum.ok(run(sum.ram)));
  const change = (ram, at) => Object.assign([...ram], at);
  assert.ok(own.ok(run(change(own.ram, { 6: 7, 7: 5 }))) && !own.ok(run(own.ram)));
  assert.ok(!bug.ok(run(bug.ram)) && bug.ok(run(change(bug.ram, { 2: ['ADD', 8] }))));
  assert.ok(loop.ok(run(loop.ram, 120)));
  assert.ok(free.ok(run(change(free.ram, { 0: ['LOAD', 6], 1: ['ADD', 6], 2: ['STORE', 9] }))));
  assert.equal(run([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]).trouble, 'number');
  assert.equal(run([['ADD', 1], ['HALT', 0]]).trouble, 'order');
  assert.equal(run(Array(10).fill(['STORE', 9]).slice(0, 9).concat([0])).trouble, 'number');
});

test('network: the slopes of backpropagation are the real slopes', () => {
  for (const hidden of [0, 3]) {
    const net = new Net(hidden, dice(5));
    const { dw, dv } = net.slope(RECIPES.tea);
    const check = (row, i, want) => {
      const old = row[i];
      row[i] = old + 1e-5;
      const up = net.slope(RECIPES.tea).loss;
      row[i] = old - 1e-5;
      const down = net.slope(RECIPES.tea).loss;
      row[i] = old;
      assert.ok(Math.abs((up - down) / 2e-5 - want) < 1e-6);
    };
    net.w.forEach((r, i) => r.forEach((_, k) => check(r, k, dw[i][k])));
    net.v.forEach((_, i) => check(net.v, i, dv[i]));
  }
});

test('network: lemonade needs one cell, tea cannot be done by one, but by a few', () => {
  const after = (points, hidden, seed) => {
    const net = new Net(hidden, dice(seed));
    for (let i = 0; i < 900; i++) net.learn(points);
    return net.wrong(points);
  };
  for (let s = 1; s <= 10; s++) {
    assert.equal(after(RECIPES.lemonade, 0, s), 0);
    assert.ok(after(RECIPES.tea, 0, s) >= 4);
  }
  const good = Array.from({ length: 20 }, (_, s) => after(RECIPES.tea, 5, s + 1)).filter((w) => !w).length;
  assert.ok(good >= 19, `${good} of 20`);
});

test('maze: every map is whole, and the robot finds the treasure by himself', () => {
  for (const [name, map] of Object.entries(MAZES)) {
    assert.equal(map.length, N * N, name);
    assert.ok(reachable(map), name);
  }
  for (const [name, curious, rounds] of [['first', 0.3, 100], ['trap', 0.3, 100], ['greedy', 0.8, 50]]) {
    let good = 0;
    for (let s = 1; s <= 20; s++) {
      const w = new Walker(MAZES[name], dice(s));
      for (let i = 0; i < rounds; i++) w.round(curious);
      if (w.round(0, false) === 'T') good++;
    }
    assert.ok(good >= 19, `${name}: ${good} of 20`);
  }
});

test('maze: without curiosity he stays with the apple, a closed way is known', () => {
  let apple = 0;
  for (let s = 1; s <= 300; s++) {
    const w = new Walker(MAZES.greedy, dice(s));
    for (let i = 0; i < 50; i++) w.round(0);
    if (w.round(0, false) === 'a') apple++;
  }
  assert.ok(apple >= 270, `${apple} of 300`);
  assert.ok(!reachable('S#'.padEnd(7, '.') + '##'.padEnd(7, '.') + '.'.repeat(34) + 'T'));
});
