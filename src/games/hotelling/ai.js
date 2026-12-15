// Game 10 · AI personalities. decide(view) returns a spot (0 to 10) or a price (1 to 3).
import { chance, randInt, weighted } from '../../lib/rng.js';
import { bestSpotPhase1, bestSpotPhase2, priceEquilibrium, bestReplyPrice } from './calc.js';
import { clamp } from '../../lib/util.js';

const last = (v) => v.history[v.history.length - 1];
const bestSpot = (v, s) => (v.phase === 1 ? bestSpotPhase1(s) : bestSpotPhase2(s));
const lastOppPrice = (v) => {
  const p2 = v.history.filter((h) => h.oppPrice !== null);
  return p2.length ? p2[p2.length - 1].oppPrice : null;
};

export function textbook(v) {
  if (v.step === 'spot') return v.history.length ? bestSpot(v, last(v).opp) : 5;
  const eq = priceEquilibrium(v.mySpot, v.oppSpot);
  if (eq) return eq[0];
  const p = lastOppPrice(v);
  return p === null ? 2 : bestReplyPrice(v.mySpot, v.oppSpot, p);
}

export function typical(v, rng) {
  if (v.step === 'spot') {
    if (!v.history.length) return randInt(rng, 3, 7);
    const h = last(v);
    if (v.phase === 2 && h.my === h.opp) {
      if (!chance(rng, 0.5)) return h.my;
      let dir = h.my < 5 ? -1 : h.my > 5 ? 1 : chance(rng, 0.5) ? -1 : 1;
      if (h.my + 2 * dir < 0 || h.my + 2 * dir > 10) dir = -dir;
      return clamp(h.my + 2 * dir, 0, 10);
    }
    if (h.my !== h.opp && chance(rng, 0.6)) return h.my + Math.sign(h.opp - h.my);
    return h.my;
  }
  const w = v.mySpot === v.oppSpot ? [[1, 0.5], [2, 0.4], [3, 0.1]] : [[1, 0.2], [2, 0.5], [3, 0.3]];
  return weighted(rng, w);
}

export function copycat(v) {
  if (v.step === 'spot') return v.history.length ? last(v).opp : 5;
  const p = lastOppPrice(v);
  return p === null ? 2 : p;
}

/** Weighted prediction of the other side's spot from up to three past spots. */
export function predictSpot(v) {
  const past = v.history.map((h) => h.opp).reverse().slice(0, 3);
  if (!past.length) return 5;
  const w = [0.5, 0.3, 0.2].slice(0, past.length);
  const tot = w.reduce((a, b) => a + b, 0);
  return Math.round(past.reduce((a, s, i) => a + s * w[i], 0) / tot);
}

/** Most common phase 2 price of the other side; ties go to the higher price. */
export function commonOppPrice(v) {
  const c = { 1: 0, 2: 0, 3: 0 };
  let any = false;
  for (const h of v.history) if (h.oppPrice !== null) {
    c[h.oppPrice]++;
    any = true;
  }
  if (!any) return 2;
  return [3, 2, 1].reduce((b, p) => (c[p] > c[b] ? p : b), 3);
}

export function adaptive(v) {
  if (v.step === 'spot') return bestSpot(v, predictSpot(v));
  if (v.mySpot === v.oppSpot) return 1;
  return bestReplyPrice(v.mySpot, v.oppSpot, commonOppPrice(v));
}

export const personalities = {
  textbook: {
    category: 'textbook',
    name: 'Textbook',
    rule: 'Starts in the middle, then moves to the best spot against where you just were, and charges the stable price for the two spots.',
    decide: textbook,
  },
  typical: {
    category: 'human',
    name: 'Typical seller',
    rule: 'Starts near the middle and drifts toward you; once prices matter, it sometimes steps away when you share a spot, and tends to charge Medium.',
    decide: typical,
  },
  copycat: { category: 'named', name: 'Copycat', rule: 'Goes to your last spot and charges your last price.', decide: copycat },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'Predicts your spot from your recent moves and takes the best spot against it; prices Low when you share a spot, otherwise the best reply to your usual price.',
    decide: adaptive,
  },
};

export const textbookSeat = textbook;
export const typicalSeat = typical;

const eqOr = (v, fallback) => {
  const eq = priceEquilibrium(v.mySpot, v.oppSpot);
  return eq ? eq[0] : fallback;
};

/** Standard strategies the rating compares you with. */
export const parSeats = {
  'middle-medium-price': (v) => (v.step === 'spot' ? 5 : 2),
  'middle-then-step-aside': (v) => {
    if (v.step === 'price') return eqOr(v, 2);
    if (v.phase === 1 || !v.history.length) return 5;
    const o = last(v).opp;
    return o <= 5 ? Math.min(10, o + 2) : Math.max(0, o - 2);
  },
  copy: copycat,
  'edge-high-price': (v) => (v.step === 'spot' ? 0 : 3),
};
