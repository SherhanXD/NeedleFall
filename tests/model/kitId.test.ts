// K1–K5 (design §17.3): compatibility ID.
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { kitArb } from '../arbitraries';
import { kitId, kitKey, kitsWithId, makeKit } from '../../src/model/kitId';
import { DEMO_KIT } from '../../src/model/data/demo';
import type { Kit, Position } from '../../src/model/types';

const relabel = (k: Kit, f: (s: string, i: number) => string) => k.questions.map((q, i) => ({ ...q, label: f(q.label, i) }));

describe('kit compatibility ID', () => {
  it('has the printed XXX-XXX shape', () => {
    fc.assert(fc.property(kitArb, (k) => {
      expect(k.kitId).toMatch(/^[0-9A-HJKMNP-TV-Z]{3}-[0-9A-HJKMNP-TV-Z]{3}$/);
    }));
  });

  it('K1 title edits keep the ID; short names and phrases are excluded too', () => {
    fc.assert(fc.property(kitArb, fc.string(), (k, title) => {
      const k2 = makeKit(title, k.questions.map((q) => ({ ...q, short: q.short + 'x', phrase: 'p' })), k.formatVersion, 'custom');
      expect(k2.kitId).toBe(k.kitId);
      expect(k2.kitKey).toBe(k.kitKey);
    }));
  });

  it('K2 case and whitespace changes keep the ID', () => {
    fc.assert(fc.property(kitArb, (k) => {
      const qs = relabel(k, (s) => `  ${s.toUpperCase().replace(/ /g, '   ')} `);
      expect(kitId(k.formatVersion, qs)).toBe(k.kitId);
    }));
  });

  it('K3 reordering, adding or removing questions changes the key (and so the compatibility)', () => {
    fc.assert(fc.property(kitArb, (k) => {
      if (k.questions.length >= 2) {
        const swapped = [k.questions[1], k.questions[0], ...k.questions.slice(2)];
        expect(kitKey(k.formatVersion, swapped)).not.toBe(k.kitKey);
      }
      expect(kitKey(k.formatVersion, k.questions.slice(0, -1))).not.toBe(k.kitKey);
      expect(kitKey(k.formatVersion, [...k.questions, { position: 8 as Position, label: 'zz extra question', short: 'Z' }])).not.toBe(k.kitKey);
    }));
  });

  it('K3b a real wording change changes the key', () => {
    fc.assert(fc.property(kitArb, (k) => {
      expect(kitKey(k.formatVersion, relabel(k, (s, i) => (i === 0 ? s + ' now' : s)))).not.toBe(k.kitKey);
    }));
  });

  it('K4 a card format version change changes the ID', () => {
    expect(kitId('F2', DEMO_KIT.questions)).not.toBe(DEMO_KIT.kitId);
  });

  it('K5 the demo kit ID is stable', () => {
    expect(DEMO_KIT.kitId).toMatchSnapshot();
  });

  it('identical mappings built separately share an ID', () => {
    const again = makeKit('Another title', DEMO_KIT.questions.map((q) => ({ ...q })), 'F1', 'custom');
    expect(again.kitId).toBe(DEMO_KIT.kitId);
  });

  it('kitsWithId reports an ambiguity only for different kit keys under one short ID (E4)', () => {
    const fake: Kit = { ...makeKit('Other', [{ position: 1, label: 'Something else?', short: 'S' }], 'F1', 'custom'), kitId: DEMO_KIT.kitId };
    expect(kitsWithId([DEMO_KIT, { ...DEMO_KIT, title: 'copy' }], DEMO_KIT.kitId)).toHaveLength(1);
    expect(kitsWithId([DEMO_KIT, fake], DEMO_KIT.kitId)).toHaveLength(2);
  });
});
