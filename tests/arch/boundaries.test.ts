// Architecture tests (design §17.4). Reads source text; no runtime imports needed.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(__dirname, '..', '..');
function files(dir: string, ext = /\.(ts|tsx)$/): string[] {
  const out: string[] = [];
  for (const name of readdirSync(join(root, dir))) {
    const p = join(dir, name);
    if (statSync(join(root, p)).isDirectory()) out.push(...files(p, ext));
    else if (ext.test(name)) out.push(p);
  }
  return out;
}
const src = (p: string) => readFileSync(join(root, p), 'utf8');
const imports = (p: string) => [...src(p).matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);

describe('module boundaries', () => {
  it('physical/ and written/ import only model/types', () => {
    for (const f of [...files('src/physical'), ...files('src/written')]) {
      for (const i of imports(f)) expect(i, `${f} imports ${i}`).toMatch(/(^|\/)model\/types$/);
    }
  });

  it('physical/ never reads written answers or measured geometry', () => {
    for (const f of files('src/physical')) {
      expect(src(f)).not.toMatch(/\.written\b/);
      expect(src(f)).not.toMatch(/measuredNotchMm/);
    }
  });

  it('written/ never reads hole states', () => {
    for (const f of files('src/written')) expect(src(f)).not.toMatch(/\.holes\b/);
  });

  it('fit/ and geometry are unreachable from physical/, written/ and compare/', () => {
    for (const f of [...files('src/physical'), ...files('src/written'), ...files('src/compare')]) {
      for (const i of imports(f)) expect(i, `${f} imports ${i}`).not.toMatch(/fit\/|geometry|format/);
    }
  });

  it('compare/ consumes outputs only: it imports no predicate from physical/', () => {
    for (const f of files('src/compare')) for (const i of imports(f)) expect(i).not.toMatch(/physical\//);
  });

  it('tests/ideal never imports geometry or fit code', () => {
    for (const f of files('tests/ideal')) {
      for (const i of imports(f)) expect(i, `${f} imports ${i}`).not.toMatch(/fit\/|geometry|format|calibration/);
    }
  });

  it('pure modules do not import React', () => {
    for (const d of ['src/model', 'src/physical', 'src/written', 'src/compare', 'src/fit', 'src/kit', 'src/reentry', 'src/io']) {
      for (const f of files(d)) for (const i of imports(f)) expect(i, `${f}`).not.toMatch(/^react/);
    }
  });
});

describe('no hardcoded results in presentation code (R8.7)', () => {
  const demoIds = /['"`>\s](Q2H|C5N|F3K|E6Q|P7G)['"`<\s]/;
  const counts = /\b\d+ of \d+ cards\b|\b4 of 30\b|['"`]2 set aside/;
  const ui = [...files('src/ui'), ...files('src/print')];
  it('src/ui and src/print contain no opening IDs and no literal result counts', () => {
    for (const f of ui) {
      expect(src(f), relative(root, f)).not.toMatch(demoIds);
      expect(src(f), relative(root, f)).not.toMatch(counts);
    }
  });

  it('src/ui contains no millimetre card-geometry literals (all geometry comes from geometry.ts)', () => {
    for (const f of files('src/ui')) expect(src(f), f).not.toMatch(/\b(127(\.0)?|76\.2|6\.35)\b/);
  });
});
