// Game 14 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { HIRES, SUMMIT, RESERVE, CONTRACTS, byContract, contractLabel, guideWorth, yourExpected, CHANCE } from './rules.js';
import { fmt, round1 } from '../../lib/util.js';

export const title = 'Design the contract';
export const tile = "When you can't see who's good, let the contract sort them.";
export const rulesSummary = `${HIRES} hires. Each time you post one contract for a mountain guide, from ${CONTRACTS.map(contractLabel).join(' to ')}. The guide who answers is an expert (reaches the summit 9 times in 10) or a novice (1 in 10), and both say they're experts. A guide signs only if the contract is worth at least ${RESERVE} to them on average. Reaching the summit is worth ${SUMMIT} to you; you pay what the contract says.`;

const TYPE = { expert: 'an expert', novice: 'a novice' };

function describe(r) {
  if (!r.contract) return `Hire ${r.n}: you posted no contract in time, so no one was hired.`;
  const c = byContract[r.contract];
  if (!r.signed) return `Hire ${r.n}: you posted ${contractLabel(c)}. The guide, ${TYPE[r.type]}, turned it down, so no climb.`;
  return `Hire ${r.n}: you posted ${contractLabel(c)}. ${TYPE[r.type][0].toUpperCase() + TYPE[r.type].slice(1)} signed and ${r.summit ? 'reached the summit' : "didn't reach the summit"}. You scored ${fmt(r.pay[0])}.`;
}

const shortPay = (c) => (c.bonus ? `${c.base} + ${c.bonus}` : `${c.base} flat`);

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return `${table(
    ['Hire', 'Pay', 'Guide', 'Result', 'You'],
    state.rounds.map((r) => [String(r.n), r.contract ? shortPay(byContract[r.contract]) : 'None', r.type ? (r.type === 'expert' ? 'Expert' : 'Novice') : '–', !r.contract ? '–' : !r.signed ? 'Refused' : r.summit ? 'Summit' : 'Failed', fmt(r.pay[0])]),
  )}<p class="table-key">Pay: paid now + paid at the summit.</p>`;
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  if (!last) return '';
  return lastResult(describe(last), last.pay[0] > 0 ? 'good' : last.pay[0] < 0 ? 'bad' : 'neutral');
}

export function hints(state) {
  const out = [
    {
      label: 'textbook',
      text: `An honest novice signs only if base + 0.1 × bonus is at least ${RESERVE}; an expert if base + 0.9 × bonus is. ${contractLabel(byContract.b3x6)} is the cheapest contract experts sign and honest novices turn down, so only experts take it.`,
    },
    { label: 'people', text: 'Most people pick a flat fee or a small bonus, which feels safe. Novices sign those too, and you pay them whatever happens.' },
  ];
  const rs = state.rounds.filter((r) => r.contract);
  if (rs.length) {
    const signed = rs.filter((r) => r.signed);
    const nov = signed.filter((r) => r.type === 'novice').length;
    out.push({ label: 'sofar', text: `sent ${signed.length} guides who signed, ${nov} of them novices, and ${rs.length - signed.length} who turned your contract down.` });
  }
  return out;
}

export function turningPoint(state) {
  const rs = state.rounds;
  const badHire = rs.find((r) => r.signed && r.type === 'novice');
  if (badHire) return { round: badHire.n, text: `${describe(badHire)} This was the first novice your contract let in.` };
  const screened = rs.find((r) => !r.signed && r.type === 'novice');
  if (screened) return { round: screened.n, text: `${describe(screened)} This was the first time your contract kept a novice out.` };
  return { round: rs.length ? rs[0].n : 1, text: rs.length ? describe(rs[0]) : '' };
}

export function debrief(state) {
  const rs = state.rounds;
  let details = historyHtml(state);
  const exp = round1(rs.reduce((a, r) => a + r.expected, 0));
  details += `<p>On average your contracts were worth ${fmt(exp)} to you over the ${HIRES} hires; luck on the climbs made your actual total ${fmt(round1(rs.reduce((a, r) => a + r.pay[0], 0)))}. The rating uses the average, so the luck of each climb doesn't decide it.</p>`;
  details += table(
    ['Contract', 'Expert signs', 'Novice signs', 'You get from an expert', 'From a novice'],
    CONTRACTS.map((c) => [contractLabel(c), guideWorth(c, CHANCE.expert) >= RESERVE ? 'Yes' : 'No', guideWorth(c, CHANCE.novice) >= RESERVE ? 'Yes' : 'No', fmt(yourExpected(c, 'expert')), guideWorth(c, CHANCE.novice) >= RESERVE ? fmt(yourExpected(c, 'novice')) : 'No hire']),
    { caption: 'Each contract with honest guides, on average' },
  );
  const signed = rs.filter((r) => r.signed);
  const nov = signed.filter((r) => r.type === 'novice').length;
  const turned = rs.filter((r) => r.contract && !r.signed).length;
  return {
    details,
    opponentPlay: `${signed.length} guides signed, ${nov} of them novices; ${turned} turned your contract down.`,
    naNote: "The guides aren't trying to beat you, so there's no winner here; compare your total with the textbook's",
    aiLabel: 'Guides',
  };
}

export const lesson =
  "When you can't see who's good and everyone claims to be, don't ask; design the choice so people sort themselves. Pay mostly for results: those who can deliver happily take it, and those who can't turn it down. Make the bonus just big enough for the able to say yes, and no bigger.";
export const example =
  'A shop that pays its sales staff mostly on commission tends to attract people who are confident they can sell, while those who doubt themselves look for a job with a fixed wage.';
