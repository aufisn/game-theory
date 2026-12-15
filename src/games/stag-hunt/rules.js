// Game 7 · Stag hunt: rules, state and scoring.
import { clone, compareOutcome, sum } from '../../lib/util.js';

export const ROUNDS = 10;
export const PAYOFF = { SS: [4, 4], SH: [0, 3], HS: [3, 0], HH: [3, 3] };

export function payoff(you, ai) {
  return PAYOFF[you + ai].slice();
}

export function setup() {
  return {};
}

export function initialState() {
  return { rounds: [] };
}

export function currentDecision() {
  return {
    who: 'both',
    kind: 'hunt',
    prompt: 'Hunt the stag or the hare?',
    input: {
      type: 'buttons',
      options: [
        { value: 'S', label: 'Stag', sub: '4 if the AI hunts stag too, else 0' },
        { value: 'H', label: 'Hare', sub: '3 whatever happens' },
      ],
    },
  };
}

export function validate(state, value) {
  return value === 'S' || value === 'H' ? { ok: true, value } : { ok: false, message: 'Choose Stag or Hare.' };
}

export function view(state, side) {
  const other = side === 'ai' ? 'human' : 'ai';
  return { round: state.rounds.length + 1, my: state.rounds.map((r) => r[side]), opp: state.rounds.map((r) => r[other]) };
}

export function apply(state, move) {
  const s = clone(state);
  s.rounds.push({ n: s.rounds.length + 1, human: move.human, ai: move.ai, pay: payoff(move.human, move.ai), timedOut: !!move.timedOut });
  return s;
}

export function isOver(state) {
  return state.rounds.length >= ROUNDS;
}

export function totalRounds() {
  return ROUNDS;
}

export function score(state) {
  const you = sum(state.rounds.map((r) => r.pay[0]));
  const ai = sum(state.rounds.map((r) => r.pay[1]));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove() {
  return 'H';
}
