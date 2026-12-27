#!/usr/bin/env node
/* check.mjs: the rules the files are held to, read from the files. No dependency, no network.
 *
 *   node scripts/check.mjs      exit 1 on any failure
 *
 * What it cannot see (a control's box, a field's size as drawn, a refusal by the policy) the
 * specimen measures in the browser: specimen/audit.js. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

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
for (const [name, css] of [["src/ambient.css", ambient], ["specimen/specimen.css", spec]]) {
  ok(name + " names no colour: every one is a token", !/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(/i.test(css), (css.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) || []).slice(0, 4).join(" "));
  ok(name + " uses dvh, never vh", !/[\d.]v[hw]\b/.test(css));
  /* 0.7.93: 100dvh can be a toolbar taller than the glass, so only scale.css knows the window's units and a part reads its two tokens */
  ok(name + " takes the window's height from --amb-h, never 100dvh, 100svh or 100lvh", !/\b100[dsl]vh\b/.test(css));
  ok(name + " never scrolls sideways, but inside a sliding segment (0.7.32) or a wide table's frame (0.7.38)", !/overflow-x:\s*(auto|scroll)/.test(css.replace(/\.amb-segment--slide \{[^}]*\}/, "").replace(/\.amb-wide \{[^}]*\}/, "")));
  ok(name + " never writes a media query as a not round a feature Safari does not know (the whole query is then false there: 0.7.74)", !/@media[^{]*\bnot\s*\([^{]*prefers-reduced-transparency/.test(css));
  ok(name + " puts no blur filter on a layer (glass is backdrop-filter)", !/(?<!backdrop-)filter:\s*blur/.test(css));
  ok(name + " draws no scrollbar back", !/scrollbar-(width|color|gutter)|::-webkit-scrollbar/.test(css));
  /* 0.7.34: a mark's letter is sized on its shape's 24 grid, not in screen px, so it is left out here and measured as drawn, below */
  /* 0.7.63: an element thumb's word and figure, the floor's one exception (the owner's word of 20 Dec 2026, "tiny superscript and subscript"),
     are left out here and held to their own sizes below: 9px in the 56px thumb, 12px in the 72px one */
  const ELEMENT_WORDS = /\.amb-thumb--element > \.amb-thumb__corner, \.amb-thumb--element > \.amb-thumb__foot \{[^}]*\}/;
  const sizes = [...css.replace(/\.amb-thumb__letter[^{]*\{[^}]*\}/g, "").replace(ELEMENT_WORDS, "").matchAll(/font-size:\s*([\d.]+)(px|rem)/g)].map((m) => +m[1] * (m[2] === "rem" ? 16 : 1));
  if (name === "src/ambient.css") {
    const small = +(((css.match(ELEMENT_WORDS) || [""])[0].match(/font-size:\s*([\d.]+)px/) || [])[1] || 0);
    const large = +((css.match(/\.amb-thumb--element\.amb-thumb--lg > \.amb-thumb__corner, \.amb-thumb--element\.amb-thumb--lg > \.amb-thumb__foot \{[^}]*font-size:\s*([\d.]+)px/) || [])[1] || 0);
    ok("an element thumb's word and figure, the floor's one exception, are 9px in the 56px thumb and 12px in the 72px one", small === 9 && large === 12, small + " and " + large);
  }
  ok(name + " sets no text under 12px", sizes.every((s) => s >= 12), sizes.filter((s) => s < 12).join(" "));
  ok(name + " moves only transform and opacity (and colour on a press)", [...css.matchAll(/transition:\s*([^;]+);/g)].every((m) =>
    m[1].split(",").every((t) => /^\s*(transform|opacity|visibility|overlay|display|color|background-color|border-color|--amb-[\w-]+)\b/.test(t))),
    [...css.matchAll(/transition:\s*([^;]+);/g)].map((m) => m[1]).filter((t) => /\b(width|height|top|left|margin|padding|all)\b/.test(t)).join(" | "));
  ok(name + " takes every duration from the two tiers", !/(transition|animation)[^;]*\b\d+m?s\b/.test(css.replace(/visibility 0s/g, "")));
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
{
  /* 0.7.93: the height of the glass. The first :root is the iPhone's; every other browser is told again, and one that knows neither unit keeps 100% */
  const css = strip(tokens).replace(/\s+/g, " "), at = (s) => css.indexOf(s);
  const first = at("--amb-h: 100dvh; --amb-under: 0px;"), rest = at("@supports not (-webkit-touch-callout: none) { :root { --amb-h: 100svh; --amb-under: calc(100dvh - 100svh); } }"), old = at("@supports not (height: 100svh) { :root { --amb-h: 100%; --amb-under: 0px; } }");
  ok("tokens.css gives the height a person sees: 100dvh on an iPhone, 100svh everywhere else with what lies under it, 100% where neither unit is known, in that order",
    first > 0 && rest > first && old > rest && (css.match(/--amb-h:/g) || []).length === 3 && (css.match(/--amb-under:/g) || []).length === 3, [first, rest, old].join(", "));
  /* a keyboard that covers a page shrinks the visual viewport alone: a script that sized a part by it would undo the two tokens */
  const follows = readdirSync(resolve(ROOT, "src")).filter((f) => /visualViewport|--amb-(?:h|under)\b.*setProperty|setProperty\([^)]*--amb-(?:h|under)\b/.test(read("src", f)));
  ok("nothing in src reads the visual viewport or sets --amb-h by script: a keyboard moves neither the height nor what stands on it", !follows.length, follows.join(", "));
  ok("a sheet stands on --amb-under at both widths, since it is fixed to the window's foot", /\.amb-sheet \{ position: fixed; inset: auto 0 var\(--amb-under\) 0;/.test(ambient.replace(/\s+/g, " ")) && /\.amb-sheet \{ --amb-sheet-end: var\(--amb-space-5\); inset: 0 0 var\(--amb-under\) 0;/.test(ambient));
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
  /* 0.7.93: an app that is a folder of a repository, and not a repository of its own: each page says which folder of which */
  const lodged = apps.filter((a) => a.at).flatMap((a) => { const [repo, ...folder] = a.at.split("/"); return ["artifact/README.md", "README.md", "docs/CONTRACT.md"].filter((f) => !told[f].split("\n").some((l) => l.includes("`" + a.name + "`") && l.includes("`" + repo + "`") && l.includes("`" + folder.join("/") + "`"))).map((f) => `${f}: ${a.name}`); });
  ok("the guide, the README and the contract say where an app stands that is a folder of a repository", !lodged.length, lodged.join(", "));
  /* the script: its head lists what it answers to; what it writes itself is not a page's to write */
  const js = read("src", "ambient.js"), own = new Set([...js.matchAll(/setAttribute\(\s*"(data-amb-[\w-]+)"/g)].map((m) => m[1]));
  const answers = [...new Set(js.slice(0, js.indexOf("*/")).match(/data-amb-[a-z]+(?:-[a-z]+)*/g))].filter((a) => !own.has(a));
  const types = read("artifact", "index.d.ts"), script = told["artifact/README.md"].slice(told["artifact/README.md"].indexOf("## 11."));
  const unsaid = answers.filter((a) => !script.includes(a)), untyped = answers.filter((a) => !types.includes('"' + a + '"'));
  ok("the guide's section 11 says every attribute ambient.js answers to", answers.length >= 20 && !unsaid.length, unsaid.join(" ") || answers.length + " read");
  ok("artifact/index.d.ts types every attribute ambient.js answers to", !untyped.length, untyped.join(" "));
  const events = [...new Set([...js.matchAll(/CustomEvent\("(amb:\w+)"/g)].map((m) => m[1]))], quiet = events.filter((e) => !script.includes(e) || !types.includes('"' + e + '"'));
  ok("the guide's section 11 and index.d.ts name every event ambient.js fires", events.length >= 5 && !quiet.length, quiet.join(" ") || events.length + " read");
}

console.log(failed ? `  FAIL  ${failed} of ${failed + passed} checks` : `  ok    ${passed} checks on ${files.length} files`);
process.exit(failed ? 1 : 0);
