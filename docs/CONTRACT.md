# The pull contract

How an app takes its design from Ambient. Two consumers are planned: Salt QR (`Code\qr-command`,
at Stage 4 of the vault plan, on the owner's yes) and the finance vault (`Code\qr-vault`, from
Stage 5). Neither can load anything at run time (`default-src 'none'`, `script-src 'self'`), so
each carries a copy, and each build refuses to ship while its copy differs from this repo.

## 1. What is carried

| File here | What it is | How an app carries it |
|---|---|---|
| `src/tokens.css` | Every token: geometry, type, motion, and colour per mood and mode. Generated. | Whole, between the DESIGN markers in the app's stylesheet. Required. |
| `src/ambient.css` | The components, as plain classes over the tokens. | As a file beside the app's stylesheet, linked after it. |
| `src/ambient.js` | The components' behaviour. No dependency. | As a file, loaded with `<script src>`. |
| `src/icons.svg` | 29 glyphs as one sprite. | Inlined into the page by the app's build, at the top of `<body>`. |

There are no font files: the type is the system's own face on each device, so `FONT_FILES` is
empty and nothing is hashed, copied or precached for it.

A carried file or block is never edited in the app. The app's own CSS names no colour: it reads
tokens. A part the system lacks is asked for here, added here, the version raised, and pulled.

## 2. The tool

Each app owns `tools/designsync.mjs`, a copy of `consumer/designsync.mjs` from this repo with
its two paths set (the stylesheet that holds the markers; which files it carries, and where).

```
node tools/designsync.mjs --pull     write the block and the files from ..\ambient-ds
node tools/designsync.mjs --check    non-zero if anything carried is not the system's
```

It reads `..\ambient-ds`, or `AMBIENT_DS` from a worktree. **Pull only from `main`**: it reads
whatever branch that checkout has out. The app's build imports `matches()` and stops on drift;
the tool also exports `drift()`, `tokens()`, `carried()`, `version()`, `fontsMatch()`,
`FONT_FILES`, `BEGIN` and `END`, the names Salt QR's build already imports from its present tool.

The markers, on lines of their own in the stylesheet:

```
/* ==== DESIGN tokens: generated from Code/ambient-ds src/tokens.css by tools/designsync.mjs --pull. Edit the design system, --pull; never this block. ==== */
/* ==== END DESIGN tokens ==== */
```

## 3. A change reaches every app at once

A design change is made here first, never typed into an app. Then, from this repo:

```
npm run propagate -- --qr-command <worktree> --qr-vault <worktree>
```

runs each app's own `--pull` and build against this checkout and prints what moved. It commits
nothing: each app commits, versions and ships by its own `CLAUDE.md`. An app that has not yet
moved onto Ambient is skipped and named.

## 4. What a page must do

- `<body class="amb">`, and one `.amb-shell` the height of the screen. `.amb-screen` scrolls
  inside it; `.amb-appbar`, `.amb-dock` and a toast float over it.
- A mood is `data-mood="lagoon|flare|dusk|slate"` on the shell, or on any part (a thumb, a card).
  Change it with `Ambient.mood(name, element)` so the colours glide.
- Dark follows the device. `data-theme="dark"` or `"light"` on `<html>` holds it; on a part,
  `data-mood` goes on the same element or below it. `<meta name="color-scheme" content="light dark">`.
- Only `--amb-ink` is set on a `.amb-mesh`. The second and third inks are for the ground.
- A payment code stands in `.amb-codeframe__field`. Nothing is drawn over it, and its canvas
  takes no radius: the system frames a code and never draws, rounds or covers one.
- A new pairing of colours is added to `measure()` in `scripts/build-tokens.mjs` before it is drawn.

## 5. Versions

Semantic: 0.x while the first apps move on. A change that alters a token's value or a class's
markup raises the minor; an addition raises the patch. The version is in `package.json` and on
the first line of `src/tokens.css`; an app records the version and commit it pulled in its own
`MEMORY.md`.

## 6. Moving Salt QR onto Ambient (Stage 4, on the owner's yes)

A change of source and an edit to its rule 7, then the redesign itself:

1. `tools/designsync.mjs` is replaced by a copy of `consumer/designsync.mjs`, `APP_CSS` set to
   `src/app/app.css`. The BEGIN marker line in `app.css` is replaced by Ambient's; END is the same.
2. Rule 7 in its `CLAUDE.md` names `ambient-ds` `main` as the source, and `MEMORY.md` the path.
3. `app.css`'s own rules read `--amb-*` in place of `--salt-*`. `--thumb` and `THUMB` stay 56.
4. Its suite is re-aimed where it pins the old system, and only there:
   - the two Salt faces (`FONT_FILES` in `test/verify.mjs`, the `font-family: 'Newsreader'`
     assertion, the precache of both): Ambient ships none;
   - `!/filter:\s*blur/` also matches `backdrop-filter: blur(`, so it fails on Ambient's glass.
     Its intent (no filter on a full-screen layer) holds: the mesh uses none. Narrow it to
     `(?<!backdrop-)filter:\s*blur`;
   - the no-scrollbar assertion passes as it stands: the same two rules, once each;
   - `overflow-x:auto` appears nowhere in Ambient.
5. `index.html`: `color-scheme` becomes `light dark`, and `theme-color` follows the base.
6. `data.js` does not change shape. Salt Counter reads it, and nothing here touches it.
