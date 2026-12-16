// The suspense reveal after you commit a move (01-app-wide.md, section 3.3).
// The move is already decided and saved before this runs; it only paces the display,
// so it can never show the AI's move early, and a reload mid-reveal simply skips it.

/**
 * Timeline in ms: the reel spins like a slot machine, rocks up and down over the
 * choices next to the AI's move, settles on it and locks in, then the result holds.
 */
export const TIMING = { think: 1500, flip: 250, hold: 550 };
export const TOTAL_MS = TIMING.think + TIMING.flip + TIMING.hold;

/** Animations play only when the setting is Full and neither the app nor the phone asks for reduced motion. */
export function animationsOn(settings, systemReduce = false) {
  const s = settings || {};
  if (s.animations === 'off') return false;
  if (s.reduceMotion === 'on') return false;
  if (s.reduceMotion !== 'off' && systemReduce) return false;
  return true;
}

/**
 * What to reveal after a commit: the game's own reveal(before, after) plus the
 * points each side gained, or null when nothing new about the AI is shown.
 */
export function revealPlan(game, before, after) {
  if (!game.reveal) return null;
  const p = game.reveal(before, after);
  if (!p || !p.ai) return null;
  const s0 = game.score(before);
  const s1 = game.score(after);
  const dy = Math.round((s1.you - s0.you) * 10) / 10;
  const da = Math.round((s1.ai - s0.ai) * 10) / 10;
  const gain = p.gain !== undefined ? p.gain : dy || da ? [dy, da] : null;
  return { you: p.you || null, ai: p.ai, aiName: p.aiName || 'AI', options: (p.options || []).filter(Boolean), then: p.then || null, gain };
}

/**
 * Run the timeline. sleep(ms, signal) waits or ends early when the signal is skipped.
 * Steps call stage(name) so the view can switch classes. Resolves true if skipped.
 */
export async function runTimeline(stage, { sleep, signal, timing = TIMING }) {
  const steps = [
    ['think', timing.think],
    ['flip', timing.flip],
    ['hold', timing.hold],
  ];
  for (const [name, ms] of steps) {
    if (signal.skipped) break;
    stage(name);
    await sleep(ms, signal);
  }
  stage('done');
  return !!signal.skipped;
}

/** A skip signal: skip() ends the current wait at once and every later one. */
export function skipSignal() {
  const sig = {
    skipped: false,
    waiters: new Set(),
    skip() {
      if (sig.skipped) return;
      sig.skipped = true;
      for (const w of sig.waiters) w();
      sig.waiters.clear();
    },
  };
  return sig;
}

/** The real sleep, ended early by a skip. */
export function sleepWithSkip(ms, signal) {
  if (signal.skipped || ms <= 0) return Promise.resolve();
  return new Promise((res) => {
    const done = () => {
      clearTimeout(t);
      signal.waiters.delete(done);
      res();
    };
    // An endless wait (Infinity) ends only on a tap or key.
    const t = Number.isFinite(ms) ? setTimeout(done, ms) : null;
    signal.waiters.add(done);
  });
}

const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
const tone = (n) => (n > 0 ? 'pos' : n < 0 ? 'neg' : 'zero');

/**
 * The reel: the options spin past in order, the AI's actual move sits at index land,
 * and two more rows follow it so the reel can overshoot onto the next choice and
 * rock back over the one before before it settles. The move is decided before the spin.
 */
export function reelItems(options, final, min = 14) {
  let opts = options.length ? [...options] : [final];
  if (!opts.includes(final)) opts = [...opts, final];
  const n = opts.length;
  const k = opts.indexOf(final);
  const items = [];
  let i = 0;
  // Cycle through the options in order until the reel is long enough and lands on the move.
  while (items.length < min || i % n !== (k + 1) % n) {
    items.push(opts[i % n]);
    i += 1;
  }
  const land = items.length - 1;
  items.push(opts[(k + 1) % n], opts[(k + 2) % n]);
  return { items, land };
}

/** The overlay's markup for a plan. The AI's card is a reel that lands on its move. */
export function revealHtml(plan, { youLabel = 'You', skipLabel = 'Tap to skip', deciding = 'is deciding', lockedIn = 'Locked in', timing = TIMING } = {}) {
  const { items, land } = reelItems(plan.options, plan.ai);
  const strip = items.map((o, i) => `<span class="rv-item${i === land ? ' final' : ''}">${escHtml(o)}</span>`).join('');
  const gain = plan.gain
    ? `<div class="rv-gain"><span class="rv-g ${tone(plan.gain[0])}">${escHtml(youLabel)} ${escHtml(signed(plan.gain[0]))}</span><span class="rv-g ${tone(plan.gain[1])}">${escHtml(plan.aiName)} ${escHtml(signed(plan.gain[1]))}</span></div>`
    : '';
  return `<div class="rv" data-stage="ready" style="--spin:${timing.think}ms;--land:${land}">
    <p class="rv-status" aria-hidden="true"><span class="s-think">${escHtml(`${plan.aiName} ${deciding}`)}<span class="rv-dots"><i></i><i></i><i></i></span></span><span class="s-lock">${escHtml(lockedIn)}</span></p>
    <div class="rv-cards${plan.you ? '' : ' solo'}">
      ${plan.you ? `<div class="rv-card you"><span class="rv-who">${escHtml(youLabel)}</span><span class="rv-move">${escHtml(plan.you)}</span></div>` : ''}
      <div class="rv-card ai"><span class="rv-who">${escHtml(plan.aiName)}</span>
        <div class="rv-slot" aria-hidden="true"><div class="rv-strip">${strip}</div></div>
        <span class="rv-face sr-only" aria-hidden="true">${escHtml(`${plan.aiName}: ${plan.ai}`)}</span>
      </div>
    </div>
    ${gain}
    ${plan.then ? `<p class="rv-then">${escHtml(plan.then)}</p>` : ''}
    <p class="rv-skip">${escHtml(skipLabel)}</p>
  </div>`;
}

/** The game-start card: who you face, by level only. The opponent's identity stays hidden. */
export function introHtml({ title, level, help, skipLabel = 'Tap to skip' }) {
  return `<div class="rv intro" data-stage="ready">
    <div class="rv-cards solo">
      <div class="rv-card ai"><span class="rv-who">${escHtml(title)}</span>
        <div class="rv-flip"><div class="rv-back"><span class="rv-mark" aria-hidden="true">?</span><span class="rv-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
        <div class="rv-face"><span class="rv-move">${escHtml(level)}</span><span class="rv-help">${escHtml(help)}</span></div></div>
      </div>
    </div>
    <p class="rv-skip">${escHtml(skipLabel)}</p>
  </div>`;
}

// The opening card stays up until the player taps, so there is time to read it (his ask, 16 Dec).
export const INTRO_TIMING = { think: 450, flip: 350, hold: Infinity };

/**
 * Best and worst case of the chosen move, by the player's own points, among the rows the sheet lists.
 * It compares outcomes of this one move only, never one move with another.
 */
export function caseMarks(rows) {
  const out = { rows: rows.map(() => null), same: false, byLater: false };
  const rank = (key) => {
    const vals = rows.map((r) => (r && Number.isFinite(r[key]) ? r[key] : null));
    const nums = vals.filter((v) => v !== null);
    if (nums.length < 2) return null;
    const hi = Math.max(...nums);
    const lo = Math.min(...nums);
    if (hi === lo) return 'same';
    return vals.map((v) => (v === hi ? 'best' : v === lo ? 'worst' : null));
  };
  const now = rank('you');
  if (now === null) return out;
  if (now !== 'same') {
    out.rows = now;
    return out;
  }
  out.same = true;
  // Same points now, but what's left for later differs (the commons' fish stock): rank by that.
  const later = rank('later');
  if (Array.isArray(later)) {
    out.rows = later;
    out.byLater = true;
  }
  return out;
}

/** Confirm step (01-app-wide 3.4): on unless the player switched it off. */
export function confirmOn(settings) {
  return !(settings && settings.confirmMoves === 'off');
}

const num = (n) => {
  const r = Math.round(n * 100) / 100;
  return r > 0 ? `+${r}` : r < 0 ? `−${Math.abs(r)}` : '0';
};

/**
 * The confirm sheet: what the chosen move could lead to against each AI response.
 * It lists outcomes only, never which move is better, so it can't stand in for a hint.
 */
const headline = (lead, x) => {
  const [a, b = ''] = String(lead).split('{x}');
  return `${escHtml(a)}<strong class="cf-pick">${escHtml(x)}</strong>${escHtml(b)}`;
};

/** The chosen option in words, from the preview: its own choice, or its title without "If you". */
export function choiceLabel(pv) {
  if (pv && pv.choice) return String(pv.choice);
  const t = String((pv && pv.title) || '').replace(/^if you\s+/i, '');
  return t ? t[0].toUpperCase() + t.slice(1) : '';
}

export function confirmHtml(pv, { lead = 'You have selected {x}, before committing…', kicker = 'Before you commit', youLabel = 'You', aiLabel = 'AI', back = 'Change', ok = 'Confirm', bestLabel = 'Best case', worstLabel = 'Worst case', sameLabel = 'Your points are the same whatever the AI does.', laterLabel = 'Your points this season are the same whatever the AI does, so the cases are marked by the stock left for next season.' } = {}) {
  if (!pv || !Array.isArray(pv.rows) || !pv.rows.length) return '';
  const marks = caseMarks(pv.rows);
  const rows = pv.rows
    .map((r, i) => {
      const m = marks.rows[i];
      const tag = m ? `<span class="cf-tag">${escHtml(m === 'best' ? bestLabel : worstLabel)}</span>` : '';
      const pay =
        r.you != null || r.ai != null
          ? `<span class="cf-pay">${r.you != null ? `<span class="cf-you">${escHtml(youLabel)} ${num(r.you)}</span>` : ''}${r.ai != null ? `<span>${escHtml(aiLabel)} ${num(r.ai)}</span>` : ''}</span>`
          : '';
      return `<li class="cf-row${m ? ` cf-${m}` : ''}"><span class="cf-when">${tag}${escHtml(r.when)}</span>${pay}${r.text ? `<span class="cf-text">${escHtml(r.text)}</span>` : ''}${r.after ? `<span class="cf-after">${escHtml(r.after)}</span>` : ''}</li>`;
    })
    .join('');
  return `<div class="cf" role="document">
    <h2 id="cf-title">${headline(lead, choiceLabel(pv) || pv.title || kicker)}</h2>
    <ul class="cf-rows">${rows}</ul>
    ${marks.same ? `<p class="cf-note">${escHtml(marks.byLater ? laterLabel : sameLabel)}</p>` : ''}
    ${pv.note ? `<p class="cf-note">${escHtml(pv.note)}</p>` : ''}
    <div class="cf-actions"><button type="button" class="btn" data-cf="back">${escHtml(back)}</button><button type="button" class="btn primary" data-cf="ok">${escHtml(ok)}</button></div>
  </div>`;
}
