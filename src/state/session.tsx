// Session store (R18, C4, design §13.2). In memory for the open tab only. Nothing is sent or stored elsewhere.
import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';
import { CARD_FORMAT } from '../model/geometry';
import { DEMO_KIT } from '../model/data/demo';
import { makeKit } from '../model/kitId';
import type { CardRecord, Kit, ObservedCalibration, Question } from '../model/types';
import { initialSortState, sortReducer, type SortEvent, type SortState } from './sortMachine';

export interface KitDraft {
  title: string;
  questions: Question[];
}

export interface CalibrationState {
  rodMm: number | null;
  punchMm: number;
  observed: ObservedCalibration;
}

export interface SessionState {
  sort: SortState;
  /** Custom kits that were printed or used for re-entry, keyed by kitKey. */
  kits: Record<string, Kit>;
  draft: KitDraft;
  records: CardRecord[];
  calibration: CalibrationState;
  /** Last printed or used mapping, for the ID-change notice (review finding 3). Starts as the demo kit. */
  kitBaseline: { id: string; key: string };
  dirty: boolean;
}

export type SessionAction =
  | { type: 'SORT'; event: SortEvent }
  | { type: 'DRAFT'; draft: KitDraft }
  | { type: 'REGISTER_KIT'; kit: Kit }
  | { type: 'SAVE_RECORD'; record: CardRecord; replaceIndex: number | null }
  | { type: 'CALIBRATION'; calibration: CalibrationState }
  | { type: 'EXPORTED' };

export function initialDraft(): KitDraft {
  return { title: DEMO_KIT.title.replace(' (fictional)', ' (copy)'), questions: DEMO_KIT.questions.map((q) => ({ ...q })) };
}

export function draftKit(d: KitDraft): Kit {
  return makeKit(d.title, d.questions, CARD_FORMAT.version, 'custom');
}

export function initialSession(): SessionState {
  return {
    sort: initialSortState(),
    kits: {},
    draft: initialDraft(),
    records: [],
    calibration: { rodMm: null, punchMm: CARD_FORMAT.punchMm, observed: {} },
    kitBaseline: { id: DEMO_KIT.kitId, key: DEMO_KIT.kitKey },
    dirty: false,
  };
}

export function sessionReducer(s: SessionState, a: SessionAction): SessionState {
  switch (a.type) {
    case 'SORT':
      return { ...s, sort: sortReducer(s.sort, a.event) };
    case 'DRAFT':
      return { ...s, draft: a.draft, dirty: true };
    case 'REGISTER_KIT':
      if (a.kit.origin !== 'custom') return s;
      return {
        ...s,
        kits: s.kits[a.kit.kitKey] ? s.kits : { ...s.kits, [a.kit.kitKey]: a.kit },
        kitBaseline: a.kit.kitKey === draftKit(s.draft).kitKey ? { id: a.kit.kitId, key: a.kit.kitKey } : s.kitBaseline,
        dirty: s.kits[a.kit.kitKey] ? s.dirty : true,
      };
    case 'SAVE_RECORD': {
      const records = [...s.records];
      if (a.replaceIndex == null) records.push(a.record);
      else records[a.replaceIndex] = a.record;
      return { ...s, records, dirty: true };
    }
    case 'CALIBRATION':
      return { ...s, calibration: a.calibration, dirty: true };
    case 'EXPORTED':
      return { ...s, dirty: false };
  }
}

const Ctx = createContext<{ state: SessionState; dispatch: Dispatch<SessionAction> } | null>(null);

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Lift step durations (ms). Zero with reduced motion (R6.5). */
export function stepDurations(reduced: boolean): Record<'rising' | 'paused' | 'settling', number> {
  return reduced ? { rising: 0, paused: 0, settling: 0 } : { rising: 450, paused: 650, settling: 450 };
}

export function SessionProvider({ children, initial }: { children: ReactNode; initial?: SessionState }) {
  const [state, dispatch] = useReducer(sessionReducer, initial ?? initialSession());

  // Lift timers live here (above the router) so leaving the Sort view mid-lift never strands the state.
  const { phase, liftStep, gen } = state.sort;
  useEffect(() => {
    if (phase !== 'lifting' || !liftStep) return;
    const ms = stepDurations(prefersReducedMotion())[liftStep];
    const t = window.setTimeout(() => dispatch({ type: 'SORT', event: { type: 'STEP', gen } }), ms);
    return () => window.clearTimeout(t);
  }, [phase, liftStep, gen]);

  // Leave-page warning only while there are unexported changes (R18.5).
  useEffect(() => {
    if (!state.dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [state.dirty]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession outside SessionProvider');
  return v;
}

/** Every kit known in this tab: the demo kit, registered custom kits, and the current draft. */
export function knownKits(s: SessionState): Kit[] {
  return [DEMO_KIT, ...Object.values(s.kits)];
}
