// All studios, in the order of the shelf.
import { LAB2 } from '../lab2/index.js';
import { gates } from './gates.js';
import { cpu } from './cpu.js';
import { net } from './net.js';
import { maze } from './maze.js';

export const STUDIOS = [gates, cpu, net, maze, ...LAB2.map((s) => ({ tasks: [], title: s.name, text: s.note, ...s }))];
