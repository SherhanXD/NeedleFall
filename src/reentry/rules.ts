// Re-entry contradiction rules (R17.4, design §12.7). "Intact" is said as "closed" in this copy.
import type { ContradictionKind, HoleState, Position, Written } from '../model/types';

export interface Contradiction {
  position: Position;
  kind: ContradictionKind;
  message: string;
}

export interface ReviewNote {
  position: Position;
  message: string;
}

export function contradictionFor(position: Position, written: Written, hole: HoleState): Contradiction | null {
  if (hole === 'unclear') return { position, kind: 'unclear', message: `Hole ${position} is unclear. Check the card by hand.` };
  if (written === 'yes' && hole === 'intact') return { position, kind: 'yes-intact', message: `Hole ${position} is closed. The written answer is Yes.` };
  if (written === 'no' && hole === 'open') return { position, kind: 'no-open', message: `Hole ${position} is open. The written answer is No.` };
  if (written === 'unknown' && hole === 'open') return { position, kind: 'unknown-open', message: `Hole ${position} is open. The written answer is Unknown.` };
  return null;
}

export function reviewNoteFor(position: Position, written: Written, hole: HoleState): ReviewNote | null {
  if (written === 'unknown' && hole === 'intact') {
    return { position, message: `Question ${position} has no written answer. A closed hole cannot tell No from unanswered.` };
  }
  return null;
}

/** Contradictions for every position where both observations are recorded (null = not recorded). */
export function contradictions(written: readonly (Written | null)[], holes: readonly (HoleState | null)[]): Contradiction[] {
  const out: Contradiction[] = [];
  for (let i = 0; i < Math.max(written.length, holes.length); i++) {
    const w = written[i];
    const h = holes[i];
    if (h === 'unclear') { out.push(contradictionFor((i + 1) as Position, w ?? 'unknown', h)!); continue; }
    if (w == null || h == null) continue;
    const c = contradictionFor((i + 1) as Position, w, h);
    if (c) out.push(c);
  }
  return out;
}

export function reviewNotes(written: readonly (Written | null)[], holes: readonly (HoleState | null)[]): ReviewNote[] {
  const out: ReviewNote[] = [];
  for (let i = 0; i < Math.max(written.length, holes.length); i++) {
    const w = written[i];
    const h = holes[i];
    if (w == null || h == null) continue;
    const n = reviewNoteFor((i + 1) as Position, w, h);
    if (n) out.push(n);
  }
  return out;
}

export const CARD_ID_PATTERN = /^[A-Z0-9-]{1,6}$/;

export function normalizeCardId(raw: string): string {
  return raw.trim().toUpperCase();
}
