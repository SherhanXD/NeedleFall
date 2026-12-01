// R1: the table explanation is generated from the data, for 0, 1, some and all released, with one or two rods.
import { describe, expect, it } from 'vitest';
import { liftExplanation } from '../../src/model/text';
import { DEMO_KIT, DEMO_CARDS } from '../../src/model/data/demo';
import { triage } from '../../src/model/triage';
import { lift } from '../../src/physical/lift';
import type { LiftResult, Position } from '../../src/model/types';

const searched = triage(DEMO_CARDS).searched;
const run = (rods: Position[]) => lift('demo', DEMO_KIT.kitKey, 4, searched, rods);
const fake = (released: string[], held: number): LiftResult => ({ queryKey: 'k', rods: [1], searchedCount: released.length + held, released, held: Array.from({ length: held }, (_, i) => ({ cardId: `h${i}`, heldBy: [1] as Position[] })) });

describe('liftExplanation', () => {
  it('before the opening lift names both holes and their questions', () => {
    expect(liftExplanation(DEMO_KIT, [1, 2], null)).toBe('Rods pass front to back through hole 1 (Ride) and hole 2 (Interpreter). A card falls only if it is cut open at both holes.');
  });
  it('after the opening lift says why 4 fell and 26 rose', () => {
    expect(liftExplanation(DEMO_KIT, [1, 2], run([1, 2]))).toBe('4 cards fell: cut open at both holes. 26 rose with the rods: a closed hole caught at least one rod.');
  });
  it('one rod, zero, one and all', () => {
    expect(liftExplanation(DEMO_KIT, [1], fake([], 3))).toBe('No card is cut open at that hole, so none fell. 3 rose with the rods: a closed hole caught the rod.');
    expect(liftExplanation(DEMO_KIT, [1], fake(['a'], 2))).toBe('1 card fell: cut open at that hole. 2 rose with the rods: a closed hole caught the rod.');
    expect(liftExplanation(DEMO_KIT, [1], fake(['a', 'b'], 0))).toBe('2 cards fell: cut open at that hole.');
    expect(liftExplanation(DEMO_KIT, [], null)).toBe('Insert a rod to begin.');
  });
});
