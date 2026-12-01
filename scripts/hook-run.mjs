// Runner for the Kiro PostFileSave hook (.kiro/hooks/model-tests.json).
// Runs the deterministic model tests and records the environment and full output in
// test-results/hook-last-run.txt, outside the hook's matcher paths, so it cannot retrigger itself.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Kiro starts hooks with a lower-case drive letter (c:\...). Vitest 5 on Windows then fails every suite with
// "Cannot read properties of undefined (reading 'config')". Normalise to an upper-case drive letter.
const root = dirname(dirname(fileURLToPath(import.meta.url))).replace(/^([a-z]):/, (_, d) => `${d.toUpperCase()}:`);
let stdin = '';
if (!process.stdin.isTTY) {
  try { stdin = readFileSync(0, 'utf8'); } catch { stdin = ''; }
}
const started = new Date();
const win = process.platform === 'win32';
const r = spawnSync(win ? 'npm.cmd run test:model' : 'npm run test:model', {
  cwd: root, encoding: 'utf8', shell: true, env: { ...process.env, FORCE_COLOR: '0' }, timeout: 110_000,
});
const finished = new Date();
// Keep private machine data out of logs that may be shared: project path, home folder and session ID.
const redact = (s) => String(s ?? '')
  .split(root).join('<project>').split(root.toLowerCase()).join('<project>')
  .split(root.replace(/\\/g, '\\\\')).join('<project>').split(root.replace(/\\/g, '\\\\').replace(/^C/, 'c')).join('<project>')
  .split(root.replace(/\\/g, '/')).join('<project>')
  .replace(/[a-zA-Z]:[\\/]+[Uu]sers[\\/]+[^\\/"\n]+/g, '<user-home>')
  .replace(/sess_[0-9a-f-]{8,}/g, 'sess_<redacted>');
const out = [
  `trigger: Kiro hook PostFileSave (.kiro/hooks/model-tests.json)`,
  `started: ${started.toISOString()}  finished: ${finished.toISOString()}`,
  `node: ${process.version}`,
  `hook cwd: ${redact(process.cwd())}  run cwd: ${redact(root)}`,
  `stdin (hook event JSON, first 400 chars): ${redact(stdin.slice(0, 400).replace(/\s+/g, ' '))}`,
  `command: npm run test:model  exit: ${r.status}${r.error ? `  spawn error: ${r.error.message}` : ''}`,
  '--- stdout ---', redact(r.stdout), '--- stderr ---', redact(r.stderr),
].join('\n');
mkdirSync(join(root, 'test-results'), { recursive: true });
writeFileSync(join(root, 'test-results', 'hook-last-run.txt'), out);
process.stdout.write(r.stdout ?? '');
process.stderr.write(r.stderr ?? '');
process.exit(r.status ?? 1);
