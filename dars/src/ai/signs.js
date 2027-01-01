// The six powers, and a ready sign for each of them, drawn a bit differently
// every time, for when Yasin has no hand free.
import { SIDE, seeded } from './mind.js';

export const POWERS = [
  { id: 'fire', name: 'آتیش', color: '#ff7a2f' },
  { id: 'bolt', name: 'رعد', color: '#ffe04d' },
  { id: 'ice', name: 'یخ', color: '#7fe0ff' },
  { id: 'wind', name: 'طوفان', color: '#9df0b8' },
  { id: 'light', name: 'نور', color: '#fff0b0' },
  { id: 'rock', name: 'سنگ', color: '#d8a77c' },
];

const circle = (x, y, r, n) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r]);
const SIGNS = [
  [[[0.5, 0.05], [0.95, 0.95], [0.05, 0.95], [0.5, 0.05]], [[0.5, 0.42], [0.5, 0.72]]], // a triangle with a line
  [[[0.1, 0.08], [0.9, 0.08], [0.1, 0.92], [0.9, 0.92]]], // Z
  [[[0.5, 0], [0.5, 1]], [[0.05, 0.3], [0.95, 0.7]], [[0.95, 0.3], [0.05, 0.7]]], // three crossed lines
  [[[0.02, 0.92], [0.24, 0.08], [0.5, 0.75], [0.76, 0.08], [0.98, 0.92]]], // two mountains
  [circle(0.5, 0.5, 0.46, 22), [[0.5, 0.04], [0.5, 0.96]]], // a circle cut in two
  [[[0.05, 0.95], [0.05, 0.1], [0.95, 0.1], [0.95, 0.95]], [[0.3, 0.5], [0.7, 0.5]]], // a gate
];
const HEART = [Array.from({ length: 31 }, (_, i) => {
  const t = (i / 30) * 6.2832;
  return [0.5 + (16 * Math.sin(t) ** 3) / 34, 0.46 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 34];
})];

/** Lines (0..1) become dots, two wide, shaken by `seed`. */
function ink(lines, seed) {
  const rnd = seeded(seed * 7919 + 13);
  for (let i = 0; i < 5; i++) rnd();
  const r = () => rnd() * 2 - 1;
  const [turn, size, wide, x, y, bow] = seed ? [r() * 0.2, 19 + r() * 4, 1 + r() * 0.16, r() * 2, r() * 2, r() * 0.06] : [0, 21, 1, 0, 0, 0];
  const rows = Array(SIDE).fill(0);
  const at = ([u, v]) => {
    const [a, b] = [(u - 0.5 + bow * Math.sin(v * 5)) * size * wide, (v - 0.5 + bow * Math.sin(u * 6)) * size];
    return [13 + x + a * Math.cos(turn) - b * Math.sin(turn), 13 + y + a * Math.sin(turn) + b * Math.cos(turn)];
  };
  for (const line of lines) for (let i = 1; i < line.length; i++) {
    const [p, q] = [at(line[i - 1]), at(line[i])];
    for (let t = 0; t <= 24; t++) {
      const cx = Math.max(0, Math.min(SIDE - 2, Math.round(p[0] + ((q[0] - p[0]) * t) / 24)));
      const cy = Math.max(0, Math.min(SIDE - 2, Math.round(p[1] + ((q[1] - p[1]) * t) / 24)));
      for (const [i2, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) rows[cy + j] |= 1 << (SIDE - 1 - cx - i2);
    }
  }
  return rows;
}
export const sign = (power, seed = 0) => ink(SIGNS[power], seed);
export const heart = () => ink(HEART, 3);
