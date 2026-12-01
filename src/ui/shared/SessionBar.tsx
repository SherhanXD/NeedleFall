// "Saved in this tab…" note and the Export control (R18.3–R18.5, C4).
import { buildExport, exportFileName } from '../../io/exportFile';
import { hasErrors, validateKit } from '../../kit/validate';
import { draftKit, knownKits, useSession, type SessionState } from '../../state/session';

export const SAVED_NOTE = 'Saved in this tab until you close or refresh it.';

export function hasCustomWork(s: SessionState): boolean {
  return s.dirty || s.records.length > 0 || Object.keys(s.kits).length > 0;
}

export function exportPayload(s: SessionState, now = new Date()) {
  const kits = [...knownKits(s)];
  if (!hasErrors(validateKit(s.draft.title, s.draft.questions))) kits.push(draftKit(s.draft));
  return buildExport(kits, s.records, s.calibration, now);
}

export function SessionBar() {
  const { state, dispatch } = useSession();
  const doExport = () => {
    const now = new Date();
    const blob = new Blob([JSON.stringify(exportPayload(state, now), null, 2)], { type: 'application/json' });
    const url = typeof URL.createObjectURL === 'function' ? URL.createObjectURL(blob) : '';
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName(now);
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
    dispatch({ type: 'EXPORTED' });
  };
  return (
    <div className="session-bar">
      <p className="saved-note">
        {SAVED_NOTE}{' '}
        {state.dirty && <span className="dirty-note">Unexported changes.</span>}
      </p>
      {hasCustomWork(state) && (
        <button type="button" className="btn-secondary" onClick={doExport}>Export (JSON)</button>
      )}
    </div>
  );
}
