#!/usr/bin/env node
/* check.mjs: the rules the files are held to, read from the files. No dependency, no network.
 *
 *   node scripts/check.mjs      exit 1 on any failure
 *
 * What it cannot see (a control's box, a field's size as drawn, a refusal by the policy) the
 * specimen measures in the browser: specimen/audit.js. */
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (...p) => readFileSync(resolve(ROOT, ...p), "utf8").replace(/\r\n/g, "\n");
const rel = (f) => relative(ROOT, f).replace(/\\/g, "/");
let failed = 0, passed = 0;
function ok(what, pass, detail = "") {
  if (pass) passed++; else { failed++; console.log("  FAIL  " + what + (detail ? ": " + detail : "")); }
}
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (n === ".git" || n === "node_modules") continue;
    const f = resolve(dir, n);
    if (statSync(f).isDirectory()) walk(f, out); else out.push(f);
  }
  return out;
}
const TEXT = [".css", ".js", ".mjs", ".html", ".md", ".json", ".svg"];
const files = walk(ROOT).filter((f) => TEXT.includes(extname(f)));
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, " ");

/* ---- 1. the stylesheets ---- */
const ambient = strip(read("src", "ambient.css")), tokens = read("src", "tokens.css"), spec = strip(read("specimen", "specimen.css"));
{
  /* a mark's letter, as drawn: its size on the 24 grid times the shape's px over 24, in the smallest thumb the builder lets it stand in */
  const num = (re) => +((ambient.match(re) || [])[1] || 0);
  const one = num(/\.amb-thumb__letter \{[^}]*font-size:\s*([\d.]+)px/), two = num(/\.amb-thumb__letter--2 \{[^}]*font-size:\s*([\d.]+)px/), three = num(/\.amb-thumb__letter--3 \{[^}]*font-size:\s*([\d.]+)px/);
  const md = num(/\.amb-thumb--md > \.amb-thumb__shape \{[^}]*width:\s*([\d.]+)px/), base = num(/\.amb-thumb__shape \{[^}]*width:\s*([\d.]+)px/);
  const drawn = [["one letter at 44px", one * md / 24], ["two at 44px", two * md / 24], ["three at 56px", three * base / 24]].map(([n, v]) => [n, +v.toFixed(2)]);
  ok("a mark's letter is never drawn under 12px in the smallest thumb that may hold it", drawn.every(([, v]) => v >= 12), drawn.map((d) => d.join(" ")).join(", "));
}
/* 27 Dec 2026: a colour is any way CSS has of writing one, a name included. A word that only holds a name (white-space, tan()) is none, and forced colours keep the system's own */
const NAMED = "aliceblue antiquewhite aqua(marine)? azure beige bisque black blanchedalmond blue(violet)? brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan dark(?!en\\b)[a-z]+ deeppink deepskyblue dimgr[ae]y dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold(enrod)? gr[ae]y green(yellow)? honeydew hotpink indianred indigo ivory khaki lavender(blush)? lawngreen lemonchiffon light(blue|coral|cyan|goldenrodyellow|gr[ae]y|green|pink|salmon|seagreen|skyblue|slategr[ae]y|steelblue|yellow) lime(green)? linen magenta maroon medium[a-z]+ midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive(drab)? orange(red)? orchid pale[a-z]+ papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategr[ae]y snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white(smoke)? yellow(green)?".replaceAll(" ", "|");
const COLOUR = new RegExp(`#[0-9a-f]{3,8}\\b|(?<![\\w-])(?:(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|device-cmyk)\\(|(?:${NAMED})(?![\\w(-]))`, "gi");
/* the least a font-size is drawn at, in px, or NaN where the value gives no floor. A type token is held to 12px below; the last is a diagram's word, in the units of a drawing 320 wide */
const args = (v) => { const out = [""]; let deep = 0; for (const c of v) { deep += (c === "(") - (c === ")"); if (c === "," && !deep) out.push(""); else out[out.length - 1] += c; } return out; };
const least = (v) => {
  v = v.trim().toLowerCase();
  if (v === "inherit" || /^var\(--amb-text-[\w-]+\)$/.test(v)) return 12;
  const px = /^([\d.]+)(px|rem)$/.exec(v), of = /^(clamp|max)\((.*)\)$/.exec(v), drawn = /^calc\(([\d.]+)px \* tan\(atan2\(320px, var\(--amb-cq, 100cqi\)\)\)\)$/.exec(v);
  return px ? +px[1] * (px[2] === "rem" ? 16 : 1) : of ? Math.max(...args(of[2]).slice(0, of[1] === "clamp" ? 1 : 9).map((x) => least(x) || 0)) : drawn ? +drawn[1] : NaN;
};
/* 0.8.0: the other hand-written sheet, whose sizes the build copies into tokens.css: a colour there would be one nobody measured. A payment code's
   field and a plain code's ink are the same in every mood, and stand in the palette as well */
const scale = strip(read("src", "scale.css")).replace(/--amb-qr-(?:field|ink):[^;]*;/g, "");
ok("src/scale.css names no colour: what mixes or thins one is built from the palette, where it is measured", !scale.match(COLOUR), (scale.match(COLOUR) || []).slice(0, 4).join(" "));
const every = (css, re) => [...css.matchAll(re)].map((m) => m[1].trim()), MOVES = /^\s*(transform|opacity|visibility|overlay|display|color|background-color|border-color|--amb-[\w-]+)\b/;
for (const [name, sheet] of [["src/ambient.css", ambient], ["specimen/specimen.css", spec]]) {
  const css = sheet.replace(/([{;]\s*[\w-]+)\s+:/g, "$1:");   /* a space before the colon is still a declaration */
  const bare = css.replace(/"[^"]*"/g, '""');   /* what a sheet writes on the page is no value */
  ok(name + " names no colour: every one is a token", !bare.match(COLOUR), (bare.match(COLOUR) || []).slice(0, 4).join(" "));
  ok(name + " loads nothing: no @import, no font file, no url()", !/@import|@font-face|url\(|https?:/i.test(css));
  ok(name + " uses dvh, never vh", !/[\d.](?:[sl]?v(?:h|w|i|b|min|max))\b/i.test(css));
  /* 0.7.93: 100dvh can be a toolbar taller than the glass, so only scale.css knows the window's units and a part reads its two tokens */
  ok(name + " takes the window's height from --amb-h, never 100dvh, 100svh or 100lvh", !/\b100[dsl]v[hb]\b/i.test(css));
  ok(name + " never scrolls sideways, but inside a sliding segment (0.7.32) or a wide table's frame (0.7.38)", !/(?<![\w-])overflow(?:-x|-inline)?:\s*(?:auto|scroll|overlay)\b/i.test(css.replace(/\.amb-segment--slide \{[^}]*\}/, "").replace(/\.amb-wide \{[^}]*\}/, "")));
  ok(name + " never writes a media query as a not round a feature Safari does not know (the whole query is then false there: 0.7.74)", !/@media[^{]*\bnot\s*\([^{]*prefers-reduced-transparency/.test(css));
  ok(name + " puts no blur filter on a layer (glass is backdrop-filter)", !/(?<![\w-])(?:-webkit-)?filter:[^;{}]*\bblur\(/i.test(css));
  ok(name + " draws no scrollbar back", !/scrollbar-(width|color|gutter)|::-webkit-scrollbar/.test(css));
  /* 0.7.34: a mark's letter is sized on its shape's 24 grid, not in screen px, so it is left out here and measured as drawn, below */
  /* 0.7.63: an element thumb's word and figure, the floor's one exception (the owner's word of 20 Dec 2026, "tiny superscript and subscript"),
     are left out here and held to their own sizes below: 9px in the 56px thumb, 12px in the 72px one */
  const ELEMENT_WORDS = /\.amb-thumb--element > \.amb-thumb__corner, \.amb-thumb--element > \.amb-thumb__foot \{[^}]*\}/;
  const words = css.replace(/\.amb-thumb__letter[^{]*\{[^}]*\}/g, "").replace(ELEMENT_WORDS, "");
  const tiny = every(words, /(?<![\w-])font-size:\s*([^;}]+)/gi).filter((v) => !(least(v) >= 12)).concat(every(words, /(?<![\w-])font:\s*([^;}]+)/gi).filter((v) => v !== "inherit" && !/ var\(--amb-text-[\w-]+\)[ /]/.test(v)), every(words, /(--amb-text-[\w-]+\s*:)/gi));
  if (name === "src/ambient.css") {
    const small = +(((css.match(ELEMENT_WORDS) || [""])[0].match(/font-size:\s*([\d.]+)px/) || [])[1] || 0);
    const large = +((css.match(/\.amb-thumb--element\.amb-thumb--lg > \.amb-thumb__corner, \.amb-thumb--element\.amb-thumb--lg > \.amb-thumb__foot \{[^}]*font-size:\s*([\d.]+)px/) || [])[1] || 0);
    ok("an element thumb's word and figure, the floor's one exception, are 9px in the 56px thumb and 12px in the 72px one", small === 9 && large === 12, small + " and " + large);
  }
  ok(name + " sets no text under 12px, and no size with no floor", !tiny.length, tiny.join(" | "));
  const moves = every(css, /transition(?:-property)?:\s*([^;}]+)/gi).filter((v) => v !== "none" && !v.split(",").every((t) => MOVES.test(t)))
    .concat(every(css, /@(?:-webkit-)?keyframes[^{]+\{((?:[^{}]*\{[^{}]*\})*)/gi).flatMap((b) => every(b, /[{;]\s*([\w-]+\s*:)/g)).filter((p) => !MOVES.test(p)));
  ok(name + " moves only transform and opacity (and colour on a press)", !moves.length, moves.join(" | "));
  ok(name + " takes every duration from the two tiers", !/(transition|animation)[^;]*\b\d+m?s\b/i.test(css.replace(/visibility 0s/g, "")));
  const used = new Set([...css.matchAll(/var\((--amb-[\w-]+)/g)].map((m) => m[1]));
  const defined = new Set([...(tokens + css).matchAll(/(--amb-[\w-]+)\s*:/g)].map((m) => m[1]));
  ok(name + " reads only tokens that exist", [...used].every((u) => defined.has(u)), [...used].filter((u) => !defined.has(u)).join(" "));
}
{
  /* 0.7.38 (G1, the owner's A3 for Salt Desk): two sideways scrolls, each once and in a block of its own, so a third anywhere still fails */
  const wide = ambient.match(/\.amb-wide \{[^}]*\}/g) || [], frame = wide.filter((b) => /overflow-x/.test(b));
  ok("the two sideways scrolls are a sliding segment's own box, on one row, and a wide table's own frame, each once", /\.amb-segment--slide \{ flex-wrap: nowrap; overflow-x: auto;/.test(ambient)
    && frame.length === 1 && /overflow-x:\s*auto;/.test(frame[0]) && (ambient.match(/overflow-x:\s*(auto|scroll)/g) || []).length === 2);
  ok("a wide table's frame is bounded by max-height, never a height, and holds no overscroll-behavior, so at either end the scroll goes on to the page",
    frame.length === 1 && /max-height: calc\(/.test(frame[0]) && !wide.some((b) => /(^|[\s;])height:|overscroll-behavior/.test(b)));
}
const SIZES = [...tokens.matchAll(/^\s*--amb-text-([\w-]+):\s*([^;]+);/gm)];
ok("every type token is 12px or more", SIZES.length >= 11 && SIZES.every((m) => least(m[2]) >= 12), SIZES.filter((m) => !(least(m[2]) >= 12)).map((m) => m[1] + " " + m[2]).join(", "));
{
  /* 0.7.93: the height of the glass. The first :root is the iPhone's; every other browser is told again, and one that knows neither unit keeps 100% */
  const css = strip(tokens).replace(/\s+/g, " "), at = (s) => css.indexOf(s);
  const first = at("--amb-h: 100dvh; --amb-under: 0px;"), rest = at("@supports not (-webkit-touch-callout: none) { :root { --amb-h: 100svh; } }"), old = at("@supports not (height: 100svh) { :root { --amb-h: 100%; } }");
  ok("tokens.css gives the height a person sees: 100dvh on an iPhone, 100svh everywhere else, 100% where neither unit is known, in that order",
    first > 0 && rest > first && old > rest && (css.match(/--amb-h:/g) || []).length === 3, [first, rest, old].join(", "));
  /* a keyboard that covers a page shrinks the visual viewport alone: a script that sized a part by it would undo the token */
  const follows = readdirSync(resolve(ROOT, "src")).filter((f) => /visualViewport|--amb-h\b.*setProperty|setProperty\([^)]*--amb-h\b/.test(read("src", f)));
  ok("nothing in src reads the visual viewport or sets --amb-h by script: a keyboard moves neither the height nor what stands on it", !follows.length, follows.join(", "));
  /* 0.7.95: what Chromium can get wrong is the unit, not the box: one fixed to the window's foot ends where the glass does, so nothing is added
     to that foot. What a rule writes there is the last of bottom and inset, and of an inset's sides the one at the foot. A space inside brackets parts nothing */
  const sides = (v) => { for (let was = ""; was !== v;) { was = v; v = v.replace(/\(([^()]*)\)/g, (_, x) => "<" + x.replace(/\s+/g, "") + ">"); } return v.trim().split(/\s+/); };
  const foot = (rule) => [...rule.matchAll(/(?:^|[;\s])(bottom|inset(?:-block(?:-end)?)?)\s*:\s*([^;]+)/gi)].map(([, p, v]) => { const s = sides(v); return (/^inset$/i.test(p) && s[2]) || (/^inset-block$/i.test(p) && s[1]) || s[0]; }).pop() || "";
  const loose = [...ambient.matchAll(/([^{}]+)\{([^{}]*position\s*:\s*fixed[^{}]*)\}/gi)].filter((m) => foot(m[2]) !== "0" && m[1].trim() !== ".amb-toast[popover]").map((m) => m[1].trim() + " at " + foot(m[2]));
  const sheets = [...ambient.matchAll(/(?:^|[{}\s])\.amb-sheet \{([^{}]*)\}/g)].map((m) => foot(m[1])).filter(Boolean);
  ok("what is fixed to the window stands at its foot, with nothing added (but the toast, which comes from the top), and a sheet at both widths", !loose.length && sheets.join() === "0,0", loose.concat("sheets " + sheets.join()).join(", "));
  ok("no part reads --amb-under, which is nothing and goes with the last app that reads it", !/--amb-under/.test(ambient) && (css.match(/--amb-under:/g) || []).length === 1);
}
ok("tokens.css carries the no-scrollbar rule once, in the words Money QR's suite looks for",
  tokens.includes("* { scrollbar-width: none !important; }") && tokens.includes("::-webkit-scrollbar { display: none !important;")
  && (tokens.match(/scrollbar-width/g) || []).length === 1 && (tokens.match(/::-webkit-scrollbar/g) || []).length === 1);
ok("tokens.css sets both durations to nothing under reduced motion",
  /@media \(prefers-reduced-motion: reduce\) \{\s*:root \{ --amb-dur: 0ms; --amb-dur-fast: 0ms; \}/.test(tokens));
ok("tokens.css names no other origin and ships no font", !/https?:|@import|@font-face|url\(/.test(tokens));
ok("the tap, the thumb and the field floor are the settled numbers", /--amb-tap: 44px;/.test(tokens) && /--amb-thumb: 56px;/.test(tokens) && /--amb-text-field: max\(1rem, 16px\);/.test(tokens));
const darkGrounds = [...tokens.matchAll(/--amb-d-(?:base|surface|raised|well): #([0-9a-f]{6})/g)];
ok("dark is a twilight, never black: all 16 dark grounds are lighter than #1c1c1c", darkGrounds.length === 16
  && darkGrounds.every((m) => [0, 2, 4].reduce((s, i) => s + parseInt(m[1].slice(i, i + 2), 16), 0) > 84));
ok("a mode is two inherited switches, so the nearest data-theme wins however they nest",
  tokens.includes(':root, [data-theme="light"] { --amb-on-light: initial; --amb-on-dark: ; }') && tokens.includes('[data-theme="dark"] { --amb-on-light: ; --amb-on-dark: initial; }')
  && tokens.includes(":root,\n[data-theme],\n[data-mood],\n[data-amb-hour] {\n  --amb-base: var(--amb-on-light, var(--amb-l-base)) var(--amb-on-dark, var(--amb-d-base));")
  && !tokens.includes('] [data-mood'));

/* ---- 2. the page: nothing the policy would refuse ---- */
const html = readdirSync(resolve(ROOT, "specimen")).filter((f) => f.endsWith(".html")).sort().map((f) => read("specimen", f)).join("\n");
ok("the specimen has no inline style", !/<style\b/i.test(html) && !/\sstyle\s*=/i.test(html));
ok("the specimen has no inline script", [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].every((m) => /\bsrc=/.test(m[1]) && !m[2].trim()));
ok("the specimen has no inline handler", !/\son[a-z]+\s*=/i.test(html));
ok("the specimen loads nothing from another origin", !/(?:src|href|action)\s*=\s*["'](?:https?:)?\/\//i.test(html) && !/url\(\s*["']?https?:/i.test(html));
ok("the specimen's code canvases carry no radius and nothing is laid over the code", !/codeframe__field[^{]*\{[^}]*overflow:\s*hidden/.test(ambient)
  && /\.amb-codeframe__field > canvas[^{]*\{[^}]*border-radius: 0/.test(ambient));
ok("every dialog, field and switch on the specimen has a name", [...html.matchAll(/<(dialog|input)\b[^>]*>/g)].every((m) =>
  /aria-label(ledby)?=/.test(m[0]) || /class="amb-(input|vh|rating__input|slider__input)/.test(m[0])), "a dialog or switch without aria-label");
for (const js of ["src/ambient.js", "src/hour.js", "specimen/specimen.js", "specimen/audit.js"]) {
  const s = read(...js.split("/"));
  ok(js + " writes no markup, no style attribute and runs no string as code", !/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|setAttribute\(\s*["']style|\.style\./.test(s));
  ok(js + " waits on no animation or transition ending", !/animationend|transitionend/.test(s));
}

{
  /* rule 14: the hour sets two attributes on <html> (and a theme-color meta's content) and nothing else */
  const h = read("src", "hour.js"), sets = [...h.matchAll(/(\w+)\.(setAttribute|removeAttribute)\(\s*"([^"]+)"/g)].map((m) => m[1] + " " + m[3]);
  ok("src/hour.js sets data-amb-now and data-amb-turn on <html>, a theme-color's content, and nothing else", sets.length > 0
    && sets.every((x) => ["root data-amb-now", "root data-amb-turn", "meta content"].includes(x)) && !/\b(style|classList|className|innerText|textContent)\b/.test(h), sets.join(", "));
}
/* ---- 3. the words ---- */
const DASH = /[\u2013\u2014]/, US = /\b(colors?|centers?|centered|behaviors?|gr[a]y|favorites?|organi[z]e[ds]?|customi[z]e[ds]?|recogni[z]e[ds]?|cancel[e]d|label[e]d|analy[z]e[ds]?|catalog|equali[z]ers?|license[ds]?\b(?= the))\b/i;
for (const f of files) {
  const s = readFileSync(f, "utf8");
  ok(rel(f) + " has no em or en dash", !DASH.test(s));
  ok(rel(f) + " has no control byte", !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s));
}
/* British spelling, in the words a person reads: the page's text, and prose outside code */
const prose = {
  "specimen/index.html": html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " "),
  ...Object.fromEntries(files.filter((f) => extname(f) === ".md").map((f) => [rel(f), readFileSync(f, "utf8").replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ")])),
  "docs/component-map.json": JSON.parse(read("docs", "component-map.json")).map((x) => x.why).join(" "),
};
for (const [name, s] of Object.entries(prose)) ok(name + " is in British English", !US.test(s), (US.exec(s) || [""])[0]);

/* ---- 4. the map ---- */
const map = JSON.parse(read("docs", "component-map.json"));
ok("the map has all 100 items, once each, in order", map.length === 100 && map.every((x, i) => x.id === i + 1));
ok("every item is kept, merged or dropped, with a reason", map.every((x) => ["kept", "merged", "dropped"].includes(x.decision) && x.why.length > 20));
ok("every kept or merged item names what it is now, and no dropped one does", map.every((x) => (x.decision === "dropped") === !x.now));
const classes = new Set([...read("src", "ambient.css").matchAll(/\.(amb-[\w-]+)/g)].map((m) => m[1]));
const named = map.flatMap((x) => [...x.now.matchAll(/\.(amb-[\w-]+)/g)].map((m) => [x.id, m[1]]));
ok("every class the map names is in ambient.css", named.every(([, c]) => classes.has(c)), named.filter(([, c]) => !classes.has(c)).map(([i, c]) => i + " ." + c).join(" "));
const tokenNames = new Set([...tokens.matchAll(/(--amb-[\w-]+)\s*:/g)].map((m) => m[1]));
const namedTokens = map.flatMap((x) => [...x.now.matchAll(/(--amb-[\w-]+)/g)].map((m) => [x.id, m[1]]));
ok("every token the map names is in tokens.css", namedTokens.every(([, t]) => tokenNames.has(t)), namedTokens.filter(([, t]) => !tokenNames.has(t)).map(([i, t]) => i + " " + t).join(" "));
const usedOnPage = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => c.startsWith("amb-")));
/* and the other way: a class no page shows is one no look guards and no session finds. The shares are told in words (the Slide page); a spare cell is not drawn */
const TOLD_IN_WORDS = ["amb-col-30", "amb-col-40", "amb-col-60", "amb-table__spare", "amb-thumb--bare"], shownIn = read("artifact", "components.mjs") + read("artifact", "README.md") + read("src", "ambient.js");
const unshown = [...classes].filter((c) => !usedOnPage.has(c) && !TOLD_IN_WORDS.includes(c) && !new RegExp("(?<![\\w-])" + c + "(?![\\w-])").test(shownIn));
ok("every class of ambient.css is shown on the specimen, or named by the guide or the script", !unshown.length, unshown.join(" "));
ok("every class the specimen uses is in ambient.css", [...usedOnPage].every((c) => classes.has(c)), [...usedOnPage].filter((c) => !classes.has(c)).join(" "));

/* ---- 5. the owner's name, by Money QR's own rule, where its master is beside this repo ---- */
const master = resolve(ROOT, "..", "qr-command", "data", "accounts.json");
if (existsSync(master)) {
  const doc = JSON.parse(readFileSync(master, "utf8"));
  const squash = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const stems = [doc.payee, ...(doc.owners || []).flatMap((o) => [o && o.name, o && o.legal])].map((v) => squash(v).slice(0, 12)).filter((s) => s.length === 12);
  const hits = files.filter((f) => stems.some((st) => squash(readFileSync(f, "utf8")).includes(st))).map(rel);
  ok("no file here carries the owner's name (" + stems.length + " stems from Money QR's master)", stems.length > 0 && hits.length === 0, hits.join(" "));
} else console.log("  note  Money QR's master is not beside this repo, so the owner's-name sweep did not run");

/* ---- 6. the guide and the papers beside it say what is so. Each line here is a way they went stale before (27 Dec 2026): an app that had
   moved and was not named, a path on a computer that was lost, a count nobody raised, an attribute the script gained and no page said ---- */
{
  const TOLD = ["artifact/README.md", "artifact/components.mjs", "README.md", "docs/CONTRACT.md", "CLAUDE.md", "MEMORY.md", "docs/component-map.json", "scripts/build-specimen.mjs", "scripts/propagate.mjs", "specimen/index.html"];
  const told = Object.fromEntries(TOLD.map((f) => [f, read(...f.split("/"))]));
  const paths = TOLD.filter((f) => /\bC:[\\/]|\bCode\\|\bPersonal\\/.test(told[f]));
  ok("no page names a path on a computer: a repository is named by its name", !paths.length, paths.join(" "));
  const counts = TOLD.flatMap((f) => (told[f].match(/\b\d+ (glyphs|faults)\b|^Version \d[\d.]*/gm) || []).map((m) => f + ": " + m));
  ok("no page types a count or a version that a release moves", !counts.length, counts.join(", "));
  /* the apps: propagate.mjs is where one is added, and the guide, the README and the contract name each, with what builds it */
  const apps = [...told["scripts/propagate.mjs"].matchAll(/\{ name: "([\w-]+)", tool: "([^"]+)", build: (\[\[.*\]\])(?:, at: "([^"]+)")? \}/g)].map((m) => ({ name: m[1], tool: m[2], build: JSON.parse(m[3]), at: m[4] }));
  const lines = (told["scripts/propagate.mjs"].match(/^ {2}\{ name: "/gm) || []).length;
  ok("every line of CONSUMERS in propagate.mjs is one this check can read", apps.length === lines, `${apps.length} of ${lines}`);
  const missing = ["artifact/README.md", "README.md", "docs/CONTRACT.md"].flatMap((f) => apps.filter((a) => !told[f].split("\n").some((l) => l.includes("`" + a.name + "`") && l.includes(a.tool))).map((a) => `${f} has no line with ${a.name} and ${a.tool}`));
  ok("the guide, the README and the contract name every app that carries Ambient, and its pull tool", apps.length >= 3 && !missing.length, missing.join(", ") || apps.length + " apps read");
  const steps = apps.flatMap((a) => a.build.map((s) => s.join(" ")).filter((s) => !(told["docs/CONTRACT.md"].split("\n").find((l) => l.startsWith("| ") && l.includes("`" + a.name + "`")) || "").includes("`" + s + "`")).map((s) => a.name + ": " + s));
  ok("the contract's table gives each app's build as propagate.mjs runs it", !steps.length, steps.join(", "));
  /* 0.7.93: propagate.mjs looks an app's icons up by its name: an app with no line there would stop it half way, the apps before it already pulled */
  const drawn = Object.fromEntries([...(/^const ICONS = \{(.*)\};$/m.exec(told["scripts/propagate.mjs"]) || ["", ""])[1].matchAll(/"([\w-]+)": \["[\w./-]+"((?:, "[\w-]+")+)\]/g)].map((m) => [m[1], m[2].match(/[\w-]+/g)]));
  const iconless = apps.filter((a) => !(drawn[a.name] || ["none"]).every((i) => existsSync(resolve(ROOT, "icons", i + ".svg")))).map((a) => a.name);
  ok("propagate.mjs names the icons of every app it pulls into, each one drawn here", !iconless.length, iconless.join(", "));
  /* 0.7.93: an app that is a folder of a repository, and not a repository of its own: each page says which folder of which */
  const lodged = apps.filter((a) => a.at).flatMap((a) => { const [repo, ...folder] = a.at.split("/"); return ["artifact/README.md", "README.md", "docs/CONTRACT.md"].filter((f) => !told[f].split("\n").some((l) => l.includes("`" + a.name + "`") && l.includes("`" + repo + "`") && l.includes("`" + folder.join("/") + "`"))).map((f) => `${f}: ${a.name}`); });
  ok("the guide, the README and the contract say where an app stands that is a folder of a repository", !lodged.length, lodged.join(", "));
  /* the script: its head lists what it answers to; what it writes itself is not a page's to write */
  const js = read("src", "ambient.js"), code = strip(js), two = (re) => [...code.matchAll(re)].flatMap((m) => [m[1], m[2]]).filter(Boolean);
  const own = new Set(two(/(?:set|toggle)Attribute\((?:\w+ \? )?\s*"(data-[\w-]+)"(?: : "(data-[\w-]+)")?/g));
  /* its head comment and its code both: a name the head left out was a name no page was asked for (27 Dec 2026: five) */
  const answers = [...new Set([...js.slice(0, js.indexOf("*/")).match(/data-amb-[a-z]+(?:-[a-z]+)*/g),
    ...two(/(?:get|has)Attribute\((?:\w+ \? )?"(data-[\w-]+)"(?: : "(data-[\w-]+)")?/g), ...two(/\[(data-[\w-]+)[\]=~]/g)])].filter((a) => !own.has(a));
  const types = read("artifact", "index.d.ts"), script = told["artifact/README.md"].slice(told["artifact/README.md"].indexOf("## 11."));
  const unsaid = answers.filter((a) => !script.includes(a)), untyped = answers.filter((a) => !types.includes('"' + a + '"'));
  ok("the guide's section 11 says every attribute ambient.js answers to", answers.length >= 20 && !unsaid.length, unsaid.join(" ") || answers.length + " read");
  ok("artifact/index.d.ts types every attribute ambient.js answers to", !untyped.length, untyped.join(" "));
  const events = [...new Set([...js.matchAll(/CustomEvent\("(amb:\w+)"/g)].map((m) => m[1]))], quiet = events.filter((e) => !script.includes(e) || !types.includes('"' + e + '"'));
  ok("the guide's section 11 and index.d.ts name every event ambient.js fires", events.length >= 5 && !quiet.length, quiet.join(" ") || events.length + " read");
}

/* ---- 7. the pull tool, run as an app runs it, in three small repositories of its own: it says when the design system's main has moved on, whatever that checkout is on
   (a cloud session's is never on main), and says nothing where no carried file changed or where the app is the newer of the two (27 Dec 2026) ---- */
{
  /* run from a git hook, git names the real repository in these, and the small ones' commits would land in it */
  for (const k of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE"]) delete process.env[k];
  const T = mkdtempSync(resolve(tmpdir(), "amb-pull-")), far = resolve(T, "far"), ds = resolve(T, "ambient-ds"), app = resolve(T, "app");
  const git = (at, ...a) => execFileSync("git", ["-C", at, "-c", "user.name=x", "-c", "user.email=x@x.invalid", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  const put = (f, t) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, t, "utf8"); };
  const land = (f, t) => { put(resolve(far, f), t); git(far, "add", "-A"); git(far, "commit", "-q", "-m", f); };
  const tool = (...a) => { const r = spawnSync(process.execPath, [resolve(app, "tools", "designsync.mjs"), ...a], { encoding: "utf8", env: { ...process.env, AMBIENT_DS: ds } }); return r.status + " " + r.stdout.trim().split("\n")[0]; };
  try {
    mkdirSync(far); git(far, "init", "-q", "-b", "main");
    for (const [n, t] of [["tokens.css", "/* Ambient tokens 1.0.0 */"], ["ambient.css", "a{}"], ["ambient.js", "1"], ["icons.svg", "<svg/>"], ["hour.js", "2"]]) land("src/" + n, t + "\n");
    git(T, "clone", "-q", far, ds);
    mkdirSync(resolve(app, "tools"), { recursive: true }); copyFileSync(resolve(ROOT, "consumer", "designsync.mjs"), resolve(app, "tools", "designsync.mjs"));
    const { BEGIN, END } = await import(pathToFileURL(resolve(ROOT, "consumer", "designsync.mjs")).href);
    put(resolve(app, "src", "app", "app.css"), BEGIN + "\n" + END + "\n");
    const said = { pulled: tool("--pull") };
    land("tools.txt", "a tool\n"); git(ds, "fetch", "-q", "origin"); git(ds, "checkout", "-q", "-b", "claude/session"); said.tools = tool("--check");
    land("src/ambient.css", "b{}\n"); git(ds, "fetch", "-q", "origin"); said.branch = tool("--check");
    git(ds, "checkout", "-q", "--detach", "origin/main"); said.detached = tool("--check");
    git(ds, "checkout", "-q", "main"); git(ds, "merge", "-q", "--ff-only", "origin/main"); put(resolve(ds, "note.txt"), "x"); said.dirty = tool("--check"); rmSync(resolve(ds, "note.txt"));
    said.again = tool("--pull");
    /* the app pulled from a main this checkout has not heard of: asked for once, and with no network nothing is said */
    const old = git(ds, "rev-parse", "origin/main~2"), back = () => git(ds, "update-ref", "refs/remotes/origin/main", old);
    git(ds, "checkout", "-q", "claude/session"); back(); said.newer = tool("--check");
    land("src/ambient.css", "c{}\n"); back(); said.heard = tool("--check");
    back(); git(ds, "remote", "set-url", "origin", resolve(T, "nowhere")); said.offline = tool("--check");
    const quiet = ["pulled", "tools", "again", "newer", "offline"], loud = ["branch", "detached", "dirty", "heard"];
    ok("an app's pull tool says its design system has moved on, on a session's branch, on none and with work half done, and is quiet over a change of tools and where the app is the newer",
      quiet.every((k) => said[k].startsWith("0 ")) && loud.every((k) => said[k].startsWith("1 ") && said[k].includes("has moved on")), Object.entries(said).map(([k, v]) => k + ": " + v.slice(0, 90)).join(" | "));
  } finally { rmSync(T, { recursive: true, force: true }); }
}

console.log(failed ? `  FAIL  ${failed} of ${failed + passed} checks` : `  ok    ${passed} checks on ${files.length} files`);
process.exit(failed ? 1 : 0);
