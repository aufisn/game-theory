import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const sw = readFileSync('sw.js', 'utf8');
const assets = JSON.parse(sw.match(/const ASSETS = (\[[\s\S]*?\]);/)[1]);

test('the offline copy lists every app file, and every listed file exists', () => {
  for (const f of ['./', 'index.html', 'boot.js', 'styles.css', 'manifest.webmanifest', 'src/app/main.js']) assert.ok(assets.includes(f), f);
  for (const f of assets) if (f !== './') assert.ok(existsSync(f), `missing ${f}`);
});

test('the app loads nothing from another site', () => {
  for (const f of ['index.html', 'styles.css', 'boot.js']) {
    const t = readFileSync(f, 'utf8').replace(/http:\/\/www\.w3\.org[^"']*/g, '');
    assert.doesNotMatch(t, /(src|href)=["']https?:\/\//, f);
    assert.doesNotMatch(t, /@import\s+url\(["']?https?:/, f);
  }
});

test('the service worker falls back to the saved app for any page load and answers the status check', () => {
  assert.match(sw, /ignoreVary: true/);
  assert.match(sw, /req\.mode === 'navigate'/);
  assert.match(sw, /OFFLINE_STATUS/);
  assert.match(sw, /SKIP_WAITING/);
});
