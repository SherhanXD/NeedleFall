// Fixed fictional data (design §10). Fictional Phoenix cooling center. Neutral logistics requests, anonymous IDs.

import { CARD_FORMAT } from '../geometry';
import { makeKit } from '../kitId';
import type { CardRecord, HoleState, Kit, Written } from '../types';

export const DEMO_KIT: Kit = makeKit(
  'Cooling center requests (fictional)',
  [
    { position: 1, label: 'Ride requested?', short: 'Ride', phrase: 'a ride' },
    { position: 2, label: 'Interpreter requested?', short: 'Interpreter', phrase: 'an interpreter' },
    { position: 3, label: 'Water refill requested?', short: 'Water', phrase: 'a water refill' },
    { position: 4, label: 'Device charging requested?', short: 'Charging', phrase: 'device charging' },
  ],
  CARD_FORMAT.version,
  'demo',
);

const LETTERS = ['R', 'I', 'W', 'D'] as const; // Ride, Interpreter, Water, Device charging

/** A complete, correctly encoded card: Yes → open notch, No → intact hole. */
export function encoded(cardId: string, yesFlags: string, origin: CardRecord['origin'], kit: Kit = DEMO_KIT): CardRecord {
  const written: Written[] = LETTERS.slice(0, kit.questions.length).map((l) => (yesFlags.includes(l) ? 'yes' : 'no'));
  const holes: HoleState[] = written.map((w) => (w === 'yes' ? 'open' : 'intact'));
  return { cardId, kitId: kit.kitId, kitKey: kit.kitKey, written, holes, acks: [], origin };
}

// Deck order as in design §10.2. Letters list the Yes answers.
const DEMO_ROWS: [string, string][] = [
  ['K4T', 'W'], ['M7R', 'RD'], ['Q2H', 'RIW'], ['V9C', ''], ['D3P', 'IW'],
  ['H6X', 'RW'], ['T8L', 'D'], ['C5N', 'RI'], ['X2F', 'W'], ['P7G', 'ID'],
  ['L4V', 'R'], ['N9Q', ''], ['F3K', 'RIW'], ['G6D', ''], ['R8M', 'IW'],
  ['W5J', 'RW'], ['J2T', 'D'], ['Y7C', 'W'], ['B4R', 'I'], ['U9H', 'RD'],
  ['Z3N', ''], ['E6Q', 'RI'], ['A8P', 'W'], ['Y4L', 'R'], ['H2W', ''],
  ['K9F', 'I'], ['M3D', 'D'], ['T6V', 'R'], ['Q8J', ''], ['C2G', ''],
];

const R4Y: CardRecord = {
  cardId: 'R4Y', kitId: DEMO_KIT.kitId, kitKey: DEMO_KIT.kitKey,
  written: ['yes', 'unknown', 'no', 'no'], holes: ['open', 'intact', 'intact', 'intact'], acks: [], origin: 'demo',
};
const N6U: CardRecord = {
  cardId: 'N6U', kitId: DEMO_KIT.kitId, kitKey: DEMO_KIT.kitKey,
  written: ['yes', 'no', 'no', 'no'], holes: ['unclear', 'intact', 'intact', 'intact'], acks: [], origin: 'demo',
};

/** All 32 demo cards. Triage places R4Y and N6U in the review tray; they sit among the others on purpose. */
export const DEMO_CARDS: readonly CardRecord[] = Object.freeze([
  ...DEMO_ROWS.slice(0, 12).map(([id, f]) => encoded(id, f, 'demo')),
  R4Y,
  ...DEMO_ROWS.slice(12, 24).map(([id, f]) => encoded(id, f, 'demo')),
  N6U,
  ...DEMO_ROWS.slice(24).map(([id, f]) => encoded(id, f, 'demo')),
]);

/** A/B/C example (R1): Ride = hole 1, Interpreter = hole 2. */
export const ABC_CARDS: readonly CardRecord[] = Object.freeze([
  encoded('A', 'RI', 'demo'),
  encoded('B', 'R', 'demo'),
  encoded('C', 'I', 'demo'),
]);

/** Practice "The missing notch" (R12): PC4 says Yes for Ride but hole 1 was never cut. */
export const PRACTICE_CARDS: readonly CardRecord[] = Object.freeze([
  encoded('PA2', 'R', 'practice'),
  encoded('PB3', '', 'practice'),
  { ...encoded('PC4', 'R', 'practice'), holes: ['intact', 'intact', 'intact', 'intact'] as HoleState[] },
  encoded('PD5', '', 'practice'),
  encoded('PE6', 'R', 'practice'),
]);
export const PRACTICE_TARGET_ID = 'PC4';

/** Re-entry sample card RC3 (R17.7): drawn on screen; transcribing it reveals "Hole 2 is closed. The written answer is Yes." */
export const SAMPLE_CARD: CardRecord = Object.freeze({
  cardId: 'RC3', kitId: DEMO_KIT.kitId, kitKey: DEMO_KIT.kitKey,
  written: ['yes', 'yes', 'no', 'yes'] as Written[],
  holes: ['open', 'intact', 'intact', 'open'] as HoleState[],
  acks: [], origin: 'sample',
}) as CardRecord;

export const DECK_DEFAULT_RODS = Object.freeze({ demo: [1, 2], abc: [1, 2], practice: [1] }) as Readonly<Record<'demo' | 'abc' | 'practice', readonly (1 | 2)[]>>;

export function deckCards(deckId: 'demo' | 'abc' | 'practice'): readonly CardRecord[] {
  return deckId === 'demo' ? DEMO_CARDS : deckId === 'abc' ? ABC_CARDS : PRACTICE_CARDS;
}
