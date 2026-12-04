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
import { MOODS, ACCENT, STATUS, TARGET, DARK, LIGHT, HOVER, GLASS, SERIES, MAP, KINDS } from "../src/palette.mjs";
import { parse, hex, rgba, ratio, over, oklch, srgb, atL, solveL, lum, de2000, seen, DICHROMATS } from "./colour.mjs";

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

/* ---- one mood in one mode: its grounds, glass, inks and mesh. A is how solid each glass is. ---- */
function ground(key, mode, A) {
  const s = Object.fromEntries(Object.entries(MOODS[key].seeds).map(([k, v]) => [k, parse(v)]));
  const dark = mode === "dark";
  const g = dark
    ? { base: atL(s.deep, DARK.base, DARK.chroma), surface: atL(s.deep, DARK.surface, DARK.chroma),
        raised: atL(s.deep, DARK.raised, DARK.chroma), well: atL(s.deep, DARK.well, DARK.chroma) }
    : { base: tint(s.mid, LIGHT.base, LIGHT.chroma), surface: WHITE, raised: WHITE, well: tint(s.mid, LIGHT.well, LIGHT.chroma) };
  const glass = dark
    ? { capsule: [...g.well, A.capsule], mini: [...g.raised, A.mini], sheet: [...g.surface, A.sheet] }
    : { capsule: [...WHITE, A.capsule], mini: [...WHITE, A.mini], sheet: [...WHITE, A.sheet] };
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
  /* where a pointer's hover fill goes under text: an action on a ground or in a sheet, a tab on the capsule */
  const hovered = [["base", g.base], ["surface", g.surface], ["raised", g.raised], ["sheet glass", solid.sheet], ["capsule glass", solid.capsule],
    ...stops.map((st, i) => ["capsule glass on " + STOPS[i], over(glass.capsule, st)])].map(([n, c]) => ["hover on " + n, over(HOVER[mode], c)]);
  const ink2 = solveL(tint(s.mid, 0.5, 0.03), (c) => worst(c, [...text, ...hovered.map((h) => h[1])]) >= TARGET.strong, dark ? 1 : -1);
  const ink3 = solveL(tint(s.mid, 0.5, 0.03), (c) => worst(c, text) >= TARGET.text, dark ? 1 : -1);
  const edge = solveL(tint(s.mid, 0.6, 0.03), (c) => worst(c, [g.base, g.surface, g.raised, g.well]) >= TARGET.edge, dark ? 1 : -1);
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
  return { key, mode, dark, s, g, glass, solid, ink, ink2, ink3, edge, stops, text, hovered, under, pill, onPill: dark ? g.base : WHITE, series, kinds };
}

/* ---- one mode: what every mood in it shares ---- */
function shared(mode, moods, circleA) {
  const dark = mode === "dark";
  const circle = dark ? [12, 14, 24, circleA] : [...WHITE, circleA];
  /* the accent and the status colours are text on any ground of any mood; the accent is also the
     current tab, on capsule glass over the mesh; and each can sit over a hover fill */
  const text = moods.flatMap((m) => [...m.text, ...m.stops.map((st) => over(m.glass.capsule, st)), ...m.hovered.map((h) => h[1])]);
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

/* ---- a map's water: the mood's land is its surface, and water is MAP's blue a step darker, as far as
   APART and only as far as everything drawn over it still holds 3:1 there ---- */
function water(m, sh) {
  const o = oklch(parse(MAP.water)), c = MAP.chroma[m.mode];
  const at = (l) => srgb({ l, c, h: o.h }), over = [m.edge, sh.accent, m.ink, m.pill];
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
   climb a step, as the mesh's do. ---- */
function wash(m, sh) {
  const text = [m.ink, m.ink2, m.ink3, sh.accent, sh.pos, sh.neg, sh.warn], marks = [m.edge, ...m.series, ...m.kinds];
  const glass = (c) => over(sh.circle, c), T = TARGET.floorText + 0.02, E = TARGET.floorEdge + 0.02;
  for (let up = 0; up < 80; up++) {
    const t = TARGET.text + up * 0.05, e = TARGET.edge + up * 0.05;
    const pass = (c) => text.every((i) => ratio(i, c) >= t && ratio(i, glass(c)) >= t) && marks.every((k) => ratio(k, c) >= e);
    const stops = ["mid", "high", "glow"].map((k) => solveL(m.s[k], pass, m.dark ? -1 : 1));
    const bl = blends([m.g.surface, ...stops]), lit = bl.map(glass);
    if (text.every((i) => worst(i, bl) >= T && worst(i, lit) >= T) && marks.every((k) => worst(k, bl) >= E) && worst(m.ink, blends([m.g.surface, ...stops, ...m.stops])) >= T) return stops;
  }
  throw new Error(`${m.key} ${m.mode}: no wash holds what a slide's body writes on it`);
}
const WASH = ["wash-1", "wash-2", "wash-3"];

/* What is written on each glass, and so must hold over whatever passes under it. */
const written = (m, sh) => ({ capsule: [["ink", m.ink], ["ink-2", m.ink2], ["accent", sh.accent]], mini: [["ink", m.ink], ["ink-2", m.ink2]],
  sheet: [["ink", m.ink], ["ink-2", m.ink2], ["ink-3", m.ink3], ["accent", sh.accent], ["neg", sh.neg], ["warn", sh.warn], ["pos", sh.pos]] });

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
  for (const [n, c] of named) { add("ink", m.ink, n, c, T); add("ink-2", m.ink2, n, c, T); add("ink-3", m.ink3, n, c, T); add("accent", sh.accent, n, c, T); }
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
    add("accent", sh.accent, "capsule glass on " + STOPS[i], over(m.glass.capsule, st), T);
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
  const inks = [["ink", m.ink], ["ink-2", m.ink2], ["ink-3", m.ink3], ["accent", sh.accent], ["pos", sh.pos], ["neg", sh.neg], ["warn", sh.warn]];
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
  /* each glass over the furthest thing that can pass under it */
  for (const [name, inks] of Object.entries(written(m, sh))) for (const [n, c] of inks) add(n, c, `${name} glass on ${m.under[0]}`, over(m.glass[name], m.under[1]), T);
  add("ink", m.ink, "circle glass on " + m.under[0], over(sh.circle, m.under[1]), T);
  /* a pointer's hover fill under a tab or an action. Not measured: hover and the furthest backdrop at
     once (a pointer on the current tab while the pill passes under a light capsule), about 4.1:1 for
     as long as both last. */
  for (const [n, c] of m.hovered) { add("ink", m.ink, n, c, T); add("ink-2", m.ink2, n, c, T); add("accent", sh.accent, n, c, T); add("neg", sh.neg, n, c, T); add("warn", sh.warn, n, c, T); }
  add("on-pill", m.onPill, "pill", m.pill, T);
  add("on-accent", sh.onAccent, "accent", sh.accent, T);
  add("on-accent (switch knob)", sh.onAccent, "line-field (switch off)", m.edge, E);
  add("accent (meter)", sh.accent, "well", m.g.well, E);
  /* 0.7.45, a pace's two lanes, and the goods and paid fills of a labelled meter: each fill stands on the track, the well, and is read against it at 3:1 */
  add("ink-2 (a pace's goods lane, a goods meter)", m.ink2, "well (a pace's or a meter's track)", m.g.well, E);
  add("pos (a pace's paid lane, a paid meter)", sh.pos, "well (a pace's or a meter's track)", m.g.well, E);
  /* 0.5, work: a task's rule, a chosen option's edge and mark, my line in a thread, a pressed filter */
  for (const [n, c] of [["neg", sh.neg], ["warn", sh.warn], ["pos", sh.pos]]) add(n + " (a task's rule)", c, "surface", m.g.surface, E);
  add("accent (a chosen option's edge and mark)", sh.accent, "surface", m.g.surface, E);
  add("line-field (an option, a filter, a stepper's field)", m.edge, "surface", m.g.surface, E);
  add("on-accent (my line in a thread)", sh.onAccent, "accent", sh.accent, T);
  add("ink (their line in a thread)", m.ink, "well", m.g.well, T);
  add("neg (a line not sent, its edge)", sh.neg, "well", m.g.well, E);
  add("ink-2 (a filter's count)", m.ink2, "base", m.g.base, T);
  add("on-pill (a pressed filter)", m.onPill, "pill", m.pill, T);
  /* 0.6, places: a map's land is a surface and its water is solved against it. A road, the route, a
     place's ring and the stay's disc stand on either; a place's number stands on the mark's own face */
  add("water (a map's water)", m.water, "surface (a map's land)", m.g.surface, MAP.floor);
  for (const [n, gr] of [["surface (a map's land)", m.g.surface], ["water (a map's water)", m.water]]) {
    add("line-field (a road, a street)", m.edge, n, gr, E);
    add("accent (the route)", sh.accent, n, gr, E);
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
    add("accent (today's edge)", sh.accent, n, gr, E);
  }
  /* 0.7.2, the Salt apps' move: a tab's count (the accent's own ink on the accent, the accent on the tab
     bar's glass, and on the rail the figure alone); a week's open hours and its bar's edge, on the bar's
     well and on the grounds a week stands on, the current day's well among them; a rating's stars, the
     chosen in the accent, the rest in the field's line, and before a choice the stars a pointer would choose
     in the second ink */
  add("on-accent (a tab's count)", sh.onAccent, "accent (a tab's count)", sh.accent, T);
  add("accent (a tab's count)", sh.accent, "capsule glass on base (the tab bar)", m.solid.capsule, E);
  add("ink-2 (a tab's count on the rail)", m.ink2, "capsule glass on base (the rail)", m.solid.capsule, T);
  add("accent (the count of the tab one is on, on the rail)", sh.accent, "capsule glass on base (the rail)", m.solid.capsule, T);
  add("series-1 (a week's open hours)", m.series[0], "well (a week's bar)", m.g.well, E);
  add("series-1 (a week's open hours)", m.series[0], "surface (the bar of the day open in the record)", m.g.surface, E);
  add("line-field (that bar's edge)", m.edge, "surface (the bar of the day open in the record)", m.g.surface, E);
  add("ink-2 (a rating's stars under a pointer)", m.ink2, "base", m.g.base, E);
  add("ink-2 (a rating's stars under a pointer)", m.ink2, "surface", m.g.surface, E);
  for (const [n, gr] of [["base", m.g.base], ["surface", m.g.surface], ["well (the day open in the record)", m.g.well]]) {
    add("line-field (a week's bar, its edge)", m.edge, n, gr, E);
    add("accent (a rating's star, chosen)", sh.accent, n, gr, E);
    add("line-field (a rating's star, not chosen)", m.edge, n, gr, E);
  }
  add("accent (the name of the day open in the record)", sh.accent, "well (the day open in the record)", m.g.well, T);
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
  /* one kind at most stands KINDS.ink from the grounds or further: past it a mark reads as the ink, near-black
     in light and near-white in dark, and two there read as one mark whatever their hues */
  const inky = m.kinds.map((c, i) => [i, worst(c, [m.g.base, m.g.surface, m.g.raised, m.g.well])]).filter(([, r]) => r >= KINDS.ink).map(([i]) => "kind-" + (i + 1));
  /* a record's foot: the fade behind it turns whatever scrolls under it into the base before it reaches
     the pill, so the base is the one ground the pill meets */
  add("pill (a record's foot, over the base its fade lays)", m.pill, "base", m.g.base, E);
  return { pairs, hues, eyes, inky };
}

/* ---- write the CSS ---- */
const moodVals = (m) => ({
  base: hex(m.g.base), surface: hex(m.g.surface), raised: hex(m.g.raised), well: hex(m.g.well),
  "mesh-1": hex(m.stops[0]), "mesh-2": hex(m.stops[1]), "mesh-3": hex(m.stops[2]),
  "wash-1": hex(m.wash[0]), "wash-2": hex(m.wash[1]), "wash-3": hex(m.wash[2]),
  ink: hex(m.ink), "ink-2": hex(m.ink2), "ink-3": hex(m.ink3), "line-field": hex(m.edge),
  pill: hex(m.pill), "on-pill": hex(m.onPill),
  "glass-capsule": rgba(m.glass.capsule, m.glass.capsule[3]), "glass-mini": rgba(m.glass.mini, m.glass.mini[3]),
  "glass-sheet": rgba(m.glass.sheet, m.glass.sheet[3]),
  "solid-capsule": hex(m.solid.capsule), "solid-mini": hex(m.solid.mini), "solid-sheet": hex(m.solid.sheet),
  "solid-circle": hex(m.dark ? m.g.well : WHITE),
  ...Object.fromEntries(m.series.map((c, i) => ["series-" + (i + 1), hex(c)])),
  water: hex(m.water),
  ...Object.fromEntries(m.kinds.map((c, i) => ["kind-" + (i + 1), hex(c)])),
});
const modeVals = (sh) => ({
  accent: hex(sh.accent), "on-accent": hex(sh.onAccent), pos: hex(sh.pos), neg: hex(sh.neg), warn: hex(sh.warn),
  line: sh.css.line, rim: sh.css.rim, sheen: sh.css.sheen, scrim: sh.css.scrim, hover: rgba(HOVER[sh.mode], HOVER[sh.mode][3]),
  "shadow-float": sh.css.float, "shadow-card": sh.css.card, "glass-circle": rgba(sh.circle, sh.circle[3]),
});
const rule = (sels, lines) => `${sels.join(",\n")} {\n${lines.join("\n")}\n}`;

function build() {
  const out = {}, report = { version: VERSION, floors: { text: TARGET.floorText, edge: TARGET.floorEdge, apart: TARGET.floorApart, water: MAP.floor }, moods: {} };
  for (const mode of MODES) {
    out[mode] = settle(mode);
    const { moods, sh } = out[mode];
    for (const m of moods) m.water = water(m, sh);
    for (const m of moods) m.wash = wash(m, sh);
    for (const m of moods) {
      const { pairs, hues, eyes, inky } = measure(m, sh);
      (report.moods[m.key] ||= { name: MOODS[m.key].name, was: MOODS[m.key].was, saltqr: MOODS[m.key].saltqr, vault: MOODS[m.key].vault, seeds: MOODS[m.key].seeds })[mode] = {
        tokens: { base: hex(m.g.base), surface: hex(m.g.surface), raised: hex(m.g.raised), well: hex(m.g.well),
          "mesh-1": hex(m.stops[0]), "mesh-2": hex(m.stops[1]), "mesh-3": hex(m.stops[2]),
          "wash-1": hex(m.wash[0]), "wash-2": hex(m.wash[1]), "wash-3": hex(m.wash[2]), ink: hex(m.ink), "ink-2": hex(m.ink2),
          "ink-3": hex(m.ink3), "line-field": hex(m.edge), accent: hex(sh.accent), "on-accent": hex(sh.onAccent),
          pos: hex(sh.pos), neg: hex(sh.neg), warn: hex(sh.warn), pill: hex(m.pill), "on-pill": hex(m.onPill),
          ...Object.fromEntries(m.series.map((c, i) => ["series-" + (i + 1), hex(c)])), water: hex(m.water),
          ...Object.fromEntries(m.kinds.map((c, i) => ["kind-" + (i + 1), hex(c)])) },
        glass: { capsule: m.glass.capsule[3], mini: m.glass.mini[3], sheet: m.glass.sheet[3], circle: sh.circle[3] },
        lowestText: Math.min(...pairs.filter((p) => p.min === TARGET.floorText).map((p) => p.ratio)),
        lowestEdge: Math.min(...pairs.filter((p) => p.min === TARGET.floorEdge).map((p) => p.ratio)),
        pairs,
        hues,
        eyes,
        nearInk: inky,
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
        ...Object.entries(moodVals(D.moods[i])).map(([n, v]) => `  --amb-d-${n}: ${v};`)]),
    ]),
    "/* ==== The tokens a component reads. Worked out again on every element that sets a mood or a\n   mode, from the switches and the mood it inherits. ==== */",
    rule([":root", "[data-theme]", "[data-mood]"], [
      ...moodKeys.map((n) => `  --amb-${n}: var(--amb-on-light, var(--amb-l-${n})) var(--amb-on-dark, var(--amb-d-${n}));`),
      ...Object.keys(lm).map((n) => `  --amb-${n}: var(--amb-on-light, ${lm[n]}) var(--amb-on-dark, ${dm[n]});`),
      "  color-scheme: var(--amb-on-light, light) var(--amb-on-dark, dark);"]),
    "/* ==== The colours a change of mood or mode glides between (ambient.js sets the transition) ==== */",
    ...["base", "surface", "raised", "well", "mesh-1", "mesh-2", "mesh-3", "wash-1", "wash-2", "wash-3"].map((k) =>
      `@property --amb-${k} { syntax: "<color>"; inherits: true; initial-value: ${moodVals(L.moods[0])[k]}; }`),
  ].join("\n") + "\n";
  return { css, report };
}

const { css, report } = build();
const WHO = { normal: "normal vision", deuteranopia: "a deuteranope", protanopia: "a protanope" };
const fails = Object.entries(report.moods).flatMap(([k, v]) => MODES.flatMap((mode) => [
  ...v[mode].pairs.filter((p) => p.ratio < p.min).map((p) => `${k} ${mode}: ${p.fg} on ${p.bg} is ${p.ratio}:1, under ${p.min}:1`),
  ...v[mode].hues.filter((p) => p.de < p.min).map((p) => `${k} ${mode}: ${p.fg} and ${p.bg} are ${p.ratio}:1 and ${p.de} apart in CIEDE2000, under ${p.min}: a kind would read as a state`),
  ...v[mode].eyes.filter((p) => p.ratio < p.min && p.de < p.hue).map((p) => `${k} ${mode}, as ${WHO[p.eye]} sees them: ${p.fg} and ${p.bg} are ${p.ratio}:1 and ${p.de} apart in CIEDE2000, under ${p.min}:1 and under ${p.hue}: that eye cannot tell them apart`),
  ...(v[mode].nearInk.length > 1 ? [`${k} ${mode}: ${v[mode].nearInk.join(" and ")} each stand ${KINDS.ink}:1 or more from the grounds, where a mark reads as the ink, so they read as one mark: one kind at most stands there`] : [])]));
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
