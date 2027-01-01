// All studios, in the order of the shelf.
import { LAB2 } from '../lab2/index.js';

export const STUDIOS = [...LAB2.map((s) => ({ tasks: [], title: s.name, text: s.note, ...s }))];
