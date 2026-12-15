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

export const bully = make(
  (v, rng) => chance(rng, 0.5),
  (v, rng) => chance(rng, 0.9),
  (v, rng) => chance(rng, 0.8),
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

export const adaptive = make(
  (v, rng) => {
    if (v.round <= 2) return false;
    const burned = v.history.some((h) => (h.myCommit && !h.oppCommit && h.opp === 'straight') || (h.myCommit && h.oppCommit));
    if (burned) return false;
    return chance(rng, 0.3);
  },
  () => true,
  (v, rng) => chance(rng, estimateQ(v) < 0.1 ? 0.9 : 0.05),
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
    rule: 'Commits half the time and rarely swerves.',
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
    rule: 'Watches how often you go straight. It goes straight almost every time if you rarely do, and commits now and then unless you have called its bluff.',
    decide: adaptive,
  },
};

export const textbookSeat = textbook;
export const typicalSeat = typical;
