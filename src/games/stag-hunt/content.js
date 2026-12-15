// Game 7 · Text: board, hints, debrief and lesson check.
import { strip, payoffTable, lastResult } from '../shared.js';
import { PAYOFF } from './rules.js';

const WORD = { S: 'stag', H: 'hare' };

export const title = 'Stag hunt';
export const tile = 'Trust, not temptation: the safe choice versus the better one.';
export const rulesSummary =
  'Ten rounds. Each round you and the AI choose to hunt the stag or the hare, at the same time. Two stag hunters get 4 each. A lone stag hunter gets nothing while the hare hunter gets 3. Two hare hunters get 3 each. Hare is safe; stag pays more only if you both go for it.';

function cells() {
  return ['S', 'H'].map((y) => ['S', 'H'].map((a) => PAYOFF[y + a]));
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  const c = (side) => (r) => ({ text: r[side], tone: r[side] === 'S' ? 'good' : 'neutral', title: WORD[r[side]] });
  return strip([
    { label: 'You', cells: state.rounds.map(c('human')) },
    { label: 'AI', cells: state.rounds.map(c('ai')) },
  ]);
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  let h = '';
  if (last) {
    const tone = last.human === 'S' && last.ai === 'S' ? 'good' : last.human === 'S' ? 'bad' : 'neutral';
    h += lastResult(`Round ${last.n}: you hunted ${WORD[last.human]}, the AI hunted ${WORD[last.ai]}. You got ${last.pay[0]}, the AI got ${last.pay[1]}.`, tone);
  }
  h += payoffTable({
    youLabels: ['You hunt stag', 'You hunt hare'],
    aiLabels: ['AI hunts stag', 'AI hunts hare'],
    cells: cells(),
    highlight: last ? [last.human === 'S' ? 0 : 1, last.ai === 'S' ? 0 : 1] : null,
  });
  return h;
}

export function hints(state) {
  const rs = state.rounds;
  const out = [
    { label: 'textbook', text: "Stag pays more only if you're at least 75% sure the AI picks stag too. Hare is safe: 3 points whatever happens." },
    { label: 'people', text: 'Most people start with stag and keep at it while the other side does. One failed stag often pushes them to hare for good.' },
  ];
  if (rs.length) {
    const s = rs.filter((r) => r.ai === 'S').length;
    let copied = rs.length >= 2;
    for (let i = 1; i < rs.length; i++) if (rs[i].ai !== rs[i - 1].human) copied = false;
    out.push({ label: 'sofar', text: `picked stag in ${s} of ${rs.length} rounds${copied ? ' and copied your last choice every time' : ''}.` });
  }
  return out;
}

export function turningPoint(state) {
  const r = state.rounds.find((x) => x.human !== x.ai);
  if (r) {
    const who = r.human === 'S' ? 'You went for the stag and the AI took the hare' : 'The AI went for the stag and you took the hare';
    return { round: r.n, text: `${who}, so the stag hunter got nothing that round.` };
  }
  const first = state.rounds[0];
  return {
    round: 1,
    text: first && first.human === 'S' ? 'You both hunted the same animal every round, starting with stag in round 1.' : 'You both hunted the same animal every round, starting with hare in round 1.',
  };
}

export function debrief(state) {
  const rs = state.rounds;
  const ys = rs.filter((r) => r.human === 'S').length;
  const as = rs.filter((r) => r.ai === 'S').length;
  const both = rs.filter((r) => r.human === 'S' && r.ai === 'S').length;
  let details = historyHtml(state);
  details += `<p>You hunted stag in ${ys} of ${rs.length} rounds and the AI in ${as}. You both hunted stag together in ${both}. Stag every round with a willing partner would have scored 40; hare every round guarantees 30.</p>`;
  return { details, opponentPlay: `It hunted stag in ${as} of ${rs.length} rounds.` };
}

export const lesson =
  'Nobody gains by cheating here; the risk is being let down. When trust is uncertain, both sides drift to the safe, worse outcome. Signals of commitment and a history of showing up are what move a group to the better one.';
export const example =
  "A group of neighbours agrees to clean up a shared park on Saturday. If enough show up, the job is quick and the park is lovely; if you go alone, you waste your morning. Many stay home unless they're sure the others will come.";

export const lessonCheck = {
  question: 'In the stag hunt, why might a sensible player pick hare even though stag and stag is best for both?',
  options: {
    A: 'Because hare is worth more than stag.',
    B: 'Because stag pays only if the other player also picks stag, and hare is safe either way.',
    C: 'Because the other player always picks hare.',
    D: 'Because picking hare punishes the other player.',
  },
  correct: 'B',
  explanation:
    "Hare guarantees 3. Stag gives 4 only if the other side also goes for it, and 0 if not. Unless you're fairly sure of your partner, the safe choice is tempting, even though both would do better together.",
};
