# Ambient: current facts

Correct in place. History is the git log.

## State

- Version 0.2.0 "Pages", 12 Nov 2026: 0.1.2 plus the document parts (the headline, contents,
  sections, prose, the four evidence words, a source, a basis, the financial table, before and
  after, the action register, a verdict, findings, steps, a timeline, change marks) and two
  finished documents in the specimen (`specimen/report.html`, `specimen/plan.html`). It adds and
  does not alter: no part an app carries changed its markup or a value, and no new colour pair
  is drawn (920 pairs measured, as before). Repo `maakmal97/ambient-ds` (private), branch `main`.
- **Ambient is the owner's main design system** (his word, 12 Nov 2026). It is taking over the
  work of Afif Studio and of Salt Commodities, release by release: the plan is
  `docs/plan/consolidation.body.html`, published at https://claude.ai/artifact/KA1kSnVwY2hpNRW6aTPinV ;
  the evidence is `docs/audits/` (three read-only audits by Sonnet, 12 Nov 2026: their counts
  and quotes are theirs and were not re-measured here).
- Published as a Design System artifact: https://claude.ai/artifact/7rMtxFQczCQ5ghfa4JZFAb
  (built by `npm run artifact -- <dir>`; see `CLAUDE.md` section 6). It stands at 0.2.0, built
  from `main@a7a7d93`: 34 parts, 12 screens, 2 finished documents. The consolidation plan at
  its own link is the same commit's build of `docs/plan/consolidation.body.html`.
- **Ambient is the default for every page he reads** from 12 Nov 2026 (his word, typed in the
  0.2 session: "Complete Task 1"). Turned that day: the global `C:\Users\maakm\.claude\CLAUDE.md`,
  the root `C:\Users\maakm\Claude\CLAUDE.md`, `System\Code\Setup\standards\TOOLING.md`, and the
  skills `counter-batch-plan`, `email-task-sessions`, `paper-vs-model`, `webmail` (master and
  installed copy of each) and `house-style` (its retired banner). Each file as it stood is
  backed up in `%TEMP%\amb-flip-backup-2026-11-12`.
- The weekly `tooling-review` page is on Ambient from 12 Nov 2026 (his word, typed here: "Yes,
  move it"): `System\Code\Routines\tooling-review\body.html` is an Ambient document in the Slate
  mood (a stacking table, a notice, a plate of commands to copy), step 7 of the task's stored
  prompt rewrites it and runs `scripts/build-page.mjs`, and `build_latest.py` with no arguments
  does the same. That page builds every Monday at 08:30 MYT from this checkout as it stands, so
  `main` here must always build a 0.2 document. The task has not yet run on the new prompt: the
  first run is Mon 16 Nov 2026. The quiet-week form (no table, no plate, no toast) was built by
  hand and passed.
- Not turned: the `skill-roundup` routine's pages still build on the frozen Afif Studio through
  `build()` in that same `build_latest.py`. The Skills Board is a dashboard and waits for 0.3;
  moving it changes a second scheduled task and waits for his yes. The uploaded `house-style` skill on Claude
  still carries its old description: only its master here was changed.
- Afif Studio stays for one thing until the part exists here: a new page that needs a chart, a
  dashboard, a printed page or a map (my wording in the global rule, for him to strike or keep).
- The first page built on the document parts is the consolidation plan itself. Its headline
  became "One system from now on: Ambient" (a document's headline is a sentence of four words
  or more) and its four tiles gained a basis line. Its status lines were brought up to date on
  his word, 12 Nov 2026: 0.2.0 published, steps 1 to 4 done, 0.3 Data in hand.
- Registered as `PRJ-AMBIENT` in `System\Code\Core\data\projects.json`.
- Consumers: none has pulled yet. Salt QR moves at Stage 4 of the vault plan, on the owner's
  yes, from the vault session. The vault (`PRJ-FIN09`, `Code\qr-vault`) builds on it from Stage 5.
- The reference page is `Code\qr-vault\apple_music_design_system.html`, read-only.

## Decisions (the owner's, 12 Nov 2026)

- Name Ambient; prefix `amb-` for classes and `--amb-` for tokens.
- Light and soft dark. System font stack, no font file.
- Moods follow the rails, then the account kinds: Lagoon, Flare, Dusk.
- Salt QR adopts at Stage 4; its thumb stays 56px.
- The consolidation (12 Nov 2026, typed here): Afif Studio is removed for good, but only after
  the move ("After the move"): frozen from today, deleted on his typed yes at that moment. The
  Salt apps move to Ambient as part of this work ("Move Salt apps now"); `salt-ds` is maintained
  only until the last has moved. Skye Renewables stays and is maintained; Ambient learns its
  craft and never takes its brand. The best of each is taken, adjusted to Ambient's rules; a
  job done twice, a floor missed or a claim not measured is left behind.
- Releases, in order: 0.2 Pages (documents and reports), 0.3 Data (charts drawn in the page,
  dashboards), 0.4 Decks and print, 0.5 Work (the Salt apps' parts), 0.6 Places (stay briefs).
- The Salt apps' moods (his words, typed in the design-system session on 12 Nov 2026 and relayed
  here by it, not typed in this one): a mood in the Salt apps stands for the heat of the market
  (tight towards red, neutral towards blue, soft towards yellow and green), not for Salt as a
  brand, and the apps reuse the moods Ambient has ("Please attempt to reuse unless what I said
  makes sense and actually would drive revenues"). No new mood, colour or part follows from it.
  That session's reading, to confirm with him when 0.5 is designed: tight is Flare with the word
  in a chip; neutral is Lagoon with no chip; soft stays Lagoon with a green chip by the price
  (`amb-chip--pos`); admin stays Slate; heat is never good or bad; every state is a word as well
  as a colour; Flare stays off statement pages, where red already means overdue. A new mood
  returns only with evidence that it changes what customers order.
- Open, his to settle when 0.5 is designed: whether customers see heat at the Counter or only
  staff do; and how Flare reads in the Salt family while Salt QR uses it for a payment rail.
- Kept on his word ("Keep both", 12 Nov 2026), both first added without it: a fourth mood,
  Slate, for the system at rest (locked, frozen, admin; from item 50), and a card that keeps its
  dark face in a light page (`data-theme="dark"` on `.amb-card`).

## What the system does not have

- Tap to pay and NFC (items 53 and half of 34): only the issuing bank can do it.
- A scanner and its mask (72, 73), a drawn keypad (27), a slider (29), split bill (67), a
  loyalty barcode (49), the EMV chip (44), the mesh allocation ribbons (85), simulation and
  FX-cycle controls (88, 89), top-up and rebalance (47, 48: they move money), the sheet's
  grabber (92), the offline cache as a part (98), the Dynamic Island pill (99).
- Charts beyond a sparkline and a meter. Stage 8 will need bars or a line with axes. A report
  that needs a chart, a dashboard grid, a slide, a printed page or a map waits for 0.3 to 0.6.
- In a document: a link inside a sentence (it is a control under 44px; a link is a row or a
  quiet pill, a source a `cite`), a footnote, a figure with a caption (an image), a pull quote,
  a table of more than six columns, an accent chip (so a step in hand says `Now` in amber), a
  contents list that follows the eye for a keyboard when a linked part leads the body on a phone.
- A date picker, a select and a multi-line field of its own drawing. The native ones are used
  with `amb-input`, which gives them the field's size and edge and nothing more.
- A drag-to-reorder behaviour: `.amb-handle` is drawn and fires `amb:move` on the arrow keys; the
  dragging and the moving are the app's.
- A swipe to close a sheet (so there is no grabber). Under large text (a shell narrower than
  20rem) a tab shows its glyph alone, keeps its name for a screen reader, and the current one
  carries a bar under its glyph so it is not told by colour alone.
- A layout of its own between 720 and 959px: a tablet held upright keeps the phone's dock.
- An icon beyond the 27 in `src/icons.svg`.

## Moving Salt QR at Stage 4

`docs/CONTRACT.md` section 7. In short: its suite's `!/filter:\s*blur/` also matches
`backdrop-filter: blur(` and must narrow to `(?<!backdrop-)filter:\s*blur`; its two font
assertions go; its no-scrollbar assertion passes as it stands; `data.js` keeps its shape.

## How models use it (tested 12 Nov 2026)

- Haiku and Sonnet were each given only the guide and a two-screen task. Both built a page the
  builder passed. What they got wrong became refusals in `scripts/build-page.mjs`, not more
  prose: a bare field (30px tall), two `h1` or none, frames stacked with no board.
- Neither opened a finished Screen page until the guide made that step 1 with a table.
- A rule a model can break without the builder noticing still needs a sentence: a meter whose
  bar disagrees with its words, a value copied from behind an icon.
- 0.2, the document route: Haiku and Sonnet each built a report from the guide alone, and the
  builder passed both (Sonnet first time, Haiku after one refusal). Their mistakes became seven
  refusals: an evidence word run into the next word, two in one basis or not first in it, a
  filing number no source carries, a cell under `Source` of loose words, `Verified` with no
  source, one state word drawn two ways, a verdict of three words, a toast nothing shows. Two of
  the "mistakes" were the system's own: the artifact's formatter dropped the space between an
  evidence word and its source, and the guide told every page to end with a toast. Haiku then
  built a second report first time, with none of them.
- Still only a sentence: `% p.a.` is for a rate by the year and never a fee on sales; a saving
  is stated net or says what it is before; a tile's second line is coloured only for a movement.
- Fable reviewed the design from shots and the CSS alone (12 findings, none High; 11 applied,
  one declined with its reason accepted) and re-checked: "Ship".

## Tools

- `npm run shoot` needs the global Playwright (`NODE_PATH`), reached through `createRequire`
  because an ESM `import` ignores `NODE_PATH`.
- Port 4173 may be held by another session's `npm run serve` (leave it running): serve and
  shoot on another port, `node scripts/serve.mjs 4174` then `node scripts/shoot.mjs 4174`.
- `npm run prove` breaks the two finished documents one way at a time and expects the refusal
  that names each fault (34 at 0.2.0): add a case with every new rule. Run the artifact build
  after any new rule too: it puts every
  block the guide tells a model to copy through the builder, the system's own pages included.
- The Browser pane crops a scaled or batched screenshot and times out when the window is
  behind another; `AmbientAudit()` through its `javascript_tool` is reliable at any width.
- The specimen's frames are 358px wide at a 390px viewport, close to a 360px Android phone.
- `scripts/propagate.mjs` refuses unless this checkout is clean and level with `origin/main`
  (`--preview` lifts that, never to ship). A consumer's `--pull` refuses the same way and writes
  `tools/ambient.lock.json`; its `--check` reads the lock, so it runs where no design system is.
- `npm run shoot` uses Edge when the PC has it: Playwright's own headless shell draws no blur
  behind glass. Salt QR's policy has `img-src 'self'` with no `data:`, so an icon is a file.
- How the colours resolve: each mood declares `--amb-l-*` and `--amb-d-*`; two inherited switches
  (`--amb-on-light`, `--amb-on-dark`) pick between them on every element that sets a mood or a
  mode. `shoot` proves 14 nestings against `docs/contrast.json`.
- For the vault's lock screen (Stage 5): Chrome asks that a passphrase form carry a username
  field, hidden if need be, so a password manager can file it.
