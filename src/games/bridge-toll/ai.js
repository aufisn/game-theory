// Game 11 · The toll owners, and the seats the rating compares you with.
import { weighted, chance } from '../../lib/rng.js';
import { BRIDGES } from './rules.js';

const walkedAway = (v) => v.history.some((h) => !h.built);
const builtUnprotected = (v) => v.history.some((h) => h.built && h.deal !== 'signed');

export const personalities = {
  grabber: {
    category: 'textbook',
    name: 'Toll grabber',
    rule: 'Signs any toll deal you ask for, and charges the greedy toll whenever nothing stops it.',
    decide: (v) => (v.step === 'answer' ? 'accept' : 'greedy'),
  },
  'last-bridge': {
    category: 'named',
    name: 'Fair until the last bridge',
    rule: 'Never signs a deal ("my word is enough"). Charges the fair toll on bridges 1 to 5 and the greedy toll on the last one.',
    decide: (v) => (v.step === 'answer' ? 'refuse' : v.bridge < BRIDGES ? 'fair' : 'greedy'),
  },
  tester: {
    category: 'adaptive',
    name: 'Tester',
    rule: "Signs a deal only once you've shown you'll walk away by leaving a bridge unbuilt. Charges the fair toll on the first bridge you build without a deal, to win your trust, and the greedy toll on every one after that.",
    decide: (v) => (v.step === 'answer' ? (walkedAway(v) ? 'accept' : 'refuse') : builtUnprotected(v) ? 'greedy' : 'fair'),
  },
};

/** Textbook: never build on a promise. Ask for a signed deal; build only if it's signed. */
export const textbookSeat = (v) => (v.step === 'plan' ? 'deal' : v.deal === 'signed' ? 'build' : 'skip');

/** Typical player: builds on trust at first, turns to deals after a greedy toll. */
export function typicalSeat(v, rng) {
  if (v.step === 'build') return v.deal === 'signed' ? 'build' : chance(rng, 0.4) ? 'build' : 'skip';
  const burned = v.history.some((h) => h.toll === 'greedy');
  return burned
    ? weighted(rng, [['deal', 0.6], ['skip', 0.25], ['build', 0.15]])
    : weighted(rng, [['build', 0.5], ['deal', 0.35], ['skip', 0.15]]);
}

/** Standard strategies the rating compares you with. */
export const parSeats = {
  'always-build': (v) => 'build',
  'build-until-cheated': (v) => (v.history.some((h) => h.toll === 'greedy') ? textbookSeat(v) : 'build'),
  'never-build': () => 'skip',
  // Trusts the toll owner's word, except on the last bridge, where it asks for a signed deal.
  'trust-but-not-the-last': (v) => (v.bridge < BRIDGES ? 'build' : textbookSeat(v)),
  'deal-then-build-anyway': (v) => (v.step === 'plan' ? 'deal' : 'build'),
};
