# The pull contract

How an app takes its design from Ambient. Four repositories hold one that does: `qr-command` (Money QR), `money-vault`
(Money Vault), `salt-command` (Salt Desk, Salt Admin and Salt Counter) and, from 27 Dec 2026, the day its move began,
`claude-code` (Stay Ledger, in its folder `projects/stay-ledger`). None can load
anything at run time (`default-src 'none'`, `script-src 'self'`), so each carries a copy, and each
build refuses to ship while its copy differs from this repo.

## 1. What is carried

| File here | What it is | How an app carries it |
|---|---|---|
| `src/tokens.css` | Every token: geometry, type, motion, and colour per mood and mode. Generated. | Whole, between the DESIGN markers in the app's stylesheet. Required. |
| `src/ambient.css` | The components, as plain classes over the tokens. | As a file beside the app's stylesheet, linked after it. |
| `src/ambient.js` | The components' behaviour. No dependency. | As a file, loaded with `<script src>`. |
| `src/icons.svg` | Every glyph, as one sprite. | Inlined into the page by the app's build, at the top of `<body>`. |
| `src/hour.js` | The mood follows the hour (section 4). No dependency. | Where the app's mood follows the hour: as a file, loaded with `<script src>` in `<head>`, before the body. |

There are no font files: the type is the system's own face on each device, so `FONT_FILES` is
empty and nothing is hashed, copied or precached for it.

An app's own icon, on the home screen and in a browser's tab, is drawn here too, by `scripts/app-icons.mjs`: one recipe, a mood
for each group of apps and a mark for each app. The app's own icon tool runs
`node scripts/app-icons.mjs --png <app> <folder> <name>=<px> ...` against this checkout and commits the files it writes; it holds no
drawing. An alert of one kind takes `<name>=<px>:<icon>`, an icon of the system on the app's own tile, with a `!` after it where it comes first; the
mark alone for a phone's status bar is `<name>=<px>b`. That app need not carry anything else of the system: the two mail connectors take their icons so and nothing more.

A carried file or block is never edited in the app. The app's own CSS names no colour: it reads
tokens. A part the system lacks is asked for here, added here, the version raised, and pulled.

## 2. The tool

Each app owns a copy of `consumer/designsync.mjs` from this repo with its two paths set (the
stylesheet that holds the markers; which files it carries, and where): `tools/designsync.mjs`, or
`tools/ambientsync.mjs` in Salt Command, whose `tools/designsync.mjs` has another job (the table in
section 3).

```
node tools/designsync.mjs --pull             write the block, the files and the lock from ../ambient-ds
node tools/designsync.mjs --pull --preview   the same from a branch or an uncommitted tree, to look; never ships
node tools/designsync.mjs --check            non-zero if anything carried is not what was pulled
```

It reads `../ambient-ds`, or `AMBIENT_DS` where the checkout stands elsewhere, and **refuses to pull unless that
checkout is a clean `main`**. A pull writes `tools/ambient.lock.json`: the version, the design
system's commit, and a SHA-256 of the token block and of each carried file. The app commits the
lock with the copies.

`--check` compares what the app carries with the lock, so it needs no design system on the
machine (a CI runner has none). It fails when a copy was edited by hand, when a pull was a
preview, and when the design system's `origin/main`, as last fetched in the checkout beside the app,
has since changed a file the app carries, whatever branch that checkout is on. The app's build imports `matches()` and stops on drift; the tool also exports
`drift()`, `lock()`, `tokens()`, `carried()`, `version()`, `fontsMatch()`, `FONT_FILES`, `BEGIN`
and `END`, the names Money QR's build already imports from its present tool.

The markers, on lines of their own in the stylesheet:

```
/* ==== DESIGN tokens: generated from Code/ambient-ds src/tokens.css by tools/designsync.mjs --pull. Edit the design system, --pull; never this block. ==== */
/* ==== END DESIGN tokens ==== */
```

## 3. A change reaches every app at once

A design change is made here first, never typed into an app. Then, from this repo:

```
npm run propagate -- --qr-command <worktree> --money-vault <worktree> --salt-command <worktree> --stay-ledger <worktree>/projects/stay-ledger
```

runs each app's own `--pull` and build against this checkout and prints what moved. It commits
nothing: each app commits, versions and ships by its own `CLAUDE.md`. An app whose tool does not
name `ambient-ds` is skipped and named.

A version may change a part an app draws already, with the app's own markup as it was. `docs/HISTORY.md` says it under
"What a consumer sees change": read that for every version since the one the app's lock file names, and look at those screens before the
app ships.

Each app is a line of `CONSUMERS` in `scripts/propagate.mjs`: its pull tool and what builds it
after a pull, in order, and `at`, its folder, where the app is not a repository of its own. Such an app is given as that folder, its
pull and its build run there, and `AMBIENT_DS` says where this checkout stands when its tool is run by hand, since it is not beside it:
without it `--pull` has nothing to read, and `--check` reads the lock alone and cannot say that this system has moved on.

| App | Its pull | Its build after the pull |
|---|---|---|
| Money QR (`qr-command`) | `node tools/designsync.mjs --pull` | `npm run build` |
| Money Vault (`money-vault`) | `node tools/designsync.mjs --pull` | `npm run build` |
| Salt Command (`salt-command`) | `node tools/ambientsync.mjs --pull` | `node tools/stmt-style.mjs --sync`, `node tools/ordersync.mjs --sync`, `node tools/designsync.mjs --sync`, then `npm run build` |
| Stay Ledger (`stay-ledger`, in `projects/stay-ledger` of `claude-code`) | `node tools/designsync.mjs --pull` | `npm run build` |

Stay Ledger carries `ambient.css`, `ambient.js` and `icons.svg` beside the tokens. In Salt Command `ambientsync.mjs` writes the copy into `design/ambient/`; `stmt-style.mjs` carries it to
Salt Admin and the Counter, `ordersync.mjs` copies what the order book imports, and `designsync.mjs`
sets it into the Desk's one self-contained page. A statement made as a page of its own, its review sheet and
the send sheet take the tokens and a few rules through `stmt-style.mjs` too.

## 4. What a page must do

- `<body class="amb">`, and one `.amb-shell` the height of the screen. `.amb-screen` scrolls
  inside it; `.amb-appbar`, `.amb-dock` and a toast float over it.
- The height of the screen is `var(--amb-h)`, never `100dvh`: an app installed from Chrome on Android can be told that `100dvh` is a
  toolbar taller than what a person sees (0.7.93). An app that sizes a thing of its own to the window reads `--amb-h`, and one that fixes a
  thing of its own to the window's foot sets it at `bottom: 0`, as a sheet does, and adds nothing: only the unit is wrong there, never the
  box (0.7.95). A keyboard that covers the page moves neither: it shrinks the visual viewport alone, and nothing is sized by that.
- A mood is `data-mood="lagoon|flare|dusk|slate"` on the shell, or on any part (a thumb, a card).
  Change it with `Ambient.mood(name, element)` so the colours glide.
- The mood may follow the hour, as Money QR's does (rule 14): Lagoon by day, Flare from 16:00, Dusk
  from 19:00, Lagoon again from 05:00, each turn blended over the hour. A page opts in with
  `data-amb-hour` beside `data-mood` on its shell (`<div class="amb-shell" data-mood="lagoon"
  data-amb-hour>`), an app on `<html>`, and loads `hour.js` in `<head>`, before the body, so the
  first frame is right (`build-page.mjs` puts it there inline for a body that opts in, and for no
  other; a body that does not opt in also leaves out the hour's block of `tokens.css`, about
  20 KB). The written `data-mood` is what shows with no script, in print, and in a browser with no
  `color-mix()`, where `hour.js` does nothing, since every colour of the hour is mixed. `hour.js`
  sets two attributes on `<html>`, and a `<meta name="theme-color">`'s `content` where there is
  one (the opted-in element's `--amb-base`), and nothing else: `data-amb-now`, one mood at rest
  (`lagoon`, `flare`, `dusk`) or two in a blend (`dusk lagoon`, `lagoon flare`, `flare dusk`), and
  `data-amb-turn`, the minute into the blend, `0` to `59`, taken off at rest. Under reduced motion
  there is no `data-amb-turn` and the mood turns at the blend's middle. The colours of every minute
  are generated by `scripts/build-tokens.mjs` and measured there, keyed on those two attributes and
  the opted-in element, which re-derives the readable tokens like any element with a mood. It steps
  once a minute in a blend; on a page of more than 10,000 elements, every 5 minutes (`0`, `5` ...
  `55`), since each step restyles the whole page. It reads the clock again at least every 5 minutes,
  when the page comes back to the front (`visibilitychange`, `pageshow`, `focus`), and when
  `Ambient.mood()` changes a mood, so a shell taken off slate turns again. `self.ambientHour()` reads
  the clock again at once; an app that draws its shell after the page has loaded calls it once the
  shell is drawn. With no `data-amb-hour` in the document it does nothing. Slate never
  turns. The builder refuses `data-amb-hour` on anything but a shell (a part with a mood of its
  own, a thumb, a card, a chip, a slide or a sheet, keeps it whatever the hour), on a shell with no
  `data-mood`, and beside slate.
- Dark follows the device. `data-theme="dark"` or `"light"` on `<html>` holds the page to one
  mode, and on any element holds that element and what is in it. The nearest `data-theme` and
  the nearest `data-mood` win, however they are nested (a card keeps a dark face on a light
  page). `<meta name="color-scheme" content="light dark">`.
- A component reads `--amb-*` only. `--amb-l-*`, `--amb-d-*`, `--amb-on-light` and `--amb-on-dark`
  are how the tokens are worked out, and are not for an app's own CSS. A colour token set by an
  app on `:root` is lost inside every element that sets a mood or a mode, since each restates
  them all: a colour is changed in the palette here, never overridden in an app.
- Only `--amb-ink` is set on a `.amb-mesh`, and on the mesh and the flood the stylesheet draws
  for a deck's section breaks and slide heads (0.7.51). The second and third inks are for the ground.
- A payment code stands in `.amb-codeframe__field`. Nothing is drawn over it, and its canvas
  takes no radius: the system frames a code and never draws, rounds or covers one.
- A new pairing of colours is added to `measure()` in `scripts/build-tokens.mjs` before it is drawn.
- A chart stands on the base, a surface, a well or a slide's wash (0.7.51), the grounds its series are measured on:
  never on the mesh, a card's face or glass. A series colour is a mark's and never text's.
- A screen's title (`.amb-hero__title`) is a heading element, the screen's first.
- A toast is for the eye: give it `aria-hidden="true"`. `Ambient.toast()` also speaks the same
  words through a status region it keeps in the page, and inside a sheet while one is open.
- A value that is copied carries what a bank's field will take in `data-amb-copy` (digits with
  no spaces, an amount with no currency); what is shown may be spaced for reading.
- A secret that is hidden is never read out as dots. Its button's `aria-label` says what it
  holds ("Card number, ending 4821, hidden. Show"); a sealed value's dots are `aria-hidden`.
- `.amb-handle` is only the grip. It fires `amb:move` (`detail.by` -1 or 1) on the up and down
  arrow keys, as does a click on anything with `data-amb-move`; the app moves the row, and
  offers Move up and Move down in the row's sheet for someone who cannot drag.
- `.amb-sort` is a column's head that sorts. It sets `aria-sort` on its `th`, takes it off the other heads of the table and fires
  `amb:sort` on the table (`detail.key`, `detail.order`: `ascending` or `descending`); the app sorts its rows and Ambient never moves one,
  unless the table says `data-amb-sort="self"` (0.7.57): then `ambient.js` puts the lines in order before `amb:sort` fires, each run of lines
  within its `<tbody>` (a group row, a subtotal and a none row stay where they stand, and the `<tfoot>` stays put), stably, by a cell's
  `data-amb-key` where it has one (a key written as a number compared as one: `-3` before `-2` before `9` before `30`), else under a
  `th.is-num` head by the figure its words hold (a code, commas, a minus, and a `k` or an `m` straight after it read: `MYR 1.4m`), else by a
  `<time datetime>`, else by its words with their digits as numbers (`A3` before `A12`); a cell with no key, or with words that hold no
  letter or digit (a dash for nothing), goes last. An app that sorts its own rows leaves a self-sorting table out of its listener. A part
  whose order changes is put back in one change to the page, and a control in a line keeps its focus.
- A row of filters (`.amb-filter-row`), a Filter alone (`.amb-filter`) or a Filters (`.amb-segment--wrap`) with `data-amb-narrows="id id"` narrows the tables and lists
  those ids name by itself (0.7.57): each choice carries `data-amb-tag` (one word, empty for All), each line `data-amb-tags` (a table's
  `<tbody> <tr>`, a list's `<li>`), and a line shows when it holds every pressed tag. `ambient.js` sets `hidden` on the lines left out and on
  a `<tbody>` left with none (its group row goes with it), and takes it off the `[data-amb-none]` line of a table (a `<tbody>`) or list left
  with nothing; it writes each choice's count as what that choice would leave with the other filters as they stand and dims
  (`aria-disabled`) one that would leave none, as the page opens, on every choice and Clear, when the row is drawn again, when the app
  presses a choice itself (`aria-pressed`), when it draws or takes away lines in a table or list the row narrows, and when it draws that
  table or list itself after the row or again as a new element, writing an attribute or a word only where it differs, and with a table
  or list whose lines change out of the page while they are written (never one that holds the focus, and each scrolled box round it kept
  where it was). `amb:change` still fires after. With no script every line shows, so the page is written with
  every line in it and the counts for All. One element narrows a table or list. An app that draws lines and chooses in the same task sets
  `aria-pressed` itself rather than calling `.click()` on a choice still dimmed. A table it narrows holds no subtotal and no foot, whose totals would stand under fewer lines
  than they add; the builder refuses it.
- The accent is each mood's own (`--amb-l-accent` and `--amb-d-accent` per mood, solved and measured in
  `scripts/build-tokens.mjs`), mixed per minute as the mood follows the hour (in sRGB in light, in OKLab in dark), and kept apart from
  pos, neg and warn by 1.3:1 in lightness or 18 in CIEDE2000. A component never names a hue for it.
- A hover fill is `--amb-hover`, the one the text is measured through. No other fill goes under
  the accent or a status colour.
- From 960px a shell that should use the width takes `.amb-shell--rail` and lays its screen out
  with `.amb-split`. A plain list stops at the measure (720px) so an amount stays near its name.

## 5. Pages that are not an app

A mock-up, a board or a plan is not an app and carries nothing: it is a body written in the
system's classes and built by `node scripts/build-page.mjs <body> <out> "<Title>"`, which puts
the system round it and refuses a body that breaks a rule it can read for (a class that is not
the system's, a `style` attribute, a colour, a bare field, a second `h1`, frames with no board).
There, one screen stands in `.amb-frame`, and two or more frames in one `.amb-board`, whose title
is the page's one `h1`. An app uses neither class: its one shell is the screen.

From 0.2 a page that is read (a report, a plan, a memo) is a document: one shell with no frame,
a headline that states the finding (`.amb-hero--doc`), then `.amb-doc` holding the contents and
the body's sections (`.amb-sec`). The builder holds a document to more: a heading and an id on
every section, contents level with the sections, a basis under every figure, the unit in a
financial table's heading and never in a cell, an evidence word that is one of the four, a
source in one format, no bare link inside a sentence. An app may use the document parts too (they
are plain classes in `ambient.css`), but nothing checks them there.

From 0.3 a page may hold charts, and a page of figures that is watched is a dashboard: the same
one shell and headline, then `.amb-dash` holding tiles and panes. A chart is `figure.amb-chart`:
an inline SVG whose coordinates are the data's own (the viewBox as wide as the points are many
and as tall as the axis, one group turning it the right way up), so a bar's `height` and a
line's `points` are the figures themselves, set as attributes and never as a style. Its colours
are the classes `amb-series-1` to `amb-series-4` over tokens solved for each mood, and its
figures stand beside it as text. The builder reads each drawing against those figures and
refuses a bar that does not stand on zero or is not as tall as its figure, a line that leaves
its figures, a colour written on a mark, a legend missing, an axis raised and not said. An app
may draw the same markup from its own data (setting an SVG attribute is not a style, so the
policy allows it), and then the agreement of drawing and figures is the app's to keep.

From 0.4 a page may be a deck or a paper. A deck is one shell holding `.amb-deck`, whose slides
are `section.amb-slide` each holding one `.amb-slide__face`. The face is drawn at 960 by 540 and,
from a frame 960px wide, takes a `zoom` that the stylesheet works out from the frame's own width
(`tan(atan2(100cqi, 960px))`), so everything on it scales as one and no script sets a size.
Zoom lays the face out again where a transform would not, so a slide that holds too much grows
taller than 16:9 and is never cut (in print, where a page cannot grow, the space round its three
parts gives way first, by up to 52px, and only then does its foot go to a second page); under 960px nothing is scaled down, because type would fall
under 12px. From 0.7.51 every slide carries its mood: the cover on the whole mesh (its face takes `amb-mesh`) and, with no class asked of the page, each section break on the whole mesh and every other slide's head on the mood's flood
(the face's `::before`, bled to the slide's top and sides and masked away by the head's foot), its
body on the mood's wash (`--amb-wash-1` to `-3`: the mesh's stops again, each seed's lightness solved so every
ink, state, line, series and kind measured on the surface holds on each stop and on every blend with the
surface, and every ink and state also on the glass a tile lays over it; a tile, a strip and a verdict there are that glass); a slide or a part may take its own `data-mood`. A paper is one shell holding `.amb-paper`, a sheet as wide as A4 that grows on a
screen. Print is set in `ambient.css` alone, by `@media print` and three named `@page` rules, all
of which the content policy allows a stylesheet of the app's own origin: the mode is held to
light, save a deck whose shell is held dark (`data-theme="dark"`, from 0.7.50), which prints on its
own dark ground, and fills print as measured; the shell stops being a window; the sheet becomes a table so
that its running head, written once, repeats as a header group on every page; the page marks are
the page's own margin box (Edge and Chrome draw it, other browsers print none); a slide takes a
page of its own shape. A sheet is a surface, white in every light mood, so paper is no new
ground. An app that carries 0.4 prints whole and in light as well, and may use either part; its
own print rules, if it has any, come after `ambient.css`.

## 6. Versions

Semantic, and still 0.x. A change that alters a token's value or a class's
markup raises the minor, and so does a named release of the consolidation plan (0.2 Pages, 0.3
Data, 0.4 Decks and print); any other addition raises the patch. The version is in `package.json` and on
the first line of `src/tokens.css`; an app records the version and commit it pulled in its own
`MEMORY.md`.

## 7. What the apps' own suites hold Ambient to

- Money QR's suite looks for the no-scrollbar rule in the exact words `src/tokens.css` writes it, once each, and refuses
  `filter: blur` in the app's own stylesheet, which carries the tokens.
- `overflow-x: auto` appears in Ambient twice: on a sliding segment's own box (`amb-segment--slide`, 0.7.32) and on a wide
  table's own frame (`amb-wide`, 0.7.38), never on a page or a pane.
- Money QR's thumb is 56px in its own code (`THUMB`) and here (`--amb-thumb`): one number.
- Money QR's `data.js` keeps its shape: Salt Counter reads it, and nothing here touches it.
