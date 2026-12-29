/* palette.mjs: the only place a colour is chosen. scripts/build-tokens.mjs solves the rest.
 *
 * A mood is four seeds lifted from the reference prototype (Ambient Finance v2.0):
 *   deep  the tonal base under the mesh, and the ink on a light page
 *   mid   the wide ribbon of the mesh
 *   high  the bright ribbon
 *   glow  the small core of light
 * The build keeps each seed's hue and chroma and moves only its lightness, as far as WCAG AA
 * needs and no further: in light the seeds are lifted until the deep ink reads on them, in dark
 * they are lowered until white does. To add a mood, add four seeds here and its accent's seed in
 * ACCENTS below, then run npm run build. */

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

/* An accent a mood (0.7.53, the owner's word of 05 Dec 2026): the colour of a link, the current tab, a
   focus ring, the accent pill, a switch that is on, a meter's fill and a sparkline. Each seed keeps its hue
   and chroma, and the build moves its lightness in each mode only as far as it reads as text on that mood's
   own grounds (darker on a light page, brighter on a dark one), so the hour mixes it with the rest. Lagoon's
   is a teal at its mid's hue (226 in OKLCH), Flare's an orchid (326; a rose at 344
   until 0.7.84, which in dark read in the tone of neg beside "Overdue"), Dusk's a violet (300); Slate keeps System
   Blue, the reference's active state and the one accent before 0.7.53. An accent must not read as a state:
   it stands TARGET.floorApart from pos, neg and warn by lightness, or KINDS.mark (18) apart from one in
   CIEDE2000 where they share a lightness, for normal vision, a deuteranope and a protanope, at rest and at
   every minute of the hour (measure() in scripts/build-tokens.mjs). An accent is text and a fill, and a mark
   too (a toast's dot, a live bar, a link's underline, the route's dots), so it is held as far apart as a
   kind is. Its distance from the series, the kinds and the other moods' accents is printed, never held. On
   the mesh it is not measured: a filled pill there takes the ink's rim, and no link stands there. */
export const ACCENTS = {
  seeds: { lagoon: "#00a1cd", flare: "#c766cb", dusk: "#a96aff", slate: "#0a84ff" },
  /* how far an accent stands from neg in CIEDE2000, for every eye, whatever their lightness (0.7.84): further than KINDS.mark, since the two
     are set as words side by side (a tab and "Overdue"), where the rose stood at 22.8 */
  neg: 28,
};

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
   eye, normal vision, a deuteranope's and a protanope's, to three rules (measure() in
   scripts/build-tokens.mjs):
   - a kind stands FLOORAPART from pos, neg and warn by lightness, or HUE apart from one in CIEDE2000 where
     they share a lightness, so no kind reads as a state;
   - two kinds stand FLOORAPART by lightness, or MARK apart in CIEDE2000 where that eye sees them within it.
     MARK is 18, half as far again as the 12 that parts two swatches: a chip's dot is 8px and a ring 2px, a
     quarter of a degree or less at arm's length, and the smaller a mark the less of a colour difference
     reads, the blue-yellow part most (Stone, Szafir and Setlur, 2014). The figure is an estimate, not
     theirs;
   - one kind at most stands INK (7:1, secondary text's target) or more from the grounds: further off them
     a mark reads as the ink, near-black in light and near-white in dark, so two there read as one.
   The rungs follow from the rules. The flame clears every state for every eye only at 3.25:1 or under or
   9.15:1 or over in light, and at 6.45:1 or over in dark; the gold at 3.7:1 or under (or 10.25 or over) in
   light and 3.25:1 or under (or 7.35 or over) in dark; the teal at 4.95:1 or over in dark, never the
   flame's rung, which a protanope cannot tell from it. So in light the gold and the rose stand on rung 0,
   the first kind on 1, the indigo and the teal on 2, and the flame on 3, a deep brick, the one near the
   ink; in dark the gold and the rose on 0, the first on 1, the indigo and the flame on 2, the flame a pale
   peach, and the teal on 3, near-white, the one near the ink. A device that changes mode changes the
   flame and the teal the most. The first kind is the salt coin (#e4e9ec), a mid grey in both modes, alone
   on its rung and well off the line that carries meaning. STEP is 1.45, not the series' 1.4: it is the
   step at which rung 2 reaches the 6.45:1 the dark flame needs while staying under INK, and rung 3, 9.45:1,
   stays within reach of the grounds (white reaches 9.61:1 at worst); any step from about 1.443 to 1.458
   does both. The teal, the sixth, is held for the next thing the list gains. */
export const KINDS = {
  step: 1.45,
  hue: 12,
  mark: 18,
  ink: 7,
  seeds: [
    { seed: "#e4e9ec", rung: { light: 1, dark: 1 } },
    { seed: "#c5a059", rung: { light: 0, dark: 0 } },
    { seed: "#cf8fb4", rung: { light: 0, dark: 0 } },
    { seed: "#7b86cc", rung: { light: 2, dark: 2 } },
    { seed: "#e8794d", rung: { light: 3, dark: 2 } },
    { seed: "#3fa98f", rung: { light: 2, dark: 3 } },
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
export const DARK = { base: 0.3, surface: 0.345, raised: 0.39, well: 0.262, chroma: 0.062, washChroma: 0.15 };
/* DARK.washChroma (0.7.52): a dark wash stop keeps its seed's hue at no more than this OKLCH chroma, so no mood's
   wash is louder than another's (Dusk's seeds ran to 0.224 where Lagoon's stop at 0.107). The mesh is not held. */

/* 0.7.52, the hour: a turn whose two moods would pass through mud at their middle (Lagoon's teal into Flare's coral
   greys; Dusk's violet into Lagoon's teal goes khaki) goes by a way-point instead: for each mesh and wash stop, a colour
   at this OKLCH hue (in degrees), at the two moods' mean lightness and chroma. Flare to Dusk needs none. */
export const TURN_VIA = { "lagoon flare": 75, "dusk lagoon": 250 };
export const LIGHT = { base: 0.972, well: 0.94, chroma: 0.014 };

/* 0.8.0, calm light (the owner's word of 29 Dec 2026, "Raise all of Ambient"): how much of a mood's own mesh or wash is left in what lights a
   page, the rest being its base. air is a page that is walked through (amb-part), lit the mesh behind a headline (amb-mesh), and still the
   wash a page stands on, one share a stop. A hot mood needs less of itself to look as calm as the others, a grey one more. By the hour a share
   turns with its mood. A share is more than 0 and at most 1: then every blend is one the build measures already. */
export const SHARE = {
  air: { lagoon: 0.44, flare: 0.26, dusk: 0.44, slate: 0.66 },
  lit: { lagoon: 0.78, flare: 0.56, dusk: 0.78, slate: 0.78 },
  still: [0.5, 0.38, 0.44],
};

/* What a pointer's hover lays under a tab or an action: a shade in both modes. On a dark page a
   shade deepens the ground under light text, so it costs the accent nothing; a tint of white
   there would have paled every accent to hold its ratio. The build measures the text through it. */
export const HOVER = { light: [18, 22, 38, 0.06], dark: [10, 11, 18, 0.24] };

/* How clear each glass starts out. The build makes one more solid, a hundredth at a time, until
   its text holds over the furthest thing that can pass under it: the pill on a light page, the
   white field of a payment code on a dark one. */
export const GLASS = {
  light: { capsule: 0.78, mini: 0.88, sheet: 0.94, circle: 0.6, tile: 0.6, clear: 0.34, word: 0.28, float: 0.42, dock: 0.48, perch: 0.48, lens: 0.72 },
  dark: { capsule: 0.8, mini: 0.86, sheet: 0.94, circle: 0.4, tile: 0.5, clear: 0.16, word: 0.2, float: 0.44, dock: 0.85, perch: 0.86, lens: 0.6 },
};
/* 0.7.74, the owner's pick of 23 Dec 2026 ("Clear glass for Ambient", after the Salt apps' icons: a thin white fill over the
   whole mesh, an edge lit from the top left, one bold white mark). Six materials beside the frosted ones, each clear only as
   far as what stands on it allows:
   clear   white, on the mesh, under a glyph and never a word (in dark a word would fall to 3.4:1 on it);
   word    a chip's ground on the mesh: white in light, a thin scrim in dark, so its words keep the ink's 4.5:1;
   float   a circle anything may pass under, holding a glyph: 3:1 over the furthest thing;
   dock    the tab bar: its labels are the ink alone, which is what lets it clear in light. In dark the furthest thing is a
           code's white field, and a fill thin enough to see is no clearer to the eye, so it is as solid as the capsule was. Both are
           the mood's surface there, the cards' own colour (0.7.91); before, they were its well, and a bar stood darker than its page;
   perch   the mini bar over it, the same in light, the mood's raised pane in dark;
   lens    the patch the current tab stands on, laid over the dock, so the accent keeps its 4.5:1 there. In dark it is the mood's well: a white
           patch cannot hold the accent over a payment code (solved: 0 to 0.01), so the stylesheet gives the patch a hairline in both modes. */
/* GLASS.tile (0.7.52): a tile, a strip or a verdict on a page's wash is glass of its own, white in light and the mood's
   raised pane in dark (the circle's scrim, made for a small button over the mesh, drew large tiles darker than the base).
   The build makes it more solid until everything written on it holds over any blend of the wash. */
