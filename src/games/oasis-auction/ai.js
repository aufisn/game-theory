// Game 12 · The rival bidders, and the seats the rating compares you with.
import { randInt } from '../../lib/rng.js';
import { NOISE, MAX_BID } from './rules.js';

const clamp = (x) => Math.max(0, Math.min(MAX_BID, Math.round(x)));

/** Hard: guesses how far below the true value you bid, and slips in just above your likely bid while that stays safe. */
export function shadow(v) {
  const past = v.history.filter((h) => h.oppBid > 0);
  const gap = past.length ? past.reduce((a, h) => a + (h.value - h.oppBid), 0) / past.length : NOISE;
  const guess = v.estimate - gap;
  return guess + 1 <= v.estimate - 10 ? clamp(guess + 1) : clamp(v.estimate - NOISE);
}

export const personalities = {
  careful: {
    category: 'textbook',
    name: 'Careful bidder',
    rule: 'Bids its estimate minus 25, the textbook way to allow for the curse of winning.',
    decide: (v) => clamp(v.estimate - NOISE),
  },
  straight: {
    category: 'named',
    name: 'Straight bidder',
    rule: 'Bids exactly its estimate, every time.',
    decide: (v) => clamp(v.estimate),
  },
  shadow: {
    category: 'adaptive',
    name: 'Shadow',
    rule: "Works out how far below the true value you've been bidding, and bids 1 more than it expects you to, as long as that stays at least 10 under its own estimate. Otherwise it bids its estimate minus 25.",
    decide: shadow,
  },
};

export const textbookSeat = (v) => clamp(v.estimate - NOISE);
export const typicalSeat = (v, rng) => clamp(v.estimate - randInt(rng, 0, 10));

/** Standard strategies the rating compares you with. */
export const parSeats = {
  'bid-estimate': (v) => clamp(v.estimate),
  'shade-15': (v) => clamp(v.estimate - 15),
  'shade-35': (v) => clamp(v.estimate - 35),
};
