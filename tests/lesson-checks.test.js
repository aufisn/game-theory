import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_ORDER, byId } from '../src/app/registry.js';

const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

test('every game has at least 10 lesson questions, each well formed with one right answer', () => {
  for (const id of GAME_ORDER) {
    const list = byId[id].lessonChecks;
    assert.ok(Array.isArray(list) && list.length >= 10, `${id} has ${list && list.length} questions`);
    for (const [i, c] of list.entries()) {
      const where = `${id} question ${i + 1}`;
      assert.equal(typeof c.q, 'string', where);
      assert.ok(c.q.trim().length > 10, where);
      assert.ok(Array.isArray(c.o) && c.o.length === 4, `${where} needs four options`);
      assert.ok(Number.isInteger(c.a) && c.a >= 0 && c.a < 4, `${where} needs exactly one right option`);
      assert.equal(new Set(c.o.map(norm)).size, 4, `${where} has two options worded the same`);
      assert.ok(c.e.split(/\s+/).length <= 60, `${where} explanation is over 60 words`);
    }
  }
});

test('no lesson question is worded the same as another, in any game', () => {
  const seen = new Map();
  for (const id of GAME_ORDER) {
    for (const [i, c] of byId[id].lessonChecks.entries()) {
      const k = norm(c.q);
      assert.ok(!seen.has(k), `${id} question ${i + 1} repeats ${seen.get(k)}`);
      seen.set(k, `${id} question ${i + 1}`);
    }
  }
});

test('lesson questions rotate: none repeats until the whole pool has been asked', async () => {
  const { pickLessonQ, lessonPool } = await import('../src/app/lessons.js');
  const pool = lessonPool(byId['ultimatum']);
  const past = [];
  const asked = [];
  for (let n = 0; n < pool.length; n++) {
    const q = pickLessonQ(pool, [...past].reverse(), 1000 + n);
    asked.push(q);
    past.push({ lessonQ: q });
  }
  assert.equal(new Set(asked).size, pool.length);
  const next = pickLessonQ(pool, [...past].reverse(), 77);
  assert.notEqual(next, asked[asked.length - 1], 'a new cycle does not start with the question just asked');
});
