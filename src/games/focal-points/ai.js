// Game 9 · AI personalities. decide(view) returns an option, a number or a coin claim.
import { weighted, randInt, pick } from '../../lib/rng.js';

/** The rank-r pick (1-based). With only two options, rank 3 means rank 2. */
export function rank(p, r) {
  return p.ranking[Math.min(r, p.ranking.length) - 1];
}

export function rankOf(p, value) {
  const i = p.ranking.indexOf(value);
  return i < 0 ? null : i + 1;
}

const obvious = (v) => rank(v.puzzle, 1);
const typical = (v, rng) => rank(v.puzzle, weighted(rng, [[1, 0.6], [2, 0.25], [3, 0.15]]));
const second = (v) => rank(v.puzzle, 2);
const random = (v, rng) => {
  const p = v.puzzle;
  if (p.type === 'number' || p.type === 'coins') return randInt(rng, p.min, p.max);
  return pick(rng, p.options);
};

/**
 * Which of the AI's ranks the other side's pick would have matched on a past puzzle.
 * For coins, a claim of c matches the AI's claim 10 − c.
 */
export function oppRank(h) {
  if (h.opp === null || h.opp === undefined) return null;
  const v = h.puzzle.type === 'coins' ? 10 - h.opp : h.opp;
  return rankOf(h.puzzle, v);
}

export function adaptive(v) {
  if (!v.history.length) return rank(v.puzzle, 1);
  let r1 = 0;
  let r2 = 0;
  for (const h of v.history) {
    const r = oppRank(h);
    if (r === 1) r1++;
    if (r === 2) r2++;
  }
  return rank(v.puzzle, r2 > r1 ? 2 : 1);
}

export const personalities = {
  obvious: { category: 'textbook', name: 'Obvious', rule: 'Always picks the most obvious answer.', decide: obvious },
  typical: { category: 'human', name: 'Typical player', rule: 'Usually picks the most obvious answer, sometimes the second or third.', decide: typical },
  second: { category: 'named', name: 'Second-guesser', rule: 'Always picks the second most obvious answer.', decide: second },
  random: { category: 'named', name: 'Random', rule: 'Picks any option at random.', decide: random },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'Starts with the most obvious answer, then switches to the second most obvious if that is what you keep picking.',
    decide: adaptive,
  },
};

export const textbookSeat = obvious;
export const typicalSeat = typical;
