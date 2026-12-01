// Card format version guard (R13.4, design §5.1).
// Only alignment-relevant geometry is fingerprinted. Punch diameter and notch width are not:
// changing them keeps cards sortable together, so the format version and kit ID stay the same.

import { CARD_FORMAT, type CardFormat, holeCentreX } from './geometry';

export function alignmentFingerprint(f: CardFormat = CARD_FORMAT): string {
  const holes = Array.from({ length: f.positions }, (_, i) => holeCentreX(i + 1, f).toFixed(2));
  return [
    `card=${f.widthMm.toFixed(2)}x${f.heightMm.toFixed(2)}`,
    `orientation=${f.orientation}`,
    `holesX=${holes.join(',')}`,
    `holeY=${f.holeCentreFromTopMm.toFixed(2)}`,
    `clip=${f.clipMm.toFixed(2)}`,
  ].join(';');
}

/** Expected fingerprint per format version. Changing hole positions without adding a new version fails tests. */
export const FORMAT_FINGERPRINTS: Readonly<Record<string, string>> = Object.freeze({
  F1: 'card=127.00x76.20;orientation=front;holes-top;clip-top-right;holesX=14.00,26.00,38.00,50.00,62.00,74.00,86.00,98.00;holeY=7.00;clip=10.00',
});
