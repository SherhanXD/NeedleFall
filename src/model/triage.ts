// Triage before sorting (R11.3, design §12.4). Any Unknown answer or Unclear hole sets the card aside.
// A definite discrepancy (Yes + intact, No + open) is NOT a triage reason (R11.6).

import type { CardRecord, Position, ReviewReason, Triage } from './types';

export function reviewReasons(card: CardRecord): ReviewReason[] {
  const reasons: ReviewReason[] = [];
  const n = Math.max(card.written.length, card.holes.length);
  for (let i = 0; i < n; i++) {
    const position = (i + 1) as Position;
    if (card.written[i] === 'unknown') reasons.push({ kind: 'unknown-answer', position });
    if (card.holes[i] === 'unclear') reasons.push({ kind: 'unclear-hole', position });
  }
  return reasons;
}

export function triage(cards: readonly CardRecord[]): Triage {
  const searched: CardRecord[] = [];
  const setAside: Triage['setAside'] = [];
  for (const card of cards) {
    const reasons = reviewReasons(card);
    if (reasons.length === 0) searched.push(card);
    else setAside.push({ card, reasons });
  }
  return { searched, setAside };
}

export function reasonText(r: ReviewReason): string {
  return r.kind === 'unknown-answer'
    ? `Question ${r.position} has no written answer.`
    : `Hole ${r.position} is unclear.`;
}
