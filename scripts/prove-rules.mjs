/* Proves the page builder's rules for a document, a page of data, a deck, a paper and a work screen. Takes the finished pages
 * of the specimen (two documents, a dashboard, a deck and a paper), which the builder passes, breaks each one way at
 * a time, and expects the refusal that names the fault. A rule that stops refusing, or a finished document that stops passing, fails the run.
 *   node scripts/prove-rules.mjs   (after npm run build) */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), WORK = mkdtempSync(resolve(tmpdir(), "amb-prove-"));
const body = (f) => /(<div class="amb-shell"[\s\S]*<\/div>)\s*<script src="\.\/audit/.exec(readFileSync(resolve(ROOT, "specimen", f + ".html"), "utf8"))[1];
const report = body("report"), plan = body("plan"), dash = body("dashboard"), deck = body("deck"), paper = body("paper");
/* the work screen is the whole window: its shell, its sheet and its toast */
const work = /(<div class="amb-shell amb-shell--rail"[\s\S]*<\/div>)\s*<script src="\.\/audit/.exec(readFileSync(resolve(ROOT, "specimen", "work.html"), "utf8"))[1];
/* the paper's cover, to take away or to set inside the sheet */
const COVER = /<header class="amb-hero amb-hero--doc amb-hero--cover[\s\S]*?<\/header>\n/;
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
  ["deck as it stands", deck, null],
  ["a slide outside the deck", deck.replace('<div class="amb-deck">', '<section class="amb-slide"><div class="amb-slide__face"></div></section><div class="amb-deck">'), "a slide outside a deck"],
  ["first slide not the cover", deck.replace("amb-slide amb-slide--cover", "amb-slide"), "the first slide is not the cover"],
  ["a second cover", deck.replace("amb-slide amb-slide--break", "amb-slide amb-slide--cover"), "a second cover"],
  ["mesh on a slide that is not the cover", deck.replace('<section class="amb-slide"><div class="amb-slide__face">', '<section class="amb-slide"><div class="amb-slide__face amb-mesh">'), "only the cover's face does"],
  ["slide with no face", deck.replace('<section class="amb-slide"><div class="amb-slide__face">', '<section class="amb-slide"><div class="amb-stack">'), "holds one thing, its face"],
  ["cover's title is a label", deck.replace(/<h1 class="amb-hero__title">[^<]*<\/h1>/, '<h1 class="amb-hero__title">Refinancing review</h1>'), "states the finding"],
  ["something else on the cover", deck.replace('<p class="amb-hero__time">', '<p class="amb-blurb">A word more.</p><p class="amb-hero__time">'), "on the cover stand only"],
  ["slide's title is a label", deck.replace("Interest falls most while the balance is highest", "The figures"), "says what the slide shows"],
  ["three parts in a slide's body", deck.replace('<ol class="amb-steps">', '<p class="amb-blurb">One.</p><p class="amb-blurb">Two.</p><ol class="amb-steps">'), "holds 3 parts"],
  ["two side by side, with one part", deck.replace('<div class="amb-slide__body">\n<ol class="amb-steps">', '<div class="amb-slide__body amb-slide__body--two">\n<ol class="amb-steps">'), "exactly two"],
  ["a table of seven lines on a slide", deck.replace(/<tr><th scope="row">DSCR in 2027, x<\/th>.*?<\/tr>/, (r) => r.repeat(5)), "five at most beside another part"],
  ["four tiles under a verdict on a slide", deck.replace('<div class="amb-tiles">', '<div class="amb-tiles">' + '<div class="amb-tile"><span class="amb-tile__label">More</span><span class="amb-tile__figure">1</span><span class="amb-basis">Counted.</span></div>'), "three tiles at most beside"],
  ["five steps beside another part on a slide", deck.replace('<ol class="amb-steps">', '<ol class="amb-steps">' + '<li class="amb-step"><span class="amb-step__title">One more</span></li>').replace('<ol class="amb-steps">', '<p class="amb-prose">A line beside the steps.</p><ol class="amb-steps">'), "four at most beside another part"],
  ["four findings on a slide", deck.replace('<ol class="amb-steps">', '<div class="amb-findings">' + '<div class="amb-finding"><span class="amb-finding__title">One thing found</span></div>'.repeat(4) + '</div><ol class="amb-steps">'), "three at most on a slide"],
  ["Verified with nothing to check it against, on a slide", deck.replace("Offer letter, 03 Nov 2026.</span>", "The offer letter.</span>"), "Verified with nothing to check it against"],
  ["Verified with nothing to check it against, on a sheet", paper.replace("Offer letter, 03 Nov 2026 (#014)</span>", "The offer letter.</span>"), "Verified with nothing to check it against"],
  ["a filing number outside its brackets", paper.replace("Offer letter, 03 Nov 2026 (#014)</span>", "Offer letter, 03 Nov 2026, #014</span>"), "a filing number written loose"],
  ["a source that carries no date, said so", report.replace('Sample Legal LLP, 30 Oct 2026, "Refinancing, legal fees" (#015)', 'Sample Legal LLP, undated, "Refinancing, legal fees" (#015)'), null],
  ["a timeline date with one digit for its day", plan.replace('amb-step__date">0', 'amb-step__date">'), "two digits for the day"],
  ["six steps on a slide", deck.replace('<ol class="amb-steps">', '<ol class="amb-steps">' + '<li class="amb-step"><span class="amb-step__title">One more</span></li>'.repeat(2)), "five at most"],
  ["a chart's figures open on a slide", deck.replace('<details class="amb-chart__figures">', '<details class="amb-chart__figures" open>'), "stays shut"],
  ["slide tile with no basis", deck.replace('<span class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> Not discounted.</span>', ""), "on a slide every tile"],
  ["slide chart with no basis", deck.replace(/<p class="amb-basis">[^<]*<span[^>]*>Estimate<\/span> On the balance[^<]*<\/p><\/figure>/, "</figure>"), "a chart with no basis"],
  ["feet that differ", deck.replace("<span>Draft, 13 Nov 2026</span></footer>", "<span>Final, 20 Nov 2026</span></footer>"), "one running foot"],
  ["a foot of one span", deck.replace("<span>Draft, 13 Nov 2026</span></footer>", "</footer>"), "foot is two spans"],
  ["a break that holds something else", deck.replace('<p class="amb-hero__sub">What the loan costs now', '<p class="amb-blurb">What the loan costs now'), "a section break, holds only"],
  ["a deck and a section at once", deck.replace('<div class="amb-deck">', '<section class="amb-sec" id="more"><h2 class="amb-section">More</h2><p class="amb-blurb">Words.</p></section><div class="amb-deck">'), "one only"],
  ["deck in a frame", '<div class="amb-frame">' + deck + "</div>", "no .amb-frame"],
  ["toast nothing shows, on a deck", deck + '\n<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>', "a deck carries the toast only"],
  ["paper as it stands", paper, null],
  ["paper with its headline inside and no cover", paper.replace(COVER, "").replace('</header>\n<div class="amb-doc">', "</header>\n" + COVER.exec(paper)[0].replace(" amb-hero--cover", "") + '<div class="amb-doc">'), null],
  ["running head of one span", paper.replace("<span>Draft, 13 Nov 2026</span></header>", "</header>"), "running head is two spans"],
  ["running head with no date", paper.replace("<span>Draft, 13 Nov 2026</span></header>", "<span>Draft</span></header>"), "DD Mon YYYY"],
  ["a chart's figures shut on a paper", paper.replace('<details class="amb-chart__figures" open>', '<details class="amb-chart__figures">'), "keeps its figures shut"],
  ["a button on a paper", paper.replace('<div class="amb-stack"><ol class="amb-findings">', '<div class="amb-stack"><button type="button" class="amb-pill">Copy</button><ol class="amb-findings">'), "nothing on paper can be pressed"],
  ["a cover that is not a headline", paper.replace("amb-hero amb-hero--doc amb-hero--cover", "amb-hero amb-hero--cover"), "a cover is the headline"],
  ["a cover and a headline inside", paper.replace('</header>\n<div class="amb-doc">', '</header>\n<header class="amb-hero amb-hero--doc amb-mesh"><p class="amb-hero__sub">Again.</p></header>\n<div class="amb-doc">'), "a cover and a headline inside"],
  ["paper with no headline", paper.replace(COVER, ""), "a paper with no headline"],
  ["first section asks for a new page", paper.replace('<section class="amb-sec" id="decision">', '<section class="amb-sec amb-sec--page" id="decision">'), "the first section asks"],
  ["something before the running head", paper.replace('<div class="amb-paper">\n<header class="amb-paper__head">', '<div class="amb-paper">\n<p class="amb-blurb">First.</p><header class="amb-paper__head">'), "holds, in this order"],
  ["a new page asked for outside a paper", report.replace('<section class="amb-sec" id="findings">', '<section class="amb-sec amb-sec--page" id="findings">'), "outside a paper"],
  ["a running head outside a paper", report.replace('<div class="amb-doc">', '<header class="amb-paper__head"><span>Whose</span><span>Draft, 13 Nov 2026</span></header><div class="amb-doc">'), "a running head outside a paper"],
  ["work screen as it stands", work, null],
  ["an approval with a rule down its edge", work.replace('<article class="amb-task">\n<div class="amb-task__head"><span class="amb-task__kind">Approval', '<article class="amb-task amb-task--warn">\n<div class="amb-task__head"><span class="amb-task__kind">Approval'), "rule down its edge"],
  ["an approval whose quiet pill approves", work.replace('class="amb-pill amb-pill--sm" data-amb-open', 'class="amb-pill amb-pill--sm amb-pill--quiet" data-amb-open'), "The small pill approves"],
  ["a large pill on a task", work.replace('class="amb-pill amb-pill--sm" data-amb-open', 'class="amb-pill" data-amb-open'), "louder than its figure"],
  ["an approval with controls and a decision", work.replace(">Refuse</button></div>", '>Refuse</button></div><p class="amb-task__decided"><span class="amb-chip amb-chip--pos">Approved</span>By the desk lead</p>'), "at once"],
  ["an approval with no figures", work.replace(/<div class="amb-task__figures">.*?<\/div><\/div>\n/, ""), "figures that decide it"],
  ["money with no comma on a task", work.replace("MYR</span> 4,944.00", "MYR</span> 4944.00"), "money is the code"],
  ["a to-do's state not one of four", work.replace('amb-chip amb-chip--neg">Overdue', 'amb-chip amb-chip--neg">Late'), "a to-do's state reads"],
  ["a to-do's rule against its word", work.replace("amb-task amb-task--neg", "amb-task amb-task--warn"), "drawn another way"],
  ["a to-do with two controls", work.replace(">Send a reminder</button>", '>Send a reminder</button><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Call</button>'), "two controls"],
  ["an item that waits, not one tap", work.replace('<li><button type="button" class="amb-row">', '<li><div class="amb-row">'), "one tap"],
  ["an age written long", work.replace(">12 min<", ">12 min ago<"), "an age reads"],
  ["a journal out of order", work.replace('datetime="2026-11-14T14:12">14 Nov 2026, 14:12</time><span class="amb-journal__ref">', 'datetime="2026-11-14T08:12">14 Nov 2026, 08:12</time><span class="amb-journal__ref">'), "newest first"],
  ["a journal's time written two ways", work.replace(">14 Nov 2026, 09:40<", ">14 Nov 2026, 9:40<"), "the same moment both ways"],
  ["a line said to be read", work.replace('amb-msg__state">Sent<', 'amb-msg__state">Read<'), "never whether it was read"],
  ["a line not sent with no way to send it again", work.replace(/<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet"[^>]*>Send again<\/button>/, ""), "a line not sent"],
  ["a line of theirs with a state", work.replace('<span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time>', '<span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time><span class="amb-msg__state">Sent</span>'), "only a line of mine"],
  ["a box to write in with no name", work.replace(' aria-label="A message to Harbour Mart"', ""), "a box to write in"],
  ["a code as a number", work.replace('amb-input--code" id="otp-sheet" type="text"', 'amb-input--code" id="otp-sheet" type="number"'), "drops a code's first zero"],
  ["a code with a maxlength", work.replace('amb-input--code" id="otp-sheet" type="text"', 'amb-input--code" id="otp-sheet" type="text" maxlength="6"'), "cut short"],
  ["a stepper with no max", work.replace(' max="140"', ""), "a min, a max"],
  ["a stepper's control called Minus", work.replace('aria-label="Ten bags fewer"', 'aria-label="Minus"'), "never Minus"],
  ["a select with no chevron", work.replace(/(<\/select>)<svg[^>]*><use href="#amb-chevron"\/><\/svg>/, "$1"), "then its chevron"],
  ["filters with none pressed", work.replace('aria-pressed="true">All', 'aria-pressed="false">All'), "0 filters pressed"],
  ["a filter with no count", work.replace('Approvals <span class="amb-segment__count">1</span>', "Approvals"), "a filter with no count"],
  ["a choice with none chosen", work.replace('value="transfer" checked>', 'value="transfer">'), "none chosen"],
  ["a choice of two names", work.replace('name="work-pay" value="account"', 'name="work-pay-2" value="account"'), "different names"],
  ["a settings row of two controls", work.replace('aria-label="Tell Harbour Mart when it leaves" checked>', 'aria-label="Tell Harbour Mart when it leaves" checked><input class="amb-switch" type="checkbox" role="switch" aria-label="And by text">'), "at most one control"],
  ["a danger row that is not last", work.replace(">Cancel this order</button></li>", '>Cancel this order</button></li>\n<li><button type="button" class="amb-action">Print this order</button></li>'), "stands last"],
  ["an approval with three figures", work.replace('<span class="amb-stat__label">Margin</span>', '<span class="amb-stat__label">Margin</span><span class="amb-stat__value">6.3%</span></div><div class="amb-stat"><span class="amb-stat__label">Under the list</span>'), "three figures"],
  ["a decided approval counted as waiting", work.replace(">Refuse</button></div>", ">Refuse</button></div>\n</article>\n" + '<article class="amb-task"><div class="amb-task__head"><span class="amb-task__kind">Approval</span></div><h3 class="amb-task__title">Order 0415</h3><div class="amb-task__figures"><div class="amb-stat"><span class="amb-stat__label">Value</span><span class="amb-stat__value">MYR 13,350.00</span></div></div><p class="amb-task__text">At the list price.</p><p class="amb-task__decided"><span class="amb-chip amb-chip--pos">Approved</span>By the desk lead</p>').replace('All <span class="amb-segment__count">6</span>', 'All <span class="amb-segment__count">7</span>'), "All reads 7 and 6 things wait"],
  ["a sheet in another mood than its shell", work.replace('<dialog class="amb-sheet" data-mood="flare"', '<dialog class="amb-sheet"'), "takes no mood from it"],
  ["a stack inside a stack", work.replace('<h2 class="amb-section">To do</h2>', '<h2 class="amb-section">To do</h2><div class="amb-stack">').replace('<h2 class="amb-section">Waiting for an answer</h2>', '</div><h2 class="amb-section">Waiting for an answer</h2>'), "a stack inside a stack"],
  ["a settings head of a sentence", work.replace(">This order</h3>", ">Everything about this order</h3>"), "one to three words"],
  ["paper in a frame", '<div class="amb-frame">' + paper + "</div>", "no .amb-frame"],
];
let wrong = 0;
const STANDING = CASES.filter((c) => c[2] === null).length;
for (const [name, html, expect] of CASES) {
  const f = resolve(WORK, "case.body.html");
  writeFileSync(f, html, "utf8");
  let out = "", ok = true;
  try { out = execFileSync(process.execPath, [resolve(ROOT, "scripts", "build-page.mjs"), f, resolve(WORK, "case.html"), "Case"], { encoding: "utf8" }); } catch (e) { ok = false; out = e.stdout; }
  const fails = out.split("\n").filter((l) => l.includes("FAIL") && !l.includes("to put right"));
  const good = expect === null ? ok : !ok && fails.some((l) => l.includes(expect)) && ![report, plan, dash, deck, paper, work].includes(html);
  if (!good) wrong++;
  if (!good || process.argv.includes("--all")) console.log(`  ${good ? "ok   " : "FAIL "} ${name}: ${ok ? "built" : fails.length + " refusal(s): " + fails.map((l) => l.replace("  FAIL  ", "").slice(0, 150)).join(" || ")}`);
}
rmSync(WORK, { recursive: true });
console.log(wrong ? `  FAIL  ${wrong} of ${CASES.length} cases did not go as expected` : `  ok    ${CASES.length} cases: the ${STANDING} pages that stand build, and each of ${CASES.length - STANDING} faults is refused by name`);
process.exit(wrong ? 1 : 0);
