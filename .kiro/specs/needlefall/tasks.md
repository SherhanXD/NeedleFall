# Needlefall — Tasks (Revision 2 + E1–E8)

Spec: `needlefall` · Status: **Approved. All committed software tasks (S1–S19, V1–V4) and the final refinement pass (R1–R7) are complete. Open: F1 (needs your calibration values), H1–H11 (human), X1–X6 (stretch, not started).**

## How to read this list

- There are two tracks. **Human-only tasks (H)** are done by you or your trial participants, on a separate budget. **They never block software tasks (S).**
- Software tasks are in dependency order, with the **printable kit before the interactive deck** and the **demo kit plus calibration page first**.
- The committed software work is **24.75 h**, with **0.25 h** of contingency. The E3 clarification moved about 2 h of optional polish to stretch and spent it on print-fit fixes (S18) and release verification (S19).
- Before each S task, read the cited spec sections. Tick the box only after its **Verify** step passes. Commands and outcomes go in `docs/verification-log.md`, and Kiro feature evidence goes in `docs/kiro-evidence.md` (E8).
- Every result cell for a physical or human check stays blank until it is observed.

---

## Human-only track (never blocks software)

- [ ] **H1. A/B/C paper trial**: first task, needs no software · about 0.5 h · R1.6, R22.1, PHYS-4
  - Make three hand-made cards (index cards, punch, scissors), encoded as A, B, and C (Ride = hole 1, Interpreter = hole 2, clipped corner at top-right).
  - Lift three times: Ride, Interpreter, both. Rods go through front to back.
  - Record which cards were released and held, which rod held each, any sticking, the date, and the materials.
  - Pass if: Ride releases A and B, Interpreter releases A and C, and both rods release A only.
- [ ] **H2. Calibration print check**: after S4 (hand-off 1) · about 0.75 h · R15.8, PHYS-1/2/3
  - Print `#/print/calibration` at 100% and measure both 50 mm bars.
  - Run gauges A–D and fill in the RECORD block.
  - Gauge B's load is a provisional bench check. Ladder widths are template dimensions unless you measure your cuts.
  - Enter the values on the calibration screen once S6 is done.
- [ ] **H3. Demo kit print, monochrome, and alignment check**: after S8 (hand-off 2) · about 0.5 h · R16.8, PHYS-5, PHYS-8
- [ ] **H4. Recruit a volunteer (V) and a third person (T)**: anytime. V must not have seen the app. Record role codes only.
- [ ] **H5. Intake: you (U) prepare 27 of the 32 record cards**: after S8 and H3 · about 1.5–2 h
- [ ] **H6. Fresh-volunteer trial**: after H5 · about 1 h · R22.2, E1, PHYS-6/7/9
  - V prepares and times 5 cards. Setup time is recorded separately.
  - After intake, T builds **4 matched pairs of distinct queries**, matched on condition count and approximate match count using the answer key. T assigns Rods or Table within each pair and **alternates which method goes first** across pairs.
  - Record the 8 runs in order. T checks IDs after each run without revealing the key.
  - Results are one volunteer's observation.
- [ ] **H7. Transcribe observations** into `docs/verification-log.md` (or send them to me to transcribe verbatim).
- [ ] **H8. Screen and access review**: after S16 · about 0.5 h · HUMAN-1/2
- [ ] **H9. Filming**: after S19, ideally after H6
- [ ] **H10. Writing**: the Devpost text, Kiro write-up, and shot list. Drafts are in `docs/submission/` in the local copy, which is kept out of the public repository.
- [ ] **H11. Authorize** any deployment, publishing, or submission.

---

## Software track

### Phase A — Foundation and calibration (hand-off 1)

- [x] **S1. Scaffold and tooling** · 1.25 h · R21.3–R21.7, R23.2
  - Output:
    - Vite + React + TypeScript (strict), Vitest, fast-check, Testing Library, and the bundled fonts.
    - `tokens.css`, `base.css`, `print.css`.
    - Hash router, header with the 3 nav items, and the session provider.
    - npm scripts `dev`, `build`, `test`, `test:model`, `check:dist`.
    - `LICENSE` (MIT), a README stub, and `docs/verification-log.md`.
  - Verify: `npm run build` passes, `npm test` runs, and the nav shows exactly "Sort deck", "Make a kit", "Reconcile".
- [x] **S2. Model core and demo data** · 2.0 h · R3, R8, R11.3, R13
  - Output: types, geometry (F1, CALIBRATION), format fingerprint, kitId (+ kitKey), triage, text, and the data sets.
  - Verify: G1, G2, K1–K5, the triage property, and demo composition (30 + 2) pass.
- [x] **S3. Steering file and one test hook** (Kiro trigger observed 2026-11-30: run 1 exposed a lower-case drive-letter defect, fixed in scripts/hook-run.mjs; run 2 passed 118/118. See docs/kiro-evidence.md K3) · 0.5 h · R21.9, E6
  - Output: `.kiro/steering/needlefall.md`, and `.kiro/hooks/model-tests.kiro.hook`, which runs `npm run test:model` as a shell command.
  - Verify: edit `src/model/geometry.ts` and confirm the hook fires and runs the command. Save the real command and output in `docs/kiro-evidence.md`.
- [x] **S4. Print shell and calibration sheet** · 2.0 h · R15, R16.1, R16.3, R16.6
  - Output: `PrintShell` (sheet sizing, header and footer, legend strip, toolbar) and `Calibration` (100% box, 50 mm bars, gauges A–D with the bench-check and template-width labels, RECORD block).
  - Verify: G3 passes, and the route renders a single Letter portrait sheet.
  - **Hand-off 1**: the route, the print settings, what to measure, and the materials.

### Phase B — Logic, fit, printable kit (hand-off 2)

- [x] **S5. Ideal sort, written search, check** · 1.75 h · R1.1–R1.2, R2, R10, R11.6, R12.6
  - Verify: P1–P6, the disagreement fixtures, A/B/C, practice, demo counts, and the arch tests pass.
- [x] **S6. Fit check and minimal calibration panel** · 1.0 h · R4, R15.6, E2
  - Output: `fitCheck` with H1–H3 labelled Hypothesis, `bench` and `observed-template` bases, and a screen panel with the rod and punch inputs, the minimal observed fields, and a plain fit list.
  - Verify: G4 and the **G5 binding fixture** pass. With no rod entered, the panel shows "Enter your rod diameter to check fit."
- [x] **S7. Card face, blank cards, worked example** · 1.75 h · R1.5, R3.2, R13.5, R16.2, R16.5
  - Verify: the A/B/C diagram offsets equal the model, and every card shows the kit ID and the full legend.
- [x] **S8. Guides and trial materials** · 1.5 h · R16.2–R16.4, R22, E1
  - Output: notching guide with alignment page, sorting sheet, review sheet, plain record table, answer key with the matched-pairs helper, A/B/C trial sheet, volunteer worksheet (4 pairs × 2 runs, alternating first method).
  - Verify: every route renders, the answer key equals §10.2, and the worksheets have no pre-filled results.
  - **Hand-off 2**: the print order.

### Phase C — Interactive deck

- [x] **S9. Sort state machine and text** · 1.25 h · R6, R7, R20.4
  - Verify: the reducer tests cover every row of §13.1, and the text tests pass.
- [x] **S10. Sort view (functional, restrained motion)** · 2.0 h · R5, R6, R7, R11.4–R11.5, R19, R20
  - Output: deck SVG with the rise and pause (a simple settle, no stagger), rods, chips, change question and replace, Reset, result slip, held groups as text, review tray, a static wider landing area for one rod, the live region, and the phone layout.
  - Verify: component tests for the first lift, 5 rapid clicks, stale clearing then 11, reduced motion, and Check result.
- [x] **S11. Inspection** · 1.0 h · R9
  - Verify: focus returns to the opener on Escape, and the held and released texts appear.
- [x] **S12. A/B/C deck and "The missing notch"** · 1.0 h · R1.3–R1.4, R12
  - Verify: the exact A/B/C sentence appears. In practice, Lift stays locked until a prediction is made, PC4 is held, the explanation appears, Check result reports a missed match, and return works.

### Phase D — Kit editor, re-entry, export

- [x] **S13. Basic kit editor** · 1.5 h · R13.6–R13.7, R14
  - Verify: validation messages appear, a title edit keeps the ID, and a label edit or reorder shows the ID-change notice.
- [x] **S14. Basic re-entry, with short-ID ambiguity pause** · 2.0 h · R17, E4
  - Verify:
    - The 9-case rules table passes.
    - RC3 shows "Hole 2 is closed. The written answer is Yes."
    - Acknowledging keeps the observations.
    - Save is blocked while a control is not recorded.
    - The duplicate-ID dialog appears.
    - Two known kits sharing an ID make re-entry pause, and "I can't tell" saves an unresolved record with its explanation.
- [x] **S15. Session persistence and export** · 1.0 h · R18
  - Verify: the export shape test passes, work persists across views, `beforeunload` is active only when dirty, and export clears dirty.

### Phase E — Release

- [x] **S16. Accessibility, layout, and build pass** · 1.0 h · R19.6–R19.7, R20, R21.5
  - Verify: `npm run build`, `npm run check:dist`, and the full `npm test` pass, as does the contrast test.
- [x] **S17. README, deploy note, verification log** (clean copy in %TEMP%\needlefall-clean: `npm ci` 116 packages, `npm test` 157/157, `npm run build` passed) · 0.5 h · R23.2–R23.3
  - Verify: `npm ci && npm test && npm run build` passes from a clean state, and every physical claim is marked Unverified.
- [x] **S18. Print-fit fixes** · 1.0 h · R16.4–R16.6, E3
  - Output: render every print route to PDF with a headless browser at Letter size. Check the page counts, that no card splits, and that marks survive with backgrounds off. Fix any overflow.
  - Verify: the expected page counts match, and the results are logged.
- [x] **S19. Release verification** · 0.75 h · R21.4–R21.5, R23.3, E6
  - Output: test the production build with `vite preview`. Do a final run of the full test suite and the dist check. Finalize the verification log and the evidence log.
  - Verify: everything passes, and the logs are complete.

### Floating

- [ ] **F1. Apply observed calibration** · ≤ 0.25 h (contingency)
  - When H2 values arrive, update the panel and, if needed, `geometry.ts`. A change to hole positions means a new format version, so explain it first.

---

## Final refinement pass (authorized 2026-11-30, after S1–S19)

Baseline: 160 unit/component/property tests, 19 Edge browser checks, clean install verified. **Result:** 167/167 (twice), 24/24 Edge browser checks plus 5 video segments, 11/11 print routes (fit, monochrome, kit ID), clean install repeated (167/167). After images: `docs/media/after/` (local copy only). Found by playing the judge flow on the production build at 1366 × 768 and 390 px (before images: `docs/media/before/`, local copy only). In priority order:

- [x] **R1. Make the first lift explain itself.**
  - What is missing now: the rods on the deck are unlabelled orange stubs, the released tiles are too small to show their notches, and nothing on the table says why the cards fell.
  - Fix: add a rod key (rod → hole → question) and number each rod cap. Add a caption generated from the data that explains which cards were released or held. Magnify the hole area on released tiles.
  - The reduced-motion final frame must be equally clear. · R5, R9, R20.3
- [x] **R2. Show why cards were held.**
  - What is missing now: the held groups are collapsed, so the "why held" path is hidden.
  - Fix: open the groups by default on wide screens, add a one-line explanation, and make the front card of the stack inspectable. · R9.4, R20.3
- [x] **R3. One-step sample in Reconcile.**
  - What is missing now: "Try the sample card" is a quiet link that needs two more clicks, and an unresolved record has only a generic "Edit".
  - Fix: the sample opens the entry form directly with the card drawn beside it. Add a Resolve action. State that the export includes unresolved records and their candidate kits. · R17, E4
- [x] **R4. First physical test packet.**
  - What is missing now: the trial documents are a flat link list.
  - Fix: add `#/print/first-test` (calibration sheet plus an A/B/C and gauge results form, with blank fields for both scale bars, gauges A–D, released IDs and sticking). Group the Make a kit print links as: start here, full kit, trial, third person only. · R15, R16, R22
- [x] **R5. Print verification.** Add a monochrome check to print-fit (computed colours in print media are greyscale) and render every route to PDF. · R16.5
- [x] **R6. Release defects.** Rerun rapid clicks, Reset mid-lift, query change, focus return, keyboard, reduced motion, narrow layout, offline and the 5N9-N57 collision through the UI. Add a regression test for each fix. · R6, R20, R21
- [x] **R7. Release artefacts.**
  - Redact private machine data (user paths, session ID) from the evidence files.
  - Capture final screenshots and Playwright browser videos.
  - Produce a deployable `dist` zip and the repository file list.
  - Finalize the README, Devpost text, Kiro write-up, two shot-list cuts and the release checklist. · R23

---

## Conditional verification pass (E7): at most 1 h, only if release work is on track

- [x] **V1. Browser walkthrough** (about 20 min)
  - Use browser MCP if available. Otherwise run Playwright from the terminal and record it as terminal verification.
  - Check: the opening lift at 390 px, keyboard-only use, reduced motion, that a changed query clears the count, that the opening shows 4 of 30, and that the 2 review cards are counted separately.
- [x] **V2. One read-only custom reviewer**, if supported. Scope: kit ID compatibility and Unknown/Unclear handling. Each finding needs a file or fixture and exact reproduction steps. Fix verified issues within scope and rerun the checks.
- [x] **V3. Power** (none installed; not used): only if one is already installed and directly helps with print output or browser checks.
- [x] **V4. Evidence log** entries for V1–V3 in `docs/kiro-evidence.md`.

---

## Stretch (outside the committed schedule)

- [ ] X1. "How it works" dialog · 1.0 h
- [ ] X2. Motion polish: fan stagger, rod-withdraw animation, animated widening of the landing area · 0.5 h (moved out by E3)
- [ ] X3. Calibration-panel extras: the printed-notch override and a styled fit table · 0.5 h (moved out by E3)
- [ ] X4. Held-card pointing: chip outlines the card in the stack, with a leader line · 0.5 h (moved out by E3)
- [ ] X5. Magnified notch loupe · 0.5 h
- [ ] X6. Session lift history · 0.5 h

## If time still runs short (cut from the top)

1. V1–V4 (conditional by definition).
2. Trial sheet styling: plain ruled tables, with every field kept. (0.25 h)
3. Kit editor simplified to numbered text fields plus a basic preview (D1). (0.75 h) **I will ask before cutting custom kits entirely.**
4. Phone refinements beyond readable, no horizontal scroll, and question + deck + Lift together. (0.25 h)

**Never cut:** the first-click lift, one- and two-rod sorting, A/B/C, practice, the calibration sheet with gauges, the printable demo kit with ID and legend, Unknown ≠ No with separate fields, triage, Check result, basic re-entry with the ambiguity pause, export, keyboard controls, Letter printing, the separation of ideal-sort and geometry tests, and the binding fixture.

## Estimate summary

| Phase | Tasks | Hours |
|---|---|---|
| A | S1–S4 | 5.75 |
| B | S5–S8 | 6.00 |
| C | S9–S12 | 5.25 |
| D | S13–S15 | 4.50 |
| E | S16–S19 | 3.25 |
| **Committed** | 19 tasks | **24.75** |
| Contingency (F1) | | 0.25 |
| Conditional V1–V4 | | ≤ 1.0 |
