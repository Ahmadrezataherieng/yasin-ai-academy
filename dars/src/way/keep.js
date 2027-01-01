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

/** A studio says: he is here (one star), or he has made something (three stars). */
export function visited(id, made = false) {
  const labs = read(LABS) ?? {};
  if (labs[id] === 2 || (labs[id] && !made)) return;
  write(LABS, { ...labs, [id]: made ? 2 : 1 });
}

export function keepWay(hub) {
  const labs = () => {
    for (const [id, how] of Object.entries(read(LABS) ?? {})) hub.dispatch({ type: 'm.star', id, made: how === 2 });
  };
  const old = read(GOT);
  if (old) hub.dispatch({ type: 'm.load', g: old });
  labs();
  addEventListener('storage', (e) => e.key === LABS && labs());
  let last = hub.state.g;
  hub.on('state', (state) => {
    if (state.g === last) return;
    if (!Object.keys(state.g.f).length) localStorage.removeItem(LABS); // all stars were taken back
    write(GOT, (last = state.g));
  });
}
