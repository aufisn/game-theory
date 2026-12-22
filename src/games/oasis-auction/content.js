// Game 12 · Text: board, hints, debrief and lesson check.
import { table, lastResult, lineChart } from '../shared.js';
import { AUCTIONS, NOISE, LOW, HIGH } from './rules.js';
import { fmt, round1 } from '../../lib/util.js';

export const title = 'Oasis auction';
export const tile = 'Winning the auction can mean you guessed too high.';
export const rulesSummary = `${AUCTIONS} auctions for an oasis worth the same to both of you, somewhere from ${LOW} to ${HIGH}. Each of you gets a private estimate within ${NOISE} of the true value. You bid in secret; the higher bid wins and pays its own bid, so the winner scores the true value minus the bid. Then the true value is revealed.`;

function describe(r) {
  const yours = r.timedOut || !r.bid.human ? 'you stayed out' : `you bid ${r.bid.human}`;
  const theirs = r.bid.ai ? `the AI bid ${r.bid.ai}` : 'the AI stayed out';
  const who = r.winner === 'human' ? `You won${r.tie ? ' the coin toss' : ''} and scored ${fmt(r.pay[0])}` : r.winner === 'ai' ? `The AI won${r.tie ? ' the coin toss' : ''} and scored ${fmt(r.pay[1])}` : 'Nobody won';
  return `Oasis ${r.n}: your estimate was ${r.est.human}; ${yours} and ${theirs}. The true value was ${r.value}. ${who}.`;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return `${table(
    ['Oasis', 'Estimate', 'Bids', 'Value', 'You'],
    state.rounds.map((r) => [String(r.n), String(r.est.human), `${r.bid.human || '–'} / ${r.bid.ai || '–'}`, String(r.value), fmt(r.pay[0])]),
  )}<p class="table-key">Bids: yours / the AI’s; – means no bid. You: your points.</p>`;
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  if (!last) return '';
  return lastResult(describe(last), last.pay[0] > 0 ? 'good' : last.pay[0] < 0 ? 'bad' : 'neutral');
}

export function hints(state) {
  const n = state.rounds.length + 1;
  const e = state.est.human[n - 1];
  const out = [
    { label: 'textbook', text: `Your estimate is ${e}. If you win, it's usually because your estimate was the higher of the two, so it was more likely too high. The textbook bid allows for that: about your estimate minus ${NOISE}, here ${Math.max(0, e - NOISE)}.` },
    { label: 'people', text: 'Most people bid close to their estimate, or a little under it. Winners then often find the oasis was worth less than they paid.' },
  ];
  const rs = state.rounds;
  if (rs.length) {
    const bids = rs.filter((r) => r.bid.ai > 0);
    const gap = bids.length ? round1(bids.reduce((a, r) => a + (r.value - r.bid.ai), 0) / bids.length) : null;
    const won = rs.filter((r) => r.winner === 'ai').length;
    out.push({ label: 'sofar', text: `won ${won} of ${rs.length} auctions${gap !== null ? `, bidding on average ${fmt(Math.abs(gap))} ${gap >= 0 ? 'below' : 'above'} the true value` : ''}.` });
  }
  return out;
}

export function turningPoint(state) {
  const rs = state.rounds;
  const loss = rs.find((r) => r.winner === 'human' && r.pay[0] < 0);
  if (loss) return { round: loss.n, text: `${describe(loss)} This was the first auction you won and lost points on: the winner's curse.` };
  const won = rs.filter((r) => r.winner === 'human');
  if (won.length) {
    const best = won.reduce((a, r) => (r.pay[0] > a.pay[0] ? r : a));
    return { round: best.n, text: `${describe(best)} No auction you won lost points; this was your best one.` };
  }
  return { round: rs.length ? rs[0].n : 1, text: rs.length ? `${describe(rs[0])} You didn't win an auction.` : '' };
}

export function debrief(state) {
  const rs = state.rounds;
  let details = historyHtml(state);
  const won = rs.filter((r) => r.winner === 'human');
  const over = won.filter((r) => r.est.human > r.value).length;
  if (won.length) details += `<p>You won ${won.length} of ${AUCTIONS} auctions. In ${over} of them your estimate was above the true value.</p>`;
  details += lineChart({
    series: [
      { label: 'True value', points: rs.map((r) => r.value) },
      { label: 'Your bid', points: rs.map((r) => r.bid.human || 0), dashed: true },
    ],
    yMin: 0,
    yMax: 175,
    xLabels: rs.map((r) => String(r.n)),
    title: 'Your bids against the true value, auction by auction',
  });
  const shades = rs.filter((r) => r.bid.ai > 0).map((r) => r.est.ai - r.bid.ai);
  const avg = shades.length ? round1(shades.reduce((a, b) => a + b, 0) / shades.length) : 0;
  return { details, opponentPlay: shades.length ? `On average it bid ${fmt(Math.abs(avg))} ${avg >= 0 ? 'below' : 'above'} its own estimate.` : 'It made no bids.' };
}

export const lesson =
  "When something is worth the same to everyone but nobody knows exactly how much, the winner of an auction is usually the bidder who guessed highest, so winning is bad news about your guess. Bid below your estimate, and the rougher your estimate, the further below. Winning and losing money is the winner's curse.";
export const example =
  'When sports teams bid for a free-agent player, the team that pays the most is often the one that rated the player most highly of all, and many record signings fail to live up to their price.';
