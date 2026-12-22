// Game 11 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { BRIDGES, FEE } from './rules.js';
import { fmt } from '../../lib/util.js';

export const title = 'Bridge toll';
export const tile = "Don't build on a promise the other side won't want to keep.";
export const rulesSummary = `${BRIDGES} bridges. For each one you choose: build it (costs you 2), ask the AI to sign a toll deal first (costs you ${FEE}, signed or not), or leave it. Once a bridge stands, the AI owns the road and sets the toll: fair gives you 3 and the AI 3, greedy gives you 0 and the AI 5. A signed deal fixes the toll at fair.`;

const DEAL = { none: 'No deal', signed: 'Signed', refused: 'Refused' };
const TOLL = { fair: 'Fair', greedy: 'Greedy' };

function describe(r) {
  const deal = r.deal === 'signed' ? 'The AI signed the toll deal' : r.deal === 'refused' ? 'The AI refused to sign' : null;
  const what = r.built ? `you built it and the toll was ${r.toll}` : "you didn't build it";
  return `Bridge ${r.n}: ${deal ? `${deal}, and ` : ''}${what}. You got ${fmt(r.pay[0])}, the AI ${fmt(r.pay[1])}.`;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return table(
    ['Bridge', 'Deal', 'Toll', 'You', 'AI'],
    state.rounds.map((r) => [String(r.n), r.deal === 'none' ? '–' : DEAL[r.deal], r.built ? TOLL[r.toll] : 'Not built', fmt(r.pay[0]), fmt(r.pay[1])]),
  );
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  return last && state.step === 'plan' ? lastResult(describe(last), last.pay[0] > 0 ? 'good' : last.pay[0] < 0 ? 'bad' : 'neutral') : '';
}

export function hints(state) {
  const out = [];
  if (state.step === 'build' && state.deal === 'refused') {
    out.push({ label: 'textbook', text: 'Without a signed deal, an owner with nothing more to gain from you charges the greedy toll once the bridge stands, so building now loses 2.' });
  } else {
    out.push({ label: 'textbook', text: `Work back from the toll: once you've built, greedy pays the AI more, so a promise of fairness isn't enough. A signed deal costs ${FEE} and locks in the fair toll, so ask for one and build only if it's signed.` });
  }
  out.push({ label: 'people', text: 'Most people build on trust at first, and only start asking for signed deals after being charged a greedy toll.' });
  const rs = state.rounds;
  if (rs.length) {
    const built = rs.filter((r) => r.built && r.deal !== 'signed');
    const greedy = built.filter((r) => r.toll === 'greedy').length;
    const asked = rs.filter((r) => r.deal !== 'none');
    const signed = asked.filter((r) => r.deal === 'signed').length;
    let t = `charged the greedy toll on ${greedy} of ${built.length} bridges you built without a deal`;
    if (asked.length) t += `, and signed ${signed} of ${asked.length} deals you asked for`;
    out.push({ label: 'sofar', text: `${t}.` });
  }
  return out;
}

export function turningPoint(state) {
  const rs = state.rounds;
  const cheated = rs.find((r) => r.toll === 'greedy');
  if (cheated) return { round: cheated.n, text: `${describe(cheated)} This was the first greedy toll: the AI took the bridge's value once you couldn't take it back.` };
  const signed = rs.find((r) => r.deal === 'signed' && r.built);
  if (signed) return { round: signed.n, text: `${describe(signed)} This was the first bridge built under a signed deal.` };
  return { round: rs.length ? rs[0].n : 1, text: rs.length ? describe(rs[0]) : '' };
}

export function debrief(state) {
  const rs = state.rounds;
  const built = rs.filter((r) => r.built).length;
  const greedy = rs.filter((r) => r.toll === 'greedy').length;
  const fees = rs.filter((r) => r.deal !== 'none').length;
  let details = historyHtml(state);
  details += `<p>You built ${built} of ${BRIDGES} bridges. ${greedy ? `${greedy} ${greedy === 1 ? 'was' : 'were'} charged the greedy toll.` : 'None was charged the greedy toll.'} You paid the ${FEE} deal fee ${fees} ${fees === 1 ? 'time' : 'times'}.</p>`;
  const tolls = rs.filter((r) => r.toll && r.deal !== 'signed').map((r) => TOLL[r.toll].toLowerCase());
  const answers = rs.filter((r) => r.deal !== 'none').map((r) => (r.deal === 'signed' ? 'signed' : 'refused'));
  let play = '';
  if (answers.length) play += `Asked for deals, it ${answers.join(', ')}. `;
  if (tolls.length) play += `Free to set the toll, it chose ${tolls.join(', ')}.`;
  return { details, opponentPlay: play.trim(), naNote: 'The toll owner earns from every bridge you build, so compare your total with the textbook\'s instead', aiLabel: 'Toll owner' };
}

export const lesson =
  "Once you've sunk money into something only the other side can use, they can squeeze you: the hold-up problem. A promise to be fair is worth little if breaking it pays them more when the moment comes. Get the terms fixed before you commit, or be ready to walk away; a credible deal is worth paying for.";
export const example =
  'A builder who has already poured the foundations has little room to argue when the client suddenly disputes the price. Builders protect themselves by agreeing stage payments before the work starts.';
