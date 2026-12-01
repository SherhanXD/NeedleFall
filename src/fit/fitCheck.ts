// Advisory fit check (R4, design §7). Never used by the ideal sort, the written search, or the match count.

import { CARD_FORMAT } from '../model/geometry';
import type { ObservedCalibration, Position } from '../model/types';
import { THRESHOLDS } from './thresholds';

export type FitStatus = 'fits' | 'possible-binding' | 'rod-will-not-enter' | 'bridge-may-tear';

export type FitBasis =
  | { kind: 'hypothesis'; id: 'H1' | 'H2' | 'H3' }
  | { kind: 'observed'; date: string }
  | { kind: 'observed-template'; date: string }
  | { kind: 'bench'; date: string };

export interface FitNote {
  scope: 'hole' | 'notch' | 'bridge';
  position?: Position;
  status: FitStatus;
  basis: FitBasis;
  detail: string;
}

export interface FitInputs {
  rodMm: number;
  punchMm?: number;
  notchMm?: number;
  edgeMm?: number;
  /** Optional measured notch width per hole (index = position − 1). */
  measuredNotchMm?: readonly (number | null)[];
  observed?: ObservedCalibration;
}

const mm = (x: number) => `${x.toFixed(2)} mm`;

export function fitCheck(i: FitInputs): FitNote[] {
  const punch = i.punchMm ?? CARD_FORMAT.punchMm;
  const notch = i.notchMm ?? CARD_FORMAT.notchMm;
  const edge = i.edgeMm ?? CARD_FORMAT.holeCentreFromTopMm;
  const o = i.observed ?? {};
  const date = o.date || 'date not recorded';
  const notes: FitNote[] = [];

  // Hole: does the rod enter?
  if (o.go === true || o.go === false) {
    notes.push({ scope: 'hole', status: o.go ? 'fits' : 'rod-will-not-enter', basis: { kind: 'observed', date },
      detail: o.go ? 'Gauge B: the rod passed through a punched hole.' : 'Gauge B: the rod did not pass through a punched hole.' });
  } else {
    const c = punch - i.rodMm;
    const status: FitStatus = c <= 0 ? 'rod-will-not-enter' : c < THRESHOLDS.H1.valueMm ? 'possible-binding' : 'fits';
    notes.push({ scope: 'hole', status, basis: { kind: 'hypothesis', id: 'H1' }, detail: `Hole clearance ${mm(c)} (punch ${mm(punch)}, rod ${mm(i.rodMm)}).` });
  }

  // Notch: does the rod leave an open notch freely? Per measured hole if given, else the printed width.
  const notchFor = (w: number, position?: Position): FitNote => {
    if (o.notchFreeMm != null) {
      const status: FitStatus = w >= o.notchFreeMm ? 'fits' : 'possible-binding';
      const kind = o.notchCutsMeasured ? 'observed' : 'observed-template';
      return { scope: 'notch', position, status, basis: { kind, date },
        detail: `Notch ${mm(w)} vs narrowest free notch ${mm(o.notchFreeMm)}${o.notchCutsMeasured ? '' : ' (template width, cuts not measured)'}.` };
    }
    const c = w - i.rodMm;
    return { scope: 'notch', position, status: c < THRESHOLDS.H2.valueMm ? 'possible-binding' : 'fits', basis: { kind: 'hypothesis', id: 'H2' },
      detail: `Notch clearance ${mm(c)} (notch ${mm(w)}, rod ${mm(i.rodMm)}).` };
  };
  const measured = i.measuredNotchMm ?? [];
  if (measured.some((x) => x != null)) {
    measured.forEach((w, idx) => { if (w != null) notes.push(notchFor(w, (idx + 1) as Position)); });
  } else {
    notes.push(notchFor(notch));
  }

  // Bridge: does the paper above an intact hole hold?
  if (o.noGo === true || o.noGo === false) {
    notes.push({ scope: 'bridge', status: o.noGo ? 'fits' : 'bridge-may-tear', basis: { kind: 'bench', date },
      detail: o.noGo
        ? 'Bench check passed: the strip held a 5-card load (provisional; not a deck observation).'
        : 'Bench check failed: the strip did not hold a 5-card load.' });
  } else {
    const b = edge - punch / 2;
    notes.push({ scope: 'bridge', status: b >= THRESHOLDS.H3.valueMm ? 'fits' : 'bridge-may-tear', basis: { kind: 'hypothesis', id: 'H3' },
      detail: `Paper above the hole ${mm(b)}.` });
  }
  return notes;
}

export function basisText(b: FitBasis): string {
  switch (b.kind) {
    case 'hypothesis': return `Hypothesis ${b.id}, not yet observed`;
    case 'observed': return `Observed ${b.date}`;
    case 'observed-template': return `Observed ${b.date} on template widths (cuts not measured)`;
    case 'bench': return `Provisional bench check ${b.date}`;
  }
}

export const STATUS_TEXT: Record<FitStatus, string> = {
  'fits': 'Fits',
  'possible-binding': 'Possible binding',
  'rod-will-not-enter': 'Rod will not enter',
  'bridge-may-tear': 'Paper may tear',
};
