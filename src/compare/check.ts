// Check result (R10.3–R10.5, design §12.3). Compares the OUTPUTS of the ideal sort and the written search.
// It never re-evaluates a card.

import type { CheckReport, Discrepancy, LiftResult, Position } from '../model/types';
import type { WrittenResult } from '../written/search';

export function checkResult(lifted: LiftResult, written: WrittenResult): CheckReport {
  const released = new Set(lifted.released);
  const discrepancies: Discrepancy[] = [];
  const order = [...lifted.released, ...lifted.held.map((h) => h.cardId)];
  const heldBy = new Map(lifted.held.map((h) => [h.cardId, h.heldBy]));
  for (const id of order) {
    const yes = written.yesAll.has(id);
    const unknown = written.unknownAt.get(id);
    if (unknown) discrepancies.push({ cardId: id, kind: 'unknown-selected', positions: unknown });
    if (released.has(id) && !yes) discrepancies.push({ cardId: id, kind: 'extra', positions: [...lifted.rods].sort((a, b) => a - b) as Position[] });
    if (!released.has(id) && yes) discrepancies.push({ cardId: id, kind: 'missed', positions: heldBy.get(id) ?? [] });
  }
  return {
    agree: discrepancies.length === 0,
    physical: [...lifted.released],
    written: order.filter((id) => written.yesAll.has(id)),
    discrepancies,
  };
}
