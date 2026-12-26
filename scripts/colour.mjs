/* colour.mjs: the arithmetic the token build and the contrast check share. No dependencies.
 *
 * Colours are [r, g, b] in 0..255, or [r, g, b, a] where a layer is translucent. Lightness is
 * solved in OKLCH, because a step of OKLCH lightness looks like the same step at every hue;
 * contrast is WCAG 2.x relative luminance, because that is the rule being met. */

export const hex = (c) => "#" + c.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
export const rgba = (c, a) => `rgba(${c.slice(0, 3).map((x) => Math.round(x)).join(", ")}, ${a})`;

export function parse(s) {
  const m = /^#([0-9a-f]{6})$/i.exec(s.trim());
  if (!m) throw new Error("colour.mjs reads six-digit hex only, not " + JSON.stringify(s));
  return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
}

/* ---- WCAG ---- */
const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** A translucent layer [r,g,b,a] laid over an opaque ground, as a browser composites it. */
export const over = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3]));

/* ---- CIEDE2000: how far apart two colours look when their lightness is close. Contrast measures only
   lightness, so two colours at one lightness need this to be told apart by their hue. ---- */
const D65 = [0.95047, 1, 1.08883];
/** CIELAB under D65. */
export function lab(c) {
  const [r, g, b] = c.map(toLin);
  const xyz = [0.4124 * r + 0.3576 * g + 0.1805 * b, 0.2126 * r + 0.7152 * g + 0.0722 * b, 0.0193 * r + 0.1192 * g + 0.9505 * b];
  const [x, y, z] = xyz.map((v, i) => { const t = v / D65[i]; return t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116; });
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
/** CIEDE2000 between two colours (Sharma, Wu and Dalal's formula). */
export const de2000 = (p, q) => deLab(lab(p), lab(q));
/** The same, between two CIELAB triples. */
export function deLab([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180, deg = (y, x) => { const v = Math.atan2(y, x) / rad; return v < 0 ? v + 360 : v; };
  const Cbar = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, G = 0.5 * (1 - Math.sqrt(Cbar ** 7 / (Cbar ** 7 + 25 ** 7)));
  const A1 = a1 * (1 + G), A2 = a2 * (1 + G), C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2), h1 = deg(b1, A1), h2 = deg(b2, A2);
  let dh = C1 * C2 === 0 ? 0 : h2 - h1;
  if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh / 2) * rad), L = (L1 + L2) / 2, C = (C1 + C2) / 2;
  const H = C1 * C2 === 0 ? h1 + h2 : Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
  const T = 1 - 0.17 * Math.cos((H - 30) * rad) + 0.24 * Math.cos(2 * H * rad) + 0.32 * Math.cos((3 * H + 6) * rad) - 0.2 * Math.cos((4 * H - 63) * rad);
  const SL = 1 + (0.015 * (L - 50) ** 2) / Math.sqrt(20 + (L - 50) ** 2), SC = 1 + 0.045 * C, SH = 1 + 0.015 * C * T;
  const RT = -2 * Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((H - 275) / 25) ** 2)) * rad);
  const [l, c, h] = [(L2 - L1) / SL, (C2 - C1) / SC, dH / SH];
  return Math.sqrt(l * l + c * c + h * h + RT * c * h);
}

/* ---- What an eye missing one kind of cone sees: the two common ones, which fold red and green together.
   Machado, Oliveira and Fernandes's model (2009) at full severity, its matrix applied to linear sRGB (not
   Brettel's two half-planes); the colour that comes out is then measured like any other. ---- */
const MACHADO = {
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
};
export const DICHROMATS = Object.keys(MACHADO);
/** A colour as a deuteranope or a protanope sees it, in 0..255. */
export function seen(eye, c) {
  const v = c.slice(0, 3).map(toLin);
  return MACHADO[eye].map((m) => toGam(Math.min(1, Math.max(0, m[0] * v[0] + m[1] * v[1] + m[2] * v[2]))));
}

/* ---- OKLCH (Ottosson's OKLab) ---- */
const toLin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function oklch(c) {
  const [r, g, b] = c.map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: Math.atan2(B, A) };
}

function linearOf({ l: L, c: C, h }) {
  const A = C * Math.cos(h), B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (v) => v.every((x) => x >= -1e-4 && x <= 1 + 1e-4);

/** OKLCH back to sRGB. A colour outside the gamut keeps its lightness and hue and gives up chroma. */
export function srgb(o) {
  let v = linearOf(o);
  if (!inGamut(v)) {
    let lo = 0, hi = o.c;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(linearOf({ ...o, c: mid }))) lo = mid; else hi = mid;
    }
    v = linearOf({ ...o, c: lo });
  }
  return v.map((x) => Math.round(Math.min(255, Math.max(0, toGam(Math.min(1, Math.max(0, x)))))));
}

/** OKLCH as a browser draws a mix of two colours: a channel past the screen's end is held at its end (clipped). */
export const drawn = (o) => linearOf(o).map((x) => Math.round(Math.min(255, Math.max(0, toGam(Math.min(1, Math.max(0, x)))))));

/** The colour at another lightness: same hue, chroma kept or capped. */
export const atL = (c, l, maxC = Infinity) => {
  const o = oklch(c);
  return srgb({ l, c: Math.min(o.c, maxC), h: o.h });
};

/** The lightness nearest `from` (toward 0 or 1, by `dir`) at which `pass(colour)` holds, to 1/4096.
 *  `pass` must be monotonic along that direction: false, then true for good. */
export function solveL(c, pass, dir, maxC = Infinity) {
  const start = oklch(c).l;
  if (pass(atL(c, start, maxC))) return atL(c, start, maxC);
  let bad = start, good = dir > 0 ? 1 : 0;
  if (!pass(atL(c, good, maxC))) throw new Error("solveL: no lightness passes for " + hex(c));
  for (let i = 0; i < 12; i++) {
    const mid = (bad + good) / 2;
    if (pass(atL(c, mid, maxC))) good = mid; else bad = mid;
  }
  return atL(c, good, maxC);
}
