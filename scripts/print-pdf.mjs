// Print-fit check (S18): render print routes to PDF with an installed headless Chromium (Edge or Chrome)
// and report page count and page size. Usage: node scripts/print-pdf.mjs [baseUrl] [doc ...]
// Requires a running server, e.g. `npx vite preview --port 4173`.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const CANDIDATES = [
  process.env.NF_BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/chromium', '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const browser = CANDIDATES.find((p) => existsSync(p));
if (!browser) { console.error('No Chromium browser found. Set NF_BROWSER.'); process.exit(2); }

const [base = 'http://localhost:4173/', ...docsArg] = process.argv.slice(2);
const DOCS = docsArg.length ? docsArg : ['first-test', 'calibration', 'cards', 'example', 'notching', 'sorting', 'review', 'records', 'answers', 'abc-trial', 'volunteer'];
const outDir = join(process.cwd(), 'test-results', 'print');
mkdirSync(outDir, { recursive: true });

let failed = 0;
for (const doc of DOCS) {
  const out = join(outDir, `${doc}.pdf`);
  const url = `${base}#/print/${doc}`;
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=4000', `--print-to-pdf=${out}`, url], { stdio: 'ignore', timeout: 60000 });
  const pdf = readFileSync(out).toString('latin1');
  const pages = (pdf.match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
  const boxes = [...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/g)].map((m) => `${Math.round(m[1])}x${Math.round(m[2])}`);
  const sizes = [...new Set(boxes)].join(',');
  const expectedSheets = Number((process.env[`NF_EXPECT_${doc.replace(/-/g, '_').toUpperCase()}`]) || 0);
  const ok = pages > 0 && (!expectedSheets || pages === expectedSheets);
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${doc.padEnd(12)} pages=${pages}${expectedSheets ? ` expected=${expectedSheets}` : ''} mediabox(pt)=${sizes}  ${out}`);
}
process.exit(failed ? 1 : 0);
