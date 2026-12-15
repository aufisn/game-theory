// The suspense reveal after you commit a move (01-app-wide.md, section 3.3).
// The move is already decided and saved before this runs; it only paces the display,
// so it can never show the AI's move early, and a reload mid-reveal simply skips it.

/** Timeline in ms: the AI "deciding", the card turning over, then a pause on the result. */
export const TIMING = { think: 650, flip: 350, hold: 450 };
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
    const t = setTimeout(done, ms);
    signal.waiters.add(done);
  });
}

const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
const tone = (n) => (n > 0 ? 'pos' : n < 0 ? 'neg' : 'zero');

/** The AI card's back: the options roll past like a reel (listed twice so the loop is seamless). */
function reel(options) {
  const opts = options.length ? options : ['?'];
  const items = [...opts, ...opts].map((o) => `<span class="rv-opt">${escHtml(o)}</span>`).join('');
  return `<div class="rv-reel" aria-hidden="true"><div class="rv-cycle" style="--n:${opts.length}">${items}</div></div>`;
}

/** The overlay's markup for a plan. The AI's card back rolls through the options; its face holds the move. */
export function revealHtml(plan, { youLabel = 'You', skipLabel = 'Tap to skip', deciding = 'is deciding' } = {}) {
  const gain = plan.gain
    ? `<div class="rv-gain"><span class="rv-g ${tone(plan.gain[0])}">${escHtml(youLabel)} ${escHtml(signed(plan.gain[0]))}</span><span class="rv-g ${tone(plan.gain[1])}">${escHtml(plan.aiName)} ${escHtml(signed(plan.gain[1]))}</span></div>`
    : '';
  return `<div class="rv" data-stage="think">
    <div class="rv-cards${plan.you ? '' : ' solo'}">
      ${plan.you ? `<div class="rv-card you"><span class="rv-who">${escHtml(youLabel)}</span><span class="rv-move">${escHtml(plan.you)}</span></div>` : ''}
      <div class="rv-card ai"><span class="rv-who">${escHtml(plan.aiName)}</span>
        <div class="rv-flip"><div class="rv-back">${reel(plan.options)}<span class="rv-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
        <div class="rv-face" aria-hidden="true"><span class="rv-move">${escHtml(plan.ai)}</span></div></div>
      </div>
    </div>
    ${gain}
    ${plan.then ? `<p class="rv-then">${escHtml(plan.then)}</p>` : ''}
    <p class="rv-skip">${escHtml(skipLabel)}</p>
    <span class="sr-only">${escHtml(`${plan.aiName} ${deciding}`)}</span>
  </div>`;
}

/** The game-start card: who you face, by level only. The opponent's identity stays hidden. */
export function introHtml({ title, level, help, skipLabel = 'Tap to skip' }) {
  return `<div class="rv intro" data-stage="think">
    <div class="rv-cards solo">
      <div class="rv-card ai"><span class="rv-who">${escHtml(title)}</span>
        <div class="rv-flip"><div class="rv-back"><span class="rv-mark" aria-hidden="true">?</span><span class="rv-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
        <div class="rv-face"><span class="rv-move">${escHtml(level)}</span><span class="rv-help">${escHtml(help)}</span></div></div>
      </div>
    </div>
    <p class="rv-skip">${escHtml(skipLabel)}</p>
  </div>`;
}

export const INTRO_TIMING = { think: 450, flip: 350, hold: 900 };
