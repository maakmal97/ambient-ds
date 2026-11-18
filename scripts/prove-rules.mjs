/* Proves the page builder's rules for a document, a page of data, a deck, a paper, a work screen and a stay brief. Takes the finished pages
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
const report = body("report"), plan = body("plan"), dash = body("dashboard"), deck = body("deck"), paper = body("paper"), stay = body("stay");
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
/* the work screen with a kind on a chip in the approval's head and on a ringed thumb in the inbox (0.7), and its foot and its box to write in */
const HEAD = '<div class="amb-task__head"><span class="amb-task__kind">Approval</span></div>', TP = '<span class="amb-thumb" aria-hidden="true">TP</span>';
const kinded = work.replace(HEAD, HEAD.replace("</div>", '<span class="amb-chip amb-kind-2"><span class="amb-chip__dot"></span>Oil</span></div>')).replace(TP, '<span class="amb-thumb amb-thumb--ring amb-kind-2" aria-hidden="true">TP</span>');
const foot = /<div class="amb-foot">[\s\S]*?<\/div>/.exec(work)[0], compose = /<form class="amb-compose">[\s\S]*?<\/form>/.exec(work)[0];
/* what may stand between the hero and the panes, for both: the filters, or a notice, in a stack of their own */
const filters = /<div class="amb-segment amb-segment--wrap"[\s\S]*?<\/div>/.exec(work)[0], PANES = '<div class="amb-split amb-split--panes">';
const abovePanes = (inner) => work.replace(PANES, `<div class="amb-stack">${inner}</div>\n${PANES}`);
/* 0.7.2, the Salt apps' move: the parts as the specimen shows them, put into the work screen's order */
const INDEX = readFileSync(resolve(ROOT, "specimen", "index.html"), "utf8"), cut = (re) => re.exec(INDEX)[0];
const WEEKFIG = cut(/<figure class="amb-chart"><figcaption class="amb-chart__title">Open hours[\s\S]*?<\/figure>/), RATE = cut(/<fieldset class="amb-rating">[\s\S]*?<\/fieldset>/);
const SHOWN = cut(/<p class="amb-rating amb-rating--shown">[\s\S]*?<\/p>/), LG = cut(/<span class="amb-thumb amb-thumb--ring amb-thumb--mark amb-kind-2 amb-thumb--lg"[\s\S]*?<\/span><\/span>/);
const MARKROWS = cut(/<ul class="amb-list amb-list--ruled">\n<li class="amb-row"><span class="amb-thumb amb-thumb--ring amb-thumb--mark[\s\S]*?<\/ul>/);
const SIZE = cut(/<div class="amb-field"><label class="amb-field__label" for="size-part">[\s\S]*?<\/span><\/div>/);
const BAGS = '<div class="amb-field"><label class="amb-field__label" for="work-bags">';
/* 0.7.3: the call beside its bell in the work screen's bar, and the shell held to the page */
const CALLBAR = cut(/<div class="amb-appbar"><button type="button" class="amb-circle" aria-label="Home">[\s\S]*?<\/div><\/div>/), CALL = /<button type="button" class="amb-pill amb-pill--bar"[\s\S]*?<\/button>/.exec(CALLBAR)[0];
const SEARCH = /<div class="amb-appbar">[\s\S]*?<\/div>/.exec(work)[0];
/* 0.7.29: a slider, the owner's word on Salt Admin's customer % */
const SLIDE = '<div class="amb-field amb-slider"><span class="amb-slider__head"><label class="amb-field__label" for="start">Starting price</label><output class="amb-slider__value" for="start">+30%</output></span>\n<input class="amb-slider__input" id="start" type="range" min="-100" max="100" step="5" value="30" data-amb-unit="%" aria-valuetext="+30%">\n<span class="amb-slider__ends" aria-hidden="true"><span>-100%</span><span>+100%</span></span></div>';
const salted = work.replace(BAGS, [WEEKFIG, RATE, SHOWN, LG, MARKROWS, SIZE, SLIDE].join("\n") + "\n" + BAGS).replace(SEARCH, CALLBAR).replace('class="amb-shell amb-shell--rail"', 'class="amb-shell amb-shell--rail amb-shell--page"');
/* 0.7.4: questions that open, a group of their own under the order's settings */
const HELP = cut(/<div class="amb-settings">\n<h3 class="amb-settings__head">Help<\/h3>[\s\S]*?<\/ul>\n<p class="amb-settings__foot">[^<]*<\/p>\n<\/div>/);
const Q1 = /<li><details class="amb-disclose"[\s\S]*?<\/li>/.exec(HELP)[0], SETFOOT = '<p class="amb-settings__foot">A cancelled order stays in the journal, with who cancelled it.</p>\n</div>';
const salt = (a, b) => salted.replace(SETFOOT, SETFOOT + "\n" + HELP).replace(a, b);
/* 0.7.5: the work screen's panes in the one place shown, a save bar over its tab bar, and a to-do to Watch */
const PANES5 = '<div class="amb-split amb-split--panes">', HIDDEN = '<div class="amb-place" hidden><div class="amb-stack"><p class="amb-empty">No group orders open.</p></div></div>';
const PLACED = work.replace(PANES5, HIDDEN + '\n<div class="amb-place">\n' + PANES5).replace("</main>", "</div>\n</main>");
const SAVEBAR = '<div class="amb-savebar"><span class="amb-savebar__text">2 approvals ticked</span><button type="button" class="amb-pill amb-pill--accent amb-pill--sm">Confirm</button></div>';
const DOCK = '<div class="amb-dock"><nav class="amb-tabbar"', unfooted = work.replace(foot, ""), SAVED = unfooted.replace(DOCK, '<div class="amb-dock">' + SAVEBAR + '<nav class="amb-tabbar"');
const WARN = '<article class="amb-task amb-task--warn">', WATCH = '<article class="amb-task">\n<div class="amb-task__head"><span class="amb-task__kind">To do</span><span class="amb-chip">Watch</span></div>\n<h3 class="amb-task__title">Kite Grocers is a day past its usual order</h3>\n<p class="amb-task__text">Nothing to do yet.</p>\n</article>\n';
const WATCHED = work.replace(WARN, WATCH + WARN), DIM = 'aria-pressed="false" aria-disabled="true">Group orders <span class="amb-segment__count">0</span>';
/* 0.7.6: the work screen's choice with a lead glyph on each option */
const MARK6 = '<span class="amb-option__mark" aria-hidden="true"></span>', G6 = (g) => '<svg class="amb-icon amb-option__glyph" aria-hidden="true"><use href="#amb-' + g + '"/></svg>';
const GLYPHED = work.replace(MARK6, MARK6 + G6("bank")).replace(new RegExp(MARK6 + '(?!<svg)'), MARK6 + G6("card"));
/* 0.7.8: the panes three places deep, a hidden part at every step; and a split that is itself one part of a place */
const SEG9 = '<div class="amb-segment" role="group" aria-label="Parts"><button type="button" class="amb-segment__opt" aria-pressed="true">Open</button><button type="button" class="amb-segment__opt" aria-pressed="false">Payments</button></div>';
const H8 = (n) => '<div class="amb-place" hidden><div class="amb-stack"><p class="amb-empty">' + n + '</p></div></div>';
const NESTED = work.replace(PANES5, H8("Shop") + '<div class="amb-place">' + H8("Payments") + '<div class="amb-place">' + H8("Ended") + '<div class="amb-place"> ' + PANES5).replace("</main>", "</div></div></div> " + H8("Messages") + "</main>");
const PARTED = work.replace(PANES5, '<div class="amb-place"><div class="amb-place">' + H8("Ledger check") + " " + PANES5).replace("</main>", H8("Group orders") + "</div></div> " + H8("Shop") + "</main>");
/* 0.7.12: a fold of size rows in the open record */
const FOLD12 = '<details class="amb-disclose amb-disclose--fold"><summary class="amb-disclose__head"><h3 class="amb-disclose__title">Prices by size</h3><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><div class="amb-disclose__body"><ul class="amb-list amb-list--ruled amb-list--full"><li><button type="button" class="amb-row"><span class="amb-row__text"><span class="amb-row__title">1 bag</span></span><span class="amb-row__trail"><span class="amb-row__amount">MYR 44.50</span></span></button></li></ul></div></details>';
const FOLDED = work.replace(foot, FOLD12 + foot);
const CASES = [
  ["a fold of rows in a record", FOLDED, null],
  ["a fold without amb-disclose", FOLDED.replace('class="amb-disclose amb-disclose--fold"', 'class="amb-disclose--fold"'), "a fold is"],
  ["a fold on a paper", paper.replace('<div class="amb-stack">', '<div class="amb-stack">' + FOLD12), "a row that opens on a paper"],
  ["a fold inside a fold", FOLDED.replace('<div class="amb-disclose__body"><ul', '<div class="amb-disclose__body"><div class="amb-stack">' + FOLD12.replace("Prices by size", "Inner") + '</div><ul'), "a fold inside a fold"],
  ["a fold with a pill as it stands", FOLDED.replace("</ul></div></details>", '</ul><button type="button" class="amb-pill amb-pill--quiet">Order this size</button></div></details>'), null],
  ["a fold with no chevron", FOLDED.replace(/<svg class="amb-icon amb-icon--sm amb-disclose__mark"[\s\S]*?<\/svg><\/summary>/, "</summary>"), "ends with its chevron"],
  ["a control in a fold's head", FOLDED.replace('Prices by size</h3>', 'Prices by size</h3><button type="button" class="amb-pill amb-pill--sm">Edit</button>'), "a control in a fold's head"],
  ["a fold with no body", FOLDED.replace(/<div class="amb-disclose__body">[\s\S]*?<\/ul><\/div>/, ""), "one <div class=\"amb-disclose__body\">"],
  ["a fold outside a stack", FOLDED.replace(FOLD12 + foot, foot).replace(foot, foot).replace('<div class="amb-split amb-split--panes">', FOLD12 + '<div class="amb-split amb-split--panes">'), "a fold stands in a stack"],
  ["places three deep as they stand", NESTED, null],
  ["a split that is one part of a place", PARTED, null],
  ["a hidden split beside the part shown", PARTED.replace(PANES5, PANES5.replace('panes">', 'panes" hidden>')).replace(H8("Group orders"), H8("Group orders").replace(" hidden", "")), null],
  ["panes in a hidden place beside the place shown", NESTED.replace(H8("Shop") + '<div class="amb-place">', H8("Shop").replace(" hidden", "") + '<div class="amb-place" hidden>'), null],
  ["panes under a hidden middle place", NESTED.replace(H8("Payments") + '<div class="amb-place">', H8("Payments").replace(" hidden", "") + '<div class="amb-place" hidden>'), null],
  ["filters before a place rather than the split", PARTED.replace('<div class="amb-place"><div class="amb-place">', '<div class="amb-place"><div class="amb-segment amb-segment--wrap" role="group" aria-label="Show"><button type="button" class="amb-segment__opt" aria-pressed="true">All <span class="amb-segment__count">6</span></button><button type="button" class="amb-segment__opt" aria-pressed="false">Paid <span class="amb-segment__count">0</span></button><button type="button" class="amb-segment__opt" aria-pressed="false">Owed <span class="amb-segment__count">6</span></button></div><div class="amb-place">'), "straight before the split"],
  ["a place whose one part, the split, is hidden", PLACED.replace(PANES5, PANES5.replace('panes">', 'panes" hidden>')), "0 parts of a place shown"],
  ["a place's own segment before its parts", NESTED.replace(H8("Payments"), SEG9 + H8("Payments")), null],
  ["two segments before a place's parts", NESTED.replace(H8("Payments"), SEG9 + SEG9 + H8("Payments")), "only straight before its child places"],
  ["a segment after one of a place's parts", NESTED.replace(H8("Payments"), H8("Payments") + SEG9), "only straight before its child places"],
  ["a place four deep", NESTED.replace(PANES5, '<div class="amb-place">' + PANES5).replace("</div></div></div> " + H8("Messages"), "</div></div></div></div> " + H8("Messages")), "a place four deep"],
  ["two parts of a place shown", NESTED.replace(H8("Ended"), H8("Ended").replace(" hidden", "")), "2 parts of a place shown"],
  ["no part of a shown place shown", PARTED.replace(PANES5, PANES5.replace('panes">', 'panes" hidden>')), "0 parts of a place shown"],
  ["something shown after the split in a place", PARTED.replace(H8("Group orders"), '<div class="amb-stack"><p class="amb-empty">After.</p></div>' + H8("Group orders")), "after the hero and last"],
  ["a split that is a place", PARTED.replace(PANES5, PANES5.replace('class="amb-split', 'class="amb-place amb-split')), "a split that is a place"],
  ["a choice whose options lead with a glyph", GLYPHED, null],
  ["a glyph on one option only", work.replace(MARK6, MARK6 + G6("bank")), "lead with a glyph and some do not"],
  ["a glyph a reader hears", GLYPHED.replace(G6("bank"), G6("bank").replace(' aria-hidden="true"', "")), "hidden from a reader"],
  ["a glyph before its mark", GLYPHED.replace(MARK6 + G6("bank"), G6("bank") + MARK6), "straight after its mark"],
  ["a glyph styled a colour", GLYPHED.replace(G6("bank"), G6("bank").replace("<use ", '<use style="fill:#c00" ')), "drawn in the ink"],
  ["a glyph in a colour of its own", GLYPHED.replace(G6("bank"), G6("bank").replace("<use ", '<use fill="#c00" ')), "drawn in the ink"],
  ["places as they stand", PLACED, null],
  ["two places shown", PLACED.replace('<div class="amb-place" hidden>', '<div class="amb-place">'), "2 places shown"],
  ["no place shown", PLACED.replace('<div class="amb-place">\n' + PANES5, '<div class="amb-place" hidden>\n' + PANES5), "0 places shown"],
  ["a stack beside the places", PLACED.replace(HIDDEN, '<div class="amb-stack"><p class="amb-empty">Loose.</p></div>' + HIDDEN), "only places"],
  ["a place outside the screen", work.replace(foot, '<div class="amb-place"></div>' + foot), "a place outside the screen"],
  ["panes not last in their place", PLACED.replace("</div>\n</main>", '<div class="amb-stack"><p class="amb-empty">After.</p></div>\n</div>\n</main>'), "after the hero and last"],
  ["a save bar over the tab bar as it stands", SAVED, null],
  ["a save bar under the tab bar", unfooted.replace("</nav>", "</nav>" + SAVEBAR), "over the tab bar"],
  ["a save bar that replaces the rail's tab bar", SAVED.replace(/<nav class="amb-tabbar"[\s\S]*?<\/nav>/, ""), "replaces the tab bar"],
  ["a save bar and a foot", work.replace(DOCK, '<div class="amb-dock">' + SAVEBAR + '<nav class="amb-tabbar"'), "a save bar and a foot"],
  ["a save bar beside a mini bar", unfooted.replace(DOCK, '<div class="amb-dock">' + cut(/<div class="amb-mini">[\s\S]*?<\/button><\/div>/) + SAVEBAR + '<nav class="amb-tabbar"'), "a save bar and a mini bar"],
  ["a hidden save bar beside a foot", work.replace(DOCK, '<div class="amb-dock">' + SAVEBAR.replace('class="amb-savebar"', 'class="amb-savebar" hidden') + '<nav class="amb-tabbar"'), null],
  ["a hidden save bar beside a mini bar", unfooted.replace(DOCK, '<div class="amb-dock">' + cut(/<div class="amb-mini">[\s\S]*?<\/button><\/div>/) + SAVEBAR.replace('class="amb-savebar"', 'class="amb-savebar" hidden') + '<nav class="amb-tabbar"'), null],
  ["a save bar beside a hidden mini bar", unfooted.replace(DOCK, '<div class="amb-dock">' + cut(/<div class="amb-mini">[\s\S]*?<\/button><\/div>/).replace('class="amb-mini"', 'class="amb-mini" hidden') + SAVEBAR + '<nav class="amb-tabbar"'), null],
  ["a save bar outside the dock", unfooted.replace(BAGS, SAVEBAR + BAGS), "a save bar outside the dock"],
  ["a dimmed option pressed", work.replace(DIM, DIM.replace('aria-pressed="false"', 'aria-pressed="true"')), "a dimmed option pressed"],
  ["a dimmed option that counts", work.replace(DIM, DIM.replace(">0<", ">2<")), "counts 2"],
  ["a dimmed option disabled", work.replace(DIM, DIM.replace('aria-disabled="true"', "disabled")), "never disabled"],
  ["a to-do to Watch as it stands", WATCHED, null],
  ["a to-do to Watch with a control", work.replace(WARN, WATCH.replace("</article>", '<div class="amb-task__acts"><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Remind them</button></div>\n</article>') + WARN), "a to-do to Watch with a control"],
  ["a to-do to Watch with a rule", work.replace(WARN, WATCH.replace('<article class="amb-task">', '<article class="amb-task amb-task--warn">') + WARN), "drawn another way"],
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
  ["a figure on one option and not the other", work.replace(/(name="work-pay" value="account"[\s\S]*?)<span class="amb-option__figure">[^<]*<\/span>/, "$1"), "or none"],
  ["an option with no figure and no line", plan.replace(/<span class="amb-option__sub">[^<]*<\/span>/, ""), "no figure and no line"],
  ["a record that can still be chosen", plan.replace(/(name="plan-reserve" value="two") disabled/, "$1"), "can still be chosen"],
  ["every radio disabled and not a record", plan.replace("amb-options amb-options--record", "amb-options"), "so it is a record"],
  ["a decision in a document with no state", plan.replace(/<p class="amb-field__hint"><strong>Decided<\/strong> 12 Nov 2026<\/p>\n?/, ""), "with no state"],
  ["a state line that does not open with its state", plan.replace("<strong>Decided</strong> 12 Nov 2026", "Decided 12 Nov 2026"), "opens with its state"],
  ["a state that is not one of the three", plan.replace("<strong>Decided</strong> 12 Nov 2026", "<strong>Agreed</strong> 12 Nov 2026"), "opens with its state"],
  ["a settings row of two controls", work.replace('aria-label="Tell Harbour Mart when it leaves" checked>', 'aria-label="Tell Harbour Mart when it leaves" checked><input class="amb-switch" type="checkbox" role="switch" aria-label="And by text">'), "at most one control"],
  ["a danger row that is not last", work.replace(">Cancel this order</button></li>", '>Cancel this order</button></li>\n<li><button type="button" class="amb-action">Print this order</button></li>'), "stands last"],
  ["an approval with three figures", work.replace('<span class="amb-stat__label">Margin</span>', '<span class="amb-stat__label">Margin</span><span class="amb-stat__value">6.3%</span></div><div class="amb-stat"><span class="amb-stat__label">Under the list</span>'), "three figures"],
  ["a decided approval counted as waiting", work.replace(">Refuse</button></div>", ">Refuse</button></div>\n</article>\n" + '<article class="amb-task"><div class="amb-task__head"><span class="amb-task__kind">Approval</span></div><h3 class="amb-task__title">Order 0415</h3><div class="amb-task__figures"><div class="amb-stat"><span class="amb-stat__label">Value</span><span class="amb-stat__value">MYR 13,350.00</span></div></div><p class="amb-task__text">At the list price.</p><p class="amb-task__decided"><span class="amb-chip amb-chip--pos">Approved</span>By the desk lead</p>').replace('All <span class="amb-segment__count">6</span>', 'All <span class="amb-segment__count">7</span>'), "All reads 7 and 6 things wait"],
  ["a sheet in another mood than its shell", work.replace('<dialog class="amb-sheet" data-mood="flare"', '<dialog class="amb-sheet"'), "takes no mood from it"],
  ["a stack inside a stack", work.replace('<h2 class="amb-section">To do</h2>', '<h2 class="amb-section">To do</h2><div class="amb-stack">').replace('<h2 class="amb-section">Waiting for an answer</h2>', '</div><h2 class="amb-section">Waiting for an answer</h2>'), "a stack inside a stack"],
  ["a settings head of a sentence", work.replace(">This order</h3>", ">Everything about this order</h3>"), "one to three words"],
  ["paper in a frame", '<div class="amb-frame">' + paper + "</div>", "no .amb-frame"],
  /* places (0.6): the stay brief, a map read against its key, two paths of stops, a Wi-Fi card and two drawn codes */
  ["stay brief as it stands", stay, null],
  ["a map on a frame of its own", stay.replace('viewBox="0 0 320 240"', 'viewBox="0 0 400 300"'), "every map has the same frame"],
  ["a word on the map", stay.replace('<polyline class="amb-map__route"', '<text x="20" y="20">River</text><polyline class="amb-map__route"'), "never a word on the drawing"],
  ["a colour on a road", stay.replace('<polyline class="amb-map__road" points="0,150', '<polyline class="amb-map__road" stroke="currentColor" points="0,150'), "a stroke written on a <polyline>"],
  ["a road off the frame", stay.replace('points="0,150 100,140', 'points="-10,150 100,140'), "x,y pairs"],
  ["a mark of another size", stay.replace('<circle cx="152" cy="98" r="12"/>', '<circle cx="152" cy="98" r="16"/>'), 'its circle, r="12"'],
  ["a number off its ring", stay.replace('<text x="152" y="98">1</text>', '<text x="150" y="98">1</text>'), "at the same point"],
  ["places numbered with a gap", stay.replace('<text x="282" y="30">5</text>', '<text x="282" y="30">6</text>'), "numbered ["],
  ["a second stay", stay.replace('<g class="amb-map__mark"><circle cx="152" cy="98" r="12"/><text x="152" y="98">1</text></g>', '<g class="amb-map__mark amb-map__mark--stay"><circle cx="152" cy="98" r="12"/></g>'), "a second stay"],
  ["a mark against the edge", stay.replace('<circle cx="282" cy="30" r="12"/><text x="282" y="30">', '<circle cx="282" cy="16" r="12"/><text x="282" y="16">'), "against the edge"],
  ["two marks too close", stay.replace('<circle cx="152" cy="98" r="12"/><text x="152" y="98">1</text>', '<circle cx="100" cy="104" r="12"/><text x="100" y="104">1</text>'), "units apart"],
  ["a route that ends nowhere", stay.replace('175,204 206,214"', '175,204 200,214"'), "from mark to mark"],
  ["two routes", stay.replace('<g class="amb-map__mark amb-map__mark--stay">', '<polyline class="amb-map__route" points="84,100 152,98"/><g class="amb-map__mark amb-map__mark--stay">'), "two routes"],
  ["a map with no key", stay.replace(/<ol class="amb-list amb-list--keyed">[\s\S]*?<\/ol>\n/, ""), "a map with no key"],
  ["a key out of step with the map", stay.replace('<span class="amb-key">1</span>', '<span class="amb-key">2</span>'), "the key reads"],
  ["a key without the route", stay.replace(/<li class="amb-row"><span class="amb-key amb-key--route"[\s\S]*?<\/li>\n/, ""), "the key reads"],
  ["a distance in tenths of a kilometre", stay.replace(">900 m<", ">0.9 km<"), "a distance reads"],
  ["a time written out", stay.replace(">4 min walk<", ">about four minutes<"), "a time reads"],
  ["a distance on the stay's row", stay.replace('Where you stay: unit 12-07, on floor 12</span></span>', 'Where you stay: unit 12-07, on floor 12</span></span><span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">0 m</span><span class="amb-row__time">0 min walk</span></span>'), "the stay's row"],
  ["places not nearest first", stay.replace(">300 m<", ">500 m<"), "numbered nearest first"],
  ["a place with no distance", stay.replace('<span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">300 m</span><span class="amb-row__time">4 min walk</span></span>', ""), "says no distance"],
  ["a key outside its map", stay.replace(/(<ol class="amb-list amb-list--keyed">[\s\S]*?<\/ol>)\n(<p class="amb-basis">Drawn[^<]*<\/p><\/figure>)/, "$2\n$1"), "a key with no map beside it"],
  ["a stop with no leg", stay.replace('<span class="amb-step__leg">3 min walk, 220 m</span>', ""), "has no leg"],
  ["a leg after the last stop", stay.replace("Show your badge at the desk inside the door.</span>", 'Show your badge at the desk inside the door.</span><span class="amb-step__leg">1 min walk, 10 m</span>'), "a leg after the last stop"],
  ["a leg in the wrong order", stay.replace(">3 min walk, 220 m<", ">220 m, 3 min<"), "a leg reads"],
  ["a leg's distance in tenths", stay.replace(">5 min walk, 430 m<", ">5 min walk, 0.43 km<"), "a leg reads"],
  ["a stop reached too soon", stay.replace(">08:18<", ">08:16<"), "sooner than its leg allows"],
  ["a time at some stops only", stay.replace('<time class="amb-step__date">08:23</time>', ""), "or none does"],
  ["a stop's time on a 12-hour clock", stay.replace(">08:15<", ">8.15am<"), "the 24-hour clock"],
  ["a leg outside a path", stay.replace("Scramble the code after you shut it.</span>", 'Scramble the code after you shut it.</span><span class="amb-step__leg">1 min walk, 10 m</span>'), "a leg outside a path"],
  ["a path of one stop", stay.replace(/<ol class="amb-steps amb-steps--path">\n<li class="amb-step"><time class="amb-step__date">14:05[\s\S]*?<\/ol>/, '<ol class="amb-steps amb-steps--path">\n<li class="amb-step"><span class="amb-step__title">Tower B</span><span class="amb-step__text">Here.</span></li>\n</ol>'), "a path of one stop"],
  ["a password that copies something else", stay.replace('data-amb-copy="lantern-harbour-42"', 'data-amb-copy="lantern harbour 42"'), "copies"],
  ["a password set as words", stay.replace('<span class="amb-plate__value">lantern-harbour-42</span>', '<span class="amb-plate__value amb-plate__value--words">lantern-harbour-42</span>'), "set as words"],
  ["a Wi-Fi card of four codes", stay.replace(/(<figure class="amb-codeframe">[\s\S]*?<\/figure>)\n<\/div>/, "$1\n$1\n</div>"), "two at most"],
  ["a Wi-Fi code the page did not draw", stay.replace(/<svg class="amb-codeframe__code"[\s\S]*?<\/svg>/, '<canvas role="img" aria-label="Code"></canvas>'), "drawn by the page"],
  ["a code that is not square", stay.replace('viewBox="-4 -4 41 41" role="img"', 'viewBox="-4 -4 41 42" role="img"'), "square, one unit a module"],
  ["a code with no quiet zone", stay.replace('viewBox="-4 -4 41 41" role="img"', 'viewBox="0 0 33 33" role="img"'), "four modules of quiet zone"],
  ["a code with no name", stay.replace(' aria-label="Code to join SampleSuites-1207-5G"', ""), "a code with no name"],
  ["a word laid over a code", stay.replace('<path d="M', '<text x="1" y="1">Wi-Fi</text><path d="M'), "its modules and nothing else"],
  ["a code with no caption", stay.replace('<figcaption class="amb-codeframe__caption">Scan to join, 5 GHz</figcaption>', ""), "a code with no caption"],
  /* Salt (0.7): a kind on a mark, panes that scroll apart, a record's foot */
  ["a kind on a chip and on a ringed thumb", kinded, null],
  ["a kind on a row's words", work.replace('<span class="amb-row__title">Can you hold', '<span class="amb-row__title amb-kind-2">Can you hold'), "a mark's colour, never text's"],
  ["two kinds on one mark", kinded.replace("amb-chip amb-kind-2", "amb-chip amb-kind-2 amb-kind-3"), "two kinds on one mark"],
  ["a kind on a glass chip", work.replace('amb-chip amb-chip--glass">Supply tight', 'amb-chip amb-chip--glass amb-kind-2"><span class="amb-chip__dot"></span>Supply tight'), "a kind's chip is a plain chip"],
  ["a kind on a chip that says a state", kinded.replace("amb-chip amb-kind-2", "amb-chip amb-chip--warn amb-kind-2"), "a kind's chip is a plain chip"],
  ["a kind on a chip with no dot", kinded.replace('amb-kind-2"><span class="amb-chip__dot"></span>Oil', 'amb-kind-2">Oil'), "a kind on a chip with no dot"],
  ["a kind on a thumb with no ring", kinded.replace("amb-thumb amb-thumb--ring amb-kind-2", "amb-thumb amb-kind-2"), "a kind on a thumb with no ring"],
  ["a thumb bare and ringed", kinded.replace("amb-thumb amb-thumb--ring", "amb-thumb amb-thumb--bare amb-thumb--ring"), "bare and ringed"],
  ["a ring that is not a thumb", kinded.replace("amb-thumb amb-thumb--ring amb-kind-2", "amb-thumb--ring"), "amb-thumb--ring on its own"],
  ["a ringed thumb holding a payment code", kinded.replace('<span class="amb-thumb amb-thumb--ring amb-kind-2" aria-hidden="true">TP</span>', '<span class="amb-thumb amb-thumb--ring amb-kind-2"><canvas role="img" aria-label="Payment code for Harbour Mart"></canvas></span>'), "a ringed thumb holding a code"],
  ["panes that are not a split", work.replace('<div class="amb-split amb-split--panes">', '<div class="amb-split--panes">'), "amb-split--panes on its own"],
  ["panes holding three parts", work.replace('<div class="amb-split amb-split--panes">', '<div class="amb-split amb-split--panes"><ul class="amb-list amb-list--ruled"><li class="amb-row"><span class="amb-row__text"><span class="amb-row__title">A third</span></span></li></ul>'), "a split of panes holds two"],
  ["something under the panes", work.replace("</div>\n</div>\n</main>", '</div>\n</div>\n<div class="amb-stack"><p class="amb-blurb">Under the panes.</p></div>\n</main>'), "after the hero and last"],
  ["the filters for both panes, over them", abovePanes(filters).replace(filters + "\n<h2", "<h2"), null],
  ["a notice for both panes, over them", abovePanes('<div class="amb-notice"><svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg><span><span class="amb-notice__title">Prices change at 17:00</span>An order agreed before then keeps today\'s price.</span></div>'), null],
  ["a blurb over the panes", abovePanes('<p class="amb-blurb">Six things wait.</p>'), "after the hero and last"],
  ["a record that its foot submits, a form", work.replace(compose + "\n", "").replace('<div class="amb-stack">\n<h2 class="amb-section">Order 0418', '<form class="amb-stack">\n<h2 class="amb-section">Order 0418').replace(foot + "\n</div>\n</div>\n</main>", foot.replace('type="button"', 'type="submit"') + "\n</form>\n</div>\n</main>"), null],
  ["a foot that holds the box to write in", work.replace(compose + "\n", "").replace(foot, `<div class="amb-foot">${compose}</div>`), null],
  ["a second foot in one stack", work.replace(foot, foot + "\n" + foot), "a second foot in one stack"],
  ["a foot that is not last", work.replace(foot + "\n", "").replace('<h2 class="amb-section">Journal</h2>', foot + '\n<h2 class="amb-section">Journal</h2>'), "not the last thing in its stack"],
  ["a foot outside a stack", work.replace(foot + "\n", "").replace("</div>\n</div>\n</main>", "</div>\n</div>\n" + foot + "\n</main>"), "a foot outside a stack"],
  ["the record's end as its foot", work.replace(foot, '<div class="amb-foot"><button type="button" class="amb-action amb-action--danger">Cancel this order</button></div>'), "never its foot"],
  ["a quiet pill as the foot", work.replace(foot, foot.replace("amb-pill amb-pill--block", "amb-pill amb-pill--block amb-pill--quiet")), "a foot holds one thing"],
  /* 0.7.2: a tab's count, a week, a mark thumb, a rating, a stepper that walks a list */
  ["the Salt move's parts as they stand", salted, null],
  ["questions that open as they stand", salt("", ""), null],
  ["a slider with no step", salt(' step="5" value="30"', ' value="30"'), "a min, a max, a step"],
  ["a slider's value off the range", salt(' value="30" data-amb-unit', ' value="130" data-amb-unit'), "a min, a max, a step"],
  ["a slider with no words for its figure", salt(' aria-valuetext="+30%"', ""), "says its figure in words"],
  ["a slider with no figure beside it", salt('<output class="amb-slider__value" for="start">+30%</output>', ""), "a slider is"],
  ["a bare range", salt(BAGS, '<input type="range" min="0" max="10" value="5">' + BAGS), "never a browser's own drawing"],
  ["a tab's count at nought", work.replace('aria-hidden="true">6</span>', 'aria-hidden="true">0</span>'), "a whole number from 1"],
  ["a tab's count with no name for it", work.replace(' aria-label="Queue, 6 waiting"', ""), "carries its whole name"],
  ["a tab's count read twice", work.replace('<span class="amb-tab__count" aria-hidden="true">', '<span class="amb-tab__count">'), "for the eye"],
  ["a week whose bar is not its words", salt('<rect x="9" y="0" width="4" height="1"/>', '<rect x="8" y="0" width="5" height="1"/>'), "bar draws"],
  ["a week that drops the hours past midnight", salt('<span class="amb-week__name">Sat</span><svg class="amb-week__bar" viewBox="0 0 24 1" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0.3" width="2" height="0.4"/>', '<span class="amb-week__name">Sat</span><svg class="amb-week__bar" viewBox="0 0 24 1" preserveAspectRatio="none" aria-hidden="true">'), "from the night before"],
  ["a week's hours in other words", salt("09:00 to 13:00, 15:00 to 22:00", "9am to 1pm, 15:00 to 22:00"), "HH:MM to HH:MM"],
  ["a week out of its order", salt('<span class="amb-week__name">Mon</span>', '<span class="amb-week__name">Monday</span>'), "a week runs"],
  ["two days open in the record", salt('<button type="button" class="amb-week__day">', '<button type="button" class="amb-week__day" aria-current="true">'), "more than one day is aria-current"],
  ["a week with no hours under it", salt(/<ol class="amb-week__axis"[\s\S]*?<\/ol>\n/, ""), "no hours under it"],
  ["a strip with nothing to say what it means", salt(/<li><span class="amb-week__key amb-week__key--carry">[\s\S]*?<\/li>/, ""), "says what the strip means"],
  ["a day's bar not in hours", salt('viewBox="0 0 24 1"', 'viewBox="0 0 100 1"'), "a day's bar is"],
  ["a word in a 44px mark thumb", salt(LG, LG.replace("amb-thumb--lg", "amb-thumb--md")), "a word in a 44px mark thumb"],
  ["a mark's word too long", salt(LG, LG.replace(">OIL<", ">OLIVE<")), "one to four letters"],
  ["a mark thumb with no ring", salt(LG, LG.replace("amb-thumb--ring ", "")), "a mark thumb is a ringed thumb"],
  ["two calls in one bar", salt(CALL, CALL + CALL.replace("Turn on", "Update").replace("Turn on notifications", "Update the app")), "one call in the app bar"],
  ["a call outside the app bar", salt(BAGS, CALL + BAGS), "a call stands in the app bar"],
  ["a call with a glyph", salt(">Turn on</button>", '><svg class="amb-icon" aria-hidden="true"><use href="#amb-bell"/></svg>Turn on</button>'), "a call is words"],
  ["a call of many words", salt(">Turn on</button>", ">Turn on notifications</button>"), "a word or two"],
  ["a call whose name says other words", salt('aria-label="Turn on notifications"', 'aria-label="Allow alerts"'), "starts with the words it shows"],
  ["a call with no circle beside it", salt(CALLBAR, '<div class="amb-appbar"><span></span><div class="amb-appbar__group">' + CALL + "</div></div>"), "beside the circle it belongs to"],
  ["a call after its circle", salt(CALLBAR, CALLBAR.replace(CALL, "").replace("</div></div>", CALL + "</div></div>")), "the call, then its circle"],
  ["a call beside a glass chip", salt(CALLBAR, CALLBAR.replace('<div class="amb-appbar__group">', '<span class="amb-chip amb-chip--glass">Open</span><div class="amb-appbar__group">')), "a call and a glass chip"],
  ["a call in the accent", salt('amb-pill amb-pill--bar"', 'amb-pill amb-pill--bar amb-pill--accent"'), "quiet glass"],
  ["a row that opens with no chevron", salt(Q1, Q1.replace(/<svg[\s\S]*?<\/svg>/, "")), "ends with its chevron"],
  ["a row that opens with no summary", salt(Q1, Q1.replace('<summary class="amb-setting">', '<div class="amb-setting">').replace("</summary>", "</div>")), "a row that opens is"],
  ["a control in a question", salt(Q1, Q1.replace("</span><svg", '</span><button type="button" class="amb-pill">Edit</button><svg')), "a control in the question"],
  ["an answer of three paragraphs", salt("you amend it.</p>", 'you amend it.</p><p class="amb-disclose__text">Then they are told.</p>'), "one or two"],
  ["a control in an answer", salt("waits for the next opening.</p>", 'waits for the next opening. <button type="button" class="amb-pill">Set hours</button></p>'), "a control in the answer"],
  ["rows of one group under two names", salt(Q1, Q1.replace('name="shop-help"', 'name="shop-other"')), "carry one name, or none"],
  ["two rows of one named group open", salt('name="shop-help"><summary class="amb-setting"><span class="amb-setting__name">Can', 'name="shop-help" open><summary class="amb-setting"><span class="amb-setting__name">Can'), "two rows of one named group"],
  ["two groups of rows that open under one name", salt(BAGS, HELP.replace(">Help</h3>", ">More help</h3>") + BAGS), "share the name"],
  ["an answer of a page", salt("waits for the next opening.</p>", "waits for the next opening. " + "An order placed after it waits. ".repeat(8) + "</p>"), "280 letters at most"],
  ["a row that opens on a paper", paper.replace('<section class="amb-sec" id="figures">', HELP + '\n<section class="amb-sec" id="figures">'), "a row that opens on a paper"],
  ["a row that opens outside a group", salt(BAGS, '<ul class="amb-list">' + Q1 + "</ul>" + BAGS), "outside a group of settings"],
  ["the page on what is not a shell", salt('<main class="amb-screen', '<main class="amb-shell--page amb-screen'), "goes on the shell"],
  ["a mark's shape in a hue", salt(LG, LG.replace('amb-thumb__shape"', 'amb-thumb__shape amb-thumb__shape--kind"')), "drawn in the ink"],
  ["a carried day's words that leave the night out", salt("Until 02:00 from Fri, then 10:00 to 02:00", "10:00 to 02:00"), "its words say nothing of it"],
  ["a carried day that names the wrong night", salt("Until 02:00 from Fri, then", "Until 02:00 from Thu, then"), "the night before Sat is Fri"],
  ["dated days run on from the week", salt('<li class="amb-week__dated">', "<li>"), "stands apart from the week"],
  ["a rating shown with no noun", salt(SHOWN, SHOWN.replace('<span class="amb-vh"> stars</span>', "")), "the noun for a reader"],
  ["a rating of six", salt(RATE, RATE.replace('value="5"', 'value="6"')), "the values 1 to 5"],
  ["a rating that asks nothing", salt(RATE, RATE.replace(/<legend[^>]*>[^<]*<\/legend>/, "")), "a rating to choose"],
  ["a rating shown that disagrees with its stars", salt(SHOWN, SHOWN.replace(">4 of 5<", ">3 of 5<")), "says 3 of 5 and fills 4"],
  ["a list of sizes out of order", salt(SIZE, SIZE.replace('data-amb-values="0.5 1', 'data-amb-values="1 0.5')), "smallest first"],
  ["a list of sizes walked by a fixed step", salt(SIZE, SIZE.replace('step="any"', 'step="0.5"')), 'step="any"'],
  ["a list of sizes that starts off the list", salt(SIZE, SIZE.replace('value="6.25"', 'value="7"')), "starts on one of its values"],
  ["two pills in a foot", work.replace(foot, foot.replace("</button></div>", '</button><button type="button" class="amb-pill amb-pill--block">Send it</button></div>')), "a foot holds one thing"],
];
let wrong = 0;
const STANDING = CASES.filter((c) => c[2] === null).length;
for (const [name, html, expect] of CASES) {
  const f = resolve(WORK, "case.body.html");
  writeFileSync(f, html, "utf8");
  let out = "", ok = true;
  try { out = execFileSync(process.execPath, [resolve(ROOT, "scripts", "build-page.mjs"), f, resolve(WORK, "case.html"), "Case"], { encoding: "utf8" }); } catch (e) { ok = false; out = e.stdout; }
  const fails = out.split("\n").filter((l) => l.includes("FAIL") && !l.includes("to put right"));
  const good = expect === null ? ok : !ok && fails.some((l) => l.includes(expect)) && ![report, plan, dash, deck, paper, work, stay].includes(html);
  if (!good) wrong++;
  if (!good || process.argv.includes("--all")) console.log(`  ${good ? "ok   " : "FAIL "} ${name}: ${ok ? "built" : fails.length + " refusal(s): " + fails.map((l) => l.replace("  FAIL  ", "").slice(0, 150)).join(" || ")}`);
}
rmSync(WORK, { recursive: true });
console.log(wrong ? `  FAIL  ${wrong} of ${CASES.length} cases did not go as expected` : `  ok    ${CASES.length} cases: the ${STANDING} pages that stand build, and each of ${CASES.length - STANDING} faults is refused by name`);
process.exit(wrong ? 1 : 0);
