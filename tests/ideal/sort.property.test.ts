// P1–P6 (design §17.1). Ideal-sort properties assume perfect paper.
// This folder must not import geometry or fit code (checked in tests/arch).
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { deckArb, rodsArb } from '../arbitraries';
import { lift } from '../../src/physical/lift';
import { writtenSearch } from '../../src/written/search';
import { checkResult } from '../../src/compare/check';
import type { CardRecord, Kit, Position } from '../../src/model/types';

const run = (kit: Kit, cards: CardRecord[], rods: Position[]) => lift('t', kit.kitKey, kit.questions.length, cards, rods);
const withRods = <T,>(a: fc.Arbitrary<{ kit: Kit; cards: CardRecord[] } & T>) =>
  a.chain((d) => rodsArb(d.kit.questions.length).map((rods) => ({ ...d, rods })));
const heldMap = (r: ReturnType<typeof run>) => new Map(r.held.map((h) => [h.cardId, h.heldBy.join(',')]));

describe('ideal sort properties', () => {
  it('P1 complete, correctly encoded decks: released set equals the written Yes-to-all set, and the check agrees', () => {
    fc.assert(fc.property(withRods(deckArb('derived')), ({ kit, cards, rods }) => {
      const r = run(kit, cards, rods);
      const w = writtenSearch(cards, rods);
      expect(new Set(r.released)).toEqual(w.yesAll);
      expect(checkResult(r, w).agree).toBe(true);
    }));
  });

  it('P2 shuffle invariance: permuting the deck keeps the released set and every heldBy', () => {
    fc.assert(fc.property(
      withRods(deckArb('free')).chain((d) => fc.shuffledSubarray(d.cards, { minLength: d.cards.length, maxLength: d.cards.length }).map((s) => ({ ...d, shuffled: s }))),
      ({ kit, cards, rods, shuffled }) => {
        const a = run(kit, cards, rods);
        const b = run(kit, shuffled, rods);
        expect(new Set(b.released)).toEqual(new Set(a.released));
        expect(heldMap(b)).toEqual(heldMap(a));
      },
    ));
  });

  it('P3 rod-order invariance: swapping two rods keeps membership and heldBy', () => {
    fc.assert(fc.property(withRods(deckArb('free')), ({ kit, cards, rods }) => {
      const a = run(kit, cards, rods);
      const b = run(kit, cards, [...rods].reverse());
      expect(new Set(b.released)).toEqual(new Set(a.released));
      expect(heldMap(b)).toEqual(heldMap(a));
      expect(b.queryKey).toBe(a.queryKey);
    }));
  });

  it('P4 a second rod never enlarges the released set: released(a, b) = released(a) ∩ released(b)', () => {
    fc.assert(fc.property(withRods(deckArb('free')).filter((d) => d.rods.length === 2), ({ kit, cards, rods }) => {
      const both = new Set(run(kit, cards, rods).released);
      const a = new Set(run(kit, cards, [rods[0]]).released);
      const b = new Set(run(kit, cards, [rods[1]]).released);
      expect(both).toEqual(new Set([...a].filter((id) => b.has(id))));
      for (const id of both) { expect(a.has(id)).toBe(true); expect(b.has(id)).toBe(true); }
    }));
  });

  it('P5 held cards name only rods whose hole is not open; released cards are open at every rod', () => {
    fc.assert(fc.property(withRods(deckArb('free')), ({ kit, cards, rods }) => {
      const r = run(kit, cards, rods);
      const byId = new Map(cards.map((c) => [c.cardId, c]));
      for (const id of r.released) for (const p of rods) expect(byId.get(id)!.holes[p - 1]).toBe('open');
      for (const h of r.held) {
        expect(h.heldBy.length).toBeGreaterThan(0);
        for (const p of h.heldBy) expect(byId.get(h.cardId)!.holes[p - 1]).not.toBe('open');
        for (const p of rods) if (!h.heldBy.includes(p)) expect(byId.get(h.cardId)!.holes[p - 1]).toBe('open');
      }
      expect(r.released.length + r.held.length).toBe(cards.length);
    }));
  });

  it('P6 with free hole states, discrepancies are exactly the two set differences plus the Unknown positions', () => {
    fc.assert(fc.property(withRods(deckArb('free')), ({ kit, cards, rods }) => {
      const r = run(kit, cards, rods);
      const w = writtenSearch(cards, rods);
      const rep = checkResult(r, w);
      const released = new Set(r.released);
      const extra = new Set([...released].filter((id) => !w.yesAll.has(id)));
      const missed = new Set([...w.yesAll].filter((id) => !released.has(id)));
      expect(new Set(rep.discrepancies.filter((d) => d.kind === 'extra').map((d) => d.cardId))).toEqual(extra);
      expect(new Set(rep.discrepancies.filter((d) => d.kind === 'missed').map((d) => d.cardId))).toEqual(missed);
      expect(new Set(rep.discrepancies.filter((d) => d.kind === 'unknown-selected').map((d) => d.cardId))).toEqual(new Set(w.unknownAt.keys()));
      expect(rep.agree).toBe(extra.size === 0 && missed.size === 0 && w.unknownAt.size === 0);
    }));
  });

  it('rejects zero rods, three rods, duplicate rods and rods outside the kit', () => {
    fc.assert(fc.property(deckArb('derived'), ({ kit, cards }) => {
      expect(() => run(kit, cards, [])).toThrow();
      expect(() => run(kit, cards, [1, 1] as Position[])).toThrow();
      expect(() => run(kit, cards, [1, 2, 3] as Position[])).toThrow();
      expect(() => run(kit, cards, [(kit.questions.length + 1) as Position])).toThrow();
    }));
  });
});
