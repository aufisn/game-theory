import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('app is named "The Game Theory" everywhere it shows', async () => {
  const S = (await import('../src/strings/en.js')).default;
  assert.equal(S.appName, 'The Game Theory');
  assert.equal(S.welcome.title, 'The Game Theory');
  const m = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url)));
  assert.equal(m.name, 'The Game Theory');
  assert.equal(m.short_name, 'The Game Theory');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<title>The Game Theory<\/title>/);
  assert.doesNotMatch(html, /Game Theory Trainer/);
});

test('logo: three light blue blocks and one orange block with a shadow that shows in dark mode', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const sym = html.match(/<symbol id="i-mark"[\s\S]*?<\/symbol>/)[0];
  assert.equal((sym.match(/class="mk-b"/g) || []).length, 3);
  assert.match(sym, /class="mk-hl"[^>]*filter="url\(#mk-shadow\)"/);
  assert.match(html, /<filter id="mk-shadow"/);
  assert.doesNotMatch(html, /style="display:none"/); // a hidden sprite would switch the shadow filter off
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /--logo-blue: #7db8ee/);
  assert.match(css, /--logo-orange: #f28a2e/);
  assert.equal((css.match(/--logo-shadow: #a0a6b2/g) || []).length, 2);
});

test('manifest icons have versioned names and exist', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const m = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url)));
  assert.equal(m.icons.length, 3);
  for (const i of m.icons) {
    assert.match(i.src, /-v\d+\.png$/);
    assert.ok(existsSync(new URL('../' + i.src, import.meta.url)), i.src);
  }
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(!/icon-192\.png/.test(html));
});
