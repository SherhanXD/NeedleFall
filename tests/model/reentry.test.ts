// Re-entry rules: the 9-case table (design §12.7), plus export shape (R18.6).
import { describe, expect, it } from 'vitest';
import { contradictionFor, contradictions, reviewNoteFor } from '../../src/reentry/rules';
import { buildExport } from '../../src/io/exportFile';
import { exportShapeErrors } from '../../src/io/exportSchema';
import { DEMO_CARDS, DEMO_KIT, SAMPLE_CARD } from '../../src/model/data/demo';
import { makeKit } from '../../src/model/kitId';
import type { CardRecord, HoleState, Written } from '../../src/model/types';

describe('contradiction rules (9 cases)', () => {
  const table: [Written, HoleState, string | null][] = [
    ['yes', 'open', null],
    ['yes', 'intact', 'Hole 3 is closed. The written answer is Yes.'],
    ['yes', 'unclear', 'Hole 3 is unclear. Check the card by hand.'],
    ['no', 'open', 'Hole 3 is open. The written answer is No.'],
    ['no', 'intact', null],
    ['no', 'unclear', 'Hole 3 is unclear. Check the card by hand.'],
    ['unknown', 'open', 'Hole 3 is open. The written answer is Unknown.'],
    ['unknown', 'intact', null],
    ['unknown', 'unclear', 'Hole 3 is unclear. Check the card by hand.'],
  ];
  for (const [w, h, msg] of table) {
    it(`${w} + ${h}`, () => {
      expect(contradictionFor(3, w, h)?.message ?? null).toBe(msg);
    });
  }
  it('Unknown + intact is a review note, not a contradiction', () => {
    expect(reviewNoteFor(2, 'unknown', 'intact')!.message).toBe('Question 2 has no written answer. A closed hole cannot tell No from unanswered.');
  });
  it('the sample card RC3 yields exactly the hole-2 contradiction', () => {
    expect(contradictions(SAMPLE_CARD.written, SAMPLE_CARD.holes).map((c) => c.message)).toEqual(['Hole 2 is closed. The written answer is Yes.']);
  });
  it('unrecorded (null) values produce no contradiction yet', () => {
    expect(contradictions([null, 'yes'], ['intact', null])).toEqual([]);
  });
});

describe('export (one versioned format)', () => {
  const custom = makeKit('Shelter', [{ position: 1, label: 'Blanket requested?', short: 'Blanket' }, { position: 2, label: 'Cot requested?', short: 'Cot' }], 'F1', 'custom');
  const recs: CardRecord[] = [
    { cardId: 'K7Q', kitId: custom.kitId, kitKey: custom.kitKey, written: ['yes', 'unknown'], holes: ['intact', 'unclear'], acks: [{ position: 1, kind: 'yes-intact', at: '2026-12-01T10:00:00.000Z' }], origin: 'custom' },
    { cardId: 'D1', kitId: DEMO_KIT.kitId, kitKey: DEMO_KIT.kitKey, written: ['no', 'no', 'no', 'no'], holes: ['intact', 'intact', 'intact', 'intact'], acks: [], origin: 'custom' },
    { cardId: 'UR1', kitId: custom.kitId, kitKey: null, written: ['no', 'no'], holes: ['intact', 'intact'], acks: [], origin: 'custom' },
    ...DEMO_CARDS.slice(0, 3),
  ];
  const file = buildExport([DEMO_KIT, custom], recs, { rodMm: 5, punchMm: 6.35, observed: { go: true } }, new Date('2026-12-01T12:00:00Z'));

  it('passes the shape check with schemaVersion 1', () => {
    expect(exportShapeErrors(JSON.parse(JSON.stringify(file)))).toEqual([]);
    expect(file.schemaVersion).toBe(1);
  });
  it('keeps Unknown, Unclear, acknowledgements, the legend and the format version', () => {
    const r = file.records.find((x) => x.cardId === 'K7Q')!;
    expect(r.written).toEqual(['yes', 'unknown']);
    expect(r.holes).toEqual(['intact', 'unclear']);
    expect(r.acks).toHaveLength(1);
    const k = file.kits.find((x) => x.kitKey === custom.kitKey)!;
    expect(k.formatVersion).toBe('F1');
    expect(k.questions.map((q) => q.label)).toEqual(['Blanket requested?', 'Cot requested?']);
  });
  it('excludes demo cards, includes the demo kit legend only because a custom record uses it, and marks unresolved records', () => {
    expect(file.records.map((r) => r.cardId)).toEqual(['K7Q', 'D1', 'UR1']);
    expect(file.kits.map((k) => k.kitKey)).toContain(DEMO_KIT.kitKey);
    expect(file.records.find((r) => r.cardId === 'UR1')!.unresolved).toBe(true);
    const noDemoUse = buildExport([DEMO_KIT, custom], recs.filter((r) => r.cardId !== 'D1'), { rodMm: null, punchMm: 6.35, observed: {} });
    expect(noDemoUse.kits.map((k) => k.kitKey)).not.toContain(DEMO_KIT.kitKey);
  });
  it('the shape check rejects bad enum values with a useful message', () => {
    const bad = JSON.parse(JSON.stringify(file));
    bad.records[0].holes[1] = 'cut';
    expect(exportShapeErrors(bad)).toContain("Record K7Q: hole 2 has unknown value 'cut'.");
  });
});
