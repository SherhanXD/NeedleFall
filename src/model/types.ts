// Shared data types. This is the only module that physical/ and written/ may import (design §9).

export type Position = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** What the volunteer wrote. Unknown covers blank, illegible and "don't know". Never treated as No. */
export type Written = 'yes' | 'no' | 'unknown';

/** What the hole physically looks like. Unclear is never treated as open. */
export type HoleState = 'open' | 'intact' | 'unclear';

export interface Question {
  position: Position;
  /** Full affirmative question, e.g. "Ride requested?" (≤ 44 chars). Part of the kit ID. */
  label: string;
  /** Rod name, e.g. "Ride" (≤ 12 chars). Not part of the kit ID. */
  short: string;
  /** Optional phrase for the question sentence, e.g. "a ride". Not part of the kit ID. */
  phrase?: string;
}

export interface Kit {
  /** Printed compatibility ID, "XXX-XXX". */
  kitId: string;
  /** Full normalized mapping + format version. Never printed. Distinguishes kits whose short IDs collide. */
  kitKey: string;
  formatVersion: string;
  title: string;
  questions: Question[];
  origin: 'demo' | 'custom';
}

export type ContradictionKind = 'yes-intact' | 'no-open' | 'unknown-open' | 'unclear';

export interface Acknowledgement {
  position: Position;
  kind: ContradictionKind;
  at: string;
}

export interface CardRecord {
  /** 1–6 chars [A-Z0-9-], uppercase. */
  cardId: string;
  kitId: string;
  /** Full kit key, or null when the short kit ID was ambiguous and the user could not tell (E4). */
  kitKey: string | null;
  /** index = position − 1 */
  written: Written[];
  /** index = position − 1. Observed cuts. Never derived from written answers. */
  holes: HoleState[];
  /** Optional measured notch width per hole (mm). Fixtures only in this release. */
  measuredNotchMm?: (number | null)[];
  acks: Acknowledgement[];
  origin: 'demo' | 'practice' | 'sample' | 'custom';
}

export type DeckId = 'demo' | 'abc' | 'practice';

export interface Deck {
  deckId: DeckId;
  kit: Kit;
  cards: CardRecord[];
}

export interface LiftResult {
  queryKey: string;
  rods: Position[];
  searchedCount: number;
  /** Card IDs in deck order. */
  released: string[];
  held: { cardId: string; heldBy: Position[] }[];
}

export type ReviewReason = { kind: 'unknown-answer' | 'unclear-hole'; position: Position };

export interface Triage {
  searched: CardRecord[];
  setAside: { card: CardRecord; reasons: ReviewReason[] }[];
}

export type CheckKind = 'extra' | 'missed' | 'unknown-selected';

export interface Discrepancy {
  cardId: string;
  kind: CheckKind;
  positions: Position[];
}

export interface CheckReport {
  agree: boolean;
  physical: string[];
  written: string[];
  discrepancies: Discrepancy[];
}

export interface ObservedCalibration {
  punchRingMm?: number | null;
  rodSlotMm?: number | null;
  notchFreeMm?: number | null;
  /** True only if the user measured their cut widths; otherwise ladder widths are template dimensions (E2). */
  notchCutsMeasured?: boolean;
  go?: boolean | null;
  /** Provisional bench check: the strip held a 5-card load (E2). */
  noGo?: boolean | null;
  stock?: string;
  rodDescription?: string;
  date?: string;
  observer?: string;
}

export function queryKey(deckId: string, kitKey: string, rods: Position[]): string {
  return `${deckId}|${kitKey}|${[...rods].sort((a, b) => a - b).join(',')}`;
}
