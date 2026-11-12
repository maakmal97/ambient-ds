/* Proves the page builder's rules for a document. Takes the two finished documents of the specimen,
 * which the builder passes, breaks each one way at a time, and expects the refusal that names the
 * fault. A rule that stops refusing, or a finished document that stops passing, fails the run.
 *   node scripts/prove-rules.mjs   (after npm run build) */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), WORK = mkdtempSync(resolve(tmpdir(), "amb-prove-"));
const body = (f) => /(<div class="amb-shell"[\s\S]*<\/div>)\s*<script src="\.\/audit/.exec(readFileSync(resolve(ROOT, "specimen", f + ".html"), "utf8"))[1];
const report = body("report"), plan = body("plan");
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
];
let wrong = 0;
for (const [name, html, expect] of CASES) {
  const f = resolve(WORK, "case.body.html");
  writeFileSync(f, html, "utf8");
  let out = "", ok = true;
  try { out = execFileSync(process.execPath, [resolve(ROOT, "scripts", "build-page.mjs"), f, resolve(WORK, "case.html"), "Case"], { encoding: "utf8" }); } catch (e) { ok = false; out = e.stdout; }
  const fails = out.split("\n").filter((l) => l.includes("FAIL") && !l.includes("to put right"));
  const good = expect === null ? ok : !ok && fails.some((l) => l.includes(expect)) && html !== report && html !== plan;
  if (!good) wrong++;
  if (!good || process.argv.includes("--all")) console.log(`  ${good ? "ok   " : "FAIL "} ${name}: ${ok ? "built" : fails.length + " refusal(s): " + fails.map((l) => l.replace("  FAIL  ", "").slice(0, 150)).join(" || ")}`);
}
rmSync(WORK, { recursive: true });
console.log(wrong ? `  FAIL  ${wrong} of ${CASES.length} cases did not go as expected` : `  ok    ${CASES.length} cases: the two finished documents build, and each of ${CASES.length - 2} faults is refused by name`);
process.exit(wrong ? 1 : 0);
