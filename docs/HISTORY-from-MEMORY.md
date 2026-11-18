# Ambient MEMORY.md: version entries and republish record, cut 19 Nov 2026, re-cut 22 Nov 2026

Cut verbatim from `MEMORY.md` (the entries to 0.7.29 are also in `git log`, each version cut checked there; re-cut on 22 Nov 2026 from `main` at `73667ea`, adding 0.7.31 to 0.7.35 and the republish record to 0.7.35 as they stood there). One kept sentence (the 0.7.0 residuals) and one shortened republish line were written back into `MEMORY.md`.

- Version 0.7.35, 22 Nov 2026: G10 of Salt Desk's move (salt-command `docs/plan-desk-ambient.html`, his answer A5 of 22 Nov 2026): a to-do
  keeps up to three small quiet controls, the way there first, then what helps (`data-amb-copy` holding the whole message as sent, a link
  to a place in the app, `href="#orders"`, or to another app by its whole address, its words naming the app), and a to-do to Watch keeps
  links to look, never a button. With two or more shown, all quiet, they share their line from their words' width and a control that wraps
  takes its line (`.amb-task__acts:has(> .amb-pill:not([hidden]) ~ .amb-pill:not([hidden]))`, only shown pills counted); one control and
  an approval's pair are unchanged. The builder refuses a fourth, a filled pill beside another, two of one name, a control that is not a
  pill, a button on Watch, a link with no href or a stand-in one (`#`, `...`, `javascript:`), `target`, an empty copy (`=""` or bare) and a
  second row of controls on any task (prove 423 cases). The specimen's links are places in the page (`#rows`, `#orders`): the check refuses
  another origin there, so another app's address is in the ToDo rule's text only. No external-link glyph: the words name the app. Reviewed by an Opus stand-in at max (seven findings, all applied)
  and re-checked; the guide change tested on Haiku (first build passed). Built while 0.7.32 to 0.7.34 landed, so rebased over `ee7af18`.
- Version 0.7.33, 22 Nov 2026: the owner's word of 22 Nov 2026 in the place-head session, "And on laptop, the third row should be in the first
  row": in a working shell from 960px the place head's status stands in the bar's row, at its end beside the title (`.amb-shell--work .amb-head
  > .amb-status` absolute, by the bar's own measures, 12rem kept for the title); a phone keeps it as the head's second row. A status row whose
  children are all hidden takes no room; a glyph may lead `amb-status__text`. CSS only. Carried into salt-command with Salt Counter's version.
- Version 0.7.34, 22 Nov 2026: the owner's word of 22 Nov 2026 on Salt Counter's coins ("the letter inside the glyphs could work too", then
  "Every coin size"): a mark thumb's letter stands INSIDE its shape, a `text.amb-thumb__letter` on the shape's 24 grid cut out in the thumb's
  ground (`--amb-surface`), and the shape takes the thumb (24, 32, 40 and 52px in the 36, 44, 56 and 72px thumbs; it was 26, 24, 26 and 36).
  One letter is 10 on the grid, two 9 (`amb-thumb__letter--2`), three 7.2 (`amb-thumb__letter--3`, held to 13.5 on the grid by `textLength`), weight 700, the capitals centred by `translateY(.35em)` (an Opus stand-in review at max, three fixes applied): none is drawn under 12px, so one or two
  stand from 44px, three from 56px and none at 36px, and the builder refuses the rest. `amb-thumb__word`, the word under the shape, is
  retired and refused. `scripts/check.mjs` measures the letter as drawn, since its size is in grid units. No app's markup used the word but
  Salt's. Republished with 0.7.35 (versions 57 and 58). Carried into salt-command with its next version.
- Version 0.7.32, 22 Nov 2026: one head for every place of an app, for Salt Admin and Salt Counter (the owner's word and four answers of
  22 Nov 2026, salt-command `docs/plan-place-head.html`). `amb-hero--title` (the title alone, no room kept for an app bar), `amb-head` (row 1 the
  parts, row 2 the status, one height, `--amb-head-row` 52px), `amb-segment--slide` (the one sideways scroll, inside its own box, the pressed part kept
  in view, a cut end faded), `amb-status` (`__live`, `__time`, `__state` a quiet button whose `__label` alone gives way, `__flag`, `__text`, `__word`
  not drawn under 480px, `__end`), `amb-filter` (a list's pull-down; opens upward only where it fits, shuts on focus leaving, arrow keys;
  `--end`), `amb-lead`. A working shell with no app bar keeps a work screen's layout (pane room, the rail's no shadow, the cap). Reviewed by an Opus
  stand-in at max over two rounds (Ship); the guide change tested on Haiku. Carried into salt-command as v1563. G7 (several filters with one Clear)
  composes `amb-filter`.
- Version 0.7.31, 20 Nov 2026: a system explained, for Salt Command's page on its secrets and Workers (its gap:
  `amb-steps--path` refused a system flow for want of clock times and travel legs, and nothing drew an architecture).
  Two parts. A flow (`ol.amb-steps.amb-steps--flow`, Steps extended): each stop's head names its place and the time
  it is reached after the first (`0 s`, `+50 s`, `+4.3 min`, `+2 h`), and every stop but the last ends with its
  hand-off (`amb-step__hand`, 72 letters, one key); the slow stop is `is-slow` with the `Slow` warn chip, on the
  largest wait only. A diagram (`div.amb-diagram`, a fifth drawing of the chart frame): a 320-wide frame up to 480
  tall, 1 to 4 lanes as bands, 2 to 8 boxes 44 tall, 1 to 10 roads at right angles with per-drawing arrowheads
  (`<defs><marker id="X-head">`, so a dark card's arrow takes its own ink), numbered rings, filled where a key opens
  the road (`--locked`); its key a row a road, its boxes a table, both held to the drawing. Box words are on the
  drawing (unlike a map's) at 12 to 15px at any width. A key is named, never given (`[A-Z][A-Z0-9_]{1,31}`).
  Finished page `specimen/system.html` (`DocSystem`, Slate). 2608 pairs measured; prove 402 cases (64 new); shoot 77
  audits. Fable reviewed the design (14 findings, two High) and the built parts (five Low), each applied and
  re-checked. Haiku built a page from the guide alone, passing on run 3; its notes went into the guide.
  Republished as the Design System artifact the same day (below). Not pulled by Salt Command: its own session pulls.
- Version 0.7.29, 18 Nov 2026: a slider (`amb-slider`), the owner's word on Salt Admin's customer % ("a smooth slider that moves in steps of 5 rather than a long options list", for every personalised %). A native range in even steps, 44px tall: the track the field's edge colour, the thumb a 28px accent disc, the figure in words in `output.amb-slider__value` and `aria-valuetext`, the ends under the track; with `data-amb-unit` ambient.js says the figure as it moves, signed when the range runs below nought. A figure not set is a switch beside it, never a place on the track. Item 29 is kept. The builder refuses a bare range and a slider with no step, a value off it, or no words (prove 338 cases, 306 faults). Shot in Chromium light and dark at 390 only; not shot by `npm run shoot`, not reviewed by Fable, and the artifact is not republished.
- Version 0.7.28, 18 Nov 2026: in a working shell with room for panes a bar keeps the room one circle takes whenever the app bar holds a circle, shown or not, so a place with no + keeps its buttons where the other places have them.
- Version 0.7.27, 18 Nov 2026: in a working shell a plain split's outer columns start and end on the bar's edges too (Salt Counter's Home stood 16px inside its bar).
- Version 0.7.26, 18 Nov 2026: in a working shell with room for panes the app bar's circles stand on the panes' edge whether panes show or not (0.7.25 moved the bar and left the circles, so a circle stood on the bar's last pill on a part with no panes).
- Version 0.7.25, 18 Nov 2026: in a working shell with room for panes the bar and every block of a screen stand on the panes' edges whether panes show or not, so nothing moves sideways between a part with panes and one without; the bar's title and its line share a baseline; a tab with nothing behind it keeps the tabs' ink, its count alone dimmed; and the selector 0.7.24 broke is mended (a negative count edges its indicator again).
- Version 0.7.24, 18 Nov 2026: the bar's indicator keeps the quiet pill's edge (it read as disabled on the faint line) and, pressed, is ringed in the accent, since a well ground did not show on a dark page (the reviewer's re-check).
- Version 0.7.23, 18 Nov 2026: in a working shell's bar the status chip is a dot and its word with no ground, and a pill carrying aria-pressed is an indicator: a step quieter than the bar's move, pressed while its view is open, edged in the negative ink while it holds a negative count (Fable's review of Salt Admin's bar).
- Version 0.7.22, 18 Nov 2026: in a working shell a stack standing before shown panes (a notice, filters, a place's tabs) takes the panes' own edges, the rule Salt Admin's site layer wrote for itself until now, so an app reads none of Ambient's layout tokens to line its page up. Not yet reviewed by Fable as a part of Ambient; the artifact is not republished.
- Version 0.7.21, 18 Nov 2026: the working shell's bar measured on Salt Admin and Salt Counter and corrected: its two sides are the content's own in every case (a stack's 16px inset, or over panes the edge their cards stand on, `--amb-bar-l` and `--amb-bar-r`), so the bar, the tabs, the content and the app bar's last circle share one edge at 1000, 1180, 1440, 1536 and 1920; from 960px to 1200px its line takes a row of its own under the title; its line is the subhead size; a tab is 44px wide at least. Not yet reviewed by Fable as a part of Ambient; the artifact is not republished.
- Version 0.7.20, 18 Nov 2026: the working shell redrawn to the owner's four answers on Salt Admin's laptop layout ("so hectic"): the compact hero is a bar on the page's own ground, as wide as the content and closed by a hairline, with its time line and its cluster at the end before the app bar's circles; the mesh is a 4px strip along the top edge; `amb-segment--tabs` draws a place's parts as underlined text tabs across the content, so they never read as filter pills; `amb-tabbar__foot` is removed (the status's home is the bar). Nothing moves under 960px or outside `amb-shell--work`. 140 checks pass. The artifact is not republished.
- Version 0.7.19, 18 Nov 2026: a filled `amb-pill` is the accent in every mood and mode (the owner's answer "In Ambient, everywhere" to his "uncoloured pills"); `--amb-pill` stays for a chosen segment, step and key. Salt QR and the finance vault take it when they next pull. Not yet reviewed by Fable; the artifact is not republished.
- Version 0.7.18, 18 Nov 2026: `amb-pill--danger`, the commit that cannot be taken back (the owner's screenshot of Salt Admin's Undo sheet, whose action read as plain text). Not yet reviewed by Fable; the artifact is not republished.
- Version 0.7.17, 18 Nov 2026: in a working shell a plain `amb-split` takes the panes' columns (up to 440px, then the rest), so every place shares one grid (the owner's answer on Salt Counter's page grids). Not yet reviewed by Fable as a design; the Design System artifact is not republished.
- Version 0.7.16, 18 Nov 2026: a working shell (`amb-shell--work`), the owner's three answers on Salt Admin at a laptop's
  width (his screenshots: the hero 250px before any work, the rail's column empty under five rows, the queue's rows cut).
  Opt in, on the shell, from 960px: the compact hero is one row at the app bar's height (72px on Salt Admin, title at
  `--amb-text-title2`, the cluster at the end before the bar's circles), the rail's tab bar grows to the screen's foot,
  `amb-tabbar__foot` is drawn only there (the hero's time line then stands down), and the panes' queue is
  `minmax(280px, min(440px, 40%))`. Nothing moves under 960px or in a shell without the class, so Salt QR and the
  finance vault are unchanged until they opt in. Shown as the part "Working shell"; 140 checks and 71 audits pass. Not yet
  reviewed by Fable as a design, and the Design System artifact is not yet republished at 0.7.16.
- Version 0.7.15, 17 Nov 2026: the screen's bleed counts the mini only while it shows (R27b, from the moderator, after
  the redraw measured 84px of empty ground under a foot on the live Counter), on branch `parts/bleed-mini`, merged to `main`.
  In a shell `--amb-bleed` is `--amb-foot-mini` plus the tab bar's room (`.amb-shell`, beside the `--amb-foot-mini` rule); the
  `:root` token keeps the mini and is the fallback outside a shell, and an override of it on `:root` no longer reaches inside a
  shell. Every shell sets `--amb-foot-mini: 0px` first, so a nested shell never inherits an outer mini. The save bar's room takes
  the mini's share off the bleed (166px as before). At 390: no mini or a hidden one 98px, a foot at its scroll's end 24px above
  the tab bar (was 84px); a shown mini 158px and 24px, unchanged. Fable: Ship, three notes applied and re-checked.
- Version 0.7.14, 17 Nov 2026: a hidden mini bar keeps no room (R27, from the moderator), on branch `parts/mini-hidden`,
  merged to `main`. The one rule keyed on the mini, `--amb-foot-mini`, reads `.amb-mini:not([hidden])`; `--amb-bleed` was left
  constant, which 0.7.15 corrected. The builder lets a save bar stand beside a hidden mini. Fable:
  Ship, one wording note applied and re-checked. Prove 333 cases; shoot 71 audits (under 0.7.13 a hidden mini lifted the
  foot and the scroll padding by 60px).
- Version 0.7.13, 17 Nov 2026: a hidden save bar keeps no room (found by Fable in the Salt redraw), on branch
  `parts/savebar-hidden`, merged to `main`. Both room rules read `.amb-savebar:not([hidden]) + .amb-tabbar`; only the
  `hidden` attribute is read, and leaving the bar out of the dock (Salt's markup) still works. The builder lets a hidden
  bar stand beside a foot or a mini bar. Fable reviewed (five Low, all applied) and re-checked: Ship. Prove 332 cases;
  shoot 70 audits (under 0.7.12 a hidden bar left the record 98px short of the foot).
- Version 0.7.12, 17 Nov 2026: a fold (R26, from Fable's review of the Salt redraw), on branch `parts/fold`, merged
  to `main`. One part, extended: `details.amb-disclose.amb-disclose--fold` stands in a stack, its head a section's head
  with the turning chevron (`summary.amb-disclose__head` > `.amb-disclose__title` h2-h4 or span, then the mark), its
  body (`div.amb-disclose__body`) rows to tap, words, or a pill as wide as its words. amb-more was not given a chevron:
  its drawer holds facts, not actions. Never in a settings group, on a paper or in a fold. Fable reviewed (two Medium,
  six Low, all applied) and re-checked: Ship. Prove: 330 cases, 301 faults; shoot 69 audits.
- Version 0.7.11, 17 Nov 2026: the app bar's ends on the card edges in panes (the owner's answer through the
  moderator), on branch `parts/bar-ends`, merged to `main`. From 960px in panes the bar's first item stands over the
  queue's card and its last circle over the record's, beside a rail or not, with the page box or not (its side falls back
  to 0 below 1080px); phones and screens without panes keep 16px. The 0.7.3 page audit now reads the bar's end on the
  card edge. Fable re-checked its own R24 finding: two gaps (the page side undefined from 960 to 1079px; a page shell
  with no rail) applied, then Ship.
- Version 0.7.10, 16 Nov 2026: R24 and R25 of the Salt move, on branch `parts/pane-room`, merged to `main`. R24:
  in panes from 960px a pane's outer side carries `--amb-pane-room` (20px) in place of the stack's 16px, so the queue's
  first card stands 20px from the rail (0.7.9 read 36px against live Salt Admin's 20px); the record's card on its column's
  edge, never nearer the screen's edge than 20px; the save bar on that edge. R25, superseding 0.7.9's one shadow (his
  fix of 16 Nov 2026, Salt v1523): on a work screen no card casts a drop shadow (pane, task, settings group, verdict,
  tile, plate, strip, bank card; a code's field keeps a hairline), nor from 960px the rail's bars and the save bar,
  which keep their inset highlight; the dock and save bar on a phone, a sheet, a menu and a toast keep the float. The
  catalogue restores the document look in specimen.css. Open with the moderator: the app bar's ends against the cards
  (its last circle +4px past the record's card without the page box, 16px short with it), recorded by the room audit.
  Fable reviewed R24 (Ship), then R24's fixes and R25 (two Medium, two Low, all applied) and re-checked: Ship.
  Shoot 68 audits.
- Version 0.7.9, 16 Nov 2026: the work screen's look (R21 to R23, the owner's answers of 16 Nov 2026, built on Salt
  as v1522), on branch `parts/work-look`, merged to `main`. On a docked screen in a shell with an app bar, bounded by
  `@scope` at the next shell: one shadow (a tile or a plate none, a pane, task, settings group or verdict inside another
  none), panes and blocks 14px apart (`--amb-pane-gap`, off the 4px grid by his answer). The cap: ambient.js marks the
  shell `data-amb-moved` once its hero has passed under the bar, or with no hero once it or a pane under the bar has
  moved (re-read on resize, pageshow, any hidden change and load), and the screen is clipped from the bar's middle.
  With no hero the screen, or panes standing first, open a bar and 20px down (`--amb-bar-h`); from 960px the panes have
  room at their outer sides (`--amb-pane-room`). Every rail stands 24px above the foot (`--amb-rail-foot`) and 20px from
  its column (`--amb-rail-gap`). The catalogue (#top) restores the document look in specimen.css. Fable reviewed (two
  High, five Medium, five Low, all applied) and re-checked: Ship. Shoot 66 audits.
- Version 0.7.8, 16 Nov 2026: nested places (R20 of the Salt move), on branch `parts/nested-places`, merged to
  `main`. A place may hold places, its parts, three deep at most; one part shown at each step; a split may stand among a
  place's parts as one of them (never a place itself). The panes take the screen only while every place in the chain
  and the split are shown (`.amb-screen:is(:has(> S, > P > S), :where(:has(deeper)))`, its weight fixed whatever the
  depth; the save bar's rail rule raised to (0,7,0)). Filters or a notice stand only straight before the split. The
  foot's ground under the dock keys on the last shown sibling, and its drawing rules now weigh nothing, which also
  fixed an older fault: at 1180 the ground was drawn and the foot rested 74px above its pane's foot. Fable reviewed
  (one High, two Medium, three Low, all applied) and re-checked: Ship. Prove: 318 cases, 292 faults; shoot 65 audits.
- Version 0.7.7, 16 Nov 2026: the sheet is a card in the middle from 720px again, on branch `parts/sheet-card`,
  merged to `main`. Its two rules were keyed to the shell's container, and a sheet stands after the shell, so they never
  applied and every sheet was a 560px bottom sheet at every width. They now read the window (`@media`), with the card's
  own starting style. The card is 480px, 440px inside, so a table in it still stacks. It keeps 20px at its foot (no safe-area
  padding) and stays 48px clear of the window; a full card is min(720px, the window less 96px). The shoot reads it at
  390, 1180, 1440 and 1180x600. Fable reviewed (one Medium, two Low, all applied) and re-checked: Ship.
- Version 0.7.6, 16 Nov 2026: four small parts for the Salt move (R16 to R19), on branch `parts/salt-move-5`, merged
  to `main`. An option may lead with a glyph (`svg.amb-option__glyph` straight after the mark, aria-hidden, in the ink,
  on every option or none). A sheet is a container of its own (`container: amb / inline-size`): it stands after the
  shell, so no container query reached its contents before; a stacking table now stacks in it, and on a phone of 360px
  or less a choice, a row and a setting close up. Filters (`amb-segment--wrap`) take their row, uncapped. A chip in a
  segment option keeps the ink (ink-3 when dimmed). Fable reviewed (two Medium, five Low; six applied) and re-checked:
  Ship. Prove: 306 cases, 285 faults; shoot 63 audits.
- Version 0.7.5, 16 Nov 2026: five more parts for the Salt move (R11 to R15), on branch `parts/salt-move-4`, merged to
  `main`. Places: `div.amb-place` straight in the screen after its hero, one shown and the rest `hidden`, drawn as
  `display: contents`, so a split of panes in the place shown fills the screen. A chip's dot takes the chip's tone (a
  plain glass chip keeps the green live mark). A save bar stands in the dock straight before the tab bar: a peek over it
  on a phone, from 960px at the screen's foot beside the rail on the content's edge, the screen keeping its room; never
  beside a mini bar or with a foot on the screen; its status line one line. A dimmed filter: `aria-disabled="true"`,
  never pressed, count 0, the third ink; ambient.js leaves it unpressed. A fifth to-do state, Watch: plain, no rule, no
  control, not counted in All. Fable reviewed (three Medium, five Low, all applied) and re-checked: Ship.
  Prove: 300 cases, 280 faults; shoot 62 audits.
- Version 0.7.4, 16 Nov 2026: a row that opens (R10 of the Salt move), on branch `parts/salt-move-3`, merged to `main`.
  `<details class="amb-disclose" name="...">` in a group of settings: the question a `summary.amb-setting` ending in the turning
  chevron (`amb-disclose__mark`), the answer one or two `p.amb-disclose__text`, 280 letters at most; one name a group,
  never shared with another group, one open at most; never on a paper. A row of settings now draws its focus ring
  inside it (`outline-offset: -2px`). The shoot reads it by keyboard, at 320px and with reduced motion. Fable
  reviewed (two Medium, seven Low, all applied) and re-checked: Ship. Prove: 282 cases, 265 faults.
- Version 0.7.3, 16 Nov 2026: three more parts the Salt move asked for, on branch `parts/salt-move-2`, merged to
  `main`. Adds; alters nothing drawn, but the screen's right inset is now a variable (`--amb-inset-r`) as its left
  one was, read by the hero's bleed and the document hero's padding, the same value as before. The bell glyph
  (`amb-bell`, 38 in all). A call in the app bar (`amb-pill amb-pill--bar`: the circle's glass and ink, a word or two,
  before the circle it belongs to, one a bar, no glass chip beside it; the builder refuses each fault by name).
  One page width (`amb-shell--page` on the shell; tokens `--amb-page-max` 1376px and `--amb-page-gutter` 18px): from
  a 1080px shell the bar's ends, the screen's insets and the rail are held to one box, min(width less 36px, 1376px),
  centred, the ground and mesh the whole width; a side safe area counts towards the gutter. The shoot reads the box
  off the work screen at 1080, 1180, 1440 and 1920 (1044, 1144, 1376, 1376px). Fable reviewed (five Low, four applied,
  the 18px step at 1080px kept as Salt's own rule; its residual on the bar's safe area applied) and re-checked: Ship.
  Prove: 270 cases, 254 faults. Not republished as the Design System artifact.
- Version 0.7.2, 16 Nov 2026: the parts the Salt apps' move asked for (Salt Counter and Salt Admin move together,
  the owner's choice of 15 Nov 2026), built by the parts session on branch `parts/salt-move` and merged to `main`.
  It adds and does not alter, but for one selector made narrower (the large-text rule that hides a tab's word
  leaves its count alone). A tab's count (`amb-tab__count`, `aria-hidden`, the tab's whole name in `aria-label`,
  "Orders, 3 waiting": hidden words gave "Orders , 3 waiting" in Edge and WebKit, since a flex item's text is
  joined with a space); an accent badge clear of the glyph on the tab bar, ringed in the bar's ground, the plain
  figure on the rail. A mark thumb (`amb-thumb--mark` on a ringed thumb: the app's own shape as path data, in the
  ink, filling the thumb; since 0.7.34 its letter INSIDE the shape, a `text.amb-thumb__letter` on the 24 grid cut out in the
  thumb's ground, one or two letters from 44px, three from 56px, none at 36px; the word under the shape,
  `amb-thumb__word`, is retired, the owner's word of 22 Nov 2026) and two thumb sizes for any thumb, `amb-thumb--md` 44px
  and `amb-thumb--lg` 72px. A week of open hours (`ol.amb-week` in a chart: a bar a day in hours,
  viewBox 0 0 24 1; a close past midnight carries a strip, y 0.3 height 0.4, to the next day, whose words open
  "Until 02:00 from Fri, then ..."; dated days after Sun, the first `amb-week__dated`); the builder reads every bar
  against its words and each strip against the night before. A stepper that walks a list (`data-amb-values` on its
  field, step any; the arrow keys walk it; each move fires `amb:change`, and so does the plain stepper's now). A
  rating (`fieldset.amb-rating`, five radios under 44px stars; shown as `amb-rating--shown`, "4 of 5 stars").
  Seven glyphs (37 in all): inbox, person, people, edit, store, tag, star. 2472 pairs measured, none under its
  floor. The builder refuses each new part drawn wrong (prove: 260 cases, 244 faults, 25 of them new, 16 pages that stand). Fable reviewed the
  design from the shots (nine findings, four Medium: the badge on the glyph, a carried day's words saying Closed
  under an open strip, the open day's bar losing its closed hours on the well, a kind-filled shape, which was cut)
  and re-checked its own findings: "Ship". Not propagated: the Salt session pulls it by its own tool. Not
  republished as the Design System artifact (once at the end of the move, or on request). Not verified: the rating
  and the count in Firefox; a Haiku test of the new part pages.
- Version 0.7.1, 15 Nov 2026: Choice serves a decision in a document. Built on the pushed 0.7.0
  (`406f43b`), committed on `main` and pushed the same day. It closes a gap the vault session
  logged on 14 Nov 2026: a document had no part for a decision put to the reader, and the figure
  rule forced made-up figures on choices of policy. Choice was extended, not doubled. Fable
  reviewed its design (five findings, all applied and re-checked: ship). Not propagated: each app
  pulls it by its own rules. The Design System artifact was republished once for both releases on
  15 Nov 2026 (its Versions 20 and 21, built at `27cbcde`: sixteen files changed or added over
  the live 0.6.0, then the index, whose `lastChange` names 0.7.0 and 0.7.1); twelve of the sixteen
  were read back and match the build byte for byte. To find what changed without reading 171
  live files, the 0.6.0 artifact was rebuilt from `36943b9` in a detached worktree, held against
  the live listing's sizes and three live files, and diffed against the new build. Not verified:
  the chosen option on paper; the artifact's page in a browser.
- Version 0.7.0 "Salt", 14 and 15 Nov 2026: committed on `main` (`b5b10ca`, then the reviews'
  revisions on top, `8133201` the last) and pushed on 15 Nov 2026 after Fable's review said Ship (an
  Opus stand-in reviewed it twice while Fable was rate-limited; Fable then found seven, all closed on
  its re-check). Two residuals Fable named, recorded and not fixed: dark teal (kind 6, no book holds it
  yet) is `#f4fffb`, white in effect and 1.44:1 from the dark indigo, so look again when a sixth book
  takes it; dark salt against rose for a deuteranope stands apart by lightness alone (1.37:1, CIEDE2000
  8.9), carried by the names in ink. Not yet propagated or published at the push. The
  owner decided on 14 Nov 2026 that his Salt apps move onto Ambient, Salt Admin first, and answered:
  five book hues on marks only, light and dark follow the device. 0.7 adds the two jobs Salt Admin
  draws that Ambient lacked. Kinds: `KINDS` in `src/palette.mjs`, six seeds on a ladder of contrast
  against the base, a surface, a raised face and a well (rung 0 the edge's 3.1:1, each rung 1.45
  further: rung 2, 6.52:1, is as far as the dark flame needs and under INK, and rung 3, 9.45:1, within
  reach of the grounds; any step from about 1.443 to 1.458 does both), rungs set PER MODE, every eye
  (normal vision, a deuteranope's and a protanope's, `seen()` in `scripts/colour.mjs`: Machado,
  Oliveira and Fernandes 2009, full severity, on linear sRGB; CIEDE2000 proved on Sharma's published
  pairs) held by `measure()` to three rules: a kind 1.3:1 from pos, neg and warn by lightness, or 12
  apart in CIEDE2000 where it shares a state's lightness; two kinds, whatever their rungs, 1.3:1 apart
  or MARK (18) apart where that eye sees them within it (the second review, 15 Nov 2026: the salt and
  the dark flame both on the top rung read as one near-white mark at 8px, CIEDE2000 23; 18 is half as
  far again as a swatch's 12, an estimate after Stone, Szafir and Setlur 2014 on colour difference by
  size); and one kind at most at INK (7:1, secondary text's target) or more from the grounds, where a
  mark reads as the ink. Mutations of each fail the build. Placed (Lagoon's hexes): light, the gold
  `#a37f38` and rose `#af7296` on rung 0, kind 1 `#676b6e` on 1, the indigo `#454d8d` and teal
  `#005d4c` on 2, the flame `#6a2300` on 3, a deep brick and the one near the ink; dark, the gold
  `#b18d45` and rose `#be7fa3` on 0, kind 1 `#adb2b4` on 1, the indigo `#cad2ff` and flame `#ffc8b4`
  on 2, the teal `#f4fffb` on 3, near-white and the one near the ink. A device that changes mode
  changes the gas mark from a deep brick to a pale peach, and the teal from a deep teal to near-white:
  both follow from the bands where they clear every state for every eye (the flame only at 3.25:1 or
  under or 9.15:1 or over in light and 6.45:1 or over in dark; the teal at 4.95:1 or over in dark,
  off neg for a protanope, and never on the flame's rung). Kind 1 is the salt coin `#e4e9ec` again, a
  mid grey alone on its rung in both modes, 1.34:1 from the line-field in light and 1.44:1 in dark.
  Lowest by rung, all moods: 3.10, 4.49, 6.51 and 9.45:1; kinds on different rungs 1.43:1 or more
  apart; the nearest two kinds come for any eye is the light flame and teal, 1.25:1 and 19.9 for a
  deuteranope; the nearest a kind comes to a state for a dichromat is 1.30:1 by lightness, or 14.2
  by hue where they share one. There is no exception: every pair of kinds holds for every eye. The
  specimen's Kinds panels say each rung a mode uses, what a dichromat sees and which kind stands near
  the ink. Tokens `--amb-kind-1` to
  `--amb-kind-6`; `amb-kind-N` sets `--amb-kind`, which colours a plain chip's dot, 8px (not a glass
  chip's: its ground is the mesh), and the 2px ring of `amb-thumb--ring` (a thumb on the surface for
  an app's own drawing; with no kind the hairline, `--amb-line`). Panes (`amb-split--panes`, the
  owner's word of 5 Nov 2026: like Mail or Messages on a Mac): from 960px wide and 640px tall (a
  height media query inside the container query: a shell is a container of its width alone) the
  screen holds still (a flex column, chosen by `:has()`), the hero keeps its place, the queue is
  280 to 340px and gives way first (at most 45% of the split, so at 960 by 640 it is 310px against the
  record's 354), and each stack scrolls on its own under a 24px fade of the base where it meets the
  hero, with a scroll padding so a control the keyboard takes to rests below the fade; shorter or
  narrower, the screen scrolls as one. A stack of filters or a notice may stand between the hero and
  the split, and a pane may be `form.amb-stack`, its foot's pill then `type="submit"`. The foot
  (`amb-foot`): the record's one main action, its pill over a fade of the base behind it (clear to the
  ground over the pill's height, then the ground, across the stack's full width: no box, no edge), so
  the base is the one ground the pill meets (measured); it lets taps through its fade
  (`pointer-events` none, its child auto, as the app bar and the dock); in a pane 24px from its foot,
  on a phone its box meets the dock, its pill stands 12px above it, and where its record ends the
  screen the base runs on under the dock to the screen's foot (its `::after`, which takes the taps
  meant for what it hides); scrolled to its end the stack's last part rests clear above the fade. The
  shoot reads it at 390, 960 by 640, 1180, 1440, 1920 by 1080 and 1180 by 560, in Edge and WebKit.
  2320 pairs measured (1616 by contrast, 56 a kind against a state at its lightness by hue, and 648
  as a deuteranope or a protanope sees a kind against a state, or as any eye sees two kinds), none
  under its floor; every pair and token of 0.6 is unchanged. A ringed thumb holding a payment code is
  refused (its 2px ring would eat into the code's frame). The builder has 16 new refusals (prove: 227 cases, 212 faults, 15
  pages that stand), and `scripts/propagate.mjs` a third consumer, `salt-command` (pull
  `tools/ambientsync.mjs`, then `node tools/stmt-style.mjs --sync` and `npm run build`), skipped
  until that tool exists and names ambient-ds. It adds and does not alter: the diff of
  `src/ambient.css` removes no line of 0.6. Haiku built from the first 0.7 guide and the builder
  passed it first time, with no refusal (run by the director's session, 14 Nov 2026); the review's
  revision of the guide (W2 numbered, the panes' allowances) is not re-tested.
- Version 0.6.0 "Places", 14 Nov 2026 (`main@36943b9`), the last release of the consolidation plan:
  0.5.0 plus the parts of a place, taken from Afif Studio as jobs. A map (`div.amb-map` holding
  `svg.amb-map__drawing`, always `viewBox="0 0 320 240"`, x from the west, y from the north, north
  up, not to scale) is a fourth drawing of the chart frame (`figure.amb-chart`, its title and note,
  the map, its key, its basis): water (`amb-map__water`, a polygon or a river's polyline), roads and
  streets (the line-field, 4px and 2px, non-scaling), one route (`amb-map__route`, the accent as a
  line of dots, mark to mark), the stay (the one solid disc) and places (numbered rings, `r="12"`,
  numbers 1 to 12, nearest first). Land and water scale with the map; a mark is counter-scaled by
  `scale(tan(atan2(320px, 100cqi)))` on the map's own container, so it is 24px at any width (proved
  in Edge and WebKit by the shoot). The key (`ol.amb-list.amb-list--keyed`, rows of `amb-row` led by
  `amb-key`, `--stay`, `--route`; distance in `amb-row__amount`, time in `amb-row__time`) stands
  beside the map from about 580px. A path of stops (`amb-steps--path`): the steps, a time over each
  stop (`amb-step__date` holding `HH:MM`) and a leg pill (`amb-step__leg`, `8 min walk, 650 m`) under
  every stop but the last, the connector dashed. A Wi-Fi card (`amb-wifi`): a plate, then one
  `amb-codeframe` a band, two at most; the code is drawn by the page as `svg.amb-codeframe__code`
  (`viewBox="-4 -4 N+8 N+8"`, its own four-module quiet zone; fill `--amb-qr-ink`). One new colour,
  `--amb-water`, solved per mood and mode in `build-tokens.mjs` from `MAP` in `src/palette.mjs`: a
  fixed blue set darker than the land (a surface) up to 1.32:1, and only as far as a road, the route,
  a ring and the stay's disc hold 3:1 on it (light 1.26 to 1.29, dark 1.30 to 1.31): 1216 pairs, none
  under its floor. No icon added (30). One finished stay brief (`specimen/stay.html`, two real join
  codes made with segno and decoded, `specimen/wifi.json`). It adds and does not alter: the diff of
  `src/ambient.css` removes no line of 0.5.
- Version 0.5.0 "Work", 14 Nov 2026 (`main@6a48f03`): 0.4.0 plus the parts of an app's working
  screens, taken from Salt Commodities as jobs. A task card (`amb-task`): an approval (kind
  `Approval`, one, two or four `amb-stat` figures, a line of reasons, flags as warn chips, the
  small pill approves and the quiet pill refuses, then `amb-task__decided` with `Approved` or
  `Refused`) or a to-do (the action register's four words, Overdue, Due, Open, Done, with a rule
  down its edge in the same tone; Done's rule is the quiet line-field). An inbox row (the row,
  whole, with `amb-row__trail--stack`, an age `12 min` and one action word). A journal
  (`amb-journal`, newest first, `DD Mon YYYY, HH:MM` with its datetime). A thread (`amb-thread`,
  `amb-msg` and `--mine`, Sending, Sent, Not sent with is-error and Send again; never read) and
  `amb-compose`. One-time code (`amb-input--code`, type text, no maxlength; ambient.js strips
  spaces and hyphens). A stepper (`amb-stepper`, `data-amb-step`, held to min and max by
  ambient.js). A select (`amb-select`, the chevron icon). Filters (`amb-segment--wrap`, the
  segment wrapping, each counted; `All` counts what still waits). A choice with its figure
  (`amb-options`, `amb-option`, real radios). From 0.7.1 the same part is a decision in a
  document: a figure on every option or on none (a choice of policy says what each brings in its
  one line), a state line after the last option that opens with `Decided`, `Proposed` or `Saved`
  in `strong` (required in a document), and a record (`amb-options--record`, every radio
  disabled) for a page that saves nothing, in which only the option in force keeps its mark and
  nothing dims. In a document and in a record the legend is the question, at 16px in the ink. Settings (`amb-settings`, head, list of
  `amb-setting` rows, actions are `amb-action` rows, at most one foot). Three icons: minus, send,
  chevron (30 in all). A stack holds its own `amb-section` headings and lists level with its parts.
  1136 pairs measured, none under its floor. One finished work screen (`specimen/work.html`): one
  Flare shell with a rail, the queue beside the open order, its code sheet in the shell's mood. It
  adds and does not alter: the diff of `src/` since 0.4 removes only the token file's version line.
- Version 0.4.0 "Decks and print", 13 Nov 2026 (`main@ec83516`): 0.3.0 plus a deck and a paper.
  A slide (`section.amb-slide` in the page's one `.amb-deck`) is a face drawn at 960 by 540 that
  takes `zoom: tan(atan2(100cqi, 960px))` from its frame once the frame is 960px wide, so it
  scales as one and no script sets a size; zoom lays the face out again, so an over-full slide
  grows and is never cut; under 960px nothing is scaled down and the face grows. The face is a
  container named `amb`, so every part lays out on it as in a shell 864px wide. A cover
  (`amb-slide--cover`, the document's headline on the mesh) and a section break
  (`amb-slide--break`, on the well). A paper (`.amb-paper`) is a sheet as wide as A4 with a
  running head (`.amb-paper__head`, two spans) and an optional cover (`amb-hero--cover`). Print
  is `@media print` and three named `@page` rules in `src/ambient.css` alone: light whatever
  the device, the shell unclipped, the sheet a table so its head repeats as a header group, page
  marks from the margin box (`2 of 6`, the cover counted, Edge and Chrome only), a slide on a
  page 13.333in by 7.5in whose spacing gives way by up to 52px before its foot runs on. Paper is
  a surface (white in every light mood), so no new ground: 16 new pairs, 1056 measured, none
  under its floor. Two finished pages in the specimen (`specimen/deck.html`,
  `specimen/paper.html`). It adds and does not alter: the diff of `src/ambient.css` removes no
  line of 0.3.
- Version 0.3.0 "Data", 13 Nov 2026 (`main@9ef4201`): 0.2.0 plus a page of data. A chart is an
  inline SVG in the data's own units (the viewBox as wide as the points are many and as tall as
  the axis, one group turning it the right way up), so a bar's `height` and a line's `points` are
  the figures themselves: attributes, never a style, so the content policy never sees them. Parts:
  bars from a true zero (one series, or two side by side with a gap), lines (one to four, each its
  own make of line), a share bar, a legend, a calendar strip, a rates strip (`amb-tiles--strip`),
  the large figure (`amb-tile--lead`), the provisional figure (`amb-prov`), and a dashboard
  (`amb-dash` of tiles and `section.amb-pane`). Four series colours a mood and mode
  (`amb-series-1` to `-4`), solved on a contrast ladder against the base, a surface and a well
  and measured: 1040 pairs, none under its floor. One finished dashboard in the specimen
  (`specimen/dashboard.html`). It adds and does not alter: the diff of `src/ambient.css` and of
  the tokens removes no line of 0.2.
- Version 0.2.0 "Pages", 12 Nov 2026: 0.1.2 plus the document parts (the headline, contents,
  sections, prose, the four evidence words, a source, a basis, the financial table, before and
  after, the action register, a verdict, findings, steps, a timeline, change marks) and two
  finished documents in the specimen (`specimen/report.html`, `specimen/plan.html`). It adds and
  does not alter: no part an app carries changed its markup or a value, and no new colour pair
  is drawn (920 pairs measured, as before). Repo `maakmal97/ambient-ds` (private), branch `main`.
- Published as a Design System artifact: https://claude.ai/artifact/7rMtxFQczCQ5ghfa4JZFAb
  (built by `npm run artifact -- <dir>`; see `CLAUDE.md` section 6). It stands at 0.7.8, built
  from `main@0bb97c5` and republished on 16 Nov 2026 (versions 24 and 25: five files over 0.7.7, the
  guide, Shell, Foot, the stylesheet and the tokens; read back equal). Before that, 0.7.7 from `main@6676f11`
  (versions 22 and 23, the index's `lastChange` naming 0.7.2 to 0.7.7): 72 parts, 12 screens, 7 finished pages. 116 files sent over the live
  0.7.1 (`27cbcde`): 102 changed, 14 new (seven parts). The live files were held against a rebuild
  of `27cbcde` (ten sizes and two files equal) before sending, and three were read back equal after.
  Then the docs-only `bc5d20d` (versions 26 and 27: the guide, Shell and the tokens' stamp; `.amb-place` listed
  among what stands straight in a screen). Then 0.7.9 from `b41ecb5` (versions 29 and 30: the guide, Shell, the stylesheet, the script and the tokens; read
  back equal). Then the rules-only `471bbfd` (versions 31 and 32: a place's own segment before its child places; the guide, Shell
  and the tokens' stamp). Then 0.7.10 from `212f3e3` (versions 33 and 34: the guide, Shell, the stylesheet and the tokens; read back
  equal). Then 0.7.11 from `9a291eb` (versions 36 and 37: the guide, Shell, the stylesheet and the tokens; read back
  equal). Then 0.7.12 from `d3023de` (versions 39 and 40: the guide, Blurb, Disclose and its preview, the stylesheet and
  the tokens; read back equal). Then 0.7.13 from `3e69d53` (versions 41 and 42: the guide, Shell, the stylesheet and the tokens; read back
  equal). Then 0.7.14 from `496524c` (versions 44 and 45: the guide, Shell, the stylesheet and the tokens; read back
  equal). Then 0.7.15 from `5b5bdd2` (versions 46 and 47: the guide, Shell, the stylesheet and the tokens; read back
  equal). Then 0.7.31 from `64f6d83` on 20 Nov 2026 (versions 50 and 51: 34 files over 0.7.15, 26 changed and 8 new, Flow, Diagram,
  DocSystem and the never-published Slider among them; ten live sizes held against a rebuild of `5b5bdd2` first, three files
  read back equal after; the index's `lastChange` names 0.7.31 and 0.7.16 to 0.7.30). Then 0.7.32 from `314ac37` on 22 Nov 2026 (versions 53 and 54: 10 files, 6 changed and 4 new, PlaceHead and Filter; diffed
  against a rebuild of `e0ac7d5`, whose live tokens differed only in `meta.ref`; the index's `lastChange` names 0.7.32). The published commit to
  diff against next was `314ac37`; then 0.7.33 from `2dc441a` on 22 Nov 2026 (versions 55 and 56: the guide, PlaceHead, the stylesheet and
  the tokens; the index's `lastChange` names 0.7.33); then 0.7.35 with 0.7.34 from `2f48d6d` on 22 Nov 2026 (versions 57 and 58: 103 files,
  every preview for its demo script, the guide, MarkThumb, ToDo and WorkScreen, the stylesheet and the tokens; nine live files held against a
  rebuild of `2dc441a` first, equal but for the tokens' `meta.ref`; two read back equal after; the index's `lastChange` names 0.7.35 and
  0.7.34). The published commit to diff against next is `2f48d6d`. 0.7.4's specimen named its help group
  `spec-help`, which the artifact build refuses, and nothing caught it until the republish (fixed
  in `6676f11`). Since 16 Nov 2026 `npm run check` builds the artifact too (`build-artifact.mjs
  --check`, a temporary folder removed pass or fail), so such a fault fails the check. The
  consolidation plan at its own link (version 7, titled "Ambient Consolidation") was rebuilt the
  same day from `docs/plan/consolidation.body.html`, with 0.6 marked done: every release of the plan
  is done, and what is left is the move of the apps and the two retirements.
