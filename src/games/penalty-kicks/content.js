// Game 15 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { KICKS, GOAL, SIDE, SHOOT_LEFT } from './rules.js';
import { fmt, round1 } from '../../lib/util.js';

export const title = 'Penalty kicks';
export const tile = 'Be unpredictable on purpose, in the right proportions.';
export const rulesSummary = `${KICKS} penalty kicks; you shoot, the AI keeps goal. Each kick you shoot left or right while the keeper dives left or right at the same moment. Left is your strong side: it scores 95% of the time if the keeper dives the other way and 50% if it guesses right. Your right scores 90% or 20%. You score 1 point per goal.`;

const pct = (x) => `${Math.round(x * 100)}%`;
const side = (s) => SIDE[s].toLowerCase();

function describe(r) {
  return `Kick ${r.n}: you shot ${side(r.shot)}, the keeper dived ${side(r.dive)}. A ${pct(r.chance)} chance, and it was ${r.goal ? 'a goal' : 'saved'}.`;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return `${table(
    ['Kick', 'Shot', 'Dive', 'Chance', 'Goal'],
    state.rounds.map((r) => [String(r.n), SIDE[r.shot], SIDE[r.dive], pct(r.chance), r.goal ? 'Yes' : 'No']),
  )}<p class="table-key">Chance: how likely that shot was to score against that dive.</p>`;
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  if (!last) return '';
  return lastResult(describe(last), last.goal ? 'good' : 'bad');
}

export function hints(state) {
  const rs = state.rounds;
  const out = [
    {
      label: 'textbook',
      text: `Any pattern can be read. The textbook shooter goes left about ${Math.round(SHOOT_LEFT * 10)} times in 10, at random: often enough to use the strong side, not so often that the keeper can simply wait there. At that mix you score about 66% whichever way the keeper dives.`,
    },
    { label: 'people', text: 'Most people shoot to their strong side far too often, or switch sides in a neat rhythm. Both are easy for a keeper to read.' },
  ];
  if (rs.length) {
    const left = rs.filter((r) => r.dive === 'L').length;
    let copied = rs.length >= 2;
    for (let i = 1; i < rs.length; i++) if (rs[i].dive !== rs[i - 1].shot) copied = false;
    out.push({ label: 'sofar', text: `dived left on ${left} of ${rs.length} kicks${copied ? ', each time to the side you shot last' : ''}.` });
  }
  return out;
}

export function turningPoint(state) {
  const rs = state.rounds;
  // The first time the keeper guessed right on two kicks in a row.
  for (let i = 1; i < rs.length; i++) {
    if (rs[i].dive === rs[i].shot && rs[i - 1].dive === rs[i - 1].shot) return { round: rs[i].n, text: `${describe(rs[i])} The keeper had now guessed your side twice in a row.` };
  }
  const read = rs.find((r) => r.dive === r.shot);
  if (read) return { round: read.n, text: `${describe(read)} This was the first kick where the keeper guessed your side.` };
  return { round: rs.length ? rs[0].n : 1, text: rs.length ? `${describe(rs[0])} The keeper never guessed your side.` : '' };
}

export function debrief(state) {
  const rs = state.rounds;
  let details = historyHtml(state);
  const exp = round1(rs.reduce((a, r) => a + r.expected, 0));
  const goals = rs.filter((r) => r.goal).length;
  const left = rs.filter((r) => r.shot === 'L').length;
  const guessed = rs.filter((r) => r.shot === r.dive).length;
  details += `<p>You shot left ${left} times out of ${rs.length}; the keeper guessed your side ${guessed} times. Your shots were worth ${fmt(exp)} goals on average, and you scored ${goals}. The rating uses the average, so the luck of each kick doesn't decide it.</p>`;
  details += table(
    ['Your shot', 'Keeper dives left', 'Keeper dives right'],
    ['L', 'R'].map((s) => [`Shoot ${side(s)}`, pct(GOAL[s].L), pct(GOAL[s].R)]),
    { caption: 'Chance of a goal' },
  );
  const dl = rs.filter((r) => r.dive === 'L').length;
  return {
    details,
    opponentPlay: `It dived left on ${dl} of ${rs.length} kicks and guessed your side ${guessed} times.`,
    naNote: "The keeper's saves aren't points of its own, so there's no winner here; compare your total with the textbook's",
    aiLabel: 'Keeper',
  };
}

export const lesson =
  "When the other side wins by guessing what you'll do, any habit is a gift to them. Mix your choices at random, in the right proportions: lean toward your strength, but not so much that they can simply wait for it. The right mix leaves them nothing to exploit.";
export const example =
  'A tennis player who always serves to the same side gets read and punished, while one who mixes serves, mostly to the stronger side but never predictably, keeps the returner guessing.';
