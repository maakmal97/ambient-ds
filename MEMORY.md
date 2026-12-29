# Ambient: current facts

Short on purpose: this file is read into every session. What a version changed goes in `docs/HISTORY.md`, newest first, never here. Why an
older part is as it is: search `docs/HISTORY-to-0.7.83.md` for its class.

## State

- Version: `package.json`. One line a version: `git log --oneline`. Proofs and what each left unproved: `docs/HISTORY.md`.
- Ambient is the owner's main design system (his word, 12 Nov 2026), taking over from Afif Studio and Salt Commodities. Every app has moved.
  The plan is carried out (`docs/plan/consolidation.body.html`, evidence in `docs/audits/`): Afif Studio was deleted on 28 Dec 2026, on
  his typed yes, and nothing reads salt-ds since the same day. Its repository is archived, as the record.
- Published as a Design System artifact: https://claude.ai/artifact/7rMtxFQczCQ5ghfa4JZFAb (CLAUDE.md section 6). Its own
  `project/design-system.json`, `lastChange`, names the commit it was built from: diff against that.
- Consumers pull for themselves, each by its own tool and lock file: Salt Command (Salt Desk, Salt Admin, Salt Counter), Money QR
  (`qr-command`), the vault (`money-vault`) and Stay Ledger, a folder of `claude-code` (`projects/stay-ledger`) and no repository of its own; its
  move began on 27 Dec 2026. What each carries: its `tools/ambient.lock.json`.
- The computer was lost on 17 Dec 2026 and there is none. Night Clock, a screensaver that took the dark tokens, stood on it, and so did the
  weekly `tooling-review` page: no schedule in the cloud builds that page (read 27 Dec 2026). Neither needs anything until he has one.
- A page whose markup carries `scope="colgroup"` heads (0.7.43 to 0.7.83) still draws; the builder asks for `scope="col"` since 0.7.84.
- A slide's table with a cell over 40 letters and no held columns warns (0.7.87), so that decks already built still build.
- Two tables that share their heads warn and do not refuse (0.7.47). Owed: a refusal once the older pages carry `amb-table--even`.
- `--amb-under` is always nothing since 0.7.95 and no part reads it. Owed: take it out once Money QR's `app.css` no longer pads by it.

## Decisions (the owner's)

- The apps stand in four groups, one mood a group on their icons ("One colour per group", 27 Dec 2026): Salt Desk, Salt Admin and Salt Counter
  on Flare; Money QR and Money Vault (Salt QR and Vault until that day, his choice) on Lagoon; iCloud Mail, Yahoo Mail and Stay Ledger on
  Dusk; Ambient's own pages on Slate. The repositories and the components `ScreenSaltQR...` keep their names. An icon's mood is not the app's.
- Name Ambient; prefix `amb-` for classes and `--amb-` for tokens. System font stack, no font file. Light and soft dark.
- Moods follow the rails, then the account kinds: Lagoon, Flare, Dusk; and Slate for the system at rest. A card may keep its dark face in
  a light page (`data-theme="dark"` on `.amb-card`).
- Money QR's thumb stays 56px. An element thumb's word and figure are 9px in it ("Yes, tiny at 9px", 20 Dec 2026).
- The consolidation: Afif Studio is deleted and Salt Commodities retired (28 Dec 2026). Skye Renewables stays and is
  maintained; Ambient learns its craft and never takes its brand. The best of each is taken, adjusted to Ambient's rules.
- On Salt Admin, Salt Desk and Salt Counter each person chooses the mood and the mode, asked once and kept (his word of 27 Dec 2026), by name on every
  surface. The heat of the market no longer colours a screen: staff screens say it in a word. Heat is never good or bad.
- A wide table scrolls sideways in its own frame ("Stack, two scroll", then "Yes, extend A3" to a statement in column groups).
- An agenda is a grid of seven from 820px of its own width. A book's line on Next 30 days may take its kind's hue; Ambient's own charts
  take no kind.
- **"Raise all of Ambient"** (29 Dec 2026, 0.8.0), after he asked for a flagship "consistent with the entire design system": the light is
  calm and wide, the bigger the type the lighter (300 from 34px, 400 from 20px, 500 for a leading word), figures on a document or a slide
  stand open and only what is pressed, filled in or lifted has a box, a section parts by room and not by a rule, and a page a person
  chooses from is walked through (`amb-screen--day`). Trials and what they drew on: `docs/HISTORY.md`, 0.8.0.
- Every page stands on its mood and the mood may follow the hour; one accent a mood; slate never turns; a deck held dark prints dark.
- In dark a bar that floats (the tab bar, the save bar, the rail) is the cards' own colour, never the well (27 Dec 2026).
- A chart may carry a target line across bars, bars out of focus and a value beside each bar (25 Nov 2026).
- Evidence: what is unverified comes off a page where his rule is held, Verified is 100%, and an Estimate or an Assumption carries 0, 25,
  50, 75 or 100% (11 Dec 2026).

## What the system does not have

Each is a gap to close here or a thing left out on purpose; never a reason to draw one in an app.

- Payments: tap to pay and NFC (only the issuing bank can), a scanner and its mask, a drawn keypad, split bill, a loyalty barcode, the
  EMV chip, top-up and rebalance, the Dynamic Island pill, the offline cache as a part.
- In a work screen: one box a digit for a code, a swipe on a row, a box that attaches files only, a list that loads more as it scrolls, a
  third pane or a divider to drag, a bar of several actions at a foot, a seventh kind, a find field with a filter beside it, a swipe to
  close a sheet (so no grabber), a date picker or a select of its own drawing, dragging itself (`.amb-handle` fires `amb:move`).
- In a chart: a pie or a donut (a share bar does the job, and a length is read truer than an angle), more than three pieces in a
  bar, a series of lines across bars, a second scale, text inside a drawing, more than twelve points or four series (two for bars),
  ranked bars beyond meter rows, hover.
- In a document: a table of more than six columns; a picture beside its text; two pictures as one.
- In a page that is walked through: more than twelve leaves, a second ledger, two pages in one, a film or a picture that moves by itself, a leaf
  that opens, a form, the hour (its light is the page's own, part by part).
- In a deck: a slide built up point by point, a strip of slides, a slide that scrolls, a face other than 16:9, a print of the slides with
  what is said over them. The builder counts a slide's table by its letters; nothing else on a slide is measured.
- On a paper: a page number in the contents, a size other than A4 upright, a first page with a different head, a page mark in a browser
  other than Edge and Chrome, anything that opens.
- In a place: a picture of a map, a label on the drawing, a scale bar, more than twelve places, a second route, a map that moves.
- In a system explained: a road on a slant or crossing, a word on a road, more than four lanes, eight boxes or ten roads, a flow that branches.
- An icon beyond those in `src/icons.svg`. A layout of its own from 720 to 959px: a tablet held upright keeps the phone's dock.
- A status whose flag drops its words by measure under 480px (today by width: `.amb-status__word`).
- Only said in the guide, not checked: that a path's legs add up to the route, that marks stand where places are, that a code says what
  its caption says, that a long table of four columns stacks, that the kinds follow the app's order.
- A link's words are its own to a tap (0.7.89) only where they stand in a bare `<span>`: the builder writes it, an app that draws a link must. The plain
  words of a line straight over or under a link still give 13px of it to the link, the upper of two links on following lines keeps its own words and
  about 34px, and a footnote's call keeps its 44px over a link's words.
- Residuals: dark kind 6 (`#f4fffb`) is nearly white; kind 1 against kind 3 parts by lightness alone for a protanope and a
  deuteranope, tightest in light for a protanope (1.32:1 over a floor of 1.3) and in dark for a deuteranope (1.36:1).

## How models use it

- The guide is tested on Haiku with nothing but the built guide and a task. What a model gets wrong becomes a refusal wherever a page can
  be read for it; a sentence is the second choice, and only holds when the skeleton shows it too.
- Neither Haiku nor Sonnet opens a part's page unless a numbered step says so. An example beside a rule wins over the rule.
- Models make up what a format demands (a date, a source): give them a word for "none" (`undated`, `Unverified`, `None filed`).
- A check made before a pause is stale after it: run `git fetch` and `git status -sb` with the first write.

## Tools

The loop is CLAUDE.md section 2. What has cost time, by where it bites:

- **Proving.** `npm run prove -- --only "word"` and `npm run shoot -- 4173 --only "word"` run a part; `node scripts/mutate.mjs list.json`
  proves a check can fail. An audit that first stays green under its break either reads the wrong thing or the line does nothing: take
  the line out. Read a drawn thing as pixels (`floodPng`), blend an alpha over its ground before measuring, use `checkVisibility()`.
- **A cloud container.** It answers `-apple-system` with a face of its own, wider than the owner's, and eight looks were red there for that alone.
  `scripts/face.mjs` gives it Selawik, Segoe UI's own widths: run the shoot in it and every look is green. Keep the shots in the scratchpad and
  never commit them. Playwright's WebKit and Firefox are not installed there: GitHub's run has both (`ci.yml`), and `scripts/engines.mjs` drives
  Firefox and WebKitGTK by WebDriver where they are.
- **GitHub's minutes.** The repo is public since 29 Dec 2026 (his word), so they are free and all it holds can be read. `ci.yml` runs the
  browsers on a pull request that changes what is drawn and nowhere else: a "drawn" or "engines" job marked skipped means that, and is not a
  check left out. Finish, then push once.
- **Ports.** Another session may hold 4173 or 4174: take another. Never 4190 (WebKit blocks it).
- **The policy.** The specimen is served under `style-src 'self'`: `addStyleTag` is refused. Serve a consumer's rule as a file of the
  page's origin with `page.route` and add a `<link>`.
- **CSS.** `:has()` weighs as its heaviest argument: wrap it in `:where()` where a later rule must win. A reset stands in `:where()`. A
  container query never styles its own container. An unknown feature inside `@media not (...)` makes the whole query false. A sticky box
  is held from the content edge of what scrolls it, so its `top` is the room less that padding. `grid` children that hold long words
  need `minmax(0, 1fr)`. A percentage on an `img` in a box that fits its content is cyclic.
- **Forced colours.** An svg keeps its own `color` and `fill`: set a system colour beside the part. A clear ground computes as
  `rgba(255, 255, 255, 0)`: test the alpha.
- **Engines.** Safari never focuses a clicked button, sends no click for a tap on plain words, ignores `scroll-margin` on focus and
  knows no `prefers-reduced-transparency`. Chrome's `focus()` scrolls once. A wheel or a swipe stays with the scroller it began in.
- **The specimen.** Its scroller glides: set `scroll-behavior: auto` before scrolling by script. Its frames have a border: hold a width at
  the content box. The first `.amb-tabbar` in the document is a frame's, not the page's.
- **The builder.** `said()` joins an element's parts with no space and `spoken()` keeps them apart; the parser trims text nodes, so a rule
  about a space reads the source. A new `is-*` class goes into `known`. Every new rule goes into `prove` and the artifact build.
- **The artifact.** Never build it from a `git archive` copy: the build writes git's commit into `project/tokens.json`.
- **Print.** `page.pdf({ preferCSSPageSize: true, printBackground: true })` and nothing else: the stylesheet sets the page.
- **On Windows.** `python -` hangs the shell; heredocs and `node -e` lose backslashes: put a regex in a file.
