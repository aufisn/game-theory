// Game 5 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { PRIZE, BUDGET, lastBid } from './rules.js';
import { fmt } from '../../lib/util.js';

export const title = 'Dollar auction';
export const tile = 'Why bidders pay more than the prize is worth.';
export const rulesSummary = `Three auctions for a ${PRIZE}-point prize. You and the AI take turns: raise the high bid in steps of 5, or pass. A pass ends the auction. The top bidder pays their bid and gets the prize; the runner-up pays their own last bid and gets nothing. Each of you has a budget of ${BUDGET} per auction.`;

const name = (w) => (w === 'human' ? 'You' : 'The AI');

function ladder(a) {
  const rows = a.events.map((e, i) => [String(i + 1), e.who === 'human' ? 'You' : 'AI', e.type === 'bid' ? `Bid ${e.amount}` : 'Pass']);
  return rows.length ? table(['#', 'Who', 'Action'], rows) : '<p class="muted">No bids yet.</p>';
}

function resultText(a) {
  const r = a.result;
  if (!r.winner) return `Auction ${a.n}: nobody bid, so the prize went unsold. You both scored 0.`;
  const loser = r.winner === 'human' ? 'ai' : 'human';
  const lb = lastBid(a, loser);
  let t = `Auction ${a.n}: ${r.winner === 'human' ? 'you' : 'the AI'} won at ${a.high}. `;
  if (r.capped) t += `${r.winner === 'human' ? "The AI couldn't" : "You couldn't"} bid more than ${BUDGET}. `;
  t += `${name(loser)} ${lb ? `paid ${lb} for nothing` : 'never bid and paid nothing'}. You scored ${fmt(r.pay[0])}, the AI ${fmt(r.pay[1])}.`;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function board(state) {
  const a = state.auctions[state.auctions.length - 1];
  const prev = state.auctions[state.auctions.length - 2];
  let h = '';
  if (prev && prev.done && !a.events.length) h += lastResult(resultText(prev), prev.result.pay[0] < 0 ? 'bad' : 'neutral');
  const you = lastBid(a, 'human');
  const ai = lastBid(a, 'ai');
  h += `<div class="facts"><p><strong>Prize:</strong> ${PRIZE}</p><p><strong>High bid:</strong> ${a.high ? `${a.high} (${a.highBy === 'human' ? 'you' : 'AI'})` : 'none'}</p><p><strong>Your last bid:</strong> ${you}</p><p><strong>AI's last bid:</strong> ${ai}</p><p><strong>Budget:</strong> ${BUDGET} each</p></div>`;
  if (you + ai > PRIZE) h += `<p class="warnline">Together you've bid ${you + ai}, more than the prize is worth.</p>`;
  h += ladder(a);
  return h;
}

export function historyHtml(state) {
  return state.auctions.filter((a) => a.done).map((a) => `<p>${resultText(a)}</p>`).join('');
}

export function hints(state) {
  const a = state.auctions[state.auctions.length - 1];
  const out = [
    { label: 'textbook', text: "Points you've already bid are gone either way. Only ask: is the next raise worth it, knowing the other side faces the same question? The safest textbook plan is to bid little or nothing." },
    { label: 'people', text: "In classroom versions, bidding often goes well past the prize's value, because each raise feels like it saves the money already bid." },
  ];
  const all = state.auctions.flatMap((x) => x.events.filter((e) => e.who === 'ai'));
  if (all.length) {
    const r = all.filter((e) => e.type === 'bid').length;
    const p = all.filter((e) => e.type === 'pass').length;
    const n = state.auctions.filter((x) => x.events.length).length;
    const above = state.auctions.filter((x) => x.events.some((e) => e.who === 'ai' && e.type === 'bid' && e.amount > 100)).length;
    out.push({ label: 'sofar', text: `raised ${r} time${r === 1 ? '' : 's'} and passed ${p} time${p === 1 ? '' : 's'}; it has bid above 100 in ${above} of ${n} auction${n === 1 ? '' : 's'}.` });
  }
  const total = lastBid(a, 'human') + lastBid(a, 'ai');
  if (total > PRIZE) out.push({ label: 'extra', text: `Together you've now bid ${total}, more than the prize is worth.` });
  return out;
}

export function turningPoint(state) {
  for (const a of state.auctions) {
    const last = { human: 0, ai: 0 };
    for (const e of a.events) {
      if (e.type !== 'bid') continue;
      last[e.who] = e.amount;
      if (last.human + last.ai > PRIZE) {
        return {
          round: a.n,
          text: `In auction ${a.n}, ${e.who === 'human' ? 'your' : "the AI's"} bid of ${e.amount} pushed the two bids together to ${last.human + last.ai}, more than the ${PRIZE}-point prize. From there, both of you were losing points overall.`,
        };
      }
    }
  }
  const done = state.auctions.filter((a) => a.done);
  if (!done.length) return { round: 1, text: '' };
  const worst = done.reduce((w, a) => (a.result.pay[0] < w.result.pay[0] ? a : w));
  return { round: worst.n, text: `${resultText(worst)} The bids never added up to more than the prize, and this was your lowest-scoring auction.` };
}

export function debrief(state) {
  let details = '';
  const rows = state.auctions.filter((a) => a.done).map((a) => [
    String(a.n),
    a.result.winner ? (a.result.winner === 'human' ? 'You' : 'AI') : 'Unsold',
    String(a.result.winner ? a.high : 0),
    `${fmt(a.result.pay[0])}, ${fmt(a.result.pay[1])}`,
    `${a.result.paidTotal} vs ${PRIZE}`,
  ]);
  details += table(['Auction', 'Won by', 'Winning bid', 'Points (you, AI)', 'Paid by both vs prize'], rows);
  for (const a of state.auctions.filter((x) => x.done)) {
    details += `<details><summary>Auction ${a.n} bid ladder</summary>${ladder(a)}</details>`;
  }
  const aiEv = state.auctions.flatMap((x) => x.events.filter((e) => e.who === 'ai'));
  const r = aiEv.filter((e) => e.type === 'bid').length;
  const top = Math.max(0, ...aiEv.filter((e) => e.type === 'bid').map((e) => e.amount));
  return { details, opponentPlay: `It raised ${r} time${r === 1 ? '' : 's'}, and its highest bid was ${top}.` };
}

export const lesson =
  "Each raise looks rational on its own, because it turns a sure loss into a chance of winning. But both bidders think that way, so the bidding climbs past the prize's value. Money already spent shouldn't drive the next decision; decide before you start how far you'll go.";
export const example =
  'Britain and France kept funding the Concorde airliner long after it was clear it would never pay back, partly because so much had already been spent. Economists still call this the Concorde fallacy.';

export const lessonCheck = {
  question: "You've bid 90 for a 100-point prize and the other bidder has bid 95. What's the best way to think about raising to 100?",
  options: {
    A: "Raise, because you've already spent 90 and must protect it.",
    B: "Ignore the 90 you've bid; it's lost either way, so ask whether raising is likely to end the contest at a gain.",
    C: 'Always raise until you win.',
    D: 'Raise to 200 to scare the other bidder off.',
  },
  correct: 'B',
  explanation:
    'The 90 is a sunk cost: you pay it whether or not you raise. What matters is whether the next raise is likely to end with you winning at a gain, knowing the other bidder faces the same pull to keep going.',
};
