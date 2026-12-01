// Answer key and matched-pairs helper for the fresh-volunteer trial (R22.2, E1, design §11 item 8). Pure.
import { DEMO_CARDS, DEMO_KIT } from '../model/data/demo';
import { triage } from '../model/triage';
import { questionSentence } from '../model/text';
import { writtenSearch } from '../written/search';
import type { CardRecord, Kit, Position } from '../model/types';

export interface KeyRow {
  positions: Position[];
  conditions: number;
  question: string;
  ids: string[];
  count: number;
}

export function allQueries(kit: Kit): Position[][] {
  const n = kit.questions.length;
  const out: Position[][] = [];
  for (let a = 1; a <= n; a++) out.push([a as Position]);
  for (let a = 1; a <= n; a++) for (let b = a + 1; b <= n; b++) out.push([a as Position, b as Position]);
  return out;
}

export function answerKey(kit: Kit = DEMO_KIT, cards: readonly CardRecord[] = DEMO_CARDS): { rows: KeyRow[]; setAside: string[]; searchedCount: number } {
  const t = triage(cards);
  const order = t.searched.map((c) => c.cardId);
  const rows = allQueries(kit).map((positions) => {
    const yes = writtenSearch(t.searched, positions).yesAll;
    const ids = order.filter((id) => yes.has(id));
    return { positions, conditions: positions.length, question: questionSentence(kit, positions), ids, count: ids.length };
  });
  return { rows, setAside: t.setAside.map((s) => s.card.cardId), searchedCount: t.searched.length };
}

/** Within each condition count, sort by expected count and pair neighbours (closest counts). T makes the final choice. */
export function suggestedPairs(rows: readonly KeyRow[]): [KeyRow, KeyRow][] {
  const out: [KeyRow, KeyRow][] = [];
  for (const c of [...new Set(rows.map((r) => r.conditions))].sort()) {
    const g = rows.filter((r) => r.conditions === c).sort((a, b) => b.count - a.count);
    for (let i = 0; i + 1 < g.length; i += 2) out.push([g[i], g[i + 1]]);
  }
  return out;
}

/** Method order alternates across the four pairs so the second method never re-finds a just-found answer (E1). */
export const PAIR_METHOD_ORDER: readonly ['Rods' | 'Table', 'Rods' | 'Table'][] = [
  ['Rods', 'Table'], ['Table', 'Rods'], ['Rods', 'Table'], ['Table', 'Rods'],
];

export function queryLabel(kit: Kit, positions: readonly Position[]): string {
  return positions.map((p) => kit.questions[p - 1].short).join(' + ');
}
