import test from 'node:test';
import assert from 'node:assert/strict';
import cm from '../src/games/commons/index.js';
import { initialState, apply, catchFrom, validate } from '../src/games/commons/rules.js';
import { start, playOut } from './helpers.js';
import * as engine from '../src/app/engine.js';

function run(you, ai, max = 12) {
  let s = initialState();
  const starts = [];
  while (!cm.isOver(s) && s.rounds.length < max) {
    s = apply(s, { human: 'none', ai: 'none' });
    starts.push(s.stock);
    s = apply(s, { human: you, ai });
  }
  return { s, starts };
}

test('1. both take 20: 20, 20, 20, remaining 3, collapse, 60 each', () => {
  const { s } = run(20, 20);
  assert.deepEqual(s.rounds.map((r) => r.pay[0]), [20, 20, 20]);
  assert.equal(s.rounds[2].remaining, 3);
  assert.equal(s.collapsed, true);
  assert.deepEqual([cm.score(s).you, cm.score(s).ai], [60, 60]);
});

test('2. both take 10: stock 100 every season, 120 each', () => {
  const { s, starts } = run(10, 10);
  assert.ok(starts.every((x) => x === 100));
  assert.deepEqual([cm.score(s).you, cm.score(s).ai], [120, 120]);
  assert.equal(s.collapsed, false);
});

test('3. you 20, AI 10: 97 and 48, collapse after season 5 (26 shared as 17 and 8)', () => {
  const { s } = run(20, 10);
  assert.equal(s.rounds.length, 5);
  assert.equal(s.rounds[4].stockStart, 26);
  assert.deepEqual(s.rounds[4].pay, [17, 8]);
  assert.equal(s.collapsed, true);
  assert.deepEqual([cm.score(s).you, cm.score(s).ai], [97, 48]);
});

test('4. stock 30 with takes 20 and 20 gives 15 each', () => assert.deepEqual(catchFrom(30, 20, 20), [15, 15]));

test('5. stock 4 with 20 and 20: 2 each, leaves 0, collapsed', () => {
  let s = initialState();
  s.stock = 4;
  s = apply(apply(s, { human: 'none', ai: 'none' }), { human: 20, ai: 20 });
  assert.deepEqual(s.rounds[0].pay, [2, 2]);
  assert.equal(s.rounds[0].remaining, 0);
  assert.equal(cm.isOver(s), true);
  assert.equal(s.collapsed, true);
});

test('6. inputs', () => {
  const s = apply(initialState(), { human: 'none', ai: 'none' });
  for (const bad of ['21', '-1', '10.5', '']) assert.equal(validate(s, bad).message, 'Enter a whole number from 0 to 20.');
  assert.deepEqual(validate(s, '0'), { ok: true, value: 0 });
  assert.deepEqual(validate(s, '20'), { ok: true, value: 20 });
});

test("7. the AI's take never depends on the human's take in the same season", () => {
  for (const p of Object.keys(cm.personalities)) {
    for (let seed = 1; seed <= 20; seed++) {
      let a = start(cm, { personality: p, seed });
      let b = start(cm, { personality: p, seed });
      for (let k = 0; k < 6 && !cm.isOver(a.state); k++) {
        // Same history, same messages; different takes this season.
        const { commitHuman } = engine;
        a = commitHuman(cm, a, 'none');
        b = commitHuman(cm, b, 'none');
        const a2 = commitHuman(cm, a, 0);
        const b2 = commitHuman(cm, b, 20);
        assert.equal(a2.state.rounds.at(-1).take.ai, b2.state.rounds.at(-1).take.ai, `${p} seed ${seed}`);
        a = a2;
        b = a2;
      }
    }
  }
});

test('reload during the take phase keeps both messages', () => {
  const rec = start(cm, { personality: 'sustainable', seed: 3 });
  const { commitHuman, decision } = engine;
  const r = commitHuman(cm, rec, 'five');
  const saved = JSON.parse(JSON.stringify(r));
  assert.deepEqual(saved.state.messages, { human: 'five', ai: 'ten' });
  assert.equal(decision(cm, saved).kind, 'take');
});

test('timeouts and full games for every personality', () => {
  const s = initialState();
  assert.equal(cm.timeoutMove(s), 'none');
  assert.equal(cm.timeoutMove(apply(s, { human: 'none', ai: 'none' })), 0);
  for (const p of Object.keys(cm.personalities)) {
    const fn = (r, d) => (d.kind === 'message' ? 'ten' : 12);
    const a = playOut(cm, start(cm, { personality: p, seed: 5 }), fn);
    const b = playOut(cm, start(cm, { personality: p, seed: 5 }), fn, { saveEvery: true });
    assert.deepEqual(a.state, b.state, p);
  }
});
