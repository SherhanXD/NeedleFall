---
inclusion: always
---

# Needlefall project rules

Specs: `.kiro/specs/needlefall/` (requirements → design → tasks). `docs/original-brief.md` is background only.

## Units and geometry
- Millimetres only. Every card, hole, notch, gauge and page dimension comes from `src/model/geometry.ts`. No pixel geometry for cards; print uses `mm`.
- Alignment-relevant fields (card outline, hole centres, orientation, clipped corner) need a new card format version in `src/model/format.ts`. Punch and notch width do not.
- Values marked PROVISIONAL change only together with the design table (design §5.1).

## Data
- Written answers (`yes` / `no` / `unknown`) and observed cuts (`open` / `intact` / `unclear`) are separate fields. Never derive one from the other.
- Unknown is never No. Unclear is never open. No implicit defaults: an unrecorded value is `null` and blocks saving.
- Triage (Unknown or Unclear → review tray) happens before any lift.
- The kit ID is printed as `XXX-XXX`; `kitKey` is the full compatibility key. A short-ID collision pauses re-entry.

## Separation
- `physical/` (ideal sort) reads hole states only. `written/` reads written answers only. Neither imports the other, `compare/`, `fit/` or geometry.
- The fit check is advisory. It never changes a lift result or a count. Its thresholds are hypotheses until observed.
- `tests/ideal` never imports geometry or fit code.

## Access and wording
- Every visual state has a text equivalent. Use "held" and "released". Colour is never the only cue.
- Dialogs return focus to their opener. Respect reduced motion.
- No counts or demo IDs as literals in `src/ui` or `src/print`.

## Claims
- Physical behaviour stays "Unverified" until an observation is recorded in `docs/verification-log.md`. Trial results describe one volunteer.
