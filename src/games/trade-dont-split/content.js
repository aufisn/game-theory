// Game 13 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { ITEMS, SHORT, MAX_PROPOSALS, WALK_AWAY, worth, total, describeSplit } from './rules.js';
import { fmt, round1 } from '../../lib/util.js';

export const title = "Trade, don't split";
export const tile = 'When you want different things, swapping beats meeting halfway.';
export const rulesSummary = `You and the AI divide three things: water rights, grazing land and market days. You value one at 9, one at 3 to 5 and one at 1, and the AI values them its own way, which you can't see. Take turns proposing who gets each item, whole or split in half; you propose first. The first proposal accepted is the deal. With no deal after ${MAX_PROPOSALS} proposals, you each walk away with ${WALK_AWAY}.`;

const WHO = { human: 'You', ai: 'AI', split: 'Split' };

function describe(state, r) {
  const by = r.proposer === 'human' ? 'You proposed' : 'The AI proposed';
  const ans = r.proposer === 'human' ? (r.accepted ? 'the AI accepted' : 'the AI rejected it') : r.accepted ? 'you accepted' : 'you rejected it';
  return `Proposal ${r.n}: ${by} ${describeSplit(r.split)}, worth ${fmt(r.worth[0])} to you, and ${ans}.`;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return `${table(
    ['By', ...SHORT.map((x) => x[0].toUpperCase() + x.slice(1)), 'Result'],
    state.rounds.map((r) => [`${r.n}. ${r.proposer === 'human' ? 'You' : 'AI'}`, ...r.split.map((w) => WHO[w]), `${r.accepted ? 'Yes' : 'No'}, ${fmt(r.worth[0])}`]),
  )}<p class="table-key">By: proposal number and who made it. Result: accepted or not, and what it was worth to you.</p>`;
}

export function board(state) {
  let h = '';
  const last = state.rounds[state.rounds.length - 1];
  if (last && !state.draft.length) h += lastResult(describe(state, last), last.accepted ? 'good' : 'neutral');
  if (state.draft.length) {
    h += `<p class="small"><strong>Your proposal so far:</strong> ${state.draft.map((w, i) => `${SHORT[i]}: ${WHO[w].toLowerCase()}`).join(', ')}.</p>`;
  }
  return h;
}

export function hints(state) {
  const v = state.values.human;
  const order = [0, 1, 2].sort((a, b) => v[b] - v[a]);
  const out = [
    {
      label: 'textbook',
      text: `Splitting everything gives you ${round1(total(v) / 2)}. Your ${ITEMS[order[2]].toLowerCase()} is worth only ${v[order[2]]} to you, so giving it away whole costs little if it matters more to the AI. Ask for your ${ITEMS[order[0]].toLowerCase()} (${v[order[0]]}) and ${ITEMS[order[1]].toLowerCase()} (${v[order[1]]}), and give the AI the ${ITEMS[order[2]].toLowerCase()}.`,
    },
    { label: 'people', text: 'Most people open by splitting every item down the middle, because it feels fair, and leave value on the table.' },
  ];
  const theirs = state.rounds.filter((r) => r.proposer === 'ai');
  const answers = state.rounds.filter((r) => r.proposer === 'human');
  if (state.rounds.length) {
    let t = '';
    if (theirs.length) {
      const asked = theirs[theirs.length - 1].split.map((w, i) => (w === 'ai' ? SHORT[i] : null)).filter(Boolean);
      t += `asked to keep ${asked.length ? asked.join(' and ') : 'nothing whole'} in its last proposal`;
    }
    if (answers.length) t += `${t ? ', and ' : ''}turned down ${answers.filter((r) => !r.accepted).length} of your ${answers.length} proposals`;
    out.push({ label: 'sofar', text: `${t}.` });
  }
  return out;
}

export function turningPoint(state) {
  const d = state.rounds.find((r) => r.accepted);
  if (d) return { round: d.n, text: `${describe(state, d)} That was the deal.` };
  const last = state.rounds[state.rounds.length - 1];
  return { round: last ? last.n : 1, text: `No proposal was accepted, so you each walked away with ${WALK_AWAY}.` };
}

export function debrief(state) {
  const v = state.values;
  let details = historyHtml(state);
  details += table(['Item', 'Your value', "AI's value"], ITEMS.map((x, i) => [x, String(v.human[i]), String(v.ai[i])]), { caption: 'What each item was worth' });
  const half = [round1(total(v.human) / 2), round1(total(v.ai) / 2)];
  const deal = state.deal;
  details += `<p>Splitting everything would have given you ${fmt(half[0])} and the AI ${fmt(half[1])}. ${deal.split ? `Your deal gave you ${fmt(deal.pay[0])} and the AI ${fmt(deal.pay[1])}.` : `With no deal you each got ${WALK_AWAY}.`}</p>`;
  const theirs = state.rounds.filter((r) => r.proposer === 'ai').map((r) => describeSplit(r.split));
  return { details, opponentPlay: theirs.length ? `It proposed ${theirs.join('; then ')}.` : 'It made no proposal of its own.' };
}

export const lesson =
  "When two sides care about different things, splitting everything down the middle wastes value. Each side should get whole the things it cares about most, in exchange for things it cares about less. Find out what matters to the other side, and trade across issues instead of haggling over each one.";
export const example =
  'Two children both want the last orange. Cut in half, each gets half. Had they talked, they would have found that one wanted the juice and the other the peel for baking, and each could have had all of what they wanted.';

export { worth };
