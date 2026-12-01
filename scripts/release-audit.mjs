// Release audit: list what goes into the public repository (tracked files plus any new file .gitignore does not
// exclude, as git reports them), confirm required files, and scan text files for private machine data or credentials.
// Writes release/repo-files.txt. Usage, from the repository root: node scripts/release-audit.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir, userInfo } from 'node:os';

const root = process.cwd();
// Ask git instead of walking the folder, so every .gitignore rule applies, including nested ones such as docs/media/.
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter((f) => f && existsSync(join(root, f)));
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
