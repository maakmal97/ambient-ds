# Ambient

One design system for app screens, for the pages that are read, for pages of data, for decks and for print. A mood floods the
top of the screen, a solid ground carries the rows below, and glass floats over both. It began as the "Ambient Finance v2.0"
reference page kept in `qr-vault`, rebuilt so that it passes Money QR's rules: no inline script or style, nothing from another
origin, every colour pair measured.

It is the owner's main design system. These apps carry a copy of it, and their builds refuse to ship on drift:

| App | Repository | Its pull tool |
|---|---|---|
| Money QR | `qr-command` | `tools/designsync.mjs` |
| Money Vault | `money-vault` | `tools/designsync.mjs` |
| Salt Desk, Salt Admin and Salt Counter | `salt-command` | `tools/ambientsync.mjs` |
| Stay Ledger (`stay-ledger`), its move begun on 27 Dec 2026 | `claude-code`, in `projects/stay-ledger` | `tools/designsync.mjs` |

It is published on Claude as a Design System artifact (https://claude.ai/artifact/7rMtxFQczCQ5ghfa4JZFAb), built from this repository
by `npm run artifact`. A page in its look (a report, a plan, a dashboard, a deck, a paper, a mock-up) is a body in its classes, built
and checked by `node scripts/build-page.mjs`; how to write one is `artifact/README.md`, the guide the artifact publishes.

The version is in `package.json`. What each version changed is in `docs/HISTORY.md`.

## What is here

| Path | What it is |
|---|---|
| `src/palette.mjs` | The only place a colour is chosen: four seeds a mood, the accents, the status hues, a chart's series, a map's water, the kinds, the targets. |
| `src/scale.css` | Hand-written constants: tap, thumb, spacing, radii, type, motion, safe areas. |
| `src/tokens.css` | **Generated.** Scale plus colour per mood and mode, and the hour's. What an app carries. |
| `src/ambient.css` | The parts, as plain `amb-` classes over the tokens, and the print rules. |
| `src/ambient.js` | Their behaviour. No dependency. Its head lists every attribute it answers to. |
| `src/hour.js` | The mood follows the hour, for a page that opts in. No dependency. |
| `src/icons.svg` | Every glyph, as one sprite. |
| `scripts/app-icons.mjs`, `icons/` | Every app's own icon, home screen and browser tab, from one recipe: a mood a group, a mark an app. `icons/` is **generated**; `--png` writes an app's files, its alerts' icons among them. |
| `specimen/` | The specimen: every token, part and screen, and the finished pages: `report`, `plan`, `dashboard`, `deck`, `paper`, `work`, `stay` and `system`. Served under Money QR's policy. |
| `scripts/build-page.mjs` | Builds a page that is not an app from a body in the system's classes, and refuses a body that breaks a rule. |
| `artifact/`, `scripts/build-artifact.mjs` | The Design System artifact on Claude: the guide, each part's rules, and the build that takes the markup from the specimen. |
| `docs/component-map.json` | The reference's 100 items, each kept, merged or dropped, with the reason. |
| `docs/contrast.json` | **Generated.** Every measured pair and its ratio. |
| `docs/CONTRACT.md` | How an app pulls the system and what its pages must do. |
| `docs/HISTORY.md` | What each version changed, how it was proved and what was not. |
| `docs/shots/`, `docs/audit.json` | The specimen, mostly at 390, 1180 and 1440px (a few shots at 820, 960 and 1920px), and what it measured. |
| `scripts/face.mjs` | The face the looks were measured in, for a machine that has not got it: it prints the `FONTCONFIG_FILE` to shoot under. |
| `consumer/designsync.mjs` | The tool an app copies to `tools/` to pull and check. |
| `.github/workflows/ci.yml` | The same proofs on GitHub, for every pull request and every push to `main`. |

## Commands

```
npm run build       tokens from the palette, then the apps' icons, then the specimen page
npm run check       tokens are level with the palette, then every app's icon is what the recipe draws, then the rules,
                    read from the files, then the Design System artifact builds (into a temporary folder)
npm run prove       the page builder's rules, on the finished pages broken one way at a time: each fault is refused by name
npm run serve       the specimen on http://localhost:4173/specimen/ under Money QR's policy
npm run shoot       with the server up: the page's own audit, every look and the screenshots
npm run propagate   run each app's own pull and build against this checkout
npm run artifact    the Design System artifact, into a folder you name; proves what the guide says to copy
node scripts/engines.mjs    with the server up: the finished pages in Firefox and WebKit
node scripts/mutate.mjs     proves that a check can fail: one break at a time, each on a copy
```

`build`, `check` and `prove` need only Node. `shoot` needs Playwright and a whole Chrome or Edge; a cloud session has both.

## The moods

| Mood | In the reference | In Money QR | In the vault |
|---|---|---|---|
| Lagoon | Chill | DuitNow QR | Savings and deposits |
| Flare | Get Up! | JomPAY | Cards and spending |
| Dusk | Essentials | DuitNow Transfer | Loans and commitments |
| Slate | Frozen state (item 50) | Sign-in and admin | Locked, frozen and admin |

On the three Salt apps each person chooses the mood and the mode. Each mood has a light and a dark mode. Light is the page as
drawn. Dark follows the device, on a twilight ground at OKLCH lightness 0.30, never black.

## How an app takes it

Copy `consumer/designsync.mjs` to the app's `tools/`, set its two paths, add the two marker lines to the app's stylesheet, then:

```
node tools/designsync.mjs --pull
node tools/designsync.mjs --check
```

The whole contract is `docs/CONTRACT.md`.
