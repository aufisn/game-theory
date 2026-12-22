// Game 16 · Centipede (backward induction against trust): rules, state and scoring.
import { clone, compareOutcome, sum } from '../../lib/util.js';

export const POTS = 4;
export const TURNS = 6;
/** Taking at turn t gives the taker t + 2 and the other side t. */
export const takePay = (t) => ({ taker: t + 2, other: t });
/** If nobody takes by turn 6, the side that moved last gets 7 and the other 9. */
export const END = { last: 7, other: 9 };

/** Who starts pot p (1-based): you start the odd pots, the AI the even ones. */
export const starterOf = (p) => (p % 2 === 1 ? 'human' : 'ai');
/** Who moves at turn t of pot p. */
export const moverAt = (p, t) => (t % 2 === 1 ? starterOf(p) : starterOf(p) === 'human' ? 'ai' : 'human');

/** Points for a pot that ended with a take at turn t by side who (null: nobody took): [you, AI]. */
export function potPay(p, t, who) {
  if (!who) {
    const last = moverAt(p, TURNS);
    return last === 'human' ? [END.last, END.other] : [END.other, END.last];
  }
  const v = takePay(t);
  return who === 'human' ? [v.taker, v.other] : [v.other, v.taker];
}

export function setup() {
  return {};
}

export function initialState() {
  return { turn: 1, rounds: [] };
}

const potNo = (s) => s.rounds.length + 1;

export function currentDecision(state) {
  const p = potNo(state);
  const t = state.turn;
  if (moverAt(p, t) === 'ai') return { who: 'ai', kind: 'move' };
  const take = takePay(t);
  const next = t < TURNS ? takePay(t + 1) : null;
  return {
    who: 'human',
    kind: 'move',
    prompt: `Pot ${p} of ${POTS}, turn ${t} of ${TURNS}: take now or pass?`,
    note: next
      ? `Take now: you get ${take.taker}, the AI gets ${take.other}, and this pot ends. Pass: the pot grows, and the AI decides next. If it takes then, you get ${next.other} and it gets ${next.taker}.`
      : `Take now: you get ${take.taker}, the AI ${take.other}. This is the last turn: if you pass, you get ${END.last} and the AI ${END.other}.`,
    input: {
      type: 'buttons',
      options: [
        { value: 'take', label: 'Take', sub: `You ${take.taker}, AI ${take.other}` },
        { value: 'pass', label: 'Pass', sub: next ? 'The pot grows; the AI decides next' : `You ${END.last}, AI ${END.other}` },
      ],
    },
  };
}

export function validate(state, value) {
  return value === 'take' || value === 'pass' ? { ok: true, value } : { ok: false, message: 'Choose Take or Pass.' };
}

/** A side's view: this pot, this turn, and how earlier pots ended, from its own side. */
export function view(state, side) {
  const p = potNo(state);
  const me = side === 'ai' ? 'ai' : 'human';
  return {
    pot: p,
    turn: state.turn,
    iStarted: starterOf(p) === me,
    history: state.rounds.map((r) => ({ pot: r.n, iStarted: starterOf(r.n) === me, takenAt: r.takenAt, takenBy: r.takenBy === null ? null : r.takenBy === me ? 'me' : 'opp' })),
  };
}

function close(s, takenAt, takenBy, timedOut) {
  const n = potNo(s);
  s.rounds.push({ n, starter: starterOf(n), takenAt, takenBy, pay: potPay(n, takenAt, takenBy), timedOut: !!timedOut || !!s.timedOut });
  s.turn = 1;
  delete s.timedOut;
  return s;
}

export function apply(state, move) {
  const s = clone(state);
  const p = potNo(s);
  const who = moverAt(p, s.turn);
  const choice = who === 'human' ? (move.timedOut ? 'take' : move.human) : move.ai;
  if (move.timedOut) s.timedOut = true;
  if (choice === 'take') return close(s, s.turn, who, move.timedOut);
  if (s.turn >= TURNS) return close(s, null, null, move.timedOut);
  s.turn += 1;
  return s;
}

export function isOver(state) {
  return state.rounds.length >= POTS;
}

export function totalRounds() {
  return POTS;
}

export function roundNumber(state) {
  return Math.min(POTS, potNo(state));
}

export function score(state) {
  const you = sum(state.rounds.map((r) => r.pay[0]));
  const ai = sum(state.rounds.map((r) => r.pay[1]));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove() {
  return 'take';
}
