import test from 'node:test';
import assert from 'node:assert/strict';
import { EQUILIBRIA, DEFINITION } from '../src/games/equilibria.js';
import { PREVIEWS } from '../src/games/previews.js';
import S from '../src/strings/en.js';
import { start, playOut, makeRng } from './helpers.js';
import { decision } from '../src/app/engine.js';

const IDS = ['prisoners-dilemma', 'rubinstein-bargaining', 'ultimatum', 'chicken', 'dollar-auction', 'winners-curse', 'stag-hunt', 'commons', 'focal-points', 'hotelling', 'bridge-toll', 'oasis-auction', 'trade-dont-split', 'design-the-contract', 'penalty-kicks', 'centipede'];

async function finished(id, seat = 'typicalSeat', seed = 7) {
  const g = (await import(`../src/games/${id}/index.js`)).default;
  const rng = makeRng(seed);
  const rec = playOut(g, start(g, { difficulty: 'easy', seed }), (r) => g[seat](g.view(r.state, 'human'), rng));
  return { g, rec };
}

test('every game has an equilibrium note with what, yours and bench', async () => {
  assert.equal(Object.keys(EQUILIBRIA).length, IDS.length);
  for (const id of IDS) {
    const { rec } = await finished(id);
    const q = EQUILIBRIA[id](rec.state);
    for (const k of ['what', 'yours', 'bench']) assert.ok(typeof q[k] === 'string' && q[k].length > 5, `${id}.${k}`);
    assert.ok(!/undefined|NaN|null/.test(q.what + q.yours + q.bench), `${id}: ${q.yours}`);
  }
  assert.match(DEFINITION, /no player can do better by changing only their own move/);
});

test('games with several or mixed equilibria say so', async () => {
  for (const id of ['stag-hunt', 'chicken', 'focal-points', 'hotelling']) {
    const { rec } = await finished(id);
    assert.match(EQUILIBRIA[id](rec.state).what, /two|three|every pair|mixed|some have two/i, id);
  }
  const { rec } = await finished('chicken');
  assert.match(EQUILIBRIA.chicken(rec.state).what, /mixed/);
});

test('prisoner\'s dilemma: one-round defect, cooperation possible at 75%, counts defections', async () => {
  const { g } = await finished('prisoners-dilemma');
  let rec = start(g, { difficulty: 'easy', seed: 3 });
  rec = playOut(g, rec, () => 'C');
  const q = EQUILIBRIA['prisoners-dilemma'](rec.state);
  assert.match(q.what, /both defecting is the only Nash equilibrium/);
  assert.match(q.what, /75%/);
  assert.match(q.yours, /^You defected in 0 of \d+ rounds, so you stayed with cooperation/);
});

test('textbook seat play matches the equilibrium counts', async () => {
  const pd = await finished('prisoners-dilemma', 'textbookSeat');
  assert.match(EQUILIBRIA['prisoners-dilemma'](pd.rec.state).yours, /playing the one-round equilibrium every time/);
  const wc = await finished('winners-curse', 'textbookSeat');
  assert.match(EQUILIBRIA['winners-curse'](wc.rec.state).yours, /You offered 0 in all 8 deals/);
  const cm = await finished('commons', 'textbookSeat');
  const n = cm.rec.state.rounds.length;
  assert.match(EQUILIBRIA.commons(cm.rec.state).yours, new RegExp(`You took 20 in ${n} of ${n} seasons`));
  const da = await finished('dollar-auction', 'textbookSeat');
  assert.match(EQUILIBRIA['dollar-auction'](da.rec.state).yours, /never raised after being outbid/);
});

test('bargaining equilibrium names the textbook split for these costs', () => {
  const state = { opener: 'human', costs: { human: 0.1, ai: 0.2 }, rounds: [{ n: 1, proposer: 'human', keep: 60, accepted: true }] };
  const q = EQUILIBRIA['rubinstein-bargaining'](state);
  assert.match(q.what, /you open by keeping 57 and the AI accepts at once/);
  assert.match(q.yours, /offer 1, with you getting 60 of 100/);
});

test('hotelling counts the middle in phase 1 and equilibrium prices in phase 2', () => {
  const rounds = [1, 2, 3, 4, 5].map((n) => ({ n, spot: { human: 5, ai: 5 }, price: null }));
  rounds.push({ n: 6, spot: { human: 3, ai: 6 }, price: { human: 3, ai: 3 } });
  rounds.push({ n: 7, spot: { human: 0, ai: 3 }, price: { human: 1, ai: 1 } });
  const q = EQUILIBRIA.hotelling({ rounds });
  assert.match(q.yours, /spot 5, in 5 of 5 rounds/);
  assert.match(q.yours, /in 1 of the 1 round where one existed/);
});

test('score comparison line: more, fewer, about the same', () => {
  const f = S.debrief.eqCompare;
  assert.equal(f('always defecting', '9', '14', 5), 'The textbook equilibrium play here, always defecting, would have scored about 9 against this same opponent. You scored 14, 5 more.');
  assert.match(f('x', '20', '12.5', -7.5), /You scored 12.5, 7.5 fewer\.$/);
  assert.match(f('x', '10', '10.2', 0.2), /about the same\.$/);
});

test('equilibrium never appears on the confirm sheet', async () => {
  for (const id of IDS) {
    const { g } = await finished(id);
    let rec = start(g, { difficulty: 'easy', seed: 11 });
    const d = decision(g, rec);
    if (d.who !== 'human') continue;
    const rng = makeRng(1);
    const v = g.typicalSeat(g.view(rec.state, 'human'), rng);
    const pv = PREVIEWS[id](rec.state, v);
    assert.ok(!/equilibri/i.test(JSON.stringify(pv)), id);
  }
});

test('a low equilibrium score gets a reason when this opponent does not play its part', async () => {
  const { eqLow } = await import('../src/app/engine.js');
  const bm = { best: 40, worst: 0, seats: { textbook: 0 } };
  assert.equal(eqLow(0, bm, true), true);
  assert.equal(eqLow(38, bm, true), false, 'close to the best: no reason');
  assert.equal(eqLow(0, bm, false), false, 'no rating: no reason');
  assert.equal(eqLow(0, bm, true, 'textbook'), false, 'Easy textbook opponent: no reason');
  const f = S.debrief.eqCompare;
  const bq = EQUILIBRIA['rubinstein-bargaining']({ opener: 'ai', costs: { human: 0.1, ai: 0.2 }, rounds: [] });
  assert.equal(f(bq.bench, '0', '0', 0, bq.low), "The textbook equilibrium play here, the equilibrium split, would have scored about 0 against this same opponent, because it turns down the textbook offer, so the equilibrium isn't the best reply to it. You scored 0, about the same.");
  assert.match(f('taking 20 every season', '5', '12', 7, S.debrief.eqLowWhy), /because it doesn't play its own equilibrium part, so the equilibrium isn't the best reply to it\. You scored 12, 7 more\.$/);
  assert.doesNotMatch(f('x', '10', '10', 0, ''), /because/);
});

test('bargaining on Normal: the hardliner makes the equilibrium split score low', async () => {
  const g = (await import('../src/games/rubinstein-bargaining/index.js')).default;
  const { benchmarks, eqLow } = await import('../src/app/engine.js');
  let low = 0;
  for (const seed of [1, 2, 3, 4, 5]) {
    const rec = start(g, { difficulty: 'normal', seed });
    const bm = benchmarks(g, rec, 20);
    if (eqLow(bm.seats.textbook, bm, true)) low++;
  }
  assert.ok(low >= 1, 'at least one Normal bargaining deal flags the low equilibrium score');
});

test('bargaining debrief explains the textbook split in plain words, from this game', async () => {
  const c = await import('../src/games/rubinstein-bargaining/content.js');
  const { keepTable } = await import('../src/games/rubinstein-bargaining/rules.js');
  const st = { opener: 'human', costs: { human: 0.25, ai: 0.1 } };
  const t = c.textbookSplitHtml(st, keepTable(0.25, 0.1)).replace(/<[^>]+>/g, '');
  assert.ok(t.includes('you open by keeping 26'), t);
  assert.ok(t.includes('less than half'), t);
  assert.ok(t.includes('without it you would get about 31'), t);
  assert.ok(t.includes('costs you about 5'), t);
  assert.ok(!t.includes('keeps 26'), 'no "you keeps" slip');
});
