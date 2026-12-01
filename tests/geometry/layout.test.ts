// G1, G2 (design §17.2). Geometry checks only; never imported by tests/ideal.
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  CARD_FORMAT, CARD_SHEET, LETTER, boxHitsClip, boxesOverlap, holeBox, holeCentreX, legendBox, notchBox,
} from '../../src/model/geometry';
import { FORMAT_FINGERPRINTS, alignmentFingerprint } from '../../src/model/format';

describe('G1 card layout', () => {
  it('holes, notches stay inside the card and clear of each other, the clip, the rule and the legend for any punch 4–7.5 mm and notch 3–8 mm', () => {
    fc.assert(
      fc.property(fc.double({ min: 4, max: 7.5, noNaN: true }), fc.double({ min: 3, max: 8, noNaN: true }), (punch, notch) => {
        const legend = legendBox();
        for (let p = 1; p <= CARD_FORMAT.positions; p++) {
          const h = holeBox(p, punch);
          const n = notchBox(p, notch);
          for (const b of [h, n]) {
            expect(b.x).toBeGreaterThanOrEqual(0);
            expect(b.x + b.w).toBeLessThanOrEqual(CARD_FORMAT.widthMm);
            expect(b.y).toBeGreaterThanOrEqual(0);
            expect(boxHitsClip(b)).toBe(false);
            expect(boxesOverlap(b, legend)).toBe(false);
          }
          expect(h.y + h.h).toBeLessThan(CARD_FORMAT.numberBaselineMm - CARD_FORMAT.numberSizeMm);
          if (p < CARD_FORMAT.positions) {
            expect(boxesOverlap(h, holeBox(p + 1, punch))).toBe(false);
            expect(boxesOverlap(n, notchBox(p + 1, notch))).toBe(false);
          }
        }
      }),
    );
  });

  it('the legend grid and review line fit inside the card margins', () => {
    const l = legendBox();
    expect(l.x).toBeGreaterThanOrEqual(CARD_FORMAT.sideMarginMm);
    expect(l.x + l.w).toBeLessThanOrEqual(CARD_FORMAT.widthMm - CARD_FORMAT.sideMarginMm);
    expect(l.y + l.h).toBeLessThanOrEqual(CARD_FORMAT.reviewLine.top);
    expect(CARD_FORMAT.reviewLine.bottom).toBeLessThanOrEqual(CARD_FORMAT.heightMm - CARD_FORMAT.bottomMarginMm);
    expect(CARD_FORMAT.topRuleMm).toBeLessThan(CARD_FORMAT.idBox.y);
  });

  it('the 2 × 2 card block fits US Letter landscape inside 12.7 mm margins', () => {
    expect(CARD_SHEET.blockWidthMm).toBeCloseTo(254.0, 5);
    expect(CARD_SHEET.blockHeightMm).toBeCloseTo(152.4, 5);
    expect(CARD_SHEET.offsetXMm).toBeGreaterThanOrEqual(LETTER.marginMm - 1e-9);
    expect(CARD_SHEET.offsetYMm).toBeGreaterThanOrEqual(LETTER.marginMm);
  });

  it('hole centres follow the fixed pitch', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map((p) => holeCentreX(p))).toEqual([14, 26, 38, 50, 62, 74, 86, 98]);
  });
});

describe('G2 format version guard', () => {
  it('alignment-relevant geometry matches the registered fingerprint for its format version', () => {
    expect(FORMAT_FINGERPRINTS[CARD_FORMAT.version]).toBeDefined();
    expect(alignmentFingerprint()).toBe(FORMAT_FINGERPRINTS[CARD_FORMAT.version]);
  });

  it('punch and notch width are not part of the fingerprint; hole position is', () => {
    expect(alignmentFingerprint({ ...CARD_FORMAT, punchMm: 6.0, notchMm: 7.0 })).toBe(alignmentFingerprint());
    expect(alignmentFingerprint({ ...CARD_FORMAT, holeCentreFromTopMm: 8.0 })).not.toBe(alignmentFingerprint());
    expect(alignmentFingerprint({ ...CARD_FORMAT, pitchMm: 11.0 })).not.toBe(alignmentFingerprint());
  });
});
