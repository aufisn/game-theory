// Game 1 · Text: board, coach hints, debrief and lesson check.
import { strip, payoffTable, lastResult, para } from '../shared.js';
import { PAYOFF } from './rules.js';

const NAME = { C: 'Cooperate', D: 'Defect' };
const PAST = { C: 'cooperated', D: 'defected' };

export const title = "Prisoner's dilemma";
export const tile = 'Why cooperation can last when the game may go on.';
export const rulesSummary =
  'Each round you and the AI choose Cooperate or Defect at the same time. Both cooperate: 3 points each. Both defect: 1 each. If one defects on a cooperator, the defector gets 5 and the cooperator 0. No fixed number of rounds. You play at least 5, and from round 5 on, each round has a 10% chance of being the last.';

export const options = [
  {
    id: 'mistakes',
    label: 'Mistakes',
    help: 'On: each move is flipped by accident 1 time in 20.',
    values: [
      { value: 'off', label: 'Off' },
      { value: 'on', label: 'On' },
    ],
    default: 'off',
  },
];

function cells() {
  return ['C', 'D'].map((y) => ['C', 'D'].map((a) => PAYOFF[y + a]));
}

export function board(state) {
  const n = state.rounds.length;
  let h = '';
  h += `<p class="info">No fixed number of rounds. You play at least 5, and from round 5 on, each round has a 10% chance of being the last.</p>`;
  const last = state.rounds[n - 1];
  if (last) {
    let t = `Round ${last.n}: you ${PAST[last.human.exec]}, the AI ${PAST[last.ai.exec]}. You got ${last.pay[0]}, the AI got ${last.pay[1]}.`;
    if (last.human.flipped) t += ' Your move was flipped by a mistake.';
    const tone = last.human.exec === 'C' && last.ai.exec === 'C' ? 'good' : last.ai.exec === 'D' && last.human.exec === 'C' ? 'bad' : 'neutral';
    h += lastResult(t, tone);
  }
  const hl = last ? [last.human.exec === 'C' ? 0 : 1, last.ai.exec === 'C' ? 0 : 1] : null;
  h += payoffTable({ youLabels: ['You cooperate', 'You defect'], aiLabels: ['AI cooperates', 'AI defects'], cells: cells(), highlight: hl });
  if (n) h += historyStrip(state, false);
  return h;
}

function historyStrip(state, debrief) {
  const cell = (side) => (r) => ({
    text: r[side].exec,
    tone: r[side].exec === 'C' ? 'good' : 'bad',
    outline: debrief && r[side].flipped,
    note: debrief && r[side].flipped ? 'mistake' : '',
    title: `${NAME[r[side].exec]}${r[side].flipped ? ` (meant ${NAME[r[side].chosen]})` : ''}`,
  });
  // During play the player sees only the AI's executed moves; flips of their own moves are shown in the round result.
  return strip([
    { label: 'You', cells: state.rounds.map(cell('human')) },
    { label: 'AI', cells: state.rounds.map(cell('ai')) },
  ]);
}

/** Facts about the AI's executed play so far. */
export function aiSummary(state) {
  const rs = state.rounds;
  const n = rs.length;
  const c = rs.filter((r) => r.ai.exec === 'C').length;
  let copied = n >= 2;
  for (let i = 1; i < n; i++) if (rs[i].ai.exec !== rs[i - 1].human.exec) copied = false;
  let afterDefect = 0;
  let coopAfterDefect = 0;
  for (let i = 1; i < n; i++) {
    if (rs[i - 1].human.exec === 'D') {
      afterDefect++;
      if (rs[i].ai.exec === 'C') coopAfterDefect++;
    }
  }
  return { n, c, copied, neverForgave: afterDefect > 0 && coopAfterDefect === 0 };
}

export function hints(state) {
  const rs = state.rounds;
  const n = rs.length;
  const out = [
    {
      label: 'textbook',
      text: 'A purely selfish player defects every round, because defecting pays more whatever the other side does this round.',
    },
  ];
  const last = rs[n - 1];
  let people = null;
  if (!last) people = 'About half of people cooperate in the first round.';
  else if (last.ai.exec === 'D') people = 'Many people hit back once, then try cooperating again.';
  else if (last.human.exec === 'C' && last.ai.exec === 'C') people = 'Most people keep cooperating after a round where both cooperated.';
  if (people) out.push({ label: 'people', text: people });
  if (n > 0) {
    const s = aiSummary(state);
    let t = `cooperated in ${s.c} of ${s.n} rounds`;
    if (s.copied) t += ' and copied your last move every time';
    else if (s.neverForgave) t += ' and never cooperated after you defected';
    out.push({ label: 'sofar', text: t + '.' });
  }
  if (n + 1 >= 5) {
    out.push({ label: 'extra', text: 'Each round from now has a 10% chance of being the last, so on average the game still has several rounds to go.' });
  }
  return out;
}

function who(r) {
  return r.human.exec === 'D' && r.ai.exec === 'D' ? 'you both defected' : r.human.exec === 'D' ? 'you defected' : 'the AI defected';
}

function describe(rs, r, extra) {
  let t = `In round ${r.n} ${who(r)}${extra}`;
  const next = rs[r.n];
  if (next) t += `. In the next round you ${PAST[next.human.exec]} and the AI ${PAST[next.ai.exec]}`;
  return t + '.';
}

export function turningPoint(state) {
  const rs = state.rounds;
  if (!rs.length) return { round: null, text: '' };
  const first = rs[0];
  if (first.human.exec === 'D' || first.ai.exec === 'D') {
    return { round: 1, text: describe(rs, first, '') + ' The game opened with a defection, so cooperation had to be built rather than kept.' };
  }
  for (let i = 1; i < rs.length; i++) {
    const p = rs[i - 1];
    const r = rs[i];
    if (p.human.exec === 'C' && p.ai.exec === 'C' && (r.human.exec === 'D' || r.ai.exec === 'D')) {
      return { round: r.n, text: describe(rs, r, ' right after a round where you both cooperated') };
    }
  }
  return { round: null, text: 'Neither side ever broke cooperation.' };
}

export function debrief(state, { personality }) {
  const rs = state.rounds;
  const n = rs.length;
  const youC = rs.filter((r) => r.human.exec === 'C').length;
  const aiC = rs.filter((r) => r.ai.exec === 'C').length;
  let details = historyStrip(state, true);
  details += `<p>You cooperated in ${youC} of ${n} rounds (${Math.round((100 * youC) / n)}%). The AI cooperated in ${aiC} of ${n} (${Math.round((100 * aiC) / n)}%). The game lasted ${n} rounds.</p>`;
  if (state.mistakes) {
    const flips = rs.filter((r) => r.human.flipped || r.ai.flipped);
    if (flips.length) {
      const items = flips.map((r) => {
        const parts = [];
        if (r.human.flipped) parts.push(`you meant to ${NAME[r.human.chosen].toLowerCase()}`);
        if (r.ai.flipped) parts.push(`the AI meant to ${NAME[r.ai.chosen].toLowerCase()}`);
        return `round ${r.n}: ${parts.join(', ')}`;
      });
      details += para(`Mistakes flipped ${flips.length} move${flips.length === 1 ? '' : 's'}: ${items.join('; ')}.`);
    } else {
      details += para('Mistakes were on, but no move was flipped this game.');
    }
    details += para(`The AI's intended moves: ${rs.map((r) => r.ai.chosen).join(' ')}.`);
  }
  return {
    details,
    opponentPlay: `It cooperated in ${aiC} of ${n} rounds.`,
  };
}

export const lesson =
  'When the game might continue, defecting today costs you cooperation tomorrow. With these payoffs, cooperation can hold as long as the chance of another round is at least 50%; here it was 90%. Strategies that start nice, hit back, forgive and are easy to read did best in Axelrod\'s computer tournaments.';
export const example =
  'On quiet stretches of the Western Front in 1914 and 1915, opposing units often held back fire as long as the other side did. Each side knew it would face the same enemy tomorrow.';

export const lessonCheck = {
  question: 'Why can both players keep cooperating in this game, even though defecting pays more in any single round?',
  options: {
    A: 'Because the AI is programmed to be kind.',
    B: "Because there's a good chance of more rounds, so a defection today can cost you cooperation in later rounds.",
    C: 'Because cooperating always earns more than defecting in a single round.',
    D: 'Because the last round is announced in advance.',
  },
  correct: 'B',
  explanation:
    "In one round, defecting always pays more. What changes things is the future: with a 90% chance of another round, the cooperation you'd lose by defecting is worth more than the one-round gain.",
};

