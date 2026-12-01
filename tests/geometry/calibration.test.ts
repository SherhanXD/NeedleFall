// G3 (design §17.2): calibration sheet geometry.
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { CALIBRATION, CARD_FORMAT, LETTER, notchLadderX, rodLadderX } from '../../src/model/geometry';
import { BODY_TOP_MM, CONTENT, STRIP_H, STRIP_W, calibrationLayout } from '../../src/print/calibrationLayout';

const inside = (b: { x: number; y: number; w: number; h: number }) => {
  expect(b.x).toBeGreaterThanOrEqual(0);
  expect(b.y).toBeGreaterThanOrEqual(0);
  expect(b.x + b.w).toBeLessThanOrEqual(CONTENT.w + 1e-9);
  expect(b.y + b.h).toBeLessThanOrEqual(CONTENT.h + 1e-9);
};

describe('G3 calibration sheet', () => {
  it('body area sits inside US Letter portrait with 12.7 mm margins and room for the legend strip', () => {
    expect(CONTENT.w).toBeCloseTo(LETTER.widthMm - 2 * LETTER.marginMm, 6);
    expect(BODY_TOP_MM + CONTENT.h + LETTER.marginMm).toBeCloseTo(LETTER.heightMm, 6);
  });

  it('both scale bars are exactly 50.0 mm', () => {
    const L = calibrationLayout();
    expect(L.scaleH.x2 - L.scaleH.x1).toBe(50);
    expect(L.scaleV.y2 - L.scaleV.y1).toBe(50);
  });

  it('every gauge and the record block lie inside the body area and do not overlap vertically', () => {
    const L = calibrationLayout();
    const blocks = [L.printBox, L.gaugeA, L.gaugeB, L.gaugeC, L.gaugeD, L.record];
    blocks.forEach(inside);
    for (let i = 1; i < blocks.length; i++) expect(blocks[i].y).toBeGreaterThanOrEqual(blocks[i - 1].y + blocks[i - 1].h - 1e-9);
    expect(L.scaleV.y2).toBeLessThanOrEqual(L.gaugeB.y);
    expect(L.gaugeB.stripY + STRIP_H).toBeLessThanOrEqual(L.gaugeB.y + L.gaugeB.h);
    expect(L.gaugeC.stripY + STRIP_H).toBeLessThanOrEqual(L.gaugeC.y + L.gaugeC.h);
    expect(L.gaugeD.stripY + L.gaugeD.stripH).toBeLessThanOrEqual(L.gaugeD.y + L.gaugeD.h);
  });

  it('ladder labels equal the generated widths and use the geometry pitch', () => {
    const L = calibrationLayout();
    expect(L.gaugeC.items.map((i) => i.widthMm)).toEqual([...CALIBRATION.notchLadderMm]);
    expect(L.gaugeC.items.map((i) => i.x)).toEqual(CALIBRATION.notchLadderMm.map((_, i) => notchLadderX(i)));
    expect(L.gaugeD.slots.map((s) => s.widthMm)).toEqual([...CALIBRATION.rodLadderMm]);
    expect(L.gaugeD.slots.map((s) => s.x)).toEqual(CALIBRATION.rodLadderMm.map((_, i) => rodLadderX(i)));
    // 0.5 mm notch ladder steps (except the 6.35 mm ¼-inch punch step) per E2.
    expect(CALIBRATION.notchLadderMm.filter((w) => w !== 6.35)).toEqual([3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 7.0, 7.5]);
  });

  it('ladder notches and slots never overlap each other or leave the strip, and clear the clipped corner', () => {
    const items = calibrationLayout().gaugeC.items;
    for (let i = 0; i < items.length; i++) {
      expect(items[i].x - items[i].widthMm / 2).toBeGreaterThan(0);
      expect(items[i].x + items[i].widthMm / 2).toBeLessThan(STRIP_W - CARD_FORMAT.clipMm);
      if (i > 0) expect(items[i].x - items[i].widthMm / 2).toBeGreaterThan(items[i - 1].x + items[i - 1].widthMm / 2);
    }
    const slots = calibrationLayout().gaugeD.slots;
    for (let i = 0; i < slots.length; i++) {
      expect(slots[i].x - slots[i].widthMm / 2).toBeGreaterThan(0);
      expect(slots[i].x + slots[i].widthMm / 2).toBeLessThan(STRIP_W);
      if (i > 0) expect(slots[i].x - slots[i].widthMm / 2).toBeGreaterThan(slots[i - 1].x + slots[i - 1].widthMm / 2);
    }
  });

  it('punch rings and ladder holes stay apart for any punch 4–7.5 mm', () => {
    fc.assert(fc.property(fc.double({ min: 4, max: 7.5, noNaN: true }), (punch) => {
      const L = calibrationLayout(punch);
      for (let i = 1; i < L.gaugeC.items.length; i++) expect(L.gaugeC.items[i].x - L.gaugeC.items[i - 1].x).toBeGreaterThan(punch);
      const maxRing = Math.max(...L.gaugeA.diameters);
      for (let i = 1; i < L.gaugeA.cx.length; i++) expect(L.gaugeA.cx[i] - L.gaugeA.cx[i - 1]).toBeGreaterThan(maxRing);
    }));
  });
});
