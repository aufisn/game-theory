// Game 6 · Winner's curse ("acquire a company"): rules, state and scoring.
import { clone, round1, sum, wholeInRange } from '../../lib/util.js';
import { randInt } from '../../lib/rng.js';

export const DEALS = 8;
export const MULT = 1.5;
export const INPUT_MESSAGE = 'Enter a whole number from 0 to 100.';
export const NO_OFFER = 'none';

/** Expected points for an offer b before V is known (section 4). */
export const expected = (b) => (-b * (b + 1)) / 404;

export function setup(rng) {
  return { values: Array.from({ length: DEALS }, () => randInt(rng, 0, 100)) };
}

export function initialState(hidden) {
  return { values: [...hidden.values], rounds: [] };
}

/** Result of offer b against value V: [you, seller, accepted]. */
export function deal(b, V) {
  if (b === NO_OFFER || b === null) return [0, 0, false];
  if (b >= V) return [round1(MULT * V - b), round1(b - V), true];
  return [0, 0, false];
}

export function currentDecision(state) {
  const n = state.rounds.length + 1;
  return {
    who: 'human',
    kind: 'offer',
    prompt: `Deal ${n}: make one offer for the company.`,
    note: "The company is worth between 0 and 100 to its owner, every value equally likely. In your hands it will be worth 1.5 times what it's worth to the owner. The owner knows the exact value. Make one offer.",
    input: {
      type: 'number',
      min: 0,
      max: 100,
      step: 1,
      start: 50,
      label: 'Your offer',
      confirmLabel: 'Offer',
    },
  };
}

export function validate(state, raw) {
  return wholeInRange(raw, 0, 100, INPUT_MESSAGE);
}

/** The seat's view: deals so far, without the hidden values to come. */
export function view(state) {
  return { deal: state.rounds.length + 1, history: state.rounds.map((r) => ({ offer: r.offer, value: r.value, accepted: r.accepted })) };
}

export function apply(state, move) {
  const s = clone(state);
  const n = s.rounds.length + 1;
  const V = s.values[n - 1];
  const timedOut = !!move.timedOut || move.human === NO_OFFER;
  const offer = timedOut ? null : Number(move.human);
  const [you, seller, accepted] = deal(offer === null ? NO_OFFER : offer, V);
  s.rounds.push({ n, offer, value: V, accepted, pay: [you, seller], timedOut });
  return s;
}

export function isOver(state) {
  return state.rounds.length >= DEALS;
}

export function totalRounds() {
  return DEALS;
}

export function roundNumber(state) {
  return Math.min(DEALS, state.rounds.length + 1);
}

export function score(state) {
  return {
    you: round1(sum(state.rounds.map((r) => r.pay[0]))),
    ai: round1(sum(state.rounds.map((r) => r.pay[1]))),
    outcome: 'na',
  };
}

export function timeoutMove() {
  return NO_OFFER;
}
