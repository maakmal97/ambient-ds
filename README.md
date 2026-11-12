# Ambient

The design system for Salt QR (`Code\qr-command`) and the finance vault (`Code\qr-vault`).
A mood floods the top of the screen, a solid ground carries the rows below, and glass floats
over both. It began as the "Ambient Finance v2.0" reference page kept in `qr-vault`, rebuilt
so that it passes Salt QR's rules: no inline script or style, nothing from another origin,
every colour pair measured.

Version 0.1.2, 12 Nov 2026. It is the owner's main design system, published on Claude as a
Design System artifact (https://claude.ai/artifact/7rMtxFQczCQ5ghfa4JZFAb), which is built from
this repository by `npm run artifact`. A page in its look is a body in its classes, built and
checked by `node scripts/build-page.mjs`.

## What is here

| Path | What it is |
|---|---|
| `src/palette.mjs` | The only place a colour is chosen: four seeds a mood, the accent, the status hues, the targets. |
| `src/scale.css` | Hand-written constants: tap, thumb, spacing, radii, type, motion, safe areas. |
| `src/tokens.css` | **Generated.** Scale plus colour per mood and mode. What a consumer carries. |
| `src/ambient.css` | The components, as plain `amb-` classes over the tokens. |
| `src/ambient.js` | Their behaviour: sheets, toast, copy, segment, mood and theme. No dependency. |
| `src/icons.svg` | 27 glyphs as one sprite. |
| `specimen/` | The specimen page: every token, part and screen, served under Salt QR's policy. |
| `docs/component-map.json` | The reference's 100 items, each kept, merged or dropped, with the reason. |
| `docs/contrast.json` | **Generated.** Every measured pair and its ratio. |
| `docs/CONTRACT.md` | How an app pulls the system and what its pages must do. |
| `docs/shots/`, `docs/audit.json` | The specimen at 390, 1180 and 1440px, and what it measured. |
| `consumer/designsync.mjs` | The tool an app copies to `tools/` to pull and check. |

## Commands

```
npm run build       tokens from the palette, then the specimen page
npm run check       tokens are level with the palette, then the rules, read from the files
npm run serve       the specimen on http://localhost:4173/specimen/ under Salt QR's policy
npm run shoot       with the server up: audits, the nesting cases and screenshots at the three widths
npm run propagate   run each consumer's own pull and build against this checkout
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
