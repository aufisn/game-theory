// Seeded random numbers for the Game Theory Trainer.
//
// Generator: mulberry32, a small 32-bit generator. Its whole state is one
// unsigned 32-bit integer, so a stream can be saved after every step and
// restored exactly on reload (01-app-wide.md, section 6).

const STREAM_CONSTANTS = {
  setup: 0x9e3779b9,
  ai: 0x85ebca6b,
  noise: 0xc2b2ae35,
  lesson: 0x27d4eb2f,
  personality: 0x165667b1,
};

/** One round of the murmur3 finaliser, used to mix seeds. */
export function mix32(x) {
  x >>>= 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

/**
 * A mulberry32 stream. Call it like a function to get a uniform number in
 * [0, 1). `rng.state` is the current internal state (an unsigned 32-bit
 * integer) and can be stored and passed back to makeRng to continue.
 */
export function makeRng(state) {
  let s = state >>> 0;
  const rng = function next() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  Object.defineProperty(rng, 'state', { get: () => s >>> 0 });
  return rng;
}

/** Seed for a named stream derived from the game seed. */
export function streamSeed(gameSeed, name) {
  const c = STREAM_CONSTANTS[name];
  if (c === undefined) throw new Error(`Unknown stream ${name}`);
  return mix32((gameSeed ^ c) >>> 0);
}

/** Seed for benchmark simulation i of a given kind ('textbook' or 'typical'). */
export function simSeed(gameSeed, kind, index) {
  const k = kind === 'textbook' ? 0x5bd1e995 : 0x1b873593;
  return mix32((mix32((gameSeed ^ k) >>> 0) + Math.imul(index + 1, 0x9e3779b1)) >>> 0);
}

/** A fresh 32-bit seed from the platform's secure generator. */
export function freshSeed() {
  const a = new Uint32Array(1);
  globalThis.crypto.getRandomValues(a);
  return a[0] >>> 0;
}

/** Whole number from lo to hi inclusive. */
export function randInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

/** True with probability p (01-app-wide/00-overview convention: u < p). */
export function chance(rng, p) {
  return rng() < p;
}

/** Pick one item uniformly. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

/** Pick by weights: [[value, weight], ...]. Weights should sum to 1. */
export function weighted(rng, pairs) {
  const u = rng();
  let acc = 0;
  for (const [value, w] of pairs) {
    acc += w;
    if (u < acc) return value;
  }
  return pairs[pairs.length - 1][0];
}

/** Standard normal draw by Box-Muller (uses two uniforms). */
export function normal(rng, mean = 0, sd = 1) {
  let u1 = rng();
  const u2 = rng();
  if (u1 < 1e-12) u1 = 1e-12;
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + sd * z;
}

/** Fisher-Yates shuffle returning a new array. */
export function shuffle(rng, items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
