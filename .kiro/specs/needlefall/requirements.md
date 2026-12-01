# Needlefall — Requirements (Revision 2, reduced scope)

Spec: `needlefall` · Status: **Revision 2 approved with clarifications D1–D3 (§10.3)**

- Revision 1 was approved with clarifications C1–C4. Revision 2 keeps C1–C4 except where §10 says otherwise.
- Background only: `docs/original-brief.md`. Where the brief and this revision conflict, **this revision wins**.
- `design.md` has been rewritten for Revision 2. `design.md` and `tasks.md` go to one review before implementation.

## 0. Introduction

Needlefall resurrects edge-notched cards: a paper database that two blunt rods can search during a power outage. The web app lets a coordinator print a calibration sheet and a kit before an outage. It teaches volunteers how to sort the kit, and it lets them re-enter handwritten cards afterward. A remote judge can try the mechanism in the browser without a printer.

Needlefall is an **experimental backup**. A claim about physical or field performance appears only with a recorded observation (§8).

### 0.1 Budget and deadline

- **Software work: about 25 working hours.** This covers code, automated tests, the build, and a minimal README, licence, and deploy note.
- **Human-only work is budgeted separately and is never on the software critical path.** This covers the paper trials, physical print checks, filming, and writing (Devpost text, Kiro write-up, shot list).
- Target: submission-ready by Thu 3 Dec 2026, 6:00 p.m. Phoenix time (MST, UTC−7). Hard deadline: Fri 4 Dec 2026, 3:00 p.m. Phoenix time.

### 0.2 Tags

| Tag | Meaning |
|---|---|
| **[REQ]** | In the required release. |
| **[STRETCH]** | Built only if every [REQ] criterion passes and time remains. |
| **[DEFERRED]** | Not in this release. Listed in §9 so nothing implies it exists. |
| **[PHYS]** | Needs a printer, paper, punch, or rod. Stays "Unverified" until observed. |
| **[HUMAN]** | Done by a person, outside the software budget. |

Criteria without [PHYS] or [HUMAN] are verified by automated unit, property, or component tests, or by the build.

### 0.3 Glossary

- **Kit**: a title plus an ordered mapping of 1–8 questions to hole positions 1–8.
- **Card format version**: a version label for the physical layout that decides whether cards can share a deck. It covers card outline, hole-centre positions, orientation, and clipped corner. It changes only when a layout change would stop cards from aligning on the same rods.
- **Kit ID (compatibility ID)**: a short identifier **computed from the ordered, normalized question text and the card format version**. Cards with the same ID can be sorted together. Changing only the title keeps the ID.
- **Written answer**: `Yes`, `No`, or `Unknown`. `Unknown` covers blank, illegible, and "don't know".
- **Observed cut (hole state)**: `Open` (notch cut to the edge), `Intact` (punched, not notched), or `Unclear` (torn, partly cut, damaged).
- **Rod**: a blunt rod through one hole position of the aligned deck. One or two rods can be active.
- **Lift**: raising the active rods together. A card caught by any rod is **held** and rises. A card open at every active position is **released** and stays on the table. "The cards that fell" means the released cards.
- **Ideal sort**: the lift computed from hole states alone, assuming every open notch releases and every intact or unclear hole holds.
- **Fit check**: a separate geometry calculation that compares rod diameter, punch diameter, and notch width, and flags where real paper might bind or fail to admit the rod.
- **Hypothesis threshold**: a fit-check limit, such as clearance needed, that has not yet been measured. It is labelled as a hypothesis until an observed value replaces it.
- **Searched deck**: the cards on the rods during a lift. **Review tray**: cards set aside before sorting.
- **Physical result**: the released set from the ideal sort. **Written result**: cards whose written answers are `Yes` for every selected question.

### 0.4 Canonical orientation (C1, unchanged)

Every card is shown from the front, landscape, with the **clipped corner at top-right**. Holes run along the top edge, numbered 1 at the left. A `Yes` notch is a channel from the hole straight up to the top edge. To sort, the deck stands on its long bottom edge, all cards facing the same way. Rods pass through the stack from front to back, then lift upward. Held cards rise with the rods, and released cards remain on the table. The browser, diagrams, printed guides, tests, and accessible text all use this orientation and the words "held" and "released".

---

## 1. Release scope at a glance

| Area | Required release | Stretch | Deferred |
|---|---|---|---|
| Browser deck | One- and two-rod sorting, first-click lift, change question, reset, inspect, check result | Magnified notch loupe, lift history | — |
| Teaching | A/B/C deck, missing-notch practice | "How it works" dialog | — |
| Print | US Letter calibration page (scale bars, go/no-go hole gauge, notch-width ladder), printable kit | — | A4 |
| Kit | Basic editor: title, 1–8 ordered questions, validation, live preview. Compatibility ID from normalized questions plus card format version. Fallback if late: numbered text fields plus basic preview. | — | Version-management UI |
| Re-entry | Basic card re-entry with contradiction warnings, one versioned JSON export | — | JSON import |
| Fit | Measured rod diameter as input, fit check with hypothesis thresholds | — | — |
| Offline | No runtime network requests after load | — | Cold-offline reload |
| Testing | Unit, property, fixture, and component tests | One Playwright walkthrough | Full browser suite |
| Kiro | One steering file, one deterministic test hook | — | Custom reviewer agent |
| Human-only | A/B/C paper trial, print checks, fresh-volunteer trial, filming, writing | — | — |

---

## 2. Mechanism

### R1. A/B/C acceptance example [REQ]

This example is normative:

- Card A has open notches for Ride and Interpreter.
- Card B has an open Ride notch and an intact Interpreter hole.
- Card C has an intact Ride hole and an open Interpreter notch.
- Lifting Ride alone releases A and B.
- Lifting Interpreter alone releases A and C.
- Lifting both releases A. B and C stay supported on different rods.

Acceptance criteria:

1. A unit test encodes A, B, and C (Ride = hole 1, Interpreter = hole 2) and asserts all three outcomes.
2. In the two-rod lift, the model reports B held by the Interpreter rod and C held by the Ride rod.
3. The browser offers the A/B/C deck. Its accessible text for the two-rod lift is exactly: "A was released. B was held by the Interpreter rod. C was held by the Ride rod."
4. The A/B/C deck is drawn exploded, so each card's holes and ID are visible. Each held card is drawn touching the rod that holds it.
5. The printed worked example and the sorting sheet show the same three outcomes with the same wording.
6. [PHYS][HUMAN] The paper A/B/C trial (R22.1) reproduces all three outcomes.

### R2. Ideal sorting model [REQ]

1. A card is released **if and only if** its hole state is `Open` at every active rod position. Otherwise it is held, and the model lists every rod that holds it.
2. The ideal sort reads only rod positions and hole states. It never reads written answers or geometry.
3. Shuffling the searched cards does not change which cards are released or which rods hold each held card.
4. Swapping the order of two rods does not change membership.
5. Adding a second rod never enlarges the released set. The two-rod result equals the intersection of the two one-rod results.
6. The lift accepts 1 or 2 distinct positions within the kit and rejects anything else.
7. Property tests for R2.3–R2.5 are kept **separate from** geometry and fit-check tests (R4). The ideal-sort properties assume perfect paper.

### R3. Card geometry in millimetres [REQ]

1. One geometry definition, in millimetres, defines the card format. It covers card size, the 8 hole-centre positions, punch diameter, hole-centre distance from the top edge, notch width, clipped corner, cut lines, writing area, and page margins.
2. Screen drawings and every print layout are generated from this definition. No component hardcodes a card dimension or hole position.
3. The 8 hole positions are fixed for the format. A kit with N questions uses positions 1..N.
4. A test checks that holes stay inside the card, do not overlap each other, the clipped corner, or the writing area, and that cards stay inside the page margins.
5. Every dimension that has not been physically checked is marked "provisional" in the spec, and the spec lists which check settles it.

### R4. Rod fit check (geometry, separate from sorting) [REQ]

1. The **measured rod diameter** (mm) is a user input, along with the punch diameter in use. The values are entered on the calibration page. They are not hardcoded, and they are not part of the kit ID.
2. A pure fit-check function takes rod diameter, punch diameter, notch width, and optionally a measured per-hole notch width. For each hole it returns one of:
   - fits;
   - possible binding (notch or hole clearance below the hypothesis threshold);
   - rod will not enter.
3. Every threshold used by the fit check is a named constant labelled **"Hypothesis"**, with an empty "observed value / date / source" field. The interface shows "Hypothesis, not yet observed" next to any fit result that depends on one. When an observed value is recorded, it replaces the hypothesis, and the label changes.
4. **Binding fixture:** a card with written answer `Yes` and hole state `Open`, but a measured notch width narrower than the rod. In the test:
   - the written search includes the card as a match;
   - the ideal sort releases it;
   - the fit check flags "possible binding" for that hole.
   The test asserts all three, and that the ideal sort and the written search are unaffected by geometry.
5. Fit-check results never change the ideal sort, the written search, or the displayed match count. They appear only as advisory notes.

---

## 3. Browser deck

### R5. Opening state and first lift [REQ]

1. The default route opens directly on the sorting table with no splash screen or modal. It shows a 30-card deck from the front, two inserted rods (Ride, Interpreter), the question "Who requested a ride and an interpreter?", and a review tray holding 2 cards.
2. A single primary button, **"Lift the deck"**, sits next to the deck. It is visible without scrolling at 1366×768 and at 390 px wide.
3. **The visitor's first click or tap on "Lift the deck" operates the lift.** No step is needed first.
4. During the lift, held cards and rods rise. The motion pauses briefly at the top, then the released cards settle on the table with readable IDs.
5. Afterward, the result reads "4 of 30 cards matched." with "2 set aside for review" next to it. A polite live region announces "4 of 30 cards matched. 2 set aside for review." Both counts come from the data.
6. Introductions and settings are available after the first interaction and never block it.

### R6. Lift states and coherence [REQ]

1. The sort view follows an explicit state machine: `ready`, `lifting`, `lifted`, `stale`.
2. Clicks on "Lift the deck" during `lifting` are ignored. Five rapid clicks produce one lift and one announcement.
3. Query-changing controls are inactive during `lifting`. Reset always works and cancels the animation.
4. Changing the query after a lift clears the count and released cards immediately. A stale count is never shown under an edited question.
5. With reduced motion, the final state appears without travel animation. The result and announcement are the same.
6. The `lifted` state is understandable as a still image: rods, raised held cards, released cards with IDs, and the result text.
7. Card positions stay the same across lift, inspect, change question, and lift again.

### R7. Rods and changing the question [REQ]

1. "Change the question" sits next to the current rods. It lets the user pick one or two of the kit's questions by keyboard or touch, without dragging.
2. With no rods, "Lift the deck" is inactive, and the view says "Insert a rod to begin."
3. When both slots are full and another question is picked, the user chooses which rod to replace. Nothing is replaced silently.
4. Removing the Interpreter rod changes the question to "Who requested a ride?", clears the old result, and visibly widens the landing area on the table before the next lift. Lifting then shows the Ride-only count, which comes from the data.
5. **Reset** restores the 30-card deck, Ride + Interpreter, and `ready`.
6. Zero, one, some, and all matches each produce a correct result and announcement.
7. The question sentence is generated from the kit's question data.

### R8. Demo data [REQ]

1. The demo kit has 4 neutral logistics questions: 1 Ride, 2 Interpreter, 3 Water refill, 4 Device charging.
2. The demo has **32 fictional cards in total: 30 in the sorting deck and 2 set aside for review.** IDs are unique, anonymous, and 6 characters or fewer.
3. The 30 sorting-deck cards are complete (Yes or No for every question) and correctly encoded (Yes = Open, No = Intact).
4. Exactly 4 cards match Ride + Interpreter. There is at least one Ride-only card, one Interpreter-only card, and one card with neither.
5. At least one question pair returns exactly 1 card, and at least one returns 0.
6. The 2 set-aside cards are placed in the review tray by the triage rule (R11.3). One has an `Unknown` answer, the other an `Unclear` hole, and each shows its reason.
7. A test fails if presentation code contains the opening IDs or a literal result count.

### R9. Inspecting a card [REQ]

1. Any released, held, or set-aside card can be inspected by click, tap, or keyboard without losing the query or result.
2. The inspection shows the card face from the front: every hole with its number, open notches as channels to the top edge, intact holes as closed circles, and the written answer beside each question. Notches and holes differ by shape, not colour alone.
3. The selected positions are highlighted together with their written answers.
4. A held card names the rod or rods that held it, for example "Held by the Interpreter rod (hole 2 is intact)." A released card says "Released: holes 1 and 2 are open."
5. Closing the inspection (button, Escape, or backdrop) returns focus to the control that opened it.
6. On a 390 px phone, the inspection is a full-width panel.

### R10. Check result: independent comparison [REQ]

1. After a lift, "Check result" compares two separately implemented computations:
   - the ideal-sort released set (R2);
   - the written search, which finds cards in the searched deck whose written answers are `Yes` for every selected question.
2. The two computations share no filtering or predicate code, only data types. A test checks their imports.
3. Discrepancies are listed by card ID with a reason: extra match, missed match, or `Unknown` at a selected position.
4. For a complete, correctly encoded deck, the check reports agreement.
5. Checking never changes the result or the deck.

### R11. Written answers, Unknown, and review [REQ]

1. Written answers (Yes / No / Unknown) and observed cuts (Open / Intact / Unclear) are **separate fields on every card**. Editing, re-entry, and export keep both.
2. An intact hole is never presented as meaning No. The interface and the guides say that a closed hole cannot tell No from unanswered.
3. **Triage:** a card with any `Unknown` answer or any `Unclear` hole goes to the review tray with a visible reason, for example "Question 2 has no written answer" or "Hole 1 is unclear". One pure function applies this to every deck.
4. Review-tray cards are never part of a lift. Results state the searched deck size and the review count separately.
5. The physical result is labelled "the cards that fell" or "released". It is never called confirmed.
6. A written `Yes` with an `Intact` hole, or a written `No` with an `Open` notch, is a **definite discrepancy**, not a triage reason. It is reported by Check result and in re-entry. The clean demo deck contains none.

### R12. Practice: "The missing notch" [REQ]

1. "The missing notch" is reachable from the sort view after the first lift. It loads a small practice deck with the Ride rod.
2. One card has written `Yes` for Ride and a visibly `Intact` hole 1. Triage leaves it in the practice deck.
3. The visitor is asked "Will this card fall?" and must answer before Lift unlocks.
4. On lift, the card stays on the Ride rod and is shown as held. The discrepancy is not revealed before the lift. The prediction is acknowledged without scoring.
5. After the lift, inspection highlights the written `Yes` and the intact hole 1 together, with one sentence: "The volunteer wrote Yes for Ride but never cut hole 1, so the rod still holds the card."
6. Check result lists the card as a missed match.
7. One control returns straight to the clean demo deck in `ready`.

---

## 4. Kit and print

### R13. Kit identity and mapping [REQ]

1. Every kit has a short **compatibility ID**, computed deterministically from (a) the **card format version** and (b) the **ordered, normalized question text**. Normalization trims, collapses internal whitespace, applies Unicode NFKC, and lowercases.
2. Identical mappings on compatible layouts share an ID: same normalized questions, same order, same card format version, so the same hole positions and orientation. Two coordinators who build the same mapping get the same ID, and their cards can be sorted together.
3. **Title edits keep the ID.** Editing any question's text (beyond case and whitespace), reordering, adding, or removing questions produces a new ID. So does an incompatible layout change, meaning hole-centre positions, card outline, orientation, or clipped corner, which bumps the card format version.
4. Changes that do not affect alignment keep the format version and the ID. Examples are punch diameter, notch width, and print-only styling. A test fails if alignment-relevant geometry changes without a format-version bump.
5. **The kit ID and the numbered legend (hole number → question) are printed on every card and every guide page.**
6. When an edit changes the ID, the editor states: "This changes the hole mapping. The kit ID becomes {new}. Cards printed as {old} keep the {old} mapping."
7. Every kit that has been printed or used for re-entry stays available in the tab under its own ID. Re-entry always applies the mapping of the record's kit ID. There is no "latest version" fallback.
8. [DEFERRED] There is no interface for browsing, comparing, or migrating kit versions.

### R14. Basic kit editor [REQ]

1. "Make a kit" opens with the editable cooling-center kit. "Start a blank kit" is also offered.
2. The user edits the title and 1–8 short affirmative questions, and can add, remove, and reorder them with buttons, without dragging.
3. A card preview updates on every edit, using the R3 geometry.
4. Printing is blocked, with a specific message, for empty labels, duplicates (trimmed, case-insensitive), zero questions, or more than 8.
5. Labels that will overflow are flagged. Long labels use the numbered legend away from the holes. Hole positions never move.
6. **The basic editor stays required.** If the schedule slips, it is simplified to numbered text fields (one per position) plus a basic preview, and reordering and inline polish are dropped. **Cutting custom kits entirely needs the user's approval first.**
7. **Delivery order:** the demo kit print and the calibration page are delivered before the editor, so the paper trial can begin early.

### R15. Calibration page, US Letter [REQ]

1. The calibration page is the first printable document. It is reachable from Make a kit and directly by URL.
2. It shows "Print at actual size / 100%" prominently, and a labelled 50 mm reference in both directions. It says to fix print scale before changing any hole dimension.
3. It includes a **go/no-go hole gauge**. Using only their own punch and rod, the user can tell whether the rod passes freely through a punched hole (go) or catches (no-go).
4. It includes a **notch-width ladder**: a graded series of notch widths, each labelled in millimetres, cut from punched holes. The user finds the narrowest notch the rod leaves freely, without calipers.
5. It includes a rod-width ladder: labelled slots of known width. The user can bracket the rod diameter to enter it (R4.1) without calipers.
6. It has blank fields to record the punch, rod bracket, chosen notch width, date, and paper. A note says these observed values replace the hypothesis thresholds (R4.3).
7. All marks are generated from the R3 geometry and drawn as ink strokes, so they survive monochrome printing with background graphics off.
8. [PHYS] Both 50 mm references measure 50 ± 0.5 mm. The gauge and ladder results are recorded.

### R16. Printable kit, US Letter [REQ]

1. Printing uses the browser print dialog, so the user can print or save a PDF.
2. The kit includes:
   - blank cards (with legend, orientation corner, Yes / No / Unknown answer boxes, hole marks, notch cut lines, card ID field, review checkbox);
   - a worked A/B/C example;
   - a notching guide (punch every hole and cut Yes notches as **separate steps**, plus the alignment check: stack with clipped corners together and confirm a rod passes freely before recording any answers);
   - a sorting sheet;
   - a manual review sheet;
   - a **plain unsorted record table** of the demo records, for comparison in trials.
3. Every card and guide page shows the kit ID, the mapping, the title, and "Page n of N".
4. The printed instructions say that a printer only marks locations. The volunteer punches every hole and cuts each Yes notch.
5. Cards never split across a page break.
6. Everything stays legible in monochrome with background graphics off. Cut lines and holes are strokes, not fills.
7. The paper kit can be followed with the computer closed. The R22.2 trial checks this.
8. [PHYS] A monochrome print on the chosen stock is legible, and its cut lines are visible.
9. [DEFERRED] A4 layouts.

---

## 5. Re-entry and export

### R17. Basic card re-entry [REQ]

1. "Reconcile" lets the user pick a kit by ID (from the kits available in the tab), then enter a neutral card ID (1–6 characters).
2. **Observed cuts** (Open / Intact / Unclear per hole) and **written answers** (Yes / No / Unknown per question) are entered in two visually separate groups by tap or keyboard.
3. Every control starts as "not recorded", and the record cannot be saved until each control has a value. There are no silent defaults, and `Unknown` is an explicit choice.
4. Contradictions are reported in specific language:
   - "Hole 3 is closed. The written answer is Yes."
   - "Hole 2 is open. The written answer is No."
   - "Hole 4 is open. The written answer is Unknown."
   - "Hole 1 is unclear. Check the card by hand."
5. Acknowledging a contradiction records the acknowledgement and keeps both observations unchanged.
6. Re-entering an existing card ID offers "Open existing record" or "Cancel". Nothing is replaced silently. Editing an existing record is an explicit action.
7. A fictional sample card, drawn on screen with one deliberate contradiction, lets a judge try re-entry without a real kit.
8. Demo data and custom records are kept apart. Demo, practice, and sample data are never exported as custom records.

### R18. Session memory and one versioned export [REQ]

1. Custom kits and records live in memory in the open tab. Nothing is sent over the network or written to storage.
2. Navigating between Sort deck, Make a kit, and Reconcile keeps all work in the tab.
3. Make a kit and Reconcile display exactly: "Saved in this tab until you close or refresh it."
4. **One export format:** a JSON file with `format`, `schemaVersion: 1`, the custom kits (compatibility ID, card format version, title, numbered legend), and the records (kit ID, card ID, written answers, observed cuts, acknowledgements). Export is visible whenever custom work exists.
5. A leave-page warning appears only while unexported changes exist, where the browser supports it. A successful export clears it until the next edit.
6. A test checks that the export includes `Unknown` answers, `Unclear` holes, acknowledgements, and the kit mapping, and that it validates against the documented schema.
7. [DEFERRED] JSON import.

---

## 6. Presentation and access

### R19. Visual identity and layout [REQ]

1. The look is a municipal field kit on a desk: warm ivory stock, charcoal ink, a deep petrol-blue table, and restrained orange for the active rod and the primary button only.
2. Cards have a clipped orientation corner, generous writing space, and numbers aligned beneath each hole. Instructions use a humanist typeface, and measurements and IDs use monospaced numerals. Fonts are bundled locally.
3. The deck is the main visual element. It has visible thickness, a restrained shadow, a clean paper edge, and space around the rods. At 1366×768, an intact hole and an open notch are clearly different by shape.
4. There are no filler badges, decorative statistics, marketing headings, dashboard panels, or Halloween decorations.
5. Navigation has exactly three items: "Sort deck", "Make a kit", "Reconcile".
6. At 1366×768, the question, deck, rods, Lift button, and result fit in the first viewport. At 390 px, the question, deck, and Lift button sit together at the top, with no horizontal scrolling.
7. Text meets 4.5:1 contrast and essential graphics 3:1. The palette pairs are checked by a test.
8. [HUMAN] The main screens are reviewed at both sizes on real devices or browser emulation.

### R20. Accessibility [REQ]

1. The complete required workflow works by keyboard alone and by touch alone, without dragging.
2. Focus is always visible. Every control has a meaningful accessible name.
3. The deck has a text equivalent: rods, searched deck size, released IDs, held IDs grouped by holding rod, and review count. It uses "released" and "held".
4. After each lift, one short polite announcement is made (R5.5).
5. Reduced motion is respected (R6.5). Inspection focus return works (R9.5).
6. Component tests check focus return, the announcement text, and accessible names on the sort view.
7. [HUMAN] A short keyboard-only and screen-reader spot check is recorded.

### R21. Content, privacy, technical foundation [REQ]

1. The setting is a fictional Phoenix cooling center. Records use neutral logistics requests and anonymous IDs. The app has no names, medical data, contact details, or location, and never asks for location permission.
2. All copy calls Needlefall an experimental backup. Physical claims follow §8.
3. The stack is Vite, React, TypeScript, SVG, and CSS. The ideal sort, written search, check, triage, fit check, geometry, kit ID, and export are pure TypeScript modules with no React imports.
4. The production build is static. It needs no accounts, backend, keys, or paid inference.
5. Every runtime asset is bundled. A build check confirms the production bundle makes no external network requests, so the loaded session keeps working without a connection.
6. [DEFERRED] Cold-offline reload (service worker). It is not claimed anywhere.
7. Testing: Vitest for unit, property (fast-check), and fixture tests; Testing Library for components. Failing property runs print a replayable seed.
8. [STRETCH] One Playwright walkthrough against the production build: first lift, change question, inspect, practice, print route, re-entry with export.
9. Kiro: **one** concise steering file covering millimetres as the single unit, Unknown is never No, and accessible text equivalents. **One** deterministic test hook that runs the model, geometry, and fit tests as a shell command when those source files change. It makes no agent calls and cannot retrigger itself. Its trigger is verified once and logged.
10. [DEFERRED] Custom reviewer agent.

---

## 7. Human-only trials and hand-off

Human-only tasks never block software tasks. Their result fields stay blank until someone observes them.

### R22. Trials [HUMAN, materials REQ]

1. **A/B/C paper trial (first task, human-only).** Make three cards from index cards or printouts with a punch and scissors. Encode A, B, and C. Run the three lifts and record which cards were released and held, plus any sticking. This needs no software. A short printable or plain-text procedure is provided. If the app is not ready, the procedure works from hand-marked cards.
2. **Fresh-volunteer trial.** The software provides the printed materials and a trial worksheet. The protocol:
   - A volunteer who has not seen the app uses only the printed instructions to prepare **5 cards** from the record table, **timing each card**.
   - The user prepares the remaining cards of the same fictional record set.
   - **After intake is complete**, a third person picks the queries. The volunteer has not seen them before.
   - The volunteer answers each query twice: with the rods, and with a **plain unsorted printed table of the same records** as the comparison method. The table is not grouped or sorted by any answer.
   - **Both methods are timed with the same rules.** Start when the volunteer sees the query. Stop when they commit their answer by saying or writing "done" with the IDs. Inserting and lifting rods counts as rod search time.
   - **Setup time is recorded separately**, before the first query and not part of any query time: aligning the deck, the alignment check, laying out the table.
   - Per-query times are recorded **in run order**, with the method used for each run, so order effects stay visible.
   - **Returned IDs are checked afterward**, not during the run, against an answer key computed from the record set and held by the third person. For each run, record missed matches and extra matches.
   - Other recorded fields: prep time per card, sticking, orientation mistakes, and unclear instructions.
3. The worksheet and verification log keep every result cell blank until observed. Nothing is simulated or pre-filled.

### R23. Hand-off and minimal docs [REQ]

1. As soon as the calibration page and printable kit work, the hand-off message gives the exact route to print, the scale measurement to check, the materials list, and the A/B/C and gauge procedure. Software work continues while physical checks are open.
2. The repository includes a README (what it is, the experimental-backup framing, run, test, build, print) and an MIT licence. The README also has a short static-deploy note.
3. A verification log records the commands run, outcomes, property seeds, and every §8 item with status "Unverified" until observed.
4. [HUMAN] Devpost description, Kiro usage write-up, demo shot list, and filming are written and done outside the software budget. Nothing is published or deployed publicly without the user's authorization.

---

## 8. Claims that need physical evidence

These claims stay "Unverified" in the app, the guides, and the docs until an observation is recorded with date, conditions, and observer.

| ID | Claim | Evidence needed |
|---|---|---|
| PHYS-1 | The printed scale is correct | Both 50 mm references measure 50 ± 0.5 mm |
| PHYS-2 | The rod passes freely through holes made with the user's punch | Go/no-go gauge result |
| PHYS-3 | A notch of the chosen width releases the rod freely | Notch-width ladder result. Replaces the fit-check hypothesis thresholds. |
| PHYS-4 | The A/B/C outcomes happen with real paper | A/B/C paper trial (R22.1) |
| PHYS-5 | A stacked deck aligns and admits a rod at every position | Alignment check |
| PHYS-6 | A full deck sorts without sticking, and released cards match the records | Fresh-volunteer trial (R22.2) |
| PHYS-7 | Any statement about prep time per card, setup time, or rod-versus-table search time | Fresh-volunteer trial timings, recorded in run order under the shared start/stop rule |
| PHYS-8 | Monochrome print on the chosen stock is legible | Print check |
| PHYS-9 | A volunteer can follow the paper kit without the computer | Fresh-volunteer trial: unclear-instruction notes |
| HUMAN-1 | The screens work at both target sizes | R19.8 |
| HUMAN-2 | Keyboard-only and screen-reader use works | R20.7 |

Software tests verify the logic. Only these observations verify paper behaviour.

## 9. Deferred (not in this release)

Version-management UI · JSON import · A4 layouts · cold-offline reload · custom reviewer agent · full Playwright suite (one walkthrough is stretch only) · browser-MCP walkthroughs · physics engine, 3D, collaboration, accounts, cloud storage, camera recognition · more than 8 questions or 2 rods.

## 10. Change log

### 10.1 Kept from Revision 1

- C1 orientation and the "held/released" wording.
- C2 deck of 32 cards (30 sorting + 2 set aside), with derived counts and the 1-card and 0-card pairs.
- C3 hole states separate from answers. Triage on Unknown or Unclear. The missing-notch lift-then-reveal behaviour, scoped to practice.
- C4 in-tab memory, the exact "Saved in this tab…" text, and the leave-page warning only while unexported.

### 10.2 Changed in Revision 2

- Scope set to about 25 hours of software work. Trials, filming, and writing are human-only, with a separate budget.
- **Kit versioning replaced by mapping-derived kit IDs.** A changed mapping creates a new kit ID, and the version-management UI is deferred.
- Kit ID **and the full mapping** printed on every card and guide.
- New R4 fit check: measured rod diameter is an input, thresholds are labelled hypotheses, and the binding fixture is defined. Ideal-sort properties are kept separate from geometry checks.
- Calibration page now has the go/no-go hole gauge, notch-width ladder, and rod-width ladder. The earlier 3 × 2 × 2 variant strips are no longer required.
- Re-entry reduced to basic. **JSON import, A4, cold-offline reload, reviewer agent deferred.** Export is a single versioned format.
- "How it works" dialog moved to stretch. The A/B/C deck explains the mechanism inside the sort view.
- Playwright suite reduced to one optional stretch walkthrough. Required verification is unit, property, fixture, and component tests plus the build.
- One steering file instead of three. One deterministic test hook.
- Trials expanded: the A/B/C paper trial is the first task. The fresh-volunteer protocol has 5 timed cards, the user preparing the rest, a third person picking queries after intake, and a plain unsorted table as comparison.
- Devpost text, Kiro write-up, and shot list moved to human-only writing.

### 10.3 Approval clarifications D1–D3

- **D1 Kit editor** (R14.6–R14.7): the basic editor stays required. If the schedule slips, it is simplified to numbered text fields plus a basic preview. Cutting custom kits entirely needs approval. The demo kit and calibration page are delivered first so the paper trial can begin.
- **D2 Compatibility ID** (glossary, R13.1–R13.6): computed from the ordered, normalized question text plus the card format version. Identical mappings on compatible layouts share an ID. Title edits keep it. Question edits, reordering, and incompatible layout changes produce a new one. The ID and numbered legend are printed on every card and guide.
- **D3 Trial timing** (R22.2): the table and rod searches are timed with the same start and stop rules. Per-query times are recorded in run order, returned IDs are checked afterward against an answer key, and setup time is kept separate.

### 10.4a Implementation clarifications E1–E8

These were approved with the task list. They refine R4.3, R13, R15.3–R15.4, R17, R21.9, and R22.2, and are detailed in `design.md` §21.

- R22.2: the 8 runs are **4 matched pairs of distinct queries**. Methods are assigned per pair, and the first method alternates. Results count as one volunteer's observation.
- R15.3: the 5-card load is a **provisional bench check**. R15.4: ladder widths are **template dimensions** unless the cuts are measured.
- R13/R17: the printed ID stays `XXX-XXX`. If two known incompatible kits share an ID, re-entry pauses for the user to confirm the printed legend and format. If ambiguity remains, the record is saved **unresolved**, with an explanation.
- R21.9: the hook trigger is verified with its real command and output saved. Caught defects are kept with their failing and passing runs. There is a bounded verification pass of at most 1 h (browser MCP or Playwright, plus one read-only reviewer if supported), and an evidence log is kept.

### 10.4 Next step

`design.md` and `tasks.md` are produced together for one review. Implementation starts only after "Approved, implement the tasks."
