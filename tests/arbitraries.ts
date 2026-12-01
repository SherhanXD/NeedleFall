// Shared fast-check generators (design §17.1).
import fc from 'fast-check';
import { CARD_FORMAT } from '../src/model/geometry';
import { makeKit } from '../src/model/kitId';
import type { CardRecord, HoleState, Kit, Position, Question, Written } from '../src/model/types';

export const labelArb = fc
  .string({ minLength: 1, maxLength: 30 })
  .map((s) => s.replace(/[\u0000-\u001f]/g, 'x').trim())
  .filter((s) => s.length > 0);

/** 1–8 distinct (after normalization) question labels. */
export const kitArb: fc.Arbitrary<Kit> = fc
  .uniqueArray(labelArb, { minLength: 1, maxLength: 8, selector: (s) => s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase() })
  .map((labels) => {
    const questions: Question[] = labels.map((label, i) => ({ position: (i + 1) as Position, label, short: `Q${i + 1}` }));
    return makeKit('Generated kit', questions, CARD_FORMAT.version, 'custom');
  });

const writtenArb: fc.Arbitrary<Written> = fc.constantFrom('yes', 'no', 'unknown');
const holeArb: fc.Arbitrary<HoleState> = fc.constantFrom('open', 'intact', 'unclear');

/** A kit plus a deck of 0–40 cards with unique IDs. `encoding` decides how holes relate to written answers. */
export function deckArb(encoding: 'derived' | 'free') {
  return kitArb.chain((kit) => {
    const n = kit.questions.length;
    const answersArb = encoding === 'derived' ? fc.array(fc.constantFrom<Written>('yes', 'no'), { minLength: n, maxLength: n }) : fc.array(writtenArb, { minLength: n, maxLength: n });
    const cardArb = fc.record({
      written: answersArb,
      holes: fc.array(holeArb, { minLength: n, maxLength: n }),
    });
    return fc.tuple(fc.constant(kit), fc.array(cardArb, { maxLength: 40 })).map(([k, raw]) => {
      const cards: CardRecord[] = raw.map((r, i) => ({
        cardId: `C${i}`,
        kitId: k.kitId,
        kitKey: k.kitKey,
        written: r.written,
        holes: encoding === 'derived' ? r.written.map((w) => (w === 'yes' ? 'open' : 'intact')) : r.holes,
        acks: [],
        origin: 'custom',
      }));
      return { kit: k, cards };
    });
  });
}

/** 1 or 2 distinct rod positions within a kit of size n. */
export function rodsArb(n: number): fc.Arbitrary<Position[]> {
  const pos = fc.integer({ min: 1, max: n }).map((x) => x as Position);
  if (n === 1) return pos.map((p) => [p]);
  return fc.oneof(pos.map((p) => [p]), fc.uniqueArray(pos, { minLength: 2, maxLength: 2 }));
}
