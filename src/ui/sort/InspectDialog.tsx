// Inspection (R9, R12.5, design §14). Native <dialog>; focus returns to the opener by element ID.
import { useEffect, useRef } from 'react';
import { reasonText, reviewReasons } from '../../model/triage';
import { discrepancySentence, heldInspectText, holeLine, releasedInspectText } from '../../model/text';
import type { CardRecord, Kit, LiftResult, Position } from '../../model/types';
import { CardFace } from '../shared/CardFace';

export function InspectDialog({ kit, card, result, rods, openerId, onClose, revealDiscrepancy }: {
  kit: Kit;
  card: CardRecord;
  result: LiftResult | null;
  rods: readonly Position[];
  openerId: string | null;
  onClose: () => void;
  revealDiscrepancy: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) {
      try { d.showModal(); } catch { d.setAttribute('open', ''); }
    }
    const closeBtn = d.querySelector<HTMLButtonElement>('.dialog-close');
    closeBtn?.focus();
    return () => {
      // Return focus to the control that opened the panel; fall back to the result heading.
      const opener = openerId ? document.getElementById(openerId) : null;
      (opener ?? document.getElementById('result-heading'))?.focus();
    };
  }, [openerId]);

  const held = result?.held.find((h) => h.cardId === card.cardId);
  const released = result?.released.includes(card.cardId);
  const reasons = reviewReasons(card);
  const positions = (rods.length ? [...rods] : kit.questions.map((q) => q.position)).sort((a, b) => a - b);
  const status = reasons.length
    ? `Set aside for review: ${reasons.map(reasonText).join(' ')}`
    : held ? heldInspectText(kit, held.heldBy, card.holes)
    : released ? releasedInspectText(kit, result!.rods)
    : 'Not lifted yet.';
  const explanation = revealDiscrepancy && held ? held.heldBy.map((p) => discrepancySentence(kit, p, card)).find(Boolean) : null;

  return (
    <dialog
      ref={ref}
      className="inspect"
      aria-labelledby="inspect-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="inspect-inner">
        <div className="inspect-head">
          <button type="button" className="dialog-close btn-quiet" onClick={onClose}>Close</button>
          <h2 id="inspect-title">Card <span className="mono">{card.cardId}</span></h2>
        </div>
        <p className="inspect-status"><strong>{status}</strong></p>
        <CardFace kit={kit} holes={card.holes} written={card.written} cardId={card.cardId} variant="screen" highlight={result ? result.rods : []}
          title={`Card ${card.cardId} seen from the front, clipped corner top-right`} className="inspect-card" />
        <ul className="inspect-lines">
          {positions.map((p) => <li key={p}>{holeLine(kit, p, card)}</li>)}
        </ul>
        {explanation && <p className="inspect-why" role="note"><strong>Why it stayed:</strong> {explanation}</p>}
        <p className="hint">A closed hole cannot tell No from unanswered. Only a cut notch means Yes.</p>
      </div>
    </dialog>
  );
}
