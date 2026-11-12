# Ambient design system: how to work here

This repo is the source of the look of Salt QR and the finance vault. Apps carry copies of it
and their builds refuse to ship on drift, so a change is made here first and pulled, never
typed into an app.

## 1. Rules every change holds

1. Nothing a page could not load under `default-src 'none'; script-src 'self'; style-src 'self'`:
   no inline script, style or `style=`, no handler attribute, nothing from another origin, no
   font file, no dependency that reaches a browser.
2. A colour is chosen only in `src/palette.mjs`. `src/tokens.css` and `docs/contrast.json` are
   generated: never edit them by hand. `src/ambient.css` names no colour, only tokens.
3. A new pairing of colours goes into `measure()` in `scripts/build-tokens.mjs` before it is
   drawn. The build fails under 4.5:1 for text and 3:1 for an edge or a glyph.
4. Only `--amb-ink` is set on the mesh. `--amb-ink-2` and `--amb-ink-3` are for grounds.
5. A control is 44px or more each way (`--amb-tap`), a field's text 16px or more, no text under
   12px. `dvh`, never `vh`. Safe-area insets through the `--amb-safe-*` tokens.
6. Motion has two tiers (`--amb-dur`, `--amb-dur-fast`) and moves only transform, opacity and
   colour. Reduced motion sets both to nothing. No script waits on an animation ending.
7. No scrollbar is drawn, no `overflow-x: auto`, no `filter: blur` on a layer. Glass is
   `backdrop-filter` with a solid ground first.
8. The system frames a payment code and never draws, rounds or covers one. Its thumb is 56px.
9. A reset is written inside `:where()`, so one class always outranks it.
10. Sample data is invented and neutral. The check sweeps for the owner's name by Salt QR's
    own rule; it must never appear here.
11. British English. No em or en dash in any file.

## 2. The loop

1. Edit `src/` (and `scripts/build-specimen.mjs` so the specimen shows the change).
2. `npm run build`, then `npm run check`. Both must pass.
3. `npm run serve` in the background, then `npm run shoot`. Read the shots that changed.
4. Raise the version in `package.json` (the token file's first line follows it) and rebuild.
5. Commit on `main`, push, then `npm run propagate` for the apps that have moved on.

## 3. Adding a part an app asks for

Add the class to `src/ambient.css`, show it in the specimen's Parts (and in a screen if it is
one), and name it in `docs/component-map.json` if it answers one of the 100 items. A part the
system lacks is a gap to close here, never a reason for an app to draw its own.

## 4. Bounds

- Never edit `qr-command` or `qr-vault` from here. They change through their own
  `tools/designsync.mjs --pull`, in a worktree, from the session that owns them.
- Never change the shape of Salt QR's `data.js`: Salt Counter reads it.
- Tap to pay and NFC cannot be built by a page; say so, do not imitate them.

## 5. Records

Current facts are in `MEMORY.md`; history is the git log. A page for the owner to read is HTML,
and this repo's page is the specimen.

@MEMORY.md
