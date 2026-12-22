import test from 'node:test';
import assert from 'node:assert/strict';
import g from '../src/games/oasis-auction/index.js';
import { settle, setup, validate, LOW, HIGH, NOISE } from '../src/games/oasis-auction/rules.js';
import { start, playOut, makeRng } from './helpers.js';

test('1. the higher bid wins and scores value minus bid; both 0 means no winner', () => {
  assert.deepEqual(settle(90, 80, 100, false), [10, 0, 'human']);
  assert.deepEqual(settle(80, 110, 100, false), [0, -10, 'ai']);
  assert.deepEqual(settle(0, 0, 100, false), [0, 0, null]);
  assert.deepEqual(settle(70, 70, 100, true), [30, 0, 'human']);
});

test('2. values are 50 to 150 and every estimate is within 25 of the value', () => {
  for (let seed = 1; seed < 200; seed++) {
    const h = setup(makeRng(seed));
    h.values.forEach((v, i) => {
      assert.ok(v >= LOW && v <= HIGH);
      assert.ok(Math.abs(h.est.human[i] - v) <= NOISE && Math.abs(h.est.ai[i] - v) <= NOISE);
    });
  }
});

test('3. Careful bids estimate minus 25; Straight bids its estimate', () => {
  for (const [p, shade] of [['careful', 25], ['straight', 0]]) {
    const rec = playOut(g, start(g, { personality: p }), () => 0);
    rec.state.rounds.forEach((r) => assert.equal(r.bid.ai, Math.max(0, Math.min(150, r.est.ai - shade)), p));
  }
});

test('4. bids outside 0 to 150 or not whole are refused', () => {
  const s = start(g, { personality: 'careful' }).state;
  assert.equal(validate(s, '151').ok, false);
  assert.equal(validate(s, '-1').ok, false);
  assert.equal(validate(s, '12.5').ok, false);
  assert.equal(validate(s, '150').ok, true);
});

test('5. replaying the same moves gives the same result', () => {
  const bid = (rec) => String(rec.state.est.human[rec.state.rounds.length]);
  const a = playOut(g, start(g, { personality: 'shadow' }), bid);
  const b = playOut(g, start(g, { personality: 'shadow' }), bid, { saveEvery: true });
  assert.deepEqual(a.state.rounds, b.state.rounds);
});
