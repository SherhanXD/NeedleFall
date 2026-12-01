// Calibration sheet layout (R15, design §6). Pure: positions in mm inside the page content area.
import { CALIBRATION, CARD_FORMAT, LETTER, holeCentreX, notchLadderX, rodLadderX, type Box } from '../model/geometry';

/** Body area under the header and legend strip (top 16.7 mm) and above the footer (bottom 12.7 mm). */
export const BODY_TOP_MM = 16.7;
export const CONTENT = Object.freeze({ w: LETTER.widthMm - 2 * LETTER.marginMm, h: LETTER.heightMm - BODY_TOP_MM - LETTER.marginMm });

export interface CalibrationLayout {
  title: Box;
  printBox: Box;
  scaleH: { x1: number; x2: number; y: number };
  scaleV: { x: number; y1: number; y2: number };
  gaugeA: Box & { cy: number; cx: number[]; diameters: readonly number[] };
  gaugeB: Box & { stripY: number; holes: number[]; holeY: number; punchMm: number };
  gaugeC: Box & { stripY: number; holeY: number; punchMm: number; items: { x: number; widthMm: number }[] };
  gaugeD: Box & { stripY: number; stripH: number; depthMm: number; slots: { x: number; widthMm: number }[] };
  record: Box;
}

export function calibrationLayout(punchMm: number = CARD_FORMAT.punchMm): CalibrationLayout {
  return {
    title: { x: 0, y: 0, w: CONTENT.w, h: 6 },
    printBox: { x: 0, y: 8, w: 94, h: 12 },
    scaleH: { x1: 14, x2: 14 + CALIBRATION.scaleBarMm, y: 32 },
    scaleV: { x: 4, y1: 28, y2: 28 + CALIBRATION.scaleBarMm },
    gaugeA: { x: 14, y: 38, w: CONTENT.w - 14, h: 42, cy: 66, cx: [48, 84, 120], diameters: CALIBRATION.ringDiametersMm },
    gaugeB: { x: 0, y: 84, w: CONTENT.w, h: 46, stripY: 106, holes: [holeCentreX(1), holeCentreX(2)], holeY: CARD_FORMAT.holeCentreFromTopMm, punchMm },
    gaugeC: {
      x: 0, y: 132, w: CONTENT.w, h: 40, stripY: 146, holeY: CARD_FORMAT.holeCentreFromTopMm, punchMm,
      items: CALIBRATION.notchLadderMm.map((widthMm, i) => ({ x: notchLadderX(i), widthMm })),
    },
    gaugeD: {
      x: 0, y: 174, w: CONTENT.w, h: 40, stripY: 190, stripH: CALIBRATION.rodStripHeightMm, depthMm: CALIBRATION.rodSlotDepthMm,
      slots: CALIBRATION.rodLadderMm.map((widthMm, i) => ({ x: rodLadderX(i), widthMm })),
    },
    record: { x: 0, y: 214, w: CONTENT.w, h: 34 },
  };
}

export const STRIP_H = CALIBRATION.stripHeightMm;
export const STRIP_W = CALIBRATION.stripWidthMm;
