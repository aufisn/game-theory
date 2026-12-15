// Game 4 · Text: board, hints, debrief and lesson check.
import { strip, payoffTable, lastResult, table } from '../shared.js';
import { BASE, COMMIT_COST } from './rules.js';
import { fmt } from '../../lib/util.js';

export const title = 'Chicken';
export const tile = 'Tying your own hands can make the other side back down.';
export const rulesSummary = `Eight rounds. First, each side may commit, paying ${COMMIT_COST} points to lock in going straight. Then whoever is still free chooses Swerve or Straight. Swerving against straight costs 1 and gives the other side 1. Both swerve: 0. Both straight: a crash, −10 each. If both commit, they crash.`;

const LOCK = '🔒';

function cellFor(r, side) {
  const committed = r.commit[side];
  const ch = r.choice[side];
  return {
    text: `${committed ? LOCK + ' ' : ''}${ch === 'straight' ? 'Straight' : 'Swerve'}`,
    tone: r.crash ? 'bad' : ch === 'straight' ? 'mid' : 'neutral',
    note: committed ? 'Committed' : '',
  };
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return strip([
    { label: 'You', cells: state.rounds.map((r) => cellFor(r, 'human')) },
    { label: 'AI', cells: state.rounds.map((r) => cellFor(r, 'ai')) },
    {
      label: 'Points',
      cells: state.rounds.map((r) => ({ text: r.crash ? '💥 Crash' : `${fmt(r.pay[0])}, ${fmt(r.pay[1])}`, tone: r.crash ? 'bad' : 'neutral' })),
    },
  ]);
}

function describe(r, prefix = true) {
  const parts = [];
  if (r.commit.human && r.commit.ai) parts.push('you both committed and crashed');
  else {
    if (r.commit.human) parts.push('you committed');
    if (r.commit.ai) parts.push('the AI committed');
    parts.push(`you ${r.choice.human === 'straight' ? 'went straight' : 'swerved'}`);
    parts.push(`the AI ${r.choice.ai === 'straight' ? 'went straight' : 'swerved'}`);
  }
  const body = parts.join(', ');
  let t = prefix ? `Round ${r.n}: ${body}.` : `${body[0].toUpperCase()}${body.slice(1)}.`;
  if (r.crash && !(r.commit.human && r.commit.ai)) t += ' Crash!';
  return `${t} You got ${fmt(r.pay[0])}, the AI got ${fmt(r.pay[1])}.`;
}

export function board(state) {
  let h = '';
  const last = state.rounds[state.rounds.length - 1];
  if (state.phase === 'choice') {
    const c = state.commits;
    const t = c.ai && !c.human ? `${LOCK} The AI committed: it is locked into going straight.` : !c.ai && !c.human ? 'Neither side committed.' : '';
    if (t) h += `<p class="warnline">${t}</p>`;
  } else if (last) {
    h += lastResult(describe(last), last.crash ? 'bad' : 'neutral');
  }
  h += payoffTable({
    youLabels: ['You swerve', 'You go straight'],
    aiLabels: ['AI swerves', 'AI goes straight'],
    cells: [
      [BASE['swerve|swerve'], BASE['swerve|straight']],
      [BASE['straight|swerve'], BASE['straight|straight']],
    ],
    caption: `Points per round (you, AI), before the ${COMMIT_COST} commit cost`,
  });
  return h;
}

export function hints(state) {
  const out = [];
  if (state.phase === 'commit') {
    out.push({ label: 'textbook', text: 'Committing wins if the other side then swerves, but if you both commit you crash for −10.5 each.' });
  } else if (state.commits.ai) {
    out.push({ label: 'textbook', text: 'The AI is locked into going straight. Swerving costs you 1; going straight costs you 10.' });
  } else {
    out.push({ label: 'textbook', text: 'With these payoffs the textbook goes straight only 1 time in 10, because a crash costs ten times what winning gains.' });
  }
  out.push({ label: 'people', text: 'Most people swerve when the other side has committed, and go straight about a third of the time otherwise.' });
  const rs = state.rounds;
  if (rs.length) {
    const c = rs.filter((r) => r.commit.ai).length;
    const s = rs.filter((r) => r.free && r.choice.ai === 'straight').length;
    const youOnly = rs.filter((r) => r.commit.human && !r.commit.ai);
    const always = youOnly.length > 0 && youOnly.every((r) => r.choice.ai === 'swerve');
    out.push({ label: 'sofar', text: `committed ${c} time${c === 1 ? '' : 's'}, gone straight ${s} time${s === 1 ? '' : 's'} in free choices${always ? ', and swerved every time you committed' : ''}.` });
  }
  return out;
}

export function turningPoint(state) {
  const rs = state.rounds;
  const crash = rs.find((r) => r.crash);
  if (crash) return { round: crash.n, text: `${describe(crash, false)} This was the first crash of the game.` };
  const forced = rs.find((r) => (r.commit.human && !r.commit.ai && r.choice.ai === 'swerve') || (r.commit.ai && !r.commit.human && r.choice.human === 'swerve'));
  if (forced) {
    const who = forced.commit.human ? 'Your commitment made the AI swerve' : "The AI's commitment made you swerve";
    return { round: forced.n, text: `${who}. ${describe(forced, false)}` };
  }
  return { round: 1, text: rs[0] ? describe(rs[0], false) : '' };
}

export function debrief(state) {
  const rs = state.rounds;
  const crashes = rs.filter((r) => r.crash).length;
  const yc = rs.filter((r) => r.commit.human).length;
  const ac = rs.filter((r) => r.commit.ai).length;
  let details = historyHtml(state);
  details += `<p>You committed ${yc} time${yc === 1 ? '' : 's'} and the AI ${ac}. There ${crashes === 1 ? 'was 1 crash' : `were ${crashes} crashes`}.</p>`;
  return { details, opponentPlay: `It committed ${ac} time${ac === 1 ? '' : 's'} and crashed with you ${crashes === 1 ? 'once' : `${crashes} times`}.` };
}

export const lesson =
  'Chicken rewards whoever can make backing down impossible, as long as the other side believes it and can still back down. If both sides lock themselves in, the crash hurts both badly. Without commitment, the textbook goes straight only rarely, because the crash is so costly.';
export const example =
  'In the Cuban Missile Crisis of 1962, the US announced a naval blockade and made clear it would not back off, leaving the Soviet Union to decide whether to turn its ships around. Both sides also looked for ways to let the other step back without a crash.';

export const lessonCheck = {
  question: 'In chicken, when does committing to go straight pay off?',
  options: {
    A: 'Always, because the other side must swerve.',
    B: 'When the other side sees the commitment and has not committed too.',
    C: 'Only in the last round.',
    D: 'Never, because a crash is always possible.',
  },
  correct: 'B',
  explanation:
    "A commitment works because it changes the other side's best reply: swerving costs them 1, a crash costs them 10. If they have committed too, nobody can back down and both crash.",
};

export { table };
