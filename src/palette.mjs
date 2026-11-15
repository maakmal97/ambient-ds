/* palette.mjs: the only place a colour is chosen. scripts/build-tokens.mjs solves the rest.
 *
 * A mood is four seeds lifted from the reference prototype (Ambient Finance v2.0):
 *   deep  the tonal base under the mesh, and the ink on a light page
 *   mid   the wide ribbon of the mesh
 *   high  the bright ribbon
 *   glow  the small core of light
 * The build keeps each seed's hue and chroma and moves only its lightness, as far as WCAG AA
 * needs and no further: in light the seeds are lifted until the deep ink reads on them, in dark
 * they are lowered until white does. To add a mood, add four seeds here and run npm run build. */

export const MOODS = {
  lagoon: {
    name: "Lagoon",
    was: "Chill",
    saltqr: "DuitNow QR",
    vault: "Savings and deposits",
    seeds: { deep: "#082556", mid: "#1b7a9a", high: "#42b849", glow: "#6ee7b7" },
  },
  flare: {
    name: "Flare",
    was: "Get Up!",
    saltqr: "JomPAY",
    vault: "Cards and spending",
    seeds: { deep: "#360904", mid: "#e8380d", high: "#ffc709", glow: "#fa2d48" },
  },
  dusk: {
    name: "Dusk",
    was: "Essentials",
    saltqr: "DuitNow Transfer",
    vault: "Loans and commitments",
    seeds: { deep: "#190733", mid: "#4b15e8", high: "#f590b6", glow: "#9333ea" },
  },
  /* The system at rest: no mood chosen, a locked vault, a frozen card, the admin list. The
     reference's "frozen" state (item 50) asked for slate grey; the dark ground is the owner's
     own twilight, #292a36. */
  slate: {
    name: "Slate",
    was: "Frozen state",
    saltqr: "Sign-in and admin",
    vault: "Locked, frozen and admin",
    seeds: { deep: "#292a36", mid: "#5b6478", high: "#8e99ad", glow: "#b4bccb" },
  },
};

/* One accent in every mood: System Blue, the reference's active state. Solved per mode, so it is
   darker than this on a light page and brighter on a dark one. */
export const ACCENT = "#0a84ff";

/* Money in, money out, watch this. Solved per mode like the accent. */
export const STATUS = { pos: "#30d158", neg: "#ff453a", warn: "#ffb300" };

/* A chart's series: four colours a mood, in a fixed order, the strongest first. Each takes the hue
   of one of the mood's seeds, or of a colour chosen here, and the build sets its lightness on a
   ladder of contrast against the grounds a chart stands on: the fourth at FLOOR to 1, each one
   before it STEP times further. Contrast being a ratio, two neighbours then differ by STEP whatever
   their hues, so the four read apart by lightness alone. The fourth is a neutral of the mood's own
   hue: everything else, the year before, what is being compared against. Flare's second is a plum,
   not its own red core: on a ladder that red lands on the colour that says overdue. */
export const SERIES = {
  floor: 3.1, step: 1.4, lead: 1.2, neutral: 0.03,
  hues: { lagoon: ["mid", "high", "glow"], flare: ["mid", "#a8328c", "high"], dusk: ["mid", "high", "glow"], slate: ["mid", "high", "glow"] },
};

/* A kind: one of a small set of things told apart by hue, such as the books of goods a desk sells or the
   kinds of a list. Ambient takes jobs, not brands, so a kind names no thing: an app maps its own list to the
   kinds by order, its first thing kind-1, its second kind-2. A kind is a mark's colour and never text's: a
   chip's dot, a thumb's ring. Each keeps its seed's hue and chroma (giving up chroma only where the gamut
   ends), and the build sets its lightness on a ladder of contrast against the four grounds a mark stands on
   (the base, a surface, a raised face, a well), as the series' ladder does: rung 0 meets the edge's target
   and each rung after it is STEP further, and no further, in every mood and mode. Hue alone does not tell
   every eye two kinds apart, so they stand on rungs as well, set for each mode, and the build holds every
   eye to one rule (measure() in scripts/build-tokens.mjs): a kind stands FLOORAPART from pos, neg and warn,
   and from a kind on its own rung, by lightness, or HUE apart in CIEDE2000 where they share a lightness, as
   normal vision, a deuteranope and a protanope each see them. So no kind reads as a state for anyone, and
   two kinds on one rung part by hue for everyone. Two kinds on different rungs part by lightness, 1.3:1 or
   more as normal vision sees them; the gold and the flame (oil and gas) fold together for a deuteranope, so
   they never share a rung. A dichromat sees kinds on different rungs apart too, but for the teal beside the
   rose (light, a deuteranope, about 1.2:1 and 9) and beside the flame (dark, a protanope, 1.21:1 and 4.5).
   The rungs follow from the rule. In light the flame clears every state for every eye only at about 3.25:1
   or under or 9.15:1 or over, and the gold at 3.7:1 or under or 10.25:1 or over, so the gold stands on
   rung 0 and the flame on rung 4, a deep brick; the indigo and the teal on rung 0, the rose on rung 1. In
   dark the flame clears them only at 6.45:1 or over, so it stands on rung 3, a pale peach; the gold at
   3.25:1 or under or 7.35:1 or over, and never on the flame's rung, so on rung 0, with the rose; the teal
   only at 4.95:1 or over, so on rung 2; the indigo on rung 1. The first kind is the salt coin (#e4e9ec) at
   the series' neutral chroma, 0.03, its hue kept: in light a deep blue-grey three rungs up, alone; in dark
   near-white on the top rung beside the flame, 14.7 or more apart for every eye (at the coin's own grey it
   stood 8.9 from the flame for a protanope). STEP is 1.35,
   not the series' 1.4: at 1.4 that top rung is 8.5:1, where the salt and the flame keep too little hue to
   part (10.1 for a protanope). The teal, the sixth, is held for the next thing the list gains. */
export const KINDS = {
  step: 1.35,
  hue: 12,
  seeds: [
    { seed: "#d6ecfa", rung: { light: 3, dark: 3 } },
    { seed: "#c5a059", rung: { light: 0, dark: 0 } },
    { seed: "#cf8fb4", rung: { light: 1, dark: 0 } },
    { seed: "#7b86cc", rung: { light: 0, dark: 1 } },
    { seed: "#e8794d", rung: { light: 4, dark: 3 } },
    { seed: "#3fa98f", rung: { light: 0, dark: 2 } },
  ],
};

/* A map's water. The land is a surface, so a map needs one colour more: water, the same blue in every
   mood, set darker than the land as far as APART and no further than what is drawn over it allows (a
   road, the route, a mark's ring and the stay's disc each hold 3:1 on it), and never closer to the
   land than FLOOR. In light the roads stop it first; in dark it reaches APART. */
export const MAP = { water: "#2f8fd8", chroma: { light: 0.06, dark: 0.07 }, apart: 1.32, floor: 1.2 };

/* The field behind a payment code and the ink of a plain code: the same in both modes, so a code
   always scans. */
export const QR = { field: "#ffffff", ink: "#0b1215" };

/* What the build aims for. Text is solved to TEXT (a hair over AA's 4.5, so rounding to 8-bit
   cannot land under it); secondary text to STRONG; the edge of a field to EDGE (WCAG 1.4.11). */
export const TARGET = { text: 4.6, strong: 7, edge: 3.1, floorText: 4.5, floorEdge: 3, floorApart: 1.3 };

/* The dark ground is a twilight, never black: OKLCH lightness 0.30, with panes above it. */
export const DARK = { base: 0.3, surface: 0.345, raised: 0.39, well: 0.262, chroma: 0.062 };
export const LIGHT = { base: 0.972, well: 0.94, chroma: 0.014 };

/* What a pointer's hover lays under a tab or an action: a shade in both modes. On a dark page a
   shade deepens the ground under light text, so it costs the accent nothing; a tint of white
   there would have paled every accent to hold its ratio. The build measures the text through it. */
export const HOVER = { light: [18, 22, 38, 0.06], dark: [10, 11, 18, 0.24] };

/* How clear each glass starts out. The build makes one more solid, a hundredth at a time, until
   its text holds over the furthest thing that can pass under it: the pill on a light page, the
   white field of a payment code on a dark one. */
export const GLASS = {
  light: { capsule: 0.78, mini: 0.88, sheet: 0.94, circle: 0.6 },
  dark: { capsule: 0.8, mini: 0.86, sheet: 0.94, circle: 0.4 },
};
