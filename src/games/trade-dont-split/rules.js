// Game 13 · Trade, don't split (integrative bargaining): rules, state and scoring.
import { clone, compareOutcome, round1 } from '../../lib/util.js';
import { pick, shuffle } from '../../lib/rng.js';

export const ITEMS = ['Water rights', 'Grazing land', 'Market days'];
export const SHORT = ['water', 'land', 'market'];
export const MAX_PROPOSALS = 6;
export const WALK_AWAY = 3; // what each side gets if no deal is made
export const MIDDLE = [3, 4, 5];

/**
 * Hidden values. Each side values one item at 9, one at 3 to 5 and one at 1.
 * Your 9 item is the AI's 1 item and the other way round, so trading whole
 * items beats splitting; the middle item matters to both.
 */
export function setup(rng) {
  const order = shuffle(rng, [0, 1, 2]); // order[0]: your top item, order[2]: your bottom item
  const human = [0, 0, 0];
  const ai = [0, 0, 0];
  human[order[0]] = 9;
  human[order[1]] = pick(rng, MIDDLE);
  human[order[2]] = 1;
  ai[order[0]] = 1;
  ai[order[1]] = pick(rng, MIDDLE);
  ai[order[2]] = 9;
  return { values: { human, ai } };
}

export function initialState(hidden) {
  return { values: { human: [...hidden.values.human], ai: [...hidden.values.ai] }, rounds: [], draft: [], pending: null, deal: null };
}

const other = (w) => (w === 'human' ? 'ai' : 'human');
const propNo = (s) => s.rounds.length + 1;
export const proposerAt = (n) => (n % 2 === 1 ? 'human' : 'ai');

/** What a split is worth to one side: whole items it gets, plus half of each shared one. */
export function worth(split, vals, side) {
  return round1(split.reduce((a, who, i) => a + (who === side ? vals[i] : who === 'split' ? vals[i] / 2 : 0), 0));
}

export const total = (vals) => vals.reduce((a, b) => a + b, 0);

const WHO_LABEL = { human: 'you', ai: 'the AI', split: 'split' };
export function describeSplit(split) {
  return split.map((w, i) => `${SHORT[i]}: ${WHO_LABEL[w]}`).join(', ');
}

export function currentDecision(state) {
  const n = propNo(state);
  const p = proposerAt(n);
  if (state.pending) {
    if (p === 'human') return { who: 'ai', kind: 'respond' };
    const mine = worth(state.pending, state.values.human, 'human');
    return {
      who: 'human',
      kind: 'respond',
      prompt: `Proposal ${n} of ${MAX_PROPOSALS}: the AI proposes ${describeSplit(state.pending)}. Accept?`,
      note: `Accepting gives you ${mine}.${n === MAX_PROPOSALS ? ` This is the last proposal: if you reject, you each walk away with ${WALK_AWAY}.` : ''}`,
      input: {
        type: 'buttons',
        options: [
          { value: 'accept', label: 'Accept', sub: `Worth ${mine} to you` },
          { value: 'reject', label: 'Reject' },
        ],
      },
    };
  }
  if (p === 'ai') return { who: 'ai', kind: 'propose' };
  const i = state.draft.length;
  return {
    who: 'human',
    kind: 'pick',
    item: i,
    prompt: `Proposal ${n} of ${MAX_PROPOSALS}: who gets the ${ITEMS[i].toLowerCase()}?`,
    note: `Your values: ${ITEMS.map((x, k) => `${x.toLowerCase()} ${state.values.human[k]}`).join(', ')}. The AI values them its own way, which you can't see. A split item gives each side half its value. With no deal after ${MAX_PROPOSALS} proposals, you each get ${WALK_AWAY}.`,
    input: {
      type: 'buttons',
      options: [
        { value: 'human', label: 'You take it', sub: `${state.values.human[i]} to you` },
        { value: 'split', label: 'Split it', sub: `${round1(state.values.human[i] / 2)} to you` },
        { value: 'ai', label: 'The AI takes it', sub: '0 to you' },
      ],
    },
  };
}

export function validate(state, value) {
  const ok = currentDecision(state).input.options.map((o) => o.value);
  return ok.includes(value) ? { ok: true, value } : { ok: false, message: 'Choose one of the buttons.' };
}

/** A side's view: its own values, the step, and the proposals so far, from its side. */
export function view(state, side) {
  const n = propNo(state);
  const flip = (split) => split.map((w) => (w === 'split' ? 'split' : w === side ? 'me' : 'opp'));
  return {
    n,
    kind: currentDecision(state).kind,
    item: state.draft.length,
    draft: state.draft.map((w) => (w === 'split' ? 'split' : w === side ? 'me' : 'opp')),
    myValues: [...state.values[side]],
    offer: state.pending ? flip(state.pending) : null,
    history: state.rounds.map((r) => ({ n: r.n, proposer: r.proposer === side ? 'me' : 'opp', split: flip(r.split), accepted: r.accepted })),
  };
}

/** Turn a me/opp/split list from a view back into human/ai/split. */
export function fromView(list, side) {
  return list.map((w) => (w === 'split' ? 'split' : w === 'me' ? side : other(side)));
}

function finish(s) {
  const d = s.rounds.find((r) => r.accepted);
  s.deal = d ? { n: d.n, split: d.split, pay: [worth(d.split, s.values.human, 'human'), worth(d.split, s.values.ai, 'ai')] } : { n: null, split: null, pay: [WALK_AWAY, WALK_AWAY] };
}

export function apply(state, move) {
  const s = clone(state);
  const n = propNo(s);
  const p = proposerAt(n);
  if (!s.pending) {
    if (p === 'human') {
      s.draft.push(move.timedOut ? 'split' : move.human);
      if (move.timedOut) s.timedOut = true;
      if (s.draft.length === ITEMS.length) {
        s.pending = s.draft;
        s.draft = [];
      }
      return s;
    }
    s.pending = fromView(move.ai, 'ai');
    return s;
  }
  const answer = p === 'human' ? move.ai : move.timedOut ? 'reject' : move.human;
  const accepted = answer === 'accept';
  s.rounds.push({ n, proposer: p, split: s.pending, accepted, worth: [worth(s.pending, s.values.human, 'human'), worth(s.pending, s.values.ai, 'ai')], timedOut: !!move.timedOut || !!s.timedOut });
  delete s.timedOut;
  s.pending = null;
  if (accepted || s.rounds.length >= MAX_PROPOSALS) finish(s);
  return s;
}

export function isOver(state) {
  return !!state.deal;
}

export function totalRounds() {
  return MAX_PROPOSALS;
}

export function roundNumber(state) {
  return Math.min(MAX_PROPOSALS, propNo(state));
}

export function score(state) {
  const [you, ai] = state.deal ? state.deal.pay : [0, 0];
  return { you, ai, outcome: compareOutcome(you, ai) };
}

export function timeoutMove(state) {
  return state.pending ? 'reject' : 'split';
}
