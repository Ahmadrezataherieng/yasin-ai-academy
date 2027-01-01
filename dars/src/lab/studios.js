// All studios, in the order of the shelf.
import { LAB2 } from '../lab2/index.js';
import { gates } from './gates.js';

export const STUDIOS = [gates, ...LAB2.map((s) => ({ tasks: [], title: s.name, text: s.note, ...s }))];
