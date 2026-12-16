// Lesson-check question pools and the no-repeat rotation (01-app-wide 9). No browser APIs, so tests can load it.
import { makeRng, streamSeed } from '../lib/rng.js';

/** A game's lesson questions, from its data file (lesson-checks.js), each with a stable id q1, q2, and so on. */
export function lessonPool(game) {
  const list = game.lessonChecks && game.lessonChecks.length ? game.lessonChecks : [];
  return list.map((c, i) => ({ id: `q${i + 1}`, question: c.q, options: Object.fromEntries(c.o.map((t, j) => ['ABCD'[j], t])), correct: 'ABCD'[c.a], explanation: c.e }));
}

/**
 * Which question to ask after a game: one not yet asked in the current cycle of this game's
 * lesson checks, so nothing repeats until the whole pool has been seen (01-app-wide 9).
 * `past` is this game's earlier entries, newest first. Entries saved before question pools
 * existed count as question q1.
 */
export function pickLessonQ(pool, past, seed) {
  const ids = pool.map((q) => q.id);
  const used = [];
  for (const e of past) {
    const q = e.lessonQ || (e.lessonCheck ? e.lessonCheck.q || 'q1' : null);
    if (!q || !ids.includes(q)) continue;
    if (used.includes(q)) break;
    used.push(q);
    if (used.length === ids.length) break;
  }
  let left = ids.filter((id) => !used.includes(id));
  if (!left.length) left = ids.filter((id) => id !== used[0]);
  if (!left.length) left = ids;
  const rng = makeRng((streamSeed(seed, 'lesson') ^ 0x2545f491) >>> 0);
  return left[Math.floor(rng() * left.length)];
}

