// Ideal sort (R2, design §12.1). Reads only rod positions and hole states.
// Assumes perfect paper. Geometry and fit are deliberately out of scope here (R2.7, R4.5).

import { queryKey, type CardRecord, type LiftResult, type Position } from '../model/types';

export function assertRods(rods: readonly Position[], questionCount: number): void {
  if (rods.length < 1 || rods.length > 2) throw new RangeError('A lift needs one or two rods.');
  if (new Set(rods).size !== rods.length) throw new RangeError('Rods must be in different holes.');
  for (const p of rods) if (!Number.isInteger(p) || p < 1 || p > questionCount) throw new RangeError(`Hole ${p} is not in this kit.`);
}

export function lift(deckId: string, kitKeyValue: string, questionCount: number, searched: readonly CardRecord[], rods: readonly Position[]): LiftResult {
  assertRods(rods, questionCount);
  const released: string[] = [];
  const held: LiftResult['held'] = [];
  for (const card of searched) {
    const heldBy = rods.filter((p) => card.holes[p - 1] !== 'open').sort((a, b) => a - b);
    if (heldBy.length === 0) released.push(card.cardId);
    else held.push({ cardId: card.cardId, heldBy });
  }
  return { queryKey: queryKey(deckId, kitKeyValue, [...rods]), rods: [...rods], searchedCount: searched.length, released, held };
}
