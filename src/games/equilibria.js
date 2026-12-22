// Nash equilibrium notes for the end-of-game debrief (01-app-wide.md, 9.5).
// Each entry takes the finished state and returns:
//   what:  the game's equilibrium in plain words,
//   yours: how the player's moves compared with it,
//   bench: a short name for the textbook equilibrium play, used in the line that
//          compares the player's score with that play against the same opponent.
//   low:   optional reason, used when that play scores low against this opponent
//          ("it turns down the textbook offer"); otherwise a general reason is used.
// Shown only in the debrief, never during play or on the confirm sheet.
import { keepTable, PIE } from './rubinstein-bargaining/rules.js';
import { equilibria as priceEquilibria } from './hotelling/calc.js';
import { PHASE2_FROM } from './hotelling/rules.js';
import { byPuzzleId } from './focal-points/bank.js';
import { rankOf } from './focal-points/ai.js';
import { ITEMS as TITEMS, worth as tradeWorth } from './trade-dont-split/rules.js';
import { byContract, contractLabel } from './design-the-contract/rules.js';
import { SHOOT_LEFT, DIVE_LEFT } from './penalty-kicks/rules.js';

export const DEFINITION =
  'A Nash equilibrium is a set of moves where no player can do better by changing only their own move.';

const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const avg = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0);

export const EQUILIBRIA = {
  'prisoners-dilemma': (state) => {
    const rs = state.rounds;
    const d = rs.filter((r) => r.human.exec === 'D').length;
    let yours = `You defected in ${d} of ${rs.length} rounds`;
    if (d === 0) yours += ', so you stayed with cooperation the whole game.';
    else if (d === rs.length) yours += ', playing the one-round equilibrium every time.';
    else yours += '.';
    return {
      what: 'In a single round, both defecting is the only Nash equilibrium: whatever the AI does, defecting pays you more. Over repeated rounds, cooperation can also be an equilibrium, because each round has a 75% chance of another one after it. That is enough for a reply-in-kind strategy to make cheating not worth it.',
      yours,
      bench: 'always defecting',
    };
  },

  'rubinstein-bargaining': (state) => {
    const youOpen = state.opener === 'human';
    const openerCost = youOpen ? state.costs.human : state.costs.ai;
    const otherCost = youOpen ? state.costs.ai : state.costs.human;
    const k = keepTable(openerCost, otherCost)[1];
    const what = youOpen
      ? `Here the equilibrium is that you open by keeping ${k} and the AI accepts at once, giving you ${k}. It comes from working back from offer 10 with both delay costs.`
      : `Here the equilibrium is that the AI opens by keeping ${k} and you accept at once, giving you ${PIE - k}. It comes from working back from offer 10 with both delay costs.`;
    const deal = state.rounds.find((r) => r.accepted);
    let yours;
    if (!deal) yours = 'No offer was accepted, so the pie shrank to nothing and you both got 0.';
    else {
      const share = deal.proposer === 'human' ? deal.keep : PIE - deal.keep;
      yours = deal.n === 1
        ? `The deal was struck at offer 1, with you getting ${share} of 100.`
        : `The deal was struck at offer ${deal.n}, with you getting ${share} of 100, after ${plural(deal.n - 1, 'rejected offer')} had shrunk what each point was worth.`;
    }
    return { what: `Both sides agreeing straight away is the Nash equilibrium of this game. ${what}`, yours, bench: 'the equilibrium split', low: 'it turns down the textbook offer' };
  },

  ultimatum: (state) => {
    const rs = state.rounds;
    const gift = rs.find((r) => r.type === 'dictator');
    const offers = rs.filter((r) => r.type === 'human').map((r) => r.offer);
    const theirs = rs.filter((r) => r.type === 'ai' && r.offer > 0);
    const refused = theirs.filter((r) => !r.accepted).length;
    let yours = gift ? `In the dictator round you gave ${gift.offer}. ` : '';
    if (offers.length) yours += `As proposer you offered ${offers.join(', ')}. `;
    if (theirs.length) yours += `As responder you turned down ${refused} of ${plural(theirs.length, 'offer')} above 0.`;
    return {
      what: 'Textbook theory says a responder should accept any offer above 0, because something beats nothing. Knowing that, the proposer\'s equilibrium offer is the smallest one, 1, and in the dictator round it is to give 0. Real responders often refuse low offers, which is why the textbook offer can backfire.',
      yours: yours.trim(),
      bench: 'offering 1 and accepting any offer above 0',
      low: 'it turns down offers as low as the textbook one',
    };
  },

  chicken: (state) => {
    const rs = state.rounds;
    const committed = rs.filter((r) => r.commit.human).length;
    const straightFree = rs.filter((r) => !r.commit.human && r.choice.human === 'straight').length;
    const swerved = rs.filter((r) => r.choice.human === 'swerve').length;
    const crashes = rs.filter((r) => r.crash).length;
    let yours = `You committed in ${committed} of ${rs.length} rounds, went straight without committing in ${straightFree}, and swerved in ${swerved}.`;
    yours += crashes ? ` You crashed in ${plural(crashes, 'round')}.` : ' You never crashed.';
    return {
      what: 'Without commitment, chicken has three Nash equilibria: two where one side goes straight and the other swerves, and a mixed one where each side goes straight 1 time in 10. Committing first lets you pick the equilibrium that favours you, because the other side\'s best reply becomes swerving.',
      yours,
      bench: 'the mixed equilibrium (never committing, going straight 1 time in 10)',
    };
  },

  'dollar-auction': (state) => {
    const as = state.auctions || [];
    let escalated = 0;
    for (const a of as) {
      let outbid = false;
      for (const ev of a.events || []) {
        if (ev.type !== 'bid') continue;
        if (ev.who === 'ai') outbid = true;
        else if (outbid) { escalated++; break; }
      }
    }
    const yours = escalated
      ? `You raised after being outbid in ${escalated} of ${plural(as.length, 'auction')}.`
      : `You never raised after being outbid, so you stayed out of bidding wars in all ${plural(as.length, 'auction')}.`;
    return {
      what: 'In theory, the equilibrium is for the first bidder to make one opening bid and for the other side never to answer it, so no bidding war starts. Once a war is under way, each raise looks sensible on its own, but together they cost both sides more than the prize is worth.',
      yours,
      bench: 'bidding once and never raising',
    };
  },

  'winners-curse': (state) => {
    const rs = state.rounds;
    const pos = rs.filter((r) => typeof r.offer === 'number' && r.offer > 0);
    const yours = pos.length
      ? `You made an offer above 0 in ${pos.length} of ${rs.length} deals, averaging ${avg(pos.map((r) => r.offer))}.`
      : `You offered 0 in all ${rs.length} deals.`;
    return {
      what: 'The owner here follows a fixed rule: it sells whenever your offer covers its value. So the equilibrium is simply your best reply to that rule, which is to offer 0. Any offer above 0 loses points on average, because a yes means the company is worth less than you hoped.',
      yours,
      bench: 'offering 0 every deal',
    };
  },

  'stag-hunt': (state) => {
    const rs = state.rounds;
    const stag = rs.filter((r) => r.human === 'S').length;
    const ss = rs.filter((r) => r.human === 'S' && r.ai === 'S').length;
    const hh = rs.filter((r) => r.human === 'H' && r.ai === 'H').length;
    return {
      what: 'Stag hunt has two Nash equilibria in plain moves: both hunt stag (4 each, the better one) and both hunt hare (3 each, the safe one). There is also a mixed one. Neither side gains by switching alone from either, so which one you land on comes down to trust.',
      yours: `You hunted stag in ${stag} of ${rs.length} rounds. You and the AI landed on an equilibrium in ${ss + hh} rounds: ${ss} on stag and ${hh} on hare.`,
      bench: 'always hunting hare (the safe equilibrium)',
    };
  },

  commons: (state) => {
    const rs = state.rounds;
    const max = rs.filter((r) => r.take.human === 20).length;
    const collapsed = rs.find((r) => r.collapsed);
    let yours = `You took 20 in ${max} of ${rs.length} seasons, and your average take was ${avg(rs.map((r) => r.take.human))}.`;
    if (collapsed) yours += ` The fishery collapsed in season ${collapsed.n}.`;
    return {
      what: 'In any single season, taking the most, 20, is your best move whatever the AI takes, because fish you leave are partly caught by the AI. So both taking 20 is the Nash equilibrium of a season, and if both keep it up the fishery collapses after season 3. Taking 10 each keeps the stock at 100, but it is not an equilibrium of a season, so it needs trust.',
      yours,
      bench: 'taking 20 every season',
    };
  },

  'focal-points': (state) => {
    const rs = state.rounds;
    const matched = rs.filter((r) => r.matched).length;
    const obvious = rs.filter((r) => {
      const p = byPuzzleId[r.puzzleId];
      const v = r.pick.human;
      if (!p || v === null || v === undefined) return false;
      return (rankOf(p, v) ?? rankOf(p, Number(v))) === 1;
    }).length;
    return {
      what: 'Every pair of matching picks is a Nash equilibrium: once you match, neither of you wants to switch. With so many equilibria, the hard part is choosing which one, and a focal point is the one that stands out to both of you.',
      yours: `You matched in ${matched} of ${rs.length} puzzles, and you picked the most obvious answer in ${obvious}.`,
      bench: 'always picking the most obvious answer',
    };
  },

  hotelling: (state) => {
    const rs = state.rounds;
    const p1 = rs.filter((r) => r.n < PHASE2_FROM);
    const p2 = rs.filter((r) => r.n >= PHASE2_FROM && r.price);
    const middle = p1.filter((r) => r.spot.human === 5).length;
    let withEq = 0;
    let onEq = 0;
    for (const r of p2) {
      const eq = priceEquilibria(r.spot.human, r.spot.ai);
      if (!eq.length) continue;
      withEq++;
      if (eq.some((e) => e[0] === r.price.human)) onEq++;
    }
    let yours = `You stood at the middle, spot 5, in ${middle} of ${p1.length} rounds of the first phase.`;
    if (p2.length) yours += ` In the second phase you charged an equilibrium price for the two spots in ${onEq} of the ${plural(withEq, 'round')} where one existed.`;
    return {
      what: 'In rounds 1 to 5, with prices fixed, the only Nash equilibrium is both sellers at the middle, spot 5. From round 6, every pair of spots has its own price equilibrium (some have two, four have none). Counting the price that follows, the stable spots are three apart near the middle, such as 3 and 6, with both charging High.',
      yours,
      bench: 'the textbook spot and price each round',
    };
  },
  'bridge-toll': (state) => {
    const rs = state.rounds;
    const signed = rs.filter((r) => r.deal === 'signed' && r.built).length;
    const trust = rs.filter((r) => r.built && r.deal !== 'signed').length;
    return {
      what: 'Work back from the toll. Once a bridge stands, the greedy toll pays the owner 5 instead of 3, so an owner with no deal charges it, and you should never build on a promise. A signed deal still pays the owner 3 instead of 0, so it signs, and you build. In the subgame perfect equilibrium you ask for a deal on every bridge and build each one: 0.5 a bridge for you after the fee.',
      yours: `You built ${plural(signed, 'bridge')} under a signed deal and ${trust} on trust alone, out of ${rs.length}.`,
      bench: 'asking for a deal and building only when it is signed',
      low: 'it refuses to sign deals but keeps its toll fair until the last bridge',
    };
  },

  'oasis-auction': (state) => {
    const rs = state.rounds;
    const bids = rs.filter((r) => r.bid.human > 0);
    const shade = avg(bids.map((r) => r.est.human - r.bid.human));
    const yours = bids.length
      ? `You bid in ${bids.length} of ${rs.length} auctions, on average ${Math.abs(shade)} ${shade >= 0 ? 'below' : 'above'} your estimate.`
      : `You stayed out of all ${rs.length} auctions.`;
    return {
      what: 'With two bidders whose estimates are each within 25 of the true value, the Nash equilibrium is for both to bid about their estimate minus 25. Winning means your estimate was the higher one, so it was probably too high; shading by 25 allows for that and still leaves the winner a profit on average.',
      yours,
      bench: 'bidding your estimate minus 25',
    };
  },

  'trade-dont-split': (state) => {
    const v = state.values;
    const top = v.human.indexOf(9);
    const bottom = v.human.indexOf(1);
    const d = state.deal;
    let yours;
    if (!d || !d.split) yours = 'No proposal was accepted, so you each walked away with 3.';
    else {
      const splitAll = (v.human.reduce((a, b) => a + b, 0)) / 2;
      yours = `Your deal gave you ${d.pay[0]}, against ${splitAll} for splitting everything. ${d.split[top] === 'human' && d.split[bottom] === 'ai' ? 'You kept your most valued item whole and gave away your least valued one.' : 'It did not swap your most and least valued items whole.'}`;
    }
    return {
      what: `Any deal that gives each side at least the walk-away 3 can be an equilibrium of this bargaining, so theory alone doesn't pick one. But only some deals waste nothing: those where each item goes whole to the side that values it more. Here that means you take the ${TITEMS[top].toLowerCase()} and the AI the ${TITEMS[bottom].toLowerCase()}, with the middle item to either side or shared.`,
      yours,
      bench: 'asking for your top and middle items and giving away your least valued one',
      low: 'it turns down that proposal early on and holds out for more',
    };
  },

  'design-the-contract': (state) => {
    const rs = state.rounds.filter((r) => r.contract);
    const screen = rs.filter((r) => r.contract === 'b3x6').length;
    const nov = rs.filter((r) => r.signed && r.type === 'novice').length;
    return {
      what: `With guides who know their own chances, the textbook contract is ${contractLabel(byContract.b3x6)}: the cheapest one experts sign and honest novices turn down. This is a screening equilibrium: each type does best by choosing honestly, so whoever signs tells you who they are. A bigger bonus only overpays experts; more up front lets novices in.`,
      yours: `You posted the textbook contract in ${screen} of ${state.rounds.length} hires, and ${plural(nov, 'novice')} signed one of your contracts.`,
      bench: 'posting 3 now plus 6 at the summit every time',
      low: 'its novices overrate themselves and sign that contract too',
    };
  },
  'penalty-kicks': (state) => {
    const rs = state.rounds;
    const left = rs.filter((r) => r.shot === 'L').length;
    return {
      what: `There is no equilibrium in plain moves here: whatever you do every time, the keeper can wait for it. The Nash equilibrium is a mix: you shoot left about ${Math.round(SHOOT_LEFT * 100)}% of the time and the keeper dives left about ${Math.round(DIVE_LEFT * 100)}%, both at random. At that mix you score about 66% of your kicks whichever way the keeper dives, so it has nothing to exploit.`,
      yours: `You shot left on ${left} of ${rs.length} kicks, ${Math.round((left / Math.max(1, rs.length)) * 100)}%.`,
      bench: 'shooting left about 6 times in 10, at random',
      low: 'it dives in a pattern you can read, so beating the pattern scores more than mixing at random',
    };
  },
  centipede: (state) => {
    const rs = state.rounds;
    const mine = rs.filter((r) => r.takenBy === 'human').map((r) => r.takenAt);
    return {
      what: 'Working back from the last turn, each mover does better by taking than by letting the other side take next. So the only subgame perfect equilibrium is to take at your very first chance, every pot: 3 for the taker and 1 for the other. It is logical, and it leaves almost everything on the table.',
      yours: mine.length ? `You took ${plural(mine.length, 'pot')}, at turn ${mine.join(', ')}.` : 'You never took a pot first.',
      bench: 'taking at your first chance every pot',
      low: 'it passes while the pot is small, so taking at once throws away what a little trust would earn',
    };
  },
};
