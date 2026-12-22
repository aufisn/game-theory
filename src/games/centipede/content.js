// Game 16 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { POTS, TURNS, END, takePay, starterOf, moverAt } from './rules.js';

export const title = 'Centipede';
export const tile = 'Logic says grab at once; a little trust earns you both more.';
export const rulesSummary = `${POTS} pots. In each, you and the AI take turns, up to ${TURNS} turns: take the pot now, which ends it, or pass and let it grow. Taking at turn 1 gives the taker 3 and the other 1; every pass adds 1 to both shares, so taking at turn 6 gives 8 and 6. If nobody takes, the last to move gets ${END.last} and the other ${END.other}. You move first in pots 1 and 3, the AI in pots 2 and 4.`;

const WHO = { human: 'you', ai: 'the AI' };

function describe(r) {
  if (r.takenBy === null) return `Pot ${r.n}: nobody took, so it ended after turn ${TURNS}. You got ${r.pay[0]}, the AI ${r.pay[1]}.`;
  const who = WHO[r.takenBy];
  return `Pot ${r.n}: ${who === 'you' ? 'you' : 'the AI'} took at turn ${r.takenAt}. You got ${r.pay[0]}, the AI ${r.pay[1]}.`;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return `${table(
    ['Pot', 'First', 'Taken', 'You', 'AI'],
    state.rounds.map((r) => [String(r.n), r.starter === 'human' ? 'You' : 'AI', r.takenBy === null ? 'Nobody' : `${r.takenBy === 'human' ? 'You' : 'AI'}, turn ${r.takenAt}`, String(r.pay[0]), String(r.pay[1])]),
  )}<p class="table-key">First: who moved first in that pot. Taken: who took the pot, and at which turn.</p>`;
}

/** The pot as it stands: what each turn would pay, with the current turn marked. */
function ladder(state) {
  const p = state.rounds.length + 1;
  if (p > POTS) return '';
  const rows = [];
  for (let t = 1; t <= TURNS; t++) {
    const v = takePay(t);
    const mover = moverAt(p, t);
    const you = mover === 'human' ? v.taker : v.other;
    const ai = mover === 'human' ? v.other : v.taker;
    rows.push([`${t}${t === state.turn ? ' (now)' : ''}`, mover === 'human' ? 'You' : 'AI', String(you), String(ai)]);
  }
  const lastMover = moverAt(p, TURNS);
  rows.push(['Nobody takes', '', String(lastMover === 'human' ? END.last : END.other), String(lastMover === 'human' ? END.other : END.last)]);
  return table(['Turn', 'Mover', 'You', 'AI'], rows, { caption: `Pot ${p}: points if the mover takes at that turn` });
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  let h = '';
  if (last && state.turn <= 2) h += lastResult(describe(last), last.pay[0] >= 5 ? 'good' : last.pay[0] <= 2 ? 'bad' : 'neutral');
  const p = state.rounds.length + 1;
  if (p <= POTS && starterOf(p) === 'ai' && state.turn === 2) h += `<p class="small">Pot ${p}: the AI moved first and passed at turn 1.</p>`;
  return h + ladder(state);
}

export function hints(state) {
  const out = [
    {
      label: 'textbook',
      text: "Work back from the last turn: whoever moves there gains by taking, so the one before should take first, and so on back to turn 1. Pure logic says take at your first chance. But that only beats passing if the other side follows the same logic.",
    },
    { label: 'people', text: 'Most people pass for a few turns and take when the end gets close. Against another such player, both end up with far more than the logical 3 and 1.' },
  ];
  const rs = state.rounds;
  if (rs.length) {
    const aiTakes = rs.filter((r) => r.takenBy === 'ai').map((r) => r.takenAt);
    out.push({ label: 'sofar', text: aiTakes.length ? `taken the pot ${aiTakes.length} time${aiTakes.length === 1 ? '' : 's'}, at turn ${aiTakes.join(', ')}.` : 'never taken a pot first.' });
  }
  return out;
}

export function turningPoint(state) {
  const rs = state.rounds;
  const early = rs.find((r) => r.takenAt === 1 || r.takenAt === 2);
  if (early) return { round: early.n, text: `${describe(early)} Taking this early left both of you with very little.` };
  const ai = rs.find((r) => r.takenBy === 'ai');
  if (ai) return { round: ai.n, text: `${describe(ai)} This was the first pot the AI took before you did.` };
  return { round: rs.length ? rs[0].n : 1, text: rs.length ? describe(rs[0]) : '' };
}

export function debrief(state) {
  const rs = state.rounds;
  let details = historyHtml(state);
  const mine = rs.filter((r) => r.takenBy === 'human');
  const theirs = rs.filter((r) => r.takenBy === 'ai');
  const both = rs.reduce((a, r) => a + r.pay[0] + r.pay[1], 0);
  details += `<p>You took ${mine.length} pot${mine.length === 1 ? '' : 's'} and the AI ${theirs.length}. Together you collected ${both} points. Taking at turn 1 every time would have given the two of you only 16 over ${POTS} pots; letting the pot grow to turn 5 or 6 gives about 50.</p>`;
  return { details, opponentPlay: theirs.length ? `It took at turn ${theirs.map((r) => r.takenAt).join(', ')}.` : 'It never took a pot first.' };
}

export const lesson =
  "Reasoning back from a known end can make cooperation collapse at the very first step, yet real people pass for a while and both gain. Trust pays when the other side is likely to return it; the skill is reading how far it will go, and stepping out just before the other side does.";
export const example =
  'Two neighbours who take turns lending each other tools build up goodwill that is worth more than any single tool. If either expects the other to stop lending soon, they might keep the next tool for good, and the whole arrangement unravels.';
