// Writes the list of app files into sw.js. Run with: node tools-assets.mjs
// (A maintenance helper only; the app itself has no build step.)
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = ['./', 'index.html', 'boot.js', 'styles.css', 'manifest.webmanifest', ...walk('icons'), ...walk('src')]
  .map((f) => f.replace(/\\/g, '/'))
  .sort();
const hash = createHash('sha256');
for (const f of files) if (f !== './') hash.update(f).update(readFileSync(f));
const build = hash.digest('hex').slice(0, 10);
const sw = readFileSync('sw.js', 'utf8').replace(/const BUILD = '[^']*';/, `const BUILD = '${build}';`);
const list = `const ASSETS = ${JSON.stringify(files, null, 2)};`;
writeFileSync('sw.js', sw.replace(/const ASSETS = \[[\s\S]*?\];/, list));
console.log(`${files.length} files listed, build ${build}`);
