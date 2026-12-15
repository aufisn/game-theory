// Game 4 · AI personalities. decide(view) answers the commit phase or the choice phase.
import { chance } from '../../lib/rng.js';

/** Helper: build a personality from three rules. */
function make(commitP, swerveIfOppCommitted, freeStraight) {
  return (view, rng) => {
    if (view.phase === 'commit') return commitP(view, rng) ? 'commit' : 'no';
    if (view.oppCommit) return swerveIfOppCommitted(view, rng) ? 'swerve' : 'straight';
    return freeStraight(view, rng) ? 'straight' : 'swerve';
  };
}

export const textbook = make(
  () => false,
  () => true,
  (v, rng) => chance(rng, 0.1),
);

export const typical = make(
  (v, rng) => chance(rng, 0.2),
  (v, rng) => chance(rng, 0.85),
  (v, rng) => chance(rng, 0.35),
);

/** Bully: commits in odd rounds, goes straight in every free choice, and swerves only when you commit. */
export const bully = make(
  (v) => v.round % 2 === 1,
  () => true,
  () => true,
);

export const turnTaker = make(
  () => false,
  () => true,
  (v) => v.round % 2 === 1,
);

/** Adaptive estimate q of how often the other side goes straight in free choices. */
export function estimateQ(view) {
  const free = view.history.filter((h) => h.free);
  if (free.length < 2) return 0.35;
  return free.filter((h) => h.opp === 'straight').length / free.length;
}

/** True once the other side has gone straight into the AI's commitment or committed in the same round. */
export const calledBluff = (v) => v.history.some((h) => (h.myCommit && !h.oppCommit && h.opp === 'straight') || (h.myCommit && h.oppCommit));

/** Share of the other side's choices (free or against a commitment) that were Swerve. */
export function swerveRate(view) {
  const own = view.history.filter((h) => !h.oppCommit);
  if (!own.length) return 0;
  return own.filter((h) => h.opp === 'swerve').length / own.length;
}

/**
 * Adaptive (no randomness): from round 3 it commits against an opponent who
 * swerves at least half the time, until its bluff is called. In free choices
 * it goes straight against an opponent who rarely does (q under 0.3).
 */
export const adaptive = make(
  (v) => v.round >= 3 && !calledBluff(v) && swerveRate(v) >= 0.5,
  () => true,
  (v) => estimateQ(v) < 0.3,
);

export const personalities = {
  textbook: {
    category: 'textbook',
    name: 'Textbook',
    rule: 'Never commits, always swerves when you commit, and otherwise goes straight 1 time in 10.',
    decide: textbook,
  },
  typical: {
    category: 'human',
    name: 'Typical driver',
    rule: 'Commits 1 time in 5, usually swerves when you commit, and goes straight about a third of the time otherwise.',
    decide: typical,
  },
  bully: {
    category: 'named',
    name: 'Bully',
    rule: 'Commits in every odd round, always goes straight when free to choose, and swerves only when you commit.',
    decide: bully,
  },
  'turn-taker': {
    category: 'named',
    name: 'Turn-taker',
    rule: 'Never commits; goes straight in odd rounds and swerves in even rounds.',
    decide: turnTaker,
  },
  adaptive: {
    category: 'adaptive',
    name: 'Adaptive',
    rule: 'Reads how tough you are. From round 3 it commits whenever you have swerved at least half the time, until you call its bluff. When free to choose it goes straight if you rarely do, and swerves if you often do.',
    decide: adaptive,
  },
};

export const textbookSeat = textbook;
export const typicalSeat = typical;

const fixed = (commit, free, vsCommit) => (v) => {
  if (v.phase === 'commit') return commit(v) ? 'commit' : 'no';
  if (v.oppCommit) return vsCommit;
  return free;
};

/** Standard strategies for the rating (01-app-wide.md, 8.4). */
export const parSeats = {
  'always-commit': fixed(() => true, 'straight', 'swerve'),
  'firm': fixed(() => false, 'straight', 'swerve'),
  'always-swerve': fixed(() => false, 'swerve', 'swerve'),
  'commit-in-even-rounds': fixed((v) => v.round % 2 === 0, 'swerve', 'swerve'),
};
