// Notching guide + alignment check, sorting sheet, manual review sheet (R16.2–R16.4, design §11 items 4–6).
import { CARD_FORMAT } from '../model/geometry';
import { ABC_CARDS } from '../model/data/demo';
import type { Kit } from '../model/types';
import { CardFaceG } from '../ui/shared/CardFace';
import { AbcDiagramPrint } from './Cards';
import type { SheetSpec } from './PrintShell';

function MiniCard({ kit, holes, written, id, scale = 0.62 }: { kit: Kit; holes?: Parameters<typeof CardFaceG>[0]['holes']; written?: Parameters<typeof CardFaceG>[0]['written']; id?: string; scale?: number }) {
  const w = CARD_FORMAT.widthMm * scale;
  const h = CARD_FORMAT.heightMm * scale;
  return (
    <svg className="mm-svg" width={`${w + 2}mm`} height={`${h + 2}mm`} viewBox={`-1 -1 ${CARD_FORMAT.widthMm + 2} ${CARD_FORMAT.heightMm + 2}`} aria-hidden="true">
      <CardFaceG kit={kit} variant="print" holes={holes} written={written} cardId={id} />
    </svg>
  );
}

export function NotchingGuideSheets({ kit }: { kit: Kit }): SheetSpec[] {
  const exampleKit = kit;
  const a = ABC_CARDS[0];
  const n = kit.questions.length;
  const aHoles = Array.from({ length: n }, (_, i) => (i < 2 ? a.holes[i] : 'intact'));
  const aWritten = Array.from({ length: n }, (_, i) => (i < 2 ? a.written[i] : 'no'));
  return [
    {
      key: 'notch1',
      body: (
        <div className="doc">
          <h2>Notching guide</h2>
          <p>The printer only marks where holes and notches go. <strong>You punch every hole and cut every Yes notch by hand.</strong> Hold every card face toward you with the clipped corner at the top right.</p>
          <h3>Step 1 · Punch every hole</h3>
          <p>Punch every printed circle on every card, whether the answer will be Yes or No. Do this before writing anything.</p>
          <h3>Step 2 · Write the answers</h3>
          <p>Write the card ID. For every question, circle <strong>Y</strong>, <strong>N</strong> or <strong>?</strong>. If you do not know, circle ?. Never leave a question blank.</p>
          <h3>Step 3 · Cut Yes notches only</h3>
          <p>For each circled Y, cut along both dashed lines from the hole straight up to the top edge and remove the strip. Never cut for N or ?. A closed hole cannot tell No from unanswered, so only a cut means Yes.</p>
          <h3>Step 4 · Set aside cards that need review</h3>
          <p>If a card has any ? or a torn or half-cut hole, tick <strong>Set aside for review</strong>, write the reason, and put it in the review envelope. These cards are not sorted with rods; check them by hand.</p>
          <div className="guide-figs">
            <figure><MiniCard kit={exampleKit} /><figcaption>Blank card: solid circle = punch every hole; dashed lines = cut only for Y.</figcaption></figure>
            <figure><MiniCard kit={exampleKit} holes={aHoles} written={aWritten} id="A" /><figcaption>Card A after step 3: Y for questions 1 and 2, so holes 1 and 2 are notched to the top edge. The others stay closed.</figcaption></figure>
          </div>
        </div>
      ),
    },
    {
      key: 'notch2',
      body: (
        <div className="doc">
          <h2>Alignment check (do this before writing any answers)</h2>
          <ol>
            <li>Punch all the blank cards (step 1 only).</li>
            <li>Stack them all facing you, clipped corners together at the top right. Tap the stack on the table until the edges are level.</li>
            <li>Push a rod through each hole position in turn, from the front of the stack to the back.</li>
            <li>The rod must pass through every card freely. If it sticks, find the card that is out of line and re-punch or replace it.</li>
            <li>Only when every position passes: write answers (step 2) and cut notches (step 3).</li>
          </ol>
          <p>Write the result here: Positions checked ______ · All passed ☐ yes ☐ no · Cards replaced ______ · Date ______</p>
          <h3>Why it matters</h3>
          <p>A card punched out of line can hold a rod even when its notch is cut, or block the rod for every card behind it. The alignment check finds this before any record depends on it.</p>
          <p className="note">This check is a physical observation. The software cannot verify it; record it in the verification log.</p>
        </div>
      ),
    },
  ];
}

export function SortingSheet({ kit }: { kit: Kit }): SheetSpec {
  void kit;
  return {
    key: 'sorting',
    body: (
      <div className="doc">
        <h2>Sorting sheet (power off)</h2>
        <ol>
          <li>Take the review-envelope cards out. They are not sorted with rods.</li>
          <li>Stand the deck on its long bottom edge, every card facing you, clipped corners together at the top right. Tap it level.</li>
          <li>Push one rod through the hole for each question, from front to back. Use one or two rods.</li>
          <li>Lift both rods together, slowly, about 3 cm.</li>
          <li>Cards that stay on the table were <strong>released</strong>: they match. Every card that rose was <strong>held</strong> by at least one rod.</li>
          <li>Write the released card IDs and the count in the log below.</li>
          <li>Lower the deck, drop the released cards back in, and pull the rods out.</li>
        </ol>
        <p className="note">A closed hole can mean No or unanswered. That is why cards with a ? are set aside before sorting.</p>
        <AbcDiagramPrint />
        <h3>Sort log</h3>
        <table>
          <thead><tr><th>Question asked</th><th>Rod holes</th><th>Released card IDs</th><th>Count</th><th>Time</th></tr></thead>
          <tbody>{Array.from({ length: 4 }, (_, i) => <tr key={i}><td className="blank" /><td /><td /><td /><td /></tr>)}</tbody>
        </table>
      </div>
    ),
  };
}

export function ReviewSheet({ kit }: { kit: Kit }): SheetSpec {
  void kit;
  return {
    key: 'review',
    body: (
      <div className="doc">
        <h2>Manual review sheet</h2>
        <p>One row per card set aside. Check each card by hand: read the written answers and look at every hole. Do not cut or re-punch until the resolution is agreed.</p>
        <table>
          <thead><tr><th style={{ width: '14%' }}>Card ID</th><th style={{ width: '30%' }}>Reason (? answer, torn hole, …)</th><th style={{ width: '24%' }}>What was checked</th><th style={{ width: '22%' }}>Resolution</th><th>Initials</th></tr></thead>
          <tbody>{Array.from({ length: 18 }, (_, i) => <tr key={i}><td className="blank" /><td /><td /><td /><td /></tr>)}</tbody>
        </table>
      </div>
    ),
  };
}
