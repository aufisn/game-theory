// Game 6 · The seller, and the benchmark seats.
import { randInt } from '../../lib/rng.js';

export const personalities = {
  seller: {
    category: 'textbook',
    name: 'Seller',
    rule: "Accepts any offer at or above the company's true value, and rejects the rest.",
    // The seller's rule is applied in rules.apply; it never chooses anything.
    decide: () => null,
  },
};

export const textbookSeat = () => 0;
export const typicalSeat = (v, rng) => randInt(rng, 50, 75);

/** Standard strategies the rating compares you with. */
export const parSeats = {
  'offer-25': () => 25,
  'offer-50': () => 50,
};
