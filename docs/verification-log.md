# Needlefall — Verification log

Software checks verify the logic. Only the physical and human observations below verify paper behaviour.
Times are local (Phoenix, MST, UTC−7) unless stated.

## 1. Software checks (commands and outcomes)

| When | Task | Command | Outcome |
|---|---|---|---|
| 2026-11-30 | S1 | `npm install` (react 19.3, vite 8.4, vitest 5.1, typescript 7.0, fast-check 4.11) | installed, 0 vulnerabilities |
| 2026-11-30 | S2 | `npx vitest run tests/geometry tests/model` | first run: 1 failure (test-harness defect, see §2), rerun: 20/20 passed |
| 2026-11-30 | S1 | `npm run build` | passed |
| 2026-11-30 | S3 | hook matcher tested against 10 real paths (node) | 6 sorting/geometry files match; UI, tests, docs, print skip |
| 2026-11-30 | S3 | `npm run test:model` (the hook's command, run manually) | 3 files, 20 tests passed |
| 2026-11-30 | S4 | `npx vitest run tests/geometry` (G1–G3) | 12 passed |
| 2026-11-30 | S4 | `node scripts/print-pdf.mjs http://localhost:4173/ calibration` (headless Edge, production build) | 1 page, 612 × 792 pt (US Letter portrait) |
| 2026-11-30 | S5 | `npm run test:model` (P1–P6, fixtures, arch) | 7 files, 62 tests passed on first run |
| 2026-11-30 | S6 | `npx vitest run tests/geometry` (G4, G5 binding fixture) | 20 passed |
| 2026-11-30 | S7–S8 | `npx vitest run` | first run 1 failure (test defect D2), rerun 92/92 passed |
| 2026-11-30 | S8 | `node scripts/print-pdf.mjs` with expected sheet counts | 10/10 routes: page counts as expected; portrait 612 × 792 pt, landscape 792 × 612 pt |
| 2026-11-30 | S18 (early) | `npx playwright test e2e/print-fit.spec.ts` (Edge, print media) | first run: sorting sheet overflow seen in screenshot, then example sheet 1 right edge 1023 px > 1009 px (D3); after fixes 10/10 passed |
| 2026-11-30 | S9 | `npx vitest run tests/model/sortMachine.test.ts` | 16 passed; wording fix: "0 of 1 cards" → "0 of 1 card" (R7.6) |
| 2026-11-30 | S10–S12 | `npx vitest run tests/ui/sort.test.tsx` | first run 13/14 (test query matched the live region too), scoped to the Result slip, 14/14 |
| 2026-11-30 | S13–S15 | `npx vitest run tests/model/reentry.test.ts tests/ui/kit-reentry.test.tsx` | first run 4 failures (test harness: hash navigation outside act(); link query too broad), rerun 24/24 |
| 2026-11-30 | S16 | `npx vitest run tests/arch` (contrast + boundaries); `node scripts/check-dist.mjs` | 15 passed; 0 external URLs; fonts trimmed to Latin subsets (48 → 8 files) |
| 2026-11-30 | V1 | `npx playwright test e2e/walkthrough.spec.ts` (Edge, production build; no browser MCP available, so terminal verification) | 6/6 passed |
| 2026-11-30 | V2 | review fixtures `tests/model/review-findings.test.ts`, `tests/ui/review-findings.test.tsx` | before fixes: 4 failed, 1 passed; after fixes: 5/5 |
| 2026-11-30 | S19 | `npm test`; `npm run build`; `node scripts/check-dist.mjs`; `npx playwright test` | 157/157; build passed; 0 external URLs; 18/18 browser tests (walkthrough, print-fit, screens) |
| 2026-11-30 | S17 | clean copy (robocopy excluding node_modules, dist, test-results) to `%TEMP%\needlefall-clean`; lockfile hash identical | `npm.cmd ci`: exit 0, 116 packages, 9 s · `npm.cmd test`: exit 0, 18 files, 157/157 · `npm.cmd run build`: exit 0 · `check-dist`: 0 external URLs. Working copy node_modules and lockfile untouched. |
| 2026-11-30 | S3 | Kiro `PostFileSave` on `src/model/geometry.ts` (temporary comment, then removed) | Kiro fired the hook (event JSON with this session's ID). Run 1: 13 suites failed, "Cannot read properties of undefined (reading 'config')" (D6). Run 2, after the fix: exit 0, 13 files, 118/118. Logs in `docs/evidence/`. |
| 2026-11-30 | release | `npm.cmd test`; `npm.cmd run build`; `check-dist`; `npx playwright test` (working copy) | 160/160 (adds the collision regression); build passed; 0 external URLs; 18/18 browser, plus `e2e/collision.spec.ts` 1/1 |
| 2026-11-30 | R1–R3 | judge flow in Edge (`e2e/judge-flow.spec.ts`, fresh context, 1366 × 768 and 390 × 844, reduced motion) | before: 22 screenshots in `docs/media/before/`; after: 22 in `docs/media/after/` |
| 2026-11-30 | R1 | `tests/model/explanation.test.ts`, `tests/ui/refinement.test.tsx` | 3 + 3 passed; the Kiro hook fired on saving `src/model/text.ts` (118/118, logged by the runner) |
| 2026-11-30 | R4–R5 | `e2e/print-fit.spec.ts` (11 routes; adds greyscale-only colours and one kit ID per document) · `node scripts/print-pdf.mjs` (Edge headless PDF) | 11/11 passed · PDF page counts: first-test 2, calibration 1, cards 8, example 2, notching 2, sorting 1, review 1, records 1, answers 1, abc-trial 1, volunteer 2; all US Letter (612 × 792 / 792 × 612 pt) |
| 2026-11-30 | R6 | `e2e/walkthrough.spec.ts` adds 6 rapid clicks and Reset during a lift | passed; 23/23 browser checks overall |
| 2026-11-30 | R6 | `npm test` (first final run) | 3 tests timed out at the 5 s default under load (no assertion failures) → `testTimeout: 20000` in `vite.config.ts` → 167/167 on two consecutive runs (D7) |
| 2026-11-30 | R7 | `NF_VIDEO=1 npx playwright test e2e/demo-video.spec.ts` (installed Playwright's ffmpeg helper first) | 5 browser segments in `docs/media/video/` |
| 2026-11-30 | R7 | clean copy of the final source (`%TEMP%\needlefall-clean-final-*`, identical lockfile): `npm ci`, `npm test`, `npm run build`, `check-dist` | 116 packages · 167/167 · build passed · 0 external URLs |
| 2026-11-30 | R7 | final `npx playwright test` (adds print screenshots) · `release/needlefall-dist.zip` | 24 passed, 5 video tests skipped · 247 KB, SHA-256 B1B4AA73E1D691857EFD14C1E958E8A5FC33F73ACF36CAF60D91CFD32BD51424 |
| 2026-11-30 | R7 | `node scripts/release-audit.mjs` | 162 repo files (17.7 MB, mostly media); 11/11 required files; 1 hit: the owner's name in `LICENSE` (intentional copyright line). Evidence files redacted; the hook runner now redacts paths and session IDs. |
| 2026-12-01 | repo | stopped tracking the video pipeline, narration script, Devpost drafts and media (`git rm -r --cached`, then `.gitignore`); `node scripts/release-audit.mjs` now lists files through git · fresh `git clone` of the commit: `npm ci`, `npm test`, `npm run build` with `VITE_BASE=/NeedleFall/`, `check-dist`, then `npx playwright test` on a `./` build | 100 repo files (0.6 MB); 11/11 required files; 1 hit (the `LICENSE` copyright line) · 116 packages · 167/167 · assets load from `/NeedleFall/` · 0 external URLs · first browser run against the `/NeedleFall/` build: 24 failed (the preview served a sub-path; operator error), on the `./` build: 24 passed, 2 skipped (live checks need `NF_LIVE_URL`). The screenshots and clips cited above stay in the local copy only. |
## 2. Defects caught by tests (failing case kept, passing rerun recorded)

| # | Caught by | Failing case | Cause | Fix | Rerun |
|---|---|---|---|---|---|
| D1 | `tests/model/kitId.test.ts` "has the printed XXX-XXX shape" | `seed: -875895113, path: "0:0:0:0:0:0:0"`; counterexample kit with label "!" and ID `AHY-Y9X` (a valid ID) | Test defect: an expression-bodied property returned the matcher's return value, which fast-check read as `false` | Property body changed to a block. The product code was unchanged. | 20/20 passed |

| D2 | `tests/ui/print.test.tsx` blank-card legend | expected card text to contain "Water refill re" | Test defect: long labels wrap onto two SVG lines, so textContent has no space at the break | Test compares with whitespace removed; product unchanged | 92/92 passed |
| D3 | screenshot review + `e2e/print-fit.spec.ts` | sorting sheet: sort log ran into the footer; worked example sheet 1: content right edge 1023 px vs body 1009 px | Product defects: the Before diagram reserved lift space it does not use; the A+B card drawing had 2 mm padding per side | Before panel compacted, log 5 → 4 rows; drawing padding 0.5 mm and body box widened to 255 mm (true scale kept) | print-fit 10/10 passed |
| D4 | screenshot review (`e2e/screens.spec.ts`) | released tiles showed no card IDs | Product defect: tile text inherited the table's ivory text colour on ivory paper | `.tile { color: var(--ink) }` | screenshot shows Q2H C5N F3K E6Q |
| D5 | V2 read-only reviewer, then fixtures in `tests/*/review-findings.test.ts(x)` | (1) Open existing record across two kits sharing a short ID; (2) export missing a candidate kit for an unresolved record; (3) ID-change notice reset on navigation; (4) U+001F forged the kit-key separator | Product defects | see `docs/kiro-evidence.md` K6 | 4 failing → 5/5 passing; full suite 157/157 |
| D6 | **Kiro hook trigger** (first observed run) | every suite failed with "TypeError: Cannot read properties of undefined (reading 'config')"; reproduced by running `npm run test:model` with cwd `c:\…` (exit 1) vs `C:\…` (exit 0) | Environment defect: Kiro starts hook commands with a lower-case drive letter, which breaks Vitest 5 on Windows | `scripts/hook-run.mjs` normalises the drive letter; the hook now runs `node scripts/hook-run.mjs` | second Kiro-triggered run: 118/118 |
| D7 | final `npm test` run | 3 long jsdom UI tests exceeded 5 s while the machine was busy | test-runner limit, not a product defect | `testTimeout: 20_000` | 167/167 twice |
| D8 | judge flow (R1–R3) | rods unlabelled; tiles too small to show notches; no on-table explanation; held reasons hidden; sample card needed 3 steps; no Resolve for unresolved records | comprehension defects | see design §21a | `tests/ui/refinement.test.tsx` and after screenshots |
| D9 | `e2e/collision.spec.ts` after R4 | link name 'Calibration sheet' became ambiguous with the new first-test link | test selector | `exact: true` | passed |

## 3. Property seeds

Replay any property run with `NF_SEED=<seed> NF_RUNS=<n> npm run test:model`. Seeds of real failures are listed in §2.

## 4. Physical and human checks (all Unverified until observed)

| ID | Claim | Status | Date | Conditions | Observer | Result |
|---|---|---|---|---|---|---|
| PHYS-1 | Print scale is correct (both 50 mm bars measure 50 ± 0.5 mm) | Unverified | | | | |
| PHYS-2 | Rod passes freely through a hole made with the user's punch (gauge A, B GO) | Unverified | | | | |
| PHYS-3 | A notch of the chosen width releases the rod freely (gauge C; template widths unless cuts are measured) | Unverified | | | | |
| PHYS-4 | A/B/C outcomes on paper (H1) | Unverified | | | | |
| PHYS-5 | A stacked deck aligns and admits a rod at every position | Unverified | | | | |
| PHYS-6 | A full prepared deck sorts without sticking; released set matches the records | Unverified | | | | |
| PHYS-7 | Prep time per card, setup time, rod vs table search time | Unverified | | | | |
| PHYS-8 | Monochrome print on the chosen stock is legible | Unverified | | | | |
| PHYS-9 | A volunteer can follow the paper kit without the computer | Unverified | | | | |
| BENCH-B | Gauge B NO-GO: strip held a 5-card load (provisional bench check, not a deck claim) | Unverified | | | | |
| HUMAN-1 | Screens work at 1366 × 768 and 390 px | Unverified | | | | |
| HUMAN-2 | Keyboard-only and screen-reader use | Unverified | | | | |
