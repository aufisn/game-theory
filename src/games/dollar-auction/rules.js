// Game 5 · Dollar auction: rules, state and scoring.
import { clone, compareOutcome, sum, parseWhole } from '../../lib/util.js';
import { chance } from '../../lib/rng.js';

export const AUCTIONS = 3;
export const PRIZE = 100;
export const BUDGET = 200;
export const STEP = 5;

export function setup(rng) {
  return { first: chance(rng, 0.5) ? 'human' : 'ai' };
}

const other = (w) => (w === 'human' ? 'ai' : 'human');

function newAuction(n, first) {
  return { n, first, turn: first, events: [], high: 0, highBy: null, done: false, result: null };
}

export function initialState(hidden) {
  return { auctions: [newAuction(1, hidden.first)], rounds: [] };
}

const current = (s) => s.auctions[s.auctions.length - 1];

export function currentDecision(state) {
  const a = current(state);
  if (a.turn === 'ai') return { who: 'ai', kind: 'bid' };
  const min = a.high + STEP;
  const lastAi = [...a.events].reverse().find((e) => e.who === 'ai' && e.type === 'bid');
  return {
    who: 'human',
    kind: 'bid',
    prompt: a.high ? `The high bid is ${a.high}, by ${a.highBy === 'ai' ? 'the AI' : 'you'}. Raise or pass?` : 'No bids yet. Bid or pass?',
    note: a.high
      ? `If you pass, the AI wins the prize and you pay your last bid${lastBid(a, 'human') ? ` (${lastBid(a, 'human')})` : ' (nothing, since you have not bid)'}.`
      : 'A first bid must be at least 5.',
    input: {
      type: 'number',
      min,
      max: BUDGET,
      step: STEP,
      start: min,
      label: 'Your bid',
      confirmLabel: 'Bid',
      alt: [{ value: 'pass', label: 'Pass' }],
    },
    lastAi: lastAi ? lastAi.amount : 0,
  };
}

export function lastBid(a, who) {
  const e = [...a.events].reverse().find((x) => x.who === who && x.type === 'bid');
  return e ? e.amount : 0;
}

export function validate(state, raw) {
  if (raw === 'pass') return { ok: true, value: 'pass' };
  const a = current(state);
  const p = parseWhole(raw);
  if (!p.ok) return { ok: false, message: 'Enter a whole number.' };
  if (p.value > BUDGET) return { ok: false, message: `Your budget is ${BUDGET}.` };
  if (p.value % STEP !== 0) return { ok: false, message: 'Bids go up in steps of 5.' };
  if (p.value <= a.high) return { ok: false, message: `Bid more than ${a.high}.` };
  return { ok: true, value: p.value };
}

function perspective(a, side) {
  const mine = (w) => (w === side ? 'me' : 'opp');
  let high = 0;
  let myTurnsAbove100 = 0;
  const events = a.events.map((e) => {
    if (e.who === side && high > 100) myTurnsAbove100++;
    const ev = { who: mine(e.who), type: e.type, amount: e.amount, highBefore: high };
    if (e.type === 'bid') high = e.amount;
    return ev;
  });
  return { n: a.n, events, high: a.high, highBy: a.highBy ? mine(a.highBy) : null, myTurnsAbove100, result: a.result };
}

/** A side's view: the current auction and the finished ones, from that side's point of view. */
export function view(state, side) {
  const a = current(state);
  return {
    auction: a.n,
    ...perspective(a, side),
    past: state.auctions.filter((x) => x.done).map((x) => perspective(x, side)),
  };
}

function settle(a) {
  const pay = { human: 0, ai: 0 };
  let winner = null;
  if (a.highBy) {
    winner = a.highBy;
    pay[winner] = PRIZE - a.high;
    pay[other(winner)] = 0 - lastBid(a, other(winner)) || 0;
  }
  a.done = true;
  a.turn = null;
  a.result = { winner, pay: [pay.human, pay.ai], paidTotal: lastBid(a, 'human') + lastBid(a, 'ai'), capped: a.high === BUDGET };
}

export function apply(state, move) {
  const s = clone(state);
  const a = current(s);
  const who = a.turn;
  const value = who === 'human' ? move.human : move.ai;
  if (value === 'pass') {
    a.events.push({ who, type: 'pass', timedOut: who === 'human' && !!move.timedOut });
    const passesNoBid = a.events.every((e) => e.type === 'pass');
    if (a.highBy && a.highBy !== who) settle(a);
    else if (passesNoBid && a.events.length >= 2) settle(a);
    else a.turn = other(who);
  } else {
    const amount = Number(value);
    a.events.push({ who, type: 'bid', amount });
    a.high = amount;
    a.highBy = who;
    if (amount >= BUDGET) settle(a);
    else a.turn = other(who);
  }
  if (a.done) s.rounds.push({ n: a.n, winner: a.result.winner, high: a.high, pay: a.result.pay });
  if (a.done && a.n < AUCTIONS) s.auctions.push(newAuction(a.n + 1, other(a.first)));
  return s;
}

export function isOver(state) {
  return state.auctions.length === AUCTIONS && current(state).done;
}

export function totalRounds() {
  return AUCTIONS;
}

export function roundNumber(state) {
  return current(state).n;
}

export function score(state) {
  const done = state.auctions.filter((a) => a.done);
  const you = sum(done.map((a) => a.result.pay[0]));
  const ai = sum(done.map((a) => a.result.pay[1]));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove() {
  return 'pass';
}
