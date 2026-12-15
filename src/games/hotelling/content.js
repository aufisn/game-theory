// Game 10 · Text: board, hints, debrief and lesson check.
import { table, lastResult } from '../shared.js';
import { PRICE_NAMES, PHASE2_FROM, phaseOf } from './rules.js';
import { priceEquilibrium } from './calc.js';
import { fmt, listText, round1, esc } from '../../lib/util.js';

export const title = "Hotelling's location game";
export const tile = 'Why sellers crowd the middle, and why price competition pushes them apart.';
export const rulesSummary =
  'Ten rounds selling on a street with spots 0 to 10 and one customer at each spot. In rounds 1 to 5, prices are fixed and each customer buys from the nearer seller. From round 6 you pick a spot, see the other seller\'s spot, then set a price (Low 1, Medium 2, High 3); customers pay the price plus 0.5 for each step they walk and buy from whoever is cheaper for them.';

/** A picture of the street with both sellers. */
export function street(spot, label) {
  let h = `<div class="street" role="img" aria-label="${esc(label)}">`;
  for (let x = 0; x <= 10; x++) {
    const you = spot && spot.human === x;
    const ai = spot && spot.ai === x;
    const cls = you && ai ? 'both' : you ? 'you' : ai ? 'ai' : '';
    const tag = you && ai ? 'Both' : you ? 'You' : ai ? 'AI' : '';
    h += `<div class="spot ${cls}"><span>${x}</span>${tag ? `<span class="small">${tag}</span>` : ''}</div>`;
  }
  return `${h}</div>`;
}

function describe(r) {
  const price = r.price ? ` You charged ${PRICE_NAMES[r.price.human]}, the AI ${PRICE_NAMES[r.price.ai]}.` : '';
  return `Round ${r.n}: you at ${r.spot.human}, the AI at ${r.spot.ai}.${price} You sold ${fmt(r.sales[0])} and earned ${fmt(r.pay[0])}; the AI sold ${fmt(r.sales[1])} and earned ${fmt(r.pay[1])}.`;
}

export function board(state) {
  const last = state.rounds[state.rounds.length - 1];
  let h = '';
  if (state.step === 'price') {
    h += `<p class="warnline">Spots revealed: you at ${state.spots.human}, the AI at ${state.spots.ai}.</p>`;
    h += street(state.spots, `You at ${state.spots.human}, AI at ${state.spots.ai}`);
    return h;
  }
  if (last) {
    h += lastResult(describe(last), last.pay[0] >= last.pay[1] ? 'good' : 'neutral');
    h += street(last.spot, `Last round: you at ${last.spot.human}, AI at ${last.spot.ai}`);
  } else {
    h += street(null, 'The street, spots 0 to 10');
  }
  if (state.rounds.length + 1 === PHASE2_FROM) h += '<p class="warnline">From now on you also set a price. Customers pay the price plus 0.5 for each step they walk, and buy from whoever is cheaper for them.</p>';
  return h;
}

export function historyHtml(state) {
  if (!state.rounds.length) return '';
  return table(
    ['Round', 'Spots (you, AI)', 'Prices', 'Earned (you, AI)'],
    state.rounds.map((r) => [String(r.n), `${r.spot.human}, ${r.spot.ai}`, r.price ? `${PRICE_NAMES[r.price.human]}, ${PRICE_NAMES[r.price.ai]}` : 'Fixed at 1', `${fmt(r.pay[0])}, ${fmt(r.pay[1])}`]),
  );
}

export function hints(state) {
  const n = state.rounds.length + 1;
  const out = [];
  if (phaseOf(n) === 1) {
    out.push({ label: 'textbook', text: 'With prices fixed, moving toward the middle wins customers, so the textbook ends up at spot 5.' });
  } else if (state.step === 'spot') {
    out.push({ label: 'textbook', text: 'If you share a spot, prices fall to Low. Spreading out lets both of you charge more.' });
  } else {
    const eq = priceEquilibrium(state.spots.human, state.spots.ai);
    out.push({
      label: 'textbook',
      text: eq
        ? `At these spots, the stable prices are ${PRICE_NAMES[eq[0]]} for you and ${PRICE_NAMES[eq[1]]} for the AI.`
        : "At these spots there are no stable prices: whatever one of you charges, the other wants to change.",
    });
  }
  out.push({ label: 'people', text: 'Most people drift toward the middle, and many cut prices when the other seller is close.' });
  const rs = state.rounds;
  if (rs.length) {
    const prices = rs.filter((r) => r.price).map((r) => PRICE_NAMES[r.price.ai]);
    out.push({ label: 'sofar', text: `stood at ${listText(rs.map((r) => r.spot.ai))}${prices.length ? ` and charged ${listText(prices)}` : ''}.` });
  }
  return out;
}

export function turningPoint(state) {
  const p2 = state.rounds.filter((r) => r.phase === 2);
  if (!p2.length) return { round: 1, text: '' };
  const low = p2.reduce((m, r) => (r.pay[0] < m.pay[0] ? r : m));
  return { round: low.n, text: `${describe(low)} This was your lowest-earning round once prices mattered.` };
}

export function debrief(state) {
  const rs = state.rounds;
  const tot = (ph, i) => round1(rs.filter((r) => r.phase === ph).reduce((a, r) => a + r.pay[i], 0));
  let details = `<p>Rounds 1 to 5 (fixed prices): you ${fmt(tot(1, 0))}, the AI ${fmt(tot(1, 1))}. Rounds 6 to 10 (with prices): you ${fmt(tot(2, 0))}, the AI ${fmt(tot(2, 1))}.</p>`;
  for (const r of rs) {
    details += `<div class="round-pic"><p class="small"><strong>Round ${r.n}.</strong> ${r.price ? `Prices: you ${PRICE_NAMES[r.price.human]}, AI ${PRICE_NAMES[r.price.ai]}. ` : ''}Sales: you ${fmt(r.sales[0])}, AI ${fmt(r.sales[1])}.</p>${street(r.spot, `Round ${r.n}: you at ${r.spot.human}, AI at ${r.spot.ai}`)}</div>`;
  }
  const spots = rs.map((r) => r.spot.ai);
  const prices = rs.filter((r) => r.price).map((r) => PRICE_NAMES[r.price.ai]);
  return { details, opponentPlay: `It stood at ${listText(spots)}${prices.length ? ` and charged ${listText(prices)}` : ''}.` };
}

export const lesson =
  "With prices fixed, sellers crowd the middle, because every step toward the centre wins customers. Once they compete on price, being side by side starts a price war. Spreading out gives each seller customers who'd rather not walk, so both can charge more.";
export const example =
  "Election candidates often move toward the centre to win undecided voters, which is the phase 1 logic. Cafés, by contrast, often spread across a neighbourhood, so that each has nearby regulars and isn't forced into a price war.";

export const lessonCheck = {
  question: 'Why do the sellers do better apart than side by side once they can set prices?',
  options: {
    A: 'Customers prefer walking.',
    B: 'Side by side, any price cut steals every customer, which drives prices down; apart, each has nearby customers and can charge more.',
    C: 'Prices are fixed in phase 2.',
    D: 'The middle spot is not allowed in phase 2.',
  },
  correct: 'B',
  explanation:
    "At the same spot, customers just pick the cheaper seller, so prices fall to the floor. Apart, each seller is closer to some customers than the other is, so a slightly higher price doesn't lose them.",
};
