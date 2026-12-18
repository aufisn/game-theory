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
