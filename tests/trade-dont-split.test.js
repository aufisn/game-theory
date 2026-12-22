import test from 'node:test';
import assert from 'node:assert/strict';
import g from '../src/games/trade-dont-split/index.js';
import { setup, worth, WALK_AWAY } from '../src/games/trade-dont-split/rules.js';
import { start, playOut, makeRng } from './helpers.js';

// Proposes top and middle to you, bottom to the AI, and answers with `answer`.
const textbook = (answer = 'reject') => (rec, d) => {
  if (d.kind !== 'pick') return answer;
  const v = rec.state.values.human;
  return v[d.item] === 1 ? 'ai' : 'human';
};

test('1. the AI values mirror yours: its 9 is your 1, its 1 is your 9, middles 3 to 5', () => {
  for (let seed = 1; seed < 100; seed++) {
    const { values: { human, ai } } = setup(makeRng(seed));
    assert.equal(ai[human.indexOf(9)], 1);
    assert.equal(ai[human.indexOf(1)], 9);
    const m = [0, 1, 2].find((i) => human[i] !== 9 && human[i] !== 1);
    assert.ok([3, 4, 5].includes(human[m]) && [3, 4, 5].includes(ai[m]));
  }
});

test('2. whole items count in full, split items half', () => {
  assert.equal(worth(['human', 'split', 'ai'], [9, 4, 1], 'human'), 11);
  assert.equal(worth(['human', 'split', 'ai'], [1, 4, 9], 'ai'), 11);
  assert.equal(worth(['split', 'split', 'split'], [9, 5, 1], 'human'), 7.5);
});

test('3. Even splitter accepts the textbook proposal; Hard bargainer refuses it at 1 and takes it at 5', () => {
  const easy = playOut(g, start(g, { personality: 'splitter' }), textbook());
  assert.equal(easy.state.deal.n, 1);
  const hard = playOut(g, start(g, { personality: 'hard-bargainer' }), textbook());
  assert.equal(hard.state.rounds[0].accepted, false);
  assert.equal(hard.state.deal.n, 5);
});

test('4. no deal after 6 proposals scores the walk-away value each', () => {
  const rec = playOut(g, start(g, { personality: 'hard-bargainer' }), (r, d) => (d.kind === 'pick' ? 'human' : 'reject'));
  assert.equal(rec.state.rounds.length, 6);
  const s = g.score(rec.state);
  assert.equal(s.you, WALK_AWAY);
  assert.equal(s.ai, WALK_AWAY);
});

test('5. replaying the same moves gives the same result', () => {
  const a = playOut(g, start(g, { personality: 'reader' }), textbook());
  const b = playOut(g, start(g, { personality: 'reader' }), textbook(), { saveEvery: true });
  assert.deepEqual(a.state.rounds, b.state.rounds);
  assert.deepEqual(a.state.deal, b.state.deal);
});
