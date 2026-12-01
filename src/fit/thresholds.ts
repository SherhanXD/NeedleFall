// Fit-check thresholds (R4.3, design §7.2). Every value here is a HYPOTHESIS until replaced by an observation.

export interface Threshold {
  id: 'H1' | 'H2' | 'H3';
  label: 'Hypothesis';
  description: string;
  valueMm: number;
  observed: null | { valueMm: number; date: string; source: string };
}

export const THRESHOLDS: Readonly<Record<Threshold['id'], Threshold>> = Object.freeze({
  H1: { id: 'H1', label: 'Hypothesis', description: 'Minimum hole clearance (punch − rod) for the rod to pass freely', valueMm: 0.5, observed: null },
  H2: { id: 'H2', label: 'Hypothesis', description: 'Minimum notch clearance (notch − rod) for the rod to leave the notch freely', valueMm: 0.5, observed: null },
  H3: { id: 'H3', label: 'Hypothesis', description: 'Minimum paper bridge above a hole (edge distance − punch/2)', valueMm: 3.0, observed: null },
});
