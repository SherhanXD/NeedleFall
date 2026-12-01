// Screen-only calibration inputs and fit list (R4.1–R4.3, R15.6, design §7). Minimal per E3.
import { useId } from 'react';
import { CARD_FORMAT } from '../model/geometry';
import { STATUS_TEXT, basisText, fitCheck } from '../fit/fitCheck';
import { THRESHOLDS } from '../fit/thresholds';
import { useSession, type CalibrationState } from '../state/session';
import type { ObservedCalibration } from '../model/types';

function num(v: string): number | null {
  const n = Number(v.replace(',', '.'));
  return v.trim() === '' || !Number.isFinite(n) || n <= 0 ? null : n;
}

export function CalibrationPanel() {
  const { state, dispatch } = useSession();
  const cal = state.calibration;
  const id = useId();
  const set = (patch: Partial<CalibrationState>) => dispatch({ type: 'CALIBRATION', calibration: { ...cal, ...patch } });
  const setObs = (patch: Partial<ObservedCalibration>) => set({ observed: { ...cal.observed, ...patch } });
  const tri = (v: boolean | null | undefined) => (v === true ? 'yes' : v === false ? 'no' : '');
  const fromTri = (v: string) => (v === 'yes' ? true : v === 'no' ? false : null);
  const notes = cal.rodMm ? fitCheck({ rodMm: cal.rodMm, punchMm: cal.punchMm, observed: cal.observed }) : [];

  return (
    <section className="cal-panel" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>Your tools (screen only, not printed)</h2>
      <p className="hint">Saved in this tab until you close or refresh it. Rod diameter has no default: nothing is assumed.</p>
      <div className="cal-grid">
        <label>Rod diameter (mm, from gauge D)
          <input inputMode="decimal" defaultValue={cal.rodMm ?? ''} onChange={(e) => set({ rodMm: num(e.target.value) })} />
        </label>
        <label>Punch diameter (mm, from gauge A)
          <input inputMode="decimal" defaultValue={cal.punchMm} onChange={(e) => set({ punchMm: num(e.target.value) ?? CARD_FORMAT.punchMm })} />
        </label>
        <label>Narrowest free notch (mm, gauge C)
          <input inputMode="decimal" defaultValue={cal.observed.notchFreeMm ?? ''} onChange={(e) => setObs({ notchFreeMm: num(e.target.value) })} />
        </label>
        <label className="check"><input type="checkbox" checked={!!cal.observed.notchCutsMeasured} onChange={(e) => setObs({ notchCutsMeasured: e.target.checked })} /> I measured my cut widths</label>
        <label>Gauge B GO (rod passed)
          <select value={tri(cal.observed.go)} onChange={(e) => setObs({ go: fromTri(e.target.value) })}>
            <option value="">Not recorded</option><option value="yes">Pass</option><option value="no">Fail</option>
          </select>
        </label>
        <label>Gauge B NO-GO bench check (5 cards)
          <select value={tri(cal.observed.noGo)} onChange={(e) => setObs({ noGo: fromTri(e.target.value) })}>
            <option value="">Not recorded</option><option value="yes">Held</option><option value="no">Tore or fell</option>
          </select>
        </label>
        <label>Date observed
          <input type="date" defaultValue={cal.observed.date ?? ''} onChange={(e) => setObs({ date: e.target.value })} />
        </label>
      </div>
      <h3>Fit check (advisory; never changes a sort result)</h3>
      {notes.length === 0 ? (
        <p>Enter your rod diameter to check fit.</p>
      ) : (
        <ul className="fit-list">
          {notes.map((n, i) => (
            <li key={i}>
              <strong>{n.scope === 'hole' ? 'Hole' : n.scope === 'notch' ? 'Notch' : 'Paper above hole'}: {STATUS_TEXT[n.status]}.</strong>{' '}
              {n.detail} <em>{basisText(n.basis)}.</em>
            </li>
          ))}
        </ul>
      )}
      <p className="hint">
        Hypotheses: H1 hole clearance ≥ {THRESHOLDS.H1.valueMm} mm, H2 notch clearance ≥ {THRESHOLDS.H2.valueMm} mm, H3 paper above hole ≥ {THRESHOLDS.H3.valueMm} mm.
        The bench check shows only that a strip held 5 cards; test the prepared deck before any deck claim.
      </p>
    </section>
  );
}
