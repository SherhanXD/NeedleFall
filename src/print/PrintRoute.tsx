// Print routes: #/print/<doc>?kit=draft (default: the demo kit). One document per route, one @page size each.
import type { ReactNode } from 'react';
import { DEMO_KIT } from '../model/data/demo';
import { hasErrors, validateKit } from '../kit/validate';
import { draftKit, useSession } from '../state/session';
import type { Kit } from '../model/types';
import { PrintShell, type SheetSpec } from './PrintShell';
import { CalibrationSheet } from './Calibration';
import { CalibrationPanel } from './CalibrationPanel';
import { AbcDiagramPrint, BlankCardsSheets, WorkedExampleSheet } from './Cards';
import { NotchingGuideSheets, ReviewSheet, SortingSheet } from './Guides';
import { AbcTrialSheet, AnswerKeySheet, FirstTestResultsSheet, RecordTableSheet, VolunteerWorksheetSheets } from './Trial';

export interface PrintDocDef {
  slug: string;
  title: string;
  orientation: 'portrait' | 'landscape';
  /** Demo-only documents use the demo records and always print with the demo kit. */
  demoOnly?: boolean;
  /** Group shown in Make a kit (R4). */
  group: 'start' | 'kit' | 'teach' | 'trial' | 'third';
}

/** Print order for a kit (hand-off messages and the Make a kit list use this order). */
export const PRINT_DOCS: readonly PrintDocDef[] = [
  { slug: 'first-test', title: 'First physical test (calibration sheet + results form)', orientation: 'portrait', demoOnly: true, group: 'start' },
  { slug: 'calibration', title: 'Calibration sheet', orientation: 'portrait', group: 'kit' },
  { slug: 'cards', title: 'Blank cards', orientation: 'landscape', group: 'kit' },
  { slug: 'notching', title: 'Notching guide and alignment check', orientation: 'portrait', group: 'kit' },
  { slug: 'sorting', title: 'Sorting sheet', orientation: 'portrait', group: 'kit' },
  { slug: 'review', title: 'Manual review sheet', orientation: 'portrait', group: 'kit' },
  { slug: 'example', title: 'Worked example (A/B/C)', orientation: 'landscape', demoOnly: true, group: 'teach' },
  { slug: 'abc-trial', title: 'A/B/C paper trial sheet', orientation: 'portrait', demoOnly: true, group: 'teach' },
  { slug: 'records', title: 'Record table (plain, unsorted)', orientation: 'portrait', demoOnly: true, group: 'trial' },
  { slug: 'volunteer', title: 'Fresh-volunteer trial worksheet', orientation: 'portrait', demoOnly: true, group: 'trial' },
  { slug: 'answers', title: 'Answer key (third person only)', orientation: 'portrait', demoOnly: true, group: 'third' },
];

export function PrintRoute({ doc, query }: { doc: string; query: URLSearchParams }) {
  const { state, dispatch } = useSession();
  const def = PRINT_DOCS.find((d) => d.slug === doc);
  const wantDraft = query.get('kit') === 'draft' && !def?.demoOnly;
  const draft = draftKit(state.draft);
  const draftOk = !hasErrors(validateKit(state.draft.title, state.draft.questions));
  const kit: Kit = wantDraft && draftOk ? draft : DEMO_KIT;

  if (!def) {
    return (
      <div className="print-root">
        <div className="print-toolbar">
          <h1 className="print-toolbar-title">Print documents</h1>
          <ul>{PRINT_DOCS.map((d) => <li key={d.slug}><a href={`#/print/${d.slug}`}>{d.title}</a></li>)}</ul>
        </div>
      </div>
    );
  }
  if (wantDraft && !draftOk) {
    return (
      <div className="print-root">
        <div className="print-toolbar" role="alert">
          <h1 className="print-toolbar-title">This kit cannot be printed yet</h1>
          <p>Fix the problems listed in Make a kit, then print again.</p>
          <a href="#/kit">← Back to Make a kit</a>
        </div>
      </div>
    );
  }

  let sheets: SheetSpec[] = [];
  let screenNote: ReactNode = null;
  const count = Math.min(10, Math.max(1, Number(query.get('sheets') ?? 8) || 8));
  switch (def.slug) {
    case 'first-test':
      sheets = [{ key: 'cal', body: <CalibrationSheet kit={kit} punchMm={state.calibration.punchMm} /> }, FirstTestResultsSheet({ kit })];
      break;
    case 'calibration':
      sheets = [{ key: 'cal', body: <CalibrationSheet kit={kit} punchMm={state.calibration.punchMm} /> }];
      screenNote = <CalibrationPanel />;
      break;
    case 'cards': sheets = BlankCardsSheets({ kit, sheets: count, notchMm: undefined }); break;
    case 'example': sheets = [WorkedExampleSheet({ kit }), { key: 'example-diagram', body: <div className="doc"><h2>What the rods do with A, B and C</h2><AbcDiagramPrint /></div> }]; break;
    case 'notching': sheets = NotchingGuideSheets({ kit }); break;
    case 'sorting': sheets = [SortingSheet({ kit })]; break;
    case 'review': sheets = [ReviewSheet({ kit })]; break;
    case 'records': sheets = [RecordTableSheet({ kit })]; break;
    case 'answers': sheets = [AnswerKeySheet({ kit })]; break;
    case 'abc-trial': sheets = [AbcTrialSheet({ kit })]; break;
    case 'volunteer': sheets = VolunteerWorksheetSheets({ kit }); break;
  }
  return (
    <PrintShell
      docTitle={def.title}
      kit={kit}
      orientation={def.orientation}
      sheets={sheets}
      screenNote={screenNote}
      onPrint={() => { if (kit.origin === 'custom') dispatch({ type: 'REGISTER_KIT', kit }); }}
    />
  );
}
