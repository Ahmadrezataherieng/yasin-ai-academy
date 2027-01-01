// What the four studios share: their frame inside the box, and small helpers. The look is in lab2.css.
/** Gives the studio its frame inside `box` and one listener for every press: <button data-do="name" data-v="1"> calls acts.name('1', button). */
export function studio(box, id, acts, sound) {
  const el = document.createElement('div');
  el.className = `l2 l2-${id}`;
  el.innerHTML = '<div class="in"></div>';
  box.replaceChildren(el);
  el.addEventListener('pointerdown', () => sound.start());
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (b && el.contains(b)) acts[b.dataset.do]?.(b.dataset.v, b);
  });
  return { el, page: el.firstChild, sound, $: (q) => el.querySelector(q) };
}

export const btn = (act, label, cls = '', v = '') => `<button type="button" class="b ${cls}" data-do="${act}" data-v="${v}">${label}</button>`;
export const tabs = (list, now) => `<div class="tabs2">${list.map(([id, name]) => `<button type="button" data-do="tab" data-v="${id}" class="${id === now ? 'on' : ''}" aria-pressed="${id === now}">${name}</button>`).join('')}</div>`;

/** What he made stays in this browser. */
export const keep = (key, value) => { try { localStorage.setItem(`dars-lab2-${key}`, JSON.stringify(value)); } catch {} };
export const kept = (key) => { try { return JSON.parse(localStorage.getItem(`dars-lab2-${key}`)); } catch { return null; } };

/** A picture from the gallery, cut square. */
export function square(file, size) {
  return new Promise((done, no) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onerror = () => (URL.revokeObjectURL(url), no(new Error('no picture')));
    img.onload = () => {
      const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      done(c);
    };
    img.src = url;
  });
}
