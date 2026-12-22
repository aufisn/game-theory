// Game 15 · Penalty kicks (mixed strategies): rules, state and scoring.
import { clone, round1, sum } from '../../lib/util.js';

export const KICKS = 12;
/** Chance of a goal: GOAL[shot][dive]. Your left is your strong side. */
export const GOAL = { L: { L: 0.5, R: 0.95 }, R: { L: 0.9, R: 0.2 } };
/** The equilibrium mix: shoot left this often; the keeper dives left this often. */
export const SHOOT_LEFT = 0.61;
export const DIVE_LEFT = 0.65;
export const SIDE = { L: 'Left', R: 'Right' };

export const goalChance = (shot, dive) => GOAL[shot][dive];

/** Hidden draws: how each kick goes, the same for every seat. */
export function setup(rng) {
  return { w: Array.from({ length: KICKS }, () => rng()) };
}

export function initialState(hidden) {
  return { w: [...hidden.w], rounds: [] };
}

const kickNo = (s) => s.rounds.length + 1;

export function currentDecision(state) {
  const n = kickNo(state);
  return {
    who: 'both',
    kind: 'shoot',
    prompt: `Kick ${n} of ${KICKS}: shoot left or right?`,
    note: 'Left is your strong side. The keeper dives at the same moment, guessing. Shooting left scores 95% of the time if the keeper dives right, 50% if it guesses left. Shooting right scores 90% if it dives left, 20% if it guesses right.',
    input: {
      type: 'buttons',
      options: [
        { value: 'L', label: 'Shoot left', sub: 'Your strong side: 95% or 50%' },
        { value: 'R', label: 'Shoot right', sub: 'Your weak side: 90% or 20%' },
      ],
    },
  };
}

export function validate(state, value) {
  return value === 'L' || value === 'R' ? { ok: true, value } : { ok: false, message: 'Choose left or right.' };
}

/** The keeper sees your past shots and its own past dives. */
export function view(state, side) {
  return {
    kick: kickNo(state),
    shots: state.rounds.map((r) => r.shot),
    dives: state.rounds.map((r) => r.dive),
    side,
  };
}

export function apply(state, move) {
  const s = clone(state);
  const n = kickNo(s);
  const shot = move.timedOut ? 'L' : move.human;
  const dive = move.ai;
  const p = goalChance(shot, dive);
  const goal = s.w[n - 1] < p;
  s.rounds.push({ n, shot, dive, chance: p, goal, pay: [goal ? 1 : 0, goal ? 0 : 1], expected: p, timedOut: !!move.timedOut });
  return s;
}

export function isOver(state) {
  return state.rounds.length >= KICKS;
}

export function totalRounds() {
  return KICKS;
}

export function roundNumber(state) {
  return Math.min(KICKS, kickNo(state));
}

/** You: goals scored. AI: saves (and misses). Not compared: the rating carries the result. */
export function score(state) {
  return { you: sum(state.rounds.map((r) => r.pay[0])), ai: sum(state.rounds.map((r) => r.pay[1])), outcome: 'na' };
}

export const expectedGoals = (state) => round1(sum(state.rounds.map((r) => r.expected)));

export function timeoutMove() {
  return 'L';
}
