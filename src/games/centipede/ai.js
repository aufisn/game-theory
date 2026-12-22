// Game 16 · The AI players, and the seats the rating compares you with.
import { chance } from '../../lib/rng.js';

/** Which of your own moves in a pot this is: 0 for your first, 1 for your second, 2 for your third. */
export const moveIndex = (v) => Math.floor((v.turn - 1) / 2);
/** The last turn this side can move at in the pot. */

/**
 * The Reader's plan for this pot, from how earlier pots went: punish (you took
 * at your first chance last pot, so it takes at its first chance) and shift
 * (how many of its own moves earlier than its last it takes, one more for each
 * pot in a row where you didn't take at all).
 */
export function readerPlan(history) {
  let punish = false;
  let shift = 0;
  for (const h of history) {
    if (h.takenBy === 'opp') {
      const yourMove = h.iStarted ? (h.takenAt - 2) / 2 : (h.takenAt - 1) / 2;
      punish = yourMove === 0;
      shift = 0;
    } else {
      punish = false;
      shift += 1;
    }
  }
  return { punish, shift };
}

export function reader(v) {
  const own = v.iStarted ? [1, 3, 5] : [2, 4, 6];
  const { punish, shift } = readerPlan(v.history);
  const at = punish ? own[0] : own[Math.max(0, 2 - shift)];
  return v.turn >= at ? 'take' : 'pass';
}

export const personalities = {
  logician: {
    category: 'textbook',
    name: 'Logician',
    rule: 'Works backward from the last turn, where taking always pays more, and concludes it should take at its very first chance. It does, every pot.',
    decide: () => 'take',
  },
  'late-taker': {
    category: 'named',
    name: 'Late taker',
    rule: 'Passes while the pot is small and takes at its first turn from turn 5 on.',
    decide: (v) => (v.turn >= 5 ? 'take' : 'pass'),
  },
  reader: {
    category: 'adaptive',
    name: 'Reader',
    rule: "Passes until its last turn, if you've earned it. If you took at your first chance in the last pot, it takes at its first chance. For each pot in a row where you didn't take at all, it takes one of its turns earlier, to squeeze a player who only ever passes.",
    decide: reader,
  },
};

/** Textbook: backward induction says take at your first chance. */
export const textbookSeat = () => 'take';
/** Typical player: passes early, grows nervous near the end. */
export const typicalSeat = (v, rng) => (chance(rng, [0.85, 0.6, 0.3][moveIndex(v)]) ? 'pass' : 'take');

export const parSeats = {
  'pass-once': (v) => (moveIndex(v) >= 1 ? 'take' : 'pass'),
  'pass-twice': (v) => (moveIndex(v) >= 2 ? 'take' : 'pass'),
  'never-take': () => 'pass',
};
