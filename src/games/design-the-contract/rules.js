// Game 14 · Design the contract (screening): rules, state and scoring.
import { clone, round1, sum } from '../../lib/util.js';

export const HIRES = 8;
export const SUMMIT = 20; // what reaching the summit is worth to you
export const RESERVE = 4; // a guide signs only if the contract is worth at least this to them on average
export const CHANCE = { expert: 0.9, novice: 0.1 }; // true chance of reaching the summit
export const CONTRACTS = [
  { id: 'flat7', base: 7, bonus: 0 },
  { id: 'b5x3', base: 5, bonus: 3 },
  { id: 'b3x6', base: 3, bonus: 6 },
  { id: 'b1x9', base: 1, bonus: 9 },
  { id: 'b0x12', base: 0, bonus: 12 },
];
export const NO_CONTRACT = 'none';
export const byContract = Object.fromEntries(CONTRACTS.map((c) => [c.id, c]));

export const contractLabel = (c) => (c.bonus ? `${c.base} now + ${c.bonus} at the summit` : `${c.base} flat`);
/** What a contract is worth on average to a guide who believes their chance is p. */
export const guideWorth = (c, p) => round1(c.base + p * c.bonus);
/** Your average points if a guide of this type signs (before the climb). */
export const yourExpected = (c, type) => round1(CHANCE[type] * (SUMMIT - c.bonus) - c.base);

/** Hidden draws: who applies (u) and how the climb goes (w), one pair per hire. */
export function setup(rng) {
  return { u: Array.from({ length: HIRES }, () => rng()), w: Array.from({ length: HIRES }, () => rng()) };
}

export function initialState(hidden) {
  return { u: [...hidden.u], w: [...hidden.w], rounds: [], pending: null };
}

const hireNo = (s) => s.rounds.length + 1;

export function currentDecision(state) {
  const n = hireNo(state);
  if (state.pending) return { who: 'ai', kind: 'answer' };
  return {
    who: 'human',
    kind: 'offer',
    prompt: `Hire ${n} of ${HIRES}: which contract do you post for a guide?`,
    note: `Reaching the summit is worth ${SUMMIT} to you. The guide who answers is an expert (reaches the summit 9 times in 10) or a novice (1 time in 10), and you can't tell which: both say they're experts. A guide signs only if the contract is worth at least ${RESERVE} to them on average.`,
    input: {
      type: 'buttons',
      options: CONTRACTS.map((c) => ({ value: c.id, label: contractLabel(c), sub: c.bonus ? `Pays ${c.base} whatever happens, plus ${c.bonus} if you reach the summit` : `Pays ${c.base} whatever happens` })),
    },
  };
}

export function validate(state, value) {
  return byContract[value] ? { ok: true, value } : { ok: false, message: 'Choose a contract.' };
}

/** The guides' view: the contract on offer, past hires, and this hire's draw (theirs alone). */
export function view(state, side) {
  const n = hireNo(state);
  const v = {
    hire: n,
    contract: state.pending,
    history: state.rounds.map((r) => ({ contract: r.contract, type: r.type, signed: r.signed, summit: r.summit })),
  };
  if (side === 'ai') v.u = state.u[n - 1];
  return v;
}

export function apply(state, move) {
  const s = clone(state);
  const n = hireNo(s);
  if (!s.pending) {
    if (move.timedOut || move.human === NO_CONTRACT || !byContract[move.human]) {
      s.rounds.push({ n, contract: null, type: null, signed: false, summit: false, pay: [0, 0], expected: 0, timedOut: true });
      return s;
    }
    s.pending = move.human;
    return s;
  }
  const c = byContract[s.pending];
  const { type, sign } = move.ai;
  const summit = sign && s.w[n - 1] < CHANCE[type];
  const pay = sign ? [round1((summit ? SUMMIT - c.bonus : 0) - c.base), round1(c.base + (summit ? c.bonus : 0))] : [0, 0];
  s.rounds.push({ n, contract: s.pending, type, signed: !!sign, summit, pay, expected: sign ? yourExpected(c, type) : 0, timedOut: false });
  s.pending = null;
  return s;
}

export function isOver(state) {
  return state.rounds.length >= HIRES;
}

export function totalRounds() {
  return HIRES;
}

export function roundNumber(state) {
  return Math.min(HIRES, hireNo(state));
}

export function score(state) {
  return {
    you: round1(sum(state.rounds.map((r) => r.pay[0]))),
    ai: round1(sum(state.rounds.map((r) => r.pay[1]))),
    outcome: 'na',
  };
}

export function timeoutMove() {
  return NO_CONTRACT;
}
