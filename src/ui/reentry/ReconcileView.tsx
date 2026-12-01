// Basic card re-entry (R17, E4, design §3.3, §12.7, §13.3).
// Observed cuts and written answers are two separate groups; nothing defaults; a short-ID collision pauses entry.
import { useState } from 'react';
import { SAMPLE_CARD } from '../../model/data/demo';
import { kitsWithId } from '../../model/kitId';
import { hasErrors, validateKit } from '../../kit/validate';
import { CARD_ID_PATTERN, contradictions, normalizeCardId, reviewNotes } from '../../reentry/rules';
import type { Acknowledgement, CardRecord, HoleState, Kit, Position, Written } from '../../model/types';
import { draftKit, knownKits, useSession } from '../../state/session';
import { CardFace } from '../shared/CardFace';
import { SessionBar } from '../shared/SessionBar';

type Choice = { kind: 'kit'; kit: Kit } | { kind: 'unresolved'; kitId: string; candidates: Kit[] };

const HOLE_OPTS: { v: HoleState; label: string }[] = [{ v: 'open', label: 'Open' }, { v: 'intact', label: 'Intact (closed)' }, { v: 'unclear', label: 'Unclear' }];
const WRITTEN_OPTS: { v: Written; label: string }[] = [{ v: 'yes', label: 'Yes' }, { v: 'no', label: 'No' }, { v: 'unknown', label: 'Unknown' }];

export function unresolvedText(kitId: string): string {
  return `Kit unresolved: two known kits share ID ${kitId}. Compare the hole-number legend and the format code printed on the card with the kits listed, then edit this record.`;
}

export function ReconcileView() {
  const { state, dispatch } = useSession();
  const draftOk = !hasErrors(validateKit(state.draft.title, state.draft.questions));
  const kits = [...knownKits(state), ...(draftOk ? [draftKit(state.draft)] : [])];
  const uniqueIds = [...new Map(kits.map((k) => [k.kitId + k.kitKey, k])).values()];

  const [kitInput, setKitInput] = useState('');
  const [kitMsg, setKitMsg] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<Kit[] | null>(null);
  const [pick, setPick] = useState<string>('');
  const [choice, setChoice] = useState<Choice | null>(null);
  const [cardInput, setCardInput] = useState('');
  const [cardMsg, setCardMsg] = useState<string | null>(null);
  const [dupIndex, setDupIndex] = useState<number | null>(null);
  const [entry, setEntry] = useState<{ cardId: string; written: (Written | null)[]; holes: (HoleState | null)[]; acks: Acknowledgement[]; replaceIndex: number | null } | null>(null);
  const [showSample, setShowSample] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const choiceKitId = choice ? (choice.kind === 'kit' ? choice.kit.kitId : choice.kitId) : '';
  const n = choice ? (choice.kind === 'kit' ? choice.kit.questions.length : Math.max(...choice.candidates.map((k) => k.questions.length))) : 0;
  const labelFor = (p: number) => (choice?.kind === 'kit' ? `${p} ${choice.kit.questions[p - 1].label}` : `Question ${p}`);

  // Index of an unresolved record being resolved: once a legend is chosen, that record opens directly (R3).
  const [resolveIdx, setResolveIdx] = useState<number | null>(null);
  const openForKit = (idx: number, k: Kit) => {
    const r = state.records[idx];
    const len = k.questions.length;
    if (r.written.length > len) { setCardMsg(`Card ${r.cardId} has ${r.written.length} answers but this kit has ${len} questions, so it cannot belong to this kit.`); return; }
    const pad = <T,>(a: readonly T[]) => [...a, ...Array<T | null>(len - a.length).fill(null)];
    setCardInput(r.cardId);
    setEntry({ cardId: r.cardId, written: pad(r.written), holes: pad(r.holes), acks: [...r.acks], replaceIndex: idx });
  };
  const findKit = (raw: string, resolving: number | null = null) => {
    const id = raw.trim().toUpperCase();
    setKitInput(id); setChoice(null); setEntry(null); setCandidates(null); setKitMsg(null); setSaved(null); setResolveIdx(resolving);
    const found = kitsWithId(kits, id);
    if (found.length === 0) setKitMsg(`No kit in this tab has ID ${id || '(empty)'}. Open or print that kit in Make a kit first.`);
    else if (found.length === 1) { setChoice({ kind: 'kit', kit: found[0] }); if (resolving != null) openForKit(resolving, found[0]); }
    else { setCandidates(found); setPick(''); }
  };
  const confirmAmbiguity = () => {
    if (!candidates) return;
    if (pick === 'unresolved') setChoice({ kind: 'unresolved', kitId: candidates[0].kitId, candidates });
    else {
      const k = candidates.find((c) => c.kitKey === pick);
      if (k) { setChoice({ kind: 'kit', kit: k }); if (resolveIdx != null) openForKit(resolveIdx, k); }
    }
    setCandidates(null);
    setResolveIdx(null);
  };

  // Same card means same card ID under the same kit key. An unresolved record with the same printed ID also counts,
  // so it can be resolved explicitly. A record under a different kit that shares the short ID never counts (review finding 1).
  const sameRecord = (r: CardRecord, id: string) => r.cardId === id && (
    choice?.kind === 'kit' ? r.kitKey === choice.kit.kitKey || (r.kitKey === null && r.kitId === choice.kit.kitId) : r.kitKey === null && r.kitId === choiceKitId);
  const startCard = (raw: string) => {
    const id = normalizeCardId(raw);
    setCardInput(id); setSaved(null); setDupIndex(null);
    if (!CARD_ID_PATTERN.test(id)) { setCardMsg('Card ID must be 1–6 characters: letters, digits or -.'); return; }
    setCardMsg(null);
    const idx = state.records.findIndex((r) => sameRecord(r, id));
    if (idx >= 0) { setDupIndex(idx); return; }
    setEntry({ cardId: id, written: Array(n).fill(null), holes: Array(n).fill(null), acks: [], replaceIndex: null });
  };
  const openExisting = (idx: number) => {
    const r = state.records[idx];
    if (r.written.length > n) { setCardMsg(`Card ${r.cardId} has ${r.written.length} answers but this kit has ${n} questions, so it cannot belong to this kit.`); setDupIndex(null); return; }
    // Pad to this kit's length with 'not recorded' so nothing is saved silently.
    const pad = <T,>(a: readonly T[]) => [...a, ...Array<T | null>(n - a.length).fill(null)];
    setEntry({ cardId: r.cardId, written: pad(r.written), holes: pad(r.holes), acks: [...r.acks], replaceIndex: idx });
    setDupIndex(null);
  };
  /** One step: pick the sample's kit and open the entry form with the sample card drawn beside it (R3). */
  const startSample = () => {
    const k = kits.find((x) => x.kitKey === SAMPLE_CARD.kitKey)!;
    findKit(k.kitId);
    setShowSample(true);
    setCardInput(SAMPLE_CARD.cardId);
    setCardMsg(null);
    const idx = state.records.findIndex((r) => r.cardId === SAMPLE_CARD.cardId && r.kitKey === k.kitKey);
    if (idx >= 0) { setDupIndex(idx); return; }
    const len = k.questions.length;
    setEntry({ cardId: SAMPLE_CARD.cardId, written: Array(len).fill(null), holes: Array(len).fill(null), acks: [], replaceIndex: null });
  };
  const editRecord = (idx: number) => {
    const r = state.records[idx];
    const k = r.kitKey ? kits.find((x) => x.kitKey === r.kitKey) : undefined;
    if (k) setChoice({ kind: 'kit', kit: k });
    else setChoice({ kind: 'unresolved', kitId: r.kitId, candidates: kitsWithId(kits, r.kitId) });
    setKitInput(r.kitId);
    setEntry({ cardId: r.cardId, written: [...r.written], holes: [...r.holes], acks: [...r.acks], replaceIndex: idx });
  };

  const resolved = choice?.kind === 'kit';
  const contra = entry && resolved ? contradictions(entry.written, entry.holes) : [];
  const notes = entry && resolved ? reviewNotes(entry.written, entry.holes) : [];
  const isAcked = (p: Position, kind: string) => !!entry?.acks.some((a) => a.position === p && a.kind === kind);
  const missing = entry ? entry.written.filter((x) => x == null).length + entry.holes.filter((x) => x == null).length : 0;

  const save = () => {
    if (!entry || !choice || missing > 0) return;
    const keep = entry.acks.filter((a) => contra.some((c) => c.position === a.position && c.kind === a.kind));
    const record: CardRecord = {
      cardId: entry.cardId,
      kitId: choiceKitId,
      kitKey: choice.kind === 'kit' ? choice.kit.kitKey : null,
      written: entry.written as Written[],
      holes: entry.holes as HoleState[],
      acks: keep,
      origin: 'custom',
    };
    if (choice.kind === 'kit' && choice.kit.origin === 'custom') dispatch({ type: 'REGISTER_KIT', kit: choice.kit });
    dispatch({ type: 'SAVE_RECORD', record, replaceIndex: entry.replaceIndex });
    setSaved(`Saved card ${record.cardId}${record.kitKey === null ? ' as unresolved' : ''}.`);
    setEntry(null); setCardInput(''); setShowSample(false);
  };

  return (
    <div className="page reconcile-view">
      <div className="page-head">
        <h1>Reconcile</h1>
        <SessionBar />
      </div>
      <p className="hint">Re-enter a handwritten card after the outage. Record what the card physically shows and what the volunteer wrote, separately.</p>
      <section className="sample-start" aria-labelledby="sample-h">
        <div>
          <h2 id="sample-h">New here? Reconcile a sample card</h2>
          <p>Card <span className="mono">{SAMPLE_CARD.cardId}</span> is a fictional filled-in card. Copy what you see into the form: first the holes, then the circled answers. One of them contradicts the other.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={startSample}>Try the sample card</button>
      </section>
      <div className="two-col">
        <div>
          <section className="panel" aria-labelledby="kit-step-h">
            <h2 id="kit-step-h">1 · Kit ID printed on the card</h2>
            <form onSubmit={(e) => { e.preventDefault(); findKit(kitInput); }} className="btn-row">
              <label className="field" style={{ flex: 1 }}>Kit ID (XXX-XXX)
                <input value={kitInput} onChange={(e) => setKitInput(e.target.value)} className="mono" autoComplete="off" />
              </label>
              <button type="submit" className="btn-secondary" style={{ alignSelf: 'flex-end', marginBottom: 10 }}>Find kit</button>
            </form>
            <p className="hint">Known in this tab: {[...new Set(uniqueIds.map((k) => k.kitId))].map((id, i) => (
              <span key={id}>{i > 0 && ' · '}<button type="button" className="link-btn mono" onClick={() => findKit(id)}>{id}</button></span>
            ))}</p>

            {kitMsg && <p role="alert">{kitMsg}</p>}
            {candidates && (
              <div className="ambiguity" role="alertdialog" aria-labelledby="amb-h" aria-describedby="amb-d">
                <p id="amb-h"><strong>Two known kits share ID <span className="mono">{candidates[0].kitId}</span>. Re-entry is paused.</strong></p>
                <p id="amb-d">Which legend and format code are printed on this card?</p>
                {candidates.map((k) => (
                  <label key={k.kitKey} className="amb-option">
                    <input type="radio" name="amb" value={k.kitKey} checked={pick === k.kitKey} onChange={() => setPick(k.kitKey)} />{' '}
                    Format <span className="mono">{k.formatVersion}</span> · {k.questions.map((q) => `${q.position} ${q.label}`).join(' · ')} <em>({k.title})</em>
                  </label>
                ))}
                <label className="amb-option">
                  <input type="radio" name="amb" value="unresolved" checked={pick === 'unresolved'} onChange={() => setPick('unresolved')} /> I can't tell
                </label>
                <div className="btn-row"><button type="button" className="btn-secondary" disabled={!pick} onClick={confirmAmbiguity}>Continue</button></div>
              </div>
            )}
            {choice?.kind === 'kit' && <p role="status">Kit <span className="mono">{choice.kit.kitId}</span> · {choice.kit.title} · {choice.kit.questions.length} questions.</p>}
            {choice?.kind === 'unresolved' && <p role="status" className="dirty-note">{unresolvedText(choice.kitId)}</p>}
          </section>

          {choice && (
            <section className="panel" aria-labelledby="card-step-h">
              <h2 id="card-step-h">2 · Card ID</h2>
              <form onSubmit={(e) => { e.preventDefault(); startCard(cardInput); }} className="btn-row">
                <label className="field" style={{ flex: 1 }}>Card ID (1–6 characters, no names)
                  <input value={cardInput} onChange={(e) => setCardInput(e.target.value)} className="mono" autoComplete="off" />
                </label>
                <button type="submit" className="btn-secondary" style={{ alignSelf: 'flex-end', marginBottom: 10 }}>Start record</button>
              </form>
              {cardMsg && <p role="alert">{cardMsg}</p>}
              {dupIndex != null && (
                <div className="ambiguity" role="alertdialog" aria-labelledby="dup-h">
                  <p id="dup-h"><strong>Card <span className="mono">{cardInput}</span> already exists for kit <span className="mono">{choiceKitId}</span>.</strong> Nothing has been replaced.</p>
                  <div className="btn-row">
                    <button type="button" className="btn-secondary" onClick={() => openExisting(dupIndex)}>Open existing record</button>
                    <button type="button" className="btn-quiet" onClick={() => setDupIndex(null)}>Cancel</button>
                  </div>
                </div>
              )}
              {showSample && (
                <figure className="sample">
                  <CardFace kit={kits.find((x) => x.kitKey === SAMPLE_CARD.kitKey)!} holes={SAMPLE_CARD.holes} written={SAMPLE_CARD.written} cardId={SAMPLE_CARD.cardId} variant="screen" className="sample-card"
                    title={`Sample card ${SAMPLE_CARD.cardId}: ${SAMPLE_CARD.holes.map((h, i) => `hole ${i + 1} ${h}`).join(', ')}; written ${SAMPLE_CARD.written.map((w, i) => `${i + 1} ${w}`).join(', ')}`} />
                  <figcaption>Fictional sample card. Transcribe what you see: the holes, then the circled answers.</figcaption>
                </figure>
              )}
            </section>
          )}
        </div>

        <div>
          {entry && choice && (
            <section className="panel" aria-labelledby="entry-h">
              <h2 id="entry-h">3 · Card <span className="mono">{entry.cardId}</span>{entry.replaceIndex != null ? ' (editing)' : ''}</h2>
              <fieldset className="obs-group">
                <legend>What the card shows (observed cuts)</legend>
                {Array.from({ length: n }, (_, i) => (
                  <div key={i} className="obs-row" role="radiogroup" aria-label={`Hole ${i + 1}`}>
                    <span className="obs-label">Hole {i + 1}</span>
                    <span className="seg">
                      {HOLE_OPTS.map((o) => (
                        <label key={o.v}>
                          <input type="radio" name={`hole-${i}`} checked={entry.holes[i] === o.v}
                            onChange={() => setEntry({ ...entry, holes: entry.holes.map((h, j) => (j === i ? o.v : h)) })} />
                          {o.label}
                        </label>
                      ))}
                    </span>
                    {entry.holes[i] == null && <span className="not-recorded">Not recorded</span>}
                  </div>
                ))}
              </fieldset>
              <fieldset className="obs-group written">
                <legend>What the volunteer wrote (written answers)</legend>
                {Array.from({ length: n }, (_, i) => (
                  <div key={i} className="obs-row" role="radiogroup" aria-label={`Answer ${labelFor(i + 1)}`}>
                    <span className="obs-label">{labelFor(i + 1)}</span>
                    <span className="seg">
                      {WRITTEN_OPTS.map((o) => (
                        <label key={o.v}>
                          <input type="radio" name={`written-${i}`} checked={entry.written[i] === o.v}
                            onChange={() => setEntry({ ...entry, written: entry.written.map((w, j) => (j === i ? o.v : w)) })} />
                          {o.label}
                        </label>
                      ))}
                    </span>
                    {entry.written[i] == null && <span className="not-recorded">Not recorded</span>}
                  </div>
                ))}
              </fieldset>
              {!resolved && <p className="dirty-note">{unresolvedText(choiceKitId)} No contradiction check runs until the kit is resolved.</p>}
              {(contra.length > 0 || notes.length > 0) && (
                <div aria-live="polite">
                  <h3>Check these</h3>
                  <ul className="contradictions">
                    {contra.map((c) => (
                      <li key={`${c.position}${c.kind}`} className={isAcked(c.position, c.kind) ? 'acked' : ''}>
                        {c.message}{' '}
                        {isAcked(c.position, c.kind) ? (
                          <em>Acknowledged. Both observations are kept as recorded.</em>
                        ) : (
                          <button type="button" className="btn-quiet" onClick={() => setEntry({ ...entry, acks: [...entry.acks, { position: c.position, kind: c.kind, at: new Date().toISOString() }] })}>
                            Acknowledge hole {c.position}
                          </button>
                        )}
                      </li>
                    ))}
                    {notes.map((x) => <li key={`n${x.position}`}>{x.message}</li>)}
                  </ul>
                </div>
              )}
              <div className="btn-row">
                <button type="button" className="btn-primary" aria-disabled={missing > 0} onClick={save}>Save record</button>
                <button type="button" className="btn-quiet" onClick={() => setEntry(null)}>Cancel</button>
              </div>
              {missing > 0 && <p className="hint">{missing} item{missing > 1 ? 's' : ''} not recorded. Choose Unknown if the answer is blank or unreadable.</p>}
            </section>
          )}
          {saved && <p role="status" className="notice">{saved}</p>}

          <section className="panel" aria-labelledby="records-h">
            <h2 id="records-h">Records in this tab ({state.records.length})</h2>
            {state.records.length === 0 ? (
              <p className="hint">No records yet. Demo cards are never mixed in here.</p>
            ) : null}
            {state.records.length > 0 && (
              <p className="hint export-hint">
                <strong>Export (JSON)</strong> at the top saves every record here, including unresolved ones and every known kit that shares their printed ID.
                {state.records.some((r) => r.kitKey === null) && ' Use Resolve once you have checked the legend printed on the card.'}
              </p>
            )}
            {state.records.length === 0 ? null : (
              <table className="records-table">
                <thead><tr><th>Card</th><th>Kit</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {state.records.map((r, i) => {
                    const c = r.kitKey ? contradictions(r.written, r.holes) : [];
                    const open = c.filter((x) => !r.acks.some((a) => a.position === x.position && a.kind === x.kind)).length;
                    return (
                      <tr key={`${r.kitId}-${r.cardId}`}>
                        <td className="mono">{r.cardId}</td>
                        <td className="mono">{r.kitId}</td>
                        <td>{r.kitKey === null ? 'Kit unresolved' : c.length === 0 ? 'No contradictions' : `${c.length} contradiction${c.length > 1 ? 's' : ''}${open ? `, ${open} not acknowledged` : ', acknowledged'}`}</td>
                        <td>
                          {r.kitKey === null ? (
                            <button type="button" className="btn-secondary" onClick={() => findKit(r.kitId, i)} aria-label={`Resolve card ${r.cardId}`}>Resolve</button>
                          ) : (
                            <button type="button" className="btn-quiet" onClick={() => editRecord(i)} aria-label={`Edit card ${r.cardId}`}>Edit</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
