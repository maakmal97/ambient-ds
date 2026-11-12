#!/usr/bin/env node
/* build-tokens.mjs: src/palette.mjs and src/scale.css in, src/tokens.css and docs/contrast.json out.
 *
 *   node scripts/build-tokens.mjs           write both files; exit 1 if any pair is under its floor
 *   node scripts/build-tokens.mjs --check   write nothing; exit 1 on a floor, or if src/tokens.css
 *                                           is not what this palette builds (a hand edit, or drift)
 *
 * Every colour a component reads is solved here, per mood and per mode, and every pair a
 * component puts together is measured here. A token that fails its floor fails the build, so
 * src/tokens.css cannot carry text under WCAG AA. */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MOODS, ACCENT, STATUS, TARGET, DARK, LIGHT } from "../src/palette.mjs";
import { parse, hex, rgba, ratio, over, oklch, srgb, atL, solveL } from "./colour.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VERSION = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8")).version;
const WHITE = [255, 255, 255];
const MODES = ["light", "dark"];
const KEYS = Object.keys(MOODS);

/* A neutral of the mood's own hue, to start a solve from. */
const tint = (seed, l, c) => srgb({ l, c, h: oklch(seed).h });
const worst = (fg, grounds) => Math.min(...grounds.map((g) => ratio(fg, g)));

/* Every mix of the base and the three stops, in steps of an eighth: what a gradient can show
   between its stops. CSS blends in gamma space, where a midpoint can be darker than both ends,
   so the stops alone do not prove the ink. */
function blends(colours) {
  const out = [], n = 8;
  for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) for (let c = 0; a + b + c <= n; c++) {
    const w = [a, b, c, n - a - b - c].map((x) => x / n);
    out.push([0, 1, 2].map((i) => colours.reduce((s, col, k) => s + col[i] * w[k], 0)));
  }
  return out;
}

/* ---- one mood in one mode: its grounds, glass, inks and mesh ---- */
function ground(key, mode) {
  const s = Object.fromEntries(Object.entries(MOODS[key].seeds).map(([k, v]) => [k, parse(v)]));
  const dark = mode === "dark";
  const g = dark
    ? { base: atL(s.deep, DARK.base, DARK.chroma), surface: atL(s.deep, DARK.surface, DARK.chroma),
        raised: atL(s.deep, DARK.raised, DARK.chroma), well: atL(s.deep, DARK.well, DARK.chroma) }
    : { base: tint(s.mid, LIGHT.base, LIGHT.chroma), surface: WHITE, raised: WHITE, well: tint(s.mid, LIGHT.well, LIGHT.chroma) };
  const glass = dark
    ? { capsule: [...g.well, 0.8], mini: [...g.raised, 0.86], sheet: [...g.surface, 0.94] }
    : { capsule: [...WHITE, 0.78], mini: [...WHITE, 0.88], sheet: [...WHITE, 0.94] };
  const ink = dark ? WHITE : atL(s.deep, Math.min(oklch(s.deep).l, 0.3));

  /* The mesh: each seed keeps its hue and chroma and moves in lightness only as far as the ink
     needs. The target climbs until every blend of the stops holds the floor too. */
  let stops, t = TARGET.text;
  for (;; t += 0.05) {
    stops = ["mid", "high", "glow"].map((k) => solveL(s[k], (c) => ratio(ink, c) >= t, dark ? -1 : 1));
    if (worst(ink, blends([g.base, ...stops])) >= TARGET.floorText + 0.02) break;
    if (t > 9) throw new Error(`${key} ${mode}: no mesh holds the ink`);
  }
  const solid = { capsule: over(glass.capsule, g.base), mini: over(glass.mini, g.base), sheet: over(glass.sheet, g.base) };
  /* where text sits: the four grounds, and each glass over the base */
  const text = [g.base, g.surface, g.raised, g.well, solid.capsule, solid.mini, solid.sheet];
  const ink2 = solveL(tint(s.mid, 0.5, 0.03), (c) => worst(c, text) >= TARGET.strong, dark ? 1 : -1);
  const ink3 = solveL(tint(s.mid, 0.5, 0.03), (c) => worst(c, text) >= TARGET.text, dark ? 1 : -1);
  const edge = solveL(tint(s.mid, 0.6, 0.03), (c) => worst(c, [g.base, g.surface, g.raised, g.well]) >= TARGET.edge, dark ? 1 : -1);
  return { key, mode, dark, s, g, glass, solid, ink, ink2, ink3, edge, stops, text,
    pill: dark ? WHITE : ink, onPill: dark ? g.base : WHITE };
}

/* ---- one mode: what every mood in it shares ---- */
function shared(mode, moods) {
  const dark = mode === "dark";
  const circle = dark ? [12, 14, 24, 0.4] : [...WHITE, 0.6];
  /* the accent and the status colours are text on any ground of any mood, and the accent is also
     the active tab on the rail, which can sit over the mesh */
  const text = moods.flatMap((m) => [...m.text, ...m.stops.map((st) => over(m.glass.capsule, st))]);
  const solve = (seed) => solveL(parse(seed), (c) => worst(c, text) >= TARGET.text, dark ? 1 : -1);
  const accent = solve(ACCENT);
  const dusk = [11, 16, 32];
  const onAccent = ratio(WHITE, accent) >= ratio(dusk, accent) ? WHITE : dusk;
  return { mode, dark, circle, accent, onAccent, pos: solve(STATUS.pos), neg: solve(STATUS.neg), warn: solve(STATUS.warn),
    css: dark
      ? { line: "rgba(255, 255, 255, 0.14)", rim: "rgba(255, 255, 255, 0.14)", sheen: "rgba(255, 255, 255, 0.08)",
          scrim: "rgba(10, 11, 18, 0.55)", float: "0 12px 32px -6px rgba(0, 0, 0, 0.5)", card: "0 8px 22px -12px rgba(0, 0, 0, 0.5)" }
      : { line: "rgba(18, 22, 38, 0.12)", rim: "rgba(18, 22, 38, 0.08)", sheen: "rgba(255, 255, 255, 0.85)",
          scrim: "rgba(18, 22, 38, 0.34)", float: "0 10px 30px -8px rgba(18, 22, 38, 0.24)",
          card: "0 1px 2px rgba(18, 22, 38, 0.05), 0 8px 22px -12px rgba(18, 22, 38, 0.18)" } };
}

/* ---- measure every pair a component puts together ---- */
function measure(m, sh) {
  const pairs = [];
  const add = (fg, fgC, bg, bgC, min) => pairs.push({ fg, bg, ratio: Math.floor(ratio(fgC, bgC) * 100) / 100, min });
  const T = TARGET.floorText, E = TARGET.floorEdge;
  const named = [["base", m.g.base], ["surface", m.g.surface], ["raised", m.g.raised], ["well", m.g.well],
    ["capsule glass on base", m.solid.capsule], ["mini glass on base", m.solid.mini], ["sheet glass on base", m.solid.sheet]];
  const stopNames = ["mesh-1", "mesh-2", "mesh-3"];
  for (const [n, c] of named) { add("ink", m.ink, n, c, T); add("ink-2", m.ink2, n, c, T); add("ink-3", m.ink3, n, c, T); add("accent", sh.accent, n, c, T); }
  for (const [n, c] of named.slice(0, 4)) {
    add("pos", sh.pos, n, c, T); add("neg", sh.neg, n, c, T); add("warn", sh.warn, n, c, T); add("line-field", m.edge, n, c, E);
  }
  m.stops.forEach((st, i) => {
    add("ink", m.ink, stopNames[i], st, T);
    add("pill", m.pill, stopNames[i], st, E);
    add("ink", m.ink, "circle glass on " + stopNames[i], over(sh.circle, st), T);
    add("ink", m.ink, "mini glass on " + stopNames[i], over(m.glass.mini, st), T);
    add("ink", m.ink, "capsule glass on " + stopNames[i], over(m.glass.capsule, st), T);
    add("ink-2", m.ink2, "capsule glass on " + stopNames[i], over(m.glass.capsule, st), T);
    add("accent", sh.accent, "capsule glass on " + stopNames[i], over(m.glass.capsule, st), T);
  });
  const mesh = blends([m.g.base, ...m.stops]);
  pairs.push({ fg: "ink", bg: "any blend of the mesh (165 sampled)", ratio: Math.floor(worst(m.ink, mesh) * 100) / 100, min: T });
  add("ink", m.ink, "circle glass on base", over(sh.circle, m.g.base), T);
  add("on-pill", m.onPill, "pill", m.pill, T);
  add("on-accent", sh.onAccent, "accent", sh.accent, T);
  add("on-accent (switch knob)", sh.onAccent, "line-field (switch off)", m.edge, E);
  add("accent (meter)", sh.accent, "well", m.g.well, E);
  return pairs;
}

/* ---- write the CSS ---- */
const decl = (o) => Object.entries(o).map(([k, v]) => `  --amb-${k}: ${v};`).join("\n");
const moodDecl = (m) => decl({
  base: hex(m.g.base), surface: hex(m.g.surface), raised: hex(m.g.raised), well: hex(m.g.well),
  "mesh-1": hex(m.stops[0]), "mesh-2": hex(m.stops[1]), "mesh-3": hex(m.stops[2]),
  ink: hex(m.ink), "ink-2": hex(m.ink2), "ink-3": hex(m.ink3), "line-field": hex(m.edge),
  pill: hex(m.pill), "on-pill": hex(m.onPill),
  "glass-capsule": rgba(m.glass.capsule, m.glass.capsule[3]), "glass-mini": rgba(m.glass.mini, m.glass.mini[3]),
  "glass-sheet": rgba(m.glass.sheet, m.glass.sheet[3]),
  "solid-capsule": hex(m.solid.capsule), "solid-mini": hex(m.solid.mini), "solid-sheet": hex(m.solid.sheet),
  "solid-circle": hex(m.dark ? m.g.well : WHITE),
});
const modeDecl = (sh) => decl({
  accent: hex(sh.accent), "on-accent": hex(sh.onAccent), pos: hex(sh.pos), neg: hex(sh.neg), warn: hex(sh.warn),
  line: sh.css.line, rim: sh.css.rim, sheen: sh.css.sheen, scrim: sh.css.scrim,
  "shadow-float": sh.css.float, "shadow-card": sh.css.card, "glass-circle": rgba(sh.circle, sh.circle[3]),
}) + `\n  color-scheme: ${sh.mode};`;

/* Who a block applies to. Light is the page as drawn; dark comes from the device, or from
   data-theme="dark" on any element; data-theme="light" holds a page or a part of one light.
   data-mood sits on the same element as data-theme, or under it. */
const SEL = {
  lightMode: () => [":root", ':root [data-theme="light"]'],
  lightMood: (k) => [...(k === KEYS[0] ? [":root", ':root [data-theme="light"]'] : []), `[data-mood="${k}"]`,
    `:root [data-theme="light"][data-mood="${k}"]`, `:root [data-theme="light"] [data-mood="${k}"]`],
  deviceMode: () => [':root:not([data-theme="light"])'],
  deviceMood: (k) => [...(k === KEYS[0] ? [':root:not([data-theme="light"])'] : []),
    `:root:not([data-theme="light"])[data-mood="${k}"]`, `:root:not([data-theme="light"]) [data-mood="${k}"]`],
  darkMode: () => ['[data-theme="dark"]'],
  darkMood: (k) => [...(k === KEYS[0] ? ['[data-theme="dark"]'] : []), `[data-theme="dark"][data-mood="${k}"]`, `[data-theme="dark"] [data-mood="${k}"]`],
};
const rule = (sels, body, pad = "") => `${pad}${sels.join(",\n" + pad)} {\n${body.split("\n").map((l) => pad + l).join("\n")}\n${pad}}`;

function build() {
  const out = {}, report = { version: VERSION, floors: { text: TARGET.floorText, edge: TARGET.floorEdge }, moods: {} };
  for (const mode of MODES) {
    const moods = KEYS.map((k) => ground(k, mode));
    const sh = shared(mode, moods);
    out[mode] = { moods, sh };
    for (const m of moods) {
      const pairs = measure(m, sh);
      (report.moods[m.key] ||= { name: MOODS[m.key].name, was: MOODS[m.key].was, saltqr: MOODS[m.key].saltqr, vault: MOODS[m.key].vault, seeds: MOODS[m.key].seeds })[mode] = {
        tokens: { base: hex(m.g.base), surface: hex(m.g.surface), raised: hex(m.g.raised), well: hex(m.g.well),
          "mesh-1": hex(m.stops[0]), "mesh-2": hex(m.stops[1]), "mesh-3": hex(m.stops[2]), ink: hex(m.ink), "ink-2": hex(m.ink2),
          "ink-3": hex(m.ink3), "line-field": hex(m.edge), accent: hex(sh.accent), "on-accent": hex(sh.onAccent),
          pos: hex(sh.pos), neg: hex(sh.neg), warn: hex(sh.warn), pill: hex(m.pill), "on-pill": hex(m.onPill) },
        lowestText: Math.min(...pairs.filter((p) => p.min === TARGET.floorText).map((p) => p.ratio)),
        lowestEdge: Math.min(...pairs.filter((p) => p.min === TARGET.floorEdge).map((p) => p.ratio)),
        pairs,
      };
    }
  }
  const head = (m) => `/* ---- ${MOODS[m.key].name}, ${m.mode}: text never under ${report.moods[m.key][m.mode].lowestText}:1 ---- */`;
  const scale = readFileSync(resolve(ROOT, "src", "scale.css"), "utf8").replace(/\r\n/g, "\n").trim();
  const L = out.light, D = out.dark;
  const css = [
    `/* Ambient tokens ${VERSION}. GENERATED by scripts/build-tokens.mjs from src/palette.mjs and src/scale.css:\n   change those and run npm run build, never this file. A consumer carries it whole, byte for byte. */`,
    scale,
    "/* ==== Colour: light, the page as drawn ==== */",
    rule(SEL.lightMode(), modeDecl(L.sh)),
    ...L.moods.flatMap((m) => [head(m), rule(SEL.lightMood(m.key), moodDecl(m))]),
    "/* ==== Colour: dark, when the device asks for it. A twilight ground, never black. ==== */",
    "@media (prefers-color-scheme: dark) {",
    rule(SEL.deviceMode(), modeDecl(D.sh), "  "),
    ...D.moods.flatMap((m) => ["  " + head(m), rule(SEL.deviceMood(m.key), moodDecl(m), "  ")]),
    "}",
    '/* ==== Colour: dark, where data-theme="dark" says so ==== */',
    rule(SEL.darkMode(), modeDecl(D.sh)),
    ...D.moods.map((m) => rule(SEL.darkMood(m.key), moodDecl(m))),
    "/* ==== The colours a change of mood glides between (ambient.js sets the transition) ==== */",
    ...["base", "surface", "raised", "well", "mesh-1", "mesh-2", "mesh-3"].map((k) =>
      `@property --amb-${k} { syntax: "<color>"; inherits: true; initial-value: ${hex(L.moods[0].g[k] || L.moods[0].stops[+k.slice(-1) - 1])}; }`),
  ].join("\n") + "\n";
  return { css, report };
}

const { css, report } = build();
const fails = Object.entries(report.moods).flatMap(([k, v]) => MODES.flatMap((mode) =>
  v[mode].pairs.filter((p) => p.ratio < p.min).map((p) => `${k} ${mode}: ${p.fg} on ${p.bg} is ${p.ratio}:1, under ${p.min}:1`)));
const count = Object.values(report.moods).reduce((n, v) => n + v.light.pairs.length + v.dark.pairs.length, 0);
const TOKENS = resolve(ROOT, "src", "tokens.css"), REPORT = resolve(ROOT, "docs", "contrast.json");
const json = JSON.stringify(report, null, 1) + "\n";

if (process.argv.includes("--check")) {
  const same = (f, want) => { try { return readFileSync(f, "utf8").replace(/\r\n/g, "\n") === want; } catch { return false; } };
  if (!same(TOKENS, css)) fails.push("src/tokens.css is not what the palette builds; run: npm run build");
  if (!same(REPORT, json)) fails.push("docs/contrast.json is not what the palette builds; run: npm run build");
} else {
  mkdirSync(dirname(REPORT), { recursive: true });
  writeFileSync(TOKENS, css, "utf8");
  writeFileSync(REPORT, json, "utf8");
}
for (const f of fails) console.log("  FAIL  " + f);
if (fails.length) process.exit(1);
console.log(`  ok    tokens ${VERSION}: ${KEYS.length} moods in ${MODES.length} modes, ${count} pairs measured, none under its floor`);
for (const [k, v] of Object.entries(report.moods)) for (const mode of MODES)
  console.log(`        ${(MOODS[k].name + " " + mode).padEnd(14)} text ${String(v[mode].lowestText).padEnd(5)} edge ${v[mode].lowestEdge}`);
