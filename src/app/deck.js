// Home game deck: one game card at a time, swiped left and right, with dots and
// a strip of game names to jump (01-app-wide.md, "Home game deck").

/** How far a swipe must travel, in CSS pixels, to change card. */
export const SWIPE = 50;

export const wrapIndex = (i, n) => ((i % n) + n) % n;

/** Where the deck opens: the last card viewed, or the first game. */
/** Scroll position that centres a name: current scroll, the name's left edge seen from the
 *  strip's left edge, the name's width and the strip's width. Never below 0. */
export function stripScroll(scrollLeft, nameLeft, nameWidth, stripWidth) {
  return Math.max(0, Math.round(scrollLeft + nameLeft - (stripWidth - nameWidth) / 2));
}

export function startIndex(ids, saved) {
  const i = ids.indexOf(saved);
  return i >= 0 ? i : 0;
}

/** A swipe's step: left (negative dx) is the next card, right the previous one. */
export function swipeStep(dx) {
  if (dx <= -SWIPE) return 1;
  if (dx >= SWIPE) return -1;
  return 0;
}

/** The step for a key, or null for keys the deck ignores. */
export function keyTarget(key, i, n) {
  if (key === 'ArrowRight') return wrapIndex(i + 1, n);
  if (key === 'ArrowLeft') return wrapIndex(i - 1, n);
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}

/**
 * Wire up a rendered deck. cardHtml(i) returns the card for game i; label(i)
 * the "3 of 14" text; onChange(i) runs after every move; reduce() says whether
 * motion is reduced.
 */
let onResize = null;

export function attachDeck(root, { count, index, cardHtml, label, onChange, reduce }) {
  let i = index;
  const stage = root.querySelector('.deck-stage');
  const slot = root.querySelector('.deck-card');
  const under = root.querySelector('.deck-under');
  let underFor = null;
  const setUnder = (k) => {
    if (!under || k === underFor) return;
    underFor = k;
    under.innerHTML = k === null ? '' : cardHtml(k);
    under.querySelector('button')?.setAttribute('tabindex', '-1');
  };
  const counter = root.querySelector('.deck-count');
  const dots = [...root.querySelectorAll('.deck-dot')];
  const names = [...root.querySelectorAll('.deck-name')];
  const strip = root.querySelector('.deck-names');

  function mark() {
    dots.forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
    names.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    if (counter) counter.textContent = label(i);
    centreName(!first && !reduce());
    first = false;
  }

  // Scroll the name strip so the current game's name sits in the middle. Measured against the
  // strip itself, so it works whatever the strip's place on the page (it was off when unfolded).
  let first = true;
  function centreName(smooth) {
    const cur = names[i];
    if (!strip || !cur || !strip.clientWidth) return;
    const s = strip.getBoundingClientRect();
    const c = cur.getBoundingClientRect();
    const left = stripScroll(strip.scrollLeft, c.left - s.left, c.width, strip.clientWidth);
    strip.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
  }

  function show(next, dir = 0, focus = false, revealed = false) {
    const target = wrapIndex(next, count);
    if (target === i && !dir) return;
    i = target;
    slot.innerHTML = cardHtml(i);
    slot.style.transition = '';
    slot.style.transform = '';
    slot.style.opacity = '';
    setUnder(null);
    if (dir && !revealed && !reduce() && slot.animate) {
      slot.animate(
        [
          { transform: `translateX(${dir * 28}%)`, opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 },
        ],
        { duration: 220, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );
    }
    mark();
    if (focus) slot.querySelector('button')?.focus({ preventScroll: true });
    onChange(i);
  }

  // Swipe: the card follows the finger; a short swipe springs back.
  let start = null;
  let dx = 0;
  let dragging = false;
  let suppress = false;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY };
    dx = 0;
    dragging = false;
  });
  stage.addEventListener('pointermove', (e) => {
    if (!start) return;
    const mx = e.clientX - start.x;
    const my = e.clientY - start.y;
    if (!dragging) {
      if (Math.abs(mx) < 8 || Math.abs(mx) < Math.abs(my)) return;
      dragging = true;
      try { stage.setPointerCapture(e.pointerId); } catch {}
    }
    dx = mx;
    // Show the card the swipe will land on underneath: next for left, previous for right.
    if (dx) setUnder(wrapIndex(i + (dx < 0 ? 1 : -1), count));
    slot.style.transition = 'none';
    slot.style.transform = `translateX(${dx}px) rotate(${dx / 60}deg)`;
  });
  const end = () => {
    if (!start) return;
    start = null;
    if (!dragging) return;
    suppress = true;
    setTimeout(() => { suppress = false; }, 350);
    const step = swipeStep(dx);
    if (step && !reduce()) {
      // The card flies off the side it was pushed to, uncovering the next one.
      slot.style.transition = 'transform 200ms ease, opacity 200ms ease';
      slot.style.transform = `translateX(${dx < 0 ? -120 : 120}%) rotate(${dx < 0 ? -8 : 8}deg)`;
      slot.style.opacity = '0';
      setTimeout(() => show(i + step, step, false, true), 190);
    } else if (step) show(i + step, step, false, true);
    else {
      slot.style.transition = reduce() ? 'none' : 'transform 180ms ease';
      slot.style.transform = '';
      setTimeout(() => setUnder(null), 190);
    }
    dragging = false;
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  // A tap that ends a swipe never opens the game.
  stage.addEventListener('click', (e) => {
    if (suppress) {
      e.stopPropagation();
      e.preventDefault();
      suppress = false;
    }
  }, true);

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-deck-step], [data-deck-go]');
    if (!b) return;
    if (b.dataset.deckStep) show(i + Number(b.dataset.deckStep), Number(b.dataset.deckStep));
    else {
      const k = Number(b.dataset.deckGo);
      show(k, k > i ? 1 : k < i ? -1 : 0);
    }
  });
  root.addEventListener('keydown', (e) => {
    if (e.target.closest('.deck-names') && (e.key === 'Home' || e.key === 'End')) return;
    const k = keyTarget(e.key, i, count);
    if (k === null) return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : k > i ? 1 : -1;
    show(k, dir, true);
  });
  mark();
  // Again once the page has laid out, so the first view also shows the current name.
  requestAnimationFrame(() => centreName(false));
  // One resize handler at a time, since Home is drawn again after each game.
  if (onResize) window.removeEventListener('resize', onResize);
  onResize = () => centreName(false);
  window.addEventListener('resize', onResize);
}
