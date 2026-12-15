// The suspense reveal (01-app-wide.md 3.3): the toggle, tap to skip, and what each game shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/app/registry.js';
import { startGame, commitHuman } from '../src/app/engine.js';
import { animationsOn, revealPlan, revealHtml, introHtml, runTimeline, skipSignal, sleepWithSkip, TIMING, TOTAL_MS } from '../src/app/reveal.js';

test('animations follow the setting and reduce motion', () => {
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'system' }, false), true);
  assert.equal(animationsOn({}, false), true, 'Full is the default');
  assert.equal(animationsOn({ animations: 'off', reduceMotion: 'system' }, false), false);
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'system' }, true), false, 'the phone asks for reduced motion');
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'on' }, false), false, 'the app asks for reduced motion');
  assert.equal(animationsOn({ animations: 'off', reduceMotion: 'on' }, true), false);
});

test('the reveal runs about 1 to 1.5 seconds', () => {
  assert.ok(TOTAL_MS >= 1000 && TOTAL_MS <= 1500, String(TOTAL_MS));
});

test('the timeline runs every stage in order without a skip', async () => {
  const stages = [];
  const waits = [];
  const sleep = async (ms) => {
    waits.push(ms);
  };
  const skipped = await runTimeline((s) => stages.push(s), { sleep, signal: skipSignal() });
  assert.equal(skipped, false);
  assert.deepEqual(stages, ['think', 'flip', 'hold', 'done']);
  assert.deepEqual(waits, [TIMING.think, TIMING.flip, TIMING.hold]);
});

test('a tap skips straight to the end', async () => {
  const sig = skipSignal();
  const stages = [];
  const started = Date.now();
  const run = runTimeline((s) => stages.push(s), { sleep: sleepWithSkip, signal: sig, timing: { think: 5000, flip: 5000, hold: 5000 } });
  setTimeout(() => sig.skip(), 20);
  const skipped = await run;
  assert.equal(skipped, true);
  assert.ok(Date.now() - started < 1000, 'ended early');
  assert.deepEqual(stages, ['think', 'done'], 'no further stages after the skip');
});

test('a skip before the start shows the result at once', async () => {
  const sig = skipSignal();
  sig.skip();
  const stages = [];
  await runTimeline((s) => stages.push(s), { sleep: sleepWithSkip, signal: sig });
  assert.deepEqual(stages, ['done']);
});

/** A plain human move for any decision. */
function humanMove(d) {
  const inp = d.input || {};
  if (inp.options && inp.options.length) return inp.options[inp.options.length > 1 ? 1 : 0].value;
  if (inp.start !== undefined) return inp.start;
  return inp.min ?? 0;
}

for (const game of GAMES) {
  test(`${game.id}: reveal shows the AI's move only after you commit`, () => {
    let rec = startGame(game, { seed: 4242, difficulty: game.noDifficulty ? 'none' : 'hard', mode: 'win' });
    let shown = 0;
    for (let guard = 0; guard < 200 && !game.isOver(rec.state); guard++) {
      const d = game.currentDecision(rec.state);
      // Nothing to reveal while nothing has changed: the AI's next move is never shown early.
      assert.equal(revealPlan(game, rec.state, rec.state), null);
      const before = rec.state;
      rec = commitHuman(game, rec, humanMove(d));
      const plan = revealPlan(game, before, rec.state);
      if (!plan) continue;
      shown++;
      assert.equal(typeof plan.ai, 'string');
      assert.ok(plan.ai.length > 0);
      assert.ok(Array.isArray(plan.options));
      const html = revealHtml(plan);
      assert.ok(html.includes('data-stage="think"'));
      if (plan.gain) assert.equal(plan.gain.length, 2);
    }
    assert.ok(shown > 0, 'at least one reveal in a whole game');
  });
}

test('prisoner\'s dilemma reveal matches the round record', () => {
  const game = GAMES.find((g) => g.id === 'prisoners-dilemma');
  let rec = startGame(game, { seed: 7, difficulty: 'easy', mode: 'win' });
  const before = rec.state;
  rec = commitHuman(game, rec, 'C');
  const r = rec.state.rounds[0];
  const plan = revealPlan(game, before, rec.state);
  assert.equal(plan.you, 'Cooperate');
  assert.equal(plan.ai, r.ai.exec === 'C' ? 'Cooperate' : 'Defect');
  assert.deepEqual(plan.gain, r.pay[0] || r.pay[1] ? [r.pay[0], r.pay[1]] : null);
});

test('labels are escaped and the opening card shows the level only', () => {
  const html = revealHtml({ you: '<b>', ai: 'x&y', aiName: 'AI', options: ['<i>'], then: null, gain: [3, -1] });
  assert.ok(!html.includes('<b>') && html.includes('&lt;b&gt;') && html.includes('x&amp;y'));
  assert.ok(html.includes('rv-g pos') && html.includes('rv-g neg'));
  const intro = introHtml({ title: 'Your opponent', level: 'Hard', help: 'Reads your play.' });
  assert.ok(intro.includes('Hard') && intro.includes('Reads your play.'));
});
