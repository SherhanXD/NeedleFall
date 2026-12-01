# Kiro evidence log (for the Devpost write-up)

Each row records a Kiro feature actually used, what it checked, the result I observed, and what changed. **This is software verification only.** The physical card trials are logged separately in `docs/verification-log.md` §4, and all of them are still Unverified. Dates are 2026-11-30, Phoenix time.

## Main evidence: the 5N9-N57 short-ID collision

The kit ID printed on every card is 6 characters (`XXX-XXX`, 30 bits). It is computed from the card format version and the normalized questions. The spec (E4) says that if two known kits share a printed ID, re-entry must **pause**, and it must never apply the wrong legend.

1. **How it was found.** After the build passed its own tests, I ran one **general-purpose Kiro sub-agent** with an explicitly read-only, scoped brief: find reproducible failures in kit-ID compatibility and in Unknown/Unclear handling, with a file and exact steps for each. It searched label variants and found a real collision under format F1:
   - `Blanket 1157 requested?` → **5N9-N57**
   - `Blanket 113772 requested?` → **5N9-N57**

   Both pass kit validation. It then showed that the collision made a real bug reachable. Find 5N9-N57, pick the other kit, enter a card ID that already existed, and choose "Open existing record". Saving moved that record onto the other kit's legend.
2. **How I confirmed it.** I wrote fixtures first and ran them against the old code. 4 failed, and the collision fixture passed, which confirms the collision itself.
3. **What happens now in Reconcile.**
   - Entering `5N9-N57` shows "Two known kits share ID 5N9-N57. Re-entry is paused." with both legends and format codes side by side.
   - The user picks the legend printed on the card, or chooses "I can't tell".
   - A record is "the same card" only under the same full kit key. A record belonging to the other kit is never offered as "existing".
   - "I can't tell" saves the record as **unresolved** (`kitKey: null`) with an explanation. The export keeps **both** candidate kits.
4. **What prevents regression.**
   - `tests/ui/collision-5N9-N57.test.tsx` (3 tests, component level).
   - `e2e/collision.spec.ts`: builds kit A, prints it, edits the draft into kit B, then Reconcile pauses. Real Edge, production build. Screenshot at `test-results/screens/collision-5N9-N57-pause.png`.
   - `tests/model/review-findings.test.ts`, `tests/ui/review-findings.test.tsx`.

   All pass in the full suite (167/167 in the final pass).

## Feature table

| # | Feature | What it checked | Observed result | What changed |
|---|---|---|---|---|
| K1 | **Spec**: requirements → design → tasks (`.kiro/specs/needlefall/`) | Scope and behaviour before code | 3 stages, 2 scope revisions, clarifications C1–C4, D1–D3, E1–E8; tasks ticked only with evidence | Versioning became a compatibility ID. Fit check and binding fixture added. Import, A4, cold-offline deferred. The trial became 4 matched pairs. The reviewer findings were written back into design §12.8 and §13.2. |
| K2 | **Steering** `.kiro/steering/needlefall.md` (always included) | Units, Unknown/Unclear handling, module separation, wording, claims | Injected into the agent context in every turn after it was created | Enforced by `tests/arch/boundaries.test.ts`: `physical/` reads holes only, `written/` reads answers only, no demo IDs or counts in the UI |
| K3 | **Hook** `.kiro/hooks/model-tests.json` (v2, `PostFileSave`, command action, no agent call) | Saving a sorting, geometry, compare or fit source file runs the deterministic model tests | **Observed Kiro firing the hook** on `src/model/geometry.ts` (event JSON below). **Run 1 failed**: 13 suites, "Cannot read properties of undefined (reading 'config')". Kiro started the command with drive `c:\`, and Vitest 5 fails with a lower-case drive letter (reproduced: `c:\` → exit 1, `C:\` → exit 0). **Run 2, after the fix: 118/118 passed.** | Added `scripts/hook-run.mjs`, which normalises the drive letter and logs every run to `test-results/hook-last-run.txt`. The hook now runs `node scripts/hook-run.mjs`. Logs kept in `docs/evidence/`. |
| K4 | **Property-based tests** (fast-check in Vitest; P1–P6 ideal sort kept separate from G1–G5 geometry) | Agreement, shuffle and rod-order invariance, a second rod never enlarges the result, exact discrepancies, triage partition, kit-ID invariants | 1 failure on the first run (seed -875895113): a test-harness defect (D1) | Test fixed; seed logged |
| K5 | **Browser checks**: no browser MCP server was available, so **Playwright from the terminal** drove the installed Microsoft Edge against `vite preview` of the production build. This is terminal verification. | `e2e/walkthrough.spec.ts` (6): opening lift at 390 px, 4 of 30 with 2 set aside counted separately, keyboard-only flow and focus return, changed query clears the count, reduced motion, network lost after load, re-entry and export. `e2e/print-fit.spec.ts` (10 print routes). `e2e/screens.spec.ts`. `e2e/collision.spec.ts`. | 19/19 pass. Earlier runs caught a worked-example overflow and a sorting-sheet overflow (D3) and invisible tile IDs (D4). | Layout fixes. Ambiguity-choice rows enlarged to 44 px. |
| K6 | **Read-only reviewer**: no custom reviewer agent was installed, so I used **one general-task-execution sub-agent with an explicit read-only, scoped brief**. Read-only was enforced by the instructions, not by tool permissions. | Kit-ID compatibility; Unknown/Unclear handling | 4 reproducible failures plus the 5N9-N57 collision. The Unknown/Unclear area had none. | (1) Record identity uses the kit key, with padding or refusal on length mismatch. (2) The export keeps every candidate kit. (3) The ID-change notice survives navigation. (4) Control characters cannot forge the key separator. |
| K7 | **Powers** | — | None installed | Not used |

## Final refinement pass (2026-11-30)

| # | Feature | What it checked | Observed result | What changed |
|---|---|---|---|---|
| K8 | **Spec / tasks** | The judge-flow problems were planned as tasks R1–R7 in `tasks.md` before coding | All 7 ticked with evidence | `design.md` §21a records the presentation changes |
| K9 | **Hook** (verified runner) | Fired on saving `src/model/text.ts` while adding the generated table caption | 118/118 passed, logged by `scripts/hook-run.mjs` | Runner now also redacts the project path, home folder and session ID from its log |
| K10 | **Playwright from the terminal** (Edge, production build; no browser MCP) | First-time judge flow at two sizes (before and after), print fit with greyscale and kit-ID checks on 11 routes, rapid clicks and Reset during a lift, the 5N9-N57 collision through the UI, 5 recorded demo clips | 24/24 checks; print 11/11; PDF page counts as expected | Rod key, generated explanation, magnified tiles, open held groups, one-step sample, Resolve, first-test packet, grouped print links |

No reviewer sub-agent was run in this pass. No specific remaining risk justified one.
## Hook trigger: actual event and result (run 2)

```
trigger: Kiro hook PostFileSave (.kiro/hooks/model-tests.json)
started: 2026-12-01T01:29:58.127Z  finished: 2026-12-01T01:30:01.242Z
hook cwd: c:\<project>  run cwd: C:\<project>
stdin: {"session_id":"sess_<redacted>…","hook_event_name":"PostFileSave","cwd":"c:\\<user-home>\\Kiroween","file_path":"c:\\<user-home>\\Kiroween\\src\\model\\geometry.ts"}
command: npm run test:model  exit: 0
 Test Files  13 passed (13)
      Tests  118 passed (118)
```

Full logs:
- `docs/evidence/hook-kiro-run-1-failed-lowercase-drive.txt` (the failing run)
- `docs/evidence/hook-kiro-run-2-passed.txt`

The temporary comment in `geometry.ts` used to fire the hook was removed.

## Clean install (S17)

In a copy of the project without `node_modules` or build output (`%TEMP%\needlefall-clean`, same lockfile hash):
- `npm.cmd ci`: 116 packages.
- `npm.cmd test`: 157/157.
- `npm.cmd run build`: passed.
- `check-dist`: 0 external URLs.
