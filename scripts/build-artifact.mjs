#!/usr/bin/env node
/* build-artifact.mjs: the Design System artifact on Claude, built from this repo.
 *
 *   node scripts/build-artifact.mjs <out-dir> [--local]
 *   node scripts/build-artifact.mjs --check
 *
 * Writes <out-dir>/project/...: the README, tokens.json, the bundle (tokens.css and ambient.css as
 * bundle.css, ambient.js as bundle.js, icons.svg, hour.js), and for every part and screen a README and a
 * live preview. Nothing is retyped: the markup is the specimen's (PARTS and FRAMES in
 * build-specimen.mjs), the values are tokens.css's, the words are artifact/. Publishing is done
 * with the Artifact tool, from a session (CLAUDE.md, "The artifact on Claude"): this only builds.
 *
 * --local also writes <out-dir>/local/<Name>.html, each preview with the bundle linked, to look
 * at before publishing. On Claude the page loads the bundle into every preview itself, so a
 * published preview links nothing.
 *
 * --check builds into a temporary folder and removes it, pass or fail: `npm run check` runs it, so a
 * fault the build refuses (a specimen hook in a part's page, a copyable block the builder refuses)
 * fails the check, not the next republish. */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PARTS, FRAMES, SHEETS, SPRITE, VERSION, CONTRAST, DOCS, KIND_MARKS } from "./build-specimen.mjs";
import { COMPONENTS, SCREENS, DOCUMENTS, DOC_SKELETON, DASH_SKELETON, DECK_SKELETON, PAPER_SKELETON, WORK_SKELETON, PLACE_SKELETON } from "../artifact/components.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2), LOCAL = args.includes("--local"), CHECK = args.includes("--check");
const OUT = CHECK ? mkdtempSync(resolve(tmpdir(), "amb-artifact-")) : args.find((a) => !a.startsWith("--"));
if (!OUT) { console.log("usage: node scripts/build-artifact.mjs <out-dir> [--local], or --check"); process.exit(2); }
const tidy = () => { if (CHECK) rmSync(OUT, { recursive: true, force: true }); };
const read = (...p) => readFileSync(resolve(ROOT, ...p), "utf8").replace(/\r\n/g, "\n");
const fail = (m) => { tidy(); console.log("  FAIL  artifact: " + m); process.exit(1); };
const files = {};
const put = (path, text) => { files[path] = text.endsWith("\n") ? text : text + "\n"; };

const TOKENS = read("src", "tokens.css"), CSS = read("src", "ambient.css"), JS = read("src", "ambient.js"), HOUR = read("src", "hour.js");
const MOODS = Object.keys(CONTRAST.moods);
const USE = { lagoon: "Savings, deposits and current accounts. Money QR: DuitNow QR.", flare: "Cards and spending. Money QR: JomPAY.", dusk: "Loans and commitments. Money QR: DuitNow Transfer.", slate: "The system at rest: locked, frozen, suspended, sign-in, admin." };

/* ---- markup: the specimen's, with what belongs only to the specimen taken out ---- */
const strip = (h) => h.replace(/ data-spec-reveal="[^"]*"/g, "").replace(/ data-masked="[^"]*"/g, "").replace(/ data-full="[^"]*"/g, "")
  .replace(/class="spec-row"/g, 'class="amb-cluster"').replace(/ spec-pad"/g, '"')
  /* the specimen's page has headings of its own, so its screens title with an h3; a page of one screen titles with its h1 */
  .replace(/<h([34]) class="amb-hero__title">([\s\S]*?)<\/h\1>/g, '<h1 class="amb-hero__title">$2</h1>').replace(/<h4 class="(amb-section[^"]*)">([\s\S]*?)<\/h4>/g, '<h2 class="$1">$2</h2>');
/* as a model should copy it: no demonstration hooks, and an empty canvas the app draws on */
const clean = (h) => strip(h).replace(/ data-spec-toast="[^"]*"/g, "").replace(/<canvas class="spec-code" role="img" aria-label="[^"]*">/g, '<canvas role="img" aria-label="Payment code">');
/* as the preview runs it: a button that shows a toast still does, and a code is a specimen pattern */
const live = (h) => strip(h).replace(/data-spec-toast=/g, "data-demo-toast=").replace(/<canvas class="spec-code"/g, "<canvas data-specimen")
  /* a preview has no file beside it: the picture's own is carried in the page (0.7.87) */
  .replace(/src="\.\/((?:sill|(?:photo|picture)-(?:wide|tall))\.svg)"/g, (_, f) => `src="data:image/svg+xml;base64,${Buffer.from(read("specimen", f)).toString("base64")}"`);
const BLOCK = new Set(["fieldset", "legend", "div", "ul", "li", "button", "label", "header", "main", "nav", "form", "p", "table", "thead", "tbody", "tr", "td", "th", "dialog", "figure", "figcaption", "h1", "h2", "h3", "input", "progress", "canvas", "a", "section", "nav", "ol", "caption", "tfoot", "g", "rect", "polyline", "details", "summary"]);
const VOID = new Set(["input", "br", "img"]);
function pretty(html) {
  const toks = html.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g) || [], stack = [];
  let out = "", depth = 0;
  const line = (t) => { out = out.replace(/ +$/, ""); out += (out ? "\n" : "") + "  ".repeat(depth) + t; };
  for (const t of toks) {
    if (t.startsWith("<!--")) { line(t); continue; }
    const m = /^<(\/?)([a-zA-Z0-9]+)/.exec(t);
    /* a space between two inline elements is a word space: an evidence word and its source stay two words */
    if (!m) { if (t.trim()) out += t.replace(/\s*\n\s*/g, ""); else if (!t.includes("\n") && !/\s$/.test(out)) out += " "; continue; }
    /* a link and a note's call stand in the sentence they are part of (0.7.86) */
    const tag = m[2].toLowerCase(), block = (BLOCK.has(tag) && !/class="amb-(link|call)"/.test(t)) || t.startsWith('<svg class="amb-chart');
    if (m[1]) {
      const top = stack.pop();
      if (top && top.block) { depth--; out += (top.kids ? "\n" + "  ".repeat(depth) : "") + t; } else out += t;
    } else {
      if (block) { if (stack.length) stack[stack.length - 1].kids = true; line(t); } else out += t;
      if (!VOID.has(tag) && !t.endsWith("/>")) { stack.push({ block, kids: false }); if (block) depth++; }
    }
  }
  return out;
}

/* ---- a preview: a small document the page runs with bundle.css and bundle.js already loaded.
   Its root is a size container named amb, as a shell is, so a part answers to the card it is shown in. ---- */
const STAGE_CSS = read("specimen", "specimen.css").split("\n").filter((l) => /^\.spec-stage|^:where\(\.spec-stage/.test(l)).join("\n").replace(/\.spec-stage/g, ".stage")
  /* 0.7.36: the page takes the ground to its edges, never the browser's canvas round an 8px margin (near-black in dark) */
  + "\nbody{margin:0;background:var(--amb-base)}"
  + "\n.stage{border:0}\n.stage>.amb-pane{flex:1 1 300px}\n.stage--mesh{border-radius:var(--amb-radius-lg)}\ncanvas[data-specimen]{image-rendering:pixelated}\n.root{min-height:100%;padding:var(--amb-space-2);container:amb / inline-size}\n.root--screen{padding:var(--amb-space-4) var(--amb-space-2)}";
/* the specimen's pattern for a code (it pays nobody), and a toast for the buttons that demonstrate one */
const DEMO_JS = `(function () {
  var ink = getComputedStyle(document.documentElement).getPropertyValue("--amb-qr-ink").trim() || "#000";
  document.querySelectorAll("canvas[data-specimen]").forEach(function (cv) {
    var n = 29, cell = 10, seed = 20261112, g = cv.getContext("2d");
    cv.width = cv.height = n * cell;
    g.fillStyle = ink;
    function eye(x, y) { g.fillRect(x * cell, y * cell, 7 * cell, 7 * cell); g.clearRect((x + 1) * cell, (y + 1) * cell, 5 * cell, 5 * cell); g.fillRect((x + 2) * cell, (y + 2) * cell, 3 * cell, 3 * cell); }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      var corner = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!corner && seed / 2147483648 < 0.48) g.fillRect(x * cell, y * cell, cell, cell);
    }
    eye(0, 0); eye(n - 7, 0); eye(0, n - 7);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-demo-toast]") : null;
    if (b && b.tagName === "A") e.preventDefault();
    if (b && self.Ambient) self.Ambient.toast(b.getAttribute("data-demo-toast"));
  });
})();`;
const TOAST = /<div class="amb-toast"[\s\S]*?<\/div>/.exec(SHEETS)[0];
const marker = (c) => `<!-- @dsCard group="${c.group}" height=${c.height}${c.width ? " width=" + c.width : ""} subtitle="${c.subtitle}" -->`;
const doc = (c, body, o = {}) => `${marker(c)}
<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${c.name}</title>{{LINKS}}
<style>
${STAGE_CSS}
</style></head><body>
<div class="amb root${o.screen ? " root--screen" : ""}" data-mood="lagoon">
${body}
${o.sheets ? live(SHEETS) : TOAST}
${SPRITE}
</div>{{SCRIPT}}
<script>
${DEMO_JS}
</script>
</body></html>`;
/* a document has no frame of its own; in a preview it stands in a wide one, so the card can hold it */
const docOf = (name) => DOCS.find((d) => d.name === name) || fail("no document called " + name);
const docShell = (d) => d.whole ? d.body : `<div class="amb-shell" ${d.attrs}><main class="amb-screen">${d.body}</main></div>`;
const docFrame = (d) => `<div class="amb-frame amb-frame--wide">${live(docShell(d))}</div>`;
const stage = (p) => `<div class="stage${p.c ? " " + p.c.replace(/spec-stage/g, "stage") : ""}">${live(p.stage)}</div>`;

/* ---- each part ---- */
const partsOf = (title) => { const got = PARTS.filter((p) => p.title === title); if (!got.length) fail("no specimen part called " + title); return got; };
const ICONS = [...SPRITE.matchAll(/id="amb-([a-z-]+)"/g)].map((m) => m[1]);
const docs = [];
for (const c of COMPONENTS) {
  /* 27 Dec 2026: a part with no `gives` published the word undefined under its last heading */
  const blank = ["name", "group", "height", "subtitle", "gives"].filter((k) => !c[k]);
  if (blank.length || !(c.rules || []).length) fail(`${c.name || "a part"} in artifact/components.mjs has no ${blank[0] || "rules"}`);
  let markup, body;
  if (c.moods) {
    const panel = (m, t) => `<div class="amb-pane" data-mood="${m}" data-theme="${t}"><span class="amb-chip">${CONTRAST.moods[m].name}, ${t}</span><ul class="amb-list amb-list--ruled"><li class="amb-row"><span class="amb-thumb" aria-hidden="true">${CONTRAST.moods[m].name.slice(0, 2).toUpperCase()}</span><span class="amb-row__text"><span class="amb-row__title">${CONTRAST.moods[m].name}</span><span class="amb-row__sub">${USE[m]}</span></span></li></ul><div class="amb-cluster"><button type="button" class="amb-pill amb-pill--sm">Pill</button><button type="button" class="amb-pill amb-pill--accent amb-pill--sm">Accent</button><span class="amb-chip amb-chip--pos">Settled</span></div></div>`;
    body = `<div class="stage">${MOODS.map((m) => panel(m, "light") + panel(m, "dark")).join("")}</div>`;
    markup = '<!-- a screen in a mood -->\n<div class="amb-shell" data-mood="dusk"></div>\n<!-- one part in a mood of its own, inside any screen -->\n<span class="amb-thumb" data-mood="flare" aria-hidden="true">AC</span>\n<!-- a part held to one mode, whatever the device says -->\n<div class="amb-card" data-theme="dark" data-mood="flare" role="img" aria-label="Atlas Platinum card, ending 4821"></div>';
  } else if (c.icons) {
    body = `<div class="stage">${ICONS.map((n) => `<span class="amb-chip"><svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-${n}"/></svg>${n}</span>`).join("")}</div>`;
    markup = '<svg class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></svg>\n<svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-key"/></svg>\n<!-- alone in a button: the button carries the name -->\n<button type="button" class="amb-circle" aria-label="Lock the vault"><svg class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></svg></button>';
  } else if (c.board) {
    /* two of the specimen's screens on a board: the board's title is the h1, so each screen titles with an h2 */
    const h2 = (h) => h.replace(/<h3 class="amb-hero__title">([\s\S]*?)<\/h3>/g, '<h2 class="amb-hero__title">$1</h2>');
    const board = (inside) => `<div class="amb-board"><header class="amb-board__head"><h1 class="amb-board__title">Cards and spending</h1><p class="amb-board__sub">Two screens of the vault</p></header>${c.board.map((starts) => {
      const f = FRAMES.find((x) => x.caption.startsWith(starts));
      if (!f) fail("no screen whose caption starts with: " + starts);
      return `<div class="amb-frame"><p class="amb-frame__name">${f.caption.split(". ")[0].replace(/\.$/, "").replace(/ \(.*\)$/, "")}</p><div class="amb-shell" ${f.attrs}>${inside(f)}</div></div>`;
    }).join("")}</div>`;
    markup = board(() => "<!-- one whole screen: app bar, screen, dock. Its hero title is an h2 -->") + "\n<!-- after the board: any sheets, then the page's one toast -->\n" + TOAST;
    body = board((f) => live(h2(f.body)));
  } else if (c.pick) {
    markup = c.pick(FRAMES, DOCS);
    if (c.doc) body = docFrame(docOf(c.doc));
    else if (c.frame) {
      const f = FRAMES.find((x) => x.caption.startsWith(c.frame));
      body = `<div class="amb-frame"><div class="amb-shell" ${f.attrs}>${live(f.body)}</div></div>`;
    } else {
      const heroes = markup.match(/<header class="amb-hero[\s\S]*?<\/header>/g);
      body = `<div class="amb-stack">${heroes.map((h, i) => `<div class="amb-pane" data-mood="${(c.heroMoods || [])[i] || "lagoon"}">${live(h)}</div>`).join("")}</div>`;
    }
  } else {
    const got = partsOf(c.part);
    /* 0.7.36: a part whose own sheets stand after the shell (an agenda's chips open them) gives them with its markup */
    const after = got.map((p) => p.after).filter(Boolean).join("\n");
    /* a part whose stage shows two of a thing to compare them prints the one to copy */
    markup = (c.copy || ((m) => m))(got.map((p) => p.stage).join("\n")) + (c.sheets ? "\n<!-- after the shell: the sheets, then the page's one toast -->\n" + SHEETS : after ? "\n<!-- after the shell: the sheets its chips open -->\n" + after : "");
    body = got.map(stage).join("\n");
    /* the kinds: under the rows, the six in every mood and mode, as the build solved them */
    if (c.kinds) body += `\n<div class="stage">${MOODS.map((m) => ["light", "dark"].map((t) => `<div class="amb-pane" data-mood="${m}" data-theme="${t}"><span class="amb-chip">${CONTRAST.moods[m].name}, ${t}</span><div class="stage">${KIND_MARKS.chips}</div><div class="stage">${KIND_MARKS.thumbs}</div></div>`).join("")).join("")}</div>`;
  }
  const summary = c.summary || partsOf(c.part).map((p) => p.note).filter(Boolean).join(" ");
  put(`project/components/${c.name}/README.md`, `${summary}\n\n## Markup\n\nCopy this, then change only the words, the figures and the icon names.\n\n\`\`\`html\n${pretty(clean(markup))}\n\`\`\`\n\n## Rules\n\n${c.rules.map((r) => "- " + r).join("\n")}\n\n## The consumer provides\n\n${c.gives}`);
  put(`project/components/${c.name}/preview.html`, doc(c, body, { sheets: !!c.sheets || !!c.frame || /data-amb-open/.test(body), screen: !!c.frame || !!c.doc }));
  docs.push({ name: c.name, group: c.group, summary });
}

/* ---- each screen: a whole shell to start from ---- */
for (const s of SCREENS) {
  const f = FRAMES.find((x) => x.caption.startsWith(s.frame));
  if (!f) fail("no screen whose caption starts with: " + s.frame);
  const shell = `<div class="amb-frame${s.wide ? " amb-frame--wide" : ""}"><div class="amb-shell${s.wide ? " amb-shell--rail" : ""}" ${f.attrs}>${f.body}</div></div>`;
  const caption = f.caption.split(". ")[0].replace(/\.$/, "");
  const c = { name: s.name, group: "Screens", height: s.wide ? 720 : 800, width: s.wide ? 1180 : 0, subtitle: caption.replace(/"/g, "'") };
  put(`project/components/${s.name}/README.md`, `${caption}. ${s.notes}\n\n## Markup\n\nA whole screen. Start from it: keep the structure, change the words, the figures, the icons and the mood.\n\n\`\`\`html\n${pretty(clean(shell))}\n\`\`\`\n\n## Rules\n\n- This is a mock-up's frame, as a page of one screen: its title is the page's \`<h1>\`. On a board of two or more screens the title becomes an \`<h2>\` (see Board). In an app, drop the \`.amb-frame\` and put \`class="amb"\` on \`<body>\`.\n${/data-theme=/.test(f.attrs) ? "- This screen is held to one mode by `data-theme`, to show the system in it. Take the attribute off, so the device decides, unless your screen must stay in that mode.\n" : ""}- Every part in it has its own page; read that page before changing the part.\n- Sheets a row opens (\`data-amb-open\`) and the page's toast stand after the shell: see Sheet.\n\n## The consumer provides\n\nThe real names, figures and states, and the code behind each tap.`);
  put(`project/components/${s.name}/preview.html`, doc(c, live(shell), { sheets: true, screen: true }));
  docs.push({ name: s.name, group: "Screens", summary: caption + "." });
}
/* ---- each finished document: a whole page to start from ---- */
for (const s of DOCUMENTS) {
  const d = docOf(s.name);
  const c = { name: s.name, group: "Finished documents", height: 800, width: 1180, subtitle: d.title.toLowerCase() + ", whole: start from it" };
  const what = s.kind || (s.data ? "dashboard" : "document"), rules = s.kind === "work" ? "a work screen's" : s.kind === "deck" ? "a deck's" : s.kind === "paper" ? "a paper's and a document's" : s.kind === "walked page" ? "a walked page's" : s.data ? "a dashboard's" : "a document's";
  const own = { deck: "- Every slide makes one point, and each holds the same 16:9 shape. Take a slide out whole, or add one by copying a slide whole; keep the cover first and the same foot on every slide.\n- A chart's `height` and `points` are the numbers in its table of figures: change a figure in both places.\n", work: "- Keep the split's two stacks: the queue first, the record that is open second. A group in either opens with its `<h2 class=\"amb-section\">`.\n- Keep `amb-split--panes` on the split, so from 960px the queue and the record scroll apart, and keep the record's one main action as the last thing in its stack, in `<div class=\"amb-foot\">` (see Foot).\n- The figures agree: the filters' counts are the items on the screen, the hero's count is their sum, a value is quantity times price.\n- The sheet the approval opens and the page's one toast stand after the shell.\n", paper: "- Keep the running head as the sheet's first child, and the cover straight before the sheet. For a short memo, take `amb-hero--cover` off and move the headline into the sheet, after the running head.\n- Keep the contents and the sections level: one link for each section, its `href` that section's `id`, in the same order.\n- Every chart's figures stay `open`, and nothing on the sheet is a button.\n" , "walked page": "- Keep the parts in their order: the opening, where it is, the things to choose from, the goal that holds the ledger, the night. Only the second may be left out.\n- One leaf for each thing, or one for two that share a photo, and one row of the ledger for each thing, numbered alike. The guide's \"A walked page\" has the shape of each leaf.\n" }[s.kind] || (s.place ? "- The map, its key and the paths agree: a mark and its row change together, and the route's row, the walk's legs added up and any tile that gives the whole way are the same distance and time.\n- The two join codes were made by a tool and decoded: a code for another network is made and decoded afresh, never edited by hand. With no tool to hand, leave the codes out.\n" : "");
  put(`project/components/${s.name}/README.md`, `${d.title}. ${d.says} ${s.notes}\n\n## Markup\n\nA whole ${what}: the body of its page. Start from it: keep the structure, change the words, the figures and the mood.\n\n\`\`\`html\n${pretty(clean(docShell(d)))}\n\`\`\`\n\n## Rules\n\n- This is the whole body: one shell and no frame. Build it with the builder (the guide, section 2); it refuses a body that breaks ${rules} rules and says where.\n${own}${s.kind ? "" : s.data ? "- Every drawing agrees with the figures beside it: a bar's \`height\` and a line's \`points\` are the numbers in its table, and a share bar's pieces are the numbers in its legend. Change a figure in both places.\n- Take a pane out whole when the page does not need it, and keep each row of panes adding up to the full width.\n" : "- Keep the contents and the sections level: one link for each section, its \`href\` that section's \`id\`, in the same order.\n"}- The figures on this page agree with each other: ${s.kind === "walked page" ? "a thing's figure is the same on its leaf, in its row, in the opening line and on the bar. Change them together.\n" : "the lines add up to their totals, and a figure that appears twice is the same both times. Change them together, and work every total out.\n"}- Every part in it has its own page; read that page before changing the part.\n${s.data || s.kind === "deck" || s.kind === "walked page" ? "" : "- Take a section out whole when the document does not need it, and its link with it.\n"}\n## The consumer provides\n\nThe finding, the figures and what each rests on, and the mood that fits the subject.`);
  put(`project/components/${s.name}/preview.html`, doc(c, docFrame(d), { screen: true }));
  docs.push({ name: s.name, group: "Finished documents", summary: d.title + ". " + d.says });
}
put("project/components/Cover/preview.html", read("artifact", "cover.html"));

/* ---- the bundle: what the repo ships, byte for byte ---- */
const bundleCss = TOKENS.trimEnd() + "\n" + CSS;
if (/<\/style/i.test(bundleCss)) fail("bundle.css holds a closing style tag");
if (/<\/script|<!--/i.test(JS)) fail("bundle.js holds a closing script tag or a comment opener");
if (/<\/script|<!--/i.test(HOUR)) fail("hour.js holds a closing script tag or a comment opener");
put("project/components/bundle.css", bundleCss);
put("project/components/bundle.js", JS);
/* the mood follows the hour (rule 14): a page whose shell carries data-amb-hour runs it in its head, before the body */
put("project/components/hour.js", HOUR);
put("project/components/icons.svg", SPRITE);
put("project/components/index.d.ts", read("artifact", "index.d.ts"));

/* ---- tokens.json: the same values, as the page reads them ---- */
const root = /^:root \{([\s\S]*?)^\}/m.exec(TOKENS)[1];
const scale = [...root.matchAll(/^\s*--amb-([a-z0-9-]+):\s*([^;]+);(?:\s*\/\*\s*([\s\S]*?)\s*\*\/)?/gm)].map((m) => ({ name: m[1], value: m[2].trim(), note: (m[3] || "").replace(/\s+/g, " ") }));
const plain = (v) => !/env\(|calc\(|min\(|max\(|var\(/.test(v);
const fam = (re, usage) => scale.filter((t) => re.test(t.name) && plain(t.value)).map((t) => ({ name: t.name, value: t.value, usage: (t.note ? t.note.charAt(0).toUpperCase() + t.note.slice(1) + ". " : "") + usage(t) }));
const css = (t) => `In CSS: \`var(--amb-${t.name})\`.`;
const SIZES = /^(tap|thumb|row-h|hairline-inset|pill-h|mini-h|peek|tabbar-h|dock-inset|rail-w|rail-gap|rail-foot|pane-gap|pane-room|measure|page-max|page-gutter)$/;
const COLOUR_USE = {
  base: "The ground of a screen.", surface: "A plate, a pane, a tile.", raised: "A card's face; a control lifted off a surface.", well: "A recessed fill: a meter's track, an action's icon, a code block.",
  "mesh-1": "First stop of the mood's mesh. Only the ink reads on it.", "mesh-2": "Second stop of the mood's mesh. Only the ink reads on it.", "mesh-3": "Third stop of the mood's mesh. Only the ink reads on it.",
  ink: "Text and icons on every ground, and the only ink on the mesh.", "ink-2": "Second lines and labels on base, surface, raised and well. Never on the mesh.", "ink-3": "Hints and times on base, surface and raised. Never on the mesh.",
  "line-field": "A field's edge and any line that carries meaning: 3:1 on base and surface.", pill: "The pill's fill.", "on-pill": "Text and icons on the pill.",
  "glass-capsule": "The tab bar and the save bar: this fill behind a blur.", "glass-mini": "The mini bar: this fill behind a blur.", "glass-sheet": "A sheet: this fill behind a blur.", "glass-clear": "A circle button or a glyph on the mesh, under a glyph in the ink: this fill behind a blur. Never under a word.", "glass-word": "A chip on the mesh: this fill behind a blur, under a word or two in the ink.",
  "glass-float": "The app bar's circles, over whatever scrolls: this fill behind a blur, under a glyph in the ink.", "glass-dock": "The tab bar on a phone: this fill behind a blur, under words in the ink.", "glass-perch": "The mini bar on a phone: this fill behind a blur, under words in the ink.",
  "glass-lens": "The patch the current tab stands on, over the tab bar's glass, where the accent holds.",
  "rim-lit": "The lit corner of a clear glass rim, at the top left.", "rim-dim": "The unlit middle of a clear glass rim.", "rim-end": "The far corner of a clear glass rim, and the top edge of a sheet.", "rim-edge": "The half pixel round a clear glass rim that parts it from what is behind.",
  "glass-circle": "A circle button on the mesh: this fill behind a blur.",
  "solid-capsule": "The tab bar and the save bar where a blur cannot be drawn.", "solid-mini": "The mini bar where a blur cannot be drawn.", "solid-sheet": "A sheet where a blur cannot be drawn.", "solid-circle": "A circle button where a blur cannot be drawn.",
  accent: "The mood's own accent (Lagoon a teal, Flare an orchid, Dusk a violet, Slate a blue), following the hour with the mood: links, the current tab, focus rings and the accent pill, on base, surface and glass. Kept apart from pos, neg and warn. Never on the mesh.", "on-accent": "Text on the accent pill.",
  "series-1": "A chart's first series, the strongest: a bar, a line, a piece of a share bar, a legend's key, a calendar's mark. On base, surface and well; never text, never a state.", "series-2": "A chart's second series. On base, surface and well; never text, never a state.",
  "series-3": "A chart's third series. On base, surface and well; never text, never a state.", "series-4": "A chart's fourth series, a neutral: everything else, the year before, what is compared against. Never text.",
  pos: "A gain or a good state, always with a word or a sign. On base, surface and well.", neg: "A loss or a bad state, always with a word or a sign. On base, surface and well.", warn: "Something that needs care, always with a word. On base, surface and well.",
  line: "Hairlines between rows and round panes.", rim: "The edge of glass.", sheen: "The lit top edge of glass.", scrim: "The veil behind an open sheet.", hover: "The fill under a control the pointer is over: the one fill text is measured through.",
  water: "A map's water, the same blue in every mood, solved a step darker than the land (a surface) and only as far as a road, the route and a mark still hold 3:1 on it. Through amb-map__water only; never text.",
  ...Object.fromEntries(["first", "second", "third", "fourth", "fifth", "sixth"].map((nth, i) => ["kind-" + (i + 1), `The ${nth} kind of a list, by the app's own order${i === 0 ? " (near-white in dark, a deep neutral in light, apart from every other kind and the line-field)" : i === 5 ? " (held for the next thing the list gains)" : ""}: a chip's dot, a ringed thumb's ring, the dot of a name on an agenda, and a stretch of a year's nights with the swatch of its key, 3:1 or more on base, surface, raised and well, on its rung of lightness. Through amb-kind-${i + 1} only; never text, another fill, or a rule or border but the ring.`])),
  "qr-field": "The field behind a payment code: white in both modes, so a code always scans.", "qr-ink": "A plain code's ink, the same in both modes.",
};
const isColour = (v) => /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(v);
const moodVals = {};
for (const m of TOKENS.matchAll(/\[data-mood="([a-z]+)"\]\s*\{([^}]*)\}/g)) {
  const at = (moodVals[m[1]] = moodVals[m[1]] || { l: {}, d: {} });
  for (const v of m[2].matchAll(/--amb-([ld])-([a-z0-9-]+):\s*([^;]+);/g)) at[v[1]][v[2]] = v[3].trim();
}
const colours = [], shadows = [], skipped = [];
for (const m of TOKENS.matchAll(/^\s*--amb-([a-z0-9-]+):\s*var\(--amb-on-light, ([\s\S]*?)\) var\(--amb-on-dark, ([\s\S]*?)\);$/gm)) {
  const [, name, light, dark] = m, usage = COLOUR_USE[name];
  if (/^var\(--amb-l-/.test(light)) {
    for (const mood of MOODS) {
      const l = moodVals[mood].l[name], d = moodVals[mood].d[name];
      if (!isColour(l) || !isColour(d)) { skipped.push(`${mood}-${name}`); continue; }
      colours.push({ name: `${mood}-${name}`, value: { light: l, dark: d }, usage: `${usage || "A colour of the mood."} In CSS: \`var(--amb-${name})\` under \`data-mood="${mood}"\`.` });
    }
  } else if (isColour(light) && isColour(dark)) colours.push({ name, value: { light, dark }, usage: `${usage || "The same in every mood."} In CSS: \`var(--amb-${name})\`.` });
  else if (/^shadow-/.test(name)) shadows.push({ name, value: { light, dark }, usage: ({ "shadow-float": "Under what floats and is a ground: a sheet, a code's frame.", "shadow-rim": "On the app bar's circles and its call: their edge and the light at their foot, with no drop.", "shadow-glass": "Under a small part of clear glass: its edge, the light at its foot and its drop.", "shadow-dock": "Under the dock, the mini bar, the save bar and a toast: their edge, the light at their foot and their drop." }[name] || "Under a plate, a pane and a tile.") + ` In CSS: \`var(--amb-${name})\`.` });
  else skipped.push(name);
}
for (const t of scale.filter((x) => /^qr-/.test(x.name))) colours.push({ name: t.name, value: { light: t.value, dark: t.value }, usage: `${COLOUR_USE[t.name]} In CSS: \`var(--amb-${t.name})\`.` });
colours.sort((a, b) => (MOODS.findIndex((m) => a.name.startsWith(m + "-")) + 99) % 99 - (MOODS.findIndex((m) => b.name.startsWith(m + "-")) + 99) % 99);
const px = (rem) => Math.round(parseFloat(rem) * 16);
const styles = scale.filter((t) => /^text-/.test(t.name) && plain(t.value)).map((t) => ({ name: t.name.slice(5), fontSize: t.value, usage: `${px(t.value)}px${t.note.replace(/^\d+:?/, "").trim() ? ": " + t.note.replace(/^\d+:?\s*/, "") : ""}. In CSS: \`var(--amb-${t.name})\`.` }));
const sha = execFileSync("git", ["-C", ROOT, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
put("project/tokens.json", JSON.stringify({
  name: "Ambient", version: 1,
  meta: { source: "code", repo: "maakmal97/ambient-ds", ref: "main@" + sha, system: VERSION, builtBy: "scripts/build-artifact.mjs", note: "Names are the CSS custom properties without --amb-. A mood's colour carries the mood first: lagoon-base is --amb-base under data-mood=lagoon." },
  color: { themes: [{ id: "light", name: "Light" }, { id: "dark", name: "Dark" }], tokens: colours },
  type: { fonts: [], families: { sans: scale.find((t) => t.name === "font").value, mono: scale.find((t) => t.name === "font-mono").value }, groups: [{ name: "Text", family: "sans", styles }] },
  spacing: { tokens: fam(/^space-/, css) },
  radius: { tokens: fam(/^radius-/, css) },
  shadow: { tokens: shadows },
  size: { tokens: fam(SIZES, css) },
  blur: { tokens: fam(/^blur-/, css) },
  duration: { tokens: fam(/^(dur|ease)/, css) },
}, null, 1));

/* ---- the README: the words in artifact/, the lists from the files ---- */
const classes = [...new Set(CSS.match(/\.amb-[a-zA-Z0-9_-]+/g))].map((c) => c.slice(1)).filter((c) => c !== "amb-sprite" && c !== "amb-glide").sort();
const GROUPS = [...new Set(docs.map((d) => d.group))];
const partsList = GROUPS.map((g) => `**${g}**\n\n` + docs.filter((d) => d.group === g).map((d) => `- \`${d.name}\`: ${d.summary.split(/(?<=\.)\s/)[0]}`).join("\n")).join("\n\n");
const readme = read("artifact", "README.md")
  .replace("{{VERSION}}", VERSION).replace("{{ICON_COUNT}}", String(ICONS.length)).replace("{{ICONS}}", ICONS.map((n) => "`" + n + "`").join(", "))
  .replace("{{TYPE}}", styles.map((s) => `\`--amb-text-${s.name}\` ${px(s.fontSize)}px`).join(", "))
  .replace("{{DOC_SKELETON}}", DOC_SKELETON).replace("{{DASH_SKELETON}}", DASH_SKELETON).replace("{{DECK_SKELETON}}", DECK_SKELETON).replace("{{PAPER_SKELETON}}", PAPER_SKELETON).replace("{{WORK_SKELETON}}", WORK_SKELETON).replace("{{PLACE_SKELETON}}", PLACE_SKELETON).replace("{{DOC_TABLE}}", DOCUMENTS.filter((s) => !s.data && !s.kind).map((s) => `| ${s.use} | \`${s.name}\` |`).join("\n"))
  .replace("{{CLASSES}}", "`amb`, " + classes.map((c) => "`" + c + "`").join(", ")).replace("{{PARTS}}", partsList);
if (/\{\{/.test(readme)) fail("the README still holds a placeholder");
put("project/README.md", readme);

/* ---- nothing of the specimen's own, no dash the house forbids, then write ---- */
/* the two dashes, by number, so this file holds neither */
const DASH = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");
for (const [path, text] of Object.entries(files)) {
  if (/\.md$|preview\.html$/.test(path) && /spec-|data-spec/.test(text.replace(/data-specimen/g, ""))) fail(path + " still carries a class or hook of the specimen's");
  if (/\.md$/.test(path) && DASH.test(text)) fail(path + " holds an en or em dash");
}
const out = resolve(OUT);
if (existsSync(resolve(out, "project"))) rmSync(resolve(out, "project"), { recursive: true });
if (existsSync(resolve(out, "local"))) rmSync(resolve(out, "local"), { recursive: true });
for (const [path, text] of Object.entries(files)) {
  const published = /preview\.html$/.test(path) ? text.replace("{{LINKS}}", "").replace("{{SCRIPT}}", "") : text;
  mkdirSync(dirname(resolve(out, path)), { recursive: true });
  writeFileSync(resolve(out, path), published, "utf8");
  if (LOCAL && /preview\.html$/.test(path)) {
    const name = path.split("/")[2];
    mkdirSync(resolve(out, "local"), { recursive: true });
    /* the cover is written by hand and carries no placeholder: link the bundle in its head */
    const link = '<link rel="stylesheet" href="../project/components/bundle.css">';
    const linked = text.includes("{{LINKS}}") ? text.replace("{{LINKS}}", link) : text.replace("</head>", link + "</head>");
    writeFileSync(resolve(out, "local", name + ".html"), linked.replace("{{SCRIPT}}", '\n<script src="../project/components/bundle.js"></script>'), "utf8");
  }
}
writeFileSync(resolve(out, "files.json"), JSON.stringify(Object.keys(files).sort(), null, 1) + "\n", "utf8");

/* ---- what a model is told to copy must itself pass the builder: the guide's skeletons, every screen, the board ---- */
const proof = resolve(out, "proof");
mkdirSync(proof, { recursive: true });
const copied = [...readme.matchAll(/```html\n([\s\S]*?)```/g)].map((m, i) => ["guide-" + (i + 1), m[1]]);
for (const [path, text] of Object.entries(files)) if (/components\/(Screen\w+|Board|Doc\w+|Work\w+)\/README\.md$/.test(path)) copied.push([path.split("/")[2], /```html\n([\s\S]*?)```/.exec(text)[1]]);
/* and each part of a document and each part for data, stood in a section of the smallest document there can be */
const whole = (h, inner) => (/^\s*<div class="amb-doc__body">/.test(inner) ? h.replace(/<div class="amb-doc__body"><section[\s\S]*<\/section><\/div>/, () => inner) : h);   /* a part that shows a document's whole body (Links) is that body */
for (const c of COMPONENTS) if ((c.group === "Documents" || c.group === "Data") && c.part) copied.push([c.name, whole(`<div class="amb-shell" data-mood="lagoon"><main class="amb-screen"><header class="amb-hero amb-hero--doc amb-mesh"><h1 class="amb-hero__title">A headline that states the finding</h1></header><div class="amb-doc"><div class="amb-doc__body"><section class="amb-sec" id="part"><h2 class="amb-section">Section</h2>\n${/\`\`\`html\n([\s\S]*?)\`\`\`/.exec(files[`project/components/${c.name}/README.md`])[1]}</section></div></div></main></div>`, /```html\n([\s\S]*?)```/.exec(files[`project/components/${c.name}/README.md`])[1])]);
/* and each part of a deck or a paper: a slide in a deck that opens with a cover, a sheet in a shell */
for (const c of COMPONENTS) if (c.group === "Decks and print" && c.part) {
  let m = /```html\n([\s\S]*?)```/.exec(files[`project/components/${c.name}/README.md`])[1];
  if (/class="amb-deck"/.test(m) && !/amb-slide--cover/.test(m)) m = m.replace('<div class="amb-deck">', '<div class="amb-deck"><section class="amb-slide amb-slide--cover"><div class="amb-slide__face amb-mesh"><h1 class="amb-hero__title">A title that states the finding</h1></div></section>');
  copied.push([c.name, `<div class="amb-shell" data-mood="lagoon"><main class="amb-screen">\n${m}</main></div>`]);
}
/* and each part of a place, in a stack in a section of the smallest document there can be */
for (const c of COMPONENTS) if (c.group === "Places" && c.part) copied.push([c.name, `<div class="amb-shell" data-mood="lagoon"><main class="amb-screen"><header class="amb-hero amb-hero--doc amb-mesh"><h1 class="amb-hero__title">A headline that states the finding</h1></header><div class="amb-doc"><div class="amb-doc__body"><section class="amb-sec" id="part"><h2 class="amb-section">Section</h2><div class="amb-stack">\n${/```html\n([\s\S]*?)```/.exec(files[`project/components/${c.name}/README.md`])[1]}</div></section></div></div></main></div>`]);
/* and each part for work, and the kinds, in a screen of one frame */
/* what a part gives to stand after the shell (an agenda's sheets) goes there, after the frame's shell */
for (const c of COMPONENTS) if ((c.group === "Work" && c.part) || c.kinds) {
  const [inside, after = ""] = /```html\n([\s\S]*?)```/.exec(files[`project/components/${c.name}/README.md`])[1].split(/\n?<!-- after the shell[^>]*-->\n?/);
  copied.push([c.name, `<div class="amb-frame"><div class="amb-shell" data-mood="lagoon"><main class="amb-screen"><header class="amb-hero amb-mesh"><h1 class="amb-hero__title">Title</h1></header><div class="amb-stack">\n${inside}</div></main></div>${after ? "\n" + after : ""}</div>`]);
}
/* and the panes and their foot, straight in a screen after its hero, as the Foot page tells a model to set them */
for (const c of COMPONENTS) if (c.name === "Foot") copied.push([c.name, `<div class="amb-shell amb-shell--rail" data-mood="lagoon"><main class="amb-screen"><header class="amb-hero amb-mesh"><h1 class="amb-hero__title">Title</h1></header>\n${/```html\n([\s\S]*?)```/.exec(files[`project/components/${c.name}/README.md`])[1]}</main></div>`]);
/* 27 Dec 2026: and every part no list above names, so a new one is never left out (41 of the 100 were, and three of those held faults). Each variant its page prints
   stands alone, where its own first class says it stands: a frame or a shell is a page; a hero is its screen's; an app bar, a dock and what a dock holds are the shell's; a section
   and a contents list are a document's; what a screen holds straight stands so, and the rest in a stack */
const HERO = '<header class="amb-hero amb-mesh"><h1 class="amb-hero__title">Title</h1></header>', SEC = (id, words) => `<section class="amb-sec" id="${id}"><h2 class="amb-section">${words}</h2><div class="amb-prose"><p>Words.</p></div></section>`;
const inScreen = (inner, bar = "", dock = "") => `<div class="amb-frame"><div class="amb-shell" data-mood="lagoon">${bar}<main class="amb-screen${dock ? " amb-screen--docked" : ""}">${inner}</main>${dock}</div></div>`;
const inDoc = (hero, before, body) => `<div class="amb-shell" data-mood="lagoon"><main class="amb-screen">${hero}<div class="amb-doc">${before}<div class="amb-doc__body">${body}</div></div></main></div>`;
const DOCHERO = '<header class="amb-hero amb-hero--doc amb-mesh"><h1 class="amb-hero__title">A headline that states the finding</h1></header>';
const STRAIGHT = ["amb-stack", "amb-list", "amb-tiles", "amb-form", "amb-split", "amb-blurb", "amb-more", "amb-drawer", "amb-section", "amb-place", "amb-head", "amb-lead", "amb-lede"];
const stand = (h) => {
  const cls = (/^(?:<!--[\s\S]*?-->\s*)*<[a-z0-9]+[^>]*?\sclass="([^"]*)"/.exec(h) || ["", ""])[1].split(" "), is = (...c) => c.some((x) => cls.includes(x));
  if (is("amb-frame", "amb-shell")) return h.replace(/(<div class="amb-shell"[^>]*>)\s*<\/div>$/, `$1<main class="amb-screen">${HERO}</main></div>`);
  if (is("amb-hero--doc")) return inDoc(h, "", SEC("part", "Section"));
  if (is("amb-hero")) return inScreen(h);
  if (is("amb-appbar")) return inScreen(HERO, h);
  if (is("amb-dock")) return inScreen(HERO, "", h);
  if (is("amb-tabbar", "amb-savebar", "amb-mini")) return inScreen(HERO, "", `<div class="amb-dock">${h}</div>`);
  if (is("amb-sec")) return inDoc(DOCHERO, "", h);
  if (is("amb-contents")) return inDoc(DOCHERO, h, [...h.matchAll(/href="#([\w-]+)">([^<]*)</g)].map((m) => SEC(m[1], m[2])).join(""));
  return inScreen(HERO + (is(...STRAIGHT) ? h : `<div class="amb-stack">${h}</div>`));
};
for (const c of COMPONENTS) if (!copied.some(([n]) => n === c.name)) {
  const [inside, after = ""] = /```html\n([\s\S]*?)```/.exec(files[`project/components/${c.name}/README.md`])[1].split(/\n?<!-- after the shell[^>]*-->\n?/);
  /* a variant is an element at the block's own edge, with the comment over it: whoever copies the page copies both */
  const variants = inside.match(/(?:<!--[\s\S]*?-->\s*)*<[a-z][\s\S]*?(?=\n<(?:[a-z]|!--)|\s*$)/g);
  variants.forEach((v, i) => copied.push([variants.length > 1 ? `${c.name}-${i + 1}` : c.name, stand(v) + (after ? "\n" + after : "")]));
}
const faults = [];
for (const [name, html] of copied) {
  /* a board's skeleton stands for whole screens: give each empty shell a screen with a title */
  let page = html.replace(/(<div class="amb-shell"[^>]*>)\s*<!--[^>]*-->\s*<\/div>/g, '$1<main class="amb-screen"><header class="amb-hero amb-mesh"><h2 class="amb-hero__title">Title</h2></header></main></div>');
  if (!/data-amb-toast/.test(page) && !/class="amb-(doc|dash|deck)"/.test(page)) page += "\n" + TOAST;
  writeFileSync(resolve(proof, name + ".html"), page, "utf8");
  /* a page of the system's own is held to what a later version will refuse as well */
  let said = "", refused = false;
  try { said = execFileSync(process.execPath, [resolve(ROOT, "scripts", "build-page.mjs"), resolve(proof, name + ".html"), resolve(proof, "out.html"), name], { encoding: "utf8" }); }
  catch (e) { said = e.stdout; refused = true; }
  if (refused || said.includes("WARN")) faults.push(`the builder ${refused ? "refuses" : "warns of"} what ${name} tells a model to copy:\n` + said.split("\n").filter((l) => /FAIL|WARN/.test(l) && !/to put right in|a later version/.test(l)).join("\n"));
}
if (faults.length) fail(faults.join("\n  FAIL  artifact: "));
rmSync(proof, { recursive: true });
tidy();
console.log(`  ok    artifact ${VERSION} at ${sha}: ${Object.keys(files).length} files ${CHECK ? "build" : "in " + out} (${COMPONENTS.length} parts, ${SCREENS.length} screens, ${DOCUMENTS.length} finished pages, ${copied.length} copyable blocks pass the builder, ${colours.length} colours, ${classes.length} classes${skipped.length ? "; not listed as tokens: " + skipped.join(", ") : ""})`);
