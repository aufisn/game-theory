// Game 9 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { byPuzzleId } from './bank.js';
import { rankOf, oppRank } from './ai.js';
import { plural } from '../../lib/util.js';

export const title = 'Focal points';
export const tile = 'How to coordinate without talking: pick what stands out.';
export const rulesSummary =
  'Ten puzzles. For each one, you and the AI pick an answer at the same time, without talking. If you pick the same (or, for the coins puzzle, your claims add up to 10), you both score 10.';

const show = (v) => (v === null || v === undefined ? 'no pick' : String(v));

function describe(r) {
  const p = byPuzzleId[r.puzzleId];
  if (r.timedOut) return `${p.prompt} You ran out of time; the AI picked ${show(r.pick.ai)}.`;
  return `${p.prompt} You picked ${show(r.pick.human)}, the AI picked ${show(r.pick.ai)}: ${r.matched ? 'a match' : 'no match'}.`;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return table(
    ['#', 'Puzzle', 'You', 'AI', 'Match'],
    state.rounds.map((r) => [String(r.n), byPuzzleId[r.puzzleId].prompt, show(r.pick.human), show(r.pick.ai), r.matched ? 'Yes' : 'No']),
  );
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  let h = '';
  if (last) h += lastResult(describe(last), last.matched ? 'good' : 'neutral');
  const m = state.rounds.filter((r) => r.matched).length;
  h += `<p class="muted">Matches so far: ${m} of ${state.rounds.length}.</p>`;
  return h;
}

function rankWord(r) {
  return r === 1 ? 'the most obvious answer' : r === 2 ? 'the second most obvious answer' : r === 3 ? 'the third most obvious answer' : 'something less obvious';
}

export function hints(state) {
  const out = [
    { label: 'textbook', text: "There's no single right answer in the rules. Pick what stands out, the option you'd expect the other side to expect you to pick." },
    { label: 'people', text: 'Most people go for the first, the most famous or the roundest option.' },
  ];
  const rs = state.rounds;
  if (rs.length) {
    const m = rs.filter((r) => r.matched).length;
    const missed = rs.filter((r) => !r.matched);
    let t = `matched you ${m} of ${rs.length} times`;
    if (missed.length) {
      const counts = {};
      for (const r of missed) {
        const w = rankWord(rankOf(byPuzzleId[r.puzzleId], r.pick.ai));
        counts[w] = (counts[w] || 0) + 1;
      }
      const parts = Object.entries(counts).map(([w, c]) => `${w} ${c === 1 ? 'once' : plural(c, 'time')}`);
      t += `; when you missed, it picked ${parts.join(' and ')}`;
    }
    out.push({ label: 'sofar', text: `${t}.` });
  }
  return out;
}

export function turningPoint(state) {
  const miss = state.rounds.find((r) => !r.matched);
  if (miss) return { round: miss.n, text: `${describe(miss)} This was the first puzzle you missed.` };
  return { round: 1, text: 'You matched every puzzle.' };
}

export function debrief(state) {
  const m = state.rounds.filter((r) => r.matched).length;
  let details = `<p>You matched <strong>${m} of ${state.rounds.length}</strong> puzzles.</p>`;
  details += historyHtml(state);
  const yourRanks = state.rounds.map((r) => oppRank({ puzzle: byPuzzleId[r.puzzleId], opp: r.pick.human }));
  const top = yourRanks.filter((r) => r === 1).length;
  details += `<p class="small">You picked the most obvious answer (as the AI ranks it) ${plural(top, 'time')}.</p>`;
  return {
    details,
    opponentPlay: `It matched you ${m} of ${state.rounds.length} times.`,
    naNote: `You and the AI always score the same, so there's no winner; you matched ${m} of ${state.rounds.length}`,
  };
}

export const lesson =
  'Without talking, people still coordinate far better than chance, by picking what stands out to both: the first, the roundest, the most famous. Good coordinators ask what the other person will expect them to pick, not what they like best.';
export const example =
  'Friends who lose each other in a crowded mall often find each other at the main entrance or the information desk, without having agreed on it.';

export const lessonCheck = {
  question: "You must meet a friend in a big city, with no way to talk. What's the best way to choose where to go?",
  options: {
    A: 'Go to your own favourite spot.',
    B: 'Pick the place you both would expect each other to pick, such as the most famous landmark.',
    C: 'Pick a random place.',
    D: 'Stay home.',
  },
  correct: 'B',
  explanation:
    "Coordination works through shared expectations. The famous landmark wins not because it's best, but because each of you expects the other to think of it.",
};
