// Blank cards (4-up Letter landscape) and the worked A/B/C example (R16.2, R16.4–R16.5, design §5.3, §11).
import { CARD_FORMAT, CARD_SHEET, LETTER } from '../model/geometry';
import { ABC_CARDS, DEMO_KIT } from '../model/data/demo';
import { lift } from '../physical/lift';
import { liftDetail } from '../model/text';
import type { Kit, Position } from '../model/types';
import { CardFaceG } from '../ui/shared/CardFace';
import { AbcPanel } from '../ui/shared/AbcDiagram';
import { BODY_TOP_MM } from './calibrationLayout';
import type { SheetSpec } from './PrintShell';

const TICK = CARD_SHEET.cropTickMm;
const PAD = TICK + 1;

function CropTicks() {
  const W = CARD_SHEET.blockWidthMm;
  const H = CARD_SHEET.blockHeightMm;
  const xs = [0, CARD_FORMAT.widthMm, W];
  const ys = [0, CARD_FORMAT.heightMm, H];
  return (
    <g stroke="#000" strokeWidth={0.2}>
      {xs.map((x) => <g key={`x${x}`}><line x1={x} y1={-TICK} x2={x} y2={-1} /><line x1={x} y1={H + 1} x2={x} y2={H + TICK} /></g>)}
      {ys.map((y) => <g key={`y${y}`}><line x1={-TICK} y1={y} x2={-1} y2={y} /><line x1={W + 1} y1={y} x2={W + TICK} y2={y} /></g>)}
    </g>
  );
}

/** The 254.0 × 152.4 mm card block, positioned by CARD_SHEET offsets (not the default body box). */
function cardBlockBox() {
  return { x: CARD_SHEET.offsetXMm - PAD, y: CARD_SHEET.offsetYMm - PAD, w: CARD_SHEET.blockWidthMm + 2 * PAD, h: CARD_SHEET.blockHeightMm + 2 * PAD };
}

function CardBlock({ children }: { children: React.ReactNode }) {
  const W = CARD_SHEET.blockWidthMm;
  const H = CARD_SHEET.blockHeightMm;
  return (
    <svg className="mm-svg" width={`${W + 2 * PAD}mm`} height={`${H + 2 * PAD}mm`} viewBox={`${-PAD} ${-PAD} ${W + 2 * PAD} ${H + 2 * PAD}`} aria-hidden="true">
      {children}
      <CropTicks />
    </svg>
  );
}

const cell = (i: number) => ({ x: (i % CARD_SHEET.cols) * CARD_FORMAT.widthMm, y: Math.floor(i / CARD_SHEET.cols) * CARD_FORMAT.heightMm });

export function BlankCardsSheets({ kit, sheets, notchMm }: { kit: Kit; sheets: number; notchMm?: number }): SheetSpec[] {
  return Array.from({ length: sheets }, (_, s) => ({
    key: `cards${s}`,
    bodyBox: cardBlockBox(),
    body: (
      <CardBlock>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} className="card-cell" transform={`translate(${cell(i).x} ${cell(i).y})`}>
            <CardFaceG kit={kit} variant="print" notchMm={notchMm} />
          </g>
        ))}
      </CardBlock>
    ),
  }));
}

export function blankCardsNote(): string {
  return `Cut on the solid lines. Each card is ${CARD_FORMAT.widthMm} × ${CARD_FORMAT.heightMm} mm. Punch every circle; cut the dashed notch lines only for a Y.`;
}

export function WorkedExampleSheet({ kit }: { kit: Kit }): SheetSpec {
  void kit;
  const k = DEMO_KIT; // The worked example always uses the demo mapping (Ride = 1, Interpreter = 2).
  const rods: Position[] = [1, 2];
  const both = lift('abc', k.kitKey, k.questions.length, ABC_CARDS, rods);
  return {
    key: 'example',
    bodyBox: { x: (LETTER.heightMm - (CARD_FORMAT.widthMm * 2 + 1)) / 2, y: BODY_TOP_MM, w: CARD_FORMAT.widthMm * 2 + 1, h: LETTER.widthMm - BODY_TOP_MM - LETTER.marginMm },
    body: (
      <div className="doc worked">
        <div className="worked-grid">
          <svg className="mm-svg" width={`${CARD_FORMAT.widthMm * 2 + 1}mm`} height={`${CARD_FORMAT.heightMm + 1}mm`} viewBox={`-0.5 -0.5 ${CARD_FORMAT.widthMm * 2 + 1} ${CARD_FORMAT.heightMm + 1}`} aria-label="Cards A and B, filled in and cut">
            {ABC_CARDS.slice(0, 2).map((c, i) => (
              <g key={c.cardId} transform={`translate(${i * CARD_FORMAT.widthMm} 0)`}>
                <CardFaceG kit={k} variant="print" holes={c.holes} written={c.written} cardId={c.cardId} />
              </g>
            ))}
          </svg>
        </div>
        <div className="worked-row">
          <svg className="mm-svg" width={`${CARD_FORMAT.widthMm + 1}mm`} height={`${CARD_FORMAT.heightMm + 1}mm`} viewBox={`-0.5 -0.5 ${CARD_FORMAT.widthMm + 1} ${CARD_FORMAT.heightMm + 1}`} aria-label="Card C, filled in and cut">
            <CardFaceG kit={k} variant="print" holes={ABC_CARDS[2].holes} written={ABC_CARDS[2].written} cardId={ABC_CARDS[2].cardId} />
          </svg>
          <div className="worked-text">
            <h2>Worked example: A, B and C</h2>
            <ol>
              <li>Every hole was punched first, on every card.</li>
              <li>Answers were circled: A says Yes to 1 and 2. B says Yes to 1 only. C says Yes to 2 only. Everything else is N.</li>
              <li>Only then were notches cut, and only for a circled Y: A at holes 1 and 2, B at hole 1, C at hole 2.</li>
            </ol>
            <p><strong>Ride rod only (hole 1):</strong> A and B are released. <strong>Interpreter rod only (hole 2):</strong> A and C are released.</p>
            <p><strong>Both rods:</strong> {liftDetail(k, both, ABC_CARDS.map((c) => c.cardId))}</p>
            <p className="note">The notches above are drawn as already cut: the gap in the top edge is the notch.</p>
          </div>
        </div>
      </div>
    ),
  };
}

export function AbcDiagramPrint() {
  const k = DEMO_KIT;
  const rods: Position[] = [1, 2];
  const both = lift('abc', k.kitKey, k.questions.length, ABC_CARDS, rods);
  return (
    <div className="abc-print">
      <AbcPanel kit={k} cards={ABC_CARDS} result={null} rods={rods} title="Before: both rods pushed through, front to back" variant="print" />
      <AbcPanel kit={k} cards={ABC_CARDS} result={both} rods={rods} title="After: both rods lifted together" variant="print" />
      <p className="note"><strong>{liftDetail(k, both, ABC_CARDS.map((c) => c.cardId))}</strong> Cards are drawn apart left to right (front of the stack to the back), all seen from the front.</p>
    </div>
  );
}
