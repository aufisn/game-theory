// Game 10 · Hotelling's location game with a pricing phase: rules, state and scoring.
import { clone, compareOutcome, round1, sum, parseWhole } from '../../lib/util.js';
import { revenue, sales, SPOTS } from './calc.js';

export const ROUNDS = 10;
export const PHASE2_FROM = 6;
export const PRICE_NAMES = { 1: 'Low', 2: 'Medium', 3: 'High' };
export const PHASE2_INTRO = 'From now on you also set a price. Customers pay the price plus 0.5 for each step they walk, and buy from whoever is cheaper for them.';

export function setup() {
  return {};
}

export function initialState() {
  return { rounds: [], step: 'spot', spots: null };
}

const roundNo = (s) => s.rounds.length + 1;
export const phaseOf = (n) => (n >= PHASE2_FROM ? 2 : 1);

const lastOf = (s, side, key) => {
  const r = s.rounds[s.rounds.length - 1];
  return r && r[key] ? r[key][side] : null;
};

export function currentDecision(state) {
  const n = roundNo(state);
  if (state.step === 'spot') {
    const prev = lastOf(state, 'human', 'spot');
    return {
      who: 'both',
      kind: 'spot',
      prompt: `Round ${n}: where do you set up on the street?`,
      note: n === PHASE2_FROM ? PHASE2_INTRO : phaseOf(n) === 1 ? 'Prices are fixed at 1. Each customer buys from the nearer seller.' : 'Spots are revealed before you both set prices.',
      input: {
        type: 'select',
        layout: 'street',
        preselect: prev,
        confirmLabel: 'Lock in',
        options: Array.from({ length: SPOTS }, (_, i) => ({ value: i, label: String(i) })),
      },
    };
  }
  const sp = state.spots;
  return {
    who: 'both',
    kind: 'price',
    prompt: `Round ${n}: you're at ${sp.human}, the AI is at ${sp.ai}. What price do you charge?`,
    note: 'Customers pay the price plus 0.5 for each step they walk.',
    input: {
      type: 'buttons',
      options: [1, 2, 3].map((p) => ({ value: p, label: PRICE_NAMES[p], sub: String(p) })),
    },
  };
}

export function validate(state, raw) {
  const v = parseWhole(raw);
  if (state.step === 'spot') return v.ok && v.value >= 0 && v.value < SPOTS ? { ok: true, value: v.value } : { ok: false, message: 'Choose a spot.' };
  return v.ok && [1, 2, 3].includes(v.value) ? { ok: true, value: v.value } : { ok: false, message: 'Choose a price.' };
}

export function view(state, side) {
  const other = side === 'human' ? 'ai' : 'human';
  const n = roundNo(state);
  return {
    round: n,
    phase: phaseOf(n),
    step: state.step,
    mySpot: state.spots ? state.spots[side] : null,
    oppSpot: state.spots ? state.spots[other] : null,
    history: state.rounds.map((r) => ({ round: r.n, phase: r.phase, my: r.spot[side], opp: r.spot[other], myPrice: r.price ? r.price[side] : null, oppPrice: r.price ? r.price[other] : null })),
  };
}

function close(s, spot, price, timedOut) {
  const n = roundNo(s);
  const phase = phaseOf(n);
  const rev = phase === 1 ? revenue(spot.human, spot.ai) : revenue(spot.human, spot.ai, price.human, price.ai);
  const sl = phase === 1 ? sales(spot.human, spot.ai) : sales(spot.human, spot.ai, price.human, price.ai);
  s.rounds.push({ n, phase, spot, price, sales: sl, pay: rev.map(round1), timedOut: !!timedOut || !!s.spotTimedOut });
  delete s.spotTimedOut;
  s.spots = null;
  s.step = 'spot';
  return s;
}

export function apply(state, move) {
  const s = clone(state);
  const n = roundNo(s);
  if (s.step === 'spot') {
    const spot = { human: Number(move.human), ai: Number(move.ai) };
    if (phaseOf(n) === 1) return close(s, spot, null, move.timedOut);
    s.spots = spot;
    s.step = 'price';
    if (move.timedOut) s.spotTimedOut = true;
    return s;
  }
  return close(s, s.spots, { human: Number(move.human), ai: Number(move.ai) }, move.timedOut);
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
  const you = round1(sum(state.rounds.map((r) => r.pay[0])));
  const ai = round1(sum(state.rounds.map((r) => r.pay[1])));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove(state) {
  if (state.step === 'spot') {
    const prev = lastOf(state, 'human', 'spot');
    return prev === null ? 5 : prev;
  }
  const prev = lastOf(state, 'human', 'price');
  return prev === null || prev === undefined ? 2 : prev;
}
