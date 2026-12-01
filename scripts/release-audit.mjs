// Release audit: list what goes into the public repository (honouring .gitignore's top-level folders),
// confirm required files, and scan text files for private machine data or credentials.
// Writes release/repo-files.txt. Usage: node scripts/release-audit.mjs
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { homedir, userInfo } from 'node:os';

const root = process.cwd();
const IGNORE = new Set(['node_modules', 'dist', 'test-results', 'playwright-report', 'release', '.git']);
const files = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    const rel = relative(root, p).split(sep).join('/');
    if (IGNORE.has(rel.split('/')[0])) continue;
    statSync(p).isDirectory() ? walk(p) : files.push(rel);
  }
})(root);
files.sort();
mkdirSync(join(root, 'release'), { recursive: true });
writeFileSync(join(root, 'release', 'repo-files.txt'), files.join('\n') + '\n');

const REQUIRED = ['LICENSE', 'package.json', 'package-lock.json', 'README.md', '.gitignore',
  '.kiro/specs/needlefall/requirements.md', '.kiro/specs/needlefall/design.md', '.kiro/specs/needlefall/tasks.md',
  '.kiro/steering/needlefall.md', '.kiro/hooks/model-tests.json', 'scripts/hook-run.mjs'];
const missing = REQUIRED.filter((r) => !files.includes(r));

const user = userInfo().username;
const home = homedir();
const patterns = [
  { name: 'username', re: new RegExp(user.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
  { name: 'home folder', re: new RegExp(home.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\\/g, '[\\\\/]+'), 'i') },
  { name: 'session id', re: /sess_[0-9a-f]{8}/ },
  { name: 'credential', re: /(api[_-]?key|secret|password|token)\s*[:=]\s*['"][^'"]{6,}/i },
];
const hits = [];
for (const f of files) {
  if (!/\.(md|txt|json|ts|tsx|mjs|js|css|html|yml|yaml)$/i.test(f) && !['LICENSE', '.gitignore'].includes(f)) continue;
  const text = readFileSync(join(root, f), 'utf8');
  for (const p of patterns) if (p.re.test(text)) hits.push(`${f}: ${p.name}`);
}
const bytes = files.reduce((s, f) => s + statSync(join(root, f)).size, 0);
console.log(`repository files: ${files.length} (${(bytes / 1048576).toFixed(1)} MB) → release/repo-files.txt`);
console.log(`required files: ${REQUIRED.length - missing.length}/${REQUIRED.length} present${missing.length ? `; missing: ${missing.join(', ')}` : ''}`);
console.log(`private-data / credential hits: ${hits.length}`);
for (const h of hits) console.log(`  ${h}`);
process.exit(missing.length ? 1 : 0);
