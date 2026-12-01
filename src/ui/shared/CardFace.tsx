// One card face for screen and print (R3.2, R13.5, design §5.1–§5.2). Drawn in mm from CARD_FORMAT, front view,
// clipped corner top-right. Open notches are real gaps in the top edge; intact holes are closed circles.
import { CARD_FORMAT, cardOutlinePath, holeCentreX, holeCentreY } from '../../model/geometry';
import { printsHoleTags } from '../../kit/validate';
import type { HoleState, Kit, Position, Written } from '../../model/types';

export interface CardFaceProps {
  kit: Kit;
  /** Omit for a blank printable card (cut guides, nothing filled in). */
  written?: readonly (Written | null)[];
  holes?: readonly (HoleState | null)[];
  cardId?: string;
  punchMm?: number;
  notchMm?: number;
  /** Positions to highlight together with their written answers (inspection). */
  highlight?: readonly Position[];
  variant: 'print' | 'screen';
  reviewTicked?: boolean;
}

function wrapLabel(label: string, max: number): string[] {
  if (label.length <= max) return [label];
  const words = label.split(' ');
  let a = '';
  while (words.length && (a + ' ' + words[0]).trim().length <= max) a = (a + ' ' + words.shift()).trim();
  if (!a) { a = label.slice(0, max); return [a, label.slice(max)]; }
  return [a, words.join(' ')];
}

/** Card outline with open notches cut into the top edge, plus punched holes as even-odd subpaths. */
export function cardPath(holes: readonly (HoleState | null)[] | undefined, n: number, punch: number, notch: number): string {
  const f = CARD_FORMAT;
  const cy = holeCentreY(f);
  const open = holes ? holes.map((h, i) => (h === 'open' && i < n ? i + 1 : 0)).filter(Boolean) : [];
  if (!holes) return cardOutlinePath(f);
  let d = 'M0 0';
  for (const p of open) {
    const x = holeCentreX(p, f);
    const r = punch / 2;
    const nw = notch / 2;
    if (nw < r) {
      // Narrow channel into a wider punched hole: down to where the channel meets the circle, round the hole, back up.
      const yi = cy - Math.sqrt(r * r - nw * nw);
      d += ` H${x - nw} V${yi} A${r} ${r} 0 1 0 ${x + nw} ${yi} V0`;
    } else {
      // Channel at least as wide as the hole: straight sides with a round bottom.
      d += ` H${x - nw} V${cy} A${nw} ${nw} 0 0 0 ${x + nw} ${cy} V0`;
    }
  }
  d += ` H${f.widthMm - f.clipMm} L${f.widthMm} ${f.clipMm} V${f.heightMm} H0 Z`;
  holes.forEach((h, i) => {
    if (i >= n || h === 'open' || h == null) return;
    const x = holeCentreX(i + 1, f);
    const r = punch / 2;
    d += ` M${x - r} ${cy} A${r} ${r} 0 1 0 ${x + r} ${cy} A${r} ${r} 0 1 0 ${x - r} ${cy} Z`;
  });
  return d;
}

export function CardFaceG(p: CardFaceProps) {
  const f = CARD_FORMAT;
  const n = p.kit.questions.length;
  const punch = p.punchMm ?? f.punchMm;
  const notch = p.notchMm ?? f.notchMm;
  const cy = holeCentreY(f);
  const blank = !p.holes;
  const tags = printsHoleTags(p.kit.questions);
  const ink = p.variant === 'print' ? '#000' : 'var(--ink)';
  const hl = new Set(p.highlight ?? []);
  const L = f.legend;

  return (
    <g className={`card-face card-face--${p.variant}`}>
      <path d={cardPath(p.holes, n, punch, notch)} fillRule="evenodd" className="cf-paper" fill={p.variant === 'print' ? 'none' : 'var(--paper)'} stroke={ink} strokeWidth={0.35} />

      {Array.from({ length: f.positions }, (_, i) => {
        const pos = (i + 1) as Position;
        const x = holeCentreX(pos, f);
        if (i >= n) return <circle key={pos} cx={x} cy={cy} r={0.35} fill={ink} aria-hidden="true" />;
        const state = p.holes?.[i] ?? null;
        return (
          <g key={pos}>
            {blank && (
              <>
                <circle cx={x} cy={cy} r={punch / 2} fill="none" stroke={ink} strokeWidth={0.3} />
                <g stroke={ink} strokeWidth={0.2}><line x1={x - 0.8} y1={cy} x2={x + 0.8} y2={cy} /><line x1={x} y1={cy - 0.8} x2={x} y2={cy + 0.8} /></g>
                <g stroke={ink} strokeWidth={0.22} strokeDasharray="0.7 0.5">
                  <line x1={x - notch / 2} y1={0} x2={x - notch / 2} y2={cy} />
                  <line x1={x + notch / 2} y1={0} x2={x + notch / 2} y2={cy} />
                </g>
              </>
            )}
            {state === 'unclear' && (
              <g>
                <circle cx={x} cy={cy} r={punch / 2 + 0.5} fill="none" stroke={ink} strokeWidth={0.3} strokeDasharray="0.6 0.5" />
                <path d={`M${x - 1.5} ${cy - punch / 2 - 0.3} l0.7 -1.2 l0.7 1.2 l0.7 -1.2 l0.7 1.2`} fill="none" stroke={ink} strokeWidth={0.3} />
                <text x={x} y={cy + 1} fontSize={2.6} textAnchor="middle" className="svg-mono" fill={ink}>?</text>
              </g>
            )}
            {hl.has(pos) && (
              <rect x={x - Math.max(punch, notch) / 2 - 1.4} y={-1.4} width={Math.max(punch, notch) + 2.8} height={cy + punch / 2 + 2.8} rx={1}
                fill="none" stroke="var(--rod)" strokeWidth={0.9} className="cf-highlight" />
            )}
            <text x={x} y={f.numberBaselineMm} fontSize={f.numberSizeMm} textAnchor="middle" className="svg-mono" fill={ink}>{pos}</text>
            {tags && (
              <text x={x} y={f.tagBaselineMm} fontSize={f.tagSizeMm} textAnchor="middle" className="svg-text" fill={ink}>{p.kit.questions[i].short}</text>
            )}
          </g>
        );
      })}

      <line x1={f.sideMarginMm} y1={f.topRuleMm} x2={f.widthMm - f.sideMarginMm} y2={f.topRuleMm} stroke={ink} strokeWidth={0.25} />
      <rect x={f.idBox.x} y={f.idBox.y} width={f.idBox.w} height={f.idBox.h} fill="none" stroke={ink} strokeWidth={0.3} />
      <text x={f.idBox.x + 1} y={f.idBox.y + 2.6} fontSize={1.9} className="svg-text" fill={ink}>Card ID</text>
      {p.cardId && <text x={f.idBox.x + 12} y={f.idBox.y + 5.6} fontSize={4.2} fontWeight={600} className="svg-mono" fill={ink}>{p.cardId}</text>}
      <text x={f.kitLine.xRight} y={f.kitLine.baseline} fontSize={f.kitLine.sizeMm} textAnchor="end" className="svg-mono" fill={ink}>KIT {p.kit.kitId} · {p.kit.formatVersion}</text>
      <text x={f.kitLine.xRight} y={f.idBox.y + 1.6} fontSize={1.9} textAnchor="end" className="svg-text" fill={ink}>Clipped corner top-right · face front</text>

      {Array.from({ length: L.rows * 2 }, (_, i) => {
        const col = i < L.rows ? 0 : 1;
        const row = i % L.rows;
        const pos = (i + 1) as Position;
        const x0 = L.colX[col];
        const top = L.top + row * L.rowH;
        const q = p.kit.questions[i];
        const boxX = x0 + L.colW - 3 * (L.boxMm + 1.1);
        const lines = q ? wrapLabel(q.label, 22) : ['—'];
        const w = p.written?.[i] ?? null;
        return (
          <g key={`row${pos}`}>
            {row > 0 && <line x1={x0} y1={top} x2={x0 + L.colW} y2={top} stroke={ink} strokeWidth={0.12} />}
            <text x={x0 + 0.4} y={top + 5.4} fontSize={2.8} fontWeight={600} className="svg-mono" fill={ink}>{pos}</text>
            {lines.map((t, li) => (
              <text key={li} x={x0 + 4} y={lines.length === 1 ? top + 5.3 : top + 3.7 + li * 3} fontSize={L.textMm} className="svg-text" fill={ink}>{t}</text>
            ))}
            {q && (['yes', 'no', 'unknown'] as const).map((ans, bi) => {
              const bx = boxX + bi * (L.boxMm + 1.1);
              const by = top + (L.rowH - L.boxMm) / 2;
              return (
                <g key={ans}>
                  <rect x={bx} y={by} width={L.boxMm} height={L.boxMm} fill="none" stroke={ink} strokeWidth={0.22} />
                  <text x={bx + L.boxMm / 2} y={by + L.boxMm * 0.72} fontSize={2.5} textAnchor="middle" className="svg-mono" fill={ink}>{ans === 'yes' ? 'Y' : ans === 'no' ? 'N' : '?'}</text>
                  {w === ans && <ellipse cx={bx + L.boxMm / 2} cy={by + L.boxMm / 2} rx={L.boxMm * 0.62} ry={L.boxMm * 0.62} fill="none" stroke={ink} strokeWidth={0.55} />}
                </g>
              );
            })}
            {q && hl.has(pos) && (
              <rect x={x0 - 0.6} y={top + 0.4} width={L.colW + 1.2} height={L.rowH - 0.8} rx={0.8} fill="none" stroke="var(--rod)" strokeWidth={0.8} strokeDasharray="2 0.8" className="cf-highlight" />
            )}
          </g>
        );
      })}
      <line x1={L.colX[1] - 0.5} y1={L.top} x2={L.colX[1] - 0.5} y2={L.top + L.rows * L.rowH} stroke={ink} strokeWidth={0.12} />

      <rect x={f.sideMarginMm} y={f.reviewLine.top + 1.2} width={3.6} height={3.6} fill="none" stroke={ink} strokeWidth={0.25} />
      {p.reviewTicked && <path d={`M${f.sideMarginMm + 0.6} ${f.reviewLine.top + 3} l1 1.2 l1.8 -2.4`} fill="none" stroke={ink} strokeWidth={0.45} />}
      <text x={f.sideMarginMm + 5} y={f.reviewLine.top + 4.3} fontSize={2.6} className="svg-text" fill={ink}>Set aside for review · reason ______________________________</text>
    </g>
  );
}

export function CardFace(props: CardFaceProps & { title?: string; className?: string }) {
  const f = CARD_FORMAT;
  const pad = 2;
  return (
    <svg
      className={props.className ?? 'card-face-svg'}
      viewBox={`${-pad} ${-pad} ${f.widthMm + 2 * pad} ${f.heightMm + 2 * pad}`}
      role="img"
      aria-label={props.title ?? `Card ${props.cardId ?? 'blank'}, kit ${props.kit.kitId}`}
    >
      <CardFaceG {...props} />
    </svg>
  );
}
