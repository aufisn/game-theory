// Game 3 · AI personalities. decide(view) proposes or responds; seats also answer the gift.
import { chance, weighted } from '../../lib/rng.js';

/** Typical-person acceptance probability for an offer (section 8.1). */
export function typicalAccept(x) {
  if (x <= 0) return 0;
  if (x < 10) return 0.05;
  if (x < 20) return 0.3;
  if (x < 30) return 0.55;
  if (x < 40) return 0.8;
  return 0.97;
}

const typicalOffer = (rng) => weighted(rng, [[40, 0.3], [45, 0.3], [50, 0.4]]);

const textbookDecide = (v) => {
  if (v.kind === 'gift') return 0;
  if (v.kind === 'propose') return 1;
  return v.offer >= 1 ? 'accept' : 'reject';
};

const typicalDecide = (v, rng) => {
  if (v.kind === 'gift') return 28;
  if (v.kind === 'propose') return typicalOffer(rng);
  return chance(rng, typicalAccept(v.offer)) ? 'accept' : 'reject';
};

const fairDecide = (v) => {
  if (v.kind === 'propose') return 50;
  return v.offer >= 30 ? 'accept' : 'reject';
};

/** The adaptive responder's threshold before you have proposed (no randomness). */
export const ADAPTIVE_START = 30;

/** The minimum offer the adaptive responder accepts, or null before you have proposed. */
export function adaptiveThreshold(view) {
  const theirs = view.history.filter((h) => h.proposer === 'opp').map((h) => h.offer);
  if (!theirs.length) return null;
  if (theirs.every((x) => x >= 30)) return 20;
  return Math.min(theirs[theirs.length - 1] + 10, 40);
}

/** The adaptive proposer's offer (section 8.2). */
export function adaptiveOffer(view) {
  const mine = view.history.filter((h) => h.proposer === 'me');
  const acc = mine.filter((h) => h.accepted).map((h) => h.offer);
  const rej = mine.filter((h) => !h.accepted).map((h) => h.offer);
  if (!acc.length && !rej.length) return 30;
  const L = acc.length ? Math.min(...acc) : null;
  const H = rej.length ? Math.max(...rej) : null;
  if (H === null) return Math.max(1, L - 10);
  if (L === null) return Math.min(50, H + 10);
  return Math.ceil((H + L) / 2);
}

const adaptiveDecide = (v, rng) => {
  if (v.kind === 'propose') return adaptiveOffer(v);
  const t = adaptiveThreshold(v);
  return v.offer >= (t === null ? ADAPTIVE_START : t) ? 'accept' : 'reject';
};

export const personalities = {
  textbook: { category: 'textbook', name: 'Textbook', rule: 'Accepts any offer of 1 or more, and offers 1.', decide: textbookDecide },
  typical: {
    category: 'human',
    name: 'Typical person',
    rule: 'Turns down most offers under 20 and accepts nearly all of 40 or more; offers 40 to 50.',
    decide: typicalDecide,
  },
  fair: { category: 'named', name: 'Fair-minded', rule: 'Accepts 30 or more, offers 50.', decide: fairDecide },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'As responder, accepts 30 or more until you have proposed, then holds out for more if you have offered little before. As proposer, starts at 30 and homes in on the least you will accept.',
    decide: adaptiveDecide,
  },
};

export const textbookSeat = textbookDecide;
export const typicalSeat = typicalDecide;

/** A seat that gives nothing as dictator, offers a fixed amount and accepts at least min. */
const seat = (offer, min) => (v) => {
  if (v.kind === 'gift') return 0;
  if (v.kind === 'propose') return offer;
  return v.offer >= min ? 'accept' : 'reject';
};

/** Standard strategies for the rating (01-app-wide.md, 8.4). */
export const parSeats = {
  'offer-20-accept-any': seat(20, 1),
  'offer-30-accept-any': seat(30, 1),
  'offer-40-accept-20': seat(40, 20),
  'offer-50-accept-30': seat(50, 30),
  'offer-30-accept-40': seat(30, 40),
};
