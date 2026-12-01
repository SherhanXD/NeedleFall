// Sort deck view (R5–R12, design §2–§4, §13.1, §14).
import { useEffect, useRef, useState } from 'react';
import { PRACTICE_TARGET_ID } from '../../model/data/demo';
import { reasonText } from '../../model/triage';
import {
  announcement, discrepancyText, heldGroups, liftDetail, liftExplanation, questionSentence, setAsideText, shortName,
} from '../../model/text';
import type { DeckId } from '../../model/types';
import { DECK_KIT, deckTriage, needsPrediction, visibleResult, type SortEvent } from '../../state/sortMachine';
import { useSession } from '../../state/session';
import { navigate } from '../router';
import { DeckStack, TileTop } from './DeckStack';
import { InspectDialog } from './InspectDialog';

const DECK_TITLES: Record<DeckId, string> = {
  demo: 'Fictional Phoenix cooling center',
  abc: 'Three-card deck: A, B and C',
  practice: 'Practice: The missing notch',
};

export function SortView({ query }: { query: URLSearchParams }) {
  const { state, dispatch } = useSession();
  const s = state.sort;
  const sort = (event: SortEvent) => dispatch({ type: 'SORT', event });
  const kit = DECK_KIT;
  const deckParam = query.get('deck');
  const [changeOpen, setChangeOpen] = useState(false);
  const openerRef = useRef<string | null>(null);
  // Held groups start open on wide screens so 'why was this held?' is one click away (R2).
  const [wide] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(min-width: 861px)').matches);

  useEffect(() => {
    if (deckParam === 'abc' || deckParam === 'practice' || deckParam === 'demo') {
      if (deckParam !== s.deckId) sort({ type: 'SET_DECK', deckId: deckParam });
    }
    // Only react to the URL parameter changing (see design §13.1 SET_DECK).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckParam]);

  const t = deckTriage(s.deckId);
  const cards = t.searched;
  const setAside = t.setAside;
  const lifting = s.phase === 'lifting';
  const result = visibleResult(s);
  const liveResult = s.phase === 'lifting' || s.phase === 'lifted' ? s.result : null;
  const exploded = s.deckId !== 'demo';
  const byId = new Map([...cards, ...setAside.map((x) => x.card)].map((c) => [c.cardId, c]));
  const released = result ? result.released : [];
  const settledOrDone = s.phase === 'lifted' || s.liftStep === 'settling';
  const tiles = liveResult && settledOrDone ? liveResult.released : [];
  const question = questionSentence(kit, s.rods);
  const predicting = needsPrediction(s);
  const target = s.deckId === 'practice' ? byId.get(PRACTICE_TARGET_ID) : undefined;

  const goDeck = (d: DeckId) => { sort({ type: 'SET_DECK', deckId: d }); navigate(d === 'demo' ? '/sort' : `/sort?deck=${d}`); };
  const reset = () => { sort({ type: 'RESET' }); setChangeOpen(false); if (deckParam) navigate('/sort'); };
  const inspect = (cardId: string, openerId: string) => { openerRef.current = openerId; sort({ type: 'INSPECT', cardId }); };

  const stackLabel = result
    ? `${DECK_TITLES[s.deckId]}. ${liftDetail(kit, result, cards.map((c) => c.cardId))} ${setAside.length ? `${setAside.length} set aside for review.` : ''}`
    : `${DECK_TITLES[s.deckId]}: deck of ${cards.length} cards seen from the front. ${s.rods.length ? `Rods through ${s.rods.map((p) => `hole ${p} (${shortName(kit, p)})`).join(' and ')}.` : 'No rods inserted.'}${setAside.length ? ` ${setAside.length} cards set aside for review.` : ''}`;

  return (
    <div className={`sort-view deck-${s.deckId}`}>
      <section className="query-bar" aria-label="Current question">
        <h1 className="question">{question}</h1>
        <div className="rod-row">
          <span className="rod-row-label">Rods</span>
          <ul className="rod-chips">
            {s.rods.map((p) => (
              <li key={p}>
                <button type="button" className="rod-chip" aria-disabled={lifting} onClick={() => !lifting && sort({ type: 'TOGGLE_ROD', position: p })}
                  aria-label={`Remove the ${shortName(kit, p)} rod`}>
                  <span className="rod-dot" aria-hidden="true" /> <span className="mono">{p}</span> {shortName(kit, p)} <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
            {s.rods.length === 0 && <li className="hint">No rods inserted</li>}
          </ul>
          <button type="button" className="btn-secondary" aria-expanded={changeOpen} aria-controls="change-panel" aria-disabled={lifting}
            onClick={() => !lifting && setChangeOpen((o) => !o)}>
            Change the question
          </button>
          <button type="button" className="btn-quiet reset" onClick={reset}>Reset</button>
        </div>
        {changeOpen && (
          <div id="change-panel" className="change-panel" role="group" aria-label="Choose one or two questions">
            <p className="hint">Each question is one hole. Insert one or two rods.</p>
            <div className="q-toggles">
              {kit.questions.map((q) => (
                <button key={q.position} type="button" className="q-toggle" aria-pressed={s.rods.includes(q.position)} aria-disabled={lifting}
                  onClick={() => !lifting && sort({ type: 'TOGGLE_ROD', position: q.position })}>
                  <span className="mono">{q.position}</span> {q.label}{s.rods.includes(q.position) ? `, rod ${s.rods.indexOf(q.position) + 1}` : ''}
                </button>
              ))}
            </div>
          </div>
        )}
        {s.pendingReplace != null && (
          <div className="replace-prompt" role="alertdialog" aria-labelledby="replace-title" aria-describedby="replace-desc">
            <p id="replace-title"><strong>Both rod slots are full.</strong></p>
            <p id="replace-desc">Which rod should {shortName(kit, s.pendingReplace)} replace?</p>
            <div className="btn-row">
              {s.rods.map((p, slot) => (
                <button key={p} type="button" className="btn-secondary" autoFocus={slot === 0} onClick={() => sort({ type: 'REPLACE_ROD', slot: slot as 0 | 1 })}>
                  Replace the {shortName(kit, p)} rod
                </button>
              ))}
              <button type="button" className="btn-quiet" onClick={() => sort({ type: 'CANCEL_REPLACE' })}>Cancel</button>
            </div>
          </div>
        )}
      </section>

      <div className="sort-grid">
        <section className="table" aria-label="Sorting table">
          {s.deckId !== 'demo' && <p className="deck-title">{DECK_TITLES[s.deckId]}</p>}
          {s.rods.length > 0 && (
            <ul className="rod-key" aria-label="What each rod tests">
              {[...s.rods].sort((a, b) => a - b).map((p) => (
                <li key={p}>
                  <span className="rod-key-cap mono" aria-hidden="true">{p}</span>
                  <span>Rod through <strong>hole {p}</strong>: {kit.questions[p - 1].label}</span>
                </li>
              ))}
            </ul>
          )}
          <DeckStack kit={kit} cards={cards} rods={s.rods} phase={s.phase} liftStep={s.liftStep} result={liveResult} exploded={exploded} label={stackLabel}
            onCardClick={(id) => { if (!lifting) inspect(id, 'result-heading'); }} />
          {predicting && target && (
            <div className="predict" role="group" aria-labelledby="predict-q">
              <p id="predict-q"><strong>Card <span className="mono">{target.cardId}</span> says Yes for {shortName(kit, s.rods[0])}. Will this card fall?</strong></p>
              <div className="btn-row">
                <button type="button" className="btn-secondary" onClick={() => sort({ type: 'PREDICT', choice: 'fall' })}>Yes, it will fall</button>
                <button type="button" className="btn-secondary" onClick={() => sort({ type: 'PREDICT', choice: 'stay' })}>No, it will stay</button>
              </div>
            </div>
          )}
          <div className="lift-row">
            <button type="button" className="btn-primary lift-btn" aria-disabled={lifting || s.rods.length === 0 || predicting}
              onClick={() => { if (!lifting && s.rods.length > 0 && !predicting) sort({ type: 'LIFT' }); }}>
              {lifting ? 'Lifting…' : 'Lift the deck'}
            </button>
            {result && (
              <p className="table-result mono" aria-hidden="true">{result.released.length} of {result.searchedCount} matched{setAside.length ? ` · ${setAside.length} set aside` : ''}</p>
            )}
            <p className="lift-why" data-testid="lift-why">{liftExplanation(kit, s.rods, result)}</p>
            {s.rods.length === 0 && <p className="hint">Insert a rod to begin. Choose a question with Change the question.</p>}
            {predicting && <p className="hint">Make your prediction first.</p>}
          </div>
          <div className={`landing ${s.rods.length === 1 ? 'landing--wide' : ''}`} aria-label="Cards that fell">
            {tiles.length > 0 ? (
              <ul className="tiles">
                {tiles.map((id) => (
                  <li key={id}>
                    <button type="button" id={`tile-${id}`} className="tile" onClick={() => inspect(id, `tile-${id}`)} aria-label={`Inspect card ${id}, released`}>
                      <TileTop kit={kit} card={byId.get(id)!} rods={liveResult!.rods} />
                      <span className="tile-id mono">{id}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="landing-note">{result ? 'No cards fell.' : s.rods.length === 1 ? `One rod now. Any card open at hole ${s.rods[0]} can fall.` : 'Cards that fall land here.'}</p>
            )}
          </div>
        </section>

        <aside className="side">
          <section className="slip" aria-labelledby="result-heading">
            <h2 id="result-heading" tabIndex={-1}>Result</h2>
            {result ? (
              <p className="result-line"><strong className="mono-num">{announcement(result, 0)}</strong></p>
            ) : (
              <p className="result-line">
                {s.phase === 'stale' ? 'The question changed. Lift the deck to see who matches.' : s.rods.length === 0 ? 'Insert a rod to begin.' : 'Not lifted yet.'}
              </p>
            )}
            <p className="result-meta">
              <span>Searched deck: <span className="mono">{cards.length}</span> cards</span>
              {setAside.length > 0 && <span className="set-aside-count"> · {setAsideText(setAside.length)}</span>}
            </p>
            {result && (
              <>
                <p className="fell-label">The cards that fell (released): {released.length === 0 ? 'none' : <span className="mono">{released.join(' · ')}</span>}</p>
                <div className="held-groups">
                  <p className="held-intro">
                    {result.held.length} {result.held.length === 1 ? 'card was' : 'cards were'} held: a closed hole caught a rod. Open a group, then a card, to see the hole.
                  </p>
                  {heldGroups(kit, result).map((g) => (
                    <details key={g.key} open={wide && g.cardIds.length > 0 && g.cardIds.length <= 8}>
                      <summary>{g.label} <span className="mono">{g.cardIds.length}</span></summary>
                      <ul className="chip-list">
                        {g.cardIds.map((id) => (
                          <li key={id}><button type="button" id={`held-${id}`} className="chip mono" onClick={() => inspect(id, `held-${id}`)} aria-label={`Inspect card ${id}, ${g.label.toLowerCase()}`}>{id}</button></li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
                {s.deckId === 'practice' && s.prediction && target && (
                  <p className="practice-outcome">
                    You predicted it would {s.prediction === 'fall' ? 'fall' : 'stay'}. Card <span className="mono">{target.cardId}</span>{' '}
                    {result.released.includes(target.cardId) ? 'fell.' : 'stayed on the rod.'} Inspect it to see why.
                  </p>
                )}
                <button type="button" className="btn-secondary" onClick={() => sort({ type: 'CHECK' })}>Check result</button>
                {s.check && (
                  <div className="check-report" role="region" aria-label="Check result">
                    {s.check.agree ? (
                      <p>Physical and written results agree for all <span className="mono">{result.searchedCount}</span> cards.</p>
                    ) : (
                      <>
                        <p><strong>Needs review:</strong> the cards that fell and the written answers disagree.</p>
                        <ul>{s.check.discrepancies.map((d, i) => <li key={i}>{discrepancyText(kit, d, byId.get(d.cardId))}</li>)}</ul>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
            <div className="deck-links">
              {s.deckId === 'demo' ? (
                (result || s.phase === 'stale') && (
                  <>
                    <button type="button" className="link-btn" onClick={() => goDeck('practice')}>Practice: The missing notch →</button>
                    <button type="button" className="link-btn" onClick={() => goDeck('abc')}>Try the three-card deck →</button>
                  </>
                )
              ) : (
                <button type="button" className="link-btn" onClick={() => goDeck('demo')}>← Back to the demo deck</button>
              )}
              <a className="link-btn" href="#/kit">Print a paper kit and test it →</a>
            </div>
          </section>

          {setAside.length > 0 && (
            <section className="tray" aria-labelledby="tray-heading">
              <h2 id="tray-heading">Review tray <span className="mono">({setAside.length})</span></h2>
              <p className="hint">Set aside before sorting. Not part of any lift.</p>
              <ul className="tray-list">
                {setAside.map(({ card, reasons }) => (
                  <li key={card.cardId}>
                    <button type="button" id={`tray-${card.cardId}`} className="chip mono" onClick={() => !lifting && inspect(card.cardId, `tray-${card.cardId}`)}
                      aria-label={`Inspect card ${card.cardId}, set aside`}>{card.cardId}</button>
                    <span>{reasons.map(reasonText).join(' ')}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="fine-print">Needlefall is an experimental backup. Physical performance is unverified until tested on real paper.</p>
        </aside>
      </div>

      <div role="status" aria-live="polite" className="sr-only">{result ? announcement(result, setAside.length) : ''}</div>

      {s.inspectId && byId.get(s.inspectId) && (
        <InspectDialog kit={kit} card={byId.get(s.inspectId)!} result={result} rods={result ? result.rods : s.rods} openerId={openerRef.current}
          onClose={() => sort({ type: 'CLOSE_INSPECT' })} revealDiscrepancy={!!result} />
      )}
    </div>
  );
}
