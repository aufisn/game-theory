// Game 6 · Text: board, hints, debrief and lesson check.
import { table, lastResult, lineChart } from '../shared.js';
import { expected, deal, MULT } from './rules.js';
import { fmt, round1, wholeInRange } from '../../lib/util.js';

export const title = "Winner's curse";
export const tile = "When the other side says yes, ask what their yes tells you.";
export const rulesSummary =
  "Eight deals. Each time you make one take-it-or-leave-it offer for a company. It is worth between 0 and 100 to its owner, every value equally likely, and 1.5 times that to you. The owner knows the exact value and accepts any offer at or above it. Then the value is revealed.";

function describe(r) {
  if (r.timedOut) return `Deal ${r.n}: you made no offer in time. The value to the owner was ${r.value}.`;
  return `Deal ${r.n}: you offered ${r.offer}; the value to the owner was ${r.value}, so the owner ${r.accepted ? 'accepted' : 'rejected'}. ${r.accepted ? `It's worth ${fmt(round1(MULT * r.value))} to you, so you scored ${fmt(r.pay[0])}.` : 'You scored 0.'}`;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return table(
    ['Deal', 'Offer', 'Value to owner', 'Result', 'Your points'],
    state.rounds.map((r) => [String(r.n), r.timedOut ? 'None' : String(r.offer), String(r.value), r.timedOut ? 'No offer' : r.accepted ? 'Accepted' : 'Rejected', fmt(r.pay[0])]),
  );
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  let h = '';
  if (last) h += lastResult(describe(last), last.pay[0] < 0 ? 'bad' : last.pay[0] > 0 ? 'good' : 'neutral');
  h += historyHtml(state);
  return h;
}

export function hints(state, draft) {
  const out = [];
  const v = wholeInRange(draft && draft.raw !== undefined ? draft.raw : '50', 0, 100);
  if (v.ok) {
    const b = v.value;
    const avg = round1(b / 2);
    out.push({
      label: 'textbook',
      text: `If the owner accepts ${b}, the company is worth between 0 and ${b} to them, ${fmt(avg)} on average, so ${fmt(round1(avg * MULT))} to you. That's less than ${b}.`,
    });
  } else {
    out.push({ label: 'textbook', text: 'Every positive offer loses points on average here, so the textbook offer is 0.' });
  }
  out.push({ label: 'people', text: 'Most people offer between 50 and 75, reasoning from the average value of 50 without thinking about what acceptance tells them.' });
  const rs = state.rounds;
  if (rs.length) {
    const won = rs.filter((r) => r.accepted);
    const avg = won.length ? round1(won.reduce((a, r) => a + r.pay[0], 0) / won.length) : 0;
    out.push({ label: 'sofar', text: `You've won ${won.length} of ${rs.length} deals${won.length ? ` and your accepted deals averaged ${fmt(avg)} points each` : ''}.` });
  }
  return out;
}

export function turningPoint(state) {
  const lost = state.rounds.find((r) => r.accepted && r.pay[0] < 0);
  if (lost) return { round: lost.n, text: `${describe(lost)} This was the first deal you won that lost points.` };
  const offered = state.rounds.filter((r) => !r.timedOut);
  if (!offered.length) return { round: 1, text: 'You made no offers.' };
  const hi = offered.reduce((a, r) => (r.offer > a.offer ? r : a));
  return { round: hi.n, text: `${describe(hi)} No winning deal lost points; this was your highest offer.` };
}

export function debrief(state) {
  let details = historyHtml(state);
  const pts = Array.from({ length: 101 }, (_, b) => expected(b));
  const markers = state.rounds.filter((r) => !r.timedOut).map((r) => ({ x: r.offer, y: expected(r.offer), label: `Deal ${r.n}: offer ${r.offer}` }));
  details += lineChart({
    series: [{ label: 'Expected points for an offer', points: pts }],
    yMin: -25,
    yMax: 0,
    xLabels: pts.map((_, i) => (i % 25 === 0 ? String(i) : '')),
    title: 'Expected points against offer size, with your offers marked',
    markers,
  });
  details += `<p class="small">Each dot is one of your offers. The curve is the average result of that offer before the value is known: 0 for an offer of 0, about −9.1 for 60 and −25 for 100.</p>`;
  return {
    details,
    opponentPlay: "The owner accepted any offer at or above the company's true value.",
    naNote: "The seller isn't trying to beat you, so there's no winner here; compare your total with the textbook's 0",
    aiLabel: 'Seller',
  };
}

export const lesson =
  'The owner only says yes when your offer is at least what the company is worth to them, so a yes means the company is at the low end of what you hoped. Here that effect beats the 50% gain you add, and every positive offer loses on average. When the other side knows more and decides whether to deal, ask what their yes would tell you.';
export const example =
  "A used car that a private seller is happy to let go at your price is more likely to have a problem you can't see. Economists call this the market for lemons.";

export const lessonCheck = {
  question: 'Why does every positive offer lose points on average in this game?',
  options: {
    A: 'Because the seller lies about the value.',
    B: 'Because an accepted offer means the value is at most your offer, about half your offer on average, and 1.5 times that is still less than you paid.',
    C: 'Because the company is worth nothing to you.',
    D: 'Because offers are capped at 100.',
  },
  correct: 'B',
  explanation:
    "If the owner accepts b, the company is worth between 0 and b to them, b/2 on average, so 0.75 × b to you. You paid b, so on average you lose a quarter of your offer.",
};

export { deal };
