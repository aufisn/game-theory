// Game 1 · Repeated prisoner's dilemma: rules, state and scoring.
import { clone, compareOutcome, sum } from '../../lib/util.js';

export const PAYOFF = {
  CC: [3, 3],
  CD: [0, 5],
  DC: [5, 0],
  DD: [1, 1],
};
export const MIN_ROUNDS = 5;
export const MAX_ROUNDS = 30;
export const END_CHANCE = 0.25;
export const FLIP_CHANCE = 0.05;

/** Points for (you, AI) given executed moves. */
export function payoff(you, ai) {
  return PAYOFF[you + ai].slice();
}

/** Draw the hidden game length L (section 3.1). */
export function drawLength(setupRng) {
  let L = MIN_ROUNDS;
  while (L < MAX_ROUNDS) {
    if (setupRng() < END_CHANCE) break;
    L += 1;
  }
  return L;
}

export function setup(setupRng, options) {
  return { L: drawLength(setupRng) };
}

export function initialState(hidden, options) {
  return { L: hidden.L, mistakes: options.mistakes === 'on', rounds: [] };
}

export function currentDecision(state) {
  return {
    who: 'both',
    kind: 'move',
    prompt: 'Cooperate or defect?',
    input: {
      type: 'buttons',
      options: [
        { value: 'C', label: 'Cooperate' },
        { value: 'D', label: 'Defect' },
      ],
    },
  };
}

export function validate(state, value) {
  return value === 'C' || value === 'D' ? { ok: true, value } : { ok: false, message: 'Choose Cooperate or Defect.' };
}

/**
 * What one side may see: its own chosen and executed moves, and the other
 * side's executed moves only (never intentions, never the current move).
 */
export function view(state, side) {
  const other = side === 'ai' ? 'human' : 'ai';
  return {
    round: state.rounds.length + 1,
    mistakes: state.mistakes,
    my: state.rounds.map((r) => r[side].exec),
    myChosen: state.rounds.map((r) => r[side].chosen),
    opp: state.rounds.map((r) => r[other].exec),
  };
}

function flip(m) {
  return m === 'C' ? 'D' : 'C';
}

export function apply(state, move, noiseRng) {
  const s = clone(state);
  const exec = (m) => {
    if (!s.mistakes) return { chosen: m, exec: m, flipped: false };
    const f = noiseRng() < FLIP_CHANCE;
    return { chosen: m, exec: f ? flip(m) : m, flipped: f };
  };
  const human = exec(move.human);
  const ai = exec(move.ai);
  const [you, aiPts] = payoff(human.exec, ai.exec);
  s.rounds.push({ n: s.rounds.length + 1, human, ai, pay: [you, aiPts], timedOut: !!move.timedOut });
  return s;
}

export function isOver(state) {
  return state.rounds.length >= state.L;
}

export function score(state) {
  const you = sum(state.rounds.map((r) => r.pay[0]));
  const ai = sum(state.rounds.map((r) => r.pay[1]));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove(state) {
  const last = state.rounds[state.rounds.length - 1];
  return last ? last.human.chosen : 'C';
}
