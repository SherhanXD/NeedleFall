// S7/S8 logic: diagram follows the model; answer key equals design §10.2; matched pairs follow E1.
import { describe, expect, it } from 'vitest';
import { diagramLayout } from '../../src/ui/shared/AbcDiagram';
import { lift } from '../../src/physical/lift';
import { ABC_CARDS, DEMO_KIT } from '../../src/model/data/demo';
import { PAIR_METHOD_ORDER, answerKey, queryLabel, suggestedPairs } from '../../src/print/answerKey';
import type { Position } from '../../src/model/types';

describe('A/B/C diagram layout follows the model', () => {
  for (const rods of [[1], [2], [1, 2]] as Position[][]) {
    it(`rods ${rods.join('+')}: raised exactly when held`, () => {
      const r = lift('abc', DEMO_KIT.kitKey, 4, ABC_CARDS, rods);
      const held = new Set(r.held.map((h) => h.cardId));
      for (const d of diagramLayout(ABC_CARDS, r)) expect(d.raised).toBe(held.has(d.cardId));
    });
  }
  it('before lifting nothing is raised', () => {
    expect(diagramLayout(ABC_CARDS, null).every((d) => !d.raised)).toBe(true);
  });
});

describe('answer key (third person only)', () => {
  const key = answerKey();
  const byLabel = Object.fromEntries(key.rows.map((r) => [queryLabel(DEMO_KIT, r.positions), r.count]));
  it('covers all 10 queries with the design §10.2 counts', () => {
    expect(key.rows).toHaveLength(10);
    expect(byLabel).toEqual({
      Ride: 11, Interpreter: 9, Water: 10, Charging: 6,
      'Ride + Interpreter': 4, 'Ride + Water': 4, 'Ride + Charging': 2,
      'Interpreter + Water': 4, 'Interpreter + Charging': 1, 'Water + Charging': 0,
    });
    expect(key.searchedCount).toBe(30);
    expect(key.setAside).toEqual(['R4Y', 'N6U']);
  });

  it('suggested pairs share a condition count and use distinct queries', () => {
    const pairs = suggestedPairs(key.rows);
    expect(pairs.length).toBeGreaterThanOrEqual(4);
    const seen = new Set<string>();
    for (const [a, b] of pairs) {
      expect(a.conditions).toBe(b.conditions);
      for (const q of [a, b]) { const k = q.positions.join('+'); expect(seen.has(k)).toBe(false); seen.add(k); }
    }
  });

  it('method order alternates across the four pairs', () => {
    expect(PAIR_METHOD_ORDER.map((p) => p[0])).toEqual(['Rods', 'Table', 'Rods', 'Table']);
    for (const p of PAIR_METHOD_ORDER) expect(new Set(p).size).toBe(2);
  });
});
