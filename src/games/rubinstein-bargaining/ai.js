// Game 2 · AI personalities. decide(view) returns points kept, or 'accept' / 'reject'.
import { keepFromView, textbookAccepts, PIE, MAX_OFFERS } from './rules.js';

const ownOffers = (v) => v.history.filter((h) => h.proposer === 'me');
const yesNo = (b) => (b ? 'accept' : 'reject');

export function textbook(v) {
  const keep = keepFromView(v);
  if (v.kind === 'propose') return keep[v.n];
  return yesNo(textbookAccepts(keep, v.n, v.share, v.myCost));
}

/** Concession schedule: first own offer keeps start, then step less each time, never below floor. */
const schedule = (start, step, floor) => (k) => Math.max(floor, start - step * k);
const typicalKeep = schedule(55, 2, 50);
const hardKeep = schedule(70, 3, 55);

export function typical(v) {
  const k = ownOffers(v).length;
  if (v.kind === 'propose') return typicalKeep(k);
  const min = v.n <= 4 ? 40 : v.n <= 9 ? 35 : 30;
  return yesNo(v.share >= min || (v.n < MAX_OFFERS && v.share >= typicalKeep(k)));
}

export function hardliner(v) {
  if (v.kind === 'propose') return hardKeep(ownOffers(v).length);
  return yesNo(v.share >= (v.n <= 8 ? 45 : 30));
}

/** Index in history of the first fairness rejection by the other side, or -1. */
export function fairnessRejection(v) {
  const keep = keepFromView(v);
  return v.history.findIndex((h) => {
    if (h.proposer !== 'me' || h.accepted) return false;
    if (h.n >= MAX_OFFERS) return false;
    return PIE - h.keep >= keep[h.n + 1] * (1 - v.oppCost);
  });
}

export function adaptive(v) {
  if (v.kind !== 'propose') return textbook(v);
  const keep = keepFromView(v);
  const i = fairnessRejection(v);
  if (i < 0) return keep[v.n];
  const after = v.history.slice(i + 1).filter((h) => h.proposer === 'me');
  if (!after.length) return Math.floor((keep[v.n] + 50) / 2);
  const prev = after[after.length - 1].keep;
  return Math.max(50, prev - 3);
}

export const personalities = {
  textbook: {
    category: 'textbook',
    name: 'Textbook',
    rule: 'Works out the textbook split for this exact game from both costs, offers it, and accepts anything at least as good as waiting.',
    decide: textbook,
  },
  typical: {
    category: 'human',
    name: 'Typical negotiator',
    rule: 'Opens by keeping 55 and comes down by 2 each time, never below 50. Accepts 40 or more early, less as the deadline nears.',
    decide: typical,
  },
  hardliner: {
    category: 'named',
    name: 'Hardliner',
    rule: 'Asks for 70 and comes down slowly, 3 at a time, never below 55. Wants at least 45 until the last two offers.',
    decide: hardliner,
  },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'Plays the textbook split, but if you turn down a fair offer it moves toward an even split.',
    decide: adaptive,
  },
};

export const textbookSeat = textbook;
export const typicalSeat = typical;

/** A seat that proposes from a schedule and accepts shares of at least min(n). Uses no hidden costs. */
const seat = (keepAt, minAt) => (v) => {
  if (v.kind === 'propose') return keepAt(ownOffers(v).length, v.n);
  return yesNo(v.n >= MAX_OFFERS ? v.share > 0 : v.share >= minAt(v.n));
};

/** Standard strategies for the rating (01-app-wide.md, 8.4). */
export const parSeats = {
  'quick-deal': seat(() => 50, () => 40),
  'firm-then-fair': seat((k) => Math.max(50, 60 - 5 * k), (n) => (n <= 4 ? 45 : 35)),
  'hold-out': seat((k) => Math.max(55, 70 - 5 * k), (n) => (n <= 6 ? 50 : 30)),
  'take-first-offer': seat(() => 50, () => 0),
};
