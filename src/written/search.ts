// Written-answer search (R10, design §12.2). Reads only written answers.
// Deliberately a different method from the ideal sort: inverted index per position, then set intersection.

import type { CardRecord, Position } from '../model/types';

export interface WrittenResult {
  yesAll: Set<string>;
  unknownAt: Map<string, Position[]>;
}

export function writtenSearch(searched: readonly CardRecord[], positions: readonly Position[]): WrittenResult {
  const yes = new Map<Position, Set<string>>(positions.map((p) => [p, new Set<string>()]));
  const unknownAt = new Map<string, Position[]>();
  for (const card of searched) {
    for (const p of positions) {
      const w = card.written[p - 1];
      if (w === 'yes') yes.get(p)!.add(card.cardId);
      else if (w === 'unknown') unknownAt.set(card.cardId, [...(unknownAt.get(card.cardId) ?? []), p]);
    }
  }
  const sets = [...yes.values()].sort((a, b) => a.size - b.size);
  const yesAll = sets.length === 0 ? new Set<string>() : new Set([...sets[0]].filter((id) => sets.every((s) => s.has(id))));
  return { yesAll, unknownAt };
}
