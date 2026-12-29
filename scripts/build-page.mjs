#!/usr/bin/env node
/* build-page.mjs: one self-contained page in Ambient, from a body written in its classes.
 *
 *   node scripts/build-page.mjs <body.html> <out.html> "<Title>" [--artifact]
 *
 * The body is what stands inside the page: shells or frames, then sheets and the toast. This puts
 * the system round it (tokens and parts in one <style>, the icon sprite, the script), so nobody
 * retypes a file of the system. It is also the checklist: it refuses a body that breaks a rule a
 * page can be read for, and says where: a class, a colour, an icon, a bare field, a second h1,
 * frames with no board; and, in a document, a section with no heading, a figure with no unit in
 * its heading or no basis under it, an evidence word that is not one of the four, or that runs
 * into the next word, a filing number that points at no source, a state drawn two ways; and, in a
 * chart, a drawing with no figures as text beside it, a bar that does not stand on zero or is not
 * as tall as its figure, a line that leaves its figures, a colour that is not a series, a legend
 * missing, an axis that starts above zero and does not say so, a provisional figure with no word;
 * and, in a deck, a slide outside it or with no face, a first slide that is not the cover, a title
 * that is a label, a body of three parts, a table too long for a slide, feet that differ; and, on a
 * paper, a running head that is not two spans or gives no date, a chart whose figures are shut,
 * anything to press, a cover that does not stand before its paper; and, in the parts of a work screen, a task
 * louder than its figure or whose controls, decision or state disagree, an age that is not short, a journal
 * out of order, a line that says it was read, a code that drops a zero or is cut short, a stepper with no
 * bounds, a choice with none chosen, filters with no counts, and settings with two controls in a row; and,
 * in the parts of a place, a map off its frame or with a word on it, a mark cut by the edge or run into
 * another, a route that ends nowhere, a key out of step with its marks, a distance or a time written
 * long, a stop with no leg or reached sooner than its leg allows, a Wi-Fi value that copies something
 * else, and a code that is not square, has no name or has something laid over it; and, in the parts the
 * Salt apps draw, a kind on anything but a plain chip's dot or a thumb's ring, panes that hold anything but
 * two stacks or stand anywhere but last in their screen, and a foot that holds anything but one pill or one
 * box to write in, is not its stack's last, or holds what ends a record; and, in a system explained, a key given rather
 * than named, a flow's stop with no place or hand-off, a time that is not one of its forms or goes back, a slow stop where
 * the time does not go, and a diagram off its frame, with a road on a slant, crossing another, through a box or over a
 * name, a number on an arrow, or a key and a table out of step with the drawing; and, in a register (0.7.47), a group
 * row's toggle that is not its one button, a brief line with no title or not one lead figure, a part with nothing in it
 * that is not one line of words across every column, tables with the same heads that follow each other or stand apart
 * without amb-table--even, a day column outside an even table, and a reference that is not words in a button or a link; and, for a
 * time that ages and what a page keeps (0.7.54), data-amb-age off a <time>, written other than bare or plain, with a datetime that has
 * no offset or with no words, data-amb-stale with no age or outside 1 to 1440, and data-amb-keep on anything but a <details> or a sheet,
 * with a value, with no id or with an id another element carries, and is-live off a ringed thumb, or on one in a row whose second line
 * says nothing in amb-pos, or outside a row and a sheet's head; and a tag or an attribute spelled so that a rule could miss it, anything
 * loaded from or sent to another origin, and a tag that brings in another page, a player or a head of its own; and, for the
 * hour (rule 14), data-amb-hour on anything but a shell, with no data-mood beside it, or beside slate. A body that carries
 * data-amb-hour gets src/hour.js inline in its head, so the first frame is in the hour's mood; any other body gets neither
 * the script nor the hour's block of tokens.css. And, on a page that is walked through (0.8.0), a part of it on another page, anything but a
 * part straight in its screen, a bar with no goal or two, a bar's pill or a row of its sheet that leads to no id, more than twelve leaves, a
 * leaf with no title, figure or window, a second ink or the accent straight on a part, data-theme on a part but the last, and a window's
 * picture with no alt or size.
 *
 * --artifact writes the page as Claude's Artifact tool takes it: the doctype it knows a page by (0.7.57; a publish had to put one
 * in front by hand), then no html, head or body.
 * An app never uses this: an app carries the system by tools/designsync.mjs (docs/CONTRACT.md). */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { iconSvg } from "./app-icons.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2), ARTIFACT = args.includes("--artifact");
const [bodyPath, outPath, title] = args.filter((a) => !a.startsWith("--"));
if (!bodyPath || !outPath || !title) { console.log('usage: node scripts/build-page.mjs <body.html> <out.html> "<Title>" [--artifact]'); process.exit(2); }
const read = (...p) => readFileSync(resolve(...p), "utf8").replace(/\r\n/g, "\n");
const CSS = read(ROOT, "src", "tokens.css").trimEnd() + "\n" + read(ROOT, "src", "ambient.css"), JS = read(ROOT, "src", "ambient.js"), HOUR = read(ROOT, "src", "hour.js"), SPRITE = read(ROOT, "src", "icons.svg").trim();
const source = read(bodyPath);
/* ---- the body as a browser reads it. Every rule below reads this copy, never the file: a comment is blank, a tag's name and an
   attribute's are in small letters, a value stands in double quotes. Each character keeps its place, so a line's number is the file's.
   What a rule could still miss by its spelling (capitals, no quotes, no space before it, a slash before it) is kept in ODD and refused,
   so a rule that looks for class="..." finds every class there is ---- */
const PIECES = [], ODD = [], SCRIPTS = [];
/* the names SVG writes with a capital inside them: the browser knows them so */
const CAMEL = new Set(["linearGradient", "radialGradient", "clipPath", "textPath", "viewBox", "preserveAspectRatio", "markerWidth", "markerHeight", "markerUnits", "refX", "refY", "gradientUnits", "gradientTransform", "patternUnits", "patternContentUnits", "patternTransform", "clipPathUnits", "maskUnits", "maskContentUnits", "spreadMethod", "startOffset", "textLength", "lengthAdjust", "pathLength"]);
const small = (name) => (CAMEL.has(name) ? name : name.toLowerCase());
const body = (() => {
  const from = (re, i) => { re.lastIndex = i; return re.exec(source); };
  const TEXT = /[^<]+/y, COMMENT = /<!--(?:-?>|[\s\S]*?--!?>)/y, CLOSE = /<\/([a-zA-Z][^\t\n\f\r />]*)([^>]*)>/y, OPEN = /<([a-zA-Z][^\t\n\f\r />]*)/y, GAP = /[\t\n\f\r /]*/y;
  const ATTR = /(=?[^\t\n\f\r />=]*)(?:([\t\n\f\r ]*=[\t\n\f\r ]*)(?:"([^"]*)"|'([^']*)'|([^\t\n\f\r >]*)))?/y;
  let out = "", i = 0, m;
  while (i < source.length) {
    if ((m = from(TEXT, i))) { PIECES.push({ text: m[0] }); out += m[0]; i += m[0].length; continue; }
    if ((m = from(COMMENT, i))) { out += m[0].replace(/[^\n]/g, " "); i += m[0].length; continue; }
    if ((m = from(CLOSE, i))) {
      const tag = small(m[1]);
      if (tag !== m[1] || m[2].trim()) ODD.push({ at: i, what: `${m[0]} closes an element: write it </${tag}>, in small letters and with nothing after the name` });
      PIECES.push({ close: tag.toLowerCase() }); out += `</${tag}${m[2]}>`; i += m[0].length; continue;
    }
    if (!(m = from(OPEN, i))) {
      if (/[!?/]/.test(source[i + 1] || "")) ODD.push({ at: i, what: source.startsWith("<!--", i) ? "a comment that never closes, so the browser reads no more of the page: end it with -->" : `"${source.slice(i, i + 12)}" opens nothing a page has: a comment is <!-- words -->, and a less-than sign in words is &lt;` });
      out += "<"; i++; continue;
    }
    const tag = small(m[1]), at = i, names = new Map(), written = new Map(), odd = [];
    let read = "", p = i + m[0].length, closed = false;
    while (!closed) {
      const gap = from(GAP, p)[0]; p += gap.length; read += gap;
      if (source[p] === ">") { closed = true; p++; break; }
      if (p >= source.length) break;
      const a = from(ATTR, p), [all, name, eq = "", dbl, sgl, none] = a, key = small(name), value = dbl ?? sgl ?? none;
      if (none !== undefined && /^["']/.test(none)) break;
      if (!/^[\t\n\f\r ]+$/.test(gap) || key !== name || !/^[a-z][a-zA-Z0-9:._-]*$/.test(key) || none !== undefined || (eq && eq !== "=")) odd.push([key, `${all.slice(0, 60)} on <${tag}>${gap.includes("/") ? ", after a slash" : ""}: an attribute is written ${/^[a-z][a-zA-Z0-9:._-]*$/.test(key) ? key : "name"}="value", in small letters, its value in quotes, with a space before it and no slash`]);
      if (!names.has(key.toLowerCase())) { names.set(key.toLowerCase(), value); written.set(key.toLowerCase(), name); }
      read += key + eq + (none !== undefined || value === undefined ? value || "" : `"${value.replace(/"/g, "'")}"`); p += all.length;
    }
    if (!closed) { ODD.push({ at, what: `<${m[1]} never closes: a quote or its > is missing, so the browser takes what follows for part of it` }); out += source.slice(i); break; }
    if (tag !== m[1] || (!CAMEL.has(tag) && !/^[a-z][a-z0-9-]*$/.test(tag))) ODD.push({ at, tag, what: `<${m[1]}> is not how a tag is written: its name is in small letters, <${tag.replace(/[^a-zA-Z0-9-][\s\S]*/, "")}>, with a space before its first attribute` });
    for (const [name, what] of odd) ODD.push({ at, tag, name, what });
    PIECES.push({ tag: tag.toLowerCase(), attrs: read, names, written, at }); out += `<${tag}${read}>`; i = p;
    /* what stands in a script or a style element is no markup, whatever signs it holds */
    if (tag === "script" || tag === "style") {
      const end = source.slice(i).search(new RegExp(`</${tag}[\\t\\n\\f\\r />]`, "i")), text = end < 0 ? source.slice(i) : source.slice(i, i + end);
      if (end < 0) ODD.push({ at, what: `<${tag}> never closes: end it with </${tag}>` });
      if (tag === "script") SCRIPTS.push({ at: i, text });
      PIECES.push({ text }); out += text; i += text.length;
    }
  }
  return out;
})();

/* ---- the rules a page can be read for ---- */
const known = new Set([...read(ROOT, "src", "ambient.css").match(/\.amb-[a-zA-Z0-9_-]+/g)].map((c) => c.slice(1)).concat(["amb", "is-off", "is-error", "is-num", "is-day", "is-on", "is-over", "is-copied", "is-done", "is-now", "is-slow", "is-past", "is-today", "is-live", "is-seen", "is-flash"]));
const icons = new Set([...SPRITE.matchAll(/id="amb-([a-z-]+)"/g)].map((m) => m[1]));
const wrong = [];
const line = (i) => body.slice(0, i).split("\n").length;
for (const m of body.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/).filter(Boolean)) if (!known.has(c)) wrong.push(`line ${line(m.index)}: the class "${c}" is not in Ambient`);
/* in the page itself both are read off the tree, below; here, in the markup a script writes */
for (const s of SCRIPTS) for (const m of s.text.matchAll(/\sstyle\s*=|<style[\s>]/gi)) wrong.push(`line ${line(s.at + m.index)}: ${m[0][0] === "<" ? "a style element" : "a style attribute"} written by a script: the page adds no CSS of its own, so the script sets a class`);
/* a source's filing number, (#014), is no colour: nothing in a body can use one written that way. Nor is a character written by its
   number, &#160;, a filing number: the & before it says so */
for (const m of body.matchAll(/(?<![(&])#[0-9a-fA-F]{3,8}\b(?![^<]*<\/use>)|rgba?\(|hsla?\(|oklch\(/g)) if (!/^#amb-/.test(body.slice(m.index, m.index + 5))) wrong.push(/^#\d+$/.test(m[0]) ? `line ${line(m.index)}: a filing number written loose (${m[0]}): each stands in brackets of its own, (${m[0]}), so two read (#021) and (#022), never (#021, #022)` : `line ${line(m.index)}: a colour written out (${m[0]})`);
for (const m of body.matchAll(/href="#amb-([a-z-]+)"/g)) if (!icons.has(m[1])) wrong.push(`line ${line(m.index)}: no icon called "${m[1]}"`);
for (const m of body.matchAll(/<button\b([^>]*)>\s*<svg\b[^>]*>\s*<use[^>]*\/>\s*<\/svg>\s*<\/button>/g)) if (!/aria-label="[^"]+"/.test(m[1])) wrong.push(`line ${line(m.index)}: a button that holds only an icon has no aria-label`);
for (const m of body.matchAll(/<svg class="amb-icon[^"]*"(?![^>]*aria-hidden="true")/g)) wrong.push(`line ${line(m.index)}: an icon without aria-hidden="true"`);
/* a dash is one in a comment too, so these two read the file itself */
for (const m of source.matchAll(new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]", "g"))) wrong.push(`line ${line(m.index)}: an en or em dash`);
/* a dash by its name or its number is the same dash to whoever reads the page */
for (const m of source.matchAll(/&(?:[mn]dash;|#0*821[12](?![0-9])|#[xX]0*201[34](?![0-9a-fA-F]))/g)) wrong.push(`line ${line(m.index)}: an en or em dash, written by its name or its number (${m[0]}): write a comma, a colon or the word "to"`);
for (const m of body.matchAll(/<(html|head|body)\b/g)) wrong.push(`line ${line(m.index)}: a <${m[1]}> tag (write only what stands inside the page)`);
for (const m of body.matchAll(/<(input|select|textarea)\b([^>]*)>/g)) if (!/\sclass="[^"]*\bamb-/.test(m[2]) && !/type="hidden"/.test(m[2])) wrong.push(`line ${line(m.index)}: a bare <${m[1]}> (a field's control carries amb-input, a switch amb-switch, a file input amb-vh inside .amb-drop)`);
const count = (re) => (body.match(re) || []).length;
const h1 = count(/<h1\b/g), frames = count(/class="amb-frame[ "]/g);
if (h1 !== 1) wrong.push(`${h1} h1 headings: a page has one. On a board it is .amb-board__title and each screen's .amb-hero__title is an h2; on a page of one screen, and in a document, it is the .amb-hero__title`);
if (frames > 1 && !/class="amb-board[ "]/.test(body)) wrong.push(`${frames} frames and no board: two or more frames stand inside one <div class="amb-board">`);
if (count(/data-amb-toast\b/g) > 1) wrong.push("more than one toast: a page has one, after everything else, however many screens it shows");
body.split(/(?=<div class="amb-shell)/).slice(1).forEach((s, i) => {
  const docked = /\bamb-screen--docked\b/.test(s), dock = /class="amb-dock[ "]/.test(s);
  if (docked !== dock) wrong.push(`screen ${i + 1}: ${dock ? "it has a dock, so its .amb-screen takes amb-screen--docked (or the last row sits under the dock)" : "amb-screen--docked and no .amb-dock: take the class off"}`);
});
if (!/class="[^"]*\bamb-shell\b/.test(body)) wrong.push("no .amb-shell: a page is one or more shells");
for (const m of body.matchAll(/<div class="amb-shell[^"]*"(?![^>]*data-mood=)/g)) wrong.push(`line ${line(m.index)}: a shell with no data-mood`);
/* a mood or a theme the system has not got draws nothing of its own, and a shell's is written on the page's own ground as it stands */
for (const m of body.matchAll(/\sdata-mood="([^"]*)"/g)) if (!["lagoon", "flare", "dusk", "slate"].includes(m[1])) wrong.push(`line ${line(m.index)}: no mood called "${m[1]}": data-mood is lagoon, flare, dusk or slate`);
for (const m of body.matchAll(/\sdata-theme="([^"]*)"/g)) if (!["light", "dark"].includes(m[1])) wrong.push(`line ${line(m.index)}: no theme called "${m[1]}": data-theme is light or dark, and a page with none follows the device`);
/* ---- the page as a tree, for the rules that turn on what stands inside what ---- */
const VOID = new Set(["input", "br", "img", "hr", "use", "polyline", "polygon", "path", "circle", "rect", "line", "col", "wbr", "link", "meta", "base", "embed", "frame", "source", "track", "area"]);
const top = { tag: "#top", attrs: "", cls: [], kids: [] };
{
  let at = top;
  for (const x of PIECES) {
    if (x.close) { let up = at; while (up !== top && up.tag !== x.close) up = up.parent; if (up !== top) at = up.parent; continue; }
    if (!x.tag) { at.kids.push({ text: x.text }); continue; }
    const n = { tag: x.tag, attrs: x.attrs, names: x.names, written: x.written, cls: (x.names.get("class") || "").split(/\s+/).filter(Boolean), kids: [], parent: at, at: x.at };
    at.kids.push(n);
    if (!VOID.has(n.tag) && !/\/\s*$/.test(x.attrs)) at = n;
  }
}
const find = (n, test, out = []) => { for (const k of n.kids) if (k.tag) { if (test(k)) out.push(k); find(k, test, out); } return out; };
const is = (c) => (n) => n.cls.includes(c);
const els = (n) => n.kids.filter((k) => k.tag);
/* words standing loose in an element, outside any child of its own */
const loose = (n) => n.kids.some((x) => x.text !== undefined && x.text.trim());
/* 0.7.89: a link's words stand in one bare <span>, a layer over the taps of the links beside it. A body may leave it out: it is written below */
const wordsIn = (a) => { const k = els(a); return k.length === 1 && k[0].tag === "span" && !(k[0].attrs || "").trim() && !loose(a) ? k[0] : a; };
/* a table in a room or in a wide board's frame stands as its wrapper does, where the wrapper holds it alone */
const unit = (t) => { let u = t; while (u.parent && u.parent !== top && (u.parent.cls.includes("amb-room") || u.parent.cls.includes("amb-wide")) && els(u.parent).length === 1) u = u.parent; return u; };
/* the words inside an element, leaving out any child of the class named */
const said = (n, skip) => (n.text !== undefined ? n.text : n.kids.filter((k) => !(skip && k.tag && k.cls.includes(skip))).map((k) => said(k, skip)).join("")).replace(/\s+/g, " ").trim();
const attr = (n, a) => n.names?.get(a.toLowerCase());
const bad = (n, what) => wrong.push(`line ${line(n.at)}: ${what}`);
/* a rule that reads markup pages already carry warns for a version before it refuses, so a page built on the last version still builds */
const soon = [], warn = (n, what) => soon.push(`line ${line(n.at)}: ${what}`);
const open = (n) => `<${n.tag}${n.cls.length ? ' class="' + n.cls.join(" ") + '"' : ""}>`;
const DAY = "\\d{2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \\d{4}", DATE = new RegExp("\\b" + DAY + "\\b");

/* ---- the hour (rule 14): data-amb-hour stands beside a data-mood, on the shell, and turns any mood but slate ---- */
const hourly = (n) => /(?:^|\s)data-amb-hour(?=[\s=/]|$)/.test(n.attrs), HOURLY = find(top, hourly);
for (const n of HOURLY) {
  const mood = attr(n, "data-mood"), part = ["amb-thumb", "amb-card", "amb-chip"].find((c) => n.cls.includes(c));
  if (part) bad(n, `data-amb-hour on ${open(n)}: a ${part.slice(4)} keeps the mood it is given, whatever the hour. The hour turns the page, so it stands on the shell, beside its mood: <div class="amb-shell" data-mood="lagoon" data-amb-hour>`);
  else if (!n.cls.includes("amb-shell")) bad(n, `data-amb-hour on ${open(n)}: only a shell turns with the hour (an app's <html> in its own markup), so the whole page turns as one. Take it off here and put it on the shell, beside its mood: <div class="amb-shell" data-mood="lagoon" data-amb-hour>`);
  else if (!mood) bad(n, `data-amb-hour on ${open(n)}, which has no data-mood: the hour turns a mood, so it stands beside the one shown with no script and in print, on the shell: <div class="amb-shell" data-mood="lagoon" data-amb-hour>`);
  else if (mood === "slate") bad(n, `data-amb-hour on ${open(n)} written data-mood="slate": slate is the system at rest and never turns. Take data-amb-hour off, or write the mood the page shows with no script (lagoon, flare or dusk) and let the hour turn it`);
}

/* ---- the version (0.7.75): one attribute on a screen, three figures after a v ---- */
{
  const FIX = 'the app\'s version stands on its screen and the stylesheet draws it at the foot, on the right: <main class="amb-screen" data-amb-version="v2.0.0">';
  for (const n of find(top, (x) => /(?:^|\s)data-amb-version(?=[\s=/]|$)/.test(x.attrs))) {
    const v = attr(n, "data-amb-version");
    if (!n.cls.includes("amb-screen")) bad(n, `data-amb-version on ${open(n)}: ${FIX}`);
    else if (!/^v\d{1,3}(?:\.\d{1,3}){2}$/.test(v || "")) bad(n, `data-amb-version="${v || ""}": it is a v and three figures, major, minor and fix, with no words. ${FIX}`);
  }
}

/* ---- rule 1: no style, no handler (0.7.80), nothing from another origin, and no colour in an attribute. The page's own policy would refuse
   each, so the part would be drawn and do nothing. A link's address may go anywhere: it is opened by a person, not loaded by the page ---- */
const OTHER_PAGE = "a page shows no other page and no player. Say what it is and link to it: <a class=\"amb-link\" href=\"https://...\">Its name</a>", HEAD = "the builder writes the page's head, its styles and its icon. Take it out";
const MOVES = "the stylesheet moves things and nothing else does. Take it out";
const NO_TAG = { link: HEAD, meta: HEAD, base: HEAD, iframe: OTHER_PAGE, frame: OTHER_PAGE, object: OTHER_PAGE, embed: OTHER_PAGE, audio: OTHER_PAGE, video: OTHER_PAGE, source: 'a picture is one <img> with one src, "./photo.jpg" or data:image/...', font: "words take their size, face and colour from a class. Take it out and keep its words", animate: MOVES, set: MOVES, animatetransform: MOVES, animatemotion: MOVES };
const LOADS = ["src", "srcset", "poster", "background", "action", "formaction", "ping", "href", "xlink:href"], PAINTS = ["filter", "mask", "clip-path", "cursor", "marker", "marker-start", "marker-mid", "marker-end"], COLOURS = ["fill", "stroke", "color", "bgcolor", "stop-color", "flood-color", "lighting-color"];
/* an address as the browser reads it: a character written by its number or its name is that character, a tab or a line break inside is nothing */
const address = (v) => v.replace(/&#(?:x([0-9a-f]+)|(\d+));?/gi, (all, hex, ten) => { const c = hex ? parseInt(hex, 16) : +ten; return c < 0x110000 ? String.fromCodePoint(c) : all; })
  .replace(/&(colon|sol|bsol|Tab|NewLine);/g, (all, w) => ({ colon: ":", sol: "/", bsol: "\\", Tab: "", NewLine: "" })[w]).replace(/[\t\n\r]/g, "").replace(/^[\0-\x20]+/, "");
const AWAY = /^(?:[\\/]{2}|\\|(?!data:image\/)[a-z][a-z0-9+.-]*:)/i;
/* a srcset names several, each after a comma or a space; a picture in the page holds commas of its own */
const away = (name, v) => (name === "srcset" ? address(v.replace(/[\t\n\r]/g, " ")).replace(/data:image\/\S*/gi, "").split(/[\s,]+/) : [address(v)]).find((x) => AWAY.test(x));
for (const o of ODD) if (!(o.tag in NO_TAG) && !(o.name && /^(?:style$|on)/i.test(o.name))) wrong.push(`line ${line(o.at)}: ${o.what}`);
for (const n of find(top, () => true)) {
  if (n.tag === "style") bad(n, "a style element (a page adds no CSS of its own)");
  if (n.tag in NO_TAG) { bad(n, `a <${n.tag}>: ${NO_TAG[n.tag]}`); continue; }
  for (const [name, v = ""] of n.names) {
    if (name === "style") bad(n, `a style attribute on ${open(n)}: a part takes its look from its class. Take it off`);
    else if (/^on/.test(name)) bad(n, `${n.written.get(name)} on ${open(n)}: an attribute that runs a script is refused by the page's own policy, so it would do nothing. Take it off, give the element an id and listen for it in a <script> after the shell`);
    else if (COLOURS.includes(name)) bad(n, `a ${name} written on a <${n.tag}>: a mark takes its colour from its class and never from an attribute. The series are amb-series-1 to amb-series-4, in the order of the legend`);
    else if (PAINTS.includes(name) && /url\(\s*["']?(?!["']?\s*#)/i.test(address(v))) bad(n, `${name} on ${open(n)} points outside the page: it names a part of the same drawing, url(#its-id)`);
    else if (n.tag === "a" && /href$/.test(name)) { if (/^(?:javascript|vbscript|data):/i.test(address(v))) bad(n, `a link to "${v.slice(0, 40)}": a link goes to an address. What runs something is a <button>, listened for in a <script> after the shell`); }
    else if (LOADS.includes(name) && away(name, v)) bad(n, `${name}="${v.slice(0, 60)}" on <${n.tag}>: nothing on a page loads from or sends to another origin. ${n.tag === "script" ? "Write the script itself inside the page" : ["action", "formaction"].includes(name) ? "Take it off and listen for the press in a <script> after the shell" : 'A picture is a file beside the page ("./photo.jpg") or stands in it (data:image/...), and an address is given as a link, <a class="amb-link" href="https://...">Its name</a>'}`);
  }
}

/* ---- evidence: one of four words, and a source in one format ---- */
const LEVELS = ["0", "25", "50", "75", "100"], LEVEL_IS = '<span class="amb-claim amb-claim--estimate amb-claim--75">Estimate <span class="amb-claim__level">75% confident</span></span>, one of 0, 25, 50, 75 and 100';
const CLAIMS = { verified: "Verified", estimate: "Estimate", assumption: "Assumption", unverified: "Unverified" };
for (const n of find(top, is("amb-claim"))) {
  const kind = Object.keys(CLAIMS).filter((k) => n.cls.includes("amb-claim--" + k));
  /* 0.7.86: an Estimate or an Assumption may say how sure it is, one of five levels, straight after its word (the owner's rule of 11 Dec 2026) */
  const lv = els(n), at = lv[0], cls = LEVELS.filter((v) => n.cls.includes("amb-claim--" + v)), word = said(n, "amb-claim__level");
  if (at || cls.length) {
    const pc = at ? (/^(\d+)% confident$/.exec(said(at)) || [])[1] : undefined;
    if (lv.length !== 1 || at.tag !== "span" || at.cls.join(" ") !== "amb-claim__level" || find(at, () => true).length || !LEVELS.includes(pc) || n.kids.filter((x) => x.tag || x.text.trim()).pop() !== at || !/\s$/.test(source.slice(n.at, at.at))) bad(n, `an evidence word's level reads "${at ? said(at) : ""}": ${LEVEL_IS}`);
    else if (cls.length !== 1 || cls[0] !== pc) bad(n, `an evidence word that says ${pc}% confident with ${cls.length ? "amb-claim--" + cls.join(" and amb-claim--") : "no class for it"}: the mark is filled by the class, so the two say the same: ${LEVEL_IS}`);
    if (!["estimate", "assumption"].includes(kind[0])) bad(n, `a level on ${CLAIMS[kind[0]] || "an evidence word"}: Verified is certain and Unverified is not known, so only an Estimate or an Assumption carries one`);
  }
  if (kind.length !== 1 || word !== CLAIMS[kind[0]]) bad(n, `an evidence word reads "${word}": it is one of Verified, Estimate, Assumption, Unverified, written <span class="amb-claim amb-claim--verified">Verified</span> with the class and the word the same`);
}
{
  /* a page says how sure it is of all of them or of none, and one that says it holds no claim nobody has checked */
  const all = find(top, is("amb-claim")), sure = all.filter((n) => find(n, is("amb-claim__level")).length), bareClaim = all.find((n) => !sure.includes(n) && /amb-claim--(estimate|assumption)/.test(n.cls.join(" "))), loose = all.find(is("amb-claim--unverified"));
  if (sure.length && bareClaim) bad(bareClaim, `${said(bareClaim)} with no level on a page where others carry one: every Estimate and every Assumption says how sure it is, or none does. ${LEVEL_IS}`);
  if (sure.length && loose) bad(loose, "Unverified on a page that says how sure it is: there, what nobody has checked comes off the page, or it is an Assumption with its level (0% confident at the least)");
  for (const n of find(top, is("amb-claim__level"))) if (!n.parent.cls.includes("amb-claim")) bad(n, "a level outside an evidence word: " + LEVEL_IS);
}
const CITE = new RegExp("^[^,]+, (?:" + DAY + '|undated), ".+"( \\(#[\\w-]+\\))?$');
for (const n of find(top, is("amb-claim"))) {
  const next = n.parent.kids[n.parent.kids.indexOf(n) + 1];
  if (next && (next.tag || /^\S/.test(next.text))) bad(n, "an evidence word runs straight into what follows it: put a space after its </span>, or the two are read as one word");
}
for (const b of find(top, is("amb-basis"))) {
  const cl = find(b, is("amb-claim"));
  if (cl.length > 1) bad(b, "two evidence words in one basis: a basis gives one standing. What stands differently gets a basis of its own, or a finding");
  else if (cl.length && (cl[0].parent !== b || b.kids.slice(0, b.kids.indexOf(cl[0])).some((k) => k.tag || k.text.trim()))) bad(b, 'the evidence word opens its basis: <p class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> then what the figure rests on</p>');
}
{
  const filed = new Set(find(top, is("amb-cite")).map((n) => (/\(#([\w-]+)\)$/.exec(said(n)) || [])[1]).filter(Boolean)), told = new Set();
  const outside = (n) => { for (const k of n.kids) { if (k.tag) { if (!k.cls.includes("amb-cite")) outside(k); continue; }
    for (const m of k.text.matchAll(/\(#([\w-]+)\)/g)) if (!filed.has(m[1]) && !told.has(m[1]) && n !== top) { told.add(m[1]); bad(n, `(#${m[1]}) points at no source on the page: write the source whole once, <cite class="amb-cite">Name, DD Mon YYYY, "Subject" (#${m[1]})</cite>, and elsewhere its number alone`); } } };
  outside(top);
}
for (const n of find(top, is("amb-cite"))) if (!CITE.test(said(n))) bad(n, `a source reads "${said(n).slice(0, 60)}": write every one as Name, DD Mon YYYY, "Subject" (#id), for example Meridian Bank, 03 Nov 2026, "Indicative offer" (#014). The day has two digits, and a source that carries no date has the word undated in the date's place: never a date made up`);
/* on a slide and on a sheet, Verified is a claim somebody can check: it names a filed source, whole or by its
   number, or a record with its date */
for (const n of find(top, is("amb-claim--verified"))) {
  let scope = n.parent, held = false; for (let p = n.parent; p && p !== top; p = p.parent) { if (p.tag === "tr" && scope === n.parent) scope = p; if (p.cls.includes("amb-slide") || p.cls.includes("amb-paper")) held = true; }
  if (held && scope.tag !== "tr" && !find(scope, is("amb-cite")).length && !/\(#[\w-]+\)/.test(said(scope)) && !DATE.test(said(scope))) bad(n, 'Verified with nothing to check it against: follow it with the source, <cite class="amb-cite">Name, DD Mon YYYY, "Subject" (#014)</cite>, with the number of one written whole elsewhere on the page, (#014), or with a record and its date (Bank statement, 31 Oct 2026). What nobody can check is an Assumption or Unverified');
}

/* ---- column groups (0.7.43, G23): what the tables below read of them. A table's column heads are the cells of its last head row (a wide
   statement has the group head row over it); it is grouped when a cell carries data-amb-group, or a head spans columns. A
   head over several columns is <th scope="col" colspan="6"> (0.7.84): scope="colgroup" is not valid where the table has no <colgroup> ---- */
const GROUP_ATTR = /(^|\s)data-amb-group(\s|=|$)/, START_ATTR = /(^|\s)data-amb-group-start(\s|=|$)/;
const grouped = (n) => GROUP_ATTR.test(n.attrs || ""), started = (n) => START_ATTR.test(n.attrs || "");
const tableOf = (n) => { let t = n.parent; while (t && t !== top && t.tag !== "table") t = t.parent; return t && t !== top ? t : null; };
const headRows = (t) => find(t, (n) => n.tag === "tr" && n.parent.tag === "thead");
const colHeads = (t) => { const r = headRows(t); return r.length ? els(r[r.length - 1]).filter((c) => c.tag === "th") : []; };
const bandHead = (n) => n.tag === "th" && (attr(n, "scope") === "colgroup" || (attr(n, "scope") === "col" && attr(n, "colspan") !== undefined));
const isGrouped = (t) => find(t, (n) => grouped(n) || started(n) || bandHead(n)).length > 0;

/* ---- tables: a stack's labels; then the financial table, before and after, the action register ---- */
for (const t of find(top, is("amb-table"))) {
  const heads = colHeads(t), rows = find(t, (n) => n.tag === "tr" && n.parent.tag !== "thead");
  const stack = t.cls.includes("amb-table--stack"), figures = t.cls.includes("amb-table--figures"), compare = t.cls.includes("amb-table--compare"), register = t.cls.includes("amb-table--register");
  if (stack) for (const td of find(t, (n) => n.tag === "td" && !n.parent.cls.includes("amb-table__none"))) if (!attr(td, "data-label")) { bad(td, `a cell of an amb-table--stack with no data-label: every <td> carries data-label="its column's heading", word for word, or it has no label on a phone`); break; }
  const src = heads.findIndex((h) => said(h, "amb-explain__line") === "Source");
  if (src >= 0) for (const tr of rows) {
    const c = els(tr)[src];
    if (c && !find(c, is("amb-cite")).length && said(c) !== "None filed") { bad(c, `a cell under Source reads "${said(c).slice(0, 50)}": it holds a <cite class="amb-cite">, or the two words None filed where nothing is filed`); break; }
    if (find(tr, is("amb-claim--verified")).length && !find(tr, is("amb-cite")).length) { bad(tr, "a line reads Verified and names no source: what nobody can check against a filed source is an Assumption or Unverified"); break; }
  }
  if (figures || register) {
    if (!els(t).some((n) => n.tag === "caption" && said(n))) bad(t, "a table with no <caption>: its first child is <caption>What the table shows</caption>");
    for (const th of find(t, (n) => n.tag === "th")) if (!attr(th, "scope")) { bad(th, 'a <th> with no scope: scope="col" in the heading row, scope="row" at the start of a line'); break; }
  }
  if (figures) {
    const wide = t.cls.includes("amb-table--wide"), bands = wide && isGrouped(t);
    /* 0.7.43 (G23): in a wide frame with column groups the cap is the groups' (read below); outside one it stays at six. A figures table in a
       wide frame with no groups is refused (the review's L4): his A3 lets a table of figures scroll sideways only as a statement in groups */
    if (wide && !bands) bad(t, `a financial table in a wide frame with no column groups: a table of figures scrolls sideways only as a statement in column groups (the owner's A3 for Salt Desk's Financials, 24 Nov 2026). Stack it (amb-table--stack, six columns at most), or name its groups over their columns (a first head row of <th scope="col">, data-amb-group on each cell), up to three groups of six columns and a year`);
    else if (!bands && heads.length > 6) bad(t, `a financial table of ${heads.length} columns: six at most, so it never runs off the page. Split it in two, each with its own caption`);
    if (compare ? stack || heads.length !== 3 : heads.length > 3 && !stack && !wide) bad(t, compare ? "before and after is three columns (the measure, before, after) and never amb-table--stack" : "a financial table of more than three columns also takes amb-table--stack, so it reads on a phone");
    const numHeads = heads.filter(is("is-num"));
    if (!numHeads.length) bad(t, 'a financial table with no column of figures: class="is-num" goes on the <th> and every <td> of a column of numbers');
    const inCols = numHeads.every((th) => said(th, "amb-explain__line").includes(", ")) || (bands && heads.length > 0 && said(heads[0]).includes(", "));
    for (const tr of rows) {
      const nums = els(tr).filter((n) => n.tag === "td" && n.cls.includes("is-num")), head = els(tr).find((n) => n.tag === "th");
      if (nums.length && !inCols && !(head && said(head, "amb-table__sub").includes(", "))) { bad(tr, `a figure with no unit: put it in the column's heading ("Interest, MYR '000") or, where each line has its own, in the line's heading ("Rate, % p.a.")`); break; }
      const lettered = nums.find((td) => !/^([\d.,()+\- ]*|n\/a)$/.test(said(td, "amb-table__sub")));
      if (lettered) { bad(lettered, `a cell of figures reads "${said(lettered, "amb-table__sub")}": the unit goes in the heading, never in the cell, so the cell is the number alone (1,250.0). A cell of words drops is-num`); break; }
    }
    const frame = unit(t), kids = els(frame.parent), next = kids[kids.indexOf(frame) + 1];
    if (!next || !next.cls.includes("amb-basis")) bad(t, `a financial table with no basis: straight after ${frame === t ? "</table>" : frame.cls.includes("amb-room") ? "the room's </div>" : "the frame's </div>"} comes <p class="amb-basis">what the figures rest on, in one line</p>`);
  }
  if (register) {
    if (heads.map((h) => said(h, "amb-explain__line")).join("|") !== "Action|Owner|Due|State") bad(t, "an action register's four headings are Action, Owner, Due, State, in that order");
    if (!stack) bad(t, "an action register also takes amb-table--stack, so it reads on a phone");
    const TONE = { Overdue: "amb-chip--neg", Due: "amb-chip--warn", Open: "", Watch: "", Done: "amb-chip--pos" };
    for (const tr of rows) {
      const c = els(tr);
      if (c.length !== 4 || c[0].tag !== "th" || !said(c[0]) || !said(c[1]) || !DATE.test(said(c[2])) || !find(c[3], is("amb-chip")).some((x) => said(x))) { bad(tr, 'a line of the action register is <th scope="row">what</th>, then who (a name or a role), then the date as DD Mon YYYY, then its state as a word in an .amb-chip'); break; }
      const chip = find(c[3], is("amb-chip"))[0], word = said(chip), tone = chip.cls.filter((x) => x.startsWith("amb-chip--")).join(" ");
      if (word in TONE ? tone !== TONE[word] : false) { bad(tr, `the state ${word} is drawn another way here: one word, one look. <span class="amb-chip amb-chip--neg">Overdue</span>, <span class="amb-chip amb-chip--warn">Due</span>, <span class="amb-chip">Open</span>, <span class="amb-chip">Watch</span>, <span class="amb-chip amb-chip--pos">Done</span>. An action that is pressing and not yet late is Due`); break; }
      if (!(word in TONE)) TONE[word] = tone;
    }
  }
}

/* ---- 0.7.42 (G19): subtotal and group rows. A table may carry its blocks as one <tbody> each (0.7.47: any amb-table, not only a figures table); a block may open with a group row
   (the name of what the lines under it are) and end with a subtotal (a total of the lines above it, in the lines' own column). The one total
   stays the one <tr> in <tfoot>. A group row is one <th scope="rowgroup"> across every column; a subtotal is a line, opening with its name ---- */
const GROUP_IS = '<tbody><tr class="amb-table__group"><th scope="rowgroup" colspan="3">Cash against it</th></tr><tr><th scope="row">Collected in cash</th><td data-label="October, MYR \'000" class="is-num">398.2</td><td data-label="Year to date, MYR \'000" class="is-num">3,741.0</td></tr>...<tr class="amb-table__subtotal"><th scope="row">Still uncollected</th><td data-label="October, MYR \'000" class="is-num">8.0</td><td data-label="Year to date, MYR \'000" class="is-num">111.9</td></tr></tbody>';
for (const n of find(top, (x) => x.cls.includes("amb-table__group") || x.cls.includes("amb-table__subtotal"))) {
  const group = n.cls.includes("amb-table__group"), subtotal = n.cls.includes("amb-table__subtotal"), what = group ? "a group row" : "a subtotal";
  if (group && subtotal) { bad(n, "a row that is a group row and a subtotal both: a group row names the lines under it and a subtotal totals the lines above it. Each is a row of its own"); continue; }
  if (n.tag !== "tr") { bad(n, `${n.cls.find((c) => c.startsWith("amb-table__"))} on a <${n.tag}>: ${what} is a <tr> of a table, in a <tbody>: ${GROUP_IS}`); continue; }
  let table = n.parent; while (table && table !== top && table.tag !== "table") table = table.parent;
  if (!table || table === top || !table.cls.includes("amb-table")) { bad(n, `${what} outside an amb-table: it stands in <table class="amb-table amb-table--stack amb-table--figures"> (or any amb-table), in a <tbody> of its own block: ${GROUP_IS}`); continue; }
  if (n.parent.tag !== "tbody") { bad(n, `${what} in a <${n.parent.tag}>: it stands in a <tbody>, one for each block of the table. The one total of the table stays the one <tr> in <tfoot>: ${GROUP_IS}`); continue; }
  const lines = els(n.parent).filter((x) => x.tag === "tr"), at = lines.indexOf(n), cells = els(n), first = find(table, (x) => x.tag === "tr" && x.parent.tag === "thead")[0];
  if (group) {
    const th = cells.find((c) => c.tag === "th"), cols = first ? els(first).reduce((s, c) => s + (Number(attr(c, "colspan")) || 1), 0) : 0;
    if (at !== 0) bad(n, `a group row that is not first in its <tbody>: it names the lines under it, so it opens its block. Start a <tbody> of its own for it: ${GROUP_IS}`);
    if (cells.some((c) => c.tag === "td")) bad(n, `a group row that holds a <td>: it is one <th scope="rowgroup" colspan="${cols || "N"}"> across the table, and a line of figures is a row of its own`);
    else if (cells.length !== 1 || !th) bad(n, `a group row of ${cells.length} cells: it is one <th scope="rowgroup" colspan="${cols || "N"}"> across the table and nothing else`);
    if (th) {
      if (attr(th, "scope") !== "rowgroup") bad(th, `a group row's heading with ${attr(th, "scope") ? `scope="${attr(th, "scope")}"` : "no scope"}: it heads the rows under it, not a row, so it is <th scope="rowgroup" colspan="${cols || "N"}">`);
      if (!said(th)) bad(th, 'a group row with no name: <th scope="rowgroup" colspan="3">Cash against it</th>');
      if (th.cls.includes("is-num") || n.cls.includes("is-num")) bad(th, "a group row with is-num: its name is words, set at the start of the line. Drop is-num");
      if (cols && (Number(attr(th, "colspan")) || 1) !== cols) bad(th, `a group row's colspan reads ${attr(th, "colspan") || "nothing"}: it spans every column of the table, colspan="${cols}"`);
      /* 0.7.43 (G23): in a wide frame the row spans the whole table, so its name stands in one <span> that stays at the pinned column's edge as the frame scrolls sideways */
      if (table.cls.includes("amb-table--wide") && !find(th, is("amb-table__toggle")).length && (els(th).length !== 1 || els(th)[0].tag !== "span" || th.kids.some((x) => x.text !== undefined && x.text.trim()) || els(els(th)[0]).length)) bad(th, `a group row's name in a wide table with no <span> of its own: the row spans the whole table, and only a name inside one span stays in sight at the pinned column as the frame scrolls sideways, <th scope="rowgroup" colspan="${cols || "N"}"><span>Cash against it</span></th>`);
    }
  } else {
    const th = cells[0];
    if (at === 0) bad(n, `a subtotal that is the first row of its <tbody>: it totals the lines above it and there are none. A block's lines come first, the subtotal ends it: ${GROUP_IS}`);
    if (at > 0 && lines[at - 1].cls.includes("amb-table__subtotal")) bad(n, "two subtotals in a row: a subtotal totals the lines above it, and two together total nothing between them. A line of figures stands between, or the second is the next block's");
    if (!th || th.tag !== "th" || attr(th, "scope") !== "row" || !said(th)) bad(n, 'a subtotal that does not open with its name: <tr class="amb-table__subtotal"><th scope="row">Gross margin</th>, then a cell for each column as the lines above have');
    /* 0.7.42, the review's L4: a subtotal one cell short leaves its last column's rule undrawn and its figure under the wrong head */
    else {
      const cols = first ? els(first).reduce((s, c) => s + (Number(attr(c, "colspan")) || 1), 0) : 0, has = cells.reduce((s, c) => s + (Number(attr(c, "colspan")) || 1), 0);
      if (cols && has !== cols) bad(n, `a subtotal of ${has} cell${has === 1 ? "" : "s"} in a table of ${cols} columns: its name, then a cell for each column as the lines above have, so its rule runs the width of the table and each figure stands under its own head`);
    }
  }
}

/* ---- column groups (0.7.43, G23; his answer of 24 Nov 2026, "Yes, extend A3"): a wide table of figures keeps its columns in groups (months,
   quarters, halves, then the year), a first head row naming them over their columns and a rule at the start of each. The app chooses which
   group shows, setting hidden on the cells of a group it stands down. Up to three groups of six columns and a year, only in a wide frame ---- */
const GROUPS_IS = '<thead><tr><td></td><th scope="col" colspan="6" data-amb-group="months" data-amb-group-start>Months</th>...<th scope="col" colspan="1" data-amb-group="year" data-amb-group-start>Year</th></tr><tr><th scope="col">Line, MYR \'000</th><th scope="col" class="is-num" data-amb-group="months" data-amb-group-start>Jul</th><th scope="col" class="is-num" data-amb-group="months">Aug</th>...<th scope="col" class="is-num" data-amb-group="year" data-amb-group-start>CY 2026</th></tr></thead>, and every cell of a column below carries the attributes its head does';
for (const n of find(top, (x) => grouped(x) || started(x))) {
  const mark = grouped(n) && started(n) ? "data-amb-group and data-amb-group-start" : grouped(n) ? "data-amb-group" : "data-amb-group-start", table = tableOf(n);
  if (grouped(n) && !attr(n, "data-amb-group")) { bad(n, `data-amb-group with no name: data-amb-group="months", the group's own word, the same on every cell of its columns and on its head`); continue; }
  if (!table) { bad(n, `${mark} outside a table: column groups are marks on the cells of a wide statement, ${GROUPS_IS}`); continue; }
  if (!((n.tag === "th" || n.tag === "td") && n.parent.tag === "tr" && n.parent.parent && ["thead", "tbody", "tfoot"].includes(n.parent.parent.tag))) bad(n, `${mark} on a <${n.tag}>: it marks a cell of a wide statement, a <th> or a <td> in its head, lines or foot`);
}
for (const t of find(top, (x) => x.tag === "table" && isGrouped(x))) {
  const wide = t.cls.includes("amb-table--wide") && t.parent && t.parent.cls.includes("amb-wide"), gheads = find(t, bandHead);
  const marks = find(t, (x) => grouped(x) || started(x));
  if (!wide) { if (marks.length) bad(marks[0], `column groups on a table that is not wide: they stand only in a wide statement, <div class="amb-wide" role="region" aria-labelledby="stmt-cap" tabindex="0"><table class="amb-table amb-table--wide amb-table--figures">. Drop the marks, or put the table in its frame`); else bad(gheads[0], 'a group head row in a table with no column groups, and no wide frame to hold them: a head of <th scope="col"> stands only over the columns of a wide statement'); continue; }
  if (!t.cls.includes("amb-table--figures")) { bad(marks[0] || gheads[0], "column groups on a wide table that is not a figures table: a statement of figures carries them, <table class=\"amb-table amb-table--wide amb-table--figures\">, with its caption, its unit in the corner head and its basis. A price board or a lot table keeps one head row and no group marks"); continue; }
  const rowsH = headRows(t);
  if (rowsH.length > 2) { bad(rowsH[2], "a head of " + rowsH.length + " rows: a grouped statement has two, the group names, then the column heads"); continue; }
  const crow = rowsH[rowsH.length - 1], cols = (crow ? els(crow) : []).map((c) => ({ el: c, g: grouped(c) ? attr(c, "data-amb-group") : undefined, s: started(c) }));
  const once = new Set(), say = (k, n, what) => { if (!once.has(k)) { once.add(k); bad(n, what); } };
  const groups = [];
  for (const c of cols.slice(1)) {
    if (!c.g) { say("none", c.el, `a column of a grouped statement that belongs to no group: every column after the lines' own headings carries data-amb-group="its group", the year's too, as a group of one`); continue; }
    const last = groups[groups.length - 1], seen = groups.find((x) => x.key === c.g);
    if (last && last.key === c.g) last.cols.push(c);
    else if (seen) { say("apart" + c.g, c.el, `the "${c.g}" group's columns not side by side: a group is one run of columns, and the columns between belong to another. Put them together, or give the later ones a group of their own`); seen.cols.push(c); }
    else groups.push({ key: c.g, cols: [c] });
  }
  if (cols[0] && (cols[0].g !== undefined || cols[0].s)) bad(cols[0].el, "the lines' own headings column carrying a group mark: it belongs to no group, since it is the pinned column that names each line");
  if (!groups.length) { if (gheads.length) bad(gheads[0], "a group head row in a table with no column groups: its columns carry no data-amb-group, so there is nothing for the heads to name. Drop the row, or mark the groups on the cells, " + GROUPS_IS); continue; }
  for (const g of groups) g.cols.forEach((c, i) => {
    if (!i && !c.s) say("start" + g.key, c.el, `data-amb-group-start missing from the first column of the "${g.key}" group: its head and every cell of that column carry it, and it draws the rule`);
    if (i && c.s) say("second" + g.key, c.el, `data-amb-group-start on the ${i === 1 ? "second" : "later"} column of the "${g.key}" group: only a group's first column carries it, since it draws the rule that starts the group`);
  });
  for (const g of groups) if (g.cols.length > 6) say("six" + g.key, g.cols[6].el, `a group of ${g.cols.length} columns ("${g.key}"): six at most. Split it in two groups, or leave out what a reader does not need`);
  groups.forEach((g, i) => { if (g.cols.length === 1 && i < groups.length - 1) say("lone", g.cols[0].el, `a group of one column that is not last ("${g.key}"): only the year, last, stands alone; a group beside others holds two columns or more`); });
  /* the review's L6: the app's listener keeps the year shown by its name, so a last group of one is named "year", and "year" is one column, last */
  const lastG = groups[groups.length - 1];
  if (lastG.cols.length === 1 && lastG.key !== "year") say("yearname", lastG.cols[0].el, `a last group of one column named "${lastG.key}": the year, alone and last, is data-amb-group="year", the name the listener keeps shown whatever the reader chooses`);
  groups.forEach((g, i) => { if (g.key === "year" && (g.cols.length !== 1 || i !== groups.length - 1)) say("yearat", g.cols[0].el, `a "year" group of ${g.cols.length} column(s) that is ${i === groups.length - 1 ? "last" : "not last"}: the year is one column, last, since the listener keeps it shown whatever the reader chooses`); });
  const big = groups.filter((g) => g.cols.length > 1);
  if (big.length > 3) say("fourth", big[3].cols[0].el, `a fourth group of columns ("${big[3].key}"): up to three groups of six, then the year as a group of one, last. Leave a group out, or split the statement in two`);
  /* the group head row stands over the column heads: an empty corner, then each group's head in the columns' order */
  if (rowsH.length === 1) bad(rowsH[0], "column groups with no group head row naming them: a first head row stands over the column heads, " + GROUPS_IS);
  const grow = rowsH.length === 2 ? rowsH[0] : null;
  for (const h of gheads) if (grow && h.parent !== grow) say("outside", h, "a group head outside the group head row: the heads that name the groups are all in the first head row, over the column heads");
  if (grow) {
    const cells = els(grow), corner = cells[0], gh = cells.slice(1);
    if (!corner || corner.tag !== "td" || corner.kids.length || (Number(attr(corner, "colspan")) || 1) !== 1 || grouped(corner) || started(corner)) bad(corner || grow, "a group head row that does not open with the empty corner: <td></td>, one cell over the lines' own headings, before the first group's head");
    for (const h of gh) {
      if (h.tag !== "th" || attr(h, "scope") !== "col") say("hscope", h, `a group head that is not <th scope="col"> (scope="colgroup" is valid only in a table with a <colgroup>, which this one has not; it is ${h.tag === "th" ? (attr(h, "scope") ? `scope="${attr(h, "scope")}"` : "a <th> with no scope") : "a <" + h.tag + ">"}): ${GROUPS_IS}`);
      else if (!said(h)) say("hname", h, 'a group head with no name: <th scope="col" colspan="6" data-amb-group="months" data-amb-group-start>Months</th>');
      if (!grouped(h) || !started(h)) say("hmark", h, `a group head without ${!grouped(h) && !started(h) ? "data-amb-group and data-amb-group-start" : !grouped(h) ? "data-amb-group" : "data-amb-group-start"}: it carries both, the group's own word (the app hides the head with the group) and the start that draws its rule`);
    }
    const names = gh.map((h) => attr(h, "data-amb-group")), want = groups.map((g) => g.key);
    if (names.join("|") !== want.join("|")) bad(gh[0] || grow, `a group head row whose groups are not in the columns' order: it reads ${names.map((x) => x || "no group").join(", ") || "no group"}, and the columns run ${want.join(", ")}, one head for each group, in that order`);
    else gh.forEach((h, i) => { const n = groups[i].cols.length; if ((Number(attr(h, "colspan")) || 1) !== n) say("span" + i, h, `a group head whose colspan reads ${attr(h, "colspan") || "nothing"}: its group ("${groups[i].key}") runs ${n} column${n === 1 ? "" : "s"}, colspan="${n}"`); });
  }
  /* every cell below the heads carries the attributes of its column's head; a group row spans every column and carries none */
  for (const tr of find(t, (x) => x.tag === "tr" && x.parent.tag !== "thead")) {
    let at = 0;
    for (const c of els(tr)) {
      const span = Number(attr(c, "colspan")) || 1, col = span === 1 && !tr.cls.includes("amb-table__group") ? cols[at] : null;
      at += span;
      if (!col) { if (grouped(c) || started(c)) say("spanning", c, "a group mark on a cell that is no single column's (a group row, or a cell past the heads' columns): it carries none"); continue; }
      if (c.tag === "th" && at === 1) { if (grouped(c) || started(c)) say("first", c, "a group mark on a line's own heading: the pinned column belongs to no group"); continue; }
      if (grouped(c) ? attr(c, "data-amb-group") !== col.g : col.g !== undefined) say("cellgroup", c, `a cell whose group differs from its column head's: the head says ${col.g ? `"${col.g}"` : "no group"} and the cell ${grouped(c) ? `"${attr(c, "data-amb-group")}"` : "none"}. Every cell of a column carries the same data-amb-group as the column's head`);
      if (started(c) !== col.s) say("cellstart", c, `a cell whose data-amb-group-start differs from its column head's: the head ${col.s ? "carries it" : "does not"} and the cell ${started(c) ? "does" : "does not"}. A group's first column carries it in the head, every line and the foot, and no other column does`);
    }
  }
  const sorted = find(t, (x) => x.cls.includes("amb-explain") || x.cls.includes("amb-sort"));
  if (sorted.length) bad(sorted[0], "a head that explains itself or sorts in a table of column groups: the two head rows are pinned and the statement's lines stand in a fixed order, so its heads are plain words. Write what a column means in the table's basis");
}

/* ---- 0.7.47: the parts of a register. A group that folds, a brief line, a part with nothing in it, tables that share their heads, a reference.
   (The owner's words of 01 Dec 2026: a book with no reward starts folded; tables with the same column headers do not take different widths.) ---- */
const colsOf = (t) => { const first = find(t, (x) => x.tag === "tr" && x.parent.tag === "thead")[0]; return first ? els(first).reduce((s, c) => s + (Number(attr(c, "colspan")) || 1), 0) : 0; };
/* a group that folds: the group row's own words are one button, ambient.js turns its aria-expanded (an app with no ambient.js turns its own), the stylesheet hides or draws the part */
const TOGGLE_IS = '<tbody id="assoc-oil"><tr class="amb-table__group"><th scope="rowgroup" colspan="6"><button class="amb-table__toggle" type="button" aria-controls="assoc-oil" aria-expanded="false">Oil, 1 associate, no reward on this book</button></th></tr><tr>...the part\'s rows...</tr></tbody>';
for (const g of find(top, is("amb-table__group"))) {
  const tg = find(g, is("amb-table__toggle"));
  if (tg.length > 1) bad(tg[1], `${tg.length} toggles in one group row: a group row folds the one part it opens, so it holds one button. ${TOGGLE_IS}`);
}
/* every id on the page, counted: a toggle's part is named by an id that one element carries */
const idCounts = new Map();
for (const n of find(top, (x) => attr(x, "id"))) idCounts.set(attr(n, "id"), (idCounts.get(attr(n, "id")) || 0) + 1);
for (const b of find(top, is("amb-table__toggle"))) {
  const th = b.parent, tr = th && th.parent, part = tr && tr.parent, id = part && part.tag === "tbody" ? attr(part, "id") : undefined, ex = attr(b, "aria-expanded");
  if (b.tag !== "button") { bad(b, `amb-table__toggle on a <${b.tag}>: it is the group row's <button type="button">, ${TOGGLE_IS}`); continue; }
  const inTable = tableOf(b);
  if (inTable && inTable.cls.includes("amb-table--wide")) { bad(b, `a toggle in a wide table: a wide table keeps its columns and its lines in one frame and its parts do not fold, so the group row keeps its name in a <span>: <th scope="rowgroup" colspan="N"><span>Cash against it</span></th>`); continue; }
  if (attr(b, "type") !== "button") bad(b, `a toggle with ${attr(b, "type") ? `type="${attr(b, "type")}"` : "no type"}: it is <button type="button">, so it never sends a form`);
  if (ex !== "true" && ex !== "false") bad(b, `a toggle whose aria-expanded reads ${ex === undefined ? "nothing" : `"${ex}"`}: it is "false" while its part is folded and "true" while it is open, and ambient.js turns it on a tap (an app that carries no ambient.js turns its own)`);
  if (!th || th.tag !== "th" || attr(th, "scope") !== "rowgroup" || !tr || tr.tag !== "tr" || !tr.cls.includes("amb-table__group") || els(th).length !== 1 || loose(th)) { bad(b, `a toggle that is not the only thing in its group row's heading: it stands alone in <th scope="rowgroup" colspan="N"> of <tr class="amb-table__group">, ${TOGGLE_IS}`); continue; }
  if (!id || attr(b, "aria-controls") !== id) bad(b, `a toggle whose aria-controls reads ${attr(b, "aria-controls") ? `"${attr(b, "aria-controls")}"` : "nothing"}: it names its own <tbody>'s id, which is ${id ? `"${id}"` : "missing, so give the <tbody> an id"} (aria-controls="${id || "assoc-oil"}")`);
  if (id && idCounts.get(id) > 1) bad(b, `a toggle whose part's id "${id}" another element carries too: aria-controls names one <tbody>, and an id belongs to one element, so give each part an id of its own (assoc-oil, assoc-gas)`);
  if (!els(part).some((r) => r.tag === "tr" && r !== tr)) bad(b, 'a toggle on a part with no rows: there is nothing to fold. Drop the toggle, and say an empty part in a none row (<tr class="amb-table__none"><td colspan="N">None on this book.</td></tr>)');
  if (!said(b)) bad(b, "a toggle with no words: its words are the group row's name and what the part holds (Oil, 1 associate, no reward on this book)");
  else if (els(b).length) bad(b, "a toggle that holds more than words: the chevron is drawn by the part, so the button holds the group row's words alone, no icon and no tag");
}
/* a brief line: a stack that has no room for its columns draws each line as a Row, a title, one lead figure and what is left in a line or two */
const BRIEF_IS = '<table class="amb-table amb-table--stack amb-table--brief"><caption>...</caption><thead>...</thead><tbody><tr><th scope="row">AX1-ZED</th><td data-label="Sold, RM" class="is-num amb-table__lead">12,450.50</td><td data-label="Day" class="amb-table__bare">04 Nov 2026</td><td data-label="Paid, RM" class="is-num">6,000.00</td></tr>...</tbody></table>';
for (const t of find(top, is("amb-table--brief"))) {
  if (t.tag !== "table" || !t.cls.includes("amb-table")) { bad(t, `amb-table--brief on what is no amb-table: it is a modifier of the table itself, ${BRIEF_IS}`); continue; }
  if (!t.cls.includes("amb-table--stack")) bad(t, `amb-table--brief with no amb-table--stack: a brief line is what a stack becomes where it has no room for its columns, so a brief table is also amb-table--stack: ${BRIEF_IS}`);
  for (const tr of find(t, (r) => r.tag === "tr" && r.parent.tag === "tbody" && !r.cls.includes("amb-table__group") && !r.cls.includes("amb-table__none"))) {
    const heads = els(tr).filter((c) => c.tag === "th"), leads = els(tr).filter((c) => c.tag === "td" && c.cls.includes("amb-table__lead"));
    if (heads.length !== 1 || attr(heads[0], "scope") !== "row" || !said(heads[0])) bad(tr, `a line of a brief table with no title: it opens with its one <th scope="row">, the words that say what the line is (AX1-ZED), ${BRIEF_IS}`);
    if (leads.length !== 1) bad(tr, `a line of a brief table with ${leads.length} lead figures: exactly one cell is <td class="amb-table__lead">, the line's one figure, which trails at the right of its title: ${BRIEF_IS}`);
  }
}
for (const n of find(top, (x) => ["amb-table__lead", "amb-table__bare", "amb-table__spare"].some((c) => x.cls.includes(c)))) {
  const c = ["amb-table__lead", "amb-table__bare", "amb-table__spare"].find((k) => n.cls.includes(k)), t = tableOf(n);
  if (n.tag !== "td" || !t || !t.cls.includes("amb-table--brief")) { bad(n, `${c} on ${n.tag !== "td" ? `a <${n.tag}>` : "a cell of a table that is not amb-table--brief"}: it marks a <td> of a brief table (<table class="amb-table amb-table--stack amb-table--brief">), which is the only table that reads it`); continue; }
  if (c === "amb-table__lead" && (n.cls.includes("amb-table__bare") || n.cls.includes("amb-table__spare"))) bad(n, "a lead figure that is also bare or spare: it is the line's one figure, which trails beside the title and is never left out, so drop amb-table__bare or amb-table__spare");
}
/* a part with nothing in it says so in one line, in a row of its own */
const NONE_IS = '<tbody id="assoc-gas"><tr class="amb-table__group"><th scope="rowgroup" colspan="6">Gas, no associates</th></tr><tr class="amb-table__none"><td colspan="6">No associates on this book.</td></tr></tbody>';
for (const n of find(top, is("amb-table__none"))) {
  if (n.tag !== "tr") { bad(n, `amb-table__none on a <${n.tag}>: it is a <tr> of a table, ${NONE_IS}`); continue; }
  const t = tableOf(n);
  if (!t || !t.cls.includes("amb-table")) { bad(n, `a none row outside an amb-table: ${NONE_IS}`); continue; }
  if (n.parent.tag !== "tbody") { bad(n, `a none row in a <${n.parent.tag}>: it stands in a <tbody>, the part that has nothing in it: ${NONE_IS}`); continue; }
  const lines = els(n.parent).filter((r) => r.tag === "tr" && r !== n && !r.cls.includes("amb-table__group"));
  if (lines.length) bad(n, `a none row beside ${lines.length} line${lines.length === 1 ? "" : "s"}: it says its part has nothing in it, so it stands with its group row alone in its <tbody>, and a part that holds lines has no none row: ${NONE_IS}`);
  const cells = els(n), td = cells[0], cols = colsOf(t);
  if (cells.length !== 1 || td.tag !== "td") bad(n, `a none row of ${cells.length} cell${cells.length === 1 ? "" : "s"}${cells.length === 1 ? " that is no <td>" : ""}: it is one <td colspan="${cols || "N"}"> across the table and nothing else: ${NONE_IS}`);
  else {
    if (cols && (Number(attr(td, "colspan")) || 1) !== cols) bad(td, `a none row's colspan reads ${attr(td, "colspan") || "nothing"}: it spans every column of the table, colspan="${cols}"`);
    if (els(td).length || !said(td)) bad(td, "a none row that is not one line of words: it says what is not there (No associates on this book.), with no tag in it and no figure");
  }
}
/* tables that share their heads share their columns: where they follow each other they are one table, a part to a <tbody>; where something else stands between
   them, each is amb-table--even, a fixed layout in which a figure is 7rem and a day (is-day) 7.5rem, so the columns meet down the page at any width */
{
  const EVEN_IS = 'add amb-table--even to the class of the table, beside the others it has (<table class="amb-table amb-table--even">, and amb-table--stack too where it has three columns or more)';
  const headsOf = (t) => find(t, (x) => x.tag === "th" && x.parent.parent.tag === "thead"), groups = new Map();
  for (const n of find(top, is("amb-table--even"))) {
    if (n.tag !== "table" || !n.cls.includes("amb-table")) bad(n, `amb-table--even on what is no amb-table: it is a modifier of the table itself: ${EVEN_IS}`);
    else if (n.cls.includes("amb-table--wide")) bad(n, "amb-table--even on a wide table: a wide table sizes its columns by what they hold, in its own frame; amb-table--even is for a table that is not wide (a fixed layout reads one head row, and a statement in column groups has two)");
    else {
      const hs = headsOf(n);
      if (hs.length >= 3 && hs.some((h) => h.cls.includes("is-num") || h.cls.includes("is-day")) && !n.cls.includes("amb-table--stack")) bad(n, `an even table of ${hs.length} columns with a figure or a day in it and no amb-table--stack: below 720px a figure keeps its 7rem and a day its width, and the words are left a sliver, so it also takes amb-table--stack, which draws each line as labelled lines where there is no room: <table class="amb-table amb-table--stack amb-table--even">`);
    }
  }
  /* a wide table keeps its columns at every width, in its own frame, and sizes them by what they hold: it is no part of this rule */
  for (const t of find(top, (x) => x.tag === "table" && x.cls.includes("amb-table") && !x.cls.includes("amb-table--wide"))) {
    const heads = headsOf(t).map((h) => said(h, "amb-explain__line"));
    if (heads.length < 2) continue;
    const key = heads.join("|").toLowerCase();
    groups.set(key, [...(groups.get(key) || []), t]);
  }
  const nextTo = (a, b) => {
    const ua = unit(a), ub = unit(b);
    if (ua.parent !== ub.parent) return false;
    const ks = ua.parent.kids;
    return ks.slice(ks.indexOf(ua) + 1, ks.indexOf(ub)).every((k) => (k.tag === undefined ? !k.text.trim() : /^h[1-6]$/.test(k.tag)));
  };
  for (const ts of groups.values()) {
    if (ts.length < 2) continue;
    const names = headsOf(ts[0]).map((h) => said(h, "amb-explain__line")).join(", ");
    const joined = ts.filter((t, i) => i > 0 && nextTo(ts[i - 1], t));
    for (const t of joined) warn(t, `two tables with the same heads (${names}) stand next to each other: make them one table, a <tbody> to each part, each part opened by a group row (<tr class="amb-table__group"><th scope="rowgroup" colspan="${colsOf(t) || "N"}">Oil</th></tr>), so their columns share one set of widths`);
    if (!joined.length) for (const t of ts) if (!t.cls.includes("amb-table--even")) warn(t, `a table whose heads (${names}) another table of the page shares, set apart from it, with no amb-table--even: ${EVEN_IS}; do it on each of them, so their columns are as wide as each other's and meet down the page at any width`);
  }
  for (const n of find(top, is("is-day"))) {
    const t = tableOf(n);
    if (!["th", "td"].includes(n.tag) || !t || !t.cls.includes("amb-table--even")) bad(n, `is-day on ${["th", "td"].includes(n.tag) ? "a cell of a table that is not amb-table--even" : `a <${n.tag}>`}: it marks the <th> and every <td> of a day's column in a table that is amb-table--even, which gives it 7.5rem`);
  }
}
/* a reference that opens its record: an order's number, an account's code, its words and nothing else, a button or a link */
for (const n of find(top, is("amb-ref"))) {
  if (!["button", "a"].includes(n.tag)) { bad(n, `amb-ref on a <${n.tag}>: it is a <button type="button" class="amb-ref">DO-1042</button>, or an <a class="amb-ref" href="#order-1042">DO-1042</a> where it goes somewhere`); continue; }
  if (n.tag === "button" && attr(n, "type") !== "button") bad(n, `a reference with ${attr(n, "type") ? `type="${attr(n, "type")}"` : "no type"}: it is <button type="button" class="amb-ref">, so it never sends a form`);
  if (n.tag === "a" && !attr(n, "href")) bad(n, 'a reference that is a link with no href: <a class="amb-ref" href="#order-1042">, or a <button type="button" class="amb-ref"> where it acts and goes nowhere');
  if (!said(n) || els(n).length) bad(n, "a reference that is not words alone: the number or the code it names (DO-1042), with no icon and no tag, since the whole of it is the 44px tap");
}

/* ---- verdict, findings, steps, change marks, links ---- */
const verdicts = find(top, is("amb-verdict"));
if (verdicts.length > 1) bad(verdicts[1], "a second verdict: a page has one judgement. What else was found is a finding");
for (const v of verdicts) if (!els(v)[0] || !els(v)[0].cls.includes("amb-chip") || !said(els(v)[0]) || !find(v, is("amb-verdict__reading")).length) bad(v, 'a verdict is the judgement as a word, then one line that reads it: <span class="amb-chip amb-chip--pos">Proceed</span> then <p class="amb-verdict__reading">...</p>');
  else if (said(els(v)[0]).split(" ").length > 2) bad(v, `the verdict's word reads "${said(els(v)[0])}": one or two words (Proceed, Conditional, Hold, Decline). A judgement that holds on a condition is <span class="amb-chip amb-chip--warn">Conditional</span>, and the reading names the condition`);
const LEVEL = { High: "amb-chip--neg", Medium: "amb-chip--warn", Low: "" };
for (const f of find(top, is("amb-finding"))) {
  const c = els(f)[0], word = c && c.cls.includes("amb-chip") ? said(c) : "";
  if (!(word in LEVEL) || (LEVEL[word] ? !c.cls.includes(LEVEL[word]) : c.cls.some((x) => x.startsWith("amb-chip--")))) bad(f, 'a finding opens with its severity as a word: <span class="amb-chip amb-chip--neg">High</span>, <span class="amb-chip amb-chip--warn">Medium</span> or <span class="amb-chip">Low</span>, and no other word');
  if (!find(f, is("amb-finding__title")).length) bad(f, 'a finding with no title: after the severity comes <span class="amb-finding__title">what was found, in a line</span>');
  if (!f.parent.cls.includes("amb-findings")) bad(f, 'a finding outside a list: findings are <li class="amb-finding"> inside <ol class="amb-findings">');
}
/* 0.7.84: a list of steps that carries on from the one before it says so by its own start, one more than the last number there: nine steps at
   most in all, so 2 to 9 (the numbers src/ambient.css can start from) */
const NUMBERED = find(top, (n) => n.cls.includes("amb-steps") && !n.cls.includes("amb-steps--dated"));
NUMBERED.forEach((list, i) => {
  const s = attr(list, "start"), before = NUMBERED[i - 1];
  if (s === undefined) { list.last = els(list).length; return; }
  const want = before ? before.last + 1 : 0;
  list.last = want + els(list).length - 1;
  if (!before) bad(list, `steps that start at ${s} with no steps before them: start carries on a list above it, so the first list of a page takes none`);
  else if (s !== String(want) || want > 9) bad(list, `steps that start at ${s || "nothing"}: the list before them ends at ${want - 1}, so they carry on at ${want}${want > 9 ? ", and steps are nine at most in all: join some" : `, start="${want}"`}. Steps of their own take no start`);
});
for (const list of find(top, (n) => n.cls.includes("amb-steps--dated") && attr(n, "start") !== undefined)) bad(list, "a start on a timeline: its events carry dates and no numbers. Take it off");
for (const list of find(top, is("amb-steps"))) {
  const dated = list.cls.includes("amb-steps--dated"), path = list.cls.includes("amb-steps--path"), its = els(list);
  if (its.filter(is("is-now")).length > 1) bad(list, "more than one step is is-now: one stage is in hand at a time");
  for (const st of its) {
    if (!st.cls.includes("amb-step") || !find(st, is("amb-step__title")).length) { bad(st, 'each item of .amb-steps is <li class="amb-step"> holding <span class="amb-step__title">'); break; }
    if (st.cls.includes("is-done") && st.cls.includes("is-now")) bad(st, "a step is is-done or is-now, never both");
    if ((st.cls.includes("is-done") || st.cls.includes("is-now")) && !find(st, is("amb-chip")).some((x) => said(x))) bad(st, 'a step that is done or in hand says so in a word as well: end it with <span class="amb-chip amb-chip--pos">Done</span> or <span class="amb-chip amb-chip--warn">Now</span>');
    const long = find(st, is("amb-chip")).find((x) => said(x).split(" ").length > 3);
    if (long) bad(st, `a step's state reads "${said(long)}": three words at most (Done, Now, Next, To come). The rest goes in <span class="amb-step__text">`);
    const when = find(st, is("amb-step__date"))[0];
    if (!path && (dated ? !when || !DATE.test(said(when)) : when)) { bad(st, !dated ? 'a date in plain steps: a list of dated events is <ol class="amb-steps amb-steps--dated">' : !when ? 'an event of a timeline opens with its date: <time class="amb-step__date">05 Nov 2026</time>' : `a timeline's date reads "${said(when)}": a whole date with two digits for the day, <time class="amb-step__date">01 Jan 2027</time>. An event with no day known is not on a timeline: write plain steps, <ol class="amb-steps">, and its month in the step's text`); break; }
  }
}
const MARKS = { ins: "amb-new", mark: "amb-changed", del: "amb-removed" };
const marked = find(top, (n) => n.tag in MARKS || Object.values(MARKS).some((c) => n.cls.includes(c)));
for (const n of marked) if (!(n.tag in MARKS) || !n.cls.includes(MARKS[n.tag])) bad(n, 'a change mark is <ins class="amb-new"> for new words, <mark class="amb-changed"> for changed ones and <del class="amb-removed"> for removed ones, and nothing else');
if (marked.length && !find(top, is("amb-notice")).length) bad(marked[0], "change marks and no notice: say once, in an .amb-notice, which version they are measured against and what each mark means");
for (const a of find(top, (n) => n.tag === "a")) if (!a.cls.some((c) => c.startsWith("amb-"))) bad(a, 'a bare link: under 44px and in no colour of the system. Inside a sentence it is <a class="amb-link" href="https://...">two words or more</a>; on its own a row (<a class="amb-row">) or a quiet pill (<a class="amb-pill amb-pill--quiet amb-pill--sm">); a source is a <cite class="amb-cite">');

/* ---- data: a chart's drawing agrees with its figures, and the figures stand beside it as text ---- */
const num = (t) => (/^-?[\d,]*\.?\d+$/.test((t = String(t).trim().replace(/^\u2212/, "-"))) ? parseFloat(t.replace(/,/g, "")) : NaN);   /* a loss is written with the true minus or a hyphen */
const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const show = (n) => String(+(+n).toFixed(4));
const SERIES = ["amb-series-1", "amb-series-2", "amb-series-3", "amb-series-4"];
const seriesOf = (n) => SERIES.findIndex((c) => n.cls.includes(c));
const within = (n, c) => { for (let p = n.parent; p && p !== top; p = p.parent) if (p.cls.includes(c)) return p; return null; };
const words = (n, c) => { const x = find(n, is(c))[0]; return x ? said(x) : ""; };
/* 0.7.86: what a page that is read may hold in its sentences: a link and a footnote's call; and beside them, a quotation and a picture */
const READING = ["amb-prose", "amb-basis", "amb-notes", "amb-finding__text", "amb-step__text", "amb-disclose__text", "amb-figure__caption", "amb-blurb"];
const inWords = (n) => { for (let p = n.parent; p && p !== top; p = p.parent) if (READING.some((c) => p.cls.includes(c))) return p; return null; };
for (const a of find(top, is("amb-link"))) {
  const href = attr(a, "href") || "", w = said(a), beside = a.parent.kids.some((k) => k !== a && !k.tag && k.text.trim()) || els(a.parent).some((k) => k !== a && said(k));
  if (a.tag !== "a" || !/^(https:\/\/[^\s/]|mailto:[^\s@]+@|#[\w-]|\.{0,2}\/)/.test(href)) bad(a, `a link in a sentence that goes ${href ? `to "${href}"` : "nowhere"}: <a class="amb-link" href="https://...">, or a part of the page (#its-id), a page beside it (./plan.html) or an address to write to (mailto:)`);
  else if (href[0] === "#" && !find(top, (x) => attr(x, "id") === href.slice(1)).length) bad(a, `a link to ${href}, and nothing on the page has that id`);
  if (find(wordsIn(a), (x) => !["strong", "em", "code", "wbr"].includes(x.tag)).length || !w) bad(a, "a link in a sentence holds its words alone: no glyph and no picture");
  else if (/^(here|click here|this|link|this link|more|read more)$/i.test(w) || w.length < 5 || /^https?:/.test(w)) bad(a, `a link in a sentence reads "${w}": its words say where it goes, five letters or more (the harbour's tide table), never "here" and never the bare address`);
  if (!inWords(a) || !beside) bad(a, "a link in a sentence that stands outside one: amb-link goes among the words of a paragraph, a basis, a note or a caption. On its own a link is a row or a quiet pill");
  else if (within(a, "amb-slide") || within(a, "amb-paper")) bad(a, `a link on a ${within(a, "amb-slide") ? "slide" : "paper"}: nothing there is pressed. Name the source in a <cite class="amb-cite">`);
}
const CALL_IS = '<a class="amb-call" href="#note-1" id="call-1" aria-label="Note 1">1</a>', NOTE_IS = '<li id="note-1"><span>The words of the note.</span><a class="amb-notes__back" href="#call-1" aria-label="Back to note 1 in the text"><svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-back"/></svg></a></li>';
{
  const calls = find(top, is("amb-call")), lists = find(top, is("amb-notes")), list = lists[0], items = list ? els(list) : [];
  if (lists.length > 1) bad(lists[1], "two lists of notes: a page has one, the last thing in the document's body");
  if (list && (list.tag !== "ol" || !list.parent.cls.includes("amb-doc__body") || els(list.parent)[els(list.parent).length - 1] !== list || attr(list, "aria-label") === undefined)) bad(list, 'the notes are <ol class="amb-notes" aria-label="Notes">, the last thing straight in <div class="amb-doc__body">: after the last </section> and before the </div> that closes the body');
  if (calls.length && !list) bad(calls[0], 'a note called and no notes: the document\'s body ends with <ol class="amb-notes" aria-label="Notes">' + NOTE_IS + "</ol>");
  calls.forEach((c, i) => {
    const n = String(i + 1), sheet = !!within(c, "amb-paper");
    if (sheet ? c.tag !== "sup" || said(c) !== n || attr(c, "href") !== undefined : c.tag !== "a" || said(c) !== n || attr(c, "href") !== "#note-" + n || attr(c, "id") !== "call-" + n || attr(c, "aria-label") !== "Note " + n) bad(c, `the page's ${i ? "call " + n : "first call"} to a note reads "${said(c)}": notes are numbered in the order they are called, each called once: ${sheet ? `on a paper, where nothing is pressed, <sup class="amb-call">${n}</sup>` : CALL_IS.replace(/1/g, n)}`);
    if (!inWords(c)) bad(c, "a note called outside a sentence: a call stands straight after the words it is about, in a paragraph, a basis or a finding. Never in a heading, a tile's figure or a table of figures");
    if (/\s$/.test(source.slice(0, c.at))) bad(c, "a space before a note's call: it stands straight after the word or the full stop it follows, or it falls on the next line alone");
  });
  items.forEach((li, i) => {
    const n = String(i + 1), k = els(li), sheet = !!within(li, "amb-paper"), back = k[1], use = back && find(back, (x) => x.tag === "use")[0];
    if (li.tag !== "li" || attr(li, "id") !== "note-" + n || !k[0] || k[0].tag !== "span" || !said(k[0]) || li.kids.some((x) => !x.tag && x.text.trim()) || (sheet ? k.length !== 1 : k.length !== 2 || back.tag !== "a" || !back.cls.includes("amb-notes__back") || attr(back, "href") !== "#call-" + n || !attr(back, "aria-label") || !use || attr(use, "href") !== "#amb-back")) bad(li, `note ${n} is ${sheet ? `<li id="note-${n}"><span>The words of the note.</span></li>, with no way back on a paper` : NOTE_IS.replace(/note-1|call-1|note 1/g, (m) => m.slice(0, -1) + n)}`);
    if (i >= calls.length) bad(li, `note ${n} and nothing calls it: every note is called once, in the order of the list`);
  });
  if (list && calls.length > items.length) bad(calls[items.length], `a call to note ${items.length + 1} and the list holds ${items.length}`);
  for (const b of find(top, is("amb-notes__back"))) if (!within(b, "amb-notes")) bad(b, "a way back outside the notes: " + NOTE_IS);
}
const QUOTE_IS = '<figure class="amb-quote"><blockquote class="amb-quote__words">The words, exactly as said</blockquote><figcaption class="amb-quote__who">Name, who they are, 12 Nov 2026</figcaption></figure>';
for (const q of find(top, is("amb-quote"))) {
  const k = els(q), w = k[0] ? said(k[0]) : "";
  if (q.tag !== "figure" || k.length !== 2 || k[0].tag !== "blockquote" || !k[0].cls.includes("amb-quote__words") || k[1].tag !== "figcaption" || !k[1].cls.includes("amb-quote__who") || !w || !said(k[1])) { bad(q, "a quotation is " + QUOTE_IS); continue; }
  if (w.length > 240) bad(k[0], `a quotation of ${w.length} letters: 240 at most, the sentence that matters. The rest is told in the prose`);
  if (/^["\u201c\u2018']|["\u201d]$/.test(w)) bad(k[0], "a quotation written with its marks: the stylesheet draws them, so write the words alone");
  if (find(q, (x) => x.tag === "a" || x.tag === "button").length) bad(q, "a control in a quotation: " + QUOTE_IS);
  if (!q.parent.cls.includes("amb-stack") || within(q, "amb-slide")) bad(q, "a quotation stands in an <div class=\"amb-stack\"> of a document or a paper, never on a slide, whose title makes its point");
  const sec = within(q, "amb-sec") || within(q, "amb-doc__body"); if (sec && find(sec, is("amb-quote"))[1] === q) bad(q, "a second quotation in one section: one stands out, two are a list. Tell the other in the prose");
}
for (const n of find(top, (x) => x.cls.some((c) => c === "amb-quote__words" || c === "amb-quote__who"))) if (!n.parent.cls.includes("amb-quote")) bad(n, "a quotation's words outside one: " + QUOTE_IS);
const FIGURE_IS = '<figure class="amb-figure"><img class="amb-figure__img" src="./yard.jpg" width="1600" height="900" alt="What the picture shows, for a reader who cannot see it"><figcaption class="amb-figure__caption">What to notice in it.</figcaption></figure>';
for (const f of find(top, is("amb-figure"))) {
  const k = els(f), im = k[0], cap = k[1], src = im ? (attr(im, "src") || "").trim() : "", alt = im ? (attr(im, "alt") || "").trim() : "";
  if (f.tag !== "figure" || k.length !== 2 || im.tag !== "img" || im.cls.join(" ") !== "amb-figure__img" || cap.tag !== "figcaption" || !cap.cls.includes("amb-figure__caption") || !said(cap)) { bad(f, "a picture with its caption is " + FIGURE_IS); continue; }
  if (!src || /^(\w+:|\/\/|\\)/.test(src) && !/^data:image\/(png|jpeg|webp|avif|svg\+xml)[;,]/.test(src) || attr(im, "srcset") !== undefined) bad(im, `a picture from "${src.slice(0, 60)}": it is a file beside the page (./yard.jpg), or, for a page that is one file, data:image/jpeg;base64,... Nothing comes from another origin, and there is no srcset`);
  if (!/^[1-9]\d*$/.test(attr(im, "width") || "") || !/^[1-9]\d*$/.test(attr(im, "height") || "")) bad(im, "a picture with no size: width and height are its own pixels (width=\"1600\" height=\"900\"), so the page keeps its room before it loads");
  if (alt.length < 8) bad(im, `a picture whose alt reads "${alt}": it says what the picture shows, in a sentence, for a reader who cannot see it`);
  else if (alt.toLowerCase().replace(/\W+$/, "") === said(cap).toLowerCase().replace(/\W+$/, "")) bad(im, "a picture whose alt and caption are the same words: a reader hears them twice. The alt says what is in the picture, the caption what to notice");
  if (!f.parent.cls.includes("amb-stack") && !f.parent.cls.includes("amb-slide__body")) bad(f, 'a picture with its caption stands in a <div class="amb-stack"> or straight in a slide\'s body');
}
for (const n of find(top, (x) => x.cls.some((c) => c === "amb-figure__img" || c === "amb-figure__caption"))) if (!n.parent.cls.includes("amb-figure")) bad(n, "a part of a picture outside it: " + FIGURE_IS);
const box = (svg) => (attr(svg, "viewBox") || "").trim().split(/\s+/).map(Number);
/* a figure a reader sees carries its comma and its column's decimal places; a length an SVG reads carries neither comma nor unit */
const bare = (t) => /\d{4}/.test(String(t).trim().split(".")[0]);
const comma = (t) => { const [w, d] = String(t).trim().split("."); return w.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d === undefined ? "" : "." + d); };
const places = (t) => (String(t).trim().split(".")[1] || "").length;
const geo = (n, k) => { const t = attr(n, k) ?? ""; return /,/.test(t) ? NaN : num(t); };
const uncommaed = (n, t) => bad(n, `the figure ${t} is written without its comma: a reader sees ${comma(t)}. Only an SVG's height, width, x and points drop the comma`);
/* ---- places: a map read against its key; a distance and a time as a reader reads them ---- */
const FAR = /^([1-9]\d{0,2} m|[1-9]\.\d km|[1-9]\d+ km)$/, TAKES = /^((\d{1,2} h )?\d{1,2} min|\d{1,2} h) \S/;
const farFix = (t) => `a distance reads "${t}": metres under 1,000 (650 m), kilometres to one decimal under 10 (1.4 km), whole kilometres from 10 (57 km)`;
const takesFix = (t) => `a time reads "${t}": how long, then how, short: 8 min walk, 12 min drive, 33 min by train, 1 h 10 min by bus`;
const pts = (n) => (attr(n, "points") || "").trim().split(/\s+/).map((p) => p.split(",").map(Number));
/* the architecture map: lanes, then boxes, then roads, on a frame 320 units wide; its key and its table
   say in words what it draws, and agree with it */
const MARKER = (id) => `<defs><marker id="${id}" class="amb-diagram__head" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>`;
const heads = new Set();
const insideBox = (b, [x, y]) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + 44;
const inName = (l, [x, y], m = 0) => x > 16 - m && x < 20 + l.name.length * 7.5 + m && y > l.y + 3 - m && y < l.y + 23 + m;
const toRect = (b, [x, y]) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - 44));
function diagramOf(f, kids, dg) {
  const svg = els(dg)[0];
  if (els(dg).length !== 1 || svg.tag !== "svg" || !svg.cls.includes("amb-diagram__drawing")) return bad(dg, 'a diagram holds its drawing and nothing else: <div class="amb-diagram"><svg class="amb-diagram__drawing" viewBox="0 0 320 396" aria-hidden="true">');
  const vb = box(svg), H = vb[3];
  if (vb.length !== 4 || vb[0] !== 0 || vb[1] !== 0 || vb[2] !== 320 || !Number.isInteger(H) || H < 120 || H > 480 || attr(svg, "aria-hidden") !== "true") return bad(svg, `a diagram's drawing is <svg class="amb-diagram__drawing" viewBox="0 0 320 H" aria-hidden="true">: 320 units wide, so a phone draws it about 1:1, and H, its height, from 120 to 480. A system that needs more is two diagrams. Its viewBox here is "${attr(svg, "viewBox") || ""}"`);
  const parts = els(svg), defs = parts[0], id = defs && (/^<defs><marker id="([^"]*)"/.exec(body.slice(defs.at, defs.at + 80)) || [])[1];
  if (!defs || defs.tag !== "defs" || !id || !body.slice(defs.at).startsWith(MARKER(id))) return bad(defs || svg, `a diagram's drawing opens with its arrowhead, written exactly so, its id the diagram's own: ${MARKER("shop-head")}`);
  if (!/^[a-z][a-z0-9-]*-head$/.test(id) || heads.has(id)) return bad(defs, `the arrowhead's id is "${id}": a word of the diagram's own, then -head (shop-head), and no other diagram on the page uses it`);
  heads.add(id);
  const rest = parts.slice(1), kind = (n) => ["amb-diagram__lane", "amb-diagram__box", "amb-diagram__road"].findIndex((c) => n.tag === "g" && n.cls.includes(c));
  const odd = rest.find((n) => kind(n) < 0);
  if (odd) return bad(odd, `${open(odd)} in a diagram: after its arrowhead only <g class="amb-diagram__lane">, <g class="amb-diagram__box"> and <g class="amb-diagram__road"> stand in it, in that order. What a road carries is its row in the key, never a word on the drawing`);
  if (rest.some((n, i) => i && kind(n) < kind(rest[i - 1]))) return bad(svg, "a diagram draws its lanes first, then its boxes, then its roads, so an arrow stands over the box it reaches");
  const num = geo;
  /* lanes: full-width bands, one under the other, each with its name at its top left */
  const lanes = [];
  for (const g of rest.filter((n) => kind(n) === 0)) {
    const [r, t] = els(g), y = r ? num(r, "y") : NaN, h = r ? num(r, "height") : NaN;
    if (els(g).length !== 2 || r.tag !== "rect" || t.tag !== "text" || num(r, "x") !== 8 || num(r, "width") !== 304 || isNaN(y) || isNaN(h) || num(t, "x") !== 18 || num(t, "y") !== y + 13 || !said(t)) return bad(g, `a lane is a band across the drawing with its name at its top left: <g class="amb-diagram__lane"><rect x="8" y="${isNaN(y) ? 100 : y}" width="304" height="84"/><text x="18" y="${isNaN(y) ? 113 : y + 13}">Build</text></g>, the name at the rect's y and 13`);
    if (said(t).length > 20) return bad(t, `a lane's name reads "${said(t)}": 20 letters at most. It is the place: Laptop, Build service, Cloud`);
    if (y < 0 || y + h > H) return bad(g, `a lane that runs off the frame: from y ${y} to ${y + h}, inside 0 to ${H}`);
    lanes.push({ g, y, h, name: said(t) });
  }
  if (lanes.length < 1 || lanes.length > 4) return bad(svg, `a diagram of ${lanes.length} lanes: one to four places, each a band. More are two diagrams`);
  const order = [...lanes].sort((a, b) => a.y - b.y), over = order.find((l, i) => i && l.y < order[i - 1].y + order[i - 1].h);
  if (over) return bad(over.g, `the lane ${over.name} runs into the one above it: each band starts below the last one ends`);
  /* boxes: 44 units tall, inside one lane under its name, the words at its middle */
  const boxes = [];
  for (const g of rest.filter((n) => kind(n) === 1)) {
    const [r, nm, ln] = els(g), x = r ? num(r, "x") : NaN, y = r ? num(r, "y") : NaN, w = r ? num(r, "width") : NaN, mid = x + w / 2;
    if (!r || r.tag !== "rect" || isNaN(x) || isNaN(y) || num(r, "height") !== 44 || !(w >= 96 && w <= 288) || els(g).length > 3 || !nm || nm.tag !== "text" || !nm.cls.includes("amb-diagram__name") || (ln && (ln.tag !== "text" || !ln.cls.includes("amb-diagram__line")))) return bad(g, 'a box is <g class="amb-diagram__box"><rect x="16" y="132" width="112" height="44"/><text class="amb-diagram__name" x="72" y="147">Build job</text><text class="amb-diagram__line" x="72" y="162">Tests, ships</text></g>: 44 units tall, 96 to 288 wide, its name and at most one line');
    if (num(nm, "x") !== mid || num(nm, "y") !== y + (ln ? 15 : 22) || (ln && (num(ln, "x") !== mid || num(ln, "y") !== y + 30))) return bad(g, `a box's words stand at its middle: the name at x ${mid} and y ${y + (ln ? 15 : 22)}${ln ? `, the line at x ${mid} and y ${y + 30}` : ""} (the rect's x and half its width; its y and 15, and 30 for the line; a box with a name alone, its y and 22)`);
    const name = said(nm), line = ln ? said(ln) : "";
    if (!name || name.length > Math.floor((w - 12) / 8)) return bad(nm, `a box's name reads "${name}": ${Math.floor((w - 12) / 8)} letters at most in a box ${w} wide, or it runs over the box's edge on a phone. Shorten it, or widen the box (each 8 units is a letter more)`);
    if (ln && (!line || line.length > Math.floor((w - 12) / 7.2))) return bad(ln, `a box's line reads "${line}": ${Math.floor((w - 12) / 7.2)} letters at most in a box ${w} wide. What it is, in a few words; the rest goes in the key or the text`);
    const lane = lanes.find((l) => x >= 8 && x + w <= 312 && y >= l.y + 28 && y + 44 <= l.y + l.h);
    if (!lane) return bad(g, `the box ${name} stands in no lane: each box stands wholly inside one band, 28 units or more under its top, so it clears the band's name`);
    if (boxes.some((b) => b.name === name)) return bad(g, `two boxes called ${name}: a road's row names its boxes, so each name is said once`);
    const hit = boxes.find((b) => x < b.x + b.w && b.x < x + w && y < b.y + 44 && b.y < y + 44);
    if (hit) return bad(g, `the boxes ${hit.name} and ${name} overlap: move one`);
    boxes.push({ g, x, y, w, name, line, lane: lane.name });
  }
  if (boxes.length < 2 || boxes.length > 8) return bad(svg, `a diagram of ${boxes.length} boxes: two to eight. More is two diagrams, or boxes joined into one`);
  /* roads: right angles only, from the edge of one box to the edge of another, each with its number on it */
  const roads = [], segs = [];
  for (const g of rest.filter((n) => kind(n) === 2)) {
    const n = roads.length + 1, [pl, mk] = els(g), both = g.cls.includes("amb-diagram__road--both"), locked = g.cls.includes("amb-diagram__road--locked");
    const say = (what) => bad(g, `road ${n}: ${what}`);
    if (els(g).length !== 2 || pl.tag !== "polyline" || mk.tag !== "g" || !mk.cls.includes("amb-diagram__mark")) return say('a road is <g class="amb-diagram__road"><polyline points="72,176 72,232" marker-end="url(#shop-head)"/><g class="amb-diagram__mark"><circle cx="72" cy="204" r="12"/><text x="72" y="204">2</text></g></g>: its line, then its number');
    if (attr(pl, "marker-end") !== `url(#${id})` || (attr(pl, "marker-start") || "") !== (both ? `url(#${id})` : "")) return say(`its arrow: every road's polyline carries marker-end="url(#${id})"${both ? `, and a road both ways (amb-diagram__road--both) marker-start="url(#${id})" too` : ", and only a road both ways (amb-diagram__road--both) marker-start"}`);
    const p = pts(pl);
    if (p.length < 2 || p.some((q) => q.length !== 2 || q.some(isNaN) || q[0] < 0 || q[0] > 320 || q[1] < 0 || q[1] > H)) return say(`its points read "${(attr(pl, "points") || "").slice(0, 48)}": x,y pairs with a space between them, inside the frame, two at least`);
    if (p.some((q, i) => i && (q[0] !== p[i - 1][0]) === (q[1] !== p[i - 1][1]))) return say("a slant, or a point twice: a road runs across and down only, each leg straight across or straight down, turning at its points");
    const ends = [p[0], p.at(-1)].map((q, k) => {
      const nb = p[k ? p.length - 2 : 1], b = boxes.find((b) => ((q[0] === b.x || q[0] === b.x + b.w) && q[1] >= b.y && q[1] <= b.y + 44) || ((q[1] === b.y || q[1] === b.y + 44) && q[0] >= b.x && q[0] <= b.x + b.w));
      const back = b && [q[0] + Math.sign(nb[0] - q[0]), q[1] + Math.sign(nb[1] - q[1])];
      return b && toRect(b, back) > 0 ? b : null;
    });
    if (!ends[0] || !ends[1]) return say(`its ${!ends[0] ? "first" : "last"} point is not on a box's edge, reached from outside: a road starts on the edge of one box and ends on the edge of another (${boxes.map((b) => `${b.name} x ${b.x} to ${b.x + b.w}, y ${b.y} to ${b.y + 44}`).join("; ")})`);
    if (ends[0] === ends[1]) return say(`it starts and ends on ${ends[0].name}: a road runs between two boxes`);
    const mine = p.slice(1).map((q, i) => [p[i], q]);
    for (const [a, b] of mine) for (let s = 0; s <= 1; s += 1 / Math.max(2, 2 * Math.hypot(b[0] - a[0], b[1] - a[1]))) {
      const q = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], through = boxes.find((x) => insideBox(x, q)), name = lanes.find((l) => inName(l, q, 2));
      if (through) return say(`it runs through the box ${through.name}: draw it round, across and down`);
      if (name) return say(`it runs over the lane's name ${name.name}: move the road, or the lane's boxes, so the name stands clear`);
    }
    const cross = segs.find(([a, b]) => mine.some(([c, d]) => Math.min(a[0], b[0]) <= Math.max(c[0], d[0]) && Math.min(c[0], d[0]) <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= Math.max(c[1], d[1]) && Math.min(c[1], d[1]) <= Math.max(a[1], b[1])));
    if (cross) return say(`it crosses or touches road ${cross[2]}: two roads never meet, or the eye cannot tell which goes where. Move one`);
    const [c, t] = els(mk), cx = c ? num(c, "cx") : NaN, cy = c ? num(c, "cy") : NaN;
    if (els(mk).length !== 2 || c.tag !== "circle" || attr(c, "r") !== "12" || isNaN(cx) || isNaN(cy) || t.tag !== "text" || num(t, "x") !== cx || num(t, "y") !== cy || said(t) !== String(n)) return say(`its number is <g class="amb-diagram__mark"><circle cx="${isNaN(cx) ? 72 : cx}" cy="${isNaN(cy) ? 204 : cy}" r="12"/><text x="${isNaN(cx) ? 72 : cx}" y="${isNaN(cy) ? 204 : cy}">${n}</text></g>: its circle, r="12", and the road's number, ${n}, at the same point. Roads are numbered in the order they are drawn`);
    let along = -1, run = 0;
    for (const [a, b] of mine) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.max(0, Math.min(1, ((cx - a[0]) * (b[0] - a[0]) + (cy - a[1]) * (b[1] - a[1])) / (len * len))); if (along < 0 && Math.hypot(a[0] + (b[0] - a[0]) * s - cx, a[1] + (b[1] - a[1]) * s - cy) < 0.5) along = run + s * len; run += len; }
    if (along < 0) return say(`its number at ${cx},${cy} is not on its line: put the circle's cx,cy on one of its legs`);
    if (along < (both ? 28 : 16) || run - along < 28) return say(`its number stands ${Math.round(Math.min(along, run - along))} units from an end: 28 at least from an end with an arrow and 16 from a plain end, or the ring covers the arrow. Lengthen the road, or move the number`);
    const nearBox = boxes.find((b) => toRect(b, [cx, cy]) < 12), nearName = lanes.find((l) => inName(l, [cx, cy], 12));
    if (nearBox) return say(`its number at ${cx},${cy} covers the box ${nearBox.name}: a ring keeps 12 units clear of every box`);
    if (nearName) return say(`its number at ${cx},${cy} covers the lane's name ${nearName.name}: move it along its road`);
    const close = roads.find((r) => Math.hypot(r.cx - cx, r.cy - cy) < 28);
    if (close) return say(`its number stands ${Math.round(Math.hypot(close.cx - cx, close.cy - cy))} units from road ${close.n}'s: two rings keep 28 units between their centres`);
    mine.forEach(([a, b]) => segs.push([a, b, n]));
    roads.push({ g, n, from: ends[0], to: ends[1], both, locked, cx, cy, at: [p[0], p.at(-1)] });
  }
  if (roads.length < 1 || roads.length > 10) return bad(svg, `a diagram of ${roads.length} roads: one to ten. More is two diagrams`);
  for (const b of boxes) {
    const at = roads.flatMap((r) => r.at.filter((q, k) => (k ? r.to : r.from) === b).map((q) => [q, r.n]));
    const pair = at.flatMap((a, i) => at.slice(i + 1).map((c) => [a, c])).find(([a, c]) => Math.hypot(a[0][0] - c[0][0], a[0][1] - c[0][1]) < 16);
    if (pair) return bad(b.g, `roads ${pair[0][1]} and ${pair[1][1]} meet ${b.name} ${Math.round(Math.hypot(pair[0][0][0] - pair[1][0][0], pair[0][0][1] - pair[1][0][1]))} units apart: two ends on one box keep 16 units between them, or their arrows run into one`);
  }
  /* the key: a row a road, in its number's order, saying what travels and the key that opens it */
  const key = kids[kids.indexOf(dg) + 1];
  if (!key || key.tag !== "ol" || !key.cls.includes("amb-list--keyed")) return bad(f, 'a diagram with no key: straight after it comes <ol class="amb-list amb-list--keyed">, a row for each road in the order of its number. The drawing is never the only way in');
  const rows = els(key);
  if (rows.length !== roads.length) return bad(key, `the key has ${rows.length} rows and the diagram ${roads.length} roads: one row a road`);
  for (const [i, r] of roads.entries()) {
    const row = rows[i], k = els(row)[0], want = `${r.from.name} ${r.both ? "and" : "to"} ${r.to.name}`, title = words(row, "amb-row__title"), sub = words(row, "amb-row__sub"), names = find(row, is("amb-row__key"));
    const no = (what) => bad(row, `road ${r.n}'s row: ${what}`);
    if (!row.cls.includes("amb-row") || !k || !k.cls.includes("amb-key") || said(k) !== String(r.n)) return no(`it is <li class="amb-row">, opening with <span class="amb-key${r.locked ? " amb-key--locked" : ""}">${r.n}</span>, the road's number`);
    if (k.cls.includes("amb-key--locked") !== r.locked) return no(r.locked ? 'the road is locked (a key opens it), so its number is <span class="amb-key amb-key--locked">, filled as on the drawing' : 'the road is open, so its number is a plain <span class="amb-key">: amb-key--locked is for a road a key opens, amb-diagram__road--locked on the drawing');
    if (title !== want) return no(`its title reads "${title}": it is the road's two boxes, "${want}"${r.both ? " (a road both ways says and)" : ", the way its arrow runs"}`);
    if (!sub) return no('it says what travels and by what road in <span class="amb-row__sub">The code, by git push</span>');
    if (r.locked !== (names.length === 1) || names.length > 1) return no(r.locked ? 'a locked road ends its row with the key that opens it, named: <span class="amb-row__trail"><code class="amb-row__key">DEPLOY_TOKEN</code></span>' : "an open road with a key: a road a key opens is amb-diagram__road--locked on the drawing and amb-key--locked in the key, and has one key");
  }
  /* the table: every word on the drawing, a line a box, in the order they are drawn */
  const fig = kids.find(is("amb-chart__figures")), table = fig && els(fig).find((n) => n.tag === "table");
  const shape = 'after the key comes <details class="amb-chart__figures"><summary>The boxes in words</summary><table class="amb-table">, its head Box, Group, What it is, and a line a box: <th scope="row">Build job</th><td>Build</td><td>Tests, ships</td>';
  if (!fig || fig.tag !== "details" || !table) return bad(f, `a diagram whose words are only on the drawing: ${shape}`);
  const hd = find(table, (n) => n.tag === "th" && n.parent.parent.tag === "thead").map((h) => said(h, "amb-explain__line")), trs = find(table, (n) => n.tag === "tr" && n.parent.tag === "tbody");
  if (hd.join("|") !== "Box|Group|What it is" || trs.length !== boxes.length) return bad(table, `the boxes in words: ${shape}. The diagram has ${boxes.length} boxes and the table ${trs.length} lines`);
  trs.forEach((tr, i) => { const got = els(tr).map((c) => said(c)), b = boxes[i]; if (els(tr)[0].tag !== "th" || got.join("|") !== [b.name, b.lane, b.line].join("|")) bad(tr, `the table's line ${i + 1} reads [${got.join(", ")}] and the drawing's box ${i + 1} [${[b.name, b.lane, b.line].join(", ")}]: the same words, box by box in the order they are drawn`); });
}
function placeMap(f, kids, map) {
  const svg = els(map)[0], key = kids.find((k) => k.cls.includes("amb-list--keyed"));
  if (els(map).length !== 1 || svg.tag !== "svg" || !svg.cls.includes("amb-map__drawing")) { bad(map, 'a map holds its drawing and nothing else: <div class="amb-map"><svg class="amb-map__drawing" viewBox="0 0 320 240" aria-hidden="true">'); return; }
  if ((attr(svg, "viewBox") || "").trim() !== "0 0 320 240" || attr(svg, "aria-hidden") !== "true") bad(svg, 'a map\'s drawing is <svg class="amb-map__drawing" viewBox="0 0 320 240" aria-hidden="true">: every map has the same frame, x from the west edge (0) to the east (320) and y from the north (0) to the south (240), and the key reads it in words');
  const shapes = els(svg), SHAPE = { polygon: ["amb-map__water"], polyline: ["amb-map__water", "amb-map__road", "amb-map__street", "amb-map__route"], g: ["amb-map__mark"] };
  const odd = shapes.find((n) => !(SHAPE[n.tag] || []).some((c) => n.cls.includes(c)));
  if (odd) { bad(odd, `${open(odd)} in a map: only <polygon class="amb-map__water"> (a sea or a lake), a <polyline> that is amb-map__water (a river), amb-map__road, amb-map__street or amb-map__route, and <g class="amb-map__mark"> stand in it. A name is a row of the key, never a word on the drawing`); return; }
  const off = shapes.filter((n) => n.tag !== "g").find((n) => pts(n).length < (n.tag === "polygon" ? 3 : 2) || pts(n).some((p) => p.length !== 2 || p.some(isNaN) || p[0] < 0 || p[0] > 320 || p[1] < 0 || p[1] > 240));
  if (off) bad(off, `the points of ${open(off)} read "${(attr(off, "points") || "").slice(0, 48)}": x,y pairs with a space between them (0,150 100,140), x from 0 to 320 and y from 0 to 240, two pairs at least for a line and three for an area`);
  const marks = [], nums = [];
  let stay = null;
  for (const g of shapes.filter((n) => n.tag === "g")) {
    const [c, t] = els(g), st = g.cls.includes("amb-map__mark--stay"), x = c ? geo(c, "cx") : NaN, y = c ? geo(c, "cy") : NaN;
    if (!c || c.tag !== "circle" || attr(c, "r") !== "12" || isNaN(x) || isNaN(y) || els(g).length !== (st ? 1 : 2) || (!st && (t.tag !== "text" || geo(t, "x") !== x || geo(t, "y") !== y || !/^\d{1,2}$/.test(said(t))))) { bad(g, st ? 'the stay is <g class="amb-map__mark amb-map__mark--stay"><circle cx="84" cy="100" r="12"/></g>: one circle, r="12", and no number' : 'a place on a map is <g class="amb-map__mark"><circle cx="152" cy="98" r="12"/><text x="152" y="98">1</text></g>: its circle, r="12", and its number at the same point'); return; }
    if (st && stay) { bad(g, "a second stay on one map: the solid mark is where the reader stays, and a map has one. Another building is a numbered place"); return; }
    if (st) stay = [x, y]; else nums.push(+said(t));
    marks.push([x, y, g, st ? "the stay" : "place " + said(t)]);
  }
  if (!nums.length || nums.length > 12 || [...nums].sort((a, b) => a - b).some((v, i) => v !== i + 1)) bad(svg, `the places on the map are numbered [${nums.join(", ")}]: 1 to ${Math.max(1, nums.length)}, each once, and twelve at most. More than twelve places are two maps`);
  for (const [x, y, g, name] of marks) if (x < 18 || x > 302 || y < 18 || y > 222) { bad(g, `${name} stands at ${x},${y}, against the edge: a mark keeps 18 units clear of it (x from 18 to 302, y from 18 to 222), or its ring is cut on a narrow phone`); break; }
  const near2 = marks.flatMap((a, i) => marks.slice(i + 1).map((b) => [a, b, Math.hypot(a[0] - b[0], a[1] - b[1])])).find((p) => p[2] < 28);
  if (near2) bad(near2[1][2], `${near2[0][3]} and ${near2[1][3]} stand ${Math.round(near2[2])} units apart: two marks keep 28 units between their centres, or their rings run into each other on a phone. Move one, or leave one to the key alone`);
  const routes = shapes.filter((n) => n.cls.includes("amb-map__route"));
  if (routes.length > 1) bad(routes[1], "two routes on one map: a map draws one way, and a second way is a map of its own");
  const ends = routes[0] && [pts(routes[0])[0], pts(routes[0]).at(-1)];
  if (ends && ends.some((p) => !marks.some((m) => m[0] === p[0] && m[1] === p[1]))) bad(routes[0], `a route that does not run from mark to mark: its first point and its last are each a mark's cx,cy (${marks.map((m) => m[0] + "," + m[1]).join(" ")}), so the reader sees where it starts and where it ends`);
  /* the key: the stay first, then each place in the order of its number, then the route */
  if (!key || key.tag !== "ol" || !key.cls.includes("amb-list")) { bad(f, 'a map with no key: straight after the map comes <ol class="amb-list amb-list--keyed">, a row for each mark: the stay first, then each place by its number, then the route. The map is never the only way in'); return; }
  const want = [...(stay ? ["stay"] : []), ...[...nums].sort((a, b) => a - b).map(String), ...(routes.length ? ["route"] : [])];
  const rows = els(key).map((li) => (li.cls.includes("amb-row") ? li : els(li)[0] || li)), got = rows.map((r) => { const k = els(r)[0]; return !k || !k.cls.includes("amb-key") ? "?" : k.cls.includes("amb-key--stay") ? "stay" : k.cls.includes("amb-key--route") ? "route" : said(k); });
  if (got.join("|") !== want.join("|")) { bad(key, `the key reads [${got.join(", ")}] and the map holds [${want.join(", ")}]: one row for each mark, in that order, each opening with its key: <span class="amb-key amb-key--stay" aria-hidden="true"></span> for the stay, <span class="amb-key">1</span> for a place, <span class="amb-key amb-key--route" aria-hidden="true"></span> for the route`); return; }
  rows.forEach((r, i) => {
    const amount = find(r, is("amb-row__amount"))[0], time = find(r, is("amb-row__time"))[0], kind = got[i];
    if (!r.cls.includes("amb-row") || !words(r, "amb-row__title")) return bad(r, 'a row of the key is <li class="amb-row"> (or <li><a class="amb-row" href="..."> to open the place in a maps app): its key, then <span class="amb-row__text"> with the name in amb-row__title and what it is in amb-row__sub');
    if (kind === "stay" && (amount || time)) return bad(r, "a distance on the stay's row: the stay is where every distance is measured from, so its row has none");
    if (kind !== "stay" && stay && (!amount || !time)) return bad(r, `the row for ${kind === "route" ? "the route" : "place " + kind} says no distance: from the stay, each place and the route end with <span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">650 m</span><span class="amb-row__time">8 min walk</span></span>`);
    if (amount && !FAR.test(said(amount))) return bad(amount, farFix(said(amount)));
    if (time && !TAKES.test(said(time))) bad(time, takesFix(said(time)));
  });
  /* the places run nearest first, so the key reads outwards from the stay */
  const metres = (t) => { const m = /^([\d.]+) (k?m)$/.exec(t); return m ? +m[1] * (m[2] === "km" ? 1000 : 1) : NaN; };
  const far = rows.map((r, i) => [got[i], metres(words(r, "amb-row__amount"))]).filter(([k, v]) => /^\d+$/.test(k) && !isNaN(v));
  const back = far.findIndex((x, i) => i && x[1] < far[i - 1][1]);
  if (stay && back > 0) bad(key, `place ${far[back][0]} is ${far[back][1].toLocaleString("en-GB")} m away and place ${far[back - 1][0]} before it ${far[back - 1][1].toLocaleString("en-GB")} m: the places are numbered nearest first, so the key reads outwards from the stay. Number them again, on the map and in the key`);
}
for (const n of find(top, is("amb-hero__title"))) if (within(n, "amb-board") && n.tag !== "h2") bad(n, `a screen's title on a board is a <${n.tag}>: the board's own title is the page's one <h1>, so each screen's is <h2 class="amb-hero__title">`);
/* rule 12: a chart's colours are measured on the page's ground, a pane, a well, a sheet and a slide, never on a tile's glass or a raised face,
   where in dark its fourth series falls to 2.59:1 */
for (const f of find(top, is("amb-chart"))) {
  const on = ["amb-tile", "amb-card", "amb-menu"].find((c) => within(f, c));
  if (on) bad(f, `a chart inside .${on}: its colours do not hold there. A chart stands on the page's own ground (in a stack or a section), in an amb-pane, in a sheet or on a slide`);
}
/* on clear glass only the ink reads (the guide, section 5): a state's colour falls to 1.75:1 there */
for (const n of find(top, (x) => ["amb-pos", "amb-neg", "amb-warn"].some((c) => x.cls.includes(c)))) {
  const on = ["amb-mini", "amb-toast", "amb-tabbar", "amb-savebar", "amb-appbar"].find((c) => within(n, c));
  if (on) bad(n, `a state's colour inside .${on}: on clear glass only the ink reads. Take the class off and let the word say it: <span class="amb-mini__sub">Overdue</span>`);
}
for (const f of find(top, is("amb-chart"))) {
  const kids = els(f), cap = kids[0], plot = kids.find(is("amb-chart__plot")), shareBar = kids.find(is("amb-chart__share")), cal = kids.find(is("amb-cal")), leg = kids.find(is("amb-legend"));
  if (f.tag !== "figure" || !cap || cap.tag !== "figcaption" || !cap.cls.includes("amb-chart__title") || !said(cap, "amb-chart__note")) { bad(f, 'a chart with no title: a chart is <figure class="amb-chart"> and opens with <figcaption class="amb-chart__title">What is measured, its unit</figcaption>'); continue; }
  const map = kids.find(is("amb-map")), week = kids.find(is("amb-week")), dgm = kids.find(is("amb-diagram"));
  if ([plot, shareBar, cal, map, week, dgm].filter(Boolean).length !== 1) { bad(f, 'a chart holds one drawing, straight after its title: <div class="amb-chart__plot"> (bars or lines), <svg class="amb-chart__share"> (a share bar), <table class="amb-cal"> (a calendar strip), <div class="amb-map"> (a map), <div class="amb-diagram"> (an architecture map) or <ol class="amb-week"> (a week of open hours)'); continue; }
  if (map) placeMap(f, kids, map);
  if (week) weekOf(f, kids, week, leg);
  if (dgm) diagramOf(f, kids, dgm);
  if (!cal && !map && !dgm && !said(cap, "amb-chart__note").includes(", ")) bad(cap, `the chart's title reads "${said(cap, "amb-chart__note")}": it says what is measured, then a comma and the unit (Sales by month, MYR '000)`);
  if ((within(f, "amb-doc") || within(f, "amb-dash") || within(f, "amb-slide")) && !kids[kids.length - 1].cls.includes("amb-basis")) bad(f, 'a chart with no basis: its last child is <p class="amb-basis">, an evidence word and what the figures rest on, in one line');
  const keyed = (li, i) => { const k = find(li, is("amb-legend__key"))[0]; return k && seriesOf(k) === i && !!words(li, "amb-legend__name"); };
  if (plot) {
    const scale = els(plot).find(is("amb-chart__scale")), axis = els(plot).find(is("amb-chart__axis")), svg = els(plot).find(is("amb-chart__marks"));
    const fig = kids.find(is("amb-chart__figures")), table = fig && els(fig).find((n) => n.tag === "table");
    if (!fig || fig.tag !== "details" || !table || !els(fig).some((n) => n.tag === "summary" && said(n))) { bad(f, 'a chart with no figures as text: after the plot (and the legend) comes <details class="amb-chart__figures"><summary>The figures</summary><table class="amb-table">, a line for each point and a column for each series. Write <details class="amb-chart__figures" open> to show the table from the start'); continue; }
    if (!scale || !axis || !svg || svg.tag !== "svg") { bad(plot, 'a plot holds three things, in this order: <ol class="amb-chart__scale">, <svg class="amb-chart__marks"> and <ol class="amb-chart__axis">'); continue; }
    const names = find(table, (n) => n.tag === "th" && n.parent.parent.tag === "thead").map((h) => said(h, "amb-explain__line")).slice(1), rows = find(table, (n) => n.tag === "tr" && n.parent.tag === "tbody");
    const N = rows.length, point = (i) => said(els(rows[i])[0]), stacked = plot.cls.includes("amb-chart__plot--stacked"), signed = plot.cls.includes("amb-chart__plot--signed");
    /* 0.7.85: a line's missing figure is the words No figure in its cell, and the line breaks there; bars that stack end the table with their Total */
    const drawsLine = find(svg, (n) => n.tag === "polyline" && !n.cls.includes("amb-chart__ref")).length > 0, NONE = "No figure", none = (td) => said(td) === NONE;
    const cellsOf = (tr) => els(tr).slice(1), gapped = rows.some((tr) => cellsOf(tr).some(none));
    if (stacked) {
      const sum = names.length > 2 && names[names.length - 1] === "Total";
      if (!sum || names.length > 4 || drawsLine) { bad(plot, `bars that stack${drawsLine ? " are bars and never lines" : `: two or three series, then one last column headed Total (it has ${names.join(", ") || "none"})`}. The pieces of each bar are the series in the table's order, the first on zero, and the Total is what the whole bar is as tall as`); continue; }
      const wrongSum = rows.find((tr) => { const v = cellsOf(tr).map((td) => num(said(td))); return !v.some(isNaN) && !near(v[v.length - 1], v.slice(0, -1).reduce((s, x) => s + x, 0)); });
      if (wrongSum) { const v = cellsOf(wrongSum).map((td) => num(said(td))); bad(wrongSum, `${said(els(wrongSum)[0])}'s Total reads ${show(v[v.length - 1])} and its pieces add up to ${show(v.slice(0, -1).reduce((s, x) => s + x, 0))}`); continue; }
      names.pop();
    }
    const vals = rows.map((tr) => cellsOf(tr).slice(0, names.length).map((td) => (none(td) && drawsLine ? null : num(said(td)))));
    if (gapped && !drawsLine) { bad(plot, `"${NONE}" beside bars: a gap is a line's. A bar chart leaves the point out, or draws two charts`); continue; }
    if (gapped && names.some((_, k) => vals.filter((r) => r[k] !== null).length < 2)) { bad(table, `a series with fewer than two figures: a line needs two at least. Leave the series out, or say its one figure in words`); continue; }
    if (names.length < 1 || names.length > 4 || N < 2 || N > 12 || vals.some((r) => r.length !== names.length || r.some((v) => v !== null && isNaN(v))) || rows.some((tr) => cellsOf(tr).length !== names.length + (stacked ? 1 : 0)) || rows.some((tr) => els(tr)[0].tag !== "th")) { bad(table, 'a chart\'s figures are a table of 2 to 12 lines and 1 to 4 series: each line is <th scope="row"> its point, then one <td class="is-num"> for each series, holding the number alone (412.6). The unit is in the chart\'s title'); continue; }
    const plain = rows.flatMap((tr) => els(tr).slice(1)).find((td) => bare(said(td)));
    if (plain) uncommaed(plain, said(plain));
    names.forEach((nm, k) => { if (new Set(rows.filter((tr) => !none(els(tr)[k + 1])).map((tr) => places(said(els(tr)[k + 1])))).size > 1) bad(table, `the figures for ${nm} are written to different numbers of decimal places: every figure of one column takes the same (12,490.80 and 9,105.00, never 9,105)`); });
    const steps = els(scale).map((li) => said(li)), ticks = steps.map(num), topV = ticks[0], floor = ticks[ticks.length - 1], foot = steps[steps.length - 1];
    if (ticks.length < 3 || ticks.length > 6 || ticks.some(isNaN) || !(topV > floor) || ticks.some((t, i) => i && !near(ticks[i - 1] - t, (topV - floor) / (ticks.length - 1))) || steps.some((s) => s.length > 6)) { bad(scale, `the scale reads [${steps.join(", ")}]: three to six figures in equal steps, from the top of the axis down to its foot (500, 400, 300, 200, 100, 0), each six characters at most (15,000). Shorten larger numbers with the unit (MYR '000, MYR m)`); continue; }
    if (steps.some(bare)) { uncommaed(scale, steps.find(bare)); continue; }
    /* 0.7.39: a reference line (amb-chart__ref) is a polyline but no series; it is checked on its own below */
    const rects = find(svg, (n) => n.tag === "rect"), polys = find(svg, (n) => n.tag === "polyline"), refs = polys.filter(is("amb-chart__ref")), lines = polys.filter((n) => !n.cls.includes("amb-chart__ref")), g = els(svg)[0], vb = box(svg), a = geo;
    if (vb.length !== 4 || vb[0] || vb[1] || vb[2] !== N || !near(vb[3], topV - floor) || attr(svg, "preserveAspectRatio") !== "none") bad(svg, `the drawing's viewBox is "${attr(svg, "viewBox")}": it is the data's own, viewBox="0 0 ${N} ${show(topV - floor)}" preserveAspectRatio="none", as wide as the points are many (${N}) and as tall as the axis runs (${show(topV)} less ${show(floor)})`);
    const turn = /^translate\(0[ ,]+(-?[\d.]+)\)\s*scale\(1[ ,]+-1\)$/.exec(g && g.tag === "g" && els(svg).length === 1 ? (attr(g, "transform") || "").trim() : "");
    if (!turn || !near(+turn[1], topV)) bad(svg, `every mark of the drawing stands in one <g transform="translate(0 ${show(topV)}) scale(1 -1)">, the top of the axis in it: that turns the drawing the right way up, so a bar's height is its figure`);
    if (find(svg, (n) => !["g", "rect", "polyline"].includes(n.tag)).length) bad(svg, "only <g>, <rect> and <polyline> stand in a chart's drawing: no text, path, line or circle. Words stand outside it, in the scale, the axis, the legend and the table");
    if (els(axis).length !== N || els(axis).some((li) => !said(li) || said(li).length > (N > 8 ? 3 : 4))) bad(axis, `the axis has ${els(axis).length} labels for ${N} points: one <li> for each line of the table, four characters at most (May, Q3, 2027), and three when there are more than eight points (Jan, W9). The table carries the point's full name`);
    if (!rects.length === !lines.length) { bad(svg, 'a plot draws bars (<rect>) or lines (<polyline>), and one kind only: a series of lines across bars is not in the system. Draw two charts, or, for a target the bars are held against, one <polyline class="amb-chart__ref">'); continue; }
    /* 0.7.85: bars either side of zero: the scale runs on below it, one of its steps is 0 and carries the axis's own line */
    const below = rects.length > 0 && floor < 0, zeroAt = ticks.findIndex((t) => t === 0), zeroLis = els(scale).filter(is("amb-chart__zero")), lost = vals.flat().some((v) => v < 0);
    if (signed && !below) bad(plot, "amb-chart__plot--signed on a chart with nothing under zero: it is for bars whose scale runs below 0. Take the class off");
    else if (below && !lost) bad(scale, `a scale that runs down to ${foot} with no figure under zero: end it at 0`);
    else if (below && (topV <= 0 || zeroAt < 0)) bad(scale, `the scale reads [${steps.join(", ")}] and holds no 0: bars either side of zero stand on a line at 0, so 0 is one of the scale's equal steps (40, 20, 0, ${"\u2212"}20)`);
    else if (below && !signed) bad(plot, 'bars under zero: the plot is <div class="amb-chart__plot amb-chart__plot--signed">, so the line at 0 is drawn as the axis and the foot as one more line of the scale');
    if (zeroLis.length !== (below && zeroAt >= 0 ? 1 : 0) || (zeroLis[0] && said(zeroLis[0]) !== "0")) bad(scale, below ? 'the scale\'s 0 is <li class="amb-chart__zero">0</li>, once: it draws the line the bars stand on' : "amb-chart__zero on a scale that ends at 0: its foot is that line already, so take the class off");
    if (below && stacked) bad(plot, "bars that stack and a figure under zero: pieces of a whole are never less than nothing. Draw the series side by side, or two charts");
    if (floor > 0 && rects.length) bad(scale, `bars on an axis that starts at ${foot}: a bar is read by its length, so the scale of a bar chart ends at 0`);
    else if (floor !== 0 && !below && !said(cap).includes("starts at " + foot)) bad(cap, `the axis starts at ${foot} and the chart does not say so: put <span class="amb-chart__note">The axis starts at ${foot}, not zero.</span> inside the title`);
    if ((floor !== 0 && !rects.length) !== plot.cls.includes("amb-chart__plot--raised") && !(rects.length && floor !== 0)) bad(plot, floor !== 0 ? `the axis starts at ${foot}, so the plot is <div class="amb-chart__plot amb-chart__plot--raised">: its foot is then drawn as one more line of the scale and not as zero` : "amb-chart__plot--raised on an axis that starts at 0: take the class off. It is for a line chart whose scale ends above zero");
    const off = (stacked ? vals.map((r) => r.reduce((s, x) => s + x, 0)) : vals.flat()).find((v) => v !== null && (v > topV || v < floor));
    if (off !== undefined) bad(scale, `the figure ${off} is off the scale, which runs from ${foot} to ${steps[0]}: raise the top of the axis`);
    if (rects.length) {
      const B = stacked ? { at: names.map(() => 0.2), w: 0.6 } : { 1: { at: [0.2], w: 0.6 }, 2: { at: [0.14, 0.52], w: 0.34 } }[names.length], seen = new Set();
      /* where a bar starts: on zero, or on the piece under it; one under zero hangs from it, so it starts at its own figure */
      const foots = (i, s) => (stacked ? vals[i].slice(0, s).reduce((t, x) => t + x, 0) : Math.min(0, vals[i][s]));
      const barOf = (i, s) => `<rect class="${SERIES[s]}" x="${show(i + B.at[s])}" y="${show(foots(i, s))}" width="${B.w}" height="${show(Math.abs(vals[i][s]))}"/>`;
      if (!B) { bad(svg, `bars for ${names.length} series: a bar chart has one series, or two side by side. Three or four series are lines, or a table`); continue; }
      for (const r of rects) {
        const s = seriesOf(r), x = a(r, "x"), i = Math.floor(x + 1e-9), v = (vals[i] || [])[s];
        if (v === undefined || s >= names.length) { bad(r, `a bar that belongs to no figure (class="${r.cls.join(" ")}" x="${attr(r, "x")}"): there are ${N} points and ${names.length} series, so a bar's class is ${SERIES.slice(0, names.length).join(" or ")} and its x lies between 0 and ${N}. A colour that is not a series is not the system's`); break; }
        if (!near(a(r, "y"), foots(i, s))) { bad(r, stacked ? `a piece that does not stand on the one under it (y="${attr(r, "y")}"): the piece for ${point(i)}, ${names[s]} is ${barOf(i, s)}` : v < 0 ? `a bar that does not hang from zero (y="${attr(r, "y")}"): under zero a bar's y is its figure and its height the same figure with no sign, so the bar for ${point(i)}, ${names[s]} is ${barOf(i, s)}` : `a bar that does not stand on zero (y="${attr(r, "y")}"): every bar is y="0" and its height is its figure, so the bar for ${point(i)}, ${names[s]} is ${barOf(i, s)}`); break; }
        if (stacked && v === 0) { bad(r, `a piece drawn for a figure of 0 (${point(i)}, ${names[s]}): a piece of nothing is not drawn. Take the <rect> out`); break; }
        if (!near(a(r, "height"), Math.abs(v)) || !near(x, i + B.at[s]) || !near(a(r, "width"), B.w)) { bad(r, `the bar for ${point(i)}, ${names[s]} is drawn x="${attr(r, "x")}" width="${attr(r, "width")}" height="${attr(r, "height")}" and its figure is ${v}: write ${barOf(i, s)}`); break; }
        seen.add(i + ":" + s);
      }
      if (seen.size === rects.length && rects.length !== N * names.length - (stacked ? vals.flat().filter((v) => v === 0).length : 0)) bad(svg, `${rects.length} bars for ${N} points of ${names.length} series: one <rect> for each figure in the table`);
    } else {
      /* 0.7.85: a series with a gap is drawn in runs, one <polyline> a run, breaking at each point with no figure; a figure alone between two
         gaps is its point written twice, which draws a dot */
      const runs = names.flatMap((nm, k) => { const out = []; let run = null; vals.forEach((r, i) => { if (r[k] === null) run = null; else { if (!run) out.push(run = { k, nm, at: [] }); run.at.push(i); } }); return out; });
      const drawn = (r) => `<polyline class="${SERIES[r.k]}${r.at.length === 1 ? " amb-chart__dot" : ""}" points="${(r.at.length === 1 ? [r.at[0], r.at[0]] : r.at).map((i) => `${i + 0.5},${vals[i][r.k]}`).join(" ")}"/>`;
      if (gapped) {
        const at = runs.findIndex((r, i) => { const pl = lines[i], want = r.at.length === 1 ? [r.at[0], r.at[0]] : r.at, pts = pl ? (attr(pl, "points") || "").trim().split(/\s+/).map((p) => p.split(",").map(Number)) : []; return !pl || seriesOf(pl) !== r.k || pl.cls.includes("amb-chart__dot") !== (r.at.length === 1) || pts.length !== want.length || pts.some((p, j) => p.length !== 2 || !near(p[0], want[j] + 0.5) || !near(p[1], vals[want[j]][r.k])); });
        if (at >= 0 || lines.length !== runs.length) bad(lines[at] || svg, `a line with a gap is drawn in runs, breaking where the table says ${NONE}, so nothing joins two figures across it: write ${runs.map(drawn).join("")}. A figure alone between two gaps is its point twice, a dot`);
      } else if (lines.some(is("amb-chart__dot"))) bad(lines.find(is("amb-chart__dot")), `a dot on a line with no gap: amb-chart__dot is for a figure alone between two points that say ${NONE}`);
      else if (lines.length !== names.length) bad(svg, `${lines.length} lines for ${names.length} series: one <polyline> for each column of figures, in the columns' order`);
      else lines.forEach((pl, k) => {
        const pts = (attr(pl, "points") || "").trim().split(/\s+/).map((p) => p.split(",").map(Number));
        if (seriesOf(pl) !== k || pts.length !== N || pts.some((p, i) => p.length !== 2 || !near(p[0], i + 0.5) || !near(p[1], vals[i][k]))) bad(pl, `the line for ${names[k]} does not follow its figures: write <polyline class="${SERIES[k]}" points="${vals.map((r, i) => `${i + 0.5},${r[k]}`).join(" ")}"/>. One point for each line of the table: x is half way along its place (0.5, 1.5, 2.5) and y is the figure itself`);
      });
    }
    /* 0.7.39, the owner's word of 25 Nov 2026: bars out of focus, the values beside the bars, and a target line across them */
    const dims = rects.filter(is("amb-chart__dim")), focus = dims.length > 0 && names.length === 1;
    const dimElse = find(plot, (n) => n.cls.includes("amb-chart__dim") && n.tag !== "rect" && !(n.tag === "li" && n.parent.cls.includes("amb-chart__values")))[0];
    if (dimElse) bad(dimElse, "amb-chart__dim stands only on a bar (<rect>) and on its value: a line, a scale or an axis is never out of focus");
    if (dims.length && names.length !== 1) bad(dims[0], "bars out of focus (amb-chart__dim) are for a bar chart of one series: with two, the second series is already what the first is held against");
    else if (dims.length && dims.length === rects.length) bad(svg, "every bar is out of focus (amb-chart__dim): leave the bars that carry the point in full colour, and take the class off them");
    const shown = els(plot).find(is("amb-chart__values")), kidsOf = els(plot);
    if (shown) {
      const cells = rows.map((tr) => said(els(tr)[1] || tr)), lis = els(shown), byPoint = Array.from({ length: N }, (_, i) => rects.find((r) => Math.floor(a(r, "x") + 1e-9) === i));
      if (!rects.length || names.length !== 1) bad(shown, "values beside the bars (amb-chart__values) are for a bar chart of one series: with two series, or lines, the figures table carries them");
      else if (shown.tag !== "ol" || attr(shown, "aria-hidden") !== "true" || !(kidsOf.indexOf(svg) < kidsOf.indexOf(shown) && kidsOf.indexOf(shown) < kidsOf.indexOf(axis))) bad(shown, 'the values are <ol class="amb-chart__values" aria-hidden="true">, between the drawing and the axis: the table already says them to a reader who cannot see the bars');
      else if (lis.length !== N || lis.some((li, i) => said(li) !== cells[i])) bad(shown, `the values read [${lis.map((li) => said(li)).join(", ")}]: one <li> for each bar, in the axis's order, each written as its figure in the table: ${cells.map((c) => `<li>${c}</li>`).join("")}`);
      else if (lis.some((li) => said(li).length > (N > 8 ? 3 : 5))) bad(shown, `a value is too long to stand under its bar on a phone: with ${N} bars each is ${N > 8 ? "three" : "five"} characters at most (${N > 8 ? "999, 9.5" : "102.4, 9,999"}). Write the table in a larger unit (MYR '000, MYR m), or leave amb-chart__values out: the table carries the figures`);
      else { const off = lis.findIndex((li, i) => li.cls.includes("amb-chart__dim") !== !!(byPoint[i] && byPoint[i].cls.includes("amb-chart__dim"))); if (off >= 0) bad(lis[off], `the value for ${point(off)} is out of step with its bar: a value takes amb-chart__dim when, and only when, its bar does, so the two read together`); }
    }
    let rv = NaN;
    if (refs.length) {
      const R = refs[0], pts = (attr(R, "points") || "").trim().split(/\s+/).map((p) => p.split(",").map(Number));
      rv = pts[0] ? pts[0][1] : NaN;
      if (refs.length > 1) bad(refs[1], "two reference lines: a chart holds one target. Draw a second chart, or say the second figure in words");
      else if (!rects.length) bad(R, "a reference line (amb-chart__ref) is for bars: on a line chart a target is a series of its own, the same figure at every point");
      else if (seriesOf(R) >= 0) bad(R, "a reference line takes no series class: it is <polyline class=\"amb-chart__ref\">, drawn in the ink, so it never reads as one more series");
      else if (pts.length !== 2 || pts.some((p) => p.length !== 2 || isNaN(p[1])) || pts[0][0] !== 0 || pts[1][0] !== N || pts[0][1] !== pts[1][1] || !(rv > Math.max(0, floor) && rv <= topV)) bad(R, `the reference line is drawn points="${attr(R, "points")}": it runs level across the whole drawing at its figure, points="0,V ${N},V", with V above ${floor < 0 ? 0 : foot} and at most ${steps[0]}`);
      else if (els(g)[0] !== R) bad(R, "the reference line is the first mark in the <g>, so the bars stand in front of it and none is hidden behind the line");
    }
    const items = leg ? els(leg) : [], keyOf = (li) => find(li, is("amb-legend__key"))[0], isRef = (li) => !!(keyOf(li) && keyOf(li).cls.includes("amb-chart__ref"));
    const refLi = items.length && isRef(items[items.length - 1]) ? items[items.length - 1] : null, own = refLi ? items.slice(0, -1) : items;
    if (refs.length && !isNaN(rv)) {
      const named = refLi ? (words(refLi, "amb-legend__name").match(/-?[\d,]*\.?\d+/g) || []).map(num) : [];
      if (!refLi || !named.some((x) => near(x, rv)) || leg.cls.includes("amb-legend--lines")) bad(leg || f, `${refLi ? "the reference line's key does not say its figure" : "a reference line with no key"}: the legend, <ul class="amb-legend">, ends with <li><span class="amb-legend__key amb-chart__ref"></span><span class="amb-legend__name">Target, ${show(rv)}</span></li>, its name saying what the line is and the figure it stands at`);
    } else if (refLi || items.slice(0, -1).some(isRef)) bad(leg, "a reference line's key with no reference line in the drawing: take the key out, or draw <polyline class=\"amb-chart__ref\">");
    if (focus) {
      if (!leg || own.length !== 2 || !keyed(own[0], 0) || keyOf(own[0]).cls.includes("amb-chart__dim") || !keyed(own[1], 0) || !keyOf(own[1]).cls.includes("amb-chart__dim") || leg.cls.includes("amb-legend--lines"))
        bad(leg || f, `${leg ? "the legend does not say what is in focus" : "bars out of focus with no legend"}: after the plot comes <ul class="amb-legend"> holding <li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">what the bars in colour are (Short of target)</span></li><li><span class="amb-legend__key amb-series-1 amb-chart__dim"></span><span class="amb-legend__name">what the rest are (At or above target)</span></li>${refs.length ? ", then the reference line's key" : ""}. A colour never carries a meaning alone`);
    } else if (names.length > 1 || leg) {
      if (!leg || own.length !== names.length || own.some((li, i) => !keyed(li, i) || words(li, "amb-legend__name") !== names[i]) || leg.cls.includes("amb-legend--lines") !== !!lines.length)
        bad(leg || f, `${leg ? "the legend does not match the series" : "a legend missing"}: ${refs.length ? "a chart with a reference line" : "a chart of two or more series"} has, after its plot, <ul class="amb-legend${lines.length ? " amb-legend--lines" : ""}"> holding ${names.map((n, i) => `<li><span class="amb-legend__key ${SERIES[i]}"></span><span class="amb-legend__name">${n}</span></li>`).join("")}${refs.length ? ", then the reference line's key" : ""}: one for each series, named as the table's headings are, in their order${lines.length ? "" : ". amb-legend--lines is for lines only"}`);
    }
  }
  if (shareBar) {
    const items = leg ? els(leg) : [], vs = items.map((li) => num(words(li, "amb-legend__value"))), total = vs.reduce((s, v) => s + v, 0);
    if (!leg || items.length < 2 || items.length > 4 || vs.some((v) => isNaN(v) || v <= 0)) { bad(f, 'a share bar with no figures as text: after the bar comes <ul class="amb-legend"> of two to four pieces, each <li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">Wholesale</span><span class="amb-legend__value">206.3</span><span class="amb-legend__share">50%</span></li>, the figure a number alone. A fifth piece joins Everything else'); continue; }
    const rects = find(shareBar, (n) => n.tag === "rect"), vb = box(shareBar), a = geo, raw = items.map((li) => words(li, "amb-legend__value"));
    if (raw.some(bare)) uncommaed(leg, raw.find(bare));
    if (new Set(raw.map(places)).size > 1) bad(leg, `the pieces' figures are written to different numbers of decimal places (${raw.join(", ")}): every piece takes the same (4,746.50 and 2,997.80, never 2,997.8)`);
    if (shareBar.tag !== "svg" || vb.length !== 4 || vb[0] || vb[1] || !near(vb[2], total) || vb[3] !== 1 || attr(shareBar, "preserveAspectRatio") !== "none") bad(shareBar, `the share bar's viewBox is "${attr(shareBar, "viewBox")}": it is viewBox="0 0 ${show(total)} 1" preserveAspectRatio="none", as wide as its pieces add up to`);
    let x = 0;
    items.forEach((li, i) => {
      const r = rects[i], name = words(li, "amb-legend__name"), pct = words(li, "amb-legend__share"), is100 = Math.round((100 * vs[i]) / total) + "%";
      if (!keyed(li, i)) bad(li, `piece ${i + 1} of the legend is <li><span class="amb-legend__key ${SERIES[i]}"></span><span class="amb-legend__name">its name</span> and then its figure: the series run 1 to ${items.length} in the order the pieces are drawn, left to right`);
      else if (!r || seriesOf(r) !== i || !near(a(r, "x"), x) || !near(a(r, "width"), vs[i]) || a(r, "y") !== 0 || a(r, "height") !== 1) bad(r || shareBar, `the piece for ${name} is not as long as its figure, ${vs[i]}: write <rect class="${SERIES[i]}" x="${show(x)}" y="0" width="${vs[i]}" height="1"/>. Each piece starts where the one before it ends`);
      if (pct && pct !== is100) bad(li, `${name} is ${vs[i]} of ${show(total)}, which is ${is100}, and its share reads ${pct}: a share is written in whole percents, rounded`);
      x += vs[i];
    });
    if (rects.length !== items.length) bad(shareBar, `${rects.length} pieces drawn and ${items.length} in the legend: one <rect> for each`);
  }
  if (cal) {
    const days = find(cal, (n) => n.tag === "td" && (said(n) || els(n).length)), level = (n) => { const m = n && find(n, is("amb-cal__mark"))[0]; return m ? m.cls.filter((c) => c !== "amb-cal__mark").join(" ") || "none" : null; };
    if (cal.tag !== "table" || find(cal, (n) => n.tag === "th").length !== 7 || !days.length || find(cal, (n) => n.tag === "tr" && n.parent.tag === "tbody").some((tr) => els(tr).length !== 7)) bad(cal, 'a calendar strip is <table class="amb-cal">: seven <th scope="col"> (Mon to Sun), then a <tr> of seven <td> for each week. A day outside the month is an empty <td></td>');
    const used = new Set();
    for (const d of days) {
      if (find(d, is("amb-cal__mark")).length !== 1 || !words(d, "amb-vh") || !/^\s*\d{1,2}\s*$/.test((d.kids[0] || {}).text || "")) { bad(d, 'a day of the calendar is <td>14<span class="amb-cal__mark amb-cal__mark--2"></span><span class="amb-vh">49 orders</span></td>: its date, one mark, and its figure in words for a reader who cannot see the mark'); break; }
      used.add(level(d));
    }
    const keys = new Set((leg ? els(leg) : []).map((li) => (words(li, "amb-legend__name") ? level(li) : null)));
    if ([...used].some((u) => !keys.has(u))) bad(leg || f, `${leg ? "the legend leaves out a size of mark the calendar uses" : "a legend missing"}: under the calendar, <ul class="amb-legend"> says what each size of mark stands for, one <li><span class="amb-cal__mark amb-cal__mark--2"></span><span class="amb-legend__name">40 to 59</span></li> for each size used (the hollow mark, for none, has no second class)`);
    if (!find(cap, is("amb-chart__note")).length) bad(cap, 'a calendar that does not say its count: put the total in words inside the title, <span class="amb-chart__note">1,336 orders. None on the four Sundays.</span>');
  }
}
for (const p of find(top, is("amb-prov"))) {
  const home = within(p, "amb-tile") || within(p, "amb-chart") || within(p, "amb-pane") || within(p, "amb-stack");
  if (!home || !/provisional/i.test(said(home))) bad(p, 'a provisional figure that does not say so: the broken edge tells a reader nothing by itself. Say it in words in the same tile, or in the basis of the same chart or table, with the day it becomes final: <span class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> Provisional until the books close on 20 Nov 2026.</span>');
}
for (const t of find(top, is("amb-tiles"))) {
  const k = els(t), lead = k.filter(is("amb-tile--lead")), strip = t.cls.includes("amb-tiles--strip");
  if (lead.length > 1 || (lead.length && (k[0] !== lead[0] || strip))) bad(t, "the large figure is one tile, the first of its tiles, and never in a rates strip: a page is about one number");
  if (strip && find(t, (n) => n.cls.includes("amb-pos") || n.cls.includes("amb-neg") || n.cls.includes("amb-warn")).length) bad(t, 'a move in a rates strip is coloured: higher is good for a deposit and bad for a loan, so a rate\'s move is said in words and takes amb-muted (<span class="amb-tile__delta amb-muted">75 bp lower than September</span>)');
  /* 0.7.41 (G16): a tile's change is one tone, and the tone has words to agree with */
  for (const d of find(t, is("amb-tile__delta"))) {
    const tones = ["amb-pos", "amb-neg", "amb-warn", "amb-muted"].filter((c) => d.cls.includes(c));
    if (tones.length > 1) bad(d, `a tile's change carries two tones (${tones.join(" and ")}): it takes one, the one its words agree with`);
    if (tones.length && !said(d)) bad(d, "a tone on a tile's change with no words: colour never stands alone. Say the change in words, <span class=\"amb-tile__delta amb-warn\">43 minutes, near the limit</span>");
  }
  if (strip && (k.length < 3 || k.length > 9 || !k[k.length - 1].cls.includes("amb-basis") || k.slice(0, -1).some((x) => !x.cls.includes("amb-tile")))) bad(t, 'a rates strip is two to eight .amb-tile and then, as its last child, one <p class="amb-basis"> for them all: whose rates they are and as at when');
}

/* ---- a dashboard: one shell, the headline, then tiles and panes in one grid ---- */
const dashes = find(top, is("amb-dash"));
if (dashes.length) {
  const dash = dashes[0], lede = find(top, is("amb-hero--doc"))[0], h = lede && find(lede, (n) => n.tag === "h1" && n.cls.includes("amb-hero__title"))[0];
  if (dashes.length > 1 || find(top, is("amb-doc")).length || find(top, is("amb-sec")).length) wrong.push('a page is a document or a dashboard, not both, and a dashboard has one <div class="amb-dash">: a chart in a document goes inside a section\'s <div class="amb-stack">');
  if (frames || count(/class="[^"]*\bamb-shell\b/g) !== 1 || !dash.parent.cls.includes("amb-screen")) wrong.push('a dashboard is one .amb-shell with no .amb-frame and no board: <div class="amb-dash"> stands straight in the screen, after the headline');
  if (!h) wrong.push('a dashboard with no headline: its screen opens with <header class="amb-hero amb-hero--doc amb-mesh"> holding the page\'s <h1 class="amb-hero__title">');
  else if (said(h).split(" ").length < 4) bad(h, `the headline reads "${said(h)}": it states what the figures say, as a sentence (October sales reached MYR 412,600.00, 11.8% up on last October), not the name of the subject. The subject goes in the chip above it`);
  for (const k of els(dash)) {
    const c = els(k), sizes = k.cls.filter((x) => /^amb-pane--/.test(x));
    if (k.cls.includes("amb-tiles")) continue;
    if (k.tag !== "section" || !k.cls.includes("amb-pane")) { bad(k, `${open(k)} stands straight in the dashboard: only .amb-tiles and <section class="amb-pane"> do. Put it inside a pane`); continue; }
    if (!c[0] || c[0].tag !== "h2" || !c[0].cls.includes("amb-pane__title") || !said(c[0])) bad(k, 'a pane with no heading: its first child is <h2 class="amb-pane__title">What the pane shows, as a short sentence</h2>');
    else if (c.length < 2) bad(k, "a pane that is only a heading: it holds one job (a chart, a table and its basis, a list), or it goes");
    if (sizes.length > 1) bad(k, `a pane of two sizes (${sizes.join(", ")}): a pane is a third of the width, or takes one of amb-pane--half, amb-pane--wide (two thirds) and amb-pane--full`);
  }
  if (!els(dash).length) bad(dash, "an empty dashboard");
  if (/data-amb-toast\b/.test(body) && !/data-amb-copy\b/.test(body)) wrong.push("a toast and nothing that shows one: a dashboard carries the toast only when something on it copies (data-amb-copy). Take the toast out");
  for (const t of find(dash, is("amb-tile"))) if (!t.parent.cls.includes("amb-tiles--strip") && !find(t, is("amb-basis")).length) { bad(t, 'a figure with no basis: on a dashboard every tile ends with <span class="amb-basis">what the figure rests on, in one line</span>'); break; }
}

/* ---- a document: one shell, the finding as its headline, sections that each open with a heading ---- */
const docs = find(top, is("amb-doc")), secs = find(top, is("amb-sec")), lede = find(top, is("amb-hero--doc"))[0];
if (!dashes.length && (docs.length || secs.length || lede)) {
  const doc = docs[0];
  if (docs.length !== 1) wrong.push(`${docs.length} .amb-doc: a document is one <div class="amb-doc"> after its headline, holding the contents and <div class="amb-doc__body">`);
  if (frames || count(/class="[^"]*\bamb-shell\b/g) !== 1) wrong.push("a document is one .amb-shell with no .amb-frame and no board: it fills the window and its screen scrolls");
  const h = lede && find(lede, (n) => n.tag === "h1" && n.cls.includes("amb-hero__title"))[0];
  if (!h) wrong.push(`a document with no headline: its screen opens with <header class="amb-hero amb-hero--doc amb-mesh"> holding the page's <h1 class="amb-hero__title">`);
  else if (said(h).split(" ").length < 4) bad(h, `the headline reads "${said(h)}": it states the finding as a sentence (Moving the loan saves MYR 270,000.00 over five years), not the name of the subject. The subject goes in the chip above it`);
  if (doc) {
    const kids = els(doc), bodyEl = kids.find(is("amb-doc__body")), nav = kids.find(is("amb-contents"));
    if (!bodyEl || kids.some((k) => k !== bodyEl && k !== nav) || (nav && kids[0] !== nav)) bad(doc, 'inside .amb-doc stand only <nav class="amb-contents"> (first, when there is one) and <div class="amb-doc__body">');
    const IN_BODY = ["amb-sec", "amb-tiles", "amb-blurb", "amb-prose", "amb-list", "amb-stack", "amb-notes"], IN_SEC = ["amb-section", "amb-blurb", "amb-prose", "amb-tiles", "amb-list", "amb-stack"];
    const dot = (list) => list.map((c) => "." + c).join(", ");
    if (bodyEl) for (const k of els(bodyEl)) if (!IN_BODY.some((c) => k.cls.includes(c))) bad(k, `${open(k)} stands straight in the document's body: only ${dot(IN_BODY)} do. Put it inside <div class="amb-stack">, or in a section`);
    if (!secs.length) bad(doc, 'a document with no section: its body holds <section class="amb-sec" id="..."> blocks, each one job under one heading');
    const ids = [];
    for (const sc of secs) {
      const k = els(sc), id = attr(sc, "id");
      if (sc.tag !== "section" || !id || ids.includes(id)) bad(sc, 'a section is <section class="amb-sec" id="a-name-of-its-own">: the contents link to that id');
      ids.push(id);
      if (!k[0] || k[0].tag !== "h2" || !k[0].cls.includes("amb-section") || !said(k[0])) bad(sc, 'a section with no heading: its first child is <h2 class="amb-section">Two to four words</h2>');
      else if (k.length < 2) bad(sc, "a section that is only a heading: it holds one job (a verdict, a table, findings, steps), or it goes");
      for (const part of k.slice(1)) if (!IN_SEC.some((c) => part.cls.includes(c))) bad(part, `${open(part)} stands straight in a section: only ${dot(IN_SEC.slice(1))} do. Put it inside <div class="amb-stack">`);
    }
    const links = nav ? find(nav, (n) => n.tag === "a").map((a) => (attr(a, "href") || "").slice(1)) : [];
    if (!nav && secs.length > 3) bad(doc, `${secs.length} sections and no contents: from four sections a document opens with <nav class="amb-contents" aria-label="Contents">, one link a section`);
    if (nav && links.join("|") !== ids.join("|")) bad(nav, `the contents link to [${links.join(", ")}] and the sections are [${ids.join(", ")}]: one <a class="amb-contents__link" href="#id"> for each section, in the same order`);
    if (/data-amb-toast\b/.test(body) && !/data-amb-copy\b/.test(body)) wrong.push("a toast and nothing that shows one: a document carries the toast only when something on it copies (data-amb-copy). Take the toast out");
    for (const t of find(doc, is("amb-tile"))) if (!t.parent.cls.includes("amb-tiles--strip") && !find(t, is("amb-basis")).length) { bad(t, 'a figure with no basis: in a document every tile ends with <span class="amb-basis">what the figure rests on, in one line</span>'); break; }
  }
}
/* ---- 0.7.87: a table on a slide. A slide cannot grow in print and grows past 16:9 on a screen, and what makes it grow is most often a table's
   long cell. An even table's columns are known (a figure 7rem, a day 7.5rem, a share its part, the rest what is left), so its lines can be
   counted by letters, as a diagram's names are, and a table taller than the slide's body is refused before anybody sees it. The sums are the
   face's own: 864px of body, 420 beside another part; words at 15px, about 7.6px a letter, 21px a line; a line of the table 21px more ---- */
const t0 = (head) => els(head).find(is("amb-slide__title")) || { kids: [] };
const COL = /^amb-col-(\d+)$/, SHARES = ["20", "30", "40", "50", "60"], colShare = (th) => { const c = th.cls.map((x) => COL.exec(x)).find(Boolean); return c ? +c[1] : 0; };
function slideTable(t, n, { two, shared, title }) {
  const heads = colHeads(t), rows = find(t, (x) => x.tag === "tr" && ["tbody", "tfoot"].includes(x.parent.tag)), room = two ? 420 : 864;
  const long = rows.flatMap((r) => els(r)).map((c) => said(c)).sort((a, b) => b.length - a.length)[0] || "";
  if (!t.cls.includes("amb-table--even")) {
    if (heads.length > 2 && long.length > 40) warn(t, `slide ${n}'s table lets its longest cell set every column (it holds ${long.length} letters), so a change of words moves them all and can push the slide past 16:9: add amb-table--even amb-table--stack to the table, and a share to its long column's head, <th scope="col" class="amb-col-40">`);
    return;
  }
  const px = heads.map((h, i) => (h.cls.includes("is-num") ? 112 + (i && heads[i - 1].cls.includes("is-num") ? 16 : 0) : h.cls.includes("is-day") ? 120 + (i && heads[i - 1].cls.includes("is-num") ? 16 : 0) : colShare(h) ? (room * colShare(h)) / 100 : 0));
  const left = room - px.reduce((s, x) => s + x, 0), loose = px.filter((x) => !x).length, w = px.map((x) => x || left / loose);
  if ((loose && left / loose < 60) || left < -1) { bad(t, `slide ${n}'s table asks for more than its ${room}px: ${heads.map((h, i) => `${said(h)} ${Math.round(px[i]) || "the rest"}`).join(", ")}. Give its words smaller shares, or show fewer columns`); return; }
  /* a word goes down whole, so a line is about a twelfth less than its letters would fill */
  const deep = (c, i, size) => Math.max(1, Math.ceil((said(c).length * size * 0.507 * (said(c).length * size * 0.507 > w[i] - 12 ? 1.08 : 1)) / Math.max(20, w[i] - 12)));
  let worst = 0, cell = null, high = 0;
  for (const r of rows) { let d = 1, i = 0; for (const c of els(r)) { const s = Number(attr(c, "colspan")) || 1, l = c.cls.includes("is-num") ? 1 : s > 1 ? 1 : deep(c, i, 15); if (l > d) d = l; if (l > worst) { worst = l; cell = c; } i += s; } high += d * 21 + 21; }
  const top = Math.max(1, ...heads.map((h, i) => Math.ceil((said(h).length * 12 * 0.66) / Math.max(20, w[i] - 12)))) * 17 + 17, cap = els(t).some((x) => x.tag === "caption") ? 28 : 0;
  const next = t.parent.kids.filter((x) => x.tag), basis = next.slice(next.indexOf(t) + 1).filter(is("amb-basis")).reduce((s, b) => s + 12 + 19 * Math.ceil((said(b).length * 6.7) / room), 0);
  /* the body is 378px under a title of one line and 34 less for each more (a title's line holds about 62 letters); another part over or under
     the table takes a third of it */
  const body = (378 - 34 * (Math.ceil(title.length / 62) - 1)) * (shared && !two ? 0.66 : 1), all = Math.round(high + top + cap + basis);
  const at = cell ? els(cell.parent).indexOf(cell) : -1, wider = at >= 0 && SHARES.find((s) => +s > Math.max(colShare(heads[at]), (w[at] / room) * 100));
  if (all > body + 10) bad(cell || t, `slide ${n}'s table stands about ${all}px tall and its place is ${Math.round(body)}px, so the slide grows past 16:9 and prints on two pages. Its deepest cell reads "${said(cell || t).slice(0, 40)}..." on ${worst} lines${at >= 0 ? `, where its column holds about ${Math.floor((w[at] - 12) / 7.9)} letters a line` : ""}: shorten the longest cells${wider ? `, give that column a larger share (amb-col-${wider})` : ""}, or show fewer lines`);
}
for (const n of find(top, (x) => x.cls.some((c) => COL.test(c)))) {
  const t = tableOf(n), v = n.cls.map((c) => COL.exec(c)).filter(Boolean);
  if (n.tag !== "th" || !n.parent.parent || n.parent.parent.tag !== "thead" || !t || !t.cls.includes("amb-table--even")) bad(n, `${v[0][0]} on ${n.tag === "th" ? "a head of a table that is not amb-table--even" : open(n)}: a share is a column's, written on its head in the first row of an even table, <th scope="col" class="amb-col-40">`);
  else if (v.length > 1 || !SHARES.includes(v[0][1])) bad(n, `a share of ${v.map((x) => x[1]).join(" and ")}: a column of words takes 20, 30, 40, 50 or 60 in the hundred, one of them`);
  else if (n.cls.includes("is-num") || n.cls.includes("is-day")) bad(n, "a share on a column of figures or days: those keep a width of their own (7rem and 7.5rem). Give the share to a column of words");
  else if (colHeads(t)[0] !== undefined && colHeads(t).find((h) => colShare(h)) === n) {
    const hs = colHeads(t), sum = hs.reduce((s, h) => s + colShare(h), 0), words = hs.filter((h) => !h.cls.includes("is-num") && !h.cls.includes("is-day"));
    if (sum > 100 || (sum > 80 && hs.length > words.length) || words.every((h) => colShare(h))) bad(t, `a table whose shares come to ${sum} in the hundred${words.every((h) => colShare(h)) ? " with no column of words left to take the rest" : ""}: leave one column of words without a share (the first, which names each line, is the usual one), and room for its figures`);
  }
}
/* ---- a photo that fills its box (amb-window): in a walked page, and first on a deck's cover ---- */
const WINDOW = '<figure class="amb-window"><img class="amb-window__img" src="./room.jpg" width="1600" height="900" alt="What the picture shows"></figure>';
for (const w of find(top, is("amb-window"))) {
  const im = els(w).find((k) => k.tag === "img" && k.cls.includes("amb-window__img"));
  const gone = !im ? ["image"] : ["alt", "width", "height"].filter((a) => (a === "alt" ? !(attr(im, a) || "").trim() : !/^[1-9]\d*$/.test(attr(im, a) || "")));
  if (gone.length) bad(im || w, `a window with no ${gone.join(" and no ")}: it holds one picture that says what it shows and its own size in pixels, ${WINDOW}`);
}
/* ---- a deck: one shell, one deck, the cover first, then slides that each make one point ---- */
const decks = find(top, is("amb-deck")), papers = find(top, is("amb-paper")), covers = find(top, is("amb-hero--cover")), shells = count(/class="[^"]*\bamb-shell\b/g);
for (const s of find(top, is("amb-slide"))) if (!s.parent.cls.includes("amb-deck")) { bad(s, 'a slide outside a deck: every <section class="amb-slide"> stands in the page\'s one <div class="amb-deck">, a deck of one slide included'); break; }
if (decks.length) {
  const deck = decks[0], feet = [];
  if (decks.length > 1 || docs.length || dashes.length || papers.length || secs.length) wrong.push('a page is a deck, a document, a dashboard or a paper, and one only: a deck is one <div class="amb-deck"> and holds no amb-doc, amb-sec, amb-dash or amb-paper');
  if (frames || shells !== 1 || !deck.parent.cls.includes("amb-screen")) wrong.push('a deck is one .amb-shell with no .amb-frame and no board: <div class="amb-deck"> stands straight in the screen');
  if (/data-amb-toast\b/.test(body) && !/data-amb-copy\b/.test(body)) wrong.push("a toast and nothing that shows one: a deck carries the toast only when something on it copies (data-amb-copy). Take the toast out");
  /* 0.7.87: what is said over a slide stands straight after it, shut, in paragraphs alone */
  const SAID_IS = '<details class="amb-said"><summary>Notes</summary><p>What to say over the slide.</p></details>, straight after its slide';
  const inDeck = els(deck);
  inDeck.forEach((d, i) => {
    if (!d.cls.includes("amb-said")) return;
    const k = els(d), before = inDeck[i - 1];
    if (!before || !before.cls.includes("amb-slide")) bad(d, `${before ? "a second set of notes after one slide" : "notes before the first slide"}: ${SAID_IS}, one for a slide`);
    else if (d.tag !== "details" || !k[0] || k[0].tag !== "summary" || said(k[0]) !== "Notes" || k.length < 2 || k.slice(1).some((p) => p.tag !== "p" || !said(p) || find(p, (x) => !["strong", "em", "code"].includes(x.tag)).length) || d.kids.some((x) => !x.tag && x.text.trim())) bad(d, "a slide's notes are " + SAID_IS);
    else if (/(^|\s)open(\s|=|$)/.test(d.attrs)) bad(d, "a slide's notes written open: they are shut until the speaker opens them (a tap, or N for all), so a deck on a wall shows its slides alone. Take open off");
    else if (said(d).length > 1205) bad(d, `a slide's notes of ${said(d).length - 5} letters: 1,200 at most, about a minute and a half said aloud. The rest is another slide`);
  });
  inDeck.filter((x) => !x.cls.includes("amb-said")).forEach((s, i) => {
    const n = i + 1, kids = els(s), face = kids[0], cover = s.cls.includes("amb-slide--cover"), brk = s.cls.includes("amb-slide--break");
    if (s.tag !== "section" || !s.cls.includes("amb-slide")) { bad(s, `${open(s)} stands straight in the deck: only <section class="amb-slide"> does, and after one its notes, <details class="amb-said">`); return; }
    if (kids.length !== 1 || face.tag !== "div" || !face.cls.includes("amb-slide__face")) { bad(s, `slide ${n} holds one thing, its face: <section class="amb-slide"><div class="amb-slide__face">, and everything else goes inside the face`); return; }
    if (cover !== (i === 0) || (cover && brk)) bad(s, i ? `slide ${n} is a second cover: a deck has one cover, its first slide` : 'the first slide is not the cover: a deck opens with <section class="amb-slide amb-slide--cover">, which holds the page\'s <h1 class="amb-hero__title">');
    if (face.cls.includes("amb-mesh") !== cover) bad(face, cover ? 'the cover\'s face takes the mesh: <div class="amb-slide__face amb-mesh">' : `slide ${n} takes amb-mesh: only the cover's face does. The stylesheet draws every other slide's flood itself (behind a slide's head, across a section break), so take the class out: on the mesh nothing but the ink reads, and a slide's body holds other inks`);
    const f = els(face), only = (list) => f.every((k) => list.some((c) => k.cls.includes(c)));
    if (cover) {
      const t = f.find(is("amb-hero__title")), pics = f.filter(is("amb-window"));
      if (pics.length > 1 || (pics.length && f[0] !== pics[0])) bad(s, `a cover holds at most one photo, before its words: ${WINDOW}`);
      if (!t || t.tag !== "h1" || !only(["amb-window", "amb-chip", "amb-hero__title", "amb-hero__sub", "amb-hero__time"])) bad(s, 'on the cover stand only a photo, a chip, the title, a line under it and whose deck it is: <figure class="amb-window">, <span class="amb-chip amb-chip--glass">, <h1 class="amb-hero__title">, <p class="amb-hero__sub"> and <p class="amb-hero__time">');
      else if (said(t).split(" ").length < 4) bad(t, `the cover's title reads "${said(t)}": it states the finding as a sentence (Moving the loan saves MYR 270,000.00 over five years), not the name of the subject. The subject goes in the chip above it`);
      return;
    }
    if (brk) {
      const t = f.find(is("amb-slide__title"));
      if (!t || t.tag !== "h2" || !only(["amb-slide__kicker", "amb-slide__title", "amb-hero__sub"])) bad(s, `slide ${n}, a section break, holds only which part begins, its name and one line on what it holds: <p class="amb-slide__kicker">Part 1 of 2</p>, <h2 class="amb-slide__title"> and <p class="amb-hero__sub">`);
      return;
    }
    const [head, main, foot] = f;
    if (f.length !== 3 || head.tag !== "header" || !head.cls.includes("amb-slide__head") || !main.cls.includes("amb-slide__body") || foot.tag !== "footer" || !foot.cls.includes("amb-slide__foot")) { bad(face, `slide ${n}'s face holds three things, in this order: <header class="amb-slide__head">, <div class="amb-slide__body"> and <footer class="amb-slide__foot">`); return; }
    const t = els(head).find(is("amb-slide__title")), w = t ? said(t).split(" ").length : 0;
    if (!t || t.tag !== "h2") bad(head, `slide ${n} with no title: its head holds <h2 class="amb-slide__title">, after an optional <p class="amb-slide__kicker">`);
    else if (w < 4 || w > 16) bad(t, `slide ${n}'s title reads "${said(t)}": it says what the slide shows, as one sentence of 4 to 16 words (Interest falls most while the balance is highest), not the name of a subject. The subject goes in <p class="amb-slide__kicker">`);
    if (els(head).some((k) => !["amb-slide__kicker", "amb-slide__title"].some((c) => k.cls.includes(c)))) bad(head, `slide ${n}'s head holds only an optional <p class="amb-slide__kicker"> and <h2 class="amb-slide__title">: it stands on the mood's flood, where only the ink is measured`);
    const parts = els(main), two = main.cls.includes("amb-slide__body--two");
    if (!parts.length || parts.length > 2 || (two && parts.length !== 2)) bad(main, `slide ${n}'s body holds ${parts.length} part${parts.length === 1 ? "" : "s"}: one or two, and with amb-slide__body--two, which sets two side by side, exactly two. A slide makes one point: the rest is the next slide`);
    const lines = find(main, (x) => x.tag === "tr" && ["tbody", "tfoot"].includes(x.parent.tag) && !within(x, "amb-chart__figures")).length, tiles = find(main, is("amb-tile")).length;
    const shared = parts.length > 1, findings = find(main, is("amb-finding")).length;
    const items = find(main, (x) => ["amb-step", "amb-finding", "amb-row"].some((c) => x.cls.includes(c)) || (x.tag === "li" && x.parent.parent && x.parent.parent.cls.includes("amb-prose"))).length;
    if (lines > (shared ? 5 : 6)) bad(main, `slide ${n} holds a table of ${lines} lines, its total counted: ${shared ? "five at most beside another part, six when the table has the slide to itself" : "six at most on a slide"}. Show the lines that make the point and leave the rest to the paper, or split the table over two slides`);
    if (tiles > (shared ? 3 : 4)) bad(main, `slide ${n} holds ${tiles} tiles${shared ? " and another part: three tiles at most beside a verdict or another part, four when they have the slide to themselves" : ": four at most on a slide"}`);
    if (findings > 3) bad(main, `slide ${n} holds ${findings} findings: three at most on a slide, the most severe. The rest is the next slide, or stays in the paper`);
    else if (items > (shared ? 4 : 5)) bad(main, `slide ${n} lists ${items} things: ${shared ? "four at most beside another part, five when the list has the slide to itself" : "five at most on a slide"} (steps, rows or points). The rest is the next slide`);
    for (const t of find(main, (x) => x.tag === "table" && x.cls.includes("amb-table") && !within(x, "amb-chart__figures"))) slideTable(t, n, { two, shared, title: said(t0(head)) });
    const shown = find(main, (x) => x.cls.includes("amb-chart__figures") && /(^|\s)open\b/.test(x.attrs))[0];
    if (shown) bad(shown, `slide ${n} shows a chart's table of figures open: on a slide it stays shut, <details class="amb-chart__figures">, or the slide outgrows its frame`);
    const bare = find(main, is("amb-tile")).find((x) => !find(x, is("amb-basis")).length);
    if (bare) bad(bare, 'a figure with no basis: on a slide every tile ends with <span class="amb-basis">what the figure rests on, in one line</span>');
    const sp = els(foot);
    if (sp.length !== 2 || sp.some((x) => x.tag !== "span" || !said(x))) bad(foot, 'a slide\'s foot is two spans, whose deck it is and then its standing and date: <footer class="amb-slide__foot"><span>Sample Trading Sdn Bhd: refinancing the term loan</span><span>Draft, 13 Nov 2026</span></footer>. The deck draws the slide\'s number itself');
    feet.push([n, said(foot), foot]);
  });
  const odd = feet.find((x) => x[1] !== feet[0][1]);
  if (odd) bad(odd[2], `slide ${odd[0]}'s foot reads "${odd[1]}" and slide ${feet[0][0]}'s reads "${feet[0][1]}": a deck has one running foot, the same words on every slide`);
}

/* ---- a paper: a document on a sheet, with a running head, and a cover or a headline of its own ---- */
for (const h of find(top, is("amb-paper__head"))) if (!h.parent.cls.includes("amb-paper")) bad(h, 'a running head outside a paper: <header class="amb-paper__head"> is the first child of <div class="amb-paper">');
for (const s of find(top, is("amb-sec--page"))) if (!within(s, "amb-paper")) bad(s, "amb-sec--page outside a paper: it starts a section on a new printed page, and only a paper is made for print");
for (const c of covers) {
  const k = els(c.parent), next = k[k.indexOf(c) + 1];
  if (!c.cls.includes("amb-hero--doc") || !c.parent.cls.includes("amb-screen") || !next || !next.cls.includes("amb-paper")) bad(c, 'a cover is the headline on a sheet of its own: <header class="amb-hero amb-hero--doc amb-hero--cover amb-mesh"> stands straight in the screen, and straight after it comes <div class="amb-paper">');
}
if (papers.length) {
  const paper = papers[0], k = els(paper), head = k[0], doc = k[k.length - 1], hero = k.length === 3 ? k[1] : null;
  if (papers.length > 1 || dashes.length) wrong.push('a page holds one <div class="amb-paper">, and a paper is a document: a dashboard is not set on paper. Put its charts in the sections of a document');
  if (frames || shells !== 1 || !paper.parent.cls.includes("amb-screen")) wrong.push('a paper is one .amb-shell with no .amb-frame and no board: <div class="amb-paper"> stands straight in the screen');
  if (k.length < 2 || k.length > 3 || head.tag !== "header" || !head.cls.includes("amb-paper__head") || !doc.cls.includes("amb-doc") || (hero && !hero.cls.includes("amb-hero--doc"))) bad(paper, 'a paper holds, in this order: <header class="amb-paper__head">, then the headline (<header class="amb-hero amb-hero--doc amb-mesh">) unless a cover carries it, then <div class="amb-doc">');
  else {
    const sp = els(head);
    if (sp.length !== 2 || sp.some((x) => x.tag !== "span" || !said(x)) || head.kids.some((x) => !x.tag && x.text.trim())) bad(head, 'the running head is two spans, whose paper it is and then its standing and date: <header class="amb-paper__head"><span>Sample Trading Sdn Bhd: refinancing the term loan</span><span>Draft, 13 Nov 2026</span></header>');
    else if (!DATE.test(said(sp[1]))) bad(head, `the running head's second span reads "${said(sp[1])}": it gives the paper's standing and its date as DD Mon YYYY (Draft, 13 Nov 2026), so every printed page says which version it is`);
    if (covers.length && hero) bad(hero, "a cover and a headline inside the paper: the cover carries the headline, so take the one inside the paper out");
    if (!covers.length && !hero) bad(paper, 'a paper with no headline: after the running head comes <header class="amb-hero amb-hero--doc amb-mesh"> holding the page\'s <h1 class="amb-hero__title">, or a cover stands before the paper');
  }
  const shut = find(paper, (x) => x.cls.includes("amb-chart__figures") && !/(^|\s)open\b/.test(x.attrs))[0];
  if (shut) bad(shut, 'a chart on a paper keeps its figures shut: nothing on paper can be opened, so write <details class="amb-chart__figures" open>');
  const fold = find(paper, is("amb-disclose"))[0];
  if (fold) bad(fold, "a row that opens on a paper: nothing on paper can be opened, so write the question as a heading and its answer under it");
  const press = find(paper, (x) => x.tag === "button" || /\bdata-amb-(open|copy)\b/.test(x.attrs))[0];
  if (press) bad(press, `${open(press)} on a paper: nothing on paper can be pressed. Say the value in words, and leave what is pressed to a screen`);
  if (secs[0] && secs[0].cls.includes("amb-sec--page")) bad(secs[0], "the first section asks for a new page, which would leave the page before it to the headline alone: amb-sec--page is for a later section that must start a page");
}
/* ---- work: a task, an item that waits, a journal, a thread, a code, a stepper, a select, filters, a choice, settings ---- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/* a stack keeps its own side margins, so one inside another stands narrower than its neighbours */
for (const s of find(top, is("amb-stack"))) if (s.parent.cls.includes("amb-stack")) { bad(s, 'a stack inside a stack: its parts stand 16px narrower on each side than the parts beside it. Put them straight in the outer <div class="amb-stack">'); break; }
/* a sheet stands after its shell and takes no mood from it: on a page of one shell it carries the shell's */
{
  const lone = find(top, is("amb-shell")), mood = lone.length === 1 ? attr(lone[0], "data-mood") : null;
  if (mood && mood !== "lagoon") for (const d of find(top, is("amb-sheet"))) if (attr(d, "data-mood") !== mood) { bad(d, `a sheet in the mood "${attr(d, "data-mood") || "lagoon"}" opened from a shell in "${mood}": the sheet stands after the shell and takes no mood from it, so write <dialog class="amb-sheet" data-mood="${mood}">`); break; }
}
/* the words as a reader hears them: each part apart, so MYR and its figure stay two words */
const spoken = (n) => (n.text !== undefined ? n.text : n.kids.map(spoken).join(" ")).replace(/\s+/g, " ").trim();
const moneyOk = (n) => { const t = spoken(n); return !/^[A-Z]{3}\b/.test(t) || /^[A-Z]{3} \d{1,3}(,\d{3})*\.\d{2}$/.test(t); };
/* the codes nobody takes for an area's name, on an agenda's chip, where USJ 9 is one */
const CODES = ["MYR", "SGD", "IDR", "THB", "PHP", "VND", "HKD", "TWD", "CNY", "JPY", "KRW", "INR", "AUD", "NZD", "USD", "CAD", "GBP", "EUR", "CHF", "AED", "SAR", "TRY"];
const MONEY_FIX = (n) => `a figure reads "${spoken(n)}": money is the code, commas in the thousands and two decimals, MYR 4,944.00`;
const TODO = { Overdue: "neg", Due: "warn", Open: "", Watch: "", Done: "pos" };
for (const t of find(top, is("amb-task"))) {
  const k = els(t), head = k[0], kind = head && head.cls.includes("amb-task__head") ? words(head, "amb-task__kind") : "";
  if (!kind) { bad(t, 'a task opens with its head: <div class="amb-task__head"><span class="amb-task__kind">Approval</span></div>, then <h3 class="amb-task__title">'); continue; }
  if (!k[1] || !k[1].cls.includes("amb-task__title") || !/^h[2-4]$/.test(k[1].tag) || !said(k[1])) bad(t, 'a task\'s title comes straight after its head: <h3 class="amb-task__title">what is asked, or what to do</h3>');
  const acts = find(t, is("amb-task__acts")), decided = find(t, is("amb-task__decided")), buttons = acts.length ? find(acts[0], (n) => n.tag === "button" || n.tag === "a") : [];
  const loud = find(t, (n) => n.cls.includes("amb-pill") && (n.cls.includes("amb-pill--accent") || !n.cls.includes("amb-pill--sm")))[0];
  if (loud) bad(loud, 'a control on a task louder than its figure: a task\'s controls are <button type="button" class="amb-pill amb-pill--sm">, or with amb-pill--quiet, never a large pill and never amb-pill--accent');
  const money = find(t, is("amb-stat__value")).find((v) => !moneyOk(v));
  if (money) bad(money, MONEY_FIX(money));
  const rule = ["neg", "warn", "pos"].find((x) => t.cls.includes("amb-task--" + x)) || "";
  if (acts.length > 1) bad(acts[1], 'a second row of controls on a task: its controls stand together in one <div class="amb-task__acts">');
  if (kind === "Approval") {
    const stats = find(t, is("amb-task__figures")).flatMap((f) => els(f));
    if (stats.length === 3) bad(t, "an approval with three figures: the third stands alone on a line of its own. Give it one, two or four, and say any other figure in its line of reasons");
    if (!stats.length || stats.length > 4 || stats.some((s) => !s.cls.includes("amb-stat") || !words(s, "amb-stat__label") || !words(s, "amb-stat__value"))) bad(t, 'an approval shows the figures that decide it: <div class="amb-task__figures"> of one to four <div class="amb-stat"><span class="amb-stat__label">Value</span><span class="amb-stat__value"><span class="amb-unit">MYR</span> 4,944.00</span></div>');
    if (rule) bad(t, `an approval with a rule down its edge (amb-task--${rule}): the rule is a to-do's severity. Take the class off`);
    if (acts.length + decided.length !== 1) bad(t, acts.length ? "an approval with its controls and its decision at once: once decided, the word replaces the controls" : 'an approval with neither controls nor a decision: end it with <div class="amb-task__acts"> holding Approve and then Refuse, or with <p class="amb-task__decided"><span class="amb-chip amb-chip--pos">Approved</span>who and when</p>');
    else if (acts.length && (buttons.length !== 2 || buttons[0].cls.includes("amb-pill--quiet") || !buttons[1].cls.includes("amb-pill--quiet"))) bad(acts[0], 'an approval\'s controls are two, in this order: <button type="button" class="amb-pill amb-pill--sm">Approve</button> and <button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Refuse</button>. The small pill approves');
    else if (decided.length) {
      const c = find(decided[0], is("amb-chip"))[0], tone = { Approved: "amb-chip--pos", Refused: "amb-chip--neg" }[c ? said(c) : ""];
      if (!tone || !c.cls.includes(tone)) bad(decided[0], 'a decision opens with <span class="amb-chip amb-chip--pos">Approved</span> or <span class="amb-chip amb-chip--neg">Refused</span>, then who decided and when');
    }
  } else {
    const chip = els(head).find(is("amb-chip")), w = chip ? said(chip) : "";
    if (!(w in TODO)) bad(t, `a to-do's state reads "${w}": its head ends with one of <span class="amb-chip amb-chip--neg">Overdue</span>, <span class="amb-chip amb-chip--warn">Due</span>, <span class="amb-chip">Open</span>, <span class="amb-chip">Watch</span>, <span class="amb-chip amb-chip--pos">Done</span>. A task whose kind reads Approval is an approval`);
    else if (rule !== TODO[w] || (TODO[w] ? !chip.cls.includes("amb-chip--" + TODO[w]) : chip.cls.some((x) => x.startsWith("amb-chip--")))) bad(t, `the state ${w} is drawn another way here: one word, one look, and the rule down the edge goes with it. ${w} is <article class="amb-task${TODO[w] ? " amb-task--" + TODO[w] : ""}"> with <span class="amb-chip${TODO[w] ? " amb-chip--" + TODO[w] : ""}">${w}</span>`);
    if (decided.length) bad(decided[0], "a to-do with a decision: Approved and Refused belong to an approval. A to-do that is finished is Done");
    /* 0.7.35: up to three small quiet controls, the way there first; a to-do to Watch keeps links to look, never a button */
    const names = buttons.map(spoken), PILL = '<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#orders">Their orders</a>';
    const nowhere = buttons.find((b) => b.tag === "a" && !attr(b, "href")), stand = buttons.find((b) => b.tag === "a" && /^(#|\.\.\.|\.\.|#!?|\s*javascript:.*)$/i.test(attr(b, "href") || "x"));
    /* an empty copy, written data-amb-copy="" or bare, copies the button's own words */
    const away = buttons.find((b) => b.tag === "a" && attr(b, "target") !== undefined), blank = buttons.find((b) => /(^|\s)data-amb-copy(=""|(?=[\s>\/]|$))/.test(b.attrs || ""));
    if (w === "Done" && buttons.length) bad(acts[0], "a to-do that is Done with a control: there is nothing left to press");
    else if (buttons.length > 3) bad(acts[0], `a to-do with ${buttons.length} controls: it has three at most, the way there first, then what helps (copy a reminder, open its rows, record it in another app)`);
    else if (buttons.find((b) => !b.cls.includes("amb-pill"))) bad(buttons.find((b) => !b.cls.includes("amb-pill")), "a control on a to-do that is not a pill: each is <button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet\">, or a link drawn the same way, " + PILL);
    else if (nowhere) bad(nowhere, `a link on a to-do that goes nowhere ("${spoken(nowhere)}" has no href): no key reaches it. A place in this app is ${PILL}; another app takes its whole address, href="https://accounts.example.com/new"`);
    else if (stand) bad(stand, `a link on a to-do whose href is a stand-in ("${attr(stand, "href")}"): write where it goes. A place in this app is href="#orders"; another app takes its whole address, href="https://accounts.example.com/new"`);
    else if (away) bad(away, "a link on a to-do that opens another window (target): it opens where it is, and its words name the app it leaves for, Record it in Accounts");
    else if (blank) bad(blank, 'a copy on a to-do with nothing in data-amb-copy: it would copy its own words. Put the whole message as it is sent: data-amb-copy="Juniper Kitchens: order 0402, MYR 2,670.00, was due on 10 Nov 2026."');
    else if (w === "Watch" && buttons.some((b) => b.tag !== "a")) bad(acts[0], "a to-do to Watch with a button: nothing is to be done yet, so it keeps only links to look, up to three, each " + PILL + ". Once something is to be done, it is Open or Due");
    else if (buttons.length > 1 && buttons.some((b) => !b.cls.includes("amb-pill--quiet"))) bad(acts[0], "a to-do with several controls, one of them filled: with more than one, each is small and quiet (amb-pill amb-pill--sm amb-pill--quiet), the way there first, so none outranks another");
    else if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) bad(acts[0], `two controls on a to-do both read "${names.find((n, i) => names.findIndex((m) => m.toLowerCase() === n.toLowerCase()) !== i)}": each is named by what it does`);
  }
  /* 0.7.41 (G17): a to-do may carry one meter, straight after its figures, measuring that figure against a stated whole */
  const meters = find(t, (n) => n.tag === "progress" && n.cls.includes("amb-meter"));
  if (meters.length) {
    const m = meters[0], figs = k.find(is("amb-task__figures")), label = (attr(m, "aria-label") || "").trim(), max = Number(attr(m, "max")), val = Number(attr(m, "value"));
    const state = kind === "Approval" ? "Approval" : (() => { const c = els(head).find(is("amb-chip")); return c ? said(c) : ""; })();
    /* M2: a figure as the stat writes it is a list of parts (a unit span, then the number: MYR, 2,670.00; or the number, then its unit: 86, %). It is found
       in the label on number boundaries only (never inside a longer number: "3" in "13" or "30", "670.00" in "2,670.00") with the space between its parts
       optional (86% or 86 %); its number is the first one in it (2,670.00 is 2670, a figure in thousands is not rescaled); the whole the label names is a
       number of the label outside the figure it measures (0.7.41, the review's R2: taken out once, so a whole may be the to-do's other figure, or the
       figure itself where the to-do stands at its whole, MYR 5,000.00 of the MYR 5,000.00 limit). The meter's value is the figure's number and its max the whole's */
    const parts = (n) => (n.text !== undefined ? [n.text.replace(/\s+/g, " ").trim()] : n.kids.flatMap(parts)).filter(Boolean);
    const stats = figs ? find(figs, is("amb-stat__value")).map(parts).filter((p) => p.length) : [], figures = stats.map((p) => p.join(" "));
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), NUM = /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g, num = (s) => { const t = s.match(NUM); return t ? Number(t[0].replace(/,/g, "")) : NaN; };
    const found = stats.map((p) => ({ fig: p.join(" "), re: new RegExp("(?<![\\p{L}\\p{N}])(?<!\\d[.,])" + p.map((x) => x.split(" ").map(esc).join("\\s+")).join("\\s*") + "(?![\\p{L}\\p{N}])(?![.,]\\d)", "gu") })).filter((x) => label.match(x.re));
    const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), mine = found.map((x) => num(x.fig)), measured = found.find((x) => same(val, num(x.fig)));
    const wholes = [...(measured ? label.replace(new RegExp(measured.re.source, "u"), " ") : label).matchAll(NUM)].map((t) => Number(t[0].replace(/,/g, "")));
    const MARK = '<progress class="amb-meter" max="5000" value="2670" aria-label="MYR 2,670.00 of the MYR 5,000.00 largest balance"></progress>';
    if (kind === "Approval") bad(m, "a meter on an approval: its figures decide it and are not a share of anything. Take the <progress> out; a meter is for a to-do whose figure is a share of a stated whole");
    else if (state === "Done") bad(m, "a meter on a to-do that is Done: nothing is left to measure. Take the <progress> out");
    else if (meters.length > 1) bad(meters[1], "two meters on a to-do: it carries one, measuring its figure against one stated whole");
    else if (!figs) bad(m, "a meter on a to-do with no figures: a meter measures a figure, so the figure stands first, <div class=\"amb-task__figures\"> of one or two .amb-stat, then " + MARK);
    else if (k[k.indexOf(figs) + 1] !== m) bad(m, "a meter that is not straight after the to-do's figures: " + MARK + " stands in the article itself, right after <div class=\"amb-task__figures\"> and before its <p class=\"amb-task__text\">");
    else if (!label) bad(m, "a meter with no aria-label: say the measure in words, with the figure and the whole, aria-label=\"MYR 2,670.00 of the MYR 5,000.00 largest balance\"");
    else if (!found.length) bad(m, `a meter whose aria-label ("${label}") does not hold its figure (${figures.map((v) => '"' + v + '"').join(" or ")}) as a number of its own (a figure is not found inside a longer number, "3" is not in "13" or "30"): say the figure as the stat does, then the whole, aria-label="MYR 2,670.00 of the MYR 5,000.00 largest balance"`);
    else if (!(max > 0) || !(val >= 0) || val > max) bad(m, `a meter that does not fit its whole (max="${attr(m, "max") ?? ""}" value="${attr(m, "value") ?? ""}"): max is the whole, above 0, and value the figure, from 0 to max, both in the data's own units`);
    else if (mine.every(Number.isNaN)) bad(m, `a meter on a figure that holds no number (${found.map((x) => '"' + x.fig + '"').join(" or ")}): a meter measures a figure against a stated whole, so the figure is a number, as the stat writes it`);
    else if (!mine.some((n) => same(val, n))) bad(m, `a meter whose value (value="${attr(m, "value")}") is not its figure: the label names ${found.map((x) => '"' + x.fig + '"').join(" and ")}, so value="${mine.find((n) => !Number.isNaN(n))}", the figure's number as the stat writes it (MYR 2,670.00 is 2670, a figure in thousands is not rescaled)`);
    else if (!wholes.length) bad(m, `a meter whose aria-label ("${label}") names no whole: after its figure it says what the figure is a share of, aria-label="MYR 2,670.00 of the MYR 5,000.00 largest balance"`);
    else if (!wholes.some((n) => same(max, n))) bad(m, `a meter whose max (max="${attr(m, "max")}") is not the whole its label names (${wholes.join(" or ")}): max is the whole as the label writes it (MYR 5,000.00 is 5000), in the same units as value`);
  }
}
/* 0.7.45: a pace, two lanes for a row that runs at two paces (goods handed over, money paid). It is the last child of .amb-row__text, straight after
   .amb-row__sub, aria-hidden (the row's words say both), holds the goods lane then the paid lane, each a progress with a whole and a figure, and is drawn
   from the first movement until both are complete: a row with both complete, or both not begun, has nothing to compare. A labelled meter of an
   amb-row--meter row may take amb-meter--goods or amb-meter--paid (the pace's two fills), one of them, never on a pace's lane */
{
  for (const m of find(top, (n) => n.cls.includes("amb-meter--goods") || n.cls.includes("amb-meter--paid"))) {
    const both = m.cls.includes("amb-meter--goods") && m.cls.includes("amb-meter--paid");
    if (both) bad(m, "amb-meter--goods and amb-meter--paid on one meter: a meter measures goods or money, one fill, never both");
    else if (m.cls.includes("amb-pace__lane")) bad(m, "a goods or a paid modifier on a pace's lane: a lane's fill is set by its place (the first is goods, amb-pace__lane--paid the second), and takes no amb-meter-- modifier");
    else if (m.tag !== "progress" || !m.cls.includes("amb-meter") || !m.parent || !m.parent.cls.includes("amb-row--meter")) bad(m, 'a goods or a paid modifier outside a meter row: it goes on the <progress class="amb-meter amb-meter--paid"> that is a child of <li class="amb-row amb-row--meter">, and nowhere else');
  }
  const PACE = '<span class="amb-pace" aria-hidden="true"><progress class="amb-meter amb-pace__lane" max="5" value="2.5"></progress><progress class="amb-meter amb-pace__lane amb-pace__lane--paid" max="450" value="225"></progress></span>';
  const num = (v) => (v !== undefined && /^\d+(\.\d+)?$/.test(v) ? +v : NaN);
  for (const l of find(top, is("amb-pace__lane"))) if (!l.parent || !l.parent.cls.includes("amb-pace")) bad(l, "a pace's lane outside a pace: " + PACE);
  for (const p of find(top, is("amb-pace"))) {
    const text = p.parent, k = els(p), at = text ? els(text).indexOf(p) : -1, sub = at > 0 ? els(text)[at - 1] : null;
    if (p.tag !== "span" || !text || !text.cls.includes("amb-row__text")) { bad(p, "a pace outside a row's text: it stands in <span class=\"amb-row__text\">, under the second line, " + PACE); continue; }
    if (!sub || !sub.cls.includes("amb-row__sub") || at !== els(text).length - 1) { bad(p, "a pace that does not stand straight after the row's second line, as the last thing in its text: " + PACE); continue; }
    if (attr(p, "aria-hidden") !== "true") { bad(p, `a pace that is not aria-hidden="true": its lanes are for the eye, and the row's own second line says both paces in words`); continue; }
    let row = text.parent || top; while (row !== top && !row.cls.includes("amb-row") && row.parent) row = row.parent;
    if (find(row, (n) => n.tag === "progress" && !k.includes(n)).length) { bad(p, "a second measure on a pace's row: a row has one pace, and no meter beside it"); continue; }
    if (p.kids.some((x) => x.text !== undefined && x.text.trim())) { bad(p, "words loose in a pace: it holds its two lanes and nothing else"); continue; }
    if (k.length !== 2 || k.some((x) => x.tag !== "progress")) { bad(p, `a pace of ${k.length} parts: it holds exactly two <progress> lanes, goods then money, ` + PACE); continue; }
    const [g, m] = k, want = (n, paid) => n.cls.join(" ") === (paid ? "amb-meter amb-pace__lane amb-pace__lane--paid" : "amb-meter amb-pace__lane");
    if (!want(g, false)) { bad(g, `a pace's first lane that is not the goods lane: class="amb-meter amb-pace__lane", with no --paid, first`); continue; }
    if (!want(m, true)) { bad(m, `a pace's second lane that is not the paid lane: class="amb-meter amb-pace__lane amb-pace__lane--paid", second`); continue; }
    if (k.some((x) => attr(x, "aria-label") !== undefined || attr(x, "title") !== undefined)) { bad(p, "a lane with a label or a title: the pace is aria-hidden and its words are the row's second line"); continue; }
    const mx = k.map((x) => num(attr(x, "max"))), v = k.map((x) => num(attr(x, "value")));
    const badN = k.findIndex((_, i) => !(mx[i] > 0) || !(v[i] >= 0) || v[i] > mx[i]);
    if (badN >= 0) { bad(k[badN], "a pace's lane with no whole or a figure outside it: max is the whole (above 0) and value runs from 0 to max, both plain numbers in the data's own units"); continue; }
    const full = v.map((x, i) => x === mx[i]), none = v.map((x) => x === 0);
    if (full.every(Boolean) || none.every(Boolean)) bad(p, "a pace on a row that is " + (full[0] ? "complete in both" : "not begun in either") + ": a pace is drawn from the first movement until both are complete, so take it out and let the second line say it");
  }
}
/* 0.7.46: a meter row (amb-row--meter) holds its text, what trails it and one meter as its last child; a thumb is optional (a Bill's Collected and
   Paid stand without one under an order that shows its coin) and, when there is one, leads. The grid places the thumb in the first column, so a thumb after the
   text would take the wrong one */
for (const r of find(top, is("amb-row--meter"))) {
  const k = els(r), ms = k.filter((x) => x.tag === "progress" && x.cls.includes("amb-meter")), th = k.findIndex((x) => x.cls.includes("amb-thumb"));
  if (ms.length !== 1) bad(r, `a meter row with ${ms.length} meters: it holds one <progress class="amb-meter"> as its last child, under its text and what trails it`);
  else if (k[k.length - 1] !== ms[0]) bad(ms[0], "the meter of a meter row that is not its last child: it runs under the text and what trails it, so it stands last");
  else if (th > 0) bad(k[th], "a thumb that is not the first child of a meter row: it leads (a meter row may also stand with no thumb at all)");
}
/* 0.7.93: a row whose name is long (amb-row--long beside amb-row) holds what an ordinary row does, in the same order: its text, then what trails it.
   Its lines are laid from those two, so a meter, a main button or a control at its end belongs to an ordinary row; and a list is of one form */
for (const r of find(top, is("amb-row--long"))) {
  const own = els(r), part = (x) => ["amb-thumb", "amb-row__text", "amb-row__trail", "amb-row__more"].some((c) => x.cls.includes(c));
  if (r.cls.includes("amb-row--meter")) bad(r, "a long row that is a meter row too: the two lay their parts out differently, so a row that measures something is amb-row amb-row--meter alone");
  else if (r.cls.includes("amb-row") && find(r, (x) => ["a", "button", "input", "select"].includes(x.tag)).length) bad(r, "a control inside a long row: the row is tapped whole and trails words or a figure. A row with a control of its own is an ordinary amb-row");
  else if (!r.cls.includes("amb-row") || !own.every(part)) bad(r, 'a long row that is not a row of its own words: amb-row--long goes beside amb-row on the row itself, <button type="button" class="amb-row amb-row--long">, over a thumb if it has one, its amb-row__text, then its amb-row__trail or its open mark, and nothing else');
}
for (const l of find(top, is("amb-list"))) {
  const rows = find(l, is("amb-row")), long = rows.filter(is("amb-row--long")).length;
  if (long && long < rows.length) bad(l, `a list of two forms, ${long} of its ${rows.length} rows long: where one name needs amb-row--long every row of that list takes it, so its amounts stand in one place`);
}
/* 0.7.41 (G12): a notice that acts. After its sentence, inside its text span, one or two small pills in <span class="amb-notice__acts">, then an
   optional <span class="amb-notice__status" role="status">. An acting notice is the screen's one notice (the guide says so; the builder does not count notices) */
{
  const NOTICE = '<div class="amb-notice"><svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg><span><span class="amb-notice__title">Draft kept on this device.</span> Open it to finish, or throw it away.<span class="amb-notice__acts"><button type="button" class="amb-pill amb-pill--sm">Open the draft</button><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Throw it away</button></span></span></div>';
  const homed = (x) => x.parent && x.parent.tag === "span" && !x.parent.cls.includes("amb-notice__title") && x.parent.parent && x.parent.parent.cls.includes("amb-notice");
  for (const a of find(top, is("amb-notice__acts"))) if (!homed(a)) bad(a, "a notice's actions outside a notice's text span: they stand inside it, after its sentence, " + NOTICE);
  for (const s of find(top, is("amb-notice__status"))) {
    const prev = s.parent && els(s.parent)[els(s.parent).indexOf(s) - 1];
    if (attr(s, "role") !== "status") bad(s, 'a notice\'s status that is not role="status": <span class="amb-notice__status" role="status"></span>, so what it says is read out when it changes');
    else if (!homed(s) || !prev || !prev.cls.includes("amb-notice__acts")) bad(s, "a notice's status that does not follow its actions: it stands straight after <span class=\"amb-notice__acts\">, inside the notice's text span, " + NOTICE);
  }
  for (const n of find(top, is("amb-notice"))) {
    const own = find(n, is("amb-notice__acts")), sp = els(n).find((x) => x.tag === "span" && !x.cls.includes("amb-notice__title"));
    const inActs = (x) => { for (let p = x.parent; p && p !== n; p = p.parent) if (p.cls.includes("amb-notice__acts")) return true; return false; };
    const stray = find(n, (x) => (x.tag === "button" || x.cls.includes("amb-pill")) && !inActs(x))[0];
    if (stray) { bad(stray, "a control in a notice outside its actions: a notice's pills stand in <span class=\"amb-notice__acts\"> after its sentence, " + NOTICE); continue; }
    if (!own.length) continue;
    const a = own[0], k = els(a), names = k.map(spoken), at = sp ? sp.kids.indexOf(a) : -1;
    const nowhere = k.find((c) => c.tag === "a" && !attr(c, "href")), stand = k.find((c) => c.tag === "a" && /^(#|\.\.\.|\.\.|#!?|\s*javascript:.*)$/i.test(attr(c, "href") || "x")), away = k.find((c) => c.tag === "a" && attr(c, "target") !== undefined);
    if (own.length > 1) bad(own[1], "a second row of actions in a notice: its one or two pills stand together in one <span class=\"amb-notice__acts\">");
    else if (!homed(a) || at < 0) continue;
    else if (!sp.kids.slice(0, at).some((x) => x.text !== undefined && x.text.trim())) bad(a, "a notice's actions before its sentence: they stand after it, " + NOTICE);
    else if (sp.kids.slice(at + 1).some((x) => !(x.tag && x.cls.includes("amb-notice__status")) && (x.tag || x.text.trim()))) bad(a, "words after a notice's actions: the sentence comes first, then the actions, then at most the status");
    else if (a.kids.some((x) => x.text !== undefined && x.text.trim())) bad(a, "words loose among a notice's actions: each action is a pill, " + NOTICE);
    else if (!k.length || k.length > 2) bad(a, `a notice with ${k.length} actions: it carries one or two, the first the way forward, the second quiet. More is a page of its own`);
    else if (k.find((c) => !(c.tag === "button" || c.tag === "a") || !c.cls.includes("amb-pill"))) bad(a, "an action in a notice that is not a pill: each is <button type=\"button\" class=\"amb-pill amb-pill--sm\">, or a link drawn the same way, " + NOTICE);
    else if (k.find((c) => c.cls.includes("amb-pill--accent") || !c.cls.includes("amb-pill--sm"))) bad(a, "an action in a notice louder than its sentence: a notice's pills are small (amb-pill amb-pill--sm), never a large pill and never amb-pill--accent");
    else if (k.filter((c) => !c.cls.includes("amb-pill--quiet")).length > 1) bad(a, "two filled pills in a notice: the first is the way forward, the second is quiet (amb-pill amb-pill--sm amb-pill--quiet), so neither outranks the other");
    else if (k.length === 2 && k[0].cls.includes("amb-pill--quiet") && !k[1].cls.includes("amb-pill--quiet")) bad(a, "a filled pill after a quiet one in a notice: the first action is the way forward and the filled one, so the filled pill stands first and the quiet one second, <span class=\"amb-notice__acts\"><button type=\"button\" class=\"amb-pill amb-pill--sm\">Open the draft</button><button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet\">Throw it away</button></span>");
    else if (new Set(names.map((x) => x.toLowerCase())).size !== names.length) bad(a, `two actions in a notice both read "${names[0]}": each is named by what it does`);
    else if (nowhere) bad(nowhere, `a link in a notice that goes nowhere ("${spoken(nowhere)}" has no href): no key reaches it. A place in this app is <a class="amb-pill amb-pill--sm amb-pill--quiet" href="#orders">Their orders</a>`);
    else if (stand) bad(stand, `a link in a notice whose href is a stand-in ("${attr(stand, "href")}"): write where it goes, href="#orders", or another app's whole address`);
    else if (away) bad(away, "a link in a notice that opens another window (target): it opens where it is");
  }
}
/* 0.7.36: a tree of introductions, who brought whom. Nested lists, each kept a list for a screen reader (role="list":
   WebKit drops the role from a list drawn with no marker): each person a box (the name, then one to three words under
   it), the people they brought in a list named for them, six generations at most, each person once, one box current */
const TREE_BOX = '<div class="amb-tree__box"><span class="amb-tree__name">Kite Grocers</span><span class="amb-tree__word">Member</span></div>';
const pageIds = new Set(idCounts.keys());
for (const t of find(top, is("amb-tree"))) {
  if (t.tag !== "ul" || attr(t, "role") !== "list" || !(attr(t, "aria-label") || attr(t, "aria-labelledby"))) { bad(t, 'a tree is <ul class="amb-tree" role="list" aria-label="Who brought whom">, or aria-labelledby its heading: each first person an <li> holding their box and, if they brought anyone, <ul class="amb-tree__sub" role="list" aria-label="Brought by Kite Grocers">'); continue; }
  if (attr(t, "aria-labelledby") && !pageIds.has(attr(t, "aria-labelledby"))) bad(t, `a tree named by "${attr(t, "aria-labelledby")}", which no element on the page carries as its id: give the heading over it that id, or name the tree with aria-label`);
  const seen = new Set();
  let current = 0;
  const walk = (list, depth) => {
    if (!els(list).length) { bad(list, 'an empty list in a tree: leave out <ul class="amb-tree__sub"> when they brought nobody'); return; }
    if (loose(list)) bad(list, "words loose in a tree's list: every word stands in a box");
    for (const li of els(list)) {
      const k = li.tag === "li" ? els(li) : [], box = k[0], sub = k[1];
      if (!box || !box.cls.includes("amb-tree__box")) { bad(li, "each person in a tree is an <li> that opens with their box: " + TREE_BOX); continue; }
      if (loose(li) || loose(box)) bad(li, "words loose beside or inside a box: a box holds only its name and its word, " + TREE_BOX);
      if (!["div", "a", "button"].includes(box.tag) || (box.tag === "a" && !attr(box, "href")) || (box.tag === "button" && attr(box, "type") !== "button")) bad(box, 'a box is <div class="amb-tree__box">, or, when a tap opens that person, <a class="amb-tree__box" href="#kite-grocers"> to their page or <button type="button" class="amb-tree__box" data-amb-open="sheet-kite-grocers"> to their sheet');
      if (attr(box, "aria-current") !== undefined) { current++; if (box.tag === "div" || attr(box, "aria-current") !== "true") bad(box, 'aria-current="true" marks the one person open beside the tree, on a box that opens them: <a> or <button>'); }
      const b = els(box), name = b[0] && b[0].cls.includes("amb-tree__name") ? spoken(b[0]) : "", word = b[1] && b[1].cls.includes("amb-tree__word") ? spoken(b[1]) : "";
      if (b.length !== 2 || !name || !word) bad(box, "a box holds the name, then one to three words under it: " + TREE_BOX);
      else {
        if (word.length > 24 || word.split(" ").length > 3) bad(b[1], `the word under ${name} reads "${word}": one to three words, 24 characters at most counting spaces, such as Member, Paused or New this month`);
        if (seen.has(name.toLowerCase())) bad(box, `two people in one tree read "${name}": a person stands once, under whoever brought them, so tell two of one name apart in the name itself (Kite Grocers, Port Street)`);
        seen.add(name.toLowerCase());
      }
      if (k.length > 2 || (sub && (sub.tag !== "ul" || !sub.cls.includes("amb-tree__sub")))) bad(li, 'after a box comes only <ul class="amb-tree__sub">, the people they brought');
      else if (sub) {
        if (attr(sub, "role") !== "list" || attr(sub, "aria-label") !== "Brought by " + name) bad(sub, `the people ${name || "a person"} brought are <ul class="amb-tree__sub" role="list" aria-label="Brought by ${name || "Kite Grocers"}">, so a screen reader hears who brought them`);
        if (depth >= 6) bad(sub, `a tree seven generations deep: six at most, so a phone keeps room for the names. The sixth heads a second tree and stands in both: <ul class="amb-tree" role="list" aria-label="Who ${name || "Willow Bar"} brought">`);
        else walk(sub, depth + 1);
      }
    }
  };
  walk(t, 1);
  if (current > 1) bad(t, "two boxes current in one tree: aria-current marks the one person open beside it");
}
/* 0.7.36: an agenda, a calendar of names: who falls due on which day. Its parts in order: the rails of names on no day,
   each under its word and its count; the weekday heads; the weeks of Monday to Sunday, each day dated with its day in two
   digits, the days gone by marked and holding nobody. Every list kept a list for a screen reader (role="list"). A name is
   a chip that opens its figures in a sheet on the page, on a tap; each name once, a figure on every chip or on none. A stay, which opens with its
   kind, may stand again on another day (0.7.93): one place is slept in twice in five weeks */
const AG_DOWS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], AG_MONS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const AG_CHIPS = '<ul class="amb-agenda__chips" role="list"><li><button type="button" class="amb-agenda__chip" data-amb-open="due-kite-grocers"><span class="amb-agenda__name">Kite Grocers</span><span class="amb-agenda__figure">MYR 410.00</span></button></li></ul>';
const agSheetIds = new Set(find(top, (n) => n.tag === "dialog" && n.cls.includes("amb-sheet")).map((d) => attr(d, "id")));
/* 0.7.93: a name may open with the dot of its kind, as a chip does; the hue is never alone, so its second line opens with the kind's word, one word a kind */
const AG_KIND = /^amb-kind-[1-6]$/, AG_KINDED = (k, word) => `<button type="button" class="amb-agenda__chip ${k}" data-amb-open="stay-lake-lodge"><span class="amb-chip__dot"></span><span class="amb-agenda__name">Lake Lodge</span><span class="amb-agenda__figure">${word}, 4 nights</span></button>`;
for (const c of find(top, is("amb-agenda"))) {
  const seen = new Map(), figured = [], hues = new Map();
  const chips = (list, where) => {
    if (list.tag !== "ul" || !list.cls.includes("amb-agenda__chips") || attr(list, "role") !== "list" || !els(list).length || loose(list)) { bad(list, `the names ${where} are ${AG_CHIPS}, one <li> a name: role="list" keeps it a list for a screen reader. Leave the list out where there are none`); return 0; }
    for (const li of els(list)) {
      const b = li.tag === "li" && els(li).length === 1 && !loose(li) ? els(li)[0] : null;
      if (!b || b.tag !== "button" || attr(b, "type") !== "button" || !b.cls.includes("amb-agenda__chip")) { bad(li, "a name on an agenda is one button, the whole chip, which opens its figures in a sheet: " + AG_CHIPS); continue; }
      const open = attr(b, "data-amb-open");
      if (!open || !agSheetIds.has(open)) bad(b, `the chip ${spoken(b)} opens ${open ? `"${open}", and no sheet on the page has that id` : "nothing"}: its figures stand in a sheet after the shell, <dialog class="amb-sheet" id="due-kite-grocers">, which data-amb-open opens on a tap (never on hover). An app may fill one sheet for every chip`);
      const dot = els(b)[0] && els(b)[0].cls.includes("amb-chip__dot") ? els(b)[0] : null, kinds = b.cls.filter((x) => AG_KIND.test(x));
      const k = els(b).filter((x) => x !== dot), name = k[0] && k[0].cls.includes("amb-agenda__name") ? spoken(k[0]) : "", fig = k[1] && k[1].cls.includes("amb-agenda__figure") ? k[1] : null;
      if (!name || k.length > 2 || (k[1] && !fig) || loose(b)) { bad(b, "a chip holds the name, then its figure if any, and nothing else (one of a kind opens with its dot): " + AG_CHIPS); continue; }
      if (!!dot !== !!kinds.length) bad(b, `the chip ${name} has ${dot ? "a dot and no kind: the kind colours the dot, so its class goes on the chip" : "a kind and no dot: the kind colours the dot, so the chip opens with it"}, ${AG_KINDED(kinds[0] || "amb-kind-5", "Lakeside")}`);
      else if (kinds.length === 1) {
        const word = fig ? spoken(fig).split(",")[0].trim() : "", was = hues.get(kinds[0]), other = [...hues].find(([h, w]) => h !== kinds[0] && w === word);
        /* a sum is one on the whole line: USJ 9 is an area, and its nights follow it */
        if (!word || /^\d+ (?:nights?|days?)$/.test(word) || /^[+-]?[A-Z]{3}\s[\d.,]+$/.test(spoken(fig))) bad(b, `the chip ${name} says its kind by hue alone: its second line opens with the word the hue stands for, ${AG_KINDED(kinds[0], "Lakeside")}`);
        else if (was && was !== word) bad(fig, `${kinds[0]} is ${was} on one chip and ${word} on another: the second line of a chip with a kind opens with the kind's own word, then a comma, and a kind has one word on every chip`);
        else if (other) bad(fig, `${word} is ${other[0]} on one chip and ${kinds[0]} on another: a thing is of one kind, the one its place in the app's own list gives it`);
        else hues.set(kinds[0], word);
      }
      figured.push(!!fig);
      if (fig && !moneyOk(fig) && !(kinds.length && /^[A-Z]{3}(?: \d{1,2})?, /.test(spoken(fig)) && !CODES.includes(spoken(fig).slice(0, 3)))) bad(fig, MONEY_FIX(fig));
      const key = name.toLowerCase(), twin = seen.get(key);
      if (twin && !(twin.kind && kinds.length && twin.where === "on a day" && twin.list !== list)) bad(b, `${name} stands twice on one agenda: a name sits in one place, on its rail or on its day, and two of one name are told apart in the name (${name}, Port Street). A stay that carries its kind may stand again on another day`);
      seen.set(key, { kind: kinds.length > 0, where, list });
    }
    return els(list).length;
  };
  /* its parts, in their order: the rails if any, then the weekday heads and the weeks together, and nothing else */
  const k = els(c), rails = k.find(is("amb-agenda__rails")), dows = k.find(is("amb-agenda__dows")), days = k.find(is("amb-agenda__days"));
  const order = k.map((x) => ["amb-agenda__rails", "amb-agenda__dows", "amb-agenda__days"].findIndex((n) => x.cls.includes(n)));
  if (!k.length || order.some((o, i) => o < 0 || (i && o <= order[i - 1])) || (dows && !days) || (days && !dows) || loose(c)) { bad(c, 'an agenda holds, in this order, its rails <div class="amb-agenda__rails">, then <ol class="amb-agenda__dows" aria-hidden="true"> and the weeks <ol class="amb-agenda__days" role="list">, each once and nothing else: the rails alone, or the weeks alone, is an agenda too'); continue; }
  if (rails) {
    if (!els(rails).length || loose(rails)) bad(rails, "rails with no rail in them: leave out <div class=\"amb-agenda__rails\"> when no name sits off the days");
    for (const r of els(rails)) {
      const h = els(r)[0], list = els(r)[1], count = h ? find(h, is("amb-agenda__count"))[0] : null;
      if (!r.cls.includes("amb-agenda__rail") || !h || !/^h[2-4]$/.test(h.tag) || !h.cls.includes("amb-agenda__head") || !list || els(r).length !== 2 || loose(r)) { bad(r, 'a rail is <div class="amb-agenda__rail amb-agenda__rail--neg"><h3 class="amb-agenda__head">Owes money <span class="amb-agenda__count">1</span></h3>, then its chips'); continue; }
      if (!said(h, "amb-agenda__count")) bad(h, "a rail's head with no word: its word says what holds the names on it, Owes money, Past their usual day, Gone quiet");
      const n = chips(list, "on a rail");
      if (!count || String(n) !== spoken(count)) bad(h, `the rail ${spoken(h)} counts ${count ? spoken(count) : "nothing"} and holds ${n}: its <span class="amb-agenda__count"> is the number of names on it`);
    }
  }
  if (days) {
    if (dows.tag !== "ol" || attr(dows, "aria-hidden") !== "true" || els(dows).map(spoken).join() !== AG_DOWS.join()) bad(dows, '<ol class="amb-agenda__dows" aria-hidden="true"> stands straight before the weeks, its seven heads Mon to Sun');
    /* a day that is no day (2026-13-01), or one the parser rolls on (2026-11-31 to 01 Dec), is refused as such */
    const list = els(days), t0 = list[0] && els(list[0])[0], first = t0 ? attr(t0, "datetime") || "" : "", parsed = /^\d{4}-\d{2}-\d{2}$/.test(first) ? Date.parse(first + "T00:00:00Z") : NaN;
    const start = !isNaN(parsed) && new Date(parsed).toISOString().slice(0, 10) === first ? parsed : NaN;
    if (days.tag !== "ol" || attr(days, "role") !== "list" || !attr(days, "aria-label") || !list.length || list.length % 7 || list.length > 42 || loose(days)) bad(days, `the weeks are <ol class="amb-agenda__days" role="list" aria-label="Five weeks from Monday 09 Nov 2026">, one to six whole weeks, seven days each: it holds ${list.length}`);
    if (isNaN(start)) { bad(list[0] || days, `the first day's date reads "${first}": write it YYYY-MM-DD, a real day, datetime="2026-11-09"`); continue; }
    let today = -1, held = 0;
    list.forEach((d, i) => {
      const t = els(d)[0], iso = t && t.tag === "time" && t.cls.includes("amb-agenda__date") ? attr(t, "datetime") : "", want = new Date(start + i * 864e5);
      if (!d.cls.includes("amb-agenda__day") || !iso || iso !== want.toISOString().slice(0, 10)) { bad(d, 'a day is <li class="amb-agenda__day"><time class="amb-agenda__date" datetime="2026-11-09"><span class="amb-agenda__dow">Mon</span> 09 Nov</time>, the days one after another from a Monday'); return; }
      if (i === 0 && want.getUTCDay() !== 1) bad(d, `the weeks start on ${iso}, which is no Monday: an agenda runs Monday to Sunday`);
      /* the date as drawn: the parser trims each text's edges, so read the source with its tags taken out */
      const dow = find(t, is("amb-agenda__dow"))[0], reads = `${AG_DOWS[i % 7]} ${String(want.getUTCDate()).padStart(2, "0")} ${AG_MONS[want.getUTCMonth()]}`;
      const drawn = body.slice(t.at, body.indexOf("</time>", t.at)).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
      if (!dow || spoken(dow) !== AG_DOWS[i % 7] || drawn.replace(/^Today, /, "") !== reads) bad(t, `the date ${iso} reads "${drawn}": write <span class="amb-agenda__dow">${AG_DOWS[i % 7]}</span> ${reads.slice(4)}, the day in two digits, and today's opens with Today,`);
      if (d.cls.includes("is-today")) { if (today >= 0) bad(d, "two days marked today: one at most"); today = i; if (!/^Today, /.test(drawn)) bad(t, 'today\'s date opens with the word: Today, <span class="amb-agenda__dow">Sat</span> 14 Nov'); }
      else if (/^Today/.test(drawn)) bad(t, "a date reads Today on a day not marked is-today");
      if (d.cls.includes("is-past") && today >= 0) bad(d, "a day after today marked is-past");
      const rest = els(d).slice(1);
      if (rest.length > 1 || (rest[0] && !rest[0].cls.includes("amb-agenda__chips")) || loose(d)) bad(d, 'after a day\'s date come only its chips, <ul class="amb-agenda__chips" role="list">');
      else if (rest[0]) { held++; if (d.cls.includes("is-past")) bad(d, "a name on a day gone by: what fell due before today goes on a rail"); chips(rest[0], "on a day"); }
    });
    if (today > 0) list.slice(0, today).forEach((d) => { if (!d.cls.includes("is-past")) bad(d, 'a day before today not marked is-past: the days gone by are <li class="amb-agenda__day is-past">'); });
    if (today < 0 && list.some((d) => d.cls.includes("is-past"))) bad(days, "days gone by and no today: mark today's day is-today");
    if (today < 0 && !held) bad(days, "weeks with nobody on them and no today: on a phone they read as nothing. Mark today, or leave the weeks out and keep the rails");
  }
  if (figured.length && figured.some((x) => x !== figured[0])) bad(c, "a figure on some chips and not others: every name carries its figure, or none does");
}
/* ---- filters that combine (0.7.37): two to five filters of different kinds in one row, then one Clear. Each choice is
   counted with the other filters as they stand, so every pressed choice holds the same number, the list's own ---- */
const ROW_CLEAR = '<button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter-row__clear" aria-disabled="true">Clear</button>';
const ROW_FILTER = '<div class="amb-filter"><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter__btn" aria-expanded="false" aria-controls="row-state">State <span class="amb-filter__value">All</span>, the chevron, then <div class="amb-filter__menu" id="row-state" role="group" aria-label="State" hidden>';
const ROW_COUNT = /^\d{1,3}(,\d{3})*$/, rowHas = (x, a) => new RegExp("(^|\\s)" + a + "(?=\\s|=|$)").test(x.attrs.replace(/"[^"]*"|'[^']*'/g, '""'));
const rowGlyph = (n, g) => find(n, (x) => x.tag === "use" && (attr(x, "href") || "") === "#amb-" + g).length > 0;
for (const c of find(top, is("amb-filter-row__clear"))) if (!c.parent || !c.parent.cls.includes("amb-filter-row")) bad(c, 'a Clear outside a row of filters: it stands last in <div class="amb-filter-row">, and clears that row');
for (const r of find(top, is("amb-filter-row"))) {
  if (r.tag !== "div" || attr(r, "role") !== "group" || !attr(r, "aria-label")) { bad(r, 'filters that combine are <div class="amb-filter-row" role="group" aria-label="Filter the entries">: two to five filters, then one Clear'); continue; }
  const kids = els(r), boxes = kids.filter(is("amb-filter")), last = kids[kids.length - 1];
  if (loose(r)) bad(r, "words loose in a row of filters: each pill names its kind, and the row holds nothing else");
  if (boxes.length < 2 || boxes.length > 5) bad(r, `a row of ${boxes.length} filter${boxes.length === 1 ? "" : "s"}: two to five, each of a different kind (State, Month, Kind). One alone is a Filter, with no row and no Clear`);
  if (!last || !last.cls.includes("amb-filter-row__clear") || kids.filter(is("amb-filter-row__clear")).length !== 1 || kids.length !== boxes.length + 1) { bad(r, `a row holds its filters, then one Clear, last, and nothing else: ${ROW_CLEAR}`); continue; }
  if (last.tag !== "button" || attr(last, "type") !== "button" || !["amb-pill", "amb-pill--quiet", "amb-pill--sm"].every((c) => last.cls.includes(c)) || spoken(last) !== "Clear") bad(last, `Clear is ${ROW_CLEAR}, the one word`);
  if (rowHas(last, "disabled")) bad(last, 'Clear is dimmed by aria-disabled="true", never disabled: ambient.js wakes it when a filter is set, and a disabled button never hears the tap');
  const kinds = new Set(), held = [];
  let set = 0, whole = true;
  for (const b of boxes) {
    const [btn, menu, more] = els(b), id = menu && attr(menu, "id");
    if (more || !btn || btn.tag !== "button" || attr(btn, "type") !== "button" || !btn.cls.includes("amb-filter__btn") || !menu || !menu.cls.includes("amb-filter__menu") || !id || attr(btn, "aria-controls") !== id || attr(menu, "role") !== "group" || attr(btn, "aria-expanded") !== "false" || !/(^|\s)hidden(\s|=|$)/.test(menu.attrs)) { bad(b, `a filter in a row is ${ROW_FILTER}`); whole = false; continue; }
    const kind = said(btn, "amb-filter__value"), value = find(btn, is("amb-filter__value"))[0];
    if (!kind || !value) { bad(btn, `a pill in a row names its kind, then the choice made: State <span class="amb-filter__value">All</span>`); whole = false; continue; }
    const lead = btn.kids.find((k) => k.tag || (k.text !== undefined && k.text.trim()));
    if (lead && lead.tag === "svg") bad(btn, `the ${kind} pill opens with a glyph: it names its kind first, then the choice made, and ends with the chevron`);
    else if (!lead || lead.tag) bad(btn, `the ${kind} pill names the choice before its kind: it names its kind first, then the choice made, ${kind} <span class="amb-filter__value">${said(value)}</span>`);
    if (!rowGlyph(btn, "chevron")) bad(btn, `the ${kind} pill has lost its chevron: it ends with <svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg>, which says it opens`);
    if (kinds.has(kind.toLowerCase())) bad(btn, `two filters of one kind, ${kind}: each filter in a row is a different kind, so a pill says which`);
    kinds.add(kind.toLowerCase());
    if (attr(menu, "aria-label") !== kind) bad(menu, `the ${kind} filter's menu is aria-label="${kind}", its pill's own word`);
    const opts = els(menu);
    if (!opts.length || opts.some((o) => o.tag !== "button" || attr(o, "type") !== "button" || !o.cls.includes("amb-filter__opt") || !find(o, is("amb-filter__word")).length || !find(o, is("amb-segment__count")).length)) { bad(menu, '<button type="button" class="amb-filter__opt" value="paid" aria-pressed="false"> holding the tick, <span class="amb-filter__word">Paid</span> and <span class="amb-segment__count">15</span>, one for each choice'); whole = false; continue; }
    const word = (o) => said(find(o, is("amb-filter__word"))[0]), count = (o) => said(find(o, is("amb-segment__count"))[0]);
    if (word(opts[0]) !== "All") bad(opts[0], `the ${kind} filter's first choice reads "${word(opts[0])}": it is All, which Clear puts back`);
    const values = new Set();
    opts.forEach((o) => {
      if (!ROW_COUNT.test(count(o))) bad(o, `the choice ${word(o)} is counted "${count(o)}": a whole number, with its comma from 1,000, how many it shows with the other filters as they stand`);
      if (!rowGlyph(o, "check")) bad(o, `the choice ${word(o)} has lost its tick: it opens with <svg class="amb-icon" aria-hidden="true"><use href="#amb-check"/></svg>, shown on the one pressed`);
      const v = attr(o, "value");
      if (v === undefined || (!v && o !== opts[0])) bad(o, `the choice ${word(o)} has no value: value="${word(o).toLowerCase().replace(/\s+/g, "-")}", which amb:change carries to the app`);
      else if (values.has(v)) bad(o, `two choices of the ${kind} filter carry value="${v}": each is its own`);
      values.add(v);
      if (rowHas(o, "disabled")) bad(o, `the choice ${word(o)} is disabled: a choice with nothing behind it is aria-disabled="true", never disabled, so a reader and the keyboard still find it`);
      const zero = num(count(o)) === 0, dim = attr(o, "aria-disabled") === "true";
      if (attr(o, "aria-pressed") !== "true" && zero !== dim) bad(o, zero ? `the choice ${word(o)} counts 0 and is not dimmed: a choice with nothing behind it is aria-disabled="true"` : `the choice ${word(o)} is dimmed and counts ${count(o)}: a choice is dimmed when it holds nothing, so its count reads 0`);
    });
    if (opts.some((o) => !["true", "false"].includes(attr(o, "aria-pressed")))) { bad(menu, `every choice of the ${kind} filter carries aria-pressed: "true" on the one chosen, "false" on the others`); whole = false; continue; }
    const on = opts.filter((o) => attr(o, "aria-pressed") === "true");
    if (on.length !== 1) { bad(menu, `the ${kind} filter presses ${on.length} choices: exactly one is aria-pressed="true"`); whole = false; continue; }
    if (attr(on[0], "aria-disabled") === "true") bad(on[0], `the pressed choice ${word(on[0])} is dimmed: a choice with nothing behind it is never the one pressed`);
    if (said(value) !== word(on[0])) bad(value, `the ${kind} pill reads "${said(value)}" and its pressed choice is ${word(on[0])}: the pill says the choice made`);
    if (opts.indexOf(on[0]) > 0) set++;
    held.push([kind, count(on[0])]);
  }
  if (whole && held.length > 1 && held.some(([, n]) => num(n) !== num(held[0][1]))) bad(r, `the pressed choices hold ${held.map(([k, n]) => k + " " + n).join(", ")}: each choice is counted with the other filters as they stand, so every pressed choice holds the same number, the list as it stands`);
  const dimmed = attr(last, "aria-disabled");
  if (!["true", "false"].includes(dimmed)) bad(last, `Clear carries aria-disabled: "true" while every filter stands at All, "false" once one is set (here ${set ? set + " is set" : "none is set"})`);
  else if (whole && dimmed !== String(!set)) bad(last, set ? `Clear is dimmed while ${set} filter${set === 1 ? " is" : "s are"} set: aria-disabled="false"` : 'every filter stands at All, so Clear has nothing to clear: aria-disabled="true"');
}
/* ---- a head that explains itself (0.7.37, G3): a column's head in a stacking table whose word is a button, its line
   under it on a tap or the focus a key brings, never a hover; each cell of its column is labelled with the same word ---- */
const EXPLAIN_IS = '<th scope="col"><span class="amb-explain"><button type="button" class="amb-explain__btn" aria-expanded="false" aria-controls="explain-cover" aria-describedby="explain-cover">Cover<svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg></button><span class="amb-explain__line" id="explain-cover" aria-hidden="true" hidden>How many days the inventory lasts.</span></span></th>';
for (const th of find(top, (n) => n.tag === "th")) {
  const hint = [th, ...find(th, () => true)].find((n) => /(^|\s)title\s*=/.test(n.attrs));
  let tb = th; while (tb && tb.tag !== "table") tb = tb.parent;
  if (hint) bad(hint, tb && (tb.cls.includes("amb-table--stack") || tb.cls.includes("amb-table--wide") || tb.cls.includes("amb-table--long")) ? `a head's hint in title shows on a hover alone, which a phone and a key never reach: make it a head that explains itself, ${EXPLAIN_IS}` : "a head's hint in title shows on a hover alone, which a phone and a key never reach: write it in the table's basis under it");
}
for (const n of find(top, (n) => n.cls.includes("amb-explain__btn") || n.cls.includes("amb-explain__line"))) if (!n.parent || !n.parent.cls.includes("amb-explain")) bad(n, `${n.cls.includes("amb-explain__btn") ? "a head's button" : "a head's line"} standing outside its head: both stand in <span class="amb-explain">, the whole of a column's head, ${EXPLAIN_IS}`);
{
  const lineIds = new Map();
  for (const x of find(top, is("amb-explain"))) {
    const th = x.parent, tr = th && th.parent, table = tr && tr.parent && tr.parent.parent;
    if (th && th.tag === "th" && els(th).some(is("amb-sort"))) continue; /* one head, one job: the sorting head's own refusal names it, below */
    if (!th || th.tag !== "th" || attr(th, "scope") !== "col" || tr.parent.tag !== "thead" || !table || !table.cls.includes("amb-table") || !(table.cls.includes("amb-table--stack") || table.cls.includes("amb-table--wide") || table.cls.includes("amb-table--long")) || els(th).length !== 1 || loose(th)) { bad(x, `a head that explains itself is the whole of a column's head, in the <thead> of an amb-table amb-table--stack, amb-table--wide or amb-table--long: ${EXPLAIN_IS}`); continue; }
    let held = false; for (let p = th; p && p !== top; p = p.parent) if (p.cls.includes("amb-slide") || p.cls.includes("amb-paper")) held = true;
    if (held) { bad(x, "a head that explains itself on a slide or a paper: neither can be tapped. Write the line in the table's basis under it"); continue; }
    const [btn, ln, more] = els(x), id = ln && attr(ln, "id");
    if (x.tag !== "span" || more || !btn || btn.tag !== "button" || attr(btn, "type") !== "button" || !btn.cls.includes("amb-explain__btn") || !ln || ln.tag !== "span" || !ln.cls.includes("amb-explain__line") || !id || !/(^|\s)hidden(\s|=|$)/.test(ln.attrs)) { bad(x, `a head that explains itself holds its word's button, then its line, hidden, and nothing else: ${EXPLAIN_IS}`); continue; }
    if (attr(btn, "aria-label") !== undefined || /(^|\s)data-amb-open\b/.test(btn.attrs)) bad(btn, "the head's button is named by its word and opens its own line: no aria-label, no data-amb-open");
    if (attr(ln, "aria-hidden") !== "true") bad(ln, `the ${said(btn) || "head"}'s line is aria-hidden="true": a reader hears it as the button's description, and the column's cells keep the head's word alone`);
    if (attr(btn, "aria-expanded") !== "false" || attr(btn, "aria-controls") !== id || attr(btn, "aria-describedby") !== id) bad(btn, `the head's button opens and describes its own line, shut as the page loads: aria-expanded="false" aria-controls="${id}" aria-describedby="${id}"`);
    const kids = els(btn), glyph = kids[kids.length - 1], word = said(btn), shown = btn.kids.filter((k) => k.tag || k.text.trim());
    if (kids.length !== 1 || !glyph || glyph.tag !== "svg" || !glyph.cls.includes("amb-icon") || !/href="#amb-info"/.test(body.slice(glyph.at, body.indexOf("</svg>", glyph.at))) || shown[shown.length - 1] !== glyph || !word) { bad(btn, `the head's button holds its word, then the info glyph, and nothing else: <button ...>Cover<svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg></button>`); continue; }
    if (lineIds.has(id) || body.split(`id="${id}"`).length > 2) bad(ln, `the id "${id}" stands twice on the page: each head's line has an id nothing else holds, so its button opens that line alone`);
    lineIds.set(id, true);
    const text = said(ln), n = text.split(" ").length;
    if (els(ln).length || !/^[A-Z0-9]/.test(text) || !/\.$/.test(text) || n < 3 || n > 24) bad(ln, `the ${word} head's line reads "${text.slice(0, 60)}": it is one sentence of three to twenty-four words, plain words with no part inside, opening with a capital and ending with a full stop, that says what the column holds`);
    const at = els(tr).indexOf(th);
    if (table.cls.includes("amb-table--stack")) for (const row of find(table, (r) => r.tag === "tr" && r.parent.tag !== "thead")) {
      const c = els(row)[at];
      if (c && c.tag === "td" && attr(c, "data-label") !== word) { bad(c, `a cell under the ${word} head is labelled "${attr(c, "data-label") || ""}": data-label="${word}", the head's word, so a phone shows the same word as the key over it`); break; }
    }
  }
}
/* ---- a wide table (0.7.38, G1): more columns than a phone holds, kept as columns in a frame of its own that scrolls both ways,
   its first column and its head pinned; the frame is a named region the focus can reach ---- */
const WIDE_IS = '<div class="amb-wide" role="region" aria-labelledby="board-cap" tabindex="0"><table class="amb-table amb-table--wide"><caption id="board-cap">Lots on the board, in whole units</caption><thead>...five heads or more...</thead><tbody><tr><th scope="row">A12 Long grain</th><td class="is-num">1,240</td>...</tr>...</tbody></table></div>';
const NO_GROUND = ["amb-tile", "amb-plate", "amb-task", "amb-verdict", "amb-notice", "amb-card", "amb-stat", "amb-code", "amb-map", "amb-diagram", "amb-settings__list", "amb-option", "amb-tiles--strip"];
for (const fr of find(top, is("amb-wide"))) {
  const kids = els(fr), tb = kids[0], cap = tb && tb.tag === "table" ? els(tb).find((n) => n.tag === "caption") : null, cid = cap && attr(cap, "id");
  if (fr.tag !== "div" || kids.length !== 1 || loose(fr) || !tb || tb.tag !== "table" || !tb.cls.includes("amb-table--wide")) bad(fr, `a wide table's frame is a <div> that holds the one amb-table--wide table and nothing else, no words and no second table: ${WIDE_IS}`);
  if (attr(fr, "role") !== "region") bad(fr, `a wide table's frame is a named region, role="region": ${WIDE_IS}`);
  if (attr(fr, "tabindex") !== "0") bad(fr, "a wide table's frame has tabindex=\"0\", so a keyboard reaches it and scrolls it by the arrow keys");
  if (!cap || !cid || attr(fr, "aria-labelledby") !== cid) bad(fr, `a wide table's frame is named by its own table's caption: ${cap && cid ? `aria-labelledby="${cid}"` : '<caption id="board-cap"> in the table and aria-labelledby="board-cap" on the frame'}, so the two never drift`);
  let ground = null; for (let p = fr.parent; p && p !== top && !ground; p = p.parent) ground = p.cls.find((c) => c === "amb-pane" || c === "amb-sheet" || c === "amb-slide" || c === "amb-paper" || NO_GROUND.includes(c));
  if (ground === "amb-slide" || ground === "amb-paper") bad(fr, "a wide table on a slide or a paper: neither can scroll, and a sheet is never cut. Show the columns that matter, or split the board in two tables that fit");
  else if (ground && ground !== "amb-pane" && ground !== "amb-sheet") bad(fr, `a wide table standing on ${ground}, whose ground its pinned cells do not draw: stand it on the page, in a pane (amb-pane) or in a sheet`);
}
for (const t of find(top, is("amb-table--wide"))) {
  const heads = colHeads(t), bodied = find(t, (n) => n.tag === "tr" && n.parent.tag === "tbody");
  if (t.tag !== "table" || !t.parent || !t.parent.cls.includes("amb-wide")) bad(t, `an amb-table--wide outside an amb-wide frame: the frame is what scrolls, so the table stands inside one, ${WIDE_IS}`);
  if (t.cls.includes("amb-table--stack")) bad(t, "amb-table--wide with amb-table--stack: a wide table keeps its columns at every width and never stacks. One that stacks drops amb-table--wide and its frame");
  if (heads.length < 5) bad(t, `a wide table of ${heads.length} columns: five at least, for fewer fit a phone. A plain table, or amb-table--stack, holds fewer columns`);
  for (const tr of find(t, (n) => n.tag === "tr" && n.parent.tag !== "thead" && !n.cls.includes("amb-table__group"))) { const c = els(tr)[0]; if (!c || c.tag !== "th" || attr(c, "scope") !== "row") { bad(tr, 'a line of a wide table is led by its name, <th scope="row">, which stays in sight as the table scrolls, then its <td> cells'); break; } }
  const ex = find(t, is("amb-explain"));
  if (ex.length && bodied.length < 4) bad(ex[0], `a wide table of ${bodied.length} lines whose heads explain themselves: four lines at least, so a line has room under its head inside the frame, which clips. With fewer, write what the heads mean in the table's basis`);
}

/* ---- a long table (0.7.40, G4): ten lines or more whose head stays in view as the rows scroll under it; never a wide table, which pins
   its own head in its own frame, and never on a slide or a paper, which cannot scroll ---- */
const LONG_IS = '<table class="amb-table amb-table--long"><caption>Entries on the book, in whole units</caption><thead><tr><th scope="col">Code</th>...</tr></thead><tbody><tr><th scope="row">EN-1041</th><td>...</td></tr>...ten lines or more...</tbody></table>';
for (const t of find(top, is("amb-table--long"))) {
  if (t.tag !== "table" || !t.cls.includes("amb-table")) { bad(t, `amb-table--long on what is no amb-table: it is a modifier of the table itself, ${LONG_IS}`); continue; }
  const bodied = find(t, (n) => n.tag === "tr" && n.parent.tag === "tbody"), heads = find(t, (n) => n.tag === "th" && n.parent.parent.tag === "thead");
  if (t.cls.includes("amb-table--wide")) bad(t, "amb-table--long with amb-table--wide: a wide table pins its own head in its own frame, so it drops amb-table--long");
  if (bodied.length < 10) bad(t, `a long table of ${bodied.length} lines: ten at least, for a shorter table needs no head kept in view. Drop amb-table--long`);
  if (!heads.length) bad(t, "a long table with no head to keep in view: its first child after the caption is <thead><tr><th scope=\"col\">...</th></tr></thead>");
  let ground = null, held = false;
  for (let q = t.parent; q && q !== top; q = q.parent) { if (q.cls.includes("amb-slide") || q.cls.includes("amb-paper")) held = true; if (!ground) ground = q.cls.find((c) => c === "amb-pane" || c === "amb-sheet" || NO_GROUND.includes(c)); }
  if (held) bad(t, "a long table on a slide or a paper: neither scrolls, so no head needs keeping in view. Drop amb-table--long, and show the lines that matter");
  else if (ground && ground !== "amb-pane" && ground !== "amb-sheet") bad(t, `a long table standing on ${ground}, whose ground its kept head does not draw: stand it on the page, in a pane (amb-pane) or in a sheet`);
}

/* ---- a head that sorts (0.7.40, G2): a column's head whose word is a button, its mark last; the head carries aria-sort
   (ascending or descending) only while the rows are sorted by it, and only one head of a table does ---- */
const SORT_IS = '<th scope="col" aria-sort="ascending"><button type="button" class="amb-sort" data-amb-sort="lot">Lot<svg class="amb-icon amb-sort__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></button></th> (a head the rows are not sorted by is the same with no aria-sort)';
for (const n of find(top, (n) => /(^|\s)aria-sort(\s|=|$)/.test(n.attrs))) {
  const v = attr(n, "aria-sort"), own = n.tag === "th" && els(n).some(is("amb-sort"));
  if (!own) bad(n, `aria-sort on ${n.tag === "th" ? "a head with no amb-sort button" : "a <" + n.tag + ">"}: it stands only on the <th> of a column whose word is an amb-sort button, ${SORT_IS}. A head that does not sort carries none`);
  if (v !== "ascending" && v !== "descending") bad(n, `aria-sort="${v === undefined ? "" : v}": a head the rows are sorted by says "ascending" or "descending", and every other head says nothing, no aria-sort at all (a "none" is only a hint, and every head would carry one)`);
}
for (const t of find(top, (n) => n.tag === "table")) {
  const set = find(t, (n) => n.tag === "th" && /(^|\s)aria-sort(\s|=|$)/.test(n.attrs));
  if (set.length > 1) bad(set[1], `${set.length} heads of one table carry aria-sort: the rows are sorted by one column, so one head does. ambient.js takes it off the others when a head is tapped; written in a page it is on the one head the rows are in the order of`);
}
/* a cell's column, by place: each cell before it counts its colspan; the cell that starts at a column, or none where one spans across it */
const colAt = (cell) => els(cell.parent).filter((k) => k.tag === "td" || k.tag === "th").slice(0, els(cell.parent).filter((k) => k.tag === "td" || k.tag === "th").indexOf(cell)).reduce((s, k) => s + (Number(attr(k, "colspan")) || 1), 0);
const cellAtCol = (row, col) => { let c = 0; for (const k of els(row)) { if (k.tag !== "td" && k.tag !== "th") continue; if (c === col) return k; c += Number(attr(k, "colspan")) || 1; if (c > col) return null; } return null; };
for (const m of find(top, is("amb-sort__mark"))) if (!m.parent || !m.parent.cls.includes("amb-sort")) bad(m, `a sort mark standing outside its button: the mark is the last thing in the amb-sort button, ${SORT_IS}`);
{
  const keyed = new Map(), thin = new Set();
  for (const b of find(top, is("amb-sort"))) {
    const th = b.parent, tr = th && th.parent, table = tr && tr.parent && tr.parent.parent;
    if (th && th.tag === "th" && find(th, is("amb-explain")).length) { bad(th, "a head that sorts and explains itself: one head does one job. Sorting is the head's own tap, so write what the column holds in the table's basis, or sort by another head and let this one explain"); continue; }
    if (b.tag !== "button" || !th || th.tag !== "th" || !tr || !tr.parent || tr.parent.tag !== "thead" || !table || table.tag !== "table" || !table.cls.includes("amb-table") || attr(th, "scope") !== "col" || els(th).length !== 1 || loose(th)) { bad(b, `a head that sorts is the whole of a column's head: an amb-sort <button> alone in a <th scope="col"> in the <thead> of an amb-table, ${SORT_IS}`); continue; }
    let held = false; for (let p = th; p && p !== top; p = p.parent) if (p.cls.includes("amb-slide") || p.cls.includes("amb-paper")) held = true;
    if (held) { bad(b, "a head that sorts on a slide or a paper: neither can be tapped, and a table there is read as it stands. Put the rows in the order that serves the reader and leave the heads plain words"); continue; }
    const kids = els(b), mark = kids[kids.length - 1], shown = b.kids.filter((k) => k.tag || k.text.trim()), word = said(b);
    if (attr(b, "type") !== "button") bad(b, `the head's button is type="button", or a tap on it submits the form it stands in`);
    if (attr(b, "aria-label") !== undefined) bad(b, "the head's button is named by its word: no aria-label, which would hide the word the key and the cells show");
    if (kids.length !== 1 || !mark || mark.tag !== "svg" || !mark.cls.includes("amb-icon") || !mark.cls.includes("amb-sort__mark") || !/href="#amb-chevron"/.test(body.slice(mark.at, body.indexOf("</svg>", mark.at))) || shown[shown.length - 1] !== mark || !word) { bad(b, `the head's button holds its word, then the chevron as its mark, last, and nothing else: <button type="button" class="amb-sort" data-amb-sort="lot">Lot<svg class="amb-icon amb-sort__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></button>`); continue; }
    const key = attr(b, "data-amb-sort");
    if (!key) { bad(b, `a head that sorts with no key: data-amb-sort="${word.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "lot"}", the name the app reads from amb:sort to know which column to sort by`); continue; }
    if (!keyed.has(table)) keyed.set(table, new Set());
    if (keyed.get(table).has(key)) bad(b, `two heads of one table share the key "${key}": each head's data-amb-sort is its own, or the app cannot tell which column was meant`);
    keyed.get(table).add(key);
    const first = attr(b, "data-amb-sort-first");
    if (first !== undefined && first !== "descending") bad(b, `data-amb-sort-first="${first}": a head sorts ascending first, and data-amb-sort-first="descending" (the only value) makes a column of figures that matter most when large begin descending`);
    const lines = find(table, (r) => r.tag === "tr" && r.parent.tag === "tbody");
    if (lines.length < 3 && !thin.has(table)) { thin.add(table); bad(b, `a table of ${lines.length} line${lines.length === 1 ? "" : "s"} whose heads sort: three at least, since two lines are put in order by looking. With fewer, leave the heads plain words`); }
    /* the column is found by place, a colspan counted (0.7.57: a foot's Total may span the columns before a figure) */
    const at = colAt(th);
    /* a column of dates is put in order by the day, which the cell's words do not hold (02 Nov 2026 stands before 09 Oct 2026 as words): each
       date in it is a <time datetime> the app's listener reads (0.7.40, the review's L2); in a table that sorts itself (0.7.57) a cell's
       data-amb-key may carry the day instead, and it is then that day */
    for (const row of lines) {
      const c = cellAtCol(row, at), shown = c && (c.tag === "td" || c.tag === "th") ? said(c) : "", m = new RegExp("^(\\d{2}) (" + MONTHS.join("|") + ") (\\d{4})(?:, (\\d{2}:\\d{2}))?$").exec(shown);
      if (!m || find(c, (n) => n.tag === "time" && attr(n, "datetime")).length) continue;
      const iso = `${m[3]}-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, "0")}-${m[1]}${m[4] ? "T" + m[4] : ""}`, key = attr(c, "data-amb-key");
      if (key !== undefined && attr(table, "data-amb-sort") === "self") { if (key !== iso) { bad(c, `the ${word} column's day "${shown}" carries data-amb-key="${key}": a table that sorts itself puts the line in order by the key, so it is the same day, data-amb-key="${iso}"`); break; } continue; }
      bad(c, `the ${word} column holds dates as words ("${shown}"): a head that sorts puts a date's line in order by its day, and the words put 02 Nov 2026 before 09 Oct 2026. Write each date in this column as <${c.tag}><time datetime="${iso}">${shown}</time></${c.tag}> (the cell keeps its other attributes)`);
      break;
    }
    if (table.cls.includes("amb-table--stack")) for (const row of find(table, (r) => r.tag === "tr" && r.parent.tag !== "thead" && !r.cls.includes("amb-table__none") && !r.cls.includes("amb-table__group"))) {
      const c = cellAtCol(row, at);
      if (c && c.tag === "td" && attr(c, "data-label") !== word) { bad(c, `a cell under the ${word} head is labelled "${attr(c, "data-label") || ""}": data-label="${word}", the head's word, so a phone shows the same word as the key over it`); break; }
    }
  }
}
/* ---- filters that narrow by themselves (0.7.57; the review's 3 and 9): data-amb-narrows stands on a row of filters, a Filter alone or a
   Filters, and names tables and lists that are in the page; each line carries its tags; the page is written as a page with no script shows
   it, at All, every line shown and the none line hidden; every choice carries its tag, All's empty; each count is what the tags give with
   the other filters as they stand; a tag is on some line, unless its choice is written dimmed at 0; each line holds a tag of each filter's
   choices; and a table it narrows holds no
   subtotal and no foot, whose totals would stand under fewer lines than they add ---- */
const NARROW_IS = '<div class="amb-filter-row" role="group" aria-label="Filter the steps" data-amb-narrows="steps asks">, each choice with data-amb-tag="lane-desk" (All\'s data-amb-tag=""), each line with data-amb-tags="lane-desk state-waiting"';
/* how many elements carry an id, written in either quotes (0.7.68, the review's L7: a menu's id in single quotes was not counted) */
const idCount = (id) => (body.match(new RegExp("\\sid=([\"'])" + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\1", "g")) || []).length;
const byId = (id) => find(top, (n) => new RegExp('(^|\\s)id="' + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"').test(n.attrs));
/* the review's fourth round: one table or list is narrowed by one element. Two apart (two Filters alone, for Lane and State) each show
   what the other hides, and never combine; several kinds over one list stand in one row, which combines them */
const NARROWERS = find(top, (n) => /(^|\s)data-amb-narrows=/.test(n.attrs)), namedBy = new Map();
for (const h of NARROWERS) for (const id of new Set((attr(h, "data-amb-narrows") || "").trim().split(/\s+/).filter(Boolean))) namedBy.set(id, (namedBy.get(id) || []).concat([h]));
for (const h of NARROWERS) {
  const row = h.cls.includes("amb-filter-row"), ids = (attr(h, "data-amb-narrows") || "").trim().split(/\s+/).filter(Boolean);
  for (const id of ids) { const by = namedBy.get(id) || []; if (by.length > 1 && by[1] === h) bad(h, `#${id} is narrowed by ${by.length} elements: two filters apart over one table or list would each show what the other hides. Several kinds of filter over one list stand in one row, which combines them: ${NARROW_IS}`); }
  if (!row && !h.cls.includes("amb-filter") && !(h.cls.includes("amb-segment") && h.cls.includes("amb-segment--wrap"))) { bad(h, `data-amb-narrows on a <${h.tag}${h.cls.length ? ` class="${h.cls.join(" ")}"` : ""}>: it stands on a row of filters (amb-filter-row), a Filter alone (amb-filter) or a Filters (amb-segment amb-segment--wrap): ${NARROW_IS}`); continue; }
  if (!ids.length) { bad(h, `data-amb-narrows names nothing: it holds the id of each table or list the filters narrow, a space between: ${NARROW_IS}`); continue; }
  const targets = [], lines = [], lineAt = [];
  for (const id of ids) {
    const t = byId(id)[0];
    if (!t) { bad(h, `data-amb-narrows names "${id}", which no element in the page carries as its id: it names the id of each table or list the filters narrow`); continue; }
    const table = t.tag === "table" && t.cls.includes("amb-table");
    if (!table && !((t.tag === "ul" || t.tag === "ol") && t.cls.includes("amb-list"))) { bad(t, `data-amb-narrows names "${id}", a <${t.tag}>: filters narrow an amb-table (its <tbody> lines) or an amb-list (its <li> lines)`); continue; }
    targets.push(t);
    const sums = find(t, is("amb-table__subtotal")).length, foot = table && els(t).some((x) => x.tag === "tfoot");
    if (table && (sums || foot)) bad(t, `#${id}, a table that filters narrow, holds ${sums ? "a subtotal" : ""}${sums && foot ? " and " : ""}${foot ? "a foot" : ""}: a part narrowed to fewer lines would still show the total of all of them under the lines left. Leave the subtotals and the foot out of a table that narrows, or let the app narrow it and count again`);
    const own = table
      ? find(t, (r) => r.tag === "tr" && r.parent.tag === "tbody" && r.parent.parent === t && !rowHas(r.parent, "data-amb-none") && !["amb-table__group", "amb-table__subtotal", "amb-table__none"].some((c) => r.cls.includes(c)))
      : els(t).filter((li) => li.tag === "li" && !rowHas(li, "data-amb-none"));
    const none = table ? els(t).find((b) => b.tag === "tbody" && rowHas(b, "data-amb-none")) : els(t).find((li) => rowHas(li, "data-amb-none"));
    const bare = own.filter((l) => !(attr(l, "data-amb-tags") || "").trim()), shut = own.filter((l) => rowHas(l, "hidden"));
    if (bare.length) bad(bare[0], `${bare.length} line${bare.length === 1 ? "" : "s"} of #${id} with no data-amb-tags: each line carries a tag for each filter (data-amb-tags="lane-desk state-waiting"), or no choice but All can show it`);
    if (shut.length) bad(shut[0], `a line of #${id} written hidden: a page with no script shows every line, so the page is written with every line shown and ambient.js hides what the choices leave out`);
    if (none && own.length && !rowHas(none, "hidden")) bad(none, `the none line of #${id} written shown: it is written hidden (${table ? "<tbody data-amb-none hidden>" : '<li class="amb-empty" data-amb-none hidden>'}), and ambient.js shows it when the filters leave nothing`);
    own.forEach((l) => { lines.push((attr(l, "data-amb-tags") || "").trim().split(/\s+/).filter(Boolean)); lineAt.push([l, id]); });
  }
  const sets = row ? els(h).filter(is("amb-filter")) : [h], optsOf = (s) => find(s, (o) => o.cls.includes("amb-filter__opt") || o.cls.includes("amb-segment__opt"));
  const label = (o) => said(find(o, is("amb-filter__word"))[0] || o, "amb-segment__count");
  let tagged = true;
  for (const s of sets) optsOf(s).forEach((o, i) => {
    const tag = attr(o, "data-amb-tag");
    if (tag === undefined) { bad(o, i === 0 ? `All carries no data-amb-tag: in filters that narrow by themselves All is data-amb-tag="", which every line holds` : `the choice ${label(o)} carries no data-amb-tag: in filters that narrow by themselves each choice names the tag its lines carry, data-amb-tag="lane-desk"`); tagged = false; }
    else if (i === 0 && tag.trim()) { bad(o, `the first choice, ${label(o)}, carries data-amb-tag="${tag}": it is All, data-amb-tag="", which every line holds`); tagged = false; }
    else if (i > 0 && attr(o, "aria-pressed") === "true") bad(o, `filters that narrow by themselves written with ${label(o)} pressed: a page with no script shows every line, so the page is written at All and the counts for All`);
  });
  if (!tagged || !targets.length) continue;
  const on = sets.map((s) => { const p = optsOf(s).find((o) => attr(o, "aria-pressed") === "true"); return p ? (attr(p, "data-amb-tag") || "").trim() : ""; }), holds = (tags, want) => want.every((g) => !g || tags.includes(g));
  sets.forEach((s, i) => optsOf(s).forEach((o) => {
    const tag = (attr(o, "data-amb-tag") || "").trim(), want = on.slice(), c = find(o, is("amb-segment__count"))[0], written = c ? said(c) : "";
    want[i] = tag;
    const n = lines.filter((t) => holds(t, want)).length;
    if (c && num(written) !== n) bad(o, `the choice ${label(o)} counts ${written}, and the lines' tags give ${n}: each count is how many lines that choice leaves with the other filters as they stand`);
    if (tag && !lines.some((t) => t.includes(tag)) && !(attr(o, "aria-disabled") === "true" && num(written) === 0)) bad(o, `the choice ${label(o)}'s tag "${tag}" is on no line of #${ids.join(" or #")}: misspelt, or a choice with nothing behind it, which is written dimmed at 0 (aria-disabled="true")`);
  }));
  /* each line holds a tag of each filter's choices, All aside (the review's second round): a line that holds none shows under All alone,
     so a choice whose tag is misspelt, even written dimmed at 0 as a choice with nothing behind it, leaves its lines dead */
  const kindOf = (s) => attr(find(s, is("amb-filter__menu"))[0] || s, "aria-label") || "";
  sets.forEach((s) => {
    const tags = optsOf(s).map((o) => (attr(o, "data-amb-tag") || "").trim()).filter(Boolean), stray = lines.findIndex((t) => !t.some((g) => tags.includes(g)));
    if (!tags.length || stray < 0) return;
    const [l, id] = lineAt[stray], name = said(find(l, is("amb-row__title"))[0] || els(l)[0] || l).slice(0, 40);
    bad(l, `the line "${name}" of #${id} holds no tag of the ${kindOf(s)} filter's choices (${tags.join(", ")}): each line holds one tag for each filter, so the choice it belongs to shows it. A tag misspelt on a choice leaves that choice's lines to All alone`);
  });
}
/* ---- a table that sorts itself (0.7.57, the review's 8): its columns are found in one head row (a head in two rows, with column groups or
   a head over two rows, is the app's to sort), and a column of figures says so with is-num on its head, or its figures sort as words ---- */
const FIGURE = /^\(?[−-]?(?:[A-Z]{2,3}\s)?[−-]?\d[\d,]*(?:\.\d+)?[km%]?\)?$/;
for (const t of find(top, (n) => n.tag === "table" && attr(n, "data-amb-sort") === "self")) {
  const heads = find(t, (r) => r.tag === "tr" && r.parent.tag === "thead");
  if (heads.length !== 1) { bad(t, `a table that sorts itself with ${heads.length} head rows: it finds each column by its place in one head row, so its head is one row. A head in two rows (column groups, or a head over two rows) is sorted by the app`); continue; }
  const lines = find(t, (r) => r.tag === "tr" && r.parent.tag === "tbody" && !["amb-table__group", "amb-table__subtotal", "amb-table__none"].some((c) => r.cls.includes(c)));
  for (const th of els(heads[0])) {
    if (th.tag !== "th" || th.cls.includes("is-num") || !find(th, is("amb-sort")).length) continue;
    const col = colAt(th), words = lines.map((r) => cellAtCol(r, col)).filter(Boolean).map((c) => said(c)).filter(Boolean);
    if (words.length && words.every((w) => FIGURE.test(w))) bad(th, `the ${said(th)} column of a table that sorts itself holds figures ("${words[0]}") under a head with no is-num: the table reads a figure only under <th scope="col" class="is-num">, and sorts other words as words, so RM 1,250.00 would stand before RM 999.00`);
  }
}
/* ---- a status end (0.7.37, G11): the place's indicators and its one action as quiet pills, then up to two plain
   circles (the bell, the key), five controls at most. A pill whose word may go (amb-status__word) leads with its glyph
   and says its word and its count in its aria-label, so it is named wherever its word is not drawn; a link to another
   app names that app and opens where it is ---- */
const END_PILL = '<button type="button" class="amb-pill amb-pill--quiet" aria-label="Waiting, 3"><svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-inbox"/></svg><span class="amb-status__word">Waiting</span><span class="amb-segment__count">3</span></button>';
for (const e of find(top, is("amb-status__end"))) {
  const kids = els(e), pill = (k) => k.cls.includes("amb-pill") && k.cls.includes("amb-pill--quiet") && (k.tag === "a" || (k.tag === "button" && attr(k, "type") === "button"));
  const circle = (k) => k.tag === "button" && attr(k, "type") === "button" && k.cls.includes("amb-circle") && k.cls.includes("amb-circle--plain");
  if (loose(e)) bad(e, "words loose in a status end: each control says its own word");
  if (attr(e, "aria-label") !== undefined || attr(e, "role") !== undefined) bad(e, 'a status end with a name or a role of its own: the status is the group, <div class="amb-status__end"> takes neither');
  if (kids.length > 5) bad(e, `a status end of ${kids.length} controls: five at most, the place's indicators and its one action as quiet pills, then the bell and the key as plain circles`);
  const odd = kids.find((k) => !pill(k) && !circle(k));
  if (odd) { bad(odd, `a status end holds quiet pills, then plain circles, and nothing else: ${END_PILL}, or <button type="button" class="amb-circle amb-circle--plain" aria-label="Alerts, this device"> holding its glyph`); continue; }
  const at = kids.findIndex(circle);
  if (at >= 0 && kids.slice(at).some(pill)) bad(e, "a pill after a circle in a status end: the pills come first, then the circles, last");
  if (kids.filter(circle).length > 2) bad(e, `${kids.filter(circle).length} circles in a status end: two at most, the bell and the key`);
  const glyphs = kids.filter(pill).map((k) => { const g = els(k)[0]; return g && g.tag === "svg" ? (/href="#amb-([a-z-]+)"/.exec(body.slice(g.at, body.indexOf("</svg>", g.at))) || [])[1] : ""; }).filter(Boolean);
  const twice = glyphs.find((g, i) => glyphs.indexOf(g) !== i);
  if (twice) bad(e, `two pills in one status end carry the ${twice} glyph: one glyph for one job, so a glyph beside its count names one pill (clock for Now, inbox for Waiting, check for Approve)`);
  /* every pill, words or none: a name it is given starts with what the eye reads on it (speech input says what it sees),
     compared with the commas between words dropped, never through a RegExp made of the page's words */
  const flat = (s) => s.replace(/,(\s|$)/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  /* a name starts with what is shown when what follows is not more of the same word or figure ("Waiting, 30" and "Waiting,
     3,000" name no pill showing 3: after it no letter, no digit, and no comma or full stop that runs on into a digit); what
     is shown leaves out what is hidden (a negative chip held hidden until it carries a count) */
  const leads = (label, shows) => { const f = flat(label), v = flat(shows); return f.startsWith(v) && !/^([\p{L}\p{N}]|[,.]\p{N})/u.test(f.slice(v.length)); };
  const seen = (n) => (n.text !== undefined ? n.text : /(^|\s)hidden(\s|=|$)/.test(n.attrs || "") ? "" : n.kids.map(seen).join(" ")).replace(/\s+/g, " ").trim();
  for (const k of kids.filter(pill)) {
    const wordEl = find(k, is("amb-status__word"))[0], countEl = find(k, is("amb-segment__count"))[0], label = attr(k, "aria-label"), n = countEl ? said(countEl) : "";
    if (countEl && !/^\d{1,3}(,\d{3})*$/.test(n)) bad(countEl, `a count in a status end reads "${n}": a whole number, with its comma from 1,000`);
    const shows = seen(k), word = wordEl ? said(wordEl) : shows, says = (word + (n ? ", " + n : "")).trim();
    if (wordEl) {
      const first = els(k)[0];
      if (!first || first.tag !== "svg" || !first.cls.includes("amb-icon")) bad(k, `the ${word} pill's word is not drawn on a narrow row, so a glyph leads it and names it there: ${END_PILL}`);
      if (!label || !leads(label, shows)) bad(k, `the ${word} pill says its word${n ? " and its count" : ""} to a reader whatever is drawn: aria-label="${says}"`);
    } else if (label !== undefined && !leads(label, shows)) bad(k, `the pill named "${label}" shows "${shows}": a name starts with what the eye reads on it, aria-label="${shows}" and what more it says after, or no aria-label`);
    if (k.tag !== "a") continue;
    const href = attr(k, "href"), name = label || shows;
    if (/(^|\s)target\s*=/i.test(k.attrs)) bad(k, `the ${word} link opens another window (target): it opens where it is`);
    if (!href || href === "#" || href === "...") bad(k, `the ${word} link goes nowhere: href="/accounts/approve", the address of the app it opens (its whole address on another origin), or href="#place" for a place in this one`);
    else if (!href.startsWith("#") && !(leads(name, shows) && /^ (in|on) \S/.test(flat(name).slice(flat(shows).length)))) bad(k, `the ${word} link leaves this app, so its name says for where after what it shows: aria-label="${says}, in Accounts"`);
  }
}
const AGE = /^(Now|\d{1,2} (min|h|d|wk))$/;
for (const r of find(top, (n) => n.cls.includes("amb-row") && find(n, (x) => x.cls.includes("amb-row__age") || x.cls.includes("amb-row__act")).length)) {
  const age = find(r, is("amb-row__age")), act = find(r, is("amb-row__act"));
  if (!["button", "a"].includes(r.tag)) { bad(r, 'an item that waits is one tap: <li><button type="button" class="amb-row">, the whole row, holding its age and its action'); continue; }
  if (find(r, (n) => ["button", "a", "input", "select"].includes(n.tag)).length) bad(r, "a control inside an item that waits: the whole row is its one tap");
  if (age.length !== 1 || act.length !== 1 || age[0].parent !== act[0].parent || !age[0].parent.cls.includes("amb-row__trail--stack")) bad(r, 'an item that waits ends with <span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__age">12 min</span><span class="amb-row__act">Answer</span></span>: one age and one action');
  else if (!AGE.test(said(age[0]))) bad(age[0], `an age reads "${said(age[0])}": how long it has waited, short: Now, 12 min, 3 h, 2 d or 1 wk. Never ago and never a date`);
}
for (const j of find(top, is("amb-journal"))) {
  let last = null;
  for (const e of els(j)) {
    const meta = els(e)[0], time = meta && els(meta)[0];
    if (e.tag !== "li" || !e.cls.includes("amb-journal__entry") || !meta || !meta.cls.includes("amb-journal__meta") || !time || time.tag !== "time" || !words(meta, "amb-journal__kind") || !words(e, "amb-journal__text")) { bad(e, 'a journal entry is <li class="amb-journal__entry"> opening with <p class="amb-journal__meta"><time datetime="2026-11-14T14:12">14 Nov 2026, 14:12</time><span class="amb-journal__ref">ORD 0418</span><span class="amb-journal__kind">Price asked</span></p>, then <p class="amb-journal__text">what changed</p>'); break; }
    const dt = attr(time, "datetime") || "", m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(dt), shown = said(time);
    if (!m || +m[2] < 1 || +m[2] > 12 || shown !== `${m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}, ${m[4]}:${m[5]}`) { bad(time, `a journal's time reads "${shown}" with datetime="${dt}": write <time datetime="2026-11-14T14:12">14 Nov 2026, 14:12</time>, the same moment both ways, on the 24-hour clock`); break; }
    if (last && dt > last) { bad(e, `an entry of ${shown} stands after an older one: a journal runs newest first`); break; }
    last = dt;
  }
}
const SENT = ["Sending", "Sent", "Seen", "Not sent"], HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
/* 0.7.60: a thread may hold days (li.amb-thread__day) over its lines, a line may quote another (span.amb-msg__quote first in its
   words), and a line's words may be a button that opens its acts (a menu since 0.7.68, div.amb-msg__acts.amb-menu, after its meta). A boolean attribute is read
   with every quoted value taken out first, so a word inside a label never passes for it */
const boolOn = (n, a) => new RegExp("(^|\\s)" + a + "(?=\\s|=|/|$)").test(n.attrs.replace(/"[^"]*"|'[^']*'/g, '""'));
const LINE_FIX = 'a line of a thread is <li class="amb-msg"> (theirs) or <li class="amb-msg amb-msg--mine">, holding <p class="amb-msg__text"> and then <p class="amb-msg__meta">, then <p class="amb-msg__rx"> where it has reactions; a line that opens its acts holds <button type="button" class="amb-msg__text" aria-expanded="false" aria-controls="its-acts">, its meta, then <div class="amb-msg__acts amb-menu" id="its-acts" hidden>, its menu';
/* 0.7.81, a link in a line's words: the words stay a paragraph, each link an <a> of its own, its card last of what is read, and where the line has acts
   one button last in the words opens them */
const LINK_FIX = 'a link in a line\'s words is <a class="amb-msg__url" href="https://example.com/prices" target="_blank" rel="noopener noreferrer">example.com/prices</a>, words alone, in <p class="amb-msg__text">';
const CARD_FIX = 'a link\'s card stands once, after the words and their links: <a class="amb-msg__card" href="the link it is of" target="_blank" rel="noopener noreferrer"><img class="amb-msg__card-pic" src="./card.jpg" alt=""> (where it has one)<span class="amb-msg__card-title">Prices</span><span class="amb-msg__card-text">What the page is</span> (where it says)<span class="amb-msg__card-site">example.com</span></a>';
const OPENER_FIX = 'a line whose words hold a link and that has acts opens them by one button, last in its words: <button type="button" class="amb-msg__open" aria-expanded="false" aria-controls="its-acts" aria-label="What this message can do"><svg class="amb-icon" aria-hidden="true"><use href="#amb-more"/></svg></button>';
const APART = ["tabindex", "data-amb-open", "data-amb-to", "hidden", "role", "aria-hidden", "aria-label", "aria-labelledby", "aria-describedby"];
const awayFault = (a) => { const h = (attr(a, "href") || "").trim(), scheme = /^([a-z][a-z0-9+.-]*):/i.exec(h), rel = (attr(a, "rel") || "").split(/\s+/); return a.tag !== "a" || a.cls.length !== 1 || !h || h.startsWith("#") || (scheme && !/^https?$/i.test(scheme[1])) || attr(a, "target") !== "_blank" || !rel.includes("noopener") || !rel.includes("noreferrer") || APART.some((x) => hasAttr(a, x)); };
const QUOTE_FIX = 'a quote stands first in a line\'s words: <span class="amb-msg__quote"><b class="amb-msg__quote-who">You</b><span class="amb-msg__quote-text">the words it answers</span></span>, then the reply';
const ACT_FIX = 'a line\'s acts are a menu (0.7.68): one to six rows, <button type="button" class="amb-menu__item"><svg class="amb-icon" aria-hidden="true"><use href="#amb-reply"/></svg>Reply</button>, each with words and a glyph before them where it has one, after a row of reactions where it has one; the last row of a line of mine may be <button type="button" class="amb-menu__item amb-menu__item--danger"><svg class="amb-icon" aria-hidden="true"><use href="#amb-trash"/></svg>Delete</button>, and a line whose quote takes the reader to its line opens them with Go to quote';
/* 0.7.65: a quote that takes the reader to the line it answers, the act that does the same for a keyboard, and the typing line */
const GOTO_FIX = 'a line whose quote takes the reader to the line it answers (<span class="amb-msg__quote" data-amb-to="line-7">) opens its acts, after a row of reactions where it has one, with <button type="button" class="amb-menu__item" data-amb-to="line-7">Go to quote</button>, naming the same line; no other act carries data-amb-to';
const TYPING_FIX = 'a sign that someone is typing is <p class="amb-thread__typing" role="status"></p> straight after its thread, once: empty while nobody types and Typing while the other side does, the word alone';
/* 0.7.61: Seen and its ticks, the reactions to a line, and the row to choose one from */
const STATE_FIX = 'a line of mine says where it is: <span class="amb-msg__state">Sending</span>, Not sent, <span class="amb-msg__state"><svg class="amb-icon" aria-hidden="true"><use href="#amb-check"/></svg>Sent</span> (the tick may be left out) or, once the other side has opened it, <span class="amb-msg__state is-seen"><svg class="amb-icon" aria-hidden="true"><use href="#amb-checks"/></svg>Seen</span>';
const RX_FIX = 'the reactions to a line stand after its meta: <p class="amb-msg__rx"> holding one or two <span class="amb-chip">\u{1F44D}<span class="amb-vh">, from Harbour Mart</span></span>, an emoji each (one character drawn as an emoji: no skin tone and no joined pair, and a heart carries its U+FE0F) and who in words a reader hears, one from each side, nothing that acts';
const REACT_FIX = 'a row of reactions stands first in a line\'s acts: <span class="amb-react" role="group" aria-label="React"> holding two to six <button type="button" class="amb-react__opt" aria-pressed="false" aria-label="Thumbs up">\u{1F44D}</button>, an emoji each (one character drawn as an emoji, a heart with its U+FE0F) with its name, at most one pressed: the one pressed is the reaction under the line from you';
const EMOJI = /^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)$/u;
/* 0.7.62: a photo in a line, a photo seen large, a photo ready in the box and the circle that adds one */
const PIC_FIX = 'a photo is a line of its own, the picture alone in its words: <img class="amb-msg__pic" src="./photo.jpg" alt="Photo from Harbour Mart, 14:20">, who sent it and when said in its alt, and no other picture in a line; where the page cannot show it, <span class="amb-msg__pic amb-msg__pic--none"><svg class="amb-icon" aria-hidden="true"><use href="#amb-image"/></svg>Photo no longer kept</span> (#amb-lock while it is sealed), its glyph then its words';
const PIC_ONE = '<img class="amb-msg__pic" src="./photo.jpg" alt="Photo from Harbour Mart, 14:20">';
const ALBUM_FIX = 'an album is two to ten photos alone in a line\'s words: <span class="amb-msg__pics"><img class="amb-msg__pic" src="./photo-1.jpg" alt="Photo 1 of 3 from Harbour Mart, 14:20"><img class="amb-msg__pic" src="./photo-2.jpg" alt="Photo 2 of 3 from Harbour Mart, 14:20">...</span>, each photo\'s alt saying which it is, who sent it and when; a photo the page cannot show is <span class="amb-msg__pic amb-msg__pic--none"><svg class="amb-icon" aria-hidden="true"><use href="#amb-image"/></svg>Gone</span> in its place, its glyph then a word of eight letters at most, with <span class="amb-vh">Photo 2 of 3, </span> between them where a reader is helped to hear which; an album of which the page can show none is no album: the words hold the line\'s none form alone';
const READY_FIX = 'several photos ready to send stand first in the box\'s reply line, two to ten in a row of their own: <p class="amb-compose__ref"><span class="amb-compose__ref-pics"><img class="amb-compose__ref-pic" src="./photo-1.jpg" alt="Photo 1 of 3">...</span><span class="amb-compose__ref-text"><b>3 photos</b> ready to send</span><button type="button" class="amb-circle" aria-label="Take the photos away">...</button></p>, the count said in its words';
/* 0.7.62, the review: a picture (a photo in a line, seen large or ready to send) carries its name and is never hidden, loads from
   the page's own origin, and gives its width and height both, as whole pixels, or neither */
const hasAttr = (n, a) => new RegExp("(^|\\s)" + a + "(\\s|=|$)").test((n.attrs || "").replace(/"[^"]*"|'[^']*'/g, '""'));
/* 0.7.70: the first of several photos that carries an alt another one of them already has (an album, a sheet's body, a row ready to send) */
const altTwin = (imgs) => imgs.find((p, i) => imgs.slice(0, i).some((q) => attr(q, "alt") === attr(p, "alt")));
const picFault = (n) => !(attr(n, "alt") || "").trim() || hasAttr(n, "aria-hidden") || hasAttr(n, "role") || hasAttr(n, "hidden") ? "a photo carries its name in a plain alt (who sent it and when, as Photo from Harbour Mart, 14:20) and is never hidden: hidden, aria-hidden or a role takes its line's name away"
  : !hasAttr(n, "src") || !(attr(n, "src") || "").trim() || /^([a-z][a-z0-9+.-]*:|[\/\\]{2})/i.test((attr(n, "src") || "").trim()) || hasAttr(n, "srcset") ? "a photo's src is a file of the page's own origin (./photo.jpg), and it has no srcset: a page under default-src 'none' loads no other, and an app that shows a decrypted photo adds blob: to its own img-src"
  : hasAttr(n, "width") !== hasAttr(n, "height") || ["width", "height"].some((a) => hasAttr(n, a) && !/^[1-9]\d*$/.test(attr(n, a) || "")) ? "a photo's width and height are its own pixels, both whole numbers, or neither" : "";
const ADD_FIX = 'a box that takes a photo holds <button type="button" class="amb-circle amb-compose__add" aria-label="Add a photo"><svg class="amb-icon" aria-hidden="true"><use href="#amb-image"/></svg></button> straight before its textarea, once (a box that attaches a file too opens a menu from one circle there, 0.7.72)';
const ATTACH_FIX = 'a box that attaches more than a photo opens what it attaches from one circle straight before its textarea: <div class="amb-menu-at"><button type="button" class="amb-circle amb-compose__add" aria-label="Attach" aria-expanded="false" aria-controls="attach-menu"><svg class="amb-icon" aria-hidden="true"><use href="#amb-plus"/></svg></button><div class="amb-menu" id="attach-menu" hidden><button type="button" class="amb-menu__item"><svg class="amb-icon" aria-hidden="true"><use href="#amb-image"/></svg>Photos</button><button type="button" class="amb-menu__item"><svg class="amb-icon" aria-hidden="true"><use href="#amb-doc"/></svg>PDF</button></div></div>, two to four rows, each with its glyph, once';
const OPEN_FIX = 'a file the page can open is opened from its line\'s acts: its words open them (<button type="button" class="amb-msg__text" aria-expanded="false" aria-controls="its-acts">), and Open stands first in them after the reactions (after Send again in a line not sent), <button type="button" class="amb-menu__item"><svg class="amb-icon" aria-hidden="true"><use href="#amb-doc"/></svg>Open</button>';
const FILE_FIX = 'a file is a line of its own, alone in its words: <span class="amb-msg__file"><svg class="amb-icon" aria-hidden="true"><use href="#amb-doc"/></svg><span class="amb-msg__file-name">Invoice ORD 0418.pdf</span><span class="amb-msg__file-meta">PDF, 2.4 MB</span></span>, its glyph (#amb-lock while it is sealed), its name, then what it is and its size, or its state where the page cannot open it (Sealed. Unlock to open.); its acts open it';
/* 0.7.73 (Salt's chat, step 5: a voice note, both ways). A voice note is a line of its own: a play circle and a bar that opens the line's acts,
   or, where the page cannot play it, a glyph and its words; the box records from a circle where Send stands, one line takes the box while it
   records, and a note ready to send stands first in the reply line behind a play circle */
const VOICE_FIX = 'a voice note is a line of its own, alone in its words: <p class="amb-msg__text"><span class="amb-msg__voice"><button type="button" class="amb-circle amb-msg__play" aria-label="Play the voice note"><svg class="amb-icon" aria-hidden="true"><use href="#amb-play"/></svg></button><button type="button" class="amb-msg__voice-bar" aria-expanded="false" aria-controls="its-acts"><progress class="amb-msg__voice-track" max="42" value="0" aria-hidden="true"></progress><span class="amb-msg__voice-len"><span class="amb-vh">Voice note, </span>0:42</span></button></span></p>: the circle plays it (#amb-pause and Pause while it plays), the bar opens the line\'s acts (a <span class="amb-msg__voice-bar"> where the line opens none), its max the note\'s seconds; a note the page cannot play holds its glyph (#amb-lock while it is sealed, #amb-mic where it is no longer kept) in place of the circle and its words alone in the bar, <span class="amb-msg__voice-len">Voice note, 0:42. Unlock to hear it.</span>';
const MIC_FIX = 'a box that records holds <button type="button" class="amb-circle amb-circle--lg amb-compose__voice" aria-label="Record a voice note"><svg class="amb-icon" aria-hidden="true"><use href="#amb-mic"/></svg></button> beside its Send, the two last in the box, one of them hidden: the circle that records shows while the box holds nothing to send, Send once it does';
const REC_FIX = 'while a box records, one line takes it: <div class="amb-compose__rec"><button type="button" class="amb-circle" aria-label="Throw the recording away"><svg class="amb-icon" aria-hidden="true"><use href="#amb-trash"/></svg></button><span class="amb-compose__rec-time" role="timer">Recording 0:07</span><button type="button" class="amb-circle amb-circle--lg" aria-label="Stop recording"><svg class="amb-icon" aria-hidden="true"><use href="#amb-stop"/></svg></button></div>, every other part of the box hidden meanwhile (the way down and a reply line aside); hidden while it does not record';
const VOICE_READY_FIX = 'a voice note ready to send stands first in the box\'s reply line behind its play circle: <p class="amb-compose__ref"><button type="button" class="amb-circle amb-compose__ref-play" aria-label="Play the voice note"><svg class="amb-icon" aria-hidden="true"><use href="#amb-play"/></svg></button><span class="amb-compose__ref-text"><b>Voice note, 0:42</b> ready to send</span><button type="button" class="amb-circle" aria-label="Take the voice note away">...</button></p>, its length said in its words';
const LEN = /(^|[^\d:])(\d{1,2}):([0-5]\d)(?![\d:])/;
const playFault = (b, cls) => { const g = glyphOf(els(b)[0]), lab = attr(b, "aria-label") || "", word = /\bpause\b/i.test(lab) ? "#amb-pause" : /\bplay\b/i.test(lab) ? "#amb-play" : "";
  return b.tag !== "button" || attr(b, "type") !== "button" || b.cls.length !== 2 || !b.cls.includes("amb-circle") || !b.cls.includes(cls) || els(b).length !== 1 || loose(b) || !word || g !== word || boolOn(b, "hidden") || boolOn(b, "disabled") || ["tabindex", "aria-hidden", "role"].some((a) => hasAttr(b, a)); };
const FILE_READY_FIX = 'a file ready to send stands first in the box\'s reply line as its tile: <p class="amb-compose__ref"><svg class="amb-icon amb-compose__ref-file" aria-hidden="true"><use href="#amb-doc"/></svg><span class="amb-compose__ref-text"><b>Receipt 0418.pdf</b> ready to send</span><button type="button" class="amb-circle" aria-label="Take the file away">...</button></p>';
/* the review of 0.7.61: a meta is who, Edited where the line was edited, its time, then a line of mine's state and, not sent, its Send again;
   nothing else, so a Seen, a Sent or a sign of typing never stands in it outside the state */
const META_FIX = 'a line\'s meta is who, then its time: <span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time>; a line edited says so between the two (<span>You</span><span>Edited</span><time datetime="2026-11-14T14:16">14:16</time>), and a line of mine ends with its state and, not sent, <button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Send again</button>';
/* 0.7.68: a menu, a control's list of acts or of choices floating over the page (a line's acts are one). Each row a button (or a link that
   goes somewhere) with words, a glyph before them where it has one; the act that takes something away last; a menu of choices presses one,
   each row ending in the tick ambient.js does not draw (the stylesheet shows it on the one pressed), and holds no act beside them */
const ITEM_FIX = 'a menu holds a row an act: <button type="button" class="amb-menu__item"><svg class="amb-icon" aria-hidden="true"><use href="#amb-copy"/></svg>Copy</button>, a glyph before its words where it has one (or <a class="amb-menu__item" href="./order">Open the order</a>, which goes somewhere), and the act that takes something away last, <button type="button" class="amb-menu__item amb-menu__item--danger">Delete</button>';
const CHOICE_FIX = 'a menu of choices presses the one chosen: each row <button type="button" class="amb-menu__item" aria-pressed="false">ORD 0412<svg class="amb-icon" aria-hidden="true"><use href="#amb-check"/></svg></button>, its words then the tick, one row aria-pressed="true", and no act among them';
const glyphOf = (g) => { const u = g && els(g)[0]; return g && g.tag === "svg" && g.cls.includes("amb-icon") && g.cls.length === 1 && attr(g, "aria-hidden") === "true" && els(g).length === 1 && u.tag === "use" ? attr(u, "href") || "" : null; };
function itemFault(items, max, choices) {
  if (!items.length || items.length > max) return `a menu of ${items.length} rows: it holds one to ${max}. ` + ITEM_FIX;
  for (const b of items) {
    if (!b.cls.includes("amb-menu__item") || b.cls.some((c) => c.startsWith("amb-") && c !== "amb-menu__item" && c !== "amb-menu__item--danger") || !(b.tag === "button" ? attr(b, "type") === "button" : b.tag === "a" && (attr(b, "href") || "").trim())) return `${open(b)} in a menu: ` + ITEM_FIX;
    if (!said(b)) return "a row of a menu with no words: " + ITEM_FIX;
    if (boolOn(b, "hidden") || boolOn(b, "disabled") || hasAttr(b, "role")) return `${open(b)} written hidden, disabled or with a role: a menu shows every row it holds as the button or link it is, so an act that cannot be taken now is left out`;
    if (els(b).some((g) => glyphOf(g) === null) || els(b).length > 1) return `${open(b)} holding ${els(b).some((g) => glyphOf(g) === null) ? "an element that is no glyph" : "two elements"}: a row is its words and one glyph, <svg class="amb-icon" aria-hidden="true"><use href="#amb-copy"/></svg>. ` + ITEM_FIX;
  }
  const pressed = items.filter((b) => hasAttr(b, "aria-pressed")), danger = items.filter((b) => b.cls.includes("amb-menu__item--danger"));
  if (pressed.length && pressed.length !== items.length) return "a menu with some rows pressed and some not: " + CHOICE_FIX;
  if (pressed.length && !choices) return "rows pressed in a menu of acts: " + ITEM_FIX;
  if (!pressed.length && choices) return "the line naming where the box answers opens a menu of choices: " + CHOICE_FIX;
  if (pressed.length) {
    if (items.some((b) => b.tag !== "button" || !["true", "false"].includes(attr(b, "aria-pressed")) || glyphOf(els(b)[0]) !== "#amb-check" || b.kids.slice(b.kids.indexOf(els(b)[0]) + 1).some((x) => x.text !== undefined && x.text.trim()) || danger.includes(b))) return CHOICE_FIX;
    if (pressed.filter((b) => attr(b, "aria-pressed") === "true").length !== 1) return "a menu of choices with " + (pressed.some((b) => attr(b, "aria-pressed") === "true") ? "two" : "none") + " pressed: one row stands for the choice that holds. " + CHOICE_FIX;
  } else if (items.some((b) => els(b).length && b.kids.slice(0, b.kids.indexOf(els(b)[0])).some((x) => x.text !== undefined && x.text.trim()))) return "a glyph after a row's words: in a menu of acts the glyph stands before them. " + ITEM_FIX;
  else if (items.some((b) => els(b).length) && items.some((b) => !els(b).length)) return "a menu with a glyph on some rows and none on others: give every act its glyph, or none, so their words stand in one column. " + ITEM_FIX;
  if (danger.length && items[items.length - 1] !== danger[0]) return "a row that takes something away before another row: it stands last, once. " + ITEM_FIX;
  const names = items.map((b) => said(b).toLowerCase());
  if (new Set(names).size !== names.length) return "two rows of one name in a menu: each does a different thing";
  return "";
}
for (const th of find(top, is("amb-thread"))) {
  const kids = els(th), days = kids.some((n) => n.cls.includes("amb-thread__day"));
  let dayAt = "", since = 1, opened = 0;
  for (const msg of kids) {
    if (msg.cls.includes("amb-thread__day")) {
      const t = els(msg), dt = t.length === 1 && t[0].tag === "time" ? attr(t[0], "datetime") || "" : "";
      if (msg.tag !== "li" || t.length !== 1 || t[0].tag !== "time" || !/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(dt) || new Date(dt + "T00:00:00Z").toISOString().slice(0, 10) !== dt || !said(t[0]) || loose(msg)) { bad(msg, 'a day in a thread is <li class="amb-thread__day"><time datetime="2026-11-14">Today</time></li>: one time, its datetime the day alone, its words Today, Yesterday or the day'); break; }
      if (!since) { bad(msg, "two days with no line between them: a day stands over the lines of that day, so a day with none is left out"); break; }
      if (dayAt && dt <= dayAt) { bad(msg, `a day of ${dt} stands after the day of ${dayAt}: a thread runs oldest first, and each day stands once`); break; }
      dayAt = dt; since = 0; continue;
    }
    const k = els(msg), meta = k[1], mine = msg.cls.includes("amb-msg--mine"), text = k[0];
    /* 0.7.73: a voice note's words stay a paragraph, and the bar in them opens the line's acts where the line has them */
    const vbar = text && text.tag === "p" ? find(text, is("amb-msg__voice-bar"))[0] : null, vopen = vbar && vbar.tag === "button" ? vbar : null;
    const mopen = text && text.tag === "p" ? els(text).find(is("amb-msg__open")) || null : null;
    const opens = text && (text.tag === "button" || !!vopen || !!mopen), asText = text && (text.tag === "p" || text.tag === "button"), opener = text && text.tag === "button" ? text : vopen || mopen, OPEN_AT = opener === text ? LINE_FIX : opener === mopen ? OPENER_FIX : VOICE_FIX;
    const rx = k[2] && k[2].cls.includes("amb-msg__rx") ? k[2] : null, ax = rx ? 3 : 2;
    if (vbar && !vopen && k.length > ax && k[ax].cls.includes("amb-msg__acts")) { bad(vbar, `${open(vbar)} in a line with acts: where the line has acts, a voice note's bar is the button that opens them. ` + VOICE_FIX); break; }
    if (msg.tag !== "li" || !msg.cls.includes("amb-msg") || !text || !asText || !text.cls.includes("amb-msg__text") || !meta || !meta.cls.includes("amb-msg__meta") || k.length > ax + (opens ? 1 : 0)) { bad(msg, LINE_FIX); break; }
    if (days && !dayAt) { bad(msg, 'a thread that holds days opens with one: <li class="amb-thread__day"><time datetime="2026-11-14">Today</time></li> stands over its first line'); break; }
    since++;
    const time = els(meta).find((n) => n.tag === "time"), st = find(meta, is("amb-msg__state"))[0], word = st ? said(st) : "", told = /\b(read|delivered)\b/i.exec(spoken(meta));
    if (!time || !HHMM.test(said(time))) { bad(meta, `a line's time reads "${time ? said(time) : ""}": who, then <time datetime="2026-11-14T14:12">14:12</time>, on the 24-hour clock`); break; }
    if (days && (attr(time, "datetime") || "").slice(0, 10) !== dayAt) { bad(time, `a line of ${(attr(time, "datetime") || "").slice(0, 10) || "no day"} stands under the day of ${dayAt}: each line stands under its own day, its time's datetime on that day`); break; }
    if (told) { bad(meta, `a line says it was ${told[0]}: a thread says where a line is (Sending, Sent, Not sent) and, once the other side has opened it, Seen; never Read or Delivered`); break; }
    const states = find(meta, is("amb-msg__state")), besides = meta.kids.filter((x) => !(x.tag && x.cls.includes("amb-msg__state"))).map(spoken).join(" "), stray = /\b(seen|sent|sending|typing)\b/i.exec(besides);
    if (states.length > 1) { bad(states[1], "two states in a line's meta: a line stands in one place at a time, so its meta ends with one state. " + STATE_FIX); break; }
    if (stray && /^typing$/i.test(stray[0])) { bad(meta, "a line's meta says someone is typing: a meta holds who, Edited where the line was edited, its time and, in a line of mine, its state; " + TYPING_FIX); break; }
    if (stray) { bad(meta, `"${stray[0]}" in a line's meta outside its state: where a line is stands once, in its state. ` + STATE_FIX); break; }
    const mk = els(meta), ti = mk.indexOf(time), plain = (n) => n && n.tag === "span" && !n.cls.length && !els(n).length && !!said(n), afterTime = mk.slice(ti + 1);
    if (!find(meta, is("amb-msg__acts")).length && (loose(meta) || !plain(mk[0]) || ti > 2 || (ti === 2 && !(plain(mk[1]) && said(mk[1]) === "Edited")) || (afterTime.length && afterTime[0] !== st) || afterTime.slice(1).some((n) => n.tag !== "button" || word !== "Not sent") || (spoken(meta).match(/\bedited\b/gi) || []).length > (ti === 2 ? 1 : 0))) { bad(meta, META_FIX); break; }
    if (mine ? !SENT.includes(word) : !!st) { bad(meta, mine ? `a line of mine with the state "${word}": its meta ends with <span class="amb-msg__state">Sending</span>, Sent, Seen or Not sent` : "a line of theirs with a state: only a line of mine says where it is"); break; }
    if (st) {
      /* 0.7.61: Seen is drawn in the accent (is-seen, on Seen alone); a tick may stand before Sent (#amb-check) and two before Seen (#amb-checks), hidden
         from a reader who hears the word; Sending and Not sent carry none */
      const sk = els(st), svg = sk[0], use = svg ? els(svg)[0] : null, want = word === "Seen" ? "amb-checks" : word === "Sent" ? "amb-check" : "", at = svg ? st.kids.indexOf(svg) : -1;
      if (st.cls.includes("is-seen") !== (word === "Seen")) { bad(st, (word === "Seen" ? "Seen without is-seen: " : "is-seen on a line that says " + (word || "nothing") + ": ") + STATE_FIX); break; }
      if (sk.length > 1 || (svg && (svg.tag !== "svg" || !svg.cls.includes("amb-icon") || attr(svg, "aria-hidden") !== "true" || !use || use.tag !== "use" || attr(use, "href") !== "#" + want || st.kids.slice(0, at).some((x) => x.text !== undefined && x.text.trim())))) { bad(st, (svg && !want ? `ticks on a line still ${word}: ` : "") + STATE_FIX); break; }
    }
    /* 0.7.68: a line not sent may offer Send again in its acts (a menu over the line, with Delete), not in its meta: never both */
    const acts0 = opens && k[ax] ? k[ax] : null, againAct = acts0 ? els(acts0).filter((n) => n.cls.includes("amb-menu__item") && said(n) === "Send again") : [], againMeta = find(meta, (n) => n.tag === "button" && said(n)).length;
    if ((word === "Not sent") !== msg.cls.includes("is-error") || (word === "Not sent" && !againMeta && !againAct.length)) { bad(msg, 'a line not sent is <li class="amb-msg amb-msg--mine is-error">, and its meta ends with <button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Send again</button>, or its words open its acts and <button type="button" class="amb-menu__item">Send again</button> stands first in them'); break; }
    if (againMeta && againAct.length) { bad(msg, "Send again in a line's meta and in its acts: it stands once, first in the acts where the line opens them"); break; }
    /* the quote: one, first in the words, its who and its words, nothing that acts, and a reply after it */
    const quotes = find(text, is("amb-msg__quote"));
    if (quotes.length) {
      const q = quotes[0], qk = els(q), first = text.kids.findIndex((x) => x === q);
      if (quotes.length > 1 || q.tag !== "span" || text.kids.slice(0, first).some((x) => x.text !== undefined && x.text.trim()) || els(text)[0] !== q || qk.length !== 2 || qk[0].tag !== "b" || !qk[0].cls.includes("amb-msg__quote-who") || qk[1].tag !== "span" || !qk[1].cls.includes("amb-msg__quote-text") || !said(qk[0]) || !said(qk[1]) || loose(q) || find(q, (n) => ["button", "a", "input", "select", "textarea"].includes(n.tag)).length) { bad(q, QUOTE_FIX); break; }
      if (!said(text, "amb-msg__quote")) { bad(text, "a line that holds a quote and no words of its own: the reply follows the quote"); break; }
    }
    /* 0.7.65: a quote may name the line it answers, an earlier line of this thread by its id; a tap on it goes there, and a keyboard goes by Go to quote in the
       line's acts, so its words open them */
    const to = quotes.length && hasAttr(quotes[0], "data-amb-to") ? (attr(quotes[0], "data-amb-to") || "").trim() : null;
    if (to !== null) {
      const earlier = kids.slice(0, kids.indexOf(msg)).find((n) => n.cls.includes("amb-msg") && attr(n, "id") === to);
      if (!earlier) { bad(quotes[0], `a quote that takes the reader to ${to ? `"${to}", and no earlier line of this thread has that id` : "no line"}: data-amb-to names the id of the line it answers, <li class="amb-msg" id="line-7">, which stands above it in the same thread`); break; }
      if (!opens) { bad(quotes[0], "a quote that takes the reader to its line, in words that open nothing: " + GOTO_FIX + ", so the words are <button type=\"button\" class=\"amb-msg__text\" aria-expanded=\"false\" aria-controls=\"its-acts\">"); break; }
    }
    /* 0.7.73: a voice note, alone in a line's words: the circle that plays it (or its glyph where the page cannot play it), then a bar of how far it has
       played and its length, which opens the line's acts; nothing in it is a stop of its own but those two */
    const voices = find(text, is("amb-msg__voice"));
    if (voices.length) {
      const vo = voices[0], vk = els(vo), [lead, bar] = vk;
      if (text.tag !== "p" || els(text).length !== 1 || els(text)[0] !== vo || loose(text) || vo.tag !== "span" || vo.cls.length !== 1 || vk.length !== 2 || loose(vo) || !bar.cls.includes("amb-msg__voice-bar")) { bad(vo, VOICE_FIX); break; }
      const play = lead.cls.includes("amb-msg__play"), lg = play ? null : glyphOf(lead);
      if (play ? playFault(lead, "amb-msg__play") : lg !== "#amb-lock" && lg !== "#amb-mic") { bad(lead, `${open(lead)} first in a voice note: ${play ? 'the circle that plays it is <button type="button" class="amb-circle amb-msg__play" aria-label="Play the voice note"> holding #amb-play (Pause and #amb-pause while it plays), named for what it does, one glyph' : "a note the page can play opens with the circle that plays it, and one it cannot with its glyph, #amb-lock while it is sealed or #amb-mic where it is no longer kept, hidden from a reader who hears its words"}. ` + VOICE_FIX); break; }
      const bk = els(bar), track = play ? bk[0] : null, len = bk[play ? 1 : 0];
      if (!["span", "button"].includes(bar.tag) || bar.cls.length !== 1 || loose(bar) || bk.length !== (play ? 2 : 1) || !len.cls.includes("amb-msg__voice-len")) { bad(bar, (play ? "a voice note's bar holds how far it has played, then its length: " : "the bar of a note the page cannot play holds its words alone, with no track: ") + VOICE_FIX); break; }
      const vh = els(len)[0] || null, shown = said(len, "amb-vh"), m = LEN.exec(shown), secs = m ? +m[2] * 60 + +m[3] : 0;
      if (len.tag !== "span" || len.cls.length !== 1 || els(len).length > 1 || (vh && (vh.tag !== "span" || vh.cls.length !== 1 || !vh.cls.includes("amb-vh") || !said(vh) || els(vh).length || len.kids.findIndex((x) => x.text !== undefined && x.text.trim()) < len.kids.indexOf(vh)))) { bad(len, VOICE_FIX); break; }
      if (!secs) { bad(len, `a voice note's length reads "${shown}": its words say how long it is, 0:42 (minutes, then two figures of seconds), never 0:00`); break; }
      if (said(len).length > 48) { bad(len, `a voice note's words of ${said(len).length} letters: 48 at most, its length and, where the page cannot play it, its state (Voice note, 0:42. Unlock to hear it.)`); break; }
      if ((lg === "#amb-lock") !== /\b(seal|unlock)/i.test(shown) || (lg === "#amb-mic") !== /\bno longer kept\b/i.test(shown)) { bad(len, lg === "#amb-lock" ? "a voice note drawn with a lock whose words do not say it is sealed: the lock and the words agree, Voice note, 0:42. Unlock to hear it." : lg === "#amb-mic" ? "a voice note drawn with its glyph whose words do not say it is no longer kept: the glyph and the words agree, Voice note, 0:42. No longer kept." : "a voice note said to be sealed or no longer kept beside the circle that plays it: a note the page cannot play holds its glyph in the circle's place"); break; }
      if (track && (track.tag !== "progress" || track.cls.length !== 1 || !track.cls.includes("amb-msg__voice-track") || attr(track, "aria-hidden") !== "true" || track.kids.length || attr(track, "max") !== String(secs) || !/^\d+(\.\d+)?$/.test(attr(track, "value") || "") || +attr(track, "value") > secs)) { bad(track, `${open(track)} in a voice note: its track is <progress class="amb-msg__voice-track" max="${secs || 42}" value="0" aria-hidden="true"></progress>, its max the note's seconds as its length says them (${shown}), its value how far it has played, hidden from a reader who hears the length`); break; }
      const stop = [vo, bar, len, vh, track, play ? null : lead].filter(Boolean).find((n) => ["tabindex", "data-amb-open", "data-amb-to", "hidden", "role", "aria-label", "aria-labelledby", "aria-describedby"].some((a) => hasAttr(n, a)) || (n !== track && n !== lead && hasAttr(n, "aria-hidden")));
      if (stop) { bad(stop, `${open(stop)} in a voice note written as a stop of its own, named apart or hidden: the circle plays it, the bar opens the line's acts, and the note is said by its own words. ` + VOICE_FIX); break; }
    }
    /* 0.7.81: the links in a line's words, their card and the button that opens the line's acts */
    const urls = find(text, is("amb-msg__url")), cards = find(text, is("amb-msg__card")), openers = find(text, is("amb-msg__open"));
    if (urls.length || cards.length || openers.length) {
      const tk = els(text), wrong = urls.find((u) => awayFault(u) || els(wordsIn(u)).length || !said(u)), card = cards[0], ck = card ? els(card) : [], pic = ck[0] && ck[0].tag === "img" ? ck[0] : null, parts = pic ? ck.slice(1) : ck;
      if (text.tag !== "p") { bad(text, "a link in words that are a button: a link cannot be tapped inside a button, so the words stay a paragraph. " + LINK_FIX + "; " + OPENER_FIX); break; }
      if (!urls.length) { bad(card || openers[0], `${open(card || openers[0])} in words that hold no link: ${card ? CARD_FIX : "words with no link open their acts themselves, <button type=\"button\" class=\"amb-msg__text\" aria-expanded=\"false\" aria-controls=\"its-acts\">"}`); break; }
      if (wrong) { bad(wrong, `${open(wrong)} in a line's words: it opens http or https in a tab of its own, says where it goes and is never hidden or named apart. ` + LINK_FIX); break; }
      if (card && (awayFault(card) || loose(card) || !urls.some((u) => attr(u, "href") === attr(card, "href")) || text.kids.slice(text.kids.indexOf(card) + 1).some((x) => (x.text !== undefined && x.text.trim()) || (x.tag && x !== mopen)) || parts.length < 2 || parts.length > 3 || parts.some((n, i) => n.tag !== "span" || n.cls.length !== 1 || els(n).length || !said(n) || APART.some((x) => hasAttr(n, x)) || !n.cls.includes(i === 0 ? "amb-msg__card-title" : i === parts.length - 1 ? "amb-msg__card-site" : "amb-msg__card-text")) || (pic && (pic.cls.length !== 1 || !pic.cls.includes("amb-msg__card-pic") || attr(pic, "alt") !== "" || !(attr(pic, "src") || "").trim() || /^(https?:|[\/\\]{2})/i.test((attr(pic, "src") || "").trim()) || hasAttr(pic, "srcset"))))) { bad(card, "a link's card not in its form (one a line, of a link in its words, its picture this origin's with an empty alt since the title says it): " + CARD_FIX); break; }
      if ((mopen && (tk[tk.length - 1] !== mopen || text.kids.slice(text.kids.indexOf(mopen) + 1).some((x) => x.text !== undefined && x.text.trim()) || mopen.tag !== "button" || mopen.cls.length !== 1 || !(attr(mopen, "aria-label") || "").trim() || said(mopen) || els(mopen).length !== 1 || glyphOf(els(mopen)[0]) !== "#amb-more" || ["tabindex", "hidden", "aria-hidden", "role"].some((x) => hasAttr(mopen, x)))) || (openers.length && !mopen)) { bad(openers[0], OPENER_FIX); break; }
      const other = find(text, (n) => ["button", "a", "input", "select", "textarea"].includes(n.tag) && !urls.includes(n) && n !== card && n !== mopen)[0] || find(text, (n) => n.tag === "img" && n !== pic)[0];
      if (other) { bad(other, `${open(other)} beside a link in a line's words: they hold words, links, one card and the button that opens the line's acts, nothing else. ` + LINK_FIX); break; }
    } else if (!voices.length && find(text, (n) => ["button", "a", "input", "select", "textarea"].includes(n.tag)).length) { bad(text, "a control inside a line's words: the words are the line's one tap, and what a line does stands in its acts"); break; }
    if (!urls.length && find(text, (n) => n.tag === "img" && !n.cls.includes("amb-msg__pic")).length) { bad(text, PIC_FIX); break; }
    /* 0.7.70: an album, two to ten photos in one line's words, alone there; a cell the page cannot show is the none form with a short word */
    const albums = find(text, is("amb-msg__pics"));
    if (albums.length) {
      const al = albums[0], ak = els(al);
      if (els(text).length !== 1 || els(text)[0] !== al || loose(text) || al.tag !== "span" || al.cls.length !== 1) { bad(al, ALBUM_FIX); break; }
      if (ak.length < 2 || ak.length > 10) { bad(al, `an album of ${ak.length} photo${ak.length === 1 ? "" : "s"}: it holds two to ten (one photo is a line of its own, ${PIC_ONE}). ` + ALBUM_FIX); break; }
      if (loose(al) || hasAttr(al, "hidden") || hasAttr(al, "aria-hidden") || hasAttr(al, "role")) { bad(al, ALBUM_FIX); break; }
      const cell = ak.find((pc) => { const none = pc.cls.includes("amb-msg__pic--none"), pk = els(pc), svg = pk[0], use = svg ? els(svg)[0] : null, vh = pk[1] || null;
        /* a cell is never a stop of its own: the line's words are its one tap (the review of 21 Dec 2026, L7) */
        if (["tabindex", "data-amb-open", "data-amb-to"].some((a) => hasAttr(pc, a))) return true;
        return !pc.cls.includes("amb-msg__pic") || (none ? pc.tag !== "span" || pc.cls.length !== 2 || pk.length > 2 || svg.tag !== "svg" || !svg.cls.includes("amb-icon") || attr(svg, "aria-hidden") !== "true" || !use || !["#amb-image", "#amb-lock"].includes(attr(use, "href"))
            || (vh && (vh.tag !== "span" || vh.cls.length !== 1 || !vh.cls.includes("amb-vh") || !said(vh) || els(vh).length))
            || said(pc).length - (vh ? said(vh).length : 0) > 8 || pc.kids.findIndex((x) => x.text !== undefined && x.text.trim()) < pc.kids.indexOf(vh || svg) || hasAttr(pc, "hidden") || hasAttr(pc, "aria-hidden") || hasAttr(pc, "role")
          : pc.tag !== "img" || pc.cls.length !== 1); });
      if (cell) { bad(cell, `${open(cell)} in an album: ` + ALBUM_FIX); break; }
      if (ak.every((pc) => pc.cls.includes("amb-msg__pic--none"))) { bad(al, `an album of which the page can show no photo: the words hold the line's none form alone, <span class="amb-msg__pic amb-msg__pic--none"><svg class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></svg>${ak.length} photos. Unlock to see them.</span>`); break; }
      const blind = ak.find((pc) => pc.tag === "img" && picFault(pc));
      if (blind) { bad(blind, picFault(blind)); break; }
      const twin = altTwin(ak.filter((pc) => pc.tag === "img"));
      if (twin) { bad(twin, `two photos of one album with the alt "${attr(twin, "alt")}": each alt says which photo it is, Photo 1 of 3 and Photo 2 of 3, so a reader hears them apart`); break; }
    }
    /* 0.7.72: a file, alone in a line's words: its glyph (a document, or a lock while it is sealed), its name on one line, then what it is and its
       size or its state; never a stop of its own, since the line's words are its one tap and its acts open it */
    const files = find(text, is("amb-msg__file"));
    if (files.length) {
      const fl = files[0], fk = els(fl), [g, nm, mt] = fk, fg = glyphOf(g);
      if (els(text).length !== 1 || els(text)[0] !== fl || loose(text) || fl.tag !== "span" || fl.cls.length !== 1 || fk.length !== 3 || loose(fl)) { bad(fl, FILE_FIX); break; }
      if (fg !== "#amb-doc" && fg !== "#amb-lock") { bad(g, `${open(g)} first in a file: its glyph is a document, or a lock while it is sealed, hidden from a reader who hears its name. ` + FILE_FIX); break; }
      const part = (n, c) => n.tag === "span" && n.cls.length === 1 && n.cls.includes(c) && !els(n).length && !!said(n);
      if (!part(nm, "amb-msg__file-name") || !part(mt, "amb-msg__file-meta")) { bad(fl, FILE_FIX); break; }
      if (said(nm).length > 120) { bad(nm, `a file's name of ${said(nm).length} letters: 120 at most (an app cuts a longer one before it draws it), and the line cuts it where its bubble ends`); break; }
      if (said(mt).length > 40) { bad(mt, `a file's second line of ${said(mt).length} letters: 40 at most, what it is and its size (PDF, 2.4 MB) or its state (Sealed. Unlock to open.)`); break; }
      if ((fg === "#amb-lock") !== /\bseal/i.test(said(mt))) { bad(mt, fg === "#amb-lock" ? "a file drawn with a lock whose second line does not say it is sealed: the lock and the words agree, Sealed. Unlock to open." : "a file said to be sealed with no lock: its glyph is #amb-lock while it is sealed"); break; }
      /* a name of its own (aria-label and its kin) would replace the file's words as the line's name (the review of 21 Dec 2026, M2) */
      const stop = [fl, ...fk].find((n) => ["tabindex", "data-amb-open", "data-amb-to", "hidden", "role", "aria-label", "aria-labelledby", "aria-describedby"].some((a) => hasAttr(n, a)) || (n !== g && hasAttr(n, "aria-hidden")));
      if (stop) { bad(stop, `${open(stop)} in a file written as a stop of its own, named apart or hidden: the line's words are its one tap (its acts open it), and a file is said whole by its own words. ` + FILE_FIX); break; }
      /* the review of 21 Dec 2026 (M2): a file the page can open is opened from its line's acts, by Open first after the reactions (after Send again in a
         line not sent); a sealed file, or one no longer kept, has none; a line still sending opens nothing yet */
      const shut = fg === "#amb-lock" || /\bno longer kept\b/i.test(said(mt)), rows = acts0 ? els(acts0).filter((n) => n.cls.includes("amb-menu__item")) : [], openRow = rows.find((n) => said(n) === "Open");
      if (openRow && shut) { bad(openRow, `Open in the acts of a file the page cannot open (${fg === "#amb-lock" ? "it is sealed" : "it is no longer kept"}): Open stands only where the file opens`); break; }
      if (openRow && (openRow !== rows[againAct.length ? 1 : 0] || glyphOf(els(openRow)[0]) !== "#amb-doc")) { bad(openRow, `Open ${openRow !== rows[againAct.length ? 1 : 0] ? (againAct.length ? "not straight after Send again" : "not first") : "with another glyph"} in a file's acts: ` + OPEN_FIX); break; }
      if (!openRow && !shut && (!mine || word === "Sent" || word === "Seen")) { bad(text, "a file the page can open with no Open in its line's acts: " + OPEN_FIX); break; }
    }
    const pics = albums.length ? [] : find(text, is("amb-msg__pic"));
    if (pics.length) {
      const pc = pics[0], none = pc.cls.includes("amb-msg__pic--none"), pk = els(pc), svg = pk[0], use = svg ? els(svg)[0] : null;
      if (els(text).length !== 1 || els(text)[0] !== pc || loose(text)) { bad(text, PIC_FIX); break; }
      if (none ? pc.tag !== "span" || pc.cls.length !== 2 || said(pc).length > 60 || pk.length !== 1 || svg.tag !== "svg" || !svg.cls.includes("amb-icon") || attr(svg, "aria-hidden") !== "true" || !use || !["#amb-image", "#amb-lock"].includes(attr(use, "href")) || pc.kids.findIndex((x) => x.text !== undefined && x.text.trim()) < pc.kids.indexOf(svg)
        : pc.tag !== "img" || pc.cls.length !== 1) { bad(pc, PIC_FIX); break; }
      if (none && (hasAttr(pc, "hidden") || hasAttr(pc, "aria-hidden") || hasAttr(pc, "role"))) { bad(pc, "a photo the page cannot show is said, glyph and words, and never hidden: hidden, aria-hidden or a role takes its line's words away"); break; }
      if (!none && picFault(pc)) { bad(pc, picFault(pc)); break; }
    }
    if (rx && mine && word !== "Sent" && word !== "Seen") { bad(rx, `reactions on a line of mine still "${word}": only a line that has arrived can be reacted to`); break; }
    let fromYou = "";
    if (rx) {
      const chips = els(rx), whom = (c) => { const h = els(c); return h.length === 1 && h[0].tag === "span" && h[0].cls.includes("amb-vh") ? said(h[0]) : ""; };
      const face = (c) => c.kids.filter((x) => x.text !== undefined).map((x) => x.text).join("").trim(), froms = chips.map((c) => whom(c).replace(/^,\s*/, "").toLowerCase());
      if (rx.tag !== "p" || !chips.length || chips.length > 2 || loose(rx) || chips.some((c) => c.tag !== "span" || !c.cls.includes("amb-chip") || c.cls.some((x) => x.startsWith("amb-chip--")) || !EMOJI.test(face(c)) || !/^from\s+\S/i.test(froms[chips.indexOf(c)]) || c.kids.findIndex((x) => x.tag) < c.kids.findIndex((x) => x.text !== undefined && x.text.trim())) || find(rx, (n) => ["button", "a", "input", "select", "textarea"].includes(n.tag)).length) { bad(rx, RX_FIX); break; }
      if (new Set(froms).size !== froms.length) { bad(rx, `two reactions from ${froms[0].replace(/^from\s+/, "")} on one line: each side reacts once, and a second choice takes the place of the first`); break; }
      const yours = chips.find((c, i) => froms[i] === "from you"); fromYou = yours ? face(yours) : "";
    }
    if (!opens) { if (find(msg, is("amb-msg__acts")).length) { bad(msg, "a line's acts with words that cannot open them: the words are <button type=\"button\" class=\"amb-msg__text\" aria-expanded=\"false\" aria-controls=\"its-acts\">"); break; } continue; }
    /* a line that opens its acts */
    const acts = k[ax], ex = attr(opener, "aria-expanded"), id = attr(opener, "aria-controls");
    if (acts && acts.cls.includes("amb-msg__acts") && (acts.tag !== "div" || !acts.cls.includes("amb-menu"))) { bad(acts, `${open(acts)}: a line's acts are a menu that floats over the thread since 0.7.68, so nothing under the line moves: <div class="amb-msg__acts amb-menu" id="its-acts" hidden>, its rows amb-menu__item, never pills in a paragraph. ` + ACT_FIX); break; }
    if (attr(opener, "type") !== "button" || !["true", "false"].includes(ex) || !id || !acts || !acts.cls.includes("amb-msg__acts") || attr(acts, "id") !== id) { bad(opener, OPEN_AT); break; }
    if (idCount(id) > 1) { bad(acts, `the id "${id}" stands twice on the page: each line's acts carry an id nothing else holds (line-7-acts, line-8-acts), so its words open those acts alone`); break; }
    if (boolOn(opener, "disabled")) { bad(opener, opener === text ? "words that open a line's acts carry disabled: a line that cannot be answered or copied keeps its words a <p>" : opener === mopen ? "the button that opens a line's acts carries disabled: a line with no acts has no such button" : "a voice note's bar that opens the line's acts carries disabled: a line with no acts keeps its bar a <span>"); break; }
    if (mine && word === "Sending") { bad(opener, `a line of mine still "${word}" opens its acts: only a line that has arrived can be answered or copied, and one not sent sent again, so its ${opener === text ? "words stay a <p>" : opener === mopen ? "words hold no button" : "voice note's bar stays a <span>"}`); break; }
    if ((ex === "true") === boolOn(acts, "hidden")) { bad(acts, ex === "true" ? 'a line open (aria-expanded="true") whose acts are hidden: its acts show while it is open' : 'a line shut (aria-expanded="false") whose acts show: its acts carry hidden while it is shut'); break; }
    if (ex === "true" && ++opened > 1) { bad(text, "two lines open in one thread: one line opens at a time"); break; }
    let pills = els(acts);
    const react = pills[0] && pills[0].cls.includes("amb-react") ? pills[0] : null;
    if (react) {
      const opts = els(react), labels = opts.map((o) => (attr(o, "aria-label") || "").trim().toLowerCase());
      if (react.tag !== "span" || attr(react, "role") !== "group" || !(attr(react, "aria-label") || "").trim() || opts.length < 2 || opts.length > 6 || loose(react) || opts.some((o) => o.tag !== "button" || attr(o, "type") !== "button" || !o.cls.includes("amb-react__opt") || !["true", "false"].includes(attr(o, "aria-pressed")) || !labels[opts.indexOf(o)] || !EMOJI.test(said(o)) || els(o).length || boolOn(o, "hidden") || boolOn(o, "disabled")) || new Set(labels).size !== labels.length) { bad(react, REACT_FIX); break; }
      if (opts.filter((o) => attr(o, "aria-pressed") === "true").length > 1) { bad(react, "two reactions pressed in one row: a line takes one reaction from each side, and a second choice takes the place of the first"); break; }
      const chosen = opts.find((o) => attr(o, "aria-pressed") === "true"), picked = chosen ? said(chosen) : "";
      if (picked !== fromYou) { bad(react, picked && !fromYou ? `${picked} pressed in a line's row with no reaction from you under the line: the one pressed is <span class="amb-chip">${picked}<span class="amb-vh">, from you</span></span> in its reactions` : !picked ? `a reaction from you under a line with nothing pressed in its row: the row presses the reaction that is yours, ${fromYou}` : `${picked} pressed in a line's row and ${fromYou} under it from you: the row presses the reaction that is yours`); break; }
      if (word === "Not sent") { bad(react, "a row of reactions in the acts of a line not sent: only a line that has arrived can be reacted to"); break; }
      pills = pills.slice(1);
    }
    /* 0.7.68: the acts are a menu's rows (itemFault), Delete last and only in a line of mine, Go to quote first, and in a line not sent Send again
       first after it */
    const danger = (b) => b.cls.includes("amb-menu__item--danger");
    if (pills.some((b) => b.cls.includes("amb-pill"))) { bad(acts, "a pill in a line's acts: since 0.7.68 they are a menu's rows. " + ACT_FIX); break; }
    if (loose(acts)) { bad(acts, "words loose in a line's acts: " + ACT_FIX); break; }
    if (hasAttr(acts, "role")) { bad(acts, "a role on a line's acts: they are the buttons the line opens, read one by one, and the arrow keys walk them; role=menu would ask a reader for keys a list of buttons does not promise"); break; }
    if (pills.some(danger) && !mine) { bad(acts, "Delete in the acts of their line: only the one who wrote a line can take it away, so Delete stands in a line of mine"); break; }
    const jumps = pills.filter((b) => hasAttr(b, "data-amb-to"));
    if (jumps.length > 1 || (jumps.length && ((attr(jumps[0], "data-amb-to") || "").trim() !== to || pills[0] !== jumps[0] || danger(jumps[0])))) { bad(acts, (to === null ? "Go to quote in the acts of a line whose quote names no line: " : "") + GOTO_FIX); break; }
    if (to !== null && !jumps.length) { bad(acts, "a quote that takes the reader to its line, and no Go to quote in the line's acts for a keyboard: " + GOTO_FIX); break; }
    const actFault = itemFault(pills, 6, false);
    if (actFault) { bad(acts, actFault.replace(ITEM_FIX, ACT_FIX)); break; }
    if (word === "Not sent" && againAct.length && pills[jumps.length] !== againAct[0]) { bad(acts, "Send again after another act in a line not sent: it stands first, after Go to quote where the line has one"); break; }
  }
  if (days && !since) bad(kids[kids.length - 1], "a thread ends on a day with no line under it: a day stands over the lines it holds");
}
for (const [c, inside, what] of [["amb-thread__day", "amb-thread", "a day stands only in a thread, between its lines"], ["amb-msg__quote", "amb-msg__text", "a quote stands only first in a line's words"], ["amb-msg__quote-who", "amb-msg__quote", "a quote's who stands only in a quote"], ["amb-msg__quote-text", "amb-msg__quote", "a quote's words stand only in a quote"], ["amb-msg__acts", "amb-msg", "a line's acts stand only in a line of a thread, after its meta"], ["amb-msg__text", "amb-msg", "a line's words stand only in a line of a thread"], ["amb-compose__ref", "amb-compose", "a reply line stands only in a box to write in, first"], ["amb-compose__ref-text", "amb-compose__ref", "a reply line's words stand only in a reply line"], ["amb-msg__rx", "amb-msg", "the reactions to a line stand only in a line of a thread, after its meta"], ["amb-react", "amb-msg__acts", "a row of reactions stands only first in a line's acts"], ["amb-react__opt", "amb-react", "a reaction to choose stands only in a row of reactions"], ["amb-msg__pic", "amb-msg__text", "a photo stands only in a line's words"], ["amb-sheet__pic", "amb-sheet__body", "a photo seen large stands only in a sheet's body"], ["amb-compose__add", "amb-compose", "the circle that adds a photo stands only in a box to write in"], ["amb-compose__ref-pic", "amb-compose__ref", "a photo ready to send stands only first in the box's reply line"], ["amb-msg__pics", "amb-msg__text", "an album stands only alone in a line's words"], ["amb-compose__ref-pics", "amb-compose__ref", "photos ready to send stand only first in the box's reply line"], ["amb-msg__file", "amb-msg__text", "a file stands only alone in a line's words"], ["amb-msg__file-name", "amb-msg__file", "a file's name stands only in a file"], ["amb-msg__file-meta", "amb-msg__file", "what a file is and its size stand only in a file"], ["amb-compose__ref-file", "amb-compose__ref", "a file ready to send stands only first in the box's reply line"], ["amb-msg__voice", "amb-msg__text", "a voice note stands only alone in a line's words"], ["amb-msg__play", "amb-msg__voice", "the circle that plays a voice note stands only first in it"], ["amb-msg__voice-bar", "amb-msg__voice", "a voice note's bar stands only in a voice note, after the circle that plays it"], ["amb-msg__voice-track", "amb-msg__voice-bar", "how far a voice note has played stands only in its bar"], ["amb-msg__voice-len", "amb-msg__voice-bar", "a voice note's length stands only in its bar"], ["amb-msg__url", "amb-msg__text", "a link of this kind stands only in a line's words"], ["amb-msg__card", "amb-msg__text", "a link's card stands only in a line's words, after them"], ["amb-msg__open", "amb-msg__text", "the button that opens a line's acts stands only last in words that hold a link"], ["amb-msg__card-pic", "amb-msg__card", "a card's picture stands only first in a link's card"], ["amb-msg__card-title", "amb-msg__card", "a card's title stands only in a link's card"], ["amb-msg__card-text", "amb-msg__card", "a card's words stand only in a link's card"], ["amb-msg__card-site", "amb-msg__card", "a card's site stands only last in a link's card"], ["amb-compose__voice", "amb-compose", "the circle that records a voice note stands only in a box to write in, in Send's place"], ["amb-compose__rec", "amb-compose", "a recording line stands only in a box to write in"], ["amb-compose__rec-time", "amb-compose__rec", "a recording's time stands only in a recording line"], ["amb-compose__ref-play", "amb-compose__ref", "a voice note ready to send stands only first in the box's reply line"]])
  for (const n of find(top, is(c))) if (!within(n, inside)) bad(n, `${open(n)} outside its part: ${what}`);
for (const n of find(top, is("is-seen"))) if (!n.cls.includes("amb-msg__state")) bad(n, `${open(n)}: is-seen is a line's state, Seen, and stands only on <span class="amb-msg__state is-seen">`);
/* 0.7.65: data-amb-to stands on a line's quote and on the act Go to quote, nowhere else; is-flash is ambient.js's mark for 1.2 s and never written; the typing
   line stands straight after its thread, a live region the page keeps (never hidden, so a reader hears the word come), its words none or Typing */
for (const n of find(top, (x) => hasAttr(x, "data-amb-to"))) if (!n.cls.includes("amb-msg__quote") && !(n.tag === "button" && n.cls.includes("amb-menu__item") && n.parent.cls.includes("amb-msg__acts"))) bad(n, `data-amb-to on ${open(n)}: only a line's quote and the act Go to quote take the reader to another line. ` + GOTO_FIX);
for (const n of find(top, is("is-flash"))) bad(n, `${open(n)} written is-flash: ambient.js marks the line a quote takes the reader to for 1.2 s, and a page never writes it, which would draw the mark for good`);
for (const p of find(top, is("amb-thread__typing"))) {
  const sib = els(p.parent), prev = sib[sib.indexOf(p) - 1], words = said(p);
  if (p.tag !== "p" || attr(p, "role") !== "status" || p.cls.length !== 1 || !prev || !prev.cls.includes("amb-thread") || els(p).length || (words && words !== "Typing")) bad(p, TYPING_FIX);
  else if (hasAttr(p, "hidden") || hasAttr(p, "aria-hidden") || (hasAttr(p, "aria-live") && attr(p, "aria-live") !== "polite")) bad(p, "a typing line written hidden or quiet: it stays in the page, empty while nobody types, so the word is heard when it comes and the box under it never moves; " + TYPING_FIX);
}
/* 0.7.66, a screen that leads with one thing (the owner's pick of 21 Dec 2026): the lead hero and its kicker, the lede, a list on a card, a row's open mark, a quiet head */
const LEADHERO_FIX = 'a lead hero holds one line that says the state, then the title, nothing else: <header class="amb-hero amb-hero--lead amb-mesh"><p class="amb-hero__kicker">Open until 17:00</p><h1 class="amb-hero__title">Needs you</h1></header> (the kicker may be left out; at most 40 letters, words alone). In a working shell it may also be the compact title hero, all three together (amb-hero amb-hero--compact amb-hero--title amb-hero--lead amb-mesh): it leads under 960px and stands in the bar\'s row from there';
for (const h of find(top, is("amb-hero--lead"))) {
  const k = els(h), kick = k.filter(is("amb-hero__kicker")), title = k.filter(is("amb-hero__title"));
  if (!h.cls.includes("amb-hero") || !h.cls.includes("amb-mesh") || h.cls.includes("amb-hero--title") !== h.cls.includes("amb-hero--compact") || title.length !== 1 || kick.length > 1 || k.length !== title.length + kick.length || (kick.length && k[0] !== kick[0])) bad(h, LEADHERO_FIX);
}
for (const n of find(top, is("amb-hero__kicker"))) {
  const w = said(n);
  const acts = els(n).filter(is("amb-hero__act"));
  if (n.tag !== "p" || n.cls.length !== 1 || !n.parent.cls.includes("amb-hero--lead") || els(n).length !== acts.length || !w || spoken(n).length > 40) bad(n, LEADHERO_FIX);
}
/* 0.7.69, the kicker's one control (the owner's pick of 21 Dec 2026, "Slim it, keep every control"): the state that opens where it is set */
const HEROACT_FIX = 'a kicker may end in one control, the state that opens where it is set: <p class="amb-hero__kicker">Live, 14:20 <button type="button" class="amb-hero__act">Open to 17:00</button></p> (a <button type="button"> of that one class, words alone, last in the kicker, once; the kicker with it is still 40 letters at most)';
for (const b of find(top, is("amb-hero__act"))) {
  const k = b.parent, sib = k ? els(k) : [];
  if (b.tag !== "button" || attr(b, "type") !== "button" || b.cls.length !== 1 || !k || !k.cls.includes("amb-hero__kicker") || sib.length !== 1 || els(b).length || !said(b) || hasAttr(b, "hidden") || hasAttr(b, "disabled") || k.kids.filter((x) => x.tag || x.text.trim()).pop() !== b || ["aria-hidden", "aria-disabled", "tabindex", "inert"].some((x) => hasAttr(b, x))) bad(b, HEROACT_FIX);
}
const LEDE_FIX = 'a lede is the one figure a screen leads with: <div class="amb-lede"><p class="amb-lede__label">To pay now</p><p class="amb-lede__figure">MYR 152.00</p><p class="amb-lede__line">1 bill is due.</p><p class="amb-lede__acts"><button type="button" class="amb-pill">Pay Harbour Mart</button><button type="button" class="amb-pill amb-pill--quiet">Approve</button></p></div>: label, figure, then at most one line and at most one row of actions, in that order, each a <p> of its one class (the label may be left out where the line carries on from the figure as one sentence: MYR 152.00, then "to pay now.")';
/* 0.7.79: the same with its actions at the end of its line, its words in a box of their own, which an app writes and never the actions */
const BESIDE_FIX = 'a lede with its action at the end of its line is <div class="amb-lede amb-lede--beside"><div class="amb-lede__say"><p class="amb-lede__figure">850</p><p class="amb-lede__line">waits on you across 5 orders.</p></div><div class="amb-lede__acts"><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm">New</button></div></div>: its words in a box of their own, the figure, then at most one line, each a <p> of its one class; then one or two small pills (amb-pill amb-pill--sm), the second always quiet. With a label, a full-size pill or no action it is a plain lede, with neither box';
const LEDE_PARTS = ["amb-lede__label", "amb-lede__figure", "amb-lede__line", "amb-lede__acts"];
for (const l of find(top, (n) => n.cls.includes("amb-lede") || n.cls.includes("amb-lede--beside"))) {
  const kids = els(l), beside = l.cls.includes("amb-lede--beside") || kids.some(is("amb-lede__say")), boxed = kids.length === 2 && kids.every((x, i) => x.tag === "div" && x.cls.join(" ") === ["amb-lede__say", "amb-lede__acts"][i]) && !loose(kids[0]);
  const k = beside && boxed ? [...els(kids[0]), kids[1]] : kids, order = k.map((x) => LEDE_PARTS.indexOf(x.cls[0])), fg = k.find(is("amb-lede__figure"));
  if (l.tag !== "div" || (beside ? !boxed || l.cls.join(" ") !== "amb-lede amb-lede--beside" || order[0] !== 1 : l.cls.length !== 1) || k.some((x) => x.tag !== (beside && x === kids[1] ? "div" : "p") || x.cls.length !== 1) || order.filter((o) => o === 1).length !== 1 || order.some((o, i) => o < 0 || (i && o <= order[i - 1])) || k.slice(0, 3).some((x) => !x.cls.includes("amb-lede__acts") && (!said(x) || els(x).some((e) => ["a", "button"].includes(e.tag))))) { bad(l, beside ? BESIDE_FIX : LEDE_FIX); continue; }
  if (within(l, "amb-mesh") || within(l, "amb-hero") || within(l, "amb-card") || within(l, "amb-tile")) { bad(l, "a lede inside a hero, a card or a tile: it stands on the screen's own ground, straight after the hero (its label and line are the second ink, which the mesh never carries)"); continue; }
  const scr = within(l, "amb-screen") || top;
  if (find(scr, is("amb-lede")).length > 1) { bad(l, "two ledes on one screen: a screen leads with one figure; the others are rows of a list or tiles"); continue; }
  if (said(fg).length > 14) bad(fg, `a lede's figure of ${said(fg).length} characters: it is one figure of 14 characters at most (MYR 152,000.00), what it is goes in the label and anything more in the line`);
  if (els(fg).some((e) => !e.cls.includes("amb-unit"))) bad(fg, "a lede's figure holds the figure alone (a unit may stand in <span class=\"amb-unit\">): a chip or any other part goes in the line or a row");
  const ln = k.find(is("amb-lede__line"));
  if (ln && said(ln).length > 120) bad(ln, `a lede's line of ${said(ln).length} letters: it is one or two short sentences, 120 letters at most; the rest is rows of the list under it`);
  const acts = k.find(is("amb-lede__acts"));
  if (acts) {
    const a = els(acts), pill = (x) => ["a", "button"].includes(x.tag) && x.cls.includes("amb-pill") && x.cls.includes("amb-pill--sm") === beside && !x.cls.some((c) => ["amb-pill--danger", "amb-pill--block", "amb-pill--accent"].includes(c)) && said(x);
    if (a.length < 1 || a.length > 2 || !a.every(pill) || a.some((x) => (x.tag === "a" && !attr(x, "href")) || hasAttr(x, "disabled")) || acts.kids.some((x) => !x.tag && x.text.trim())) bad(acts, beside ? BESIDE_FIX : "a lede's actions are one or two pills of the full size, words alone between them never: " + LEDE_FIX);
    else if (beside ? a[1] && !a[1].cls.includes("amb-pill--quiet") : a[0].cls.includes("amb-pill--quiet") || (a[1] && !a[1].cls.includes("amb-pill--quiet"))) bad(acts, "a lede's first action is the way forward, a filled pill, and its second is quiet (amb-pill amb-pill--quiet): one main action a screen");
  }
}
for (const c of [...LEDE_PARTS, "amb-lede__say"]) for (const n of find(top, is(c))) if (!(n.parent.cls.includes("amb-lede__say") ? n.parent.parent : n.parent).cls.includes("amb-lede")) { bad(n, `${c} outside a lede: ` + LEDE_FIX); break; }
for (const l of find(top, is("amb-list--card"))) if (!["ul", "ol"].includes(l.tag) || !l.cls.includes("amb-list") || l.cls.includes("amb-list--ruled") || l.cls.includes("amb-list--keyed") || l.cls.includes("amb-list--full") || !els(l).length || ["amb-card", "amb-tile", "amb-list--card", "amb-pane", "amb-sheet", "amb-plate", "amb-mesh", "amb-hero"].some((c) => within(l, c))) bad(l, 'a list on a card is <ul class="amb-list amb-list--card"> of one row or more, on the screen\'s own ground: never ruled, keyed or full as well, never inside a card, a tile, a hero or another such list (no card in a card), and never in a pane, a sheet or a plate, whose ground is the card\'s own colour (use a plain or ruled list there)');
const MORE_FIX = 'a row\'s open mark is <svg class="amb-icon amb-row__more" aria-hidden="true"><use href="#amb-chevron"/></svg>, once, the last thing in a row that opens something (an <a class="amb-row"> or a <button class="amb-row">), in its trail where it has one';
for (const m of find(top, is("amb-row__more"))) {
  const row = within(m, "amb-row"), sib = els(m.parent), use = els(m)[0];
  if (m.tag !== "svg" || !m.cls.includes("amb-icon") || m.cls.length !== 2 || attr(m, "aria-hidden") !== "true" || !use || use.tag !== "use" || attr(use, "href") !== "#amb-chevron" || !row || !["a", "button"].includes(row.tag) || sib[sib.length - 1] !== m || !(m.parent === row || (m.parent.cls.includes("amb-row__trail") && m.parent.parent === row && els(row)[els(row).length - 1] === m.parent))) bad(m, MORE_FIX);
}
for (const h of find(top, is("amb-section--quiet"))) {
  const sib = els(h.parent), next = sib[sib.indexOf(h) + 1];
  if (!h.cls.includes("amb-section") || !/^h[2-6]$/.test(h.tag) || !said(h) || within(h, "amb-mesh") || within(h, "amb-hero") || !next || !next.cls.includes("amb-list--card")) bad(h, 'a quiet head names the list on a card straight after it: <h2 class="amb-section amb-section--quiet">To do</h2><ul class="amb-list amb-list--card">; over anything else a head is a plain amb-section');
}
/* 0.7.68: a control and the menu it opens (amb-menu-at), a thread's head, and the way down to the newest line in its box */
const AT_FIX = 'a control and its menu stand together: <div class="amb-menu-at"><button type="button" class="amb-circle" aria-label="More" aria-expanded="false" aria-controls="its-menu">...</button><div class="amb-menu" id="its-menu" hidden>its rows</div></div>, the menu shown while the button says it is open';
let menusOpen = 0;
for (const at of find(top, is("amb-menu-at"))) {
  const k = els(at), btn = k[0], menu = k[1], ctl = btn ? attr(btn, "aria-controls") || "" : "";
  if (at.tag !== "div" || at.cls.length !== 1 || k.length !== 2 || loose(at) || btn.tag !== "button" || attr(btn, "type") !== "button" || !["true", "false"].includes(attr(btn, "aria-expanded")) || !ctl.trim() || menu.tag !== "div" || !menu.cls.includes("amb-menu") || menu.cls.length !== 1 || attr(menu, "id") !== ctl) { bad(at, AT_FIX); continue; }
  if (!said(btn) && !(attr(btn, "aria-label") || "").trim()) { bad(btn, "a button that opens a menu with no name: its words, or an aria-label where it is a circle. " + AT_FIX); continue; }
  if (boolOn(btn, "disabled") || boolOn(btn, "hidden")) { bad(btn, "a button that opens a menu written disabled or hidden: where its menu holds nothing to do now, leave the control out"); continue; }
  if ((attr(btn, "aria-expanded") === "true") === boolOn(menu, "hidden")) { bad(menu, attr(btn, "aria-expanded") === "true" ? 'a menu hidden under a button that says it is open (aria-expanded="true"): it shows while open' : 'a menu shown under a button that says it is shut (aria-expanded="false"): it carries hidden while shut'); continue; }
  if (idCount(ctl) > 1) { bad(menu, `the id "${ctl}" stands twice on the page: each menu carries an id nothing else holds, so its button opens it alone`); continue; }
  if (hasAttr(menu, "role") || loose(menu)) { bad(menu, hasAttr(menu, "role") ? "a role on a menu: it is the buttons its control shows, read one by one; role=menu would ask a reader for keys a list of buttons does not promise" : "words loose in a menu: " + ITEM_FIX); continue; }
  const f = itemFault(els(menu), 8, !!btn.cls.includes("amb-thread__to") || els(menu).some((b) => hasAttr(b, "aria-pressed")));
  if (f) { bad(menu, f); continue; }
  if (attr(btn, "aria-expanded") === "true" && ++menusOpen > 1) bad(btn, "two menus written open on one page: one menu opens at a time, and opening one shuts the other");
}
for (const m of find(top, is("amb-menu"))) if (!m.cls.includes("amb-msg__acts") && !(m.parent && m.parent.cls.includes("amb-menu-at"))) bad(m, `${open(m)} outside its part: a menu stands after the button that opens it, in <div class="amb-menu-at">, or as a line's acts`);
for (const n of find(top, (x) => x.cls.includes("amb-menu__item") || x.cls.includes("amb-menu__item--danger"))) if (!n.parent || !n.parent.cls.includes("amb-menu") || !n.cls.includes("amb-menu__item")) bad(n, `${open(n)} outside its part: a menu's row stands straight in a menu, and amb-menu__item--danger only beside amb-menu__item`);
const THREAD_HEAD_FIX = 'a thread\'s head stands straight before its thread: <header class="amb-thread__head"> holding a way back where there is one (<button type="button" class="amb-circle" aria-label="Back to messages"><svg class="amb-icon" aria-hidden="true"><use href="#amb-back"/></svg></button>), then <div class="amb-thread__who"><h2 class="amb-thread__title">Harbour Mart</h2>, a line under it where it has one (<p class="amb-thread__sub">Owes MYR 1,250.00</p>) and, where the box can answer in more than one place, the line naming where (<div class="amb-menu-at"><button type="button" class="amb-thread__to" aria-expanded="false" aria-controls="to-menu"><span>On ORD 0418</span><svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg></button><div class="amb-menu" id="to-menu" hidden>its choices</div></div>)</div>, then <div class="amb-thread__ends"> of one to three circles (a circle and its menu in an amb-menu-at) where the conversation has acts';
const circleOk = (b) => b && b.tag === "button" && attr(b, "type") === "button" && b.cls.includes("amb-circle") && !!(attr(b, "aria-label") || "").trim() && els(b).length === 1 && glyphOf(els(b)[0]) && !loose(b);
for (const h of find(top, is("amb-thread__head"))) {
  const k = els(h), sib = els(h.parent), next = sib[sib.indexOf(h) + 1];
  let i = 0;
  const back = k[0] && k[0].cls.includes("amb-circle") ? k[i++] : null, who = k[i++], ends = k[i] && k[i].cls.includes("amb-thread__ends") ? k[i++] : null;
  if (h.tag !== "header" || h.cls.length !== 1 || !next || !next.cls.includes("amb-thread") || !who || who.tag !== "div" || !who.cls.includes("amb-thread__who") || i !== k.length || loose(h)) { bad(h, THREAD_HEAD_FIX); continue; }
  if (back && !((back.tag === "button" ? attr(back, "type") === "button" : back.tag === "a" && (attr(back, "href") || "").trim()) && (attr(back, "aria-label") || "").trim() && els(back).length === 1 && glyphOf(els(back)[0]) === "#amb-back" && !loose(back))) { bad(back, "a way back in a thread's head is one circle, a button or a link, named, holding #amb-back alone. " + THREAD_HEAD_FIX); continue; }
  const wk = els(who), title = wk[0], sub = wk[1] && wk[1].cls.includes("amb-thread__sub") ? wk[1] : null, toAt = wk[sub ? 2 : 1];
  if (!title || !["h1", "h2", "h3", "h4", "p"].includes(title.tag) || !title.cls.includes("amb-thread__title") || !said(title) || els(title).length || (sub && (sub.tag !== "p" || !said(sub) || els(sub).length)) || wk.length > (sub ? 2 : 1) + (toAt ? 1 : 0) || (toAt && !(toAt.cls.includes("amb-menu-at") && els(toAt)[0] && els(toAt)[0].cls.includes("amb-thread__to"))) || loose(who)) { bad(who, THREAD_HEAD_FIX); continue; }
  if (toAt) {
    const to = els(toAt)[0], tk = els(to), choice = els(els(toAt)[1] || to).find((b) => attr(b, "aria-pressed") === "true");
    if (tk.length !== 2 || tk[0].tag !== "span" || !said(tk[0]) || els(tk[0]).length || glyphOf(tk[1]) !== "#amb-chevron" || loose(to) || hasAttr(to, "aria-label")) { bad(to, "the line naming where the box answers is its words then the chevron, read as they stand: " + THREAD_HEAD_FIX); continue; }
    if (choice && !said(tk[0]).toLowerCase().includes(said(choice).toLowerCase())) { bad(to, `the line says "${said(tk[0])}" and its menu presses "${said(choice)}": the line names the choice that holds`); continue; }
  }
  if (ends && (ends.tag !== "div" || ends.cls.length !== 1 || !els(ends).length || els(ends).length > 3 || loose(ends) || els(ends).some((e) => !(circleOk(e) || (e.cls.includes("amb-menu-at") && circleOk(els(e)[0])))))) bad(ends, "a thread's head ends with one to three circles, each a button named in its aria-label holding one glyph, or such a circle and its menu in an amb-menu-at. " + THREAD_HEAD_FIX);
}
for (const [c, inside, what] of [["amb-thread__who", "amb-thread__head", "who stands only in a thread's head"], ["amb-thread__title", "amb-thread__who", "a thread's title stands only in its head's who"], ["amb-thread__sub", "amb-thread__who", "a line under a thread's title stands only in its head's who"], ["amb-thread__to", "amb-thread__who", "the line naming where the box answers stands only in a thread's head, under its title"], ["amb-thread__ends", "amb-thread__head", "a thread's circles stand only at the end of its head"], ["amb-thread__jump", "amb-compose", "the way down to the newest line stands only first in a box to write in"], ["amb-thread__jump-n", "amb-thread__jump", "the count of new lines stands only in the way down to them"]])
  for (const n of find(top, is(c))) if (!within(n, inside)) bad(n, `${open(n)} outside its part: ${what}`);
const JUMP_FIX = 'the way down to the newest line stands first in the box: <button type="button" class="amb-circle amb-thread__jump" aria-label="Newest, 3 new lines"><svg class="amb-icon" aria-hidden="true"><use href="#amb-down"/></svg><span class="amb-thread__jump-n" aria-hidden="true">3</span></button>, hidden while the newest line is in view, the count (where it has one) said in its name';
for (const b of find(top, is("amb-sheet__body"))) {
  const twin = altTwin(find(b, is("amb-sheet__pic")).filter((p) => p.tag === "img"));
  if (twin) bad(twin, `two photos seen large in one sheet with the alt "${attr(twin, "alt")}": each alt says which photo it is, Photo 1 of 3 and Photo 2 of 3`);
}
for (const p of find(top, is("amb-sheet__pic"))) {
  if (p.tag !== "img" || p.cls.length !== 1 || !p.parent.cls.includes("amb-sheet__body") || find(p.parent, is("amb-sheet__pic")).length > 10) bad(p, 'a photo seen large is <img class="amb-sheet__pic" src="./photo.jpg" alt="Photo from Harbour Mart, 14:20"> straight in a sheet\'s body, or an album\'s photos one under another there, ten at most');
  else if (picFault(p)) bad(p, picFault(p));
}
for (const n of find(top, is("amb-msg__pic--none"))) if (!n.cls.includes("amb-msg__pic")) bad(n, PIC_FIX);
for (const c of find(top, is("amb-compose"))) {
  const inRef = (n) => !!within(n, "amb-compose__ref"), adds = find(c, is("amb-compose__add"));
  const field = find(c, (n) => n.tag === "textarea"), send = find(c, (n) => n.tag === "button" && !inRef(n) && !n.cls.includes("amb-compose__add") && !n.cls.includes("amb-thread__jump") && !n.cls.includes("amb-compose__voice") && !within(n, "amb-menu") && !within(n, "amb-compose__rec"));
  if (field.length !== 1 || !attr(field[0], "aria-label") || send.length !== 1 || !attr(send[0], "aria-label")) { bad(c, 'a box to write in is <form class="amb-compose"> holding one <textarea class="amb-input" rows="1" aria-label="A message to whom"> and one <button type="button" class="amb-circle amb-circle--lg" aria-label="Send">'); continue; }
  const jumps = find(c, is("amb-thread__jump")), jmp = jumps[0];
  if (jumps.length > 1 || (jmp && els(c)[0] !== jmp)) { bad(jumps[1] || jmp, JUMP_FIX); continue; }
  if (jmp) {
    const jk = els(jmp), n = jk[1], label = attr(jmp, "aria-label") || "";
    if (jmp.tag !== "button" || attr(jmp, "type") !== "button" || !jmp.cls.includes("amb-circle") || !/\bnewest\b/i.test(label) || glyphOf(jk[0]) !== "#amb-down" || jk.length > 2 || loose(jmp) || (n && (n.tag !== "span" || !n.cls.includes("amb-thread__jump-n") || n.cls.length !== 1 || attr(n, "aria-hidden") !== "true" || els(n).length || !/^\d{1,2}\+?$/.test(said(n))))) { bad(jmp, JUMP_FIX); continue; }
    if (n && !new RegExp("(^|\\D)" + said(n).replace("+", "") + "(\\D|$)").test(label)) { bad(jmp, `the way down shows ${said(n)} and its name "${label}" does not say it: the count is hidden from a reader, who hears it in the name`); continue; }
  }
  /* 0.7.73: a box that records a voice note holds the circle that records beside its Send, the two last in the box and one of them shown (Telegram's
     place: the circle while the box holds nothing to send); while it records, one line takes the box, the bin, the time and the stop */
  const mics = find(c, is("amb-compose__voice")), recs = find(c, is("amb-compose__rec")), ck0 = els(c), mic = mics[0], rec = recs[0];
  if (mics.length > 1 || recs.length > 1) { bad(mics[1] || recs[1], mics.length > 1 ? MIC_FIX : REC_FIX); continue; }
  if (rec && !mic) { bad(rec, "a recording line in a box with no circle that records: " + MIC_FIX); continue; }
  const recording = !!rec && !boolOn(rec, "hidden");
  if (mic) {
    const s = send[0], last2 = ck0.slice(-2);
    if (mic.tag !== "button" || attr(mic, "type") !== "button" || mic.cls.length !== 3 || !mic.cls.includes("amb-circle") || !mic.cls.includes("amb-circle--lg") || !/\b(voice|record)/i.test(attr(mic, "aria-label") || "") || els(mic).length !== 1 || loose(mic) || glyphOf(els(mic)[0]) !== "#amb-mic" || ["tabindex", "aria-hidden", "role"].some((a) => hasAttr(mic, a)) || boolOn(mic, "disabled")) { bad(mic, MIC_FIX); continue; }
    if (!last2.includes(mic) || !last2.includes(s)) { bad(mic, "the circle that records and Send are not the box's last two: the circle stands in Send's place, so the two share it, one shown at a time. " + MIC_FIX); continue; }
    if (!recording && boolOn(mic, "hidden") === boolOn(s, "hidden")) { bad(mic, `the circle that records and Send both ${boolOn(mic, "hidden") ? "hidden" : "shown"} in a box that is not recording: one shows at a time. ` + MIC_FIX); continue; }
  }
  if (rec) {
    /* the review's L1: the bin and the stop are the recording's only ways out, so neither waits hidden, dimmed or out of the tab order */
    const rk = els(rec), [bin, tm, halt] = rk, live = (b) => !["tabindex", "aria-hidden", "role"].some((a) => hasAttr(b, a)) && !boolOn(b, "disabled") && !boolOn(b, "hidden");
    if (rec.tag !== "div" || rec.cls.length !== 1 || rk.length !== 3 || loose(rec) || ck0[ck0.indexOf(field[0]) + 1] !== rec || ["role", "aria-label", "aria-hidden"].some((a) => hasAttr(rec, a))) { bad(rec, REC_FIX); continue; }
    if (!circleOk(bin) || !live(bin) || bin.cls.length !== 1 || glyphOf(els(bin)[0]) !== "#amb-trash" || !/\b(throw|away|discard|delete|cancel)\b/i.test(attr(bin, "aria-label"))) { bad(bin, 'the first circle of a recording line throws the recording away: <button type="button" class="amb-circle" aria-label="Throw the recording away"> holding #amb-trash. ' + REC_FIX); continue; }
    if (tm.tag !== "span" || tm.cls.length !== 1 || !tm.cls.includes("amb-compose__rec-time") || attr(tm, "role") !== "timer" || els(tm).length || !LEN.test(said(tm)) || hasAttr(tm, "aria-hidden") || hasAttr(tm, "aria-live")) { bad(tm, `${open(tm)} in a recording line: its time is <span class="amb-compose__rec-time" role="timer">Recording 0:07</span>, a word and the time so far, read by a reader who asks. ` + REC_FIX); continue; }
    if (!circleOk(halt) || !live(halt) || halt.cls.length !== 2 || !halt.cls.includes("amb-circle--lg") || glyphOf(els(halt)[0]) !== "#amb-stop" || !/\bstop\b/i.test(attr(halt, "aria-label"))) { bad(halt, 'the last circle of a recording line stops it: <button type="button" class="amb-circle amb-circle--lg" aria-label="Stop recording"> holding #amb-stop, where Send stood. ' + REC_FIX); continue; }
    if (recording) {
      const shown = ck0.find((n) => n !== rec && !n.cls.includes("amb-thread__jump") && !n.cls.includes("amb-compose__ref") && !boolOn(n, "hidden"));
      if (shown) { bad(shown, `${open(shown)} shown while the box records: the recording line takes the box, and every other part waits hidden (the way down and a reply line aside). ` + REC_FIX); continue; }
    }
  }
  if (adds.length) {
    const a = adds[0], ck = els(c), au = els(a)[0] && els(a)[0].tag === "svg" ? els(els(a)[0])[0] : null, at = a.parent && a.parent.cls.includes("amb-menu-at") ? a.parent : null;
    if (adds.length > 1) { bad(adds[1], at ? ATTACH_FIX : ADD_FIX); continue; }
    /* 0.7.72: a box that attaches a file as well as a photo opens a menu of them from the one circle (Telegram's place), over the box */
    if (at) {
      const menu = els(at)[1], rows = menu ? els(menu) : [];
      if (ck[ck.indexOf(field[0]) - 1] !== at || attr(a, "type") !== "button" || !a.cls.includes("amb-circle") || !/\battach\b/i.test(attr(a, "aria-label") || "") || els(a).length !== 1 || loose(a) || !au || attr(au, "href") !== "#amb-plus") { bad(a, ATTACH_FIX); continue; }
      if (rows.length < 2 || rows.length > 4 || rows.some((r) => !els(r).length || r.cls.includes("amb-menu__item--danger"))) { bad(menu || at, `a menu of what a box attaches holding ${rows.length} row${rows.length === 1 ? "" : "s"}${rows.some((r) => r.cls.includes("amb-menu__item--danger")) ? ", one that takes something away" : rows.some((r) => !els(r).length) ? ", one with no glyph" : ""}: a box that attaches a photo alone holds the circle that adds it (Add a photo), and the menu holds two to four rows, each with its glyph. ` + ATTACH_FIX); continue; }
    } else if (attr(a, "type") !== "button" || !a.cls.includes("amb-circle") || !/\bphoto\b/i.test(attr(a, "aria-label") || "") || els(a).length !== 1 || loose(a) || !au || attr(au, "href") !== "#amb-image" || ck[ck.indexOf(field[0]) - 1] !== a) { bad(a, ADD_FIX); continue; }
  }
  if (find(c, is("amb-compose__ref")).length > 1) { bad(c, "two reply lines in one box: a message answers one line"); continue; }
  const ref = find(c, is("amb-compose__ref"))[0];
  if (!ref) continue;
  const rk0 = els(ref), rpic = rk0[0] && rk0[0].cls.includes("amb-compose__ref-pic") ? rk0[0] : null, rpics = rk0[0] && rk0[0].cls.includes("amb-compose__ref-pics") ? rk0[0] : null, rfile = rk0[0] && rk0[0].cls.includes("amb-compose__ref-file") ? rk0[0] : null, rplay = rk0[0] && rk0[0].cls.includes("amb-compose__ref-play") ? rk0[0] : null, rk = rpic || rpics || rfile || rplay ? rk0.slice(1) : rk0, rt = rk[0], x = rk[1];
  /* 0.7.73: a voice note ready to send, the circle that plays it first in the reply line, its length in the words */
  const vstrays = find(ref, is("amb-compose__ref-play")).filter((n) => n !== rplay);
  if (vstrays.length) { bad(vstrays[0], VOICE_READY_FIX); continue; }
  if (rplay && playFault(rplay, "amb-compose__ref-play")) { bad(rplay, VOICE_READY_FIX); continue; }
  /* the review's L1: a note ready is something to send, so Send shows and the circle that records waits hidden, and the box records no second note */
  if (rplay && mic && (recording || !boolOn(mic, "hidden"))) { bad(recording ? rec : mic, `a voice note ready to send in a box that ${recording ? "records another" : "shows the circle that records"}: a note ready is something to send, so Send shows and the circle that records waits hidden until it is sent or taken away. ` + MIC_FIX); continue; }
  if (rplay && rt && rt.cls.includes("amb-compose__ref-text") && !LEN.test(said(rt))) { bad(rt, `a voice note ready to send with words that say "${said(rt)}": they say how long it is, <b>Voice note, 0:42</b> ready to send`); continue; }
  /* 0.7.72: a file ready to send, its tile first in the reply line, its name in the words */
  const fstrays = find(ref, is("amb-compose__ref-file")).filter((n) => n !== rfile);
  if (fstrays.length) { bad(fstrays[0], FILE_READY_FIX); continue; }
  if (rfile) {
    const fu = els(rfile)[0];
    if (rfile.tag !== "svg" || rfile.cls.length !== 2 || !rfile.cls.includes("amb-icon") || attr(rfile, "aria-hidden") !== "true" || els(rfile).length !== 1 || fu.tag !== "use" || attr(fu, "href") !== "#amb-doc") { bad(rfile, FILE_READY_FIX); continue; }
  }
  /* 0.7.70: several photos ready to send, two to ten in a row of their own first in the reply line, the count said in its words */
  const strays = find(ref, is("amb-compose__ref-pics")).filter((n) => n !== rpics);
  if (strays.length) { bad(strays[0], READY_FIX); continue; }
  if (rpics) {
    const pk = els(rpics), n = pk.length;
    if (rpics.tag !== "span" || rpics.cls.length !== 1 || loose(rpics) || pk.some((p) => p.tag !== "img" || p.cls.length !== 1 || !p.cls.includes("amb-compose__ref-pic")) || hasAttr(rpics, "hidden") || hasAttr(rpics, "aria-hidden") || hasAttr(rpics, "role")) { bad(rpics, READY_FIX); continue; }
    if (n < 2 || n > 10) { bad(rpics, `${n} photo${n === 1 ? "" : "s"} ready to send in a row: a row holds two to ten (one photo ready to send is <img class="amb-compose__ref-pic"> alone, first in the reply line). ` + READY_FIX); continue; }
    const blind = pk.find((p) => picFault(p));
    if (blind) { bad(blind, picFault(blind)); continue; }
    const stop = pk.find((p) => ["tabindex", "data-amb-open", "data-amb-to"].some((a) => hasAttr(p, a)));
    if (stop) { bad(stop, "a photo ready to send that is a stop of its own: the circle after the words takes the photos away, and a photo ready takes no tap. " + READY_FIX); continue; }
    const twin = altTwin(pk);
    if (twin) { bad(twin, `two photos ready to send with the alt "${attr(twin, "alt")}": each alt says which photo it is, Photo 1 of 3 and Photo 2 of 3`); continue; }
    if (rt && rt.cls.includes("amb-compose__ref-text") && !new RegExp("(^|\\D)" + n + "(\\D|$)").test(said(rt))) { bad(rt, `${n} photos ready to send and words that say "${said(rt)}": the words say how many, <b>${n} photos</b> ready to send`); continue; }
  }
  if (rpic && !(rpic.tag !== "img" || rpic.cls.length !== 1) && picFault(rpic)) { bad(rpic, picFault(rpic)); continue; }
  if (rpic && (rpic.tag !== "img" || rpic.cls.length !== 1)) { bad(rpic, 'a photo ready to send stands first in the box\'s reply line: <p class="amb-compose__ref"><img class="amb-compose__ref-pic" src="./photo.jpg" alt="Photo ready to send"><span class="amb-compose__ref-text"><b>Photo</b> ready to send</span><button type="button" class="amb-circle" aria-label="Take the photo away">...</button></p>'); continue; }
  if (els(c)[jmp ? 1 : 0] !== ref || ref.tag !== "p" || rk.length !== 2 || loose(ref) || rt.tag !== "span" || !rt.cls.includes("amb-compose__ref-text") || !said(rt) || find(rt, (n) => ["button", "a", "input"].includes(n.tag)).length || x.tag !== "button" || attr(x, "type") !== "button" || !x.cls.includes("amb-circle") || !attr(x, "aria-label"))
    bad(ref, 'a reply line stands first in the box: <p class="amb-compose__ref"><span class="amb-compose__ref-text"><b>Replying to Harbour Mart</b> the words it answers</span><button type="button" class="amb-circle" aria-label="Cancel the reply">...</button></p>');
}
for (const f of find(top, is("amb-input--code"))) {
  const field = within(f, "amb-field"), type = attr(f, "type"), cut = /\bmaxlength=/.test(f.attrs);
  if (f.tag !== "input" || type !== "text" || attr(f, "autocomplete") !== "one-time-code" || cut || !field || !find(field, is("amb-field__label")).length)
    bad(f, `a one-time code is <input class="amb-input amb-input--code" type="text" inputmode="numeric" autocomplete="one-time-code"> in a labelled .amb-field, with no maxlength. ${type === "number" ? "A number drops a code's first zero" : cut ? "With a maxlength, a code pasted with its spaces is cut short" : attr(f, "autocomplete") !== "one-time-code" ? "Without autocomplete one-time-code the device cannot fill it from the message" : "Its label says where the code was sent"}`);
}
for (const s of find(top, is("amb-stepper"))) {
  const k = els(s), [dn, fld, up] = k, field = within(s, "amb-field");
  if (k.length !== 3 || dn.tag !== "button" || up.tag !== "button" || attr(dn, "data-amb-step") !== "-1" || attr(up, "data-amb-step") !== "1" || fld.tag !== "input" || attr(fld, "type") !== "number") { bad(s, 'a stepper holds, in this order: <button type="button" class="amb-circle amb-circle--lg" data-amb-step="-1" aria-label="Ten bags fewer">, <input class="amb-input" type="number" min="10" max="140" value="120">, and <button ... data-amb-step="1" aria-label="Ten bags more">'); continue; }
  const lab = [dn, up].find((b) => (attr(b, "aria-label") || "").split(" ").length < 2);
  if (lab) bad(lab, `a stepper's control reads "${attr(lab, "aria-label") || ""}": its aria-label says what it does, in the unit (Ten bags fewer, One more pallet), never Minus or Plus`);
  const lo = num(attr(fld, "min") ?? ""), hi = num(attr(fld, "max") ?? ""), v = num(attr(fld, "value") ?? "");
  if (isNaN(lo) || isNaN(hi) || !(lo < hi) || isNaN(v) || v < lo || v > hi) bad(fld, `a stepper's field has a min, a max and a value between them: here min="${attr(fld, "min") ?? ""}" max="${attr(fld, "max") ?? ""}" value="${attr(fld, "value") ?? ""}"`);
  if (!field || !find(field, is("amb-field__label")).length) bad(s, 'a stepper stands in <div class="amb-field"> after its <label class="amb-field__label" for="the field\'s id">, which says what is counted');
}
/* 0.7.43 (G20): a stepper whose unit is not in its label says its figure with the unit, signed ("+10%"). Its field carries data-amb-unit, and a
   head stands first in the field: <div class="amb-stepper__head"> holding the label, then <output class="amb-stepper__value" for="the field's id">.
   ambient.js writes the output and the field's aria-valuetext as the figure moves (a step, a typed figure, the page opening), so the page is
   written with the word it would write at the figure now: the builder spells it as the script does and refuses a head, an output or a unit that
   does not match. The unit is % or one word; a word stands a space after the figure, and a figure in the thousands takes its comma. A
   currency code is never a unit (the review's M2): money writes its code first (MYR 1,250.00), so it stands in the label (Buying cost, MYR) */
{
  const UNIT = /^(%|[A-Za-z]+)$/, spell = (v, below, unit) => (v > 0 && below ? "+" : v < 0 ? "\u2212" : "") + comma(Math.abs(v)) + (/^[A-Za-z]/.test(unit) ? " " : "") + unit;
  const USE = '<div class="amb-field"><div class="amb-stepper__head"><label class="amb-field__label" for="plan-demand">Demand</label><output class="amb-stepper__value" for="plan-demand">+10%</output></div>, then the <div class="amb-stepper"> row, whose input is <input class="amb-input" id="plan-demand" type="number" min="-50" max="50" step="10" value="10" data-amb-unit="%" aria-valuetext="+10%">';
  for (const o of find(top, is("amb-stepper__value"))) if (!o.parent || !o.parent.cls.includes("amb-stepper__head") || !o.parent.parent || !els(o.parent.parent).some(is("amb-stepper"))) bad(o, "amb-stepper__value outside a stepper's head: the figure in words is the output of the head over a stepper's row. " + USE);
  for (const h of find(top, is("amb-stepper__head"))) if (!h.parent || !h.parent.cls.includes("amb-field") || !els(h.parent).some(is("amb-stepper"))) bad(h, "amb-stepper__head outside a stepper's field: it is the first child of the <div class=\"amb-field\"> that holds the stepper. " + USE);
  for (const s of find(top, is("amb-stepper"))) {
    const k = els(s), fld = k[1], field = within(s, "amb-field");
    if (k.length !== 3 || !fld || fld.tag !== "input" || !field) continue;
    const unit = attr(fld, "data-amb-unit"), kids = els(field), head = kids.find(is("amb-stepper__head")), inHead = head ? els(head) : [], out = inHead.find(is("amb-stepper__value")), lab = inHead[0];
    if (unit === undefined && !head) continue;
    const id = attr(fld, "id"), lo = num(attr(fld, "min") ?? ""), v = num(attr(fld, "value") ?? "");
    if (unit === undefined) bad(head, "a head over a stepper whose field has no data-amb-unit: the head says the figure with its unit, so the field carries data-amb-unit=\"%\" (or one word). " + USE);
    else if (!out) bad(fld, "data-amb-unit on a stepper's field with no output in its head: " + USE);
    else if (kids[0] !== head || kids[1] !== s) bad(head, "a stepper's head that does not stand first in its field, straight above the stepper's row (the label is inside it, not above it): " + USE);
    else if (head.tag !== "div" || inHead.length !== 2 || lab.tag !== "label" || !lab.cls.includes("amb-field__label") || !said(lab)) bad(head, "a stepper's head holds its label and then its output, and nothing else: " + USE);
    else if (!id || attr(lab, "for") !== id) bad(lab, "a head's label that is not tied to its field: <label class=\"amb-field__label\" for=\"the field's id\">, the id the stepper's input carries");
    else if (out.tag !== "output") bad(out, "a stepper's figure in words is an <output>, not a <" + out.tag + ">: " + USE);
    else if (attr(out, "for") !== id) bad(out, `an output whose for is "${attr(out, "for") ?? ""}" and not its field's id "${id}": <output class="amb-stepper__value" for="${id}">`);
    else if (/^[A-Z]{3}$/.test(unit)) bad(fld, `a stepper's unit reads "${unit}", a currency code: money keeps its code in the label, written first as a reader sees money (<label class="amb-field__label" for="${id}">Buying cost, ${unit}</label>), so it is never a stepper's unit. A stepper of money has its label above the row and no head`);
    else if (!UNIT.test(unit)) bad(fld, `a stepper's unit reads "${unit}": data-amb-unit is % or one word (bags), never a phrase, a symbol, a currency code or nothing`);
    else if (!isNaN(v)) {
      const want = spell(v, lo < 0, unit);
      if (said(out) !== want) bad(out, `a stepper's output reads "${said(out)}" and its field's figure ${v}${unit} is written "${want}": ambient.js writes it so as the figure moves, signed where the field's min is below nought, with the true minus; the page opens with the same word`);
      else if (attr(fld, "aria-valuetext") !== want) bad(fld, `a stepper's field with data-amb-unit says its figure to a screen reader too: aria-valuetext="${want}", the same word as its output`);
    }
  }
}
for (const s of find(top, is("amb-slider"))) {
  const fld = find(s, is("amb-slider__input"))[0], out = find(s, is("amb-slider__value"))[0], lab = find(s, is("amb-field__label"))[0];
  if (!s.cls.includes("amb-field") || !fld || fld.tag !== "input" || attr(fld, "type") !== "range" || !out || out.tag !== "output" || !lab) { bad(s, 'a slider is <div class="amb-field amb-slider"> holding <span class="amb-slider__head"> (its <label class="amb-field__label" for="the range\'s id"> and <output class="amb-slider__value">), then <input class="amb-slider__input" type="range" min max step value>'); continue; }
  const lo = num(attr(fld, "min") ?? ""), hi = num(attr(fld, "max") ?? ""), st = num(attr(fld, "step") ?? ""), v = num(attr(fld, "value") ?? "");
  if (isNaN(lo) || isNaN(hi) || !(lo < hi) || isNaN(st) || !(st > 0) || isNaN(v) || v < lo || v > hi) bad(fld, `a slider's range has a min, a max, a step and a value between them: here min="${attr(fld, "min") ?? ""}" max="${attr(fld, "max") ?? ""}" step="${attr(fld, "step") ?? ""}" value="${attr(fld, "value") ?? ""}"`);
  if (!attr(fld, "aria-valuetext") || !said(out)) bad(fld, "a slider says its figure in words: in its .amb-slider__value and in aria-valuetext, never as a bare position on the track");
}
for (const f of find(top, (n) => n.tag === "input" && attr(n, "type") === "range")) {
  if (!f.cls.includes("amb-slider__input") || !within(f, "amb-slider")) bad(f, 'a range is <input class="amb-slider__input" type="range"> inside a <div class="amb-field amb-slider">, never a browser\'s own drawing');
}
for (const s of find(top, is("amb-select"))) {
  const k = els(s), use = k[1] && find(k[1], (n) => n.tag === "use")[0];
  if (k.length !== 2 || k[0].tag !== "select" || !k[0].cls.includes("amb-input") || !use || attr(use, "href") !== "#amb-chevron") bad(s, 'a select is <span class="amb-select"><select class="amb-input">...</select><svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-chevron"/></svg></span>: the select, then its chevron');
}
/* 0.7.42 (G21): a row of fields with one action. <div class="amb-fields" role="group" aria-label="..."> holds two to four fields (each a
   .amb-field with its label tied to its one control: a figure field, a stepper or a select), then at most one small quiet pill, last. A
   field in the row carries no hint and no error (it would lift its control off its neighbours' line), no slider (its ends and hint
   would too), and the row holds no heading and no other part */
/* 0.7.82: a secret that can be seen. The wrapper holds the password field, then its eye, and nothing else, and it stands outside its label:
   a button inside a label is read out as part of the field's name */
{
  const PEEK = '<div class="amb-field"><label class="amb-field__label" for="pass">Passphrase</label><span class="amb-peek"><input class="amb-input" type="password" id="pass"><button type="button" class="amb-peek__eye" aria-pressed="false" aria-label="Show the passphrase"><svg class="amb-icon" aria-hidden="true"><use href="#amb-eye"/></svg></button></span></div>';
  for (const e of find(top, is("amb-peek__eye"))) if (!e.parent || !e.parent.cls.includes("amb-peek")) bad(e, `an eye outside its field: it stands inside the field it shows, ${PEEK}`);
  for (const f of find(top, (x) => x.tag === "input" && attr(x, "type") === "password")) if (!f.parent || !f.parent.cls.includes("amb-peek")) bad(f, `a password field with no eye: a person cannot check what they typed. Every one is ${PEEK}`);
  for (const p of find(top, is("amb-peek"))) {
    const k = els(p), f = k[0], e = k[1], g = e ? els(e) : [], use = g[0] && els(g[0])[0];
    if (p.tag !== "span" || k.length !== 2 || !f || f.tag !== "input" || attr(f, "type") !== "password" || !f.cls.includes("amb-input") || !e.cls.includes("amb-peek__eye")) { bad(p, `a secret that can be seen is its password field, then its eye, and nothing else: ${PEEK}`); continue; }
    if (e.tag !== "button" || attr(e, "type") !== "button" || attr(e, "aria-pressed") !== "false" || !/^Show \S/.test(attr(e, "aria-label") || "") || said(e) || g.length !== 1 || g[0].tag !== "svg" || attr(g[0], "aria-hidden") !== "true" || !use || attr(use, "href") !== "#amb-eye")
      bad(e, `a secret's eye is <button type="button"> with aria-pressed="false", a name that opens with Show and stays as it is, and the eye glyph alone (ambient.js turns aria-pressed and strikes the eye through): ${PEEK}`);
    if (within(p, "amb-field") && within(p, "amb-field").tag === "label") bad(p, `a secret that can be seen inside a <label>: its eye would be read as part of the field's name. The field is a <div>: ${PEEK}`);
    else if (!attr(f, "id") || !find(top, (x) => x.tag === "label" && attr(x, "for") === attr(f, "id")).length) bad(f, `a secret's field that no label names: ${PEEK}`);
    const off = (x) => /(^|\s)disabled(\s|=|$)/.test(x.attrs || "");
    if (off(f) !== off(e)) bad(p, "a secret's eye is not disabled with its field: both take disabled, or neither");
  }
}
/* 0.7.58, G25: a date with a step and Today. The wrapper holds the date field and the three controls, in that order, and nothing else */
{
  const DATE = '<span class="amb-date"><input class="amb-input" type="date" id="got-on" value="2026-11-10"><span class="amb-date__acts"><button type="button" class="amb-date__step" data-amb-day="-1" aria-label="A day earlier"><svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg></button><button type="button" class="amb-date__step" data-amb-day="1" aria-label="A day later"><svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg></button><button type="button" class="amb-date__today">Today</button></span></span>, under its own <label class="amb-field__label" for="got-on">';
  for (const n of find(top, (x) => ["amb-date__acts", "amb-date__step", "amb-date__today"].some((c) => x.cls.includes(c)))) {
    const box = n.cls.includes("amb-date__acts") ? n.parent : n.parent && n.parent.parent;
    const home = n.cls.includes("amb-date__acts") ? n.parent : n.parent;
    if (!box || !box.cls.includes("amb-date") || (!n.cls.includes("amb-date__acts") && !home.cls.includes("amb-date__acts"))) bad(n, `${n.cls.find((c) => c.startsWith("amb-date__"))} outside a date's own controls: a date is ${DATE}`);
  }
  for (const d of find(top, is("amb-date"))) {
    const k = els(d), f = k[0], acts = k[1], b = acts ? els(acts) : [];
    if (d.tag !== "span" || k.length !== 2 || !f || f.tag !== "input" || attr(f, "type") !== "date" || !f.cls.includes("amb-input") || !acts || acts.tag !== "span" || !acts.cls.includes("amb-date__acts")) { bad(d, `a date is the date field, then its controls, and nothing else: ${DATE}`); continue; }
    const [lo, hi, today] = b;
    const step = (x, by, name) => x && x.tag === "button" && attr(x, "type") === "button" && x.cls.includes("amb-date__step") && attr(x, "data-amb-day") === by && (attr(x, "aria-label") || "").trim() === name;
    if (b.length !== 3 || !step(lo, "-1", "A day earlier") || !step(hi, "1", "A day later") || !today || today.tag !== "button" || attr(today, "type") !== "button" || !today.cls.includes("amb-date__today") || said(today) !== "Today")
      bad(d, `a date's controls are a day earlier, a day later and Today, in that order, each a <button type="button">, the steps named by aria-label: ${DATE}`);
    const id = attr(f, "id");
    let lab = false; for (let up = d.parent; up && up.tag; up = up.parent) if (up.tag === "label") { lab = true; break; }
    if (!id && !lab) bad(f, `a date's field with no id: its label names it, ${DATE}`);
    else if (!lab && !find(top, (x) => x.tag === "label" && attr(x, "for") === id).length) bad(f, `a date's field that no label names: ${DATE}`);
    const off = (x) => /(^|\s)disabled(\s|=|$)/.test(x.attrs || "") || /(^|\s)readonly(\s|=|$)/.test(x.attrs || "");
    if (b.length === 3 && b.some((x) => off(x) !== off(f))) bad(d, "a date whose controls are not disabled with its field: a field that is disabled or read-only takes disabled on its three controls too, and one that is open takes it on none, so a key never lands on a control that does nothing");
  }
}
/* 0.7.58, G26: a second line under a line's name. One, last, and words: a figure alone is a column of its own */
for (const sub of find(top, is("amb-table__sub"))) {
  const th = sub.parent;
  if (!th || th.tag !== "th" || attr(th, "scope") !== "row") continue;
  const subs = els(th).filter((x) => x.cls.includes("amb-table__sub"));
  if (subs[0] !== sub) continue;
  if (subs.length > 1) bad(th, `a line's name with ${subs.length} second lines: one, the last thing in its heading, <th scope="row">12 Nov 2026<span class="amb-table__sub">Harbour Salt Co, RM 38.00 a unit</span></th>`);
  else if (th.kids.filter((k) => k.tag || (k.text || "").trim()).at(-1) !== sub) bad(sub, `a second line under a line's name that is not the last thing in its heading: it stands under the name, <th scope="row">12 Nov 2026<span class="amb-table__sub">Harbour Salt Co, RM 38.00 a unit</span></th>`);
  else if (/^[\s\d.,()+\-\u2212%]*$/.test(said(sub)) || /^(RM|MYR|USD|SGD)\s?[\d.,]+$/.test(said(sub))) bad(sub, `a second line under a line's name that is a figure alone ("${said(sub)}"): a figure is a column of its own, under a head that names it; the second line qualifies the name in words`);
}
/* 0.7.58, G28: every column's head is heard. A column of controls takes words a screen reader reads and the eye does not need */
for (const th of find(top, (x) => x.tag === "th" && x.parent && x.parent.parent && x.parent.parent.tag === "thead"))
  if (!said(th).replace(/&(nbsp|#160|#xa0);/gi, "").trim()) bad(th, 'an empty column head: a screen reader hears a column with no name. A column of controls says what it holds for a reader alone, <th scope="col"><span class="amb-vh">Actions</span></th>');
{
  const ROW = '<div class="amb-fields" role="group" aria-label="Plan the month"> holding two to four <div class="amb-field"> (each its <label class="amb-field__label" for="the control\'s id"> and one control), then at most one <button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act" aria-disabled="true">Reset</button>, last';
  const isField = (x) => (x.tag === "div" || x.tag === "label") && x.cls.includes("amb-field");
  const isPill = (x) => x.tag === "button" || x.cls.includes("amb-pill") || x.cls.includes("amb-fields__act");
  for (const a of find(top, is("amb-fields__act"))) if (!a.parent || !a.parent.cls.includes("amb-fields")) bad(a, "amb-fields__act outside a row of fields: it is the row's own action, the row's last child: " + ROW);
  for (const r of find(top, is("amb-fields"))) {
    const k = els(r), fields = k.filter(isField), acts = k.filter((x) => !isField(x) && isPill(x)), act = acts[0];
    const stray = k.find((x) => !isField(x) && !isPill(x)), head = find(r, (x) => /^h[1-6]$/.test(x.tag))[0];
    if (r.tag !== "div" || attr(r, "role") !== "group" || !attr(r, "aria-label")) bad(r, "a row of fields with no group: " + ROW + ". The group says what the fields set together");
    else if (head) bad(head, "a heading in a row of fields: the section's heading stands above the row, and the group's aria-label names the row");
    else if (stray || r.kids.some((x) => x.text !== undefined && x.text.trim())) bad(stray || r, "something other than a field or the one action in a row of fields: " + ROW);
    else if (fields.length < 2 || fields.length > 4) bad(r, `a row of ${fields.length} field${fields.length === 1 ? "" : "s"}: two to four. A lone field stands in its own field with no row; five or more are a form, or two rows of their own`);
    else if (acts.length > 1) bad(acts[1], "two actions in a row of fields: at most one, a quiet Reset, last");
    else if (act && k.indexOf(act) !== k.length - 1) bad(act, "an action before a field: the row's action is last, after its fields");
    else if (act && (act.tag !== "button" || attr(act, "type") !== "button" || !act.cls.includes("amb-pill") || !act.cls.includes("amb-fields__act"))) bad(act, "an action in a row of fields that is not the row's own button: <button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet amb-fields__act\" aria-disabled=\"true\">Reset</button>");
    else if (act && (!act.cls.includes("amb-pill--sm") || !act.cls.includes("amb-pill--quiet") || ["amb-pill--accent", "amb-pill--danger", "amb-pill--block"].some((c) => act.cls.includes(c)))) bad(act, "an action in a row of fields that is not a small quiet pill: a filled, large, accent or block pill would outweigh the fields it puts back, so it is amb-pill amb-pill--sm amb-pill--quiet amb-fields__act");
    /* the review's M1 (0.7.42): a Reset drawn on the first change, or shown then, re-flows the row under the hand, so a second tap lands in
       another field. It stands from the first draw, dimmed while every figure is where the row began */
    else if (act && rowHas(act, "hidden")) bad(act,'a hidden Reset in a row of fields: shown on the first change it re-flows the row, and a second tap lands in another field. It stands from the first draw, aria-disabled="true" while nothing differs: <button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act" aria-disabled="true">Reset</button>');
    /* the 0.7.42 review's M1 (Fable, 30 Nov 2026): a Reset that is disabled leaves the tab order and never hears the tap once the app
       sets "false", as the filter row's Clear */
    else if (act && rowHas(act, "disabled")) bad(act, 'a disabled Reset in a row of fields: it is dimmed by aria-disabled="true", never disabled. A disabled button leaves the tab order and never hears the tap once the app sets "false": <button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act" aria-disabled="true">Reset</button>');
    else if (act && !["true", "false"].includes(attr(act, "aria-disabled"))) bad(act, `a row's Reset with ${attr(act, "aria-disabled") === undefined ? "no aria-disabled" : `aria-disabled="${attr(act, "aria-disabled")}"`}: it stands from the first draw, aria-disabled="true" while every figure is where the row began and "false" once one differs (the app sets it, and back once Reset puts them back). Never draw it later: it would re-flow the row under the hand. <button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act" aria-disabled="true">Reset</button>`);
    else for (const f of fields) {
      const lab = find(f, is("amb-field__label"))[0], ctl = find(f, (x) => ["input", "select", "textarea"].includes(x.tag)), aside = find(f, (x) => x.cls.includes("amb-field__hint") || x.cls.includes("amb-field__error"))[0];
      if (!lab || !said(lab)) bad(f, "a field in a row of fields with no label: each opens with <label class=\"amb-field__label\" for=\"the control's id\">what it sets</label>");
      else if (f.cls.includes("amb-slider")) bad(f, "a slider in a row of fields: its ends and its hint stand under it and lift it off its neighbours' line, so it stands in a field of its own");
      else if (aside) bad(aside, "a hint or an error in a field of a row: it would lift the control off its neighbours' line, so say it in the section's words, or put the field in a form");
      /* 0.7.42, the review's L4: an error state with no sentence is told by colour alone (the field's edge in red) */
      else if (f.cls.includes("is-error")) bad(f, "a field of a row in its error state (is-error): with no error sentence under it (a row has none) the fault is told by colour alone. A figure the row cannot take stands in a form, with .amb-field__error saying what is wrong");
      else if (ctl.length !== 1) bad(f, `a field in a row of fields holding ${ctl.length} controls: one, a figure field, a stepper or a select`);
      else if (f.tag === "div" && (!attr(lab, "for") || attr(lab, "for") !== attr(ctl[0], "id"))) bad(lab, "a field's label that is not tied to its control: <label class=\"amb-field__label\" for=\"the control's id\">, the id the input or select carries");
    }
  }
}
for (const g of find(top, is("amb-segment--wrap"))) {
  const opts = els(g), pressed = opts.filter((o) => attr(o, "aria-pressed") === "true");
  if (attr(g, "role") !== "group" || !attr(g, "aria-label")) bad(g, 'filters are <div class="amb-segment amb-segment--wrap" role="group" aria-label="Show">: the group says what it filters');
  if (opts.length < 3 || opts.length > 8) bad(g, `${opts.length} filters: three to eight. Two are a segment, with no amb-segment--wrap; more than eight are a Select`);
  if (pressed.length !== 1) bad(g, `${pressed.length} filters pressed: exactly one is aria-pressed="true", and every other aria-pressed="false"`);
  const bare = opts.find((o) => { const c = find(o, is("amb-segment__count")); return c.length !== 1 || !/^\d{1,3}(,\d{3})*$/.test(said(c[0])); });
  /* All counts what waits on the screen: an approval not yet decided, a to-do not Done, an item that waits */
  const all = opts[0] && /^All\b/.test(said(opts[0], "amb-segment__count")) ? num(words(opts[0], "amb-segment__count")) : NaN;
  const waits = find(top, is("amb-task")).filter((x) => !find(x, is("amb-task__decided")).length && !find(x, (n) => n.cls.includes("amb-chip") && ["Done", "Watch"].includes(said(n)) && n.parent.cls.includes("amb-task__head")).length).length + find(top, is("amb-row__age")).length;
  if (!isNaN(all) && waits && all !== waits) bad(opts[0], `All reads ${all} and ${waits} things wait on the screen: a filter counts what still waits (an approval not yet decided, a to-do neither Done nor Watch, an item that waits for an answer). A decided approval, and a to-do that is Done or only to Watch, stays on the screen and is not counted`);
  if (bare) bad(bare, 'a filter with no count: <button type="button" class="amb-segment__opt" aria-pressed="false">Approvals <span class="amb-segment__count">1</span></button>, a whole number, with its comma from 1,000');
}
for (const fs of find(top, is("amb-options"))) {
  const k = els(fs), last = k[k.length - 1], state = k.length > 1 && last.tag === "p" && (last.cls.includes("amb-field__hint") || last.cls.includes("amb-field__error")) ? last : null;
  const opts = k.slice(1, state ? -1 : undefined), radios = opts.map((o) => find(o, (n) => n.tag === "input")[0]);
  if (fs.tag !== "fieldset" || !k[0] || k[0].tag !== "legend" || !said(k[0])) { bad(fs, 'a choice is <fieldset class="amb-options"> opening with <legend class="amb-field__label">what is chosen</legend>'); continue; }
  if (opts.length < 2 || opts.length > 5 || opts.some((o, i) => o.tag !== "label" || !o.cls.includes("amb-option") || !radios[i] || attr(radios[i], "type") !== "radio" || !radios[i].cls.includes("amb-option__input") || !find(o, is("amb-option__mark")).length || !words(o, "amb-option__title"))) { bad(fs, 'a choice holds two to five <label class="amb-option">, each: <input class="amb-vh amb-option__input" type="radio" name="pay" value="transfer">, <span class="amb-option__mark" aria-hidden="true"></span>, <span class="amb-option__title">, then <span class="amb-option__figure"> (on every option or on none) and <span class="amb-option__sub">. After the last option only one line may stand, its state: <p class="amb-field__hint"><strong>Decided</strong> 12 Nov 2026</p>'); continue; }
  if (!attr(radios[0], "name") || new Set(radios.map((r) => attr(r, "name"))).size !== 1) bad(fs, "the radios of one choice carry different names, or none: give each the same name, so choosing one lets go of the others");
  const on = radios.filter((r) => /(^|\s)checked\b/.test(r.attrs)).length;
  if (on !== 1) bad(fs, `a choice with ${on ? "two" : "none"} chosen: exactly one radio is checked, the one in force`);
  const glyphs = opts.map((o) => els(o).find(is("amb-option__glyph"))), glyphed = glyphs.filter(Boolean).length;
  if (glyphed && glyphed !== opts.length) bad(fs, 'some options of this choice lead with a glyph and some do not: give every option one, or none');
  glyphs.forEach((g, i) => {
    if (!g) return;
    const k = els(opts[i]);
    if (g.tag !== "svg" || attr(g, "aria-hidden") !== "true") bad(g, 'an option\'s glyph is <svg class="amb-icon amb-option__glyph" aria-hidden="true"><use href="#amb-qr"/></svg>: its words name the option, so the glyph is hidden from a reader');
    else if (k[k.indexOf(g) - 1] !== k.find(is("amb-option__mark"))) bad(g, "an option's glyph stands straight after its mark, before its words");
    else if (find(g, (n) => /\b(fill|stroke|color|style)=/.test(n.attrs)).length || /\b(fill|stroke|color|style)=/.test(g.attrs)) bad(g, "an option's glyph is drawn in the ink: no fill, stroke, color or style of its own, so it turns with the option and the mode");
  });
  const figs = opts.filter((o) => words(o, "amb-option__figure")).length;
  if (figs && figs !== opts.length) bad(fs, 'some options of this choice carry a figure and some do not: give every option a figure in one unit, or none. Where nothing can be counted, leave the figure out of each and say what each brings in its <span class="amb-option__sub">');
  if (!figs && opts.some((o) => !words(o, "amb-option__sub"))) bad(fs, 'an option with no figure and no line: each option says what it brings, as a figure or in <span class="amb-option__sub">one line</span>');
  const STATES = state && state.cls.includes("amb-field__error") ? ["Not saved"] : ["Decided", "Proposed", "Saved"], lead = state && els(state)[0];
  if (state && !(lead && lead.tag === "strong" && STATES.includes(said(lead)) && said(state).startsWith(said(lead)))) bad(state, `a state line opens with its state in <strong>, one of ${STATES.join(", ")}: <p class="amb-field__hint"><strong>Decided</strong> 12 Nov 2026</p>. Decided is taken and in force; Proposed is put to the reader, and its checked option is the one proposed; Saved is what a page that saves writes after a change. A change that was not saved is <p class="amb-field__error" role="status"><strong>Not saved</strong> Try again.</p>`);
  const record = fs.cls.includes("amb-options--record"), locked = radios.filter((r) => /(^|\s)disabled\b/.test(r.attrs)).length;
  if (record && locked !== radios.length) bad(fs, 'a record whose radios can still be chosen: in <fieldset class="amb-options amb-options--record"> every radio is disabled, the one in force too');
  if (!record && locked === radios.length) bad(fs, 'every radio of this choice is disabled, so it is a record: write <fieldset class="amb-options amb-options--record">, which keeps every option readable');
  if (within(fs, "amb-sec") && !state) bad(fs, 'a decision in a document with no state: after the last option write one line, <p class="amb-field__hint"><strong>Decided</strong> 12 Nov 2026</p> (with role="status" where the page saves a change)');
  const money = opts.map((o) => find(o, is("amb-option__figure"))[0]).filter(Boolean).find((f) => !moneyOk(f));
  if (money) bad(money, MONEY_FIX(money));
}
/* 0.7.88: the choice of a mood. A tile that shows one mood and gives another is the mistake to refuse */
for (const fs of find(top, is("amb-looks"))) {
  const k = els(fs), tiles = k.slice(1), radios = tiles.map((o) => find(o, is("amb-look__input"))[0]), faces = tiles.map((o) => find(o, is("amb-look__face"))[0]);
  const TILE = '<label class="amb-look"><input class="amb-vh amb-look__input" type="radio" name="theme" value="lagoon" checked><span class="amb-look__face amb-mesh" data-mood="lagoon">Lagoon<svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-check"/></svg></span></label>';
  if (fs.tag !== "fieldset" || !k[0] || k[0].tag !== "legend" || !said(k[0])) { bad(fs, 'a choice of mood is <fieldset class="amb-looks"> opening with <legend class="amb-field__label">Theme</legend>'); continue; }
  if (tiles.some((o, i) => o.tag !== "label" || !o.cls.includes("amb-look") || !radios[i] || attr(radios[i], "type") !== "radio" || !faces[i] || !faces[i].cls.includes("amb-mesh") || !find(faces[i], (n) => n.tag === "svg" && attr(n, "aria-hidden") === "true").length || !said(faces[i]))) { bad(fs, `a choice of mood holds four tiles, each ${TILE}`); continue; }
  const MOODS = ["lagoon", "flare", "dusk", "slate"], got = radios.map((r) => attr(r, "value"));
  if (got.join() !== MOODS.join()) bad(fs, `the moods to choose from are the four, once each and in this order: ${MOODS.join(", ")}. These are ${got.join(", ") || "none"}`);
  faces.forEach((f, i) => { if (attr(f, "data-mood") !== got[i]) bad(f, `the tile whose radio gives "${got[i]}" shows the mood "${attr(f, "data-mood") || "of the page"}": the face carries data-mood="${got[i]}", so what is seen is what is chosen`); });
  tiles.forEach((o) => { if (attr(o, "data-mood")) bad(o, "a data-mood on the tile's label: it stands on the face alone, so the edge of the one chosen is in the page's accent"); });
  if (!attr(radios[0], "name") || new Set(radios.map((r) => attr(r, "name"))).size !== 1) bad(fs, "the radios of one choice of mood carry different names, or none: give each the same name, so choosing one lets go of the others");
  const on = radios.filter((r) => /(^|\s)checked\b/.test(r.attrs)).length;
  if (on !== 1) bad(fs, `a choice of mood with ${on ? on : "none"} chosen: exactly one radio is checked, the one in force`);
}
/* a row that opens: its name read as the attribute alone (never data-name), in either quotes; open as the bare attribute */
const nameOf = (x) => (/(?:^|\s)name=(?:"([^"]*)"|'([^']*)')/.exec(x.attrs) || []).slice(1).find((v) => v !== undefined) || "";
const isOpen = (x) => /(^|\s)open(?=\s|=|$)/.test(x.attrs.replace(/"[^"]*"|'[^']*'/g, '""'));
const groupOf = new Map();
/* a row's answer that holds more than words (0.7.41, G13): <div class="amb-disclose__body"> of one or two paragraphs (280 letters in all), then one list of six items at
   most, then one to three small quiet pills, a link with an href or a button. Words alone are the paragraphs themselves, with no body */
const ANSWER = '<div class="amb-disclose__body"><p class="amb-disclose__text">Why, in a sentence.</p><div class="amb-prose"><ul><li>One thing it stands on</li><li>Another</li></ul></div><a class="amb-pill amb-pill--sm amb-pill--quiet" href="#ledger">The 2 rows</a><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Hide it</button></div>';
const answerBody = (row, body) => {
  const k = els(body), kind = (n) => (n.tag === "p" && n.cls.includes("amb-disclose__text") ? "t" : n.tag === "div" && n.cls.includes("amb-prose") ? "l" : n.cls.includes("amb-pill") ? "p" : "?");
  const kinds = k.map(kind).join(""), texts = k.filter((n) => kind(n) === "t"), lists = k.filter((n) => kind(n) === "l"), pills = k.filter((n) => kind(n) === "p");
  const inside = (tags, from = body) => find(from, (n) => tags.includes(n.tag));
  if (inside(["h1", "h2", "h3", "h4", "h5", "h6"]).length) bad(row, "a heading in a row's answer: the answer is its words, one list and its pills, and the question above it is its heading: " + ANSWER);
  if (inside(["table"]).length) bad(row, "a table in a row's answer: an answer is words, one list and pills, and a table is a page of its own");
  if (inside(["input", "select", "textarea"]).length) bad(row, "a field in a row's answer: an answer is words, one list and pills, and a field belongs in a form or a sheet");
  if (texts.some((p) => inside(["input", "select", "button", "textarea", "label"], p).length)) bad(row, "a control in the answer's words: an answer is words, and a link at most; a pill stands after the list: " + ANSWER);
  if (kinds.includes("?")) bad(row, "the answer holds words, one list and pills, in that order, and nothing else: " + ANSWER);
  if (!texts.length) bad(row, "an answer's body starts with its words, one or two <p class=\"amb-disclose__text\">: " + ANSWER);
  else if (/p[tl]/.test(kinds)) bad(row, "a pill before the words or the list of an answer: the order is words, then the list, then the pills: " + ANSWER);
  else if (/l[t]/.test(kinds)) bad(row, "words after the list of an answer: the order is words, then the list, then the pills: " + ANSWER);
  if (texts.length > 2 || texts.map((p) => said(p)).join(" ").length > 280 || texts.some((p) => !said(p))) bad(row, "the words of an answer are one or two <p class=\"amb-disclose__text\">, 280 letters in all; more than that is a page of its own");
  if (lists.length > 1) bad(row, "a second list in a row's answer: one list of six items at most");
  for (const l of lists) {
    const u = els(l)[0], items = u ? els(u).filter((n) => n.tag === "li") : [];
    if (els(l).length !== 1 || !u || u.tag !== "ul" || !items.length || els(u).length !== items.length || items.some((n) => !said(n))) bad(l, "the list of an answer is <div class=\"amb-prose\"><ul><li>one thing it stands on</li></ul></div>, a bulleted list of items with words and nothing else: " + ANSWER);
    else if (find(u, (n) => n.tag === "ul" || n.tag === "ol").length) bad(l, "a list inside a list in a row's answer: one list of six items at most, each a line of words");
    else if (items.length > 6) bad(l, `a list of ${items.length} items in a row's answer: six at most; more than that is a page of its own`);
  }
  if (pills.length > 3) bad(row, `a fourth pill in a row's answer (${pills.length}): three at most`);
  for (const p of pills) {
    const set = p.cls.filter((c) => c.startsWith("amb-pill")).sort().join(" ");
    if (set !== "amb-pill amb-pill--quiet amb-pill--sm") bad(p, "a filled or large pill in a row's answer: every pill there is small and quiet, class=\"amb-pill amb-pill--sm amb-pill--quiet\"");
    if (!(p.tag === "a" ? attr(p, "href") : p.tag === "button")) bad(p, "a pill in a row's answer is a link with an href or a button: " + ANSWER);
  }
  if (texts.length && !lists.length && !pills.length) bad(row, "an answer of words alone is the paragraphs themselves, with no body: <details class=\"amb-disclose\"><summary>…</summary><p class=\"amb-disclose__text\">The words.</p></details>");
};
for (const n of find(top, is("amb-settings--wide"))) if (!n.cls.includes("amb-settings")) bad(n, 'amb-settings--wide is a modifier of a group of settings: <div class="amb-settings amb-settings--wide">');
for (const st of find(top, is("amb-settings"))) {
  const k = els(st), head = k[0], list = k[1], rest = k.slice(2);
  if (!head || !head.cls.includes("amb-settings__head") || !/^h[2-4]$/.test(head.tag) || !said(head) || !list || list.tag !== "ul" || !list.cls.includes("amb-settings__list") || rest.length > 1 || (rest[0] && (rest[0].tag !== "p" || !rest[0].cls.includes("amb-settings__foot")))) { bad(st, 'a group of settings holds, in this order: <h3 class="amb-settings__head">, <ul class="amb-settings__list"> and at most one <p class="amb-settings__foot">'); continue; }
  if (said(head).split(" ").length > 3) bad(head, `a settings head reads "${said(head)}": one to three words (This order, Alerts). What the group does goes in its foot`);
  const rows = els(list);
  let danger = -1;
  rows.forEach((li, i) => {
    const r = els(li), row = r[0];
    if (li.tag !== "li" || r.length !== 1 || !(row.cls.includes("amb-setting") || row.cls.includes("amb-action") || row.cls.includes("amb-disclose"))) { bad(li, 'each <li> of a settings list holds one row: an .amb-setting (one name and one control or value), a <details class="amb-disclose"> that opens to its answer, or a <button type="button" class="amb-action">'); return; }
    if (row.cls.includes("amb-disclose")) {
      const d = els(row), q = d[0], text = d.slice(1), mark = q && els(q)[els(q).length - 1], use = mark && find(mark, (n) => n.tag === "use")[0];
      if (row.tag !== "details" || !q || q.tag !== "summary" || !q.cls.includes("amb-setting") || !words(q, "amb-setting__name")) { bad(row, 'a row that opens is <details class="amb-disclose"><summary class="amb-setting"><span class="amb-setting__name">The question</span><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary>, then its answer'); return; }
      if (!mark || mark.tag !== "svg" || !mark.cls.includes("amb-disclose__mark") || !use || attr(use, "href") !== "#amb-chevron") bad(q, 'a row that opens ends with its chevron, which turns as it opens: <svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg>');
      if (find(q, (n) => ["input", "select", "button", "a", "textarea", "label"].includes(n.tag)).length) bad(q, "a control in the question of a row that opens: the whole row is the one control, and it opens the answer");
      if (text.length === 1 && text[0].tag === "div" && text[0].cls.includes("amb-disclose__body")) answerBody(row, text[0]);
      else if (text.length < 1 || text.length > 2 || text.some((p) => p.tag !== "p" || !p.cls.includes("amb-disclose__text") || !said(p)) || text.map((p) => said(p)).join(" ").length > 280) bad(row, 'the answer of a row that opens is one or two <p class="amb-disclose__text">, a sentence or two in all, 280 letters at most (or one <div class="amb-disclose__body"> holding them, one list and up to three pills: ' + ANSWER + '); more than that is a page of its own');
      else if (text.some((p) => find(p, (n) => ["input", "select", "button", "textarea", "label"].includes(n.tag)).length)) bad(row, "a control in the answer of a row that opens: an answer is words, and a link at most");
      return;
    }
    if (row.cls.includes("amb-action")) { if (row.tag !== "button") bad(row, 'an action in a group of settings is a <button type="button" class="amb-action">'); if (row.cls.includes("amb-action--danger")) danger = i; return; }
    const ctl = find(row, (n) => ["input", "select", "button", "a", "textarea"].includes(n.tag)).length;
    if (!words(row, "amb-setting__name") || (["button", "a"].includes(row.tag) ? ctl > 0 : row.tag === "label" ? ctl !== 1 : ctl > 1)) bad(row, 'a settings row is one name and at most one control: <label class="amb-setting"><span class="amb-setting__name">What it sets</span><input class="amb-switch" type="checkbox" role="switch" aria-label="What it sets"></label>, a <button type="button" class="amb-setting"> with its name and value, or a <div class="amb-setting"> with its name and value');
  });
  if (danger >= 0 && danger !== rows.length - 1) bad(rows[danger], "an action that cannot be undone stands last in its group, under everything that can be");
  const opens = rows.map((li) => els(li)[0]).filter((x) => x && x.tag === "details" && x.cls.includes("amb-disclose")), names = new Set(opens.map(nameOf));
  for (const nm of names) if (nm) { if (groupOf.has(nm) && groupOf.get(nm) !== st) bad(opens[0], `two groups of rows that open share the name "${nm}": a name belongs to one group, or opening a row in one closes the row open in the other`); groupOf.set(nm, st); }
  if (names.size > 1) bad(opens[0], 'the rows that open in one group carry one name, or none: give each the same name="shop-help", so opening one closes the one open before it');
  else if (opens.length && [...names][0] && opens.filter(isOpen).length > 1) bad(opens[0], "two rows of one named group stand open: with one name, one row is open at a time, so mark one open at most");
}
for (const d of find(top, (n) => n.cls.includes("amb-disclose") && !n.cls.includes("amb-disclose--fold"))) if (d.parent.tag !== "li" || !d.parent.parent.cls.includes("amb-settings__list")) bad(d, 'a row that opens outside a group of settings: <details class="amb-disclose"> is a row of <ul class="amb-settings__list">, one to an <li>');

/* a tone on a settings value itself (0.7.41, G16, the review's M3): .amb-setting__value sets its own colour, as heavy as a tone class and later in
   the sheet, so a tone written on it is lost and the words are drawn in the second ink, with no error. The tone goes on a span inside the value */
const TONEWRAP = '<span class="amb-setting__value"><span class="amb-warn">Near the limit</span></span>';
for (const v of find(top, is("amb-setting__value"))) {
  const tones = ["amb-warn", "amb-pos", "amb-neg", "amb-muted"].filter((c) => v.cls.includes(c));
  if (tones.length) bad(v, `a tone on a settings value itself (${tones.join(" and ")}): the value sets its own colour after the tone's, so the tone is lost and the words are drawn in the second ink. Wrap the words in a span inside the value: ${TONEWRAP}`);
}

/* a second line under a row's value (0.7.41, G15): one word on how sure the figure is, the last child of the value, read on a shut row. The word's
   meaning is said in the row's answer, never in a title (a hover alone) */
const SUB = '<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub">measured</span></span>';
/* the four tones for words; a sub line and a fold's line (0.7.41, the review's R3) are words in the second ink and take none, on them or inside them */
const TONES = ["amb-warn", "amb-pos", "amb-neg", "amb-muted"];
for (const s of find(top, is("amb-setting__sub"))) {
  const v = s.parent, ctl = (n) => ["input", "select", "button", "a", "textarea", "label"].includes(n.tag);
  if (!v.cls.includes("amb-setting__value") || !v.parent.cls.includes("amb-setting")) { bad(s, "a sub line with no value above it, on a row with no value: .amb-setting__sub is the last child of a row's <span class=\"amb-setting__value\">, under its figure: " + SUB); continue; }
  if (!said(v, "amb-setting__sub")) bad(s, "a sub line on a value that holds no figure: the value is the figure (or the words), and the sub line is the one word under it: " + SUB);
  if (els(v).filter(is("amb-setting__sub")).length > 1) bad(s, "two sub lines in one value: a row's value has one word under its figure");
  if (s.tag !== "span") bad(s, "a sub line is a <span>, the last child of the value: " + SUB);
  else if (v.kids.filter((k) => k.tag || k.text.trim()).pop() !== s) bad(s, "a sub line is the last child of its value, with nothing after it: " + SUB);
  if (attr(s, "title") !== undefined) bad(s, "a title on a sub line: a title is read by a hover alone, so say what the word means in the row's answer");
  const subTone = [s, ...find(s, () => true)].flatMap((x) => x.cls).find((c) => TONES.includes(c));
  /* the review's R5: a value with a word under it never shrinks, so beside its name at 360px a figure of more than 16 characters runs the name into it */
  /* read from the source, as a reader sees it (0.7.42, the re-check's nit): the parser trims each text node, so joining the parts with a space
     gave "86<span class="amb-unit">%</span>" a space it does not have. An entity (&nbsp;) counts as one character */
  const subFig = body.slice(v.at, s.at).replace(/<[^>]*>/g, "").replace(/&nbsp;|&#160;/g, " ").replace(/&#?\w+;/g, "#").replace(/\s+/g, " ").trim();
  if (subFig.length > 16) bad(s, `a figure of ${subFig.length} characters with a sub line ("${subFig}"): a value with a word under it does not shrink, so it holds 16 characters at most (MYR 1,234,567.00) or the row's name runs into it on a phone. Write it shorter (MYR 12.3m) or take the sub line away`);
  if (subTone) bad(s, `a tone on a sub line (${subTone}): the word under the figure is drawn in the second ink and never coloured (on the line itself the tone is lost, since the sub line sets its colour after it). The word says how sure the figure is; a value that needs care takes the tone inside it, ${TONEWRAP}`);
  if (ctl(s) || find(s, ctl).length) bad(s, "a control in a sub line: the row is the one control, and the word under its figure is words only");
  if (!said(s)) bad(s, "an empty sub line: write the one word, or take the span away");
  else if (said(s).split(" ").length > 3) bad(s, `a sub line of ${said(s).split(" ").length} words: one to three words (measured, thin, no sample); what it means goes in the row's answer`);
  else if (/\d/.test(said(s))) bad(s, "a figure in a sub line: the figure is the row's value, and the sub line is a word about it");
}
/* 0.7.93: a sum whose unit stands in a span of its own (amb-unit) is held whole on its line the same way, so it is as short */
for (const v of find(top, is("amb-setting__value"))) {
  if (!find(v, is("amb-unit")).length || find(v, is("amb-setting__sub")).length) continue;
  const raw = (n) => (n.text !== undefined ? n.text : n.kids.map(raw).join("")), fig = raw(v).replace(/&nbsp;|&#160;/g, " ").replace(/&#?\w+;/g, "#").replace(/\s+/g, " ").trim();
  if (fig.length > 16) bad(v, `a settings value of ${fig.length} characters with its unit in a span ("${fig}"): a sum is held on one line, so it is 16 characters at most (MYR 1,234,567.00) or the row's name runs into it on a phone. The value is the sum alone: put the other words in the row's name, or write it shorter (MYR 12.3m)`);
}

/* a fold (0.7.12): a part that opens in place, standing in a stack; its head the one control, its body what opens */
const FOLDLINE = '<span class="amb-disclose__line">what the desk saw in the book</span>';
const FOLD = '<details class="amb-disclose amb-disclose--fold"><summary class="amb-disclose__head"><h3 class="amb-disclose__title">Prices by size</h3><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><div class="amb-disclose__body">rows, pills or words</div></details>';
for (const d of find(top, is("amb-disclose--fold"))) {
  const k = els(d), head = k[0], body = k[1], hk = head ? els(head) : [], title = hk.find(is("amb-disclose__title")), mark = hk[hk.length - 1], use = mark && find(mark, (n) => n.tag === "use")[0];
  if (d.tag !== "details" || !d.cls.includes("amb-disclose") || !head || head.tag !== "summary" || !head.cls.includes("amb-disclose__head") || !title || !(title.tag === "span" || /^h[2-4]$/.test(title.tag)) || !said(title)) { bad(d, "a fold is " + FOLD); continue; }
  if (!mark || mark.tag !== "svg" || !mark.cls.includes("amb-disclose__mark") || !use || attr(use, "href") !== "#amb-chevron") bad(head, "a fold's head ends with its chevron, which turns as it opens: " + FOLD);
  const ctl = (n) => ["input", "select", "button", "a", "textarea", "label"].includes(n.tag), lines = hk.filter(is("amb-disclose__line")), line = lines[0];
  if (hk.filter((x) => x !== line).some((x) => ctl(x) || find(x, ctl).length)) bad(head, "a control in a fold's head: the whole head opens the fold, and its controls go in its body");
  /* a line of words in the head (0.7.41, G14): one span straight after the title, shown shut and open, read after the title and before the count */
  if (lines.length > 1) bad(lines[1], "a second line in a fold's head: a fold's head has one line of words under its title, and what more there is to say goes in its body");
  if (line) {
    if (line.tag !== "span" || hk[hk.indexOf(title) + 1] !== line) bad(line, "a fold's line is " + FOLDLINE + ": a <span> straight after the title, before the count and the chevron");
    if (ctl(line) || find(line, ctl).length) bad(line, "a control or a link in a fold's line: the head is the one control, so a link or a pill goes in the body");
    const lineTone = [line, ...find(line, () => true)].flatMap((x) => x.cls).find((c) => TONES.includes(c));
    if (lineTone) bad(line, `a tone on a fold's line (${lineTone}): the line is words in the second ink and never coloured (on the line itself the tone is lost, since the line sets its colour after it). What needs care in the fold is said by its count's chip, <span class="amb-chip amb-chip--warn">4</span>, and in its body`);
    if (!said(line)) bad(line, "a fold's line with no words: write the line, or take the span away");
    else if (said(line).length > 80) bad(line, `a fold's line is ${said(line).length} letters: one line of 80 at most (what the fold holds, in a few words); more goes in the body`);
    const lw = (x) => said(x).toLowerCase().match(/[\p{L}\p{N}]+/gu) || [], tw = lw(title), sw = lw(line);
    if (tw.length && tw.every((w, i) => sw[i] === w)) bad(line, "a fold's line repeats its title: the title names the fold and the line says what is in it, so start the line with the first thing it tells");
  }
  if (k.length !== 2 || !body.cls.includes("amb-disclose__body") || !els(body).length) bad(d, 'a fold holds its head and then one <div class="amb-disclose__body">, holding what opens: rows to tap, pills or words');
  if (find(d, is("amb-disclose--fold")).length) bad(d, "a fold inside a fold: one fold opens to its rows, and what needs a second level is a sheet or a place of its own");
  if (!d.parent.cls.includes("amb-stack")) bad(d, "a fold stands in a stack, as a section does; a row that opens in a group of settings is the plain <details class=\"amb-disclose\">");
}
for (const l of find(top, is("amb-disclose__line"))) if (!l.parent.cls.includes("amb-disclose__head") || !l.parent.parent.cls.includes("amb-disclose--fold")) bad(l, "a line outside a fold's head: .amb-disclose__line is the one line of words in a fold's <summary class=\"amb-disclose__head\">, " + FOLDLINE);

/* ---- places: what stands where a map, a key, a path, a Wi-Fi card and a drawn code belong ---- */
for (const m of find(top, is("amb-map"))) if (m.parent.tag !== "figure" || !m.parent.cls.includes("amb-chart")) bad(m, 'a map stands in a figure of its own: <figure class="amb-chart">, then its title, the map, its key and its basis');
for (const k of find(top, is("amb-list--keyed"))) if (!els(k.parent).some((x) => x.cls.includes("amb-map") || x.cls.includes("amb-diagram"))) bad(k, 'a key with no map beside it: <ol class="amb-list amb-list--keyed"> stands in the map\'s own figure, straight after <div class="amb-map">');
for (const k of find(top, is("amb-key"))) if (!within(k, "amb-list--keyed")) { bad(k, "a key's mark outside a map's key: .amb-key opens a row of <ol class=\"amb-list amb-list--keyed\">"); break; }
const HM = (t) => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t); return m ? +m[1] * 60 + +m[2] : NaN; };
const LEG = /^((?:(\d{1,2}) h )?(\d{1,2}) min|(\d{1,2}) h) [^,]+, (.+)$/;
for (const list of find(top, is("amb-steps--path"))) {
  const its = els(list), times = its.map((st) => find(st, is("amb-step__date"))[0]), took = [];
  if (its.length < 2) bad(list, "a path of one stop: a path runs from where it starts to where it ends, two stops at least");
  its.forEach((st, i) => {
    const legs = find(st, is("amb-step__leg")), last = i === its.length - 1, m = legs[0] && LEG.exec(said(legs[0]));
    if (legs.length !== (last ? 0 : 1)) return bad(st, last ? "a leg after the last stop: the leg says how to reach the next stop, and the last has none" : `stop ${i + 1} has no leg to the next: it ends with <span class="amb-step__leg">8 min walk, 650 m</span>, how long, how and how far`);
    if (legs[0] && (!m || !FAR.test(m[5]))) return bad(legs[0], `a leg reads "${said(legs[0])}": how long and how, a comma, how far: 8 min walk, 650 m; 33 min by train, 57 km; 1 h 10 min by bus, 64 km`);
    took.push(m ? (+(m[2] || m[4] || 0)) * 60 + +(m[3] || 0) : 0);
  });
  if (times.some(Boolean)) {
    if (!times.every(Boolean)) bad(list, 'a path with a time at some stops and not others: every stop opens with the time it is reached, <time class="amb-step__date">14:05</time>, or none does');
    else if (times.some((t) => isNaN(HM(said(t))))) bad(times.find((t) => isNaN(HM(said(t)))), `a stop's time reads "${said(times.find((t) => isNaN(HM(said(t)))))}": the 24-hour clock, two digits each side, 08:15`);
    else for (let i = 1; i < times.length; i++) if (HM(said(times[i])) < HM(said(times[i - 1])) + (took[i - 1] || 0)) { bad(its[i], `stop ${i + 1} is reached at ${said(times[i])}, sooner than its leg allows: stop ${i} is left at ${said(times[i - 1])} and the leg takes ${took[i - 1]} min. Put the times right, or the leg`); break; }
  }
}
for (const l of find(top, is("amb-step__leg"))) if (!within(l, "amb-steps--path")) { bad(l, 'a leg outside a path of stops: a list with legs is <ol class="amb-steps amb-steps--path">'); break; }

/* ---- a system explained (0.7.31): a flow across places, an architecture map, and a key named, never given ---- */
const KEYNAME = /^[A-Z][A-Z0-9_]{1,31}$/;
for (const k of find(top, (n) => n.cls.includes("amb-step__key") || n.cls.includes("amb-row__key"))) {
  const c = k.cls.includes("amb-step__key") ? "amb-step__key" : "amb-row__key", fig = within(k, "amb-chart");
  if (k.tag !== "code" || !KEYNAME.test(said(k))) bad(k, `a key reads "${said(k)}": a key is named, never given: <code class="${c}">DEPLOY_TOKEN</code>, a capital, then capitals, digits and _, 32 at most. The name, never the value: a page is read by people the value must not reach`);
  if (c === "amb-step__key" && !within(k, "amb-step__hand")) bad(k, 'a key outside a hand-off: <code class="amb-step__key"> stands in a flow\'s <span class="amb-step__hand">');
  if (c === "amb-row__key" && !(within(k, "amb-list--keyed") && fig && find(fig, is("amb-diagram")).length) && !["th", "td"].includes(k.parent.tag)) bad(k, 'a key\'s name outside a diagram\'s key or a table: <code class="amb-row__key"> ends a road\'s row in a diagram\'s key, or stands alone in a table\'s cell');
}
/* the time a flow's stop is reached after the first: seconds under a minute, minutes under an hour, then hours */
const AFTER = /^(?:(0) s|\+([1-9]\d?) s|\+([1-9]\d?(?:\.[1-9])?) min|\+([1-9]\d*(?:\.[1-9])?) h)$/;
const after = (t) => { const m = AFTER.exec(t); if (!m) return NaN; if (m[1]) return 0; if (m[2]) return +m[2] < 60 ? +m[2] : NaN; if (m[3]) return +m[3] < 60 ? m[3] * 60 : NaN; return m[4] * 3600; };
const FLOWCLS = ["amb-step__head", "amb-step__place", "amb-step__time", "amb-step__hand"];
for (const n of find(top, (x) => x.cls.some((c) => FLOWCLS.includes(c)) || x.cls.includes("is-slow"))) if (!within(n, "amb-steps--flow") || (n.cls.includes("is-slow") && !n.cls.includes("amb-step"))) { bad(n, `${open(n)} outside a flow: a place, a time after the first, a hand-off and a slow stop are parts of <ol class="amb-steps amb-steps--flow">`); break; }
for (const list of find(top, is("amb-steps--flow"))) {
  if (list.cls.includes("amb-steps--path") || list.cls.includes("amb-steps--dated")) { bad(list, 'a flow is <ol class="amb-steps amb-steps--flow"> and nothing else: a path is a way travelled and a timeline is dated'); continue; }
  const its = els(list).filter(is("amb-step")), at = [];
  if (its.length < 2) bad(list, "a flow of one stop: a flow runs from where a thing starts to where it ends, two stops at least");
  let broke = false;
  its.forEach((st, i) => {
    if (broke) return;
    const kids = els(st), head = kids[0], hands = kids.filter(is("amb-step__hand")), last = i === its.length - 1, hk = head && head.cls.includes("amb-step__head") ? els(head) : null;
    const no = (what) => { broke = true; bad(st, what); };
    if (st.cls.includes("is-done") || st.cls.includes("is-now")) return no("a flow's stop is is-done or is-now: a flow says how a system works, not how far a plan has come. A plan with a stage in hand is plain Steps");
    if (find(st, (n) => n.cls.includes("amb-step__date") || n.cls.includes("amb-step__leg")).length) return no('a date or a leg in a flow: its stop opens with <span class="amb-step__head">, the place and the time it is reached after the first (+50 s), and ends with a hand-off, not a leg');
    if (!hk || !hk.length || hk.length > 2 || !hk[0].cls.includes("amb-step__place") || (hk[1] && !hk[1].cls.includes("amb-step__time"))) return no('a flow\'s stop opens with its head: <span class="amb-step__head"><span class="amb-step__place">Laptop</span><span class="amb-step__time">+50 s</span></span>, the place first, then the time it is reached, or no time');
    const place = said(hk[0]);
    if (!place || place.split(" ").length > 3 || place.length > 20) return no(`a place reads "${place}": where it happens, three words and 20 letters at most (Laptop, Build service, Customer). What happens there is the title`);
    at.push(hk[1] ? said(hk[1]) : null);
    const chips = kids.filter(is("amb-chip"));
    if (chips.some((c) => said(c) !== "Slow" || !c.cls.includes("amb-chip--warn")) || chips.length > 1) return no('a flow\'s one state word is Slow, on the stop where the time goes: <span class="amb-chip amb-chip--warn">Slow</span>');
    if (!!chips.length !== st.cls.includes("is-slow")) return no(st.cls.includes("is-slow") ? 'a slow stop that does not say so: is-slow rings the stop in the warn, and the stop says it in a word too, <span class="amb-chip amb-chip--warn">Slow</span> after its text' : 'Slow on a stop that is not is-slow: <li class="amb-step is-slow">, so its ring says it as well');
    if (hands.length !== (last ? 0 : 1)) return no(last ? "a hand-off after the last stop: a hand-off is the road to the next stop, and the last has none" : `stop ${i + 1} has no hand-off to the next: it ends with <span class="amb-step__hand">The code, by git push, key <code class="amb-step__key">PUSH_KEY</code></span>: what travels, by what road, and the key that opens it if one does`);
    const h = hands[0];
    if (!h) return;
    if (h !== kids[kids.length - 1]) return no("the hand-off is the stop's last part, after its words and any Slow: it is the road to the next stop, drawn on the line between them");
    if (said(h).length > 72) return no(`a hand-off of ${said(h).length} letters: 72 at most, one line on a laptop. What travels, by what road, the key: The code, by git push, key PUSH_KEY. The rest goes in the next stop's text`);
    if (find(h, is("amb-step__key")).length > 1) return no("two keys on one hand-off: a road is opened by one key. Two keys are two hand-offs, so two stops");
  });
  if (broke) continue;
  const slow = its.map((s, i) => [s, i]).filter(([s]) => s.cls.includes("is-slow"));
  if (slow.length > 1) { bad(slow[1][0], "two slow stops: Slow marks the one stop where the time goes. Say the second in its text"); continue; }
  if (at.some((t) => t !== null)) {
    if (at.some((x) => x === null)) { bad(list, 'a flow with a time at some stops and not others: every stop gives the time it is reached after the first, <span class="amb-step__time">+50 s</span>, or none does'); continue; }
    const t = at.map(after), odd = t.findIndex(isNaN);
    if (odd >= 0) { bad(its[odd], `a time reads "${at[odd]}": the time the stop is reached after the first, which is 0 s; then +N s under a minute (+50 s), +N min or +N.N min under an hour (+4.3 min), +N h or +N.N h after (+2 h). Never a .0`); continue; }
    if (t[0] !== 0) { bad(its[0], `the first stop's time reads "${at[0]}": the first stop is where the clock starts, 0 s`); continue; }
    const back = t.findIndex((v, i) => i && v < t[i - 1]);
    if (back > 0) { bad(its[back], `stop ${back + 1} is reached at ${at[back]}, before stop ${back} at ${at[back - 1]}: a flow's times only go on`); continue; }
    const gap = t.map((v, i) => (i ? v - t[i - 1] : -1)), most = Math.max(...gap);
    if (slow.length && gap[slow[0][1]] < most) bad(slow[0][0], `the slow stop is stop ${slow[0][1] + 1}, ${slow[0][1] ? "reached " + Math.round(gap[slow[0][1]]) + " s after the one before" : "the first"}, and stop ${gap.indexOf(most) + 1} waits ${Math.round(most)} s: Slow marks the stop where the time goes, the largest wait from the stop before it`);
  } else if (slow.length) bad(slow[0][0], 'a slow stop in a flow with no times: Slow is read against the times, so every stop gives the time it is reached, <span class="amb-step__time">+4.3 min</span>');
}

for (const d of find(top, is("amb-diagram"))) if (d.parent.tag !== "figure" || !d.parent.cls.includes("amb-chart")) bad(d, 'a diagram stands in a figure of its own: <figure class="amb-chart">, then its title, the diagram, its key, the boxes in words and its basis');
for (const k of find(top, is("amb-key--locked"))) { const fig = within(k, "amb-chart"); if (!fig || !find(fig, is("amb-diagram")).length) { bad(k, "amb-key--locked outside a diagram's key: it numbers a road a key opens"); break; } }
for (const w of find(top, is("amb-wifi"))) {
  const [plate, ...codes] = els(w), rows = plate ? els(plate).filter(is("amb-plate__row")) : [];
  if (!plate || !plate.cls.includes("amb-plate") || codes.length > 2 || codes.some((c) => c.tag !== "figure" || !c.cls.includes("amb-codeframe"))) { bad(w, 'a Wi-Fi card holds, in this order: one <div class="amb-plate"> of the network\'s names and its password, then one <figure class="amb-codeframe"> for each band, two at most'); continue; }
  if (rows.length < 2) bad(plate, "a Wi-Fi card with one value: its plate holds the network's name and its password, a row each");
  for (const r of rows) {
    const v = words(r, "amb-plate__value"), copy = attr(r, "data-amb-copy");
    if (find(r, is("amb-plate__value--words")).length) { bad(r, `a Wi-Fi value set as words: a name or a password is typed letter for letter, so it stays in the mono face, where 0 and O and l and 1 differ. Take amb-plate__value--words off`); break; }
    if (copy && copy !== v) { bad(r, `a Wi-Fi value reads "${v}" and copies "${copy}": a name or a password is copied whole and exactly as shown, so data-amb-copy holds the same characters, or is left empty to copy the value itself`); break; }
  }
  for (const c of codes) if (!find(c, is("amb-codeframe__code")).length) bad(c, 'a Wi-Fi card\'s code is drawn by the page: <svg class="amb-codeframe__code" viewBox="0 0 33 33" role="img" aria-label="Code to join the network"><path d="..."/></svg> in the frame\'s field. Leave the code out until a tool has made it and it has been decoded');
}
for (const c of find(top, is("amb-codeframe__code"))) {
  const vb = box(c), fig = within(c, "amb-codeframe");
  if (c.tag !== "svg" || !c.parent.cls.includes("amb-codeframe__field") || vb.length !== 4 || vb[0] !== -4 || vb[1] !== -4 || vb[2] !== vb[3] || !Number.isInteger(vb[2]) || vb[2] < 29 || vb[2] > 185) { bad(c, `a code the page draws is <svg class="amb-codeframe__code" viewBox="-4 -4 41 41" role="img" aria-label="...">, straight in <div class="amb-codeframe__field">: square, one unit a module, and four modules of quiet zone round the code, as a reader needs (a code of 33 modules is -4 -4 41 41). Its viewBox here is "${attr(c, "viewBox") || ""}"`); continue; }
  if (attr(c, "role") !== "img" || !attr(c, "aria-label")) bad(c, 'a code with no name: role="img" and an aria-label that says what it does, aria-label="Code to join SampleSuites-1207-5G"');
  if (find(c, (n) => !["path", "rect"].includes(n.tag)).length || !els(c).length) bad(c, "a code holds its modules and nothing else: one <path d=\"...\"/> or its <rect>s, with no text, no colour and nothing laid over it");
  if (!fig || !find(fig, is("amb-codeframe__caption")).some((x) => said(x))) bad(c, 'a code with no caption: under its field, <figcaption class="amb-codeframe__caption">Scan to join, 5 GHz</figcaption>');
}

/* ---- Salt (0.7): a kind on a mark, panes that scroll apart, a record's foot ---- */
const KIND = /^amb-kind-[1-6]$/;
/* a year's key is the legend straight after it */
const ofYear = (leg) => { const sib = leg ? els(leg.parent) : [], y = sib[sib.indexOf(leg) - 1]; return !!y && y.cls.includes("amb-year"); };
for (const n of find(top, (x) => x.cls.some((c) => KIND.test(c)))) {
  const kinds = n.cls.filter((c) => KIND.test(c)), k = kinds[0], chip = n.cls.includes("amb-chip"), thumb = n.cls.includes("amb-thumb");
  /* 0.7.93: a stretch of nights, the swatch of the key under its year (both read with the year, below), and a name on an agenda (read with it, above) */
  const night = n.tag === "rect" && n.parent.cls.includes("amb-year__nights") && !n.cls.includes("amb-year__track"), swatch = n.cls.includes("amb-legend__key") && ofYear(within(n, "amb-legend"));
  if (!chip && !thumb && !night && !swatch && !n.cls.includes("amb-agenda__chip")) { bad(n, `${k} on ${open(n)}: a kind is a mark's colour, never text's. It goes on a chip, where it colours the dot and the words stay in the ink, <span class="amb-chip ${k}"><span class="amb-chip__dot"></span>Oil</span>, or on a ringed thumb, <span class="amb-thumb amb-thumb--ring ${k}" aria-hidden="true">OI</span>; and on a name of an agenda that opens with its dot, a stretch of a year's nights, and the swatch of the key straight under that year. Nowhere else, a chart and its legend among them`); continue; }
  if (kinds.length > 1) { bad(n, `two kinds on one mark (${kinds.join(", ")}): a thing is of one kind, the one its place in the app's own list gives it`); continue; }
  const tone = chip && n.cls.find((c) => /^amb-chip--(glass|pos|neg|warn)$/.test(c));
  if (tone) bad(n, `${k} on a chip that is also ${tone}: a kind's chip is a plain chip. Its dot stands on the chip's own well and its words stay in the ink. A glass chip stands on the mesh, where only the ink reads, and a state is a chip of its own beside it`);
  else if (chip && (!els(n)[0] || !els(n)[0].cls.includes("amb-chip__dot"))) bad(n, `a kind on a chip with no dot: the kind colours the dot, so the chip opens with it, <span class="amb-chip ${k}"><span class="amb-chip__dot"></span>${said(n) || "Oil"}</span>`);
  if (thumb && !n.cls.includes("amb-thumb--ring")) bad(n, `a kind on a thumb with no ring: the kind colours the ring, so the thumb is <span class="amb-thumb amb-thumb--ring ${k}" aria-hidden="true">, round what it holds`);
}
for (const n of find(top, is("amb-thumb--ring"))) {
  if (!n.cls.includes("amb-thumb")) bad(n, 'amb-thumb--ring on its own: the ring is a thumb\'s, <span class="amb-thumb amb-thumb--ring amb-kind-2" aria-hidden="true">');
  else if (n.cls.includes("amb-thumb--bare")) bad(n, "a thumb that is bare and ringed: a bare thumb has no edge and no ground, and a ringed one sets what it holds on the surface inside its ring. It is one or the other");
  /* a payment code is framed by the system and nothing else: a ring's 2px edge would eat into its frame */
  else if (find(n, (x) => x.cls.some((c) => /^amb-codeframe/.test(c)) || (["canvas", "img", "svg"].includes(x.tag) && /\bcode\b/i.test(attr(x, "aria-label") || attr(x, "alt") || ""))).length)
    bad(n, 'a ringed thumb holding a code: its 2px ring would eat into the code\'s frame, and a payment code is drawn by the app in <figure class="amb-codeframe">, its <div class="amb-codeframe__field"> and nothing over or round it. Take the ring (and the kind) off the thumb, or show the code in its frame');
}

/* 0.7.76: a tab bar holds five tabs, six in a working shell (the owner's answer of 24 Dec 2026 for Salt Desk: "Six tabs stay") */
for (const b of find(top, is("amb-tabbar"))) {
  const n = els(b).filter(is("amb-tab")).length, sh = within(b, "amb-shell"), most = sh && sh.cls.includes("amb-shell--work") ? 6 : 5;
  if (n > most) bad(b, `a tab bar of ${n} tabs: two to five, six at most in a working shell (amb-shell--work). Put the places used least behind a row of another place`);
}
/* ---- 0.7.2, the Salt apps' move: a tab's count, a thumb that holds the app's own mark, a rating, a stepper
   that walks a list. The week is read with the charts (weekOf, above) ---- */
for (const c of find(top, is("amb-tab__count"))) {
  const tab = c.parent, word = tab && els(tab).find((x) => x.tag === "span" && !x.cls.length), n = said(c);
  if (!tab.cls.includes("amb-tab")) { bad(c, 'a count outside a tab: <span class="amb-tab__count" aria-hidden="true">3</span> is the last child of its <button class="amb-tab">'); continue; }
  if (!/^([1-9]\d?|99\+)$/.test(n)) bad(c, `a tab's count reads "${n}": a whole number from 1 to 99, then 99+. At nought there is no count: leave the span out`);
  if (attr(c, "aria-hidden") !== "true") bad(c, 'a tab\'s count is for the eye: <span class="amb-tab__count" aria-hidden="true">, and the tab says it in its name');
  const label = attr(tab, "aria-label") || "", lead = (word ? said(word) : "") + ", " + n.replace("+", "") ;
  if (!label.startsWith(lead)) bad(tab, `a tab with a count carries its whole name, its own word first: aria-label="${lead}${n.endsWith("+") ? " or more" : ""} waiting" (it reads "${label}")`);
}
/* 0.7.3: a call in the app bar, and the page width */
for (const bar of find(top, is("amb-appbar"))) {
  const calls = find(bar, is("amb-pill--bar"));
  if (calls.length > 1) bad(calls[1], "one call in the app bar at most: a second thing to do goes on the screen, as a notice or a row");
  if (calls.length && find(bar, is("amb-chip--glass")).length) bad(calls[0], "a call and a glass chip in one app bar: together they overflow a narrow phone. Put the chip's words on the screen, under the hero");
}
for (const p of find(top, is("amb-pill--bar"))) {
  let up = p.parent; while (up && !up.cls.includes("amb-appbar")) up = up.parent;
  if (!up) { bad(p, 'a call stands in the app bar, beside its circle: <div class="amb-appbar__group"><button type="button" class="amb-pill amb-pill--bar">Turn on</button><button type="button" class="amb-circle" aria-label="Notifications">...</button></div>. Elsewhere it is a pill'); continue; }
  if (!["button", "a"].includes(p.tag)) bad(p, 'a call acts: <button type="button" class="amb-pill amb-pill--bar">, or an <a> when it goes somewhere');
  if (p.cls.some((c) => /^amb-pill--(accent|quiet|sm|block)$/.test(c))) bad(p, "a call in the app bar is quiet glass: amb-pill amb-pill--bar and nothing more. The solid or accent pill is the screen's one main action");
  if (find(p, (x) => x.tag === "svg").length) bad(p, "a call is words: the circle beside it holds the glyph");
  const words = said(p).trim(), label = attr(p, "aria-label");
  if (!words || words.split(/\s+/).length > 2 || words.length > 14) bad(p, `a call says what it does in a word or two, 14 letters at most (it reads "${words}"): Turn on, Update, Sign in. Its aria-label may say the rest: aria-label="Turn on notifications"`);
  if (label && !label.toLowerCase().startsWith(words.toLowerCase())) bad(p, `a call's name starts with the words it shows, so a voice can say them: aria-label="${words} ..." (it reads "${label}")`);
  const sib = els(p.parent), next = sib[sib.indexOf(p) + 1];
  if (!next || !next.cls.includes("amb-circle")) bad(p, "a call stands beside the circle it belongs to, in the same group: the call, then its circle");
}
for (const s of find(top, is("amb-shell--page"))) if (!s.cls.includes("amb-shell")) bad(s, 'amb-shell--page goes on the shell: <div class="amb-shell amb-shell--rail amb-shell--page">');
/* a mark's shape and the letter inside it, as a mark thumb draws them and an element thumb (0.7.63) draws its family's: false where the shape is
   no shape, so the thumb's other checks stop there */
const markShape = (t, shape, size, need) => {
  if (!shape || shape.tag !== "svg" || !shape.cls.includes("amb-thumb__shape") || !attr(shape, "viewBox") || !find(shape, (x) => ["path", "circle", "rect", "polygon", "ellipse"].includes(x.tag)).length) { bad(t, need); return false; }
  if (shape.cls.some((c) => c.startsWith("amb-thumb__shape--"))) bad(shape, "a mark's shape is drawn in the ink: <svg class=\"amb-thumb__shape\"> and nothing more. The ring carries the kind's hue");
  return true;
};
const markLetter = (shape, size, letter, texts) => {
  const w = said(letter), want = "amb-thumb__letter" + (w.length > 1 ? "--" + w.length : "");
  if (texts.length > 1 || !letter.cls.includes("amb-thumb__letter")) { bad(shape, "a mark's shape holds one letter: <text class=\"amb-thumb__letter\" x=\"12\" y=\"12\">G</text>"); return; }
  if (!/^[A-Za-z0-9]{1,3}$/.test(w)) { bad(letter, `a mark's letter reads "${w}": one to three letters or figures, no space`); return; }
  const lx = attr(letter, "x") || "";
  if (attr(shape, "viewBox") !== "0 0 24 24" || !/^\d+(\.\d+)?$/.test(lx) || +lx < 11 || +lx > 13 || !/^\d+(\.\d+)?$/.test(attr(letter, "y") || "")) bad(letter, `a mark's letter stands on the shape's 24 grid (it reads x="${lx}"): viewBox="0 0 24 24" on the svg, and on the text an x from 11 to 13, 12 the middle (a shape that lies on the diagonal may move its letter off the middle, by no more than 1), and a y (12 is the middle; a shape heavy at its foot takes more)`);
  if (["fill", "font-size", "style", "font-weight"].some((a) => attr(letter, a) != null)) bad(letter, "a mark's letter is drawn by its class: no fill, font-size or font-weight on it. It is cut out in the thumb's ground");
  if (w.length > 1 ? !letter.cls.includes(want) : letter.cls.some((c) => c.startsWith("amb-thumb__letter--"))) bad(letter, `a mark's letter of ${w.length} is sized by its class: class="amb-thumb__letter${w.length > 1 ? " " + want : ""}"`);
  if (w.length === 3 ? attr(letter, "textLength") !== "13.5" || attr(letter, "lengthAdjust") !== "spacingAndGlyphs" : attr(letter, "textLength") != null) bad(letter, 'three letters in a mark are held to the shape whatever the face: textLength="13.5" lengthAdjust="spacingAndGlyphs" on the text, and on three letters only');
  if (size === 36) bad(letter, "a letter in a 36px mark thumb: it would be drawn under 12px. Take the <text> out, so the shape stands alone, or use the 44px thumb");
  else if (size === 44 && w.length > 2) bad(letter, `three letters in a 44px mark thumb ("${w}"): they would be drawn under 12px. Use one or two, take the <text> out, or use the 56px thumb`);
};
for (const t of find(top, is("amb-thumb--mark"))) {
  const k = els(t), shape = k[0], size = t.cls.includes("amb-thumb--sm") ? 36 : t.cls.includes("amb-thumb--md") ? 44 : t.cls.includes("amb-thumb--lg") ? 72 : 56;
  if (!t.cls.includes("amb-thumb") || !t.cls.includes("amb-thumb--ring") || attr(t, "aria-hidden") !== "true") bad(t, 'a mark thumb is a ringed thumb: <span class="amb-thumb amb-thumb--ring amb-thumb--mark amb-kind-2" aria-hidden="true">, its name standing beside it in ink');
  if (!markShape(t, shape, size, 'a mark thumb opens with the app\'s own shape: <svg class="amb-thumb__shape" viewBox="0 0 24 24"><path d="..."/></svg>, filled by its class')) continue;
  if (k.length > 1) { bad(t, "a mark thumb holds its shape and nothing else: the letter goes inside the shape, as the svg's last child, <text class=\"amb-thumb__letter\" x=\"12\" y=\"12\">G</text>. The word under the shape (amb-thumb__word) is retired"); continue; }
  const texts = find(shape, (x) => x.tag === "text");
  if (texts[0]) markLetter(shape, size, texts[0], texts);
}
/* 0.7.59: an element thumb, a kind of one family (the owner's word of 19 Dec 2026); since 0.7.63 (his word of 20 Dec 2026, "the v in pill, with tiny
   superscript and subscript") the family's own mark, its shape and letter as a mark's, with the kind's word at the top left and its figure at the
   bottom right */
const ELEMENT = '<span class="amb-thumb amb-thumb--ring amb-thumb--element amb-kind-2" aria-hidden="true"><span class="amb-thumb__corner">Bulk</span><svg class="amb-thumb__shape" viewBox="0 0 24 24"><path d="M12.74 19.74 L19.74 12.74 A6 6 0 0 0 11.26 4.26 L4.26 11.26 A6 6 0 0 0 12.74 19.74 Z"/><text class="amb-thumb__letter" x="12.5" y="12.5">G</text></svg><span class="amb-thumb__foot">25</span></span>';
/* a word's width, in thousandths of its size, from a bold face's advances (Arial Bold's): measured in Chromium at 9px and 12px (20 Dec 2026), a word of
   2,750 or less (White 2,722, Bulk 2,167) stands a pixel or more clear of a capsule and of the darkest ring wherever the thumb falls between pixels; past it
   (Sweet 2,890, Brown 3,111) its last letters meet the capsule's side */
const ADVANCE = Object.assign({}, ...["a556 b611 c556 d611 e556 f333 g611 h611 i278 j278 k556 l278 m889 n611 o611 p611 q611 r389 s556 t333 u611 v556 w778 x556 y556 z500",
  "A722 B722 C722 D722 E667 F611 G778 H722 I278 J556 K722 L611 M833 N722 O778 P667 Q778 R722 S667 T611 U722 V667 W944 X667 Y667 Z611"].join(" ").split(" ").map((x) => ({ [x[0]]: +x.slice(1) })));
const wordWidth = (w) => [...w].reduce((s, c) => s + (ADVANCE[c] || 556), 0);
for (const t of find(top, is("amb-thumb--element"))) {
  const k = els(t), size = t.cls.includes("amb-thumb--lg") ? 72 : 56;
  if (!t.cls.includes("amb-thumb") || !t.cls.includes("amb-thumb--ring") || attr(t, "aria-hidden") !== "true" || t.tag !== "span") { bad(t, "an element thumb is a ringed thumb, hidden from a reader, who is told its name beside it: " + ELEMENT); continue; }
  if (t.cls.includes("amb-thumb--mark") || t.cls.includes("amb-thumb--round") || t.cls.includes("amb-thumb--bare")) { bad(t, "an element thumb is its family's mark with a word and a figure, written amb-thumb--element alone, not with amb-thumb--mark, nor a round or a bare thumb: " + ELEMENT); continue; }
  if (t.cls.includes("amb-thumb--sm") || t.cls.includes("amb-thumb--md")) { bad(t, "an element thumb under 56px: its word and figure would not stand clear of its shape. Use the default thumb (56px) or amb-thumb--lg (72px)"); continue; }
  if (!t.cls.some((c) => /^amb-kind-[1-6]$/.test(c))) bad(t, "an element thumb carries its family's kind on the ring: amb-kind-1 to amb-kind-6");
  if (k.some((x) => x.cls.includes("amb-thumb__symbol"))) { bad(t, "an element's letter is drawn inside its family's shape, as a mark's (amb-thumb__symbol is retired since 0.7.63): " + ELEMENT); continue; }
  const want = ["amb-thumb__corner", "amb-thumb__shape", "amb-thumb__foot"], got = k.map((x) => want.find((w) => x.cls.includes(w)) || x.tag);
  if (!(got.length === 2 || got.length === 3) || got.some((g, i) => g !== want[i]) || [k[0], k[2]].some((x) => x && (x.tag !== "span" || els(x).length)) || loose(t)) { bad(t, `an element thumb holds its word, its family's shape and its figure, in that order, the word and the figure each a span of words alone (it holds ${got.join(", ") || "nothing"}): ` + ELEMENT + ". A thing with no figure leaves the third out"); continue; }
  if (!markShape(t, k[1], size, "an element's shape is its family's mark: " + ELEMENT)) continue;
  const texts = find(k[1], (x) => x.tag === "text");
  if (!texts[0]) bad(k[1], "an element's shape holds its family's letter, as a mark's: <text class=\"amb-thumb__letter\" x=\"12.5\" y=\"12.5\">G</text>");
  else if (said(texts[0]).length > 2) bad(texts[0], `an element's letter reads "${said(texts[0])}": one or two letters or figures, the family's own`);
  else markLetter(k[1], size, texts[0], texts);
  const w = said(k[0]), n = k[2] ? said(k[2]) : "";
  if (!/^[A-Za-z0-9]{1,5}$/.test(w)) bad(k[0], `an element's word reads "${w}": one word of five letters or figures at most, so it stays clear of the shape`);
  else if (wordWidth(w) > 2750) bad(k[0], `an element's word "${w}" is too wide for its corner (${wordWidth(w).toLocaleString("en-GB")} thousandths of its size, past 2,750): its last letters would meet the shape. Take a narrower word, as Bulk or Fine`);
  if (k[2] && !/^[0-9][0-9.,]{0,3}$/.test(n)) bad(k[2], `an element's figure reads "${n}": a number of four characters at most, so it stays clear of the shape`);
  if ([k[0], k[2]].some((x) => x && (attr(x, "style") != null || x.cls.length !== 1))) bad(t, "an element's word and figure are drawn by their classes alone: no style and no other class on them");
}
for (const x of find(top, (n) => ["amb-thumb__corner", "amb-thumb__symbol", "amb-thumb__foot"].some((c) => n.cls.includes(c)))) {
  if (!x.parent || !x.parent.cls || !x.parent.cls.includes("amb-thumb--element")) bad(x, "an element's word and figure stand only in an element thumb: " + ELEMENT);
}
for (const r of find(top, is("amb-rating"))) {
  const shown = r.cls.includes("amb-rating--shown"), k = els(r);
  if (!shown) {
    const stars = k[1], marks = stars ? els(stars) : [], radios = marks.map((l) => els(l).find((x) => x.tag === "input"));
    if (r.tag !== "fieldset" || !k[0] || k[0].tag !== "legend" || !said(k[0]) || !stars || !stars.cls.includes("amb-rating__stars")) { bad(r, 'a rating to choose is <fieldset class="amb-rating"> opening with <legend class="amb-field__label">How was order 0418?</legend>, then <span class="amb-rating__stars"> holding its five stars'); continue; }
    const ok = marks.length === 5 && marks.every((l, i) => l.tag === "label" && l.cls.includes("amb-rating__star") && radios[i] && attr(radios[i], "type") === "radio" && radios[i].cls.includes("amb-rating__input") && attr(radios[i], "value") === String(i + 1) && attr(radios[i], "name") === attr(radios[0], "name")
      && find(l, (x) => x.tag === "use" && attr(x, "href") === "#amb-star").length && words(l, "amb-vh") === `${i + 1} ${i ? "stars" : "star"}`);
    if (!ok) bad(stars, 'a rating\'s five stars, in order, each <label class="amb-rating__star"><input class="amb-rating__input" type="radio" name="rate-0418" value="1"><svg class="amb-icon" aria-hidden="true"><use href="#amb-star"/></svg><span class="amb-vh">1 star</span></label>, the values 1 to 5 under one name, the words 1 star, 2 stars and so on');
  } else {
    const stars = k[0], marks = stars ? els(stars) : [], on = marks.filter(is("is-on")).length, m = k[1] ? /^([1-5]) of 5 stars$/.exec(spoken(k[1])) : null;
    if (!stars || !stars.cls.includes("amb-rating__stars") || attr(stars, "aria-hidden") !== "true" || marks.length !== 5 || marks.some((s) => s.tag !== "svg" || !find(s, (x) => x.tag === "use" && attr(x, "href") === "#amb-star").length) || !m || !k[1].cls.includes("amb-rating__said")) { bad(r, 'a rating shown is <p class="amb-rating amb-rating--shown"><span class="amb-rating__stars" aria-hidden="true"> five star icons, the first ones class="amb-icon is-on" </span><span class="amb-rating__said">4 of 5<span class="amb-vh"> stars</span></span></p>, the noun for a reader since the stars are hidden'); continue; }
    if (on !== +m[1] || marks.some((s, i) => s.cls.includes("is-on") !== i < on)) bad(stars, `a rating that says ${m[1]} of 5 and fills ${on} stars${on === +m[1] ? " not from the first" : ""}: the first ${m[1]} carry is-on and the rest none`);
  }
}
for (const f of find(top, (x) => x.tag === "input" && attr(x, "data-amb-values") !== undefined)) {
  const list = (attr(f, "data-amb-values") || "").trim().split(/[\s,]+/).map(num);
  if (!within(f, "amb-stepper")) bad(f, "data-amb-values outside a stepper: it is the list a stepper's two controls walk");
  if (list.length < 2 || list.some(isNaN) || list.some((v, i) => i && v <= list[i - 1])) { bad(f, `a stepper's values read "${attr(f, "data-amb-values")}": two or more figures, smallest first, each larger than the last, parted by spaces`); continue; }
  if (attr(f, "step") !== "any" || num(attr(f, "min") || "") !== list[0] || num(attr(f, "max") || "") !== list[list.length - 1]) bad(f, `a stepper that walks a list takes step="any", min="${list[0]}" and max="${list[list.length - 1]}", so the device takes any figure in between and the steps land on the list`);
  if (!list.some((v) => near(v, num(attr(f, "value") || "")))) bad(f, `a stepper that walks a list starts on one of its values: value="${attr(f, "value")}" is not in the list`);
}
/* what may stand above the panes, for both: a row of filters or a notice, bare or in a stack of their own */
const overPanes = (x) => ["amb-segment--wrap", "amb-notice"].some((c) => x.cls.includes(c)) || (x.cls.includes("amb-stack") && els(x).length > 0 && els(x).every((y) => ["amb-segment--wrap", "amb-notice"].some((c) => y.cls.includes(c))));
/* a split of panes stands at the end of a chain: the screen, or up to three places deep. At each step, what stands
   beside the chain is a hidden place, or any place where the chain itself is hidden there (another part is shown);
   a hero may lead; filters or a notice stand only straight before the split, in its own place */
const flagged = (x, a) => new RegExp("(^|\\s)" + a + "(?=\\s|=|$)").test(x.attrs.replace(/"[^"]*"|'[^']*'/g, '""'));
const kindOf = (x) => x.cls.includes("amb-head") ? "head" : x.cls.includes("amb-lead") ? "lead" : "";
const heroAbove = (x) => { for (let n = x; n.parent; n = n.parent) { const sb = els(n.parent); if (sb.slice(0, sb.indexOf(n)).some((y) => y.cls.includes("amb-hero"))) return true; if (n.parent.cls.includes("amb-screen")) break; } return false; };
const HEAD_FIX = 'a place opens hero, head, lead, then its first block (PlaceHead): <header class="amb-hero ...">, <div class="amb-head">, <p class="amb-lead">, each at most once and in that order, straight after the hero and before any filters or notice';
/* a lead inside a hero (0.7.41, from Haiku's work screen): the lead is the place's one sentence after its hero and head, never in the hero */
for (const n of find(top, is("amb-lead"))) for (let p = n.parent; p && p !== top; p = p.parent) if (p.cls.includes("amb-hero")) { bad(n, 'a lead inside the hero: a place\'s lead is its one sentence after the hero and its head, <p class="amb-lead">Three things wait on you today.</p> straight after the </header> (and after the <div class="amb-head"> where there is one). The hero holds its title, its line and its time'); break; }
/* a link on the mesh (0.7.53, the accent review): a hero, a cover, a section break and a slide's head stand on the mood's
   mesh or its flood, where only the ink is measured, and a link is written in the accent, which is not. A pill and a circle
   draw their own face there, so they may be links */
const MESHED = ["amb-hero", "amb-mesh", "amb-slide--cover", "amb-slide--break", "amb-slide__head"];
for (const n of find(top, (x) => x.cls.includes("amb-ref") || (x.tag === "a" && !x.cls.includes("amb-pill") && !x.cls.includes("amb-circle"))))
  for (let p = n.parent; p && p !== top; p = p.parent) if (MESHED.some((c) => p.cls.includes(c))) { bad(n, 'a link on the mesh: a hero, a cover, a section break and a slide\'s head stand on the mood\'s mesh, where only the ink is measured and a link\'s accent is not. Put the link in the page below the hero, or make it a pill, <a class="amb-pill" href="#terms">Read the terms</a>'); break; }
/* a chip in a state's colour on the mesh (0.7.80): the mesh holds the ink alone (rule 4), and warn there reads 4.29:1 in light Flare and 4.48 in light Dusk */
for (const c of find(top, (x) => x.cls.includes("amb-chip") && ["amb-chip--pos", "amb-chip--neg", "amb-chip--warn"].some((t) => x.cls.includes(t))))
  for (let p = c.parent; p && p !== top; p = p.parent) if (MESHED.some((k) => p.cls.includes(k))) { bad(c, `a chip in a state's colour on the mesh, where only the ink reads. Write it <span class="amb-chip amb-chip--glass">Late</span>, its word carrying the state, or stand it on the screen under the hero`); break; }
/* a lead inside a head (0.7.41, the review's L3): the head holds the place's parts and its status; the lead is its own sentence after it */
for (const n of find(top, is("amb-lead"))) for (let p = n.parent; p && p !== top; p = p.parent) if (p.cls.includes("amb-head")) { bad(n, 'a lead inside the head: the head holds the place\'s parts and its status, and the lead is its own sentence after it, <div class="amb-head">...</div> then <p class="amb-lead">Three things wait on you today.</p>'); break; }
/* a place's head (0.7.41, G18): between the hero and the split, in this order, each at most once: the head, then the lead, then what overPanes allows.
   Returns the refusal that names the fault, or "" */
const headFault = (before, part) => {
  for (let j = 0; j < before.length; j++) {
    const x = before[j], kind = kindOf(x);
    if (!kind) continue;
    const others = before.slice(0, j).filter((y) => !y.cls.includes("amb-hero") && !part(y)), seen = (k) => others.some((y) => kindOf(y) === k);
    if (kind === "head" && seen("head")) return "two place heads before a split of panes: " + HEAD_FIX;
    if (kind === "lead" && seen("lead")) return "two leads before a split of panes: " + HEAD_FIX;
    if (kind === "head" && seen("lead")) return "a lead before the head, above a split of panes: " + HEAD_FIX;
    if (others.some((y) => kindOf(y) === "" && !part(y))) return `a ${kind === "head" ? "head" : "lead"} after filters, a notice or other things: ` + HEAD_FIX;
    if (!heroAbove(x)) return `a ${kind === "head" ? "head" : "lead"} with no hero before it: ` + HEAD_FIX;
  }
  return "";
};
const panesChain = (sp) => {
  for (let node = sp, depth = 0; ; node = node.parent) {
    const par = node.parent, sib = els(par), i = sib.indexOf(node), before = sib.slice(0, i);
    const part = (x) => x.cls.includes("amb-place") && (flagged(x, "hidden") || flagged(node, "hidden"));
    if (!sib.slice(i + 1).every(part)) return false;
    const fault = headFault(before, part);
    if (fault) return fault;
    /* a place's own segment (a plain one, not filters), choosing which of its parts shows, stands before its child places: one, after a hero at most */
    const plain = (x) => x.cls.includes("amb-segment") && !x.cls.includes("amb-segment--wrap"), seg = (x) => plain(x) || (x.cls.includes("amb-stack") && els(x).length === 1 && plain(els(x)[0]));
    const own = (x, j) => node !== sp && par.cls.includes("amb-place") && seg(x) && before.filter(seg).length === 1 && before.slice(0, j).every((y) => y.cls.includes("amb-hero")) && before.slice(j + 1).every((y) => y.cls.includes("amb-place"));
    if (before.some((x, j) => !part(x) && !own(x, j) && !(node === sp && overPanes(x) && before.slice(j + 1).every(overPanes)) && !(x.cls.includes("amb-hero") && before.slice(0, j).every(part)) && !kindOf(x))) return false;
    if (par.cls.includes("amb-screen")) return true;
    if (!par.cls.includes("amb-place") || ++depth > 3) return false;
  }
};
for (const sp of find(top, is("amb-split--panes"))) {
  const k = els(sp);
  if (!sp.cls.includes("amb-split")) { bad(sp, 'amb-split--panes on its own: panes are a split\'s, <div class="amb-split amb-split--panes">'); continue; }
  if (k.length !== 2 || k.some((x) => !["div", "form"].includes(x.tag) || !x.cls.includes("amb-stack"))) bad(sp, 'a split of panes holds two <div class="amb-stack">, the queue first and the record that is open second (a record its foot submits is <form class="amb-stack">, and the pill in its foot is type="submit"): from 960px each scrolls on its own');
  if (sp.cls.includes("amb-place")) bad(sp, 'a split that is a place: a place draws no box, so the split would lose its two columns. Where the split is one part of a place, it stands among the hidden places as it is, carrying hidden itself when another part is shown');
  const chain = panesChain(sp);
  if (typeof chain === "string") bad(sp, chain);
  else if (!chain) bad(sp, 'a split of panes stands straight in the screen, or at the end of a chain of places three deep at most (<div class="amb-place">), after the hero and last, with only hidden places beside it at each step (any place, where the chain is the part hidden), the segment of a place (one, choosing which of its parts shows) only straight before its child places, and filters or a notice only straight before the split: from 960px the screen stops scrolling and the split fills what is left, so anything else in the screen would be cut off. Between the hero and the split may stand the place head and its lead (<div class="amb-head">, then <p class="amb-lead">, each once, straight after the hero), then a row of filters or a notice for both panes, in <div class="amb-stack">; everything else goes in one of the two stacks');
}
/* places (0.7.5, nested 0.7.8): an app's places in its one screen, a place's own parts places in it, three deep at
   most, one shown at each step */
for (const pl of find(top, is("amb-place"))) {
  let p = pl.parent, depth = 1;
  while (p && p.cls.includes("amb-place")) { p = p.parent; depth++; }
  if (!p || !p.cls.includes("amb-screen")) bad(pl, 'a place outside the screen: a place stands straight in <main class="amb-screen">, after its hero, or in a place, one <div class="amb-place"> a place and every one but the place shown hidden');
  else if (depth > 3) bad(pl, "a place four deep: a place may hold places, and they places, three deep at most");
}
/* among the parts of a shown place (its places, and a split standing among them), one is shown */
for (const pl of find(top, (n) => n.cls.includes("amb-place") && els(n).some((x) => x.cls.includes("amb-place") || x.cls.includes("amb-split--panes")))) {
  let up = pl, open = true;
  for (; up && !up.cls.includes("amb-screen"); up = up.parent) if (up.cls.includes("amb-place") && flagged(up, "hidden")) open = false;
  const parts = els(pl).filter((x) => x.cls.includes("amb-place") || x.cls.includes("amb-split--panes")), shown = parts.filter((x) => !flagged(x, "hidden"));
  if (shown.length > 1 || (open && shown.length === 0)) bad(pl, `${shown.length} parts of a place shown: one part is shown at a time and every other one carries hidden`);
}
for (const sc of find(top, is("amb-screen")).filter((s) => els(s).some(is("amb-place")))) {
  const k = els(sc), shown = k.filter((x) => x.cls.includes("amb-place") && !flagged(x, "hidden"));
  if (k.some((x, i) => !x.cls.includes("amb-place") && !(i === 0 && x.cls.includes("amb-hero")))) bad(sc, "a screen of places holds its hero and then only places: what belongs to one place goes inside it");
  if (shown.length !== 1) bad(sc, `${shown.length} places shown: one place is shown at a time and every other one carries hidden`);
}
/* a save bar (0.7.5): in the dock, over the tab bar, the screen's one main action */
for (const sb of find(top, is("amb-savebar"))) {
  const dock = sb.parent, shell = dock.parent, kids = els(dock), bar = kids.find(is("amb-tabbar")), screen = shell && els(shell).find(is("amb-screen"));
  if (!dock.cls.includes("amb-dock")) { bad(sb, 'a save bar outside the dock: <div class="amb-dock"><div class="amb-savebar">'); continue; }
  if (bar && kids[kids.indexOf(sb) + 1] !== bar) bad(sb, 'a save bar stands over the tab bar, straight before it: <div class="amb-dock"><div class="amb-savebar">...</div><nav class="amb-tabbar">');
  const shownBar = !flagged(sb, "hidden");
  if (shownBar && kids.some((x) => x.cls.includes("amb-mini") && !flagged(x, "hidden"))) bad(sb, "a save bar and a mini bar in one dock: the dock holds one thing over the tab bar. While there is something to save, the mini bar goes");
  if (!bar && shell.cls.includes("amb-shell--rail")) bad(sb, "a save bar that replaces the tab bar of a shell with a rail: from 960px the tab bar is the rail, so the save bar stands over it, and beside the rail");
  if (shownBar && screen && find(screen, is("amb-foot")).length) bad(sb, "a save bar and a foot on one screen: each is the screen's one main action. Saving is the main action while there is something to save, so the record's foot goes");
}
/* a dimmed option (0.7.5): aria-disabled, never pressed, counting nothing */
for (const o of find(top, (n) => n.cls.includes("amb-segment__opt") && (/\baria-disabled="true"/.test(n.attrs) || flagged(n, "disabled")))) {
  if (!/\baria-disabled="true"/.test(o.attrs)) { bad(o, 'a dimmed option is aria-disabled="true", never disabled: it stays where a reader and the keyboard find it, and pressing it does nothing'); continue; }
  if (attr(o, "aria-pressed") === "true") bad(o, "a dimmed option pressed: an option with nothing behind it is never the one shown");
  const c = find(o, is("amb-segment__count"))[0];
  if (c && said(c) !== "0") bad(o, `a dimmed option that counts ${said(c)}: an option is dimmed when it counts nothing, so its count reads 0`);
}
for (const f of find(top, is("amb-foot"))) {
  const stack = f.parent, kids = els(f), one = kids[0], feet = els(stack).filter(is("amb-foot"));
  if (!stack.cls.includes("amb-stack")) { bad(f, 'a foot outside a stack: <div class="amb-foot"> is the last child of the <div class="amb-stack"> that holds the record whose main action it is'); continue; }
  if (feet.length > 1 && feet[0] !== f) { bad(f, "a second foot in one stack: a record has one main action, and its other controls stay in its parts (a pill on a task, an action in its settings)"); continue; }
  if (els(stack)[els(stack).length - 1] !== f) bad(f, "a foot that is not the last thing in its stack: it pins the stack's main action at the stack's foot, so it comes after everything else the stack holds");
  if (find(f, is("amb-action--danger")).length) bad(f, 'what ends or removes a record is never its foot: it is a <button type="button" class="amb-action amb-action--danger"> and stands last in the record\'s settings, under everything that can be undone');
  else if (kids.length !== 1 || !(one.cls.includes("amb-compose") ? one.tag === "form" : ["button", "a"].includes(one.tag) && one.cls.includes("amb-pill") && one.cls.includes("amb-pill--block") && !one.cls.includes("amb-pill--quiet")))
    bad(f, 'a foot holds one thing: the record\'s main action as <button type="button" class="amb-pill amb-pill--block">Save the order</button> (in a record that is a <form class="amb-stack">, <button type="submit" class="amb-pill amb-pill--block">, so it submits the record), or one <form class="amb-compose">. A quiet pill is a second choice, never the main action');
}

/* ---- 0.7.2: a week of open hours. Its bars are read against its words: each day's spans in hours, and the
   hours a close past midnight carries to the head of the next day's bar. Called from the chart loop, so it
   uses only what is defined above that loop ---- */
function weekOf(f, kids, week, leg) {
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], R = (n) => Math.round(n * 1000) / 1000, key = (a) => a.map(([x, w]) => x + "+" + w).sort().join(" ");
  const hhmmOf = (h) => String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.round((h % 1) * 60)).padStart(2, "0");
  if (week.tag !== "ol") { bad(week, 'a week is <ol class="amb-week">, a <li> a day'); return; }
  const axis = kids[kids.indexOf(week) + 1];
  if (!axis || axis.tag !== "ol" || !axis.cls.includes("amb-week__axis") || els(axis).map((x) => said(x)).join(" ") !== "00 06 12 18 24") bad(week, 'a week with no hours under it: straight after the week comes <ol class="amb-week__axis" aria-hidden="true"><li>00</li><li>06</li><li>12</li><li>18</li><li>24</li></ol>');
  const rows = [];
  for (const li of els(week)) {
    const d = els(li);
    if (li.tag !== "li" || d.length !== 1 || !d[0].cls.includes("amb-week__day") || !["button", "div"].includes(d[0].tag)) { bad(li, 'each day of a week is <li> holding one <button type="button" class="amb-week__day"> (a tap opens that day) or one <div class="amb-week__day">'); return; }
    const day = d[0], k = els(day), name = k[0], svg = k[1], words = k[2];
    if (k.length !== 3 || !name.cls.includes("amb-week__name") || !said(name) || svg.tag !== "svg" || !svg.cls.includes("amb-week__bar") || !words.cls.includes("amb-week__said")) { bad(day, 'a day of a week holds three things, in this order: <span class="amb-week__name">Mon</span>, <svg class="amb-week__bar" viewBox="0 0 24 1" preserveAspectRatio="none" aria-hidden="true"> and <span class="amb-week__said">09:00 to 13:00</span>'); return; }
    if ((attr(svg, "viewBox") || "").trim() !== "0 0 24 1" || attr(svg, "preserveAspectRatio") !== "none" || attr(svg, "aria-hidden") !== "true") bad(svg, 'a day\'s bar is <svg class="amb-week__bar" viewBox="0 0 24 1" preserveAspectRatio="none" aria-hidden="true">: its width is the day\'s 24 hours, so a span\'s x is the hour it opens and its width how long it stays open');
    let t = said(words), late = null;
    const spans = [], m0 = /^Until (\d\d):(\d\d) from (.+?), then (.+)$/.exec(t);
    if (m0) { late = { c: R(+m0[1] + m0[2] / 60), from: m0[3] }; t = m0[4] === "closed" ? "Closed" : m0[4] === "all day" ? "All day" : m0[4]; }
    if (t === "Closed") {}
    else if (t === "All day") spans.push([0, 24]);
    else for (const part of t.split(", ")) {
      const m = /^(\d\d):(\d\d) to (\d\d):(\d\d)$/.exec(part), o = m && +m[1] + m[2] / 60, c = m && +m[3] + m[4] / 60;
      if (!m || +m[2] > 59 || +m[4] > 59 || o >= 24 || c > 24 || o === c) { bad(words, `a day's hours read "${t}": each span is HH:MM to HH:MM, spans parted by a comma and a space, in the day's order (09:00 to 13:00, 17:00 to 02:00). A close earlier than its open runs past midnight; a day with none is Closed, and one open the whole day All day`); spans.length = 0; break; }
      spans.push([o, c]);
    }
    if (spans.length > 6) bad(words, `${spans.length} spans in a day: six at most`);
    const rects = els(svg), full = [], carry = [];
    for (const r of rects) {
      const [x, y, w, h] = ["x", "y", "width", "height"].map((a) => num(attr(r, a) || ""));
      if (r.tag !== "rect" || [x, y, w, h].some(isNaN) || w <= 0 || x < 0 || x + w > 24 + 1e-6) { bad(r, 'a day\'s bar holds only <rect x="9" y="0" width="4" height="1"/>: x and width in hours, inside the day\'s 24'); continue; }
      if (y === 0 && h === 1) full.push([R(x), R(w)]); else if (near(y, 0.3) && near(h, 0.4)) carry.push([R(x), R(w)]);
      else bad(r, `a span drawn y="${attr(r, "y")}" height="${attr(r, "height")}": the day's own hours are y="0" height="1", and the hours a close past midnight carries from the day before are a strip, y="0.3" height="0.4"`);
    }
    const want = spans.map(([o, c]) => [R(o), R((c > o ? c : 24) - o)]);
    if (key(full) !== key(want)) bad(svg, `${said(name)}'s bar draws ${key(full) || "nothing"} (hour + length) and its words say ${key(want) || "closed"}: draw each span its words give, y="0" height="1", an evening that runs past midnight to 24`);
    if (key(carry) !== key(late ? [[0, late.c]] : [])) bad(svg, `${said(name)}'s bar carries ${key(carry) || "nothing"} from the night before and its words ${late ? "say until " + late.c : "say nothing of it"}: a day the night before runs into draws those hours as a strip, <rect x="0" y="0.3" width="2" height="0.4"/>, and its words open with them, Until 02:00 from Fri, then 10:00 to 22:00 (or then closed)`);
    if (rows.length >= 7 && (rows.length === 7) !== li.cls.includes("amb-week__dated")) bad(li, rows.length === 7 ? 'the first dated day stands apart from the week: <li class="amb-week__dated">' : "amb-week__dated on a day that is not the first dated one: it goes on the first day after Sun, once");
    rows.push({ day, name: said(name), spans, carry, svg, late });
  }
  const wk = rows.slice(0, 7);
  if (wk.length < 7 || wk.some((r, i) => r.name !== DAYS[i])) bad(week, `a week runs ${DAYS.join(", ")}, in that order, a row each and named so, then any dated days (Fri 25 Dec); it reads ${rows.map((r) => r.name).join(", ")}`);
  else for (let i = 0; i < 7; i++) {
    const before = wk[(i + 6) % 7].spans.filter(([o, c]) => c < o && c > 0).map(([, c]) => [0, R(c)]);
    const prev = wk[(i + 6) % 7].name;
    if (wk[i].late && before.length && wk[i].late.from !== prev) bad(wk[i].svg, `${wk[i].name}'s words carry hours from ${wk[i].late.from}: the night before ${wk[i].name} is ${prev}, so Until ${hhmmOf(before[0][1])} from ${prev}, then ...`);
    if (key(wk[i].carry) !== key(before)) bad(wk[i].svg, `${wk[i].name}'s bar carries ${key(wk[i].carry) || "nothing"} from the night before, and ${wk[(i + 6) % 7].name}'s words carry ${key(before) || "nothing"} past midnight: draw the hours after midnight at the head of ${wk[i].name}'s bar, <rect x="0" y="0.3" width="2" height="0.4"/> for a close at 02:00`);
  }
  if (rows.filter((r) => attr(r.day, "aria-current") === "true").length > 1) bad(week, "more than one day is aria-current: one day is open in the record beside the week");
  if (rows.some((r) => r.carry.length) && !(leg && find(leg, is("amb-week__key--carry")).length && find(leg, is("amb-week__key")).some((k) => !k.cls.includes("amb-week__key--carry")))) bad(leg || week, 'a week that carries hours past midnight says what the strip means: under the hours, <ul class="amb-legend"> with <li><span class="amb-week__key"></span><span class="amb-legend__name">Open</span></li> and <li><span class="amb-week__key amb-week__key--carry"></span><span class="amb-legend__name">Open past midnight, from the day before</span></li>');
}

/* ---- 0.7.54: a time that ages, and what a page keeps across a reload. An age is a <time> whose datetime gives the moment whole, with
   its offset, so every device counts from the same moment; it is written bare or "plain", says something before the script runs, and a
   limit of staleness (data-amb-stale, whole minutes, 1 to 1440) stands only beside it. data-amb-keep stands bare on a <details> or a
   sheet, each with an id no other element on the page carries, since the page finds it again by that id after a reload ---- */
const AGED = '<time datetime="2026-12-05T11:02+08:00" data-amb-age>2 min ago</time>';
const AGED_AT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;
for (const n of find(top, (x) => flagged(x, "data-amb-age") || flagged(x, "data-amb-stale"))) {
  const how = attr(n, "data-amb-age"), dt = attr(n, "datetime"), stale = attr(n, "data-amb-stale");
  if (!flagged(n, "data-amb-age")) { bad(n, `data-amb-stale on ${open(n)} with no data-amb-age: a limit of age stands beside the age it limits, <time datetime="2026-12-05T11:02+08:00" data-amb-age data-amb-stale="30">just now</time>`); continue; }
  if (n.tag !== "time") { bad(n, `data-amb-age on ${open(n)}: an age is a <time> whose datetime the script counts from, ${AGED}`); continue; }
  for (let p = n.parent; p && p !== top; p = p.parent) if (p.cls.includes("amb-row__age")) { bad(n, 'data-amb-age in an item\'s age: an item that waits says its age short (12 min, 3 h, 2 d) and the app writes it; an age that counts says 3 hours, so it stands in a line of words, <span class="amb-row__sub">Asked <time datetime="2026-12-05T11:02+08:00" data-amb-age>2 min ago</time></span>'); break; }
  if (how !== undefined && !["", "ago", "plain"].includes(how)) bad(n, `data-amb-age="${how}": write it bare, data-amb-age, which says how long ago (2 min ago), or data-amb-age="plain", which says how long (2 min)`);
  if (dt === undefined || !dt.trim()) bad(n, `an age with no datetime: the script counts from it, ${AGED}`);
  else if (!AGED_AT.test(dt) || isNaN(Date.parse(dt))) bad(n, `an age's datetime reads "${dt}": write the moment whole, with its offset, datetime="2026-12-05T11:02+08:00" (or ending in Z), so every device counts from the same moment`);
  if (flagged(n, "data-amb-stale") && (!/^\d+$/.test(stale || "") || +stale < 1 || +stale > 1440)) bad(n, `data-amb-stale reads "${stale === undefined ? "" : stale}": it is whole minutes from 1 to 1440, after which the words end ", may be out of date": data-amb-stale="30"`);
  if (!said(n)) bad(n, `an age with no words: write it as it stands when the page is drawn, ${AGED}, so a page whose script has not run still says it`);
}
{
  const idOf = (x) => (/(?:^|\s)id="([^"]*)"/.exec(x.attrs) || [])[1], seen = new Map();
  for (const x of find(top, (y) => idOf(y) !== undefined)) seen.set(idOf(x), (seen.get(idOf(x)) || 0) + 1);
  const KEPT = '<details class="amb-disclose amb-disclose--fold" id="agents" data-amb-keep> or <dialog class="amb-sheet" id="agent-a1" aria-labelledby="agent-a1-title" data-amb-keep>';
  for (const n of find(top, (x) => flagged(x, "data-amb-keep"))) {
    const id = idOf(n), what = n.tag === "details" ? "fold" : "sheet", how = attr(n, "data-amb-keep");
    if (n.tag !== "details" && !(n.tag === "dialog" && n.cls.includes("amb-sheet"))) { bad(n, `data-amb-keep on ${open(n)}: only what opens and shuts is kept, a <details> or a sheet, each with an id: ${KEPT}`); continue; }
    if (how) bad(n, `data-amb-keep="${how}": it is written bare, data-amb-keep, and the element's id names what is kept`);
    if (!id || !id.trim()) bad(n, `a kept ${what} with no id: after a reload the page finds it again by its id, ${KEPT}`);
    else if (seen.get(id) > 1) bad(n, `the kept ${what}'s id "${id}" is carried by ${seen.get(id)} elements on the page: give it an id no other element carries, or a reload opens the wrong one`);
  }
}
/* ---- 0.7.54: a ring that breathes. is-live marks the ringed thumb of something at work now, and its breath is never the only sign: in a
   row, the row's second line says it in a word in amb-pos (Working, then a comma); in a sheet's head, the sheet says it. Anywhere else a
   live ring would stand with no word beside it ---- */
{
  const LIVE = '<span class="amb-thumb amb-thumb--ring amb-thumb--round amb-thumb--sm amb-kind-4 is-live" aria-hidden="true">SO</span>';
  const SAYS = '<span class="amb-row__sub"><span class="amb-pos">Working</span>, running the tests</span>';
  for (const n of find(top, is("is-live"))) {
    if (!n.cls.includes("amb-thumb") || !n.cls.includes("amb-thumb--ring")) { bad(n, `is-live on ${open(n)}: it marks the ringed thumb of something at work now, whose ring breathes, ${LIVE}, its row saying so in words`); continue; }
    if (within(n, "amb-sheet__head")) continue;
    const row = within(n, "amb-row");
    if (!row) { bad(n, `a live ring outside a row and a sheet's head: its breath is never the only sign, so it leads a row whose second line says it is at work, ${SAYS}, or heads the sheet that row opens`); continue; }
    if (!find(row, is("amb-row__sub")).some((s) => find(s, is("amb-pos")).some((p) => said(p)))) bad(n, `a live ring in a row whose second line says nothing in amb-pos: its breath is never the only sign, so the second line leads with the word, ${SAYS}`);
  }
}
/* ---- 0.7.93: a year of nights. Read as a week is, each strip against its words: a stretch stands inside its month and over no other, the figure at
   the end is the nights drawn, and a hue is never alone: what a reader hears says where most of a month's nights were, and the key straight after
   the year names every kind drawn, with its nights. A listing and no chart, so it stands in no figure and its stretches may carry a kind ---- */
{
  const ROW = '<li><button type="button" class="amb-year__month"><span class="amb-year__name">Jan</span><svg class="amb-year__nights" viewBox="0 0 31 1" preserveAspectRatio="none" aria-hidden="true"><rect class="amb-year__track" x="0" y="0" width="31" height="1"/><rect class="amb-kind-1" x="2" y="0" width="3" height="1"/></svg><span class="amb-year__count">3<span class="amb-vh"> nights, all in Riverside</span></span></button></li>';
  const KEY = '<ul class="amb-legend"><li><span class="amb-legend__key amb-kind-1"></span><span class="amb-legend__name">Riverside</span><span class="amb-legend__value">3<span class="amb-vh"> nights</span></span></li></ul>';
  const LONG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], kindOf = (n) => n.cls.find((c) => KIND.test(c)) || "";
  for (const y of find(top, is("amb-year"))) {
    const rows = els(y), label = attr(y, "aria-label") || "", sib = els(y.parent), next = sib[sib.indexOf(y) + 1], key = next && next.cls.includes("amb-legend") ? next : null;
    if (within(y, "amb-chart")) bad(y, 'a year of nights in a chart\'s figure: it is a listing, so it stands in a <div class="amb-stack"> under its <h2 class="amb-section">, and its key straight after it');
    if (y.tag !== "ol" || attr(y, "role") !== "list" || !label || loose(y)) bad(y, 'a year is <ol class="amb-year" role="list" aria-label="Every night of 2026">: role="list" keeps it a list for a screen reader, and the label says which nights, of which year');
    if (rows.length !== 12) { bad(y, `a year of ${rows.length} rows: it holds twelve, Jan to Dec, and a month with no nights keeps its row, its strip empty and its count 0. Each is ${ROW}`); continue; }
    /* the year in its label gives February its length; with none, either length stands */
    const yr = +(/\b(?:19|20)\d{2}\b/.exec(label) || [0])[0], feb = yr ? [new Date(Date.UTC(yr, 2, 0)).getUTCDate()] : [28, 29];
    const months = [], nights = new Map();
    let bare = 0, whole = true;
    for (const [m, li] of rows.entries()) {
      const b = els(li)[0], [name, svg, count] = b ? els(b) : [], mon = AG_MONS[m];
      if (li.tag !== "li" || els(li).length !== 1 || loose(li) || !b.cls.includes("amb-year__month") || !(b.tag === "div" || (b.tag === "button" && attr(b, "type") === "button")) || els(b).length !== 3 || loose(b) || !name.cls.includes("amb-year__name") || svg.tag !== "svg" || !svg.cls.includes("amb-year__nights") || !count.cls.includes("amb-year__count")) {
        bad(li, `a month is an <li> holding one button, and in it the month's short name, its strip and its count, in that order: ${ROW}. A <div class="amb-year__month"> where a tap opens nothing`); whole = false; continue;
      }
      if (said(name) !== mon) bad(name, `row ${m + 1} of a year reads "${said(name)}": the rows run Jan to Dec, each by its short name, so this one is ${mon}`);
      if ((attr(svg, "viewBox") || "").trim() !== "0 0 31 1" || attr(svg, "preserveAspectRatio") !== "none" || attr(svg, "aria-hidden") !== "true") bad(svg, 'a month\'s strip is <svg class="amb-year__nights" viewBox="0 0 31 1" preserveAspectRatio="none" aria-hidden="true">: 31 days wide whatever the month, so a date stands under the same date of the month above');
      const at = els(svg).map((r) => ({ r, k: kindOf(r), n: ["x", "y", "width", "height"].map((a) => geo(r, a)) })), [track, ...drawn] = at, longs = m === 1 ? feb : [LONG[m]];
      if (!track || track.r.tag !== "rect" || !track.r.cls.includes("amb-year__track") || track.n[0] !== 0 || track.n[1] !== 0 || track.n[3] !== 1 || !longs.includes(track.n[2])) { bad(track ? track.r : svg, `${mon}'s strip opens with its track, as long as the month: <rect class="amb-year__track" x="0" y="0" width="${longs[0]}" height="1"/>${longs[1] ? ", or 29 in a leap year" : ""}`); whole = false; continue; }
      const long = track.n[2], odd = drawn.find((d) => d.r.tag !== "rect" || d.r.cls.includes("amb-year__track") || d.n.some((v) => !Number.isInteger(v)) || d.n[0] < 0 || d.n[1] !== 0 || d.n[2] < 1 || d.n[3] !== 1 || d.n[0] + d.n[2] > long);
      if (odd) { bad(odd.r, `a stretch of ${mon}'s nights drawn x="${attr(odd.r, "x") || ""}" width="${attr(odd.r, "width") || ""}": it is <rect class="amb-kind-1" x="2" y="0" width="3" height="1"/>, its x the nights of the month before it (the night of the 3rd is x="2"), its width how many nights, whole numbers that end by ${long}. A stay that runs into the next month is a stretch in each`); whole = false; continue; }
      const by = [...drawn].sort((p, q) => p.n[0] - q.n[0]), over = by.find((d, i) => i && by[i - 1].n[0] + by[i - 1].n[2] > d.n[0]);
      if (over) bad(over.r, `two stretches of ${mon} share a night (x="${over.n[0]}" starts before the one to its left ends): a night is spent in one place, so one ends where the next starts`);
      const n = drawn.reduce((t, d) => t + d.n[2], 0), vh = els(count).length === 1 && els(count)[0].cls.includes("amb-vh") ? els(count)[0] : null, shown = said(count, "amb-vh"), hid = vh ? said(vh) : "", unit = n === 1 ? "night" : "nights";
      if (shown !== String(n)) bad(count, `${mon} draws ${n} ${unit} and its count reads "${shown}": the figure at the end is the nights drawn, ${n}`);
      if (!new RegExp(`^${n === 1 ? "(night|day)" : "(nights|days)"}(,|$)`).test(hid) || !/^\s/.test((vh.kids[0] || {}).text || "")) bad(count, `${mon}'s count says "${hid}" to a reader: after the figure comes its word, with a space before it, <span class="amb-year__count">${n}<span class="amb-vh"> ${unit}${drawn.some((d) => d.k) ? ", most in Riverside" : ""}</span></span>`);
      const mine = new Map();
      for (const d of drawn) { if (!d.k) bare++; else { nights.set(d.k, (nights.get(d.k) || 0) + d.n[2]); mine.set(d.k, (mine.get(d.k) || 0) + d.n[2]); } }
      months.push({ b, count, mon, hid, mine });
    }
    if (rows.filter((li) => find(li, (x) => attr(x, "aria-current") !== undefined).length).length > 1) bad(y, "more than one month is aria-current: one month is open beside the year");
    if (bare && nights.size) { bad(y, "some stretches of a year carry a kind and some carry none: every stretch carries the kind of its place, or none does"); continue; }
    if (!nights.size || !whole) { if (whole && key && find(key, (x) => KIND.test(kindOf(x))).length) bad(key, "a key of kinds under a year whose stretches carry none: put each stretch's kind on it, or leave the key out"); continue; }
    /* the key: every kind drawn, once, by its name, with the nights the year above draws for it */
    const names = new Map();
    let read = !!key && key.tag === "ul" && !loose(key);
    for (const li of key ? els(key) : []) {
      const [sw, nm, v] = els(li), k = sw ? kindOf(sw) : "";
      if (els(li).length !== 3 || loose(li) || !sw.cls.includes("amb-legend__key") || !k || !nm.cls.includes("amb-legend__name") || !said(nm) || !v.cls.includes("amb-legend__value")) { read = false; continue; }
      if (names.has(k)) bad(li, `${k} stands twice in a year's key: one entry a kind`);
      names.set(k, said(nm));
      if (said(v, "amb-vh") !== String(nights.get(k) || 0)) bad(v, `the key gives ${said(nm)} ${said(v, "amb-vh") || "no figure"} and the year above draws ${nights.get(k) || 0} for ${k}: each entry ends with the kind's nights in the whole year, the figure alone and its word for a reader, <span class="amb-legend__value">${nights.get(k) || 0}<span class="amb-vh"> ${nights.get(k) === 1 ? "night" : "nights"}</span></span>`);
    }
    const lost = [...nights.keys()].filter((k) => !names.has(k)).sort();
    if (!read || lost.length) bad(key || y, `${!key ? "a year whose hues nothing names" : lost.length ? `a year's key that leaves out ${lost.join(", ")}` : "a year's key that is not one entry a kind"}: straight after the year comes ${KEY}, an <li> for each kind drawn: its swatch, its name and its nights`);
    else for (const { count, mon, hid, mine } of months) {
      const most = Math.max(0, ...mine.values()), where = [...mine].filter(([, v]) => v === most).map(([k]) => names.get(k));
      if (mine.size && !where.some((w) => hid.includes(w))) bad(count, `${mon}'s strip says its places by hue alone: what a reader hears says where most of its nights were, <span class="amb-vh"> ${most === 1 && mine.size === 1 ? "night" : "nights"}, ${mine.size > 1 ? "most" : "all"} in ${where[0]}</span>`);
    }
  }
}

/* ---- 0.8.0: a page that is walked through (amb-screen--day). One long screen of parts, each on its own light, where only the ink is measured;
   its cards (a leaf) and its sheet of rows (the ledger) are surfaces. The bar leaves by the goal's own timeline (src/ambient.css, timeline-scope),
   which no goal or two goals leave with nothing to run on, so a page with a bar has one goal and a page with no bar needs none ---- */
{
  const FAMILY = /^amb-(part|poster|window|say|grand|leaves|leaf|ledger|notes-plain)(--|__|$)/;
  /* the classes that write in a second or third ink, in the accent or in a state's colour, with no ground of their own; and what gives them one */
  const DIM = ["amb-muted", "amb-pos", "amb-neg", "amb-warn", "amb-link", "amb-basis", "amb-unit", "amb-blurb", "amb-section__note", "amb-lede__label", "amb-lede__line", "amb-row__sub", "amb-leaf__over", "amb-leaf__facts"];
  const SOLID = ["amb-ledger", "amb-plate", "amb-tile", "amb-list--card"], card = is("amb-leaf"), plain = is("amb-leaf--plain");
  /* a leaf is a surface; with no photo it wears a light, where its own two lines are drawn in the ink and no other class is */
  const solid = (n) => { if (SOLID.some((c) => n.cls.includes(c) || within(n, c))) return true; let l = n; while (l && !(l.cls && card(l))) l = l.parent; return !!l && (!plain(l) || n.cls.includes("amb-leaf__over") || n.cls.includes("amb-leaf__facts")); };
  const stray = find(top, (n) => n.cls.some((c) => FAMILY.test(c)) && !n.cls.includes("amb-screen--day") && !within(n, "amb-screen--day") && !(within(n, "amb-slide--cover") && n.cls.every((c) => /^amb-window(__img)?$/.test(c))))[0];
  if (stray) bad(stray, `${stray.cls.find((c) => FAMILY.test(c))} outside a walked page: it is drawn only inside <main class="amb-screen amb-screen--day">, in a <section class="amb-part" data-mood="lagoon">. Build a walked page, or use the part this page's own kind has`);
  for (const day of find(top, is("amb-screen--day"))) {
    const odd = els(day).find((k) => !k.cls.includes("amb-part"));
    if (odd || loose(day)) bad(odd || day, `${odd ? open(odd) : "words"} straight in a walked page's screen: only <section class="amb-part" data-mood="lagoon"> stands there. Put it inside a part`);
    const parts = els(day).filter(is("amb-part")), shell = within(day, "amb-shell"), dock = shell && find(shell, is("amb-dock"))[0], goals = parts.filter(is("amb-part--goal"));
    for (const p of parts.slice(0, -1)) if (attr(p, "data-theme") !== undefined) bad(p, `data-theme on a part that is not the last: only the last part, the night (<section class="amb-part amb-part--night" data-mood="dusk" data-theme="dark">), is held to one mode. Take it off`);
    if (dock && goals.length !== 1) bad(goals[1] || day, `${goals.length ? goals.length + " parts take" : "no part takes"} amb-part--goal on a page with a bar: the bar leaves when the goal comes, so one part, and only one, the part that holds the <div class="amb-ledger">, is <section class="amb-part amb-part--goal" data-mood="dusk">. With no bar, none is needed`);
    for (const g of dock ? goals : []) if (g !== parts.at(-1) && !find(g, is("amb-ledger")).length) bad(g, `a goal with no ledger: the bar leaves for what the page leads to, the part that holds the <div class="amb-ledger">. With one thing to choose and nothing to compare, the last part, the night, is the goal`);
    const leads = [...(dock ? find(dock, (n) => n.tag === "a" && n.cls.includes("amb-pill")) : []), ...find(day, is("amb-ledger")).flatMap((l) => find(l, (n) => n.tag === "a" && n.cls.includes("amb-row")))];
    for (const a of leads) {
      const to = (attr(a, "href") || "").trim();
      if (to[0] !== "#" || !idCounts.has(to.slice(1))) bad(a, `${a.cls.includes("amb-pill") ? "the bar's pill" : "a row of the ledger"} leads to "${to}", which is no id on the page: write href="#" and the id it goes to, the ledger's on the pill (<div class="amb-ledger" id="prices">, href="#prices") and the leaf's item on a row (<li class="amb-leaves__item" id="room-1">, href="#room-1")`);
    }
    const leaves = find(day, is("amb-leaf"));
    if (leaves.length > 12) bad(leaves[12], `${leaves.length} leaves on a walked page: twelve at most, so a person can still choose. Leave the rest off, or put two kinds of one thing on one leaf, each half a <div> in <div class="amb-leaf__two">`);
    for (const leaf of leaves) {
      const two = find(leaf, is("amb-leaf__two"))[0], halves = two && els(two).length ? els(two) : [leaf];
      for (const h of halves) {
        const gone = ["title", "figure"].filter((w) => !find(h, is("amb-leaf__" + w)).some((x) => said(x)));
        if (gone.length) bad(h, `${h === leaf ? "a leaf" : "a half of a leaf"} with no ${gone.join(" and no ")}: each thing to choose says its name and its figure, <h3 class="amb-leaf__title">Quay Room</h3><p class="amb-leaf__figure">MYR 210.00</p>${h === leaf ? "" : ", each half of amb-leaf__two in a <div> of its own"}`);
      }
      if (!leaf.cls.includes("amb-leaf--plain") && !els(leaf).some(is("amb-window"))) bad(leaf, `a leaf with no window: its photo comes first in it, ${WINDOW}; with no photo the leaf is <article class="amb-leaf amb-leaf--plain">`);
    }
    for (const n of find(day, (x) => x.cls.some((c) => DIM.includes(c)))) if (!solid(n)) bad(n, `${n.cls.find((c) => DIM.includes(c))} straight on a part${within(n, "amb-leaf--plain") ? "'s light, which a leaf with no photo wears too" : ""}: a part's light carries the ink alone. Take the class off, or put the words in a leaf with a photo or in the ledger, which are surfaces`);
  }
}

if (soon.length) { for (const w of soon.slice(0, 40)) console.log("  WARN  " + w); console.log(`  WARN  ${soon.length} thing${soon.length > 1 ? "s" : ""} in ${bodyPath} that a later version of Ambient refuses (tables that share their heads, 0.7.47): put ${soon.length > 1 ? "them" : "it"} right before then`); }
if (wrong.length) { for (const w of wrong.slice(0, 40)) console.log("  FAIL  " + w); console.log(`  FAIL  ${wrong.length} thing${wrong.length > 1 ? "s" : ""} to put right in ${bodyPath}; nothing was written`); process.exit(1); }

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/* 0.7.89: each link's words in their own layer, where the body has not written it (src/ambient.css, .amb-link) */
const LINK_WORDS = /(<a\b(?=[^>]*\sclass=(["'])(?:[^"']*\s)?amb-(?:link|msg__url)(?:\s[^"']*)?\2)[^>]*>)([\s\S]*?)(<\/a>)/g;
const inner = `${SPRITE}\n${source.trim().replace(LINK_WORDS, (all, from, q, w, to) => (/^\s*<span>[\s\S]*<\/span>\s*$/.test(w) ? all : from + "<span>" + w + "</span>" + to))}`;
/* 0.7.84: the page's own ground, seen where a phone pulls the page past its end: a page of one shell takes that shell's mood, its theme where
   it holds one and its hour, on <html> (before, every page showed Lagoon's ground there). A board of frames keeps the default ground it is
   drawn on. A page for the Artifact tool has no html of its own to write on, so a line of script sets the same attributes on the host's */
const SHELLS = els(top).filter((n) => n.cls.includes("amb-shell")), GROUND = SHELLS.length === 1 ? ["data-mood", "data-theme", ...(HOURLY.length ? ["data-amb-hour"] : [])].filter((k) => attr(SHELLS[0], k) !== undefined || (k === "data-amb-hour" && hourly(SHELLS[0]))).map((k) => [k, attr(SHELLS[0], k) || ""]) : [];
const groundAttrs = GROUND.map(([k, v]) => ` ${k}${v ? `="${v.replace(/"/g, "&quot;")}"` : ""}`).join("");
const groundScript = GROUND.length ? `<script>(function (r) { ${GROUND.map(([k, v]) => `r.setAttribute("${k}", ${JSON.stringify(v).replace(/</g, "\\u003c")});`).join(" ")} })(document.documentElement);</script>\n` : "";
/* the hour runs in the head, before the body is read, so the first frame is already in the hour's mood: only where a page asks for it */
const hour = HOURLY.length ? `<script>\n${HOUR}</script>\n` : "";
/* and the hour's colours (tokens.css's last block, from its own comment to its closing brace) go only where the hour runs: about 20 KB a page */
const HOUR_CSS = /\/\* ==== The mood follows the hour \(src\/hour\.js\)[\s\S]*?\*\/\n@media screen \{\n[\s\S]*?\n\}\n/g;
const css = HOURLY.length ? CSS : CSS.replace(HOUR_CSS, "");
if ((CSS.match(HOUR_CSS) || []).length !== 1 || /data-amb-(now|turn)/.test(css.replace(/\/\*[\s\S]*?\*\//g, "")) !== !!HOURLY.length) {
  console.log('  FAIL  the hour\'s block in src/tokens.css is not one block, opened by its comment "/* ==== The mood follows the hour (src/hour.js)" and closed by a brace at the start of a line, so it cannot be cut from a page that does not turn: put that comment back in scripts/build-tokens.mjs');
  process.exit(1);
}
/* 0.7.90: a page that stands alone carries Ambient's own icon for its tab, in the file as all else is; on Claude the tab is Claude's */
const ICON = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(iconSvg("ambient", true).trim())}">`;
const page = ARTIFACT
  ? `<!DOCTYPE html>\n${groundScript}${hour}<title>${esc(title)}</title>\n<meta name="color-scheme" content="light dark">\n<style>\n${css}${GROUND.length ? "html { background: var(--amb-base); }\n" : ""}</style>\n<div class="amb">\n${inner}\n</div>\n<script>\n${JS}</script>\n`
  : `<!DOCTYPE html>\n<html lang="en-GB"${groundAttrs}>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="color-scheme" content="light dark">\n<title>${esc(title)}</title>\n${ICON}\n<style>\n${css}</style>\n${hour}</head>\n<body class="amb">\n${inner}\n<script>\n${JS}</script>\n</body>\n</html>\n`;
writeFileSync(resolve(outPath), page, "utf8");
console.log(`  ok    ${outPath}: ${Math.round(page.length / 1024)} KB, ${(body.match(/class="[^"]*\bamb-shell\b/g) || []).length} shell(s), every class, icon and colour checked${hour ? ", the hour in the head" : ""}`);
