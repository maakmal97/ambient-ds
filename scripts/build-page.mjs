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
 * into the next word, a filing number that points at no source, a state drawn two ways.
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
const known = new Set([...read(ROOT, "src", "ambient.css").match(/\.amb-[a-zA-Z0-9_-]+/g)].map((c) => c.slice(1)).concat(["amb", "is-off", "is-error", "is-num", "is-on", "is-over", "is-copied", "is-done", "is-now"]));
const icons = new Set([...SPRITE.matchAll(/id="amb-([a-z-]+)"/g)].map((m) => m[1]));
const wrong = [];
const line = (i) => body.slice(0, i).split("\n").length;
for (const m of body.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/).filter(Boolean)) if (!known.has(c)) wrong.push(`line ${line(m.index)}: the class "${c}" is not in Ambient`);
for (const m of body.matchAll(/\sstyle\s*=/g)) wrong.push(`line ${line(m.index)}: a style attribute`);
for (const m of body.matchAll(/<style[\s>]/g)) wrong.push(`line ${line(m.index)}: a style element (a page adds no CSS of its own)`);
/* a source's filing number, (#014), is no colour: nothing in a body can use one written that way */
for (const m of body.matchAll(/(?<!\()#[0-9a-fA-F]{3,8}\b(?![^<]*<\/use>)|rgba?\(|hsla?\(|oklch\(/g)) if (!/^#amb-/.test(body.slice(m.index, m.index + 5))) wrong.push(`line ${line(m.index)}: a colour written out (${m[0]})`);
for (const m of body.matchAll(/href="#amb-([a-z-]+)"/g)) if (!icons.has(m[1])) wrong.push(`line ${line(m.index)}: no icon called "${m[1]}"`);
for (const m of body.matchAll(/<button\b([^>]*)>\s*<svg\b[^>]*>\s*<use[^>]*\/>\s*<\/svg>\s*<\/button>/g)) if (!/aria-label="[^"]+"/.test(m[1])) wrong.push(`line ${line(m.index)}: a button that holds only an icon has no aria-label`);
for (const m of body.matchAll(/<svg class="amb-icon[^"]*"(?![^>]*aria-hidden="true")/g)) wrong.push(`line ${line(m.index)}: an icon without aria-hidden="true"`);
for (const m of body.matchAll(new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]", "g"))) wrong.push(`line ${line(m.index)}: an en or em dash`);
for (const m of body.matchAll(/<(html|head|body)\b/g)) wrong.push(`line ${line(m.index)}: a <${m[1]}> tag (write only what stands inside the page)`);
for (const m of body.matchAll(/<(input|select|textarea)\b([^>]*)>/g)) if (!/class="[^"]*\bamb-/.test(m[2]) && !/type="hidden"/.test(m[2])) wrong.push(`line ${line(m.index)}: a bare <${m[1]}> (a field's control carries amb-input, a switch amb-switch, a file input amb-vh inside .amb-drop)`);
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
/* ---- the page as a tree, for the rules that turn on what stands inside what ---- */
const VOID = new Set(["input", "br", "img", "hr", "use", "polyline", "path", "circle", "rect", "line", "col", "wbr"]);
const top = { tag: "#top", attrs: "", cls: [], kids: [] };
{
  let at = top;
  for (const m of body.matchAll(/<!--[\s\S]*?-->|<\/([a-zA-Z0-9]+)\s*>|<([a-zA-Z0-9]+)((?:"[^"]*"|[^>"])*)>|[^<]+/g)) {
    if (m[0].startsWith("<!--")) continue;
    if (m[1]) { let up = at; while (up !== top && up.tag !== m[1].toLowerCase()) up = up.parent; if (up !== top) at = up.parent; continue; }
    if (!m[2]) { at.kids.push({ text: m[0] }); continue; }
    const n = { tag: m[2].toLowerCase(), attrs: m[3], cls: (/\bclass="([^"]*)"/.exec(m[3]) || ["", ""])[1].split(/\s+/).filter(Boolean), kids: [], parent: at, at: m.index };
    at.kids.push(n);
    if (!VOID.has(n.tag) && !/\/\s*$/.test(m[3])) at = n;
  }
}
const find = (n, test, out = []) => { for (const k of n.kids) if (k.tag) { if (test(k)) out.push(k); find(k, test, out); } return out; };
const is = (c) => (n) => n.cls.includes(c);
const els = (n) => n.kids.filter((k) => k.tag);
/* the words inside an element, leaving out any child of the class named */
const said = (n, skip) => (n.text !== undefined ? n.text : n.kids.filter((k) => !(skip && k.tag && k.cls.includes(skip))).map((k) => said(k, skip)).join("")).replace(/\s+/g, " ").trim();
const attr = (n, a) => (new RegExp("\\b" + a + '="([^"]*)"').exec(n.attrs) || [])[1];
const bad = (n, what) => wrong.push(`line ${line(n.at)}: ${what}`);
const open = (n) => `<${n.tag}${n.cls.length ? ' class="' + n.cls.join(" ") + '"' : ""}>`;
const DAY = "\\d{2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \\d{4}", DATE = new RegExp("\\b" + DAY + "\\b");

/* ---- evidence: one of four words, and a source in one format ---- */
const CLAIMS = { verified: "Verified", estimate: "Estimate", assumption: "Assumption", unverified: "Unverified" };
for (const n of find(top, is("amb-claim"))) {
  const kind = Object.keys(CLAIMS).filter((k) => n.cls.includes("amb-claim--" + k));
  if (kind.length !== 1 || said(n) !== CLAIMS[kind[0]]) bad(n, `an evidence word reads "${said(n)}": it is one of Verified, Estimate, Assumption, Unverified, written <span class="amb-claim amb-claim--verified">Verified</span> with the class and the word the same`);
}
const CITE = new RegExp("^[^,]+, " + DAY + ', ".+"( \\(#[\\w-]+\\))?$');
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
for (const n of find(top, is("amb-cite"))) if (!CITE.test(said(n))) bad(n, `a source reads "${said(n).slice(0, 60)}": write every one as Name, DD Mon YYYY, "Subject" (#id), for example Meridian Bank, 03 Nov 2026, "Indicative offer" (#014)`);

/* ---- tables: a stack's labels; then the financial table, before and after, the action register ---- */
for (const t of find(top, is("amb-table"))) {
  const heads = find(t, (n) => n.tag === "th" && n.parent.parent.tag === "thead"), rows = find(t, (n) => n.tag === "tr" && n.parent.tag !== "thead");
  const stack = t.cls.includes("amb-table--stack"), figures = t.cls.includes("amb-table--figures"), compare = t.cls.includes("amb-table--compare"), register = t.cls.includes("amb-table--register");
  if (stack) for (const td of find(t, (n) => n.tag === "td")) if (!attr(td, "data-label")) { bad(td, `a cell of an amb-table--stack with no data-label: every <td> carries data-label="its column's heading", word for word, or it has no label on a phone`); break; }
  const src = heads.findIndex((h) => said(h) === "Source");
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
    if (heads.length > 6) bad(t, `a financial table of ${heads.length} columns: six at most, so it never runs off the page. Split it in two, each with its own caption`);
    if (compare ? stack || heads.length !== 3 : heads.length > 3 && !stack) bad(t, compare ? "before and after is three columns (the measure, before, after) and never amb-table--stack" : "a financial table of more than three columns also takes amb-table--stack, so it reads on a phone");
    const numHeads = heads.filter(is("is-num"));
    if (!numHeads.length) bad(t, 'a financial table with no column of figures: class="is-num" goes on the <th> and every <td> of a column of numbers');
    const inCols = numHeads.every((th) => said(th).includes(", "));
    for (const tr of rows) {
      const nums = els(tr).filter((n) => n.tag === "td" && n.cls.includes("is-num")), head = els(tr).find((n) => n.tag === "th");
      if (nums.length && !inCols && !(head && said(head, "amb-table__sub").includes(", "))) { bad(tr, `a figure with no unit: put it in the column's heading ("Interest, MYR '000") or, where each line has its own, in the line's heading ("Rate, % p.a.")`); break; }
      const lettered = nums.find((td) => !/^([\d.,()+\- ]*|n\/a)$/.test(said(td, "amb-table__sub")));
      if (lettered) { bad(lettered, `a cell of figures reads "${said(lettered, "amb-table__sub")}": the unit goes in the heading, never in the cell, so the cell is the number alone (1,250.0). A cell of words drops is-num`); break; }
    }
    const kids = els(t.parent), next = kids[kids.indexOf(t) + 1];
    if (!next || !next.cls.includes("amb-basis")) bad(t, 'a financial table with no basis: straight after </table> comes <p class="amb-basis">what the figures rest on, in one line</p>');
  }
  if (register) {
    if (heads.map((h) => said(h)).join("|") !== "Action|Owner|Due|State") bad(t, "an action register's four headings are Action, Owner, Due, State, in that order");
    if (!stack) bad(t, "an action register also takes amb-table--stack, so it reads on a phone");
    const TONE = { Overdue: "amb-chip--neg", Due: "amb-chip--warn", Open: "", Done: "amb-chip--pos" };
    for (const tr of rows) {
      const c = els(tr);
      if (c.length !== 4 || c[0].tag !== "th" || !said(c[0]) || !said(c[1]) || !DATE.test(said(c[2])) || !find(c[3], is("amb-chip")).some((x) => said(x))) { bad(tr, 'a line of the action register is <th scope="row">what</th>, then who (a name or a role), then the date as DD Mon YYYY, then its state as a word in an .amb-chip'); break; }
      const chip = find(c[3], is("amb-chip"))[0], word = said(chip), tone = chip.cls.filter((x) => x.startsWith("amb-chip--")).join(" ");
      if (word in TONE ? tone !== TONE[word] : false) { bad(tr, `the state ${word} is drawn another way here: one word, one look. <span class="amb-chip amb-chip--neg">Overdue</span>, <span class="amb-chip amb-chip--warn">Due</span>, <span class="amb-chip">Open</span>, <span class="amb-chip amb-chip--pos">Done</span>. An action that is pressing and not yet late is Due`); break; }
      if (!(word in TONE)) TONE[word] = tone;
    }
  }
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
for (const list of find(top, is("amb-steps"))) {
  const dated = list.cls.includes("amb-steps--dated"), its = els(list);
  if (its.filter(is("is-now")).length > 1) bad(list, "more than one step is is-now: one stage is in hand at a time");
  for (const st of its) {
    if (!st.cls.includes("amb-step") || !find(st, is("amb-step__title")).length) { bad(st, 'each item of .amb-steps is <li class="amb-step"> holding <span class="amb-step__title">'); break; }
    if (st.cls.includes("is-done") && st.cls.includes("is-now")) bad(st, "a step is is-done or is-now, never both");
    if ((st.cls.includes("is-done") || st.cls.includes("is-now")) && !find(st, is("amb-chip")).some((x) => said(x))) bad(st, 'a step that is done or in hand says so in a word as well: end it with <span class="amb-chip amb-chip--pos">Done</span> or <span class="amb-chip amb-chip--warn">Now</span>');
    const long = find(st, is("amb-chip")).find((x) => said(x).split(" ").length > 3);
    if (long) bad(st, `a step's state reads "${said(long)}": three words at most (Done, Now, Next, To come). The rest goes in <span class="amb-step__text">`);
    const when = find(st, is("amb-step__date"))[0];
    if (dated ? !when || !DATE.test(said(when)) : when) { bad(st, dated ? 'an event of a timeline opens with its date: <time class="amb-step__date">05 Nov 2026</time>' : 'a date in plain steps: a list of dated events is <ol class="amb-steps amb-steps--dated">'); break; }
  }
}
const MARKS = { ins: "amb-new", mark: "amb-changed", del: "amb-removed" };
const marked = find(top, (n) => n.tag in MARKS || Object.values(MARKS).some((c) => n.cls.includes(c)));
for (const n of marked) if (!(n.tag in MARKS) || !n.cls.includes(MARKS[n.tag])) bad(n, 'a change mark is <ins class="amb-new"> for new words, <mark class="amb-changed"> for changed ones and <del class="amb-removed"> for removed ones, and nothing else');
if (marked.length && !find(top, is("amb-notice")).length) bad(marked[0], "change marks and no notice: say once, in an .amb-notice, which version they are measured against and what each mark means");
for (const a of find(top, (n) => n.tag === "a")) if (!a.cls.some((c) => c.startsWith("amb-"))) bad(a, 'a bare link: a link inside a sentence is a control under 44px. Make it a row (<a class="amb-row">) or a quiet pill (<a class="amb-pill amb-pill--quiet amb-pill--sm">), or name the source in a <cite class="amb-cite">');

/* ---- a document: one shell, the finding as its headline, sections that each open with a heading ---- */
const docs = find(top, is("amb-doc")), secs = find(top, is("amb-sec")), lede = find(top, is("amb-hero--doc"))[0];
if (docs.length || secs.length || lede) {
  const doc = docs[0];
  if (docs.length !== 1) wrong.push(`${docs.length} .amb-doc: a document is one <div class="amb-doc"> after its headline, holding the contents and <div class="amb-doc__body">`);
  if (frames || count(/class="[^"]*\bamb-shell\b/g) !== 1) wrong.push("a document is one .amb-shell with no .amb-frame and no board: it fills the window and its screen scrolls");
  const h = lede && find(lede, (n) => n.tag === "h1" && n.cls.includes("amb-hero__title"))[0];
  if (!h) wrong.push(`a document with no headline: its screen opens with <header class="amb-hero amb-hero--doc amb-mesh"> holding the page's <h1 class="amb-hero__title">`);
  else if (said(h).split(" ").length < 4) bad(h, `the headline reads "${said(h)}": it states the finding as a sentence (Moving the loan saves MYR 270,000.00 over five years), not the name of the subject. The subject goes in the chip above it`);
  if (doc) {
    const kids = els(doc), bodyEl = kids.find(is("amb-doc__body")), nav = kids.find(is("amb-contents"));
    if (!bodyEl || kids.some((k) => k !== bodyEl && k !== nav) || (nav && kids[0] !== nav)) bad(doc, 'inside .amb-doc stand only <nav class="amb-contents"> (first, when there is one) and <div class="amb-doc__body">');
    const IN_BODY = ["amb-sec", "amb-tiles", "amb-blurb", "amb-prose", "amb-list", "amb-stack"], IN_SEC = ["amb-section", "amb-blurb", "amb-prose", "amb-tiles", "amb-list", "amb-stack"];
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
    for (const t of find(doc, is("amb-tile"))) if (!find(t, is("amb-basis")).length) { bad(t, 'a figure with no basis: in a document every tile ends with <span class="amb-basis">what the figure rests on, in one line</span>'); break; }
  }
}
if (wrong.length) { for (const w of wrong.slice(0, 40)) console.log("  FAIL  " + w); console.log(`  FAIL  ${wrong.length} thing${wrong.length > 1 ? "s" : ""} to put right in ${bodyPath}; nothing was written`); process.exit(1); }

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const inner = `${SPRITE}\n${body.trim()}`;
const page = ARTIFACT
  ? `<title>${esc(title)}</title>\n<meta name="color-scheme" content="light dark">\n<style>\n${CSS}</style>\n<div class="amb">\n${inner}\n</div>\n<script>\n${JS}</script>\n`
  : `<!DOCTYPE html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="color-scheme" content="light dark">\n<title>${esc(title)}</title>\n<style>\n${CSS}</style>\n</head>\n<body class="amb">\n${inner}\n<script>\n${JS}</script>\n</body>\n</html>\n`;
writeFileSync(resolve(outPath), page, "utf8");
console.log(`  ok    ${outPath}: ${Math.round(page.length / 1024)} KB, ${(body.match(/class="[^"]*\bamb-shell\b/g) || []).length} shell(s), every class, icon and colour checked`);
