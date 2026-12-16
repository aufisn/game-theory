import test from 'node:test';
import assert from 'node:assert/strict';
import { tileStats } from '../src/app/storage.js';
import { ART, artSvg } from '../src/games/art.js';
import { GAME_ORDER } from '../src/app/registry.js';
import S from '../src/strings/en.js';

const e = (o) => ({ gameId: 'ultimatum', status: 'completed', mode: 'win', difficulty: 'easy', rating: 50, endedAt: '2026-12-10T10:00:00Z', ...o });

test('home card stats: finished count, last date, best rating per level with coached kept apart', () => {
  const h = [
    e({ rating: 60 }),
    e({ rating: 82, endedAt: '2026-12-14T10:00:00Z' }),
    e({ difficulty: 'normal', mode: 'coach', rating: 91 }),
    e({ difficulty: 'normal', rating: 40 }),
    e({ difficulty: 'hard', mode: 'coach', rating: 70 }),
    e({ status: 'abandoned', rating: null, endedAt: '2026-12-20T10:00:00Z' }),
    e({ gameId: 'chicken', rating: 99 }),
  ];
  const t = tileStats(h, 'ultimatum');
  assert.equal(t.finished, 5);
  assert.equal(t.last, '2026-12-14T10:00:00Z');
  assert.deepEqual(t.levels.easy, { win: 82, coach: null });
  assert.deepEqual(t.levels.normal, { win: 40, coach: 91 });
  assert.deepEqual(t.levels.hard, { win: null, coach: 70 });
  assert.deepEqual(tileStats([], 'ultimatum'), { finished: 0, last: null, levels: {} });
});

test('every game has its own soft card drawing', () => {
  for (const id of GAME_ORDER) {
    const svg = artSvg(id);
    assert.match(svg, /^<svg class="tile-art" viewBox="0 0 200 200" aria-hidden="true"/, id);
    assert.ok(ART[id].length > 40, id);
  }
  assert.equal(new Set(GAME_ORDER.map((id) => ART[id])).size, GAME_ORDER.length, 'drawings differ');
  assert.equal(artSvg('nope'), '');
});

test('home card text', () => {
  assert.equal(S.home.finished(1, '14 Dec'), '1 game, last 14 Dec');
  assert.equal(S.home.finished(3, ''), '3 games');
  assert.equal(S.home.level.none, 'Best');
});

test('every game card has its own soft tint', async () => {
  const { HUE } = await import('../src/games/art.js');
  for (const id of GAME_ORDER) assert.ok(Number.isInteger(HUE[id]) && HUE[id] >= 0 && HUE[id] < 360, id);
  // Cards side by side on the unfolded screen get hues at least 30 degrees apart.
  for (let i = 0; i < GAME_ORDER.length; i += 2) {
    const d = Math.abs(HUE[GAME_ORDER[i]] - HUE[GAME_ORDER[i + 1]]);
    assert.ok(Math.min(d, 360 - d) >= 30, `${GAME_ORDER[i]} vs ${GAME_ORDER[i + 1]}`);
  }
});

test('the debrief calls the top of the rating scale the best standard strategy, not the best possible', async () => {
  const D = (await import('../src/strings/en.js')).default.debrief;
  assert.equal(D.best, 'Best standard strategy');
  assert.equal(D.ratingLine(100, 'Excellent'), 'Excellent: 100% of the best standard strategy');
  assert.ok(!JSON.stringify(Object.keys(D).map((k) => typeof D[k] === 'string' ? D[k] : '')).toLowerCase().includes('best possible'));
});
