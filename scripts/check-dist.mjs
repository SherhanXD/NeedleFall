// Build check (R21.5, design §17.6): the production bundle references no external resources.
// Fails on any http(s) URL in dist/ except XML namespaces and React's error-decoder link text (not fetched).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ALLOW = [/^https?:\/\/www\.w3\.org\//, /^https:\/\/react\.dev\/errors\//, /^https?:\/\/reactjs\.org\/docs\/error-decoder/];
const dist = join(process.cwd(), 'dist');
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : files.push(p); } })(dist);

let bad = 0;
for (const f of files.filter((x) => /\.(html|js|css|json|svg)$/.test(x))) {
  const text = readFileSync(f, 'utf8');
  for (const m of text.matchAll(/https?:\/\/[^\s"'`)<>]+/g)) {
    if (ALLOW.some((r) => r.test(m[0]))) continue;
    bad++;
    console.log(`external URL in ${f.slice(dist.length + 1)}: ${m[0]}`);
  }
}
const fonts = files.filter((f) => /\.woff2?$/.test(f)).length;
console.log(`${files.length} files checked, ${fonts} bundled font files, ${bad} external URL(s).`);
process.exit(bad ? 1 : 0);
