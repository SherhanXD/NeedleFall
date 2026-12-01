// Palette contrast (R19.7, design §4.1): computed from the hex values in tokens.css.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, '..', '..', 'src', 'styles', 'tokens.css'), 'utf8');
const token = (name: string) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token --${name} missing`);
  return m[1];
};
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(token(a)), lum(token(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('palette contrast', () => {
  const text: [string, string][] = [['ink', 'paper'], ['ink-soft', 'paper'], ['paper', 'table'], ['ink', 'rod'], ['warn-ink', 'paper']];
  for (const [fg, bg] of text) it(`text ${fg} on ${bg} ≥ 4.5:1`, () => expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5));
  it('graphic: rod on table ≥ 3:1', () => expect(ratio('rod', 'table')).toBeGreaterThanOrEqual(3));
});
