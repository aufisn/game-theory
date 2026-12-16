// The game engine: starts games, applies moves, runs the AI and computes
// benchmarks. Pure logic with no DOM, so Node tests can drive it.

import { makeRng, streamSeed, simSeed, pick } from '../lib/rng.js';
import { clone, round1 } from '../lib/util.js';

export const APP_VERSION = '1.0.0';
export const SIMULATIONS = 400;

// Each level has its own opponents, so a harder level is always a harder
// opponent and never a random draw that can land on an easy one (3.2). The
// human-like personality is too random to play against: it stays as the
// simulated "typical player" benchmark only.
export const POOLS = {
  easy: ['textbook'],
  normal: ['named'],
  hard: ['adaptive'],
};
const LADDER = ['easy', 'normal', 'hard'];

/** Personality ids that can be drawn at this difficulty (01-app-wide.md, 3.2). */
export function personalityPool(game, difficulty) {
  const ids = (cats) => Object.entries(game.personalities).filter(([, p]) => cats.includes(p.category)).map(([id]) => id);
  const pool = ids(POOLS[difficulty] || POOLS.easy);
  if (pool.length) return pool;
  // A game without opponents of this level falls back to every level up to it.
  const upTo = LADDER.slice(0, LADDER.indexOf(difficulty) + 1).flatMap((d) => POOLS[d]);
  return ids(upTo.length ? upTo : POOLS.easy);
}

/** Draw a personality, excluding the last one used at this title and difficulty. */
export function drawPersonality(game, difficulty, seed, lastId) {
  let pool = personalityPool(game, game.noDifficulty ? 'hard' : difficulty);
  if (pool.length > 1 && lastId) pool = pool.filter((id) => id !== lastId);
  const rng = makeRng(streamSeed(seed, 'personality'));
  return pick(rng, pool);
}

function uuid() {
  if (globalThis.crypto && globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
}

/**
 * Start a game. Returns the in-progress record that is saved to storage.
 * ctx: { lastPersonality, recentHidden, personality (tests only), now }
 */
export function startGame(game, { seed, options = {}, difficulty = 'easy', mode = 'coach', ctx = {} }) {
  const setupRng = makeRng(streamSeed(seed, 'setup'));
  const opts = { ...defaultOptions(game), ...options };
  const hidden = game.setup(setupRng, opts, ctx);
  const personality = ctx.personality || drawPersonality(game, difficulty, seed, ctx.lastPersonality);
  const rec = {
    id: ctx.id || uuid(),
    gameId: game.id,
    rulesVersion: game.rulesVersion,
    appVersion: APP_VERSION,
    startedAt: (ctx.now || new Date()).toISOString(),
    mode,
    difficulty: game.noDifficulty ? 'none' : difficulty,
    options: opts,
    seed: seed >>> 0,
    personality,
    hidden,
    state: game.initialState(hidden, opts),
    rng: { ai: streamSeed(seed, 'ai'), noise: streamSeed(seed, 'noise') },
    revealed: false,
    revealedRound: null,
    resumed: false,
  };
  return runAi(game, rec);
}

export function defaultOptions(game) {
  const o = {};
  for (const opt of game.options || []) o[opt.id] = opt.default;
  return o;
}

/** The decision the game is waiting for. */
export function decision(game, rec) {
  return game.currentDecision(rec.state);
}

function aiDecide(game, rec, aiRng) {
  const p = game.personalities[rec.personality];
  return p.decide(game.view(rec.state, 'ai'), aiRng);
}

/**
 * Run AI-only decisions until the human must act or the game is over.
 * Returns a new record.
 */
export function runAi(game, rec) {
  let r = rec;
  let guard = 0;
  while (!game.isOver(r.state)) {
    const d = game.currentDecision(r.state);
    if (d.who !== 'ai') break;
    if (++guard > 1000) throw new Error('AI loop did not finish');
    const aiRng = makeRng(r.rng.ai);
    const noiseRng = makeRng(r.rng.noise);
    const aiMove = aiDecide(game, r, aiRng);
    const state = game.apply(r.state, { ai: aiMove }, noiseRng);
    r = { ...r, state, rng: { ai: aiRng.state, noise: noiseRng.state } };
  }
  return r;
}

/**
 * Commit the human's move. In simultaneous decisions the AI decides from a
 * view built from the state before the human's move is applied, so it can
 * never see the move. Returns a new record (after any AI-only turns).
 */
export function commitHuman(game, rec, value, { timedOut = false } = {}) {
  const d = game.currentDecision(rec.state);
  if (d.who === 'ai') throw new Error('Not the human\'s turn');
  const aiRng = makeRng(rec.rng.ai);
  const noiseRng = makeRng(rec.rng.noise);
  const move = { human: value, timedOut };
  if (d.who === 'both') move.ai = aiDecide(game, rec, aiRng);
  const state = game.apply(rec.state, move, noiseRng);
  const next = { ...rec, state, rng: { ai: aiRng.state, noise: noiseRng.state } };
  return runAi(game, next);
}

/** The score used for the rating: expected points where luck would swamp the decision (8.4). */
export function ratingPoints(game, state) {
  return game.ratingScore ? game.ratingScore(state) : game.score(state).you;
}

/** Simulate one game with a scripted seat in place of the human. Returns the final state. */
export function simulateState(game, hidden, options, personalityId, seatFn, seed) {
  let state = game.initialState(clone(hidden), options);
  const aiRng = makeRng(streamSeed(seed, 'ai'));
  const noiseRng = makeRng(streamSeed(seed, 'noise'));
  const seatRng = makeRng(streamSeed(seed, 'setup'));
  const p = game.personalities[personalityId];
  let guard = 0;
  while (!game.isOver(state)) {
    if (++guard > 5000) throw new Error('Simulation did not finish');
    const d = game.currentDecision(state);
    const move = { timedOut: false };
    if (d.who === 'ai') {
      move.ai = p.decide(game.view(state, 'ai'), aiRng);
    } else {
      // The seat decides first, from its own view; the AI never sees it.
      move.human = seatFn(game.view(state, 'human'), seatRng, state);
      if (d.who === 'both') move.ai = p.decide(game.view(state, 'ai'), aiRng);
    }
    state = game.apply(state, move, noiseRng);
  }
  return state;
}

/** Simulate one game with a scripted seat. Returns the seat's score. */
export function simulateOnce(game, hidden, options, personalityId, seatFn, seed) {
  return game.score(simulateState(game, hidden, options, personalityId, seatFn, seed)).you;
}

/**
 * The coin-flip seat: picks uniformly among the legal answers, and in a
 * number input with a fallback button (Pass), picks that button or the
 * smallest number with equal chance. It is one of the standard strategies (8.4).
 */
export function randomSeat(game) {
  return (view, rng, state) => {
    const inp = game.currentDecision(state).input;
    if (inp.type === 'buttons' || inp.type === 'select') return inp.options[Math.floor(rng() * inp.options.length)].value;
    if (inp.alt && inp.alt.length) return rng() < 0.5 ? inp.alt[0].value : inp.min;
    const steps = Math.floor((inp.max - inp.min) / (inp.step || 1));
    return inp.min + Math.floor(rng() * (steps + 1)) * (inp.step || 1);
  };
}

/** True when a seat and an opponent never use chance, so one simulation is exact. */
function isDeterministic(game, rec, kind) {
  return (game.deterministicSeats || []).includes(kind) && (game.deterministicPersonalities || []).includes(rec.personality) && !(rec.options && rec.options.mistakes === 'on');
}

/**
 * Benchmarks (01-app-wide.md, 8.2 and 8.4): mean score of the textbook and
 * typical seats; best, the best mean of the standard strategies (textbook,
 * typical and the game's parSeats); and worst, the lowest mean of those and
 * the coin-flip seat. All are against this exact opponent and this exact deal; best and
 * worst are in rating points.
 */
export function benchmarks(game, rec, n = game.benchmarkSims || SIMULATIONS) {
  const seats = [['textbook', game.textbookSeat], ['typical', game.typicalSeat], ...Object.entries(game.parSeats || {}), ['random', randomSeat(game)]];
  const out = { seats: {} };
  for (const [kind, fn] of seats) {
    const runs = isDeterministic(game, rec, kind) ? 1 : n;
    let total = 0;
    let totalR = 0;
    for (let i = 0; i < runs; i++) {
      const st = simulateState(game, rec.hidden, rec.options, rec.personality, fn, simSeed(rec.seed, kind, i));
      total += game.score(st).you;
      totalR += ratingPoints(game, st);
    }
    if (kind === 'textbook' || kind === 'typical') out[kind] = round1(total / runs);
    out.seats[kind] = round1(totalR / runs);
  }
  const skill = Object.entries(out.seats).filter(([k]) => k !== 'random');
  out.best = Math.max(...skill.map(([, v]) => v));
  out.bestSeat = skill.find(([, v]) => v === out.best)[0];
  out.worst = Math.min(...Object.values(out.seats));
  return out;
}

/**
 * Rating (8.4): where your score sits between the worst (0%) and the best
 * (100%) standard strategy against this opponent, clamped to 0..100.
 */
export function rating(points, bm) {
  if (!bm || typeof bm.best !== 'number') return null;
  if (bm.best - bm.worst < 1e-9) return points >= bm.best - 1e-9 ? 100 : 0; // coin-flipping is as good as anything
  const r = (points - bm.worst) / (bm.best - bm.worst);
  return Math.max(0, Math.min(100, Math.round(r * 100)));
}

/**
 * True when the textbook equilibrium play scores clearly below the best
 * standard strategy against this opponent (01-app-wide.md, 5.3): this fixed
 * opponent doesn't play its equilibrium part, so the equilibrium isn't the
 * best reply to it, and the debrief says why its score is low.
 */
export function eqLow(t, bm, hasRating, personality) {
  if (personality === 'textbook') return false; // Easy plays its equilibrium part, so a low score there has another cause
  if (!hasRating || !bm || !bm.seats || typeof t !== 'number' || typeof bm.best !== 'number') return false;
  const range = bm.best - bm.worst;
  return bm.best - t >= Math.max(0.5, 0.2 * range);
}

/** Grade band for a rating (8.4). */
export function grade(r) {
  if (r === null || r === undefined) return null;
  if (r >= 90) return 'excellent';
  if (r >= 70) return 'good';
  if (r >= 40) return 'fair';
  return 'poor';
}

/** Number of completed rounds, for the resume card and history. */
export function roundsPlayed(rec) {
  return (rec.state.rounds || []).length;
}

/** Build the history entry for a finished or abandoned game. */
export function toHistory(game, rec, { status, abandonReason = null, benchmarks: bm = null, lessonCheck = null, now }) {
  const sc = status === 'completed' ? game.score(rec.state) : null;
  const pts = sc ? round1(ratingPoints(game, rec.state)) : null;
  const rt = sc ? rating(pts, bm) : null;
  return {
    id: rec.id,
    gameId: rec.gameId,
    rulesVersion: rec.rulesVersion,
    appVersion: APP_VERSION,
    startedAt: rec.startedAt,
    endedAt: (now || new Date()).toISOString(),
    status,
    abandonReason: status === 'abandoned' ? abandonReason || 'quit' : null,
    mode: rec.mode,
    difficulty: rec.difficulty,
    options: rec.options,
    seed: rec.seed,
    personality: rec.personality,
    hidden: rec.hidden,
    rounds: rec.state.rounds || [],
    state: rec.state,
    score: sc ? { you: round1(sc.you), ai: round1(sc.ai) } : null,
    outcome: sc ? sc.outcome : null,
    benchmarks: bm,
    ratingPoints: pts,
    rating: rt,
    grade: grade(rt),
    revealed: !!rec.revealed,
    revealedRound: rec.revealedRound,
    resumed: !!rec.resumed,
    lessonCheck,
  };
}
