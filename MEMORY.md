# Ambient: current facts

Correct in place. History is the git log.

## State

- Version 0.1.0, iteration 1, 12 Nov 2026. Repo `maakmal97/ambient-ds` (private), branch `main`.
- Registered as `PRJ-AMBIENT` in `System\Code\Core\data\projects.json`.
- Consumers: none has pulled yet. Salt QR moves at Stage 4 of the vault plan, on the owner's
  yes, from the vault session. The vault (`PRJ-FIN09`, `Code\qr-vault`) builds on it from Stage 5.
- The reference page is `Code\qr-vault\apple_music_design_system.html`, read-only.

## Decisions (the owner's, 12 Nov 2026)

- Name Ambient; prefix `amb-` for classes and `--amb-` for tokens.
- Light and soft dark. System font stack, no font file.
- Moods follow the rails, then the account kinds: Lagoon, Flare, Dusk.
- Salt QR adopts at Stage 4; its thumb stays 56px.
- A Design System artifact on Claude comes later, once this is reviewed. Not made yet.
- Kept on his word ("Keep both", 12 Nov 2026), both first added without it: a fourth mood,
  Slate, for the system at rest (locked, frozen, admin; from item 50), and a card that keeps its
  dark face in a light page (`data-theme="dark"` on `.amb-card`).

## What the system does not have

- Tap to pay and NFC (items 53 and half of 34): only the issuing bank can do it.
- A scanner and its mask (72, 73), a drawn keypad (27), a slider (29), split bill (67), a
  loyalty barcode (49), the EMV chip (44), the mesh allocation ribbons (85), simulation and
  FX-cycle controls (88, 89), top-up and rebalance (47, 48: they move money), the sheet's
  grabber (92), the offline cache as a part (98), the Dynamic Island pill (99).
- Charts beyond a sparkline and a meter. Stage 8 will need bars or a line with axes.
- A date picker, a select and a multi-line field. The native ones are used unstyled.
- A drag-to-reorder behaviour: `.amb-handle` is drawn and fires `amb:move` on the arrow keys; the
  dragging and the moving are the app's.
- A swipe to close a sheet (so there is no grabber). Under large text (a shell narrower than
  20rem) a tab shows its glyph alone, keeps its name for a screen reader, and the current one
  carries a bar under its glyph so it is not told by colour alone.
- A layout of its own between 720 and 959px: a tablet held upright keeps the phone's dock.
- An icon beyond the 27 in `src/icons.svg`.

## Moving Salt QR at Stage 4

`docs/CONTRACT.md` section 6. In short: its suite's `!/filter:\s*blur/` also matches
`backdrop-filter: blur(` and must narrow to `(?<!backdrop-)filter:\s*blur`; its two font
assertions go; its no-scrollbar assertion passes as it stands; `data.js` keeps its shape.

## Tools

- `npm run shoot` needs the global Playwright (`NODE_PATH`), reached through `createRequire`
  because an ESM `import` ignores `NODE_PATH`.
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
