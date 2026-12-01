// The representative deck (R5.4, R6.6–R6.7, design §4, §8.4). Front view, clipped corner top-right.
// Layers back to front: rods (behind) → cards in depth order → rod front ends. Held cards rise with the rods.
import { CARD_FORMAT, holeCentreX, holeCentreY } from '../../model/geometry';
import type { CardRecord, Kit, LiftResult, Position } from '../../model/types';
import type { LiftStep, Phase } from '../../state/sortMachine';
import { CardFaceG, cardPath } from '../shared/CardFace';

export const STACK = Object.freeze({
  tight: { dx: 1.0, dy: -0.7 },
  exploded: { dx: 18, dy: -10 },
  liftMm: 24,
  rodMm: 4.5,
});

export function DeckStack(props: {
  kit: Kit;
  cards: readonly CardRecord[];
  rods: readonly Position[];
  phase: Phase;
  liftStep: LiftStep | null;
  result: LiftResult | null;
  exploded: boolean;
  label: string;
  onCardClick?: (cardId: string, el: Element) => void;
}) {
  const { kit, cards, rods, phase, liftStep, result, exploded } = props;
  const f = CARD_FORMAT;
  const { dx, dy } = exploded ? STACK.exploded : STACK.tight;
  const n = Math.max(cards.length, 1);
  const lifted = phase === 'lifting' || phase === 'lifted';
  const settled = phase === 'lifted' || liftStep === 'settling';
  const heldSet = new Set(lifted && result ? result.held.map((h) => h.cardId) : []);
  const releasedSet = new Set(lifted && result ? result.released : []);
  const anyHeld = heldSet.size > 0 || !lifted;
  const rise = lifted && anyHeld ? STACK.liftMm : lifted ? STACK.liftMm : 0;
  const cy = holeCentreY();
  const rodLift = rise > 0 ? rise + (f.punchMm - STACK.rodMm) / 2 : 0;
  const depthW = (n - 1) * dx;
  const depthH = (n - 1) * -dy;
  const vbX = -12;
  const vbY = -(depthH + STACK.liftMm + 10);
  const vbW = f.widthMm + depthW + 26;
  const vbH = f.heightMm - vbY + 4;
  const order = cards.map((c, i) => ({ c, i })).reverse(); // back to front

  const rodLine = (p: Position) => {
    const x = holeCentreX(p);
    return { fx: x - 7, fy: cy + 4.9, hx: x, hy: cy, bx: x + depthW + 7, by: cy - depthH - 4.9 };
  };

  return (
    <svg className={`deck-svg ${exploded ? 'deck-svg--exploded' : ''}`} viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`} role="img" aria-label={props.label}>
      <defs>
        <linearGradient id="rodShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4A06F" /><stop offset="1" stopColor="var(--rod)" />
        </linearGradient>
      </defs>
      <ellipse cx={f.widthMm / 2 + depthW / 2} cy={f.heightMm + 1.2} rx={f.widthMm / 2 + depthW / 2 + 6} ry={2.4} className="deck-shadow" />

      {/* Rods behind the cards (shown through holes and above released cards). */}
      <g className="rods" style={{ transform: `translateY(${-rodLift}px)` }} data-rod-lift={rodLift}>
        {rods.map((p) => {
          const r = rodLine(p);
          return <line key={p} x1={r.hx} y1={r.hy} x2={r.bx} y2={r.by} className="rod-body" strokeWidth={STACK.rodMm} strokeLinecap="round" />;
        })}
      </g>

      {order.map(({ c, i }) => {
        const held = heldSet.has(c.cardId);
        const released = releasedSet.has(c.cardId);
        const ty = held ? -rise : 0;
        const hidden = released && settled;
        const front = i === 0;
        const full = front || exploded;
        return (
          <g
            key={c.cardId}
            className={`stack-card ${released ? 'is-released' : ''} ${held ? 'is-held' : ''} ${hidden ? 'is-gone' : ''} ${full && !hidden ? 'is-clickable' : ''}`}
            style={{ transform: `translate(${i * dx}px, ${i * dy + ty}px)` }}
            data-card={c.cardId}
            data-state={held ? 'held' : released ? 'released' : 'resting'}
            onClick={props.onCardClick && full && !hidden ? (e) => props.onCardClick!(c.cardId, e.currentTarget) : undefined}
          >
            {full ? (
              <CardFaceG kit={kit} holes={c.holes} written={c.written} cardId={c.cardId} variant="screen" />
            ) : (
              <path d={cardPath(c.holes, kit.questions.length, f.punchMm, f.notchMm)} fillRule="evenodd" className="stack-edge" />
            )}
            {released && liftStep === 'paused' && <path d={cardPath(c.holes, kit.questions.length, f.punchMm, f.notchMm)} className="release-outline" fill="none" />}
            {exploded && (
              <text x={f.widthMm - 16} y={-1.2} fontSize={4} textAnchor="end" className="svg-mono stack-id">{c.cardId}</text>
            )}
          </g>
        );
      })}

      {/* Rod front ends protrude toward the viewer. */}
      <g className="rods" style={{ transform: `translateY(${-rodLift}px)` }}>
        {rods.map((p) => {
          const r = rodLine(p);
          return (
            <g key={p}>
              <line x1={r.fx} y1={r.fy} x2={r.hx} y2={r.hy} className="rod-body" strokeWidth={STACK.rodMm} strokeLinecap="round" />
              {/* Numbered cap so each rod can be matched to the rod key (R1). */}
              <circle cx={r.fx} cy={r.fy} r={STACK.rodMm * 0.78} className="rod-cap" />
              <text x={r.fx} y={r.fy + 1.25} fontSize={3.6} fontWeight={600} textAnchor="middle" className="svg-mono rod-cap-num">{p}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Magnified top-left corner of a released card: the holes up to the last rod, with numbers, so the notches read at tile size (R1). */
export function TileTop({ kit, card, rods }: { kit: Kit; card: CardRecord; rods: readonly Position[] }) {
  const f = CARD_FORMAT;
  const last = Math.max(2, ...rods);
  const w = Math.min(f.widthMm, holeCentreX(last) + f.pitchMm / 2 + 1);
  const h = f.numberBaselineMm + 2;
  return (
    <svg className="tile-top" viewBox={`-0.6 -0.6 ${w + 0.6} ${h + 0.6}`} aria-hidden="true">
      <path d={cardPath(card.holes, kit.questions.length, f.punchMm, f.notchMm)} fillRule="evenodd" className="tile-paper" />
      {Array.from({ length: Math.min(kit.questions.length, last) }, (_, i) => (
        <text key={i} x={holeCentreX(i + 1)} y={f.numberBaselineMm} fontSize={3.4} textAnchor="middle"
          className={`svg-mono tile-num ${rods.includes((i + 1) as Position) ? 'is-rod' : ''}`}>{i + 1}</text>
      ))}
    </svg>
  );
}
