// Game 4 · Chicken with a paid commitment move: rules, state and scoring.
import { clone, compareOutcome, sum } from '../../lib/util.js';

export const ROUNDS = 8;
export const COMMIT_COST = 0.5;
export const BASE = {
  'swerve|swerve': [0, 0],
  'swerve|straight': [-1, 1],
  'straight|swerve': [1, -1],
  'straight|straight': [-10, -10],
};

/** Points (you, AI) for final choices and commitments. */
export function payoff(you, ai, youCommitted, aiCommitted) {
  const [p, q] = BASE[`${you}|${ai}`];
  return [p - (youCommitted ? COMMIT_COST : 0), q - (aiCommitted ? COMMIT_COST : 0)];
}

export function setup() {
  return {};
}

export function initialState() {
  return { rounds: [], phase: 'commit', commits: null };
}

const roundNo = (s) => s.rounds.length + 1;

export function currentDecision(state) {
  if (state.phase === 'commit') {
    return {
      who: 'both',
      kind: 'commit',
      prompt: 'Commit to going straight?',
      note: `Committing locks you into Straight this round and costs ${COMMIT_COST} points. The AI decides at the same time.`,
      input: {
        type: 'buttons',
        options: [
          { value: 'commit', label: 'Commit', sub: `Lock in Straight, pay ${COMMIT_COST}` },
          { value: 'no', label: "Don't commit" },
        ],
      },
    };
  }
  const c = state.commits;
  const choiceInput = {
    type: 'buttons',
    options: [
      { value: 'swerve', label: 'Swerve' },
      { value: 'straight', label: 'Straight' },
    ],
  };
  if (c.human && !c.ai) return { who: 'ai', kind: 'choice' };
  if (c.ai && !c.human) return { who: 'human', kind: 'choice', prompt: 'The AI committed to going straight. Swerve or go straight?', input: choiceInput };
  return { who: 'both', kind: 'choice', prompt: 'Neither side committed. Swerve or go straight?', input: choiceInput };
}

export function validate(state, value) {
  const ok = state.phase === 'commit' ? ['commit', 'no'].includes(value) : ['swerve', 'straight'].includes(value);
  return ok ? { ok: true, value } : { ok: false, message: 'Choose one of the buttons.' };
}

/** A side's view: history of both sides, and this round's revealed commitments. */
export function view(state, side) {
  const other = side === 'ai' ? 'human' : 'ai';
  return {
    round: roundNo(state),
    phase: state.phase,
    myCommit: state.commits ? state.commits[side] : null,
    oppCommit: state.commits ? state.commits[other] : null,
    history: state.rounds.map((r) => ({
      myCommit: r.commit[side],
      oppCommit: r.commit[other],
      my: r.choice[side],
      opp: r.choice[other],
      free: r.free,
    })),
  };
}

function resolve(s, commits, choice, timedOut) {
  const pay = payoff(choice.human, choice.ai, commits.human, commits.ai);
  s.rounds.push({
    n: s.rounds.length + 1,
    commit: { ...commits },
    choice: { ...choice },
    free: !commits.human && !commits.ai,
    crash: choice.human === 'straight' && choice.ai === 'straight',
    pay,
    timedOut: !!timedOut || !!s.commitTimedOut,
  });
  s.phase = 'commit';
  s.commits = null;
  delete s.commitTimedOut;
  return s;
}

export function apply(state, move) {
  const s = clone(state);
  if (s.phase === 'commit') {
    const commits = { human: move.human === 'commit', ai: move.ai === 'commit' };
    if (commits.human && commits.ai) return resolve(s, commits, { human: 'straight', ai: 'straight' }, move.timedOut);
    s.phase = 'choice';
    s.commits = commits;
    if (move.timedOut) s.commitTimedOut = true;
    return s;
  }
  const c = s.commits;
  const choice = {
    human: c.human ? 'straight' : move.human,
    ai: c.ai ? 'straight' : move.ai,
  };
  return resolve(s, c, choice, move.timedOut);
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
  const you = sum(state.rounds.map((r) => r.pay[0]));
  const ai = sum(state.rounds.map((r) => r.pay[1]));
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove(state) {
  return state.phase === 'commit' ? 'no' : 'swerve';
}
