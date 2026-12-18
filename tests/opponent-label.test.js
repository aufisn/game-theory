import { test } from 'node:test';
import assert from 'node:assert/strict';

const S = (await import('../src/strings/en.js')).default;

test('opponent label uses plain words and the level, never the category code', () => {
  assert.equal(S.opponentLabel('named', 'normal'), 'fixed strategy, Normal level');
  assert.equal(S.opponentLabel('textbook', 'easy'), 'plays by the textbook, Easy level');
  assert.equal(S.opponentLabel('adaptive', 'hard'), 'reads your moves, Hard level');
  assert.equal(S.opponentLabel('textbook', 'none'), 'plays by the textbook');
  for (const c of ['textbook', 'human', 'named', 'adaptive', 'retired']) {
    for (const d of ['easy', 'normal', 'hard', 'none']) {
      const l = S.opponentLabel(c, d);
      assert.ok(l && !/\bNamed\b|Human-like/.test(l), l);
    }
  }
});

test('debrief and detail screens no longer show the category code', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['../src/app/play.js', '../src/app/main.js']) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.ok(!src.includes('S.category['), f);
  }
});

test('names that already say the kind show only the level', () => {
  assert.equal(S.opponentWithLabel({ category: 'textbook', name: 'Textbook' }, 'easy'), ' (Easy level)');
  assert.equal(S.opponentWithLabel({ category: 'adaptive', name: 'Adaptive' }, 'hard'), ' (Hard level)');
  assert.equal(S.opponentWithLabel({ category: 'named', name: 'Turn-taker' }, 'normal'), ' (fixed strategy, Normal level)');
  assert.equal(S.opponentWithLabel({ category: 'textbook', name: 'Greedy' }, 'easy'), ' (plays by the textbook, Easy level)');
  assert.equal(S.opponentWithLabel({ category: 'textbook', name: 'Seller' }, 'none'), ' (plays by the textbook)');
  assert.equal(S.opponentWithLabel({ category: 'textbook', name: 'Textbook' }, 'none'), '');
});
