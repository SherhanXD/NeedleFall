# Needlefall

**A paper database you can search without power.**

Needlefall brings back edge-notched cards, which can be searched with two blunt rods during a power outage. The web app works in three steps:

1. **Prepare.** Print a calibration sheet and a kit of cards.
2. **Demonstrate.** Sort a deck in the browser exactly as the paper deck sorts.
3. **Bring it back.** Re-enter the handwritten cards afterward, keeping what the card shows separate from what the volunteer wrote.

A remote judge can try the whole mechanism in the browser without a printer.

**Needlefall is an experimental backup.** Software tests verify the logic. Every statement about how real paper behaves stays **Unverified** until someone observes it and records it in [`docs/verification-log.md`](docs/verification-log.md).

The demo setting is a fictional Phoenix community cooling center. It uses neutral logistics requests and anonymous IDs. There are no names, contact details, medical information or location, and the app never asks for location permission.

## How the mechanism works

Every card has the same row of numbered holes along its top edge. Each hole is one question, for example hole 1 "Ride requested?". Cards are always seen from the front, with the clipped corner at the top right.

- For **Yes**, the volunteer cuts the hole open to the top edge (a notch).
- For **No** or **Unknown**, the hole stays closed.

To search, stand the deck on its edge, push one or two rods through from front to back, and lift. A closed hole catches a rod, so that card is **held** and rises. A card notched at every rod is **released** and stays on the table. Those are the cards that matched.

![First lift: rods labelled by hole and question, 4 of 30 released, the reason written on the table](docs/media/screens/01-desktop-first-lift.png)

The example used throughout (Ride = hole 1, Interpreter = hole 2):

| Card | Hole 1 | Hole 2 | Ride rod | Interpreter rod | Both rods |
|---|---|---|---|---|---|
| A | open | open | released | released | released |
| B | open | closed | released | held | held by the Interpreter rod |
| C | closed | open | held | released | held by the Ride rod |

A closed hole cannot tell No from unanswered. So any card with an Unknown answer, or a torn ("unclear") hole, goes in the review tray before sorting.

## Run, test, build

Requires Node 20+ (developed on Node 24). No accounts, backend, API keys or paid services. On Windows PowerShell, use `npm.cmd` if script execution blocks `npm`.

```bash
npm ci                 # clean install from package-lock.json (verified in a fresh copy: 116 packages)
npm run dev            # open http://localhost:5173/  (Sort deck is the default view)
npm test               # Vitest: unit, property (fast-check), fixture, architecture and component tests (167)
npm run test:model     # the deterministic model/geometry subset the Kiro hook runs
npm run build          # typecheck + static production build into dist/
npm run check:dist     # fails if the bundle references any external URL
npx vite preview --port 4173   # serve the production build at http://localhost:4173/
```

Local URLs (dev server; use port 4173 for the preview build):

| What | URL |
|---|---|
| Sort deck (opening lift) | http://localhost:5173/#/sort |
| A/B/C deck | http://localhost:5173/#/sort?deck=abc |
| Practice: The missing notch | http://localhost:5173/#/sort?deck=practice |
| Make a kit | http://localhost:5173/#/kit |
| Reconcile (with sample card) | http://localhost:5173/#/reconcile |
| **First physical test (print first)**: calibration sheet plus results form | http://localhost:5173/#/print/first-test |
| Calibration sheet alone | http://localhost:5173/#/print/calibration |
| All print documents | http://localhost:5173/#/print/ followed by `cards`, `example`, `notching`, `sorting`, `review`, `records`, `answers`, `abc-trial` or `volunteer` |

Browser checks (optional). These use Playwright with an **installed** Microsoft Edge, with no browser download needed:

```bash
npx playwright test              # e2e/: judge flow, walkthrough, print-fit (11 routes, monochrome), screenshots, 5N9-N57 collision (starts vite preview itself)
NF_VIDEO=1 npx playwright test e2e/demo-video.spec.ts && node scripts/collect-videos.mjs   # browser demo clips → docs/media/video/ (needs `npx playwright install ffmpeg` once)
node scripts/release-audit.mjs   # lists what goes into the public repo and scans it for private data
node scripts/print-pdf.mjs       # with `npx vite preview --port 4173` running: renders every print route to test-results/print/*.pdf
```

Set `NF_PW_CHANNEL=chrome` or `NF_BROWSER=<path>` to use Chrome instead.

Replay a property-test run with `NF_SEED=<seed> NF_RUNS=<n> npm run test:model`.

## Views

- **Sort deck** (`#/sort`): opens on a 30-card deck with the Ride and Interpreter rods inserted. The first click on **Lift the deck** runs the lift: "4 of 30 cards matched", with 2 cards counted separately as set aside for review. You can change the question, inspect any card, and use **Check result** to compare the cards that fell with an independent search of the written answers. Also here:
  - `#/sort?deck=abc`: the A/B/C deck.
  - `#/sort?deck=practice`: the practice case "The missing notch".
- **Make a kit** (`#/kit`): title and 1–8 ordered questions, with validation, a live card preview and print links.
- **Reconcile** (`#/reconcile`): re-enter a paper card. What the card physically shows and what the volunteer wrote are entered separately, with specific contradiction warnings. A sample card is included. Work is "Saved in this tab until you close or refresh it". **Export (JSON)** writes one versioned file. Import is not part of this release.

## Kit ID

The printed kit ID (`XXX-XXX`) is computed from the card format version (`F1`) and the ordered, normalized question text. Two kits with the same questions in the same order share an ID, and their cards can be sorted together. Editing the title keeps the ID. Editing, reordering, adding or removing a question gives a new ID. If two known kits happen to share a short ID, Reconcile pauses and asks which legend is printed on the card.

## Printing (US Letter)

Print each route with the browser's print dialog at **Actual size / 100%**, with "Fit to page" off. Background graphics can stay off, and black-and-white is fine. Print in this order:

1. `#/print/first-test` (2 pages): the calibration sheet with 50 mm scale bars and gauges A–D (punch ring, go/no-go strip, notch-width ladder, rod-width ladder), plus one results form for both scale bars, the gauges and the A/B/C lifts. Measure the scale first. If it is wrong, fix the print scale, not the hole sizes. The 5-card NO-GO load is a provisional bench check, and ladder widths are template dimensions unless you measure your cuts.
2. `#/print/cards`: blank cards, 4 per landscape sheet (`?sheets=1..10`).
3. `#/print/example`, `#/print/notching` (includes the alignment check), `#/print/sorting`, `#/print/review`.
4. For trials: `#/print/records` (plain unsorted table), `#/print/answers` (third person only), `#/print/abc-trial`, `#/print/volunteer`.

Add `?kit=draft` to print the kit from Make a kit. Details: [`docs/handoff-1-calibration.md`](docs/handoff-1-calibration.md), [`docs/handoff-2-printable-kit.md`](docs/handoff-2-printable-kit.md).

## Deploy (static)

**GitHub Pages:** `.github/workflows/pages.yml` runs `npm ci`, `npm test` and `npm run build` (with `VITE_BASE=/NeedleFall/`) on every push to `main`, checks the bundle and base path, and deploys `dist/` to https://sherhanxd.github.io/NeedleFall/. The repository needs Settings → Pages → Source: **GitHub Actions**.

**Anywhere else:** `npm run build` writes a self-contained `dist/` with a relative base. Hash routing means any static host works with no server configuration. Set `VITE_BASE=/Repo/` only for an absolute sub-path. Live check: `NF_LIVE_URL=<url> npx playwright test -c playwright.live.config.ts`.

After the first load, the app keeps working if the connection drops. Reloading while offline (a service worker) is **not** supported in this release.

Nothing is deployed or published without the project owner's authorization.

## Known limitations

- Physical performance is unverified. That covers hole fit, notch release, bridge strength, a full 30-card deck lifting without sticking, timing, and whether a stranger can follow the paper kit. See the claims table in `docs/verification-log.md`.
- US Letter only (no A4). No JSON import. No version-management interface. No cold-offline reload.
- The kit ID is 30 bits, so different question lists can collide by chance (about 1 in 10⁹ per pair). The re-entry pause handles this, but the editor does not prevent it.
- The fit-check thresholds (H1–H3) are hypotheses until replaced by calibration observations.
- Trial results, when recorded, describe one volunteer's observation.

## Repository

- `.kiro/`: specs (`specs/needlefall/`), one steering file and one hook.
- `src/`: pure logic, with no React, in `model/`, `physical/` (ideal sort), `written/` (written-answer search), `compare/`, `fit/`, `kit/`, `reentry/`, `io/`. UI is in `ui/` and print documents in `print/`.
- `tests/`: Vitest suites. `tests/ideal` holds the ideal-sort properties and is kept separate from the `tests/geometry` checks.
- `e2e/`: Playwright terminal verification.
- `docs/`: verification log, Kiro evidence log (with hook run logs in `docs/evidence/`), hand-offs, submission drafts in `docs/submission/` (Devpost text, Kiro write-up, 90-second shot list, release checklist), screenshots in `docs/media/screens/` (before/after in `docs/media/before|after/`), browser clips in `docs/media/video/`, and the original brief (background only).

License: MIT (see `LICENSE`). Fonts: Fira Sans and IBM Plex Mono via Fontsource, SIL Open Font License 1.1.
