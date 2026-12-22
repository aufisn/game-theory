// Game 15 · The keepers, and the seats the rating compares you with.
import { chance } from '../../lib/rng.js';
import { GOAL, SHOOT_LEFT, DIVE_LEFT, expectedGoals } from './rules.js';

const CYCLE = ['L', 'L', 'R'];
const last = (a) => a[a.length - 1];

/** What followed the same last k shots before: [times seen, times the next shot went left]. */
function followed(shots, k) {
  const key = shots.slice(-k).join('');
  let seen = 0;
  let left = 0;
  for (let i = k; i < shots.length; i++) {
    if (shots.slice(i - k, i).join('') !== key) continue;
    seen++;
    if (shots[i] === 'L') left++;
  }
  return [seen, left];
}

/**
 * The keeper's guess of how likely your next shot is to go left: what followed
 * your last two shots before (or your last one, if the pair is new), blended with
 * your overall habit, all pulled toward the textbook mix.
 */
export function readLeft(shots) {
  if (!shots.length) return SHOOT_LEFT;
  let [seen, left] = shots.length >= 3 ? followed(shots, 2) : [0, 0];
  if (seen < 2) [seen, left] = followed(shots, 1);
  const all = shots.filter((s) => s === 'L').length;
  const pAfter = (left + 2 * SHOOT_LEFT) / (seen + 2);
  const pAll = (all + 2 * SHOOT_LEFT) / (shots.length + 2);
  return 0.7 * pAfter + 0.3 * pAll;
}

/** Goal chance if the keeper dives to a side, given the chance you shoot left. */
export const goalIfDive = (pLeft, dive) => pLeft * GOAL.L[dive] + (1 - pLeft) * GOAL.R[dive];

export function reader(v, rng) {
  const p = readLeft(v.shots);
  const gl = goalIfDive(p, 'L');
  const gr = goalIfDive(p, 'R');
  if (Math.abs(gl - gr) < 0.04) return chance(rng, DIVE_LEFT) ? 'L' : 'R';
  return gl < gr ? 'L' : 'R';
}

export const personalities = {
  cycle: {
    category: 'textbook',
    name: 'Textbook keeper',
    rule: 'Dives left 2 kicks in 3, the textbook share for your strong side, but always in the same order: left, left, right, then again.',
    decide: (v) => CYCLE[(v.kick - 1) % 3],
  },
  copycat: {
    category: 'named',
    name: 'Copycat keeper',
    rule: 'Dives left on the first kick, then dives wherever you shot last time.',
    decide: (v) => (v.shots.length ? last(v.shots) : 'L'),
  },
  reader: {
    category: 'adaptive',
    name: 'Reader',
    rule: 'Studies your shots: how often you go left, and what you did after the same one or two shots before. It dives where it expects you to shoot; when it can\'t tell, it dives left about 2 times in 3.',
    decide: reader,
  },
};

/** Rated on expected goals, so the luck of each kick doesn't decide the rating. */
export const ratingScore = (state) => expectedGoals(state);

/** Textbook: shoot left about 6 times in 10, at random, so there is no pattern to read. */
export const textbookSeat = (v, rng) => (chance(rng, SHOOT_LEFT) ? 'L' : 'R');
/** Typical: favours the strong side and tends to switch after a save. */
export const typicalSeat = (v, rng) => (chance(rng, 0.75) ? 'L' : 'R');

export const parSeats = {
  'always-left': () => 'L',
  alternate: (v) => (v.shots.length && last(v.shots) === 'L' ? 'R' : 'L'),
  'left-left-right': (v) => CYCLE[(v.kick - 1) % 3],
  // Spots a three-kick pattern in the dives and shoots the other way.
  'beat-the-pattern': (v) => (v.dives.length >= 3 ? (v.dives[v.dives.length - 3] === 'L' ? 'R' : 'L') : 'L'),
};
