// What your choice could lead to, shown before you confirm it (01-app-wide.md, 3.4).
// preview(state, value) -> { title, rows: [{ when, you?, ai?, text? }], note? } or null.
// Rows list every kind of AI response with the payoffs the rules give. They never rank
// the choices or say which is best: the decision, and the rating, stay yours.
import { payoff as pdPay } from './prisoners-dilemma/rules.js';
import { PAYOFF as SH_PAY } from './stag-hunt/rules.js';
import { payoff as chPay } from './chicken/rules.js';
import { catchFrom, regrow, COLLAPSE_AT } from './commons/rules.js';
import { PIE as UPIE, roundType } from './ultimatum/rules.js';
import { PIE as BPIE, MAX_OFFERS, payoffFor, proposerAt } from './rubinstein-bargaining/rules.js';
import { PRIZE, STEP, BUDGET, lastBid } from './dollar-auction/rules.js';
import { MULT } from './winners-curse/rules.js';
import { puzzleAt, POINTS } from './focal-points/rules.js';
import { PRICE_NAMES, phaseOf } from './hotelling/rules.js';
import { revenue, SPOTS } from './hotelling/calc.js';
import { bridgePay, FEE } from './bridge-toll/rules.js';
import { GOAL as PK_GOAL } from './penalty-kicks/rules.js';
import { TURNS as CTURNS, END as CEND, takePay as cTake } from './centipede/rules.js';
import { LOW as OLOW, HIGH as OHIGH, NOISE as ONOISE } from './oasis-auction/rules.js';
import { worth as tradeWorth, describeSplit, MAX_PROPOSALS as TMAX, WALK_AWAY as TWALK, ITEMS as TITEMS } from './trade-dont-split/rules.js';
import { byContract, contractLabel, guideWorth, yourExpected, CHANCE, RESERVE } from './design-the-contract/rules.js';

const r1 = (x) => Math.round(x * 10) / 10;
const pair = (when, [you, ai]) => ({ when, you: r1(you), ai: r1(ai) });

const PD = { C: 'cooperate', D: 'defect' };
function pd(state, v) {
  if (!PD[v]) return null;
  return {
    title: `If you ${PD[v]}`,
    rows: [pair('The AI cooperates', pdPay(v, 'C')), pair('The AI defects', pdPay(v, 'D'))],
    note: state.mistakes ? 'Mistakes are on: either move can slip to the other one.' : null,
  };
}

const SH = { S: 'hunt stag', H: 'hunt hare' };
function stag(state, v) {
  if (!SH[v]) return null;
  return { title: `If you ${SH[v]}`, rows: [pair('The AI hunts stag', SH_PAY[`${v}S`]), pair('The AI hunts hare', SH_PAY[`${v}H`])] };
}

function chicken(state, v) {
  if (state.phase === 'commit') {
    if (v === 'commit') {
      return {
        title: 'If you commit (cost 0.5)',
        rows: [
          pair('The AI commits too: crash', chPay('straight', 'straight', true, true)),
          pair("The AI doesn't commit, then swerves", chPay('straight', 'swerve', true, false)),
          pair("The AI doesn't commit, then goes straight", chPay('straight', 'straight', true, false)),
        ],
        note: 'Committing locks you into going straight, and the AI sees it before it chooses.',
      };
    }
    if (v === 'no') {
      return {
        title: "If you don't commit",
        rows: [
          pair('The AI commits, you swerve', chPay('swerve', 'straight', false, true)),
          pair('The AI commits, you go straight: crash', chPay('straight', 'straight', false, true)),
          { when: "The AI doesn't commit either", text: 'You both choose Swerve or Straight next.' },
        ],
      };
    }
    return null;
  }
  const c = state.commits || { human: false, ai: false };
  const name = v === 'swerve' ? 'swerve' : 'go straight';
  const rows = [];
  if (!c.ai) rows.push(pair('The AI swerves', chPay(v, 'swerve', c.human, c.ai)));
  rows.push(pair(c.ai ? 'The AI is locked into going straight' : 'The AI goes straight', chPay(v, 'straight', c.human, c.ai)));
  return { title: `If you ${name}`, rows };
}

function commons(state, v) {
  if (state.phase === 'message') return null;
  const t = Number(v);
  const rows = [5, 10, 20].map((a) => {
    const [ch, ca] = catchFrom(state.stock, t, a);
    const next = regrow(state.stock - ch - ca);
    return { when: `The AI takes ${a}`, you: ch, ai: ca, later: next <= COLLAPSE_AT ? 0 : next, after: next <= COLLAPSE_AT ? 'Stock collapses' : `Stock next season ${next}` };
  });
  return { title: `If you take ${t}`, rows, note: `The stock is ${state.stock}. What's left grows by a quarter, up to the limit.` };
}

function ultimatum(state, v) {
  const n = state.rounds.length + 1;
  const t = roundType(n);
  if (t === 'dictator') {
    const x = Number(v);
    return { title: `If you give ${x}`, rows: [pair("The AI can't refuse", [UPIE - x, x])], note: "Dictator rounds don't count toward either score." };
  }
  if (t === 'human' && state.pending === null) {
    const x = Number(v);
    return { title: `If you offer ${x}`, rows: [pair('The AI accepts', [UPIE - x, x]), pair('The AI rejects', [0, 0])] };
  }
  if (state.pending !== null && (v === 'accept' || v === 'reject')) {
    const x = state.pending;
    return v === 'accept'
      ? { title: 'If you accept', rows: [pair('You take the offer', [x, UPIE - x])] }
      : { title: 'If you reject', rows: [pair('Nobody gets anything this round', [0, 0])] };
  }
  return null;
}

function bargaining(state, v) {
  const n = state.rounds.length + 1;
  const p = proposerAt(state.opener, n);
  const c = state.costs.human;
  const last = n >= MAX_OFFERS;
  const next = last ? 'This is the last offer, so you both get 0.' : `Offer ${n + 1} follows, and every point is worth less to you by then.`;
  if (state.pending === null && p === 'human') {
    const k = Number(v);
    return {
      title: `If you keep ${k}`,
      rows: [
        { when: 'The AI accepts', you: r1(payoffFor(k, c, n)), text: `You keep ${k} points, worth ${payoffFor(k, c, n)} to you now. The AI gets ${BPIE - k}.` },
        last ? { when: 'The AI rejects', you: 0, text: next } : { when: 'The AI rejects', text: next },
        ...(last ? [] : [{ when: 'No deal by the last offer', you: 0, text: 'You both get 0.' }]),
      ],
    };
  }
  if (state.pending !== null && (v === 'accept' || v === 'reject')) {
    const share = BPIE - state.pending;
    return v === 'accept'
      ? { title: 'If you accept', rows: [{ when: 'The deal is done', text: `You get ${share} points, worth ${payoffFor(share, c, n)} to you now.` }] }
      : { title: 'If you reject', rows: [{ when: 'No deal on this offer', text: last ? next : `You propose offer ${n + 1}, and every point is worth less to you by then.` }] };
  }
  return null;
}

function auction(state, v) {
  const a = state.auctions[state.auctions.length - 1];
  const mine = lastBid(a, 'human');
  const theirs = lastBid(a, 'ai');
  if (v === 'pass') {
    if (!a.high) return { title: 'If you pass', rows: [{ when: 'The AI passes too', you: 0, ai: 0, after: 'Prize unsold' }, { when: 'The AI bids', you: 0, text: `It wins the prize at ${STEP} or more, and you pay nothing.` }] };
    if (a.highBy === 'ai') return { title: 'If you pass', rows: [pair(`The AI wins at ${a.high}`, [-mine, PRIZE - a.high])], note: mine ? `You still pay your last bid of ${mine}.` : null };
    return null;
  }
  const b = Number(v);
  const top = BUDGET - STEP; // the highest bid that the AI can still top at the limit
  const rows = [pair(b >= BUDGET ? 'Bidding ends: you win at the limit' : 'The AI passes: you win', [PRIZE - b, -theirs])];
  if (b + STEP <= BUDGET) {
    rows.push({ when: 'The AI raises and you stop there', you: -b, text: `The high bid goes to at least ${b + STEP}, and you pay your ${b} for nothing.` });
    if (top > b) {
      rows.push({
        when: `The bidding keeps going to the ${BUDGET} limit`,
        you: -top,
        text: `You keep raising up to ${top}, the AI bids ${BUDGET}, and you pay ${top} for nothing.`,
      });
    }
  }
  return { title: `If you bid ${b}`, rows, note: rows.length > 1 ? `Bids stop at ${BUDGET}. Whoever loses still pays their last bid.` : null };
}

function winners(state, v) {
  const x = Number(v);
  return {
    title: `If you offer ${x}`,
    rows: [
      { when: `The owner accepts, value ${x}`, you: r1(MULT * x - x) },
      { when: 'The owner accepts, value 0', you: r1(-x) },
      { when: `The owner rejects (value above ${x})`, you: 0, text: 'No deal.' },
    ],
    note: `The owner accepts only when the value is ${x} or less. If it does, you score ${MULT} × value − ${x}.`,
  };
}

function focal(state, v) {
  const p = puzzleAt(state);
  if (!p) return null;
  if (p.type === 'coins') {
    const x = Number(v);
    return { title: `If you claim ${x}`, rows: [pair(`The AI claims ${10 - x}`, [POINTS, POINTS]), pair('The AI claims any other number', [0, 0])] };
  }
  return { title: `If you pick ${v}`, rows: [pair('The AI picks the same', [POINTS, POINTS]), pair('The AI picks anything else', [0, 0])] };
}

function hotelling(state, v) {
  const n = state.rounds.length + 1;
  if (state.step === 'spot') {
    const s = Number(v);
    const spots = [...new Set([0, Math.floor((SPOTS - 1) / 2), SPOTS - 1, s])].sort((x, y) => x - y);
    const phase2 = phaseOf(n) === 2;
    return {
      title: `If you set up at ${s}`, choice: `Spot ${s}`,
      rows: spots.map((a) => pair(a === s ? `The AI picks ${a} too` : `The AI picks ${a}`, phase2 ? revenue(s, a, 2, 2) : revenue(s, a))),
      note: phase2 ? 'Shown at Medium prices for both. You set prices next, once both spots are shown.' : 'Prices are fixed at 1 in this phase.',
    };
  }
  const sp = state.spots;
  const p = Number(v);
  return {
    title: `If you charge ${PRICE_NAMES[p]}`, choice: `${PRICE_NAMES[p]} price`,
    rows: [1, 2, 3].map((q) => pair(`The AI charges ${PRICE_NAMES[q]}`, revenue(sp.human, sp.ai, p, q))),
  };
}

function bridge(state, v) {
  if (state.step === 'plan') {
    if (v === 'build') {
      return { title: 'If you build without a deal', choice: 'Build, no deal', rows: [pair('The AI sets a fair toll', bridgePay('none', true, 'fair')), pair('The AI sets a greedy toll', bridgePay('none', true, 'greedy'))] };
    }
    if (v === 'deal') {
      return {
        title: 'If you ask for a signed deal',
        choice: 'Ask for a signed deal',
        rows: [
          pair('The AI signs, then you build', bridgePay('signed', true, 'fair')),
          pair('The AI signs, then you leave it', bridgePay('signed', false, null)),
          { when: 'The AI refuses', you: -FEE, text: 'You choose again: build without a deal, or leave it.' },
        ],
        note: `The ${FEE} fee is paid whatever the AI answers.`,
      };
    }
    return { title: "If you don't build", choice: "Don't build", rows: [pair('Nothing is built', [0, 0])] };
  }
  if (state.step === 'build') {
    if (v === 'skip') return { title: "If you don't build", choice: "Don't build", rows: [pair('Nothing is built', bridgePay(state.deal, false, null))] };
    if (state.deal === 'signed') return { title: 'If you build', choice: 'Build', rows: [pair('The signed fair toll applies', bridgePay('signed', true, 'fair'))] };
    return { title: 'If you build anyway', choice: 'Build anyway', rows: [pair('The AI sets a fair toll', bridgePay('refused', true, 'fair')), pair('The AI sets a greedy toll', bridgePay('refused', true, 'greedy'))] };
  }
  return null;
}

function oasis(state, v) {
  const x = Number(v);
  const n = state.rounds.length + 1;
  const e = state.est.human[n - 1];
  const lo = Math.max(OLOW, e - ONOISE);
  const hi = Math.min(OHIGH, e + ONOISE);
  if (!x) return { title: 'If you stay out', choice: 'No bid', rows: [{ when: 'Whatever the AI bids', you: 0, text: 'You neither win nor pay.' }] };
  return {
    title: `If you bid ${x}`,
    choice: `Bid ${x}`,
    rows: [
      { when: `You win and the value is ${lo}`, you: r1(lo - x) },
      { when: `You win and the value is ${e}, your estimate`, you: r1(e - x) },
      { when: `You win and the value is ${hi}`, you: r1(hi - x) },
      { when: 'The AI bids more', you: 0, text: 'The AI wins and pays its bid.' },
    ],
    note: `The true value is between ${lo} and ${hi}. You win only if the AI bids less than ${x}.`,
  };
}

function trade(state, v) {
  const n = state.rounds.length + 1;
  const last = n >= TMAX;
  if (state.pending) {
    const mine = tradeWorth(state.pending, state.values.human, 'human');
    if (v === 'accept') return { title: 'If you accept', choice: 'Accept', rows: [{ when: 'The deal is done', you: mine }] };
    return {
      title: 'If you reject',
      choice: 'Reject',
      rows: last
        ? [{ when: 'No deal', you: TWALK, text: `You each walk away with ${TWALK}.` }]
        : [{ when: 'You propose next', text: `Proposal ${n + 1} is yours.` }, { when: `No deal by proposal ${TMAX}`, you: TWALK, text: `You each walk away with ${TWALK}.` }],
    };
  }
  if (state.draft.length < TITEMS.length - 1) return null;
  const split = [...state.draft, v];
  const mine = tradeWorth(split, state.values.human, 'human');
  return {
    title: `If you propose ${describeSplit(split)}`,
    choice: 'This proposal',
    rows: [
      { when: 'The AI accepts', you: mine },
      last ? { when: 'The AI rejects', you: TWALK, text: `No deal: you each walk away with ${TWALK}.` } : { when: 'The AI rejects', text: 'The AI makes its own proposal next.' },
      ...(last ? [] : [{ when: `No deal by proposal ${TMAX}`, you: TWALK, text: `You each walk away with ${TWALK}.` }]),
    ],
  };
}

function contract(state, v) {
  const c = byContract[v];
  if (!c) return null;
  const nov = guideWorth(c, CHANCE.novice) >= RESERVE;
  return {
    title: `If you post ${contractLabel(c)}`,
    choice: contractLabel(c)[0].toUpperCase() + contractLabel(c).slice(1),
    rows: [
      { when: 'An expert signs (on average)', you: yourExpected(c, 'expert'), ai: guideWorth(c, CHANCE.expert) },
      nov ? { when: 'A novice signs (on average)', you: yourExpected(c, 'novice'), ai: guideWorth(c, CHANCE.novice) } : { when: 'A novice signs (on average)', you: yourExpected(c, 'novice'), ai: guideWorth(c, CHANCE.novice), text: 'Only a novice who overrates their chances would sign this.' },
      { when: 'The guide turns it down', you: 0, ai: 0, text: 'No climb.' },
    ],
    note: `Averages use the true chances: experts reach the summit 9 times in 10, novices 1 in 10. A guide signs if the contract is worth at least ${RESERVE} to them on average.`,
  };
}

const PK = { L: 'left', R: 'right' };
function penalty(state, v) {
  if (!PK[v]) return null;
  const row = (d) => ({ when: `The keeper dives ${PK[d]}`, you: PK_GOAL[v][d], text: `${Math.round(PK_GOAL[v][d] * 100)}% chance of a goal` });
  return { title: `If you shoot ${PK[v]}`, choice: `Shoot ${PK[v]}`, rows: [row('L'), row('R')], note: 'Points shown are the chance of a goal: 1 means a sure goal.' };
}

function centipede(state, v) {
  const t = state.turn;
  const take = cTake(t);
  if (v === 'take') return { title: 'If you take now', choice: 'Take', rows: [pair('This pot ends', [take.taker, take.other])] };
  if (v !== 'pass') return null;
  if (t >= CTURNS) return { title: 'If you pass on the last turn', choice: 'Pass', rows: [pair('Nobody takes', [CEND.last, CEND.other])] };
  const next = cTake(t + 1);
  const rows = [pair('The AI takes next turn', [next.other, next.taker])];
  if (t + 2 <= CTURNS) {
    const after = cTake(t + 2);
    rows.push({ when: 'The AI passes too', you: after.taker, ai: after.other, text: `You decide again at turn ${t + 2}; taking then gives you ${after.taker}.` });
  } else rows.push(pair('The AI passes too: nobody takes', [CEND.other, CEND.last]));
  return { title: 'If you pass', choice: 'Pass', rows };
}

export const PREVIEWS = {
  'prisoners-dilemma': pd,
  'stag-hunt': stag,
  chicken,
  commons,
  ultimatum,
  'rubinstein-bargaining': bargaining,
  'dollar-auction': auction,
  'winners-curse': winners,
  'focal-points': focal,
  hotelling,
  'bridge-toll': bridge,
  'oasis-auction': oasis,
  'trade-dont-split': trade,
  'design-the-contract': contract,
  'penalty-kicks': penalty,
  centipede,
};

