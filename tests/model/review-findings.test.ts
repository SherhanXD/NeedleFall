// Regression fixtures from the V2 read-only review (docs/kiro-evidence.md K6). Kept permanently.
import { describe, expect, it } from 'vitest';
import { kitId, kitKey, makeKit } from '../../src/model/kitId';
import { buildExport } from '../../src/io/exportFile';
import { DEMO_KIT } from '../../src/model/data/demo';
import type { CardRecord } from '../../src/model/types';

describe('review finding 4: a control character must not merge two different question lists', () => {
  it('different labels split by \\u001f give different kit keys and IDs', () => {
    const a = [{ label: 'Ride\u001fWater?' }, { label: 'Pets?' }];
    const b = [{ label: 'Ride' }, { label: 'Water?\u001fPets?' }];
    expect(kitKey('F1', a)).not.toBe(kitKey('F1', b));
  });
});

describe('real 30-bit short-ID collision (fixture for E4)', () => {
  it('"Blanket 1157 requested?" and "Blanket 113772 requested?" share 5N9-N57 but have different kit keys', () => {
    const a = [{ label: 'Blanket 1157 requested?' }];
    const b = [{ label: 'Blanket 113772 requested?' }];
    expect(kitId('F1', a)).toBe('5N9-N57');
    expect(kitId('F1', b)).toBe('5N9-N57');
    expect(kitKey('F1', a)).not.toBe(kitKey('F1', b));
  });
});

describe('review finding 2: export keeps every candidate kit for an unresolved record', () => {
  it('both kits that share the short ID are in the file', () => {
    const impostor = { ...makeKit('Other center', [{ position: 1, label: 'Blanket requested?', short: 'Blanket' }], 'F1', 'custom'), kitId: DEMO_KIT.kitId };
    const rec: CardRecord = { cardId: 'U1', kitId: DEMO_KIT.kitId, kitKey: null, written: ['yes', 'yes', 'no', 'no'], holes: ['intact', 'intact', 'intact', 'intact'], acks: [], origin: 'custom' };
    const file = buildExport([DEMO_KIT, impostor], [rec], { rodMm: null, punchMm: 6.35, observed: {} });
    expect(file.kits.map((k) => k.kitKey).sort()).toEqual([DEMO_KIT.kitKey, impostor.kitKey].sort());
  });
});
