// Game 8 · AI personalities. decide(view) returns a message id or a take.
import { chance, normal } from '../../lib/rng.js';
import { clamp } from '../../lib/util.js';

const lastOpp = (v) => (v.history.length ? v.history[v.history.length - 1].opp : null);

export function typicalTake(v, rng) {
  let t = clamp(Math.round(normal(rng, 11, 3)), 5, 20);
  const last = lastOpp(v);
  if (last !== null && last > 12) t += 3;
  if (v.season >= 11) t += 4;
  if (v.oppMsg === 'five' || v.oppMsg === 'ten') t -= 2;
  return clamp(t, 0, 20);
}

export function typical(v, rng) {
  if (v.phase === 'message') return v.season === 1 && chance(rng, 0.5) ? 'ten' : 'none';
  return typicalTake(v, rng);
}

export function adaptiveTake(v) {
  if (v.history.every((h) => h.opp <= 10)) return v.season >= 12 ? 20 : 10;
  const last = lastOpp(v);
  if (v.stock < 40 && last > 10) return 20;
  return last;
}

export const personalities = {
  greedy: { category: 'textbook', name: 'Greedy', rule: 'Says nothing and takes 20 every season.', decide: (v) => (v.phase === 'message' ? 'none' : 20) },
  typical: {
    category: 'human',
    name: 'Typical fisher',
    rule: 'Takes around 11 a season, more if you took a lot last season or the end is near, a little less if you suggest restraint.',
    decide: typical,
  },
  sustainable: { category: 'named', name: 'Sustainable', rule: "Says \"Let's each take 10\" and takes 10 every season.", decide: (v) => (v.phase === 'message' ? 'ten' : 10) },
  conditional: {
    category: 'named',
    name: 'Conditional',
    rule: 'Says it will match you, and does: 10 in the first season, then whatever you took last season.',
    decide: (v) => (v.phase === 'message' ? 'match' : v.history.length ? lastOpp(v) : 10),
  },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'Proposes 10 each and sticks to it while you do, taking 20 only in the last season. If you take more, it copies you, and grabs 20 once the stock runs low.',
    decide: (v) => (v.phase === 'message' ? (v.season === 1 ? 'ten' : 'none') : adaptiveTake(v)),
  },
};

export const textbookSeat = (v) => (v.phase === 'message' ? 'none' : 20);
export const typicalSeat = typical;

const take = (fn) => (v) => (v.phase === 'message' ? 'ten' : fn(v));

/** Standard strategies for the rating (01-app-wide.md, 8.4). */
export const parSeats = {
  'take-10': take(() => 10),
  'take-10-grab-at-end': take((v) => (v.season >= 12 ? 20 : 10)),
  'match-last': take((v) => (v.history.length ? lastOpp(v) : 10)),
  'take-15': take(() => 15),
};
