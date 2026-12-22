// Game 12 · Oasis auction (common value, first price): rules, state and scoring.
import { clone, compareOutcome, round1, sum, wholeInRange } from '../../lib/util.js';
import { randInt, chance } from '../../lib/rng.js';

export const AUCTIONS = 8;
export const LOW = 50;
export const HIGH = 150;
export const NOISE = 25; // each estimate is the true value plus or minus up to 25
export const MAX_BID = 150;
export const INPUT_MESSAGE = 'Enter a whole number from 0 to 150.';

export function setup(rng) {
  const values = [];
  const est = { human: [], ai: [] };
  for (let i = 0; i < AUCTIONS; i++) {
    const v = randInt(rng, LOW, HIGH);
    values.push(v);
    est.human.push(v + randInt(rng, -NOISE, NOISE));
    est.ai.push(v + randInt(rng, -NOISE, NOISE));
  }
  return { values, est };
}

export function initialState(hidden) {
  return { values: [...hidden.values], est: { human: [...hidden.est.human], ai: [...hidden.est.ai] }, rounds: [] };
}

const aucNo = (s) => s.rounds.length + 1;

/** Result of one auction: [you, AI, winner]. A bid of 0 is no bid. Ties go to a coin flip (coin true: you). */
export function settle(bidYou, bidAi, value, coin) {
  if (!bidYou && !bidAi) return [0, 0, null];
  const you = bidYou > bidAi || (bidYou === bidAi && coin);
  return you ? [value - bidYou, 0, 'human'] : [0, value - bidAi, 'ai'];
}

export function currentDecision(state) {
  const n = aucNo(state);
  const e = state.est.human[n - 1];
  return {
    who: 'both',
    kind: 'bid',
    prompt: `Oasis ${n} of ${AUCTIONS}: your estimate is ${e}. What do you bid?`,
    note: `The oasis is worth the same to you and the AI, somewhere from ${LOW} to ${HIGH}. Your estimate is within ${NOISE} of the true value either way, and the AI has its own estimate, just as rough. You both bid in secret; the higher bid wins and pays its bid. Bid 0 to stay out.`,
    input: { type: 'number', min: 0, max: MAX_BID, step: 1, start: e, label: 'Your bid', confirmLabel: 'Bid' },
  };
}

export function validate(state, raw) {
  return wholeInRange(raw, 0, MAX_BID, INPUT_MESSAGE);
}

/** A side's view: its own estimate now, and the bids and true values of past auctions. */
export function view(state, side) {
  const other = side === 'ai' ? 'human' : 'ai';
  const n = aucNo(state);
  return {
    auction: n,
    estimate: state.est[side][n - 1],
    history: state.rounds.map((r) => ({ myBid: r.bid[side], oppBid: r.bid[other], value: r.value, myEstimate: r.est[side], winner: r.winner === side ? 'me' : r.winner ? 'opp' : null })),
  };
}

export function apply(state, move, rng) {
  const s = clone(state);
  const n = aucNo(s);
  const bid = { human: move.timedOut ? 0 : Number(move.human), ai: Number(move.ai) };
  const value = s.values[n - 1];
  const coin = bid.human === bid.ai && bid.human > 0 ? chance(rng, 0.5) : false;
  const [you, ai, winner] = settle(bid.human, bid.ai, value, coin);
  s.rounds.push({ n, bid, value, est: { human: s.est.human[n - 1], ai: s.est.ai[n - 1] }, winner, pay: [you, ai], tie: bid.human === bid.ai && bid.human > 0, timedOut: !!move.timedOut });
  return s;
}

export function isOver(state) {
  return state.rounds.length >= AUCTIONS;
}

export function totalRounds() {
  return AUCTIONS;
}

export function roundNumber(state) {
  return Math.min(AUCTIONS, aucNo(state));
}

export function score(state) {
  const you = round1(sum(state.rounds.map((r) => r.pay[0])));
  const ai = round1(sum(state.rounds.map((r) => r.pay[1])));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove() {
  return 0;
}
