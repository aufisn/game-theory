// Game 3 · Ultimatum game with a dictator round: rules, state and scoring.
import { clone, compareOutcome, sum, wholeInRange } from '../../lib/util.js';

export const ROUNDS = 7;
export const PIE = 100;
export const INPUT_MESSAGE = 'Enter a whole number from 0 to 100.';

/** Who proposes in round n (1-based). */
export function roundType(n) {
  if (n === 1) return 'dictator';
  return n % 2 === 0 ? 'human' : 'ai';
}

export function setup() {
  return {};
}

export function initialState() {
  return { rounds: [], pending: null };
}

const roundNo = (s) => s.rounds.length + 1;

export function currentDecision(state) {
  const n = roundNo(state);
  const t = roundType(n);
  if (t === 'dictator') {
    return {
      who: 'human',
      kind: 'gift',
      prompt: 'Dictator round: how many of the 100 points do you give the AI?',
      note: "Why this round: it shows what you give when the AI can't say no. Later rounds compare it with what you offer when it can. These points are recorded but don't count toward either score, so giving costs you nothing here.",
      input: { type: 'number', min: 0, max: PIE, step: 1, start: 50, label: 'Points to give the AI', confirmLabel: 'Give' },
    };
  }
  if (t === 'human') {
    if (state.pending === null) {
      return {
        who: 'human',
        kind: 'propose',
        prompt: 'You propose. How many of the 100 points do you offer the AI?',
        note: 'If the AI accepts, you keep the rest. If it rejects, you both get 0 this round.',
        input: { type: 'number', min: 0, max: PIE, step: 1, start: 50, label: 'Points to offer the AI', confirmLabel: 'Offer' },
      };
    }
    return { who: 'ai', kind: 'respond' };
  }
  if (state.pending === null) return { who: 'ai', kind: 'propose' };
  const x = state.pending;
  return {
    who: 'human',
    kind: 'respond',
    prompt: `The AI offers you ${x} of the 100 points. Accept or reject?`,
    note: `Accept: you get ${x}, the AI gets ${PIE - x}. Reject: you both get 0.`,
    input: {
      type: 'buttons',
      options: [
        { value: 'accept', label: 'Accept', sub: `You ${x}, AI ${PIE - x}` },
        { value: 'reject', label: 'Reject', sub: 'You 0, AI 0' },
      ],
    },
  };
}

export function validate(state, raw) {
  const d = currentDecision(state);
  if (d.kind === 'respond') {
    return ['accept', 'reject'].includes(raw) ? { ok: true, value: raw } : { ok: false, message: 'Choose Accept or Reject.' };
  }
  return wholeInRange(raw, 0, PIE, INPUT_MESSAGE);
}

/**
 * A side's view. kind is what that side must decide now; offer is the pending
 * offer when responding. History is from this side's point of view.
 */
export function view(state, side) {
  const n = roundNo(state);
  const t = roundType(n);
  const mine = side === 'human' ? 'human' : 'ai';
  let kind = null;
  if (t === 'dictator') kind = 'gift';
  else if (state.pending === null) kind = t === mine ? 'propose' : null;
  else kind = t === mine ? null : 'respond';
  return {
    round: n,
    kind,
    offer: state.pending,
    history: state.rounds
      .filter((r) => r.type !== 'dictator')
      .map((r) => ({ n: r.n, proposer: r.type === mine ? 'me' : 'opp', offer: r.offer, accepted: r.accepted })),
  };
}

function close(s, type, offer, accepted, timedOut) {
  const n = roundNo(s);
  let pay = [0, 0];
  if (type === 'dictator') pay = [PIE - offer, offer];
  else if (accepted) pay = type === 'human' ? [PIE - offer, offer] : [offer, PIE - offer];
  s.rounds.push({ n, type, offer, accepted: type === 'dictator' ? true : accepted, pay, counts: type !== 'dictator', timedOut: !!timedOut || !!s.pendingTimedOut });
  s.pending = null;
  delete s.pendingTimedOut;
  return s;
}

export function apply(state, move) {
  const s = clone(state);
  const n = roundNo(s);
  const t = roundType(n);
  if (t === 'dictator') return close(s, t, Number(move.human), true, move.timedOut);
  if (s.pending === null) {
    s.pending = Number(t === 'human' ? move.human : move.ai);
    if (move.timedOut) s.pendingTimedOut = true;
    return s;
  }
  const answer = t === 'human' ? move.ai : move.human;
  return close(s, t, s.pending, answer === 'accept', move.timedOut);
}

export function isOver(state) {
  return state.rounds.length >= ROUNDS;
}

export function totalRounds() {
  return ROUNDS;
}

export function roundNumber(state) {
  return Math.min(ROUNDS, roundNo(state));
}

export function score(state) {
  const counted = state.rounds.filter((r) => r.counts);
  const you = sum(counted.map((r) => r.pay[0]));
  const ai = sum(counted.map((r) => r.pay[1]));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove(state) {
  return currentDecision(state).kind === 'respond' ? 'accept' : 50;
}
