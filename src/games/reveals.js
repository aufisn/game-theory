// What each game shows in the suspense reveal after you commit (01-app-wide.md, 3.3).
// reveal(before, after) gets the states either side of one commit (your move plus every
// AI move that followed it) and returns { you, ai, aiName?, options?, then? } or null.
// It reads only the after-state's settled records, so it can never show a move early.
import { MESSAGES } from './commons/rules.js';
import { puzzleAt } from './focal-points/rules.js';
import { PRICE_NAMES } from './hotelling/rules.js';
import { PIE as UPIE } from './ultimatum/rules.js';
import { PIE as BPIE } from './rubinstein-bargaining/rules.js';
import { STEP, BUDGET } from './dollar-auction/rules.js';
import { describeSplit as tradeSplit } from './trade-dont-split/rules.js';
import { byContract as contracts, contractLabel } from './design-the-contract/rules.js';

const grew = (b, a) => a.rounds.length > b.rounds.length;
const last = (a) => a.rounds[a.rounds.length - 1];
const YESNO = ['Accept', 'Reject'];
const yesno = (ok) => (ok ? 'Accept' : 'Reject');

const PD = { C: 'Cooperate', D: 'Defect' };
function pd(b, a) {
  if (!grew(b, a)) return null;
  const r = last(a);
  const slips = [];
  if (r.human.flipped) slips.push(`your move slipped to ${PD[r.human.exec]}`);
  if (r.ai.flipped) slips.push(`the AI's move slipped to ${PD[r.ai.exec]}`);
  const then = slips.length ? `Mistake: ${slips.join(' and ')}.` : null;
  return { you: PD[r.human.chosen], ai: PD[r.ai.exec], options: Object.values(PD), then };
}

const SH = { S: 'Stag', H: 'Hare' };
function stag(b, a) {
  if (!grew(b, a)) return null;
  const r = last(a);
  return { you: SH[r.human], ai: SH[r.ai], options: Object.values(SH) };
}

const CH = { swerve: 'Swerve', straight: 'Straight' };
const commitLabel = (c) => (c ? 'Commit' : "Don't commit");
function chicken(b, a) {
  const OPT_C = ['Commit', "Don't commit"];
  if (grew(b, a)) {
    const r = last(a);
    if (b.phase === 'commit' && r.commit.human && r.commit.ai) {
      return { you: commitLabel(true), ai: commitLabel(true), options: OPT_C, then: 'You both committed, so you both go straight. Crash.' };
    }
    if (b.phase === 'commit') {
      // You committed, so the AI chose straight away, knowing you go straight.
      return { you: commitLabel(r.commit.human), ai: CH[r.choice.ai], options: Object.values(CH), then: `The AI didn't commit${r.crash ? ', went straight anyway. Crash.' : ' and swerved.'}` };
    }
    return { you: CH[r.choice.human], ai: CH[r.choice.ai], options: Object.values(CH), then: r.crash ? 'Crash.' : null };
  }
  if (b.phase === 'commit' && a.phase === 'choice' && a.commits) {
    return { you: commitLabel(a.commits.human), ai: commitLabel(a.commits.ai), options: OPT_C };
  }
  return null;
}

function commons(b, a) {
  if (grew(b, a)) {
    const r = last(a);
    return { you: `Take ${r.take.human}`, ai: `Take ${r.take.ai}`, options: ['Take 5', 'Take 10', 'Take 15', 'Take 20'], then: r.collapsed ? 'The fish stock collapsed.' : null };
  }
  if (b.phase === 'message' && a.phase === 'take' && a.messages) {
    return { you: MESSAGES[a.messages.human], ai: MESSAGES[a.messages.ai], options: Object.values(MESSAGES) };
  }
  return null;
}

function focalOptions(p) {
  if (!p) return [];
  if (p.options) return p.options.map(String);
  const lo = p.min ?? 0;
  const hi = p.max ?? 10;
  const step = Math.max(1, Math.ceil((hi - lo) / 8));
  const out = [];
  for (let x = lo; x <= hi; x += step) out.push(String(x));
  return out;
}

function focal(b, a) {
  if (!grew(b, a)) return null;
  const r = last(a);
  const p = puzzleAt(a, a.rounds.length - 1);
  return { you: r.pick.human === null || r.pick.human === undefined ? 'No pick' : String(r.pick.human), ai: String(r.pick.ai), options: focalOptions(p), then: r.matched ? 'You matched.' : 'No match.' };
}

/** Values around v in steps, inside [lo, hi], in order: the reel spins through these. */
export function around(v, step, lo, hi, n = 3) {
  const out = [];
  for (let x = v - n * step; x <= v + n * step; x += step) if (x >= lo && x <= hi) out.push(x);
  return out;
}

/** Ultimatum and bargaining share a shape: AI answers to your offers, then perhaps a new AI offer. */
function offers(b, a, { pie, humanOffered, label }) {
  const closed = a.rounds.slice(b.rounds.length);
  const answered = closed.filter(humanOffered);
  const fresh = a.pending !== null && a.pending !== undefined && (b.pending === null || b.pending === undefined || closed.length > 0);
  const aiOffer = fresh ? label.aiOffer(a.pending, pie) : null;
  if (answered.length) {
    const r = answered[answered.length - 1];
    return { you: label.yourOffer(r, pie), ai: yesno(r.accepted), options: YESNO, then: aiOffer ? `Next, the AI ${aiOffer.toLowerCase()}.` : null };
  }
  if (aiOffer) {
    const r = closed[closed.length - 1];
    const give = pie - a.pending;
    const step = Math.max(1, Math.round(pie / 20));
    return { you: r ? label.yourClose(r) : null, ai: aiOffer, options: around(give, step, 0, pie).map((x) => label.aiOffer(pie - x, pie)) };
  }
  return null;
}

function ultimatum(b, a) {
  return offers(b, a, {
    pie: UPIE,
    humanOffered: (r) => r.type === 'human',
    label: {
      yourOffer: (r) => `Offer ${r.offer}`,
      yourClose: (r) => (r.type === 'dictator' ? `Give ${r.offer}` : yesno(r.accepted)),
      aiOffer: (x) => `Offers you ${x}`,
    },
  });
}

function bargaining(b, a) {
  return offers(b, a, {
    pie: BPIE,
    humanOffered: (r) => r.proposer === 'human',
    label: {
      yourOffer: (r) => `Keep ${r.keep}`,
      yourClose: (r) => yesno(r.accepted),
      aiOffer: (x, pie) => `Offers you ${pie - x}`,
    },
  });
}

const evLabel = (e) => (e.type === 'bid' ? `Bid ${e.amount}` : 'Pass');
function auction(b, a) {
  const i = b.auctions.length - 1;
  const before = b.auctions[i];
  const now = a.auctions[i];
  if (!before || !now) return null;
  const fresh = now.events.slice(before.events.length);
  const mine = fresh.find((e) => e.who === 'human');
  const aiHere = fresh.filter((e) => e.who === 'ai');
  const next = a.auctions[i + 1];
  const aiNext = next ? next.events.filter((e) => e.who === 'ai') : [];
  const reel = (e, auc) => {
    const high = Math.max(STEP, ...auc.events.filter((x) => x.type === 'bid').map((x) => x.amount));
    const centre = e.type === 'bid' ? e.amount : high + STEP;
    return ['Pass', ...around(centre, STEP, STEP, BUDGET).map((x) => `Bid ${x}`)];
  };
  if (aiHere.length) {
    const e = aiHere[aiHere.length - 1];
    return { you: mine ? evLabel(mine) : null, ai: evLabel(e), options: reel(e, now), then: aiNext.length ? `Auction ${next.n}: the AI opens with ${evLabel(aiNext[0]).toLowerCase()}.` : null };
  }
  if (aiNext.length) return { you: mine ? evLabel(mine) : null, ai: evLabel(aiNext[0]), options: reel(aiNext[0], next), then: `Auction ${next.n} has started.` };
  return null;
}

function winners(b, a) {
  if (!grew(b, a)) return null;
  const r = last(a);
  return {
    you: r.offer === null ? 'No offer' : `Offer ${r.offer}`,
    ai: r.accepted ? 'Accepts' : 'Rejects',
    aiName: 'Owner',
    options: ['Accepts', 'Rejects'],
    then: `Its value to the owner was ${r.value}.`,
  };
}

const SPOTS = Array.from({ length: 11 }, (_, i) => `Spot ${i}`);
function hotelling(b, a) {
  if (grew(b, a)) {
    const r = last(a);
    if (r.price && b.step === 'price') {
      return { you: `${PRICE_NAMES[r.price.human]} price`, ai: `${PRICE_NAMES[r.price.ai]} price`, options: Object.values(PRICE_NAMES).map((p) => `${p} price`) };
    }
    return { you: `Spot ${r.spot.human}`, ai: `Spot ${r.spot.ai}`, options: SPOTS };
  }
  if (b.step === 'spot' && a.step === 'price' && a.spots) {
    return { you: `Spot ${a.spots.human}`, ai: `Spot ${a.spots.ai}`, options: SPOTS };
  }
  return null;
}

function bridge(b, a) {
  if (grew(b, a)) {
    const r = last(a);
    if (r.built && r.deal !== 'signed') {
      return { you: b.step === 'build' ? 'Build anyway' : 'Build, no deal', ai: r.toll === 'fair' ? 'Fair toll' : 'Greedy toll', aiName: 'Toll owner', options: ['Fair toll', 'Greedy toll'] };
    }
    return null;
  }
  if (b.step === 'plan' && a.step === 'build') {
    return { you: 'Ask for a signed deal', ai: a.deal === 'signed' ? 'Signs' : 'Refuses', aiName: 'Toll owner', options: ['Signs', 'Refuses'] };
  }
  return null;
}

function oasis(b, a) {
  if (!grew(b, a)) return null;
  const r = last(a);
  const lab = (x) => (x ? `Bid ${x}` : 'No bid');
  const opts = around(r.bid.ai || 50, 5, 0, 150).map(lab);
  if (!opts.includes(lab(r.bid.ai))) opts.push(lab(r.bid.ai));
  return { you: lab(r.bid.human), ai: lab(r.bid.ai), options: opts, then: `The true value was ${r.value}.` };
}

function trade(b, a) {
  if (!grew(b, a)) return null;
  const r = a.rounds[b.rounds.length];
  if (r.proposer !== 'human') return null;
  const then = a.pending ? `The AI proposes ${tradeSplit(a.pending)}.` : null;
  return { you: 'Your proposal', ai: r.accepted ? 'Accepts' : 'Rejects', options: ['Accepts', 'Rejects'], then };
}

function contract(b, a) {
  if (!grew(b, a)) return null;
  const r = last(a);
  if (!r.contract) return null;
  const who = r.type === 'expert' ? 'Expert' : 'Novice';
  const c = contracts[r.contract];
  return {
    you: contractLabel(c)[0].toUpperCase() + contractLabel(c).slice(1),
    ai: `${who} ${r.signed ? 'signs' : 'turns it down'}`,
    aiName: 'Guide',
    options: ['Expert signs', 'Expert turns it down', 'Novice signs', 'Novice turns it down'],
    then: r.signed ? (r.summit ? 'The climb reached the summit.' : "The climb didn't reach the summit.") : null,
  };
}

const PKS = { L: 'Left', R: 'Right' };
function penalty(b, a) {
  if (!grew(b, a)) return null;
  const r = last(a);
  return { you: `Shoot ${PKS[r.shot].toLowerCase()}`, ai: `Dives ${PKS[r.dive].toLowerCase()}`, aiName: 'Keeper', options: ['Dives left', 'Dives right'], then: r.goal ? 'Goal!' : 'Saved.' };
}

function centipede(b, a) {
  // Show the AI's turn when it passes or takes, after your move.
  // Only for the AI's answer to your pass within the same pot.
  const pot = b.rounds.length + 1;
  if (a.rounds.length === pot && a.rounds[pot - 1].takenBy === 'ai' && a.rounds[pot - 1].takenAt === b.turn + 1) return { you: 'Pass', ai: 'Takes', options: ['Takes', 'Passes'] };
  if (a.rounds.length === b.rounds.length && a.turn === b.turn + 2) return { you: 'Pass', ai: 'Passes', options: ['Takes', 'Passes'] };
  return null;
}

export const REVEALS = {
  'prisoners-dilemma': pd,
  'stag-hunt': stag,
  chicken,
  commons,
  'focal-points': focal,
  ultimatum,
  'rubinstein-bargaining': bargaining,
  'dollar-auction': auction,
  'winners-curse': winners,
  hotelling,
  'bridge-toll': bridge,
  'oasis-auction': oasis,
  'trade-dont-split': trade,
  'design-the-contract': contract,
  'penalty-kicks': penalty,
  centipede,
};
