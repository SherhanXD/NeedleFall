// US Letter calibration sheet (R15, design §6). Every mark comes from geometry.ts via calibrationLayout().
import { CALIBRATION, CARD_FORMAT } from '../model/geometry';
import type { Kit } from '../model/types';
import { CONTENT, STRIP_H, STRIP_W, calibrationLayout } from './calibrationLayout';
import { Cross, MmSvg, T, TickBox } from './svg';

const fmt = (x: number) => (Number.isInteger(x) ? x.toFixed(1) : String(x));

function stripOutline(y: number, h: number, clip: boolean) {
  const c = CARD_FORMAT.clipMm;
  return clip
    ? `M0 ${y} H${STRIP_W - c} L${STRIP_W} ${y + c} V${y + h} H0 Z`
    : `M0 ${y} H${STRIP_W} V${y + h} H0 Z`;
}

export function CalibrationSheet({ kit, punchMm }: { kit: Kit; punchMm: number }) {
  const L = calibrationLayout(punchMm);
  const r = punchMm / 2;
  const bar = [];
  for (let i = 0; i <= CALIBRATION.scaleBarMm; i++) {
    const len = i % 10 === 0 ? 3 : i % 5 === 0 ? 2.2 : 1.2;
    bar.push(<line key={`h${i}`} x1={L.scaleH.x1 + i} y1={L.scaleH.y} x2={L.scaleH.x1 + i} y2={L.scaleH.y - len} />);
    bar.push(<line key={`v${i}`} x1={L.scaleV.x} y1={L.scaleV.y1 + i} x2={L.scaleV.x + len} y2={L.scaleV.y1 + i} />);
  }
  const labels = [0, 10, 20, 30, 40, 50];
  return (
    <MmSvg w={CONTENT.w} h={CONTENT.h} label={`Calibration sheet for card format ${kit.formatVersion}`}>
      <T x={0} y={4.5} s={4} w="bold">NEEDLEFALL CALIBRATION · card format {kit.formatVersion} · KIT {kit.kitId}</T>

      <rect x={L.printBox.x} y={L.printBox.y} width={L.printBox.w} height={L.printBox.h} fill="none" stroke="#000" strokeWidth={0.8} />
      <T x={L.printBox.x + L.printBox.w / 2} y={L.printBox.y + 7.8} s={5} w="bold" anchor="middle">PRINT AT ACTUAL SIZE / 100%</T>
      <T x={100} y={10.6} s={2.7}>1 Measure both 50 mm bars. If either is wrong, fix the</T>
      <T x={100} y={13.9} s={2.7}>print scale first (Actual size / 100%). Keep hole sizes.</T>
      <T x={100} y={17.2} s={2.7}>2 Work through gauges A to D.  3 Fill in RECORD below.</T>
      <T x={100} y={20.5} s={2.7}>Ladder widths are template sizes unless you measure cuts.</T>

      {/* 50 mm references (PHYS-1) */}
      <g stroke="#000" strokeWidth={0.2}>
        <line x1={L.scaleH.x1} y1={L.scaleH.y} x2={L.scaleH.x2} y2={L.scaleH.y} strokeWidth={0.35} />
        <line x1={L.scaleV.x} y1={L.scaleV.y1} x2={L.scaleV.x} y2={L.scaleV.y2} strokeWidth={0.35} />
        {bar}
      </g>
      {labels.map((v) => <T key={`hl${v}`} x={L.scaleH.x1 + v} y={L.scaleH.y - 3.6} s={2.2} anchor="middle" mono>{v}</T>)}
      {labels.map((v) => <T key={`vl${v}`} x={L.scaleV.x + 3.6} y={L.scaleV.y1 + v + 0.8} s={2.2} mono>{v}</T>)}
      <T x={L.scaleH.x2 + 3} y={L.scaleH.y} s={2.8} w="bold">50 mm horizontal</T>
      <T x={0} y={L.scaleV.y2 + 4} s={2.6} w="bold">50 mm vertical</T>

      {/* A: punch ring gauge */}
      <T x={L.gaugeA.x + 60} y={L.gaugeA.y + 3} s={3.2} w="bold">A  PUNCH RING GAUGE</T>
      <T x={L.gaugeA.x + 60} y={L.gaugeA.y + 7.2} s={2.6}>Punch one hole at the centre of a target. The smallest ring</T>
      <T x={L.gaugeA.x + 60} y={L.gaugeA.y + 10.6} s={2.6}>still whole all the way round is just larger than your punch.</T>
      {L.gaugeA.cx.map((cx) => (
        <g key={cx} fill="none" stroke="#000" strokeWidth={0.15}>
          {L.gaugeA.diameters.map((d) => <circle key={d} cx={cx} cy={L.gaugeA.cy} r={d / 2} />)}
          <Cross x={cx} y={L.gaugeA.cy} r={0.8} />
        </g>
      ))}
      <T x={L.gaugeA.cx[0] - 6} y={L.gaugeA.cy + 9} s={2.3} mono>Rings ⌀ {L.gaugeA.diameters.map(fmt).join(' · ')} mm (inner to outer)</T>
      <T x={L.gaugeA.cx[2] + 10} y={L.gaugeA.cy + 1} s={2.6}>Ring: ______ mm</T>

      {/* B: go / no-go hole strip */}
      <T x={0} y={L.gaugeB.y + 4} s={3.2} w="bold">B  GO / NO-GO HOLE STRIP</T>
      <T x={0} y={L.gaugeB.y + 8.2} s={2.6}>GO: punch both holes. The rod should slide through by hand without forcing.</T>
      <T x={0} y={L.gaugeB.y + 11.6} s={2.6}>NO-GO, provisional bench check: hang the strip on the rod by hole 1, clip {CALIBRATION.noGoLoadCards} blank cards to its</T>
      <T x={0} y={L.gaugeB.y + 15} s={2.6}>bottom edge, lift 3 cm. Pass = the strip held that load without tearing. It says nothing yet about a full</T>
      <T x={0} y={L.gaugeB.y + 18.4} s={2.6}>deck: test your prepared deck before making any claim about the deck.</T>
      <path d={stripOutline(L.gaugeB.stripY, STRIP_H, true)} fill="none" stroke="#000" strokeWidth={0.3} />
      {L.gaugeB.holes.map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={L.gaugeB.stripY + L.gaugeB.holeY} r={r} fill="none" stroke="#000" strokeWidth={0.3} />
          <Cross x={x} y={L.gaugeB.stripY + L.gaugeB.holeY} r={0.8} />
          <T x={x} y={L.gaugeB.stripY + 15} s={2.6} anchor="middle" mono>{i + 1}</T>
        </g>
      ))}
      <T x={40} y={L.gaugeB.stripY + 9} s={2.4}>Cut out along the outline. Punch both circles.</T>
      <T x={40} y={L.gaugeB.stripY + 13} s={2.4} mono>⌀ {fmt(punchMm)} mm punch marks · centre {fmt(L.gaugeB.holeY)} mm from top</T>
      <TickBox x={134} y={L.gaugeB.stripY + 6} /><T x={138} y={L.gaugeB.stripY + 6} s={2.6}>GO pass</T>
      <TickBox x={158} y={L.gaugeB.stripY + 6} /><T x={162} y={L.gaugeB.stripY + 6} s={2.6}>GO fail</T>
      <TickBox x={134} y={L.gaugeB.stripY + 12} /><T x={138} y={L.gaugeB.stripY + 12} s={2.6}>Held</T>
      <TickBox x={158} y={L.gaugeB.stripY + 12} /><T x={162} y={L.gaugeB.stripY + 12} s={2.6}>Tore / fell</T>
      <T x={134} y={L.gaugeB.stripY + 16.5} s={2.2}>(NO-GO bench check, {CALIBRATION.noGoLoadCards} cards)</T>

      {/* C: notch-width ladder */}
      <T x={0} y={L.gaugeC.y + 4} s={3.2} w="bold">C  NOTCH-WIDTH LADDER (template widths)</T>
      <T x={0} y={L.gaugeC.y + 7.8} s={2.5}>Punch every circle, then cut both dashed lines of every notch up to the top edge. Thread the rod through ONE hole,</T>
      <T x={0} y={L.gaugeC.y + 11.2} s={2.5}>lift, and note the narrowest notch the strip drops from freely, without drag. Widths are as printed unless you measure cuts.</T>
      <path d={stripOutline(L.gaugeC.stripY, STRIP_H, true)} fill="none" stroke="#000" strokeWidth={0.3} />
      {L.gaugeC.items.map(({ x, widthMm }) => {
        const top = L.gaugeC.stripY;
        const cy = top + L.gaugeC.holeY;
        return (
          <g key={widthMm}>
            <circle cx={x} cy={cy} r={r} fill="none" stroke="#000" strokeWidth={0.3} />
            <Cross x={x} y={cy} r={0.6} />
            <g stroke="#000" strokeWidth={0.25} strokeDasharray="0.8 0.6">
              <line x1={x - widthMm / 2} y1={top} x2={x - widthMm / 2} y2={cy} />
              <line x1={x + widthMm / 2} y1={top} x2={x + widthMm / 2} y2={cy} />
              {widthMm > punchMm && <line x1={x - widthMm / 2} y1={cy} x2={x + widthMm / 2} y2={cy} />}
            </g>
            <T x={x} y={top + 14} s={2.3} anchor="middle" mono>{fmt(widthMm)}</T>
            <T x={x} y={top + 17.2} s={1.9} anchor="middle" mono>mm</T>
          </g>
        );
      })}
      <T x={132} y={L.gaugeC.stripY + 5} s={2.6}>Narrowest free notch:</T>
      <T x={132} y={L.gaugeC.stripY + 10} s={2.6}>________ mm</T>
      <TickBox x={132} y={L.gaugeC.stripY + 15.5} /><T x={136} y={L.gaugeC.stripY + 15.5} s={2.5}>I measured my cuts</T>

      {/* D: rod-width ladder */}
      <T x={0} y={L.gaugeD.y + 4} s={3.2} w="bold">D  ROD-WIDTH LADDER</T>
      <T x={0} y={L.gaugeD.y + 7.8} s={2.5}>Cut both solid lines of each slot from the bottom edge, then snip the dashed base. Lay the rod across the slots:</T>
      <T x={0} y={L.gaugeD.y + 11.2} s={2.5}>the narrowest slot it drops into fully, without forcing, is your rod diameter (upper bound). Enter it on screen.</T>
      <path d={stripOutline(L.gaugeD.stripY, L.gaugeD.stripH, false)} fill="none" stroke="#000" strokeWidth={0.3} />
      {L.gaugeD.slots.map(({ x, widthMm }) => {
        const bottom = L.gaugeD.stripY + L.gaugeD.stripH;
        const base = bottom - L.gaugeD.depthMm;
        return (
          <g key={widthMm}>
            <g stroke="#000" strokeWidth={0.25}>
              <line x1={x - widthMm / 2} y1={bottom} x2={x - widthMm / 2} y2={base} />
              <line x1={x + widthMm / 2} y1={bottom} x2={x + widthMm / 2} y2={base} />
            </g>
            <line x1={x - widthMm / 2} y1={base} x2={x + widthMm / 2} y2={base} stroke="#000" strokeWidth={0.25} strokeDasharray="0.8 0.6" />
            <T x={x} y={L.gaugeD.stripY + 4.6} s={2.3} anchor="middle" mono>{fmt(widthMm)}</T>
          </g>
        );
      })}
      <T x={132} y={L.gaugeD.stripY + 8} s={2.6}>Rod slot: ______ mm</T>

      {/* RECORD */}
      <rect x={L.record.x} y={L.record.y} width={L.record.w} height={L.record.h} fill="none" stroke="#000" strokeWidth={0.35} />
      <T x={3} y={L.record.y + 5.5} s={3} w="bold">RECORD (observed values replace the fit-check hypotheses)</T>
      <T x={3} y={L.record.y + 12} s={2.8}>Punch ring: ________ mm     Rod slot: ________ mm     Narrowest free notch: ________ mm</T>
      <T x={3} y={L.record.y + 18.5} s={2.8}>GO: pass / fail (circle)     NO-GO bench check, {CALIBRATION.noGoLoadCards} cards: held / tore (circle)     Cuts measured: yes / no</T>
      <T x={3} y={L.record.y + 25} s={2.8}>Paper / stock: ______________   Rod (what is it): ______________   Date: ________   Observer code: ____</T>
      <T x={3} y={L.record.y + 31} s={2.3}>Enter these on the calibration screen. The bench check shows only that the strip held that load; test the prepared deck before any deck claim.</T>
    </MmSvg>
  );
}
