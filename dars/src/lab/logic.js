// What a gate says, and what a small computer does in one step. No drawing here, so it can be tested alone.
export const GATES = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
  NAND: (a, b) => 1 - (a & b),
  NOT: (a) => 1 - a,
};

/** All values of a circuit: { inputs, gates: [{ id, type, in: [ids] }] } with the switches as bits. */
export function solve(circuit, bits) {
  const value = Object.fromEntries(circuit.inputs.map((p, i) => [p.id, bits[i]]));
  for (const g of circuit.gates) value[g.id] = GATES[g.type](...g.in.map((id) => value[id]));
  return value;
}

/** The whole table of a circuit: one row per state of the switches, the first switch changes slowest. */
export function table(circuit) {
  const n = circuit.inputs.length;
  return Array.from({ length: 2 ** n }, (_, row) => {
    const bits = Array.from({ length: n }, (_, i) => (row >> (n - 1 - i)) & 1);
    const value = solve(circuit, bits);
    return { bits, out: circuit.lamps.map((l) => value[l.from]) };
  });
}

// A computer with ten boxes of memory. An instruction is [what, box], data is a plain number.
export const DO = ['LOAD', 'ADD', 'STORE', 'JUMP', 'HALT'];
export const MAX = 255;
export const boot = (ram) => ({ ram: structuredClone(ram), pc: 0, ir: null, hand: 0, phase: 'fetch', steps: 0, from: null, to: null, trouble: '' });

/** One step is only one of three things: fetch, understand, or do. */
export function step(c) {
  if (c.phase === 'halt') return c;
  const n = { ...c, steps: c.steps + 1, from: null, to: null };
  if (c.phase === 'fetch') {
    const line = c.ram[c.pc];
    if (!Array.isArray(line)) return { ...n, phase: 'halt', trouble: c.pc > 9 ? 'end' : 'number', from: c.pc > 9 ? null : c.pc };
    return { ...n, ir: line, from: c.pc, to: 'ir', phase: 'decode' };
  }
  const [what, box] = c.ir;
  if (c.phase === 'decode') return { ...n, phase: 'do', to: what === 'HALT' ? null : box };
  n.phase = 'fetch';
  n.pc = c.pc + 1;
  if (what === 'HALT') return { ...n, pc: c.pc, phase: 'halt' };
  if (what === 'JUMP') return { ...n, pc: box, from: 'ir', to: 'pc' };
  if (what === 'STORE') return { ...n, ram: c.ram.with ? c.ram.with(box, c.hand) : c.ram.map((v, i) => (i === box ? c.hand : v)), from: 'hand', to: box };
  const value = c.ram[box];
  if (Array.isArray(value)) return { ...n, pc: c.pc, phase: 'halt', trouble: 'order', from: box };
  // one byte: 255 and one more is zero, like the lamps in the lesson
  return { ...n, hand: what === 'ADD' ? (c.hand + value) % (MAX + 1) : value, from: box, to: 'hand' };
}
