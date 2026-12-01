// Explicit fixtures (design §17.3), including cases where agreement is intentionally absent.
import { describe, expect, it } from 'vitest';
import { lift } from '../../src/physical/lift';
import { writtenSearch } from '../../src/written/search';
import { checkResult } from '../../src/compare/check';
import { triage } from '../../src/model/triage';
import { ABC_CARDS, DEMO_CARDS, DEMO_KIT, PRACTICE_CARDS, encoded } from '../../src/model/data/demo';
import { liftDetail } from '../../src/model/text';
import type { CardRecord, Position } from '../../src/model/types';

const run = (cards: readonly CardRecord[], rods: Position[]) => lift('t', DEMO_KIT.kitKey, DEMO_KIT.questions.length, cards, rods);
const check = (cards: readonly CardRecord[], rods: Position[]) => checkResult(run(cards, rods), writtenSearch(cards, rods));
const searched = triage(DEMO_CARDS).searched;

describe('A/B/C (R1)', () => {
  it('Ride alone releases A and B; Interpreter alone releases A and C; both release A', () => {
    expect(run(ABC_CARDS, [1]).released).toEqual(['A', 'B']);
    expect(run(ABC_CARDS, [2]).released).toEqual(['A', 'C']);
    expect(run(ABC_CARDS, [1, 2]).released).toEqual(['A']);
  });

  it('with both rods, B is held by the Interpreter rod and C by the Ride rod', () => {
    expect(run(ABC_CARDS, [1, 2]).held).toEqual([{ cardId: 'B', heldBy: [2] }, { cardId: 'C', heldBy: [1] }]);
  });

  it('the accessible text is exactly the approved sentence', () => {
    expect(liftDetail(DEMO_KIT, run(ABC_CARDS, [1, 2]), ABC_CARDS.map((c) => c.cardId)))
      .toBe('A was released. B was held by the Interpreter rod. C was held by the Ride rod.');
  });
});

describe('demo deck counts (design §10.2)', () => {
  const cases: [Position[], number][] = [
    [[1, 2], 4], [[1], 11], [[2], 9], [[3], 10], [[4], 6],
    [[1, 3], 4], [[1, 4], 2], [[2, 3], 4], [[2, 4], 1], [[3, 4], 0],
  ];
  for (const [rods, n] of cases) {
    it(`rods ${rods.join('+')} release ${n} of 30`, () => {
      const r = run(searched, rods);
      expect(r.searchedCount).toBe(30);
      expect(r.released).toHaveLength(n);
      expect(check(searched, rods).agree).toBe(true);
    });
  }

  it('opening query releases Q2H, C5N, F3K, E6Q; held groups 7 / 5 / 14', () => {
    const r = run(searched, [1, 2]);
    expect(r.released).toEqual(['Q2H', 'C5N', 'F3K', 'E6Q']);
    const count = (k: string) => r.held.filter((h) => h.heldBy.join(',') === k).length;
    expect([count('2'), count('1'), count('1,2')]).toEqual([7, 5, 14]);
  });

  it('Interpreter + Charging returns exactly P7G', () => {
    expect(run(searched, [2, 4]).released).toEqual(['P7G']);
  });
});

describe('disagreement fixtures (agreement intentionally absent)', () => {
  it('missing notch: written Yes, hole intact → missed', () => {
    const c = { ...encoded('MN1', 'R', 'custom'), holes: ['intact', 'intact', 'intact', 'intact'] } as CardRecord;
    expect(check([c], [1]).discrepancies).toEqual([{ cardId: 'MN1', kind: 'missed', positions: [1] }]);
  });

  it('extra notch: written No, hole open → extra', () => {
    const c = { ...encoded('EX1', '', 'custom'), holes: ['open', 'intact', 'intact', 'intact'] } as CardRecord;
    expect(check([c], [1]).discrepancies).toEqual([{ cardId: 'EX1', kind: 'extra', positions: [1] }]);
  });

  it('Unknown at a selected position (forced past triage) → unknown-selected, and the intact hole holds it', () => {
    const c = { ...encoded('UK1', 'R', 'custom'), written: ['yes', 'unknown', 'no', 'no'], holes: ['open', 'intact', 'intact', 'intact'] } as CardRecord;
    const rep = check([c], [1, 2]);
    expect(rep.discrepancies).toEqual([{ cardId: 'UK1', kind: 'unknown-selected', positions: [2] }]);
    expect(run([c], [1, 2]).held).toEqual([{ cardId: 'UK1', heldBy: [2] }]);
    expect(triage([c]).searched).toHaveLength(0);
  });

  it('Unclear hole: triage sets it aside; forced into the deck, the rod holds it (unclear is never open)', () => {
    const c = { ...encoded('UC1', 'R', 'custom'), holes: ['unclear', 'intact', 'intact', 'intact'] } as CardRecord;
    expect(triage([c]).setAside[0].reasons).toEqual([{ kind: 'unclear-hole', position: 1 }]);
    expect(run([c], [1]).held).toEqual([{ cardId: 'UC1', heldBy: [1] }]);
    expect(check([c], [1]).discrepancies.map((d) => d.kind)).toEqual(['missed']);
  });

  it('practice deck: PC4 is held by the Ride rod and reported as missed', () => {
    const t = triage(PRACTICE_CARDS).searched;
    const r = run(t, [1]);
    expect(r.released).toEqual(['PA2', 'PE6']);
    expect(r.held.map((h) => h.cardId)).toEqual(['PB3', 'PC4', 'PD5']);
    expect(check(t, [1]).discrepancies).toEqual([{ cardId: 'PC4', kind: 'missed', positions: [1] }]);
  });
});
