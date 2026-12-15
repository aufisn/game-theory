// Game 8 · Text: board, hints, debrief and lesson check.
import { table, lastResult, lineChart } from '../shared.js';
import { MESSAGES, START_STOCK } from './rules.js';
import { listText } from '../../lib/util.js';

export const title = 'Tragedy of the commons';
export const tile = 'Why shared resources get overused, and what keeps them alive.';
export const rulesSummary =
  'Twelve seasons fishing a shared lake that starts with 100 fish. Each season you may each send a message, then you each take 0 to 20 fish at the same time. What is left grows back by a quarter, up to 100. If the stock falls to 3 or fewer, the fishery collapses and the game ends.';

const quote = (id) => (id && id !== 'none' ? `“${MESSAGES[id]}”` : 'nothing');

function stockSeries(state) {
  return [START_STOCK, ...state.rounds.map((r) => r.stockAfter)];
}

function describe(r) {
  return `Season ${r.n}: you took ${r.pay[0]}${r.pay[0] !== r.take.human ? ` (you asked for ${r.take.human})` : ''} and the AI took ${r.pay[1]}${r.pay[1] !== r.take.ai ? ` (it asked for ${r.take.ai})` : ''}. The stock went from ${r.stockStart} to ${r.stockAfter}.`;
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  let h = '';
  if (state.phase === 'take' && state.messages) {
    h += `<p class="warnline">You said ${quote(state.messages.human)}. The AI said ${quote(state.messages.ai)}.</p>`;
  } else if (last) {
    h += lastResult(describe(last), last.stockAfter < last.stockStart ? 'bad' : 'neutral');
  }
  const you = state.rounds.reduce((a, r) => a + r.pay[0], 0);
  const ai = state.rounds.reduce((a, r) => a + r.pay[1], 0);
  h += `<div class="facts"><p><strong>Stock:</strong> ${state.stock} fish</p><p><strong>Your catch:</strong> ${you}</p><p><strong>AI's catch:</strong> ${ai}</p></div>`;
  if (state.rounds.length) {
    h += lineChart({ series: [{ label: 'Stock', points: stockSeries(state) }], yMin: 0, yMax: 100, xLabels: stockSeries(state).map((_, i) => String(i + 1)), title: 'Stock at the start of each season' });
  }
  h += '<p class="muted small">If you both take 10 every season, the stock stays at 100.</p>';
  return h;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return table(
    ['Season', 'You said', 'You took', 'AI said', 'AI took', 'Stock after'],
    state.rounds.map((r) => [String(r.n), r.msg.human === 'none' ? '-' : MESSAGES[r.msg.human], String(r.pay[0]), r.msg.ai === 'none' ? '-' : MESSAGES[r.msg.ai], String(r.pay[1]), String(r.stockAfter)]),
  );
}

export function hints(state) {
  const out = [
    { label: 'textbook', text: 'Every extra fish you take is all yours, but the cost of a smaller stock is shared, so a selfish user takes the most allowed. If both do that, the stock collapses within a few seasons.' },
    { label: 'people', text: 'Many people start near 10, then take more once they see the other side taking more or the stock falling.' },
  ];
  const rs = state.rounds;
  if (rs.length) {
    const last = rs[rs.length - 1];
    let matched = rs.length >= 2;
    for (let i = 1; i < rs.length; i++) if (rs[i].take.ai !== rs[i - 1].take.human) matched = false;
    out.push({
      label: 'sofar',
      text: `taken ${listText(rs.map((r) => r.pay[1]))} and said ${quote(last.msg.ai)} last season${matched ? ', and always matched your previous take' : ''}.`,
    });
  }
  if (state.stock < 40) out.push({ label: 'extra', text: "At this level the stock can't refill to 100 even if you both stop for a season." });
  return out;
}

export function turningPoint(state) {
  const rs = state.rounds;
  const over = rs.find((r) => r.take.human > 10 || r.take.ai > 10);
  if (over) {
    const who = over.take.human > 10 && over.take.ai > 10 ? 'You both took more than 10' : over.take.human > 10 ? 'You took more than 10' : 'The AI took more than 10';
    return { round: over.n, text: `${who} for the first time. ${describe(over)}` };
  }
  const fell = rs.find((r) => r.stockAfter < START_STOCK);
  if (fell) return { round: fell.n, text: `The stock fell below 100 for the first time. ${describe(fell)}` };
  return { round: 1, text: 'The stock stayed full all game.' };
}

export function debrief(state) {
  const rs = state.rounds;
  let details = '';
  const last = rs[rs.length - 1];
  if (state.collapsed && last) details += `<p class="warnline">The fishery collapsed after season ${last.n}.</p>`;
  details += `<p>Reference totals for each player: 120 if you both take 10 every season, and 130 for the best joint plan (10 each for 11 seasons, then 20 in the last).</p>`;
  details += lineChart({
    series: [
      { label: 'Stock', points: stockSeries(state) },
      { label: 'Your catch', points: [0, ...rs.map((r) => r.pay[0])] },
      { label: "AI's catch", points: [0, ...rs.map((r) => r.pay[1])], dashed: true },
    ],
    yMin: 0,
    yMax: 100,
    xLabels: stockSeries(state).map((_, i) => (i === 0 ? 'Start' : String(i))),
    title: 'Stock and catches over the seasons',
  });
  details += historyHtml(state);
  const sent = rs.map((r) => r.msg.ai).filter((m) => m !== 'none');
  const said = sent.length ? `It said ${quote(sent[0])}${sent.length > 1 ? ` ${sent.length} times` : ''}` : 'It sent no messages';
  return { details, opponentPlay: `${said}, and took ${listText(rs.map((r) => r.pay[1]))}.` };
}

export const lesson =
  'Each user keeps what they take but shares the cost of a falling stock, so the selfish logic leads both to overfish. Shared resources last when users can see what others take, match restraint with restraint, and agree on simple limits. Elinor Ostrom won a Nobel prize for showing that communities often manage this without outside control.';
export const example =
  'The cod off Newfoundland were fished so hard that in 1992 Canada closed the fishery entirely. Tens of thousands of people lost work, and the stock took decades to start recovering.';

export const lessonCheck = {
  question: 'Why do shared resources tend to be overused?',
  options: {
    A: "Because people don't care about the future.",
    B: 'Because each user keeps all of what they take but shares the cost of a smaller stock with others.',
    C: 'Because regrowth is always too slow to matter.',
    D: 'Because messages are not allowed.',
  },
  correct: 'B',
  explanation:
    'Taking one more fish gives you the whole fish, while the harm to the stock is split with the other user. When both reason that way, the stock shrinks faster than it can grow back.',
};
