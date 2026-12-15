// Game 8 · Tragedy of the commons: rules, state and scoring.
import { clone, compareOutcome, sum, wholeInRange } from '../../lib/util.js';

export const SEASONS = 12;
export const START_STOCK = 100;
export const MAX_TAKE = 20;
export const COLLAPSE_AT = 3;
export const INPUT_MESSAGE = 'Enter a whole number from 0 to 20.';
export const MESSAGES = {
  none: 'No message',
  five: "Let's each take 5",
  ten: "Let's each take 10",
  match: "I'll match what you take",
  twenty: "I'm taking 20",
};

export const regrow = (remaining) => Math.min(START_STOCK, Math.floor(remaining * 1.25));

/** Catch for both users from a stock (section 3). */
export function catchFrom(stock, a, b) {
  if (a + b <= stock) return [a, b];
  return [Math.floor((stock * a) / (a + b)), Math.floor((stock * b) / (a + b))];
}

export function setup() {
  return {};
}

export function initialState() {
  return { stock: START_STOCK, phase: 'message', messages: null, rounds: [], collapsed: false };
}

const seasonNo = (s) => s.rounds.length + 1;

export function currentDecision(state) {
  const n = seasonNo(state);
  if (state.phase === 'message') {
    return {
      who: 'both',
      kind: 'message',
      prompt: `Season ${n}: send a message to the other fisher?`,
      note: "Messages are shown to both of you before anyone takes fish. They don't bind anyone.",
      input: {
        type: 'select',
        layout: 'list',
        preselect: 'none',
        confirmLabel: 'Send',
        options: Object.entries(MESSAGES).map(([value, label]) => ({ value, label })),
      },
    };
  }
  return {
    who: 'both',
    kind: 'take',
    prompt: `Season ${n}: how many fish do you take?`,
    note: `The stock is ${state.stock}. You can take from 0 to 20.`,
    input: { type: 'number', min: 0, max: MAX_TAKE, step: 1, start: 10, label: 'Fish to take', confirmLabel: 'Take' },
  };
}

export function validate(state, raw) {
  if (state.phase === 'message') return raw in MESSAGES ? { ok: true, value: raw } : { ok: false, message: 'Choose a message.' };
  return wholeInRange(raw, 0, MAX_TAKE, INPUT_MESSAGE);
}

export function view(state, side) {
  const other = side === 'human' ? 'ai' : 'human';
  return {
    season: seasonNo(state),
    phase: state.phase,
    stock: state.stock,
    myMsg: state.messages ? state.messages[side] : null,
    oppMsg: state.messages ? state.messages[other] : null,
    history: state.rounds.map((r) => ({ my: r.take[side], opp: r.take[other], myMsg: r.msg[side], oppMsg: r.msg[other], stockStart: r.stockStart })),
  };
}

export function apply(state, move) {
  const s = clone(state);
  if (s.phase === 'message') {
    s.messages = { human: move.human || 'none', ai: move.ai || 'none' };
    s.phase = 'take';
    if (move.timedOut) s.msgTimedOut = true;
    return s;
  }
  const take = { human: Number(move.human), ai: Number(move.ai) };
  const stockStart = s.stock;
  const [ch, ca] = catchFrom(stockStart, take.human, take.ai);
  const remaining = stockStart - ch - ca;
  const stockAfter = regrow(remaining);
  const collapsed = stockAfter <= COLLAPSE_AT;
  s.rounds.push({
    n: seasonNo(s),
    stockStart,
    msg: s.messages,
    take,
    pay: [ch, ca],
    remaining,
    stockAfter,
    collapsed,
    timedOut: !!move.timedOut || !!s.msgTimedOut,
  });
  delete s.msgTimedOut;
  s.stock = stockAfter;
  s.collapsed = collapsed;
  s.messages = null;
  s.phase = 'message';
  return s;
}

export function isOver(state) {
  return state.collapsed || state.rounds.length >= SEASONS;
}

export function totalRounds() {
  return SEASONS;
}

export function roundNumber(state) {
  return Math.min(SEASONS, seasonNo(state));
}

export function score(state) {
  const you = sum(state.rounds.map((r) => r.pay[0]));
  const ai = sum(state.rounds.map((r) => r.pay[1]));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove(state) {
  return state.phase === 'message' ? 'none' : 0;
}
