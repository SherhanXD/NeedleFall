// Before/after lift diagram for small decks (R1.4–R1.5, design §8.3). Driven by lift() output, never by hand.
// Cards are drawn apart, left to right = front of the stack to the back, all from the front, clip top-right.
import { CARD_FORMAT, holeCentreX, holeCentreY } from '../../model/geometry';
import { heldByText, liftDetail } from '../../model/text';
import type { CardRecord, Kit, LiftResult, Position } from '../../model/types';
import { CardFaceG } from './CardFace';

export const DIAGRAM = Object.freeze({ scale: 0.45, gapMm: 6, liftMm: 12, rodMm: 4.5 });

export interface DiagramCard { cardId: string; raised: boolean; heldBy: Position[] }

/** Pure layout: a card is raised exactly when the model says it is held. */
export function diagramLayout(cards: readonly CardRecord[], result: LiftResult | null): DiagramCard[] {
  const held = new Map((result?.held ?? []).map((h) => [h.cardId, h.heldBy]));
  return cards.map((c) => ({ cardId: c.cardId, raised: held.has(c.cardId), heldBy: held.get(c.cardId) ?? [] }));
}

export function AbcPanel({ kit, cards, result, rods, title, variant }: {
  kit: Kit; cards: readonly CardRecord[]; result: LiftResult | null; rods: readonly Position[]; title: string; variant: 'print' | 'screen';
}) {
  const s = DIAGRAM.scale;
  const cw = CARD_FORMAT.widthMm * s;
  const ch = CARD_FORMAT.heightMm * s;
  const lift = result ? DIAGRAM.liftMm : 0;
  const width = cards.length * cw + (cards.length - 1) * DIAGRAM.gapMm;
  const top = 7 + (result ? DIAGRAM.liftMm : 2);
  const height = top + ch + 13;
  const ink = variant === 'print' ? '#000' : 'var(--ink)';
  const layout = diagramLayout(cards, result);
  const cy = holeCentreY();
  const punch = CARD_FORMAT.punchMm;
  const rodR = DIAGRAM.rodMm / 2;
  return (
    <svg className="abc-diagram" viewBox={`-2 0 ${width + 4} ${height}`} width={variant === 'print' ? `${width + 4}mm` : undefined} role="img"
      aria-label={result ? `${title}. ${liftDetail(kit, result, cards.map((c) => c.cardId))}` : `${title}. Rods inserted; nothing lifted yet.`}>
      <text x={0} y={4} fontSize={3.4} fontWeight={600} className="svg-text" fill={ink}>{title}</text>
      <line x1={-2} y1={top + ch + 0.4} x2={width + 2} y2={top + ch + 0.4} stroke={ink} strokeWidth={0.6} />
      {layout.map((d, i) => {
        const card = cards[i];
        const x0 = i * (cw + DIAGRAM.gapMm);
        const dy = d.raised ? -lift : 0;
        const rodLift = result ? -lift : 0;
        return (
          <g key={d.cardId} data-card={d.cardId} data-raised={d.raised ? 'yes' : 'no'}>
            <g transform={`translate(${x0} ${top + dy}) scale(${s})`}>
              <CardFaceG kit={kit} holes={card.holes} written={card.written} cardId={card.cardId} variant={variant} />
            </g>
            {rods.map((p) => {
              const hx = x0 + holeCentreX(p) * s;
              // Rods rest against the top of an intact hole when lifted; otherwise at the hole centre.
              const restY = (cy - (punch / 2 - rodR)) * s;
              const y = top + rodLift + (result ? restY : cy * s);
              return <circle key={p} cx={hx} cy={y} r={rodR * s} fill={variant === 'print' ? '#000' : 'var(--rod)'} stroke={ink} strokeWidth={0.2} />;
            })}
            <text x={x0 + cw / 2} y={top + ch + 5} fontSize={3} textAnchor="middle" fontWeight={600} className="svg-text" fill={ink}>
              {card.cardId}{result ? (d.raised ? ` ${heldByText(kit, d.heldBy)}` : ' released') : ''}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
