// Game 7 · AI personalities.
import { chance } from '../../lib/rng.js';

const last = (a) => a[a.length - 1];

export function typical(view, rng) {
  if (view.round === 1) return chance(rng, 0.6) ? 'S' : 'H';
  return chance(rng, last(view.opp) === 'S' ? 0.9 : 0.3) ? 'S' : 'H';
}

export function adaptiveP(view) {
  const stags = view.opp.filter((m) => m === 'S').length;
  return (stags + 1) / (view.opp.length + 2);
}

export function adaptive(view, rng) {
  if (view.round === 1) return chance(rng, 0.5) ? 'S' : 'H';
  return adaptiveP(view) >= 0.75 ? 'S' : 'H';
}

export const personalities = {
  cautious: { category: 'textbook', name: 'Cautious', rule: 'Hunts hare every round, the safe choice.', decide: () => 'H' },
  typical: {
    category: 'human',
    name: 'Typical hunter',
    rule: 'Starts with stag 6 times in 10, then mostly follows your last choice: stag 9 times in 10 after your stag, 3 in 10 after your hare.',
    decide: typical,
  },
  trusting: { category: 'named', name: 'Trusting', rule: 'Hunts stag every round, except for an occasional hare (1 time in 20).', decide: (v, rng) => (chance(rng, 0.05) ? 'H' : 'S') },
  mirror: { category: 'named', name: 'Mirror', rule: 'Starts with stag, then copies your last choice.', decide: (v) => (v.round === 1 ? 'S' : last(v.opp)) },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'Estimates how likely you are to hunt stag from your choices so far, and hunts stag only when it is at least 75% sure of you.',
    decide: adaptive,
  },
};

export const textbookSeat = () => 'H';
export const typicalSeat = typical;
