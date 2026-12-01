import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { deckArb } from '../arbitraries';
import { reasonText, triage } from '../../src/model/triage';
import { DEMO_CARDS, PRACTICE_CARDS, PRACTICE_TARGET_ID } from '../../src/model/data/demo';

describe('triage (R11.3)', () => {
  it('P6a partitions any deck; no searched card holds Unknown or Unclear', () => {
    fc.assert(fc.property(deckArb('free'), ({ cards }) => {
      const t = triage(cards);
      expect(t.searched.length + t.setAside.length).toBe(cards.length);
      const ids = new Set([...t.searched, ...t.setAside.map((s) => s.card)].map((c) => c.cardId));
      expect(ids.size).toBe(cards.length);
      for (const c of t.searched) {
        expect(c.written).not.toContain('unknown');
        expect(c.holes).not.toContain('unclear');
      }
      for (const s of t.setAside) expect(s.reasons.length).toBeGreaterThan(0);
    }));
  });

  it('keeps original order in the searched deck', () => {
    fc.assert(fc.property(deckArb('free'), ({ cards }) => {
      const order = cards.map((c) => c.cardId);
      const searched = triage(cards).searched.map((c) => c.cardId);
      expect(searched).toEqual(order.filter((id) => searched.includes(id)));
    }));
  });

  it('demo: 32 cards, 30 searched, R4Y and N6U set aside with visible reasons', () => {
    expect(DEMO_CARDS).toHaveLength(32);
    const t = triage(DEMO_CARDS);
    expect(t.searched).toHaveLength(30);
    expect(t.setAside.map((s) => s.card.cardId)).toEqual(['R4Y', 'N6U']);
    expect(t.setAside.map((s) => s.reasons.map(reasonText))).toEqual([
      ['Question 2 has no written answer.'],
      ['Hole 1 is unclear.'],
    ]);
  });

  it('demo searched cards are complete and correctly encoded with unique short IDs', () => {
    const t = triage(DEMO_CARDS);
    const ids = DEMO_CARDS.map((c) => c.cardId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of t.searched) {
      expect(c.cardId.length).toBeLessThanOrEqual(6);
      c.written.forEach((w, i) => expect(c.holes[i]).toBe(w === 'yes' ? 'open' : 'intact'));
    }
  });

  it('a definite discrepancy is not a triage reason: the missing-notch card stays in the practice deck', () => {
    expect(triage(PRACTICE_CARDS).searched.map((c) => c.cardId)).toContain(PRACTICE_TARGET_ID);
  });
});
