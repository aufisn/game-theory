// Game 2 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { PIE, MAX_OFFERS, COACH_AI_COST, keepFor, payoffFor, proposerAt } from './rules.js';
import { fmt, round1 } from '../../lib/util.js';

export const title = 'Bargaining with a shrinking pie';
export const tile = 'Patience is power when every delay costs both sides.';
export const rulesSummary = `You and the AI split ${PIE} points, taking turns to make offers. Every rejected offer shrinks what each point is worth to each side, by a cost drawn from 5% to 25%. You see your own cost; the AI's stays hidden until the end. If offer ${MAX_OFFERS} is rejected, you both get 0.`;

const pct = (c) => `${Math.round(c * 100)}%`;
const worth = (c, n) => Math.pow(1 - c, n - 1).toFixed(2);

function offerRows(state) {
  return state.rounds.map((r) => [
    String(r.n),
    r.proposer === 'human' ? 'You' : 'AI',
    r.proposer === 'human' ? `You ${r.keep}, AI ${PIE - r.keep}` : `AI ${r.keep}, you ${PIE - r.keep}`,
    r.accepted ? 'Accepted' : 'Rejected',
  ]);
}

export function historyHtml(state) {
  return state.rounds.length ? table(['Offer', 'By', 'Split', 'Response'], offerRows(state)) : '';
}

export function board(state) {
  const n = state.rounds.length + 1;
  const last = state.rounds[state.rounds.length - 1];
  let h = '';
  if (last) h += lastResult(`Offer ${last.n} was ${last.accepted ? 'accepted' : 'rejected'}.`, last.accepted ? 'good' : 'neutral');
  const turn = proposerAt(state.opener, n) === 'human' ? 'your offer' : "the AI's offer";
  h += `<div class="facts"><p><strong>Offer:</strong> ${n} of ${MAX_OFFERS} (${turn})</p><p><strong>Your cost of delay:</strong> ${pct(state.costs.human)} per rejection</p><p>Each point is now worth ${worth(state.costs.human, n)} to you.</p></div>`;
  if (n >= 8) h += `<p class="warnline">Offer ${MAX_OFFERS} is the last. If it is rejected, you both get 0.</p>`;
  h += historyHtml(state);
  return h;
}

export function hints(state) {
  const n = state.rounds.length + 1;
  const keep = keepFor(state, COACH_AI_COST);
  const out = [];
  const proposing = proposerAt(state.opener, n) === 'human';
  if (proposing) {
    out.push({
      label: 'textbook',
      text: `The textbook offer keeps ${keep[n]} and gives the AI ${PIE - keep[n]}, the least it should accept given what waiting is worth to it. (I'm assuming the AI's cost is ${pct(COACH_AI_COST)}, since you can't see it.)`,
    });
  } else {
    const v = n >= MAX_OFFERS ? 0 : round1(keep[n + 1] * (1 - state.costs.human));
    out.push({ label: 'textbook', text: `Rejecting is worth about ${fmt(v)} to you now, so the textbook accepts anything worth more than that. (This assumes the AI's cost is ${pct(COACH_AI_COST)}.)` });
  }
  out.push({ label: 'people', text: 'Most people open near an even split and accept offers above about a third. Offers below a fifth are often rejected.' });
  const parts = [];
  const aiOffers = state.rounds.filter((r) => r.proposer === 'ai').map((r) => r.keep);
  if (aiOffers.length >= 2) parts.push(`conceded ${fmt(round1((aiOffers[0] - aiOffers[aiOffers.length - 1]) / (aiOffers.length - 1)))} points per offer on average`);
  const rejected = state.rounds.filter((r) => r.proposer === 'human' && !r.accepted).map((r) => PIE - r.keep);
  if (rejected.length) parts.push(`rejected offers that gave it as much as ${Math.max(...rejected)}`);
  if (parts.length) out.push({ label: 'sofar', text: `${parts.join(', and ')}.` });
  return out;
}

export function turningPoint(state) {
  const got = state.deal ? state.deal.pay[0] : 0;
  for (const r of state.rounds) {
    if (r.accepted) break;
    const myShare = r.proposer === 'human' ? r.keep : PIE - r.keep;
    const was = payoffFor(myShare, state.costs.human, r.n);
    if (got < was) {
      const who = r.proposer === 'human' ? 'The AI rejected your offer' : "You rejected the AI's offer";
      return { round: r.n, text: `${who} at offer ${r.n}, which was worth ${fmt(was)} to you then. You ended with ${fmt(got)}.` };
    }
  }
  if (state.deal) {
    const d = state.deal;
    return { round: d.n, text: `The deal at offer ${d.n}: you got ${d.share.human} points, worth ${fmt(d.pay[0])} after the delay.` };
  }
  const last = state.rounds[state.rounds.length - 1];
  return { round: last ? last.n : 1, text: 'No offer was accepted, so you both got 0.' };
}

/** What missing the deadline cost each side. The 0 for both is kept on purpose as the lesson (PRD 3, rule 5). */
export function noDealCost(state) {
  const best = (who, cost) => {
    let top = null;
    for (const r of state.rounds) {
      if (r.accepted || r.proposer === who) continue;
      const v = payoffFor(PIE - r.keep, cost, r.n);
      if (!top || v > top.value) top = { value: v, n: r.n };
    }
    return top;
  };
  return { you: best('human', state.costs.human), ai: best('ai', state.costs.ai) };
}

function noDealHtml(state) {
  const { you, ai } = noDealCost(state);
  const parts = [];
  if (you && you.value > 0) parts.push(`you turned down an offer at offer ${you.n} that was worth ${fmt(you.value)} to you then`);
  if (ai && ai.value > 0) parts.push(`the AI turned down your offer at offer ${ai.n}, which was worth ${fmt(ai.value)} to it then`);
  const lost = parts.length ? ` Holding out cost you both: ${parts.join(', and ')}.` : '';
  return `<p><strong>Why you both scored 0:</strong> no offer was accepted by offer ${MAX_OFFERS}, so the whole pie was lost.${lost} The 0 is what makes the deadline a real threat. Each side was betting the other would give in first, and when neither did, both ended with nothing. Almost any deal would have beaten no deal.</p>`;
}

export function debrief(state, ctx = {}) {
  const keep = keepFor(state);
  const s = state.deal ? state.deal.pay[0] + state.deal.pay[1] : 0;
  let details = historyHtml(state);
  details += `<p>Value lost to delay: <strong>${fmt(round1(PIE - s))}</strong> of ${PIE} points.</p>`;
  details += `<p>Costs: yours ${pct(state.costs.human)}, the AI's ${pct(state.costs.ai)}.</p>`;
  if (!state.deal) details += noDealHtml(state);
  const openerName = state.opener === 'human' ? 'you' : 'the AI';
  const dOpen = 1 - state.costs[state.opener];
  const dOther = 1 - state.costs[state.opener === 'human' ? 'ai' : 'human'];
  const classic = round1(((1 - dOther) / (1 - dOpen * dOther)) * PIE);
  details += `<p>The textbook split for this exact game: ${openerName} (the opener) keeps ${keep[1]} at offer 1. With no limit on the number of offers, the opener would keep about ${fmt(classic)}. The ${MAX_OFFERS}-offer limit gives whoever makes offer ${MAX_OFFERS} extra power, because the other side must take whatever is left or get nothing.</p>`;
  const aiKeeps = state.rounds.filter((r) => r.proposer === 'ai').map((r) => r.keep);
  const asked = aiKeeps.length ? `It asked for ${aiKeeps[0]}${aiKeeps.length > 1 ? ` and came down to ${aiKeeps[aiKeeps.length - 1]}` : ''}.` : 'It never made an offer.';
  return { details, opponentPlay: `Its cost of delay was ${pct(state.costs.ai)}. ${asked}` };
}

export const lesson =
  'Each rejection shrinks the pie for both sides, so patience is power: the side that loses less by waiting can hold out for more. Good negotiators settle quickly, because a slightly smaller share today often beats a bigger share later.';
export const example =
  'A seller who must move house next week usually accepts a lower price than one who can wait months. Buyers can often sense that, and offer less.';

export const lessonCheck = {
  question: 'Two people bargain over 100 points and lose value with every rejection. Who should expect the larger share?',
  options: {
    A: 'Whoever speaks first, always.',
    B: 'The side that loses less from waiting.',
    C: 'The side that asks for more at the start.',
    D: 'They should always split 50 and 50.',
  },
  correct: 'B',
  explanation:
    'Every rejection costs something. The side that loses less by waiting has the stronger threat to say no, so the other side gives up more to settle now.',
};

