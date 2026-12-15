// Game 5 · AI personalities. decide(view) returns a bid amount or 'pass'.
import { chance, weighted } from '../../lib/rng.js';
import { BUDGET, PRIZE } from './rules.js';

const cap = (x) => Math.min(BUDGET, x);

export function quitter(v) {
  return v.high === 0 ? 5 : 'pass';
}

export function typicalPassP(v) {
  if (v.high <= 100) return 0.05;
  return Math.min(0.95, 0.25 + 0.1 * v.myTurnsAbove100);
}

export function typical(v, rng) {
  const h = v.high;
  if (chance(rng, typicalPassP(v))) return 'pass';
  if (h <= 100) return cap(h + weighted(rng, [[5, 0.7], [10, 0.3]]));
  return cap(h + 5);
}

export function escalator(v) {
  return v.high + 5 <= BUDGET ? v.high + 5 : 'pass';
}

/** How the adaptive AI reads your earlier auctions: 'fight', 'escalate' or 'typical'. */
export function adaptiveMode(v) {
  if (!v.past.length) return 'typical';
  if (v.past.some((a) => a.events.some((e) => e.who === 'opp' && e.type === 'bid' && e.amount > 100))) return 'fight';
  const passedEarly = v.past.every((a) => {
    const mine = a.events.filter((e) => e.who === 'opp');
    const lastMine = mine[mine.length - 1];
    return lastMine && lastMine.type === 'pass' && lastMine.highBefore <= 50;
  });
  return passedEarly ? 'escalate' : 'typical';
}

/** The adaptive AI's opening style (no randomness): raises by 5 while the bid stays at or below the prize. */
export function valueBidder(v) {
  return v.high + 5 <= PRIZE ? v.high + 5 : 'pass';
}

export function adaptive(v) {
  const m = adaptiveMode(v);
  if (m === 'fight') return escalator(v);
  if (m === 'escalate') return v.high + 5 <= 120 ? v.high + 5 : 'pass';
  return valueBidder(v);
}

export const personalities = {
  quitter: { category: 'textbook', name: 'Quitter', rule: 'Opens with 5 if nobody has bid, then passes.', decide: quitter },
  typical: {
    category: 'human',
    name: 'Typical bidder',
    rule: 'Keeps raising by 5 or 10 up to the prize value, then gets more likely to drop out with each raise above 100.',
    decide: typical,
  },
  escalator: { category: 'named', name: 'Escalator', rule: 'Always raises by 5 until it hits its budget. Only passing early beats it.', decide: escalator },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'At first it raises by 5 up to the prize value of 100, then stops. If you dropped out early in every earlier auction, it pushes on to 120. Once you have bid above 100, it fights every later auction all the way to its budget.',
    decide: adaptive,
  },
};

export const textbookSeat = quitter;
export const typicalSeat = typical;

/** A seat that raises by 5 while the next bid stays at or below limit, then passes. */
const upTo = (limit) => (v) => (v.high + 5 <= limit ? v.high + 5 : 'pass');

/** Standard strategies for the rating (01-app-wide.md, 8.4). */
export const parSeats = {
  'never-bid': () => 'pass',
  'bid-once': (v) => (v.high === 0 ? 5 : 'pass'),
  'up-to-50': upTo(50),
  'up-to-95': upTo(95),
  'up-to-150': upTo(150),
};
