// Game 3 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { PIE } from './rules.js';
import { listText } from '../../lib/util.js';

export const title = 'Ultimatum game';
export const tile = 'Why people turn down free money, and what that means for your offer.';
export const rulesSummary =
  'Seven rounds of splitting 100 points. Round 1 is a dictator round: you give the AI what you like, it cannot refuse, and these points do not count toward either score. Then you take turns: one side offers the other a share, and the other accepts (the split happens) or rejects (both get 0 that round).';

const DICTATOR_REFERENCE = 28;

function proposerWord(r) {
  return r.type === 'human' ? 'You' : 'AI';
}

function describe(r) {
  if (r.type === 'dictator') return `In the dictator round you gave the AI ${r.offer} of 100.`;
  const who = r.type === 'human' ? 'You offered the AI' : 'The AI offered you';
  const responder = r.type === 'human' ? 'the AI' : 'you';
  return `${who} ${r.offer} of 100, and ${responder} ${r.accepted ? 'accepted' : 'rejected'}. You got ${r.pay[0]}, the AI got ${r.pay[1]}.`;
}

function roundRows(state) {
  return state.rounds
    .filter((r) => r.type !== 'dictator')
    .map((r) => [String(r.n), proposerWord(r), `${r.offer} to ${r.type === 'human' ? 'AI' : 'you'}`, r.accepted ? 'Accepted' : 'Rejected', `${r.pay[0]}, ${r.pay[1]}`]);
}

export function historyHtml(state) {
  const rows = roundRows(state);
  const gift = state.rounds.find((r) => r.type === 'dictator');
  let h = gift ? `<p>Dictator round: you gave ${gift.offer}.</p>` : '';
  if (rows.length) h += table(['Round', 'Proposer', 'Offer', 'Response', 'Points (you, AI)'], rows);
  return h;
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  let h = '';
  if (last) h += lastResult(`Round ${last.n}: ${describe(last)}`, last.accepted ? 'neutral' : 'bad');
  h += `<p class="muted">Each round splits ${PIE} points. Only rounds 2 to 7 count toward the scores.</p>`;
  return h;
}

export function hints(state) {
  const n = state.rounds.length + 1;
  const out = [];
  if (n === 1) {
    out.push({ label: 'textbook', text: 'Nothing forces you to give anything here, so the textbook gives 0.' });
    out.push({ label: 'people', text: `In experiments people give about ${DICTATOR_REFERENCE} of 100 on average.` });
    return out;
  }
  const proposing = n % 2 === 0;
  if (proposing) {
    out.push({ label: 'textbook', text: 'A purely selfish responder accepts any positive amount, so the textbook offer is 1.' });
    out.push({ label: 'people', text: 'Most people offer 40 to 50. Offers under 20 are rejected about half the time.' });
  } else {
    out.push({ label: 'textbook', text: 'Rejecting leaves you with 0, so the textbook accepts any positive offer.' });
    out.push({ label: 'people', text: 'Many people reject offers under 20, to punish what feels unfair.' });
  }
  const yours = state.rounds.filter((r) => r.type === 'human');
  const theirs = state.rounds.filter((r) => r.type === 'ai');
  const parts = [];
  if (yours.length) {
    const acc = yours.filter((r) => r.accepted).map((r) => r.offer);
    const rej = yours.filter((r) => !r.accepted).map((r) => r.offer);
    parts.push(`accepted offers of ${listText(acc)} and rejected ${listText(rej)}`);
  }
  if (theirs.length) parts.push(`offered you ${listText(theirs.map((r) => r.offer))}`);
  if (parts.length) out.push({ label: 'sofar', text: `${parts.join(', and ')}.` });
  return out;
}

export function turningPoint(state) {
  const rs = state.rounds.filter((r) => r.type !== 'dictator');
  const rej = rs.find((r) => !r.accepted);
  if (rej) return { round: rej.n, text: `${describe(rej)} This was the first rejected offer.` };
  if (!rs.length) return { round: 1, text: '' };
  const low = rs.reduce((a, r) => (r.offer < a.offer ? r : a));
  return { round: low.n, text: `${describe(low)} No offer was rejected; this was the lowest one accepted.` };
}

export function debrief(state) {
  const gift = state.rounds.find((r) => r.type === 'dictator');
  let details = historyHtml(state).replace(/^<p>Dictator round:[^<]*<\/p>/, '');
  if (gift) {
    details += `<p>Dictator round: you gave the AI <strong>${gift.offer}</strong> of 100. In a review of more than 100 dictator experiments, people gave about ${DICTATOR_REFERENCE}% on average (Engel, 2011). These points did not count toward the scores.</p>`;
    const mine = state.rounds.filter((r) => r.type === 'human').map((r) => r.offer);
    if (mine.length) {
      const avg = Math.round(mine.reduce((a, b) => a + b, 0) / mine.length);
      const gap = avg - gift.offer;
      details += gap > 0
        ? `<p>When the AI could say no, you offered ${avg} on average, ${gap} more than you gave when it couldn't. That extra ${gap} came from the chance of a refusal, not from generosity.</p>`
        : `<p>When the AI could say no, you offered ${avg} on average, no more than you gave when it couldn't. Your offers came from your own sense of fairness, not from fear of a refusal.</p>`;
    }
  }
  const theirs = state.rounds.filter((r) => r.type === 'ai').map((r) => r.offer);
  const acc = state.rounds.filter((r) => r.type === 'human' && r.accepted).map((r) => r.offer);
  const rej = state.rounds.filter((r) => r.type === 'human' && !r.accepted).map((r) => r.offer);
  return {
    details,
    opponentPlay: `It offered you ${listText(theirs)}, accepted ${listText(acc)} and rejected ${listText(rej)}.`,
  };
}

export const lesson =
  "The textbook expects responders to take anything above zero. People don't: they turn down offers that feel insulting, and proposers who know this offer close to half. Fairness is part of the game whenever the other side can say no. The dictator round shows that many people give even when nothing forces them to.";
export const example =
  'When a seller makes a take-it-or-leave-it price that feels greedy, many buyers walk away even though they wanted the item, just to avoid rewarding it.';

