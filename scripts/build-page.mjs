#!/usr/bin/env node
/* build-page.mjs: one self-contained page in Ambient, from a body written in its classes.
 *
 *   node scripts/build-page.mjs <body.html> <out.html> "<Title>" [--artifact]
 *
 * The body is what stands inside the page: shells or frames, then sheets and the toast. This puts
 * the system round it (tokens and parts in one <style>, the icon sprite, the script), so nobody
 * retypes a file of the system. It is also the checklist: it refuses a body that breaks a rule a
 * page can be read for, and says where: a class, a colour, an icon, a bare field, a second h1,
 * frames with no board.
 *
 * --artifact writes the page as Claude's Artifact tool takes it: no doctype, html, head or body.
 * An app never uses this: an app carries the system by tools/designsync.mjs (docs/CONTRACT.md). */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2), ARTIFACT = args.includes("--artifact");
const [bodyPath, outPath, title] = args.filter((a) => !a.startsWith("--"));
if (!bodyPath || !outPath || !title) { console.log('usage: node scripts/build-page.mjs <body.html> <out.html> "<Title>" [--artifact]'); process.exit(2); }
const read = (...p) => readFileSync(resolve(...p), "utf8").replace(/\r\n/g, "\n");
const CSS = read(ROOT, "src", "tokens.css").trimEnd() + "\n" + read(ROOT, "src", "ambient.css"), JS = read(ROOT, "src", "ambient.js"), SPRITE = read(ROOT, "src", "icons.svg").trim();
const body = read(bodyPath);

/* ---- the rules a page can be read for ---- */
const known = new Set([...read(ROOT, "src", "ambient.css").match(/\.amb-[a-zA-Z0-9_-]+/g)].map((c) => c.slice(1)).concat(["amb", "is-off", "is-error", "is-num", "is-on", "is-over", "is-copied"]));
const icons = new Set([...SPRITE.matchAll(/id="amb-([a-z-]+)"/g)].map((m) => m[1]));
const wrong = [];
const line = (i) => body.slice(0, i).split("\n").length;
for (const m of body.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/).filter(Boolean)) if (!known.has(c)) wrong.push(`line ${line(m.index)}: the class "${c}" is not in Ambient`);
for (const m of body.matchAll(/\sstyle\s*=/g)) wrong.push(`line ${line(m.index)}: a style attribute`);
for (const m of body.matchAll(/<style[\s>]/g)) wrong.push(`line ${line(m.index)}: a style element (a page adds no CSS of its own)`);
for (const m of body.matchAll(/#[0-9a-fA-F]{3,8}\b(?![^<]*<\/use>)|rgba?\(|hsla?\(|oklch\(/g)) if (!/^#amb-/.test(body.slice(m.index, m.index + 5))) wrong.push(`line ${line(m.index)}: a colour written out (${m[0]})`);
for (const m of body.matchAll(/href="#amb-([a-z-]+)"/g)) if (!icons.has(m[1])) wrong.push(`line ${line(m.index)}: no icon called "${m[1]}"`);
for (const m of body.matchAll(/<button\b([^>]*)>\s*<svg\b[^>]*>\s*<use[^>]*\/>\s*<\/svg>\s*<\/button>/g)) if (!/aria-label="[^"]+"/.test(m[1])) wrong.push(`line ${line(m.index)}: a button that holds only an icon has no aria-label`);
for (const m of body.matchAll(/<svg class="amb-icon[^"]*"(?![^>]*aria-hidden="true")/g)) wrong.push(`line ${line(m.index)}: an icon without aria-hidden="true"`);
for (const m of body.matchAll(new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]", "g"))) wrong.push(`line ${line(m.index)}: an en or em dash`);
for (const m of body.matchAll(/<(html|head|body)\b/g)) wrong.push(`line ${line(m.index)}: a <${m[1]}> tag (write only what stands inside the page)`);
for (const m of body.matchAll(/<(input|select|textarea)\b([^>]*)>/g)) if (!/class="[^"]*\bamb-/.test(m[2]) && !/type="hidden"/.test(m[2])) wrong.push(`line ${line(m.index)}: a bare <${m[1]}> (a field's control carries amb-input, a switch amb-switch, a file input amb-vh inside .amb-drop)`);
const count = (re) => (body.match(re) || []).length;
const h1 = count(/<h1\b/g), frames = count(/class="amb-frame[ "]/g);
if (h1 !== 1) wrong.push(`${h1} h1 headings: a page has one. On a board it is .amb-board__title and each screen's .amb-hero__title is an h2; on a page of one screen it is that screen's .amb-hero__title`);
if (frames > 1 && !/class="amb-board[ "]/.test(body)) wrong.push(`${frames} frames and no board: two or more frames stand inside one <div class="amb-board">`);
if (count(/data-amb-toast\b/g) > 1) wrong.push("more than one toast: a page has one, after everything else, however many screens it shows");
body.split(/(?=<div class="amb-shell)/).slice(1).forEach((s, i) => {
  const docked = /\bamb-screen--docked\b/.test(s), dock = /class="amb-dock[ "]/.test(s);
  if (docked !== dock) wrong.push(`screen ${i + 1}: ${dock ? "it has a dock, so its .amb-screen takes amb-screen--docked (or the last row sits under the dock)" : "amb-screen--docked and no .amb-dock: take the class off"}`);
});
if (!/class="[^"]*\bamb-shell\b/.test(body)) wrong.push("no .amb-shell: a page is one or more shells");
for (const m of body.matchAll(/<div class="amb-shell[^"]*"(?![^>]*data-mood=)/g)) wrong.push(`line ${line(m.index)}: a shell with no data-mood`);
if (wrong.length) { for (const w of wrong.slice(0, 40)) console.log("  FAIL  " + w); console.log(`  FAIL  ${wrong.length} thing${wrong.length > 1 ? "s" : ""} to put right in ${bodyPath}; nothing was written`); process.exit(1); }

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const inner = `${SPRITE}\n${body.trim()}`;
const page = ARTIFACT
  ? `<title>${esc(title)}</title>\n<meta name="color-scheme" content="light dark">\n<style>\n${CSS}</style>\n<div class="amb">\n${inner}\n</div>\n<script>\n${JS}</script>\n`
  : `<!DOCTYPE html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="color-scheme" content="light dark">\n<title>${esc(title)}</title>\n<style>\n${CSS}</style>\n</head>\n<body class="amb">\n${inner}\n<script>\n${JS}</script>\n</body>\n</html>\n`;
writeFileSync(resolve(outPath), page, "utf8");
console.log(`  ok    ${outPath}: ${Math.round(page.length / 1024)} KB, ${(body.match(/class="[^"]*\bamb-shell\b/g) || []).length} shell(s), every class, icon and colour checked`);
