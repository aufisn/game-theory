// "For life": the last part of every debrief (01-app-wide.md, 9). One life principle, one everyday
// example, and one line on what happened in this game. Owner's ask, 21 Dec: the games should also
// teach principles for life. General everyday examples only; no quotes from outside sources.
import { PRIZE } from './dollar-auction/rules.js';
import { START_STOCK } from './commons/rules.js';

const pct = (c) => `${Math.round(c * 100)}%`;
const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;

export const FOR_LIFE = {
  'prisoners-dilemma': {
    principle:
      'Trust grows from what people do, not from what they promise. Start fair, say what you expect, answer a broken promise in proportion, and leave room to repair it. When you will meet again, being reliable is worth more than one quick win.',
    example:
      'Flatmates who take turns with the chores keep it up while each sees the other do their share. One skipped week, raised calmly, usually gets fixed; a silent grudge rarely does.',
    tie(state) {
      const rs = state.rounds || [];
      const i = rs.findIndex((r) => r.human.exec === 'D' || r.ai.exec === 'D');
      if (i < 0) return rs.length ? `Neither of you broke trust, so all ${rs.length} rounds paid 3 each.` : '';
      const r = rs[i];
      const who = r.human.exec === 'D' && r.ai.exec === 'D' ? 'you both defected' : r.human.exec === 'D' ? 'you defected' : 'the AI defected';
      const back = rs.slice(i + 1).find((x) => x.human.exec === 'C' && x.ai.exec === 'C');
      return `Trust broke in round ${r.n}, when ${who}. ${back ? `You were both cooperating again by round ${back.n}.` : 'You never got back to both cooperating.'}`;
    },
  },
  'rubinstein-bargaining': {
    principle:
      'Your strength in a negotiation comes mostly from outside the room: how good your fallback is, and how much waiting costs you. Improve your plan B and your timing before you ask for a better deal.',
    example:
      'Someone with a second job offer in hand can ask for better terms calmly. Someone who must accept by Friday usually takes what is offered.',
    tie(state) {
      const c = state.costs || {};
      if (c.human == null || c.ai == null) return '';
      const who = c.human < c.ai ? 'you could afford to wait longer' : c.human > c.ai ? 'the AI could afford to wait longer' : 'waiting cost you both the same';
      return `Each rejection cost you ${pct(c.human)} and the AI ${pct(c.ai)}, so ${who}. ${state.deal ? `You settled at offer ${state.deal.n}.` : 'No deal was made, so you both got 0.'}`;
    },
  },
  ultimatum: {
    principle:
      'Most deals are not a contest with one winner, and the other side can always say no. An offer that feels fair to them is often worth more to you than the most you could squeeze out.',
    example:
      'A neighbour asked to share the cost of a new fence agrees quickly to half, but may refuse outright if asked to pay most of it, even though they want the fence too.',
    tie(state) {
      const mine = (state.rounds || []).filter((r) => r.type === 'human');
      if (!mine.length) return '';
      const no = mine.filter((r) => !r.accepted).length;
      return no ? `${n(no, 'of your offers was', 'of your offers were')} turned down, and both sides got nothing for ${no === 1 ? 'it' : 'them'}.` : `All ${mine.length} of your offers were accepted.`;
    },
  },
  chicken: {
    principle:
      'A threat only counts if carrying it out is still in the other person\'s interest when the moment comes. Make your own commitments believable with something that is hard to undo, and don\'t take every threat at face value.',
    example:
      'Saying "I\'m coming to the reunion" is easy to change. Buying a non-refundable ticket and telling everyone makes it believable, so friends start planning around you.',
    tie(state) {
      const rs = state.rounds || [];
      if (!rs.length) return '';
      const crashes = rs.filter((r) => r.crash).length;
      const commits = rs.filter((r) => r.commit && r.commit.human).length;
      return `You committed in ${n(commits, 'round', 'rounds')}, and there ${crashes === 1 ? 'was 1 crash' : `were ${crashes} crashes`}.`;
    },
  },
  'dollar-auction': {
    principle:
      'What you have already spent is gone whatever you do next. Decide your stop limit before you start, while you are calm, and hold to it when the moment feels urgent.',
    example:
      'Someone 40 minutes into a phone queue keeps waiting because they have already waited, even though the next 40 minutes cost just as much.',
    tie(state) {
      const done = (state.auctions || []).filter((a) => a.done && a.result);
      if (!done.length) return '';
      const over = done.filter((a) => a.result.paidTotal > PRIZE).length;
      return over ? `In ${n(over, 'auction', 'auctions')}, the two of you bid more in total than the ${PRIZE}-point prize was worth.` : `In no auction did the two bids add up to more than the ${PRIZE}-point prize.`;
    },
  },
  'winners-curse': {
    principle:
      'When you win easily, ask why. If the other side knows more and chose to say yes, their yes is a clue. Set your top price from what you can check, not from the wish to win.',
    example:
      'A flat far cheaper than everything nearby, with a landlord keen for you to sign today, is a reason to look harder, not to sign faster.',
    tie(state) {
      const rs = state.rounds || [];
      if (!rs.length) return '';
      const won = rs.filter((r) => r.accepted);
      if (!won.length) return 'None of your offers was accepted, so you never paid too much.';
      const lost = won.filter((r) => r.pay[0] < 0).length;
      return `${n(won.length, 'deal', 'deals')} went through, and ${lost === 0 ? 'none' : lost === won.length ? 'all of them' : lost} lost you points.`;
    },
  },
  'stag-hunt': {
    principle:
      'Whether a bold shared plan is worth trying depends on how sure you are the others will show up. Make it easy to see who has committed, and people find it easier to go for the better option together.',
    example:
      'A dinner where each guest writes on a shared list what they are bringing tends to happen. "We should all get together sometime" usually doesn\'t.',
    tie(state) {
      const rs = state.rounds || [];
      if (!rs.length) return '';
      const both = rs.filter((r) => r.human === 'S' && r.ai === 'S').length;
      return both ? `You both hunted stag in ${both} of ${rs.length} rounds.` : `You never both hunted stag in the ${rs.length} rounds.`;
    },
  },
  commons: {
    principle:
      'When something shared keeps getting overused, look at the rules before blaming the people. Simple limits that everyone can see and check work better than appeals to be good.',
    example:
      'A shared flat with a cleaning rota on the fridge stays tidier than one with a note asking everyone to clean up after themselves.',
    tie(state) {
      const rs = state.rounds || [];
      if (!rs.length) return '';
      const last = rs[rs.length - 1];
      return state.collapsed ? 'The stock collapsed before the end, so neither of you could take any more.' : `The stock ended at ${last.stockAfter} of ${START_STOCK}.`;
    },
  },
  'focal-points': {
    principle:
      'When people cannot talk, they meet on whatever stands out. When they can talk, don\'t leave it to chance: name the exact time, place and who does what.',
    example:
      '"Meet you at the station" fails when the station has four exits. "Main entrance, under the clock, at 6" doesn\'t.',
    tie(state) {
      const rs = state.rounds || [];
      if (!rs.length) return '';
      const hit = rs.filter((r) => r.matched).length;
      return `You and the AI landed on the same answer in ${hit} of ${rs.length} puzzles.`;
    },
  },
  hotelling: {
    principle:
      'Copying the crowd can pay when everyone competes on the same thing. When the contest turns to price, standing somewhere different can win you loyal customers and room to breathe.',
    example:
      'A market stall that sells something its neighbours don\'t can keep its prices, while three stalls selling the same thing side by side keep undercutting each other.',
    tie(state) {
      const p2 = (state.rounds || []).filter((r) => r.phase === 2);
      if (!p2.length) return '';
      const gap = p2.reduce((a, r) => a + Math.abs(r.spot.human - r.spot.ai), 0) / p2.length;
      const g = Math.round(gap * 10) / 10;
      return g === 0 ? 'Once prices mattered, you stood on the same spot as the AI every round.' : `Once prices mattered, you stood on average ${g} ${g === 1 ? 'step' : 'steps'} from the AI.`;
    },
  },
};

/** The For life lines for one finished game. tie is '' when the game gives nothing to say. */
export function forLife(gameId, state) {
  const f = FOR_LIFE[gameId];
  if (!f) return null;
  let tie = '';
  try { tie = f.tie(state || {}) || ''; } catch { tie = ''; }
  return { principle: f.principle, example: f.example, tie };
}
