import test from 'node:test';
import assert from 'node:assert/strict';
import fp from '../src/games/focal-points/index.js';
import { BANK, byPuzzleId } from '../src/games/focal-points/bank.js';
import { matches, setup, initialState, apply, validate } from '../src/games/focal-points/rules.js';
import { adaptive } from '../src/games/focal-points/ai.js';
import { start, playOut, rate } from './helpers.js';
import { makeRng, streamSeed } from '../src/lib/rng.js';

const coins = byPuzzleId[6];

test('1. coins: 4 and 6 match; 5 and 5 match; 5 and 6 do not', () => {
  assert.equal(matches(coins, 4, 6), true);
  assert.equal(matches(coins, 5, 5), true);
  assert.equal(matches(coins, 5, 6), false);
});

test('2. Obvious enters 1 on the number puzzle', () => {
  assert.equal(fp.personalities.obvious.decide({ puzzle: byPuzzleId[2], history: [] }), 1);
});

test('3. ten different puzzles, same ten after reload', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const h = setup(makeRng(streamSeed(seed, 'setup')), {}, {});
    assert.equal(new Set(h.puzzles).size, 10);
    const a = playOut(fp, start(fp, { seed }), (r, d) => (d.input.type === 'number' ? '5' && 5 : d.input.options[0].value));
    const b = playOut(fp, start(fp, { seed }), (r, d) => (d.input.type === 'number' ? 5 : d.input.options[0].value), { saveEvery: true });
    assert.deepEqual(a.state.puzzles, b.state.puzzles);
    assert.deepEqual(a.state, b.state);
  }
});

test('prefers puzzles not seen in the last two games', () => {
  const recentHidden = [{ puzzles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }];
  const h = setup(makeRng(9), {}, { recentHidden });
  assert.ok(h.puzzles.every((id) => id > 10));
  const h2 = setup(makeRng(9), {}, { recentHidden: [{ puzzles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, { puzzles: [11, 12, 13, 14, 15] }] });
  assert.deepEqual(h2.puzzles.slice(0, 5).sort((a, b) => a - b), [16, 17, 18, 19, 20]);
  assert.equal(new Set(h2.puzzles).size, 10);
});

test('4. option order on screen matches the bank', () => {
  for (const p of BANK.filter((x) => x.options)) {
    const s = initialState({ puzzles: [p.id] });
    assert.deepEqual(fp.currentDecision(s).input.options.map((o) => o.label), p.options);
  }
  assert.equal(fp.currentDecision(initialState({ puzzles: [19] })).input.layout, 'grid3');
});

test('5. input validation for puzzles 2 and 6', () => {
  const s2 = initialState({ puzzles: [2] });
  for (const bad of ['0', '101', '2.5', '']) assert.equal(validate(s2, bad).message, 'Enter a whole number from 1 to 100.');
  assert.deepEqual(validate(s2, '1'), { ok: true, value: 1 });
  assert.deepEqual(validate(s2, '100'), { ok: true, value: 100 });
  const s6 = initialState({ puzzles: [6] });
  for (const bad of ['11', '-1']) assert.equal(validate(s6, bad).message, 'Enter a whole number from 0 to 10.');
  assert.deepEqual(validate(s6, '0'), { ok: true, value: 0 });
  assert.deepEqual(validate(s6, '10'), { ok: true, value: 10 });
});

test('6. typical picks rank 1 0.60 ± 0.005 over 100,000', () => {
  const r = rate(fp.personalities.typical.decide, { puzzle: byPuzzleId[7], history: [] }, 100000, 'Red');
  assert.ok(Math.abs(r - 0.6) <= 0.005, `rate=${r}`);
  // Two-option puzzle: rank 3 means rank 2.
  const r2 = rate(fp.personalities.typical.decide, { puzzle: byPuzzleId[1], history: [] }, 20000, 'Tails');
  assert.ok(Math.abs(r2 - 0.4) <= 0.02);
});

test('adaptive plays rank 2, and rank 1 only once you pick rank 1 at least twice more than rank 2', () => {
  const h = (picks) => picks.map(([id, opp]) => ({ puzzle: byPuzzleId[id], opp }));
  assert.equal(adaptive({ puzzle: byPuzzleId[7], history: [] }), 'Blue');
  // One more rank-1 pick than rank-2 is not enough.
  assert.equal(adaptive({ puzzle: byPuzzleId[7], history: h([[8, 'A'], [9, 'Monday'], [10, 'December']]) }), 'Blue');
  // Two more rank-1 picks than rank-2 switches it to rank 1.
  assert.equal(adaptive({ puzzle: byPuzzleId[7], history: h([[8, 'A'], [9, 'Monday']]) }), 'Red');
  assert.equal(adaptive({ puzzle: byPuzzleId[7], history: h([[8, 'Z'], [9, 'Sunday'], [10, 'January']]) }), 'Blue');
});

test('timeout scores 0 and is marked, outcome not comparable', () => {
  let s = initialState({ puzzles: [1, 2] });
  s = apply(s, { human: fp.timeoutMove(), ai: 'Heads', timedOut: true });
  assert.equal(s.rounds[0].timedOut, true);
  assert.equal(s.rounds[0].pick.human, null);
  assert.deepEqual(s.rounds[0].pay, [0, 0]);
  assert.equal(fp.score(s).outcome, 'na');
});
