// Game 13 · The AI traders, and the seats the rating compares you with.
import { chance } from '../../lib/rng.js';
import { worth, total } from './rules.js';

// Helpers on a view: rank the side's own items.
const top = (v) => v.myValues.indexOf(Math.max(...v.myValues));
const bottom = (v) => v.myValues.indexOf(Math.min(...v.myValues));
const middle = (v) => [0, 1, 2].find((i) => i !== top(v) && i !== bottom(v));
const val = (v, split) => worth(split.map((w) => (w === 'me' ? 'human' : w === 'opp' ? 'ai' : 'split')), v.myValues, 'human');

/** A proposal from a view's side: who gets each item, as me/opp/split. */
function plan(v, { mine = [], theirs = [], shared = [] }) {
  return [0, 1, 2].map((i) => (mine.includes(i) ? 'me' : theirs.includes(i) ? 'opp' : shared.includes(i) ? 'split' : 'split'));
}

/** The fair trade: take your top item, give your bottom one, share the middle. */
export const fairTrade = (v) => plan(v, { mine: [top(v)], theirs: [bottom(v)], shared: [middle(v)] });
const fairValue = (v) => v.myValues[top(v)] + v.myValues[middle(v)] / 2;

/** One step of a proposal for a seat: pick the item it is on from a full plan. */
const stepOf = (v, full) => {
  const w = full[v.item];
  return w === 'me' ? 'human' : w === 'opp' ? 'ai' : 'split';
};

export const personalities = {
  splitter: {
    category: 'textbook',
    name: 'Even splitter',
    rule: 'Proposes splitting every item down the middle. Accepts any proposal worth at least as much to it as an even split.',
    decide: (v) => (v.kind === 'propose' ? plan(v, {}) : val(v, v.offer) >= total(v.myValues) / 2 - 1e-9 ? 'accept' : 'reject'),
  },
  'hard-bargainer': {
    category: 'named',
    name: 'Hard bargainer',
    rule: 'Asks for its top and middle items and gives you only its least wanted one. Accepts a proposal only if it gets at least 80% of everything it values at proposal 1, 70% at proposal 3 and 60% at proposal 5.',
    decide: (v) => {
      if (v.kind === 'propose') return plan(v, { mine: [top(v), middle(v)], theirs: [bottom(v)] });
      const need = { 1: 0.8, 3: 0.7, 5: 0.6 }[v.n] ?? 0.6;
      return val(v, v.offer) >= need * total(v.myValues) - 1e-9 ? 'accept' : 'reject';
    },
  },
  reader: {
    category: 'adaptive',
    name: 'Reader',
    rule: "Reads your last proposal. If you asked for everything, it learns nothing and offers you only its least wanted item. Otherwise it offers you the items you asked for, except the one it values most, and shares what you shared. Accepts a proposal worth at least 70% of everything it values, 60% at proposal 5.",
    decide: (v) => {
      if (v.kind === 'propose') {
        const last = [...v.history].reverse().find((h) => h.proposer === 'opp');
        if (!last || last.split.every((w) => w === 'opp')) return plan(v, { mine: [top(v), middle(v)], theirs: [bottom(v)] });
        return [0, 1, 2].map((i) => (i === top(v) ? 'me' : last.split[i] === 'opp' ? 'opp' : last.split[i] === 'split' ? 'split' : 'me'));
      }
      const need = v.n >= 5 ? 0.6 : 0.7;
      return val(v, v.offer) >= need * total(v.myValues) - 1e-9 ? 'accept' : 'reject';
    },
  },
};

/** Seats: each returns one item's owner while proposing, or accept/reject when answering. */
const seat = (proposal, acceptAt) => (v) => (v.kind === 'pick' ? stepOf(v, proposal(v)) : val(v, v.offer) >= acceptAt(v) - 1e-9 ? 'accept' : 'reject');

const half = (v) => total(v.myValues) / 2;
const topAndMiddle = (v) => plan(v, { mine: [top(v), middle(v)], theirs: [bottom(v)] });

/**
 * Textbook: trade whole items. Ask for your top and middle items and give the
 * other side your least wanted one, its most wanted. Accept anything at least as
 * good as an even split.
 */
export const textbookSeat = seat(topAndMiddle, half);

/** Typical player: opens by splitting everything, then proposes the fair trade; takes anything at least as good as an even split. */
export function typicalSeat(v, rng) {
  const opened = v.history.some((h) => h.proposer === 'me');
  if (v.kind === 'pick') {
    if (!opened) return 'split';
    return stepOf(v, chance(rng, 0.7) ? fairTrade(v) : topAndMiddle(v));
  }
  return val(v, v.offer) >= half(v) - 1e-9 ? 'accept' : 'reject';
}

/** Standard strategies the rating compares you with. */
export const parSeats = {
  'split-everything': seat((v) => plan(v, {}), half),
  'fair-trade': seat(fairTrade, half),
  'ask-for-everything': seat((v) => plan(v, { mine: [0, 1, 2] }), (v) => 0.6 * total(v.myValues)),
  // Asks for its top and middle items and turns down anything less, until the last proposal.
  'hold-out': seat(topAndMiddle, (v) => (v.n >= 6 ? 3 : v.myValues[top(v)] + v.myValues[middle(v)])),
};
