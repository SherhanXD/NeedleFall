# Needlefall — Original Brief (background only)

> **Status: background only.** This is the original project brief, saved for reference on 30 Nov 2026. It is **not** an authoritative spec. Where it conflicts with `.kiro/specs/needlefall/requirements.md` (Revision 2, the reduced-scope revision), the revision wins. The authoritative documents are, in order: `requirements.md`, `design.md`, `tasks.md`.

---

# Needlefall — Kiroween 2026 Resurrection

Build Needlefall, a working web app that resurrects edge-notched cards: a paper database people can search with two blunt rods during a power outage. The app helps a coordinator prepare a physical kit before an outage, teaches volunteers how to sort it, and lets them reconcile handwritten records afterward. An online judge can try the entire mechanism in the browser without a printer.

I am a solo intermediate web developer with approximately 25 hours and 4,000 Kiro credits. The deadline is Friday, December 4, 2026 at 3:00 p.m. Phoenix time. Target a submission-ready build by Thursday, December 3 at 6:00 p.m. Phoenix time. Spend the effort on a convincing physical mechanism, a delightful first interaction, and a kit another person can actually reproduce.

## 1. Follow this workflow before writing application code

Use a requirements-first feature spec named `needlefall`. The three authoritative project documents, in order, are:

1. `.kiro/specs/needlefall/requirements.md`
2. `.kiro/specs/needlefall/design.md`
3. `.kiro/specs/needlefall/tasks.md`

STAGE ONE — REQUIREMENTS. Inspect the workspace read-only so you understand the starting point. Create only `requirements.md`. Write numbered requirements with observable acceptance criteria. Distinguish the required MVP, optional polish, assumptions, and checks that require a physical printer or a human tester. Your first response must give the document path, summarize the important decisions, and ask me to approve the requirements. Stop there. Do not scaffold the app, install packages, create the other two documents, or implement a prototype during Stage One.

STAGE TWO — DESIGN. After I approve the requirements, create `design.md`. Include the first twenty seconds of interaction, desktop and phone layouts, visual design, card geometry, data structures, state transitions, sorting algorithm, independent comparison method, print layout, accessibility, and test strategy. Reference the requirement IDs each major decision satisfies. Identify dimensions that still need calibration. Give me the path and a concise review summary. Wait for design approval.

STAGE THREE — TASKS. After I approve the design, create `tasks.md`. Use numbered checkboxes in dependency order. Each task needs a concrete output, relevant requirement IDs, and a verification step. Estimate hours and keep the essential work within 25 hours, including testing and submission preparation. Mark human-only checks separately. Show what gets cut first if time runs short. Wait for approval before implementation.

STAGE FOUR — BUILD. When I say "Approved, implement the tasks," work through the approved list. Read the relevant spec sections before each task. Check a task off after its acceptance checks pass. Continue through ordinary reversible decisions without asking me to approve each file. If physical feedback is pending, continue independent work. If a discovery changes agreed behavior or scope, explain the issue and update the relevant spec before implementing the change.

## 2. Understand the physical mechanism

Every card in a kit has the same row of numbered holes. Each position represents one affirmative question, such as "Ride requested?" A volunteer records the written answer. For Yes, they also cut a channel between that hole and the nearest edge. When a rod passes through the aligned deck and lifts it, an intact hole catches on the rod. A correctly opened notch lets the card fall free. With two rods lifted together, a card falls only when both selected positions are notched.

Put this exact acceptance example in the requirements:

- Card A has open notches for Ride and Interpreter.
- Card B has an open Ride notch and an intact Interpreter hole.
- Card C has an intact Ride hole and an open Interpreter notch.
- Lifting Ride alone releases A and B.
- Lifting Interpreter alone releases A and C.
- Lifting both releases A. B and C stay supported on different rods.

This example must agree across the simulation, physical instructions, diagram, tests, and accessible text. Show the rods rising with the retained cards while the matching cards remain free to fall. Keep the orientation consistent. Someone should be able to point at a retained card and explain which rod held it.

## 3. Build around three real jobs

The coordinator's job is preparation. They choose questions, inspect the card, print a calibration sheet, prepare blank cards, and print instructions someone else can follow.

The volunteer's job is sorting with the power off. The paper kit must contain the question legend, orientation cue, written answer fields, cutting instructions, sorting procedure, and a place to put records needing review. This workflow must make sense with the computer closed.

The judge's job is understanding the invention quickly. Land them on a ready-to-lift deck. Give them enough freedom to change the query and verify the result. They should understand the category fit through the physical action itself.

Use a fictional Phoenix community cooling center as the demo setting. Use neutral logistics requests and anonymous IDs. Describe Needlefall as an experimental backup. Keep statements about field effectiveness tied to actual observations. The demo should work without names, medical information, contact details, or location permission.

## 4. Make the first twenty seconds excellent

Open directly on a sorting table. The visitor sees a stack of thirty fictional cards, two inserted rods, and the question "Who requested a ride and an interpreter?" Place one unmistakable button close to the deck: "Lift the deck." The visitor's first click must operate the mechanism. Keep introductions, configuration, and history available after that first interaction.

On lift, let the upper stack rise just enough to reveal the cards that fell. Four cards settle on the table. Keep their IDs readable. Announce "4 of 30 cards matched." Let the visitor inspect one without losing the query. The inspected card shows its two corresponding edge notches and written Yes answers. Connecting those physical details is the reward for clicking.

Offer "Change the question" beside the current selection. Removing the Interpreter rod should visibly widen the potential result. Let the visitor lift again and discover who requested a ride. Reset should restore the original thirty-card deck and opening pair. Repeated clicks during animation must leave the application in a coherent state. Never leave a stale count from the previous lift underneath a newly edited question.

## 5. Give the interface a distinctive identity

Design the workspace like a municipal field kit opened on a desk. Use warm ivory stock, dark charcoal ink, a deep petrol-blue table, and restrained orange for the active rod or primary control. Give the cards a clipped orientation corner, generous writing space, and numbers aligned precisely beneath each hole. Use readable humanist lettering for instructions and monospaced numerals for measurements and record IDs.

The deck itself is the main visual asset. Give it believable thickness, restrained shadows, a clean paper edge, and visible space around the rods. At ordinary laptop size, an intact hole and a channel open to the edge must look unmistakably different. Use a magnified detail when necessary. An orange highlight alone cannot communicate a notch.

Keep the navigation small: "Sort deck," "Make a kit," and "Reconcile." The helper "How it works" can open a short illustrated explanation without taking the visitor away from their current deck. Avoid filler badges, decorative statistics, oversized marketing headings, generic dashboard panels, and Halloween decorations that compete with the mechanism. Let the analogue engineering give the product its personality.

Make the interaction enjoyable through anticipation, motion, and discovery. Give the stack a brief pause at the top of the lift so the eye can follow what happened. Preserve card positions between related views. A screenshot should remain understandable with all motion turned off.

## 6. Make the browser deck real

Create thirty deterministic fictional records with unique short IDs and four questions. Exactly four complete records should satisfy the opening query. Include records matching each question alone and records matching neither. The selected rods, the cards' physical cuts, and the deck contents must determine the result. Never hardcode the four IDs or the displayed count in a presentation component.

Allow one or two active rods. A kit may contain up to eight questions, and the user chooses which one or two to query. With no rods inserted, explain how to begin. When both slots are occupied, make replacing a rod explicit. Handle zero, one, some, and all matching cards gracefully.

Provide a "Check result" action after a lift. One computation models physical support from the selected rods and observed notches. A second computation independently finds records whose written answers are Yes to all selected questions. Display discrepancies by card ID. The two computations should agree for a correctly encoded, complete deck. A shared filtering function powering both checks would defeat the purpose.

## 7. Teach the mistake that matters

Written answers and physical cuts are separate observations. The written answer can be Yes, No, or Unknown. A closed hole cannot distinguish No from an unanswered question. Model these facts explicitly and preserve them through editing, reconciliation, and export.

Include an optional practice case called "The missing notch." A volunteer wrote Yes for Ride but forgot to cut hole 1. Ask "Will this card fall?" Let the visitor predict, then lift. The card stays on the rod. On inspection, highlight the written Yes and the intact hole together. Explain the discrepancy in one sentence. Let the user return immediately to the clean demo.

Label physical output as the cards that fell. Show incomplete records and discrepancies as requiring review. On paper, the volunteer sets incomplete or questionable cards aside for manual checking. The browser must distinguish records actually included in a lift from those set aside. A result should tell the user the size of the searched deck and how many records remain under review.

## 8. Design a kit another person can prepare

The kit builder accepts a title and one to eight short affirmative questions. Start with an editable cooling-center example and offer a blank kit. As questions change, update the preview immediately. Detect empty labels, duplicates, and labels that will overflow. Use a numbered legend away from the holes when labels are long. Keep the hole positions fixed for a particular format.

Give every kit a short identifier and a version. Print both on every card and guide. Once a kit has been printed or used for records, changing question meaning or order creates a new version. Old cards retain the original mapping. A volunteer reconciling a version-one card must never accidentally apply a version-two legend.

Create a calibration page first. Use one geometry definition in millimeters for screen and print. Specify hole centers, punch diameter, distance from edge, notch opening, clipped corner, cut lines, writing area, and page margins. Include a 50 mm reference in both directions. Put clearly labeled geometry variants on the sheet so I can try my actual hole punch, card stock, and blunt rod.

A printer marks locations. A volunteer still punches every blank hole and cuts each Yes notch. Show those as separate steps. Add a simple alignment check: stack the cards with all clipped corners together and verify that a rod passes freely before encoding records. Put "Print at actual size / 100%" on the calibration page. If the reference measures incorrectly, fix the print scale before changing hole dimensions.

Deliver blank cards, a worked example, a notching guide, a sorting sheet, and a manual review sheet. Support US Letter first. Include A4 if preview checks pass. Keep cards intact across page breaks. Verify monochrome printing and usable contrast with background graphics disabled. Use the browser print dialog so users can print or save a PDF. Keep physical performance marked unverified until someone tests actual paper.

## 9. Reconcile paper records after the outage

Let a user select a kit and version, enter a neutral card ID, tap the observed notches, and transcribe written answers. Keep those two input groups visually distinct. Warn about contradictions in specific language, such as "Hole 3 is closed. The written answer is Yes." Preserve the observations when a discrepancy is acknowledged.

Support revisiting an existing ID. Prevent an accidental duplicate from silently replacing a record. Offer a versioned JSON export and validated import. Invalid files should produce useful errors while leaving the current session intact. Keep the fictional demonstration separate from custom records. Use session memory by default and make export easy to discover before leaving. Include a fictional sample card a judge can reconcile without preparing a real kit.

## 10. Choose a small technical foundation

Prefer Vite, React, TypeScript, SVG, and CSS if the workspace is empty. Reuse sound existing conventions in an established project. Keep the sorting model, answer comparison, geometry, and import validation separate from rendering. Use pure functions where they make results easy to test. A static deployment should run without accounts, backend services, API keys, or paid runtime inference.

Bundle required assets locally. After initial loading, the demonstration should continue working during that session if the connection drops. Specify separately whether a cold offline reload is supported. Avoid implying it works until verified. Use straightforward SVG and CSS transitions for the representative stack and fallen cards. A physics engine, 3D scene, live collaboration, cloud database, and automatic camera recognition are outside the MVP.

Design for a 1366-by-768 laptop and a 390-pixel phone. On the phone, keep the current question, deck, and lift control close together. Put long records behind an inspection action. Support the complete workflow by keyboard and touch without requiring drag. Include visible focus, meaningful control names, text equivalents, reduced-motion behavior, and a concise live announcement after each lift. Verify that closing an inspection panel returns focus to the control that opened it.

## 11. Use Kiro's capabilities where they produce evidence

Use the approved specs to guide development. Add concise project steering for physical units, Unknown handling, and accessible equivalents. Configure one narrowly scoped hook using the installed Kiro version's supported format. When sorting or geometry files change, it should run the relevant deterministic checks. Verify the trigger once. Avoid agent calls on every save and avoid hooks that retrigger themselves.

Use property-based testing to generate varied decks, query pairs, notch patterns, and shuffled orders. For complete correctly encoded cards, check physical results against the independently implemented written-answer search. Verify that shuffling a deck preserves matching IDs, swapping rod order preserves membership, and adding a second rod cannot enlarge the fallen set. Record seeds for failures. Include explicit mismatch and Unknown fixtures because agreement is intentionally absent in those cases.

After the central flow works, use a read-only custom reviewer agent if supported. Ask it to find one reproducible counterexample involving incorrect membership, hidden Unknowns, or mismatched print geometry. Use browser MCP if available for keyboard walkthroughs, screenshots, and checking the production build. Ordinary Playwright is a suitable fallback. Use an installed Power only when it supplies a useful capability. Keep a short record of which tools materially changed the result and how.

I control model selection and billing. Plan for Auto on routine implementation and stronger reasoning on design or a diagnosed difficult defect. Treat 3,000 credits as a planning ceiling and leave roughly 1,000 in reserve. Report actual usage only when visible. Avoid repeated whole-project reviews, broad parallel agent runs, and model changes you cannot verify.

## 12. Verify, document, and prepare submission

The first approved implementation milestone is the three-card sort plus the calibration page. As soon as both work, give me the exact local route or file to print, the scale measurement to check, the materials needed, and a short procedure for the A/B/C test. Leave that physical check open while you continue the digital deck.

Prepare a trial worksheet for a second person. Using only the printed instructions, they should prepare cards, answer unfamiliar queries, and compare results with a readable paper list containing the same fictional records. Record preparation time separately from search time. Capture missed matches, extra matches, sticking, orientation mistakes, and unclear instructions. Keep result cells blank until someone runs the trial. Software tests verify the logic. Physical observations verify the paper behavior.

Before finishing, run production build checks and browser tests for the first lift, changed query, inspection, practice mistake, kit editing, print preview, reconciliation, export, and import. Review the main screens at both target sizes. Document the commands run, observed outcomes, remaining physical checks, and known limitations. Preserve a genuine example of how a spec, hook, test, or review improved the implementation.

Prepare a README, open-source license, deployment instructions, Devpost description, Kiro usage write-up, and shot list for a public YouTube demo under three minutes. Keep `.kiro` at repository root. Open the video with an uncut physical lift if footage exists, show a remote judge changing the question, then show one printed kit and one reconciled card. Label pending footage and URLs accurately. Publishing happens after my authorization.

START WITH STAGE ONE. Your only written artifact on this first turn is `.kiro/specs/needlefall/requirements.md`. Give me its path and a short review summary, then wait for my approval.
