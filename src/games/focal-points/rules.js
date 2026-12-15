// Game 9 · Focal points: rules, state and scoring.
import { clone, sum, wholeInRange } from '../../lib/util.js';
import { shuffle } from '../../lib/rng.js';
import { BANK, byPuzzleId } from './bank.js';

export const PUZZLES = 10;
export const POINTS = 10;
export const NO_PICK = 'none';

/** Draw ten puzzles, preferring ones not seen in the last two games (section 2). */
export function setup(rng, opts, ctx = {}) {
  const seen = new Set();
  for (const h of ctx.recentHidden || []) for (const id of (h && h.puzzles) || []) seen.add(id);
  const fresh = shuffle(rng, BANK.map((p) => p.id).filter((id) => !seen.has(id)));
  const rest = shuffle(rng, BANK.map((p) => p.id).filter((id) => seen.has(id)));
  return { puzzles: [...fresh, ...rest].slice(0, PUZZLES) };
}

export function initialState(hidden) {
  return { puzzles: [...hidden.puzzles], rounds: [] };
}

export const puzzleAt = (state, i = state.rounds.length) => byPuzzleId[state.puzzles[i]];

/** Do two picks match on this puzzle? (5.1) */
export function matches(p, a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return false;
  if (p.type === 'coins') return a + b === 10;
  return a === b;
}

export function currentDecision(state) {
  const p = puzzleAt(state);
  const n = state.rounds.length + 1;
  const base = {
    who: 'both',
    kind: 'pick',
    prompt: p.prompt,
    note: p.type === 'coins' ? 'You and the AI each claim some coins. You both score 10 if your claims add up to exactly 10.' : 'You and the AI each pick one. You both score 10 if you pick the same.',
    puzzle: n,
  };
  if (p.type === 'number' || p.type === 'coins') {
    return { ...base, input: { type: 'number', min: p.min, max: p.max, step: 1, start: null, label: p.type === 'coins' ? 'Coins you claim' : 'Your number', confirmLabel: 'Lock in' } };
  }
  return { ...base, input: { type: 'select', layout: p.layout || 'list', preselect: null, confirmLabel: 'Lock in', options: p.options.map((o) => ({ value: o, label: o })) } };
}

export function validate(state, raw) {
  const p = puzzleAt(state);
  if (p.type === 'number' || p.type === 'coins') return wholeInRange(raw, p.min, p.max, `Enter a whole number from ${p.min} to ${p.max}.`);
  return p.options.includes(raw) ? { ok: true, value: raw } : { ok: false, message: 'Choose one of the options.' };
}

export function view(state, side) {
  const other = side === 'human' ? 'ai' : 'human';
  return {
    index: state.rounds.length,
    puzzle: puzzleAt(state),
    history: state.rounds.map((r) => ({ puzzle: byPuzzleId[r.puzzleId], my: r.pick[side], opp: r.pick[other], matched: r.matched })),
  };
}

export function apply(state, move) {
  const s = clone(state);
  const p = puzzleAt(s);
  const timedOut = !!move.timedOut || move.human === NO_PICK;
  const pick = { human: timedOut ? null : move.human, ai: move.ai };
  const matched = !timedOut && matches(p, pick.human, pick.ai);
  s.rounds.push({ n: s.rounds.length + 1, puzzleId: p.id, pick, matched, pay: matched ? [POINTS, POINTS] : [0, 0], timedOut });
  return s;
}

export function isOver(state) {
  return state.rounds.length >= PUZZLES;
}

export function totalRounds() {
  return PUZZLES;
}

export function roundNumber(state) {
  return Math.min(PUZZLES, state.rounds.length + 1);
}

export function score(state) {
  return { you: sum(state.rounds.map((r) => r.pay[0])), ai: sum(state.rounds.map((r) => r.pay[1])), outcome: 'na' };
}

export function timeoutMove() {
  return NO_PICK;
}
