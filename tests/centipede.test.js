import test from 'node:test';
import assert from 'node:assert/strict';
import g from '../src/games/centipede/index.js';
import { potPay } from '../src/games/centipede/rules.js';
import { start, playOut } from './helpers.js';

const takeAt = (k) => (rec) => (rec.state.turn >= k ? 'take' : 'pass');

test('1. payoffs match section 2', () => {
  assert.deepEqual(potPay(1, 1, 'human'), [3, 1]);
  assert.deepEqual(potPay(1, 6, 'ai'), [6, 8]);
  assert.deepEqual(potPay(1, null, null), [9, 7]); // the AI moved last in pot 1
  assert.deepEqual(potPay(2, null, null), [7, 9]); // you moved last in pot 2
});

test('2. Logician takes at its first move; Late taker takes from turn 5', () => {
  const a = playOut(g, start(g, { personality: 'logician' }), () => 'pass');
  assert.deepEqual(a.state.rounds.map((r) => [r.takenBy, r.takenAt]), [['ai', 2], ['ai', 1], ['ai', 2], ['ai', 1]]);
  const b = playOut(g, start(g, { personality: 'late-taker' }), () => 'pass');
  assert.deepEqual(b.state.rounds.map((r) => [r.takenBy, r.takenAt]), [['ai', 6], ['ai', 5], ['ai', 6], ['ai', 5]]);
});

test('3. Reader punishes taking at once, and squeezes a player who never takes', () => {
  const grab = playOut(g, start(g, { personality: 'reader' }), () => 'take');
  assert.deepEqual(grab.state.rounds[1], { ...grab.state.rounds[1], takenBy: 'ai', takenAt: 1 });
  const soft = playOut(g, start(g, { personality: 'reader' }), () => 'pass');
  assert.deepEqual(soft.state.rounds.map((r) => r.takenAt), [6, 3, 2, 1]);
  const mid = playOut(g, start(g, { personality: 'reader' }), takeAt(3));
  assert.ok(g.score(mid.state).you > g.score(grab.state).you && g.score(mid.state).you > g.score(soft.state).you);
});

test('4. replaying the same moves gives the same result', () => {
  const a = playOut(g, start(g, { personality: 'reader' }), takeAt(4));
  const b = playOut(g, start(g, { personality: 'reader' }), takeAt(4), { saveEvery: true });
  assert.deepEqual(a.state.rounds, b.state.rounds);
});
