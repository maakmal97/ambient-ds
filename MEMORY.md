# Ambient: current facts

## State

- 0.7.50, a deck held dark prints dark (the owner's word of 02 Dec 2026, for a private deck): in `@media print`, `.amb-shell[data-theme="dark"]:has(.amb-deck)` and any `[data-theme="dark"]` inside it set the dark switches after the light reset, so each slide prints on its own dark ground; a dark app shell, a paper or a light deck still prints light. CLAUDE.md rule 13, `docs/CONTRACT.md` and the deck guide in `artifact/components.mjs` say so. Fable planned it; Opus (max) checked the parts and its selector fix is in; Fable passed the dark design. Committed on branch `dark-deck-print` on top of the unpushed 0.7.49, not pushed: it lands after 0.7.49, on the moderator's word. The shots and the Design System artifact republish are owed at landing.
- 0.7.49, three table rules owed from Salt's Stock by book fit (v1581), on Fable's plan `System\Code\Setup\plans\PLAN_Ambient0749_2026-12-01_fable.md` step 2 (01 Dec 2026), built on `main` in the main folder, unpushed until the moderator's word; the shots, the artifact republish and the reviews (Opus max on step 2, Fable on all of 0.7.49) are owed at landing. (1) In `amb-table--even` a figure or a day after a figure keeps its own 7rem or 7.5rem and its column adds G22's 16px (`.amb-table--even :where(th.is-num) + th.is-num` and `+ th.is-day`): the 16px had come out of the 7rem, leaving 96px, and `RM 123,456.00` (97.8px at 15px in Edge and WebKit, 105.5px bold) broke in two. Every figure's content is now 112px, a day's 108px; `RM 999,999.00` after a figure is one line, 30.3px clear of the figure before. (2) A table line holding an `amb-ref` is 44px or more: the body cells' padding is `var(--amb-cell-y, 10px)` and `tr:has(.amb-ref)` sets it to `max(10px, (44px - 1lh) / 2)` (11.5px at 15px type), so a bare line is 45px (was 42, the box 1.5px over the line above and its foot covered by the line below), words level to 0.1px; where the table stacks, a cell holding a reference and no `amb-table__sub` pads its own line by the same (the Parts' stacked Oil line went from 90 to 111px). (3) `td.is-num` and a foot's `.is-num` keep one line in every table (only figures tables did); a stacked figure's label (`td.is-num::before`, not a brief line's lead) still wraps in its 7.5rem; `amb-table__sub` still wraps; and, found building the specimen, a stacked cell's second line stands under its figure (`grid-column: 2`, stacks that are not figures tables), where it had taken the label's column. Specimen parts: "Figures after figures" (two associates tables, even, money written with its code), "A figure keeps its line" (five money columns at the page's width, squeezed at 1180 so the words give way: without the rule the sums broke) and "A table in a narrow column" (five money columns of six-figure sums in an `amb-room` on a 494px stage, `spec-stage--494`, stacked at every width). The 0.7.47 even audit reads its own Oil and Gas pair by caption. Shoot audits (a) "a figure after a figure keeps its 7rem" (1180 and 1440 Edge, 1180 WebKit), (b) "a line holding a reference is its 44px" (320, 390, 1180, 1440 Edge; 390, 1180 WebKit; hits 1px inside the box's top and foot) and (c) "a figure keeps to one line in every table" (390, 1180, 1440 Edge; 1180 WebKit; 558 figures read; a control takes the room away: 612.7px of table in 494px), each red with its declaration removed, one at a time: both widths of (1), both paddings of (2), the nowrap, the label's wrap, the sub's own `white-space: normal`, the sub's column and the room's `container`. Checked on `11606c6` plus part 3: build, check (152 on 49 files), prove 1170 cases, shoot 113 audits and 113 shots (about 24 min). Not verified: Firefox, a real iPhone, a consumer's tables (the plan's step 3 measures Salt Admin and the Counter).
- 0.7.48, a chart's series measured on a sheet's ground (01 Dec 2026, Salt Admin's Vendors plan, Part 5: Price history's chart sits in an `amb-sheet`). `measure()` in `scripts/build-tokens.mjs` now sets each series colour against the sheet's solid colour (`sheet glass on base`) beside the base, a surface and a well, at the edge floor (3:1), in every mood and mode: 32 new pairs (2224 to 2256 in the specimen's count). Every series held, so no token moved: the lowest, series-4, is 3.13 to 3.71:1 (dark 3.13 to 3.15, light 3.68 to 3.71), series-3 4.38 to 5.19, series-2 6.16 to 7.28, series-1 10.31 to 12.20. Proved red by pointing the new pairs at a mid grey ground (series-2, -3 and -4 failed in all eight; put back). Only `src/tokens.css`'s first-line version changed among the carried files.
- 0.7.47, a register in parts and tables that share their heads (the owner's words of 01 Dec 2026, from Salt Admin's Stock by book: "tables with the same column headers should not have different widths"; "a book with no reward starts folded"). Parts: `amb-room` (a container of its own; `amb-room--late` turns 6rem sooner); group rows (`tr.amb-table__group > th[scope=rowgroup]`) in any table; `amb-table__toggle`, the group row's one `<button type="button" aria-expanded aria-controls>` that folds its `<tbody>` (`ambient.js` turns it; the CSS hides the part's other rows by `:has()` inside `@media screen`, so paper shows the part whole; without `:has()` it fails open); `amb-table__none`, a part with nothing in it (one `<td colspan>` of words, alone with its group row); `amb-table--brief` (`__lead`, `__bare`, `__spare`), a stack's line read as a brief line where there is no room; `amb-table--even`, a fixed layout (`th.is-num` 7rem, `th.is-day` 7.5rem with `td.is-day` on one line, words `overflow-wrap: anywhere`, widths auto when stacked; a stack is required from three columns with a figure or a day; refused on a wide table); `amb-ref`, a code that opens its record, words alone in a button or a link, a 44px tap that keeps its row's height. G22 widened: a figure after a figure also takes 16px at its start (outside compare tables), so every Ambient table where a figure follows a figure moves by 16px (Salt Counter, Salt Admin, the Desk, documents), and G22's audit reads 16px there. A register whose folded part may hold wider cells takes `amb-table--even` (an automatic layout re-fits its columns when a part opens).
- 0.7.47's same-heads rule WARNS and does not refuse (two tables with the same heads next to each other: make them one table; set apart: each `amb-table--even`), since pages built on 0.7.43 carry that markup. `build-page.mjs` prints `WARN` lines and exits 0; in prove, an expectation starting "WARN " is a page that builds and warns by name. Warned at landing (every distinct body on the root built with 0.7.43 and 0.7.47, 01 Dec 2026: 24, none newly refused, 7 warn): salt-command `docs/deck-desk-speed.body.html`, `docs/deck-engine-rust.body.html` and `docs/deck-one-object.body.html` (worktrees `plans-speed-do-rust` and `recursing-wing-770374`), `docs/plan-banners.body.html` (worktree `change-sheet-send`), and the moderator board's lane tables (`Skills\moderator-board\scripts\board.py`, which its moderator puts right). The refusal returns in the first Ambient version after those pages carry the class, not before, and with it Fable's owed follow-up: in `scripts/prove-rules.mjs` a case that expects `null` also fails on a warning (`expect === null ? ok && !warns.length : ...`), since today a standing case cannot see a warning it should not get.
- 0.7.47, the review and the proofs (01 Dec 2026): built in the main folder on `parts/tables-fit` (his rule of 30 Nov 2026: no worktrees in ambient-ds), merged with 0.7.43 at `161749c` (both sides' rules, cases and audits kept, 0.7.43's first). Fable (high, read only) on `origin/main..161749c`: fix first, 2 High (the toggle had no listener outside the specimen; the same-heads rule reached wide tables, G23's statements included), 4 Medium, 7 Low; all 13 applied (`4197d7d..c5d8e60`) and re-checked "fixed", with one test break (long-table cases evened onto a table with no stack) and three audit clauses (a scroll check that could not fail, a control run after its plant, a WebKit comment), applied in `deaf240..ebd14af`; on those and the warn change `087cdaa`: "ship". Checked sha `da1bc56`: build, check (152 on 49 files), prove 1170 cases (157 stand, 9 build and warn, 1004 refused by name), shoot 110 audits and 113 shots in 20.4 min, all green (shots `a0d780c`). The first shoot, on `ebd14af`, failed only G22's old "a figure after a figure takes none", re-aimed in `da1bc56` (red on 0.7.43, which read 0px). Not verified: Firefox, a real iPhone, a folded part in a browser without `:has()` (reasoned: it fails open).
- 0.7.46, a meter row with no thumb (Fable's design review of the Salt pages, its High): an `amb-row--meter` row may stand without a thumb, a Bill's "Collected" and "Paid" under an order that already shows its product coin. `.amb-row--meter:not(:has(> .amb-thumb))` has two columns (`minmax(0, 1fr) auto`: the label and what trails it), `min-height: 0` (no thumb holds the row up), its meter across both (`grid-column: 1 / -1`) and its hairline from the row's own edge (`::after { left: 0 }`, not the 68px inset); under the 20rem container query it is one column (the label, what trails it and the meter each in their own line, at the label's edge). The builder accepts the bare row and refuses a meter row with no meter or more than one, a meter that is not its last child and a thumb that is not its first (6 cases in `prove`, 2 that stand, each refusal red with its check taken out). The specimen's Row part and the guide's Row page show the Bill pair ("Collected 1 of 2 units", "Paid RM 50 of RM 100", with `amb-meter--goods` and `amb-meter--paid`); shoot's audit "a meter row with no thumb" (320 and 390 by touch, 1180 by mouse, light and dark) reads the label at the list's edge, the meter across the row, the hairline at 0, the minimum height 0, the trail beside or under the label, and the thumbed row's label still past its thumb.
- 0.7.45, `amb-pace` (a part for a row that runs at two paces: goods handed over, money paid). Two slim lanes on one fixed scale, in `.amb-row__text` straight after `.amb-row__sub`, drawn from the first movement until both are complete: `<span class="amb-pace" aria-hidden="true"><progress class="amb-meter amb-pace__lane" max="5" value="2.5"></progress><progress class="amb-meter amb-pace__lane amb-pace__lane--paid" max="450" value="225"></progress></span>`. The pace is a grid with a 3px gap, `inline-size: min(6rem, 100%)` and `min-inline-size: 0` (6rem, 96px, one length whatever the row's width or what trails it, so every row's lanes compare; it gives way only in a text narrower than 6rem; `inline-size: 8rem` with `max-inline-size: 100%` let the row text's auto grid track grow to it and run over, found by the audit's narrow-text case. 8rem, 7rem and 6rem were tried against a wide side-by-side row, a 358px row (a 390 viewport with 16px gutters) trailing "MYR 12,450" and a 44px "Received" pill: 8rem left the fourth row's text 83px at 390 in the first stress row, so the lanes differed; 6rem is the chosen length and the audit confirms it: at 390 with the list held to 358px (the specimen's stage is a flex box that shrinks the list to 324px, where the fourth text is 66.7px) the fourth row's text is 100.7px and every pace is 96.0px, as it is in all four rows at 1180 and 1440 (text 576.7 and 756.7px) and, fit-only, at 320; 7rem (112px) would not fit the 100.7px text. Shoot of 30 Nov 2026: 101 audits, all holding, 17 minutes); a lane builds on `.amb-meter` (its 3:1 edge and pill radius) and is 6px tall; the goods fill is `--amb-ink-2`, the paid fill `--amb-pos`, each set for `::-webkit-progress-value` and `::-moz-progress-bar`. Forced colours: the fills are `CanvasText` and `Highlight`, and the paid lane's edge is dashed (a gradient is dropped in forced colours; a border style is kept), so the two lanes differ by more than a colour. Two pairs in `measure()` (the fill on the well, at 3:1): ink-2 on the well is 8.03 to 8.53 in light and 11.21 to 11.39 in dark, pos 5.60 to 5.63 in light and 7.65 to 7.81 in dark, across the four moods. The pace is `aria-hidden`: the row's second line says both paces in words, and the builder refuses a lane with a label or a title. The builder refuses a pace outside a row's text or not straight after the second line as its last child, one that is not a span or not `aria-hidden="true"`, loose words in it, any count of parts but two, lanes the wrong way round or not meters, a lane outside a pace, a meter beside it on the row, a whole of 0 or a figure outside 0 to max, and a row that is complete in both or not begun in either (a pace is drawn from the first movement until both are complete: goods done and money not begun, or the reverse, builds; the second measure is looked for from the nearest `.amb-row`, not the text's parent). The pace's two fills are open to a labelled meter: `amb-meter--goods` and `amb-meter--paid` (grouped selectors with the lanes, the same two `measure()` pairs, the paid one dashed in forced colours), only on a `progress.amb-meter` that is a child of an `amb-row--meter`, never both on one meter and never on a pace's lane (the order card's Collected and Paid). 39 cases in `prove` (the cases whose names hold `pace`; `--only pace` also matches `spaced` and runs 41): 8 that stand, 31 refusals, each refusal red with its check taken out. Shoot's audit "a pace" (320 and 390 by touch and 1180 by mouse in Edge, light and dark, 390 by touch in WebKit, and forced colours at 390): four rows at 320 (fit only), 390 (the list held to 358px), 1180 and 1440 in Edge, and 390 by touch in WebKit, the fourth trailing a five-figure amount and a 44px Received pill: every pace 96px, one length in all four rows, under the second line, two 6px lanes in two colours at 3:1 on their track, aria-hidden, no wider than its row's text at 320; the fills are read as pixels, since no computed style reports a progress fill; in forced colours the fills and the dashed edge; the goods and the paid meter equal the pace's fills. The specimen's Parts show four rows (even, goods ahead, money ahead, and Salt's worst trail) and the two meter rows, and the guide has a Pace page under Lists. No version, number or token file moved but the version itself.
- 0.7.39, the owner's word of 25 Nov 2026 (after the Chartosaur playbook, modules 1.3, 1.5, 1.6), lifting "a target line across bars" and "a value written on a mark" from what the system does not have: on bars of ONE series, `amb-chart__dim` puts a bar out of focus (the fourth series, the mood's neutral, measured against the first), `<ol class="amb-chart__values" aria-hidden="true">` writes each bar's figure in a row between the drawing and the axis (never text inside the SVG), and `<polyline class="amb-chart__ref">`, the first mark in the `<g>` so the bars stand in front of it, is a target in the ink, keyed last in the legend with its figure. A focus needs a legend of two lines (in colour, the rest). The builder refuses each on two series or lines; 22 faults in `npm run prove`. Forced colours: a bar out of focus is `GrayText`. The specimen's dashboard shows all three on October's sales by branch (they add up to its sales). Fable reviewed it and re-checked its six findings: a value is five characters at most (three over eight bars), a row of seven or more values drops whole in a chart under 18.5rem, the target's key keeps its dashes in forced colours (unverified in a real contrast theme), and the guide's focus names are placeholders (`IN FOCUS`, `THE REST`). Haiku built the guide's target chart right first time.
- Current version: read `package.json` (0.7.50 on 02 Dec 2026 on branch `dark-deck-print`; 0.7.49 on `main`; both unpushed). The numbers landed out of order, on the owner's answer: main went from 0.7.41 to 0.7.45 and 0.7.46 (another lane), then 0.7.42 came over them by a merge, then 0.7.43, then 0.7.47 (the tables lane's number, taken 01 Dec 2026), with 0.7.44 still the parts lane's; no tool compares version order. Release notes are `git log`; the entries this file held to 22 Nov 2026 are in `docs/HISTORY-from-MEMORY.md`.
- 0.7.37 (Salt Desk's move): G7 filters that combine (`amb-filter-row`), G3 a head that explains itself (`amb-explain`), G11 a
  status end of up to five controls (`amb-status__end`, its steps marked by `ambient.js` as `data-amb-fit`), and the clock, the
  39th glyph. Each part reviewed by a fresh Opus at max standing in for Fable and re-checked to Ship.
- 0.7.38, G24: an `img` in a thumb has `object-fit: cover`, centred, so a picture that is not square fills the squircle and the round thumb and is cropped, never stretched. A thumb holding an `img` takes one track of its own size (`:where(:has(> img))`): left to size itself, a tall picture grew the grid track past the thumb. The specimen's two pictures are files under `specimen/` (the policy allows no `data:` image), drawn outside the parts since a part is carried into the artifact, which holds no file of the specimen's. Shoot's "a thumb's picture covers its shape" decodes the screenshot's PNG itself (`node:zlib`, no dependency) to read what is drawn.
- 0.7.38, L6: the lifted status keeps the room of the app bar's circles as the bar does. The room is one custom property, `--amb-bar-room`, set on `amb-shell--work` by the three conditions that set the bar's padding (none: 0, one circle shown: 56px, two: 108px; the two-circle rule outweighs the others as before; one circle's room under a window 640px tall or more whether or not its place shows one); the bar's `padding-right` and the lifted status's `right` and `max-width` (all three of its rules) read it. The hero moved by no pixel (its padding, title, line and cluster boxes measured before and after at 960, 1180, 1280 and 1440 with no circle, one and two); the status's last control now ends 12px before the first circle (it overlapped by 44px with one and 96px with two). `ambient.js` also observes the app bar's circles for the status's fit steps, so a circle shown or hidden reads the status again. Not live anywhere: Salt Admin and the Counter draw no app bar. The property and its rules stand OUTSIDE the 960px container query (the review's H1): a working shell is its own `amb` container and a container query never styles its own container, so inside it they matched only a shell nested in another (the specimen's frames) and a page whose body is the shell kept no room (bar padding 0, the status 44px or 96px under the circles); an audit loads a page of its own for that. A full status's max-width never decides while the script runs (the steps guard the same room through the title's clearance), so its audit refuses the script and reads the CSS alone.
- 0.7.40, the re-check's Low of 0.7.38 (a phone held wide in a record with a foot): under 480px of window the wide frame beside a foot keeps
  88px of page, not 88 and the pill's height (`@media (max-height: 479.98px)`). Measured in the work page with the frame's top under the bar,
  Edge by touch: 137px at 667 by 375 (was 89, the Grade head's line cut at 41 of 54px, now whole) and 82 at 568 by 320 (was 34); the page a
  thumb reaches between the frame and the pill is 52px (was 100), over a tap's 44. Upright phones and 960px up are as before (558 at 390 by
  844, 436 at 1180 by 820). Shoot's "a wide table" audit reads both windows at 390 (Edge and WebKit, light), red by three mutations.
  The review (0.7.40, its L3) settled the bound and the floor, no code: 480px is the right bound for the phone held wide (every phone held
  wide is 320 to 430px tall, and no tablet is), and 51 to 52px of page is room above a 44px tap. Residual, recorded as the floor: at 568 by 320
  the 82px frame still cuts every head's line (34 of 54px), and no keep that leaves a 44px band can hold it; the review measured 137 at 667 by
  375, 122 at 740 by 360, 152 at 844 by 390 and 192 at 932 by 430, each with every line whole.
- 0.7.40, the Desk's finding (b): a stacked table's head cells are `position: static` (`.amb-table--stack > thead > tr > th`, inside the stack's container
  query, one class heavier than a page's own `thead th` or `.table thead th`). A page whose CSS made `thead th` sticky made each cell of G3's key the
  containing block of its line, which drew 46px wide and 360px tall under the cell, not across the key (60px on the Desk's own text). Shoot's "a stacked
  table's head stands still" injects the page's rule as a consumer would (a stylesheet of the page's own origin, which `style-src 'self'` allows, served by
  `page.route`), at 390 by touch in Edge and WebKit, and is proved red by three mutations.
- 0.7.40, G4 a long table's head kept in view (Salt Desk's Clients list and Ledger): `<table class="amb-table amb-table--long">` on a table of ten body lines or more that is
  not wide (a wide table pins its own head in G1's frame; the builder refuses both together, a table under ten lines, one with no head, one on a slide or a paper, one on a tile,
  card or any part with a ground of its own but a pane and a sheet, and a modifier on what is no `amb-table`: 14 more cases in `prove`, 604 in all, from 590). Each head cell is
  `position: sticky; top: var(--amb-head-top, var(--amb-safe-top)); z-index: 1` on `--amb-table-ground` (G1's `--amb-wide-ground`, renamed since both tables read it: the base,
  a pane's surface, a sheet's solid colour), and the table's borders are separate (`border-collapse: separate`), so the head's 1px bottom rule moves with the cell; the caption is not
  pinned. **A sticky box keeps clear of the padding of what scrolls it** (the foot's old comment, found again): `--amb-head-top` is the room above the head LESS the scroller's own
  padding at its top, set beside each rule that sets such a padding: a screen under the bar with a bar's foot (`--amb-bar-h`), -20px where the screen opens a bar and a gap down with no
  hero, a pane (-28px, its own padding, so the head stands at the pane's top), a pane under the bar (-20px), a sheet (-20px, so 0 below its 1px border). The room above, measured
  (specimen, safe area 0): the Parts and the work screen at 390, and the Parts at 1180 and 1440, a screen with the app bar over it: 52px, the bar's foot (99px with a 47px notch,
  tested by setting `--amb-safe-top`); the work screen's pane from 960px and 640px tall: 0 (it scrolls apart under the place head), 52px when its hero is taken away and it runs under
  the bar (so does a screen with no hero at 390); the report, a page with nothing floating: 0, 47px with the notch (the brief said 0; the safe area is part of it, so rows never slide
  under a status bar). Grounds measured (light | dark): the Parts rgb(237,248,253) | rgb(27,45,77) (the base, lagoon), the work screen's pane rgb(255,255,255) | rgb(85,44,37)
  (a surface, flare), the report rgb(243,245,255) | rgb(49,38,73) (the base, dusk); the head's rule is the head's own bottom border, read as pixels in Edge and WebKit. Where the table
  stacks (`amb-table--stack`, under 720px of its place) nothing sticks and the table lays out exactly as without the class (`top` is reset, a hidden head cell is absolutely positioned
  and would keep it). A head that explains itself (G3) may stand in a long table (the builder's host list gained it); a sticky cell is the line's containing block, so a line cannot span
  the row: one that fits neither side narrows to 11rem (`data-amb-fit`) and keeps its side, or takes the other where that holds it (tested at 360 in Edge and WebKit, hung from its start and from its end). A control the keyboard takes to in the lines has
  `scroll-margin-top: var(--amb-head-row)` and `ambient.js` asks for the scroll where focus ignores the margin (WebKit's does; Edge's honours it on first focus), then, a frame later, measures the head and moves the scroller until the control stands 8px below it (the review's H1, its own State line below: the margin is the head's room only where the scroller's scroll-padding holds the room above the head). Print leaves the head
  where it stands. Shoot's "a long table's head kept in view" is proved red by 24 mutations (its keyboard case moved to the H1 audit below), each on its own bar one (the dock and the bar over the head, which only stand over it because the screen isolates what it holds: a two-line mutation, the head at z-index 30 and the isolation removed), and the builder's nine refusals by nine more. Not verified: a
  sheet's ground (the sheet is glass at 94%, the head its solid colour; its room is tested, 0 below the sheet's border), the foot's rule only as a table the audit gives a `tfoot`, Firefox, a real iPhone.
- 0.7.40 (Salt Desk's move): G2 a head that sorts, `<th scope="col" aria-sort="ascending|descending"><button type="button" class="amb-sort" data-amb-sort="key">Word<svg class="amb-icon amb-sort__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></button></th>`
  (an unsorted head has no `aria-sort`, never `none`). `ambient.js` on a tap, click, Enter or Space sets the head's `aria-sort` (ascending first, descending
  first with `data-amb-sort-first="descending"`, then it turns), takes it off every other head of that table, fires `amb:sort` on the table (bubbles;
  `detail.key`, `detail.order`) and says "Sorted by Name, ascending"; the app sorts the rows, Ambient moves none (the specimen's own listener in `specimen.js`
  does it for the demo). The button is the head's whole height by taking its padding, as G3's, in the head's type; no `amb-explain` on the same head. The mark is
  the existing chevron, no new glyph: ascending is the chevron turned 180deg, descending as drawn, both in the ink with the word; an unsorted head draws a pair
  (the glyph shifted down 3px and the up chevron drawn by the button's `::after`, a `clip-path` polygon over the 16px cell) in `--amb-line-field`, measured
  3.10 to 5.04:1 on base, surface, raised, well and a sheet's solid colour in every mood and mode (the new pairs in `measure()`), a pointer darkens it to ink-2,
  forced colours redraw the whole mark in CanvasText (the review's M1, the State line after the G4 one's), print draws the word and the sorted mark only. The button is an `inline-grid` (`justify-content: start`, else the auto
  track stretches and the mark flies to the far end of a 44px button). A stacked table's key row is G3's, its `:has()` now `(.amb-explain, .amb-sort)`; a key's focus
  in a wide frame calls G1's `frameClear`. The builder's 15 refusals and 36 prove cases are in `build-page.mjs` ("a head that sorts"); one head also asked
  to explain is refused once, by the sort rule (G3's rule skips a head that holds an `amb-sort`). Shoot's "a sortable head (G2)" audit is proved red by 27 mutations and each refusal by its own (`prove-rules.mjs --only sort` runs a part's cases alone, 4 s against 60 s). Haiku built a stock page from the built guide alone, first time, and its listener sorted the rows.
- 0.7.40, the review's H1 (a keyboard user's focus in a long table could end wholly under the sticky head): the control's `scroll-margin-top` (52px) clears the head only where the scroller's own `scroll-padding-top` holds the room above it (a docked screen, a pane); a plain `amb-screen` under a bar has none (the review counted 7 of the specimen's 11 shells with a bar), and a head taller than 52px (51px at 200% text, 68px on a page with no bar) outgrows the margin. The long table's `focusin` in `ambient.js` (the keyboard's focus only; a click's is left alone) asks for the scroll as before and one frame later (`headClear`) measures the head's first cell and the control: where `head.bottom + 8 - control.top` is positive it moves the nearest vertical scroller (its `scrollTop`, never `.style`; the document's where none) up by that, in whole pixels (an offset that rounds to the pixel left 7.5px in Edge). Measured with a link set wholly under the stuck head (its top 6px under the head's top), then reached by Shift+Tab in Edge and by script focus after a key in WebKit, at 390 by touch and 1180, at 100% and 200% text, in the Parts, the work screen, the report and a plain screen under a bar (the QR accounts frame): before, 24 of the 32 cases rested under 8px below the head's foot (the Parts and the plain screen 28 to 45px above it, the report at 200% 16px above, the report at 100% 7 to 8px below); after, every case 8.0 to 9.5px below it where the room is short (15 to 178px in the work screen, where the pane's padding held it already). Shoot's "0.7.40 (the review's H1)" audit replaces the long table's own keyboard loop: the 32 cases and a click's focus (a note 2px under the head, clicked, at 1180 in Edge and WebKit in the Parts and the plain screen: not `:focus-visible`, the scroller moves nothing), red by four mutations each on its own (the new scroll taken out and the 8 set to 0: 24 cases each; whole pixels taken out: 6 cases, Edge's rounding; the keyboard-only condition taken out: the 4 click cases). Not verified: a real iPhone's focus, Firefox, a long table in a sheet.
- 0.7.40, the review's M1 (the sort mark under forced colours): Chromium keeps an svg's own `color` under forced colours, and `.amb-sort__mark` sets one, so only the pair's `::after` turned CanvasText: the unsorted pair's lower half read 6.77:1 on black (3.92:1 on white), and with the shell held against the palette the sorted chevron was rgb(8,37,86) on black (1.41:1) or white on white (1.00:1). Under `@media (forced-colors: active)` `th > .amb-sort > .amb-sort__mark { color: CanvasText; }` now stands beside the `::after` rule (the button's word draws in the same colour: CanvasText and ButtonText are one colour in Playwright's emulated palette in light and in dark, so which keyword the word takes cannot be told apart here). Shoot's "0.7.40 (the review's M1)" audit reads the marks as pixels at four times in Edge at 1180, with the device light, dark, dark with the shell held light and light with the shell held dark: a sorted head's chevron whole, an unsorted pair's upper half (the `::after`, with the glyph hidden by `visibility`) and lower half (the glyph's apex rows, where nothing else is drawn) apart, each the colour of the button's word within 12 a channel and 7:1 on the ground. Before: lower halves 3.10 to 6.77:1, the held sorted chevron 1.00 and 1.41:1; after: every read 21:1. Red by four mutations each on its own (the rule taken out; narrowed to the unsorted pair; narrowed to the sorted head; the `::after` rule taken out). A first version split the box into halves by rows and stayed green with the `::after` rule gone, since the glyph's top arms (rows 5.25 to 7px) reach into the upper half: read each half where only it is drawn. Not verified: a Windows contrast theme in which ButtonText and CanvasText differ, WebKit and Firefox (no forced colours emulation of this kind), a real device.
- 0.7.40, the review's L2 (dates sort by their words, and A12 before A3): the guide's sort listener (the SortHead page in `artifact/components.mjs` and `specimen/specimen.js`) compares words with `localeCompare(y, undefined, { numeric: true })`, so `A3` stands before `A12` (it already read a cell's `<time datetime>`). The builder refuses a sortable head over a column whose cells read as a date (`DD Mon YYYY`, with `, HH:MM` for a date and a time) with no `<time datetime>` in them, once for the column at its first such cell, by a message that names the fix with that cell's own date (`<td><time datetime="2026-11-02">02 Nov 2026</time></td>`; `<th>` for a row head). Prove: the two cases that built a sortable Date column over plain dates ("a long table with a head that sorts, as it stands" and the stacking one) now put the `<time>` in the cells (`DATED()`, the mislabelled-cells case too), and seven cases are new (a plain column, a stacking one, the last line plain, a `<time>` with no `datetime`, a date and a time as words, a column of row heads as time elements and one plain): 650 in all, from 643. Each refusal is red by its mutation, six in all (the refusal never made, a `<time>` with no `datetime` let through, the time part of the date form dropped, only the first line read, a row head not read, a stacked table's column not read). Shoot's sort audit gained "words with digits in them sort as numbers" (a lot `A3` added to the stacking table and its column sorted ascending: A3, A12, B03 in that order, 1180 and 1440 in Edge), red with the numeric option taken out of `specimen.js`. Not verified: the guide's own listener text run by a model since the change (the part of CLAUDE.md section 6 that asks for a Haiku test of a guide change is owed), and a date in another form (`2026-11-02`, `2 Nov`) is not read as a date.
- 0.7.40, the review's L1 (text at 200% on a phone): (a) the guide's LongTable page now says a long table on a phone also takes `amb-table--stack` unless its columns fit at 200% text (the specimen's four-column ledger is 431 to 448px wide in a 390px screen at 200%, its Units figures cut by 74 to 121px, and the screen, `overflow-x: hidden`, scrolls nothing). (b) `lineOpen` ended with `line.scrollIntoView({ block: "nearest" })`, which also scrolls an `overflow-x: hidden` screen sideways (at 390 with 200% text: 94px for the Date head, 74 to 75 for Units, 33 for a plain table's Date head; 124 at 360) and left it there once the line shut. It now ends with `lineInto(box, line)`: in a wide table's frame (`.amb-wide`, where the sideways scroll is the point) the browser's own call, and anywhere else the nearest vertical scroller (`vScroller`, which the H1 scroll uses too) moves by its `scrollTop` alone, holding its scroll-padding at the top and the foot as the browser's call does (a line in view, or taller than the room and across it, moves nothing; one cut at the foot moves up by what is cut, never past the line's own top). Shoot's "0.7.40 (the review's L1)" audit, beside the explained head's two: at 390 and 200% in Edge and WebKit by touch, the long ledger and the same ledger as a plain table, the Date head (given the Code head's explanation) and Units, opened by a click and shut by a second: the screen's and the page's `scrollLeft` are 0 before, open and shut (before the fix 94, 74 to 75 and 33px, left there after the shut); and in a window 330px tall the Units head's line, with no room above it and too little below, opens downward and the screen scrolls up by what was out of sight (59px in Edge) so that the whole line stands clear of the scroll padding at the foot. Red by four mutations each on its own (the browser's call put back; the vertical scroll taken out; the padding at the foot not held; the scroll capped at 10px). The wide frame's branch stays held by G1's audit, re-run whole. Not verified: at 200% on that ledger the Units line is cut at the screen's right edge (the table is cut there too, and a stacked table, which the guide now asks for, has no such cut).
- 0.7.40, how it landed (30 Nov 2026): the stack built and reviewed as "0.7.39" on 0.7.38 (G4, the Desk's finding b, G2, the phone held wide, A11, rule 3, the review's H1, M1, L1, L2, L3) was cherry-picked onto main's own 0.7.39 (the bars) with no conflict but this file, its generated files rebuilt, and renumbered 0.7.40 (subjects, and the 53 lines the stack added; main's own 0.7.39 lines untouched). Prove 675 (650 and the bars' 25). **`--amb-wide-ground` is renamed `--amb-table-ground` in this version**: a consumer that set the old name sets the new one. A fresh Fable review of the landing (the diff from main, the earlier verdict and its fixes as named risks): "Ship after M1 and M2", the earlier fixes re-checked as done, the merge and the renumbering clean. M1 was this version's own raise. M2: Haiku, given only the built guide, left a four-column long ledger unstacked though its task named large text, since the rule was a clause in LongTable's markup bullet and the guide's own report ledger (four columns) did not stack; the rule is now a bullet of its own, the D3 and W3 rows name `amb-table--stack` with a long table of four columns or more, and the report's ledger stacks (G4's and H1's audits read it from 720px; the page's safe-area case moved to 1180); Haiku's re-test stacked it, first build. Its Lows: L1, a click in a text field in a long table's line ran the keyboard's scroll (a field is `:focus-visible` on a click; 6 to 7px in Edge and WebKit): a focus within 800ms of a press in its own line is left alone, an audit line red before and by two mutations; L2, the guide's sort listener read `-1.3%` as words (it stood before `-5.0%` ascending): its number test lets a % follow a figure, and the SortHead page says a sortable figure is bare with its unit in the head, an audit line red by its mutation; L3, the Desk was not read for the old ground's name (the propagate note names the rename). Still a sentence, not a refusal: that a long table of four columns stacks (the builder cannot measure 200% text; a refusal would also refuse the Parts' first ledger, kept a table to show its head at 390). The same reviewer's re-check said Ship (the poll that replaced H1's fixed 300ms read judged no weakening: it waits up to 2s for 8px clear, and a head that never clears still fails) and left two Lows for 0.7.41: N1, the work screen's own ledger (`longWork`, four columns) does not stack, against the W3 row (stack it and read the work place from 720px, or say in its text why it stays a table); N2, a document's long table is no longer audited at 390 (the Parts hold the 390 screen).
- 0.7.41, G16 a warn tone for words (Salt Desk's `.desk-warn`): `.amb-warn { color: var(--amb-warn) }` beside `amb-pos`, `amb-neg` and `amb-muted`; the words carry the care ("slow", "near the limit"), the colour agrees. Serves a tile's change (`<span class="amb-tile__delta amb-warn">`), one word in a table's cell (`<td class="amb-warn">`) and, wrapped inside the value, a settings row's value (`<span class="amb-setting__value"><span class="amb-warn">`: `.amb-setting__value` sets its own colour and a later rule of equal weight beats the class on the value itself). `warn` as text was measured on base, surface, raised and well; added to `measure()`: warn on every hover fill (a settings row that opens) and in a sheet (`written()`'s sheet list, so `settle()` holds it too; no token moved), lowest 4.63:1 (hover on a capsule glass over a mesh stop), 5.35:1 on the four grounds. The builder refuses a tile change carrying two tone classes, a tone on a change with no words, and `amb-warn` in a rates strip (as `amb-pos` and `amb-neg`): 5 more cases in `prove` (645, from 640), each of three refusals red by its own mutation. The specimen's Tiles has a fifth tile (Waiting to clear, `amb-warn`) and its Table a fourth line (Late). Shoot's "a warn tone for words" (390 and 1440, Edge, light and dark: each word is the --amb-warn its place resolves and reads 4.5:1 or more on the ground drawn under it, 6.25 light and 6.46 dark) is proved red by 12 mutations. **The review's M3 (25 Nov 2026): a tone written on the value itself is lost, so the builder refuses it.** `.amb-warn`, `.amb-pos`, `.amb-neg` and `.amb-muted` (lines 39 to 42) are one class heavy and earlier than `.amb-setting__value`'s own colour, which wins: `<span class="amb-setting__value amb-warn">` drew in the second ink with no error. The builder refuses any of the four on an `amb-setting__value` itself, naming the wrap (`<span class="amb-setting__value"><span class="amb-warn">Near the limit</span></span>`), which stands: 5 more cases in `prove` (the wrap that stands, and one refusal for each of the four classes), each of 6 mutations of `build-page.mjs` red on its own (the whole refusal, each class dropped from the list, and the refusal widened to the wrap). Not verified: WebKit, a settings value on a real row (read by injecting the span into the specimen's first value).
- 0.7.41, G17 a to-do that carries a meter (Salt Desk's At stake): rules and builder only, no CSS (`.amb-task` is a grid with a gap and `.amb-meter` a full-width block: measured in the Parts' to-do at 390 and 1180, light and dark, the meter the task's content width, 8px tall, 8px under the figures and 8px over the text). A to-do carries one `<progress class="amb-meter" max="5000" value="2670" aria-label="MYR 2,670.00 of the MYR 5,000.00 largest balance">` in the article itself, straight after its `amb-task__figures` and before its text; `max` the whole and `value` the figure in the data's own units. The builder refuses a meter on an approval, on a Done to-do, a second one, one with no figures block, one not straight after it (after the text, inside the figures), no `aria-label`, a label that does not hold the figure as the stat writes it (with two figures, any one of them; "MYR 2,670" against a stat of "MYR 2,670.00" is refused; found on number boundaries since the review's M2), a `value` above `max`, below 0 or missing, a `max` of 0 or missing: 18 more cases in `prove` (663, from 645: 3 that stand, 15 refusals), each refusal red by its own mutation (14). The guide's ToDo page gives the markup and says a stat's explanation goes in the section's note, never a `title` (guide only: the builder does not read a `title`), and that the label names the whole (guide only). The Parts' first to-do carries one; the work screen's has none. **The review's M2 (25 Nov 2026): the builder now reads the meter's numbers.** `value` must be the number of the figure the label names (MYR 2,670.00 is 2670; 86% is 86; a figure in thousands is not rescaled) and `max` the number of the whole the label names (a number of the label outside the figure it measures, since the review's R2 of 30 Nov 2026; before, outside every figure); a label that names no whole is refused, and so is a figure with no number in it. A figure is found in the label on number boundaries only (a letter or digit before it, a digit and a point or comma before it, a letter or digit after it, or a point or comma and a digit after it, all refuse: 3 is not in 13 or 30, 670.00 not in 2,670.00, 2,670 not in 2,670.50), with the space between its parts optional (`86<span class="amb-unit">%</span>` is found as 86% or 86 %: the old reading, which spoke a space before the unit, asked for 86 %). Before: value="1000" beside MYR 2,670.00, a label whose whole is MYR 9,000.00 against max="5000", a second figure of 3 with the label "Due 13 Nov, 30 days late", and 2.67 of 5 all built; the percent in a unit span was refused. After: the five are refused by name and the percent builds. 14 more cases in `prove`, 788 in all from 774 (4 that stand, 10 refusals; the meter's own are 32 from 18, and `--only meter` runs them in 4 s), each of the 12 mutations of `build-page.mjs` red on its own (value, thousands, no whole, max, a figure's own number counted as the whole twice, the two lookbehinds, the two lookaheads, the optional space, no number). A limit: any number of the label outside the measured figure may be the whole (a date's day passes as a max of 10, and so does a second figure of the same number: Days 30 and Owed MYR 30.00, "MYR 30.00 of the MYR 90.00 limit, 30 days late", value and max 30, builds); the guide's form, the figure, then "of the" and the whole, is the one the Parts show. Not verified: a meter in a to-do on WebKit, a real iPhone.
- 0.7.41, G12 a notice that carries actions (Salt Desk's Unlock and Cancel on the retained input; the moderator's answer of 24 Nov 2026: one or two small pills, an acting notice is the screen's one notice, "One notice a screen" stands): inside the notice's text span, after its sentence, `<span class="amb-notice__acts">` holding one or two `amb-pill amb-pill--sm` (the first the way forward, the second `amb-pill--quiet`), then an optional `<span class="amb-notice__status" role="status">`. CSS, tokens only: `.amb-notice > span { flex: 1 1 auto; min-width: 0 }`, `.amb-notice__acts` a wrapping flex with an 8px gap and 8px above, its pills `flex: 0 1 auto` (a pill longer than the row shrinks and wraps its own words; no `min-width` was added, a pill is 44px wide from its padding and any word of two letters), the status a block that takes no room while empty (`:not(:empty)` carries its 8px). The builder refuses a third action, two filled pills, a large pill or `amb-pill--accent`, two actions of one name, a link with no `href`, a stand-in `href` or a `target`, an action that is not a pill (a span, a bare button), actions before the sentence or words after them, words loose among them, an empty row, a second row, a pill in the notice outside the row, actions or a status outside a notice's text span, a status that is not `role="status"` or does not follow the actions: 30 more cases in `prove` (693, from 663: 7 that stand, 23 refusals), each refusal red by its own mutation (19). It does NOT count notices: "one notice a screen" is the guide's (the Notice page says an acting notice is that one), since the artifact copies the Notice part, which shows three, through the builder. Shoot's "a notice that carries actions" (the specimen's notice and four written beside it, at 320, 390 and 1180 in Edge and 390 by touch in WebKit: window, text takes the row, icon at the top, pills 8px under the sentence, never beside the icon, none past the edge, 44px each way, a hit at the middle, sharing a line or wrapping 8px under each other, a speaking status 8px under them, an empty one taking no room) is proved red by 16 mutations. Not verified: dark and forced colours (layout only, no colour is new), Firefox, a real iPhone. **The review's L4 (30 Nov 2026):** a quiet pill first and a filled one second was accepted, against the guide's "the first is the way forward": the builder refuses a filled pill after a quiet one in a notice's actions, naming the order (1 case in `prove`, red by 2 mutations: the refusal let through, and the order read the other way, which refuses the notice that stands).
- 0.7.41, G14 a line of words in a fold's head (Salt Desk's Noticed and Money folds): `<h3 class="amb-disclose__title">Noticed</h3><span class="amb-disclose__line">what the desk saw in the book</span><span class="amb-chip">4</span>` then
  the chevron, last: a fourth optional child of `summary.amb-disclose__head`, a `<span>` straight after the title, 80 letters at most, drawn while the fold is shut and open. Pure CSS, no wrapper: the head wraps
  (`flex-wrap: wrap`, `align-content: center`, a column gap only), the line is `order: 1; flex: 1 0 100%` (a row of its own under the title) in the footnote size, weight 400, `--amb-ink-2`, and the title is
  `flex: 1 1 0%`, which puts the count and the chevron at the head's end whatever the title's width (the Desk's `shell.css` line 22, a chip's `margin-inline-start: auto`, can go). **The brief said `flex: 1 1 auto` and
  it fails**: with the head free to wrap, an auto basis let a long title take a row to itself and the count and the chevron wrapped under it (the audit's long title at 320 goes red with it), so the basis is 0 and the
  title wraps inside the room the others leave. The summary's name reads title, line, count (DOM order). The builder refuses a second line, a line that is not a span straight after the title, a control or a link in it
  (the head's own control check skips the line so only the line's message fires), an empty line, one over 80 letters, one that starts with its title's words, a line outside a fold's head, and (as before) a chevron
  that is not last: 13 more cases in `prove`, 653 in all, from 640; each refusal red with its check taken out (11 mutations of `build-page.mjs`). Shoot's "a fold's line (G14)" (Parts' two folds, one open and one
  shut, each toggled and read again; 320 and 390 by touch and 1180 by mouse in Edge, 390 by touch in WebKit, light and dark where the ink is read) measures the line drawn shut and open, under the title from its left
  edge across the head, the count and the chevron on the title's row at the head's end, the head 44px or more, the line 13px and 4.5:1, the words' order, and at 320 a three-digit count with a long title and a
  long line wrapping without pushing the chevron off or widening the page, and a fold with its line taken away drawing as before; proved red by 9 mutations (the wrap, the order, the line's row, the title's
  growth, the title's auto basis, 11px, a pale ink, hidden while shut, the count before the line in the markup). Measured (specimen, Edge): a head with a line is 46px (title 24 + line 22), the line 254px wide at
  320 and 834px at 1180, the count 29px beside a 20px chevron 12px apart. Not verified: Firefox, a real iPhone, a line of 80 letters wrapping to two rows under a sheet's glass.
- 0.7.41, G15 a second line under a row's value (Salt Desk's observation rows: how sure the figure is): `<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub">measured</span></span>`, a `<span>` as the value's
  last child, on a row that opens or a plain row. `.amb-setting__sub` is `display: block`, the footnote size, `line-height: 1.35`, weight 500, `--amb-ink-2`; a value that holds one
  (`.amb-setting__value:has(> .amb-setting__sub)`) is `flex: none; max-width: none; white-space: nowrap`, so the figure is never split mid-figure (`overflow-wrap: anywhere` on the value could break "MYR 1,200") and the name gives
  way; under the existing 20rem container query the row is a grid (`minmax(0, 1fr) auto`, no gap) and the value stands under its name, left aligned, with the chevron or arrow in the second column spanning both lines (the
  review's M1: a row that opens never wraps, so a wrap would not stack it; there the value is `white-space: normal`, so a figure wider than the row, at 200% text, wraps at its spaces instead of running out). **`max-width: none` is an addition to the brief's rule**: the value's `max-width: 55%` still
  clamped a `flex: none` value above 320px and a figure of 24 characters ran out of its own box at 390 (under 20rem the query already sets none). The word's meaning is said in the row's answer, never a `title`. The
  specimen's Watching group (a figure and a word on a row open and a row shut, the answer saying what the word means) stands under Questions that open (`more()` takes a class for its stage now). The builder refuses a
  sub line outside a value or on a row with no value, a value that holds only the sub, a sub line that is not a span, not the last child, two, over three words, holding a figure, with a `title` or a control (a link or a
  button) in it, or empty: 14 more cases in `prove`, 667 in all, from 653; each refusal red with its check taken out (12 mutations of `build-page.mjs`). Shoot's "a row's second line (G15)" (320 and 390 by touch and
  1180 by mouse in Edge, 390 by touch in WebKit, light and dark) measures the value's computed flex and white-space, the figure on one line (a range over its text), the word under it as a block at 13px with
  weight 500, a line of 1.35 and 4.5:1, the name clear of the value and the value of the chevron, the row 56px, a 24-character figure whole at 320 and 390, and at 320 a plain row given the word standing under its name
  left aligned; proved red by 10 mutations (shrink, wrap, the 55% share, block, 11px, weight, line height, a pale ink, the 20rem wrap, the 20rem alignment). Measured (specimen, Edge): "MYR 1,200" with "measured"
  is 68px wide and 37px tall (19.5 + 17.55) in a 56px row at 390 and 1180 (the name 178px at 390); at 320 it stands under its name, a row of 82px (a one-line name) or 103px (two lines).
  **The review's M1 (25 Nov 2026): a value with a sub line pushed its whole group past its place.** `.amb-settings` is `grid-template-columns: minmax(0, 1fr)` (an auto column took the list's least width, which a row that cannot narrow made wider than the group), and the
  stack above holds the row inside the list. Before: at 320 and 200% text the list ran to 378.6px against its group's 287 and the window's 320 (91.6px past the group; 290.7px with 24 characters), at 360 and 200% 51.6px past, at 360 and 100% with 24 characters 17.3px past, and
  Haiku's screen at 360 and 200% with MYR 12,670.00 scrolled 10px sideways in Edge and WebKit; after: 0px at every one of them, the list at its group's edge (Haiku's page rebuilt at 360 and 390, 100% and 200%, Edge and WebKit). Shoot's audit gained, at 320 and 360, 100% and 200% text,
  Edge and WebKit, three figures (MYR 1,200, MYR 12,670.00 and 24 characters; not 24 at 360 and 100%, where a row beside its name holds 16 at most and the name's own longest word would run into the figure) on the Watching group and on a group of plain rows (a button with an arrow and a
  plain row, each given a word): nothing spills out of the group, the list or a row, the value and the arrow are inside the row, the name's words inside its box, the value whole in its own box, the value right under its name and left aligned under 20rem (beside it above), the arrow at
  the row's end, centred on both lines and 12px clear of the words; and a name of one long word leaves the list inside its group. Proved red by 9 mutations (the column left auto goes red only by the long-word case: the stack alone keeps every figure inside its group).
  Not verified: Firefox, a 24-character figure at 360 and 100%, a real iPhone, white-space: nowrap alone (with flex: none no value can be narrower than its words, so its mutation is caught by the computed style, not by a layout).
- 0.7.41, G13 a row whose answer holds a list and pills (Salt Desk's observation rows; the moderator's answer of 24 Nov 2026: one or two sentences of 280 letters, one list of six items at most, three small quiet pills at most,
  `amb-settings--wide` allowed): a row's answer may be one `<div class="amb-disclose__body">` (the fold's own body) of, in order, one or two `p.amb-disclose__text`, at most one `<div class="amb-prose"><ul>`, then one to three
  `amb-pill amb-pill--sm amb-pill--quiet` (an `a` with an `href`, or a `button`). CSS: `.amb-disclose:not(.amb-disclose--fold) > .amb-disclose__body` is a wrapping flex row (8px apart each way) with `padding: 0 var(--amb-space-6) var(--amb-space-3) 0` (the plain answer's room: none over its words, 24px at their end, 12px under
  the last line; the review's L2 took the fold's 8px off the top, the 24px at the end was missing and the pills stacked one to a line), its words and list `flex: 1 0 100%` (a line each) and its pills sharing a line where they fit; its `> .amb-prose` stands the whole row, with prose's measure (60ch; it took the place's `--amb-measure` until the review's L1) on its `ul`, no side padding, the answer's size (15px), a line of 1.45 and `--amb-ink-2` (the Desk's `today.css`
  rule moved in, **scoped to a row's body, not the fold's**, so a fold's body that holds prose is not changed), and `.amb-settings--wide { max-width: min(var(--amb-measure), 720px); }` (the measure whole until the review's L1), after `.amb-settings`, which is 36rem. **`--amb-measure`
  is the measure of the place, not a number**: 720px by default, 440px in `amb-wrap--narrow`, 1080px in `amb-wrap--wide` (the specimen's Parts); the wide group stops at 720px everywhere but a narrow wrap, so it is 720px at 1180 and 1440 and 324px at 390, and the
  plain group beside it stays at 576px. The builder accepts the body and refuses a heading, a table, a field (input, select, textarea), a control in the words, a child that is none of words, list or pill, a body with no
  words, a pill before the words or the list, words after the list, more than two paragraphs or 280 letters in all, a second list, a list that is not `<div class="amb-prose"><ul>` of items with words (an `ol`, a bare `ul`,
  an empty item), a list inside a list, a list over six items, a fourth pill, a pill that is not exactly small and quiet, a pill that is not a link with an href or a button, a body of words alone (it is the paragraphs
  themselves, one way to write it), and `amb-settings--wide` with no `amb-settings`: 31 more cases in `prove`, 698 in all, from 667; each refusal red with its check taken out (24 mutations of `build-page.mjs`). Shoot's
  "a row whose answer holds a list and pills (G13)" (the Watching group: a row open on two paragraphs, a list and two pills, a row shut on a paragraph, a list and a pill; 320 and 390 by touch and 1180 by mouse in Edge, 390 by
  touch in WebKit, light and dark) measures a tap shutting and opening a row and the second row shutting the first (one name), every answer's box inside the group's, the order, the list's size, line, ink, padding and
  measure, every pill 44px tall at the answer's start as wide as its words, the body's foot 12px, and the group's max-width 720px at most (the place's measure where less) and as wide as the place allows; proved red by 10 mutations of the
  CSS and 3 of the markup (the first row shut, the second row under another name, the group without its class). Measured (specimen, Edge): the pills 119px and 123px by 44px at every width, the list 49px tall (two items at
  15px), the body foot 12px. **The review's L1 (25 Nov 2026): the wide group is capped at 720px, whatever the place's measure.** At 1440 the specimen's Watching group, in the Parts' wide wrap (1080px), ran 1014px, about 720px of empty row between a name and its
  figure, with the answer's paragraphs and list 980px (the place's measure, not prose's 60ch); now the group is `min(var(--amb-measure), 720px)`, and the list `max-width: 60ch` (485px at 15px). Measured (Edge): 1440 and 1920 the group 720px (was 1014), the paragraphs 686px (980), the list 485px (980), the name's start to the
  figure's 586px (880); 1180 the group 720px (834), the list 485px (800); 390 as before, 324px, the list 290px. Shoot's G13 audit gained 1440, the cap read as a rendered width (the group is as wide as the least of the place, the measure and 720px, never over 720px, and its max-width is the computed `min`), a
  place whose measure is set to 440px by the audit (the cap is the least of the two: 440px, and 440px wide from 1180), and the list's max-width read against a probe of 60ch inside the list (so the font's own `ch` is measured) with the list narrower than the paragraphs where they are wider than 60ch; proved
  red by 6 mutations (the place's measure whole, a 900px cap, a flat 720px that ignores a narrow wrap, the list at the place's measure, no cap on the list, prose's own padding in its measure). The guide's Settings and Disclose pages say the cap. Not verified: a place wider than its measure in the specimen's own
  markup (the narrow wrap is tried by setting the property on the group's parent), Firefox, a real iPhone.
  **The review's L2 (25 Nov 2026): a body answer lines up with a plain one, and its pills wrap.** The row's body was the fold's (`padding-top: 8px`, no right padding, a grid), so beside a plain answer in the Help group its words started 8px lower and ran 24px further right, under the chevron, and its pills stacked
  one to a line even with 900px free. Measured (Edge, the words' top under the question, the words' end short of the row's end, plain answer against body answer): before 0 and 24px against 8 and 0px at 320, 390, 1180 and 1440; after 0 and 24px against 0 and 24px at every width. The pills: before one to a line at every
  width (1180: 124.3 and 176.3px from the body's top); after side by side 8px apart from 390px (119.1 and 123px wide, 250px in a room of 266), wrapped 8px under at 320 (a room of 198). The list's 60ch cap moved from the prose box to its `ul`, which the flex row needs: a box capped at 60ch leaves room on its line for a pill beside it (the
  line is broken on each item's clamped size). Shoot's G13 audit re-aimed its stacking check (the pills are a wrapping row, 8px apart, side by side where they fit and under at the start where not, two sharing a line from 390px) and gained: the body's padding (0 over, 24px at the end, 12px under), the words straight under the question as the Help group's plain answer's are, and their end 24px short of the row's end as its are; proved red by
  10 mutations (room over the words again, none at the end, none under, no wrap, a grid again, words and list not a line each, no gap, the list's box capped, the `ul` uncapped, the `ul` at the place's measure). Not verified: Firefox, a real iPhone, three pills wrapping to a second line in a place narrower than 250px.
- 0.7.41 (builder only), G18 a place head over a split of panes: `<header class="amb-hero ...">`, `<div class="amb-head">`, `<p class="amb-lead">`, then `<div class="amb-split amb-split--panes">`, as the
  screen's own or in a place of a screen of places (three deep, and before a place's child places). Between the hero and the split a place may carry, in this order and each at
  most once, the head, the lead, then what `overPanes` allows (a row of filters or a notice); a lead alone is accepted, a head alone too. `panesChain` calls `headFault`, which names
  the fix and is `HEAD_FIX` in `build-page.mjs`: two heads, two leads, a lead before the head, a head or lead after filters, a notice or any other block, and a head or lead with no hero
  before it (a hero among the earlier siblings, or the hero of the screen of places above the place: `heroAbove`). Refused as before: a head or lead in the screen of places
  outside a place ("only places"), under the panes ("after the hero and last"), and what the head's own parts already refuse (a status end with loose words). The split's generic
  refusal now names the head and lead. No CSS: the specimen already draws hero, head, lead, split (the head is 0px tall from 960px with no segment, as PlaceHead says, the
  status being in the bar). Prove 640 to 659 cases (19 new: 8 accepted, 10 refused by name, 1 for the status end); each branch of `headFault`, the allowance in `panesChain` and the
  `bad(sp, chain)` line proved red by its own mutation (7). The `no hero` cases also raise the page's own "0 h1 headings", which is collateral. Rendered in Edge, probe at 390 and
  1180: head and lead above the panes, panes fill what is left (1180: split top 128, bottom 702 as without the head, 574 against 625 high; the dock's room under it is the probe's
  own). Not verified: WebKit, a head holding a segment over panes at 1180 (the specimen's Working shell part draws it), the Desk's own page.
  **The review's L3 (30 Nov 2026): a head over panes belongs in a working shell.** The guide's W2 skeleton builds `amb-shell--rail` with no
  `amb-shell--work`; there, from 960 to 1440, the head keeps a 52px status row and the head and the lead stand 16px in from the panes' edge (their
  text from 296px, the first pane's card at 280; measured on the work screen with a head and lead put over its panes, Edge, 820 tall). With
  `amb-shell--work` the status is lifted into the bar's row (the head 0px tall) and both stand at 280. W2's step 3 now says so in one sentence, and
  that the lead is never inside the head. Chosen over widening 0.7.22's edge rule to every rail shell with an app bar: that rule and the lifted
  status are both the working shell's (the owner's answers for Salt Admin on a laptop), and widening it would move the stacks of every rail
  screen, the specimen's own page among them. Still a sentence, not a refusal: a head in a plain rail shell is drawn as designed (its status in a
  row of its own), only 16px off the panes' edge. The builder now refuses a lead inside the head, by name (1 case in `prove`, red by 2 mutations:
  the refusal let through, and any lead refused).
- 0.7.41, the Lows N1 and N2 the 0.7.40 re-check left: (N1) the work screen's own long ledger (`longWork`, four columns) now takes
  `amb-table--stack` with its data-labels, as the guide's W3 row asks (its stack answers to the shell, `@container amb`, so it is a table from
  720px: in the work screen at 1180 a pane's table whose head sticks, as before). (N2) a document's long table is audited at 390 again: G4's and
  H1's audits read the work screen's and the report's ledgers as they stand from 720px, and at 390 take `amb-table--stack` off them page-side, so
  each is read as a long table that fits a phone would stand (G4: heads at 52px under the bar in the work screen, 0 on the report's page; H1: the
  link 8.2 to 15.3px clear), and G4's stacked block reads both stacked at 390 (each lays out as without `amb-table--long`). The sheet's copy and
  the screen with no hero take the class off their copy of the work ledger. Proved red, each on its own: the stack reset widened to every long
  table under 720px (three cases named: the report's and the work screen's 390 cases and the screen with no hero), the reset's `top: auto` dropped
  (the work screen's stacked ledger moves), its `background: none` dropped (the report's stacked head draws a ground), and headClear's 8px set to
  0 (the report's 390 keyboard case, 0.2px). The work screen's 390 keyboard case stays green with the script's scroll alone taken out (the docked
  screen's scroll padding and the control's margin hold the link): red with both the margin and the script's scroll taken out (-36.7 to -42.7px).
- 0.7.41, the landing's review (a fresh Fable, 30 Nov 2026, git objects only): "Ship after R1, R2 and R3", the earlier M1 to L4 re-checked as done, the
  renumbering and the landing clean, N1 and N2 fair. (R1) main moved to `df1ca50` (a gap recorded in this file) under the stack: the branch was replayed
  onto it (`git replay --onto`, no conflict, only this file moved), and the version is raised in the version commit. (R2) M2's reading took every found
  figure out of the label before it read the whole, so a meter whose whole is the to-do's other figure (Owed MYR 2,670.00 and Limit MYR 5,000.00, "MYR
  2,670.00 of the MYR 5,000.00 limit") or a to-do at its whole ("MYR 5,000.00 of the MYR 5,000.00 largest balance") was refused "names no whole": only
  the figure the meter measures (the one whose number is `value`) is taken out, once. 2 cases that stand, red by 3 mutations (every figure taken out,
  the measured one at every place, none). (R3) M3's fault on this version's two new lines: `.amb-setting__sub` and `.amb-disclose__line` set their colour
  after the tones at equal weight, so `amb-setting__sub amb-warn` drew in the second ink with no error. The builder refuses any of the four tones on a sub
  line or a fold's line, or inside one (both are words in the second ink, never coloured; a value takes its tone wrapped inside it, a fold its count's
  chip): 6 cases (one that stands, a warn count), red by 5 mutations. (R4, Low) W2 step 1 names the working shell beside the plain rail shell's string,
  since a small model copies step 1. (R5, Low) a value with a sub line never shrinks, so at 360px a figure over 16 characters ran its name into it: the
  builder refuses one (its parts read with their spaces, a unit span too) and the Settings page says 16 at most: 3 cases, red by 3 mutations.
  Mutations were run on a copy of the tree in scratch, never on the builder other sessions use. The same reviewer's re-check: "Ship" (each of R1 to R5
  done; two optional nits left for 0.7.42: R5 counts a space before a unit span written tight after its number, `86<span class="amb-unit">%</span>`,
  which M2 already drops; and a style nit). Haiku, given only the built guide, built the W2 task (two places, a head and a lead over each split, an
  acting notice) first time, twice: before R4 and after it, both times in `amb-shell--work`. Unclear to it, both times (the builder took its choice):
  which title a hidden place carries (PlaceHead says each place opens with its own title hero; W2 gives the screen one hero), and nothing says whether a
  work screen's tiles carry a basis. A second, fresh Fable re-check of the committed fixes (the main folder's lane, git objects only): "Ship", no High or
  Medium, R1's replay the same 2,750 lines bar the index line; its Lows 1 to 3 became 3 prove cases (a tone wrapped inside a value beside its sub line
  builds; a meter on the second of two figures whose whole is the first builds; `amb-pos` on a sub line is refused), each red by its own mutation (the
  sub line's tone read over the whole value; the first figure found taken out, not the measured one; `amb-pos` left out of the tones); its Low 4 is a
  residual recorded on G17's line (a second figure of the measured figure's number passes as the whole); its Low 5 is this line and G17's corrected.
- 0.7.42, G19 subtotal and group rows in a figures table (Salt Desk's profit and loss statement; the Desk's `money.css` 25 to 27 moved in): a figures table
  carries its blocks as one `<tbody>` each; a block may open with `<tr class="amb-table__group"><th scope="rowgroup" colspan="N">Cash against it</th></tr>`
  and end with `<tr class="amb-table__subtotal"><th scope="row">Gross margin</th><td class="is-num">...</td>...</tr>`; the one total stays the one `<tr>` in
  `<tfoot>`. CSS, tokens only: a subtotal's cells carry a 2px rule in `--amb-line-field` and weight 700, and the row above gives up its own rule
  (`tr:has(+ .amb-table__subtotal)`), so one rule is drawn whatever the table's borders (collapsed, separate, stacked); a group's head is the caption's size,
  600, .05em, upper case, `--amb-ink-2`, 16px above it and no rule under it; stacked, the subtotal's rule stands on its row (its cells draw none) and the
  group row has no padding of its own (a heading line, no label); print keeps a group row with the line after it (`break-after: avoid`). The builder
  (`build-page.mjs`, after the tables) refuses a group row that is not first in its body, that holds a `td` or is not one `th`, whose `scope` is not
  `rowgroup`, that has no name or `is-num`, whose `colspan` is not the table's column count (read from the head's first row); a subtotal that is the first
  row of its body, two in a row, one that does not open with `<th scope="row">` and its name; either outside a figures table, on what is no `tr`, in a
  `thead` or `tfoot`, or both at once. A subtotal straight after a group row is accepted (the Desk's Closing inventory is exactly that). The unit rule,
  "a cell of figures holds the number alone" and a stack's `data-label` still apply to a subtotal's cells; "work the totals out" is the guide's alone (a
  subtotal is not always a sum: the Desk's is revenue less cash and goods in kind). The specimen's Financial table gains a second stage, a statement of two
  bodies (three subtotals, one group row, figures worked out in the generator so they add up). Prove: 31 new cases (3 stand, 28 refused by name; 773 to 804 on the branch's own base), each
  refusal red with its check taken out (20 mutations of `build-page.mjs`). Shoot's "subtotal and group rows (G19)" (390 stacked by touch in Edge and WebKit,
  1180 and 1440 in Edge, light and dark; the rule read as pixels, decoded in the audit) is proved red by 17 mutations of `ambient.css` and 1 of the
  specimen's markup, each on its own. Not verified: a printed page (only the computed `break-after`), forced colours, a table with separate borders
  and a subtotal (`amb-table--long` with figures: the `:has()` rule is shared, not shot), Firefox, a real iPhone.
- 0.7.42, G22 a gap between a figure and the words after it, in every table (his answer, "Every table", 24 Nov 2026; Salt Desk's cash lines, `money.css` 35):
  one rule, `.amb-table :is(th, td).is-num + :is(th, td):not(.is-num) { padding-left: var(--amb-space-4) }`, so a cell of words that follows a cell of
  figures starts 16px from the figure's right edge, in the head and in every line (a figure's own padding-right stays 0); where a table stacks (its own
  719px query) the same selector resets it to 0, the cells being lines with their labels. Weight (0,3,2), so the stack's reset sits in the stack block after
  it at the same weight. No builder rule (the guide's Table and FiguresTable pages say it). Read against every older table: the 156 tables of the nine
  specimen pages (390, 1180, 1440, light, every `details` opened; each cell's box and its text range's box, diffed before and after) moved by nothing. The
  only cell of words after a figure in them is the wide board's empty foot cell, which already had 16px; the compare table has no figure-then-words row (its
  guide rule drops `is-num` from a line of words), a chart's figures tables, a slide's and a paper's hold figures only. A compare row that mixed them would
  take 16px, not its own 12px: the guide forbids the mix, so no rule was added. The probe is sensitive (a deliberate 5px on the figure's padding moved 108
  of the 159 tables by up to 30px). The specimen's Financial table gains a third stage, Cash lines (Line, `Amount, MYR '000`, What it is, with its net in
  `tfoot`): 1180 and 1440 give exactly 16.00px from the figure's text range to the words' in the head and in the four lines. Shoot's "a gap between a figure and the words
  after it (G22)" measures by text ranges (cash lines and a plain table the audit puts beside them, five columns that never stack, at 1180, 1440, 390 in
  Edge and 390 in WebKit, and the compare and wide tables keep 12px and 16px), proved red by 8 mutations of `ambient.css`, each on its own. No prove
  case (no builder change). The gap is per row (the 0.7.42 review's L4, recorded): a line whose figure cell is words (the guide drops `is-num` from it) gives
  the next cell no gap, so on that line the words column starts 16px nearer the figures; no specimen table has such a line (7 pairs, all uniform). Not verified: a head that explains itself in a stacked table (its key sets padding 0, and the stack's reset gives 0 as well: read, not
  shot), print, Firefox, a real iPhone; Salt Admin's and the Counter's tables are for the directing session's re-shoot.
- 0.7.42, G21 a row of fields with one action (Salt Desk's planner; the moderator's answer of 24 Nov 2026: a part of its own beside Fields and FilterRow, two to four fields and at most one quiet Reset, last):
  `<div class="amb-fields" role="group" aria-label="Plan the month">` holding two to four `<div class="amb-field">` (a `<label class="amb-field__label" for="id">` and one control: an `amb-input`, an
  `amb-stepper` or a select; a wrapping `<label class="amb-field">` stands too), then at most one `<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act" aria-disabled="true">Reset</button>`.
  CSS (tokens only, 3 rules): `display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: var(--amb-space-3); align-items: end`, and the action `justify-self: start`.
  The `min()` is mine: without it a row narrower than 12rem overflows (red at 150px). Auto-fit gives the one column by itself: two tracks need 396px (24.75rem), so a row under 396px is one column, which
  also covers "under 20rem". The brief's `min-width: 0` on the row stays but is not proved: taking it away (and an item reset I tried, dropped) changed nothing in Edge or WebKit, in a grid or a flex parent,
  at 300, 200 and 130px. The guide has a page of its own, `FieldsRow` (group Work, so its markup goes through the builder: 78 blocks), because the table of jobs reads "Fields" as one field; the Parts show
  "Row of fields" (two steppers, a figure field, Reset). The builder refuses a row with no group role or name or that is not a div, a heading, another part or loose words in it, one or five fields, a
  field with no label, an empty one, or one not tied to its control (`for` and `id`), a field holding no control or two, a hint, an error or a slider in a field (my decision: they would lift that
  control off its neighbours' line, so the audit's "bottoms within 1px" would not hold), two actions, an action before a field, an action that is not `<button type="button">` with
  `amb-pill amb-fields__act`, one that is filled, large, accent, danger or block, and `amb-fields__act` outside a row. Prove: 42 new cases (4 stand, 38 refused by name; 773 to 815 on the branch's own base); each refusal
  red with its check taken out (34 mutations; two conditions that proved redundant were rewritten or dropped first: a label's tag, a link's tag). Shoot's audit "a row of fields with one action (G21)"
  (320 and 390 by touch, 1180 and 1440 by mouse in Edge, 390 by touch in WebKit, then the row held to 150, 240, 319, 395, 396, 599, 600, 803, 804 and 1100px in Edge at 1440 and WebKit at 390, each with
  and without a long third label) is proved red by 11 mutations. Measured (Edge, WebKit alike): the row of 4 items makes 1 column at 150 to 395px, 2 at 396, 3 at 600, 4 at 804; tracks equal, gaps 12px
  both ways; a field is its track's width; the Reset 70.7px wide at its cell's start (the row's start alone on a line, or the end of the last line); controls of a shared line end within 1px (0.00)
  with a label that wraps onto a second line (36.4px against 18.2px), that field lifting 18.2px; every control 44px or more (pill 44, input 48, circles 48 = `--amb-pill-h`, kept at every width). Below 164px a stepper's
  figure is squeezed under 44px wide (the audit only counts controls there). Not verified: Firefox, a real iPhone. G20's `amb-stepper__head` inside the row is held since 0.7.43 (G21's audit
  reads its output after a Reset, green on 01 Dec 2026), and Haiku built such a row from the guide first time (0.7.42's M2 and 0.7.43's test).
- 0.7.42, how it landed and its review's fixes (30 Nov 2026): `parts/v0741` (G19, G22, G21, the FiguresTable wording) was built and reviewed as "0.7.41"
  on the stack that became 0.7.41, then picked onto main's 0.7.41 (`70bd36c`; one conflict, `prove-rules.mjs`, both sides added lines and both were kept) and
  its own 18 lines renumbered 0.7.42. Its review (a fresh Opus at max standing in for Fable, 25 Nov 2026, on the frozen `692c3f6`): "Ship after M1". (M1) G21's
  Reset drawn on the Desk's first change re-flowed the row (the auto-fit grid gains an item), so a second tap landed in another field: the Reset stands from the
  first draw with `aria-disabled="true"`, dimmed by the pill's own rule, while every figure is where the row began, and the app sets `"false"` once one differs.
  The builder refuses a Reset that is `hidden`, has no `aria-disabled` or another word in it (one that stands live, three refused); shoot's G21 audit reads, at
  its five places, the Reset drawn from the first draw, dimmed, whole once live, and the row and every field unmoved as it goes live and back (to 0.5px). (L4)
  the builder refuses a subtotal with a cell too few or too many (colspans counted against the head's first row) and a field of a row in its error state
  (`is-error` with no sentence: colour alone); three refusals. (0.7.41's re-check's nit) a figure with a sub line is read from the source with its tags taken
  out, so `86<span class="amb-unit">%</span>` counts no space (one case that stands). The is-error refusal went into M1's commit by a hunk split; its case is
  in L4's. Left, recorded and not fixed: L1 a subtotal straight under its group row, stacked, stands 2.8px off; L2 two of G19's rules are proved by a computed
  value only, not as pixels; L3 a group row in G1's wide frame (its `th` spans the pinned column) is not audited; L5 is the Desk's (drop `money.css` 35 when it
  adopts G19). G22 moves columns on Salt Admin's and the Counter's tables (measured on copies of their markup, `parts-n\g22moves\moves.txt`); the real apps were
  not drawn, on the moderator's conditions, pending the owner's answer.
- 0.7.42, Fable's review of the landing (fresh, high, git objects only, 30 Nov 2026, on `681c078`): "Ship after M1 and M2"; the pick checked line for line
  against its four source commits, the renumbering and the nit clean, the earlier M1 sound (a `button` with `aria-disabled="true"` stays in the tab order and is
  said to be unavailable). (M1) a natively `disabled` Reset built: the builder refuses it, as the filter row's Clear, and reads `hidden` by `rowHas()` (single-quoted
  values taken out too); 5 cases (hidden in single quotes, disabled with and without `aria-disabled` refused; a label naming both words, in double and in single
  quotes, stands), red by their mutations (M1c, M1e, M1f); the FieldsRow page says never `disabled`. (M2) Haiku, given only the built guide (at `729eb2c`), built a planning page with a row of two steppers, a figure field and a
  select first time, its Reset `aria-disabled="true"` from the first draw and last, never `disabled`; its page rendered on the merged tree (01 Dec 2026, Edge, 390
  and 1180): one row of four fields, the Reset drawn and dimmed to .45, no control under 44px, nothing sideways, no console error. Unclear to it: a choice of three in a row (a field holds
  one control and a Choice cannot stand in the row, so it took a select against the W3 table's "six or more": a sentence owed on FieldsRow), prose in a work
  screen's stack (`amb-prose`), whether a record needs a foot, and that a document's table does not list FieldsRow. (L1) the
  row's fix strings print the Reset with `aria-disabled="true"`. (L2) the specimen's Reset wakes: `specimen.js` sets its `aria-disabled` from whether a figure differs
  from where the row began, and a live Reset puts each back (its toast "Put back where the row began"); shoot's G21 block presses the first stepper's up, then the
  live Reset, red by S4 (the listener never wakes it) and S5 (it puts nothing back), with S1 to S3 as before. Recorded, not fixed: (L3) a dimmed pill's focus ring
  is dimmed with it: `--amb-accent` at .45 reads 2.04 to 2.65:1 on base, surface and well in every mood and mode (whole, 5.58 to 7.61:1), worked out from the
  tokens, not shot; the filter row's Clear has had it since 0.7.37; a fix (the ring drawn whole on focus, or a dim that leaves the outline whole) is a later
  version's. (L4) G22's gap is per row (on G22's line). (L5) L4's cell count reads no `rowspan` in the lines, so a line under a cell that spans down into it is
  wrongly refused. (L6) these records: the counts on G19's and G21's lines were their branch's own base; at `681c078` prove held 922 cases (0.7.41's 841, and 31
  G19, 42 G21, 4 M1, 3 L4, 1 nit); one of two cases named "a row with words loose in it" is now "a row of fields with words loose in it". What a render of Salt
  Admin and the Counter checks for G22 before it lands: every figure-then-words pair at 390, 1180 and 1440 (16px, head and lines); a table that does not stack at
  390 (16px wider a pair under `overflow-x: hidden`: nothing cut, no cell wrapping a line more); lines with words in a figures column (L4); the apps' own CSS (a
  gap already added, a table stacked by the app's own query); a last cell holding a button or chip after a figure; the Counter's printed statements; suite checks
  pinned to column positions.
- 0.7.42, how it landed over 0.7.45 and 0.7.46 (01 Dec 2026): main went to 0.7.46 (`55b86a3`, another lane) while this stack waited, so its four picked
  subjects were reworded 0.7.41 to 0.7.42 and `origin/main` merged in once (`33a3eb8`): three conflicts (this file, `prove-rules.mjs`, `shoot.mjs`), where each
  side had only added whole blocks; all kept, ours first. On the merged tree: build, check 256 checks on 98 files (49 walked twice: the 0.7.46 lane's worktree
  under `.claude\worktrees` is walked too, as at 0.7.41), prove 972 cases (126 pages that stand, 846 faults), shoot 105 audits and 113 shots. The first shoot
  had one red, G19's own check: it read its strip from 8px above the group row's foot at x=2, which in WebKit at 390 fell on the heading's capital C, and took
  the ground for a translucent line from x=0, also on the C, so a rule under a stacked group row went unseen. It now reads the ground and its three places past
  the heading's words; on a scratch copy the stacked group row's `border-bottom: 0` taken out is red (green before) and a 1px shadow under the heading red.
  Salt Admin and the Counter drawn locally (his "Yes, draw them", 30 Nov 2026): Salt's `origin/master` `3d4e636c` exported to scratch, Ambient pulled as a
  preview from 0.7.46 and from this tree, Edge at 390 by touch, 1180, 1440 and 1920 (Admin by its jsdom harness with invented stock, ledger and associates;
  the Counter from CZ4-MK's live statement, signed in with fixtures; 65 pages, 45 tables). Nothing wraps a line more, no page gains a sideways scroll, nothing
  changes how it stacks. G22 moves: Admin's Associates (a 20px gap the app already set before Reward becomes 16px from 1180; stacked at 390, the Reward line
  that stood 20px in lines up with the other lines at 0); Admin's Stock by book (Of shelf and Next lot 16px from their figures, were 12, the table 8px wider; it
  already ran 275px past its column at 1180 and 183px at 1440 and 1920 before 0.7.42, 283 and 191 after: Admin's own layout, not this version's); Admin's
  ledger (Handed over 16px after Owed, its neighbours up to 4px); the Counter's statement Refunds (Status 16px after Amount from 1180, Amount up to 16px left,
  the printed statement the same; in print at 1180 it already scrolled 18px sideways before). The Counter at 390: nothing moves. Not drawn: WebKit or
  Firefox for the apps, Admin's own script (a static snapshot), Admin's price table (no words after a figure).
- 0.7.43, G20 a stepper that says its figure with its unit, signed (Salt Desk's planner, Demand in tens and Buying cost in fives, minus 50 to 50; the moderator's answer of 24 Nov 2026: the stepper gains the
  slider's unit and signed word, `data-amb-unit`, "+10%"; the Desk keeps its steppers): `<div class="amb-field"><div class="amb-stepper__head"><label class="amb-field__label" for="plan-dem">Demand</label>
  <output class="amb-stepper__value" for="plan-dem">+10%</output></div>`, then the `amb-stepper` row as before, its input `... min="-50" max="50" step="10" value="10" data-amb-unit="%" aria-valuetext="+10%"`; the
  label drops ", %". CSS: the head and the value take the slider's rules (selectors added to `.amb-slider__head` and `.amb-slider__value`: flex, baseline, space-between, title2 bold tabular) and add
  `flex-wrap: wrap; row-gap: 0; max-width: 22rem; min-width: 0` (the head is the stepper row's width, so the word ends where the right-hand circle ends) and `margin-inline-start: auto` on the value (it
  ends the head beside the label and under it, close, where the two do not fit). ambient.js: `slid(f)` now runs for a stepper's field (`unitful()`): on `input`, on `change` (a new document listener), in
  `stepBy` before its events fire (so a step says it where an app stops the field's events, and an app's own `change` handler sees the new word) and once on load for each stepper. A field with no
  `data-amb-unit` is left as it was; an empty field says nothing (no output text, no `aria-valuetext`); `say()` after a step now says the `aria-valuetext` ("+20%"), not the bare "20". My decisions the brief
  did not make: in a stepper a unit that is a word stands a space after the figure ("+10 bags"; `%` closes up; a currency code is no unit since the review's M2, below), the slider's figure-then-unit with no space left as it was (the audit
  holds "+55kg"); the builder also needs `aria-valuetext` equal to the output (the slider's rule), a head only with `data-amb-unit` on the field and the field only with a head, the head first in its field
  holding its label and its output and nothing else, the label and the output tied to the field's id. Builder refuses: `data-amb-unit` with no output in the head, an output whose `for` is not the field's
  id, an output that disagrees with the figure as the script writes it (sign only where `min` is below nought, the true minus, no sign at nought, the comma in the thousands), a unit that is not `%` or one word (three capitals by name: money keeps its code in the label), an
  output (or head) outside a stepper's head (field), an output that is not an `<output>`, an `aria-valuetext` that is not the output's word, a head that is not first or holds anything else or a label
  that is a span, has lost its class, is empty or names another field. The stepper's three-children rule stands (the head is outside the row). Prove: 41 cases of its own after the review (5 stand, 36 refused by name;
  inside G21's `amb-fields` row a head-bearing stepper builds: the row's own case is now the standing one), each refusal red with its check taken out (23 mutations of `build-page.mjs`, run 01 Dec 2026, all
  red; one condition that proved redundant, `inHead[1] !== out`, dropped first). Shoot's audit "a stepper that says its figure with its unit (G20)" (390 by touch in Edge and WebKit, 1180 by mouse in Edge; the Parts' Demand and the row's two;
  then the head held to 164, 192 and 320px in Edge at 1440, with a long label and a long figure; then a copy of the page served with the word taken out of the markup) is proved red by 25 mutations, run 01 Dec
  2026 (19 of ambient.js and 6 of ambient.css, each red; the head's `min-width: 0` moves nothing in the audit, a guard kept and not proved, as G21's row's). G21's audit: its long third label is longer (a stepper's head makes those fields about 12px taller, so the old label's lift fell
  under the audit's 8px; red again by `align-items: start`). Measured: the head is the row's width (324 at 390, 352 for the Parts' field at 1180, 199.5 in the row's track), the output ends 0px from
  the right-hand circle, label and output on one line at 164 to 320px for "Demand" and "+10%" (50 and 60px wide), the output within 2px under the label when it wraps (192px with a 44-letter label or a
  19-letter figure), circles 48 by 48, the row's three controls' bottoms equal at 1180. Edge draws a negative `type="number"` figure as "(5)" on this PC (its regional negative format): the field's own text
  is not what a reader is told, the output and `aria-valuetext` are ("−5%"). WebKit logs one CSP refusal of a stylesheet at the first number input, at HEAD too. The specimen's own audit passes at 390, 1180
  and 1440 light and dark. Not verified: Firefox, a real iPhone, a unit on a stepper that walks a list (`data-amb-values`; nothing in the specimen).
- 0.7.43, G23 column groups on a wide statement (Salt Desk's Financials; his answer of 24 Nov 2026, "Yes, extend A3", which reaches his A3 from the price board and the lot tables to a statement of
  figures; the Desk's `money.css` 17 to 32 and `fg-pm` become a Segment whose handler sets `hidden`). A wide table of figures (`amb-table amb-table--wide amb-table--figures` in G1's frame, its
  basis straight after the frame's `</div>`) may keep its columns in groups: up to three groups of up to six columns, then the year as a group of one, last. The head is two rows: the first
  `<tr><td></td><th scope="colgroup" colspan="N" data-amb-group="months" data-amb-group-start>Months</th>...</tr>` (an empty corner, then a head for each group in the columns' order), the second the column
  heads, each carrying `data-amb-group="its group"` and, on a group's first column, `data-amb-group-start`; every cell below (lines, subtotals, the foot) carries its column's two marks, the line
  headings none, and a G19 group row spans the whole count with its name in one `<span>`. The unit is said once, in the corner head (`Line, MYR '000`), and a figures table in a wide frame with groups
  has no six-column cap (a figures table in a wide frame with no groups is refused since the review's L4: his A3 lets figures scroll only as a statement in groups). Ambient marks the groups and hides nothing: the app's Segment (`All`, `Months`, `Quarters`, `Halves`, each `value` the group's word) fires
  `amb:change` and its handler sets `hidden` on every `[data-amb-group]` cell outside the choice, the year always shown (`specimen/specimen.js`; the guide's listener, which the builder keeps in a
  `<script>` after the shell). CSS (`src/ambient.css`, tokens only, no colour, no new pairing: `--amb-line-field` and the head's ink-2 are G1's and G19's): a start has 12px of padding at its left and
  the column before a start 12px at its right; the rule is a `border-left` of 1px drawn only on a start after the first one shown (`[start]:not([hidden]) ~ [start]:not([hidden])`), the first
  shown group's rule being the pinned column's own end edge, so none is drawn twice whichever group a choice stands down; both head rows pinned (`--amb-group-h`, 1.5 caption lines and two of
  `--amb-space-2`, the set height of the group head row, the column heads' `top`), the corner over both; a group row's `th` takes no max-width or border at its end and its span is sticky at the pinned
  column's edge with a `max-width` of the frame less 12px. Builder (`build-page.mjs`, the "column groups" block after G19's): the column heads are now the cells of the head's last row (`colHeads`), the
  six-column cap, the unit in the corner and the basis after the frame are read for it, and it refuses group marks with no name, outside a table, on a non-cell or a row, on a table that is not wide or
  (mine) not a figures table; a head of three rows; the line headings or a group row carrying a mark; a column in no group; a group's columns not side by side; a group of more than six columns, a
  fourth group beside the year, a group of one that is not last; a start missing from a group's first column or on a later one, in the head, a line and the foot; a cell whose group or start differs
  from its column head's; a group head row that does not open with the empty corner (five variants), whose groups are out of the columns' order, left out or named twice, whose `colspan` is not its
  group's column count (under, over, missing), or that stands outside the first row; a group head that is not `<th scope="colgroup">` with a name, `data-amb-group` and `data-amb-group-start`; groups
  with no group head row and a group head row over columns with none; a head that explains itself or sorts; and a group row's name that is not alone in one span. Specimen: a `Wide table` stage
  (`statementGroups`: Jul to Dec, Q1 to Q4, H1, H2 and CY 2026, two subtotals, a group row and a foot, figures worked out in tenths so they add across and down) under a Segment. Prove: 70 cases of its own
  after the review (8 stand, 62 refused by name), each refusal red with its check taken out (51 mutations of `build-page.mjs`, run 01 Dec 2026, all red; the
  corner's `said(corner)` clause proved redundant, a word in the corner being a child already, and was taken out; its null guard is held by a case of a group head row with no cell).
  Shoot's audit "column groups in a wide statement (G23)" (390 by touch in Edge and WebKit, 1180 and 1440 in Edge, light and dark; `G23_ENVS` narrows a run) reads each group's start in the head, the
  group head, a line, a subtotal and the foot as pixels, the paddings by kind, both head rows and the corner pinned with hit tests at the ends and the middle of the scroll, a group row's name at either
  end (a 140-letter name too), a subtotal's rule across the table, and what each Segment choice leaves (no cell of the group drawn, no gap, the year kept, the first group shown with no rule of its own,
  the table's width): proved red by 19 mutations, run 01 Dec 2026 (14 of ambient.css and 5 of specimen.js, each red; the group row's `max-width: none` moves nothing in Edge or WebKit, where a cell
  that spans is not held by G1's pin width, a guard kept and not proved). Not verified: Firefox, a real iPhone, print (the group head's set height and the sticky span are not unpinned), forced colours, 200% text (the
  second head row's `top` is token arithmetic, not a measure), a wide statement in a sheet, a group head wider than the view with its words under the pinned column. The phantom columns, read on the first run (01 Dec 2026):
  the group row's `colspan` stays the whole count while a stood-down group's cells are `display: none`, and the audit's "group row still spans the table", "cells meet and fill the table" and the table's
  width hold at 390, 1180 and 1440 in Edge and at 390 in WebKit, so the handler sets no colspan; a screen reader is still told the whole count of columns (the review's note, not a fault).
- 0.7.43, the review and the proofs (01 Dec 2026): a fresh Fable (high, git objects only) on `456004d..12e49f6`: "Ship after M1, M2 and M3", no High. (M1) a figure an app sets by script with no event
  (`field.value = "0"`, `form.reset()`) left the head and `aria-valuetext` stale: the Stepper and FieldsRow pages say to fire `input` after it. (M2) `data-amb-unit="MYR"` wrote "+10 MYR", against the
  code-first money rule, and `Math.abs` dropped the thousands comma: the builder refuses three capitals as a unit (money keeps its code in the label, `Buying cost, MYR`, with no head), and the script
  (`commaed`) and the builder (`spell`, through `comma`) write "+1,250 bags"; a slider's word over 999 takes its comma too (the builder spells no slider's word, so nothing refuses; a consumer's check
  pinned to one would move). (M3) this line and the counts above. Lows applied: L1 `say()` speaks `aria-valuetext` only where the field has `data-amb-unit` (a page's own word is never said stale) and the
  output is written only when it changes; L2 an empty word keeps its line (`.amb-stepper__value:empty::before { content: "\200b" }`), and the Stepper page keeps the label short enough for `−50%`; L3 a step
  rounds to the most decimals of `step`, `value`, `min` and `max` (0.2 and 0.1 make 0.3; the re-check's N1: max 2.5 with a step of 1 stops at 2.5, not 3); L4 a figures table in a wide frame with no groups
  is refused; L6 a last group of one is named `year`, and `year` is one column, last (the listener keeps it by that name). Recorded, not fixed: L1's rest, a step on a stepper with a unit is said by two
  status regions (the `<output>` and `say()`; unverified in a screen reader); L5 a group head's name scrolls away under the pinned column (no sticky span, as a group row's has); **L7, owed for 0.7.44,
  before any app adopts the grouped statement (the moderator's yes, 01 Dec 2026): `<th scope="colgroup">` with no `<colgroup>` is not valid HTML (`scope="col"` with its colspan, or `<colgroup>` elements,
  in 28 places of 7 files)**; L8 print is not measured (14 columns are likely cut on A4 upright; a group stood down stays hidden in print); L10 a phone held wide leaves about one and a half lines under the
  two pinned head rows, and at 1440 with Halves chosen four columns share the frame (both estimates). L9 settled: his answer is his own (the G1 line). The same reviewer re-checked the fixes and N1: "Ship".
  Haiku, given only the built guide at `12e49f6`, built a G20 row of fields (two steppers with heads, a figure field, the Reset) and a G23 grouped statement (Months, Quarters and the year, a subtotal,
  a total, the basis after the frame, the listener in a script after the shell, kept by the builder) first time each, no refusal; unclear to it: a document's table lists no FieldsRow, and whether a
  group's name ("Year") must match its column head ("CY 2026"). Proofs on a scratch copy of `629e333` (10:28 to 10:58 MYT): prove 1082 cases (139 stand, 943 faults), the G20, G21 and G23 audits green,
  121 mutations of which 115 red at once; of the six green, two were red on another named check (their expected words put right), two CSS guards move nothing (kept, not proved, above), one builder
  clause was redundant (taken out) and one null guard gained its case (red): 118 mutations, all red, and prove 1083 cases.
- 0.7.38 (Salt Desk's move): G1 a wide table, `<div class="amb-wide" role="region" aria-labelledby tabindex="0"><table class="amb-table amb-table--wide">`,
  five columns or more kept as columns at every width, the owner's A3 for the price board and the lot tables ("Stack, two scroll"; **extended
  by his answer of 24 Nov 2026, "Yes, extend A3", to Salt Desk's Financials: a statement in column groups, 0.7.43, G23**; his own choice on the question
  card of the session that asked, `local_f3499933` "Moderating Salt Apps Move to Ambient", 24 Nov 2026 at 08:20:55 MYT, beside G22's "Every table"), made
  to scroll both ways inside a bounded frame by the moderator's yes of 24 Nov 2026. The frame is `max-height` (never a height): the window
  under the app bar (52px) and over the dock (98px) less 88px of page in view, from 960px the window less the bar and three head rows
  (the pane's room) less the same 88px (beside a foot, 88px of page the thumb can reach: the pill's height too, and in a pane the room under the pill, the review's M1; measured by hit tests with the frame's top at the view's top, 100px at 390 and 107px at 1180 and 1440, from 52 and 35); a shorter table takes its own height; `overscroll-behavior` stays auto, so at either end the
  scroll goes on to the page. The first column (9rem at most) and the head are pinned on the ground the table stands on
  (`--amb-table-ground` since 0.7.40, `--amb-wide-ground` before: the base by default, a pane's surface, a sheet's solid colour), the corner over the head over the column; the
  caption stays at the start. The column's end edge is a solid 1px border, which forced colours keep and colour themselves: no rule of
  ours sets it (the review's L1: one that did was redundant and its check stayed green without it). A head that explains itself (G3) is scrolled clear of the pinned column before its line opens and the
  line, held to the frame less the pinned column and the head's padding (16px), stays in the frame and never spans: where neither side of its head holds it, it hangs from the head's start and the scroll into view brings it in against the pinned column (the review's M2: a figures head's line began 14 to 66px outside a frame 380 to 440px wide). CLAUDE.md rule 7 and `check.mjs` now name two
  sideways scrolls, each once in a block of its own. The builder refuses a table outside its frame, a frame that is no region, has no tabindex, is named apart from its caption or holds more than the table, a wide table that stacks, of under five columns, with a line not led by `th scope=row`, or with explained heads and under four lines, and one on a slide, a paper or a part with a ground of its own (21 cases in `prove`, 587 in all, from 566). Shoot's "a wide table" audit is proved red by 27 mutations. Not verified: a wide table in a sheet (the
  sheet's ground is glass at 94%, the pinned cells its solid colour; only the prove case draws one), a swipe in WebKit, Firefox.
- The agenda (`amb-agenda`, G6 of Salt Desk's move, 0.7.36) is a list up to 819px of its own width and a grid of seven from 820px:
  the owner's answer of 23 Nov 2026 ("At 820px", relayed by the moderator), amending his A6's 720 after the reviewer measured a
  day's chip splitting a figure after its MYR: a five-figure sum under about 770px, a six-figure one under about 815px, so 820
  holds both whole (seven figures wrap inside the chip). A container query on the agenda, never the window; shoot's
  audit "agenda at 819 and 820" holds it, proved red with the query set back to 720.
- **Ambient is the owner's main design system** (his word, 12 Nov 2026). It is taking over the
  work of Afif Studio and of Salt Commodities, release by release: the plan is
  `docs/plan/consolidation.body.html`, published at https://claude.ai/artifact/KA1kSnVwY2hpNRW6aTPinV ;
  the evidence is `docs/audits/` (three read-only audits by Sonnet, 12 Nov 2026: their counts
  and quotes are theirs and were not re-measured here).
- Published as a Design System artifact: https://claude.ai/artifact/7rMtxFQczCQ5ghfa4JZFAb (built by `npm run artifact -- <dir>`; see `CLAUDE.md` section 6). Last republish recorded here: 0.7.47 from `b79fa78` (01 Dec 2026, versions 83 and 84: 4 changed files, none new (the README, tokens, bundle.css and bundle.js; no component page changed, since 0.7.47 maps no new part to one), then the index; the changed set found by building `b79fa78` and `9964307` (a scratch clone, no worktree) into scratch and holding each file against the other, the live files read first and found equal to the `9964307` build but for tokens.json's `ref`). Before it, 0.7.43 from `e21db5e` (01 Dec 2026, versions 80 and 81: 12 changed files, none new (the README, tokens, bundle.css and bundle.js, and the Stepper, FieldsRow, FiguresTable, Table and WideTable pages), then the index; the changed set found by building `e21db5e` from the main folder into scratch and holding each file's sha256 against the live listing (`list`, `scope: "files"`); `index.d.ts` did not change). Before it, 0.7.42 from `bd67843` (versions 76 and 77, carrying 0.7.45 and 0.7.46), and 0.7.41 from `0ab2ea8` (versions 73 and 74). `b79fa78` is the commit to diff against next unless the artifact's own `project/design-system.json` `lastChange` names a later one. 0.7.4's specimen named its help group `spec-help`, which the artifact build refuses, and nothing caught it until the republish; since 16 Nov 2026 `npm run check` builds the artifact too (`build-artifact.mjs --check`, a temporary folder removed pass or fail), so such a fault fails the check.
- The weekly `tooling-review` page is on Ambient from 12 Nov 2026 (his word, typed here: "Yes,
  move it"): `System\Code\Routines\tooling-review\body.html` is an Ambient document in the Slate
  mood (a stacking table, a notice, a plate of commands to copy), step 7 of the task's stored
  prompt rewrites it and runs `scripts/build-page.mjs`, and `build_latest.py` with no arguments
  does the same. That page builds every Monday at 08:30 MYT from this checkout as it stands, so
  `main` here must always build a 0.2 document. The task has not yet run on the new prompt: the
  first run is Mon 16 Nov 2026. The quiet-week form (no table, no plate, no toast) was built by
  hand and passed.
- Turned (19 Nov 2026): the `skill-roundup` routine's page and the Skills Board were rebuilt on Ambient. The uploaded `house-style` skill on Claude
  still carries its old description: only its master here was changed.
- The first page built on the document parts is the consolidation plan itself. Its headline
  became "One system from now on: Ambient" (a document's headline is a sentence of four words
  or more) and its four tiles gained a basis line. Its status lines were brought up to date on
  his word, 12 Nov 2026: 0.2.0 published, steps 1 to 4 done, 0.3 Data in hand.
- Registered as `PRJ-AMBIENT` in `System\Code\Core\data\projects.json`.
- Consumers (checked with `git` 22 Nov 2026): Salt Command (`Code\salt-command`) has pulled: `origin/master` carries `tools/ambientsync.mjs` and `tools/ambient.lock.json` at 0.7.34 (`ee7af18`); its `designsync.mjs` carries salt-ds until each Salt app has moved. Salt QR (`Code\qr-command`) moved onto Ambient in commit `ecfcdb6` (17 Nov 2026), now on its `main`; its `tools/ambient.lock.json` there is at 0.7.31 (`e0ac7d5`). The vault (`PRJ-FIN09`, `Code\qr-vault`) has no code or Ambient copy yet (its README says Stage 5 onwards).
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
- Settled, his words typed in the 0.5 session on 14 Nov 2026: at the Counter the customer "sees the
  different hues but only so subtle, never knowing what it means, but only that it may invoke the
  feeling" (so the Counter carries the mood and never names heat; staff screens say it in the hero's
  chip); and Flare reads per app ("Per app"): tight in Salt Counter, Admin and Desk, a payment rail
  in Salt QR, each said in a word where it is a state. The guide's section 3 says so. How subtle the
  Counter's hue is falls to that app's move; no new mood or colour followed.
- Kept on his word ("Keep both", 12 Nov 2026), both first added without it: a fourth mood,
  Slate, for the system at rest (locked, frozen, admin; from item 50), and a card that keeps its
  dark face in a light page (`data-theme="dark"` on `.amb-card`).
- His A11 for Salt Desk (his answer to the Desk's plan of 22 Nov 2026, "Accept all", relayed by the moderator): a book's line on
  Next 30 days takes its kind hue, an exception Ambient grants to "a kind on a mark only". That it covers the chart's legend too (each
  line's swatch in its kind, the name in the ink) is the moderator's reading of 25 Nov 2026, recorded in 0.7.40 in the guide's
  sections 4 and 12 and on the Kinds page. Ambient's own charts take no kind yet (the builder refuses a kind on anything but a chip or
  a ringed thumb); version 2's charts (G8) decide that.

## What the system does not have

- In work (0.5): one box a digit for a code; a swipe on a row; a read receipt or a sign that
  someone is typing; a file or a picture in a thread; a list that loads
  more as it scrolls; a budget against actual as a part of its own (two `amb-stat`); a lower
  opacity for a line still sending (it would drop its text under 4.5:1: the word says it); a
  tinted ground for my lines in a thread (a new colour: mine stay the accent).
- Tap to pay and NFC (items 53 and half of 34): only the issuing bank can do it.
- A scanner and its mask (72, 73), a drawn keypad (27), split bill (67), a
  loyalty barcode (49), the EMV chip (44), the mesh allocation ribbons (85), simulation and
  FX-cycle controls (88, 89), top-up and rebalance (47, 48: they move money), the sheet's
  grabber (92), the offline cache as a part (98), the Dynamic Island pill (99).
- In a chart: a pie or a donut, stacked bars, a negative bar, a series of lines across bars, a
  second scale, a gap in a line, text inside a drawing, more than twelve points or four series
  (two for bars), horizontal
  ranked bars beyond meter rows, hover. A chart stands on the base, a surface or a well, never
  on the mesh, a card's face or glass.
- In a place (0.6): a map tile or a picture of a map; a word or a label on the drawing (every name
  is a row of the key); a scale bar or a compass; more than twelve places or a second route on one
  map; a frame of another shape than 4:3; a map that moves, zooms or shows where the reader is; a
  park or a building as a shape of its own; a mark that opens anything (a key row may be a link); a
  code the system draws (the page draws it, a tool makes it, a reader decodes it). Not checked by the
  builder, only said: that a path's legs add up to the route's row, that the marks stand where the
  places are, and that a code says what its caption says.
- In a system explained (0.7.31): a road on a slant or crossing another, a word on a road, lanes side by side,
  a box inside a box, more than four lanes, eight boxes or ten roads on one drawing, a flow that branches or runs
  side by side, a key's value. Not checked, only said: that a name or line fits its box (an estimate by letters,
  measured at 320px in Edge and WebKit only), and that the flow's places are the diagram's lanes.
- In a deck: a speaker's notes, a slide built up point by point, a strip of small slides to choose
  from, a slide that scrolls, a face of another shape than 16:9, a chart's figures open on a
  slide. A check of a slide's height by the builder, which reads text and cannot measure: it caps
  what shares a slide instead (four tiles alone and three beside another part; a table of six
  lines with its total, five beside another part; five steps, rows or points, four beside another
  part; three findings), and a slide still more than 52px over prints its foot on a second page
  (`shoot` counts the specimen deck's printed pages against its slides).
- In a deck, a table's columns are not held (a gap, found 30 Nov 2026 on a deck of 27 slides built on 0.7.40; not
  fixed): `amb-table` sets no `table-layout`, so on a slide the browser sizes every column from its longest cell.
  Shortening the longest cell of one column narrows that column and makes cells in the others wrap, and one long
  cell (over about 68 letters in a table of three columns at 1180) squeezes the first column until its words wrap.
  A slide went 20px over 16:9 three times on two slides: twice when one cell grew to 79 and 83 letters (a cell of
  66 or fewer put it right), and once where shortening cells did not help until the first column's longest cells
  stood in rows that already wrapped. The builder cannot see it (it counts a table's lines and cannot measure), so
  every slide is measured again after any change of words, and a column's longest cell is kept in a row that
  already wraps. To close it: held columns on a slide (a share for the first column, or a class naming the column
  that gives way), or a refusal by letters in a cell, the way a system diagram's box is estimated.
- On a paper: a footnote, a page number in the contents, a size other than A4 upright, a first
  page with a different head, a page mark that leaves the cover out, a page mark in a browser
  other than Edge and Chrome, a button or anything that opens. In print a compare table and a
  chart's picture are each kept whole, so a page can end a quarter short.
- Two residuals Fable named for 0.7.0, recorded and not fixed: dark teal (kind 6, no book holds it yet) is `#f4fffb`, white in effect and 1.44:1 from the dark indigo, so look again when a sixth book takes it; dark salt against rose for a deuteranope stands apart by lightness alone (1.37:1, CIEDE2000 8.9), carried by the names in ink.
- Not verified: Firefox (Playwright cannot launch it on this PC). Edge 157, Playwright's Chromium
  shell and WebKit were. For a map in Firefox that leaves the mark's counter-scale and the route's
  dots under `vector-effect: non-scaling-stroke` unseen.
- Two heads of figures side by side can touch in a document's table when both wrap (the gap
  between them is added only on a slide and a sheet, so that no 0.2 page changes): shorten them.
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
- An icon beyond the 39 in `src/icons.svg`.
- In panes and kinds (0.7): a third pane, a divider to drag, a pane that opens and shuts; a bar of
  several actions at a record's foot; a seventh kind; a kind on words or a fill, or as any rule or
  border but a thumb's ring; a measure of two kinds on one rung against each other (they part by hue
  alone; kinds on different rungs are measured 1.3:1 apart). A panes screen in a frame takes its
  height from the window, not the frame. Under 960px the foot clears the dock's tab bar or save bar,
  and its mini bar when it has one. Not checked by the builder, only said: that the foot's stack is the record's, and that the
  kinds follow the app's own order. Not verified: panes and the foot in Firefox (a sticky box
  clearing its scroll box's padding is measured in Edge and WebKit only).

## Moving Salt QR at Stage 4

`docs/CONTRACT.md` section 7. In short: its suite's `!/filter:\s*blur/` also matches
`backdrop-filter: blur(` and must narrow to `(?<!backdrop-)filter:\s*blur`; its two font
assertions go; its no-scrollbar assertion passes as it stands; `data.js` keeps its shape.

## How models use it (tested 12 Nov 2026)

- 0.7.1 (15 Nov 2026): Haiku, given only the guide and a plan with two decisions on a page that
  saves nothing, wrote both as records in one run, one with a price on every option and one
  with none. It missed the record on the Choice page, because two fieldsets ran on one line:
  the page's markup now sets each fieldset on lines of its own, under a comment. When the state
  line's form changed, it put its page right from the builder's refusal alone.
- A check made before a pause is stale after it. On 15 Nov 2026 a patch written against a clean
  0.6.0 tree was applied a day later onto another session's held, unpushed 0.7.0. Run
  `git status -sb` and `git log -1` in the same command as the first write, and when `main` is
  ahead of origin or another session is in the checkout, work in a worktree on a branch and
  carry only the hand-written source across: everything generated is rebuilt on the new tip.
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
- 0.3, the route for a page of data (13 Nov 2026): Haiku and Sonnet each built a card spending
  dashboard from the guide alone, and the builder passed both first time. What their pages
  showed became refusals: a figure a reader sees written without its comma (`15000` on a scale,
  `4746.5` in a legend), a column of mixed decimal places, a comma inside an SVG length, a
  coloured move in a rates strip. And sentences: a budget is a second series of bars; five or
  more pieces are the three largest and `Everything else`, or meter rows; with no source the
  word is `Unverified`; calendar bands hold a third of the counted days each; two panes on one
  line are about as tall as each other. Haiku then built it again first time, with commas,
  muted moves and paired panes. Still only a sentence: which of a share bar and meter rows to
  prefer when both fit, and the unit of a rate that is neither a fee nor by the year.
- 0.3 design review by Fable from shots and the new CSS: 13 findings, none High, all applied
  (grouped bars parted by hue alone in light Lagoon; the calendar's hollow mark larger than its
  smallest; a pane's heading and a chart's title both bold; an orphan tile under the large
  figure; a rates strip wrapping 5 and 1) and re-checked by the same reviewer: "Ship".
- 0.4, the routes for a deck and a paper (13 Nov 2026): Haiku and Sonnet each built both from the
  guide alone (Sonnet: 1 and 4 refusals; Haiku: 2 and 0). What their pages showed became
  refusals: `Verified` on a slide or a sheet with no source, number or dated record beside it
  (Haiku had written "filing 022" to pass); a filing number outside its own brackets, which the
  builder used to call a colour; a timeline date that is not a whole date with two digits for its
  day (now said so, with the way out); four tiles under a verdict, whose slide ran 39px over and
  printed its foot on a second page. And a loosening: a source that carries no date is written
  `undated`, because both models had made dates up to satisfy the format. Sentences: sources in
  a deck; `amb-sec--page` leaves the page before it part empty (it is off the paper's skeleton);
  a paper starts from `DocPaper` whatever its subject; an action with no day stays out of the
  register. Haiku then built both again (1 and 2 refusals, the two for a register date with no
  day), with `undated` used and no date invented; three of its slides were 6 to 13px over, which
  is what the printed slide's elastic spacing was added for (8 slides on 8 pages after it).
- 0.4 design review by Fable from shots, the printed pages and the new CSS: 14 findings, 1 High
  (a chart with its figures open was one unbreakable block and left half a page blank), all
  applied but one accepted with its reason (the page mark counts the cover) and re-checked by the
  same reviewer: "Ship". The printed slide's elastic spacing came after that re-check; the
  specimen deck prints the same with it (measured).

- 0.5, the route for a work screen (14 Nov 2026): Haiku and Sonnet each built a purchasing desk
  from the guide alone (Sonnet first time, Haiku after one refusal: two figures in one stat). What
  their pages showed became refusals: a decided approval counted as waiting (All reads more than
  waits), a third figure alone on its line, and, in Haiku's re-test, a stack inside a stack (the
  part pages showed each part already in a stack, so a pasted part doubled it: the pages now show
  the part alone). And one of mine: a sheet stands after its shell and took Lagoon on a Flare
  screen, so a sheet now carries its shell's mood. Sentences: take the mood from section 3, not the
  example; a Select is for six or more; filters are the segment's markup. Haiku's re-test passed
  first time, with the counts right.
- 0.5 design review by Fable from shots and the new CSS: 13 findings, none High, 11 applied and 2
  declined with reasons it accepted (opacity on a sending line; a tinted ground for mine), and its
  two small leftovers applied after its re-check: "Ship".
- 0.6, the route for a place (14 Nov 2026): Haiku and Sonnet each built a stay brief for an invented
  flat from the guide alone, the map sketched from a written description, and the builder passed
  both first time, with no refusal; both made the join code with segno, and Haiku read it back.
  What their pages showed: Haiku left a place reached by car off the map, because the skeleton's note
  said "each distance is the walk" (now "the way there", and the guide says a drive stays on the
  map); Sonnet took the skeleton and the finished brief to disagree (the guide now calls the skeleton
  the least a brief holds); neither decoded the code from the page (the guide's script now reads it
  back and stops). One refusal followed from what both did right and nothing yet checked: places run
  nearest first. Haiku's re-test passed first time, with the drive on the map and its code read back.
  Still only a sentence: the legs add up to the route's row; a key's second line stays on one line.
- 0.6 design review by Fable from shots and the new CSS: 14 findings, none High, three Medium (a
  code left alone on a line at middle widths, a quiet zone under four modules, a leg that read as a
  note on the stop above it); ten applied, four declined with reasons it accepted (water on a
  `path` the builder already refuses, dots meeting at a corner, Firefox's dots unverified, light
  water left as solved), and re-checked by the same reviewer: "Ship".

## Tools

- A key's focus in a wide frame (G2, 0.7.40): Chromium leaves a focused head that is wholly inside the scrollport where it is (under a pinned column) and `center if needed` scrolls one that is outside it, so a test of a head cleared from under the pin scrolls the head partly under the pin and in view, then Tab. The `offsetLeft` of a sticky `th` is relative to a far ancestor: use rect arithmetic.
- An audit's contrast reads the alpha: `--amb-line` as a mark read as its rgb passed 3:1 and the mutation stayed green; blend the colour over its ground first. A control that is hidden makes Playwright's tap wait 30 s and throw, crashing the audit: take taps with a short timeout and name the failure (0.7.40).
- `python -` on this PC is the Store alias and hangs the shell: use node. In this harness a Monitor's `sleep` returns at once; `Wait-Process -Id` in PowerShell blocks on a background job.
- The builder's `said()` joins an element's parts with no space (`MYR4944.00`): a rule that reads
  words as a reader hears them uses `spoken()`, which keeps them apart.
- The builder's parser trims the edges of every text node, so neither `said()` nor `spoken()` can tell `Mon</span> 09 Nov` from
  `Mon</span>09 Nov`: a rule about the space a reader sees reads the source, `body.slice(n.at, ...)` with its tags taken out, as the
  agenda's date rule does (0.7.36).
- A part whose own sheets stand after the shell gives them as `part()`'s fifth argument, `after`, in `scripts/build-specimen.mjs`;
  the artifact puts them after its markup under `<!-- after the shell -->`, and the proof stands them there (0.7.36, the agenda).
- A Haiku test run from a worktree gives Haiku that worktree's `scripts/build-page.mjs` by its path: the built guide names the main
  checkout's builder, which has not got the new part yet and refuses its classes as not in Ambient (0.7.37, G7).
- In Edge and Chromium a click or a tap focuses the button it lands on, so a part shut by "a tap elsewhere" is also shut by the
  focus leaving, and an audit of the tap elsewhere stays green with that code taken out. Safari never focuses a clicked button:
  open the part by `el.click()` from a script (no focus), then tap elsewhere (0.7.37, G3's mutation that first stayed green).
- One audit can be proved red without the whole shoot: cut shoot's own set-up (to `for (const [width, height, scale] of SIZES)`)
  and the one block into a runner of its own, its shots sent to a scratch folder. The specimen loads `../src/ambient.css` and
  `../src/ambient.js` live, so a mutation of either needs no rebuild (0.7.37, G3: 35 s a run against the whole shoot's minutes).
- WebKit by touch sends no `click` for a tap on words that do not act, so a part shut by "a tap elsewhere" is shut from the
  capture-phase `pointerdown` in `ambient.js` (0.7.37: the head's line and the filter's menu). An audit of such a behaviour runs
  in WebKit by touch as well as Edge, and reads what is drawn (`checkVisibility()`), never the `hidden` attribute alone.
- `.amb [hidden] { display: none !important }` hides every hidden element: a part's own `[hidden] { display: none }` is
  redundant, and a mutation of it proves nothing (0.7.37, G3).
- The specimen's scroller glides (`scroll-behavior: smooth`): an audit that scrolls it by script sets it to `auto` first, or it
  measures a page still moving (0.7.37, G3).
- `npm run check` refuses any `href` or `src` on another origin anywhere in the specimen, a plain link included: a link to another
  app in the specimen is a path on this origin (`/accounts/approve`), as the Desk's Approve is (`admin`) (0.7.37, G11).
- A `node -e '...'` script in the Bash tool loses its backslashes here, as a heredoc's text can: a regex or an escaped quote in
  it reaches node bare. Edit such code with the Edit tool, or put it in a file (0.7.37).
- A full status end (G11, 0.7.37) gives way by steps that `ambient.js` reads from what is drawn (`data-amb-fit`: words, title,
  flag, out), never by width bands: counts, words, the title and the text size all move the room, and px bands sized on the
  specimen ran over at 960 and 1280 (the review's H1). Without the script such a status keeps every word and may run over.
  The last step, out of the bar's row, is the moderator's yes of 24 Nov 2026 on its conditions: the Desk's six titles (Today,
  Money, Stock, Pricing, Network, Record) with its counts stay in the bar's row at 960, 1180, 1280, 1440 and 1920; once out, a
  status comes back only when its head is 16px wider than where it left, unless its content or the text's size changed (no
  swapping on a resize); audits at 125% and 200% text and a long title with four-digit counts, each red by its mutation.
  The re-check (24 Nov 2026): the hold keeps the width where it left while held (a ratchet kept it out as a window widened
  4px at a time); an app's redraw inside a status wires its new end; in the bar's row the state's own word goes first.
  Left open from that re-check, Low: without the script the bar's row runs over (a safe default the script lifts would
  answer it); the title's 12rem and the 12px clearance are two numbers for one room; and, since 0.7.33 and not G11's, a
  working shell's app bar circle sits over the lifted status's last control (44px at 960 and 1280; not live, neither Salt
  Admin nor the Counter draws an app bar; fixed in 0.7.38, L6). The second re-check said Ship and left two
  Lows for G1's version: the state's word, once its step is taken, is not given back where the step without it fits (at
  960 it reads "Open" with 67px clear), and "Waiting, 3,000" on a pill showing 3 still builds (a comma then a digit).
  Closed 24 Nov 2026 (0.7.38), Low 2: a pill's name may not run its shown count on into a comma or full stop then a digit
  (`leads()`; three prove cases, "Waiting, 3,000" and "3.5" red on the old test).
  Closed 24 Nov 2026 (0.7.38), Low 1: the steps were a fixed chain (state, words, title, flag), so once "state" was taken the row
  "words only" (the state's word drawn) was never tried; after the first step that fits, each step taken is now given back in
  reverse order where the row without it still fits (the fewest that fit; 960: 67.5px clear with `Open`, now 15.9px with
  `Open to 22:00`). The hold, out of the bar's row, is untouched.
  Adoption finding (a), 24 Nov 2026 (0.7.38): the Desk's real state label ("24 Nov 2026 · updated 08:12 · v1565", 230px) put the
  status out of the bar's row at 960. A step `label`, last before out and only in the bar's row, ends the label in an ellipsis
  at 7rem (CSS; the button's name stays whole in the accessibility tree). Measured: with the label step at 8rem Network with counts
  of 128/999/999 still left at 960, 7.5rem too, 7rem holds all six titles with counts of 12/3/12 and 128/999/999 at 960 to 1920
  (worst clear 16.9px), so 7rem. At 125% text the real label is out at 960, in the bar from 1180; at 200% out at 960 and 1180,
  in from 1280 (the label step brings 1280 back). Taken only where the row does not fit, given back by the give-back.
  The Desk's state is one label of 332px with no `amb-status__word` (so step `state` has nothing to drop), or its stamp is its word: the
  audit proves both on the six titles with counts 12/3/12 and 128/999/999 at 960 to 1920, Edge and WebKit. 7rem still holds the 339px
  one (drawn width at 960); the worded one needs only `state` (label "Open"); with `state` skipped it still holds by the label step.
- `:has()` weighs as its heaviest argument, so `.amb-status:has(a), .amb-status:has(b c d)` outweighed a later bar-row rule
  and let the lifted status wrap (0.7.37, G11): a rule meant to give way to a later one wraps its `:has()` in `:where()`.
- The specimen's frames have a border: a shell held at a width by an audit is held at its content box, the width its
  container queries read (`2 * px - clientWidth less padding`), or "960" is 958 and never reaches the bar row (0.7.37, G11).
- Under forced colours a clear ground computes as `rgba(255, 255, 255, 0)`, not `rgba(0, 0, 0, 0)`: a walk up to the first
  drawn ground tests the alpha, or it stops at the first box and compares against nothing (0.7.37, G11's dot check).
- The builder knows a state class only from its list in `scripts/build-page.mjs` (`known`): a new `is-*` goes there (0.7.36 added
  `is-past` and `is-today`).
- Chromium latches a touch swipe to the scroller it began in: one gesture that goes on past a frame's end never moves the page; the next
  one does. `Input.synthesizeScrollGesture` scrolled nothing here; `Input.dispatchTouchEvent` (touchStart, 24 touchMove, touchEnd) does. G1's
  swipe audit takes the frame to its end first, then swipes again (0.7.38).
- A sticky cell is painted over its scroller's inset outline, so a frame holding pinned cells shows its focus ring outside (the system's own,
  2px off), not at `outline-offset: -2px` (0.7.38, G1).
- `.amb-wide` is `container-type: inline-size`, so a flex item with no width of its own is 0 wide: it has `width: 100%`. A table's spare
  width, when it fits, is shared by every column, so a cell's `max-width` holds the pinned column to 9rem only where the table scrolls.
- A print rule that unpins a first column weighs (0,2,2) like the pin does: write it with `:is(th, td, :first-child)` so it ties and the
  later rule wins (0.7.38). The deck's arrow-key handler in `ambient.js` took ArrowRight and ArrowLeft from any focus on a page that held a
  deck, a frame's included: `.amb-wide` is now left out of it.
- WebKit (Playwright's build) reports no `overscroll-behavior`; an audit reads `CSS.supports` first. `cut-audit.mjs` wants the block's
  start with its `/* `. Heredocs lose backslashes in node and python alike: write code with a regex in a file, or use the Edit tool.
- `container-type: inline-size` makes no stacking context in Edge: a wide frame's pinned cells (z-index 1 to 3) outranked the pane's foot (z-index 1)
  and took the tap on the order's main action at 1180 by 820. The frame carries `isolation: isolate`, so nothing it pins climbs over a foot, a bar or
  the dock; shoot's "a wide table" audit scrolls a head cell under the foot's pill and hit-tests it (0.7.38).
- `offsetParent` is null under a `display:none` ancestor, on a fixed box and in jsdom: G3's `lineOpen` read it (`roomFor(null, ...)` threw on a click there, the
  Desk's finding c of 0.7.37). It now falls back to the head's button, and shoot's "an explained head opens where its line has no offset parent"
  makes a line read null by `Object.defineProperty(line, "offsetParent", { get: () => null })` before the tap (0.7.38).
- `npm run shoot` needs the global Playwright (`NODE_PATH`), reached through `createRequire`
  because an ESM `import` ignores `NODE_PATH`.
- Port 4173 may be held by another session's `npm run serve` (leave it running): serve and
  shoot on another port, `node scripts/serve.mjs 4174` then `node scripts/shoot.mjs 4174`.
- `npm run prove` breaks the finished pages (two documents and the dashboard) one way at a time
  and expects the refusal that names each fault (34 at 0.2.0, 81 at 0.3.0, 129 at 0.4.0, 163 at 0.5.0, 203 at 0.6.0, 227 at 0.7.0, 234 at 0.7.1 with the stay brief, the work screen, the deck
  and the paper among the pages it breaks): add a case with every
  new rule. Run the artifact build
  after any new rule too: it puts every
  block the guide tells a model to copy through the builder, the system's own pages included.
- To send the artifact only the files that changed: `git worktree add --detach <scratch dir> <commit>` for the published
  commit and the new one, `node scripts/build-tokens.mjs && node scripts/build-specimen.mjs` then
  `node scripts/build-artifact.mjs <out dir>` in each, and `diff -rq` the two outputs (`files.json` is the build's own list and is
  not sent). Never build from a `git archive` copy with a `git init` of its own: the build writes git's commit into
  `project/tokens.json`, so it carries the scratch commit, not the pushed one (24 Nov 2026). The artifact's file listing
  (`list`, `scope: "files"`) gives each live file's size and sha256: hold the old build against it before publishing (at 0.7.37,
  13 files of every kind matched byte for byte). At 0.3.0 that was 24 files, at 0.4.0 20, at 0.7.37 114.
- The specimen's frames are 358px wide at a 390px viewport, close to a 360px Android phone.
- `scripts/propagate.mjs` refuses unless this checkout is clean and level with `origin/main`
  (`--preview` lifts that, never to ship). A consumer's `--pull` refuses the same way and writes
  `tools/ambient.lock.json`; its `--check` reads the lock, so it runs where no design system is.
- `npm run shoot` uses Edge when the PC has it: Playwright's own headless shell draws no blur
  behind glass. Salt QR's policy has `img-src 'self'` with no `data:`, so an icon is a file.
- How the colours resolve: each mood declares `--amb-l-*` and `--amb-d-*`; two inherited switches
  (`--amb-on-light`, `--amb-on-dark`) pick between them on every element that sets a mood or a
  mode. `shoot` proves 14 nestings against `docs/contrast.json`.
- A size held in a drawing that scales (0.6): an SVG element's `transform: scale(tan(atan2(320px,
  100cqi)))` with `transform-box: fill-box; transform-origin: center`, the container being the
  drawing's own wrapper, keeps a mark one size at any width in Edge and WebKit. Put the mark's
  place in `cx`/`cy`, never in a `transform` attribute: CSS `transform` replaces the attribute.
- Port 4174 may be held too (another session's server on 14 Nov 2026): 0.6 served on 4176, 0.7 on 4177.
- Never serve on 4190: it is on WebKit's list of blocked ports, so WebKit's `goto` times out with no request sent while Edge loads the page (24 Nov 2026). 4191 serves.
- Print an Ambient page (a paper or a deck) to PDF: Playwright on the Edge channel, `page.pdf({ preferCSSPageSize: true, printBackground: true })` with no format, scale or margin, since `ambient.css` sets A4, the slide's page, the margins and the page marks itself (13 Nov 2026, 0.4); `format`, `scale` or `margin` fight the page's own `@page` rules.
- Browser pane captures to keep (12 Nov 2026): after `show_pane` a full-scale shot of a tab emulating 390x844 came back whole, cropped to its top-left or timed out, and a batched or scaled shot always cropped. For a look, re-apply `resize_window` and retry once; for files to keep, drive headless Chromium from the Bash tool with the global Playwright, loaded as `createRequire(import.meta.url)("playwright")` (an ESM `import` ignores `NODE_PATH`); its contexts give `colorScheme` and `reducedMotion`, so dark and reduced motion are proved by computed style.
- Playwright's element screenshot of a figure inside an inner scroller with `scroll-padding` came out clipped under a blank band: set the scroller's `scrollTop` yourself and make the viewport taller than the element. A page under `style-src 'self'` takes no `addStyleTag`, so clear its floating chrome by scrolling, not by hiding.
- `.x button { font: inherit }` weighs (0,1,1) and silently beat every one-class part's `font-size` on a `<button>` (tab labels drew at 17px, not 12px, and were cut): write a reset inside `:where()`. A wrapper's `> * { min-width: 0 }` beat a part's 44px `min-width` the same way; an in-page audit of every control's box caught it.
- A consumer's CSS is tried under the page's policy by serving it as a file of the page's own origin: `page.route("**/consumer.css", ...)` fulfils it, then a script adds a `<link rel="stylesheet">` to it (`style-src 'self'` allows that where it refuses `<style>` and `addStyleTag`) (0.7.40, the Desk's finding b).
- A sticky box is placed from the content edge of what scrolls it, not its padding edge, so `top: 0` in a pane padded 28px stops 28px down: write the room less the scroller's padding (`--amb-head-top`, 0.7.40, G4). Measure the scroller's own padding before trusting a `top`.
- A head cell of a stacked table that is visually hidden is `position: absolute`, so a `top` meant for sticky displaces it 52px: a stacking reset gives `top: auto` as well as `position: static` (0.7.40). The audit compares the stacked table's every box with and without the class.
- Chrome's `focus()` scrolls only the first time an element takes the focus (a repeat is a no-op), and WebKit's focus ignores `scroll-margin` though its `scrollIntoView` honours it: a control kept clear of a sticky head needs the margin and a `focusin` that asks for the scroll, and an audit of it uses a fresh element each time, in both engines (0.7.40). The margin is the head's room only where the scroller's scroll-padding holds the room above the head: a plain screen under a bar and a head taller than 52px are not held by it, so `headClear` measures the head (0.7.40, the review's H1).
- Chromium keeps an svg's own `color` under forced colours: a mark drawn in `currentColor` is set to a system colour in `@media (forced-colors: active)` beside its pseudo-element's, or it keeps a mood's ink against a palette that may be the opposite (0.7.40, the review's M1). An audit that reads the two parts of a mark as pixels reads each where only it is drawn: halves by rows overlap where the strokes meet.
- Playwright's `tap()` on a button that stands partly outside an `overflow-x: hidden` screen scrolls the screen sideways itself to reach it, a scroll of its own that an audit of "nothing moved sideways" would read as the part's: open such a head with `el.click()` from the page (0.7.40, the review's L1).
- In the specimen's index the first `.amb-tabbar` and the first `.amb-dock` in the document belong to a frame, not the page: read the page's own through the outermost shell, `document.querySelector(".amb-shell").querySelector(":scope > .amb-dock > .amb-tabbar")` (0.7.40).
- A line a head opens cannot span the head row when its cell is sticky (a positioned cell is the line's containing block), so a long table's lines narrow instead; where the audit needs a line that fits neither side it gives the Date head the Code head's explanation at 360px (0.7.40).
