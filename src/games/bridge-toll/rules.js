// Game 11 · Bridge toll (the hold-up problem): rules, state and scoring.
import { clone, round1, sum } from '../../lib/util.js';

export const BRIDGES = 6;
export const BUILD_COST = 2;
export const FEE = 0.5; // what a signed toll deal costs you to draw up, whatever the answer
export const TOLL = {
  fair: { you: 3, ai: 3 }, // what each side earns from a bridge with a fair toll
  greedy: { you: 0, ai: 5 },
};

/** Points for one bridge: [you, AI]. deal: 'none' | 'signed' | 'refused'. */
export function bridgePay(deal, built, toll) {
  const fee = deal === 'none' ? 0 : FEE;
  if (!built) return [round1(-fee), 0];
  const t = TOLL[toll];
  return [round1(t.you - BUILD_COST - fee), t.ai];
}

export function setup() {
  return {};
}

export function initialState() {
  return { step: 'plan', deal: 'none', rounds: [] };
}

const bridgeNo = (s) => s.rounds.length + 1;

export function currentDecision(state) {
  const n = bridgeNo(state);
  if (state.step === 'answer') return { who: 'ai', kind: 'answer' };
  if (state.step === 'toll') return { who: 'ai', kind: 'toll' };
  if (state.step === 'build') {
    const signed = state.deal === 'signed';
    return {
      who: 'human',
      kind: 'build',
      prompt: signed ? `Bridge ${n}: the AI signed the fair toll. Build it?` : `Bridge ${n}: the AI refused to sign. Build anyway?`,
      note: signed ? 'With the deal signed, the toll is fair: 3 for you, 3 for the AI.' : 'Without a deal, the AI sets the toll after you build: fair (3 for you) or greedy (0 for you).',
      input: {
        type: 'buttons',
        options: signed
          ? [
              { value: 'build', label: 'Build', sub: 'Costs 2, earns you 3' },
              { value: 'skip', label: "Don't build", sub: 'Nothing more happens' },
            ]
          : [
              { value: 'build', label: 'Build anyway', sub: 'Costs 2; the AI sets the toll' },
              { value: 'skip', label: "Don't build", sub: 'Nothing more happens' },
            ],
      },
    };
  }
  return {
    who: 'human',
    kind: 'plan',
    prompt: `Bridge ${n} of ${BRIDGES}: build, ask for a signed toll deal first, or leave it?`,
    note: 'Building costs you 2. Once the bridge stands, the AI owns the road and sets the toll: fair gives you 3 and the AI 3, greedy gives you 0 and the AI 5. A signed deal fixes the toll at fair, but drawing it up costs you 0.5 whatever the AI says.',
    input: {
      type: 'buttons',
      options: [
        { value: 'build', label: 'Build, no deal', sub: 'Costs 2; the AI sets the toll' },
        { value: 'deal', label: 'Ask for a signed deal', sub: 'Costs 0.5; the AI signs or refuses' },
        { value: 'skip', label: "Don't build", sub: '0 for both' },
      ],
    },
  };
}

export function validate(state, value) {
  const ok = currentDecision(state).input.options.map((o) => o.value);
  return ok.includes(value) ? { ok: true, value } : { ok: false, message: 'Choose one of the buttons.' };
}

/** A side's view: the bridge, the step and what happened on earlier bridges. */
export function view(state) {
  return {
    bridge: bridgeNo(state),
    step: state.step,
    deal: state.deal,
    history: state.rounds.map((r) => ({ n: r.n, deal: r.deal, built: r.built, toll: r.toll })),
  };
}

function close(s, built, toll, timedOut) {
  const n = bridgeNo(s);
  s.rounds.push({ n, deal: s.deal, built, toll, pay: bridgePay(s.deal, built, toll), timedOut: !!timedOut || !!s.timedOut });
  s.step = 'plan';
  s.deal = 'none';
  delete s.timedOut;
  return s;
}

export function apply(state, move) {
  const s = clone(state);
  if (move.timedOut) s.timedOut = true;
  if (s.step === 'plan') {
    if (move.human === 'skip') return close(s, false, null, move.timedOut);
    if (move.human === 'build') {
      s.step = 'toll';
      return s;
    }
    s.deal = 'asked';
    s.step = 'answer';
    return s;
  }
  if (s.step === 'answer') {
    s.deal = move.ai === 'accept' ? 'signed' : 'refused';
    s.step = 'build';
    return s;
  }
  if (s.step === 'build') {
    if (move.human === 'skip') return close(s, false, null, move.timedOut);
    if (s.deal === 'signed') return close(s, true, 'fair');
    s.step = 'toll';
    return s;
  }
  // step === 'toll'
  return close(s, true, move.ai === 'fair' ? 'fair' : 'greedy');
}

export function isOver(state) {
  return state.rounds.length >= BRIDGES;
}

export function totalRounds() {
  return BRIDGES;
}

export function roundNumber(state) {
  return Math.min(BRIDGES, bridgeNo(state));
}

export function score(state) {
  return {
    you: round1(sum(state.rounds.map((r) => r.pay[0]))),
    ai: round1(sum(state.rounds.map((r) => r.pay[1]))),
    outcome: 'na',
  };
}

export function timeoutMove() {
  return 'skip';
}
