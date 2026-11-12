#!/usr/bin/env node
/* designsync.mjs: this app's design is Ambient's own files, never a copy typed here.
 *
 * COPY THIS FILE to the app's tools/designsync.mjs and set the two paths under "This app".
 * Nothing in the app may load off another origin, so the app carries the design system:
 *   - src/tokens.css, whole, between two markers in the app's stylesheet
 *   - any of ambient.css, ambient.js and icons.svg, as files beside it
 * The app's build imports matches() and refuses to ship while a copy differs from the system.
 *
 *   node tools/designsync.mjs --pull     write the block and the files from ../ambient-ds (or $AMBIENT_DS)
 *   node tools/designsync.mjs --check    non-zero if anything carried is not the design system's
 *
 * THE DESIGN SYSTEM IS THE SOURCE. Change it there, --pull, build. An edit inside the markers,
 * or to a carried file, is overwritten by the next --pull and fails --check until then.
 * Pull only from ambient-ds main: this reads whatever branch that checkout has out. */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* ---- This app ---- */
/* the stylesheet that carries the tokens between the markers */
const APP_CSS = resolve(REPO, "src", "app", "app.css");
/* the system's files this app carries whole, and where; leave out what the app does not use */
const CARRIED = {
  "ambient.css": resolve(REPO, "src", "app", "ambient.css"),
  "ambient.js": resolve(REPO, "src", "app", "ambient.js"),
  "icons.svg": resolve(REPO, "src", "app", "icons.svg"),
};
/* ---- end ---- */

const DS_ROOT = resolve(process.env.AMBIENT_DS || resolve(REPO, "..", "ambient-ds"));
const DS_SRC = resolve(DS_ROOT, "src");
/* Ambient ships no face: the system's own font on every device. The name stays so a build that
   hashed, copied and precached a design system's fonts reads an empty list and does nothing. */
export const FONT_FILES = [];
export const BEGIN = "/* ==== DESIGN tokens: generated from Code/ambient-ds src/tokens.css by tools/designsync.mjs --pull. Edit the design system, --pull; never this block. ==== */";
export const END = "/* ==== END DESIGN tokens ==== */";

const read = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");

/** The design system's token file, verbatim, or null when the system is not on this machine. */
export function tokens() {
  const f = resolve(DS_SRC, "tokens.css");
  return existsSync(f) ? read(f).trim() : null;
}
/** The version the design system is at, from the first line of its token file. */
export function version() {
  const m = /Ambient tokens (\d+\.\d+\.\d+)/.exec(tokens() || "");
  return m ? m[1] : null;
}

function locate(css) {
  const i = css.indexOf(BEGIN);
  if (i < 0) return null;
  const j = css.indexOf(END, i);
  if (j < 0) throw new Error("designsync: begin marker without an end marker");
  if (css.indexOf(BEGIN, i + 1) >= 0) throw new Error("designsync: the begin marker appears twice");
  return { i, j: j + END.length };
}

/** The block the app's stylesheet carries now, between the markers, or null. */
export function carried() {
  const css = read(APP_CSS), at = locate(css);
  return at ? css.slice(at.i + BEGIN.length + 1, at.j - END.length - 1) : null;
}

/** What differs from the design system: an empty list when the app is level with it. */
export function drift() {
  const want = tokens();
  if (want == null) throw new Error("designsync: no design system at " + DS_SRC + " (set AMBIENT_DS)");
  const out = [];
  if (carried() !== want) out.push("the tokens in " + APP_CSS);
  for (const [name, mine] of Object.entries(CARRIED)) {
    if (!existsSync(mine) || read(mine) !== read(resolve(DS_SRC, name))) out.push(mine);
  }
  return out;
}
/** True when everything carried is the design system's, byte for byte (line endings aside). */
export const matches = () => drift().length === 0;
/** Ambient has no font files, so there is nothing to differ. */
export const fontsMatch = () => true;

function main() {
  const mode = process.argv[2] || "--check";
  if (mode === "--pull") {
    const want = tokens();
    if (want == null) { console.log("  FAIL  no design system at " + DS_SRC + " (set AMBIENT_DS)"); process.exit(1); }
    const css = read(APP_CSS), at = locate(css);
    if (!at) { console.log("  FAIL  " + APP_CSS + " carries no DESIGN tokens markers; add the BEGIN and END lines where the tokens go"); process.exit(1); }
    writeFileSync(APP_CSS, css.slice(0, at.i) + BEGIN + "\n" + want + "\n" + END + css.slice(at.j), "utf8");
    console.log("  ok    pulled Ambient " + version() + ": " + want.split("\n").length + " lines of tokens into " + APP_CSS);
    for (const [name, mine] of Object.entries(CARRIED)) {
      mkdirSync(dirname(mine), { recursive: true });
      writeFileSync(mine, read(resolve(DS_SRC, name)), "utf8");
      console.log("  ok    pulled " + name);
    }
  } else if (mode === "--check") {
    const off = drift();
    for (const f of off) console.log("  FAIL  not the design system's: " + f);
    if (off.length) { console.log("        run: node tools/designsync.mjs --pull"); process.exit(1); }
    console.log("  ok    level with Ambient " + version() + ": the tokens and " + Object.keys(CARRIED).length + " carried files, byte for byte");
  } else {
    console.log("usage: node tools/designsync.mjs [--pull|--check]");
    process.exit(2);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
