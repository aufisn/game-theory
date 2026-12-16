// The suspense reveal (01-app-wide.md 3.3): the toggle, tap to skip, and what each game shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/app/registry.js';
import { startGame, commitHuman } from '../src/app/engine.js';
import { animationsOn, revealPlan, revealHtml, introHtml, runTimeline, skipSignal, sleepWithSkip, TIMING, TOTAL_MS, reelItems, confirmOn, confirmHtml } from '../src/app/reveal.js';

test('animations follow the setting and reduce motion', () => {
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'system' }, false), true);
  assert.equal(animationsOn({}, false), true, 'Full is the default');
  assert.equal(animationsOn({ animations: 'off', reduceMotion: 'system' }, false), false);
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'system' }, true), false, 'the phone asks for reduced motion');
  assert.equal(animationsOn({ animations: 'full', reduceMotion: 'on' }, false), false, 'the app asks for reduced motion');
  assert.equal(animationsOn({ animations: 'off', reduceMotion: 'on' }, true), false);
});

test('the reveal runs about 1 to 1.5 seconds', () => {
  assert.ok(TOTAL_MS >= 1500 && TOTAL_MS <= 2500, String(TOTAL_MS));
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
      assert.ok(html.includes('data-stage="ready"'));
      assert.ok(html.includes('class="rv-item final"'), "the reel lands on the AI move");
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

test('the reel is long enough to spin and lands on the AI move', () => {
  const items = reelItems(['Cooperate', 'Defect'], 'Defect');
  assert.ok(items.length >= 14);
  assert.equal(items[items.length - 1], 'Defect');
  assert.deepEqual(reelItems([], 'Pass').slice(-1), ['Pass']);
  const html = revealHtml({ you: 'Cooperate', ai: 'Defect', aiName: 'AI', options: ['Cooperate', 'Defect'], then: null, gain: [0, 5] }, { lockedIn: 'Locked in' });
  assert.ok(html.includes('Locked in'));
  assert.ok(/--land:\d+/.test(html));
});

test('confirm step is on by default and can be switched off', () => {
  assert.equal(confirmOn({}), true);
  assert.equal(confirmOn(undefined), true);
  assert.equal(confirmOn({ confirmMoves: 'on' }), true);
  assert.equal(confirmOn({ confirmMoves: 'off' }), false);
});

test('confirm sheet escapes text and signs numbers', () => {
  const html = confirmHtml({ title: 'If you <b>defect', rows: [{ when: 'AI cooperates', you: 5, ai: -1.5 }, { when: 'Later', text: 'x & y' }], note: 'n' });
  assert.ok(html.includes('&lt;b&gt;'));
  assert.ok(html.includes('+5'));
  assert.ok(html.includes('−1.5'));
  assert.ok(html.includes('x &amp; y'));
  assert.ok(html.includes('data-cf="ok"') && html.includes('data-cf="back"'));
  assert.equal(confirmHtml(null), '');
  assert.equal(confirmHtml({ title: 't', rows: [] }), '');
});

// Advice words that would turn the preview into a hint about which move is best.
const ADVICE = /\b(best|should|recommend|better|worse|optimal|safest|wise)\b/i;

for (const game of GAMES) {
  test(`${game.id}: preview lists outcomes of the chosen move, never advice`, () => {
    assert.equal(typeof game.preview, 'function');
    let rec = startGame(game, { seed: 99, difficulty: game.noDifficulty ? 'none' : 'easy', mode: 'win' });
    let previews = 0;
    for (let guard = 0; guard < 200 && !game.isOver(rec.state); guard++) {
      const d = game.currentDecision(rec.state);
      const mv = humanMove(d);
      const v = game.validate(rec.state, mv);
      assert.ok(v.ok);
      const pv = game.preview(rec.state, v.value);
      if (pv) {
        previews++;
        assert.equal(typeof pv.title, 'string');
        assert.ok(pv.rows.length >= 1);
        for (const r of pv.rows) {
          assert.equal(typeof r.when, 'string');
          assert.ok(r.text || Number.isFinite(r.you) || Number.isFinite(r.ai), 'each row has an outcome');
          if (r.you != null) assert.ok(Number.isFinite(r.you));
          if (r.ai != null) assert.ok(Number.isFinite(r.ai));
        }
        const all = [pv.title, pv.note || '', ...pv.rows.map((r) => `${r.when} ${r.text || ''} ${r.after || ''}`)].join(' ');
        assert.ok(!ADVICE.test(all), `no advice: ${all}`);
        assert.ok(confirmHtml(pv).includes('cf-row'));
      }
      // Previewing must not change the state.
      const snap = JSON.stringify(rec.state);
      game.preview(rec.state, v.value);
      assert.equal(JSON.stringify(rec.state), snap);
      rec = commitHuman(game, rec, mv);
    }
    assert.ok(previews > 0, 'at least one decision gets a preview');
  });
}

test('commons: no preview for the message step', () => {
  const game = GAMES.find((g) => g.id === 'commons');
  const rec = startGame(game, { seed: 5, difficulty: 'easy', mode: 'win' });
  const d = game.currentDecision(rec.state);
  if (d.kind === 'message' || /message/i.test(d.prompt || '')) {
    assert.equal(game.preview(rec.state, humanMove(d)), null);
  }
});

test('the reel moves onto the AI move from a different row', () => {
  for (const final of ['Cooperate', 'Defect']) {
    const items = reelItems(['Cooperate', 'Defect'], final);
    assert.notEqual(items[items.length - 2], final);
    assert.ok(items.length >= 14);
  }
  assert.deepEqual(reelItems(['Pass'], 'Pass').slice(-2), ['Pass', 'Pass'], 'a single option can repeat');
});
