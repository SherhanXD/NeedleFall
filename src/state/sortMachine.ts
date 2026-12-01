// Sort view state machine (R6, R7, R12, design §13.1). Pure reducer; timers live in the session provider.

import { DECK_DEFAULT_RODS, DEMO_KIT, PRACTICE_TARGET_ID, deckCards } from '../model/data/demo';
import { triage } from '../model/triage';
import { checkResult } from '../compare/check';
import { lift } from '../physical/lift';
import { writtenSearch } from '../written/search';
import { queryKey, type CheckReport, type DeckId, type Kit, type LiftResult, type Position, type Triage } from '../model/types';

export type Phase = 'ready' | 'lifting' | 'lifted' | 'stale';
export type LiftStep = 'rising' | 'paused' | 'settling';

export interface SortState {
  deckId: DeckId;
  rods: Position[];
  phase: Phase;
  liftStep: LiftStep | null;
  gen: number;
  result: LiftResult | null;
  check: CheckReport | null;
  pendingReplace: Position | null;
  prediction: 'fall' | 'stay' | null;
  inspectId: string | null;
}

export type SortEvent =
  | { type: 'LIFT' }
  | { type: 'STEP'; gen: number }
  | { type: 'TOGGLE_ROD'; position: Position }
  | { type: 'REPLACE_ROD'; slot: 0 | 1 }
  | { type: 'CANCEL_REPLACE' }
  | { type: 'CHECK' }
  | { type: 'INSPECT'; cardId: string }
  | { type: 'CLOSE_INSPECT' }
  | { type: 'PREDICT'; choice: 'fall' | 'stay' }
  | { type: 'RESET' }
  | { type: 'SET_DECK'; deckId: DeckId };

export const DECK_KIT: Kit = DEMO_KIT;

const triageCache = new Map<DeckId, Triage>();
export function deckTriage(deckId: DeckId): Triage {
  let t = triageCache.get(deckId);
  if (!t) { t = triage(deckCards(deckId)); triageCache.set(deckId, t); }
  return t;
}

export function initialSortState(deckId: DeckId = 'demo', gen = 0): SortState {
  return {
    deckId, rods: [...DECK_DEFAULT_RODS[deckId]] as Position[], phase: 'ready', liftStep: null, gen,
    result: null, check: null, pendingReplace: null, prediction: null, inspectId: null,
  };
}

export function currentQueryKey(s: SortState): string {
  return queryKey(s.deckId, DECK_KIT.kitKey, s.rods);
}

/** The result is shown only when it belongs to the current question and the lift has finished (R6.4). */
export function visibleResult(s: SortState): LiftResult | null {
  return s.phase === 'lifted' && s.result && s.result.queryKey === currentQueryKey(s) ? s.result : null;
}

export function needsPrediction(s: SortState): boolean {
  return s.deckId === 'practice' && s.prediction === null;
}

function afterRodChange(s: SortState, rods: Position[]): SortState {
  return {
    ...s, rods, pendingReplace: null,
    phase: s.phase === 'lifted' || s.phase === 'stale' ? 'stale' : 'ready',
    result: null, check: null, inspectId: null,
  };
}

export function sortReducer(s: SortState, e: SortEvent): SortState {
  const lifting = s.phase === 'lifting';
  switch (e.type) {
    case 'RESET':
      return initialSortState('demo', s.gen + 1);
    case 'LIFT': {
      if (lifting || s.rods.length === 0 || needsPrediction(s)) return s;
      const searched = deckTriage(s.deckId).searched;
      const result = lift(s.deckId, DECK_KIT.kitKey, DECK_KIT.questions.length, searched, s.rods);
      return { ...s, phase: 'lifting', liftStep: 'rising', gen: s.gen + 1, result, check: null, inspectId: null, pendingReplace: null };
    }
    case 'STEP': {
      if (!lifting || e.gen !== s.gen) return s;
      if (s.liftStep === 'rising') return { ...s, liftStep: 'paused' };
      if (s.liftStep === 'paused') return { ...s, liftStep: 'settling' };
      return { ...s, phase: 'lifted', liftStep: null };
    }
    case 'TOGGLE_ROD': {
      if (lifting) return s;
      const p = e.position;
      if (s.rods.includes(p)) return afterRodChange(s, s.rods.filter((r) => r !== p));
      if (s.rods.length < 2) return afterRodChange(s, [...s.rods, p]);
      return { ...s, pendingReplace: p };
    }
    case 'REPLACE_ROD': {
      if (lifting || s.pendingReplace == null) return s;
      const rods = [...s.rods];
      rods[e.slot] = s.pendingReplace;
      return afterRodChange(s, rods);
    }
    case 'CANCEL_REPLACE':
      return { ...s, pendingReplace: null };
    case 'CHECK': {
      const r = visibleResult(s);
      if (!r) return s;
      const searched = deckTriage(s.deckId).searched;
      return { ...s, check: checkResult(r, writtenSearch(searched, r.rods)) };
    }
    case 'INSPECT':
      return lifting ? s : { ...s, inspectId: e.cardId };
    case 'CLOSE_INSPECT':
      return { ...s, inspectId: null };
    case 'PREDICT':
      return s.deckId === 'practice' && s.phase === 'ready' ? { ...s, prediction: e.choice } : s;
    case 'SET_DECK':
      return lifting ? s : initialSortState(e.deckId, s.gen + 1);
  }
}

export { PRACTICE_TARGET_ID };
