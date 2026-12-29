# Ambient design system: how to work here

This repo is the owner's main design system: the source of the look of his apps (Money QR, Money
Vault, the three Salt apps and Stay Ledger) and of his pages, reports and decks. Apps carry copies of it and their builds refuse to ship on drift, so a change is made
here first and pulled, never typed into an app.

## 1. Rules every change holds

1. Nothing a page could not load under `default-src 'none'; script-src 'self'; style-src 'self'`:
   no inline script, style or `style=`, no handler attribute, nothing from another origin, no
   font file, no dependency that reaches a browser.
2. A colour is chosen only in `src/palette.mjs`. `src/tokens.css` and `docs/contrast.json` are
   generated: never edit them by hand. `src/ambient.css` and `src/scale.css` name no colour, only tokens. How much of a mood's
   light shows is chosen there too (`SHARE`, 0.8.0): a mesh, a wash or a part's air is the measured stop thinned with its own base,
   so what is measured on the stop and on the base holds on every share between them.
3. A new pairing of colours goes into `measure()` in `scripts/build-tokens.mjs` before it is
   drawn. The build fails under 4.5:1 for text and 3:1 for an edge or a glyph.
4. Only `--amb-ink` is set on the mesh. `--amb-ink-2` and `--amb-ink-3` are for grounds.
5. A control is 44px or more each way (`--amb-tap`), a field's text 16px or more, no text under
   12px. The window's height is `--amb-h`, never `100dvh` (0.7.93), and what is fixed to its foot is at
   `bottom: 0` (0.7.95); a part of the height is `dvh`, never `vh`. Safe-area insets through the
   `--amb-safe-*` tokens. One exception, the owner's answer of 20 Dec 2026 ("Yes, tiny at 9px"): an
   element thumb's word and figure are 9px in the 56px thumb (12px in the 72px one), hidden from a
   reader, who hears the kind beside the thumb.
6. Motion has two tiers (`--amb-dur`, `--amb-dur-fast`) and moves only transform, opacity and
   colour. Reduced motion sets both to nothing. No script waits on an animation ending. One more clock, a page's own scroll
   (0.8.0, the owner's word of 29 Dec 2026, "Raise all of Ambient"), only on `amb-screen--day`, by CSS view timelines and never a
   script: it moves the same three things, and with reduced motion, in print and in a browser without it every word stands drawn.
7. No scrollbar is drawn, no `overflow-x: auto` but two named boxes, each once and in a block of its own: a sliding
   segment's own box (`amb-segment--slide`, the owner's answer of 22 Nov 2026) and a wide table's own frame (`amb-wide`,
   G1, the owner's A3 for Salt Desk's price board, lot tables and Financials ("Yes, extend A3", 24 Nov 2026): "Stack, two scroll"; bounded by `max-height`, never a
   height, with no `overscroll-behavior`, so the scroll goes on to the page). No `filter: blur` on a layer. Glass is
   `backdrop-filter` with a solid ground first.
8. The system frames a payment code and never draws, rounds or covers one. Its thumb is 56px.
9. A reset is written inside `:where()`, so one class always outranks it.
10. Sample data is invented and neutral. The check sweeps for the owner's name by Money QR's
    own rule; it must never appear here.
11. British English. No em or en dash in any file.
12. A chart's lengths are attributes of an inline SVG drawn in the data's own units, or a native
    `progress`; never a style, never a library. Its colours are the series classes, measured on
    the base, a surface, a well and a slide's wash; its figures stand beside it as text.

13. A slide's scale is worked out by the stylesheet from its frame's own width (`zoom` over a face
    of 960 by 540), and print is set by `@media print` and `@page` in `src/ambient.css`: never a
    script that sets a size, never a style. A face is never scaled down, a sheet is never cut,
    and print is light on a surface, which is white in every light mood. One exception: a deck whose
    shell is held dark (`data-theme="dark"`) prints dark, each slide on its own dark ground (the
    owner's word of 02 Dec 2026). Every slide carries its mood (0.7.51), on screen and in print: the
    cover and each section break on the whole mesh, every other slide's head on the mood's flood,
    faded into the mood's wash its body stands on (the mesh again, in `--amb-wash-*`, solved so every
    ink, state, line, series and kind measured on the surface holds there; a wash is light in light,
    so print stays light), each stop thinned with the surface (0.8.0, `--amb-sheet-*`). The stylesheet draws the flood, the wash and a break's mesh, never a
    class on the slide. What stands on the flood and the mesh is in `--amb-ink` alone (rule 4); the
    wash carries every ink measured on it, and its tiles stand open on it under a hairline (0.8.0): a box is for what is pressed,
    filled in or lifted off the page.
14. The mood may follow the hour, as Money QR's does (the owner's word of 04 Dec 2026), only by
    `data-amb-hour` beside `data-mood`, on a shell or an app's `<html>`. `src/hour.js` sets two
    attributes on `<html>` (`data-amb-now`, `data-amb-turn`) and the `content` of a `theme-color` meta, and
    nothing else; the colours of every minute are generated and measured in `scripts/build-tokens.mjs`,
    never set by a script. Print, a page with no script and a browser with no `color-mix()` show the
    written mood. Slate never turns.
15. An app's icon is drawn here and nowhere else, by `scripts/app-icons.mjs`: a white mark on glass over a mood's mesh, a mood a
    group and a mark an app (the owner's answer of 27 Dec 2026, "One colour per group"). An app's own tool writes its files from here, an alert's icon and its status bar badge among them.

## 2. The loop

1. Edit `src/` (and `scripts/build-specimen.mjs` so the specimen shows the change).
2. `npm run build`, then `npm run check`, then `npm run prove`. All must pass.
3. `npm run serve` in the background, then `npm run shoot`. Read the shots that changed. Both take `--only "a word of its name"`. In a
   cloud session, whose faces are not the owner's, run it in the face the looks were measured in, its shots out of `docs/`:
   `FONTCONFIG_FILE=$(node scripts/face.mjs <a scratch folder>) npm run shoot -- --out <a scratch folder>`. Every look is green there.
   A new refusal or look is trusted once `node scripts/mutate.mjs <list>` has seen it fail.
4. Raise the version in `package.json` (the token file's first line follows it) and rebuild.
5. Commit on a branch, push it, open a pull request, and merge it once GitHub's checks are green on its last
   commit (`.github/workflows/ci.yml`; his word of 24 Dec 2026, "yes, PRs merge when green always"). Then republish the
   artifact (section 6) and carry the change to every app with `npm run propagate`, each app in a branch of its own.

## 3. Adding a part an app asks for

Add the class to `src/ambient.css`, show it in the specimen's Parts (and in a screen if it is
one), and name it in `docs/component-map.json` if it answers one of the 100 items. A part the
system lacks is a gap to close here, never a reason for an app to draw its own.

## 4. Bounds

- Never type a change of look into an app (`qr-command`, `money-vault`, `salt-command`, Stay Ledger in `claude-code`). An app changes through its own pull
  tool, on a branch of its own, and ships by its own `CLAUDE.md`; where another session holds that app, agree who pulls.
- Never change the shape of Money QR's `data.js`: Salt Counter reads it.
- Tap to pay and NFC cannot be built by a page; say so, do not imitate them.

## 5. Taking a part from another system

Ambient takes jobs, not components. Before a part comes in from Afif Studio, Salt Commodities
or Skye Renewables (`docs/audits/`, `docs/plan/`):

1. Name the job. If a part here already does it, extend that part; never add a second.
2. Redraw it in Ambient's own terms: `amb-` classes, tokens only, the mood for colour, both
   modes, every pair in `measure()`, the three floors (12px, 44px, 16px).
3. Leave behind what the audits name: a second vocabulary, a "direction", a tone named after
   a brand colour, an inline style, a web font, a chart library, a claim nobody measured.
4. Never take a brand: Skye's logo, colours, faces and words stay Skye's.
5. Show it in the specimen, give it a page in `artifact/components.mjs`, raise the version.

## 6. The artifact on Claude, and pages built on Ambient

- The Design System artifact (https://claude.ai/artifact/7rMtxFQczCQ5ghfa4JZFAb) is generated:
  `npm run artifact -- <a folder in the session's scratchpad>` writes `project/…` from the
  specimen's own markup, `src/` and `artifact/`. Never edit a file of it by hand or on the page.
- The guide goes stale by naming what changes. It names no path on a computer, no count and no plan; a new attribute of
  `ambient.js`, a new app or a part that takes over from a stand-in is written into it in the same change. `npm run check` reads it
  for the first three and for every attribute and app.
- To republish after a version lands: build at the pushed commit, read the artifact by its url
  (no path), then one Artifact publish to that url with `root` the folder and only the files
  that changed. `index.d.ts` goes with `contentType: "text/plain"`. Then, as the last call, read
  `project/design-system.json` by its path, set its `lastChange` (the version, the commit, what
  changed) and send it alone, keeping every other key and its `createdOnFiles`.
- A page in Ambient (a plan, a mock-up, a report, a dashboard) is a body written in its
  classes and built by `node scripts/build-page.mjs <body> <out> "<Title>" [--artifact]`, which
  refuses a body that breaks a rule. Nobody pastes or retypes the bundle.
- The guide in `artifact/README.md` is written for the smallest model: numbered steps, exact
  strings, one decision table. Keep it so, and test a change to it on Haiku before it ships:
  give it only the built guide and a task, then render what it made.
- A mistake a model makes becomes a refusal in `scripts/build-page.mjs` wherever a page can be
  read for it, with a message that names the fix. A sentence in the guide is the second choice.

## 7. Records

Current facts are in `MEMORY.md`, which is read into every session: keep it under 20 KB. What a version changed, how it was proved and
what was not goes in `docs/HISTORY.md`, newest first; the older record is whole in `docs/HISTORY-to-0.7.83.md`. A page for the owner to read is HTML, and this repo's page is the
specimen.

@MEMORY.md
