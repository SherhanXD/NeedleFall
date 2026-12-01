// Basic kit editor (R13, R14, D1, D2, design §3.3). Title, 1–8 ordered questions, validation, live preview.
import { CARD_FORMAT } from '../../model/geometry';
import { hasErrors, suggestShort, validateKit } from '../../kit/validate';
import type { Position, Question } from '../../model/types';
import { draftKit, initialDraft, useSession, type KitDraft } from '../../state/session';
import { PRINT_DOCS } from '../../print/PrintRoute';
import { DEMO_KIT } from '../../model/data/demo';
import { CardFace } from '../shared/CardFace';
import { SessionBar } from '../shared/SessionBar';

const renumber = (qs: Question[]): Question[] => qs.map((q, i) => ({ ...q, position: (i + 1) as Position }));

export function KitView() {
  const { state, dispatch } = useSession();
  const d = state.draft;
  const kit = draftKit(d);
  const baseline = { current: state.kitBaseline };
  const issues = validateKit(d.title, d.questions);
  const blocked = hasErrors(issues);
  const set = (draft: KitDraft) => dispatch({ type: 'DRAFT', draft: { ...draft, questions: renumber(draft.questions) } });
  const setQ = (i: number, patch: Partial<Question>) => set({ ...d, questions: d.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  const move = (i: number, by: -1 | 1) => {
    const qs = [...d.questions];
    const j = i + by;
    if (j < 0 || j >= qs.length) return;
    [qs[i], qs[j]] = [qs[j], qs[i]];
    set({ ...d, questions: qs });
  };
  const changed = kit.kitKey !== baseline.current.key;

  return (
    <div className="page kit-view">
      <div className="page-head">
        <h1>Make a kit</h1>
        <SessionBar />
      </div>
      <div className="two-col">
        <section className="panel" aria-labelledby="kit-edit-h">
          <h2 id="kit-edit-h">Questions</h2>
          <label className="field">Kit title (not part of the kit ID)
            <input value={d.title} onChange={(e) => set({ ...d, title: e.target.value })} />
          </label>
          <p>Kit ID <span className="kit-id mono">{kit.kitId}</span> · card format <span className="mono">{kit.formatVersion}</span></p>
          {changed && (
            <p className="notice" role="status">
              This changes the hole mapping. The kit ID becomes <span className="mono">{kit.kitId}</span>. Cards printed as{' '}
              <span className="mono">{baseline.current.id}</span> keep the <span className="mono">{baseline.current.id}</span> mapping.
            </p>
          )}
          <p className="hint">One short affirmative question per hole, in hole order. Hole positions never move. The short name is the rod name.</p>
          <ol className="q-rows">
            {d.questions.map((q, i) => (
              <li key={i} className="q-row">
                <span className="mono" aria-hidden="true">{i + 1}</span>
                <input aria-label={`Question ${i + 1}`} value={q.label} maxLength={80}
                  onChange={(e) => {
                    const label = e.target.value;
                    const auto = !q.short || q.short === suggestShort(q.label);
                    setQ(i, auto ? { label, short: suggestShort(label), phrase: undefined } : { label, phrase: undefined });
                  }} />
                <input className="q-short" aria-label={`Short name ${i + 1}`} value={q.short} maxLength={CARD_FORMAT.shortMaxChars + 4}
                  onChange={(e) => setQ(i, { short: e.target.value })} />
                <span className="q-actions">
                  <button type="button" className="btn-secondary" aria-label={`Move question ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button type="button" className="btn-secondary" aria-label={`Move question ${i + 1} down`} disabled={i === d.questions.length - 1} onClick={() => move(i, 1)}>↓</button>
                  <button type="button" className="btn-secondary" aria-label={`Remove question ${i + 1}`} onClick={() => set({ ...d, questions: d.questions.filter((_, j) => j !== i) })}>Remove</button>
                </span>
              </li>
            ))}
          </ol>
          <div className="btn-row">
            <button type="button" className="btn-secondary" disabled={d.questions.length >= CARD_FORMAT.positions}
              onClick={() => set({ ...d, questions: [...d.questions, { position: (d.questions.length + 1) as Position, label: '', short: '' }] })}>
              Add question
            </button>
            <button type="button" className="btn-secondary" onClick={() => set({ title: '', questions: [{ position: 1, label: '', short: '' }] })}>Start a blank kit</button>
            <button type="button" className="btn-quiet" onClick={() => set(initialDraft())}>Restore the cooling-center example</button>
          </div>
          {issues.length > 0 && (
            <ul className="issues" aria-label="Problems to fix">
              {issues.map((x, i) => <li key={i} className={x.level}>{x.level === 'error' ? 'Fix: ' : 'Note: '}{x.message}</li>)}
            </ul>
          )}
        </section>

        <section className="panel" aria-labelledby="kit-preview-h">
          <h2 id="kit-preview-h">Card preview (front, clipped corner top-right)</h2>
          <CardFace kit={kit} variant="screen" className="preview-card" title={`Preview of a blank card for kit ${kit.kitId}`} />
          <h2>Print (US Letter, Actual size / 100%, Fit to page off)</h2>
          <div className="print-groups">
            <div className="print-group print-group--start">
              <h3>1 · Start here: first physical test</h3>
              <p className="hint">Two pages: the calibration sheet and one results form for the scale bars, gauges and the A/B/C lifts. Check scale before anything else.</p>
              {PRINT_DOCS.filter((p) => p.group === 'start').map((p) => <a key={p.slug} className="btn-secondary print-cta" href={`#/print/${p.slug}`}>{p.title}</a>)}
            </div>
            <div className="print-group">
              <h3>2 · Full kit for <span className="mono">{blocked ? 'this kit' : kit.kitId}</span></h3>
              {blocked ? (
                <p className="hint" role="status">Printing is blocked until the problems on the left are fixed.</p>
              ) : (
                <ol className="print-list">
                  {PRINT_DOCS.filter((p) => p.group === 'kit').map((p) => <li key={p.slug}><a href={`#/print/${p.slug}?kit=draft`}>{p.title}</a></li>)}
                </ol>
              )}
            </div>
            <div className="print-group">
              <h3>3 · Teaching and trials (demo kit <span className="mono">{DEMO_KIT.kitId}</span>)</h3>
              <ul className="print-list">
                {PRINT_DOCS.filter((p) => p.group === 'teach' || p.group === 'trial').map((p) => <li key={p.slug}><a href={`#/print/${p.slug}`}>{p.title}</a></li>)}
              </ul>
            </div>
            <div className="print-group print-group--third">
              <h3>Third person only (do not show the volunteer)</h3>
              <ul className="print-list">
                {PRINT_DOCS.filter((p) => p.group === 'third').map((p) => <li key={p.slug}><a href={`#/print/${p.slug}`}>{p.title}</a></li>)}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
