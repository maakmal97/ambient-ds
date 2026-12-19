# Ambient

One design system for app screens, for documents, for pages of data, for decks and for print:
Salt QR (`Code\qr-command`) and the finance vault (`Code\qr-vault`) first, from 0.2 any report,
plan, memo or board, from 0.3 any dashboard or analysis, its charts drawn in the page, from
0.4 any deck of slides and any paper made for print, and from 0.7 what the Salt apps draw: a hue
for each kind of thing, on a mark only, and panes that scroll apart with a main action at their foot.
A mood floods the top of the screen, a solid ground carries the rows below, and glass floats
over both. A deck keeps the same signature on every slide (0.7.51): the cover and each section
break stand on the whole mesh, and every other slide's head on the mood's flood, which fades
into the mood's wash, the ground its body stands on. It began as the "Ambient Finance v2.0" reference page kept in `qr-vault`, rebuilt
so that it passes Salt QR's rules: no inline script or style, nothing from another origin,
every colour pair measured.

Version 0.7.1, 15 Nov 2026, on 0.7.0 (Salt). It is the owner's main design system, published on Claude as a
Design System artifact (https://claude.ai/artifact/7rMtxFQczCQ5ghfa4JZFAb), which is built from
this repository by `npm run artifact`. A page in its look is a body in its classes, built and
checked by `node scripts/build-page.mjs`.

## What is here

| Path | What it is |
|---|---|
| `src/palette.mjs` | The only place a colour is chosen: four seeds a mood, the accent, the status hues, a chart's series, a map's water, six kinds, the targets. |
| `src/scale.css` | Hand-written constants: tap, thumb, spacing, radii, type, motion, safe areas. |
| `src/tokens.css` | **Generated.** Scale plus colour per mood and mode. What a consumer carries. |
| `src/ambient.css` | The components, as plain `amb-` classes over the tokens: an app's parts, a document's, and those of a page of data. |
| `src/ambient.js` | Their behaviour: sheets, toast, copy, segment, mood and theme, a document's contents. No dependency. |
| `src/icons.svg` | 40 glyphs as one sprite. |
| `specimen/` | The specimen: every token, part and screen, two finished documents (`report.html`, `plan.html`), a finished dashboard (`dashboard.html`), a finished deck (`deck.html`), a finished paper (`paper.html`), a work screen (`work.html`) and a stay brief (`stay.html`), served under Salt QR's policy. |
| `scripts/build-page.mjs` | Builds a page that is not an app from a body in the system's classes, and refuses a body that breaks a rule. |
| `artifact/`, `scripts/build-artifact.mjs` | The Design System artifact on Claude: the guide, each part's rules, and the build that takes the markup from the specimen. |
| `docs/component-map.json` | The reference's 100 items, each kept, merged or dropped, with the reason. |
| `docs/contrast.json` | **Generated.** Every measured pair and its ratio. |
| `docs/CONTRACT.md` | How an app pulls the system and what its pages must do. |
| `docs/shots/`, `docs/audit.json` | The specimen at 390, 1180 and 1440px, and what it measured. |
| `consumer/designsync.mjs` | The tool an app copies to `tools/` to pull and check. |

## Commands

```
npm run build       tokens from the palette, then the specimen page
npm run check       tokens are level with the palette, then the rules, read from the files,
                    then the Design System artifact builds (into a temporary folder)
npm run serve       the specimen on http://localhost:4173/specimen/ under Salt QR's policy
npm run shoot       with the server up: audits, the nesting cases and screenshots at the three widths
npm run propagate   run each consumer's own pull and build against this checkout
npm run prove       the page builder's rules, on the finished pages broken one way at a time: each of 211 faults is refused by name
npm run artifact    the Design System artifact, into a folder you name; proves what the guide says to copy
```

`build` and `check` need only Node. `shoot` needs Playwright, a global install on this PC.

## The moods

| Mood | In the reference | In Salt QR | In the vault |
|---|---|---|---|
| Lagoon | Chill | DuitNow QR | Savings and deposits |
| Flare | Get Up! | JomPAY | Cards and spending |
| Dusk | Essentials | DuitNow Transfer | Loans and commitments |
| Slate | Frozen state (item 50) | Sign-in and admin | Locked, frozen and admin |

Each has a light and a dark mode. Light is the page as drawn. Dark follows the device, on a
twilight ground at OKLCH lightness 0.30, never black.

## How a consumer takes it

Copy `consumer/designsync.mjs` to the app's `tools/`, set its two paths, add the two marker
lines to the app's stylesheet, then:

```
node tools/designsync.mjs --pull
node tools/designsync.mjs --check
```

The whole contract is `docs/CONTRACT.md`.
