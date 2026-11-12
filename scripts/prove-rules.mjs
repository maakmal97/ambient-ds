/* Proves the page builder's rules for a document and for a page of data. Takes the finished pages
 * of the specimen (two documents and a dashboard), which the builder passes, breaks each one way at
 * a time, and expects the refusal that names the fault. A rule that stops refusing, or a finished document that stops passing, fails the run.
 *   node scripts/prove-rules.mjs   (after npm run build) */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), WORK = mkdtempSync(resolve(tmpdir(), "amb-prove-"));
const body = (f) => /(<div class="amb-shell"[\s\S]*<\/div>)\s*<script src="\.\/audit/.exec(readFileSync(resolve(ROOT, "specimen", f + ".html"), "utf8"))[1];
const report = body("report"), plan = body("plan"), dash = body("dashboard");
/* a chart of nine points, to put in place of the dashboard's first chart */
const nine = (label) => { const v = [3, 4, 5, 6, 7, 8, 9, 8, 7]; return `<figure class="amb-chart"><figcaption class="amb-chart__title">Orders by week, number</figcaption>
<div class="amb-chart__plot"><ol class="amb-chart__scale" aria-hidden="true"><li>10</li><li>5</li><li>0</li></ol>
<svg class="amb-chart__marks" viewBox="0 0 9 10" preserveAspectRatio="none" aria-hidden="true"><g transform="translate(0 10) scale(1 -1)">${v.map((h, i) => `<rect class="amb-series-1" x="${i}.2" y="0" width="0.6" height="${h}"/>`).join("")}</g></svg>
<ol class="amb-chart__axis" aria-hidden="true">${v.map((_, i) => `<li>${label}${i + 1}</li>`).join("")}</ol></div>
<details class="amb-chart__figures"><summary>The figures</summary><table class="amb-table"><thead><tr><th scope="col">Week</th><th scope="col" class="is-num">Orders</th></tr></thead><tbody>${v.map((h, i) => `<tr><th scope="row">Week ${i + 1}</th><td class="is-num">${h}</td></tr>`).join("")}</tbody></table></details>
<p class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> Counted from the order book.</p></figure>`; };
const swap = (fig) => dash.replace(/<figure class="amb-chart">[\s\S]*?<\/figure>/, fig);
const CASES = [
  ["report as it stands", report, null],
  ["plan as it stands", plan, null],
  ["evidence word not one of four", report.replace(">Verified</span>", ">Confirmed</span>"), "evidence word"],
  ["evidence class and word differ", report.replace('amb-claim--estimate">Estimate', 'amb-claim--verified">Estimate'), "evidence word"],
  ["unit missing from a heading", report.replace(/Saving, MYR '000<\/th>/, "Saving</th>"), "no unit"],
  ["unit in a cell", report.replace('class="is-num">732.0</td>', 'class="is-num">MYR 732.0</td>'), "number alone"],
  ["no caption", report.replace("<caption>Interest by year, before and after the move</caption>", ""), "no <caption>"],
  ["no basis under the table", report.replace(/<\/tfoot><\/table>\s*<p class="amb-basis">[\s\S]*?<\/p>/, "</tfoot></table>"), "no basis"],
  ["section with no heading", report.replace('<h2 class="amb-section">Findings <span class="amb-section__note">three, the most severe first</span></h2>', ""), "no heading"],
  ["section with no id", report.replace('<section class="amb-sec" id="findings">', '<section class="amb-sec">'), "id"],
  ["contents out of step", report.replace('href="#findings"', 'href="#finding"'), "contents link"],
  ["tile with no basis", report.replace(/<span class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate<\/span> Not discounted.<\/span>/, ""), "no basis"],
  ["headline is a label", report.replace(/<h1 class="amb-hero__title">[^<]*<\/h1>/, '<h1 class="amb-hero__title">Refinancing review</h1>'), "states the finding"],
  ["severity word wrong", report.replace('amb-chip--neg">High', 'amb-chip--neg">Severe'), "severity"],
  ["table straight in a section", report.replace(/<div class="amb-stack">(<ol class="amb-findings">[\s\S]*?<\/ol>)<\/div>/, "$1"), "straight in a section"],
  ["a bare link", report.replace("The loan stands at", '<a href="https://example.com">The loan</a> stands at'), "bare link"],
  ["a source in another format", report.replace('Juniper Finance, 14 Mar 2024, "Facility agreement, clause 9.2" (#003)', "Facility agreement (Juniper, 2024)"), "a source reads"],
  ["compare with a fourth column", report.replace('<th scope="col" class="is-num">After</th>', '<th scope="col" class="is-num">After</th><th scope="col" class="is-num">Move</th>'), "three columns"],
  ["two steps in hand", plan.replace('<li class="amb-step">', '<li class="amb-step is-now">'), "is-now"],
  ["a done step with no word", plan.replace('<span class="amb-chip amb-chip--pos">Done</span></li>', "</li>"), "in a word"],
  ["register with no date", plan.replace('<td data-label="Due">14 Nov 2026</td>', '<td data-label="Due">Soon</td>'), "DD Mon YYYY"],
  ["register headings", plan.replace('<th scope="col">Owner</th>', '<th scope="col">Who</th>'), "four headings"],
  ["change mark with no class", plan.replace('<del class="amb-removed">', "<del>"), "change mark"],
  ["timeline with no date", plan.replace('<time class="amb-step__date">01 Dec 2026</time>', ""), "opens with its date"],
  ["stack cell with no label", plan.replace('<td data-label="Owner">Account holder</td>', "<td>Account holder</td>"), "data-label"],
  ["evidence word runs into the next", report.replace(/(amb-claim--unverified">Unverified<\/span>) (<cite)/, "$1$2"), "runs straight"],
  ["two evidence words in a basis", report.replace('Estimate</span> Not discounted.', 'Estimate</span> Not discounted. <span class="amb-claim amb-claim--unverified">Unverified</span> the fee.'), "two evidence words"],
  ["evidence word not first in its basis", report.replace('<span class="amb-claim amb-claim--estimate">Estimate</span> Not discounted.', 'Not discounted. <span class="amb-claim amb-claim--estimate">Estimate</span> so.'), "opens its basis"],
  ["filing number with no source", report.replace("The loan stands at", "By the letter (#999) the loan stands at"), "points at no source"],
  ["source cell of loose words", report.replace(/(amb-claim--assumption">Assumption<\/span><\/td><td data-label="Source">)(?:<cite class="amb-cite">[^<]*<\/cite>|None filed)/, "$1Taken as given"), "under Source"],
  ["verified with no source", report.replace(/(amb-claim--verified">Verified<\/span><\/td><td data-label="Source">)<cite class="amb-cite">[^<]*<\/cite>/, "$1None filed"), "names no source"],
  ["open drawn as a warning", plan.replace('<span class="amb-chip">Open</span>', '<span class="amb-chip amb-chip--warn">Open</span>'), "one word, one look"],
  ["verdict of three words", report.replace('amb-chip--pos">Proceed<', 'amb-chip--pos">Proceed on condition<'), "one or two words"],
  ["step state of four words", plan.replace('<span class="amb-chip">Next</span>', '<span class="amb-chip">Next but not yet</span>'), "three words at most"],
  ["toast nothing shows", report + '\n<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>', "nothing that shows one"],
  ["document in a frame", '<div class="amb-frame">' + report + "</div>", "no .amb-frame"],
  ["dashboard as it stands", dash, null],
  ["chart with no figures as text", dash.replace(/<details class="amb-chart__figures">[\s\S]*?<\/details>/, ""), "no figures as text"],
  ["bar not from zero", dash.replace('y="0" width="0.34"', 'y="100" width="0.34"'), "does not stand on zero"],
  ["bar taller than its figure", dash.replace('height="338"', 'height="400"'), "its figure is 338"],
  ["bar out of its place", dash.replace('x="1.14"', 'x="1.2"'), "its figure is"],
  ["colour written on a mark", dash.replace('<rect class="amb-series-1"', '<rect fill="teal"'), "never from an attribute"],
  ["series that is not the chart's", dash.replace('<rect class="amb-series-2"', '<rect class="amb-series-3"'), "belongs to no figure"],
  ["a bar too few", dash.replace(/<rect class="amb-series-2" x="5.52"[^>]*>/, ""), "one <rect> for each figure"],
  ["legend missing", dash.replace(/<ul class="amb-legend"><li><span class="amb-legend__key amb-series-1"><\/span><span class="amb-legend__name">2026[\s\S]*?<\/ul>/, ""), "a legend missing"],
  ["legend named another way", dash.replace('amb-legend__name">2025<', 'amb-legend__name">Last year<'), "does not match the series"],
  ["line off its figures", dash.replace('points="0.5,41 ', 'points="0.5,44 '), "does not follow its figures"],
  ["axis above zero, unsaid", dash.replace("<li>50</li><li>40</li><li>30</li><li>20</li><li>10</li><li>0</li>", "<li>50</li><li>45</li><li>40</li><li>35</li><li>30</li>"), "does not say so"],
  ["bars on a raised axis", dash.replace("<li>500</li><li>400</li><li>300</li><li>200</li><li>100</li><li>0</li>", "<li>500</li><li>450</li><li>400</li><li>350</li><li>300</li>"), "ends at 0"],
  ["scale in uneven steps", dash.replace("<li>400</li><li>300</li>", "<li>450</li><li>300</li>"), "equal steps"],
  ["figure off the scale", dash.replace("<li>500</li><li>400</li><li>300</li><li>200</li><li>100</li><li>0</li>", "<li>400</li><li>300</li><li>200</li><li>100</li><li>0</li>"), "off the scale"],
  ["viewBox not the data's", dash.replace('viewBox="0 0 6 500"', 'viewBox="0 0 600 500"'), "the data's own"],
  ["drawing not turned", dash.replace('<g transform="translate(0 500) scale(1 -1)">', "<g>"), "right way up"],
  ["bars and a line together", dash.replace('<rect class="amb-series-1" x="0.14"', '<polyline class="amb-series-1" points="0.5,1 1.5,2"/><rect class="amb-series-1" x="0.14"'), "one kind only"],
  ["words inside the drawing", dash.replace('<rect class="amb-series-1" x="0.14"', '<text x="1" y="1">338</text><rect class="amb-series-1" x="0.14"'), "only <g>, <rect> and <polyline>"],
  ["axis a label short", dash.replace("<li>Oct</li>", ""), "labels for 6 points"],
  ["chart title with no unit", dash.replace("Sales by month, MYR '000<span", "Sales by month<span"), "then a comma and the unit"],
  ["chart with no basis", dash.replace(/<p class="amb-basis">[^<]*<span[^>]*>Estimate<\/span> October 2026 is provisional[^<]*<\/p><\/figure>/, "</figure>"), "a chart with no basis"],
  ["share piece longer than its figure", dash.replace('x="206.3" y="0" width="123.8"', 'x="206.3" y="0" width="150"'), "not as long as its figure"],
  ["share piece out of place", dash.replace('x="330.1"', 'x="300"'), "starts where the one before it ends"],
  ["share that is not the figure's", dash.replace('amb-legend__share">50%', 'amb-legend__share">52%'), "its share reads 52%"],
  ["share bar with no figures", dash.replace('<span class="amb-legend__value">206.3</span>', ""), "no figures as text"],
  ["calendar day with no words", dash.replace('<span class="amb-vh">48 orders</span>', ""), "its figure in words"],
  ["calendar with no legend", dash.replace(/<ul class="amb-legend"><li><span class="amb-cal__mark">[\s\S]*?<\/ul>/, ""), "under the calendar"],
  ["calendar week of six days", dash.replace("<td></td><td></td><td></td><td>1<", "<td></td><td></td><td>1<"), "seven <td>"],
  ["provisional with no word", dash.replace("Provisional until October's books close on 20 Nov 2026.</span></div>", "Until October's books close on 20 Nov 2026.</span></div>"), "does not say so"],
  ["two large figures", dash.replace('<div class="amb-tile"><span class="amb-tile__label">Average order', '<div class="amb-tile amb-tile--lead"><span class="amb-tile__label">Average order'), "one tile"],
  ["rates strip with no basis", dash.replace(/<p class="amb-basis">[^<]*<span[^>]*>Assumption<\/span> Indicative rates[^<]*<\/p><\/div>/, "</div>"), "for them all"],
  ["pane with no heading", dash.replace('<h2 class="amb-pane__title">Wholesale brings in half of sales</h2>', ""), "a pane with no heading"],
  ["loose words in the dashboard", dash.replace('<div class="amb-dash">', '<div class="amb-dash"><p class="amb-blurb">A word first.</p>'), "straight in the dashboard"],
  ["dashboard tile with no basis", dash.replace('<span class="amb-basis"><span class="amb-claim amb-claim--verified">Verified</span> Meridian Bank statement, 31 Oct 2026.</span>', ""), "on a dashboard every tile"],
  ["dashboard headline is a label", dash.replace(/<h1 class="amb-hero__title">[^<]*<\/h1>/, '<h1 class="amb-hero__title">Sales dashboard</h1>'), "what the figures say"],
  ["pane of two sizes", dash.replace('class="amb-pane amb-pane--wide"', 'class="amb-pane amb-pane--wide amb-pane--half"'), "two sizes"],
  ["dashboard and document at once", dash.replace('<div class="amb-dash">', '<div class="amb-doc"><div class="amb-doc__body"></div></div><div class="amb-dash">'), "not both"],
  ["dashboard with a chart of nine points", swap(nine("W")), null],
  ["axis labels too long for nine points", swap(nine("Wk ")), "three when there are more than eight"],
  ["a figure with no comma in the table", dash.replace('<td class="is-num">338.0</td>', '<td class="is-num">1338.0</td>'), "without its comma"],
  ["a column of mixed decimal places", dash.replace('<td class="is-num">338.0</td>', '<td class="is-num">338</td>'), "different numbers of decimal places"],
  ["a scale with no comma", dash.replace("<li>500</li><li>400</li><li>300</li><li>200</li><li>100</li><li>0</li>", "<li>5000</li><li>4000</li><li>3000</li><li>2000</li><li>1000</li><li>0</li>"), "without its comma"],
  ["a comma in a bar's height", dash.replace('height="338"', 'height="3,38"'), "and its figure is"],
  ["the raised class on an axis from zero", dash.replace('<div class="amb-chart__plot">', '<div class="amb-chart__plot amb-chart__plot--raised">').replace('<div class="amb-chart__plot">', '<div class="amb-chart__plot amb-chart__plot--raised">'), "take the class off"],
  ["a raised axis with no class", dash.replace("<li>50</li><li>40</li><li>30</li><li>20</li><li>10</li><li>0</li>", "<li>50</li><li>45</li><li>40</li><li>35</li><li>30</li>"), "amb-chart__plot--raised"],
  ["share figures of mixed decimal places", dash.replace('<span class="amb-legend__value">20.6</span>', '<span class="amb-legend__value">20.60</span>'), "different numbers of decimal places"],
  ["a coloured move in a rates strip", dash.replace('amb-muted">75 bp lower', 'amb-pos">75 bp lower'), "a move in a rates strip is coloured"],
  ["dashboard in a frame", '<div class="amb-frame">' + dash + "</div>", "no .amb-frame"],
];
let wrong = 0;
const STANDING = CASES.filter((c) => c[2] === null).length;
for (const [name, html, expect] of CASES) {
  const f = resolve(WORK, "case.body.html");
  writeFileSync(f, html, "utf8");
  let out = "", ok = true;
  try { out = execFileSync(process.execPath, [resolve(ROOT, "scripts", "build-page.mjs"), f, resolve(WORK, "case.html"), "Case"], { encoding: "utf8" }); } catch (e) { ok = false; out = e.stdout; }
  const fails = out.split("\n").filter((l) => l.includes("FAIL") && !l.includes("to put right"));
  const good = expect === null ? ok : !ok && fails.some((l) => l.includes(expect)) && html !== report && html !== plan && html !== dash;
  if (!good) wrong++;
  if (!good || process.argv.includes("--all")) console.log(`  ${good ? "ok   " : "FAIL "} ${name}: ${ok ? "built" : fails.length + " refusal(s): " + fails.map((l) => l.replace("  FAIL  ", "").slice(0, 150)).join(" || ")}`);
}
rmSync(WORK, { recursive: true });
console.log(wrong ? `  FAIL  ${wrong} of ${CASES.length} cases did not go as expected` : `  ok    ${CASES.length} cases: the ${STANDING} pages that stand build, and each of ${CASES.length - STANDING} faults is refused by name`);
process.exit(wrong ? 1 : 0);
