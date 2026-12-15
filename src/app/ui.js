// DOM helpers: rendering, dialogs and the live region.
import { esc } from '../lib/util.js';

/** Inline icon from the sprite in index.html. Decorative: hidden from screen readers. */
export const icon = (name, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/** Announce text politely to screen readers. */
export function announce(text) {
  const el = document.getElementById('live');
  if (!el) return;
  el.textContent = '';
  // A short delay makes repeated identical messages announce again.
  setTimeout(() => {
    el.textContent = text;
  }, 30);
}

let openDialogs = 0;
export function dialogOpen() {
  return openDialogs > 0;
}

const dialogListeners = new Set();
export function onDialogChange(fn) {
  dialogListeners.add(fn);
  return () => dialogListeners.delete(fn);
}

/**
 * Show a modal dialog. buttons: [{ label, value, style }]. Resolves with the
 * chosen value, or null if dismissed with Escape. `body` is plain text unless
 * `html` is true.
 */
export function dialog({ title, body, html = false, buttons }) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dlg';
    d.innerHTML = `${title ? `<h2 class="dlg-title">${esc(title)}</h2>` : ''}<div class="dlg-body">${html ? body : `<p>${esc(body)}</p>`}</div><div class="dlg-actions">${buttons
      .map((b, i) => `<button type="button" class="btn ${b.style || ''}" data-i="${i}">${esc(b.label)}</button>`)
      .join('')}</div>`;
    document.body.appendChild(d);
    openDialogs++;
    dialogListeners.forEach((fn) => fn(true));
    const finish = (v) => {
      if (!d.isConnected) return;
      d.close();
      d.remove();
      openDialogs--;
      dialogListeners.forEach((fn) => fn(openDialogs > 0));
      resolve(v);
    };
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (b) finish(buttons[Number(b.dataset.i)].value);
    });
    d.addEventListener('cancel', (e) => {
      e.preventDefault();
      finish(null);
    });
    d.showModal();
    const primary = d.querySelector('.btn.primary') || d.querySelector('button');
    if (primary) primary.focus();
  });
}

/** Close every open dialog (used when another window takes control). */
export function closeAllDialogs() {
  $$('dialog.dlg').forEach((d) => d.dispatchEvent(new Event('cancel', { cancelable: true })));
}

export function setScreen(html, { focus = true } = {}) {
  const app = document.getElementById('app');
  app.innerHTML = html;
  window.scrollTo(0, 0);
  if (focus) {
    const h = app.querySelector('h1');
    if (h) {
      h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  }
}

/** Download text as a file. */
export function download(name, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function reduceMotion(settings) {
  if (settings && settings.reduceMotion === 'on') return true;
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function applyAppearance(settings) {
  const root = document.documentElement;
  const theme = (settings && settings.theme) || 'system';
  if (theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
  root.classList.toggle('reduce-motion', !!(settings && settings.reduceMotion === 'on'));
}
