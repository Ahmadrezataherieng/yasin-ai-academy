// Keeps stars and points in the browser of the teacher (or of `#solo`), from one call to the next.
// Studios have their own pages, so they leave their star here: the map takes it when it opens or gets the news.
const GOT = 'dars-way';
const LABS = 'dars-labs';
const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {} // a private window: then only until it is closed
};

/** A studio says how many stars he has there (1 to 3). Fewer than before changes nothing. */
export function visited(id, n = 1) {
  const labs = read(LABS) ?? {};
  if (labs[id] >= n) return;
  write(LABS, { ...labs, [id]: n });
}
const tell = (link, g) => {
  for (const [id, n] of Object.entries(read(LABS) ?? {})) {
    const has = [1, 2, 4].filter((b) => (g.f[`lab-${id}`] ?? 0) & b).length;
    if (has < n) link.dispatch({ type: 'm.star', id, n });
  }
};

/** He uses the studios alone on his phone: when the map is on, the phone brings the stars along. */
export function bringStars(link) {
  let last = 0;
  link.on('state', (state) => {
    if (state?.lesson !== 'way' || !state.turn || Date.now() - last < 3000) return;
    last = Date.now();
    tell(link, state.g);
  });
}

export function keepWay(hub) {
  const old = read(GOT);
  if (old) hub.dispatch({ type: 'm.load', g: old });
  tell(hub, hub.state.g);
  addEventListener('storage', (e) => e.key === LABS && tell(hub, hub.state.g));
  let last = hub.state.g;
  hub.on('state', (state) => {
    if (state.g === last) return;
    write(GOT, (last = state.g));
  });
}
