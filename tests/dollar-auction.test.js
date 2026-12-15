import test from 'node:test';
import assert from 'node:assert/strict';
import da from '../src/games/dollar-auction/index.js';
import { initialState, apply, validate, score } from '../src/games/dollar-auction/rules.js';
import { start, playOut } from './helpers.js';

const play = (first, moves) => {
  let s = initialState({ first });
  for (const m of moves) {
    const a = s.auctions[s.auctions.length - 1];
    s = apply(s, a.turn === 'human' ? { human: m } : { ai: m });
  }
  return s;
};

test('1. top bidder 60, runner-up 55: 40 and −55', () => {
  const s = play('human', [55, 60, 'pass']);
  assert.deepEqual(s.auctions[0].result.pay, [-55, 40]);
});

test('2. first passes, second bids 5, first passes: 95 and 0', () => {
  const s = play('human', ['pass', 5, 'pass']);
  assert.deepEqual(s.auctions[0].result.pay, [0, 95]);
});

test('3. both pass with no bid: 0 each', () => {
  const s = play('ai', ['pass', 'pass']);
  assert.equal(s.auctions[0].done, true);
  assert.deepEqual(s.auctions[0].result.pay, [0, 0]);
  assert.equal(s.auctions[0].result.winner, null);
});

test('4. a bid of 200 ends the auction immediately', () => {
  const s = play('human', [20, 200]);
  assert.equal(s.auctions[0].done, true);
  assert.deepEqual(s.auctions[0].result.pay, [-20, -100]);
  assert.equal(s.auctions.length, 2);
});

test('5. input validation', () => {
  const s = play('ai', [40]);
  assert.equal(validate(s, '7').message, 'Bids go up in steps of 5.');
  assert.equal(validate(s, '40').message, 'Bid more than 40.');
  assert.equal(validate(s, '205').message, 'Your budget is 200.');
  assert.equal(validate(s, 'abc').message, 'Enter a whole number.');
  assert.equal(validate(s, '').message, 'Enter a whole number.');
  assert.equal(validate(s, '7.5').message, 'Enter a whole number.');
  assert.deepEqual(validate(s, '45'), { ok: true, value: 45 });
  assert.deepEqual(validate(s, '200'), { ok: true, value: 200 });
  assert.deepEqual(validate(s, 'pass'), { ok: true, value: 'pass' });
});

test('6. Quitter never bids after its opening 5', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const rec = playOut(da, start(da, { personality: 'quitter', seed }), (r) => {
      const a = r.state.auctions.at(-1);
      return a.high + 5;
    });
    for (const a of rec.state.auctions) {
      const bids = a.events.filter((e) => e.who === 'ai' && e.type === 'bid');
      assert.ok(bids.length <= 1 && bids.every((e) => e.amount === 5 && a.events.indexOf(e) === 0 || e.amount === 5));
      if (bids.length) assert.equal(a.events.find((e) => e.who === 'ai' && e.type === 'bid').amount, 5);
    }
  }
});

test('7. Escalator against always-raise-by-5 ends at exactly 200', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const rec = playOut(da, start(da, { personality: 'escalator', seed }), (r) => r.state.auctions.at(-1).high + 5);
    for (const a of rec.state.auctions) assert.equal(a.high, 200);
  }
});

test('8. timer is 10 seconds and a timeout passes', () => {
  assert.equal(da.timerSeconds, 10);
  assert.equal(da.timeoutMove(), 'pass');
});

test('reload mid-game gives the same result for every personality', () => {
  for (const p of Object.keys(da.personalities)) {
    const fn = (r) => (r.state.auctions.at(-1).high >= 60 ? 'pass' : r.state.auctions.at(-1).high + 10);
    const a = playOut(da, start(da, { personality: p, seed: 4 }), fn);
    const b = playOut(da, start(da, { personality: p, seed: 4 }), fn, { saveEvery: true });
    assert.deepEqual(a.state, b.state, p);
    assert.equal(score(a.state).you + 0, da.score(b.state).you);
  }
});
