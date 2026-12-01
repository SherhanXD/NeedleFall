# Needlefall — Design (Revision 2)

Spec: `needlefall` · Status: **Draft, awaiting review together with `tasks.md`**
Authority: `requirements.md` Revision 2 with clarifications C1–C4 and D1–D3. Requirement IDs are cited in brackets, e.g. [R5.3]. Background only: `docs/original-brief.md`.

---

## 1. Overview

Needlefall is a static single-page app. It has three views (Sort deck, Make a kit, Reconcile) and a set of print routes. All mechanism logic lives in pure TypeScript modules. React renders state and dispatches events.

```
            ┌───────────────────── pure TypeScript, no React ─────────────────────┐
            │ model/   types · geometry · format · kitId · triage · text · data/   │
            │ physical/lift        (ideal sort: hole states only)                 │
            │ written/search       (written answers only)                         │
            │ compare/check        (compares the two outputs)                     │
            │ fit/fitCheck         (geometry + rod + thresholds; advisory only)   │
            │ kit/validate · reentry/rules · io/exportFile                        │
            └───────────────────────────────┬─────────────────────────────────────┘
                                            ▼
                    state/session (one useReducer store, in memory)
                                            ▼
          print/*  (calibration, kit documents)    ui/sort/*   ui/kit/*   ui/reentry/*
```

### 1.1 Decisions

| Decision | Choice | Req |
|---|---|---|
| Stack | Vite + React 18 + TypeScript (strict), SVG, plain CSS custom properties | R21.3 |
| Routing | A small hash router (`#/sort`, `#/kit`, `#/reconcile`, `#/print/<doc>`) that works on any static host without rewrites | R21.4 |
| State | One reducer store in a context above the router, so it survives view changes | R18.1–R18.2 |
| Bundling | No code splitting. Fonts come from `@fontsource/fira-sans` and `@fontsource/ibm-plex-mono` (Latin subset, both SIL Open Font License). A build check finds no external URLs. | R21.5, R19.2 |
| Tests | Vitest, fast-check, @testing-library/react with jsdom. One Playwright walkthrough is stretch only. | R21.7–R21.8 |
| Ideal sort vs geometry | Separate modules and separate test folders. Ideal-sort tests may not import geometry or fit code. | R2.7, R4.5 |

### 1.2 Delivery order (print before deck) [R14.7, R23.1]

1. Model core: types, geometry, card format, kit ID, demo data, triage.
2. **Calibration page** → hand-off 1. The user can start the physical gauge checks.
3. Fit check and the calibration inputs on screen.
4. Ideal sort, written search, and check (pure modules plus properties).
5. **Printable demo kit**: cards, worked example, guides, record table, trial sheets → hand-off 2. The paper trials can start.
6. Interactive deck: sort view, inspection, A/B/C, practice.
7. Kit editor (basic), then re-entry and export.

The A/B/C paper trial uses hand-made cards, so it never waits for software.

---

## 2. The first twenty seconds [R5, R6, R7, R9]

| Time | What the visitor sees | System |
|---|---|---|
| 0 s | The petrol-blue table. A 30-card ivory deck seen from the front, clipped corner top-right. Two orange rods through holes 1 and 2, front to back. Above the deck: **"Who requested a ride and an interpreter?"**, with chips `1 Ride ×` and `2 Interpreter ×`, plus **Change the question**. Directly under the deck: the orange **Lift the deck** button. Beside it: a review tray of 2 cards, "2 set aside for review". The slip reads "Not lifted yet. Searched deck: 30 cards." | `ready`. Counts come from `triage(demoDeck)`. |
| ~3 s | The first click on **Lift the deck**. | `LIFT`: the result is computed at once and the animation phase `rising` starts. The button is `aria-disabled` and reads "Lifting…". |
| +0–450 ms | The rods and 26 held cards rise 24 mm (drawn scale). Four cards stay at table level. | CSS transform |
| +450–1100 ms | **Pause at the top.** The released cards get a thin ink outline. Each rod rests against the top of the intact holes it catches. | Hold so the eye can follow |
| +1100–1550 ms | The four released cards slide forward and fan onto the table with large monospaced IDs: Q2H, C5N, F3K, E6Q. | 40 ms stagger |
| ~4.6 s | **"4 of 30 cards matched."**, with "2 set aside for review" beside it. Live region: "4 of 30 cards matched. 2 set aside for review." Held groups: "Held by the Interpreter rod 7 · by the Ride rod 5 · by both rods 14". **Check result** becomes active. | `lifted` |
| ~8 s | A click on tile C5N. | The inspection opens beside the table (desktop) or as a full-width sheet (phone). Holes 1–2 are drawn as open channels with the written Yes highlighted. The text says "Released: holes 1 and 2 are open." The query and tiles stay put. |
| ~12 s | Escape. | Focus returns to the C5N tile. |
| ~14 s | `×` on the Interpreter chip. | The rod withdraws. The question becomes "Who requested a ride?". The count and tiles clear immediately (`stale`), and the slip says "The question changed. Lift the deck to see who matches." The dashed landing area doubles in width, captioned "One rod now. Any card open at hole 1 can fall." |
| ~17 s | Lift. | "11 of 30 cards matched." |

After the first lift, the slip offers "Practice: The missing notch →" and "Try the three-card deck →". Reset is always visible.

---

## 3. Layouts

### 3.1 Desktop, 1366 × 768 (usable area about 1366 × 650) [R19.6]

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ NEEDLEFALL · experimental backup        [Sort deck]  Make a kit   Reconcile             │ 48
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Who requested a ride and an interpreter?                                               │ 34
│ Rods [● 1 Ride ×] [● 2 Interpreter ×]  [Change the question]                     Reset │ 40
├───────────────────────────────────────────────────────────┬────────────────────────────┤
│░░░░░░░░░░░░░░░░░░ petrol table ░░░░░░░░░░░░░░░░░░░░░░░░░░░│ RESULT slip (ivory)        │
│░░      ●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  rod at hole 1  ░│ Not lifted yet.            │
│░░        ●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  rod at hole 2  ░│ Searched deck: 30 cards    │
│░░    ┌──◯──◯──◯──◯──◯──◯──◯──◯────────╲╲╲  (30 edges)    ░│ 2 set aside for review     │
│░░    │  1  2  3  4  5  6  7  8          │││               ░│ [Check result] (inactive)  │
│░░    │  front card face                 │││               ░├────────────────────────────┤
│░░    └──────────────────────────────────┘┘┘               ░│ REVIEW TRAY                │
│░░    [    Lift the deck    ]   orange, 48 px              ░│ R4Y  Question 2 has no     │
│░░  ┄┄┄┄┄┄┄┄┄┄┄┄ landing area ┄┄┄┄┄┄┄┄┄┄┄┄┄                ░│      written answer        │
│░░                                                          ░│ N6U  Hole 1 is unclear     │
└───────────────────────────────────────────────────────────┴────────────────────────────┘
  table ≈ 960 px                                              side column 380 px
```

After the lift, the held stack sits 24 mm higher. Under the button, four released tiles (88 × 53 px) carry 18 px monospaced IDs. The slip shows the count, "2 set aside for review", "The cards that fell: …", three held-group disclosures, Check result, and the practice and A/B/C links. The inspection panel overlays the side column (380 px), so the table and the question stay visible. The front card is drawn at 2.4 px/mm, so a 6.35 mm hole is about 15 px.

### 3.2 Phone, 390 × 844 [R19.6, R9.6]

```
┌──────────────────────────────────┐
│ NEEDLEFALL                       │ 40
│ [Sort deck][Make a kit][Reconcile]│ 44 tabs, full labels
├──────────────────────────────────┤
│ Who requested a ride and an      │
│ interpreter?                     │ 20 px, 2 lines
│ [● 1 Ride ×] [● 2 Interpreter ×] │
│ [Change the question]     Reset  │
│ ┌──── petrol table ────────────┐ │
│ │  ●━━━━━━━━━━━━━━━━━━━━━━     │ │
│ │ ┌─◯─◯─◯─◯─◯─◯─◯─◯──╲╲╲       │ │ deck 300 px
│ │ └────────────────────┘┘┘     │ │
│ │ [     Lift the deck      ]   │ │ full width, 52 px
│ │ ┄┄┄┄┄ landing area ┄┄┄┄┄     │ │
│ └──────────────────────────────┘ │
│ Not lifted yet · 30 searched     │
│ 2 set aside for review  [View]   │
└──────────────────────────────────┘   first ~640 px; no horizontal scroll
```

After the lift, the result line sits directly under the button. Tiles wrap four per row (76 px wide). Below them sit **Check result** and **Held cards (26) ▸**. Inspection opens as a full-width sheet with Close at top-left.

### 3.3 Make a kit, Reconcile, Calibration (screen)

- **Make a kit**: on desktop, the left column has the title, the compatibility ID (monospaced, with "Format F1"), and the ordered question rows (label, short name, ↑, ↓, Remove), plus Add and Start a blank kit. The right column has the live card preview, the validation list, and the print links. The header shows "Saved in this tab until you close or refresh it." and Export. On a phone, it is one column with the preview first. If the schedule slips [R14.6], the editor becomes 8 numbered text fields with a static preview.
- **Reconcile**: kit select (by ID and title), card ID, sample-card button. Two separate groups: **"What the card shows"** (card face with large hole targets plus Open / Intact / Unclear radios per hole) and **"What the volunteer wrote"** (a ruled grid with Yes / No / Unknown radios per question). Then the contradiction list, Save, the records list, and Export.
- **Calibration screen panel** (`#/print/calibration`, screen only, hidden when printed): a "Your tools" form (punch diameter, rod diameter, optional observed values) and the fit-check table (§7). The printable sheet is below it.

---

## 4. Visual design [R19]

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--paper` | `#F6F0E1` | cards, slips | — |
| `--paper-edge` | `#E3D8BE` | deck edges | — |
| `--ink` | `#23262A` | text and strokes | 13.5:1 on paper |
| `--ink-soft` | `#4A4F55` | secondary text | 7.4:1 on paper |
| `--table` | `#0F3B47` | sorting table | paper on table 10.6:1 |
| `--table-deep` | `#0A2C35` | shadow, vignette | — |
| `--rod` | `#E8793E` | active rod, primary button fill (ink text on it) | ink on rod 5.4:1, rod on table 4.2:1 |
| `--warn-ink` | `#9E3A2B` | contradiction text | 8.3:1 on paper |

- A unit test computes the contrast pairs [R19.7]. Orange text on paper is never used. Focus is a 2 px paper plus 2 px ink double ring.
- Type: Fira Sans 16 px for text (15 px on phone). The question heading is 26 px on desktop and 20 px on phone. IBM Plex Mono with tabular numerals is used for IDs, counts, and measurements.
- Deck: cards behind the front one are offset +1.0 mm right and −0.7 mm up each, which makes a stepped edge with visible thickness. One soft table shadow. Rods are 4.5 mm drawn inside 6.35 mm holes, so the table shows around them.
- Hole vs notch by shape: an intact hole is a closed circle under an unbroken top edge. An open notch is a U-channel as wide as the hole, with a **gap in the top edge line**. Orange is never the only cue.
- Motion: rise 450 ms, pause 650 ms, settle 450 ms with a 40 ms stagger, rod insert or withdraw 300 ms. With `prefers-reduced-motion: reduce`, every duration is 0 and transitions are none. The final frame is legible as a still image [R6.5–R6.6].
- Excluded: badges, statistic tiles, hero banners, dashboard cards, emoji, Halloween art.

---

## 5. Card geometry (millimetres, single source) [R3, R13]

All values live in `src/model/geometry.ts` as a frozen `CARD_FORMAT`. Every SVG uses `viewBox` in mm. On screen, CSS width sets the scale. In print, widths are given in `mm`, so 1 unit = 1 mm at 100%. **P = provisional until the named physical check.**

### 5.1 Format F1 (`nf-127x76-8`, format version `F1`)

| Quantity | Value | Alignment-relevant? | Status |
|---|---|---|---|
| Card | 127.0 × 76.2 mm (5 × 3 in), landscape | yes | fixed |
| Orientation | front view, holes on top edge, clip top-right | yes | fixed |
| Hole centres x | 14 + 12 × (n − 1), i.e. 14, 26, …, 98 | yes | P (PHYS-5) |
| Hole centre y | 7.0 mm from top edge | yes | P (PHYS-2) |
| Clipped corner | top-right, 10 × 10 mm legs | yes | P (HUMAN trial) |
| Punch diameter D | 6.35 mm (¼ in) default, **user-set** | no | P (PHYS-2) |
| Notch width N (printed cut lines) | 6.35 mm default, **user-set**, straight channel to the top edge | no | P (PHYS-3) |
| Bridge above an intact hole | 7.0 − D/2 = 3.8 mm at the default D | derived | P (PHYS-2) |
| Hole number | y 15.0, mono 3.2 mm, centred under the hole | no | fixed |
| Short tag | y 19.0, 2.4 mm text, only if **every** short name ≤ 7 chars. Otherwise numbers only. | no | fixed |
| Top band rule | y 21.0 | no | fixed |
| Card ID box | x 5–50, y 23–30 | no | fixed |
| Kit line | right-aligned x 122, baseline 28: `KIT XXX-XXX · F1` (mono 3.0) | no | fixed |
| Numbered legend + answers | y 32–66, 2 columns (x 5–63, 64–122) × 4 rows of 8.5 mm. Each row: number, full question (2.6 mm, up to 2 lines), and boxes ☐Y ☐N ☐? (4.5 mm) | no | fixed |
| Review line | y 68–74: "☐ Set aside for review · reason ____" | no | fixed |
| Inner margins | 5 mm sides, 2.2 mm bottom | no | fixed |

Label limits: a label over 44 characters is an error, and over 24 characters gets a "wraps to two lines" warning. Short name: required, ≤ 12 characters, used as the rod name, prefilled by removing " requested?" from the label.

Unused positions (kits with fewer than 8 questions) print a small `·` centre mark and no hole circle. The legend shows "—". They are never punched.

**Format-version guard [R13.4]:** `alignmentFingerprint(CARD_FORMAT)` serializes the alignment-relevant fields only. `FORMAT_FINGERPRINTS = { F1: '<string>' }` stores the expected value. A test fails if the current fingerprint does not match the entry for `CARD_FORMAT.version`. Moving a hole centre therefore forces a new format version, and with it a new compatibility ID. Changing D or N does not.

### 5.2 Card drawing

```
 x(mm) 0     14    26    38    50    62    74    86    98           117  127
 y=0   ┌─────◯─────◯─────◯─────◯─────◯─────◯─────◯─────◯─────────────╲
       │  ↕7.0 (P)     ⌀D punch (P)     pitch 12.0 (P)                ╲ 10×10 clip (P)
 15    │     1     2     3     4     5     6     7     8                 │
 21    ├─────────────────────────────────────────────────────────────────┤
 23    │ Card ID ┌────────────────────┐                KIT XXX-XXX · F1  │
 30    │         └────────────────────┘                                  │
 32    │ 1 Ride requested?      ☐Y ☐N ☐? │ 5 —                ☐Y ☐N ☐? │
 40.5  │ 2 Interpreter requested☐Y ☐N ☐? │ 6 —                ☐Y ☐N ☐? │
 49    │ 3 Water refill request…☐Y ☐N ☐? │ 7 —                ☐Y ☐N ☐? │
 57.5  │ 4 Device charging requ…☐Y ☐N ☐? │ 8 —                ☐Y ☐N ☐? │
 68    │ ☐ Set aside for review · reason ____________________________   │
 76.2  └─────────────────────────────────────────────────────────────────┘
 Each hole:   ┆  ┆   dashed cut lines, width N, "cut only if Y"
              ( ◯ )  solid circle, "punch every hole"
```

### 5.3 Page layouts (US Letter only) [R16]

| Document | Page | Layout |
|---|---|---|
| Calibration | portrait 215.9 × 279.4, 12.7 mm margins | §6 |
| Blank cards | **landscape** 279.4 × 215.9 | 2 × 2 cards butted on shared cut lines: block 254.0 × 152.4, margins 12.7 mm sides and 31.75 mm top and bottom, crop ticks outside |
| Worked example | landscape | A/B/C filled in, notches drawn cut (hatched outline labelled CUT), plus the §8.3 diagram |
| Notching guide + alignment check | portrait, 2 pages | §11 |
| Sorting sheet | portrait | procedure, diagram, log table |
| Manual review sheet | portrait | 18 rows: card ID, reason, checked, resolution, initials |
| Record table (plain, unsorted) | portrait | the 32 records in deck order, with written answers spelled out. Used for intake and as the comparison method. |
| Answer key | portrait | "Third person only". Results for all 10 single and pair queries, computed by `writtenSearch`. |
| A/B/C trial sheet | portrait | §11 |
| Fresh-volunteer worksheet | portrait, 2 pages | §11 |

- Print CSS: `@page { size: letter landscape | letter portrait; margin: 0 }`. Each `.sheet` is exactly the page size in mm with `break-after: page`. Cards use `break-inside: avoid` in a fixed grid, so a card never splits.
- All marks are SVG strokes and text, never backgrounds, so they survive monochrome printing with background graphics off. The minimum stroke is 0.25 mm. The calibration rings are 0.15 mm.
- Every sheet has its own header and footer: `Needlefall · {title} · KIT {id} · F1 · Page n of N · Experimental backup: physical performance unverified`. A **numbered legend strip** ("1 Ride requested? · 2 Interpreter requested? · …") appears on every guide page [R13.5].
- A screen-only toolbar has **Print / Save as PDF** (`window.print()`) and the reminder "Print at actual size / 100%. Turn off 'Fit to page'." Pressing it on a custom kit registers that kit as printed, which keeps it in the tab's kit list [R13.7].

---

## 6. Calibration sheet (no calipers needed) [R15, R4.1]

US Letter portrait. Every mark comes from `CARD_FORMAT` and `CALIBRATION` in `geometry.ts`.

```
┌──────────────────────────── Letter portrait, 12.7 mm margins ────────────────────────────┐
│ NEEDLEFALL CALIBRATION · format F1 · KIT {id}                                             │
│ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓                                                     │
│ ┃ PRINT AT ACTUAL SIZE / 100%       ┃  1 Measure both 50 mm bars. If either is wrong,    │
│ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛    fix the print scale. Do not change hole sizes.   │
│                                         2 Do gauges A → D in order. 3 Record results.     │
│ ├┬┬┬┬┼┬┬┬┬┼┬┬┬┬┼┬┬┬┬┼┬┬┬┬┼┬┬┬┬┼┬┬┬┬┼┬┬┬┬┼┬┬┬┬┼┬┬┬┬┤ 50 mm (ticks 1 mm, labels 5 mm)      │
│ ┬                                                                                         │
│ │ 50 mm   A  PUNCH RING GAUGE   ◎ ◎ ◎   rings ⌀5.0 5.5 6.0 6.35 7.0                       │
│ │ vert.      Punch at a centre. The smallest ring still whole is just larger than          │
│ ┴            your punch.                                                                  │
│                                                                                           │
│ B  GO / NO-GO HOLE STRIP   ┌──◯─────◯──────────────────────────────────────╲ 127 × 22    │
│    GO: punch both holes. The rod slides through by hand without forcing.                  │
│    NO-GO (provisional bench check): hang the strip on the rod by hole 1, clip 5 blank     │
│    cards to it, lift 3 cm. Pass = the strip held that load without tearing. It says       │
│    nothing yet about a full deck: test the prepared deck before any deck claim.           │
│                                                                                           │
│ C  NOTCH-WIDTH LADDER      ┌──◯┆┆─◯┆┆─◯┆┆─◯┆┆─◯┆┆─◯┆┆─◯┆┆─◯┆┆─◯┆┆──────╲ 127 × 22        │
│                               3.5 4.0 4.5 5.0 5.5 6.0 6.35 7.0 7.5 mm (template widths)   │
│    Punch every hole and cut every notch. Thread the rod through ONE hole at a time and    │
│    lift. Note the narrowest notch the strip drops from freely, without drag.             │
│                                                                                           │
│ D  ROD-WIDTH LADDER        ┌┤├─┤├─┤├─┤├─┤├─┤├─┤├─┤├─┤├─┤├┐  slots 2.5 … 7.0 mm, 10 deep  │
│    Cut each slot (two cuts, then snip the base). Lay the rod across. The narrowest slot   │
│    it drops into fully, without forcing, is your rod diameter (upper bound).             │
│                                                                                           │
│ RECORD  Punch ring: ____  Rod slot: ____  Narrowest free notch: ____  GO ☐ NO-GO ☐         │
│         Paper/stock: ________  Rod (what is it): ________  Date: ____  Observer: ____     │
│ These observed values replace the fit-check hypotheses (enter them on the screen).        │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

| Gauge | What it settles | Geometry |
|---|---|---|
| Scale bars | print scale (PHYS-1) | 50.0 mm horizontal and vertical, 1 mm ticks |
| A Punch ring | actual punch diameter D | 3 targets, concentric rings ⌀ 5.0 / 5.5 / 6.0 / 6.35 / 7.0, 0.15 mm stroke |
| B Go/no-go | rod enters the user's hole (go). An intact hole holds under a deck-like load without tearing (no-go). | a card top band (127 × 22 mm, clip) with holes at format positions 1–2, y = 7.0 |
| C Notch ladder | narrowest notch width that frees the rod (`W_free`) | 9 positions at a 12 mm pitch (x = 14…110), each a format hole plus a channel of width 3.5 / 4.0 / 4.5 / 5.0 / 5.5 / 6.0 / 6.35 / 7.0 / 7.5 mm |
| D Rod ladder | rod diameter upper bound | 10 slots, 2.5–7.0 mm in 0.5 steps, 10 mm deep, from the strip's bottom edge, 12 mm apart |

Total height is about 230 mm, inside the 254 mm content area. A geometry test checks that every gauge lies inside the margins and that the ladder labels match the generated widths.

---

## 7. Fit check (advisory geometry, separate from sorting) [R4]

### 7.1 Inputs and outputs

```ts
// src/fit/fitCheck.ts — imports model/geometry and fit/thresholds only
interface FitInputs {
  rodMm: number;                 // measured (ladder D upper bound), user input
  punchMm: number;               // user input; default CARD_FORMAT.punchMm
  notchMm: number;               // printed notch width; default CARD_FORMAT.notchMm
  edgeMm: number;                // CARD_FORMAT.holeCentreFromTopMm
  measuredNotchMm?: (number | null)[];   // optional per-hole measurement (fixtures, future)
  observed?: ObservedCalibration;        // from the calibration RECORD form
}
type FitStatus = 'fits' | 'possible-binding' | 'rod-will-not-enter' | 'bridge-may-tear';
interface FitNote { scope: 'hole' | 'notch' | 'bridge'; position?: Position; status: FitStatus;
                    basis: { kind: 'hypothesis'; id: 'H1' | 'H2' | 'H3' } | { kind: 'observed'; date: string } }
export function fitCheck(i: FitInputs): FitNote[]
```

### 7.2 Thresholds: **all are hypotheses until observed** [R4.3]

| ID | Rule | Hypothesis value | Replaced by |
|---|---|---|---|
| H1 hole clearance | `punch − rod ≥ 0.5` → fits · `0 < c < 0.5` → possible binding · `c ≤ 0` → rod will not enter | 0.5 mm | Gauge B GO passed → "fits (observed)". GO failed → "rod will not enter (observed)". |
| H2 notch clearance | `notch − rod ≥ 0.5` → fits · `< 0.5` (including negative) → **possible binding** | 0.5 mm | Gauge C `W_free`: `notch ≥ W_free` → fits, otherwise possible binding, basis observed |
| H3 bridge | `edge − punch/2 ≥ 3.0` → fits · otherwise → bridge may tear | 3.0 mm | Gauge B NO-GO passed → "bench check passed: strip held a 5-card load (provisional)". Basis `bench`, which is **not** a deck observation. |

**Template vs measured widths (E2):** ladder widths are **template dimensions**, meaning what was printed, unless the user ticks "I measured the cut widths". A `notchFreeMm` taken from unmeasured cuts carries basis `observed-template`, shown as "Observed on the template width, cuts not measured".

Thresholds live in `src/fit/thresholds.ts` as `{ id, value, label: 'Hypothesis', observed: null }`. Every fit result shown on screen carries its basis: "Hypothesis H2, not yet observed" or "Observed 2026-12-01". The screen also offers **"Use the narrowest free notch for printed cut lines"**, which sets the printed N to `max(default, W_free)`. N is not alignment-relevant, so the kit ID does not change [R13.4].

### 7.3 Separation from sorting [R4.5, R2.7]

`fitCheck` is never called by `lift`, `writtenSearch`, `checkResult`, or the sort view's count. Fit notes appear only on the calibration screen panel and in the binding fixture test. An architecture test enforces that `physical/`, `written/`, and `compare/` do not import `fit/` or `geometry`.

### 7.4 Binding fixture [R4.4]

```ts
// tests/geometry/binding.fixture.test.ts
card BND: written ['yes', 'no', 'no', 'no'], holes ['open', 'intact', 'intact', 'intact'],
          measuredNotchMm [4.5, null, null, null]
rod 5.0 mm, punch 6.35, printed notch 6.35, Ride rod only
expect writtenSearch(...).yesAll  has 'BND'            // written search expects a match
expect lift(...).released          contains 'BND'       // ideal sort releases it
expect checkResult(...).agree      === true             // the logic agrees; geometry is not its business
expect fitCheck(...)               includes { scope:'notch', position:1, status:'possible-binding', basis:{kind:'hypothesis', id:'H2'} }
```

---

## 8. Mechanism and diagram [R1, R2, C1]

### 8.1 Rule

For active rods `S`: a card is **released** iff `holes[p] === 'open'` for every `p ∈ S`. Otherwise it is **held**, with `heldBy = { p ∈ S : holes[p] !== 'open' }`. `Unclear` is not open.

### 8.2 A/B/C (Ride = hole 1, Interpreter = hole 2)

| Card | Hole 1 | Hole 2 | Ride rod only | Interpreter rod only | Both rods |
|---|---|---|---|---|---|
| A | open | open | released | released | **released** |
| B | open | intact | released | held by the Interpreter rod | **held by the Interpreter rod** |
| C | intact | open | held by the Ride rod | released | **held by the Ride rod** |

Generated text for both rods: **"A was released. B was held by the Interpreter rod. C was held by the Ride rod."**

### 8.3 Before and after (front view; cards drawn apart, left to right = front of the stack to the back)

Before: rods inserted front to back. `│●│` is a rod in an open channel. `(●)` is a rod in an intact hole.

```
 Card A (front)           Card B (middle)          Card C (back)
 hole 1 ▼  ▼ hole 2
┌─┐ ┌──┐ ┌──────────╲    ┌─┐ ┌───────────────╲    ┌──────┐ ┌──────────╲ 
│ │●│  │●│           │   │ │●│  (●)           │   │ (●)  │●│           │
│ └─┘  └─┘           │   │ └─┘                │   │      └─┘           │
│  A                 │   │  B                 │   │  C                 │
└────────────────────┘   └────────────────────┘   └────────────────────┘
════════════════════════════════════════════════════════════════════════ table
```

After: both rods lifted together.

```
                         ┌─┐ ┌───────────────╲    ┌──────┐ ┌──────────╲ 
   ●    ●                │ │●│  (●)           │   │ (●)  │●│           │
                         │ └─┘                │   │      └─┘           │
┌─┐ ┌──┐ ┌──────────╲    │  B  held           │   │  C  held           │
│ │ │  │ │           │   └────────────────────┘   └────────────────────┘
│ └─┘  └─┘           │    ↑ Interpreter rod        ↑ Ride rod           
│  A  released       │      (hole 2 intact)          (hole 1 intact)    
└────────────────────┘
════════════════════════════════════════════════════════════════════════ table
   A was released. B was held by the Interpreter rod. C was held by the Ride rod.
```

The same SVG component (`AbcDiagram`, driven by `lift()` output) is used in the worked-example print, the sorting sheet, and the A/B/C deck caption. A test asserts that each card's drawn vertical offset equals the model (held = raised, released = 0).

### 8.4 Drawing the lift

The SVG layers are, back to front: table → released cards → held cards → rods. Depth order and offsets never change [R6.7].

- `rising`: held cards translate up 24 mm. Rods translate up 24 mm plus half the hole clearance, so each rod is drawn pressing on the top of the intact hole it catches.
- `paused`: released cards are outlined.
- `settling`: released cards move to tile slots.

The 30-card deck uses held-group chips as the pointer. Focusing a chip outlines that card in the stack and adds a leader: "held by the Ride rod at hole 1". The A/B/C and practice decks are drawn **exploded** (18 mm right, 10 mm up per card), so every card's top band, holes, and ID are visible and clickable.

---

## 9. Data structures [R11.1, R13, R18]

```ts
// src/model/types.ts — the only module physical/ and written/ may import
export type Position = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type Written = 'yes' | 'no' | 'unknown';
export type HoleState = 'open' | 'intact' | 'unclear';

export interface Question { position: Position; label: string; short: string; phrase?: string }

export interface Kit {
  kitId: string;            // compatibility ID 'XXX-XXX' = kitId(formatVersion, questions)
  formatVersion: 'F1';
  title: string;            // not part of the ID
  questions: Question[];    // 1..8, positions 1..N contiguous
  origin: 'demo' | 'custom';
}

export interface Acknowledgement { position: Position; kind: ContradictionKind; at: string }

export interface CardRecord {
  cardId: string;           // 1–6 chars [A-Z0-9-], uppercase
  kitId: string;            // binds the record to one legend
  written: Written[];       // index = position − 1
  holes: HoleState[];       // index = position − 1 (observed cuts, never derived from written)
  measuredNotchMm?: (number | null)[];   // optional, fixtures only in this release
  acks: Acknowledgement[];
  origin: 'demo' | 'practice' | 'sample' | 'custom';
}

export interface Deck { deckId: 'demo' | 'abc' | 'practice'; kit: Kit; cards: CardRecord[] }

export interface LiftResult {
  queryKey: string;         // `${deckId}|${kitId}|${[...rods].sort().join(',')}`
  rods: Position[];
  searchedCount: number;
  released: string[];       // deck order
  held: { cardId: string; heldBy: Position[] }[];
}

export type ReviewReason = { kind: 'unknown-answer' | 'unclear-hole'; position: Position };
export interface Triage { searched: CardRecord[]; setAside: { card: CardRecord; reasons: ReviewReason[] }[] }

export type CheckKind = 'extra' | 'missed' | 'unknown-selected';
export interface CheckReport { agree: boolean; physical: string[]; written: string[];
  discrepancies: { cardId: string; kind: CheckKind; positions: Position[] }[] }

export type ContradictionKind = 'yes-intact' | 'no-open' | 'unknown-open' | 'unclear';

export interface ObservedCalibration {
  punchRingMm?: number; rodSlotMm?: number; notchFreeMm?: number;
  go?: boolean; noGo?: boolean; stock?: string; rodDescription?: string; date?: string; observer?: string;
}
```

There are no implicit defaults. A missing written answer is `'unknown'`, never `undefined` or `'no'` [R11.2]. During re-entry, controls hold `null` ("not recorded") until chosen, and a record with any `null` cannot be saved [R17.3].

---

## 10. Fixed data [R8, R12, R17.7]

### 10.1 Demo kit, "Cooling center requests (fictional)", format F1

| Pos | Label | Short | Phrase |
|---|---|---|---|
| 1 | Ride requested? | Ride | a ride |
| 2 | Interpreter requested? | Interpreter | an interpreter |
| 3 | Water refill requested? | Water | a water refill |
| 4 | Device charging requested? | Charging | device charging |

The compatibility ID is computed (§12.5). A test snapshots it, and no UI code contains it. The cards print in legend mode, because "Interpreter" and "Charging" are longer than 7 characters.

### 10.2 Demo deck: 32 cards (30 sorting + 2 set aside) [C2]

✓ means written Yes with an open notch. Blank means written No with an intact hole. The table is in deck order. A script check confirmed the counts below.

| # | ID | Ride | Interp | Water | Charging | # | ID | Ride | Interp | Water | Charging |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | K4T | | | ✓ | | 16 | W5J | ✓ | | ✓ | |
| 2 | M7R | ✓ | | | ✓ | 17 | J2T | | | | ✓ |
| 3 | Q2H | ✓ | ✓ | ✓ | | 18 | Y7C | | | ✓ | |
| 4 | V9C | | | | | 19 | B4R | | ✓ | | |
| 5 | D3P | | ✓ | ✓ | | 20 | U9H | ✓ | | | ✓ |
| 6 | H6X | ✓ | | ✓ | | 21 | Z3N | | | | |
| 7 | T8L | | | | ✓ | 22 | E6Q | ✓ | ✓ | | |
| 8 | C5N | ✓ | ✓ | | | 23 | A8P | | | ✓ | |
| 9 | X2F | | | ✓ | | 24 | Y4L | ✓ | | | |
| 10 | P7G | | ✓ | | ✓ | 25 | H2W | | | | |
| 11 | L4V | ✓ | | | | 26 | K9F | | ✓ | | |
| 12 | N9Q | | | | | 27 | M3D | | | | ✓ |
| 13 | F3K | ✓ | ✓ | ✓ | | 28 | T6V | ✓ | | | |
| 14 | G6D | | | | | 29 | Q8J | | | | |
| 15 | R8M | | ✓ | ✓ | | 30 | C2G | | | | |

Set aside by `triage()`:

| ID | Ride | Interp | Water | Charging | Reason |
|---|---|---|---|---|---|
| R4Y | Yes/open | **Unknown**/intact | No/intact | No/intact | "Question 2 has no written answer." |
| N6U | Yes/**unclear** | No/intact | No/intact | No/intact | "Hole 1 is unclear." |

Derived results (asserted by fixture tests):

| Query | Matches | Query | Matches |
|---|---|---|---|
| Ride + Interpreter | **4** (Q2H C5N F3K E6Q). Held: Interpreter rod 7, Ride rod 5, both 14 | Ride + Water | 4 |
| Ride | 11 | Ride + Charging | 2 |
| Interpreter | 9 | Interpreter + Water | 4 |
| Water | 10 | **Interpreter + Charging** | **1** (P7G) |
| Charging | 6 | **Water + Charging** | **0** |

### 10.3 A/B/C deck

IDs `A`, `B`, `C`, demo kit. Holes 1–2 as in §8.2. Questions 3–4 are No/intact. Written answers match the holes. Route: `#/sort?deck=abc`.

### 10.4 Practice deck "The missing notch" [R12, C3]

Ride rod only. Cards: `PA2` (Yes/open), `PB3` (No/intact), **`PC4` (Yes / hole 1 intact)**, `PD5` (No/intact), `PE6` (Yes/open). Other positions are No/intact. Triage keeps PC4 in the deck. On lift, PA2 and PE6 are released, and PB3, PC4, and PD5 are held by the Ride rod. Check result reports PC4 as `missed`. Route: `#/sort?deck=practice`.

### 10.5 Re-entry sample card `RC3` [R17.7]

Drawn card face. Holes: 1 open, 2 intact, 3 intact, 4 open. Written: Yes, **Yes**, No, Yes. Transcribing it faithfully yields "Hole 2 is closed. The written answer is Yes."

---

## 11. Printed kit contents [R16, R22]

Every page has the header and footer from §5.3 and the numbered legend strip.

1. **Calibration** (§6).
2. **Blank cards**: 1–10 sheets (default 8, so 32 cards).
3. **Worked example**: A/B/C cards filled in, notches drawn cut, plus the §8.3 diagram and sentence.
4. **Notching guide**, with separate steps:
   - (1) "Punch every printed circle on every card, Yes or No. The printer only marks where holes go."
   - (2) "Circle Y, N or ? for every question. If you don't know, circle ?. Never leave it blank."
   - (3) "For each Y only, cut along both dashed lines from the hole straight up to the top edge and remove the strip. Never cut for N or ?."
   - (4) "Any card with a ? or a torn hole: tick 'Set aside for review' and put it in the review envelope."
   - Page 2, **alignment check**: "Before writing any answers, stack all punched blank cards facing you, clipped corners together at top-right. Push a rod through each hole position, front to back. It must pass freely. If it sticks, find the card out of line and re-punch or replace it."
5. **Sorting sheet**:
   - "1. Keep review-envelope cards out."
   - "2. Stand the deck on its long edge, clipped corners top-right, facing you. Tap it level."
   - "3. Push one rod through the hole for each question, front to back."
   - "4. Lift both rods together slowly, about 3 cm."
   - "5. Cards that stay on the table were released: they match. Cards that rose were held by at least one rod."
   - "6. Write the released IDs in the log."
   - "7. Lower, drop the released cards back in, remove the rods."
   - Includes the A/B/C diagram and a log table (question, rods, released IDs, count).
   - "A closed hole can mean No or unanswered. That is why cards with ? are set aside."
6. **Manual review sheet** (§5.3).
7. **Record table (plain, unsorted)**: the 32 records in deck order. Columns: ID, then 1–4 spelled as Yes / No / Unknown. Marked "Fictional: for practice and trials only". Not grouped or sorted by any answer. The volunteer uses it for intake and as the comparison search method.
8. **Answer key (third person only)**: all 10 queries (4 single, 6 pairs), each with its number of conditions, match count, and matching IDs, from `writtenSearch` over the 30 sorting cards. A note says R4Y and N6U are set aside and excluded. A generated **matching-pairs helper** groups the queries by conditions and sorts them by count, so T can pair queries with close counts (E1).
9. **A/B/C paper trial sheet** [R22.1]: materials (3 index cards or printed cards, punch, scissors, 2 rods), encoding instructions (hand-marking allowed), and a blank table: Lift (Ride / Interpreter / Both) | Expected released | Observed released | Observed held, and by which rod | Sticking or notes. Plus date, conditions, and observer.
10. **Fresh-volunteer trial worksheet** [R22.2, D3], 2 pages. The rules printed at top: "**Start** when the volunteer sees the query. **Stop** when they commit their answer by saying or writing 'done' with the IDs. Rod insertion and lifting count as search time. Setup time is separate. Do not check answers during the run."
    - Page 1: role codes (V volunteer, U preparer, T third person; no names), conditions (stock, punch, rod, calibration values). **Prep table**: rows 1–5, columns card ID, start, stop, seconds, problems. Total for U's 27 cards (optional). **Setup** (before the first query): start, stop, seconds, and what was done.
    - Page 2: **Four matched pairs = eight runs, in order (E1).**
      - After intake, T picks **8 distinct queries** grouped into 4 pairs. Within a pair, both queries have the same number of conditions (1 or 2 rods) and about the same expected match count from the answer key.
      - In each pair, T assigns one query to Rods and the other to Table. The method that goes first **alternates across pairs**: Rods first in pairs 1 and 3, Table first in pairs 2 and 4. So the second run never searches for an answer the volunteer just found.
      - Columns: pair, run #, query, conditions, method, start, stop, seconds, IDs returned. After each run, T checks the IDs against the key **without showing the key**: missed, extra, sticking (card ID), orientation mistake, notes. Plus "Unclear instructions" free text.
      - Footer: "Results describe one volunteer's observation, not a general performance claim."
    - Every result cell is printed empty.

---

## 12. Algorithms

### 12.1 Ideal lift: `src/physical/lift.ts` [R2]

```ts
export function lift(deckId, kit: Kit, searched: CardRecord[], rods: Position[]): LiftResult {
  assertRods(rods, kit.questions.length);          // 1–2 distinct positions within the kit
  const released: string[] = [], held: LiftResult['held'] = [];
  for (const c of searched) {
    const heldBy = rods.filter(p => c.holes[p - 1] !== 'open').sort((a, b) => a - b);
    heldBy.length === 0 ? released.push(c.cardId) : held.push({ cardId: c.cardId, heldBy });
  }
  return { queryKey: queryKey(deckId, kit.kitId, rods), rods, searchedCount: searched.length, released, held };
}
```

It reads only `holes`. An architecture test forbids `.written`, `.measuredNotchMm`, and any import of `geometry` or `fit` here.

### 12.2 Written search: `src/written/search.ts` [R10]

This is a different method on purpose: an inverted index per selected position, then set intersection.

```ts
export function writtenSearch(searched: CardRecord[], positions: Position[]) {
  const yes = new Map<Position, Set<string>>(positions.map(p => [p, new Set()]));
  const unknownAt = new Map<string, Position[]>();
  for (const c of searched) for (const p of positions) {
    const w = c.written[p - 1];
    if (w === 'yes') yes.get(p)!.add(c.cardId);
    else if (w === 'unknown') unknownAt.set(c.cardId, [...(unknownAt.get(c.cardId) ?? []), p]);
  }
  const sets = [...yes.values()].sort((a, b) => a.size - b.size);
  return { yesAll: new Set([...sets[0]].filter(id => sets.every(s => s.has(id)))), unknownAt };
}
```

### 12.3 Check result: `src/compare/check.ts` [R10.3–R10.5]

The check compares outputs as sets and never re-evaluates a card.

- `extra` = released ∖ yesAll. Message: "{id} fell, but the written answer for {short} is {No|Unknown}."
- `missed` = yesAll ∖ released. Message: "{id} was held by the {short} rod, but the written answer is Yes."
- `unknown-selected` = `unknownAt` entries. Message: "{id}: question {n} has no written answer."
- `agree` = all three empty. Message: "Physical and written results agree for all {n} cards."

### 12.4 Triage: `src/model/triage.ts` [R11.3]

A card goes to `setAside` if **any** position has `written = 'unknown'` or `holes = 'unclear'`. Reasons are listed in position order. Everything else goes to `searched`, in original order. The two sets partition the deck.

### 12.5 Compatibility ID: `src/model/kitId.ts` [R13, D2]

```ts
const norm = (s: string) => s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
export function kitId(formatVersion: string, questions: Question[]): string {
  const input = ['needlefall-kit', formatVersion, String(questions.length),
                 ...questions.map(q => norm(q.label))].join('\u001f');   // ordered by position
  const h = fnv1a32(new TextEncoder().encode(input)) >>> 2;            // 30 bits
  const s = toCrockfordBase32(h, 6);                                    // 0-9 A-Z minus I L O U
  return `${s.slice(0, 3)}-${s.slice(3)}`;                              // e.g. "7QH-2MD"
}
```

- Inputs are the format version and each question's label, normalized, in position order. Title, short name, and phrase are excluded, so a title edit keeps the ID [R13.3].
- It is deterministic and synchronous, with no crypto API, so the same mapping gives the same ID on any machine [R13.2].
- Collision guard: if the tab's kit registry already holds this ID with a different normalized mapping, the editor shows "Two different mappings produced the same ID. Change one question's wording." The probability is about 1 in 10⁹ per pair. This is the only case not covered by determinism.
- **The printed ID stays `XXX-XXX` (E4).** Each registered kit also has a `kitKey` (the full normalized mapping string plus the format version), which is never printed. If two known kits with different `kitKey` share a short ID, re-entry **pauses** after the kit ID is entered. It shows both legends and formats side by side and asks "Which legend and format code are printed on this card?" The user can pick one or choose "I can't tell". "I can't tell" saves the record as **unresolved** (`kitKey: null`). Its observations are kept, it shows no contradiction analysis, and it carries the text: "Kit unresolved: two known kits share ID {id}. Compare the hole-number legend and the format code printed on the card with the two kits listed, then edit this record." Unresolved records are exported with `kitKey: null`.
- When the editor detects an ID change, it shows the R13.6 message.

### 12.6 Question sentence and announcements [R7.7, R5.5, R20.3]

- Question: if all selected questions have phrases, "Who requested {p1}?" or "Who requested {p1} and {p2}?" (in position order). Otherwise, "Which cards say Yes to {short1} and {short2}?" With no rods, "Insert a rod to begin."
- Announcement: "{n} of {searched} cards matched.", plus " {k} set aside for review." when k > 0.
- Detail text: for 5 or fewer cards, one sentence per card in deck order ("{id} was released." / "{id} was held by the {short} rod." / "{id} was held by both rods."). Otherwise, "Released: {ids}. Held by the Interpreter rod: 7. Held by the Ride rod: 5. Held by both rods: 14."
- Edge cases: when every card is released, "Every card fell. The rods came up empty." When none is, "No cards fell."

### 12.7 Re-entry rules: `src/reentry/rules.ts` [R17.4]

"Intact" is called "closed" in this copy.

| Written \ Hole | open | intact | unclear |
|---|---|---|---|
| Yes | — | "Hole {n} is closed. The written answer is Yes." | "Hole {n} is unclear. Check the card by hand." |
| No | "Hole {n} is open. The written answer is No." | — | same as above |
| Unknown | "Hole {n} is open. The written answer is Unknown." | note: "Question {n} has no written answer. A closed hole cannot tell No from unanswered." | same as above |

Acknowledging appends to `acks` and leaves `written` and `holes` unchanged.

### 12.8 Export: `src/io/exportFile.ts` [R18.4–R18.6]

```json
{ "format": "needlefall-export", "schemaVersion": 1, "exportedAt": "ISO-8601",
  "kits":    [ { "kitId": "7QH-2MD", "formatVersion": "F1", "title": "…",
                 "questions": [ { "position": 1, "label": "…", "short": "…" } ] } ],
  "records": [ { "cardId": "K7Q", "kitId": "7QH-2MD", "written": ["yes","unknown"],
                 "holes": ["open","intact"], "acks": [ … ] } ],
  "calibration": { "rodMm": 5.0, "punchMm": 6.35, "observed": { … } } }
```

- The export holds custom data only. Demo, practice, and sample data are never included.
- Kits in the file: every custom kit, every kit a custom record refers to, and, for an **unresolved** record, **every known kit that shares its printed ID**. So the file never shows only one candidate legend (review finding 2, V2).
- Card identity in re-entry is card ID **plus kit key**. A record under a different kit that shares the short ID is never offered as "existing". An unresolved record with the same printed ID is offered, so it can be resolved. Its arrays are padded with "not recorded" to the chosen kit's length, or refused if it has more answers than the kit has questions (review finding 1).
- `normalizeQuestion` turns control characters, including the key separator U+001F, into spaces, so two different question lists cannot produce the same key (review finding 4).
- File name: `needlefall-{yyyymmdd-hhmm}.json`. Download uses `Blob` + `URL.createObjectURL`.
- `io/exportSchema.ts` holds a hand-written shape checker, used by tests to prove the export is valid [R18.6]. There is no import UI [R18.7].

---

## 13. State and transitions

### 13.1 Sort machine: `src/state/sortMachine.ts` [R6, R7, R12]

```ts
interface SortState {
  deckId: 'demo' | 'abc' | 'practice'; rods: Position[];
  phase: 'ready' | 'lifting' | 'lifted' | 'stale'; liftStep: 'rising' | 'paused' | 'settling' | null;
  gen: number; result: LiftResult | null; check: CheckReport | null;
  pendingReplace: Position | null; prediction: 'fall' | 'stay' | null; inspectId: string | null;
}
```

| From | Event | Guard | To | Effect |
|---|---|---|---|---|
| ready / stale / lifted | `LIFT` | rods ≥ 1; practice needs a prediction | lifting (rising) | `gen++`, result = `lift()`, check = null |
| lifting | `STEP(gen)` | gen is current | rising → paused → settling → lifted | announce at `lifted` |
| lifting | LIFT, TOGGLE_ROD, REPLACE_ROD, SET_DECK, CHECK, INSPECT | — | ignored | controls are `aria-disabled` |
| lifted | TOGGLE_ROD / REPLACE_ROD | — | **stale** | result, check, and inspectId cleared |
| ready / stale | TOGGLE_ROD | active | same | remove the rod |
| ready / stale | TOGGLE_ROD | inactive, fewer than 2 rods | same | add the rod |
| not lifting | TOGGLE_ROD | inactive, 2 rods | same | `pendingReplace = p`, which opens the prompt |
| not lifting | REPLACE_ROD(slot) / CANCEL_REPLACE | pendingReplace set | ready / stale | replace or cancel |
| lifted | CHECK | — | lifted | check = `checkResult()` |
| not lifting | INSPECT(id) / CLOSE_INSPECT | — | same | panel opens or closes |
| practice, ready | PREDICT | — | same | unlocks LIFT |
| any | RESET | — | ready | `gen++`, demo deck, rods [1, 2], everything cleared |
| not lifting | SET_DECK(id) | — | ready | default rods: demo [1, 2], abc [1, 2], practice [1] |

Timers are scheduled in an effect keyed on `gen`. The reducer drops `STEP`s from an old `gen`. The count renders only when `phase === 'lifted' && result.queryKey === currentKey`, so a stale count is impossible by construction [R6.4].

### 13.2 Session store: `src/state/session.tsx` [R18, C4]

```ts
interface SessionState {
  sort: SortState;
  kits: Record<string, Kit>;          // custom kits that were printed or used, keyed by compatibility ID
  draft: Kit;                         // editor working copy (starts as a copy of the demo kit)
  records: CardRecord[];              // custom only
  reentryDraft: ReentryDraft | null;  // null-valued controls = not recorded
  calibration: { rodMm: number | null; punchMm: number; printNotchMm: number; observed: ObservedCalibration };
  dirty: boolean;                     // unexported custom changes
}
```

- The provider sits above the router, so switching views keeps everything [R18.2].
- `kitBaseline` (the last printed or used mapping; it starts as the demo kit) drives the R13.6 ID-change notice. It lives in the store, so the notice survives navigation, and it moves only when the draft's kit is registered by printing or re-entry (review finding 3, V2).
- Custom actions set `dirty`. `EXPORTED` clears it.
- `beforeunload` is attached only while `dirty` is true [R18.5].
- Demo, A/B/C, practice, and sample data are module constants, outside the store [R17.8].

### 13.3 Re-entry flow [R17]

Pick a kit (registry plus demo) → card ID. If the ID exists, a dialog offers "Open existing record" or "Cancel". Then holes and answers in any order, with a live contradiction list and acknowledgement buttons. **Save** is enabled only when nothing is "not recorded". The record joins the list, and **Edit** reopens it explicitly. Saving the first record against a custom kit registers that kit.

---

## 14. Accessibility [R20]

- **Landmarks**: a `nav` with three links (`aria-current`). The question is the `h1`. Rod chips are buttons ("Remove the Ride rod"). Change the question opens a group of `aria-pressed` toggles. The replace prompt is an `alertdialog` with "Replace the Ride rod", "Replace the Interpreter rod", and "Cancel".
- **Deck SVG**: `role="img"`, labelled by a visually hidden summary that updates per phase. The real HTML result slip, tiles, and held groups make up the visible text equivalent [R20.3].
- **Live region**: one `role="status"` (polite), set once at `lifted`. For a repeated identical result, it is cleared first and then set on the next frame.
- **Inspection**: a native `<dialog>` with `showModal()`. On close, focus goes back to the stored opener (by element ID). If the opener is gone, focus falls back to the result heading [R9.5]. Text per selected hole reads, for example, "Hole 1, Ride: open notch. Written answer: Yes."
- **Keyboard and touch**: reorder with ↑/↓ buttons. Hole states and answers are radio groups. Targets are at least 44 × 44 px. Nothing needs dragging.
- **Reduced motion**: §4.
- **Non-colour cues**: notch shape, the top-edge gap, and the words open / intact / released / held / Review.

---

## 15. Error handling and edge cases

| Situation | Behaviour |
|---|---|
| No rods | Lift is `aria-disabled`. The heading says "Insert a rod to begin." |
| All released / none released | §12.6 texts. The rods are still drawn. |
| Rapid clicks / Reset mid-lift | §13.1 guards |
| Kit validation errors | Print links are disabled, with the reason linked to the field |
| Mapping edit | A notice shows the new ID (R13.6). The previous ID stays registered if it was printed or used. |
| Rod diameter not entered | The fit table says "Enter your rod diameter to check fit." Nothing is assumed. |
| Duplicate card ID | Dialog. Nothing is overwritten. |
| Save with "not recorded" controls | Save is disabled, with "3 items not recorded". |
| `beforeunload` unsupported | The "Unexported changes" label stays visible. |
| Network lost after load | Everything is bundled, so it keeps working. Cold reload is not claimed. |

---

## 16. Kiro integration [R21.9]

- **One steering file**, `.kiro/steering/needlefall.md` (always included, about 25 lines):
  - Units: millimetres only, in `geometry.ts`. Alignment-relevant changes require a format-version bump.
  - Data: Unknown is never No, Unclear is never open, written and holes stay separate, no implicit defaults.
  - Separation: the ideal sort, the written search, and the fit check stay apart.
  - Access: every visual state has text, the words are "held" and "released", and colour is never the only cue.
  - Claims: physical claims stay "Unverified" until observed.
- **One hook**, `.kiro/hooks/model-tests.kiro.hook`:
  - Trigger: file edited/saved matching `src/model/**/*.ts`, `src/physical/**/*.ts`, `src/written/**/*.ts`, `src/compare/**/*.ts`, `src/fit/**/*.ts`.
  - Action: the shell command `node scripts/hook-run.mjs`. It runs `npm run test:model` (`vitest run tests/ideal tests/geometry tests/model tests/arch --reporter=dot`) and writes the event JSON plus the full output to `test-results/hook-last-run.txt`. No agent prompt.
  - Why a runner: the first verified Kiro trigger (2026-11-30) started the command with a lower-case drive letter (`c:\…`). Vitest 5 on Windows then failed every suite with "Cannot read properties of undefined (reading 'config')". The runner normalises the drive letter. Evidence is in `docs/evidence/hook-kiro-run-1-failed-lowercase-drive.txt` and `hook-kiro-run-2-passed.txt`.
  - The command writes nothing under `src/`, so it cannot retrigger itself.
  - The exact schema is confirmed against the installed Kiro version when the task runs. The trigger is verified once by saving `geometry.ts`, and the result goes into `docs/verification-log.md`.
- **Deferred**: the custom reviewer agent, browser MCP.

---

## 17. Test strategy [R2.7, R4, R21.7]

### 17.1 Ideal-sort properties: `tests/ideal/` (geometry-free, may not import `geometry` or `fit`)

| # | Property | Req |
|---|---|---|
| P1 | Complete, correctly encoded decks: `set(lift.released) == writtenSearch.yesAll`, and `check.agree` | R10.4 |
| P2 | **Shuffle invariance**: permuting the searched cards keeps the released set and every card's heldBy | R2.3 |
| P3 | **Rod-order invariance**: `lift([a, b])` ≡ `lift([b, a])` in membership and heldBy | R2.4 |
| P4 | **A second rod never enlarges the released set**: `released(a, b) == released(a) ∩ released(b)` | R2.5 |
| P5 | Held cards have non-empty heldBy, with each listed hole not open. Released cards are open at every rod. | R2.1 |
| P6 | With free hole states, discrepancies equal the set differences plus the Unknown positions exactly | R10.3 |

Generators: kits with 1–8 questions; decks of 0–40 cards with unique IDs; written answers; holes either derived (Yes → open, No → intact) or free; 1–2 distinct rods. The default is 200 runs. `NF_SEED` and `NF_RUNS` env variables replay a run. On failure, fast-check prints the seed and path, and the test prints `Replay: NF_SEED=… npm run test:model`. Seeds of failures go into the verification log and become fixed regression cases.

### 17.2 Geometry checks: `tests/geometry/` (separate from 17.1)

| # | Check | Req |
|---|---|---|
| G1 | For every valid kit (property): holes are inside the card and don't overlap each other, the clip, or the legend grid. The 2 × 2 block fits the Letter landscape margins. | R3.4 |
| G2 | Format fingerprint matches `FORMAT_FINGERPRINTS[version]` | R13.4 |
| G3 | Calibration gauges are inside the margins. Ladder labels equal the generated widths. Scale bars equal 50.0 mm. | R15 |
| G4 | Fit thresholds: boundary cases for H1–H3. Every note carries a `hypothesis` basis unless an observed value is supplied, in which case the basis is `observed`. | R4.2–R4.3 |
| G5 | **Binding fixture** (§7.4) | R4.4 |

### 17.3 Model tests: `tests/model/`

- Triage partition (property).
- Demo counts table (§10.2).
- A/B/C outcomes and the exact sentence.
- Practice deck: PC4 held and reported as missed.
- Explicit disagreement fixtures: missing notch (missed), extra notch (extra), Unknown at a selected position (unknown-selected), Unclear hole (set aside by triage; held if forced into the deck).
- **Kit ID**: K1, title edits keep the ID; K2, case and whitespace changes keep the ID (property); K3, any label change, swap, add, or remove changes the ID (property over the generated kits); K4, a format version change changes the ID; K5, the demo ID snapshot.
- Re-entry 9-case rules table.
- Export: shape, Unknown, Unclear, acks, kit legend, and demo exclusion.

### 17.4 Architecture tests: `tests/arch/`

- `physical/` and `written/` import only `model/types`.
- `physical/` has no `.written` access.
- `fit/` is not imported by `physical/`, `written/`, or `compare/`.
- `src/ui/**` and `src/print/**` contain no demo IDs and no literal result counts ("4 of 30").
- No mm literals for card geometry in UI code.
- The palette contrast pairs are checked.

### 17.5 Component tests: `tests/ui/` (Testing Library, fake timers)

- First click lifts, then "4 of 30 cards matched." and "2 set aside for review" are shown, the live region text is set, and there are 4 tiles.
- Five rapid clicks give one lift. Reset mid-lift goes to `ready`.
- Removing Interpreter gives the new question, no count, then 11 after lifting.
- The replace prompt appears when 2 rods are full.
- Reduced motion gives the final state immediately.
- Inspection by keyboard returns focus on Escape.
- Practice: the prediction gate, PC4 held, and the explanation sentence.
- Kit editor: validation messages and the ID-change notice.
- Re-entry: RC3 gives the contradiction text, acknowledgement keeps the observations, and the duplicate-ID dialog appears.
- Session: state survives view switches, the "Saved in this tab…" text is shown, the `beforeunload` listener is present only when dirty, and export clears dirty.

### 17.6 Build check

`npm run build`, then `scripts/check-dist.mjs` scans `dist/` for `http(s)://` outside the SVG/XML namespace allow-list. It fails on any external URL [R21.5].

### 17.7 Stretch

One Playwright walkthrough against `vite preview`: first lift → change question → inspect → practice → open the calibration print route → re-entry of RC3 → export [R21.8].

---

## 18. Claims that need physical evidence

These stay labelled "Unverified" in the app footer, the print footers, and the README until recorded (requirements §8).

| Claim | Where it appears | Evidence |
|---|---|---|
| Print scale is correct at 100% | calibration page | PHYS-1, scale bars |
| The default 6.35 mm punch and rod fit | calibration screen panel | PHYS-2, gauges A and B |
| H1–H3 thresholds | fit table | PHYS-2/3, gauges B and C. Each replaces a hypothesis. |
| A/B/C behaves on paper as on screen | worked example, sorting sheet | PHYS-4, A/B/C paper trial |
| The deck aligns at every position | notching guide | PHYS-5, alignment check |
| A full deck sorts without sticking, and the released set matches | README, demo text | PHYS-6, fresh-volunteer trial |
| Any statement about prep time, setup time, or rod vs table speed | README, Devpost (human) | PHYS-7, worksheet timings |
| Monochrome print legibility | print footer | PHYS-8 |
| The kit can be followed with the computer closed | README | PHYS-9, the trial's unclear-instruction notes |

---

## 19. File layout

```
/.kiro/specs/needlefall/{requirements,design,tasks}.md
/.kiro/steering/needlefall.md
/.kiro/hooks/model-tests.kiro.hook
/src/model/{types,geometry,format,kitId,triage,text}.ts
/src/model/data/{demoKit,demoDeck,abcDeck,practiceDeck,sampleCard}.ts
/src/physical/lift.ts   /src/written/search.ts   /src/compare/check.ts
/src/fit/{fitCheck,thresholds}.ts
/src/kit/validate.ts    /src/reentry/rules.ts     /src/io/{exportFile,exportSchema}.ts
/src/state/{sortMachine.ts,session.tsx}
/src/ui/{App,Header,router}.tsx  ui/shared/{CardFace,AbcDiagram}.tsx  ui/sort/*  ui/kit/*  ui/reentry/*
/src/print/{PrintShell,Calibration,BlankCards,WorkedExample,NotchingGuide,SortingSheet,
            ReviewSheet,RecordTable,AnswerKey,AbcTrialSheet,VolunteerWorksheet}.tsx
/src/styles/{tokens,base,print}.css
/tests/{ideal,geometry,model,arch,ui}/**      /scripts/check-dist.mjs
/docs/{original-brief,verification-log}.md    /README.md   /LICENSE
```

---

## 20. Traceability

| Req | Design | Verification |
|---|---|---|
| R1 | 8.2, 8.3, 10.3, 12.6 | model A/B/C test, ui test, PHYS-4 |
| R2 | 8.1, 12.1 | P2–P5, arch |
| R3 | 5 | G1, arch literals |
| R4 | 7 | G4, G5, arch (fit isolation) |
| R5 | 2, 3 | ui first-lift |
| R6 | 4, 13.1 | ui rapid-click / reduced motion, reducer tests |
| R7 | 2, 12.6, 13.1 | ui change-question, replace |
| R8 | 10.1, 10.2 | demo counts, arch literals |
| R9 | 2, 8.4, 14 | ui inspect |
| R10 | 12.2, 12.3 | P1, P6, arch imports |
| R11 | 9, 12.4 | triage property, fixtures |
| R12 | 10.4, 13.1 | model practice test, ui practice |
| R13 | 5.1, 12.5 | K1–K5, G2 |
| R14 | 3.3, 1.2 | ui kit editor |
| R15 | 6 | G3, PHYS-1/2/3 |
| R16 | 5.3, 11 | G1, print route renders, PHYS-5/8 |
| R17 | 3.3, 10.5, 12.7, 13.3 | rules table, ui re-entry |
| R18 | 12.8, 13.2 | export tests, ui session |
| R19 | 3, 4 | contrast test, HUMAN-1 |
| R20 | 14 | ui tests, HUMAN-2 |
| R21 | 1.1, 16, 17 | build check, hook log |
| R22 | 11 (items 8–10) | sheets render with blank cells; trials are HUMAN |
| R23 | 1.2 | hand-off messages, README, verification log |

---

## 21. Implementation clarifications E1–E8 (approved with the tasks)

- **E1 Trial runs:** 8 timed runs as 4 matched pairs of distinct queries (§11 item 10). After intake, T assigns one query in each pair to Rods and one to Table. Pairs are matched on condition count and approximate match count, and the first method alternates across pairs. Times are recorded in run order, IDs are checked after each run without revealing the key, setup is reported separately, and the results are one volunteer's observation.
- **E2 Bench check and template widths:** the five-card load is a provisional bench check (§6, §7.2). Ladder widths are template dimensions unless the cuts are measured. Deck behaviour needs a test of the actual prepared deck.
- **E3 Schedule:** motion polish (fan stagger, rod-withdraw animation), calibration-panel extras (the printed-notch override, a styled fit table), and held-card leader lines move to stretch. The time goes to print-fit fixes and release verification. The basic editor, readable phone layout, keyboard controls, Letter printing, and export are kept.
- **E4 Short-ID ambiguity:** handled in §12.5. Re-entry pauses, and an unresolved record is allowed.
- **E5 Hand-off 1:** at S4, give the route, the print settings, and what to measure. Continue to S8. The browser deck follows the printable kit.
- **E6 Hook evidence:** the real hook trigger, command, and output are saved. Any defect a test catches is kept as a fixture, with the failing and passing runs logged.
- **E7 Verification pass (≤ 1 h, only if release work is on track):** a browser MCP walkthrough, or Playwright from the terminal if no MCP is available, recorded as such. Then one read-only custom reviewer, if supported, on kit ID compatibility and Unknown/Unclear handling, with reproducible findings only. A Power is used only if one is installed and directly useful.
- **E8 Evidence log:** `docs/kiro-evidence.md` records each Kiro feature used, what it checked, the result, and what changed. It is kept separate from the physical trial log.

## 21a. Final refinement pass (tasks.md R1–R7)

These changes stay within the approved scope. They are presentation and wiring only, with no new data or model behaviour beyond the generated text.

- **Sort table:**
  - A rod key (numbered cap → hole → question) above the deck. The rod caps in the deck carry the same numbers.
  - A caption generated from the data by `liftExplanation()` (model/text.ts). Before a lift it says what the rods test. After a lift it says why cards fell and why the others rose.
  - On narrow screens, a compact "n of N matched · k set aside" line sits next to the Lift button.
  - Released tiles show the magnified hole area, numbered up to the last rod.
  - Held groups open by default on wide screens, with a one-line "a closed hole caught a rod" explanation.
  - The front card of the deck is inspectable.
- **Reconcile:**
  - A "Reconcile a sample card" strip at the top starts RC3 in one step.
  - Unresolved records get a **Resolve** action. It re-runs the kit-ID check and, after the legend is chosen, opens that record directly.
  - A line states that Export includes unresolved records and every known kit sharing their printed ID.
- **Print:**
  - New route `#/print/first-test`: the calibration sheet plus a results form for both scale bars, gauges A–D, A/B/C released IDs and sticking.
  - Make a kit groups the print links as: start here, full kit, teaching and trials, third person only.
  - Print-fit also asserts that every computed colour in print media is greyscale, and that the kit ID is the same on every sheet.

## 22. Open items (resolved at approval)

1. **Gauge B no-go load** is "5 blank cards clipped on". That is a stand-in for a deck's weight on one bridge and is itself a hypothesis. Use a different load if you know one.
2. **Notch ladder steps** are 0.5 mm, a little above typical scissor accuracy (about 0.3 mm). A finer ladder would mostly measure cutting error.
3. **Rod diameter has no default.** The fit table stays empty until you enter one. This is deliberate, so no fit result is ever based on an assumed rod.
4. **Kit ID length** is 6 Crockford characters (30 bits), shown as `XXX-XXX`.
5. **Trial runs**: 4 queries × 2 methods = 8 rows. The third person chooses the queries and the method order, and the sheet records both.
