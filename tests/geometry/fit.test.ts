// G4 thresholds and G5 binding fixture (design §7, §17.2). Geometry checks, kept apart from tests/ideal.
import { describe, expect, it } from 'vitest';
import { fitCheck } from '../../src/fit/fitCheck';
import { THRESHOLDS } from '../../src/fit/thresholds';
import { lift } from '../../src/physical/lift';
import { writtenSearch } from '../../src/written/search';
import { checkResult } from '../../src/compare/check';
import { DEMO_KIT } from '../../src/model/data/demo';
import type { CardRecord } from '../../src/model/types';

const note = (notes: ReturnType<typeof fitCheck>, scope: string) => notes.filter((n) => n.scope === scope);

describe('G4 fit thresholds are hypotheses until observed', () => {
  it('every threshold is labelled Hypothesis with no observed value', () => {
    for (const t of Object.values(THRESHOLDS)) {
      expect(t.label).toBe('Hypothesis');
      expect(t.observed).toBeNull();
    }
  });

  it('H1 hole clearance boundaries', () => {
    const hole = (rod: number) => note(fitCheck({ rodMm: rod, punchMm: 6.35 }), 'hole')[0];
    expect(hole(5.85).status).toBe('fits');
    expect(hole(6.0).status).toBe('possible-binding');
    expect(hole(6.35).status).toBe('rod-will-not-enter');
    expect(hole(5.0).basis).toEqual({ kind: 'hypothesis', id: 'H1' });
  });

  it('H2 notch clearance boundaries, including a notch narrower than the rod', () => {
    const n = (rod: number, notch: number) => note(fitCheck({ rodMm: rod, notchMm: notch }), 'notch')[0];
    expect(n(5.0, 5.5).status).toBe('fits');
    expect(n(5.0, 5.4).status).toBe('possible-binding');
    expect(n(5.0, 4.5).status).toBe('possible-binding');
    expect(n(5.0, 5.5).basis).toEqual({ kind: 'hypothesis', id: 'H2' });
  });

  it('H3 paper bridge above the hole', () => {
    expect(note(fitCheck({ rodMm: 4, punchMm: 6.35, edgeMm: 7 }), 'bridge')[0].status).toBe('fits');
    expect(note(fitCheck({ rodMm: 4, punchMm: 6.35, edgeMm: 5 }), 'bridge')[0].status).toBe('bridge-may-tear');
  });

  it('observed values replace hypotheses; template widths and the bench check are labelled as such (E2)', () => {
    const notes = fitCheck({ rodMm: 5, notchMm: 6.35, observed: { notchFreeMm: 6.0, go: true, noGo: true, date: '2026-12-01' } });
    expect(note(notes, 'hole')[0].basis).toEqual({ kind: 'observed', date: '2026-12-01' });
    expect(note(notes, 'notch')[0]).toMatchObject({ status: 'fits', basis: { kind: 'observed-template' } });
    expect(note(notes, 'bridge')[0]).toMatchObject({ status: 'fits', basis: { kind: 'bench' } });
    expect(note(notes, 'bridge')[0].detail).toMatch(/provisional; not a deck observation/);
    const measured = fitCheck({ rodMm: 5, notchMm: 5.5, observed: { notchFreeMm: 6.0, notchCutsMeasured: true, date: 'd' } });
    expect(note(measured, 'notch')[0]).toMatchObject({ status: 'possible-binding', basis: { kind: 'observed' } });
  });
});

describe('G5 binding fixture (R4.4)', () => {
  // Written Yes, hole open, but the measured notch (4.5 mm) is narrower than the rod (5.0 mm).
  const BND: CardRecord = {
    cardId: 'BND', kitId: DEMO_KIT.kitId, kitKey: DEMO_KIT.kitKey,
    written: ['yes', 'no', 'no', 'no'], holes: ['open', 'intact', 'intact', 'intact'],
    measuredNotchMm: [4.5, null, null, null], acks: [], origin: 'custom',
  };

  it('the written search expects a match', () => {
    expect(writtenSearch([BND], [1]).yesAll.has('BND')).toBe(true);
  });

  it('the ideal sort releases it, and the logic check agrees (geometry is not its business)', () => {
    const r = lift('t', DEMO_KIT.kitKey, 4, [BND], [1]);
    expect(r.released).toEqual(['BND']);
    expect(checkResult(r, writtenSearch([BND], [1])).agree).toBe(true);
  });

  it('the fit check flags possible binding at hole 1, as a hypothesis', () => {
    const notes = fitCheck({ rodMm: 5.0, punchMm: 6.35, notchMm: 6.35, measuredNotchMm: BND.measuredNotchMm });
    expect(notes).toContainEqual(expect.objectContaining({ scope: 'notch', position: 1, status: 'possible-binding', basis: { kind: 'hypothesis', id: 'H2' } }));
  });
});
