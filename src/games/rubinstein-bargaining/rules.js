// Game 2 · Bargaining with a shrinking pie: rules, state and scoring.
import { clone, compareOutcome, round1, wholeInRange } from '../../lib/util.js';
import { pick, chance } from '../../lib/rng.js';

export const PIE = 100;
export const MAX_OFFERS = 10;
export const COSTS = [0.05, 0.1, 0.15, 0.2, 0.25];
export const COACH_AI_COST = 0.15;
export const INPUT_MESSAGE = 'Enter a whole number from 0 to 100.';

export function setup(rng) {
  const human = pick(rng, COSTS);
  const ai = pick(rng, COSTS);
  const opener = chance(rng, 0.5) ? 'human' : 'ai';
  return { costs: { human, ai }, opener };
}

const other = (w) => (w === 'human' ? 'ai' : 'human');

/** Who proposes offer n. The opener makes the odd offers. */
export function proposerAt(opener, n) {
  return n % 2 === 1 ? opener : other(opener);
}

/**
 * keep[n] for n = 1..10 (index 0 unused): what the proposer keeps at offer n
 * when both play the textbook strategy (section 8.1).
 */
export function keepTable(openerCost, otherCost) {
  const keep = new Array(MAX_OFFERS + 1).fill(0);
  keep[MAX_OFFERS] = PIE;
  for (let n = MAX_OFFERS - 1; n >= 1; n--) {
    const responderCost = n % 2 === 1 ? otherCost : openerCost;
    const s = Math.ceil(keep[n + 1] * (1 - responderCost) - 0.000001);
    keep[n] = PIE - s;
  }
  return keep;
}

/** keep table for this game from the true costs. */
export function keepFor(state, aiCost = state.costs.ai) {
  const c = { human: state.costs.human, ai: aiCost };
  return keepTable(c[state.opener], c[other(state.opener)]);
}

/** Least share the textbook responder accepts at offer n (exclusive of discounting). */
export function textbookAccepts(keep, n, share, responderCost) {
  if (n >= MAX_OFFERS) return true;
  return share >= keep[n + 1] * (1 - responderCost);
}

export function payoffFor(share, cost, n) {
  return round1(share * Math.pow(1 - cost, n - 1));
}

export function initialState(hidden) {
  return { costs: { ...hidden.costs }, opener: hidden.opener, rounds: [], pending: null, done: false, deal: null };
}

const offerNo = (s) => s.rounds.length + 1;

export function currentDecision(state) {
  const n = offerNo(state);
  const p = proposerAt(state.opener, n);
  if (state.pending === null) {
    if (p === 'ai') return { who: 'ai', kind: 'propose' };
    const prev = [...state.rounds].reverse().find((r) => r.proposer === 'human');
    const c = state.costs.human;
    return {
      who: 'human',
      kind: 'propose',
      prompt: `Offer ${n}: how many of the 100 points do you keep?`,
      note: 'The AI gets the rest if it accepts.',
      input: {
        type: 'number',
        min: 0,
        max: PIE,
        step: 1,
        start: prev ? prev.keep : 50,
        label: 'Points you keep',
        confirmLabel: 'Offer',
        extra: (raw) => {
          const v = wholeInRange(raw, 0, PIE);
          if (!v.ok) return '';
          return `The AI would get ${PIE - v.value}. Your ${v.value} would be worth ${payoffFor(v.value, c, n)}.`;
        },
      },
    };
  }
  if (p === 'human') return { who: 'ai', kind: 'respond' };
  const share = PIE - state.pending;
  return {
    who: 'human',
    kind: 'respond',
    prompt: `Offer ${n}: the AI keeps ${state.pending} and offers you ${share}. Accept or reject?`,
    note: `Accepting now pays you ${payoffFor(share, state.costs.human, n)}.${n === MAX_OFFERS ? ' This is the last offer: if you reject, you both get 0.' : ''}`,
    input: {
      type: 'buttons',
      options: [
        { value: 'accept', label: 'Accept', sub: `Worth ${payoffFor(share, state.costs.human, n)} to you` },
        { value: 'reject', label: 'Reject' },
      ],
    },
  };
}

export function validate(state, raw) {
  if (currentDecision(state).kind === 'respond') {
    return ['accept', 'reject'].includes(raw) ? { ok: true, value: raw } : { ok: false, message: 'Choose Accept or Reject.' };
  }
  return wholeInRange(raw, 0, PIE, INPUT_MESSAGE);
}

/** A side's view, with both costs (the AI knows yours; the textbook seat may use the AI's). */
export function view(state, side) {
  const n = offerNo(state);
  const p = proposerAt(state.opener, n);
  const mine = (w) => (w === side ? 'me' : 'opp');
  return {
    n,
    kind: state.pending === null ? (p === side ? 'propose' : null) : p === side ? null : 'respond',
    keepOffered: state.pending,
    share: state.pending === null ? null : PIE - state.pending,
    myCost: state.costs[side],
    oppCost: state.costs[other(side)],
    opener: mine(state.opener),
    history: state.rounds.map((r) => ({ n: r.n, proposer: mine(r.proposer), keep: r.keep, accepted: r.accepted })),
  };
}

/** keep table from a view's point of view. */
export function keepFromView(v) {
  return v.opener === 'me' ? keepTable(v.myCost, v.oppCost) : keepTable(v.oppCost, v.myCost);
}

export function apply(state, move) {
  const s = clone(state);
  const n = offerNo(s);
  const p = proposerAt(s.opener, n);
  if (s.pending === null) {
    s.pending = Number(p === 'human' ? move.human : move.ai);
    if (move.timedOut) s.pendingTimedOut = true;
    return s;
  }
  const answer = p === 'human' ? move.ai : move.human;
  const accepted = answer === 'accept';
  s.rounds.push({ n, proposer: p, keep: s.pending, accepted, timedOut: !!move.timedOut || !!s.pendingTimedOut });
  delete s.pendingTimedOut;
  if (accepted) {
    const share = { [p]: s.pending, [other(p)]: PIE - s.pending };
    s.deal = { n, share, pay: [payoffFor(share.human, s.costs.human, n), payoffFor(share.ai, s.costs.ai, n)] };
    s.done = true;
  } else if (n >= MAX_OFFERS) {
    s.done = true;
  }
  s.pending = null;
  return s;
}

export function isOver(state) {
  return state.done;
}

export function totalRounds() {
  return MAX_OFFERS;
}

export function roundNumber(state) {
  return Math.min(MAX_OFFERS, offerNo(state));
}

export function score(state) {
  const [you, ai] = state.deal ? state.deal.pay : [0, 0];
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove(state) {
  const d = currentDecision(state);
  if (d.kind === 'respond') return offerNo(state) >= MAX_OFFERS ? 'accept' : 'reject';
  const prev = [...state.rounds].reverse().find((r) => r.proposer === 'human');
  return prev ? prev.keep : 50;
}
