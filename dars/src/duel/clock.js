// The only clock of the duel: it ends the waiting of a player (state.d.cold).
// Runs once, where the real state is: in the teacher window, or alone.
import { WAIT } from './state.js';

export function duelClock(hub) {
  const seen = ['', ''];
  const look = (state) => {
    if (state.lesson !== 'duel') return;
    const { d, s } = state;
    for (const w of [0, 1]) {
      const r = d.r[s];
      const key = d.cold[w] && r ? `${s} ${r.n} ${d.cold[w]} ${r.no[w]} ${r.h[w]}` : '';
      if (key === seen[w]) continue;
      seen[w] = key;
      if (!key) continue;
      setTimeout(() => {
        if (seen[w] === key) hub.dispatch({ type: 'd.warm', w });
      }, WAIT[d.cold[w]]);
    }
  };
  hub.on('state', look);
  look(hub.state);
}
