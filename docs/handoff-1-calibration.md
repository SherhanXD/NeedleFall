# Hand-off 1: calibration sheet (S4)

**What to print:** the calibration sheet.

1. Run `npm run dev` and open **http://localhost:5173/#/print/calibration**. With the production build, use `npx vite preview --port 4173` and open http://localhost:4173/#/print/calibration.
2. Press **Print / Save as PDF**.
3. Print settings:
   - Paper: **US Letter**, portrait.
   - Scale: **Actual size / 100%**. Turn **off** "Fit to page" or "Shrink to fit".
   - Margins: Default or None. The page sets its own margins.
   - Headers and footers: off.
   - Background graphics: can stay off. Every mark is an ink stroke.
   - Colour or black-and-white: either.
   - Card stock is best for gauges B–D. Plain paper is fine for the scale check.

Checked on 2026-11-30: headless Edge renders the route as exactly 1 page, 612 × 792 pt (US Letter portrait).

## What to measure (in this order)

1. **Scale (PHYS-1).** Use a ruler on both **50 mm bars**, horizontal and vertical. Each must read **50 ± 0.5 mm**. If either is off, fix the print scale and reprint. Do not change any hole size to make up for scale.
2. **Gauge A, punch ring.** Punch one hole at the centre of a target. The smallest ring still whole all the way round is just larger than your punch. Record that ring.
3. **Gauge B, go/no-go strip.** Cut out the strip and punch both circles.
   - GO: the rod slides through by hand without forcing.
   - NO-GO, a **provisional bench check**: hang the strip on the rod by hole 1, clip **5 blank cards** to its bottom edge, and lift 3 cm. A pass means only that the strip held that load. It says nothing yet about a full deck.
4. **Gauge C, notch-width ladder.** Punch every circle and cut both dashed lines of each notch up to the top edge. Thread the rod through **one** hole at a time and lift. Record the narrowest notch the strip drops from freely, without drag. The widths are **template dimensions** unless you measure your cuts. Tick "I measured my cuts" only if you did.
5. **Gauge D, rod-width ladder.** Cut each slot and lay the rod across. The narrowest slot it drops into fully gives the rod diameter (upper bound).
6. Fill in the **RECORD** block: punch ring, rod slot, narrowest free notch, GO, NO-GO, stock, rod, date, observer code.

## Materials

- US Letter card stock (around 65–110 lb cover) or index card stock, plus plain paper for a first scale check.
- A ruler marked in mm.
- A one-hole punch. The default card format assumes ¼ in / 6.35 mm, and gauge A tells you yours.
- Scissors or a craft knife.
- One or two blunt rods: knitting needles, dowels, or skewers with the points blunted. They should be thinner than your punch.
- 5 blank cards and a paperclip for the bench check.

## Paper A/B/C trial (H1), which needs no software

Make three cards (index cards are fine) with the clipped corner at top-right, hole 1 = Ride, hole 2 = Interpreter.

- **A:** cut notches at holes 1 and 2.
- **B:** cut a notch at hole 1 only.
- **C:** cut a notch at hole 2 only.

Stack A, B and C facing you with the corners aligned. Push the rods through from front to back. Lift Ride alone, then Interpreter alone, then both.

Expected:
- Ride releases A and B.
- Interpreter releases A and C.
- Both rods release only A. B is held by the Interpreter rod and C by the Ride rod.

Record which cards were released and held, which rod held each, and any sticking. Results go in `docs/verification-log.md` §4, row PHYS-4.

Once S6 is done, enter the RECORD values on the calibration screen above the sheet. The fit list then shows what you observed instead of the hypotheses.
