// Difficulty ladder, rating and the "every decision counts" checks across all ten games.
import test from 'node:test';
import assert from 'node:assert/strict';
import { POOLS, personalityPool, benchmarks, rating, grade, ratingPoints, simulateOnce, randomSeat } from '../src/app/engine.js';
import { GAMES as games } from '../src/app/registry.js';
import { start } from './helpers.js';
import * as pd from '../src/games/prisoners-dilemma/ai.js';
import * as da from '../src/games/dollar-auction/ai.js';
import * as ul from '../src/games/ultimatum/ai.js';
import * as ch from '../src/games/chicken/ai.js';
import * as sh from '../src/games/stag-hunt/ai.js';
import wc from '../src/games/winners-curse/index.js';


test('each level has one fixed kind of opponent', () => {
  assert.deepEqual(POOLS, { easy: ['textbook'], normal: ['named'], hard: ['adaptive'] });
  for (const g of games) {
    if (g.noDifficulty) continue;
    const cat = (ids) => [...new Set(ids.map((id) => g.personalities[id].category))];
    assert.deepEqual(cat(personalityPool(g, 'easy')), ['textbook'], `${g.id} easy`);
    assert.deepEqual(cat(personalityPool(g, 'hard')), ['adaptive'], `${g.id} hard`);
    for (const d of ['easy', 'normal', 'hard']) {
      for (const id of personalityPool(g, d)) assert.notEqual(g.personalities[id].category, 'human', `${g.id} ${d} draws the random typical player`);
    }
  }
});

test('rating runs from the worst standard strategy (0%) to the best (100%), clamped', () => {
  const bm = { best: 40, worst: 10 };
  assert.equal(rating(40, bm), 100);
  assert.equal(rating(10, bm), 0);
  assert.equal(rating(25, bm), 50);
  assert.equal(rating(60, bm), 100);
  assert.equal(rating(-5, bm), 0);
  assert.equal(rating(5, { best: 5, worst: 5 }), 100);
  assert.equal(rating(4, { best: 5, worst: 5 }), 0);
  assert.equal(grade(95), 'excellent');
  assert.equal(grade(90), 'excellent');
  assert.equal(grade(70), 'good');
  assert.equal(grade(40), 'fair');
  assert.equal(grade(39), 'poor');
});

test('against every opponent, your choices move the score: best is clearly above worst', () => {
  for (const g of games) {
    const ids = g.noDifficulty ? Object.keys(g.personalities) : ['easy', 'normal', 'hard'].flatMap((d) => personalityPool(g, d));
    for (const p of new Set(ids)) {
      const rec = start(g, { seed: 4242, personality: p });
      const bm = benchmarks(g, rec, 60);
      assert.ok(bm.best >= bm.worst, `${g.id}/${p}`);
      assert.ok(bm.best - bm.worst > 0.15 * Math.max(1, Math.abs(bm.best), Math.abs(bm.worst)), `${g.id}/${p} spread ${bm.worst}..${bm.best}`);
      assert.ok(bm.best >= bm.seats.textbook && bm.best >= bm.seats.typical, `${g.id}/${p} best covers the standard seats`);
    }
  }
});

test('deterministic opponents give the same result for the same play, whatever the seed', () => {
  for (const g of games) {
    const seatId = (g.deterministicSeats || [])[0];
    const seat = seatId === 'textbook' ? g.textbookSeat : g.parSeats?.[seatId];
    for (const p of g.deterministicPersonalities || []) {
      const rec = start(g, { seed: 7, personality: p });
      const a = simulateOnce(g, rec.hidden, rec.options, p, seat, 1);
      const b = simulateOnce(g, rec.hidden, rec.options, p, seat, 99999);
      assert.deepEqual(a, b, `${g.id}/${p}`);
    }
  }
});

test('the coin-flip seat only makes legal moves', () => {
  for (const g of games) {
    const rec = start(g, { seed: 3, personality: Object.keys(g.personalities)[0] });
    simulateOnce(g, rec.hidden, rec.options, Object.keys(g.personalities)[0], randomSeat(g), 5);
  }
});

test("prisoner's dilemma adaptive: probes a pure cooperator in round 4, then punishes a pushover", () => {
  const v = (my, opp) => ({ round: opp.length + 1, my, opp });
  assert.equal(pd.adaptive(v(['C', 'C', 'C'], ['C', 'C', 'C'])), 'D');
  assert.equal(pd.classify(v(['C', 'C', 'C', 'D', 'C'], ['C', 'C', 'C', 'C', 'C'])), 'pushover');
  assert.equal(pd.classify(v(['C', 'C', 'C', 'D', 'C'], ['C', 'C', 'C', 'C', 'D'])), 'reciprocator');
  assert.equal(pd.adaptive(v(['D', 'D', 'D', 'D', 'D', 'D'], ['D', 'D', 'D', 'D', 'D', 'D'])), 'D');
});

test("dollar auction adaptive: fights to its budget once you've bid above the prize", () => {
  const past = [{ events: [{ who: 'opp', type: 'bid', amount: 105, highBefore: 100 }] }];
  assert.equal(da.adaptiveMode({ past }), 'fight');
  assert.equal(da.adaptive({ past, high: 150 }), 155);
  assert.equal(da.adaptive({ past: [], high: 95 }), 100);
  assert.equal(da.adaptive({ past: [], high: 100 }), 'pass');
});

test('ultimatum adaptive accepts 30 or more before you have proposed', () => {
  assert.equal(ul.ADAPTIVE_START, 30);
  assert.equal(ul.adaptiveThreshold({ history: [] }), null);
});

test('chicken and stag hunt adaptives react to your play, with no coin flips', () => {
  assert.equal(typeof ch.calledBluff, 'function');
  assert.equal(sh.adaptive({ round: 1, my: [], opp: [] }), sh.adaptive({ round: 1, my: [], opp: [] }));
});

test("winner's curse is rated on expected points, so the hidden values don't decide it", () => {
  const rec = start(wc, { seed: 11, personality: 'seller' });
  const state = { ...rec.state, rounds: [{ offer: 50 }, { offer: null }, { offer: 0 }] };
  assert.equal(ratingPoints(wc, state), Math.round(wc.expected(50) * 10) / 10);
  const bm = benchmarks(wc, rec, 20);
  assert.equal(bm.best, 0);
  assert.equal(bm.bestSeat, 'textbook');
});
