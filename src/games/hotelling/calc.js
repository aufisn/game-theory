// Game 10 · Shared calculations: sales, revenue, price equilibria and best spots (section 8.1).
export const SPOTS = 11;
export const PRICES = [1, 2, 3];
export const WALK = 0.5;

/** Sales for sellers at a and b. With prices, customers compare price + 0.5 × distance. */
export function sales(a, b, pa = null, pb = null) {
  let sa = 0;
  let sb = 0;
  for (let x = 0; x < SPOTS; x++) {
    const ca = pa === null ? Math.abs(x - a) : pa + WALK * Math.abs(x - a);
    const cb = pb === null ? Math.abs(x - b) : pb + WALK * Math.abs(x - b);
    if (ca < cb) sa += 1;
    else if (cb < ca) sb += 1;
    else {
      sa += 0.5;
      sb += 0.5;
    }
  }
  return [sa, sb];
}

/** Revenue [a, b]. Phase 1 passes no prices (price 1, nearest seller). */
export function revenue(a, b, pa = null, pb = null) {
  const [sa, sb] = sales(a, b, pa, pb);
  return pa === null ? [sa, sb] : [sa * pa, sb * pb];
}

/** Best price for the seller at a, against price pb at b. Ties go to the higher price. */
export function bestReplyPrice(a, b, pb) {
  let best = null;
  let bestRev = -1;
  for (const p of PRICES) {
    const r = revenue(a, b, p, pb)[0];
    if (r >= bestRev) {
      best = p;
      bestRev = r;
    }
  }
  return best;
}

/** All price equilibria [pa, pb] for spots a and b. */
export function equilibria(a, b) {
  const out = [];
  for (const pa of PRICES) {
    for (const pb of PRICES) {
      const [ra, rb] = revenue(a, b, pa, pb);
      const aCan = PRICES.some((q) => revenue(a, b, q, pb)[0] > ra);
      const bCan = PRICES.some((q) => revenue(a, b, pa, q)[1] > rb);
      if (!aCan && !bCan) out.push([pa, pb]);
    }
  }
  return out;
}

/** The equilibrium with the lowest total price, or null if there is none. */
export function priceEquilibrium(a, b) {
  const eq = equilibria(a, b);
  if (!eq.length) return null;
  return eq.reduce((m, e) => (e[0] + e[1] < m[0] + m[1] ? e : m));
}

const better = (x, rev, best, bestRev) => {
  if (best === null || rev > bestRev) return true;
  if (rev < bestRev) return false;
  const dx = Math.abs(x - 5);
  const db = Math.abs(best - 5);
  return dx < db || (dx === db && x < best);
};

/** Phase 1 best spot against s. */
export function bestSpotPhase1(s) {
  let best = null;
  let bestRev = -1;
  for (let x = 0; x < SPOTS; x++) {
    const r = sales(x, s)[0];
    if (better(x, r, best, bestRev)) {
      best = x;
      bestRev = r;
    }
  }
  return best;
}

/** Phase 2 best spot against s, when both then play the price equilibrium. */
export function bestSpotPhase2(s) {
  let best = null;
  let bestRev = -1;
  for (let x = 0; x < SPOTS; x++) {
    const eq = priceEquilibrium(x, s);
    if (!eq) continue;
    const r = revenue(x, s, eq[0], eq[1])[0];
    if (better(x, r, best, bestRev)) {
      best = x;
      bestRev = r;
    }
  }
  return best;
}
