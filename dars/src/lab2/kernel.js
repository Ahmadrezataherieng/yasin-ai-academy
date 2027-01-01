// The 3 x 3 filter, without any picture code, so that it can be tested.
export const SIZE = 96;
export const READY = [
  { id: 'none', name: 'هیچ کار', k: [0, 0, 0, 0, 1, 0, 0, 0, 0], text: 'فقط خودِ نقطه. عکس همون می‌مونه.' },
  { id: 'blur', name: 'تار', k: [1, 1, 1, 1, 1, 1, 1, 1, 1], text: 'میانگینِ ۹ تا همسایه. مثل وقتی عینکت رو برمی‌داری.' },
  { id: 'sharp', name: 'تیز', k: [0, -1, 0, -1, 5, -1, 0, -1, 0], text: 'فرقِ هر نقطه با همسایه‌هاش رو بیشتر می‌کنه.' },
  { id: 'edge', name: 'لبه‌یاب', k: [-1, -1, -1, -1, 8, -1, -1, -1, -1], text: 'جایی که همه مثل همن، صفر می‌شه. فقط لبه‌ها می‌مونن.' },
  { id: 'relief', name: 'سکه', k: [-2, -1, 0, -1, 1, 1, 0, 1, 2], text: 'یه طرف روشن، یه طرف تاریک. انگار روی سکه حک شده.' },
];
/** Filters that only add would become too bright, so they are divided by their sum. */
export const share = (k) => Math.max(1, k.reduce((s, v) => s + v, 0));
const hold = (v) => Math.min(SIZE - 1, Math.max(0, v));
export const near = (x, y) => [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => hold(y + dy) * SIZE + hold(x + dx)));
/** rgba in, rgba out. */
export function filter(rgba, k) {
  const out = new Uint8ClampedArray(rgba.length);
  const by = share(k);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const spots = near(x, y);
    const at = (y * SIZE + x) * 4;
    for (let c = 0; c < 3; c++) {
      let sum = 0;
      for (let i = 0; i < 9; i++) if (k[i]) sum += k[i] * rgba[spots[i] * 4 + c];
      out[at + c] = Math.round(sum / by);
    }
    out[at + 3] = 255;
  }
  return out;
}
const sum = (k) => k.reduce((s, v) => s + v, 0);
const some = (k) => k.some((v) => v);
export const JOBS = [
  { text: 'عکس رو سیاهِ سیاه کن.', ok: (k) => k.every((v) => v <= 0) },
  { text: 'کلِ عکس رو یه نقطه جابه‌جا کن.', ok: (k) => k[4] === 0 && k.filter((v) => v).length === 1 && sum(k) >= 1 },
  { text: 'فقط لبه‌های ایستاده رو پیدا کن، نه خوابیده‌ها.', ok: (k) => some(k) && [0, 3, 6].every((r) => k[r] + k[r + 1] + k[r + 2] === 0) && some([0, 1, 2].map((c) => k[c] + k[c + 3] + k[c + 6])) },
];
