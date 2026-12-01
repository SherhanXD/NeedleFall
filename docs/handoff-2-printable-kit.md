# Hand-off 2: printable demo kit (S8)

Every route below is at `http://localhost:5173/#/print/<doc>` (dev) or `http://localhost:4173/#/print/<doc>` (`npx vite preview --port 4173`). Print each with **Print / Save as PDF**.

**Print settings for all documents:**
- US Letter.
- **Actual size / 100%**, with "Fit to page" off.
- Margins: Default or None.
- Headers and footers: off.
- Background graphics: off is fine.
- Black-and-white is fine.

Orientation is set by each page.

| # | Route | Pages | Orientation | Paper | Who uses it |
|---|---|---|---|---|---|
| 1 | `calibration` | 1 | portrait | card stock | you, first (hand-off 1) |
| 2 | `cards` (`?sheets=1..10`, default 8 = 32 cards) | 8 | landscape | card stock | everyone |
| 3 | `example` | 2 | landscape | paper | volunteer |
| 4 | `notching` | 2 | portrait | paper | volunteer (includes the alignment check) |
| 5 | `sorting` | 1 | portrait | paper | volunteer |
| 6 | `review` | 1 | portrait | paper | volunteer |
| 7 | `records` | 1 | portrait | paper (2 copies: intake and table method) | volunteer + you |
| 8 | `answers` | 1 | portrait | paper | **third person only** |
| 9 | `abc-trial` | 1 | portrait | paper | you (H1) |
| 10 | `volunteer` | 2 | portrait | paper | third person |

Every sheet shows the kit ID (`AA5-7YJ`), the card format (`F1`), and the numbered legend.

## Software checks (2026-11-30, production build, headless Edge)

- `node scripts/print-pdf.mjs`: every route produced exactly the expected page count, at 612 × 792 pt (portrait) or 792 × 612 pt (landscape).
- `npx playwright test e2e/print-fit.spec.ts`: 10/10 passed. In print media, no sheet's content runs past its body box or into the footer.
  - The first run caught two defects. The sorting sheet's log table ran into the footer. Worked-example page 1 was 3.7 mm too wide.
  - Both were fixed and rerun (see `docs/verification-log.md`).

## Physical checks this enables (all Unverified until you record them)

- **H3**: print the cards and guides in monochrome with backgrounds off (PHYS-8). Then punch one sheet's worth of cards and run the alignment check on notching page 2 (PHYS-5).
- **H5**: intake. You prepare 27 of the 32 records from the record table. N6U: after notching, tear hole 1, as the table notes. R4Y and N6U go in the review envelope.
- **H6**: fresh-volunteer trial with the worksheet. Results count as one volunteer's observation.
