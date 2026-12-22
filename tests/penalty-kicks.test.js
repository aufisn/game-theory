import test from 'node:test';
import assert from 'node:assert/strict';
import g from '../src/games/penalty-kicks/index.js';
import { GOAL, goalChance } from '../src/games/penalty-kicks/rules.js';
import { personalities, readLeft } from '../src/games/penalty-kicks/ai.js';
import { start, playOut } from './helpers.js';

test('1. goal chances match section 2, and the rating counts expected goals', () => {
  assert.deepEqual(GOAL, { L: { L: 0.5, R: 0.95 }, R: { L: 0.9, R: 0.2 } });
  const rec = playOut(g, start(g, { personality: 'cycle' }), () => 'L');
  const exp = rec.state.rounds.reduce((a, r) => a + goalChance(r.shot, r.dive), 0);
  assert.equal(g.ratingScore(rec.state), Math.round(exp * 10) / 10);
  assert.equal(g.score(rec.state).outcome, 'na');
});

test('2. Textbook keeper dives L, L, R in turn; Copycat dives where you shot last', () => {
  const a = playOut(g, start(g, { personality: 'cycle' }), () => 'R');
  assert.deepEqual(a.state.rounds.slice(0, 6).map((r) => r.dive), ['L', 'L', 'R', 'L', 'L', 'R']);
  const seq = ['L', 'R', 'R', 'L'];
  let i = 0;
  const b = playOut(g, start(g, { personality: 'copycat' }), () => seq[i++ % 4]);
  assert.deepEqual(b.state.rounds.slice(0, 5).map((r) => r.dive), ['L', 'L', 'R', 'R', 'L']);
});

test('3. Reader spots a clear pattern', () => {
  const alt = ['L', 'R', 'L', 'R', 'L', 'R', 'L', 'R'];
  assert.ok(readLeft(alt) > 0.65, 'after R it expects L');
  assert.equal(personalities.reader.decide({ kick: 9, shots: alt, dives: [] }, () => 0.5), 'L');
  const lefts = Array(8).fill('L');
  assert.equal(personalities.reader.decide({ kick: 9, shots: lefts, dives: [] }, () => 0.5), 'L');
});

test('4. replaying the same moves gives the same result', () => {
  const a = playOut(g, start(g, { personality: 'copycat' }), () => 'R');
  const b = playOut(g, start(g, { personality: 'copycat' }), () => 'R', { saveEvery: true });
  assert.deepEqual(a.state.rounds, b.state.rounds);
});
