// Print shell (R16.1, R16.3, R13.5, design §5.3). Each sheet is exactly one US Letter page in mm.
import type { ReactNode } from 'react';
import { LETTER } from '../model/geometry';
import type { Kit } from '../model/types';
import { navigate } from '../ui/router';
import { BODY_TOP_MM } from './calibrationLayout';

export interface SheetSpec {
  key: string;
  body: ReactNode;
  /** Content-area override (cards sheet uses its own offsets). */
  bodyBox?: { x: number; y: number; w: number; h: number };
}

export function legendText(kit: Kit): string {
  return kit.questions.map((q) => `${q.position} ${q.label}`).join(' · ');
}

export function PrintShell(props: {
  docTitle: string;
  kit: Kit;
  orientation: 'portrait' | 'landscape';
  sheets: SheetSpec[];
  onPrint?: () => void;
  toolbarExtra?: ReactNode;
  screenNote?: ReactNode;
}) {
  const { docTitle, kit, orientation, sheets } = props;
  const w = orientation === 'portrait' ? LETTER.widthMm : LETTER.heightMm;
  const h = orientation === 'portrait' ? LETTER.heightMm : LETTER.widthMm;
  const m = LETTER.marginMm;
  const total = sheets.length;
  return (
    <div className="print-root">
      <style>{`@page { size: letter ${orientation}; margin: 0; }`}</style>
      <div className="print-toolbar no-print" role="region" aria-label="Print controls">
        <a href="#/kit" onClick={(e) => { e.preventDefault(); navigate('/kit'); }}>← Back to Make a kit</a>
        <h1 className="print-toolbar-title">{docTitle}</h1>
        <button type="button" className="btn-primary" onClick={() => { props.onPrint?.(); window.print(); }}>
          Print / Save as PDF
        </button>
        <p className="print-reminder">
          <strong>Print at actual size / 100%.</strong> Turn off "Fit to page". US Letter, {orientation}. Background graphics can stay off.
        </p>
        {props.toolbarExtra}
      </div>
      {props.screenNote && <div className="print-screen-note no-print">{props.screenNote}</div>}
      <div className="sheets">
        {sheets.map((s, i) => {
          const box = s.bodyBox ?? { x: m, y: BODY_TOP_MM, w: w - 2 * m, h: h - BODY_TOP_MM - m };
          return (
            <section
              key={s.key}
              className="sheet"
              style={{ width: `${w}mm`, height: `${h}mm` }}
              aria-label={`${docTitle}, page ${i + 1} of ${total}`}
              data-sheet={i + 1}
            >
              <div className="sheet-head" style={{ left: `${m}mm`, right: `${m}mm`, top: '4mm' }}>
                <span>Needlefall · {kit.title}</span>
                <span className="mono">KIT {kit.kitId} · {kit.formatVersion}</span>
              </div>
              <div className="sheet-legend" style={{ left: `${m}mm`, right: `${m}mm`, top: '8.2mm' }}>
                Legend: {legendText(kit)}
              </div>
              <div className="sheet-body" style={{ left: `${box.x}mm`, top: `${box.y}mm`, width: `${box.w}mm`, height: `${box.h}mm` }}>
                {s.body}
              </div>
              <div className="sheet-foot" style={{ left: `${m}mm`, right: `${m}mm`, bottom: '5mm' }}>
                <span>{docTitle} · Page {i + 1} of {total}</span>
                <span>Experimental backup: physical performance unverified</span>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
