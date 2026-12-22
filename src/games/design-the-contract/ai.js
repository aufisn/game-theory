// Game 14 · The guides, and the seats the rating compares you with.
import { weighted } from '../../lib/rng.js';
import { byContract, guideWorth, CHANCE, RESERVE } from './rules.js';

const signs = (c, p) => guideWorth(c, p) >= RESERVE - 1e-9;

/** Share of experts among applicants for the Hard market: word of mouth about your past contracts. */
export function expertShare(history) {
  const posted = history.filter((h) => h.contract).map((h) => byContract[h.contract]);
  const results = posted.filter((c) => c.bonus >= 6).length;
  const flat = posted.filter((c) => c.base >= 5).length;
  return Math.max(0.2, Math.min(0.8, 0.3 + 0.1 * results - 0.1 * flat));
}

function guides(share, noviceBelief) {
  return (v) => {
    const type = v.u < share(v) ? 'expert' : 'novice';
    const c = byContract[v.contract];
    const p = type === 'expert' ? CHANCE.expert : noviceBelief;
    return { type, sign: signs(c, p) };
  };
}

export const personalities = {
  honest: {
    category: 'textbook',
    name: 'Honest guides',
    rule: 'Half the guides are experts and half are novices. Each knows their own chances and signs only if the contract is worth at least 4 to them on average.',
    decide: guides(() => 0.5, CHANCE.novice),
  },
  overconfident: {
    category: 'named',
    name: 'Overconfident novices',
    rule: 'Half the guides are experts and half are novices, but the novices believe they reach the summit 1 time in 2, not 1 in 10, so they sign contracts an honest novice would refuse.',
    decide: guides(() => 0.5, 0.5),
  },
  'word-of-mouth': {
    category: 'adaptive',
    name: 'Word of mouth',
    rule: 'Guides talk. 3 in 10 applicants start out as experts; each contract you post with a summit bonus of 6 or more raises that by 1 in 10, and each with 5 or more paid up front lowers it by 1 in 10, between 2 and 8 in 10. Guides know their own chances.',
    decide: guides((v) => expertShare(v.history), CHANCE.novice),
  },
};

/** Expected points, so the luck of each climb doesn't decide the rating. */
export const ratingScore = (state) => Math.round(state.rounds.reduce((a, r) => a + r.expected, 0) * 10) / 10;

/** Textbook: the cheapest contract that experts sign and honest novices refuse. */
export const textbookSeat = () => 'b3x6';
export const typicalSeat = (v, rng) => weighted(rng, [['flat7', 0.3], ['b5x3', 0.4], ['b3x6', 0.2], ['b1x9', 0.1]]);

/** Standard strategies the rating compares you with. */
export const parSeats = {
  'always-flat': () => 'flat7',
  'mostly-flat': () => 'b5x3',
  'big-bonus': () => 'b1x9',
  'bonus-only': () => 'b0x12',
};
