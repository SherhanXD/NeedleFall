// Trial materials: plain record table, answer key, A/B/C paper trial sheet, fresh-volunteer worksheet
// (R22, E1, design §11 items 7–10). Every result cell is printed empty.
import { DEMO_CARDS } from '../model/data/demo';
import { triage } from '../model/triage';
import type { Kit } from '../model/types';
import type { SheetSpec } from './PrintShell';
import { PAIR_METHOD_ORDER, answerKey, queryLabel, suggestedPairs } from './answerKey';

const word = (w: string) => (w === 'yes' ? 'Yes' : w === 'no' ? 'No' : 'Unknown');

export function RecordTableSheet({ kit }: { kit: Kit }): SheetSpec {
  const aside = new Set(triage(DEMO_CARDS).setAside.map((s) => s.card.cardId));
  const unclear = DEMO_CARDS.filter((c) => c.holes.includes('unclear'));
  return {
    key: 'records',
    body: (
      <div className="doc">
        <h2>Record table: plain, unsorted ({DEMO_CARDS.length} fictional records)</h2>
        <p className="note">Fictional: for practice and trials only. Rows are in deck order, not grouped or sorted by any answer. Use it for intake (copy each row onto a card) and as the table method in the trial.</p>
        <table className="record-table">
          <thead><tr><th>#</th><th>Card ID</th>{kit.questions.map((q) => <th key={q.position}>{q.position} {q.short}</th>)}</tr></thead>
          <tbody>
            {DEMO_CARDS.map((c, i) => (
              <tr key={c.cardId}><td className="mono">{i + 1}</td><td className="mono">{c.cardId}</td>{c.written.map((w, j) => <td key={j}>{word(w)}</td>)}</tr>
            ))}
          </tbody>
        </table>
        <p className="note">
          Intake notes: {unclear.map((c) => `${c.cardId}: after notching, tear hole ${c.holes.indexOf('unclear') + 1} so it is unclear (a practice review case).`).join(' ')}{' '}
          Cards with an Unknown answer or an unclear hole go in the review envelope ({[...aside].length} cards in this set).
        </p>
      </div>
    ),
  };
}

export function AnswerKeySheet({ kit }: { kit: Kit }): SheetSpec {
  const key = answerKey();
  const pairs = suggestedPairs(key.rows);
  return {
    key: 'answers',
    body: (
      <div className="doc">
        <h2>Answer key: third person only</h2>
        <p><strong>Do not show this sheet to the volunteer.</strong> Computed from the written answers of the {key.searchedCount} cards in the sorting deck. Set aside and excluded: {key.setAside.join(', ')}.</p>
        <table>
          <thead><tr><th>Query</th><th>Conditions</th><th>Expected count</th><th>Matching card IDs</th></tr></thead>
          <tbody>
            {key.rows.map((r) => (
              <tr key={r.positions.join('+')}><td>{queryLabel(kit, r.positions)}</td><td className="mono">{r.conditions}</td><td className="mono">{r.count}</td><td className="mono">{r.ids.join(' ') || '(none)'}</td></tr>
            ))}
          </tbody>
        </table>
        <h3>Building four matched pairs (after intake)</h3>
        <p>Pick 8 different queries as 4 pairs. In each pair both queries have the same number of conditions and about the same expected count. Assign one query in each pair to Rods and the other to Table. The worksheet alternates which method goes first.</p>
        <p>Possible pairs, from closest counts (you decide):</p>
        <ul>{pairs.map(([a, b]) => <li key={a.positions.join() + b.positions.join()}>{queryLabel(kit, a.positions)} ({a.count}) with {queryLabel(kit, b.positions)} ({b.count}), {a.conditions} condition{a.conditions > 1 ? 's' : ''}</li>)}</ul>
        <p className="note">Check returned IDs after each run without revealing this key. Results describe one volunteer's observation.</p>
      </div>
    ),
  };
}

export function AbcTrialSheet({ kit }: { kit: Kit }): SheetSpec {
  void kit;
  const lifts = [
    { name: 'Ride rod only (hole 1)', expected: 'A, B' },
    { name: 'Interpreter rod only (hole 2)', expected: 'A, C' },
    { name: 'Both rods (holes 1 and 2)', expected: 'A' },
  ];
  return {
    key: 'abc-trial',
    body: (
      <div className="doc">
        <h2>A/B/C paper trial</h2>
        <p><strong>Materials:</strong> 3 index cards or printed blank cards, a one-hole punch, scissors, 2 blunt rods. Hand-marked cards are fine.</p>
        <ol>
          <li>Hold each card face toward you; clip or mark the top-right corner. Mark hole 1 (Ride) and hole 2 (Interpreter) near the top edge.</li>
          <li>Punch both holes on all three cards.</li>
          <li>Card A: cut notches at holes 1 and 2. Card B: notch at hole 1 only. Card C: notch at hole 2 only.</li>
          <li>Stack A (front), B, C (back), all facing you, corners together. Push the rods through from front to back.</li>
          <li>Lift each way below. Write what stayed on the table (released) and what rose (held, and by which rod).</li>
        </ol>
        <table>
          <thead><tr><th>Lift</th><th>Expected released</th><th>Observed released</th><th>Observed held (and which rod)</th><th>Sticking / notes</th></tr></thead>
          <tbody>{lifts.map((l) => <tr key={l.name}><td>{l.name}</td><td>{l.expected}</td><td className="blank" /><td /><td /></tr>)}</tbody>
        </table>
        <p>Expected with both rods: B is held by the Interpreter rod, C by the Ride rod.</p>
        <p>Date ________ · Card stock ____________ · Punch ________ · Rods ____________ · Observer code ____</p>
        <p className="note">Record the result in the verification log (PHYS-4). It stays Unverified until observed.</p>
      </div>
    ),
  };
}

/** Page 2 of the first physical test packet (R4): how to run it, plus one blank results form for scale, gauges and A/B/C. */
export function FirstTestResultsSheet({ kit }: { kit: Kit }): SheetSpec {
  void kit;
  const lifts = [
    { name: 'Ride rod only (hole 1)', expected: 'A, B' },
    { name: 'Interpreter rod only (hole 2)', expected: 'A, C' },
    { name: 'Both rods (holes 1 and 2)', expected: 'A' },
  ];
  return {
    key: 'first-test-results',
    body: (
      <div className="doc first-test">
        <h2>First physical test: results form</h2>
        <p><strong>You need:</strong> the calibration sheet (page 1, printed at Actual size / 100%), a mm ruler, your one-hole punch, scissors, 2 blunt rods, 3 index cards or blank cards, 5 more blank cards and a paperclip.</p>
        <ol>
          <li><strong>Scale.</strong> Measure both 50 mm bars on page 1. If either is not 50 ± 0.5 mm, fix the printer scale and reprint before anything else.</li>
          <li><strong>Gauges A–D.</strong> Follow page 1. Gauge B's NO-GO is a provisional bench check; ladder widths are template sizes unless you measure your cuts.</li>
          <li><strong>A/B/C cards.</strong> Hold each card face toward you, clipped corner top right; hole 1 = Ride, hole 2 = Interpreter. Punch both holes on all three. Notch A at 1 and 2, B at 1 only, C at 2 only. Stack A (front), B, C, corners together; rods through front to back; lift each way below.</li>
        </ol>
        <h3>Scale and gauges</h3>
        <table>
          <tbody>
            <tr><th style={{ width: '42%' }}>Horizontal 50 mm bar measured</th><td className="blank">____________ mm</td></tr>
            <tr><th>Vertical 50 mm bar measured</th><td className="blank">____________ mm</td></tr>
            <tr><th>A · smallest whole ring</th><td className="blank">____________ mm</td></tr>
            <tr><th>B · GO: rod slides through a punched hole</th><td className="blank">pass / fail (circle)</td></tr>
            <tr><th>B · NO-GO bench check (5 cards clipped on)</th><td className="blank">held / tore or fell (circle)</td></tr>
            <tr><th>C · narrowest notch the strip drops from freely</th><td className="blank">____________ mm · cuts measured: yes / no</td></tr>
            <tr><th>D · narrowest slot the rod drops into</th><td className="blank">____________ mm</td></tr>
          </tbody>
        </table>
        <h3>A/B/C lifts</h3>
        <table>
          <thead><tr><th>Lift</th><th>Expected released</th><th>Released IDs (stayed down)</th><th>Held, and by which rod</th><th>Sticking / notes</th></tr></thead>
          <tbody>{lifts.map((l) => <tr key={l.name}><td>{l.name}</td><td>{l.expected}</td><td className="blank" /><td /><td /></tr>)}</tbody>
        </table>
        <p>Date ________ · Card stock ____________ · Punch ________ · Rods ____________ · Observer code ____</p>
        <p className="note">Leave a cell blank if you did not observe it. Send these values back to be recorded; nothing is pre-filled. A pass here describes these cards only, not a full deck.</p>
      </div>
    ),
  };
}

export function VolunteerWorksheetSheets({ kit }: { kit: Kit }): SheetSpec[] {
  void kit;
  const runs = PAIR_METHOD_ORDER.flatMap((order, p) => order.map((m, k) => ({ pair: p + 1, run: p * 2 + k + 1, method: m })));
  return [
    {
      key: 'vol1',
      body: (
        <div className="doc">
          <h2>Fresh-volunteer trial: page 1 (setup and preparation)</h2>
          <p><strong>Roles (codes only, no names):</strong> V volunteer ____ · U preparer ____ · T third person ____ · Date ______</p>
          <p><strong>Conditions:</strong> stock ________ · punch ______ mm · rod ________ (slot ____ mm) · notch variant ______ · calibration done ☐</p>
          <p>V has not seen the app. V uses only the printed instructions. U prepares the other {DEMO_CARDS.length - 5} cards beforehand.</p>
          <h3>Preparation: V prepares 5 cards, timing each one</h3>
          <table>
            <thead><tr><th>#</th><th>Card ID</th><th>Start</th><th>Stop</th><th>Seconds</th><th>Problems</th></tr></thead>
            <tbody>{[1, 2, 3, 4, 5].map((i) => <tr key={i}><td className="mono">{i}</td><td className="blank" /><td /><td /><td /><td /></tr>)}</tbody>
          </table>
          <h3>Setup (before the first query; not part of any query time)</h3>
          <table>
            <thead><tr><th>Start</th><th>Stop</th><th>Seconds</th><th>What was done (align deck, alignment check, lay out table)</th></tr></thead>
            <tbody><tr><td className="blank" /><td /><td /><td /></tr></tbody>
          </table>
          <h3>Unclear instructions (V's words)</h3>
          <table><tbody>{[1, 2, 3, 4].map((i) => <tr key={i}><td className="blank" /></tr>)}</tbody></table>
        </div>
      ),
    },
    {
      key: 'vol2',
      body: (
        <div className="doc">
          <h2>Fresh-volunteer trial: page 2 (eight timed runs)</h2>
          <p><strong>Timing rule (both methods):</strong> start when V sees the query; stop when V commits the answer by saying or writing "done" with the IDs. Inserting and lifting rods counts as rod search time.</p>
          <p><strong>Queries:</strong> after intake, T writes 8 different queries as 4 matched pairs (same number of conditions, about the same expected count). Within each pair, one query goes to Rods and the other to Table. The method that goes first alternates, as printed.</p>
          <table>
            <thead><tr><th>Pair</th><th>Run</th><th>Method</th><th>Query (T writes)</th><th>Cond.</th><th>Start</th><th>Stop</th><th>Sec.</th><th>IDs returned</th></tr></thead>
            <tbody>{runs.map((r) => <tr key={r.run}><td className="mono">{r.pair}</td><td className="mono">{r.run}</td><td>{r.method}</td><td className="blank" /><td /><td /><td /><td /><td /></tr>)}</tbody>
          </table>
          <h3>Checked by T after each run, against the answer key, without showing the key</h3>
          <table>
            <thead><tr><th>Run</th><th>Missed</th><th>Extra</th><th>Sticking (card ID)</th><th>Orientation mistake</th><th>Notes</th></tr></thead>
            <tbody>{runs.map((r) => <tr key={r.run}><td className="mono">{r.run}</td><td className="blank" /><td /><td /><td /><td /></tr>)}</tbody>
          </table>
          <p className="note">Results describe one volunteer's observation, not a general performance claim.</p>
        </div>
      ),
    },
  ];
}
