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
  'bridge-toll': {
    principle:
      "Before you put in something you can't take back, get the terms settled. Once you're committed, the other side's promise is only as good as their reasons to keep it, so a written agreement, a deposit or stage payments are worth paying for.",
    example:
      'Someone renovating a kitchen agrees the full price and a payment schedule before the old units come out, not after, when they can no longer walk away.',
    tie(state) {
      const rs = state.rounds || [];
      if (!rs.length) return '';
      const trust = rs.filter((r) => r.built && r.deal !== 'signed');
      const greedy = trust.filter((r) => r.toll === 'greedy').length;
      const signed = rs.filter((r) => r.built && r.deal === 'signed').length;
      const onTrust = trust.length
        ? `You built ${n(trust.length, 'bridge', 'bridges')} on trust alone, and ${greedy === 0 ? 'none' : greedy === trust.length ? (greedy === 1 ? 'it' : 'all of them') : greedy} ${greedy === 1 || (greedy === trust.length && greedy === 1) ? 'was' : 'were'} charged the greedy toll.`
        : 'You built no bridge on trust alone.';
      return `${onTrust} ${signed ? `${n(signed, 'bridge', 'bridges')} went up under a signed deal.` : 'None went up under a signed deal.'}`;
    },
  },
  'oasis-auction': {
    principle:
      "When you win something everyone wanted, ask why you won. Often it's because you were the most optimistic, so set your top price before the bidding starts, below what you think it's worth, and lower still when you're less sure.",
    example:
      'Someone who wins a bidding war for a house well above the asking price may have spotted something others missed, but more often they simply liked it more than it was worth.',
    tie(state) {
      const won = (state.rounds || []).filter((r) => r.winner === 'human');
      if (!(state.rounds || []).length) return '';
      if (!won.length) return "You didn't win an auction, so you never paid too much.";
      const lost = won.filter((r) => r.pay[0] < 0).length;
      return `You won ${n(won.length, 'auction', 'auctions')}, and ${lost === 0 ? 'none' : lost === won.length ? 'all of them' : lost} lost you points.`;
    },
  },
  'trade-dont-split': {
    principle:
      "Meeting halfway on every point feels fair but often leaves both sides short. Find out what matters most to each of you, then give way on what you care less about in return for what you care about most.",
    example:
      'A couple choosing holidays can take turns, or one can pick the place while the other picks the dates and the hotel, if that is what each cares about most.',
    tie(state) {
      const d = state.deal;
      const v = state.values && state.values.human;
      if (!d || !v) return '';
      const half = v.reduce((a, b) => a + b, 0) / 2;
      return d.split ? `Your deal gave you ${d.pay[0]}, against ${half} for splitting everything.` : `No deal was made, so you walked away with ${d.pay[0]}, against ${half} for splitting everything.`;
    },
  },
  'design-the-contract': {
    principle:
      "When you can't tell who is good and everyone claims to be, don't rely on what they say. Offer a choice that only the capable would take, such as pay that depends on results, and let their choice tell you.",
    example:
      'A seller who offers a long money-back guarantee shows confidence in the product in a way that words alone cannot, because a poor product would make the guarantee expensive.',
    tie(state) {
      const signed = (state.rounds || []).filter((r) => r.signed);
      if (!(state.rounds || []).length) return '';
      const nov = signed.filter((r) => r.type === 'novice').length;
      return `${n(signed.length, 'guide', 'guides')} signed your contracts, and ${nov === 0 ? 'none' : nov} of them ${nov === 1 ? 'was a novice' : 'were novices'}.`;
    },
  },
  'penalty-kicks': {
    principle:
      "When someone gains by predicting you, your habits work against you. Mix your choices so they can't be read, while still leaning toward what you do best.",
    example:
      'A parent who always checks homework at the same time each evening finds it rushed just beforehand; checking at different times keeps it done properly.',
    tie(state) {
      const rs = state.rounds || [];
      if (!rs.length) return '';
      const guessed = rs.filter((r) => r.shot === r.dive).length;
      return `The keeper guessed your side on ${n(guessed, 'kick', 'kicks')} out of ${rs.length}.`;
    },
  },
  centipede: {
    principle:
      'Pure logic can tell two people to grab what they can at once, yet both gain far more by letting a good thing grow. Give trust step by step, watch whether it is returned, and step back before the other side does.',
    example:
      'Two families who share a babysitting rota both gain evenings out, as long as each keeps doing its turns; once one side thinks the rota is about to end, it may stop doing its share.',
    tie(state) {
      const rs = state.rounds || [];
      if (!rs.length) return '';
      const total = rs.reduce((a, r) => a + r.pay[0] + r.pay[1], 0);
      return `Between you, the ${n(rs.length, 'pot', 'pots')} paid out ${total} points, against 16 if both sides had taken at once.`;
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
