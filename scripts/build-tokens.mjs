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
import { MOODS, ACCENTS, STATUS, TARGET, DARK, LIGHT, HOVER, GLASS, SERIES, MAP, KINDS, TURN_VIA, SHARE } from "../src/palette.mjs";
import { parse, hex, rgba, ratio, over, oklch, srgb, drawn, atL, solveL, lum, de2000, seen, DICHROMATS } from "./colour.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VERSION = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8")).version;
const WHITE = [255, 255, 255];
const MODES = ["light", "dark"];
const KEYS = Object.keys(MOODS);
const STOPS = ["mesh-1", "mesh-2", "mesh-3"];

/* A neutral of the mood's own hue, to start a solve from. */
const tint = (seed, l, c) => srgb({ l, c, h: oklch(seed).h });
const worst = (fg, grounds) => Math.min(...grounds.map((g) => ratio(fg, g)));

/* Every mix of the base and the three stops, in steps of an eighth: what a gradient can show
   between its stops. CSS blends in gamma space, where a midpoint can be darker than both ends,
   so the stops alone do not prove the ink. */
function blends(colours, n = 8, w = [], out = []) {
  if (w.length === colours.length - 1) { const v = [...w, n - w.reduce((s, x) => s + x, 0)]; out.push([0, 1, 2].map((i) => colours.reduce((s, col, k) => s + col[i] * v[k] / n, 0))); return out; }
  for (let a = 0; a <= n - w.reduce((s, x) => s + x, 0); a++) blends(colours, n, [...w, a], out);
  return out;
}

/* where a pointer's hover fill goes under text: an action on a ground or in a sheet, a tab on the capsule */
const hovers = (mode, g, solid, glass, stops) => [["base", g.base], ["surface", g.surface], ["raised", g.raised], ["sheet glass", solid.sheet], ["capsule glass", solid.capsule],
  ...stops.map((st, i) => ["capsule glass on " + STOPS[i], over(glass.capsule, st)])].map(([n, c]) => ["hover on " + n, over(HOVER[mode], c)]);

/* ---- one mood in one mode: its grounds, glass, inks and mesh. A is how solid each glass is. ---- */
function ground(key, mode, A) {
  const s = Object.fromEntries(Object.entries(MOODS[key].seeds).map(([k, v]) => [k, parse(v)]));
  const dark = mode === "dark";
  const g = dark
    ? { base: atL(s.deep, DARK.base, DARK.chroma), surface: atL(s.deep, DARK.surface, DARK.chroma),
        raised: atL(s.deep, DARK.raised, DARK.chroma), well: atL(s.deep, DARK.well, DARK.chroma) }
    : { base: tint(s.mid, LIGHT.base, LIGHT.chroma), surface: WHITE, raised: WHITE, well: tint(s.mid, LIGHT.well, LIGHT.chroma) };
  const glass = dark
    ? { capsule: [...g.surface, A.capsule], mini: [...g.raised, A.mini], sheet: [...g.surface, A.sheet], tile: [...g.raised, A.tile] }
    : { capsule: [...WHITE, A.capsule], mini: [...WHITE, A.mini], sheet: [...WHITE, A.sheet], tile: [...WHITE, A.tile] };
  const ink = dark ? WHITE : atL(s.deep, Math.min(oklch(s.deep).l, 0.3));
  const pill = dark ? WHITE : ink;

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
  const hovered = hovers(mode, g, solid, glass, stops);
  const ink2 = solveL(tint(s.mid, 0.5, 0.03), (c) => worst(c, [...text, ...hovered.map((h) => h[1])]) >= TARGET.strong, dark ? 1 : -1);
  const ink3 = solveL(tint(s.mid, 0.5, 0.03), (c) => worst(c, text) >= TARGET.text, dark ? 1 : -1);
  const edge = solveL(tint(s.mid, 0.6, 0.03), (c) => worst(c, [g.base, g.surface, g.raised, g.well]) >= TARGET.edge, dark ? 1 : -1);
  /* 0.7.53, the mood's accent (ACCENTS): text on any of this mood's grounds, the current tab on capsule glass over its
     mesh, and over a hover fill; its seed's hue and chroma, its lightness moved only as far as that needs. wash(),
     tile(), water() and the glass then settle to it, and measure() holds it apart from the states. */
  if (!ACCENTS.seeds[key]) throw new Error(`${key}: no accent seed. A mood needs one in ACCENTS.seeds in src/palette.mjs, beside its four seeds in MOODS`);
  const accent = solveL(parse(ACCENTS.seeds[key]), (c) => worst(c, [...text, ...stops.map((st) => over(glass.capsule, st)), ...hovered.map((h) => h[1])]) >= TARGET.text, dark ? 1 : -1);
  /* A chart's series. Each keeps its seed's hue and chroma and is set at the lightness where its
     worst ratio against the grounds a chart stands on (the base, a surface, a well) meets its rung
     of the ladder: the last at the floor, each one before it a step further. */
  const on = [g.base, g.surface, g.well];
  const rung = (hue, chroma, t) => {
    let lo = 0, hi = 1;
    const at = (l) => srgb({ l, c: chroma, h: hue });
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2, pass = worst(at(mid), on) >= t; if (dark ? pass : !pass) hi = mid; else lo = mid; }
    return at(dark ? hi : lo);
  };
  const hues = [...SERIES.hues[key].map((n) => oklch(n[0] === "#" ? parse(n) : s[n])), { h: oklch(s.mid).h, c: SERIES.neutral }];
  const series = hues.map((o, i) => rung(o.h, o.c, SERIES.floor * SERIES.step ** (hues.length - 1 - i) * (i ? 1 : SERIES.lead)));
  /* A kind: its seed's hue and chroma, at the lightness where its worst ratio on the four grounds a mark
     stands on meets its rung of the ladder in this mode (the edge's target, times the step for each rung),
     and no further. */
  const marks = [g.base, g.surface, g.raised, g.well];
  const kinds = KINDS.seeds.map(({ seed, rung: rungs }, i) => {
    const rung = rungs[mode], o = oklch(parse(seed)), t = TARGET.edge * KINDS.step ** rung;
    const at = (l) => srgb({ l, c: o.c, h: o.h });
    let lo = 0, hi = 1;
    for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2, pass = worst(at(mid), marks) >= t; if (dark ? pass : !pass) hi = mid; else lo = mid; }
    const c = at(dark ? hi : lo);
    if (worst(c, marks) < t) throw new Error(`${key} ${mode}: kind-${i + 1} (${seed}) cannot reach rung ${rung}, ${t.toFixed(2)}:1, on the grounds a mark stands on`);
    return c;
  });
  /* the furthest thing from a glass that can pass under it */
  const under = dark ? ["a code's white field", WHITE] : ["the pill", pill];
  return { key, mode, dark, s, g, glass, solid, ink, ink2, ink3, edge, accent, stops, text, hovered, under, pill, onPill: dark ? g.base : WHITE, series, kinds };
}

/* ---- one mode: what every mood in it shares ---- */
function shared(mode, moods, circleA) {
  const dark = mode === "dark";
  const circle = dark ? [12, 14, 24, circleA] : [...WHITE, circleA];
  /* the status colours are text on any ground of any mood, on capsule glass over the mesh, and over a hover fill. Each
     mood's accent is its own (ground() above); the ink on an accent is one a mode, the better of white and a deep dusk
     on every mood's accent, so it reads the same in every mood */
  const text = moods.flatMap((m) => [...m.text, ...m.stops.map((st) => over(m.glass.capsule, st)), ...m.hovered.map((h) => h[1])]);
  const solve = (seed) => solveL(parse(seed), (c) => worst(c, text) >= TARGET.text, dark ? 1 : -1);
  const dusk = [11, 16, 32], accents = moods.map((m) => m.accent);
  const onAccent = worst(WHITE, accents) >= worst(dusk, accents) ? WHITE : dusk;
  return { mode, dark, circle, onAccent, pos: solve(STATUS.pos), neg: solve(STATUS.neg), warn: solve(STATUS.warn),
    css: dark
      ? { line: "rgba(255, 255, 255, 0.14)", rim: "rgba(255, 255, 255, 0.14)", sheen: "rgba(255, 255, 255, 0.08)",
          scrim: "rgba(10, 11, 18, 0.55)", float: "0 12px 32px -6px rgba(0, 0, 0, 0.5)", card: "0 8px 22px -12px rgba(0, 0, 0, 0.5)",
          lit: "rgba(255, 255, 255, 0.78)", dim: "rgba(255, 255, 255, 0.08)", end: "rgba(255, 255, 255, 0.3)", edge: "rgba(0, 0, 0, 0.22)",
          glow: "inset 0 -8px 12px -10px rgba(255, 255, 255, 0.28)", drop: "0 8px 20px -10px rgba(0, 0, 0, 0.35)" }
      : { line: "rgba(18, 22, 38, 0.12)", rim: "rgba(18, 22, 38, 0.08)", sheen: "rgba(255, 255, 255, 0.85)",
          scrim: "rgba(18, 22, 38, 0.34)", float: "0 10px 30px -8px rgba(18, 22, 38, 0.24)",
          card: "0 1px 2px rgba(18, 22, 38, 0.05), 0 8px 22px -12px rgba(18, 22, 38, 0.18)",
          lit: "rgba(255, 255, 255, 1)", dim: "rgba(18, 22, 38, 0.3)", end: "rgba(18, 22, 38, 0.12)", edge: "rgba(18, 22, 38, 0.2)",
          glow: "inset 0 -6px 10px -8px rgba(255, 255, 255, 0.9)", drop: "0 8px 20px -10px rgba(18, 22, 38, 0.22)" } };
}

/* ---- a map's water: the mood's land is its surface, and water is MAP's blue a step darker, as far as
   APART and only as far as everything drawn over it still holds 3:1 there ---- */
function water(m, sh) {
  const o = oklch(parse(MAP.water)), c = MAP.chroma[m.mode];
  const at = (l) => srgb({ l, c, h: o.h }), over = [m.edge, m.accent, m.ink, m.pill];
  const pass = (l) => ratio(at(l), m.g.surface) <= MAP.apart && worst(at(l), over) >= TARGET.edge && lum(at(l)) <= lum(m.g.surface);
  let lo = 0, hi = oklch(m.g.surface).l;
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (pass(mid)) hi = mid; else lo = mid; }
  const w = at(hi);
  if (!pass(hi) || ratio(w, m.g.surface) < MAP.floor) throw new Error(`${m.key} ${m.mode}: water cannot stand ${MAP.floor}:1 from the land and keep what is drawn over it`);
  return w;
}

/* ---- 0.7.51, a slide's wash: the ground a deck's slide body stands on, the mood's mesh again under the flood. Each
   of the mood's seeds mid, high and glow keeps its hue and chroma and moves in lightness only as far as everything
   measured on the surface still holds there (the inks and the states as text, the field's line, a chart's series and
   the kinds as edges), on each stop, on the circle glass a tile lays over it, and on every blend of the stops with the
   surface, the glass over those, and the flood's mesh fading into each stop. Where a blend falls short, the targets
   climb a step, as the mesh's do.
   0.7.52, a page's wash: every page stands on the same three stops drawn over the base, so each blend with the base
   holds the same (and the glass over it), a pointer's hover fill over the wash and over a tile on it holds the text
   a hover carries, and the flood's ink holds where the mesh fades into the wash over the base. ---- */
const HOVERED = (m, sh) => [m.ink, m.ink2, m.accent, sh.neg, sh.warn];
function wash(m, sh) {
  const text = [m.ink, m.ink2, m.ink3, m.accent, sh.pos, sh.neg, sh.warn], marks = [m.edge, ...m.series, ...m.kinds], hov = HOVERED(m, sh);
  const glass = (c) => over(sh.circle, c), shade = (c) => over(HOVER[m.mode], c), T = TARGET.floorText + 0.02, E = TARGET.floorEdge + 0.02;
  const holds = (stops, ground) => {
    const bl = blends([ground, ...stops]), lit = bl.map(glass), hovered = [...bl, ...lit].map(shade);
    return text.every((i) => worst(i, bl) >= T && worst(i, lit) >= T) && marks.every((k) => worst(k, bl) >= E)
      && hov.every((i) => worst(i, hovered) >= T) && worst(m.ink, blends([ground, ...stops, ...m.stops])) >= T;
  };
  for (let up = 0; up < 80; up++) {
    const t = TARGET.text + up * 0.05, e = TARGET.edge + up * 0.05;
    const pass = (c) => text.every((i) => ratio(i, c) >= t && ratio(i, glass(c)) >= t) && marks.every((k) => ratio(k, c) >= e);
    const stops = ["mid", "high", "glow"].map((k) => solveL(m.s[k], pass, m.dark ? -1 : 1, m.dark ? DARK.washChroma : Infinity));
    if (holds(stops, m.g.surface) && holds(stops, m.g.base)) return stops;
  }
  throw new Error(`${m.key} ${m.mode}: no wash holds what a slide's body or a page writes on it`);
}

/* ---- 0.7.52, a tile's glass on a page's wash (GLASS.tile): white in light, the mood's raised pane in dark, made more
   solid a hundredth at a time until every ink and state, and the text a hover carries through a pointer's fill, holds on
   it over any blend of the wash with the base ---- */
function tile(m, sh) {
  const paged = blends([m.g.base, ...m.wash]), text = [m.ink, m.ink2, m.ink3, m.accent, sh.pos, sh.neg, sh.warn], need = TARGET.floorText + 0.02;
  for (let a = m.glass.tile[3]; ; a = Math.min(1, Math.round((a + 0.01) * 100) / 100)) {
    const gl = [...m.glass.tile.slice(0, 3), a], lit = paged.map((c) => over(gl, c)), shaded = lit.map((c) => over(HOVER[m.mode], c));
    if (text.every((i) => worst(i, lit) >= need) && HOVERED(m, sh).every((i) => worst(i, shaded) >= need)) return gl;
    if (a >= 1) throw new Error(`${m.key} ${m.mode}: no tile glass holds what is written on it over a page's wash`);
  }
}
const WASH = ["wash-1", "wash-2", "wash-3"];

/* ---- 0.7.74, clear glass (GLASS in src/palette.mjs says what each is for). What can lie behind each: a part on the mesh has the
   mesh over whatever the mesh fades into (the base, a surface, either wash); a part that floats has any of that, the grounds, and the
   furthest thing that can pass under a glass. ---- */
const meshed = (m) => [[m.g.base], [m.g.surface], [m.g.surface, ...m.wash], [m.g.base, ...m.wash]].flatMap((g) => blends([...g, ...m.stops]));
const passing = (m) => [...meshed(m), m.g.base, m.g.surface, m.g.raised, m.g.well, m.under[1]];
const hundredth = (a, by) => Math.round((a + by) * 100) / 100;
/* made more solid (or, for the clear fill, less white in dark, where white under a white glyph costs it) a hundredth at a time until it holds */
function until(what, start, by, holds) {
  for (let a = start; a >= 0 && a <= 1; a = hundredth(a, by)) if (holds(a)) return a;
  throw new Error(`${what}: no clear glass holds what stands on it`);
}
/* the three every mood shares: solved over every mood of the mode at once */
function clearShared(mode, moods, sh) {
  const G = GLASS[mode], dark = mode === "dark", T = TARGET.floorText + 0.02, E = TARGET.floorEdge + 0.02, scrim = [12, 14, 24];
  const mesh = moods.map((m) => [m, meshed(m)]), pass = moods.map((m) => [m, passing(m)]);
  const clear = until(mode + " clear", G.clear, dark ? -0.01 : 0.01, (a) => mesh.every(([m, gr]) => worst(m.ink, gr.map((c) => over([...WHITE, a], c))) >= E));
  const word = until(mode + " word", G.word, 0.01, (a) => mesh.every(([m, gr]) => { const lit = gr.map((c) => over([...(dark ? scrim : WHITE), a], c)); return worst(m.ink, lit) >= T && worst(sh.pos, lit) >= E; }));
  const float = until(mode + " float", G.float, 0.01, (a) => pass.every(([m, gr]) => worst(m.ink, gr.map((c) => over([...(dark ? scrim : WHITE), a], c))) >= E));
  return { clear: [...WHITE, clear], word: [...(dark ? scrim : WHITE), word], float: [...(dark ? scrim : WHITE), float] };
}
/* the dock's three, a mood's own: the ink on the dock and its perch, and through a pointer's fill; the accent on the lens over the dock */
function clearDock(m) {
  const G = GLASS[m.mode], T = TARGET.floorText + 0.02, gr = passing(m), shade = (c) => over(HOVER[m.mode], c), still = gr.slice(0, -1);
  const tint = m.dark ? m.g.surface : WHITE, patch = m.dark ? m.g.well : WHITE, perched = m.dark ? m.g.raised : WHITE;
  const bar = (what, c, from) => [...c, until(`${m.key} ${m.mode} ${what}`, from, 0.01, (a) => worst(m.ink, gr.map((x) => over([...c, a], x))) >= T && worst(m.ink, still.map((x) => shade(over([...c, a], x)))) >= T)];
  const dock = bar("dock", tint, G.dock), perch = bar("perch", perched, G.perch);
  const lens = [...patch, until(`${m.key} ${m.mode} lens`, G.lens, 0.01, (a) => worst(m.accent, gr.map((x) => over([...patch, a], over(dock, x)))) >= T)];
  /* 0.7.91: a bar floats over the page, so in dark it is never the darker of the two (it was the well, and read as another theme's) */
  if (m.dark) for (const [what, c] of [["dock", dock], ["capsule", m.glass.capsule]]) if (lum(c) <= lum(m.g.base)) throw new Error(`${m.key} dark: the ${what} is darker than its page: take the mood's surface, the cards' own colour`);
  return { dock, perch, lens };
}

/* What is written on each glass, and so must hold over whatever passes under it. */
const written = (m, sh) => ({ capsule: [["ink", m.ink], ["ink-2", m.ink2], ["accent", m.accent]], mini: [["ink", m.ink], ["ink-2", m.ink2]],
  sheet: [["ink", m.ink], ["ink-2", m.ink2], ["ink-3", m.ink3], ["accent", m.accent], ["neg", sh.neg], ["warn", sh.warn], ["pos", sh.pos]] });

/* ---- one mode, settled: each glass made more solid until its text holds over what can pass under ---- */
function settle(mode) {
  const A = Object.fromEntries(KEYS.map((k) => [k, { ...GLASS[mode] }]));
  let circleA = GLASS[mode].circle;
  const need = TARGET.floorText + 0.02, step = (a) => Math.min(1, Math.round((a + 0.01) * 100) / 100);
  for (let pass = 0; pass < 60; pass++) {
    const moods = KEYS.map((k) => ground(k, mode, A[k])), sh = shared(mode, moods, circleA);
    let moved = false;
    for (const m of moods) for (const [name, inks] of Object.entries(written(m, sh))) {
      if (A[m.key][name] < 1 && worst(over(m.glass[name], m.under[1]), inks.map((i) => i[1])) < need) { A[m.key][name] = step(A[m.key][name]); moved = true; }
    }
    if (circleA < 1 && moods.some((m) => ratio(m.ink, over(sh.circle, m.under[1])) < need)) { circleA = step(circleA); moved = true; }
    if (!moved) return { moods, sh };
  }
  throw new Error(mode + ": the glass did not settle");
}

/* ---- measure every pair a component puts together ---- */
function measure(m, sh) {
  const pairs = [];
  const add = (fg, fgC, bg, bgC, min) => pairs.push({ fg, bg, ratio: Math.floor(ratio(fgC, bgC) * 100) / 100, min });
  const T = TARGET.floorText, E = TARGET.floorEdge;
  const named = [["base", m.g.base], ["surface", m.g.surface], ["raised", m.g.raised], ["well", m.g.well],
    ["capsule glass on base", m.solid.capsule], ["mini glass on base", m.solid.mini], ["sheet glass on base", m.solid.sheet]];
  for (const [n, c] of named) { add("ink", m.ink, n, c, T); add("ink-2", m.ink2, n, c, T); add("ink-3", m.ink3, n, c, T); add("accent", m.accent, n, c, T); }
  for (const [n, c] of named.slice(0, 4)) {
    add("pos", sh.pos, n, c, T); add("neg", sh.neg, n, c, T); add("warn", sh.warn, n, c, T); add("line-field", m.edge, n, c, E);
  }
  m.stops.forEach((st, i) => {
    add("ink", m.ink, STOPS[i], st, T);
    add("pill", m.pill, STOPS[i], st, E);
    add("ink", m.ink, "circle glass on " + STOPS[i], over(sh.circle, st), T);
    add("ink", m.ink, "mini glass on " + STOPS[i], over(m.glass.mini, st), T);
    add("ink", m.ink, "capsule glass on " + STOPS[i], over(m.glass.capsule, st), T);
    add("ink-2", m.ink2, "capsule glass on " + STOPS[i], over(m.glass.capsule, st), T);
    add("accent", m.accent, "capsule glass on " + STOPS[i], over(m.glass.capsule, st), T);
  });
  /* the mesh over the base: a screen's hero, a deck's cover and, from 0.7.51, its section breaks */
  const mesh = blends([m.g.base, ...m.stops]);
  pairs.push({ fg: "ink", bg: "any blend of the mesh (165 sampled)", ratio: Math.floor(worst(m.ink, mesh) * 100) / 100, min: T });
  /* a card is the same mesh drawn over the raised ground */
  pairs.push({ fg: "ink", bg: "any blend of a card's face (165 sampled)", ratio: Math.floor(worst(m.ink, blends([m.g.raised, ...m.stops])) * 100) / 100, min: T });
  add("ink", m.ink, "circle glass on base", over(sh.circle, m.g.base), T);
  /* a headline on a sheet of paper, or a slide's head (0.7.51): the same mesh, fading into the surface the sheet or the slide is, and a glass chip on it */
  pairs.push({ fg: "ink", bg: "any blend of the mesh on a sheet of paper or a slide's head (165 sampled)", ratio: Math.floor(worst(m.ink, blends([m.g.surface, ...m.stops])) * 100) / 100, min: T });
  add("ink", m.ink, "circle glass on surface", over(sh.circle, m.g.surface), T);
  /* 0.7.51, a slide's wash (wash() above): what a slide's body writes on each stop, on the circle glass a tile lays over
     it, and on every blend of the stops with the surface (and the glass over those); the flood's ink where the mesh fades
     into each stop */
  const inks = [["ink", m.ink], ["ink-2", m.ink2], ["ink-3", m.ink3], ["accent", m.accent], ["pos", sh.pos], ["neg", sh.neg], ["warn", sh.warn]];
  const marked = [["line-field", m.edge], ...m.series.map((c, i) => ["series-" + (i + 1), c]), ...m.kinds.map((c, i) => ["kind-" + (i + 1), c])];
  const washed = blends([m.g.surface, ...m.wash]), glazed = washed.map((c) => over(sh.circle, c));
  m.wash.forEach((w, i) => {
    for (const [n, c] of inks) { add(n, c, WASH[i] + " (a slide's ground)", w, T); add(n, c, "circle glass on " + WASH[i] + " (a tile on a slide)", over(sh.circle, w), T); }
    for (const [n, c] of marked) add(n, c, WASH[i] + " (a slide's ground)", w, E);
    pairs.push({ fg: "ink", bg: `any blend of the flood over ${WASH[i]} (165 sampled)`, ratio: Math.floor(worst(m.ink, blends([w, ...m.stops])) * 100) / 100, min: T });
  });
  pairs.push({ fg: "ink", bg: "any blend of the flood over a slide's wash (3003 sampled)", ratio: Math.floor(worst(m.ink, blends([m.g.surface, ...m.wash, ...m.stops])) * 100) / 100, min: T });
  for (const [n, c] of inks) {
    pairs.push({ fg: n, bg: "any blend of a slide's wash (165 sampled)", ratio: Math.floor(worst(c, washed) * 100) / 100, min: T });
    pairs.push({ fg: n, bg: "circle glass on any blend of a slide's wash (165 sampled)", ratio: Math.floor(worst(c, glazed) * 100) / 100, min: T });
  }
  for (const [n, c] of marked) pairs.push({ fg: n, bg: "any blend of a slide's wash (165 sampled)", ratio: Math.floor(worst(c, washed) * 100) / 100, min: E });
  /* 0.7.52, a page's wash: the same stops drawn over the base. Every ink and state on each blend with the base and on the
     circle glass a tile, a strip or a verdict lays over it; every mark on it; the flood's ink where the mesh fades into the
     wash over the base; and a pointer's hover fill over any blend of either wash, and over the glass on it */
  const paged = blends([m.g.base, ...m.wash]), paned = paged.map((c) => over(sh.circle, c));
  for (const [n, c] of inks) {
    pairs.push({ fg: n, bg: "any blend of a page's wash over the base (165 sampled)", ratio: Math.floor(worst(c, paged) * 100) / 100, min: T });
    pairs.push({ fg: n, bg: "circle glass on any blend of a page's wash (165 sampled)", ratio: Math.floor(worst(c, paned) * 100) / 100, min: T });
  }
  for (const [n, c] of marked) pairs.push({ fg: n, bg: "any blend of a page's wash over the base (165 sampled)", ratio: Math.floor(worst(c, paged) * 100) / 100, min: E });
  /* a tile, a strip or a verdict on a page's wash is the tile's own glass (tile() above) */
  const tiled = paged.map((c) => over(m.glass.tile, c));
  for (const [n, c] of inks) pairs.push({ fg: n, bg: "tile glass on any blend of a page's wash (165 sampled)", ratio: Math.floor(worst(c, tiled) * 100) / 100, min: T });
  pairs.push({ fg: "ink", bg: "any blend of the flood over a page's wash (3003 sampled)", ratio: Math.floor(worst(m.ink, blends([m.g.base, ...m.wash, ...m.stops])) * 100) / 100, min: T });
  /* 0.8.0: a photo can be anything from white to black, and its name stands on it, and the bar of a page that is walked through passes over it: both
     on the capsule's glass (the perch's is thinner, and in light let the ink fall to 3.44:1 over black), or on its solid, measured above */
  for (const [what, photo] of [["a photo's white", WHITE], ["a photo's black", [0, 0, 0]]]) add("ink (a photo's name, a walked page's bar)", m.ink, "capsule glass on " + what, over(m.glass.capsule, photo), T);
  /* 0.7.53, a filled pill on the mesh (a hero's cluster, a cover, a section break, a slide's head on its flood): the accent
     does not hold there, so the pill's rim is the ink, an edge on every blend of the mesh over the base and the surface,
     and of the flood over either wash */
  pairs.push({ fg: "ink (the accent pill's rim on the mesh)", bg: "any blend of the mesh, or of the flood over a wash (6336 sampled)", min: E,
    ratio: Math.floor(Math.min(...[[m.g.base], [m.g.surface], [m.g.surface, ...m.wash], [m.g.base, ...m.wash]].map((gr) => worst(m.ink, blends([...gr, ...m.stops])))) * 100) / 100 });
  /* a record's foot on a page's wash lays the capsule's glass, not the base: its pill (the accent a filled pill is, and the
     pill) and a field's line meet that glass over any blend of the wash, and the capsule's solid where glass is not drawn */
  const footed = [...paged.map((c) => over(m.glass.capsule, c)), m.solid.capsule];
  for (const [n, c] of [["accent (a foot's pill)", m.accent], ["pill (a foot's pill)", m.pill], ["line-field (a foot's field)", m.edge]])
    pairs.push({ fg: n, bg: "capsule glass on any blend of a page's wash, or its solid (166 sampled)", ratio: Math.floor(worst(c, footed) * 100) / 100, min: E });
  const shaded = [...washed, ...glazed, ...paged, ...paned, ...tiled].map((c) => over(HOVER[m.mode], c));
  for (const [n, c] of [["ink", m.ink], ["ink-2", m.ink2], ["accent", m.accent], ["neg", sh.neg], ["warn", sh.warn]])
    pairs.push({ fg: n, bg: "hover on any blend of a wash, or on the glass or a tile over it (825 sampled)", ratio: Math.floor(worst(c, shaded) * 100) / 100, min: T });
  /* each glass over the furthest thing that can pass under it */
  for (const [name, inks] of Object.entries(written(m, sh))) for (const [n, c] of inks) add(n, c, `${name} glass on ${m.under[0]}`, over(m.glass[name], m.under[1]), T);
  add("ink", m.ink, "circle glass on " + m.under[0], over(sh.circle, m.under[1]), T);
  /* a pointer's hover fill under a tab or an action. Not measured: hover and the furthest backdrop at
     once (a pointer on the current tab while the pill passes under a light capsule), about 4.1:1 for
     as long as both last. */
  for (const [n, c] of m.hovered) { add("ink", m.ink, n, c, T); add("ink-2", m.ink2, n, c, T); add("accent", m.accent, n, c, T); add("neg", sh.neg, n, c, T); add("warn", sh.warn, n, c, T); }
  /* 0.7.74, clear glass: what stands on each, over everything that can lie behind it (meshed() and passing() above). A glyph is an edge,
     a word is text; a chip's live dot is the colour of a gain, an edge on the word's glass; on the dock and its perch only the ink is
     written (a tab's label, the mini bar's two lines and its glyph, a focus ring), through a pointer's fill too; and the accent, the
     current tab, stands on the lens laid over the dock. The furthest thing under a dock and a pointer at once is not measured, as on the
     capsule above */
  const mb = meshed(m), pb = passing(m), low = (c, gr) => Math.floor(worst(c, gr) * 100) / 100, on = (gl, gr) => gr.map((c) => over(gl, c));
  const MESHED = `any blend of the mesh over a ground or a wash (${mb.length} sampled)`, PASSING = `anything that can pass under it (${pb.length} sampled)`;
  pairs.push({ fg: "ink (a glyph on clear glass)", bg: "clear glass on " + MESHED, ratio: low(m.ink, on(sh.clear, mb)), min: E });
  pairs.push({ fg: "ink (a chip's words)", bg: "word glass on " + MESHED, ratio: low(m.ink, on(sh.word, mb)), min: T });
  pairs.push({ fg: "pos (a glass chip's live dot)", bg: "word glass on " + MESHED, ratio: low(sh.pos, on(sh.word, mb)), min: E });
  pairs.push({ fg: "ink (a glyph on a floating circle)", bg: "float glass on " + PASSING, ratio: low(m.ink, on(sh.float, pb)), min: E });
  const docked = on(m.glass.dock, pb), perched = on(m.glass.perch, pb), shadeOver = (gl) => on(gl, pb.slice(0, -1)).map((c) => over(HOVER[m.mode], c));
  pairs.push({ fg: "ink (a tab's label, a focus ring in the dock)", bg: "dock glass on " + PASSING, ratio: low(m.ink, docked), min: T });
  pairs.push({ fg: "ink (the mini bar's lines and glyph)", bg: "perch glass on " + PASSING, ratio: low(m.ink, perched), min: T });
  pairs.push({ fg: "ink (a tab under a pointer)", bg: `hover on dock or perch glass on a mesh or a ground (${2 * (pb.length - 1)} sampled)`, ratio: low(m.ink, [...shadeOver(m.glass.dock), ...shadeOver(m.glass.perch)]), min: T });
  pairs.push({ fg: "accent (the current tab)", bg: "the lens on dock glass on " + PASSING, ratio: low(m.accent, on(m.glass.lens, docked)), min: T });
  add("on-pill", m.onPill, "pill", m.pill, T);
  add("on-accent", sh.onAccent, "accent", m.accent, T);
  add("on-accent (the danger pill)", sh.onAccent, "neg (the danger pill)", sh.neg, T);
  add("on-accent (switch knob)", sh.onAccent, "line-field (switch off)", m.edge, E);
  add("accent (meter)", m.accent, "well", m.g.well, E);
  /* 0.7.53: the accent draws on the mini glass too (a toast's dot, a live bar, a focus ring inside it), an edge over the
     furthest thing that can pass under that glass */
  add("accent (a mark on mini glass: a toast's dot, a live bar, a focus ring)", m.accent, "mini glass on " + m.under[0], over(m.glass.mini, m.under[1]), E);
  /* 0.7.45, a pace's two lanes, and the goods and paid fills of a labelled meter: each fill stands on the track, the well, and is read against it at 3:1 */
  add("ink-2 (a pace's goods lane, a goods meter)", m.ink2, "well (a pace's or a meter's track)", m.g.well, E);
  add("pos (a pace's paid lane, a paid meter)", sh.pos, "well (a pace's or a meter's track)", m.g.well, E);
  /* 0.5, work: a task's rule, a chosen option's edge and mark, my line in a thread, a pressed filter */
  for (const [n, c] of [["neg", sh.neg], ["warn", sh.warn], ["pos", sh.pos]]) add(n + " (a task's rule)", c, "surface", m.g.surface, E);
  add("accent (a chosen option's edge and mark)", m.accent, "surface", m.g.surface, E);
  add("line-field (an option, a filter, a stepper's field)", m.edge, "surface", m.g.surface, E);
  add("on-accent (my line in a thread)", sh.onAccent, "accent", m.accent, T);
  add("ink (their line in a thread)", m.ink, "well", m.g.well, T);
  add("neg (a line not sent, its edge)", sh.neg, "well", m.g.well, E);
  /* 0.7.73, a voice note: the play circle is the accent on their well, its glyph the accent's ink, and in my line the accent's ink on the
     accent, its glyph the accent; the bar's edge is the field's line and its played part the ink in theirs, both the accent's ink in mine */
  add("accent (a voice note's play circle in their line)", m.accent, "well", m.g.well, E);
  /* 0.7.81, a link in a line: the accent on their well (a line of mine takes the accent's ink, measured above), and its card's words on the surface */
  add("accent (a link in their line)", m.accent, "well", m.g.well, T);
  add("ink (a link's card)", m.ink, "surface", m.g.surface, T);
  add("ink-2 (a link's card, and its line's menu glyph)", m.ink2, "surface", m.g.surface, T);
  add("on-accent (the play glyph on its circle in their line)", sh.onAccent, "accent (the play circle)", m.accent, T);
  add("on-accent (a voice note's play circle in my line)", sh.onAccent, "accent", m.accent, E);
  add("accent (the play glyph on its circle in my line)", m.accent, "on-accent (the play circle in my line)", sh.onAccent, T);
  add("line-field (a voice note's bar in their line)", m.edge, "well", m.g.well, E);
  add("ink (a voice note's played part in their line)", m.ink, "well", m.g.well, E);
  add("on-accent (a voice note's bar and played part in my line)", sh.onAccent, "accent", m.accent, E);
  add("on-accent (a focus ring inside my line: a voice note's circle and bar)", sh.onAccent, "accent", m.accent, E);
  /* 0.7.60, a thread that says its days and a line that answers another: in their line a quote's words, its who and its bar
     on the well; in mine the quote takes the accent's one ink, words and bar; a day and the box's reply line, its words and its
     bar, on every ground a thread and its box stand on */
  add("ink-2 (a quote in their line)", m.ink2, "well", m.g.well, T);
  add("ink (a quote's who in their line)", m.ink, "well", m.g.well, T);
  add("accent (a quote's bar in their line)", m.accent, "well", m.g.well, E);
  add("on-accent (a quote in my line, its words and bar)", sh.onAccent, "accent", m.accent, T);
  for (const [n, c] of [["base", m.g.base], ["surface", m.g.surface], ["sheet glass on base", m.solid.sheet]]) {
    add("ink-2 (a day in a thread, the box's reply line)", m.ink2, n, c, T);
    add("accent (the box's reply bar)", m.accent, n, c, E);
    /* 0.7.61: a line of mine Seen, its word and ticks in the accent under the line; the ring of a reaction chosen, on the ground
       round it, and the well inside it */
    add("accent (Seen, its word and ticks)", m.accent, n, c, T);
    add("accent (a chosen reaction's ring)", m.accent, n, c, E);
  }
  add("accent (a chosen reaction's ring, on its well)", m.accent, "well", m.g.well, E);
  add("ink-2 (a filter's count)", m.ink2, "base", m.g.base, T);
  add("on-pill (a pressed filter)", m.onPill, "pill", m.pill, T);
  /* 0.6, places: a map's land is a surface and its water is solved against it. A road, the route, a
     place's ring and the stay's disc stand on either; a place's number stands on the mark's own face */
  add("water (a map's water)", m.water, "surface (a map's land)", m.g.surface, MAP.floor);
  for (const [n, gr] of [["surface (a map's land)", m.g.surface], ["water (a map's water)", m.water]]) {
    add("line-field (a road, a street)", m.edge, n, gr, E);
    add("accent (the route)", m.accent, n, gr, E);
    add("ink (a place's ring)", m.ink, n, gr, E);
    add("pill (the stay's disc)", m.pill, n, gr, E);
  }
  add("ink (a place's number)", m.ink, "surface (a mark's face)", m.g.surface, T);
  /* 0.7.31, a system explained: a flow's slow ring in the warn on the grounds a document stands on, and its
     hand-off's words and arrow on the well; a diagram's lane is the well on its surface, holding a lane's
     name, a box's edge, a road and its arrow, a mark's ring and a locked road's disc; a box's words stand
     on the surface, and a locked number on the pill */
  for (const [n, gr] of [["base", m.g.base], ["surface", m.g.surface], ["well", m.g.well]]) add("warn (a flow's slow stop, its ring)", sh.warn, n, gr, E);
  add("ink-2 (a hand-off)", m.ink2, "well (a hand-off)", m.g.well, T);
  add("ink (a hand-off's key)", m.ink, "well (a hand-off)", m.g.well, T);
  add("ink-2 (a hand-off's arrow)", m.ink2, "base", m.g.base, E);
  for (const [n, gr] of [["well (a diagram's lane)", m.g.well], ["surface (a diagram's ground)", m.g.surface]]) {
    add("ink-2 (a lane's name, a road, its arrow)", m.ink2, n, gr, T);
    add("line-field (a box's edge)", m.edge, n, gr, E);
    add("ink (a road's ring)", m.ink, n, gr, E);
    add("pill (a locked road's disc)", m.pill, n, gr, E);
  }
  add("ink (a box's name)", m.ink, "surface (a box)", m.g.surface, T);
  add("ink-2 (a box's line)", m.ink2, "surface (a box)", m.g.surface, T);
  add("on-pill (a locked road's number)", m.onPill, "pill", m.pill, T);
  /* 0.7.36, a tree of introductions: its lines and its boxes' edges on every ground a tree stands on, and a box's
     name and word on the box's own surface */
  for (const [n, gr] of [["base", m.g.base], ["surface", m.g.surface], ["well", m.g.well]]) add("line-field (a tree's line, a box's edge)", m.edge, n, gr, E);
  add("ink (a tree box's name)", m.ink, "surface (a tree's box)", m.g.surface, T);
  add("ink-2 (a tree box's word)", m.ink2, "surface (a tree's box)", m.g.surface, T);
  /* 0.7.36, a calendar of names: a chip's edge, a rail's tone and today's edge on the grounds an agenda stands on, and
     a day's cell; its words are the ink and ink-2 already measured on each */
  for (const [n, gr] of [["base", m.g.base], ["surface", m.g.surface]]) {
    add("line-field (a name chip's edge, a plain rail)", m.edge, n, gr, E);
    add("neg (a rail of names that owe)", sh.neg, n, gr, E);
    add("warn (a rail of names past their day)", sh.warn, n, gr, E);
    add("accent (today's edge)", m.accent, n, gr, E);
  }
  /* 0.7.2, the Salt apps' move: a tab's count (the accent's own ink on the accent, the accent on the tab
     bar's glass, and on the rail the figure alone); a week's open hours and its bar's edge, on the bar's
     well and on the grounds a week stands on, the current day's well among them; a rating's stars, the
     chosen in the accent, the rest in the field's line, and before a choice the stars a pointer would choose
     in the second ink */
  add("on-accent (a tab's count)", sh.onAccent, "accent (a tab's count)", m.accent, T);
  add("accent (a tab's count)", m.accent, "capsule glass on base (the tab bar)", m.solid.capsule, E);
  add("ink-2 (a tab's count on the rail)", m.ink2, "capsule glass on base (the rail)", m.solid.capsule, T);
  add("accent (the count of the tab one is on, on the rail)", m.accent, "capsule glass on base (the rail)", m.solid.capsule, T);
  add("series-1 (a week's open hours)", m.series[0], "well (a week's bar)", m.g.well, E);
  add("series-1 (a week's open hours)", m.series[0], "surface (the bar of the day open in the record)", m.g.surface, E);
  add("line-field (that bar's edge)", m.edge, "surface (the bar of the day open in the record)", m.g.surface, E);
  add("ink-2 (a rating's stars under a pointer)", m.ink2, "base", m.g.base, E);
  add("ink-2 (a rating's stars under a pointer)", m.ink2, "surface", m.g.surface, E);
  for (const [n, gr] of [["base", m.g.base], ["surface", m.g.surface], ["well (the day open in the record)", m.g.well]]) {
    add("line-field (a week's bar, its edge)", m.edge, n, gr, E);
    add("accent (a rating's star, chosen)", m.accent, n, gr, E);
    add("line-field (a rating's star, not chosen)", m.edge, n, gr, E);
  }
  add("accent (the name of the day open in the record)", m.accent, "well (the day open in the record)", m.g.well, T);
  /* a day of the week under a pointer lays the hover fill under its bar, whose edge is the field's line */
  for (const [n, gr] of [["base", m.g.base], ["surface", m.g.surface]]) add("line-field (a week's bar under a pointer)", m.edge, "hover on " + n, over(HOVER[m.mode], gr), E);
  /* on a rail the mini bar's second line is the second ink on the mini glass; a tile's spark is the accent on a tile's glass over a wash */
  m.stops.forEach((st, i) => add("ink-2 (the mini bar's second line on a rail)", m.ink2, "mini glass on " + STOPS[i], over(m.glass.mini, st), T));
  pairs.push({ fg: "accent (a tile's spark)", bg: "tile glass on any blend of a page's wash (165 sampled)", ratio: Math.floor(worst(m.accent, tiled) * 100) / 100, min: E });
  /* 0.7.40, a head that sorts (G2): an unsorted head's pair of chevrons is a mark in the field's line, on every ground a table
     stands on (the page, a pane, a raised card, a well, a sheet's solid colour); a sorted head's mark and word are the ink, and
     a pointer over an unsorted pair takes the second ink, both measured as text on those grounds already */
  for (const [n, gr] of [named[0], named[1], named[2], named[3], named[6]]) add("line-field (a sortable head's quiet mark)", m.edge, n, gr, E);
  /* a chart's series: a bar, a line, a piece of a share bar and a legend's key on the grounds a
     chart stands on, and each series against the next, which is how they read apart without hue.
     0.7.48: a sheet's solid colour is one of those grounds (Salt Admin's price history opens in a sheet) */
  m.series.forEach((c, i) => {
    for (const [n, gr] of [named[0], named[1], named[3], named[6]]) add("series-" + (i + 1), c, n, gr, E);
    if (m.series[i + 1]) add("series-" + (i + 1), c, "series-" + (i + 2) + " (the next series)", m.series[i + 1], TARGET.floorApart);
  });
  /* 0.7.39: a bar out of focus is the fourth series beside bars in the first, so the two read apart as neighbours
     do; a target line is the ink, an edge on each ground a chart stands on; a value beside its bar is text */
  add("series-4 (a bar out of focus)", m.series[3], "series-1 (a bar in focus)", m.series[0], TARGET.floorApart);
  for (const [n, gr] of [named[0], named[1], named[3]]) {
    add("ink (a target line across bars)", m.ink, n, gr, E);
    add("ink (a bar's value)", m.ink, n, gr, T);
    add("ink-2 (the value of a bar out of focus)", m.ink2, n, gr, T);
  }
  /* 0.7, kinds: a kind is a mark's colour and never text's. A chip's dot stands on the chip's well; a
     thumb's ring on its face, which is a surface, and on whatever ground the thumb stands on. Two kinds on
     different rungs (this mode's) read apart by lightness, whatever the eye makes of their hues; the first,
     on a rung of its own, so stands apart from every other kind, and from the line that carries meaning */
  const rungOf = (i) => KINDS.seeds[i].rung[m.mode];
  m.kinds.forEach((c, i) => {
    for (const [n, gr] of named.slice(0, 4)) add("kind-" + (i + 1), c, n, gr, E);
    m.kinds.forEach((d, j) => { if (j > i && rungOf(i) !== rungOf(j)) add("kind-" + (i + 1), c, "kind-" + (j + 1) + " (on another rung)", d, TARGET.floorApart); });
  });
  add("kind-1", m.kinds[0], "line-field (the line that carries meaning)", m.edge, TARGET.floorApart);
  /* 0.7.93, a year of nights: each stretch in its place's kind on the strip's track, the well, and on the surface the track turns to in the month
     open beside it; the swatch of its key, and an agenda's name whose dot is its kind, on every ground a year, its key and a chip stand on, a
     sheet's solid among them; with no kinds a stretch is the first series; and the track's edge, which shows where each month ends */
  m.kinds.forEach((c, i) => {
    const k = "kind-" + (i + 1);
    add(k + " (a stretch of nights)", c, "well (a year's track)", m.g.well, E);
    add(k + " (a stretch of nights)", c, "surface (the track of the month open in the record)", m.g.surface, E);
    add(k + " (a name's dot on an agenda)", c, "surface (the chip)", m.g.surface, E);
    for (const [n, gr] of [named[0], named[1], named[2], named[6]]) add(k + " (the swatch of a year's key)", c, n, gr, E);
  });
  add("series-1 (a stretch of nights, no kind)", m.series[0], "well (a year's track)", m.g.well, E);
  add("series-1 (a stretch of nights, no kind)", m.series[0], "surface (the track of the month open in the record)", m.g.surface, E);
  for (const [n, gr] of [named[0], named[1], ["well (the month open in the record)", m.g.well], named[6]]) add("line-field (a year's track, its edge)", m.edge, n, gr, E);
  add("accent (the name of the month open in the record)", m.accent, "well (the month open in the record)", m.g.well, T);
  /* A kind must not read as a state. It stands FLOORAPART from pos, neg and warn by lightness, measured here
     as a pair; or, where it shares a state's lightness (nearer than that), it stands KINDS.hue apart from it
     in CIEDE2000, measured as a hue below. Which of the two holds is decided by the ratio, pair by pair. */
  const hues = [];
  m.kinds.forEach((c, i) => {
    for (const [n, s] of [["pos", sh.pos], ["neg", sh.neg], ["warn", sh.warn]]) {
      if (ratio(c, s) >= TARGET.floorApart) add("kind-" + (i + 1), c, n + " (a state, apart by lightness)", s, TARGET.floorApart);
      else hues.push({ fg: "kind-" + (i + 1), bg: n + " (a state at its lightness, apart by hue)", ratio: Math.floor(ratio(c, s) * 100) / 100, de: Math.floor(de2000(c, s) * 10) / 10, min: KINDS.hue });
    }
  });
  /* Every eye, the same rules, each colour simulated first (Machado's model, not Brettel's: seen() in
     scripts/colour.mjs). A kind against pos, neg and warn as a deuteranope and a protanope see them: FLOORAPART
     by lightness, or KINDS.hue apart in CIEDE2000 where they share a lightness. Two kinds as any of the three
     eyes sees them, whatever their rungs: FLOORAPART by lightness, or KINDS.mark apart where that eye sees
     them within it, the larger figure because a kind is a mark, an 8px dot or a 2px ring, where a difference
     of hue reads smaller than on a swatch. A placement that one eye cannot read fails the build. */
  const eyes = [];
  const look = (eye, fg, a, bg, b, hue) => {
    const [x, y] = eye === "normal" ? [a, b] : [seen(eye, a), seen(eye, b)];
    eyes.push({ eye, fg, bg, ratio: Math.floor(ratio(x, y) * 100) / 100, de: Math.floor(de2000(x, y) * 10) / 10, min: TARGET.floorApart, hue });
  };
  m.kinds.forEach((c, i) => {
    for (const eye of DICHROMATS) for (const [n, s] of [["pos", sh.pos], ["neg", sh.neg], ["warn", sh.warn]]) look(eye, "kind-" + (i + 1), c, n + " (a state)", s, KINDS.hue);
    m.kinds.forEach((d, j) => { if (j > i) for (const eye of ["normal", ...DICHROMATS]) look(eye, "kind-" + (i + 1), c, "kind-" + (j + 1) + " (another kind)", d, KINDS.mark); });
  });
  /* 0.7.53, the mood's accent must not read as a state either, for any of the three eyes: FLOORAPART from pos, neg and
     warn by lightness, or KINDS.mark apart in CIEDE2000 where that eye sees them share a lightness: the accent draws marks
     too (a toast's dot, a live bar, a link's underline, the route's dots), so it is held as far apart as a kind */
  for (const eye of ["normal", ...DICHROMATS]) for (const [n, s] of [["pos", sh.pos], ["neg", sh.neg], ["warn", sh.warn]]) look(eye, "accent", m.accent, n + " (a state, beside the accent)", s, n === "neg" ? ACCENTS.neg : KINDS.mark);
  /* one kind at most stands KINDS.ink from the grounds or further: past it a mark reads as the ink, near-black
     in light and near-white in dark, and two there read as one mark whatever their hues */
  const inky = m.kinds.map((c, i) => [i, worst(c, [m.g.base, m.g.surface, m.g.raised, m.g.well])]).filter(([, r]) => r >= KINDS.ink).map(([i]) => "kind-" + (i + 1));
  /* a record's foot: the fade behind it turns whatever scrolls under it into the base before it reaches
     the pill, so the base is the one ground the pill meets */
  add("pill (a record's foot, over the base its fade lays)", m.pill, "base", m.g.base, E);
  return { pairs, hues, eyes, inky };
}

/* ---- 0.7.52, the mood follows the hour, as Salt QR's does. src/hour.js sets on <html> data-amb-now (a mood at rest, or
   "from to" in a blend) and data-amb-turn (the minute into the blend, 0 to 59). An element that carries data-amb-hour
   beside its data-mood (never slate) takes the hour's sources; with no script, and in print, it shows the mood written.
   Each source mixes at the minute as color-mix() does: the mesh's stops in OKLab, and the accent in dark, everything else in sRGB, and a glass
   at the more solid of the two moods; a series and a kind turn at the middle; and where TURN_VIA names a way-point the
   mesh and the wash go by it, in OKLab, in two legs. Every minute of every turn is measured here, in both modes, by
   measure() itself. ---- */
const TURNS = [["dusk", "lagoon"], ["lagoon", "flare"], ["flare", "dusk"]];
/* the mesh's stops mix in OKLab, and from 0.7.53 the accent does in dark: there, in sRGB, a teal into a rose loses
   lightness at the middle (Lagoon to Flare fell to 4.31:1 at minute 32), where OKLab holds it. In light the accent mixes
   in sRGB, which darkens a little at the middle where OKLab lightened it to 4.50:1 on a hover over the wash (Dusk to
   Lagoon, minute 33) */
const OKLAB = { light: new Set(STOPS), dark: new Set([...STOPS, "accent"]) };
const GROUNDS = new Set(["base", "surface", "raised", "well", ...STOPS, ...["wash-1", "wash-2", "wash-3"],
  "glass-capsule", "glass-mini", "glass-sheet", "glass-tile", "glass-dock", "glass-perch", "glass-lens", "solid-capsule", "solid-mini", "solid-sheet", "solid-circle"]);
/* the turn's share at a minute, as the CSS writes it (to four places of a per cent), and the two legs of a turn that goes
   by a way-point: the first leg (--amb-turn-a) is min(2t, 100%), the second (--amb-turn-b) max(2t - 100%, 0%) */
const share = (n) => Number(((n * 100) / 60).toFixed(4));
const legs = (n) => [Number(Math.min((n * 200) / 60, 100).toFixed(4)), Number(Math.max((n * 200) / 60 - 100, 0).toFixed(4))];
const lerp = (a, b, p) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * p);
const lab = (c) => { const o = oklch(c); return [o.l, o.c * Math.cos(o.h), o.c * Math.sin(o.h)]; };
/* 0.7.84: a mix that leaves sRGB is drawn clipped, channel by channel, never with its chroma given up, so it is measured as drawn (Dusk to
   Lagoon's second mesh stop, 05:33 to 05:58, was up to 20 a channel out and its contrast read 0.04 better than the screen) */
const fromLab = ([l, x, y]) => drawn({ l, c: Math.hypot(x, y), h: Math.atan2(y, x) });
const labMix = (a, b, p) => fromLab(lerp(lab(a), lab(b), p));
/* color-mix(in oklab, color-mix(in oklab, FROM, VIA a), TO b): the inner mix stays in OKLab, as the browser keeps it */
const labVia = (a, via, b, n) => { const [p, q] = legs(n).map((x) => x / 100); return fromLab(lerp(lerp(lab(a), lab(via), p), lab(b), q)); };
/* a series and a kind turn at the middle unless the build shows the step fails there (hour() below) */
const MARKS = (m) => [...m.series.map((_, i) => "series-" + (i + 1)), ...m.kinds.map((_, i) => "kind-" + (i + 1))];

/* a turn's way-points: for each mesh and wash stop, TURN_VIA's hue at the two moods' mean OKLCH lightness and chroma, in
   gamut (srgb() gives up chroma, never lightness or hue), as plain hex */
function vias(a, b, sh) {
  const h = TURN_VIA[a.key + " " + b.key];
  if (h === undefined) return {};
  const via = (x, y) => { const o = oklch(x), p = oklch(y); return srgb({ l: (o.l + p.l) / 2, c: (o.c + p.c) / 2, h: (h * Math.PI) / 180 }); };
  /* a hue keeps its lightness in OKLab but not its luminance, so a way-point then moves in lightness (as a mesh stop and a
     wash stop do) only as far as both moods' ink needs on the mesh, and as far as both moods' inks, the states and the
     marks need on the wash */
  const T = TARGET.text, dir = a.dark ? -1 : 1;
  const onMesh = (c) => ratio(a.ink, c) >= T && ratio(b.ink, c) >= T;
  const text = [a.ink, a.ink2, a.ink3, b.ink, b.ink2, b.ink3, a.accent, b.accent, sh.pos, sh.neg, sh.warn], marks = [a.edge, b.edge, ...a.series, ...b.series, ...a.kinds, ...b.kinds];
  const onWash = (c) => text.every((i) => ratio(i, c) >= T && ratio(i, over(sh.circle, c)) >= T) && marks.every((k) => ratio(k, c) >= TARGET.edge);
  return Object.fromEntries([...STOPS.map((k, i) => [k, solveL(via(a.stops[i], b.stops[i]), onMesh, dir)]),
    ...WASH.map((k, i) => [k, solveL(via(a.wash[i], b.wash[i]), onWash, dir)])]);
}

/* one mood part-way into the next: a token in `half` turns at the blend's middle instead of mixing; one in `via` goes
   by its way-point */
function between(a, b, n, half, via = {}) {
  const at = (k) => (half.has(k) ? (n < 30 ? 0 : 1) : share(n) / 100);
  const mix = (k, x, y) => (via[k] ? labVia(x, via[k], y, n) : (OKLAB[a.mode].has(k) ? labMix : lerp)(x, y, at(k)));
  const g = Object.fromEntries(["base", "surface", "raised", "well"].map((k) => [k, mix(k, a.g[k], b.g[k])]));
  const glass = Object.fromEntries(["capsule", "mini", "sheet", "tile", "dock", "perch", "lens"].map((k) => [k, [...mix("glass-" + k, a.glass[k], b.glass[k]), Math.max(a.glass[k][3], b.glass[k][3])]]));
  const solid = Object.fromEntries(["capsule", "mini", "sheet"].map((k) => [k, mix("solid-" + k, a.solid[k], b.solid[k])]));
  const stops = a.stops.map((c, i) => mix(STOPS[i], c, b.stops[i]));
  const pill = mix("pill", a.pill, b.pill);
  return { key: a.key + " " + b.key, mode: a.mode, dark: a.dark, g, glass, solid, stops, pill,
    ink: mix("ink", a.ink, b.ink), ink2: mix("ink-2", a.ink2, b.ink2), ink3: mix("ink-3", a.ink3, b.ink3), edge: mix("line-field", a.edge, b.edge),
    accent: mix("accent", a.accent, b.accent), onPill: mix("on-pill", a.onPill, b.onPill), water: mix("water", a.water, b.water),
    wash: a.wash.map((c, i) => mix(WASH[i], c, b.wash[i])),
    series: a.series.map((c, i) => mix("series-" + (i + 1), c, b.series[i])), kinds: a.kinds.map((c, i) => mix("kind-" + (i + 1), c, b.kinds[i])),
    hovered: hovers(a.mode, g, solid, glass, stops), under: a.dark ? a.under : ["the pill", pill] };
}

/* every minute of one turn in one mode: the worst of each pair, with the minute it falls at. A written token whose pair
   fails changes its way once and the turn is measured again: an ink turns at the middle instead of mixing, a series or a
   kind mixes instead of turning there. A ground never changes, and a pair that still fails, or whose failing colour is
   the mode's own (a state, the ink on the accent), fails the build. */
const blind = (p) => p.ratio < p.min && p.de < p.hue;
function hour(from, to, sh) {
  const half = new Set(MARKS(from)), changed = new Set(), via = vias(from, to, sh);
  for (;;) {
    const worstOf = {}, apart = {}, eyes = {}, inky = [];
    for (let n = 0; n <= 60; n++) {   // 60 is the rest that ends the turn, its glass still the more solid
      const r = measure(between(from, to, n, half, via), sh);
      for (const p of r.pairs) { const id = p.fg + " | " + p.bg; if (!worstOf[id] || p.ratio < worstOf[id].ratio) worstOf[id] = { ...p, minute: n }; }
      for (const p of r.hues) { const id = p.fg + " | " + p.bg; if (!apart[id] || p.de < apart[id].de) apart[id] = { ...p, minute: n }; }
      for (const p of r.eyes) { const id = p.eye + p.fg + " | " + p.bg, q = eyes[id]; if (!q || (blind(p) && !blind(q)) || (blind(p) === blind(q) && p.ratio < q.ratio)) eyes[id] = { ...p, minute: n }; }
      if (r.inky.length > 1) inky.push({ minute: n, kinds: r.inky });
    }
    const v = { pairs: Object.values(worstOf), hues: Object.values(apart), eyes: Object.values(eyes), nearInk: inky.length ? inky[0].kinds : [] };
    const failing = [...v.pairs.filter((p) => p.ratio < p.min).map((p) => [p.fg, p.bg]), ...v.hues.filter((p) => p.de < p.min).map((p) => [p.fg, p.bg]),
      ...v.eyes.filter(blind).map((p) => [p.fg, p.bg]), ...inky.map((x) => x.kinds)];
    const names = new Set(Object.keys(moodVals(from)));
    /* each written token may change its way once: a mixing one turns at the middle, a series or a kind that turns there mixes */
    const turnable = [...new Set(failing.flat().map((s) => s.split(" ")[0]))].filter((k) => names.has(k) && !GROUNDS.has(k) && !changed.has(k));
    if (!failing.length || !turnable.length) {
      const middle = between(from, to, 30, half, via);
      return { half, via, middle: { "mesh-1": hex(middle.stops[0]), "mesh-2": hex(middle.stops[1]), "mesh-3": hex(middle.stops[2]),
        "wash-1": hex(middle.wash[0]), "wash-2": hex(middle.wash[1]), "wash-3": hex(middle.wash[2]) }, ...v };
    }
    for (const k of turnable) { if (half.has(k)) half.delete(k); else half.add(k); changed.add(k); }
  }
}

/* ---- write the CSS ---- */
const moodVals = (m) => ({
  base: hex(m.g.base), surface: hex(m.g.surface), raised: hex(m.g.raised), well: hex(m.g.well),
  "mesh-1": hex(m.stops[0]), "mesh-2": hex(m.stops[1]), "mesh-3": hex(m.stops[2]),
  "wash-1": hex(m.wash[0]), "wash-2": hex(m.wash[1]), "wash-3": hex(m.wash[2]),
  ink: hex(m.ink), "ink-2": hex(m.ink2), "ink-3": hex(m.ink3), "line-field": hex(m.edge), accent: hex(m.accent),
  pill: hex(m.pill), "on-pill": hex(m.onPill),
  "glass-capsule": rgba(m.glass.capsule, m.glass.capsule[3]), "glass-mini": rgba(m.glass.mini, m.glass.mini[3]),
  "glass-sheet": rgba(m.glass.sheet, m.glass.sheet[3]), "glass-tile": rgba(m.glass.tile, m.glass.tile[3]),
  "glass-dock": rgba(m.glass.dock, m.glass.dock[3]), "glass-perch": rgba(m.glass.perch, m.glass.perch[3]), "glass-lens": rgba(m.glass.lens, m.glass.lens[3]),
  "solid-capsule": hex(m.solid.capsule), "solid-mini": hex(m.solid.mini), "solid-sheet": hex(m.solid.sheet),
  "solid-circle": hex(m.dark ? m.g.well : WHITE),
  ...Object.fromEntries(m.series.map((c, i) => ["series-" + (i + 1), hex(c)])),
  water: hex(m.water),
  ...Object.fromEntries(m.kinds.map((c, i) => ["kind-" + (i + 1), hex(c)])),
});
/* 0.8.0, calm light (SHARE in src/palette.mjs): a stop thinned with its own base. Any blend of thinned stops is a blend of the whole ones and the
   base, which measure() holds already (the mesh over the base or a surface, the wash over the same, the flood over both), so there is nothing new to measure so
   long as a share is a share: none, some or all of the stop. */
for (const [k, v] of Object.entries(SHARE).flatMap(([k, v]) => Object.values(v).map((x) => [k, x]))) if (!(v > 0 && v <= 1)) throw new Error(`SHARE.${k} in src/palette.mjs holds ${v}: a share runs from 0 to 1`);
for (const k of KEYS) if (!SHARE.air[k] || !SHARE.lit[k]) throw new Error(`SHARE in src/palette.mjs has no air or no lit for ${k}`);
/* what a mood keeps of its own light: a per cent, and by the hour one that runs from the mood that leaves to the mood that comes. A per cent
   cannot be multiplied by a per cent, so the turn is said once more as a plain number (--amb-turn-n) */
const percent = (x) => Math.round(x * 100) + "%";
const shares = (a, b) => ["air", "lit"].map((k) => { const x = SHARE[k][a], y = SHARE[k][b ?? a]; return `--amb-${k}: ${x === y ? percent(x) : `calc(${percent(x)} ${y < x ? "-" : "+"} ${percent(Math.abs(y - x))} * var(--amb-turn-n, 0))`};`; });
const CALM = [...STOPS.flatMap((k, i) => ["air", "lit"].map((s) => [`${s}-${i + 1}`, k, `var(--amb-${s})`])), ...WASH.map((k, i) => [`still-${i + 1}`, k, percent(SHARE.still[i])]),
  /* a slide and a sheet of paper stand on the surface, so theirs is thinned with that */
  ...STOPS.map((k, i) => [`sheet-lit-${i + 1}`, k, "var(--amb-lit)", "surface"]), ...WASH.map((k, i) => [`sheet-still-${i + 1}`, k, percent(SHARE.still[i]), "surface"])];
const modeVals = (sh) => ({
  "on-accent": hex(sh.onAccent), pos: hex(sh.pos), neg: hex(sh.neg), warn: hex(sh.warn),
  line: sh.css.line, rim: sh.css.rim, sheen: sh.css.sheen, scrim: sh.css.scrim, hover: rgba(HOVER[sh.mode], HOVER[sh.mode][3]),
  "shadow-float": sh.css.float, "shadow-card": sh.css.card, "glass-circle": rgba(sh.circle, sh.circle[3]),
  "glass-clear": rgba(sh.clear, sh.clear[3]), "glass-word": rgba(sh.word, sh.word[3]), "glass-float": rgba(sh.float, sh.float[3]),
  "rim-lit": sh.css.lit, "rim-dim": sh.css.dim, "rim-end": sh.css.end, "rim-edge": sh.css.edge,
  "shadow-rim": ["0 0 0 0.5px " + sh.css.edge, sh.css.glow].join(", "),
  "shadow-glass": ["0 0 0 0.5px " + sh.css.edge, sh.css.glow, sh.css.drop].join(", "), "shadow-dock": ["0 0 0 0.5px " + sh.css.edge, sh.css.glow, sh.css.float].join(", "),
});
const rule = (sels, lines) => `${sels.join(",\n")} {\n${lines.join("\n")}\n}`;

/* The hour's CSS, on screen only: each minute's rule sets the turn's share (--amb-turn) and, from minute 30, the share of a
   token that turns at the middle (--amb-turn-half), and the way-point's two legs (--amb-turn-a, --amb-turn-b); at rest all
   are whole. One block a turn sets the opted-in element's
   sources to the two moods' mix by that share, so its tokens are worked out again from them as on any [data-mood]. The
   block's selectors outweigh [data-mood="x"] (four attributes or pseudo-classes to one), and none matches slate. */
function hourCss(out, report) {
  const on = (now) => [`:root[data-amb-now="${now}"] [data-amb-hour]:not([data-mood="slate"])`, `:root[data-amb-now="${now}"][data-amb-hour]:not([data-mood="slate"])`];
  const minutes = Array.from({ length: 60 }, (_, n) => `  :root[data-amb-turn="${n}"] { --amb-turn: ${share(n)}%; --amb-turn-a: ${legs(n)[0]}%; --amb-turn-b: ${legs(n)[1]}%; --amb-turn-n: ${Number((n / 60).toFixed(4))};${n >= 30 ? " --amb-turn-half: 100%;" : ""} }`);
  const rest = `  ${TURNS.map(([, to]) => `:root[data-amb-now="${to}"]`).join(", ")} { --amb-turn: 100%; --amb-turn-a: 100%; --amb-turn-b: 100%; --amb-turn-n: 1; --amb-turn-half: 100%; }`;
  const blocks = TURNS.map(([from, to]) => {
    const lines = MODES.flatMap((mode) => {
      const ms = out[mode].moods, a = ms.find((m) => m.key === from), b = ms.find((m) => m.key === to), va = moodVals(a), vb = moodVals(b);
      const half = new Set(report.hour[from + " " + to][mode].half), via = report.hour[from + " " + to][mode].via;
      return Object.keys(va).map((k) => {
        const by = half.has(k) ? "var(--amb-turn-half, 0%)" : "var(--amb-turn, 0%)";
        let v;
        if (k.startsWith("glass-")) {
          const ga = a.glass[k.slice(6)], gb = b.glass[k.slice(6)], alpha = Math.max(ga[3], gb[3]);
          v = hex(ga) === hex(gb) ? rgba(ga, alpha) : `color-mix(in srgb, color-mix(in srgb, ${hex(ga)}, ${hex(gb)} ${by}) ${Math.round(alpha * 100)}%, transparent)`;
        } else if (via[k]) v = `color-mix(in oklab, color-mix(in oklab, ${va[k]}, ${via[k]} var(--amb-turn-a, 0%)), ${vb[k]} var(--amb-turn-b, 0%))`;
        else v = va[k] === vb[k] ? va[k] : `color-mix(in ${OKLAB[mode].has(k) ? "oklab" : "srgb"}, ${va[k]}, ${vb[k]} ${by})`;
        return `    --amb-${mode[0]}-${k}: ${v};`;
      });
    });
    return `  /* ---- ${MOODS[from].name} to ${MOODS[to].name}, and ${MOODS[to].name} at rest ---- */\n  ${[...on(from + " " + to), ...on(to)].join(",\n  ")} {\n${lines.join("\n")}\n    ${shares(from, to).join(" ")}\n  }`;
  });
  return ["/* ==== The mood follows the hour (src/hour.js): 05:00 Dusk to Lagoon, 16:00 Lagoon to Flare, 19:00 Flare to Dusk,",
    "   each blended over an hour, on an element that carries data-amb-hour. Screen only: print shows the mood written. ==== */",
    "@media screen {", ...minutes, rest, ...blocks, "}"].join("\n");
}

function build() {
  const out = {}, report = { version: VERSION, floors: { text: TARGET.floorText, edge: TARGET.floorEdge, apart: TARGET.floorApart, water: MAP.floor }, moods: {} };
  for (const mode of MODES) {
    out[mode] = settle(mode);
    const { moods, sh } = out[mode];
    for (const m of moods) m.water = water(m, sh);
    for (const m of moods) m.wash = wash(m, sh);
    for (const m of moods) m.glass.tile = tile(m, sh);
    Object.assign(sh, clearShared(mode, moods, sh));
    for (const m of moods) Object.assign(m.glass, clearDock(m));
    for (const m of moods) {
      const { pairs, hues, eyes, inky } = measure(m, sh);
      (report.moods[m.key] ||= { name: MOODS[m.key].name, was: MOODS[m.key].was, saltqr: MOODS[m.key].saltqr, vault: MOODS[m.key].vault, seeds: MOODS[m.key].seeds })[mode] = {
        tokens: { base: hex(m.g.base), surface: hex(m.g.surface), raised: hex(m.g.raised), well: hex(m.g.well),
          "mesh-1": hex(m.stops[0]), "mesh-2": hex(m.stops[1]), "mesh-3": hex(m.stops[2]),
          "wash-1": hex(m.wash[0]), "wash-2": hex(m.wash[1]), "wash-3": hex(m.wash[2]), ink: hex(m.ink), "ink-2": hex(m.ink2),
          "ink-3": hex(m.ink3), "line-field": hex(m.edge), accent: hex(m.accent), "on-accent": hex(sh.onAccent),
          pos: hex(sh.pos), neg: hex(sh.neg), warn: hex(sh.warn), pill: hex(m.pill), "on-pill": hex(m.onPill),
          ...Object.fromEntries(m.series.map((c, i) => ["series-" + (i + 1), hex(c)])), water: hex(m.water),
          ...Object.fromEntries(m.kinds.map((c, i) => ["kind-" + (i + 1), hex(c)])) },
        glass: { capsule: m.glass.capsule[3], mini: m.glass.mini[3], sheet: m.glass.sheet[3], circle: sh.circle[3], tile: m.glass.tile[3],
          clear: sh.clear[3], word: sh.word[3], float: sh.float[3], dock: m.glass.dock[3], perch: m.glass.perch[3], lens: m.glass.lens[3] },
        lowestText: Math.min(...pairs.filter((p) => p.min === TARGET.floorText).map((p) => p.ratio)),
        lowestEdge: Math.min(...pairs.filter((p) => p.min === TARGET.floorEdge).map((p) => p.ratio)),
        pairs,
        hues,
        eyes,
        nearInk: inky,
      };
    }
    /* the hour: every minute of each turn, measured as the CSS below draws it */
    const at = Object.fromEntries(moods.map((m) => [m.key, m]));
    for (const [from, to] of TURNS) {
      const h = hour(at[from], at[to], sh);
      ((report.hour ||= {})[from + " " + to] ||= {})[mode] = {
        half: [...h.half].sort(), via: Object.fromEntries(Object.entries(h.via).map(([k, c]) => [k, hex(c)])), middle: h.middle,
        lowestText: Math.min(...h.pairs.filter((p) => p.min === TARGET.floorText).map((p) => p.ratio)),
        lowestEdge: Math.min(...h.pairs.filter((p) => p.min === TARGET.floorEdge).map((p) => p.ratio)),
        pairs: h.pairs, hues: h.hues, eyes: h.eyes, nearInk: h.nearInk,
      };
    }
  }
  const L = out.light, D = out.dark, lm = modeVals(L.sh), dm = modeVals(D.sh);
  const low = (k, mode) => report.moods[k][mode].lowestText;
  const scale = readFileSync(resolve(ROOT, "src", "scale.css"), "utf8").replace(/\r\n/g, "\n").trim();
  const moodKeys = Object.keys(moodVals(L.moods[0]));
  const css = [
    `/* Ambient tokens ${VERSION}. GENERATED by scripts/build-tokens.mjs from src/palette.mjs and src/scale.css:\n   change those and run npm run build, never this file. A consumer carries it whole, byte for byte. */`,
    scale,
    `/* ==== Colour ====
   Which mode, as two switches that inherit. The one that is on is not set, so a var() that reads
   it takes its fallback; the one that is off is empty, so a var() that reads it comes to nothing.
   Light is the page as drawn. Dark follows the device, and data-theme on any element holds that
   element and everything in it to one mode: the nearest one wins, however they are nested. */`,
    `:root, [data-theme="light"] { --amb-on-light: initial; --amb-on-dark: ; }`,
    `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]) { --amb-on-light: ; --amb-on-dark: initial; }\n}`,
    `[data-theme="dark"] { --amb-on-light: ; --amb-on-dark: initial; }`,
    "/* ==== A mood: its colours in light (l) and in dark (d). A twilight ground, never black.\n   A component never reads these; it reads the tokens picked from them below. ==== */",
    ...KEYS.flatMap((k, i) => [
      `/* ---- ${MOODS[k].name}: text never under ${low(k, "light")}:1 in light, ${low(k, "dark")}:1 in dark ---- */`,
      rule([...(i === 0 ? [":root"] : []), `[data-mood="${k}"]`], [
        ...Object.entries(moodVals(L.moods[i])).map(([n, v]) => `  --amb-l-${n}: ${v};`),
        ...Object.entries(moodVals(D.moods[i])).map(([n, v]) => `  --amb-d-${n}: ${v};`),
        "  " + shares(k).join(" ")]),
    ]),
    "/* ==== The tokens a component reads. Worked out again on every element that sets a mood or a\n   mode, from the switches and the mood it inherits. ==== */",
    rule([":root", "[data-theme]", "[data-mood]", "[data-amb-hour]"], [
      ...moodKeys.map((n) => `  --amb-${n}: var(--amb-on-light, var(--amb-l-${n})) var(--amb-on-dark, var(--amb-d-${n}));`),
      ...Object.keys(lm).map((n) => `  --amb-${n}: var(--amb-on-light, ${lm[n]}) var(--amb-on-dark, ${dm[n]});`),
      "  color-scheme: var(--amb-on-light, light) var(--amb-on-dark, dark);"]),
    "/* ==== Calm light (0.8.0): a part's air, a headline's lit mesh and a page's still wash, each stop thinned with the base by the\n   mood's own share of it. A browser that cannot mix a colour (before 2023) keeps the mesh and the wash whole. ==== */",
    rule([":root", "[data-theme]", "[data-mood]", "[data-amb-hour]"], CALM.map(([n, k]) => `  --amb-${n}: var(--amb-${k});`)),
    "@supports (color: color-mix(in srgb, red, blue)) {\n" + rule(["  :root", "  [data-theme]", "  [data-mood]", "  [data-amb-hour]"], CALM.map(([n, k, by, on = "base"]) => `    --amb-${n}: color-mix(in srgb, var(--amb-${k}) ${by}, var(--amb-${on}));`)) + "\n}",
    "/* ==== The colours a change of mood or mode glides between (ambient.js sets the transition) ==== */",
    ...["base", "surface", "raised", "well", "mesh-1", "mesh-2", "mesh-3", "wash-1", "wash-2", "wash-3", "accent"].map((k) =>
      `@property --amb-${k} { syntax: "<color>"; inherits: true; initial-value: ${moodVals(L.moods[0])[k]}; }`),
    ...["air", "lit"].map((k) => `@property --amb-${k} { syntax: "<percentage>"; inherits: true; initial-value: ${percent(SHARE[k][KEYS[0]])}; }`),
    hourCss(out, report),
  ].join("\n") + "\n";
  return { css, report };
}

const { css, report } = build();
const WHO = { normal: "normal vision", deuteranopia: "a deuteranope", protanopia: "a protanope" };
/* a pair measured over the hour carries the minute it is worst at */
const failsOf = (k, mode, v) => { const w = (p) => `${k} ${mode}${p.minute === undefined ? "" : " at minute " + p.minute}`; return [
  ...v.pairs.filter((p) => p.ratio < p.min).map((p) => `${w(p)}: ${p.fg} on ${p.bg} is ${p.ratio}:1, under ${p.min}:1`),
  ...v.hues.filter((p) => p.de < p.min).map((p) => `${w(p)}: ${p.fg} and ${p.bg} are ${p.ratio}:1 and ${p.de} apart in CIEDE2000, under ${p.min}: a kind would read as a state`),
  ...v.eyes.filter(blind).map((p) => `${w(p)}, as ${WHO[p.eye]} sees them: ${p.fg} and ${p.bg} are ${p.ratio}:1 and ${p.de} apart in CIEDE2000, under ${p.min}:1 and under ${p.hue}: that eye cannot tell them apart`),
  ...(v.nearInk.length > 1 ? [`${k} ${mode}: ${v.nearInk.join(" and ")} each stand ${KINDS.ink}:1 or more from the grounds, where a mark reads as the ink, so they read as one mark: one kind at most stands there`] : [])]; };
const fails = [...Object.entries(report.moods).flatMap(([k, v]) => MODES.flatMap((mode) => failsOf(k, mode, v[mode]))),
  ...Object.entries(report.hour).flatMap(([k, v]) => MODES.flatMap((mode) => failsOf(k.replace(" ", " to "), mode, v[mode])))];
const count = Object.values(report.moods).reduce((n, v) => n + v.light.pairs.length + v.dark.pairs.length, 0);
const hueCount = Object.values(report.moods).reduce((n, v) => n + v.light.hues.length + v.dark.hues.length, 0);
const eyeCount = Object.values(report.moods).reduce((n, v) => n + v.light.eyes.length + v.dark.eyes.length, 0);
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
console.log(`  ok    tokens ${VERSION}: ${KEYS.length} moods in ${MODES.length} modes, ${count + hueCount + eyeCount} pairs measured (${hueCount} of them a kind against a state at its lightness, in CIEDE2000; ${eyeCount} a kind against a state as a deuteranope or a protanope sees it, or two kinds as any eye sees them, ${KINDS.mark} apart in CIEDE2000 where they come within ${TARGET.floorApart}:1), none under its floor`);
/* a kind's lowest on the grounds, by rung in this mode; its lowest from a kind on another rung; the nearest
   state, by lightness or, where they share one, by hue; the same as a deuteranope or a protanope sees it;
   the nearest two kinds come in CIEDE2000, for any eye, where it sees them within FLOORAPART; and the one
   kind near the ink */
const kindLow = (pairs, test) => Math.min(...pairs.filter((p) => /^kind-\d$/.test(p.fg) && test(p)).map((p) => p.ratio)).toFixed(2);
for (const [k, v] of Object.entries(report.moods)) for (const mode of MODES) {
  const g = v[mode].glass, ps = v[mode].pairs, rungs = [...new Set(KINDS.seeds.map((x) => x.rung[mode]))].sort();
  const byRung = rungs.map((r) => kindLow(ps, (p) => p.min === TARGET.floorEdge && KINDS.seeds[+p.fg.slice(5) - 1].rung[mode] === r)).join(" ");
  const state = v[mode].hues.length ? Math.min(...v[mode].hues.map((h) => h.de)) + " by hue" : kindLow(ps, (p) => / \(a state/.test(p.bg)) + ":1";
  const seenStates = v[mode].eyes.filter((p) => / \(a state\)$/.test(p.bg)), lit = seenStates.filter((p) => p.ratio >= p.min), hued = seenStates.filter((p) => p.ratio < p.min);
  const dichromat = [lit.length ? Math.min(...lit.map((p) => p.ratio)).toFixed(2) + ":1" : "", hued.length ? Math.min(...hued.map((p) => p.de)) + " by hue" : ""].filter(Boolean).join(" or ");
  const mates = v[mode].eyes.filter((p) => / \(another kind\)$/.test(p.bg) && p.ratio < p.min).map((p) => p.de);
  console.log(`        ${(MOODS[k].name + " " + mode).padEnd(14)} text ${String(v[mode].lowestText).padEnd(5)} edge ${String(v[mode].lowestEdge).padEnd(5)} kinds by rung ${byRung}, apart ${kindLow(ps, (p) => p.min === TARGET.floorApart && /^kind-/.test(p.bg))}, nearest state ${state}, to a dichromat ${dichromat}, two kinds within ${TARGET.floorApart}:1 ${mates.length ? Math.min(...mates) : "none"}, near the ink ${v[mode].nearInk.join(" ") || "none"}  glass ${g.capsule} ${g.mini} ${g.sheet} ${g.circle}`);
}
/* the hour: each turn's worst minute for text, an edge and two marks apart, and what turns at the middle instead */
const hourPairs = Object.values(report.hour).reduce((n, v) => n + v.light.pairs.length + v.dark.pairs.length, 0);
console.log(`  ok    the hour: ${TURNS.length} turns, every minute of each and the rest that ends it, in both modes, ${hourPairs} pairs at their worst minute, none under its floor`);
for (const [k, v] of Object.entries(report.hour)) for (const mode of MODES) {
  const low = (min) => v[mode].pairs.filter((p) => p.min === min).reduce((a, p) => (p.ratio < a.ratio ? p : a));
  const say = (p) => `${p.ratio} (${p.fg} on ${p.bg}, minute ${p.minute})`;
  console.log(`        ${(k.replace(" ", " to ") + " " + mode).padEnd(22)} text ${say(low(TARGET.floorText))}, edge ${say(low(TARGET.floorEdge))}, apart ${say(low(TARGET.floorApart))}, at the middle ${v[mode].half.join(" ") || "none"}`);
}
/* 0.7.53, each mood's accent: its lowest as text and as an edge, and the nearest state (held above, at rest and over the
   hour); and, printed only and never held, the nearest series or kind and the nearest other mood's accent, for any eye */
const apart = (p) => p.ratio >= TARGET.floorApart;
const nearest = (rows) => rows.reduce((w, p) => (!w || (apart(w) && !apart(p)) || (apart(w) === apart(p) && (apart(p) ? p.ratio < w.ratio : p.de < w.de)) ? p : w), null);
const sayNear = (p) => `${p.bg.split(" ")[0]} ${p.ratio.toFixed(2)}:1${apart(p) ? "" : ", " + p.de.toFixed(1) + " in CIEDE2000"} (${WHO[p.eye]}${p.minute === undefined ? "" : ", minute " + p.minute})`;
const lowOf = (pairs, min) => pairs.filter((p) => /^accent\b/.test(p.fg) && p.min === min).reduce((a, p) => (!a || p.ratio < a.ratio ? p : a), null);
const eyed = (a, list) => list.flatMap(([n, c]) => ["normal", ...DICHROMATS].map((eye) => {
  const [x, y] = eye === "normal" ? [a, c] : [seen(eye, a), seen(eye, c)];
  return { eye, bg: n, ratio: Math.floor(ratio(x, y) * 100) / 100, de: Math.floor(de2000(x, y) * 10) / 10 };
}));
console.log(`  ok    the accent of each mood: text ${TARGET.floorText}:1 and an edge ${TARGET.floorEdge}:1 on every ground it is drawn on (on the mesh a filled pill takes the ink's rim, and no link stands there), and ${TARGET.floorApart}:1 or ${KINDS.mark} in CIEDE2000 from pos, neg and warn for every eye; the series, the kinds and the other accents are printed, not held`);
for (const mode of MODES) for (const [k, v] of Object.entries(report.moods)) {
  const t = v[mode].tokens, a = parse(t.accent), lt = lowOf(v[mode].pairs, TARGET.floorText), le = lowOf(v[mode].pairs, TARGET.floorEdge);
  const marks = eyed(a, [...[1, 2, 3, 4].map((i) => ["series-" + i, parse(t["series-" + i])]), ...KINDS.seeds.map((_, i) => ["kind-" + (i + 1), parse(t["kind-" + (i + 1)])])]);
  const others = eyed(a, Object.entries(report.moods).filter(([o]) => o !== k).map(([o, w]) => [w.name + "'s", parse(w[mode].tokens.accent)]));
  console.log(`        ${(MOODS[k].name + " " + mode).padEnd(14)} accent ${t.accent} on ${t["on-accent"]}, text ${lt.ratio} (${lt.bg}), edge ${le.ratio} (${le.bg}), nearest state ${sayNear(nearest(v[mode].eyes.filter((p) => p.fg === "accent")))}; series or kind ${sayNear(nearest(marks))}; another accent ${sayNear(nearest(others))}`);
}
for (const [k, v] of Object.entries(report.hour)) for (const mode of MODES) {
  const lt = lowOf(v[mode].pairs, TARGET.floorText);
  console.log(`        ${(k.replace(" ", " to ") + " " + mode).padEnd(22)} accent text ${lt.ratio} (${lt.bg}, minute ${lt.minute}), nearest state ${sayNear(nearest(v[mode].eyes.filter((p) => p.fg === "accent")))}${v[mode].half.includes("accent") ? ", turns at the middle" : ""}`);
}
