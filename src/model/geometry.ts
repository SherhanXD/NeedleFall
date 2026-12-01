// Single source of card and page geometry, in millimetres (R3, design §5–§6). Saving this file triggers .kiro/hooks/model-tests.json.
// Values marked PROVISIONAL stay so until the named physical check is recorded.

export interface CardFormat {
  readonly id: string; readonly version: string; readonly orientation: string;
  readonly widthMm: number; readonly heightMm: number; readonly positions: number;
  readonly holeX0Mm: number; readonly pitchMm: number; readonly holeCentreFromTopMm: number;
  readonly punchMm: number; readonly notchMm: number; readonly clipMm: number;
  readonly numberBaselineMm: number; readonly numberSizeMm: number;
  readonly tagBaselineMm: number; readonly tagSizeMm: number; readonly tagMaxChars: number;
  readonly topRuleMm: number;
  readonly idBox: Readonly<{ x: number; y: number; w: number; h: number }>;
  readonly kitLine: Readonly<{ xRight: number; baseline: number; sizeMm: number }>;
  readonly legend: Readonly<{ top: number; colX: readonly number[]; colW: number; rowH: number; rows: number; boxMm: number; textMm: number }>;
  readonly reviewLine: Readonly<{ top: number; bottom: number }>;
  readonly sideMarginMm: number; readonly bottomMarginMm: number;
  readonly labelMaxChars: number; readonly labelWrapChars: number; readonly shortMaxChars: number; readonly phraseMaxChars: number;
}

export const CARD_FORMAT: CardFormat = Object.freeze({
  id: 'nf-127x76-8',
  /** Card format version. Bump when any alignment-relevant field changes (see format.ts). */
  version: 'F1',
  orientation: 'front;holes-top;clip-top-right',
  widthMm: 127.0,
  heightMm: 76.2,
  positions: 8,
  /** PROVISIONAL (PHYS-5): x of hole 1 and pitch. */
  holeX0Mm: 14.0,
  pitchMm: 12.0,
  /** PROVISIONAL (PHYS-2): hole centre from top edge. */
  holeCentreFromTopMm: 7.0,
  /** PROVISIONAL (PHYS-2): default punch diameter, ¼ in. User-settable; not alignment-relevant. */
  punchMm: 6.35,
  /** PROVISIONAL (PHYS-3): printed notch width. User-settable; not alignment-relevant. */
  notchMm: 6.35,
  /** PROVISIONAL (trial): clipped corner leg length, top-right. */
  clipMm: 10.0,
  numberBaselineMm: 15.0,
  numberSizeMm: 3.2,
  tagBaselineMm: 19.0,
  tagSizeMm: 2.4,
  tagMaxChars: 7,
  topRuleMm: 21.0,
  idBox: Object.freeze({ x: 5, y: 23, w: 45, h: 7 }),
  kitLine: Object.freeze({ xRight: 122, baseline: 28, sizeMm: 3.0 }),
  legend: Object.freeze({ top: 32, colX: Object.freeze([5, 64]), colW: 58, rowH: 8.5, rows: 4, boxMm: 4.5, textMm: 2.6 }),
  reviewLine: Object.freeze({ top: 68, bottom: 74 }),
  sideMarginMm: 5.0,
  bottomMarginMm: 2.2,
  labelMaxChars: 44,
  labelWrapChars: 24,
  shortMaxChars: 12,
  phraseMaxChars: 30,
});


export function holeCentreX(position: number, f: CardFormat = CARD_FORMAT): number {
  return f.holeX0Mm + f.pitchMm * (position - 1);
}

export function holeCentreY(f: CardFormat = CARD_FORMAT): number {
  return f.holeCentreFromTopMm;
}

/** Outline of a card with the top-right clip, as an SVG path in mm (origin at card top-left). */
export function cardOutlinePath(f: CardFormat = CARD_FORMAT): string {
  const { widthMm: w, heightMm: h, clipMm: c } = f;
  return `M0 0 H${w - c} L${w} ${c} V${h} H0 Z`;
}

export const LETTER = Object.freeze({ widthMm: 215.9, heightMm: 279.4, marginMm: 12.7 });

/** Blank cards sheet: Letter landscape, 2 × 2 cards butted on shared cut lines. */
export const CARD_SHEET = Object.freeze({
  pageWidthMm: LETTER.heightMm,
  pageHeightMm: LETTER.widthMm,
  cols: 2,
  rows: 2,
  get blockWidthMm() { return CARD_FORMAT.widthMm * 2; },
  get blockHeightMm() { return CARD_FORMAT.heightMm * 2; },
  get offsetXMm() { return (LETTER.heightMm - CARD_FORMAT.widthMm * 2) / 2; },
  get offsetYMm() { return (LETTER.widthMm - CARD_FORMAT.heightMm * 2) / 2; },
  cropTickMm: 5,
});

/** Calibration sheet geometry (design §6). Ladder widths are TEMPLATE dimensions unless cuts are measured (E2). */
export const CALIBRATION = Object.freeze({
  scaleBarMm: 50,
  ringDiametersMm: Object.freeze([5.0, 5.5, 6.0, 6.35, 7.0]),
  ringTargets: 3,
  stripWidthMm: CARD_FORMAT.widthMm,
  stripHeightMm: 22,
  notchLadderMm: Object.freeze([3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.35, 7.0, 7.5]),
  notchLadderX0Mm: 14,
  notchLadderPitchMm: 12,
  rodLadderMm: Object.freeze([2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0]),
  rodLadderX0Mm: 9.5,
  rodLadderPitchMm: 12,
  rodSlotDepthMm: 10,
  rodStripHeightMm: 18,
  /** Provisional bench check load for gauge B NO-GO (E2). */
  noGoLoadCards: 5,
});

export function notchLadderX(i: number): number {
  return CALIBRATION.notchLadderX0Mm + CALIBRATION.notchLadderPitchMm * i;
}

export function rodLadderX(i: number): number {
  return CALIBRATION.rodLadderX0Mm + CALIBRATION.rodLadderPitchMm * i;
}

/** Simple axis-aligned box. */
export interface Box { x: number; y: number; w: number; h: number }

export function holeBox(position: number, punchMm: number, f: CardFormat = CARD_FORMAT): Box {
  const r = punchMm / 2;
  return { x: holeCentreX(position, f) - r, y: holeCentreY(f) - r, w: punchMm, h: punchMm };
}

export function notchBox(position: number, notchMm: number, f: CardFormat = CARD_FORMAT): Box {
  return { x: holeCentreX(position, f) - notchMm / 2, y: 0, w: notchMm, h: holeCentreY(f) };
}

export function legendBox(f: CardFormat = CARD_FORMAT): Box {
  const l = f.legend;
  return { x: l.colX[0], y: l.top, w: l.colX[1] + l.colW - l.colX[0], h: l.rowH * l.rows };
}

export function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** True if a box intrudes into the clipped corner triangle (top-right). */
export function boxHitsClip(b: Box, f: CardFormat = CARD_FORMAT): boolean {
  // Triangle: points with x > w - c and y < x - (w - c). Test the box corner nearest the clip.
  const cx = b.x + b.w;
  const cy = b.y;
  return cx > f.widthMm - f.clipMm && cy < cx - (f.widthMm - f.clipMm);
}
