/* Proves the page builder's rules for a document, a page of data, a deck, a paper, a work screen and a stay brief. Takes the finished pages
 * of the specimen (two documents, a dashboard, a deck and a paper), which the builder passes, breaks each one way at
 * a time, and expects the refusal that names the fault. A rule that stops refusing, or a finished document that stops passing, fails the run.
 *   node scripts/prove-rules.mjs   (after npm run build)
 *   node scripts/prove-rules.mjs --only sort   only the cases whose name holds that word: to prove one part's refusals alone (0.7.40) */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), WORK = mkdtempSync(resolve(tmpdir(), "amb-prove-"));
const body = (f) => /(<div class="amb-shell"[\s\S]*<\/div>)\s*<script src="\.\/audit/.exec(readFileSync(resolve(ROOT, "specimen", f + ".html"), "utf8"))[1];
const report = body("report"), plan = body("plan"), dash = body("dashboard"), deck = body("deck"), paper = body("paper"), stay = body("stay"), sys = body("system");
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
/* the dashboard with one or more replacements, each of which must find its text, so a fault never passes by missing its mark */
const D = (...ab) => { let s = dash; for (let i = 0; i < ab.length; i += 2) { const t = s.replace(ab[i], ab[i + 1]); if (t === s) throw new Error("not in the dashboard: " + ab[i]); s = t; } return s; };
/* the work screen with a kind on a chip in the approval's head and on a ringed thumb in the inbox (0.7), and its foot and its box to write in */
const HEAD = '<div class="amb-task__head"><span class="amb-task__kind">Approval</span></div>', TP = '<span class="amb-thumb" aria-hidden="true">TP</span>';
const kinded = work.replace(HEAD, HEAD.replace("</div>", '<span class="amb-chip amb-kind-2"><span class="amb-chip__dot"></span>Oil</span></div>')).replace(TP, '<span class="amb-thumb amb-thumb--ring amb-kind-2" aria-hidden="true">TP</span>');
const foot = /<div class="amb-foot">[\s\S]*?<\/div>/.exec(work)[0], compose = /<form class="amb-compose">[\s\S]*?<\/form>/.exec(work)[0];
/* 0.7.60: the work screen's thread, its days, a quote, a line that opens its acts and the box's reply line, each change made where it must
   be found, so a fault never passes by missing its mark */
const T60 = (...ab) => { let s = work; for (let i = 0; i < ab.length; i += 2) { const t = s.replace(ab[i], ab[i + 1]); if (t === s) throw new Error("not in the work screen: " + ab[i]); s = t; } return s; };
const DAY13 = '<li class="amb-thread__day"><time datetime="2026-11-13">Yesterday</time></li>', DAY14 = '<li class="amb-thread__day"><time datetime="2026-11-14">Today</time></li>';
const Q60 = /<span class="amb-msg__quote">[\s\S]*?<\/span><\/span>/.exec(work)[0], ANS60 = "I will put it to the desk lead now. You will have an answer by 15:00.";
const ACTS1 = /<div class="amb-msg__acts amb-menu" id="work-acts-1" hidden>[\s\S]*?<\/div>/.exec(work)[0], ACTS4 = /<div class="amb-msg__acts amb-menu" id="work-acts-4" hidden>[\s\S]*?<\/div>/.exec(work)[0], REF60 = /<p class="amb-compose__ref">[\s\S]*?<\/p>/.exec(work)[0];
/* 0.7.61: Seen and Sent with their ticks, the reactions under a line, the row to choose one from, and Delete */
const SEEN61 = '<span class="amb-msg__state is-seen"><svg class="amb-icon" aria-hidden="true"><use href="#amb-checks"/></svg>Seen</span>', SENT61 = '<span class="amb-msg__state"><svg class="amb-icon" aria-hidden="true"><use href="#amb-check"/></svg>Sent</span>';
const RX1 = /<p class="amb-msg__rx">[\s\S]*?<\/p>/.exec(work)[0], CHIP1 = /<span class="amb-chip">[^<]*<span class="amb-vh">[^<]*<\/span><\/span>/.exec(RX1)[0];
const REACT4 = /<span class="amb-react"[\s\S]*?<\/span>/.exec(ACTS4)[0], OPT1 = /<button type="button" class="amb-react__opt"[^>]*>[^<]*<\/button>/.exec(REACT4)[0];
const RX2 = '<p class="amb-msg__rx"><span class="amb-chip">\u{1F64F}<span class="amb-vh">, from you</span></span></p>', THEIRS14 = '<span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time>';
/* 0.7.62: a photo in a line (the work screen holds one the page cannot show), a photo seen large, the box's circle that adds one and a photo ready in it */
const NOPIC = '<span class="amb-msg__pic amb-msg__pic--none"><svg class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></svg>Photo. Unlock to see it.</span>';
const PIC = '<img class="amb-msg__pic" src="./photo.jpg" alt="Photo from Harbour Mart, 14:20">', ADD = /<button type="button" class="amb-circle amb-compose__add"[^>]*>[\s\S]*?<\/button>/.exec(work)[0];
const SB62 = '<div class="amb-sheet__body">', ASK62P = /<li class="amb-msg amb-msg--mine"><p class="amb-msg__text">[^<]*<\/p>/.exec(work)[0];
const FIELD62 = /<textarea class="amb-input"[^>]*><\/textarea>/.exec(compose)[0], REFPIC = '<img class="amb-compose__ref-pic" src="./photo.jpg" alt="Photo ready to send">';
const DEL1 = /<button type="button" class="amb-menu__item amb-menu__item--danger"[^>]*><svg[^>]*><use[^>]*\/><\/svg>Delete<\/button>/.exec(ACTS1)[0], EDIT1 = /<button type="button" class="amb-menu__item"[^>]*><svg[^>]*><use href="#amb-edit"\/><\/svg>Edit<\/button>/.exec(ACTS1)[0];
/* 0.7.65: the work screen's line of 14:16 quotes the line of 14:12 and names it (data-amb-to), its acts open with Go to quote (a fifth), and the typing
   line stands under the thread; each further change is made on that */
const LI2 = '<li class="amb-msg"><button type="button" class="amb-msg__text" aria-expanded="true" aria-controls="work-acts-2">', LI2ID = LI2.replace('class="amb-msg"', 'class="amb-msg" id="work-line-2"');
const LI3 = '<li class="amb-msg amb-msg--mine"><button type="button" class="amb-msg__text" aria-expanded="false" aria-controls="work-acts-3">', LI3ID = LI3.replace('class="amb-msg amb-msg--mine"', 'class="amb-msg amb-msg--mine" id="work-line-3"');
const LI4 = '<li class="amb-msg"><button type="button" class="amb-msg__text" aria-expanded="false" aria-controls="work-acts-4">', LI4ID = LI4.replace('class="amb-msg"', 'class="amb-msg" id="work-line-4"');
const Q3 = '<span class="amb-msg__quote"><b class="amb-msg__quote-who">Harbour Mart</b>', Q3TO = Q3.replace('class="amb-msg__quote"', 'class="amb-msg__quote" data-amb-to="work-line-2"');
const GOTO = '<button type="button" class="amb-menu__item" data-amb-to="work-line-2"><svg class="amb-icon" aria-hidden="true"><use href="#amb-up"/></svg>Go to quote</button>', TYPING = '<p class="amb-thread__typing" role="status">Typing</p>';
const REPLY3 = '<button type="button" class="amb-menu__item" data-spec-toast="Nothing to answer: this is a specimen"><svg class="amb-icon" aria-hidden="true"><use href="#amb-reply"/></svg>Reply</button>';
const J64 = (...ab) => T60(LI2, LI2ID, Q3, Q3TO, /(<div class="amb-msg__acts amb-menu" id="work-acts-3" hidden><span class="amb-react"[\s\S]*?<\/span>)/, "$1" + GOTO, '</ol>\n<form class="amb-compose">', "</ol>\n" + TYPING + '\n<form class="amb-compose">', ...ab);
/* what may stand between the hero and the panes, for both: the filters, or a notice, in a stack of their own */
const filters = /<div class="amb-segment amb-segment--wrap"[\s\S]*?<\/div>/.exec(work)[0], PANES = '<div class="amb-split amb-split--panes">';
const abovePanes = (inner) => work.replace(PANES, `<div class="amb-stack">${inner}</div>\n${PANES}`);
/* 0.7.41 (G18): a place's head and its lead, between the hero and the split: the probe's markup, and the split under them as a screen, in a place, three deep */
const PHEAD = '<div class="amb-head"><div class="amb-status"><span class="amb-status__live"><span class="amb-chip__dot"></span>Live</span><span class="amb-status__time">14:20</span></div></div>', PLEAD = '<p class="amb-lead">Six things wait.</p>';
const HERO18 = /<header class="amb-hero[\s\S]*?<\/header>\n/.exec(work)[0], FILTERS18 = '<div class="amb-stack">' + filters + '</div>\n';
const NOTICE18 = '<div class="amb-notice"><svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg><span><span class="amb-notice__title">Prices change at 17:00</span>An order agreed before then keeps today\'s price.</span></div>';
const headed = (inner) => work.replace(PANES, inner + "\n" + PANES);
/* 0.7.2, the Salt apps' move: the parts as the specimen shows them, put into the work screen's order */
const INDEX = readFileSync(resolve(ROOT, "specimen", "index.html"), "utf8"), cut = (re) => re.exec(INDEX)[0];
const WEEKFIG = cut(/<figure class="amb-chart"><figcaption class="amb-chart__title">Open hours[\s\S]*?<\/figure>/), RATE = cut(/<fieldset class="amb-rating">[\s\S]*?<\/fieldset>/);
const SHOWN = cut(/<p class="amb-rating amb-rating--shown">[\s\S]*?<\/p>/), LG = cut(/<span class="amb-thumb amb-thumb--ring amb-thumb--mark amb-kind-2 amb-thumb--lg"[\s\S]*?<\/svg><\/span>/);
const MARKROWS = cut(/<ul class="amb-list amb-list--ruled">\n<li class="amb-row"><span class="amb-thumb amb-thumb--ring amb-thumb--mark[\s\S]*?<\/ul>/);
/* 0.7.59: the element thumbs' rows, a kind of one family (since 0.7.63 its family's mark with a word and a figure); E1 is the first one's thumb */
const ELROWS = cut(/<ul class="amb-list amb-list--ruled">\n<li class="amb-row"><span class="amb-thumb amb-thumb--ring amb-thumb--element[\s\S]*?<\/ul>/);
const E1 = /<span class="amb-thumb amb-thumb--ring amb-thumb--element[\s\S]*?<\/span><\/span>/.exec(ELROWS)[0];
const el59 = (b) => salt(E1, b);
/* 0.7.68: the Parts' thread, its head, a line not sent whose menu sends it again and the way down in its box, put in the work screen's place
   (its thread and box), each change made where it must be found */
const PART68 = cut(/<header class="amb-thread__head">[\s\S]*?<\/form>/), W68 = /<ol class="amb-thread"[\s\S]*?<\/form>/.exec(work)[0];
const T68 = (...ab) => { let s = PART68; for (let i = 0; i < ab.length; i += 2) { const t = s.replace(ab[i], ab[i + 1]); if (t === s) throw new Error("not in the Parts' thread: " + ab[i]); s = t; } return work.replace(W68, () => s); };
const HEAD68 = /<header class="amb-thread__head">[\s\S]*?<\/header>/.exec(PART68)[0], BACK68 = /^<header class="amb-thread__head">(<button[\s\S]*?<\/button>)/.exec(HEAD68)[1];
const SUB68 = /<p class="amb-thread__sub">[^<]*<\/p>/.exec(HEAD68)[0], TO68 = /<div class="amb-menu-at"><button type="button" class="amb-thread__to"[\s\S]*?<\/div><\/div>/.exec(HEAD68)[0];
const TOMENU68 = /<div class="amb-menu" id="part-to" hidden>[\s\S]*?<\/div>/.exec(TO68)[0], ENDS68 = /<div class="amb-thread__ends">[\s\S]*?<\/div><\/div><\/div>/.exec(HEAD68)[0];
const MORE68 = /<div class="amb-menu-at"><button type="button" class="amb-circle" aria-label="More"[\s\S]*?<\/div><\/div>/.exec(ENDS68)[0], NOREPLY68 = /<button type="button" class="amb-circle" aria-label="No reply needed"[\s\S]*?<\/button>/.exec(ENDS68)[0];
const PIN68 = /<button type="button" class="amb-menu__item"[^>]*><svg[^>]*><use href="#amb-pin"\/><\/svg>Pin<\/button>/.exec(MORE68)[0], OPEN68 = /<button type="button" class="amb-menu__item"[^>]*><svg[^>]*><use href="#amb-doc"\/><\/svg>Open the order<\/button>/.exec(MORE68)[0];
const JUMP68 = /<button type="button" class="amb-circle amb-thread__jump"[\s\S]*?<\/button>/.exec(PART68)[0], NS68 = /<li class="amb-msg amb-msg--mine is-error">[\s\S]*?<\/li>/.exec(PART68)[0];
const NSMETA68 = '<li class="amb-msg amb-msg--mine is-error"><p class="amb-msg__text">Can you take the delivery on Tuesday morning?</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:19">14:19</time><span class="amb-msg__state">Not sent</span><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Send again</button></p></li>';
const REACT68 = /<span class="amb-react"[\s\S]*?<\/span>/.exec(PART68)[0];
const SIZE = cut(/<div class="amb-field"><label class="amb-field__label" for="size-part">[\s\S]*?<\/span><\/div>/);
const BAGS = '<div class="amb-field"><label class="amb-field__label" for="work-bags">';
/* 0.7.3: the call beside its bell in the work screen's bar, and the shell held to the page */
const CALLBAR = cut(/<div class="amb-appbar"><button type="button" class="amb-circle" aria-label="Home">[\s\S]*?<\/div><\/div>/), CALL = /<button type="button" class="amb-pill amb-pill--bar"[\s\S]*?<\/button>/.exec(CALLBAR)[0];
const SEARCH = /<div class="amb-appbar">[\s\S]*?<\/div>/.exec(work)[0];
/* 0.7.29: a slider, the owner's word on Salt Admin's customer % */
const SLIDE = '<div class="amb-field amb-slider"><span class="amb-slider__head"><label class="amb-field__label" for="start">Starting price</label><output class="amb-slider__value" for="start">+30%</output></span>\n<input class="amb-slider__input" id="start" type="range" min="-100" max="100" step="5" value="30" data-amb-unit="%" aria-valuetext="+30%">\n<span class="amb-slider__ends" aria-hidden="true"><span>-100%</span><span>+100%</span></span></div>';
const salted = work.replace(BAGS, [WEEKFIG, RATE, SHOWN, LG, MARKROWS, ELROWS, SIZE, SLIDE].join("\n") + "\n" + BAGS).replace(SEARCH, CALLBAR).replace('class="amb-shell amb-shell--rail"', 'class="amb-shell amb-shell--rail amb-shell--page"');
/* 0.7.4: questions that open, a group of their own under the order's settings */
const HELP = cut(/<div class="amb-settings">\n<h3 class="amb-settings__head">Help<\/h3>[\s\S]*?<\/ul>\n<p class="amb-settings__foot">[^<]*<\/p>\n<\/div>/);
const Q1 = /<li><details class="amb-disclose"[\s\S]*?<\/li>/.exec(HELP)[0], SETFOOT = '<p class="amb-settings__foot">A cancelled order stays in the journal, with who cancelled it.</p>\n</div>';
const salt = (a, b) => salted.replace(SETFOOT, SETFOOT + "\n" + HELP).replace(a, b);
/* 0.7.41, G15: the group Watching, rows whose value has a word under its figure, put into the work screen's settings, its first value changed one way at a time */
const W15 = cut(/<div class="amb-settings[^"]*">\n<h3 class="amb-settings__head">Watching<\/h3>[\s\S]*?<\/ul>\n<p class="amb-settings__foot">[^<]*<\/p>\n<\/div>/), S15 = '<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub">measured</span></span>';
const salt15 = (b) => salted.replace(SETFOOT, SETFOOT + "\n" + W15.replace(S15, b));
/* 0.7.41, G13: the same group's first row, whose answer is a body of words, a list and pills, changed one way at a time */
const B13 = /<div class="amb-disclose__body">[\s\S]*?<\/div>(?=<\/details>)/.exec(W15)[0], T13 = '<p class="amb-disclose__text">Why, in a sentence.</p>', L13 = (n) => `<div class="amb-prose"><ul>${"<li>An item</li>".repeat(n)}</ul></div>`;
const P13A = '<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#parts">The 2 orders</a>', P13B = '<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Hide for now</button>';
const body13 = (inner) => salted.replace(SETFOOT, SETFOOT + "\n" + W15.replace(B13, `<div class="amb-disclose__body">${inner}</div>`));
/* the review's M3: the work screen's first settings value, with a tone class on it or wrapped inside it */
const VAL16 = /<span class="amb-setting__value">[^<]*<\/span>/.exec(work)[0], tone16 = (c) => work.replace(VAL16, VAL16.replace('class="amb-setting__value"', 'class="amb-setting__value ' + c + '"'));
/* 0.7.42, G21: a row of fields with one action, put into the work screen before the order's stepper, changed one way at a time */
const ROW21 = cut(/<div class="amb-fields"[\s\S]*?<\/div>\n<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act"[^>]*>Reset<\/button>\n<\/div>/);
const r21 = (row) => salted.replace(BAGS, row + "\n" + BAGS), RW = (a, b) => r21(ROW21.replace(a, b));
const F21 = /<div class="amb-field"><div class="amb-stepper__head"><label class="amb-field__label" for="plan-demand">[\s\S]*?<\/div><\/div>\n/.exec(ROW21)[0], RUN21 = /<div class="amb-field"><label class="amb-field__label" for="plan-run">[\s\S]*?<\/div>\n/.exec(ROW21)[0];
const ACT21 = /<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act"[^>]*>Reset<\/button>\n/.exec(ROW21)[0], INPUT21 = /<input class="amb-input" id="plan-run"[^>]*>/.exec(ROW21)[0];
const F21B = F21.replace(/plan-demand/g, "plan-d2"), F21C = F21.replace(/plan-demand/g, "plan-d3"), OPEN21 = '<div class="amb-fields" role="group" aria-label="Plan the month">\n';
const SEL21 = '<label class="amb-field"><span class="amb-field__label">Deliver from</span><span class="amb-select"><select class="amb-input"><option>North store</option><option selected>Port store</option></select><svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-chevron"/></svg></span></label>\n';
const ROWOF = (...inner) => r21(OPEN21 + inner.join("") + "</div>");
/* 0.7.43, G20: a stepper that says its figure with its unit (the Parts' planner field), taken apart one way at a time: its head, its label and its output
   are cut out of the field, and u20 changes the field in pairs of (from, to) before it is put into the work screen */
const HEAD20 = /<div class="amb-stepper__head">[\s\S]*?<\/div>\n/.exec(F21)[0], LAB20 = /<label[^>]*>Demand<\/label>/.exec(HEAD20)[0], OUT20 = /<output[^>]*>[^<]*<\/output>/.exec(HEAD20)[0];
const MINUS = String.fromCharCode(0x2212), s20 = (h) => r21(F21.replace(HEAD20, h));
const u20 = (...p) => { let h = F21; for (let i = 0; i < p.length; i += 2) h = h.replace(p[i], () => p[i + 1]); return r21(h); };
const W20 = (unit, word) => u20('data-amb-unit="%"', `data-amb-unit="${unit}"`, ">+10%<", `>${word}<`, 'aria-valuetext="+10%"', `aria-valuetext="${word}"`);
const sub15 = (w, tag = "span") => `<span class="amb-setting__value">MYR 1,200<${tag} class="amb-setting__sub">${w}</${tag}></span>`;
/* 0.7.5: the work screen's panes in the one place shown, a save bar over its tab bar, and a to-do to Watch */
const PANES5 = '<div class="amb-split amb-split--panes">', HIDDEN = '<div class="amb-place" hidden><div class="amb-stack"><p class="amb-empty">No group orders open.</p></div></div>';
const PLACED = work.replace(PANES5, HIDDEN + '\n<div class="amb-place">\n' + PANES5).replace("</main>", "</div>\n</main>");
const SAVEBAR = '<div class="amb-savebar"><span class="amb-savebar__text">2 approvals ticked</span><button type="button" class="amb-pill amb-pill--accent amb-pill--sm">Confirm</button></div>';
const DOCK = '<div class="amb-dock"><nav class="amb-tabbar"', unfooted = work.replace(foot, ""), SAVED = unfooted.replace(DOCK, '<div class="amb-dock">' + SAVEBAR + '<nav class="amb-tabbar"');
const WARN = '<article class="amb-task amb-task--warn">', WATCH = '<article class="amb-task">\n<div class="amb-task__head"><span class="amb-task__kind">To do</span><span class="amb-chip">Watch</span></div>\n<h3 class="amb-task__title">Kite Grocers is a day past its usual order</h3>\n<p class="amb-task__text">Nothing to do yet.</p>\n</article>\n';
const WATCHED = work.replace(WARN, WATCH + WARN), DIM = 'aria-pressed="false" aria-disabled="true">Group orders <span class="amb-segment__count">0</span>';
/* 0.7.36: a tree of introductions, and a chain of n generations, put before the work screen's inbox */
const TBOX = (n, w) => `<div class="amb-tree__box"><span class="amb-tree__name">${n}</span><span class="amb-tree__word">${w}</span></div>`;
const TREEP = `<ul class="amb-tree" role="list" aria-label="Who brought whom"><li>${TBOX("Harbour Mart", "Member")}<ul class="amb-tree__sub" role="list" aria-label="Brought by Harbour Mart"><li>${TBOX("Kite Grocers", "New this month")}</li></ul></li></ul>`;
const deep = (n) => { let s = ""; for (let i = n; i >= 1; i--) s = `<li>${TBOX("Person " + i, "Member")}${s ? `<ul class="amb-tree__sub" role="list" aria-label="Brought by Person ${i}">${s}</ul>` : ""}</li>`; return `<ul class="amb-tree" role="list" aria-label="Who brought whom">${s}</ul>`; };
const OPENS = (t) => t.replace(/<div class="amb-tree__box">([\s\S]*?)<\/div>/g, '<button type="button" class="amb-tree__box">$1</button>');
const INBOXH = '<h2 class="amb-section">Waiting for an answer</h2>', treedRaw = (t) => work.replace(INBOXH, t + "\n" + INBOXH);
/* 0.7.47: a table of the Parts put into the work screen stands beside the work screen's own copy of it, the same heads, which the builder asks to be
   amb-table--even where something else stands between them. The older cases are about other rules, so their tables are made even here; the 0.7.47 cases
   (the register's and the tables that share their heads) use treedRaw, which leaves the page as it is */
const headsKey = (t) => { const h = /<thead>([\s\S]*?)<\/thead>/.exec(t); return h ? [...h[1].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<span class="amb-explain__line"[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().toLowerCase()).join("|") : ""; };
/* a wide table is no part of the rule (it keeps its columns in its own frame), so it is left as it is */
const isWide = (m) => /^<table class="[^"]*\bamb-table--wide\b/.test(m);
const evened = (page) => {
  const seen = new Map();
  for (const m of page.matchAll(/<table class="amb-table[ "][\s\S]*?<\/table>/g)) { const k = headsKey(m[0]); if (k.includes("|") && !isWide(m[0])) seen.set(k, (seen.get(k) || 0) + 1); }
  return page.replace(/<table class="amb-table([ "][\s\S]*?)<\/table>/g, (m, rest) => (!isWide(m) && seen.get(headsKey(m)) > 1 && !m.includes("amb-table--even") ? '<table class="amb-table amb-table--even' + rest + "</table>" : m));
};
const treed = (t) => evened(treedRaw(t));
/* 0.7.36: an agenda of one week from Monday 9 Nov 2026, today the Wednesday, its chips opening the work screen's one sheet */
const AGC = (n, f = "MYR 410.00") => `<li><button type="button" class="amb-agenda__chip" data-amb-open="sheet-otp"><span class="amb-agenda__name">${n}</span><span class="amb-agenda__figure">${f}</span></button></li>`;
const AGDAYS = (on = {}) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w, i) => `<li class="amb-agenda__day${i < 2 ? " is-past" : i === 2 ? " is-today" : ""}"><time class="amb-agenda__date" datetime="2026-11-${String(9 + i).padStart(2, "0")}">${i === 2 ? "Today, " : ""}<span class="amb-agenda__dow">${w}</span> ${String(9 + i).padStart(2, "0")} Nov</time>${on[i] ? `<ul class="amb-agenda__chips" role="list">${on[i]}</ul>` : ""}</li>`).join("\n");
const AGRAILS = `<div class="amb-agenda__rails"><div class="amb-agenda__rail amb-agenda__rail--neg"><h3 class="amb-agenda__head">Owes money <span class="amb-agenda__count">1</span></h3><ul class="amb-agenda__chips" role="list">${AGC("Juniper Kitchens", "MYR 2,670.00")}</ul></div></div>`;
const AGWEEKS = (days) => `<ol class="amb-agenda__dows" aria-hidden="true">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<li>${d}</li>`).join("")}</ol>
<ol class="amb-agenda__days" role="list" aria-label="One week from Monday 09 Nov 2026">${days}</ol>`;
const AGENDA = (days = AGDAYS({ 4: AGC("Port Bakery") })) => `<div class="amb-agenda">${AGRAILS}
${AGWEEKS(days)}</div>`;
/* 0.7.37: the specimen's filters that combine, State set to Owed, in the work screen. FR swaps one exact string in it;
   FBOXOF is one filter's box by its kind, FPRESS presses or releases one of its choices by its word, FVALUE renames its pill */
const FROW = cut(/<div class="amb-filter-row"[\s\S]*?Clear<\/button><\/div>/), FR = (a, b) => { if (!FROW.includes(a)) throw new Error("not in the row: " + a); return treed(FROW.replace(a, () => b)); };
const FBOXOF = (src, k) => new RegExp(`<div class="amb-filter"><button[^>]*aria-controls="row-${k}"[\\s\\S]*?<\\/div><\\/div>\\n`).exec(src)[0];
const FPRESS = (src, k, word, v) => { const box = FBOXOF(src, k), to = box.replace(new RegExp(`aria-pressed="(?:true|false)"((?: aria-disabled="true")?>(?:(?!</button>)[\\s\\S])*?<span class="amb-filter__word">${word}</span>)`), `aria-pressed="${v}"$1`); if (to === box) throw new Error("no " + word + " in " + k); return src.replace(box, () => to); };
const FVALUE = (src, k, word) => src.replace(new RegExp(`(aria-controls="row-${k}">[A-Za-z]+ <span class="amb-filter__value">)[^<]*`), `$1${word}`);
const FMONTH = FBOXOF(FROW, "month"), FBOX = (k) => FMONTH.replaceAll("row-month", "row-" + k.toLowerCase()).replace("Month <span", k + " <span").replace('aria-label="Month"', `aria-label="${k}"`);
const FCLEAR = '\n<button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter-row__clear" aria-disabled="false">Clear</button>';
/* 0.7.37: the specimen's head that explains itself, a stacking table of three explained heads, in the work screen. EX
   swaps one exact string in it; EXOUT is the Out head as far as its word, EXLINE its line, EXGLYPH the info glyph */
const EXT = cut(/<table class="amb-table amb-table--stack"><caption>What each book holds<\/caption>[\s\S]*?<\/table>/), EX = (a, b) => { if (!EXT.includes(a)) throw new Error("not in the table: " + a); return treed(EXT.replace(a, () => b)); };
const EXOUT = '<th scope="col" class="is-num"><span class="amb-explain"><button type="button" class="amb-explain__btn" aria-expanded="false" aria-controls="explain-out" aria-describedby="explain-out">Out';
const EXLINE = '<span class="amb-explain__line" id="explain-out" aria-hidden="true" hidden>Promised to customers and not yet handed over.</span>', EXGLYPH = '<svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg>';
const PAPERHEAD = '<thead><tr><th scope="col">Action</th><th scope="col">Owner</th>';
const PAPEREX = '<thead><tr><th scope="col">Action</th><th scope="col"><span class="amb-explain"><button type="button" class="amb-explain__btn" aria-expanded="false" aria-controls="explain-owner" aria-describedby="explain-owner">Owner' + EXGLYPH + '</button><span class="amb-explain__line" id="explain-owner" aria-hidden="true" hidden>Who carries the action to its end.</span></span></th>';
/* 0.7.38: the specimen's wide board of lots (G1), whole with its frame, a caption, six lines, a foot and three explained heads. WB
   swaps one exact string in it and puts it before the work screen's inbox heading; WBFRAME is its frame's opening, WBROWS the board less the lines named, MINI a board of four columns */
const WIDEBOARD = cut(/<div class="amb-wide" role="region" aria-labelledby="lots-cap" tabindex="0">[\s\S]*?<\/table><\/div>/), WB = (a, b) => { if (!WIDEBOARD.includes(a)) throw new Error("not in the board: " + a); return treed(WIDEBOARD.replace(a, () => b)); };
const WBFRAME = '<div class="amb-wide" role="region" aria-labelledby="lots-cap" tabindex="0">', WBROWS = (names) => WIDEBOARD.replace(new RegExp('<tr><th scope="row">(' + names.join("|") + ')[^\n]*\n?', "g"), "");
const MINI = '<div class="amb-wide" role="region" aria-labelledby="mini-cap" tabindex="0"><table class="amb-table amb-table--wide"><caption id="mini-cap">Four columns</caption><thead><tr><th scope="col">Lot</th><th scope="col">Grade</th><th scope="col" class="is-num">Held, units</th><th scope="col" class="is-num">Out, units</th></tr></thead><tbody><tr><th scope="row">A12</th><td>A</td><td class="is-num">1</td><td class="is-num">2</td></tr></tbody></table></div>';
/* 0.7.40: the specimen's long ledger of twelve lines (G4), two heads explaining themselves, in the work screen's inbox place. LT swaps one exact string in it;
   LTROWS is the ledger less the lines named; LTHEAD its opening tag */
/* 0.7.47 (the re-check's break): the work screen carries a ledger of its own with the Parts' heads, so a Parts ledger put beside it formed a same-heads pair and evened()
   made it amb-table--even, which a table of four columns and a figure refuses without amb-table--stack. The long-table cases stand on the work screen with its own
   ledger cut out (WORKLEDGER), so no pair forms and nothing is evened: treedL puts the table in that page, treedLRaw leaves it as it is */
const WORKLEDGER = /<table class="amb-table amb-table--long amb-table--stack"><caption>Entries on the book, in whole units<\/caption>[\s\S]*?<\/table>/;
if (!WORKLEDGER.test(work)) throw new Error("the work screen's own ledger is not where the long-table cases cut it");
const workNoLedger = work.replace(WORKLEDGER, ""), treedL = (t) => evened(workNoLedger.replace(INBOXH, t + "\n" + INBOXH));
const LONGTABLE = cut(/<table class="amb-table amb-table--long"><caption>Entries on the book, in whole units<\/caption>[\s\S]*?<\/table>/), LT = (a, b) => { if (!LONGTABLE.includes(a)) throw new Error("not in the ledger: " + a); return treedL(LONGTABLE.replace(a, () => b)); };
const LONGSTACK = cut(/<table class="amb-table amb-table--long amb-table--stack"><caption>The same entries, stacked on a phone<\/caption>[\s\S]*?<\/table>/), LTHEAD = '<table class="amb-table amb-table--long">', LTROWS = (codes) => LONGTABLE.replace(new RegExp('<tr><th scope="row">(' + codes.join("|") + ')[^\n]*\n?', "g"), "");
/* 0.7.40: the specimen's heads that sort (G2), a stacking table of four sortable heads (sorted by lot) and a wide board of eight (sorted by
   price). SO swaps one exact string in the first and puts it before the work screen's inbox heading; SW does the same in the wide board.
   SMARK is a head's mark, SLOT the Lot head whole, SHELD the Held head whole; SFIVE is SORTT with the lines named taken away */
const SORTT = cut(/<table class="amb-table amb-table--stack"><caption>Lots on the shelf<\/caption>[\s\S]*?<\/table>/), SO = (a, b) => { if (!SORTT.includes(a)) throw new Error("not in the table: " + a); return treed(SORTT.replace(a, () => b)); };
const WIDESORT = cut(/<div class="amb-wide" role="region" aria-labelledby="sorted-cap" tabindex="0">[\s\S]*?<\/table><\/div>/), SW = (a, b) => { if (!WIDESORT.includes(a)) throw new Error("not in the board: " + a); return treed(WIDESORT.replace(a, () => b)); };
const SMARK = '<svg class="amb-icon amb-sort__mark" aria-hidden="true"><use href="#amb-chevron"/></svg>';
/* 0.7.40 (the review's L2): a column that sorts holds its dates as <time datetime>. DATED turns the ledger's plain dates (DD Mon YYYY cells) into them;
   SORTDATE is the Date head made a sortable one, sorted ascending */
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DATED = (h) => h.replace(/<td([^>]*)>(\d{2}) ([A-Z][a-z]{2}) (\d{4})<\/td>/g, (m, a, d, mo, y) => `<td${a}><time datetime="${y}-${String(MON.indexOf(mo) + 1).padStart(2, "0")}-${d}">${d} ${mo} ${y}</time></td>`);
const SORTDATE = '<th scope="col" aria-sort="ascending"><button type="button" class="amb-sort" data-amb-sort="date">Date' + SMARK + "</button></th>";
const SLOT = '<th scope="col" aria-sort="ascending"><button type="button" class="amb-sort" data-amb-sort="lot">Lot' + SMARK + '</button></th>';
const SHELD = '<th scope="col" class="is-num"><button type="button" class="amb-sort" data-amb-sort="held" data-amb-sort-first="descending">Held' + SMARK + '</button></th>';
const SLINES = (names) => SORTT.replace(new RegExp('<tr><th scope="row">(' + names.join("|") + ')[^\n]*\n?', "g"), "");
/* 0.7.57: a table that sorts itself (data-amb-sort="self"), the specimen's orders table: two parts, each ending in a subtotal whose name spans
   the columns before its figure, a third holding a none row, and a foot whose Total does the same. SF swaps one exact string in it (or in the
   table given) and puts it before the work screen's inbox heading; SDAY is its first Day cell, KDAY the same day written in words with a key */
const SELF = cut(/<table class="amb-table amb-table--stack" data-amb-sort="self"><caption>Orders on the book[\s\S]*?<\/table>/), SF = (a, b, t = SELF) => { if (!t.includes(a)) throw new Error("not in the table that sorts itself: " + a); return treed(t.replace(a, () => b)); };
const SDAY = '<td data-label="Day"><time datetime="2026-11-02">02 Nov 2026</time></td>', KDAY = (key) => `<td data-label="Day" data-amb-key="${key}">02 Nov 2026</td>`;
/* 0.7.57, the review's 3 and 9: filters that narrow by themselves, the specimen's row (over its steps table and asks list) and its Filters
   (over the lots), each put in a stack at the end of the report's first section. NR and NS swap one exact string in each (every match with all) */
const NROW = cut(/<div class="amb-filter-row" role="group" aria-label="Filter the steps" data-amb-narrows="narrow-steps narrow-asks">[\s\S]*?<li class="amb-empty" data-amb-none hidden>Nothing waits under these filters\.<\/li><\/ul>/);
const NSEG = cut(/<div class="amb-segment amb-segment--wrap" role="group" aria-label="Show the lots" data-amb-narrows="narrow-books">[\s\S]*?<li class="amb-empty" data-amb-none hidden>No lot on this book\.<\/li><\/ul>/);
const inDoc = (t) => { const at = report.indexOf("</section>"); return report.slice(0, at) + '<div class="amb-stack">' + t + "</div>\n" + report.slice(at); };
const NSWAP = (src) => (a, b, all) => { if (!src.includes(a)) throw new Error("not in the narrowing part: " + a.slice(0, 60)); return inDoc(all ? src.split(a).join(b) : src.replace(a, () => b)); };
const NR = NSWAP(NROW), NS = NSWAP(NSEG), NDESK = '<span class="amb-filter__word">Desk</span><span class="amb-segment__count">3</span>';
/* 0.7.41: a to-do's meter (G17), the Parts' first to-do (Overdue, one figure and a meter straight under it), put into the work screen's queue.
   TM swaps one exact string in it; TMETER is the meter whole, TFIG the figures block, TLABEL its aria-label; TDONE is the same to-do Done and
   with no controls (TDONE0 without the meter), TAFTER the meter put after the to-do's text */
const TODOM = cut(/<article class="amb-task amb-task--neg">\n<div class="amb-task__head">[\s\S]*?<\/article>/);
if (!TODOM.includes("<progress")) throw new Error("the Parts' first to-do carries no meter");
const TMETER = /<progress class="amb-meter"[^>]*><\/progress>/.exec(TODOM)[0], TFIG = /<div class="amb-task__figures">[\s\S]*?<\/div>\n/.exec(TODOM)[0], TLABEL = ' aria-label="MYR 2,670.00 of the MYR 5,000.00 largest balance"';
const TSW = (t) => work.replace(/<article class="amb-task amb-task--neg">\n<div class="amb-task__head">[\s\S]*?<\/article>/, () => t);
const TM = (a, b) => { if (!TODOM.includes(a)) throw new Error("not in the to-do: " + a); return TSW(TODOM.replace(a, () => b)); };
/* the figures and the meter written out: TF puts the stats given and the meter given in the to-do's place, TSTAT is one stat, TMET a meter, TOWED the to-do's own figure */
const TSTAT = (label, v) => `<div class="amb-stat"><span class="amb-stat__label">${label}</span><span class="amb-stat__value">${v}</span></div>`, TMET = (max, value, label) => `<progress class="amb-meter" max="${max}" value="${value}" aria-label="${label}"></progress>`;
const TOWED = '<span class="amb-unit">MYR</span> 2,670.00', TF = (stats, meter) => TSW(TODOM.replace(TFIG, () => `<div class="amb-task__figures">${stats}</div>\n`).replace(TMETER, () => meter));
if (!TFIG.includes(TSTAT("Owed", TOWED))) throw new Error("the to-do's figure is not as the cases write it");
const TDONE = TODOM.replace("amb-task amb-task--neg", "amb-task amb-task--pos").replace('amb-chip amb-chip--neg">Overdue', 'amb-chip amb-chip--pos">Done').replace(/<div class="amb-task__acts">[\s\S]*?<\/div>\n/, ""), TDONE0 = TDONE.replace(TMETER + "\n", "");
const TAFTER = TODOM.replace(TMETER + "\n", "").replace(/(<p class="amb-task__text">[^<]*<\/p>\n)/, (m) => m + TMETER + "\n");
if (TDONE === TODOM || TDONE.includes("amb-task__acts") || TAFTER === TODOM || !TAFTER.includes("</p>\n<progress")) throw new Error("the to-do's variants did not take");
/* 0.7.41: a notice that acts (G12), the Parts' notice with two small pills and an empty status, put over the work screen's panes (where a notice
   may stand for both). NA swaps one exact string in it; ACTS is the actions whole, STAT the status, OPEN and THROW the two pills, SENT the
   sentence, TITLE the title */
const ACTN = cut(/<div class="amb-notice"><svg class="amb-icon" aria-hidden="true"><use href="#amb-info"\/><\/svg><span><span class="amb-notice__title">Draft kept[\s\S]*?<\/span><\/span><\/div>/);
const ACTS = /<span class="amb-notice__acts">.*?<\/button><\/span>/.exec(ACTN)[0], STAT = '<span class="amb-notice__status" role="status"></span>', SENT = " Open it to finish, or throw it away.", TITLE = '<span class="amb-notice__title">Draft kept on this device.</span>';
const OPEN = /<button type="button" class="amb-pill amb-pill--sm" data-spec-toast="[^"]*">Open the draft<\/button>/.exec(ACTN)[0], THROW = /<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="[^"]*">Throw it away<\/button>/.exec(ACTN)[0];
const NA = (a, b) => { if (!ACTN.includes(a)) throw new Error("not in the notice: " + a); return abovePanes(ACTN.replace(a, () => b)); };
if (!ACTN.includes(TITLE + SENT + ACTS + STAT)) throw new Error("the acting notice is not as the cases read it");
/* 0.7.37: the specimen's status end of five, in the work screen. ST swaps one exact string in the status; WAITP is the
   Waiting pill, KEYC the key's circle, APPR the Approve link's opening */
const STATUS5 = cut(/<div class="amb-status" role="group" aria-label="Status">[\s\S]*?<\/div><\/div>/), ST = (a, b) => { if (!STATUS5.includes(a)) throw new Error("not in the status: " + a); return treed(STATUS5.replace(a, () => b)); };
const WAITP = '<button type="button" class="amb-pill amb-pill--quiet" aria-label="Waiting, 3"><svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-inbox"/></svg><span class="amb-status__word">Waiting</span><span class="amb-segment__count">3</span></button>';
const KEYC = '<button type="button" class="amb-circle amb-circle--plain" aria-label="Names and IDs"><svg class="amb-icon" aria-hidden="true"><use href="#amb-key"/></svg></button>';
const APPR = '<a class="amb-pill amb-pill--quiet" href="/accounts/approve" aria-label="Approve, 12, in Accounts">';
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
/* 0.7.41, G14: a fold with a line of words after its title (and a count), changed one way at a time */
const F14T = "Prices by size</h3>", F14M = "</svg></summary>", F14LINE = (w, tag = "span") => `<${tag} class="amb-disclose__line">${w}</${tag}>`, F14CHIP = '<span class="amb-chip">3</span>';
const fold14 = (fn) => work.replace(foot, fn(FOLD12) + foot);
/* 0.7.42, G19: the Parts' statement (blocks, a subtotal ending each, a group row opening the second), put into the report's figures section ahead of its own table, changed one way at a time */
const ST19 = cut(/<table class="amb-table amb-table--stack amb-table--figures"><caption>Profit and cash[\s\S]*?<\/table>\n<p class="amb-basis">[^\n]*<\/p>/);
const G19 = '<tr class="amb-table__group"><th scope="rowgroup" colspan="3">Cash against it</th></tr>', SUB19 = '<tr class="amb-table__subtotal"><th scope="row">Gross margin</th>';
const COLL19 = /<tr><th scope="row">Collected in cash<\/th>.*?<\/tr>/.exec(ST19)[0], REV19 = '<tr><th scope="row">Revenue</th>', FIG19 = '<div class="amb-stack"><table class="amb-table amb-table--stack amb-table--figures"><caption>Interest';
const T19 = (a, b, st = ST19) => { if (a && !st.includes(a)) throw new Error("not in the statement: " + a); return report.replace(FIG19, '<div class="amb-stack">' + (a ? st.replace(a, () => b) : st) + "\n" + FIG19.replace('<div class="amb-stack">', "")); };
const ASSUB19 = (line) => '<tr class="amb-table__subtotal">' + line.slice(4), GM19 = /<tr class="amb-table__subtotal"><th scope="row">Gross margin<\/th>.*?<\/tr>/.exec(ST19)[0];
/* 0.7.45: a pace in the work screen's first inbox row. GL and PL are the goods and the paid lane (whole, figure), PA the row with a pace of the lanes given */
const ROWSUB = '<span class="amb-row__sub">Tide Provisions, a question</span>';
if (!work.includes(ROWSUB)) throw new Error("the work screen's first inbox row is not as the pace cases read it");
const GL = (max, value) => `<progress class="amb-meter amb-pace__lane" max="${max}" value="${value}"></progress>`, PL = (max, value) => `<progress class="amb-meter amb-pace__lane amb-pace__lane--paid" max="${max}" value="${value}"></progress>`;
const PLANM = '<progress class="amb-meter" max="100" value="38" aria-label="38 per cent of the target is held"></progress>';
if (!plan.includes(PLANM)) throw new Error("the plan's meter row is not as the pace cases read it");
/* 0.7.46: the plan's meter row (a thumb, the text, the trail, the meter), changed one way at a time by PN */
const MROW = /<li class="amb-row amb-row--meter">[\s\S]*?<\/li>/, THUMB = '<span class="amb-thumb" data-mood="lagoon" aria-hidden="true">HS</span>', ROWTRAIL = '<span class="amb-row__trail">';
if (!MROW.test(plan) || !MROW.exec(plan)[0].includes(THUMB) || !MROW.exec(plan)[0].includes(ROWTRAIL)) throw new Error("the plan's meter row is not as the meter row cases read it");
const PN = (fn) => plan.replace(MROW, (r) => fn(r));
const PM = (c) => plan.replace(PLANM, () => PLANM.replace('class="amb-meter"', `class="${c}"`)), PLAN = plan;
const PACE0 = `<span class="amb-pace" aria-hidden="true">${GL(5, 2.5)}${PL(450, 225)}</span>`;
const PA = (g = GL(5, 2.5), p = PL(450, 225)) => work.replace(ROWSUB, () => ROWSUB + `<span class="amb-pace" aria-hidden="true">${g}${p}</span>`);
/* 0.7.43, G23: the Parts' wide statement in column groups (its Segment, frame and basis), put before the work screen's inbox heading, changed one way at a time;
   GS is a small one made from a list of groups, [name, columns] each: two lines, a subtotal, a group row and a foot, every column carrying its head's marks.
   UNGROUP takes the marks and the group head row off one; FN is a stacking figures table of n columns, put into the report ahead of its own */
const STMT = cut(/<div class="amb-segment" role="group" aria-label="Columns shown">[\s\S]*?<p class="amb-basis">[^\n]*<\/p>\n(?=<\/div>)/);
const SG = (a, b) => { if (!STMT.includes(a)) throw new Error("not in the statement: " + a); return treed(STMT.replace(a, () => b)); };
const GS = (spec = [["months", 6], ["quarters", 4], ["halves", 2], ["year", 1]]) => {
  const cols = spec.flatMap(([g, n]) => Array.from({ length: n }, (_, i) => ({ g, i, w: g[0].toUpperCase() + (i + 1) })));
  const m = (c) => ` data-amb-group="${c.g}"${c.i ? "" : " data-amb-group-start"}`, cells = (v) => cols.map((c) => `<td class="is-num"${m(c)}>${v}</td>`).join("");
  return `<div class="amb-wide" role="region" aria-labelledby="gs-cap" tabindex="0"><table class="amb-table amb-table--wide amb-table--figures"><caption id="gs-cap">A statement</caption>
<thead>
<tr><td></td>${spec.map(([g, n]) => `<th scope="colgroup" colspan="${n}" data-amb-group="${g}" data-amb-group-start>${g}</th>`).join("")}</tr>
<tr><th scope="col">Line, MYR '000</th>${cols.map((c) => `<th scope="col" class="is-num"${m(c)}>${c.w}</th>`).join("")}</tr>
</thead>
<tbody>
<tr><th scope="row">Revenue</th>${cells("4.0")}</tr>
<tr><th scope="row">Cost of goods</th>${cells("-1.5")}</tr>
<tr class="amb-table__subtotal"><th scope="row">Gross margin</th>${cells("2.5")}</tr>
</tbody>
<tbody>
<tr class="amb-table__group"><th scope="rowgroup" colspan="${cols.length + 1}"><span>After margin</span></th></tr>
<tr><th scope="row">Tax</th>${cells("-0.5")}</tr>
</tbody>
<tfoot><tr><th scope="row">Profit</th>${cells("2.0")}</tr></tfoot></table></div>
<p class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> Invented, and level in every column.</p>`;
};
const GSHEAD1 = /<tr><td><\/td>.*?<\/tr>\n/, MARKS = / data-amb-group(-start|="[^"]*")/g, UNGROUP = (t) => t.replace(GSHEAD1, "").replace(MARKS, "").replace(/(<th scope="col" class="is-num">)(\w+)</g, "$1$2, MYR '000<");
const GSBASE = GS(), GSB = (a, b) => { if (!GSBASE.includes(a)) throw new Error("not in the small statement: " + a); return treed(GSBASE.replace(a, () => b)); };
const FN = (n) => { const h = Array.from({ length: n - 1 }, (_, i) => `Column ${i + 1}, MYR '000`); return `<div class="amb-stack"><table class="amb-table amb-table--stack amb-table--figures"><caption>Many columns</caption><thead><tr><th scope="col">Line</th>${h.map((x) => `<th scope="col" class="is-num">${x}</th>`).join("")}</tr></thead><tbody><tr><th scope="row">Revenue</th>${h.map((x) => `<td data-label="${x}" class="is-num">1.0</td>`).join("")}</tr></tbody></table>
<p class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> Invented.</p>`; };
const FNREP = (n) => report.replace(FIG19, FN(n) + "\n" + FIG19.replace('<div class="amb-stack">', ""));
const GSROW1 = '<tr><td></td>', GSMON = 'colspan="6" data-amb-group="months" data-amb-group-start>months</th>', GSHEAD2 = '<th scope="col" class="is-num" data-amb-group="months" data-amb-group-start>M1</th>';
/* 0.7.47: the Parts' register in parts (a brief table, a part open behind its toggle, a part folded, a part with nothing in it) and its two tables that share
   their heads, each put into the work screen before the inbox heading and changed one way at a time. RG swaps one exact string in the register, EV in the two tables;
   TOGO is the open part's toggle whole, GASP the folded part whole, NONER the none row, REFB a reference's button */
const REG47 = cut(/<div class="amb-room"><table class="amb-table amb-table--stack amb-table--brief">[\s\S]*?<\/table><\/div>/);
const RG = (a, b) => { if (!REG47.includes(a)) throw new Error("not in the register: " + a); return treedRaw(REG47.replace(a, () => b)); };
const TOGO = '<button class="amb-table__toggle" type="button" aria-controls="orders-oil" aria-expanded="true">Oil · 2 orders · RM 18,450.50 sold</button>';
const GASP = /<tbody id="orders-gas">[\s\S]*?<\/tbody>/.exec(REG47)[0], NONER = '<tr class="amb-table__none"><td colspan="6">No orders on this book in November.</td></tr>';
const REFB = '<button type="button" class="amb-ref" data-spec-toast="Opened AX1-ZED">AX1-ZED</button>', AXROW = /<tr><th scope="row"><button type="button" class="amb-ref" data-spec-toast="Opened AX1-ZED">[\s\S]*?<\/tr>/.exec(REG47)[0];
const EVEN47 = cut(/<table class="amb-table amb-table--stack amb-table--even"><caption>Oil, November 2026[\s\S]*?<\/table>\n<p class="amb-basis">Another book[^\n]*<\/p>\n<table class="amb-table amb-table--stack amb-table--even"><caption>Gas, November 2026[\s\S]*?<\/table>/);
const EVBETWEEN = /<\/table>\n(<p class="amb-basis">Another book[^\n]*<\/p>)\n<table/.exec(EVEN47)[1];
const EV = (a, b) => { if (!EVEN47.includes(a)) throw new Error("not in the tables: " + a); return treedRaw(EVEN47.replace(a, () => b)); };
const EVALL = (a, b) => treedRaw(EVEN47.split(a).join(b));
/* a table that is not even carries no is-day either, so a case that strips the one strips the other and the page builds, warning by name */
const EVPLAIN = (x) => x.split(" amb-table--even").join("").split(' class="is-day"').join("");
const [EVA, EVB] = EVEN47.split(EVBETWEEN);
if (EVB === undefined || EVEN47.split(EVBETWEEN).length !== 2) throw new Error("the basis between the tables is not there once");
for (const [t, s] of [[TOGO, REG47], [GASP, REG47], [NONER, REG47], [REFB, REG47], [AXROW, REG47], [EVBETWEEN, EVEN47]]) if (!s.includes(t)) throw new Error("the register cases do not read the specimen: " + t.slice(0, 60));
/* rule 14: a page with one change, which must find its mark, so a fault never passes by missing it; the report's shell as written */
const HR = (s, a, b) => { const t = s.replace(a, b); if (t === s) throw new Error("the hour's case does not find its mark: " + a.slice(0, 60)); return t; };
const SHELL = /<div class="amb-shell" data-mood="[a-z]+">/.exec(report)[0];
/* 0.7.54: a time that ages, put in the report's hero; a fold kept in the work screen's record beside its kept sheet, each changed one way at a time */
const AG = (t) => HR(report, "Figures as at 31 Oct 2026.</p>", `Figures as at 31 Oct 2026. Drawn ${t}.</p>`), AT = (a = "data-amb-age", w = "just now") => AG(`<time datetime="2026-12-05T11:02+08:00" ${a}>${w}</time>`);
const OTPD = '<dialog class="amb-sheet" data-mood="flare" id="sheet-otp" aria-labelledby="sheet-otp-title">', FOLDTAG = '<details class="amb-disclose amb-disclose--fold">';
const KFOLD = FOLD12.replace(FOLDTAG, '<details class="amb-disclose amb-disclose--fold" id="sizes" data-amb-keep>'), KSHEET = OTPD.replace(">", " data-amb-keep>");
const KP = (fold = KFOLD, sheet = KSHEET) => { if (!FOLD12.includes(FOLDTAG)) throw new Error("the kept fold's case does not find its mark"); return HR(work.replace(foot, fold + foot), OTPD, sheet); };
/* 0.7.54: a ring that breathes: the plan's meter row with its thumb made a live ring and its second line saying so, each part changed one
   way at a time; and the work screen's sheet, its head and its body */
const HSROW = '<span class="amb-thumb" data-mood="lagoon" aria-hidden="true">HS</span><span class="amb-row__text"><span class="amb-row__title">Harbour Savings</span><span class="amb-row__sub">Savings pocket, 38% of the target</span></span>';
const RING = (c = "amb-thumb amb-thumb--ring amb-thumb--round amb-thumb--sm amb-kind-4 is-live") => `<span class="${c}" aria-hidden="true">HS</span>`;
const LV = (thumb = RING(), sub = '<span class="amb-pos">Working</span>, counting the pocket', title = "Harbour Savings") => HR(plan, HSROW, `${thumb}<span class="amb-row__text"><span class="amb-row__title">${title}</span><span class="amb-row__sub">${sub}</span></span>`);
const OTPH = '<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-otp-title">', OTPB = '<div class="amb-sheet__body">', HEADRING = RING("amb-thumb amb-thumb--ring amb-thumb--round amb-thumb--sm amb-kind-2 is-live");
/* 0.7.66: a screen that leads with one thing: the lead hero and its kicker, the lede, a list on a card, a row's open mark and a quiet head */
const LEAD66 = "<div class=\"amb-shell\" data-mood=\"lagoon\"><main class=\"amb-screen\"><header class=\"amb-hero amb-hero--lead amb-mesh\"><p class=\"amb-hero__kicker\">Open until 17:00</p><h1 class=\"amb-hero__title\">Needs you</h1></header>\n<div class=\"amb-lede\"><p class=\"amb-lede__label\">To pay now</p><p class=\"amb-lede__figure\">MYR 152.00</p><p class=\"amb-lede__line\">1 bill is due. 1 account is low.</p><p class=\"amb-lede__acts\"><button type=\"button\" class=\"amb-pill\">Pay Harbour Mart</button><button type=\"button\" class=\"amb-pill amb-pill--quiet\">Approve</button></p></div>\n<h2 class=\"amb-section amb-section--quiet\">To do</h2>\n<ul class=\"amb-list amb-list--card\"><li><button type=\"button\" class=\"amb-row\"><span class=\"amb-thumb\" aria-hidden=\"true\">HM</span><span class=\"amb-row__text\"><span class=\"amb-row__title\">Harbour Mart</span><span class=\"amb-row__sub\">To pay today</span></span><span class=\"amb-row__trail\"><span class=\"amb-row__amount\">MYR 152.00</span><svg class=\"amb-icon amb-row__more\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></span></button></li></ul></main></div>";
const L66 = (...ab) => { let s = LEAD66; for (let i = 0; i < ab.length; i += 2) { const t = s.replace(ab[i], ab[i + 1]); if (t === s) throw new Error("not in the lead screen: " + ab[i]); s = t; } return s; };
const KICK66 = '<p class="amb-hero__kicker">Open until 17:00</p>', LINE66 = '<p class="amb-lede__line">1 bill is due. 1 account is low.</p>', ACTS66 = /<p class="amb-lede__acts">[\s\S]*?<\/p>/.exec(LEAD66)[0];
const PAY66 = '<button type="button" class="amb-pill">Pay Harbour Mart</button>', APP66 = '<button type="button" class="amb-pill amb-pill--quiet">Approve</button>', MORE66 = '<svg class="amb-icon amb-row__more" aria-hidden="true"><use href="#amb-chevron"/></svg>';
const HEAD66 = '<h2 class="amb-section amb-section--quiet">To do</h2>', FIG66 = '<p class="amb-lede__figure">MYR 152.00</p>', LAB66 = '<p class="amb-lede__label">To pay now</p>';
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
  ["a fold with a line and a count", fold14((x) => x.replace(F14T, F14T + F14LINE("What one bag costs at each size") + F14CHIP)), null],
  ["a fold with a line of 80 letters", fold14((x) => x.replace(F14T, F14T + F14LINE("abcd ".repeat(15) + "abcde") + F14CHIP)), null],
  ["a fold's line of 81 letters", fold14((x) => x.replace(F14T, F14T + F14LINE("abcd ".repeat(16) + "a") + F14CHIP)), "a fold's line is 81 letters"],
  ["a fold with a second line", fold14((x) => x.replace(F14T, F14T + F14LINE("What one bag costs") + F14LINE("At each size"))), "a second line in a fold's head"],
  ["a fold's line that is not a span", fold14((x) => x.replace(F14T, F14T + F14LINE("What one bag costs at each size", "em"))), "a fold's line is"],
  ["a fold's line after its count", fold14((x) => x.replace(F14T, F14T + F14CHIP + F14LINE("What one bag costs at each size"))), "a fold's line is"],
  ["a fold's line after its chevron", fold14((x) => x.replace(F14M, "</svg>" + F14LINE("What one bag costs at each size") + "</summary>")), "ends with its chevron"],
  ["a fold's count after its chevron", fold14((x) => x.replace(F14T, F14T + F14LINE("What one bag costs at each size")).replace(F14M, "</svg>" + F14CHIP + "</summary>")), "ends with its chevron"],
  ["a link in a fold's line", fold14((x) => x.replace(F14T, F14T + F14LINE('What <a href="#prices">one bag costs</a> at each size'))), "a control or a link in a fold's line", "a control in a fold's head"],
  ["a button in a fold's line", fold14((x) => x.replace(F14T, F14T + F14LINE('What one bag costs <button type="button" class="amb-pill amb-pill--sm">Edit</button>'))), "a control or a link in a fold's line", "a control in a fold's head"],
  ["a fold's line that repeats its title", fold14((x) => x.replace(F14T, F14T + F14LINE("Prices by size, one bag at a time"))), "repeats its title"],
  ["a fold's line with no words", fold14((x) => x.replace(F14T, F14T + F14LINE(""))), "a fold's line with no words"],
  /* the review's R3: a fold's line takes no tone, on it or inside it; its count's chip may carry one */
  ["a fold with a line and a warn count as it stands", fold14((x) => x.replace(F14T, F14T + F14LINE("What one bag costs at each size") + '<span class="amb-chip amb-chip--warn">4</span>')), null],
  ["a fold's line carrying amb-warn", fold14((x) => x.replace(F14T, F14T + '<span class="amb-disclose__line amb-warn">What one bag costs at each size</span>' + F14CHIP)), "a tone on a fold's line (amb-warn)"],
  ["a fold's line with amb-muted inside it", fold14((x) => x.replace(F14T, F14T + F14LINE('What <span class="amb-muted">one bag</span> costs at each size') + F14CHIP)), "a tone on a fold's line (amb-muted)"],
  ["a fold's line in its body", fold14((x) => x.replace('<div class="amb-disclose__body">', '<div class="amb-disclose__body">' + F14LINE("What one bag costs at each size"))), "a line outside a fold's head"],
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
  ["a to-do to Watch with a control", work.replace(WARN, WATCH.replace("</article>", '<div class="amb-task__acts"><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Remind them</button></div>\n</article>') + WARN), "a to-do to Watch with a button"],
  /* 0.7.35: a to-do keeps up to three small quiet controls, and a to-do to Watch its links */
  ["a to-do to Watch with its links", work.replace(WARN, WATCH.replace("</article>", '<div class="amb-task__acts"><a class="amb-pill amb-pill--sm amb-pill--quiet" href="#orders">Their orders</a><a class="amb-pill amb-pill--sm amb-pill--quiet" href="#rows">Their rows</a></div>\n</article>') + WARN), null],
  ["a to-do to Watch with a link and a button", work.replace(WARN, WATCH.replace("</article>", '<div class="amb-task__acts"><a class="amb-pill amb-pill--sm amb-pill--quiet" href="#orders">Their orders</a><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Remind them</button></div>\n</article>') + WARN), "a to-do to Watch with a button"],
  ["a to-do to Watch with a link to nowhere", work.replace(WARN, WATCH.replace("</article>", '<div class="amb-task__acts"><a class="amb-pill amb-pill--sm amb-pill--quiet">Their orders</a></div>\n</article>') + WARN), "goes nowhere"],
  ["a to-do's link to nowhere", work.replace('<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#rows"', '<a class="amb-pill amb-pill--sm amb-pill--quiet"'), "goes nowhere"],
  ["a to-do's link to an empty href", work.replace('<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#rows"', '<a class="amb-pill amb-pill--sm amb-pill--quiet" href=""'), "goes nowhere"],
  ["a to-do's link to a stand-in", work.replace('<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#rows"', '<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#"'), "a stand-in"],
  ["a to-do's link to the guide's dots", work.replace(WARN, WATCH.replace("</article>", '<div class="amb-task__acts"><a class="amb-pill amb-pill--sm amb-pill--quiet" href="...">Their orders</a></div>\n</article>') + WARN), "a stand-in"],
  ["a to-do's link to another window", work.replace('<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#rows"', '<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#rows" target="_blank"'), "another window"],
  ["a to-do's copy of nothing", work.replace(/data-amb-copy="Juniper Kitchens[^"]*"/, 'data-amb-copy=""'), "nothing in data-amb-copy"],
  ["a to-do's bare copy", work.replace(/data-amb-copy="Juniper Kitchens[^"]*"/, "data-amb-copy"), "nothing in data-amb-copy"],
  ["a to-do's link to a script", work.replace('<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#rows"', '<a class="amb-pill amb-pill--sm amb-pill--quiet" href="javascript:void(0)"'), "a stand-in"],
  ["a task with two rows of controls", work.replace(">Send a reminder</button>", '>Send a reminder</button></div><div class="amb-task__acts"><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Call</button>'), "a second row of controls"],
  ["a to-do with one filled control among three", work.replace('class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="Nothing was sent', 'class="amb-pill amb-pill--sm" data-spec-toast="Nothing was sent'), "one of them filled"],
  ["a to-do with two controls of one name", work.replace(">Copy the reminder</button>", ">Send a Reminder</button>"), "both read"],
  ["a to-do's control that is not a pill", work.replace('<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#rows"', '<a href="#rows"'), "not a pill"],
  /* 0.7.36: a tree of introductions, put in the work screen's queue */
  ["a tree as it stands", treed(TREEP), null],
  ["a tree six generations deep", treed(deep(6)), null],
  ["a tree with a box that opens", treed(TREEP.replace('<div class="amb-tree__box"><span class="amb-tree__name">Kite', '<a class="amb-tree__box" href="#kite"><span class="amb-tree__name">Kite').replace('New this month</span></div>', 'New this month</span></a>')), null],
  ["a tree seven generations deep", treed(deep(7)), "seven generations"],
  ["a tree with no name", treed(TREEP.replace(' aria-label="Who brought whom"', "")), "a tree is <ul"],
  ["a tree as an ordered list", treed(TREEP.replace('<ul class="amb-tree" ', '<ol class="amb-tree" ').replace(/<\/ul>$/, "</ol>")), "a tree is <ul"],
  ["a person in a tree with no box", treed(TREEP.replace('<li><div class="amb-tree__box"><span class="amb-tree__name">Kite Grocers</span><span class="amb-tree__word">New this month</span></div></li>', '<li><span class="amb-tree__name">Kite Grocers</span></li>')), "opens with their box"],
  ["a box with no word", treed(TREEP.replace('<span class="amb-tree__word">New this month</span>', "")), "the name, then one to three words"],
  ["a box's word too long", treed(TREEP.replace("New this month", "Brought in at the spring fair")), "one to three words"],
  ["a person twice in a tree", treed(TREEP.replace("Kite Grocers", "Harbour Mart")), "two people in one tree read"],
  ["a tree named by its heading", treed('<h2 class="amb-section" id="who-brought">Who brought whom</h2>\n' + TREEP.replace('aria-label="Who brought whom"', 'aria-labelledby="who-brought"')), null],
  ["a tree named by a heading that is not there", treed(TREEP.replace('aria-label="Who brought whom"', 'aria-labelledby="who-brought"')), "which no element on the page carries"],
  ["a tree with one box current", treed(OPENS(TREEP).replace('<button type="button" class="amb-tree__box">', '<button type="button" class="amb-tree__box" aria-current="true">')), null],
  ["a tree not kept a list", treed(TREEP.replace('<ul class="amb-tree" role="list" ', '<ul class="amb-tree" ')), "a tree is <ul"],
  ["the people brought, not kept a list", treed(TREEP.replace('<ul class="amb-tree__sub" role="list" ', '<ul class="amb-tree__sub" ')), "hears who brought them"],
  ["the people brought, named for another", treed(TREEP.replace('aria-label="Brought by Harbour Mart"', 'aria-label="Brought by Kite Grocers"')), "hears who brought them"],
  ["words loose beside a box", treed(TREEP.replace("New this month</span></div>", "New this month</span></div> joined in March")), "words loose"],
  ["two boxes current in a tree", treed(OPENS(TREEP).replace(/<button type="button" class="amb-tree__box">/g, '<button type="button" class="amb-tree__box" aria-current="true">')), "two boxes current"],
  ["a box current that opens nothing", treed(TREEP.replace('<div class="amb-tree__box">', '<div class="amb-tree__box" aria-current="true">')), 'aria-current="true" marks'],
  /* 0.7.36: an agenda, a calendar of names, put in the work screen's queue */
  ["an agenda as it stands", treed(AGENDA()), null],
  ["filters that combine as they stand", treed(FROW), null],
  /* 0.7.37: a head that explains itself (G3) */
  ["a head that explains itself as it stands", treed(EXT), null],
  ["a head's hint in title", EX('<th scope="col" class="is-num">Held</th>', '<th scope="col" class="is-num" title="On the shelf today">Held</th>'), "shows on a hover alone"],
  ["a head that explains in a table that does not stack", EX("amb-table amb-table--stack", "amb-table"), "is the whole of a column's head"],
  ["a head that explains with words beside it", EX(EXOUT, EXOUT.replace('class="is-num">', 'class="is-num">Units ')), "is the whole of a column's head"],
  ["a head that explains a line's head", EX(EXOUT, EXOUT.replace('<th scope="col"', '<th scope="row"')), "is the whole of a column's head"],
  ["a head that explains itself on a paper", paper.replace(PAPERHEAD, PAPEREX), "on a slide or a paper"],
  ["a head that explains with no line", EX(EXLINE, ""), "then its line, hidden"],
  ["a head's line shown as the page loads", EX(EXLINE, EXLINE.replace(" hidden>", ">")), "then its line, hidden"],
  ["a head's button that opens another line", EX('aria-controls="explain-out"', 'aria-controls="explain-outs"'), "opens and describes its own line"],
  ["a head's button its line does not describe", EX(' aria-describedby="explain-out"', ""), "opens and describes its own line"],
  ["a head's button open as the page loads", EX('aria-expanded="false" aria-controls="explain-out"', 'aria-expanded="true" aria-controls="explain-out"'), "opens and describes its own line"],
  ["a head's button with no glyph", EX(EXOUT + EXGLYPH, EXOUT), "then the info glyph"],
  ["a head's button with another glyph", EX(EXOUT + EXGLYPH, EXOUT + EXGLYPH.replace("amb-info", "amb-chevron")), "then the info glyph"],
  ["a head's glyph before its word", EX(EXOUT + EXGLYPH, EXOUT.replace(/Out$/, "") + EXGLYPH + "Out"), "then the info glyph"],
  ["two lines with one id", EX('"explain-cover" aria-describedby="explain-cover"', '"explain-out" aria-describedby="explain-out"').replace('id="explain-cover"', 'id="explain-out"'), 'the id "explain-out" stands twice on the page'],
  ["a head's line of two words", EX("Promised to customers and not yet handed over.", "Not handed."), "one sentence of three to twenty-four words"],
  ["a head's line with no full stop", EX("not yet handed over.", "not yet handed over"), "ending with a full stop"],
  ["a head's line with a part inside", EX("What customers owe on this book, due or not.", 'What customers owe on this book, in <span class="amb-unit">MYR</span>.'), "plain words with no part inside"],
  ["a head's hint in title on its button", EX('aria-describedby="explain-out">Out', 'aria-describedby="explain-out" title="Promised out">Out'), "a head's hint in title shows on a hover alone"],
  ["a head's hint in data-title", EX('<th scope="col" class="is-num">Held</th>', '<th scope="col" class="is-num" data-title="Held">Held</th>'), null],
  ["a head's hint in title in a table that cannot stack", EX('amb-table amb-table--stack"><caption>', 'amb-table"><caption>').replace(/<span class="amb-explain">[\s\S]*?<\/span><\/span>/g, (m) => /aria-describedby="explain-([\w-]+)">([^<]+)</.exec(m)[2]).replace('<th scope="col" class="is-num">Held</th>', '<th scope="col" class="is-num" title="On the shelf">Held</th>'), "write it in the table's basis under it"],
  ["a head's button outside its head", treed(EXT + '<button type="button" class="amb-explain__btn">More</button>'), "a head's button standing outside its head"],
  ["a head's line loose in a cell", EX('<td data-label="Held" class="is-num">120</td>', '<td data-label="Held" class="is-num">120 <span class="amb-explain__line">On the shelf today.</span></td>'), "a head's line standing outside its head"],
  ["a head's button with an aria-label", EX('aria-describedby="explain-out">Out', 'aria-describedby="explain-out" aria-label="About Out">Out'), "no aria-label, no data-amb-open"],
  ["a head's button that opens a sheet", EX('aria-describedby="explain-out">Out', 'aria-describedby="explain-out" data-amb-open="sheet">Out'), "no aria-label, no data-amb-open"],
  ["a head's line a reader meets in the cells", EX(' id="explain-out" aria-hidden="true" hidden>', ' id="explain-out" hidden>'), "line is aria-hidden"],
  ["a head's line whose id another element holds", EX('<caption>What each book holds</caption>', '<caption id="explain-cover">What each book holds</caption>'), 'the id "explain-cover" stands twice on the page'],
  ["an explained head in a plan's action register", plan.replace(PAPERHEAD, PAPEREX), null],
  ["a figures head with no unit and a comma in its line", report.replace('<th scope="col" class="is-num">Saving, MYR \'000</th>', '<th scope="col" class="is-num"><span class="amb-explain"><button type="button" class="amb-explain__btn" aria-expanded="false" aria-controls="explain-saving" aria-describedby="explain-saving">Saving' + EXGLYPH + '</button><span class="amb-explain__line" id="explain-saving" aria-hidden="true" hidden>What the move saves, by year, against today.</span></span></th>'), "a figure with no unit"],
  ["a cell labelled apart from its explained head", EX('<td data-label="Out" class="is-num">18</td>', '<td data-label="Units out" class="is-num">18</td>'), 'labelled "Units out"'],
  /* 0.7.38: a wide table (G1) */
  ["a wide table as it stands, on the page", treed(WIDEBOARD), null],
  ["a wide table in a sheet as it stands", evened(work.replace("</dialog>", WIDEBOARD + "</dialog>")), null],
  ["a wide table outside its frame", treed(WIDEBOARD.replace(WBFRAME, "").replace(/<\/div>$/, "")), "an amb-table--wide outside an amb-wide frame"],
  ["a wide table's frame with a second thing in it", WB("</table></div>", '</table><p class="amb-basis">What the board shows.</p></div>'), "holds the one amb-table--wide table and nothing else"],
  ["a wide table's frame with words loose in it", WB(WBFRAME, WBFRAME + "Lots: "), "holds the one amb-table--wide table and nothing else"],
  ["a wide table's frame that is no region", WB(' role="region"', ""), "is a named region"],
  ["a wide table's frame the keyboard cannot reach", WB(' tabindex="0"', ""), 'has tabindex="0"'],
  ["a wide table's frame that is left out of the focus order", WB('tabindex="0"', 'tabindex="-1"'), 'has tabindex="0"'],
  ["a wide table's frame named apart from its caption", WB('aria-labelledby="lots-cap"', 'aria-labelledby="lots-caps"'), "named by its own table's caption"],
  ["a wide table with no caption", WB('<caption id="lots-cap">Lots on the board, in whole units</caption>', ""), "named by its own table's caption"],
  ["a wide table that also stacks", WB('class="amb-table amb-table--wide"', 'class="amb-table amb-table--wide amb-table--stack"'), "amb-table--wide with amb-table--stack"],
  ["a wide table of four columns", treed(MINI), "a wide table of 4 columns"],
  ["a wide table whose line is led by a plain cell", WB('<tr><th scope="row">A12 Long grain, 25 unit bags</th>', "<tr><td>A12 Long grain, 25 unit bags</td>"), "is led by its name"],
  ["a wide table whose line's name has no scope", WB('<th scope="row">A14 Short grain, 25 unit bags</th>', "<th>A14 Short grain, 25 unit bags</th>"), "is led by its name"],
  ["a wide table whose foot is led by a plain cell", WB('<th scope="row">Total</th>', "<td>Total</td>"), "is led by its name"],
  ["a wide table of three lines whose heads explain themselves", treed(WBROWS(["B07", "C21", "C25"])), "four lines at least"],
  ["a wide table on a paper", paper.replace('<div class="amb-stack">', '<div class="amb-stack">' + WIDEBOARD), "a wide table on a slide or a paper"],
  ["a wide table on a slide", deck.replace('<div class="amb-slide__body">', '<div class="amb-slide__body">' + WIDEBOARD), "a wide table on a slide or a paper"],
  ["a wide table on a tile", treed('<div class="amb-tile">' + WIDEBOARD + "</div>"), "a wide table standing on amb-tile"],
  ["a wide table whose head hints in title", WB('<th scope="col" class="is-num">Held, units</th>', '<th scope="col" class="is-num" title="On the shelf">Held, units</th>'), "make it a head that explains itself"],
  ["a wide table's explained head with another line's id", WB('aria-controls="explain-lots-free"', 'aria-controls="explain-lots-days"'), "opens and describes its own line"],
  /* 0.7.40: a long table (G4) */
  ["a long table as it stands, on the page", treedL(LONGTABLE), null],
  ["a long table in a pane as it stands", treedL('<div class="amb-pane">' + LONGTABLE + "</div>"), null],
  ["a long table in a sheet as it stands", evened(workNoLedger.replace("</dialog>", LONGTABLE + "</dialog>")), null],
  ["a stacking long table as it stands", treed(LONGSTACK), null],
  ["a stacking long table with a cell that has no label", treed(LONGSTACK.replace(' data-label="Date"', "")), "a cell of an amb-table--stack with no data-label"],
  ["a long table of nine lines", LT(LONGTABLE, LTROWS(["EN-1050", "EN-1051", "EN-1052"])), "a long table of 9 lines"],
  ["a long table that is also wide", LT(LTHEAD, '<table class="amb-table amb-table--long amb-table--wide">'), "amb-table--long with amb-table--wide"],
  ["a long table that is no amb-table", LT(LTHEAD, '<table class="amb-table--long">'), "amb-table--long on what is no amb-table"],
  ["a long table with no head", LT(/<thead>[\s\S]*?<\/thead>\n/.exec(LONGTABLE)[0], ""), "a long table with no head to keep in view"],
  ["a long table on a paper", paper.replace('<div class="amb-stack">', '<div class="amb-stack">' + LONGTABLE), "a long table on a slide or a paper"],
  ["a long table on a slide", deck.replace('<div class="amb-slide__body">', '<div class="amb-slide__body">' + LONGTABLE), "a long table on a slide or a paper"],
  ["a long table on a tile", treedL('<div class="amb-tile">' + LONGTABLE + "</div>"), "a long table standing on amb-tile"],
  ["a long table whose head hints in title", LT('<th scope="col">Date</th>', '<th scope="col" title="The day">Date</th>'), "make it a head that explains itself"],
  /* 0.7.40: the two parts together, a head that sorts (G2) in a long table (G4), as a plain one and as one that stacks */
  ["a long table with a head that sorts, as it stands", treedL(DATED(LONGTABLE).replace('<th scope="col">Date</th>', () => SORTDATE)), null],
  ["a stacking long table with a head that sorts, as it stands", treed(LONGSTACK.split('<th scope="col">Date</th>').length === 2 ? DATED(LONGSTACK).replace('<th scope="col">Date</th>', () => SORTDATE) : "no Date head"), null],
  ["a stacking long table whose sortable head's cells are labelled apart", treed(DATED(LONGSTACK).replace('<th scope="col">Date</th>', '<th scope="col"><button type="button" class="amb-sort" data-amb-sort="date">Date' + SMARK + "</button></th>").replace('data-label="Date"', 'data-label="Day"')), 'labelled "Day"'],
  /* 0.7.40 (the review's L2): a column of dates that sorts is put in order by the day, so each date is a <time datetime> */
  ["a long table with a head that sorts over plain dates", LT('<th scope="col">Date</th>', SORTDATE), "holds dates as words"],
  ["a stacking long table with a head that sorts over plain dates", treed(LONGSTACK.replace('<th scope="col">Date</th>', () => SORTDATE)), "holds dates as words"],
  ["a head that sorts over dates, the last of them plain", treedL(DATED(LONGTABLE).replace('<th scope="col">Date</th>', () => SORTDATE).replace('<td><time datetime="2026-11-12">12 Nov 2026</time></td>', "<td>12 Nov 2026</td>")), 'holds dates as words ("12 Nov 2026")'],
  ["a head that sorts over dates in time elements with no datetime", treedL(DATED(LONGTABLE).replace('<th scope="col">Date</th>', () => SORTDATE).replace(/<time datetime="[^"]*">/g, "<time>")), "holds dates as words"],
  ["a head that sorts over dates and times as words", treedL(DATED(LONGTABLE).replace('<th scope="col">Date</th>', () => SORTDATE).replace('<td><time datetime="2026-11-02">02 Nov 2026</time></td>', "<td>02 Nov 2026, 14:12</td>")), 'holds dates as words ("02 Nov 2026, 14:12")'],
  ["a head that sorts over a column whose row heads are dates, as it stands", SO('<th scope="row">E04 Table salt</th>', '<th scope="row"><time datetime="2026-11-12">12 Nov 2026</time></th>'), null],
  ["a head that sorts over a column whose row heads are dates, one of them plain", SO('<th scope="row">E04 Table salt</th>', '<th scope="row">12 Nov 2026</th>'), 'holds dates as words ("12 Nov 2026")'],
  ["a long table's explained head with another line's id", LT('aria-controls="explain-ledger-code"', 'aria-controls="explain-ledger-units"'), "opens and describes its own line"],
  /* 0.7.40: a head that sorts (G2) */
  ["a head that sorts as it stands", treed(SORTT), null],
  ["sortable heads in a wide table as they stand", treed(WIDESORT), null],
  ["sortable heads in a wide table in a sheet as they stand", evened(work.replace("</dialog>", WIDESORT + "</dialog>")), null],
  ["a table sorted by no head", SO(' aria-sort="ascending"', ""), null],
  ["a table sorted descending by a figures head", SO(SLOT + SHELD, SLOT.replace(' aria-sort="ascending"', "") + SHELD.replace('class="is-num">', 'class="is-num" aria-sort="descending">')), null],
  ["a sortable head that also explains", SO(SHELD, SHELD.replace("</button></th>", '</button><span class="amb-explain"><button type="button" class="amb-explain__btn" aria-expanded="false" aria-controls="explain-held" aria-describedby="explain-held">What' + EXGLYPH + '</button><span class="amb-explain__line" id="explain-held" aria-hidden="true" hidden>What is on the shelf today.</span></span></th>')), "one head does one job", "is the whole of a column's head"],
  ["two heads of one table that carry aria-sort", SO(SHELD, SHELD.replace('class="is-num">', 'class="is-num" aria-sort="descending">')), "heads of one table carry aria-sort"],
  ["aria-sort none", SO(' aria-sort="ascending"', ' aria-sort="none"'), 'says "ascending" or "descending"'],
  ["aria-sort of another word", SO(' aria-sort="ascending"', ' aria-sort="up"'), 'aria-sort="up"'],
  ["aria-sort on a head with no sort button", SO(SLOT + SHELD, SLOT.replace(' aria-sort="ascending"', "") + '<th scope="col" class="is-num" aria-sort="descending">Held</th>'), "a head with no amb-sort button"],
  ["aria-sort on a cell", SO('<td data-label="Out" class="is-num">18</td>', '<td data-label="Out" class="is-num" aria-sort="ascending">18</td>'), "aria-sort on a <td>"],
  ["a head that sorts with no key", SO(' data-amb-sort="held"', ""), "a head that sorts with no key"],
  ["a head that sorts with an empty key", SO('data-amb-sort="held"', 'data-amb-sort=""'), "a head that sorts with no key"],
  ["two sortable heads of one table with one key", SO('data-amb-sort="out"', 'data-amb-sort="held"'), 'share the key "held"'],
  ["a sort button in a body cell", SO('<td data-label="Held" class="is-num">120</td>', '<td data-label="Held" class="is-num"><button type="button" class="amb-sort" data-amb-sort="x">120' + SMARK + '</button></td>'), "is the whole of a column's head"],
  ["a sort button outside a table", treed(SORTT + '<button type="button" class="amb-sort" data-amb-sort="x">More' + SMARK + '</button>'), "is the whole of a column's head"],
  ["a sort button in a head of a table that is no amb-table", SO('class="amb-table amb-table--stack"', 'class="amb-stack"'), "is the whole of a column's head"],
  ["a sort head with no scope", SO(SLOT, SLOT.replace(' scope="col"', "")), "is the whole of a column's head"],
  ["a sort head with words beside its button", SO(SLOT, SLOT.replace("</button></th>", "</button> Units</th>")), "is the whole of a column's head"],
  ["a sort head that is a row's head", SO('<th scope="row">A12 Long grain</th>', '<th scope="row"><button type="button" class="amb-sort" data-amb-sort="x">A12 Long grain' + SMARK + '</button></th>'), "is the whole of a column's head"],
  ["a table of two lines whose heads sort", treed(SLINES(["C21", "D02", "E04"])), "whose heads sort: three at least"],
  ["a table of no lines whose heads sort", treed(SORTT.replace(/<tbody>[\s\S]*<\/tbody>/, "<tbody></tbody>")), "whose heads sort: three at least"],
  ["a head that sorts on a paper", paper.replace('<div class="amb-stack">', '<div class="amb-stack">' + SORTT), "on a slide or a paper"],
  ["a head that sorts on a slide", deck.replace('<div class="amb-slide__body">', '<div class="amb-slide__body">' + SORTT), "on a slide or a paper"],
  ["a sort button with no mark", SO(SLOT, SLOT.replace(SMARK, "")), "then the chevron as its mark, last"],
  ["a sort button with its mark before its word", SO(SLOT, SLOT.replace("Lot" + SMARK, SMARK + "Lot")), "then the chevron as its mark, last"],
  ["a sort button with another glyph", SO(SLOT, SLOT.replace("#amb-chevron", "#amb-down")), "then the chevron as its mark, last"],
  ["a sort button with two marks", SO(SLOT, SLOT.replace(SMARK, SMARK + SMARK)), "then the chevron as its mark, last"],
  ["a sort button whose glyph is not its mark", SO(SLOT, SLOT.replace("amb-icon amb-sort__mark", "amb-icon")), "then the chevron as its mark, last"],
  ["a sort button with no word", SO(SLOT, SLOT.replace("Lot" + SMARK, SMARK)), "then the chevron as its mark, last"],
  ["a sort mark that no reader is hidden from", SO(SLOT, SLOT.replace(' aria-hidden="true"', "")), "an icon without aria-hidden"],
  ["a sort mark outside its button", treed(SORTT + SMARK), "a sort mark standing outside its button"],
  ["a sort button with an aria-label", SO('data-amb-sort="lot">', 'data-amb-sort="lot" aria-label="Sort by lot">'), "is named by its word"],
  ["a sort button with no type", SO('<button type="button" class="amb-sort" data-amb-sort="lot">', '<button class="amb-sort" data-amb-sort="lot">'), 'is type="button"'],
  ["a sort button that begins ascending by word", SO('data-amb-sort-first="descending">Held', 'data-amb-sort-first="ascending">Held'), 'data-amb-sort-first="ascending"'],
  ["a cell labelled apart from its sortable head", SO('<td data-label="Out" class="is-num">18</td>', '<td data-label="Units out" class="is-num">18</td>'), 'labelled "Units out"'],
  /* 0.7.57: a table that sorts itself. A cell's column is found by place, each colspan before it counted, so a subtotal's figure and the foot's are
     checked under their own head, and a group row and a none row, one cell across the table, under none; a day there may be written in words
     with that day as the cell's data-amb-key, and only that day */
  ["a table that sorts itself, as it stands", treed(SELF), null],
  ["a table that sorts itself, a day in words with its day as the key", SF(SDAY, KDAY("2026-11-02")), null],
  ["a table that sorts itself, a day in words with another day as the key", SF(SDAY, KDAY("2026-11-20")), 'carries data-amb-key="2026-11-20"'],
  ["a table that sorts itself, a day in words with a key that is no day", SF(SDAY, KDAY("soon")), 'carries data-amb-key="soon"'],
  ["a table whose heads sort but that does not sort itself, a day in words with its day as the key", SF(SDAY, KDAY("2026-11-02"), SELF.replace(' data-amb-sort="self"', "")), 'holds dates as words ("02 Nov 2026")'],
  ["a table that sorts itself, its foot's figure labelled apart from its head", SF('<tfoot><tr><th scope="row" colspan="3">Total</th><td data-label="Value"', '<tfoot><tr><th scope="row" colspan="3">Total</th><td data-label="Sum"'), 'a cell under the Value head is labelled "Sum"'],
  ["a table that sorts itself, a subtotal's figure labelled apart from its head", SF('colspan="3">Oil in all</th><td data-label="Value"', 'colspan="3">Oil in all</th><td data-label="Sum"'), 'a cell under the Value head is labelled "Sum"'],
  /* 0.7.57, the review's 8: a table that sorts itself reads a figure only under an is-num head, and its columns from one head row */
  ["a table that sorts itself, its figures under a head with no is-num", SF('<th scope="col" class="is-num"><button type="button" class="amb-sort" data-amb-sort="value">', '<th scope="col"><button type="button" class="amb-sort" data-amb-sort="value">'), 'holds figures ("RM 1,250.00") under a head with no is-num'],
  ["a table that sorts itself, its head in two rows", SF("<thead><tr>", '<thead><tr><th scope="colgroup" colspan="4">Orders</th></tr><tr>'), "a table that sorts itself with 2 head rows"],
  /* 0.7.57, the review's 3 and 9: filters that narrow by themselves */
  ["a row that narrows by itself, as the specimen has it", inDoc(NROW), null],
  ["a Filters that narrows by itself, a book with nothing in it dimmed at 0, as the specimen has it", inDoc(NSEG), null],
  ["a Filter alone that narrows by itself", NR(NROW.slice(0, NROW.indexOf("<table")), /<div class="amb-filter">[\s\S]*?<\/div><\/div>/.exec(NROW)[0].replace('<div class="amb-filter">', '<div class="amb-filter" data-amb-narrows="narrow-steps narrow-asks">') + "\n"), null],
  /* the review's fourth round: the row's two filters as two Filters alone, each naming the same table and list, which would never combine */
  ["two Filters alone that narrow one table and list", NR(NROW.slice(0, NROW.indexOf("<table")), [...NROW.matchAll(/<div class="amb-filter">[\s\S]*?<\/div><\/div>/g)].map((m) => m[0].replace('<div class="amb-filter">', '<div class="amb-filter" data-amb-narrows="narrow-steps narrow-asks">')).join("\n") + "\n"), "#narrow-steps is narrowed by 2 elements"],
  ["a row that narrows an id no element carries", NR('data-amb-narrows="narrow-steps narrow-asks"', 'data-amb-narrows="narrow-stepz narrow-asks"'), 'names "narrow-stepz", which no element in the page carries as its id'],
  ["a row that narrows nothing", NR('data-amb-narrows="narrow-steps narrow-asks"', 'data-amb-narrows=""'), "data-amb-narrows names nothing"],
  ["a row that narrows a paragraph", NR('<ul class="amb-list amb-list--ruled" id="narrow-asks"', '<p class="amb-lead" id="narrow-asks">Six things wait.</p>\n<ul class="amb-list amb-list--ruled" id="narrow-asks-list"'), 'names "narrow-asks", a <p>'],
  ["data-amb-narrows on the list it would narrow", NR('<ul class="amb-list amb-list--ruled" id="narrow-asks"', '<ul class="amb-list amb-list--ruled" id="narrow-asks" data-amb-narrows="narrow-asks"'), "data-amb-narrows on a <ul"],
  ["a row over lines with no tags", NR(/<tr data-amb-tags="[^"]*">/.exec(NROW)[0], "<tr>"), "line of #narrow-steps with no data-amb-tags"],
  ["a row whose count the tags do not give", NR(NDESK, NDESK.replace(">3<", ">9<")), "the choice Desk counts 9, and the lines' tags give 3"],
  ["a row over a line written hidden", NR('<tr data-amb-tags="lane-vendors state-landed">', '<tr data-amb-tags="lane-vendors state-landed" hidden>'), "a line of #narrow-steps written hidden"],
  ["a row whose table's none line is written shown", NR("<tbody data-amb-none hidden>", "<tbody data-amb-none>"), "the none line of #narrow-steps written shown"],
  ["a Filters whose list's none line is written shown", NS("<li class=\"amb-empty\" data-amb-none hidden>", "<li class=\"amb-empty\" data-amb-none>"), "the none line of #narrow-books written shown"],
  ["a row whose All carries no tag", NR(' data-amb-tag=""', "", true), "All carries no data-amb-tag"],
  ["a row whose choice carries no tag", NR(' data-amb-tag="lane-desk"', ""), "the choice Desk carries no data-amb-tag"],
  ["a row whose All carries a tag", NR('value="all" data-amb-tag=""', 'value="all" data-amb-tag="lane-all"'), 'the first choice, All, carries data-amb-tag="lane-all"'],
  ["a row whose choice's tag no line carries", NR('data-amb-tag="lane-desk"', 'data-amb-tag="lane-dsk"'), 'tag "lane-dsk" is on no line of #narrow-steps or #narrow-asks'],
  /* the review's second round: the same tag misspelt and written dimmed at 0, as a choice with nothing behind it, leaves the Desk lines to All
     alone; each line holds a tag of each filter's choices */
  ["a row whose choice's tag is misspelt and written dimmed at 0", inDoc(NROW.replace('value="desk" data-amb-tag="lane-desk" aria-pressed="false">', 'value="desk" data-amb-tag="lane-dsk" aria-pressed="false" aria-disabled="true">').replace(NDESK, NDESK.replace(">3<", ">0<"))), "holds no tag of the Lane filter's choices (lane-vendors, lane-dsk, lane-ledger)"],
  ["a row written with a choice pressed", NR('value="ledger" data-amb-tag="lane-ledger" aria-pressed="false"', 'value="ledger" data-amb-tag="lane-ledger" aria-pressed="true"'), "written with Ledger pressed"],
  ["a row over a table with a foot", NR("</tbody></table>\n<h2", '</tbody><tfoot><tr><th scope="row" colspan="4">Seven steps</th></tr></tfoot></table>\n<h2'), "#narrow-steps, a table that filters narrow, holds a foot"],
  ["a row over a table with a subtotal", NR("\n</tbody>\n<tbody><tr class=\"amb-table__group\"><th scope=\"rowgroup\" colspan=\"4\">Phase 2", "\n<tr class=\"amb-table__subtotal\"><th scope=\"row\" colspan=\"4\">Four steps</th></tr>\n</tbody>\n<tbody><tr class=\"amb-table__group\"><th scope=\"rowgroup\" colspan=\"4\">Phase 2"), "#narrow-steps, a table that filters narrow, holds a subtotal"],
  /* 0.7.37: a status end of five (G11) */
  ["a status end of five as it stands", treed(STATUS5), null],
  ["a status end of six", ST(WAITP, WAITP + WAITP.replaceAll("Waiting", "Held")), "a status end of 6 controls"],
  ["a status end holding a chip", ST(WAITP, '<span class="amb-chip">Waiting 3</span>'), "holds quiet pills, then plain circles"],
  ["a pill after a circle in a status end", treed(STATUS5.replace(WAITP, "").replace(KEYC, KEYC + WAITP)), "a pill after a circle"],
  ["three circles in a status end", ST(WAITP, KEYC.replace("Names and IDs", "Search")), "3 circles in a status end"],
  ["words loose in a status end", ST(KEYC, KEYC + " Live"), "words loose in a status end"],
  ["a pill whose word may go with no glyph", ST(WAITP, WAITP.replace('<svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-inbox"/></svg>', "")), "a glyph leads it and names it there"],
  ["a pill that does not say its count", ST('aria-label="Waiting, 3"', 'aria-label="Waiting"'), 'says its word and its count to a reader whatever is drawn: aria-label="Waiting, 3"'],
  ["a pill named apart from its word", ST('aria-label="Waiting, 3"', 'aria-label="Queue, 3"'), "the Waiting pill says its word and its count"],
  ["a status count in words", ST('<span class="amb-segment__count">3</span>', '<span class="amb-segment__count">three</span>'), 'a count in a status end reads "three"'],
  ["a status link that opens another window", ST(APPR, APPR.replace(" aria-label", ' target="_blank" aria-label')), "the Approve link opens another window"],
  ["a status link to a stand-in", ST(APPR, APPR.replace("/accounts/approve", "#")), "the Approve link goes nowhere"],
  ["a status link that does not name the app it opens", ST(APPR, APPR.replace("Approve, 12, in Accounts", "Approve, 12")), "its name says for where"],
  ["two pills of one glyph in a status end", ST(WAITP, WAITP.replace("#amb-inbox", "#amb-check")), "carry the check glyph"],
  /* G11's review: every pill and every link is read, a word span or none */
  ["a status end of three worded pills", treed(STATUS5.replace(/<button type="button" class="amb-circle[\s\S]*?<\/button>/g, "")), null],
  ["a status link named with its app before its count", ST("Approve, 12, in Accounts", "Approve in Accounts, 12"), 'the Approve pill says its word and its count to a reader whatever is drawn: aria-label="Approve, 12"'],
  ["a status link with no word span that opens another window", ST(APPR, '<a class="amb-pill amb-pill--quiet" href="/accounts/approve" target="_blank" aria-label="Approve 12, in Accounts">').replace(/(target="_blank" aria-label="Approve 12, in Accounts">)[\s\S]*?<\/a>/, "$1Approve 12</a>"), "the Approve 12 link opens another window"],
  ["a status link with no word span that does not say where", ST(APPR, '<a class="amb-pill amb-pill--quiet" href="/accounts/approve">').replace(/(href="\/accounts\/approve">)[\s\S]*?<\/a>/, "$1Approve 12</a>"), "the Approve 12 link leaves this app, so its name says for where"],
  ["a pill with no word span named apart from what it shows", ST(WAITP, '<button type="button" class="amb-pill amb-pill--quiet" aria-label="Queue">Waiting 3</button>'), 'the pill named "Queue" shows "Waiting 3"'],
  ["a status count with a bracket", ST('<span class="amb-segment__count">3</span>', '<span class="amb-segment__count">(3</span>'), 'a count in a status end reads "(3"'],
  ["a status link with a data-target", ST(APPR, APPR.replace(" aria-label", ' data-target="approve" aria-label')), null],
  /* G11's re-check: a hidden chip is not what a pill shows; a name for a larger count; target in capitals or spaced; a name on the end */
  ["a status pill holding a hidden negative chip", ST(WAITP, WAITP.replace("</button>", '<span class="amb-chip amb-chip--neg" hidden>2</span></button>')), null],
  ["a status pill named for a larger count", ST('aria-label="Waiting, 3"', 'aria-label="Waiting, 30"'), 'the Waiting pill says its word and its count to a reader whatever is drawn: aria-label="Waiting, 3"'],
  /* G11 Low 2: a name in which the shown count runs on (a thousands comma, a decimal, another digit) */
  ["a status pill named for a thousands count", ST('aria-label="Waiting, 3"', 'aria-label="Waiting, 3,000"'), 'the Waiting pill says its word and its count to a reader whatever is drawn: aria-label="Waiting, 3"'],
  ["a status pill named for a decimal count", ST('aria-label="Waiting, 3"', 'aria-label="Waiting, 3.5"'), 'the Waiting pill says its word and its count to a reader whatever is drawn: aria-label="Waiting, 3"'],
  ["a status pill named for a two-digit count", ST('aria-label="Waiting, 3"', 'aria-label="Waiting, 35"'), 'the Waiting pill says its word and its count to a reader whatever is drawn: aria-label="Waiting, 3"'],
  ["a status link with TARGET in capitals", ST(APPR, APPR.replace(" aria-label", ' TARGET="_blank" aria-label')), "the Approve link opens another window"],
  ["a status link with target spaced", ST(APPR, APPR.replace(" aria-label", ' target = "_blank" aria-label')), "the Approve link opens another window"],
  ["a status end named Live", ST('<div class="amb-status__end">', '<div class="amb-status__end" role="group" aria-label="Live">'), "a status end with a name or a role of its own"],
  ["filters that combine with no role", FR('<div class="amb-filter-row" role="group"', '<div class="amb-filter-row"'), "filters that combine are <div"],
  ["a row of one filter", treed(FROW.replace(FMONTH, "").replace(FBOXOF(FROW, "kind"), "")), "a row of 1 filter"],
  ["a row of six filters", FR(FMONTH, FMONTH + ["Who", "Book", "Place"].map(FBOX).join("")), "a row of 6 filters"],
  ["a row with no Clear", FR(FCLEAR, ""), "then one Clear, last"],
  ["a row whose Clear stands first", treed(FROW.replace(FCLEAR, "").replace('aria-label="Filter the entries">', 'aria-label="Filter the entries">' + FCLEAR)), "then one Clear, last"],
  ["a row whose Clear reads Reset", FR('aria-disabled="false">Clear</button>', 'aria-disabled="false">Reset</button>'), "Clear is <button"],
  ["a row with words loose in it", FR(FCLEAR, " Showing 7" + FCLEAR), "words loose in a row of filters"],
  ["a filter in a row whose pill opens another menu", FR('aria-controls="row-month"', 'aria-controls="row-months"'), "a filter in a row is <div"],
  ["a filter in a row whose pill names no kind", FR('aria-controls="row-month">Month <span', 'aria-controls="row-month"><span'), "names its kind, then the choice made"],
  ["two filters of one kind in a row", FR(FMONTH, FBOX("State")), "two filters of one kind, State"],
  ["a filter's menu named apart from its pill", FR('aria-label="Month" hidden', 'aria-label="When" hidden'), 'menu is aria-label="Month"'],
  ["a filter whose first choice is not All", FR('<span class="amb-filter__word">All</span><span class="amb-segment__count">24</span>', '<span class="amb-filter__word">Any</span><span class="amb-segment__count">24</span>'), 'first choice reads "Any"'],
  ["a filter with two choices pressed", treed(FPRESS(FROW, "state", "Paid", "true")), "presses 2 choices"],
  ["a pill that names another choice than the one pressed", treed(FVALUE(FROW, "state", "Paid")), 'pill reads "Paid"'],
  ["a choice counted in words", FR('<span class="amb-segment__count">15</span>', '<span class="amb-segment__count">fifteen</span>'), "a whole number"],
  ["pressed choices that hold different numbers", FR(FMONTH, FMONTH.replace('<span class="amb-segment__count">7</span>', '<span class="amb-segment__count">9</span>')), "every pressed choice holds the same number"],
  ["a Clear dimmed while a filter is set", FR('aria-disabled="false">Clear', 'aria-disabled="true">Clear'), "Clear is dimmed while 1 filter is set"],
  ["a Clear live with nothing to clear", treed(FVALUE(FPRESS(FPRESS(FROW, "state", "All", "true"), "state", "Owed", "false"), "state", "All")), "Clear has nothing to clear"],
  ["a dimmed choice pressed", treed(FVALUE(FPRESS(FPRESS(FROW, "kind", "Refund", "true"), "kind", "All", "false"), "kind", "Refund")), "the pressed choice Refund is dimmed"],
  ["a row counted in thousands", treed(FROW.replace(">24<", ">1,204<").split(">7<").join(">1,180<")), null],
  ["a count with a stray comma", FR(">24<", ">12,04<"), "with its comma from 1,000"],
  ["a Clear written disabled", FR('aria-disabled="false">Clear', 'aria-disabled="false" disabled>Clear'), "never disabled: ambient.js wakes it"],
  ["a Clear with no aria-disabled", FR(' aria-disabled="false">Clear', ">Clear"), "Clear carries aria-disabled"],
  ["a Clear outside a row", treed(FROW + '\n<button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter-row__clear" aria-disabled="true">Clear</button>'), "a Clear outside a row of filters"],
  ["a choice with no aria-pressed", FR('value="sep" aria-pressed="false"', 'value="sep"'), "every choice of the Month filter carries aria-pressed"],
  ["a choice counting 0 and not dimmed", FR('aria-pressed="false" aria-disabled="true">', 'aria-pressed="false">'), "counts 0 and is not dimmed"],
  ["a dimmed choice that counts", treed(FROW.replace(/(value="sep" aria-pressed="false")/, '$1 aria-disabled="true"')), "is dimmed and counts 1"],
  ["a choice written disabled", treed(FROW.replace(/(value="sep" aria-pressed="false")/, "$1 disabled")), "is disabled: a choice with nothing behind it"],
  ["a pill that names the choice before its kind", FR('aria-controls="row-month">Month <span class="amb-filter__value">All</span>', 'aria-controls="row-month"><span class="amb-filter__value">All</span> Month'), "names the choice before its kind"],
  ["two kinds apart only in case", FR(FMONTH, FBOX("state").replace("row-state", "row-state2").replace('id="row-state"', 'id="row-state2"')), "two filters of one kind, state"],
  ["a pill without its chevron", treed(FROW.replace(/(aria-controls="row-month">Month <span class="amb-filter__value">All<\/span>)<svg[^>]*><use href="#amb-chevron"\/><\/svg>/, "$1")), "has lost its chevron"],
  ["a choice without its tick", treed(FROW.replace(/(value="sep" aria-pressed="false">)<svg[^>]*><use href="#amb-check"\/><\/svg>/, "$1")), "the choice Sep has lost its tick"],
  ["a choice with no value", treed(FROW.replace(' value="sep"', "")), "the choice Sep has no value"],
  ["an All with an empty value", treed(FROW.replace('value="all"', 'value=""')), null],
  ["a pill that opens with a glyph", treed(FROW.replace('aria-controls="row-month">Month', 'aria-controls="row-month"><svg class="amb-icon" aria-hidden="true"><use href="#amb-tag"/></svg>Month')), "opens with a glyph"],
  ["two choices of one value", treed(FROW.replace('value="sep"', 'value="oct"')), 'two choices of the Month filter carry value="oct"'],
  ["an agenda of rails alone", treed(AGENDA().replace(/\n<ol class="amb-agenda__dows"[\s\S]*<\/ol><\/div>$/, "</div>")), null],
  ["an agenda's rail that miscounts", treed(AGENDA().replace('<span class="amb-agenda__count">1</span>', '<span class="amb-agenda__count">2</span>')), "counts 2 and holds 1"],
  ["an agenda's name twice", treed(AGENDA(AGDAYS({ 4: AGC("Juniper Kitchens") }))), "stands twice on one agenda"],
  ["an agenda's weeks from a Tuesday", treed(AGENDA().replace('datetime="2026-11-09"', 'datetime="2026-11-10"')), "which is no Monday"],
  ["an agenda's date that does not read its day", treed(AGENDA().replace('<span class="amb-agenda__dow">Thu</span> 12 Nov', '<span class="amb-agenda__dow">Thu</span> 13 Nov')), "write <span"],
  ["an agenda's name on a day gone by", treed(AGENDA(AGDAYS({ 0: AGC("Port Bakery") }))), "a name on a day gone by"],
  ["an agenda's day before today not gone by", treed(AGENDA().replace("amb-agenda__day is-past", "amb-agenda__day")), "not marked is-past"],
  ["an agenda with two todays", treed(AGENDA().replace('<li class="amb-agenda__day"><time class="amb-agenda__date" datetime="2026-11-12">', '<li class="amb-agenda__day is-today"><time class="amb-agenda__date" datetime="2026-11-12">Today, ')), "two days marked today"],
  ["an agenda's week of six days", treed(AGENDA(AGDAYS({ 4: AGC("Port Bakery") }).replace(/\n<li class="amb-agenda__day"><time class="amb-agenda__date" datetime="2026-11-15">[\s\S]*$/, ""))), "seven days each"],
  ["an agenda with no weekday heads", treed(AGENDA().replace(/\n<ol class="amb-agenda__dows"[\s\S]*?<\/ol>/, "")), "in this order"],
  /* the review of 22 Nov 2026 */
  ["an agenda's chips on a page with no sheets", treed(AGENDA()).replace(/<dialog[\s\S]*?<\/dialog>\n?/g, ""), "no sheet on the page has that id"],
  ["an agenda's weeks not kept a list", treed(AGENDA().replace('<ol class="amb-agenda__days" role="list" ', '<ol class="amb-agenda__days" ')), "the weeks are"],
  ["an agenda's names not kept a list", treed(AGENDA().replace('<ul class="amb-agenda__chips" role="list">', '<ul class="amb-agenda__chips">')), 'role="list" keeps it a list'],
  ["an agenda with a second run of weeks", treed(AGENDA().replace(/<\/div>$/, `\n<ol class="amb-agenda__days" role="list" aria-label="And more">${AGDAYS()}</ol></div>`)), "in this order"],
  ["an agenda's rails after its weeks", treed(`<div class="amb-agenda">${AGWEEKS(AGDAYS({ 4: AGC("Port Bakery") }))}\n${AGRAILS}</div>`), "in this order"],
  ["an agenda's rails with no rail", treed(AGENDA().replace(AGRAILS, '<div class="amb-agenda__rails"></div>')), "rails with no rail"],
  ["an agenda's rail head that is only a count", treed(AGENDA().replace("Owes money <span", "<span")), "a rail's head with no word"],
  ["an agenda's weekday heads not a list", treed(AGENDA().replace(/<ol class="amb-agenda__dows" aria-hidden="true">([\s\S]*?)<\/ol>/, '<div class="amb-agenda__dows" aria-hidden="true">$1</div>')), "stands straight before the weeks"],
  ["an agenda's date run into its weekday", treed(AGENDA().replace('<span class="amb-agenda__dow">Thu</span> 12 Nov', '<span class="amb-agenda__dow">Thu</span>12 Nov')), "write <span"],
  ["an agenda's day in one digit", treed(AGENDA().replace('<span class="amb-agenda__dow">Mon</span> 09 Nov', '<span class="amb-agenda__dow">Mon</span> 9 Nov')), "the day in two digits"],
  ["an agenda's weeks with nobody and no today", treed(AGENDA(AGDAYS().replace(/ is-past| is-today/g, "").replace("Today, ", ""))), "weeks with nobody on them and no today"],
  ["an agenda's first day that is no day", treed(AGENDA().replace('datetime="2026-11-09"', 'datetime="2026-13-01"')), "a real day"],
  ["an agenda's first day past its month's end", treed(AGENDA().replace('datetime="2026-11-09"', 'datetime="2026-11-31"')), "a real day"],
  ["an agenda's chip that is no button", treed(AGENDA().replace('type="button" class="amb-agenda__chip"', 'type="submit" class="amb-agenda__chip"')), "one button, the whole chip"],
  ["an agenda's chip that opens nothing", treed(AGENDA().replace(' data-amb-open="sheet-otp"', "")), "opens nothing"],
  ["an agenda's chip opening a sheet not there", treed(AGENDA().replace('data-amb-open="sheet-otp"', 'data-amb-open="due-nobody"')), "no sheet on the page has that id"],
  ["an agenda with a figure on some chips", treed(AGENDA(AGDAYS({ 4: AGC("Port Bakery").replace(/<span class="amb-agenda__figure">[^<]*<\/span>/, "") }))), "a figure on some chips"],
  ["an empty list in a tree", treed(TREEP.replace("New this month</span></div></li>", 'New this month</span></div><ul class="amb-tree__sub"></ul></li>')), "an empty list"],
  ["something after a box", treed(TREEP.replace("New this month</span></div>", "New this month</span></div><p>Joined in March</p>")), "after a box comes only"],
  ["a box that is a link to nowhere", treed(TREEP.replace('<div class="amb-tree__box"><span class="amb-tree__name">Kite', '<a class="amb-tree__box"><span class="amb-tree__name">Kite').replace('New this month</span></div>', 'New this month</span></a>')), "when a tap opens that person"],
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
  /* 0.7.39: bars out of focus, values beside the bars, a target line (the dashboard's branch chart) */
  ["focus on a chart of two series", D('<rect class="amb-series-1" x="0.14"', '<rect class="amb-series-1 amb-chart__dim" x="0.14"'), "are for a bar chart of one series"],
  ["every bar out of focus", D('<rect class="amb-series-1" x="2.2"', '<rect class="amb-series-1 amb-chart__dim" x="2.2"', '<rect class="amb-series-1" x="4.2"', '<rect class="amb-series-1 amb-chart__dim" x="4.2"'), "every bar is out of focus"],
  ["a line out of focus", D('<polyline class="amb-series-1" points="0.5,41', '<polyline class="amb-series-1 amb-chart__dim" points="0.5,41'), "stands only on a bar"],
  ["focus with no key for the rest", D('<li><span class="amb-legend__key amb-series-1 amb-chart__dim"></span><span class="amb-legend__name">At or above target</span></li>', ""), "does not say what is in focus"],
  ["focus with no legend", D(/<ul class="amb-legend"><li><span class="amb-legend__key amb-series-1"><\/span><span class="amb-legend__name">Short of target[\s\S]*?<\/ul>\n/, ""), "out of focus with no legend"],
  ["a value that is not its figure", D("<li>61.5</li>", "<li>62.5</li>"), "the values read"],
  ["a value a bar short", D("<li>70.2</li></ol>", "</ol>"), "the values read"],
  ["a value out of step with its bar", D('<li class="amb-chart__dim">94.8</li>', "<li>94.8</li>"), "out of step with its bar"],
  ["values a screen reader hears twice", D('<ol class="amb-chart__values" aria-hidden="true">', '<ol class="amb-chart__values">'), "between the drawing and the axis"],
  ["values under the axis", D(/(<ol class="amb-chart__values"[^\n]*<\/ol>)\n(<ol class="amb-chart__axis"[^\n]*?<\/ol>)/, "$2\n$1"), "between the drawing and the axis"],
  ["values on a line chart", D('points="0.5,41 1.5,40 2.5,38 3.5,39 4.5,36 5.5,34"/></g></svg>', 'points="0.5,41 1.5,40 2.5,38 3.5,39 4.5,36 5.5,34"/></g></svg><ol class="amb-chart__values" aria-hidden="true"><li>41</li><li>40</li><li>38</li><li>39</li><li>36</li><li>34</li></ol>'), "are for a bar chart of one series"],
  ["a target line in front of the bars", D('<polyline class="amb-chart__ref" points="0,75 5,75"/>', "", 'height="70.2"/></g>', 'height="70.2"/><polyline class="amb-chart__ref" points="0,75 5,75"/></g>'), "the first mark in the <g>"],
  ["a target line on a slant", D('points="0,75 5,75"', 'points="0,75 5,80"'), "runs level across the whole drawing"],
  ["a target line short of the edge", D('points="0,75 5,75"', 'points="0,75 4,75"'), "runs level across the whole drawing"],
  ["a target line off the scale", D('points="0,75 5,75"', 'points="0,130 5,130"'), "runs level across the whole drawing"],
  ["a target line as a series", D('<polyline class="amb-chart__ref" points', '<polyline class="amb-chart__ref amb-series-2" points'), "takes no series class"],
  ["two target lines", D('<polyline class="amb-chart__ref" points="0,75 5,75"/>', '<polyline class="amb-chart__ref" points="0,75 5,75"/><polyline class="amb-chart__ref" points="0,90 5,90"/>'), "two reference lines"],
  ["a target line on a line chart", D('<g transform="translate(0 50) scale(1 -1)"><polyline class="amb-series-1" points="0.5,41', '<g transform="translate(0 50) scale(1 -1)"><polyline class="amb-chart__ref" points="0,40 6,40"/><polyline class="amb-series-1" points="0.5,41'), "is for bars"],
  ["a target line with no key", D('<li><span class="amb-legend__key amb-chart__ref"></span><span class="amb-legend__name">Target, 75</span></li>', ""), "a reference line with no key"],
  ["a target key with no figure", D(">Target, 75<", ">Target<"), "does not say its figure"],
  ["a target key at the wrong figure", D(">Target, 75<", ">Target, 70<"), "does not say its figure"],
  ["a target key with no line", D('<polyline class="amb-chart__ref" points="0,75 5,75"/>', ""), "with no reference line in the drawing"],
  ["a value too long for a phone", D('<li class="amb-chart__dim">102.4</li>', '<li class="amb-chart__dim">102.40</li>', '<td class="is-num">102.4</td>', '<td class="is-num">102.40</td>'), "too long to stand under its bar"],
  ["a target alone, its series keyed first", D(/ amb-chart__dim"/g, '"', /<li class="amb-chart__dim">/g, "<li>", '<li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">Short of target</span></li><li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">At or above target</span></li>', '<li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">Sales</span></li>'), null],
  ["a target alone keyed with no series", D(/ amb-chart__dim"/g, '"', /<li class="amb-chart__dim">/g, "<li>", '<li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">Short of target</span></li><li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">At or above target</span></li>', ""), "a chart with a reference line"],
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
  /* 0.7.41: a warn tone for words (G16) */
  ["a tile's change in the warn tone as it stands", dash.replace('<span class="amb-tile__delta amb-muted">On 27 of 31 days</span>', '<span class="amb-tile__delta amb-warn">On 27 of 31 days, near the limit</span>'), null],
  ["a tile's change carrying two tones", dash.replace('<span class="amb-tile__delta amb-muted">On 27 of 31 days</span>', '<span class="amb-tile__delta amb-muted amb-warn">On 27 of 31 days</span>'), "carries two tones (amb-warn and amb-muted)"],
  ["a tile's change that is good and bad at once", dash.replace('<span class="amb-tile__delta amb-muted">On 27 of 31 days</span>', '<span class="amb-tile__delta amb-pos amb-neg">On 27 of 31 days</span>'), "carries two tones (amb-pos and amb-neg)"],
  ["a tile's change in a tone with no words", dash.replace('<span class="amb-tile__delta amb-muted">On 27 of 31 days</span>', '<span class="amb-tile__delta amb-warn"></span>'), "a tone on a tile's change with no words"],
  ["a warn move in a rates strip", dash.replace('amb-muted">75 bp lower', 'amb-warn">75 bp lower'), "a move in a rates strip is coloured"],
  ["dashboard in a frame", '<div class="amb-frame">' + dash + "</div>", "no .amb-frame"],
  ["deck as it stands", deck, null],
  ["a slide outside the deck", deck.replace('<div class="amb-deck">', '<section class="amb-slide"><div class="amb-slide__face"></div></section><div class="amb-deck">'), "a slide outside a deck"],
  ["first slide not the cover", deck.replace("amb-slide amb-slide--cover", "amb-slide"), "the first slide is not the cover"],
  ["a second cover", deck.replace("amb-slide amb-slide--break", "amb-slide amb-slide--cover"), "a second cover"],
  ["mesh on a slide that is not the cover", deck.replace('<section class="amb-slide"><div class="amb-slide__face">', '<section class="amb-slide"><div class="amb-slide__face amb-mesh">'), "only the cover's face does"],
  ["a chip in a slide's head", deck.replace('<header class="amb-slide__head">', '<header class="amb-slide__head"><span class="amb-chip">Draft</span>'), "head holds only"],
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
  ["a to-do with four controls", work.replace(">Send a reminder</button>", '>Send a reminder</button><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Call</button>'), "three at most"],
  ["an item that waits, not one tap", work.replace('<li><button type="button" class="amb-row">', '<li><div class="amb-row">'), "one tap"],
  ["an age written long", work.replace(">12 min<", ">12 min ago<"), "an age reads"],
  ["a journal out of order", work.replace('datetime="2026-11-14T14:12">14 Nov 2026, 14:12</time><span class="amb-journal__ref">', 'datetime="2026-11-14T08:12">14 Nov 2026, 08:12</time><span class="amb-journal__ref">'), "newest first"],
  ["a journal's time written two ways", work.replace(">14 Nov 2026, 09:40<", ">14 Nov 2026, 9:40<"), "the same moment both ways"],
  ["a line said to be read", work.replace(/(<span class="amb-msg__state">)<svg[^]*?<\/svg>Sent</, "$1Read<"), "never Read or Delivered"],
  ["a line not sent with no way to send it again", work.replace(/<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet"[^>]*>Send again<\/button>/, ""), "a line not sent"],
  ["a line of theirs with a state", work.replace('<span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time>', '<span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time><span class="amb-msg__state">Sent</span>'), "only a line of mine"],
  ["a box to write in with no name", work.replace(' aria-label="A message to Harbour Mart"', ""), "a box to write in"],
  /* 0.7.60: days, quotes, a line that opens its acts, the box's reply line */
  ["thread: no days, no quotes, no line that opens, as it stands", T60(DAY13 + "\n", "", DAY14 + "\n", "", Q60 + ANS60, ANS60, /<span class="amb-msg__quote">[\s\S]*?<\/span><\/span>/, "", REF60, ""), null],
  ["thread: a line whose acts hold Reply alone, as it stands", T60(/(<div class="amb-msg__acts amb-menu" id="work-acts-2"><span class="amb-react"[\s\S]*?<\/span><button[^>]*>[\s\S]*?Reply<\/button>)<button[^>]*>[\s\S]*?Copy<\/button>/, "$1"), null],
  ["thread: a day with no time", T60(DAY13, '<li class="amb-thread__day">Yesterday</li>'), "a day in a thread is"],
  ["thread: a day that is a div", T60(DAY13, DAY13.replace("<li ", "<div ").replace("</li>", "</div>")), "a day in a thread is"],
  ["thread: a day whose datetime holds a time", T60('<time datetime="2026-11-13">Yesterday', '<time datetime="2026-11-13T00:00">Yesterday'), "a day in a thread is"],
  ["thread: a day with no words", T60('<time datetime="2026-11-13">Yesterday</time>', '<time datetime="2026-11-13"></time>'), "a day in a thread is"],
  ["thread: a day of month 13", T60('<time datetime="2026-11-14">Today', '<time datetime="2026-13-14">Today'), "a day in a thread is"],
  ["thread: two days with no line between them", T60(DAY14, DAY14 + '\n<li class="amb-thread__day"><time datetime="2026-11-15">15 Nov 2026</time></li>'), "two days with no line between them"],
  ["thread: days out of order", T60('<time datetime="2026-11-14">Today', '<time datetime="2026-11-12">12 Nov 2026'), "a thread runs oldest first"],
  ["thread: the same day twice", T60('<time datetime="2026-11-14">Today', '<time datetime="2026-11-13">Today'), "a thread runs oldest first"],
  ["thread: lines before the first day", T60(DAY13 + "\n", ""), "a thread that holds days opens with one"],
  ["thread: a line under another day", T60('<time datetime="2026-11-13T17:52">17:52', '<time datetime="2026-11-14T17:52">17:52'), "stands under the day of 2026-11-13"],
  ["thread: a thread that ends on a day", T60('Send again</button></p></li>\n</ol>', 'Send again</button></p></li>\n<li class="amb-thread__day"><time datetime="2026-11-15">15 Nov 2026</time></li>\n</ol>'), "a thread ends on a day"],
  ["thread: a day outside a thread", T60('<form class="amb-compose">', '<p class="amb-thread__day"><time datetime="2026-11-14">Today</time></p>\n<form class="amb-compose">'), "outside its part: a day stands only in a thread"],
  ["thread: a quote after the reply", T60(Q60 + ANS60, ANS60 + Q60), "a quote stands first"],
  ["thread: a quote with an empty who", T60(Q60, Q60.replace(/(<b class="amb-msg__quote-who">)[^<]*/, "$1")), "a quote stands first"],
  ["thread: a quote after a word in bold", T60(Q60 + ANS60, "<b>Re</b>" + Q60 + ANS60), "a quote stands first"],
  ["thread: a quote held in a span", T60(Q60 + ANS60, "<span>" + Q60 + "</span>" + ANS60), "a quote stands first"],
  ["thread: a quote with no who", T60(Q60, Q60.replace(/<b class="amb-msg__quote-who">[^<]*<\/b>/, "")), "a quote stands first"],
  ["thread: a quote with empty words", T60(Q60, Q60.replace(/(<span class="amb-msg__quote-text">)[^<]*/, "$1")), "a quote stands first"],
  ["thread: a quote whose who is a span", T60(Q60, Q60.replace('<b class="amb-msg__quote-who">', '<span class="amb-msg__quote-who">').replace("</b>", "</span>")), "a quote stands first"],
  ["thread: two quotes in a line", T60(Q60 + ANS60, Q60 + Q60 + ANS60), "a quote stands first"],
  ["thread: a link in a quote", T60(Q60, Q60.replace(/(<span class="amb-msg__quote-text">)([^<]*)/, '$1<a href="/orders/0418">$2</a>')), "a quote stands first"],
  ["thread: a quote with no reply after it", T60(Q60 + ANS60, Q60), "no words of its own"],
  ["thread: a quote in a line's meta", T60('<span>Harbour Mart</span><time datetime="2026-11-13T17:40">17:40</time>', '<span>Harbour Mart</span><time datetime="2026-11-13T17:40">17:40</time>' + Q60), "outside its part: a quote stands only first"],
  ["thread: a link in a line's words", T60("Is the North store open on Saturday morning?", 'Is the <a href="/stores/north">North store</a> open on Saturday morning?'), "a control inside a line's words"],
  ["thread: a line that opens with no acts", T60(ACTS1, ""), "a line that opens its acts holds"],
  ["thread: a line that opens acts of another id", T60('aria-controls="work-acts-1"', 'aria-controls="work-acts-9"'), "a line that opens its acts holds"],
  ["thread: a line that opens with no aria-expanded", T60('aria-expanded="false" aria-controls="work-acts-1"', 'aria-controls="work-acts-1"'), "a line that opens its acts holds"],
  ["thread: a line that opens with a word for aria-expanded", T60('aria-expanded="false" aria-controls="work-acts-1"', 'aria-expanded="no" aria-controls="work-acts-1"'), "a line that opens its acts holds"],
  ["thread: a line's words a button with no type", T60('<button type="button" class="amb-msg__text" aria-expanded="false" aria-controls="work-acts-1">', '<button class="amb-msg__text" aria-expanded="false" aria-controls="work-acts-1">'), "a line that opens its acts holds"],
  ["thread: acts after words that are a p", T60('<button type="button" class="amb-msg__text" aria-expanded="false" aria-controls="work-acts-1">Yes, from 08:00 to 13:00.</button>', '<p class="amb-msg__text">Yes, from 08:00 to 13:00.</p>'), "a line that opens its acts holds"],
  ["thread: acts inside a line's meta", T60('<p class="amb-msg__text">Is the North store open on Saturday morning?</p><p class="amb-msg__meta"><span>Harbour Mart</span>', '<p class="amb-msg__text">Is the North store open on Saturday morning?</p><p class="amb-msg__meta"><span class="amb-msg__acts">Reply</span><span>Harbour Mart</span>'), "a line's acts with words that cannot open them"],
  ["thread: a line open whose acts are hidden", T60('<div class="amb-msg__acts amb-menu" id="work-acts-2">', '<div class="amb-msg__acts amb-menu" id="work-acts-2" hidden>'), "whose acts are hidden"],
  ["thread: a line shut whose acts show", T60('<div class="amb-msg__acts amb-menu" id="work-acts-1" hidden>', '<div class="amb-msg__acts amb-menu" id="work-acts-1">'), "whose acts show"],
  ["thread: a line shut whose acts carry hidden only in a label", T60('<div class="amb-msg__acts amb-menu" id="work-acts-1" hidden>', '<div class="amb-msg__acts amb-menu" id="work-acts-1" title="shut and hidden till a tap">'), "whose acts show"],
  ["thread: two lines open in one thread", T60('aria-expanded="false" aria-controls="work-acts-3"', 'aria-expanded="true" aria-controls="work-acts-3"', '<div class="amb-msg__acts amb-menu" id="work-acts-3" hidden>', '<div class="amb-msg__acts amb-menu" id="work-acts-3">'), "two lines open in one thread"],
  ["thread: a line of mine still sending that opens its acts", T60('<span class="amb-msg__state is-seen"><svg class="amb-icon" aria-hidden="true"><use href="#amb-checks"/></svg>Seen</span>', '<span class="amb-msg__state">Sending</span>', RX1, ""), "opens its acts"],
  ["thread: acts with words loose in them", T60('<div class="amb-msg__acts amb-menu" id="work-acts-1" hidden>', '<div class="amb-msg__acts amb-menu" id="work-acts-1" hidden>Do: '), "words loose in a line's acts"],
  ["thread: acts with seven rows", T60(ACTS4, ACTS4.replace("</div>", ["Pin", "Forward", "Select", "Save", "Report"].map((w) => '<button type="button" class="amb-menu__item"><svg class="amb-icon" aria-hidden="true"><use href="#amb-more"/></svg>' + w + "</button>").join("") + "</div>")), "a menu of 7 rows: it holds one to 6"],
  ["thread: acts with none", T60(ACTS1, '<div class="amb-msg__acts amb-menu" id="work-acts-1" hidden></div>'), "a menu of 0 rows"],
  ["thread: an act that is a pill", T60(ACTS1, ACTS1.replace('class="amb-menu__item"', 'class="amb-pill amb-pill--sm amb-pill--quiet"')), "a pill in a line's acts"],
  ["thread: an act with a second part's class", T60(ACTS1, ACTS1.replace('class="amb-menu__item"', 'class="amb-menu__item amb-chip"')), "in a menu: a line's acts are a menu"],
  ["thread: an act that is a link, as it stands", T60(ACTS1, ACTS1.replace('<button type="button" class="amb-menu__item"', '<a href="./orders/0418" class="amb-menu__item"').replace("Reply</button>", "Reply</a>")), null],
  ["thread: an act that is a link to nowhere", T60(ACTS1, ACTS1.replace('<button type="button" class="amb-menu__item"', '<a class="amb-menu__item"').replace("Reply</button>", "Reply</a>")), "in a menu: a line's acts are a menu"],
  ["thread: an act that is a span", T60(ACTS1, ACTS1.replace('<button type="button" class="amb-menu__item"', '<span class="amb-menu__item"').replace("Reply</button>", "Reply</span>")), "in a menu: a line's acts are a menu"],
  ["thread: an act with no words", T60(ACTS1, ACTS1.replace("</svg>Reply</button>", "</svg></button>")), "a row of a menu with no words"],
  ["thread: an act with a role", T60(ACTS1, ACTS1.replace('class="amb-menu__item"', 'class="amb-menu__item" role="menuitem"')), "written hidden, disabled or with a role"],
  ["thread: two acts of one name", T60(ACTS1, ACTS1.replace(">Copy</button>", ">reply</button>")), "two rows of one name"],
  ["thread: acts outside a line", T60('<form class="amb-compose">', '<div class="amb-msg__acts amb-menu"><button type="button" class="amb-menu__item">Reply</button></div>\n<form class="amb-compose">'), "outside its part: a line's acts stand only in a line"],
  ["thread: a reply line after the field", T60(REF60, "", "</textarea>", "</textarea>" + REF60), "a reply line stands first in the box"],
  ["thread: two reply lines", T60(REF60, REF60 + REF60), "two reply lines in one box"],
  ["thread: a reply line with no words", T60(REF60, REF60.replace(/(<span class="amb-compose__ref-text">)[\s\S]*?(<\/span>)/, "$1$2")), "a reply line stands first in the box"],
  ["thread: a reply line whose cancel has no name", T60(REF60, REF60.replace(' aria-label="Cancel the reply"', "")), "a reply line stands first in the box"],
  ["thread: a reply line with words loose in it", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref">Re: ')), "a reply line stands first in the box"],
  ["thread: a reply line that is a div", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<div class="amb-compose__ref">').replace(/<\/p>$/, "</div>")), "a reply line stands first in the box"],
  ["thread: a reply line with no cancel", T60(REF60, REF60.replace(/<button[\s\S]*<\/button>/, "")), "a reply line stands first in the box"],
  ["thread: a box with a reply line and two sends", T60("</textarea>", '</textarea><button type="button" class="amb-circle" aria-label="Send later"><svg class="amb-icon" aria-hidden="true"><use href="#amb-clock"/></svg></button>'), "a box to write in is"],
  ["thread: a reply line outside a box", T60('<h2 class="amb-section">Journal</h2>', REF60 + '\n<h2 class="amb-section">Journal</h2>'), "outside its part: a reply line stands only in a box"],
  /* the review of 0.7.60: an id held twice, a day that is no day, a hidden act, words that cannot be pressed, words outside a line, a reply line inside a span */
  ["thread: two lines naming one acts id", T60(/aria-controls="work-acts-3"/, 'aria-controls="work-acts-4"', /id="work-acts-3"/, 'id="work-acts-4"'), "stands twice on the page"],
  ["thread: a day of 31 February", T60('<time datetime="2026-11-14">Today', '<time datetime="2026-02-31">Today'), "a day in a thread is"],
  ["thread: an act written hidden", T60(ACTS1, ACTS1.replace('specimen"><svg class="amb-icon" aria-hidden="true"><use href="#amb-copy"/>', 'specimen" hidden><svg class="amb-icon" aria-hidden="true"><use href="#amb-copy"/>')), "written hidden, disabled or with a role"],
  ["thread: words that open carry disabled", T60('aria-controls="work-acts-1">', 'aria-controls="work-acts-1" disabled>'), "carry disabled"],
  ["thread: a line's words outside a line", T60('<form class="amb-compose">', '<p class="amb-msg__text">Is the North store open?</p>\n<form class="amb-compose">'), "outside its part: a line's words stand only in a line"],
  ["thread: a reply line inside a span in the box", T60(REF60, "<span>" + REF60.replace("<p ", "<span ").replace(/<\/p>$/, "</span>") + "</span>"), "a reply line stands first in the box"],
  ["thread: a quote's who outside a quote", T60("Is the North store open on Saturday morning?", '<b class="amb-msg__quote-who">You</b> Is the North store open on Saturday morning?'), "outside its part: a quote's who"],
  /* 0.7.61: Seen with two ticks, Sent with one, reactions under a line, a row of reactions in its acts, and Delete in a line of mine */
  ["thread: Sent with no tick, as it stands", T60(SENT61, '<span class="amb-msg__state">Sent</span>'), null],
  ["thread: Seen with no ticks, as it stands", T60(SEEN61, '<span class="amb-msg__state is-seen">Seen</span>'), null],
  ["thread: acts with no row of reactions, as it stands", T60(ACTS4, ACTS4.replace(REACT4, "")), null],
  ["thread: a row with none pressed, as it stands", T60(/(class="amb-react__opt" )aria-pressed="true"/, '$1aria-pressed="false"', RX2, ""), null],
  ["thread: is-seen on Sent", T60(SENT61, SENT61.replace('amb-msg__state"', 'amb-msg__state is-seen"')), "is-seen on a line that says Sent"],
  ["thread: Seen without is-seen", T60(SEEN61, SEEN61.replace(" is-seen", "")), "Seen without is-seen"],
  ["thread: Seen on their line", T60('<span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time>', '<span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time>' + SEEN61), "only a line of mine"],
  ["thread: two ticks on Sent", T60(SENT61, SENT61.replace("#amb-check", "#amb-checks")), "a line of mine says where it is"],
  ["thread: one tick on Seen", T60(SEEN61, SEEN61.replace("#amb-checks", "#amb-check")), "a line of mine says where it is"],
  ["thread: a tick on a line sending", T60(SENT61, SENT61.replace(">Sent<", ">Sending<")), "ticks on a line still Sending"],
  ["thread: ticks a reader hears", T60(SEEN61, SEEN61.replace(' aria-hidden="true"', "")), "a line of mine says where it is"],
  ["thread: ticks after the word", T60(SEEN61, '<span class="amb-msg__state is-seen">Seen<svg class="amb-icon" aria-hidden="true"><use href="#amb-checks"/></svg></span>'), "a line of mine says where it is"],
  ["thread: two glyphs in a state", T60(SEEN61, SEEN61.replace("</svg>", '</svg><svg class="amb-icon" aria-hidden="true"><use href="#amb-checks"/></svg>')), "a line of mine says where it is"],
  ["thread: a line said to be delivered", T60(SENT61, SENT61.replace(">Sent<", ">Delivered<")), "never Read or Delivered"],
  ["thread: is-seen outside a state", T60('<span>Harbour Mart</span><time datetime="2026-11-14T14:12">', '<span class="is-seen">Harbour Mart</span><time datetime="2026-11-14T14:12">'), "is-seen is a line's state"],
  ["thread: three reactions", T60(CHIP1, CHIP1 + CHIP1.replace("Harbour Mart", "you") + CHIP1.replace("Harbour Mart", "the desk lead")), "the reactions to a line stand after its meta"],
  ["thread: a reaction that says from whom to no one", T60(CHIP1, CHIP1.replace(/<span class="amb-vh">[^<]*<\/span>/, "")), "the reactions to a line stand after its meta"],
  ["thread: a reaction of a word", T60(CHIP1, CHIP1.replace("\u{1F44D}", "Yes")), "the reactions to a line stand after its meta"],
  ["thread: two emoji in one reaction", T60(CHIP1, CHIP1.replace("\u{1F44D}", "\u{1F44D}\u{1F44D}")), "the reactions to a line stand after its meta"],
  ["thread: a reaction in a toned chip", T60(CHIP1, CHIP1.replace('class="amb-chip"', 'class="amb-chip amb-chip--pos"')), "the reactions to a line stand after its meta"],
  ["thread: a control in the reactions", T60(RX1, RX1.replace("</p>", '<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Add</button></p>')), "the reactions to a line stand after its meta"],
  ["thread: words loose in the reactions", T60(RX1, RX1.replace('<p class="amb-msg__rx">', '<p class="amb-msg__rx">Liked: ')), "the reactions to a line stand after its meta"],
  ["thread: whom before the emoji", T60(CHIP1, '<span class="amb-chip"><span class="amb-vh">from Harbour Mart</span>\u{1F44D}</span>'), "the reactions to a line stand after its meta"],
  ["thread: two reactions from one side", T60(CHIP1, CHIP1 + CHIP1.replace("\u{1F44D}", "\u{1F64F}")), "two reactions from harbour mart"],
  ["thread: reactions before the meta", T60('<p class="amb-msg__meta"><span>You</span><time datetime="2026-11-13T17:52">', RX1 + '<p class="amb-msg__meta"><span>You</span><time datetime="2026-11-13T17:52">', RX1 + ACTS1, ACTS1), "a line of a thread is"],
  ["thread: reactions outside a line", T60('<form class="amb-compose">', RX1 + '\n<form class="amb-compose">'), "outside its part: the reactions to a line"],
  ["thread: a row of one reaction", T60(REACT4, REACT4.replace(/(<button[^>]*>[^<]*<\/button>)[\s\S]*<\/span>$/, "$1</span>")), "a row of reactions stands first"],
  ["thread: a row of seven reactions", T60(REACT4, REACT4.replace("</span>", OPT1.replace('aria-label="Thumbs up"', 'aria-label="Party"').replace("\u{1F44D}", "\u{1F389}") + "</span>")), "a row of reactions stands first"],
  ["thread: two reactions pressed", T60(REACT4, REACT4.replace(/aria-pressed="false"/g, 'aria-pressed="true"').replace(/aria-pressed="true"/g, (m, i) => i < 400 ? m : 'aria-pressed="false"')), "two reactions pressed"],
  ["thread: a reaction with no name", T60(OPT1, OPT1.replace(' aria-label="Thumbs up"', "")), "a row of reactions stands first"],
  ["thread: a reaction of a word to choose", T60(OPT1, OPT1.replace(">\u{1F44D}<", ">Like<")), "a row of reactions stands first"],
  ["thread: a reaction with no aria-pressed", T60(OPT1, OPT1.replace(' aria-pressed="false"', "")), "a row of reactions stands first"],
  ["thread: two reactions of one name", T60(REACT4, REACT4.replace('aria-label="Heart"', 'aria-label="thumbs up"')), "a row of reactions stands first"],
  ["thread: a row of reactions with no group role", T60(REACT4, REACT4.replace(' role="group"', "")), "a row of reactions stands first"],
  ["thread: a reaction written disabled", T60(OPT1, OPT1.replace("<button ", "<button disabled ")), "a row of reactions stands first"],
  ["thread: a row of reactions after the acts", T60(ACTS4, ACTS4.replace(REACT4, "").replace("</div>", REACT4 + "</div>")), "in a menu: a line's acts are a menu"],
  ["thread: a row of reactions outside acts", T60('<form class="amb-compose">', REACT4 + '\n<form class="amb-compose">'), "outside its part: a row of reactions"],
  ["thread: a reaction to choose outside a row", T60(ACTS4, ACTS4.replace(REACT4, REACT4.replace(/^<span[^>]*>/, "").replace(/<\/span>$/, ""))), "outside its part: a reaction to choose"],
  ["thread: Delete in their line", T60(ACTS4, ACTS4.replace("</div>", DEL1 + "</div>")), "Delete in the acts of their line"],
  ["thread: Delete before Edit", T60(EDIT1 + DEL1, DEL1 + EDIT1), "a row that takes something away before another row"],
  ["thread: Edit drawn as danger", T60(EDIT1, EDIT1.replace('class="amb-menu__item"', 'class="amb-menu__item amb-menu__item--danger"')), "a row that takes something away before another row"],
  ["thread: reactions with none in them", T60(RX1, '<p class="amb-msg__rx"></p>'), "the reactions to a line stand after its meta"],
  ["thread: reactions in a div", T60(RX1, RX1.replace("<p ", "<div ").replace(/<\/p>$/, "</div>")), "the reactions to a line stand after its meta"],
  ["thread: a reaction in bold", T60(CHIP1, CHIP1.replace("<span ", "<b ").replace(/<\/span>$/, "</b>")), "the reactions to a line stand after its meta"],
  ["thread: a reaction that is no chip", T60(CHIP1, CHIP1.replace('<span class="amb-chip">', "<span>")), "the reactions to a line stand after its meta"],
  ["thread: a reaction that says whom with no from", T60(CHIP1, CHIP1.replace(", from Harbour Mart", "Harbour Mart")), "the reactions to a line stand after its meta"],
  ["thread: a row of reactions in a div", T60(REACT4, REACT4.replace("<span ", "<div ").replace(/<\/span>$/, "</div>")), "a row of reactions stands first"],
  ["thread: a row of reactions with no name", T60(REACT4, REACT4.replace(' aria-label="React"', "")), "a row of reactions stands first"],
  ["thread: words loose in a row of reactions", T60(REACT4, REACT4.replace('aria-label="React">', 'aria-label="React">React: ')), "a row of reactions stands first"],
  ["thread: a reaction to choose that is a span", T60(OPT1, OPT1.replace("<button ", "<span ").replace("</button>", "</span>")), "a row of reactions stands first"],
  ["thread: a reaction to choose with no type", T60(OPT1, OPT1.replace(' type="button"', "")), "a row of reactions stands first"],
  ["thread: a reaction to choose half pressed", T60(OPT1, OPT1.replace('aria-pressed="false"', 'aria-pressed="mixed"')), "a row of reactions stands first"],
  ["thread: a reaction to choose holding a span", T60(OPT1, OPT1.replace(">\u{1F44D}<", "><span>\u{1F44D}</span><")), "a row of reactions stands first"],
  ["thread: a reaction to choose written hidden", T60(OPT1, OPT1.replace("<button ", "<button hidden ")), "a row of reactions stands first"],
  ["thread: ticks drawn with no glyph class", T60(SEEN61, SEEN61.replace('<svg class="amb-icon" ', "<svg ")), "a line of mine says where it is"],
  ["thread: ticks in an i", T60(SEEN61, SEEN61.replace("<svg ", "<i ").replace("</svg>", "</i>")), "a line of mine says where it is"],
  ["thread: a link in a reaction's whom", T60(CHIP1, CHIP1.replace(", from Harbour Mart", '<a href="/accounts/harbour">, from Harbour Mart</a>')), "the reactions to a line stand after its meta"],
  ["thread: a reaction to choose with no class", T60(OPT1, OPT1.replace('class="amb-react__opt" ', "")), "a row of reactions stands first"],
  ["thread: ticks with no use", T60(SEEN61, SEEN61.replace('<use href="#amb-checks"/>', "")), "a line of mine says where it is"],
  /* the review of 0.7.61: a meta holds who, Edited, its time, a state and Send again, nothing else; the row presses what is yours; one emoji drawn as one */
  ["thread: Seen said outside its state", T60(THEIRS14, THEIRS14 + "<span>Seen</span>"), '"Seen" in a line\'s meta outside its state'],
  ["thread: Seen by you after their time", T60(THEIRS14, THEIRS14 + "<span>Seen by you</span>"), '"Seen" in a line\'s meta outside its state'],
  ["thread: Sent said in the who", T60(SENT61, SENT61.replace("Sent<", "Seen<").replace('amb-msg__state"', 'amb-msg__state is-seen"').replace("#amb-check", "#amb-checks"), '<span>You</span><time datetime="2026-11-14T14:18">', '<span>You, sent</span><time datetime="2026-11-14T14:18">'), '"sent" in a line\'s meta outside its state'],
  ["thread: two states in a line", T60(SENT61, SENT61 + SEEN61), "two states in a line's meta"],
  ["thread: a sign of typing in a meta", T60(THEIRS14, THEIRS14 + "<span>Typing</span>"), "says someone is typing"],
  ["thread: Edited after the time", T60('<span>You</span><span>Edited</span><time datetime="2026-11-14T14:16">14:16</time>', '<span>You</span><time datetime="2026-11-14T14:16">14:16</time><span>Edited</span>'), "a line's meta is who, then its time"],
  ["thread: Edited twice", T60('<span>You</span><span>Edited</span>', '<span>You</span><span>Edited</span><span>Edited</span>'), "a line's meta is who, then its time"],
  ["thread: Edited in a chip", T60('<span>You</span><span>Edited</span>', '<span>You</span><span class="amb-chip">Edited</span>'), "a line's meta is who, then its time"],
  ["thread: Edited and more in one span", T60('<span>You</span><span>Edited</span>', '<span>You</span><span>Edited at 14:15</span>'), "a line's meta is who, then its time"],
  ["thread: a who in bold", T60(THEIRS14, THEIRS14.replace("<span>Harbour Mart</span>", "<b>Harbour Mart</b>")), "a line's meta is who, then its time"],
  ["thread: a meta with no who", T60(THEIRS14, '<time datetime="2026-11-14T14:12">14:12</time>'), "a line's meta is who, then its time"],
  ["thread: a who with no words", T60(THEIRS14, THEIRS14.replace("<span>Harbour Mart</span>", "<span></span>")), "a line's meta is who, then its time"],
  ["thread: a who holding an element", T60(THEIRS14, THEIRS14.replace("<span>Harbour Mart</span>", "<span><b>Harbour Mart</b></span>")), "a line's meta is who, then its time"],
  ["thread: a place between who and Edited", T60('<span>You</span><span>Edited</span>', '<span>You</span><span>North store</span><span>Edited</span>'), "a line's meta is who, then its time"],
  ["thread: two places before the time", T60(THEIRS14, THEIRS14.replace("<span>Harbour Mart</span>", "<span>Harbour Mart</span><span>North store</span><span>Door 3</span>")), "a line's meta is who, then its time"],
  ["thread: a place after the time", T60(THEIRS14, THEIRS14 + "<span>North store</span>"), "a line's meta is who, then its time"],
  ["thread: Edited said in the who", T60(THEIRS14, THEIRS14.replace("<span>Harbour Mart</span>", "<span>Harbour Mart, edited</span>")), "a line's meta is who, then its time"],
  ["thread: words loose in a meta", T60(THEIRS14, "via the app " + THEIRS14), "a line's meta is who, then its time"],
  ["thread: Send again on a line sent", T60(SENT61, SENT61 + '<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Send again</button>'), "a line's meta is who, then its time"],
  ["thread: reactions on a line not sent", T60('Send again</button></p>', "Send again</button></p>" + CHIP1.replace(/^/, '<p class="amb-msg__rx">').replace(/$/, "</p>")), 'reactions on a line of mine still "Not sent"'],
  ["thread: a row pressed with no reaction from you", T60(RX2, ""), "pressed in a line's row with no reaction from you"],
  ["thread: a reaction from you with none pressed", T60(/(class="amb-react__opt" )aria-pressed="true"/, '$1aria-pressed="false"'), "a reaction from you under a line with nothing pressed"],
  ["thread: a reaction from you of another emoji", T60(RX2, RX2.replace("\u{1F64F}", "\u{1F44D}")), "under it from you: the row presses the reaction that is yours"],
  ["thread: a heart with its selector, as it stands", T60(CHIP1, CHIP1.replace("\u{1F44D}", "\u2764\uFE0F")), null],
  ["thread: a skin-toned reaction", T60(CHIP1, CHIP1.replace("\u{1F44D}", "\u{1F44D}\u{1F3FD}")), "no skin tone and no joined pair"],
  ["thread: a heart drawn as text", T60(CHIP1, CHIP1.replace("\u{1F44D}", "\u2764")), "no skin tone and no joined pair"],
  ["thread: a copyright sign as a reaction", T60(CHIP1, CHIP1.replace("\u{1F44D}", "\u00A9")), "no skin tone and no joined pair"],
  ["thread: a reaction to choose drawn as text", T60(OPT1, OPT1.replace(">\u{1F44D}<", ">\u2764<")), "a heart with its U+FE0F"],
  ["thread: a row of reactions named by a space", T60(REACT4, REACT4.replace('aria-label="React"', 'aria-label=" "')), "a row of reactions stands first"],
  /* 0.7.62: a photo, a photo gone, the circle that adds one, a photo ready, a photo seen large */
  ["thread: a photo, as it stands", T60(NOPIC, PIC), null],
  ["thread: a photo with its width and height, as it stands", T60(NOPIC, PIC.replace('src="./photo.jpg"', 'src="./photo.jpg" width="1600" height="1200"')), null],
  /* 0.7.62, Fable's review: M2, M3 and L3 */
  ["thread: a bare picture in a line's words", T60(NOPIC, '<img src="./photo.jpg" alt="Photo from Harbour Mart, 14:20">'), "a photo is a line of its own"],
  ["thread: a bare picture in a line that opens nothing", T60(ASK62P, ASK62P.replace(/<p class="amb-msg__text">[^<]*<\/p>/, '<p class="amb-msg__text"><img src="./photo.jpg" alt="Photo from Harbour Mart, 14:20"></p>')), "a photo is a line of its own"],
  ["thread: a photo hidden", T60(NOPIC, PIC.replace("<img ", '<img aria-hidden="true" ')), "is never hidden"],
  ["thread: a photo with a role", T60(NOPIC, PIC.replace("<img ", '<img role="presentation" ')), "is never hidden"],
  ["thread: a photo from another origin", T60(NOPIC, PIC.replace("./photo.jpg", "https://example.com/photo.jpg")), "a file of the page's own origin"],
  ["thread: a photo from a blob", T60(NOPIC, PIC.replace("./photo.jpg", "blob:1f2e")), "adds blob: to its own img-src"],
  ["thread: a photo as data", T60(NOPIC, PIC.replace("./photo.jpg", "data:image/png;base64,AAAA")), "a file of the page's own origin"],
  ["thread: a photo from no scheme", T60(NOPIC, PIC.replace("./photo.jpg", "//example.com/photo.jpg")), "a file of the page's own origin"],
  ["thread: a photo with a width and no height", T60(NOPIC, PIC.replace('src="./photo.jpg"', 'src="./photo.jpg" width="1600"')), "both whole numbers, or neither"],
  ["thread: a photo with a width of a share", T60(NOPIC, PIC.replace('src="./photo.jpg"', 'src="./photo.jpg" width="100%" height="1200"')), "both whole numbers, or neither"],
  ["thread: a photo not shown with no base class", T60(NOPIC, NOPIC.replace('class="amb-msg__pic amb-msg__pic--none"', 'class="amb-msg__pic--none"')), "a photo is a line of its own"],
  ["thread: a photo not shown that is also a chip", T60(NOPIC, NOPIC.replace('class="amb-msg__pic amb-msg__pic--none"', 'class="amb-msg__pic amb-msg__pic--none amb-chip"')), "a photo is a line of its own"],
  ["thread: a photo not shown in too many words", T60(NOPIC, NOPIC.replace("Photo. Unlock to see it.", "Photo. Unlock to see it. ".repeat(4))), "a photo is a line of its own"],
  ["thread: a second circle that adds a photo", T60(FIELD62, FIELD62 + ADD), "straight before its textarea, once"],
  ["thread: words in the circle that adds a photo", T60(ADD, ADD.replace("</button>", "Add</button>")), "straight before its textarea, once"],
  ["thread: the circle that adds a photo named Send", T60(ADD, ADD.replace('aria-label="Add a photo"', 'aria-label="Send"')), "straight before its textarea, once"],
  ["thread: the circle that adds a photo holding two glyphs", T60(ADD, ADD.replace("</svg>", '</svg><svg class="amb-icon" aria-hidden="true"><use href="#amb-plus"/></svg>')), "straight before its textarea, once"],
  ["thread: a photo ready that is also a thumb", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref">' + REFPIC.replace('class="amb-compose__ref-pic"', 'class="amb-compose__ref-pic amb-thumb"'))), "a photo ready to send stands first"],
  ["thread: a photo ready, hidden", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref">' + REFPIC.replace("<img ", '<img aria-hidden="true" '))), "is never hidden"],
  ["thread: a photo ready from another origin", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref">' + REFPIC.replace("./photo.jpg", "https://example.com/p.jpg"))), "a file of the page's own origin"],
  ["thread: a photo seen large, as it stands", T60(SB62, SB62 + '<img class="amb-sheet__pic" src="./photo.jpg" width="1600" height="1200" alt="Photo from Harbour Mart, 14:20">'), null],
  ["thread: two photos seen large in one body", T60(SB62, SB62 + '<img class="amb-sheet__pic" src="./photo.jpg" alt="Photo from Harbour Mart, 14:20"><img class="amb-sheet__pic" src="./photo.jpg" alt="Photo from Harbour Mart, 14:21">'), "a photo seen large is one"],
  ["thread: a photo seen large that is also a thumb", T60(SB62, SB62 + '<img class="amb-sheet__pic amb-thumb" src="./photo.jpg" alt="Photo from Harbour Mart, 14:20">'), "a photo seen large is one"],
  ["thread: a photo seen large held in a paragraph", T60(SB62, SB62 + '<p><img class="amb-sheet__pic" src="./photo.jpg" alt="Photo from Harbour Mart, 14:20"></p>'), "a photo seen large is one"],
  ["thread: a photo seen large, hidden", T60(SB62, SB62 + '<img class="amb-sheet__pic" aria-hidden="true" src="./photo.jpg" alt="Photo from Harbour Mart, 14:20">'), "is never hidden"],
  ["thread: a photo seen large from a blob", T60(SB62, SB62 + '<img class="amb-sheet__pic" src="blob:1f2e" alt="Photo from Harbour Mart, 14:20">'), "adds blob: to its own img-src"],
  ["thread: a photo gone, as it stands", T60(NOPIC, NOPIC.replace("#amb-lock", "#amb-image").replace("Photo. Unlock to see it.", "Photo no longer kept")), null],
  ["thread: a photo ready in the box, as it stands", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref">' + REFPIC)), null],
  ["thread: a box with no circle that adds a photo, as it stands", T60(ADD, ""), null],
  ["thread: a photo with words beside it", T60(NOPIC, PIC + " The quay"), "a photo is a line of its own"],
  /* 0.7.62, the re-check: words in a value are not attributes; hidden and other-origin forms refused */
  ["thread: a photo whose alt holds the word role, as it stands", T60(NOPIC, PIC.replace("Photo from Harbour Mart, 14:20", "Photo from Harbour Mart, role model, 14:20")), null],
  ["thread: a photo whose alt holds the words width and height, as it stands", T60(NOPIC, PIC.replace("Photo from Harbour Mart, 14:20", "Photo of full width and height from Harbour Mart, 14:20")), null],
  ["thread: a photo whose alt holds the words hidden and aria-hidden, as it stands", T60(NOPIC, PIC.replace("Photo from Harbour Mart, 14:20", "Photo from Harbour Mart of a hidden aria-hidden label, 14:20")), null],
  ["thread: a photo with hidden", T60(NOPIC, PIC.replace("<img ", "<img hidden ")), "is never hidden: hidden, aria-hidden or a role"],
  ["thread: a photo with a srcset", T60(NOPIC, PIC.replace('src="./photo.jpg"', 'src="./photo.jpg" srcset="https://example.com/p.jpg 2x"')), "and it has no srcset"],
  ["thread: a photo from another origin behind a space", T60(NOPIC, PIC.replace("./photo.jpg", " https://example.com/photo.jpg")), "a file of the page's own origin"],
  ["thread: a photo from another origin by backslashes", T60(NOPIC, PIC.replace("./photo.jpg", "\\\\example.com/photo.jpg")), "a file of the page's own origin"],
  ["thread: a photo from another origin by a slash and a backslash", T60(NOPIC, PIC.replace("./photo.jpg", "/\\example.com/photo.jpg")), "a file of the page's own origin"],
  ["thread: a photo whose only src is a data-src", T60(NOPIC, PIC.replace('src="./photo.jpg"', 'data-src="./photo.jpg"')), "a photo's src is a file of the page's own origin"],
  ["thread: a photo not shown, hidden", T60(NOPIC, NOPIC.replace('<span class="amb-msg__pic', '<span hidden class="amb-msg__pic')), "a photo the page cannot show is said"],
  ["thread: a photo not shown, aria-hidden", T60(NOPIC, NOPIC.replace('<span class="amb-msg__pic', '<span aria-hidden="true" class="amb-msg__pic')), "a photo the page cannot show is said"],
  ["thread: a photo not shown with a role", T60(NOPIC, NOPIC.replace('<span class="amb-msg__pic', '<span role="img" class="amb-msg__pic')), "a photo the page cannot show is said"],
  ["thread: two photos in a line", T60(NOPIC, PIC + PIC), "a photo is a line of its own"],
  ["thread: a photo held in a span", T60(NOPIC, "<span>" + PIC + "</span>"), "a photo is a line of its own"],
  ["thread: a photo with an empty alt", T60(NOPIC, PIC.replace(/alt="[^"]*"/, 'alt=""')), "a photo carries its name in a plain alt"],
  ["thread: a photo with no alt", T60(NOPIC, PIC.replace(/ alt="[^"]*"/, "")), "a photo carries its name in a plain alt"],
  ["thread: a photo with no src", T60(NOPIC, PIC.replace(' src="./photo.jpg"', "")), "a photo's src is a file of the page's own origin"],
  ["thread: a photo with a second class", T60(NOPIC, PIC.replace('class="amb-msg__pic"', 'class="amb-msg__pic amb-thumb"')), "a photo is a line of its own"],
  ["thread: a photo gone with no words", T60(NOPIC, NOPIC.replace("Photo. Unlock to see it.", "")), "a photo is a line of its own"],
  ["thread: a photo gone with its words before its glyph", T60(NOPIC, '<span class="amb-msg__pic amb-msg__pic--none">Photo. Unlock to see it.<svg class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></svg></span>'), "a photo is a line of its own"],
  ["thread: a photo gone with another glyph", T60(NOPIC, NOPIC.replace("#amb-lock", "#amb-check")), "a photo is a line of its own"],
  ["thread: a photo gone whose glyph is heard", T60(NOPIC, NOPIC.replace(' aria-hidden="true"', "")), "a photo is a line of its own"],
  ["thread: a photo gone with two glyphs", T60(NOPIC, NOPIC.replace("</svg>", '</svg><svg class="amb-icon" aria-hidden="true"><use href="#amb-image"/></svg>')), "a photo is a line of its own"],
  ["thread: a photo gone that is a div", T60(NOPIC, NOPIC.replace("<span ", "<div ").replace("</span>", "</div>")), "a photo is a line of its own"],
  ["thread: a photo gone whose glyph is a span", T60(NOPIC, NOPIC.replace('<svg class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></svg>', '<span class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></span>')), "a photo is a line of its own"],
  ["thread: a photo gone whose glyph has no class", T60(NOPIC, NOPIC.replace('<svg class="amb-icon"', "<svg")), "a photo is a line of its own"],
  ["thread: a photo gone whose glyph is drawn, not used", T60(NOPIC, NOPIC.replace('<use href="#amb-lock"/>', '<path d="M4 4h16v16H4z"/>')), "a photo is a line of its own"],
  ["thread: a photo that is a span", T60(NOPIC, '<span class="amb-msg__pic">Photo</span>'), "a photo is a line of its own"],
  ["thread: a circle that adds a photo with no type", T60(ADD, ADD.replace('<button type="button"', "<button")), "a box that takes a photo holds"],
  ["thread: a circle that adds a photo that is no circle", T60(ADD, ADD.replace('class="amb-circle amb-compose__add"', 'class="amb-compose__add"')), "a box that takes a photo holds"],
  ["thread: a photo ready with no src", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref">' + REFPIC.replace(' src="./photo.jpg"', ""))), "a photo's src is a file of the page's own origin"],
  ["thread: a photo ready that is a span", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref"><span class="amb-compose__ref-pic">Photo</span>')), "a photo ready to send stands first"],
  ["thread: a photo seen large with no src", T60('<form class="amb-compose">', '<p><img class="amb-sheet__pic" alt="Photo from Harbour Mart"></p>\n<form class="amb-compose">'), "a photo seen large is"],
  ["thread: a photo that is a span with a src and an alt", T60(NOPIC, '<span class="amb-msg__pic" src="./photo.jpg" alt="Photo from Harbour Mart"></span>'), "a photo is a line of its own"],
  ["thread: a photo in a line's meta", T60(NOPIC + '</button><p class="amb-msg__meta"><span>Harbour Mart</span>', NOPIC + '</button><p class="amb-msg__meta"><span>Harbour Mart</span>' + PIC), "outside its part: a photo stands only in a line's words"],
  ["thread: a photo ready that is a span with a src and an alt", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref"><span class="amb-compose__ref-pic" src="./photo.jpg" alt="Photo ready to send"></span>')), "a photo ready to send stands first"],
  ["thread: a photo seen large that is a span with a src and an alt", T60('<form class="amb-compose">', '<p><span class="amb-sheet__pic" src="./photo.jpg" alt="Photo from Harbour Mart"></span></p>\n<form class="amb-compose">'), "a photo seen large is"],
  ["thread: a photo outside a line's words", T60('<form class="amb-compose">', '<p>' + PIC + '</p>\n<form class="amb-compose">'), "outside its part: a photo stands only in a line's words"],
  ["thread: the circle that adds a photo after the field", T60(ADD + FIELD62, FIELD62 + ADD), "a box that takes a photo holds"],
  ["thread: two circles that add a photo", T60(ADD, ADD + ADD), "a box that takes a photo holds"],
  ["thread: a circle that adds a photo with another glyph", T60(ADD, ADD.replace("#amb-image", "#amb-plus")), "a box that takes a photo holds"],
  ["thread: a circle that adds a photo named by a space", T60(ADD, ADD.replace('aria-label="Add a photo"', 'aria-label=" "')), "a box that takes a photo holds"],
  ["thread: a circle that adds a photo that is a link", T60(ADD, ADD.replace("<button type=\"button\"", "<a href=\"#add\"").replace("</button>", "</a>")), "a box that takes a photo holds"],
  ["thread: a circle that adds a photo outside a box", T60('<form class="amb-compose">', '<p>' + ADD + '</p>\n<form class="amb-compose">'), "outside its part: the circle that adds a photo"],
  ["thread: a photo ready with no alt", T60(REF60, REF60.replace('<p class="amb-compose__ref">', '<p class="amb-compose__ref">' + REFPIC.replace(/ alt="[^"]*"/, ""))), "a photo carries its name in a plain alt"],
  ["thread: a photo ready after the reply line's words", T60(REF60, REF60.replace("</span>", "</span>" + REFPIC)), "a reply line stands first in the box"],
  ["thread: a photo ready outside a reply line", T60('<form class="amb-compose">', '<p>' + REFPIC + '</p>\n<form class="amb-compose">'), "outside its part: a photo ready to send"],
  ["thread: a photo seen large outside a sheet", T60('<form class="amb-compose">', '<p><img class="amb-sheet__pic" src="./photo.jpg" alt="Photo from Harbour Mart"></p>\n<form class="amb-compose">'), "outside its part: a photo seen large"],
  ["thread: a photo seen large with no alt", T60('<form class="amb-compose">', '<p><img class="amb-sheet__pic" src="./photo.jpg"></p>\n<form class="amb-compose">'), "a photo seen large is"],
  /* 0.7.66: a screen that leads with one thing */
  ["lead: a lead hero, a lede with two actions, a quiet head and a list on a card whose row opens, as it stands", L66(), null],
  ["lead: a lead hero with no kicker, as it stands", L66(KICK66, ""), null],
  ["lead: a lede of a label and a figure alone, as it stands", L66(LINE66, "", ACTS66, ""), null],
  ["lead: a lede with one action, as it stands", L66(APP66, ""), null],
  ["lead: the open mark last in a row with no trail, as it stands", L66(/<span class="amb-row__trail">[\s\S]*?<\/svg><\/span>/, MORE66), null],
  ["lead: a kicker after the title", L66(KICK66, "", "</h1>", "</h1>" + KICK66), "a lead hero holds"],
  ["lead: two kickers", L66(KICK66, KICK66 + KICK66), "a lead hero holds"],
  ["lead: a sub line in a lead hero", L66("</h1>", '</h1><p class="amb-hero__sub">Three things</p>'), "a lead hero holds"],
  ["lead: a lead hero that is also a title hero", L66("amb-hero--lead", "amb-hero--lead amb-hero--title"), "a lead hero holds"],
  ["lead: a lead hero with no amb-hero", L66('"amb-hero amb-hero--lead amb-mesh"', '"amb-hero--lead amb-mesh"'), "a lead hero holds"],
  ["lead: a kicker in a plain hero", L66(" amb-hero--lead", ""), "a lead hero holds"],
  ["lead: a kicker that is a span", L66(KICK66, KICK66.replace("<p", "<span").replace("</p>", "</span>")), "a lead hero holds"],
  ["lead: an empty kicker", L66("Open until 17:00", ""), "a lead hero holds"],
  ["lead: a kicker of 41 letters", L66("Open until 17:00", "Open until 17:00 today and then shut again"), "a lead hero holds"],
  ["lead: a kicker holding a chip", L66("Open until 17:00", '<span class="amb-chip">Open</span>'), "a lead hero holds"],
  /* 0.7.69: the kicker's one control */
  ["lead act: a kicker that ends in its one control, as it stands", L66("Open until 17:00", 'Live, 14:20 <button type="button" class="amb-hero__act">Open to 17:00</button>'), null],
  ["lead act: a kicker that is its control alone, as it stands", L66("Open until 17:00", '<button type="button" class="amb-hero__act">Open to 17:00</button>'), null],
  ["lead act: two controls in a kicker", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act">Open to 17:00</button> <button type="button" class="amb-hero__act">Open to 17:00</button>'), "a kicker may end in one control"],
  ["lead act: words after the control", L66("Open until 17:00", '<button type="button" class="amb-hero__act">Open to 17:00</button> today'), "a kicker may end in one control"],
  ["lead act: a control that is a link", L66("Open until 17:00", 'Live <a class="amb-hero__act" href="/hours">Open to 17:00</a>'), "a kicker may end in one control"],
  ["lead act: a control with no type", L66("Open until 17:00", 'Live <button class="amb-hero__act">Open to 17:00</button>'), "a kicker may end in one control"],
  ["lead act: a control that is also a pill", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act amb-pill">Open to 17:00</button>'), "a kicker may end in one control"],
  ["lead act: a control with no words", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act"></button>'), "a kicker may end in one control"],
  ["lead act: a control written hidden", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act" hidden>Open to 17:00</button>'), "a kicker may end in one control"],
  ["lead act: a control outside a kicker", L66("</h1>", '</h1><button type="button" class="amb-hero__act">Open to 17:00</button>'), "a kicker may end in one control"],
  ["lead act: a control that is a link with a type", L66("Open until 17:00", 'Live <a type="button" class="amb-hero__act" href="/hours">Open to 17:00</a>'), "a kicker may end in one control"],
  ["lead act: a control written disabled", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act" disabled>Open to 17:00</button>'), "a kicker may end in one control"],
  ["lead act: a control holding an element", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act">Open to 17:00<svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg></button>'), "a kicker may end in one control"],
  ["lead act: a control alone in another paragraph", L66(LINE66, '<p class="amb-lede__line"><button type="button" class="amb-hero__act">Open to 17:00</button></p>'), "a kicker may end in one control"],
  ["lead act: the control's own words again after it", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act">Open</button> Open'), "a kicker may end in one control"],
  ["lead act: a control hidden from a reader", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act" aria-hidden="true">Open to 17:00</button>'), "a kicker may end in one control"],
  ["lead act: a control out of the tab order", L66("Open until 17:00", 'Live <button type="button" class="amb-hero__act" tabindex="-1">Open to 17:00</button>'), "a kicker may end in one control"],
  ["lead act: a kicker of 41 letters with the space before its control", L66("Open until 17:00", 'Live, 14:20, the shop is on <button type="button" class="amb-hero__act">Open to 17:00</button>'), "a lead hero holds"],
  ["lead act: a kicker with its control over 40 letters", L66("Open until 17:00", 'Live, 14:20, the shop is busy <button type="button" class="amb-hero__act">Open to 17:00</button>'), "a lead hero holds"],
  ["lead act: another button in a kicker", L66("Open until 17:00", 'Live <button type="button" class="amb-pill amb-pill--sm">Open</button>'), "a lead hero holds"],
  ["lead: a lede with no figure", L66(FIG66, ""), "a lede is the one figure"],
  ["lead: a lede whose figure comes first", L66(LAB66 + FIG66, FIG66 + LAB66), "a lede is the one figure"],
  ["lead: a lede whose actions come before its line", L66(LINE66, "", "</p></div>", "</p>" + LINE66 + "</div>"), "a lede is the one figure"],
  ["lead: a lede with two lines", L66(LINE66, LINE66 + LINE66), "a lede is the one figure"],
  ["lead: a lede whose label is a span", L66(LAB66, LAB66.replace("<p", "<span").replace("</p>", "</span>")), "a lede is the one figure"],
  ["lead: a lede with an empty figure", L66("MYR 152.00", ""), "a lede is the one figure"],
  ["lead: a lede that is a section", L66('<div class="amb-lede">', '<section class="amb-lede">', "</p></div>", "</p></section>"), "a lede is the one figure"],
  ["lead: a lede whose line holds a button", L66("1 account is low.", '<button type="button" class="amb-pill amb-pill--sm">Low</button>'), "a lede is the one figure"],
  ["lead: two ledes side by side", L66(/(<div class="amb-lede">[\s\S]*?<\/div>)/, "$1\n$1"), "two ledes on one screen"],
  /* 0.7.66's review (M1 to M4, L7): where the parts may stand */
  ["lead: two ledes, each in a stack of its own", L66(/(<div class="amb-lede">[\s\S]*?<\/div>)/, '<div class="amb-stack">$1</div>\n<div class="amb-stack">$1</div>'), "two ledes on one screen"],
  ["lead: a lede on the mesh", L66(/(<div class="amb-lede">[\s\S]*?<\/div>)/, '<div class="amb-mesh">$1</div>'), "a lede inside a hero, a card or a tile"],
  ["lead: a lede in a tile", L66(/(<div class="amb-lede">[\s\S]*?<\/div>)/, '<div class="amb-tile">$1</div>'), "a lede inside a hero, a card or a tile"],
  ["lead: a lede in a hero with no mesh", L66(/(<div class="amb-lede">[\s\S]*?<\/div>)/, '<div class="amb-hero">$1</div>'), "a lede inside a hero, a card or a tile"],
  ["lead: a list on a card in a hero with no mesh", L66(/(<ul class="amb-list amb-list--card">[\s\S]*?<\/ul>)/, '<div class="amb-hero">$1</div>'), "a list on a card is"],
  ["lead: a quiet head and its list in a hero with no mesh", L66(HEAD66, '<div class="amb-hero">' + HEAD66, "</ul></main>", "</ul></div></main>"), "a quiet head names the list on a card"],
  ["lead: a lede in a card", L66(/(<div class="amb-lede">[\s\S]*?<\/div>)/, '<div class="amb-card">$1</div>'), "a lede inside a hero, a card or a tile"],
  ["lead: a quiet head and its list on the mesh", L66(HEAD66, '<div class="amb-mesh">' + HEAD66, "</ul></main>", "</ul></div></main>"), "a quiet head names the list on a card"],
  ["lead: a list on a card on the mesh", L66(/(<ul class="amb-list amb-list--card">[\s\S]*?<\/ul>)/, '<div class="amb-mesh">$1</div>'), "a list on a card is"],
  ["lead: a list on a card in a pane", L66(/(<ul class="amb-list amb-list--card">[\s\S]*?<\/ul>)/, '<div class="amb-pane">$1</div>'), "a list on a card is"],
  ["lead: a list on a card on a plate", L66(/(<ul class="amb-list amb-list--card">[\s\S]*?<\/ul>)/, '<div class="amb-plate">$1</div>'), "a list on a card is"],
  ["lead: a list on a card in a sheet", L66(/(<ul class="amb-list amb-list--card">[\s\S]*?<\/ul>)/, '<div class="amb-sheet">$1</div>'), "a list on a card is"],
  ["lead: a list on a card that is full too", L66("amb-list--card", "amb-list--card amb-list--full"), "a list on a card is"],
  ["lead: an empty list on a card", L66(/<ul class="amb-list amb-list--card">[\s\S]*?<\/ul>/, '<ul class="amb-list amb-list--card"></ul>'), "a list on a card is"],
  ["lead: a quiet head with no words", L66("To do</h2>", "</h2>"), "a quiet head names the list on a card"],
  /* 0.7.67: a lede may leave its label out; a lead hero may also be the compact title hero of a working shell */
  ["lead: a lede with no label, its line carrying on from the figure, as it stands", L66(LAB66, ""), null],
  ["lead: a lede of a figure alone, as it stands", L66(LAB66, "", LINE66, "", ACTS66, ""), null],
  ["lead: a lede with two figures", L66(FIG66, FIG66 + FIG66), "a lede is the one figure"],
  ["lead: a lead hero that is also the compact title hero, under its kicker, as it stands", L66("amb-hero amb-hero--lead amb-mesh", "amb-hero amb-hero--compact amb-hero--title amb-hero--lead amb-mesh"), null],
  ["lead: a lead hero that is also the compact title hero, as it stands", L66("amb-hero amb-hero--lead amb-mesh", "amb-hero amb-hero--compact amb-hero--title amb-hero--lead amb-mesh", KICK66, ""), null],
  ["lead: a lead hero with no mesh", L66("amb-hero--lead amb-mesh", "amb-hero--lead"), "a lead hero holds"],
  ["lead: a lead hero that is compact", L66("amb-hero--lead amb-mesh", "amb-hero--lead amb-hero--compact amb-mesh"), "a lead hero holds"],
  ["lead: a lede's action a link with no href", L66(PAY66, '<a class="amb-pill">Pay Harbour Mart</a>'), "a lede's actions are one or two pills"],
  ["lead: a lede's main action disabled", L66(PAY66, PAY66.replace("<button ", "<button disabled ")), "a lede's actions are one or two pills"],
  ["lead: a lede's action a link with its href, as it stands", L66(PAY66, '<a class="amb-pill" href="/pay/harbour-mart">Pay Harbour Mart</a>'), null],
  ["lead: a chip in a lede's figure", L66("MYR 152.00</p><p class=\"amb-lede__line\">", 'MYR 152.00 <span class="amb-chip">Due</span></p><p class="amb-lede__line">'), "a lede's figure holds the figure alone"],
  ["lead: a unit in a lede's figure, as it stands", L66("MYR 152.00</p><p class=\"amb-lede__line\">", '<span class="amb-unit">MYR</span> 152.00</p><p class="amb-lede__line">'), null],
  ["lead: a lede's figure of 14 characters, as it stands", L66("MYR 152.00</p><p class=\"amb-lede__line\">", 'MYR 152,000.00</p><p class="amb-lede__line">'), null],
  ["lead: a lede's figure of 15 characters", L66("MYR 152.00</p><p class=\"amb-lede__line\">", 'MYR 1,520,000.5</p><p class="amb-lede__line">'), "a lede's figure of 15 characters"],
  ["lead: a lede's line of 121 letters", L66("1 bill is due. 1 account is low.", "1 bill is due and 1 account is low. " + "More. ".repeat(14) + "X"), "a lede's line of 121 letters"],
  ["lead: a lede's figure of 17 characters", L66("MYR 152.00", "MYR 15,200,000.00"), "a lede's figure of 17 characters"],
  ["lead: a lede with three actions", L66(APP66, APP66 + APP66.replace("Approve", "Ledger")), "a lede's actions are one or two pills"],
  ["lead: a lede with no action in its row", L66(PAY66 + APP66, ""), "a lede's actions are one or two pills"],
  ["lead: a small pill in a lede", L66(APP66, APP66.replace("amb-pill--quiet", "amb-pill--quiet amb-pill--sm")), "a lede's actions are one or two pills"],
  ["lead: a danger pill in a lede", L66(APP66, APP66.replace("amb-pill--quiet", "amb-pill--danger")), "a lede's actions are one or two pills"],
  ["lead: a span among a lede's actions", L66(APP66, "<span>or</span>"), "a lede's actions are one or two pills"],
  ["lead: words loose among a lede's actions", L66(PAY66 + APP66, PAY66 + " or " + APP66), "a lede's actions are one or two pills"],
  ["lead: a lede whose first action is quiet", L66(PAY66 + APP66, APP66 + PAY66), "a lede's first action is the way forward"],
  ["lead: a lede with two filled actions", L66(APP66, PAY66.replace("Pay Harbour Mart", "Approve")), "a lede's first action is the way forward"],
  ["lead: a lede's one action quiet", L66(PAY66, ""), "a lede's first action is the way forward"],
  ["lead: a lede's figure outside a lede", L66(HEAD66, FIG66.replace("MYR 152.00", "MYR 9.00") + HEAD66), "amb-lede__figure outside a lede"],
  ["lead: a list on a card that is ruled too", L66("amb-list--card", "amb-list--card amb-list--ruled"), "a list on a card is"],
  ["lead: a list on a card that is a div", L66('<ul class="amb-list amb-list--card">', '<div class="amb-list amb-list--card">', "</li></ul>", "</li></div>"), "a list on a card is"],
  ["lead: a list on a card with no amb-list", L66('"amb-list amb-list--card"', '"amb-list--card"'), "a list on a card is"],
  ["lead: a list on a card inside a card", L66('<ul class="amb-list amb-list--card">', '<div class="amb-card"><ul class="amb-list amb-list--card">', "</li></ul>", "</li></ul></div>"), "a list on a card is"],
  ["lead: an open mark that is not last", L66('<span class="amb-row__amount">MYR 152.00</span>' + MORE66, MORE66 + '<span class="amb-row__amount">MYR 152.00</span>'), "a row's open mark is"],
  ["lead: two open marks in a row", L66(MORE66, MORE66 + MORE66), "a row's open mark is"],
  ["lead: an open mark heard", L66(MORE66, MORE66.replace(' aria-hidden="true"', "")), "a row's open mark is"],
  ["lead: an open mark of another glyph", L66("#amb-chevron", "#amb-check"), "a row's open mark is"],
  ["lead: an open mark with no icon class", L66('"amb-icon amb-row__more"', '"amb-row__more"'), "a row's open mark is"],
  ["lead: an open mark in a row that opens nothing", L66('<li><button type="button" class="amb-row">', '<li class="amb-row">', "</button></li>", "</li>"), "a row's open mark is"],
  ["lead: an open mark in a row's text", L66("</span></span><span class=\"amb-row__trail\">", MORE66 + "</span></span><span class=\"amb-row__trail\">", '</span>' + MORE66 + '</span></button>', "</span></span></button>"), "a row's open mark is"],
  ["lead: a quiet head over a plain list", L66("amb-list amb-list--card", "amb-list amb-list--ruled"), "a quiet head names the list on a card"],
  ["lead: a quiet head that is a paragraph", L66(HEAD66, HEAD66.replace("<h2", "<p").replace("</h2>", "</p>")), "a quiet head names the list on a card"],
  ["lead: a quiet head with no amb-section", L66('"amb-section amb-section--quiet"', '"amb-section--quiet"'), "a quiet head names the list on a card"],
  ["lead: a quiet head last on its screen", L66(HEAD66, "", "</ul></main>", "</ul>" + HEAD66 + "</main>"), "a quiet head names the list on a card"],
  /* 0.7.65: a quote that takes the reader to its line, Go to quote, is-flash and the typing line */
  ["thread jump: a quote that takes the reader to its line, Go to quote first of five acts, and the typing line, as it stands", J64(), null],
  ["thread jump: the typing line empty while nobody types, as it stands", J64(TYPING, TYPING.replace(">Typing<", "><")), null],
  ["thread jump: the typing line said politely, as it stands", J64(TYPING, TYPING.replace('role="status"', 'role="status" aria-live="polite"')), null],
  ["thread jump: the typing line alone, with no quote that jumps, as it stands", T60('</ol>\n<form class="amb-compose">', "</ol>\n" + TYPING + '\n<form class="amb-compose">'), null],
  ["thread jump: Go to quote alone in a line's acts, as it stands", J64(/(data-amb-to="work-line-2"><svg[^>]*><use[^>]*\/><\/svg>Go to quote<\/button>)<button[\s\S]*?Delete<\/button>/, "$1"), null],
  ["thread jump: a quote naming an id no line has", J64(Q3TO, Q3TO.replace("work-line-2", "work-line-9")), "no earlier line of this thread has that id"],
  ["thread jump: a quote naming a later line", J64(LI4, LI4ID, Q3TO, Q3TO.replace("work-line-2", "work-line-4")), "no earlier line of this thread has that id"],
  ["thread jump: a quote naming its own line", J64(LI3, LI3ID, Q3TO, Q3TO.replace("work-line-2", "work-line-3")), "no earlier line of this thread has that id"],
  ["thread jump: a quote naming a day", J64('<li class="amb-thread__day"><time datetime="2026-11-13">', '<li class="amb-thread__day" id="work-day-13"><time datetime="2026-11-13">', Q3TO, Q3TO.replace("work-line-2", "work-day-13")), "no earlier line of this thread has that id"],
  ["thread jump: a quote naming no line", J64(Q3TO, Q3TO.replace('data-amb-to="work-line-2"', 'data-amb-to=""')), "takes the reader to no line"],
  ["thread jump: a quote naming its line in words that open nothing", J64(LI3, LI3ID, '<span class="amb-msg__quote"><b class="amb-msg__quote-who">You</b>', '<span class="amb-msg__quote" data-amb-to="work-line-3"><b class="amb-msg__quote-who">You</b>', LI4, '<li class="amb-msg"><p class="amb-msg__text">', "until then.</button>", "until then.</p>", ACTS4, ""), "in words that open nothing"],
  ["thread jump: a quote naming its line with no Go to quote", J64(GOTO, ""), "no Go to quote in the line's acts"],
  ["thread jump: Go to quote after Reply", J64(GOTO + REPLY3, REPLY3 + GOTO), "naming the same line"],
  ["thread jump: Go to quote naming another line", J64(GOTO, GOTO.replace("work-line-2", "work-line-1")), "naming the same line"],
  ["thread jump: two Go to quote", J64(GOTO, GOTO + GOTO.replace("Go to quote", "Go to the quote")), "naming the same line"],
  ["thread jump: Go to quote as the danger row", J64(/(data-amb-to="work-line-2"><svg[^>]*><use[^>]*\/><\/svg>Go to quote<\/button>)<button[\s\S]*?Delete<\/button>/, "$1", GOTO, GOTO.replace('class="amb-menu__item"', 'class="amb-menu__item amb-menu__item--danger"')), "naming the same line"],
  ["thread jump: Go to quote in a line whose quote names no line", J64(Q3TO, Q3), "Go to quote in the acts of a line whose quote names no line"],
  ["thread jump: seven acts with Go to quote", J64(GOTO, GOTO + ["pin", "share"].map((g) => `<button type="button" class="amb-menu__item"><svg class="amb-icon" aria-hidden="true"><use href="#amb-${g}"/></svg>${g}</button>`).join("")), "a menu of 7 rows"],
  ["thread jump: Go to quote with no words", J64(GOTO, GOTO.replace(">Go to quote<", "><")), "a row of a menu with no words"],
  ["thread jump: data-amb-to on a circle outside a line", T60('aria-label="Cancel the reply"', 'aria-label="Cancel the reply" data-amb-to="work-line-2"'), "data-amb-to on <button"],
  ["thread jump: data-amb-to on a line", J64(LI2ID, LI2ID.replace('id="work-line-2"', 'id="work-line-2" data-amb-to="work-line-2"')), "data-amb-to on <li"],
  ["thread jump: is-flash written on a line", J64(LI2ID, LI2ID.replace('class="amb-msg"', 'class="amb-msg is-flash"')), "written is-flash"],
  ["thread typing: a div", J64(TYPING, TYPING.replace("<p ", "<div ").replace("</p>", "</div>")), "a sign that someone is typing is"],
  ["thread typing: no role", J64(TYPING, TYPING.replace(' role="status"', "")), "a sign that someone is typing is"],
  ["thread typing: a role of alert", J64(TYPING, TYPING.replace('role="status"', 'role="alert"')), "a sign that someone is typing is"],
  ["thread typing: before the thread", J64(TYPING + "\n", "", '<ol class="amb-thread"', TYPING + '\n<ol class="amb-thread"'), "a sign that someone is typing is"],
  ["thread typing: after the box", J64(TYPING + "\n", "", /(<form class="amb-compose">[\s\S]*?<\/form>)/, "$1\n" + TYPING), "a sign that someone is typing is"],
  ["thread typing: who is typing in words", J64(TYPING, TYPING.replace(">Typing<", ">Harbour Mart is typing<")), "a sign that someone is typing is"],
  ["thread typing: the word in a span", J64(TYPING, TYPING.replace(">Typing<", "><span>Typing</span><")), "a sign that someone is typing is"],
  ["thread typing: a second class", J64(TYPING, TYPING.replace('class="amb-thread__typing"', 'class="amb-thread__typing amb-muted"')), "a sign that someone is typing is"],
  ["thread typing: two typing lines", J64(TYPING, TYPING + "\n" + TYPING), "a sign that someone is typing is"],
  ["thread typing: inside the thread", T60("Send again</button></p></li>\n</ol>", 'Send again</button></p></li>\n<li class="amb-thread__typing" role="status">Typing</li>\n</ol>'), "a sign that someone is typing is"],
  ["thread typing: hidden", J64(TYPING, TYPING.replace("<p ", "<p hidden ")), "written hidden or quiet"],
  ["thread typing: aria-hidden", J64(TYPING, TYPING.replace("<p ", '<p aria-hidden="true" ')), "written hidden or quiet"],
  ["thread typing: aria-live off", J64(TYPING, TYPING.replace('role="status"', 'role="status" aria-live="off"')), "written hidden or quiet"],
  /* 0.7.68: the Parts' thread (its head, a line not sent whose menu sends it again, the way down in its box) in the work screen's place; each
     change must find its mark in it */
  ["thread 68: the Parts' thread in the work screen, as it stands", T68(), null],
  ["thread 68: a head of a title alone, as it stands", T68(BACK68, "", SUB68, "", TO68, "", ENDS68, ""), null],
  ["thread 68: a menu of acts with no glyphs, as it stands", T68(MORE68, MORE68.replace(/<svg class="amb-icon" aria-hidden="true"><use href="#amb-(pin|doc)"\/><\/svg>/g, "")), null],
  ["thread 68: the way down with no count and hidden, as it stands", T68(JUMP68, JUMP68.replace(/<span class="amb-thread__jump-n"[\s\S]*?<\/span>/, "").replace("<button ", "<button hidden ")), null],
  ["thread 68: a line not sent with Send again in its meta, as it stands", T68(NS68, NSMETA68), null],
  ["thread 68: a menu open, as it stands", T68('aria-controls="part-more">', 'aria-controls="part-more" aria-expanded="true">', 'aria-expanded="false" aria-controls="part-more"', 'aria-controls="part-more"', 'id="part-more" hidden', 'id="part-more"'), null],
  ["thread 68: a row that is a link, as it stands", T68(OPEN68, OPEN68.replace('<button type="button" class="amb-menu__item"', '<a class="amb-menu__item" href="./orders/0418"').replace("</button>", "</a>")), null],
  ["thread 68: acts that are pills in a paragraph", T68('<div class="amb-msg__acts amb-menu" id="part-acts-1" hidden>', '<p class="amb-msg__acts" id="part-acts-1" hidden>', /(id="part-acts-1" hidden>[\s\S]*?)<\/div>/, "$1</p>"), "floats over the thread since 0.7.68"],
  ["thread 68: acts that are a menu in a paragraph", T68('<div class="amb-msg__acts amb-menu" id="part-acts-1" hidden>', '<p class="amb-msg__acts amb-menu" id="part-acts-1" hidden>', /(id="part-acts-1" hidden>[\s\S]*?)<\/div>/, "$1</p>"), "floats over the thread since 0.7.68"],
  ["thread 68: Go to quote written as a bare button", T68(/(id="part-acts-3" hidden>[\s\S]*?)<button type="button" class="amb-menu__item" data-amb-to=/, "$1<button type=\"button\" data-amb-to="), "only a line's quote and the act Go to quote take the reader"],
  ["thread 68: a line not sent that quotes, Go to quote before Send again, as it stands", T68(NS68, NS68.replace('aria-controls="part-acts-6">', 'aria-controls="part-acts-6"><span class="amb-msg__quote" data-amb-to="part-line-2"><b class="amb-msg__quote-who">Harbour Mart</b><span class="amb-msg__quote-text">Can you do 120 bags at MYR 41.20?</span></span>').replace('id="part-acts-6" hidden>', 'id="part-acts-6" hidden><button type="button" class="amb-menu__item" data-amb-to="part-line-2"><svg class="amb-icon" aria-hidden="true"><use href="#amb-up"/></svg>Go to quote</button>')), null],
  ["thread 68: acts that are no menu", T68('<div class="amb-msg__acts amb-menu" id="part-acts-1" hidden>', '<div class="amb-msg__acts" id="part-acts-1" hidden>'), "floats over the thread since 0.7.68"],
  ["thread 68: acts with a role", T68('<div class="amb-msg__acts amb-menu" id="part-acts-1" hidden>', '<div class="amb-msg__acts amb-menu" id="part-acts-1" role="menu" hidden>'), "a role on a line's acts"],
  ["thread 68: a line not sent whose menu has no Send again", T68(NS68, NS68.replace(/<button type="button" class="amb-menu__item"[^>]*><svg[^>]*><use href="#amb-send"\/><\/svg>Send again<\/button>/, "")), "a line not sent is"],
  ["thread 68: Send again after Copy", T68(NS68, NS68.replace(/(<button[^>]*><svg[^>]*><use href="#amb-send"\/><\/svg>Send again<\/button>)(<button[^>]*><svg[^>]*><use href="#amb-copy"\/><\/svg>Copy<\/button>)/, "$2$1")), "Send again after another act"],
  ["thread 68: Send again in the meta and the menu", T68('<span class="amb-msg__state">Not sent</span></p>', '<span class="amb-msg__state">Not sent</span><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Send again</button></p>'), "Send again in a line's meta and in its acts"],
  ["thread 68: reactions to choose in a line not sent", T68('id="part-acts-6" hidden>', 'id="part-acts-6" hidden>' + REACT68), "a row of reactions in the acts of a line not sent"],
  ["thread 68: a menu whose button has no aria-expanded", T68('aria-label="More" aria-expanded="false" aria-controls="part-more"', 'aria-label="More" aria-controls="part-more"'), "a control and its menu stand together"],
  ["thread 68: a menu of another id", T68('id="part-more" hidden', 'id="part-more-2" hidden'), "a control and its menu stand together"],
  ["thread 68: a menu that is a list", T68(/<div class="amb-menu" id="part-more" hidden>([\s\S]*?)<\/div><\/div><\/div><\/header>/, '<ul class="amb-menu" id="part-more" hidden>$1</ul></div></div></header>'), "a control and its menu stand together"],
  ["thread 68: a menu before its button", T68(/(<button type="button" class="amb-circle" aria-label="More"[^>]*>[\s\S]*?<\/button>)(<div class="amb-menu" id="part-more" hidden>[\s\S]*?<\/div>)/, "$2$1"), "a control and its menu stand together"],
  ["thread 68: a menu with a second class", T68('<div class="amb-menu" id="part-more" hidden>', '<div class="amb-menu amb-stack" id="part-more" hidden>'), "a control and its menu stand together"],
  ["thread 68: a button to a menu with no name", T68('aria-label="More" aria-expanded', 'aria-expanded'), "a button that opens a menu with no name"],
  ["thread 68: a control and its menu in a span", T68(MORE68, MORE68.replace('<div class="amb-menu-at">', '<span class="amb-menu-at">').replace(/<\/div><\/div>$/, "</div></span>")), "a control and its menu stand together"],
  ["thread 68: a control and its menu with a second class", T68(MORE68, MORE68.replace('<div class="amb-menu-at">', '<div class="amb-menu-at amb-stack">')), "a control and its menu stand together"],
  ["thread 68: a control and its menu and a third", T68(MORE68, MORE68.replace(/<\/div><\/div>$/, '</div><span class="amb-chip">2</span></div>')), "a control and its menu stand together"],
  ["thread 68: words loose by a control and its menu", T68(MORE68, MORE68.replace('<div class="amb-menu-at">', '<div class="amb-menu-at">More: ')), "a control and its menu stand together"],
  ["thread 68: a link that opens a menu", T68(MORE68, MORE68.replace('<button type="button" class="amb-circle" aria-label="More"', '<a type="button" href="#part-more" class="amb-circle" aria-label="More"').replace("</button>", "</a>")), "a control and its menu stand together"],
  ["thread 68: a button to a menu with no type", T68(MORE68, MORE68.replace('<button type="button" class="amb-circle" aria-label="More"', '<button class="amb-circle" aria-label="More"')), "a control and its menu stand together"],
  ["thread 68: a button to a menu that names none", T68('aria-controls="part-more"', 'aria-controls=""', 'id="part-more"', 'id=""'), "a control and its menu stand together"],
  ["thread 68: a button to a menu written hidden", T68('aria-label="More" aria-expanded', 'aria-label="More" hidden aria-expanded'), "written disabled or hidden"],
  ["thread 68: a button to a menu written disabled", T68('aria-label="More" aria-expanded', 'aria-label="More" disabled aria-expanded'), "written disabled or hidden"],
  ["thread 68: a menu shown while shut", T68('id="part-more" hidden', 'id="part-more"'), "a menu shown under a button that says it is shut"],
  ["thread 68: a menu hidden while open", T68('aria-label="More" aria-expanded="false"', 'aria-label="More" aria-expanded="true"'), "a menu hidden under a button that says it is open"],
  ["thread 68: a menu's id held twice", T68('<ol class="amb-thread"', '<p id="part-more">More</p>\n<ol class="amb-thread"'), "stands twice on the page"],
  ["thread 68: a menu's id held again in single quotes", T68('<ol class="amb-thread"', "<p id='part-more'>More</p>\n<ol class=\"amb-thread\""), "stands twice on the page"],
  ["thread 68: a line's acts id held again in single quotes", T68('<ol class="amb-thread"', "<p id='part-acts-1'>Acts</p>\n<ol class=\"amb-thread\""), "stands twice on the page"],
  ["thread 68: a menu with a role", T68('id="part-more" hidden', 'id="part-more" role="menu" hidden'), "a role on a menu"],
  ["thread 68: words loose in a menu", T68('id="part-more" hidden>', 'id="part-more" hidden>Do: '), "words loose in a menu"],
  ["thread 68: two menus open", T68('aria-label="More" aria-expanded="false"', 'aria-label="More" aria-expanded="true"', 'id="part-more" hidden', 'id="part-more"', 'aria-expanded="false" aria-controls="part-to"', 'aria-expanded="true" aria-controls="part-to"', 'id="part-to" hidden', 'id="part-to"'), "two menus written open"],
  ["thread 68: a menu loose in a head", T68('<div class="amb-thread__ends">', '<div class="amb-menu"><button type="button" class="amb-menu__item">Pin</button></div><div class="amb-thread__ends">'), "outside its part: a menu stands after the button"],
  ["thread 68: a row outside a menu", T68('<p class="amb-thread__sub">Owes MYR 1,250.00</p>', '<p class="amb-thread__sub">Owes MYR 1,250.00</p><button type="button" class="amb-menu__item">Pin</button>'), "outside its part: a menu's row"],
  ["thread 68: a danger row with no row class", T68(OPEN68, OPEN68.replace('class="amb-menu__item"', 'class="amb-circle amb-menu__item--danger"')), "outside its part: a menu's row"],
  ["thread 68: a menu of nine rows", T68(MORE68, MORE68.replace("</div></div>", ["close", "copy", "edit", "eye", "share", "star", "tag"].map((g) => `<button type="button" class="amb-menu__item"><svg class="amb-icon" aria-hidden="true"><use href="#amb-${g}"/></svg>${g}</button>`).join("") + "</div></div>")), "a menu of 9 rows: it holds one to 8"],
  ["thread 68: a glyph after a row's words", T68(OPEN68, OPEN68.replace(/(<svg[\s\S]*?<\/svg>)(Open the order)/, "$2$1")), "a glyph after a row's words"],
  ["thread 68: a glyph on one row and none on the other", T68(OPEN68, OPEN68.replace(/<svg[\s\S]*?<\/svg>/, "")), "a glyph on some rows and none on others"],
  ["thread 68: a row with two glyphs", T68(OPEN68, OPEN68.replace(/(<svg[\s\S]*?<\/svg>)/, "$1$1")), "holding two elements"],
  ["thread 68: a row holding a span", T68(OPEN68, OPEN68.replace("Open the order", "<span>Open the order</span>")), "an element that is no glyph"],
  ["thread 68: a row's glyph read aloud", T68(OPEN68, OPEN68.replace(' aria-hidden="true"', "")), "an element that is no glyph"],
  ["thread 68: a row's glyph with no class", T68(OPEN68, OPEN68.replace('<svg class="amb-icon" aria-hidden="true">', '<svg aria-hidden="true">')), "an element that is no glyph"],
  ["thread 68: a row's glyph with a second class", T68(OPEN68, OPEN68.replace('<svg class="amb-icon" aria-hidden="true">', '<svg class="amb-icon amb-stack" aria-hidden="true">')), "an element that is no glyph"],
  ["thread 68: a row's glyph holding two uses", T68(OPEN68, OPEN68.replace('<use href="#amb-doc"/>', '<use href="#amb-doc"/><use href="#amb-pin"/>')), "an element that is no glyph"],
  ["thread 68: a row's glyph drawn with no use", T68(OPEN68, OPEN68.replace('<use href="#amb-doc"/>', '<path d="M4 4h16"/>')), "an element that is no glyph"],
  ["thread 68: a danger row first", T68(PIN68, PIN68.replace('class="amb-menu__item"', 'class="amb-menu__item amb-menu__item--danger"')), "a row that takes something away before another row"],
  ["thread 68: a row of acts pressed", T68(PIN68, PIN68.replace('class="amb-menu__item"', 'class="amb-menu__item" aria-pressed="false"')), "some rows pressed and some not"],
  ["thread 68: every row of acts pressed", T68(MORE68, MORE68.replace(/class="amb-menu__item"/g, 'class="amb-menu__item" aria-pressed="false"')), "a menu of choices presses the one chosen"],
  ["thread 68: a line's acts pressed", T68(/(id="part-acts-1" hidden>[\s\S]*?<\/div>)/, (m) => m.replace(/class="amb-menu__item( amb-menu__item--danger)?"/g, (c) => c + ' aria-pressed="false"')), "rows pressed in a menu of acts"],
  ["thread 68: a row written disabled", T68(PIN68, PIN68.replace('class="amb-menu__item"', 'class="amb-menu__item" disabled')), "written hidden, disabled or with a role"],
  ["thread 68: a row with no type", T68(PIN68, PIN68.replace('type="button" ', "")), "in a menu: a menu holds a row an act"],
  ["thread 68: data-amb-to on a row of another menu", T68(PIN68, PIN68.replace('class="amb-menu__item"', 'class="amb-menu__item" data-amb-to="part-line-2"')), "data-amb-to on"],
  ["thread 68: choices with none pressed", T68('aria-pressed="true"', 'aria-pressed="false"'), "with none pressed"],
  ["thread 68: choices with two pressed", T68('aria-pressed="false"', 'aria-pressed="true"'), "with two pressed"],
  ["thread 68: choices that are acts", T68(TOMENU68, TOMENU68.replace(/ aria-pressed="(true|false)"/g, "")), "opens a menu of choices"],
  ["thread 68: a choice with no tick", T68(/(aria-pressed="false"[^>]*>ORD 0412)<svg[\s\S]*?<\/svg>/, "$1"), "a menu of choices presses the one chosen"],
  ["thread 68: a choice ticked twice", T68(/(aria-pressed="false"[^>]*>ORD 0412)(<svg[\s\S]*?<\/svg>)/, "$1$2$2"), "holding two elements"],
  ["thread 68: a choice whose tick is two", T68(/(aria-pressed="false"[^>]*>ORD 0412<svg class="amb-icon" aria-hidden="true"><use href="#amb-)check/, "$1checks"), "a menu of choices presses the one chosen"],
  ["thread 68: a choice with words after its tick", T68(/(aria-pressed="false"[^>]*>ORD 0412<svg[\s\S]*?<\/svg>)/, "$1, older"), "a menu of choices presses the one chosen"],
  ["thread 68: a choice pressed mixed", T68('aria-pressed="false"', 'aria-pressed="mixed"'), "a menu of choices presses the one chosen"],
  ["thread 68: a choice that takes something away", T68(/(<div class="amb-menu" id="part-to" hidden>[\s\S]*)class="amb-menu__item"( aria-pressed="false")/, '$1class="amb-menu__item amb-menu__item--danger"$2'), "a menu of choices presses the one chosen"],
  ["thread 68: a choice that is a link", T68(/<button type="button" class="amb-menu__item" aria-pressed="false"([^>]*>ORD 0412<svg[\s\S]*?<\/svg>)<\/button>/, '<a class="amb-menu__item" href="./orders/0412" aria-pressed="false"$1</a>'), "a menu of choices presses the one chosen"],
  ["thread 68: the answer line naming another choice", T68("<span>On ORD 0418</span>", "<span>On ORD 0412</span>"), 'the line says "On ORD 0412"'],
  ["thread 68: the answer line with a name", T68('class="amb-thread__to"', 'class="amb-thread__to" aria-label="Where answers go"'), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: the answer line with no chevron", T68(/(<span>On ORD 0418<\/span>)<svg[\s\S]*?<\/svg>/, "$1"), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: the answer line with another glyph", T68(/(<span>On ORD 0418<\/span><svg class="amb-icon" aria-hidden="true"><use href="#amb-)chevron/, "$1next"), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: the answer line's chevron first", T68(/(<span>On ORD 0418<\/span>)(<svg[\s\S]*?<\/svg>)/, "$2$1"), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: the answer line's words loose", T68("<span>On ORD 0418</span>", "On ORD 0418"), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: the answer line holding a third", T68(/(<span>On ORD 0418<\/span><svg[\s\S]*?<\/svg>)/, '$1<span class="amb-chip">2</span>'), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: the answer line's words in bold", T68("<span>On ORD 0418</span>", "<b>On ORD 0418</b>"), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: the answer line's words empty", T68("<span>On ORD 0418</span>", "<span></span>"), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: the answer line's words holding an element", T68("<span>On ORD 0418</span>", "<span>On <b>ORD 0418</b></span>"), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: words loose in the answer line", T68("<span>On ORD 0418</span>", "On: <span>On ORD 0418</span>"), "the line naming where the box answers is its words then the chevron"],
  ["thread 68: a head's end that is a section", T68(ENDS68, ENDS68.replace('<div class="amb-thread__ends">', '<section class="amb-thread__ends">').replace(/<\/div>$/, "</section>")), "ends with one to three circles"],
  ["thread 68: a head's end with a second class", T68('<div class="amb-thread__ends">', '<div class="amb-thread__ends amb-stack">'), "ends with one to three circles"],
  ["thread 68: words loose at a head's end", T68('<div class="amb-thread__ends">', '<div class="amb-thread__ends">Do: '), "ends with one to three circles"],
  ["thread 68: a pill and its menu at a head's end", T68(MORE68, MORE68.replace(/<button type="button" class="amb-circle" aria-label="More"( aria-expanded="false" aria-controls="part-more")>[\s\S]*?<\/button>/, '<button type="button" class="amb-pill amb-pill--sm"$1>More</button>')), "ends with one to three circles"],
  ["thread 68: a circle with no type at a head's end", T68(NOREPLY68, NOREPLY68.replace('<button type="button" class="amb-circle"', '<button class="amb-circle"')), "ends with one to three circles"],
  ["thread 68: a button that is no circle at a head's end", T68(NOREPLY68, NOREPLY68.replace('<button type="button" class="amb-circle"', '<button type="button"')), "ends with one to three circles"],
  ["thread 68: a circle with no name at a head's end", T68(NOREPLY68, NOREPLY68.replace(' aria-label="No reply needed"', "")), "ends with one to three circles"],
  ["thread 68: a circle of two glyphs at a head's end", T68(NOREPLY68, NOREPLY68.replace(/(<svg[\s\S]*?<\/svg>)/, "$1$1")), "ends with one to three circles"],
  ["thread 68: a circle whose glyph draws nothing at a head's end", T68(NOREPLY68, NOREPLY68.replace('<use href="#amb-check"/>', '<path d="M4 4h16"/>')), "ends with one to three circles"],
  ["thread 68: a circle with words loose at a head's end", T68(NOREPLY68, NOREPLY68.replace("</svg></button>", "</svg>Done</button>")), "ends with one to three circles"],
  ["thread 68: a head with more after its end", T68(ENDS68, ENDS68 + '<p class="amb-thread__sub">Since 14 Nov</p>'), "a thread's head stands straight before its thread"],
  ["thread 68: a way back with no type", T68(BACK68, BACK68.replace('<button type="button" class="amb-circle"', '<button class="amb-circle"')), "a way back in a thread's head"],
  ["thread 68: a way back that is a link to nowhere", T68(BACK68, BACK68.replace('<button type="button" class="amb-circle"', '<a class="amb-circle"').replace("</button>", "</a>")), "a way back in a thread's head"],
  ["thread 68: a way back that is a link, as it stands", T68(BACK68, BACK68.replace('<button type="button" class="amb-circle"', '<a href="./messages" class="amb-circle"').replace("</button>", "</a>")), null],
  ["thread 68: a way back with words loose", T68(BACK68, BACK68.replace("</svg></button>", "</svg>Back</button>")), "a way back in a thread's head"],
  ["thread 68: a title with no class", T68('<h3 class="amb-thread__title">Harbour Mart</h3>', "<h3>Harbour Mart</h3>"), "a thread's head stands straight before its thread"],
  ["thread 68: a title holding an element", T68('<h3 class="amb-thread__title">Harbour Mart</h3>', '<h3 class="amb-thread__title">Harbour <b>Mart</b></h3>'), "a thread's head stands straight before its thread"],
  ["thread 68: the way down as a link of type button", T68('<button type="button" class="amb-circle amb-thread__jump"', '<a type="button" href="#part-line-3" class="amb-circle amb-thread__jump"', /(class="amb-thread__jump-n" aria-hidden="true">2<\/span>)<\/button>/, "$1</a>"), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down holding a third", T68('aria-hidden="true">2</span></button>', 'aria-hidden="true">2</span><span class="amb-vh">new</span></button>'), "the way down to the newest line stands first in the box"],
  ["thread 68: words loose in the way down", T68('</svg><span class="amb-thread__jump-n"', '</svg>Down<span class="amb-thread__jump-n"'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down with no type", T68('<button type="button" class="amb-circle amb-thread__jump"', '<button class="amb-circle amb-thread__jump"'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down that is no circle", T68('<button type="button" class="amb-circle amb-thread__jump"', '<button type="button" class="amb-thread__jump"'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down's count in bold", T68('<span class="amb-thread__jump-n" aria-hidden="true">2</span>', '<b class="amb-thread__jump-n" aria-hidden="true">2</b>'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down's count with no class", T68('<span class="amb-thread__jump-n" aria-hidden="true">2</span>', '<span aria-hidden="true">2</span>'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down's count under another class", T68('<span class="amb-thread__jump-n" aria-hidden="true">2</span>', '<span class="amb-chip" aria-hidden="true">2</span>'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down's count with a second class", T68('<span class="amb-thread__jump-n" aria-hidden="true">2</span>', '<span class="amb-thread__jump-n amb-chip" aria-hidden="true">2</span>'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down's count holding an element", T68('<span class="amb-thread__jump-n" aria-hidden="true">2</span>', '<span class="amb-thread__jump-n" aria-hidden="true"><b>2</b></span>'), "the way down to the newest line stands first in the box"],
  ["thread 68: a head after its thread", T68(HEAD68 + "\n", "", "</ol>", "</ol>\n" + HEAD68), "a thread's head stands straight before its thread"],
  ["thread 68: a head that is a div", T68('<header class="amb-thread__head">', '<div class="amb-thread__head">', "</div></header>", "</div></div>"), "a thread's head stands straight before its thread"],
  ["thread 68: words loose in a head", T68('<header class="amb-thread__head">', '<header class="amb-thread__head">Chat: '), "a thread's head stands straight before its thread"],
  ["thread 68: a head ending before who", T68(ENDS68, "", BACK68, BACK68 + ENDS68), "a thread's head stands straight before its thread"],
  ["thread 68: a head with a second class", T68('<header class="amb-thread__head">', '<header class="amb-thread__head amb-stack">'), "a thread's head stands straight before its thread"],
  ["thread 68: a way back that closes", T68(BACK68, BACK68.replace("#amb-back", "#amb-close")), "a way back in a thread's head"],
  ["thread 68: a way back with no name", T68(BACK68, BACK68.replace(' aria-label="Back to messages"', "")), "a way back in a thread's head"],
  ["thread 68: a title that is a span", T68('<h3 class="amb-thread__title">Harbour Mart</h3>', '<span class="amb-thread__title">Harbour Mart</span>'), "a thread's head stands straight before its thread"],
  ["thread 68: a title with no words", T68('<h3 class="amb-thread__title">Harbour Mart</h3>', '<h3 class="amb-thread__title"></h3>'), "a thread's head stands straight before its thread"],
  ["thread 68: a line under the title that is a span", T68(SUB68, SUB68.replace("<p ", "<span ").replace("</p>", "</span>")), "a thread's head stands straight before its thread"],
  ["thread 68: two lines under the title", T68(SUB68, SUB68 + SUB68), "a thread's head stands straight before its thread"],
  ["thread 68: the answer line before the title", T68(TO68, "", '<div class="amb-thread__who">', '<div class="amb-thread__who">' + TO68), "a thread's head stands straight before its thread"],
  ["thread 68: a menu in who that is not the answer line", T68(TO68, MORE68), "a thread's head stands straight before its thread", "is its words then the chevron"],
  ["thread 68: who whose third is a paragraph", T68(TO68, "<p>On ORD 0418</p>"), "a thread's head stands straight before its thread", "is its words then the chevron"],
  ["thread 68: who holding a fourth element", T68(TO68, TO68 + '<p class="amb-thread__sub">Since 14 Nov</p>'), "a thread's head stands straight before its thread"],
  ["thread 68: words loose in who", T68('<div class="amb-thread__who">', '<div class="amb-thread__who">With: '), "a thread's head stands straight before its thread"],
  ["thread 68: who that is a section", T68('<div class="amb-thread__who">', '<section class="amb-thread__who">', TO68 + "</div>", TO68 + "</section>"), "a thread's head stands straight before its thread"],
  ["thread 68: who with another class", T68('<div class="amb-thread__who">', '<div class="amb-stack">'), "a thread's head stands straight before its thread"],
  ["thread 68: an empty line under the title", T68(SUB68, '<p class="amb-thread__sub"></p>'), "a thread's head stands straight before its thread"],
  ["thread 68: a line under the title holding an element", T68(SUB68, '<p class="amb-thread__sub">Owes <b>MYR 1,250.00</b></p>'), "a thread's head stands straight before its thread"],
  ["thread 68: four circles at a head's end", T68(NOREPLY68, NOREPLY68.repeat(3).replace(/No reply needed/g, (m, i) => m + i)), "ends with one to three circles"],
  ["thread 68: a circle with words at a head's end", T68(NOREPLY68, NOREPLY68.replace(' aria-label="No reply needed"', "").replace("</svg></button>", "</svg>Done</button>")), "ends with one to three circles"],
  ["thread 68: a pill at a head's end", T68(NOREPLY68, '<button type="button" class="amb-pill amb-pill--sm">Done</button>'), "ends with one to three circles"],
  ["thread 68: a head's end with nothing in it", T68(ENDS68, '<div class="amb-thread__ends"></div>'), "ends with one to three circles"],
  ["thread 68: who outside a head", T68('<ol class="amb-thread"', '<div class="amb-thread__who"><p class="amb-thread__title">Harbour Mart</p></div>\n<ol class="amb-thread"'), "outside its part: who stands only"],
  ["thread 68: a head's end outside a head", T68('<ol class="amb-thread"', '<div class="amb-thread__ends"></div>\n<ol class="amb-thread"'), "outside its part: a thread's circles"],
  ["thread 68: the answer line outside a head", T68('<ol class="amb-thread"', '<div class="amb-menu-at"><button type="button" class="amb-thread__to" aria-expanded="false" aria-controls="x-to"><span>On ORD 0418</span><svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg></button><div class="amb-menu" id="x-to" hidden><button type="button" class="amb-menu__item" aria-pressed="true">ORD 0418<svg class="amb-icon" aria-hidden="true"><use href="#amb-check"/></svg></button></div></div>\n<ol class="amb-thread"'), "the line naming where the box answers stands only"],
  ["thread 68: the way down after the reply line", T68(JUMP68, "", '<p class="amb-compose__ref">', JUMP68 + '<p class="amb-compose__ref">', /(<form class="amb-compose">)(<button type="button" class="amb-circle amb-thread__jump"[\s\S]*?<\/button>)(<p class="amb-compose__ref">[\s\S]*?<\/p>)/, "$1$3$2"), "the way down to the newest line stands first in the box"],
  ["thread 68: two ways down", T68(JUMP68, JUMP68 + JUMP68), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down with no newest in its name", T68('aria-label="Newest, 2 new lines"', 'aria-label="Down, 2 new lines"'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down as a chevron", T68(JUMP68, JUMP68.replace("#amb-down", "#amb-chevron")), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down's count read aloud", T68('<span class="amb-thread__jump-n" aria-hidden="true">', '<span class="amb-thread__jump-n">'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down's count in words", T68('aria-hidden="true">2</span>', 'aria-hidden="true">two</span>'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down's count of three digits", T68('aria-hidden="true">2</span>', 'aria-hidden="true">120</span>', 'aria-label="Newest, 2 new lines"', 'aria-label="Newest, 120 new lines"'), "the way down to the newest line stands first in the box"],
  ["thread 68: the way down saying another count", T68('aria-label="Newest, 2 new lines"', 'aria-label="Newest, 5 new lines"'), "does not say it"],
  ["thread 68: the way down saying a count that holds its own", T68('aria-label="Newest, 2 new lines"', 'aria-label="Newest, 12 new lines"'), "does not say it"],
  ["thread 68: the way down as a link", T68('<button type="button" class="amb-circle amb-thread__jump"', '<a href="#part-line-3" class="amb-circle amb-thread__jump"', /(class="amb-thread__jump-n" aria-hidden="true">2<\/span>)<\/button>/, "$1</a>"), "the way down to the newest line stands first in the box"],
  ["thread 68: a box with the way down and no Send", T68(/<button type="button" class="amb-circle amb-circle--lg" aria-label="Send">[\s\S]*?<\/button><\/form>/, "</form>"), "a box to write in is"],
  ["thread 68: the way down outside a box", T68(JUMP68, "", '<ol class="amb-thread"', JUMP68 + '\n<ol class="amb-thread"'), "outside its part: the way down"],
  ["thread 68: a count outside the way down", T68('<p class="amb-thread__sub">Owes MYR 1,250.00</p>', '<p class="amb-thread__sub">Owes MYR 1,250.00 <span class="amb-thread__jump-n" aria-hidden="true">2</span></p>'), "outside its part: the count of new lines"],
  ["a code as a number", work.replace('amb-input--code" id="otp-sheet" type="text"', 'amb-input--code" id="otp-sheet" type="number"'), "drops a code's first zero"],
  ["a code with a maxlength", work.replace('amb-input--code" id="otp-sheet" type="text"', 'amb-input--code" id="otp-sheet" type="text" maxlength="6"'), "cut short"],
  ["a stepper with no max", work.replace(' max="140"', ""), "a min, a max"],
  ["a stepper's control called Minus", work.replace('aria-label="Ten bags fewer"', 'aria-label="Minus"'), "never Minus"],
  /* 0.7.42: a row of fields with one action (G21) */
  ["a row of fields with two steppers, a figure field and a Reset as it stands", r21(ROW21), null],
  ["a row of two fields and no action as it stands", ROWOF(F21, RUN21), null],
  ["a row of four fields and a Reset as it stands", ROWOF(F21, F21B, RUN21, SEL21, ACT21), null],
  ["a row with a select in a wrapping label as it stands", ROWOF(F21, SEL21, ACT21), null],
  ["a row with no group role", RW(' role="group"', ""), "a row of fields with no group"],
  ["a row with the wrong role", RW('role="group"', 'role="region"'), "a row of fields with no group"],
  ["a row with no aria-label", RW(' aria-label="Plan the month"', ""), "a row of fields with no group"],
  ["a row with an empty aria-label", RW('aria-label="Plan the month"', 'aria-label=""'), "a row of fields with no group"],
  ["a row that is not a div", r21(ROW21.replace('<div class="amb-fields"', '<section class="amb-fields"').replace(/<\/div>$/, "</section>")), "a row of fields with no group"],
  ["a row of one field", ROWOF(RUN21, ACT21), "a row of 1 field:"],
  ["a row of five fields", ROWOF(F21, F21B, F21C, RUN21, SEL21, ACT21), "a row of 5 fields"],
  ["a row with a field with no label", RW('<label class="amb-field__label" for="plan-run">Running costs, MYR a month</label>', ""), "with no label"],
  ["a row with a field whose label is empty", RW(">Running costs, MYR a month</label>", "></label>"), "with no label"],
  ["a row with a label that is a span in a div field", RW('<label class="amb-field__label" for="plan-run">Running costs, MYR a month</label>', '<span class="amb-field__label">Running costs, MYR a month</span>'), "not tied to its control"],
  ["a row with a label that names no control", RW('for="plan-run"', 'for="plan-else"'), "not tied to its control"],
  ["a row with a label with no for, over an input with no id", r21(ROW21.replace('<label class="amb-field__label" for="plan-run">', '<label class="amb-field__label">').replace(' id="plan-run"', "")), "not tied to its control"],
  ["a row with a label with no for, over an input with an id", RW('<label class="amb-field__label" for="plan-run">', '<label class="amb-field__label">'), "not tied to its control"],
  ["a row with a stepper's label that names no control", RW('for="plan-cost"', 'for="plan-else"'), "not tied to its control"],
  ["a row with a field with no control", RW(INPUT21, ""), "holding 0 controls"],
  ["a row with a field with two controls", RW(INPUT21, INPUT21 + '<input class="amb-input" id="plan-two" type="number" aria-label="Two">'), "holding 2 controls"],
  ["a row with a hint under a field", RW(RUN21, RUN21.replace("</div>", '<span class="amb-field__hint">Rent and wages.</span></div>')), "a hint or an error in a field of a row"],
  ["a row with an error under a field", RW(RUN21, RUN21.replace("</div>", '<span class="amb-field__error">Not a figure.</span></div>')), "a hint or an error in a field of a row"],
  /* 0.7.42, the review's L4: an error state in a row's field is told by colour alone */
  ["a row with a field in its error state", RW('<div class="amb-field"><label class="amb-field__label" for="plan-run">', '<div class="amb-field is-error"><label class="amb-field__label" for="plan-run">'), "a field of a row in its error state"],
  ["a row with a slider in it", RW(RUN21, SLIDE + "\n"), "a slider in a row of fields"],
  ["a row with a heading in it", RW(F21, '<h3 class="amb-section">The plan</h3>\n' + F21), "a heading in a row of fields"],
  ["a row with a heading inside a field", RW(RUN21, RUN21.replace("<label", "<h4>Costs</h4><label")), "a heading in a row of fields"],
  ["a row with a part of another kind in it", RW(ACT21, '<p class="amb-field__hint">Reset puts the plan back.</p>\n' + ACT21), "something other than a field or the one action"],
  ["a row of fields with words loose in it", RW(ACT21, "or " + ACT21), "something other than a field or the one action"],
  ["a row with an action first", ROWOF(ACT21, F21, RUN21), "an action before a field"],
  ["a row with an action between its fields", ROWOF(F21, ACT21, RUN21), "an action before a field"],
  ["a row with two actions", RW(ACT21, ACT21 + ACT21.replace("Reset", "Clear")), "two actions in a row of fields"],
  ["a row with a filled action", RW("amb-pill amb-pill--sm amb-pill--quiet amb-fields__act", "amb-pill amb-pill--sm amb-fields__act"), "not a small quiet pill"],
  ["a row with a large action", RW("amb-pill amb-pill--sm amb-pill--quiet amb-fields__act", "amb-pill amb-pill--quiet amb-fields__act"), "not a small quiet pill"],
  ["a row with an accent action", RW("amb-pill--quiet amb-fields__act", "amb-pill--quiet amb-pill--accent amb-fields__act"), "not a small quiet pill"],
  ["a row with a danger action", RW("amb-pill--quiet amb-fields__act", "amb-pill--quiet amb-pill--danger amb-fields__act"), "not a small quiet pill"],
  ["a row with a block action", RW("amb-pill--quiet amb-fields__act", "amb-pill--quiet amb-pill--block amb-fields__act"), "not a small quiet pill"],
  ["a row with an action that is a link", RW(/<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act"[^>]*>Reset<\/button>/.exec(ROW21)[0], '<a class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act" href="#plan">Reset</a>'), "not the row's own button"],
  ["a row with an action that is an input button", RW(/<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act"[^>]*>Reset<\/button>/.exec(ROW21)[0], '<input type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act" value="Reset">'), "not the row's own button"],
  ["a row with an action that is a button of no type", RW('<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act"', '<button class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act"'), "not the row's own button"],
  ["a row with an action that is a bare button", RW('class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act"', 'class="amb-fields__act"'), "not the row's own button"],
  ["a row with a pill that lacks the row's action class", RW(" amb-fields__act", ""), "not the row's own button"],
  ["the row's action class on a pill outside a row", r21(ACT21), "amb-fields__act outside a row of fields"],
  /* 0.7.42, the review's M1: the Reset stands from the first draw, aria-disabled while nothing differs */
  ["a row whose Reset is live once a figure differs as it stands", RW('amb-fields__act" aria-disabled="true"', 'amb-fields__act" aria-disabled="false"'), null],
  ["a row whose Reset has no aria-disabled", RW('amb-fields__act" aria-disabled="true"', 'amb-fields__act"'), "a row's Reset with no aria-disabled"],
  ["a row whose Reset has aria-disabled of another word", RW('amb-fields__act" aria-disabled="true"', 'amb-fields__act" aria-disabled="yes"'), `a row's Reset with aria-disabled="yes"`],
  ["a row whose Reset is hidden until a change", RW('amb-fields__act" aria-disabled="true"', 'amb-fields__act" aria-disabled="true" hidden'), "a hidden Reset in a row of fields"],
  ["a row whose Reset is hidden by an attribute in single quotes", RW('amb-fields__act" aria-disabled="true"', "amb-fields__act\" aria-disabled=\"true\" hidden=''"), "a hidden Reset in a row of fields"],
  ["a row whose Reset is disabled as well as dimmed", RW('amb-fields__act" aria-disabled="true"', 'amb-fields__act" aria-disabled="true" disabled'), "a disabled Reset in a row of fields"],
  ["a row whose Reset is disabled and not dimmed", RW('amb-fields__act" aria-disabled="true"', 'amb-fields__act" disabled'), "a disabled Reset in a row of fields"],
  ["a row whose Reset names its state in its label as it stands", RW('amb-fields__act" aria-disabled="true"', 'amb-fields__act" aria-disabled="true" aria-label="Reset, not hidden or disabled"'), null],
  ["a row whose Reset names its state in a label in single quotes as it stands", RW('amb-fields__act" aria-disabled="true"', "amb-fields__act\" aria-disabled=\"true\" aria-label='Reset, not hidden or disabled'"), null],
  ["the row's action class on a pill in a field", r21('<div class="amb-field"><label class="amb-field__label" for="plan-solo">Solo</label><input class="amb-input" id="plan-solo" type="number">' + ACT21 + "</div>"), "amb-fields__act outside a row of fields"],
  /* 0.7.43: a stepper that says its figure with its unit (G20), taken apart one way at a time */
  ["a stepper that says its figure with its unit, alone, as it stands", r21(F21), null],
  ["a stepper that says its figure in a word, a space after the figure, as it stands", W20("bags", "+10 bags"), null],
  ["a stepper whose unit is a currency code", W20("MYR", "+10 MYR"), "a currency code: money keeps its code in the label"],
  ["a stepper that says a figure in the thousands with its comma, as it stands", u20('data-amb-unit="%"', 'data-amb-unit="bags"', 'max="50"', 'max="5000"', 'value="10"', 'value="1250"', ">+10%<", ">+1,250 bags<", 'aria-valuetext="+10%"', 'aria-valuetext="+1,250 bags"'), null],
  ["a stepper whose figure in the thousands is written without its comma", u20('data-amb-unit="%"', 'data-amb-unit="bags"', 'max="50"', 'max="5000"', 'value="10"', 'value="1250"', ">+10%<", ">+1250 bags<", 'aria-valuetext="+10%"', 'aria-valuetext="+1250 bags"'), 'is written "+1,250 bags"'],
  ["a stepper that says nought with no sign as it stands", u20(">+10%<", ">0%<", 'value="10"', 'value="0"', 'aria-valuetext="+10%"', 'aria-valuetext="0%"'), null],
  ["a stepper whose least is nought says its figure with no sign as it stands", u20('min="-50"', 'min="0"', ">+10%<", ">10%<", 'aria-valuetext="+10%"', 'aria-valuetext="10%"'), null],
  ["a stepper with a unit and no output in its head", u20(OUT20, ""), "no output in its head"],
  ["a stepper with a unit whose label stands above it and no head", s20(LAB20 + "\n"), "no output in its head"],
  ["a row whose first stepper has a unit and no output", RW(OUT20, ""), "no output in its head"],
  ["the order's stepper with a unit and no head", work.replace('value="120">', 'value="120" data-amb-unit="bags">'), "no output in its head"],
  ["a head that holds an output and no label", s20('<div class="amb-stepper__head">' + OUT20 + "</div>\n"), "holds its label and then its output"],
  ["a head that holds a hint as well", u20(OUT20 + "</div>", OUT20 + '<span class="amb-field__hint">In tens.</span></div>'), "holds its label and then its output"],
  ["a head that holds its output before its label", u20(LAB20 + OUT20, OUT20 + LAB20), "holds its label and then its output"],
  ["a head whose label is a span", u20(LAB20, LAB20.replace("<label", "<span").replace("</label>", "</span>")), "holds its label and then its output"],
  ["a head whose label has lost its class", u20(LAB20, LAB20.replace(' class="amb-field__label"', "")), "holds its label and then its output"],
  ["a head whose label is empty", u20(LAB20, LAB20.replace(">Demand<", "><")), "holds its label and then its output"],
  ["a head that is a span", s20(HEAD20.replace('<div class="amb-stepper__head">', '<span class="amb-stepper__head">').replace("</div>", "</span>")), "holds its label and then its output"],
  ["a head under a label of the field's own", u20(HEAD20, '<label class="amb-field__label" for="plan-demand">Demand</label>\n' + HEAD20), "does not stand first"],
  ["a head under the stepper", r21(F21.replace(HEAD20, "").replace(/<\/div>\n$/, HEAD20.trim() + "</div>\n")), "does not stand first"],
  ["a head whose label names no field", u20(LAB20, LAB20.replace('for="plan-demand"', 'for="plan-else"')), "not tied to its field"],
  ["a head whose label has no for", u20(LAB20, LAB20.replace(' for="plan-demand"', "")), "not tied to its field"],
  ["an output that is a span", u20(OUT20, OUT20.replace("<output", "<span").replace("</output>", "</span>")), "is an <output>"],
  ["an output whose for names no field", u20(OUT20, OUT20.replace('for="plan-demand"', 'for="plan-else"')), "an output whose for is"],
  ["an output with no for", u20(OUT20, OUT20.replace(' for="plan-demand"', "")), "an output whose for is"],
  ["an output that says another figure", u20(">+10%<", ">+20%<"), "a stepper's output reads"],
  ["an output with no sign where one is due", u20(">+10%<", ">10%<"), "a stepper's output reads"],
  ["an output with a sign where the least is nought", u20('min="-50"', 'min="0"'), "a stepper's output reads"],
  ["an output with a hyphen for the minus", RW("for=\"plan-cost\">" + MINUS + "5%<", 'for="plan-cost">-5%<'), "a stepper's output reads"],
  ["an output with no space before a word", W20("bags", "+10bags"), "a stepper's output reads"],
  ["a figure with no aria-valuetext", u20(' aria-valuetext="+10%"', ""), "says its figure to a screen reader"],
  ["a figure whose aria-valuetext is another word", u20('aria-valuetext="+10%"', 'aria-valuetext="10"'), "says its figure to a screen reader"],
  ["a unit of two words", W20("per cent", "+10 per cent"), "a stepper's unit reads"],
  ["a unit that is a symbol", W20("&euro;", "+10&euro;"), "a stepper's unit reads"],
  ["a unit with a digit in it", W20("m2", "+10 m2"), "a stepper's unit reads"],
  ["a unit that is nothing", W20("", "+10"), "a stepper's unit reads"],
  ["a head over a field with no unit", u20(' data-amb-unit="%"', ""), "has no data-amb-unit"],
  ["a stepper's output in a slider's head", r21(SLIDE.replace("amb-slider__value", "amb-stepper__value")), "outside a stepper's head"],
  ["a second output beside the stepper's row", r21(F21.replace(/<\/div>\n$/, OUT20 + "</div>\n")), "outside a stepper's head"],
  ["a stepper's head on its own", r21(HEAD20), "amb-stepper__head outside a stepper's field"],
  ["a stepper's head in a field with no stepper", r21('<div class="amb-field">' + HEAD20 + '<input class="amb-input" id="plan-demand" type="number"></div>'), "amb-stepper__head outside a stepper's field"],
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
  /* 0.7.41 (G18): hero, head, lead, then the split */
  ["a head and its lead over the panes", headed(PHEAD + PLEAD), null],
  ["a head alone over the panes", headed(PHEAD), null],
  ["a lead alone over the panes", headed(PLEAD), null],
  ["a head, its lead and the filters over the panes", headed(PHEAD + PLEAD + FILTERS18), null],
  ["a head, its lead and a notice over the panes", headed(PHEAD + PLEAD + NOTICE18), null],
  ["a head and its lead in the place shown, over its panes", PLACED.replace(PANES5, PHEAD + PLEAD + "\n" + PANES5), null],
  ["a head and its lead in the place of panes three deep", NESTED.replace(PANES5, PHEAD + PLEAD + "\n" + PANES5), null],
  ["a head and its lead before a place's child places", NESTED.replace(H8("Payments"), PHEAD + PLEAD + H8("Payments")), null],
  ["a lead before the head", headed(PLEAD + PHEAD), "a lead before the head"],
  ["a lead inside the head", headed(PHEAD.replace(/<\/div>$/, PLEAD + "</div>")), "a lead inside the head"],
  ["a lead inside the hero", work.replace(HERO18, HERO18.replace("</header>", PLEAD + "</header>")), "a lead inside the hero"],
  /* 0.7.53: a link on the mesh is refused, an amb-ref or a bare link; a pill that is a link stands */
  ["a reference on the mesh", work.replace(HERO18, HERO18.replace("</header>", '<button type="button" class="amb-ref">PO-1042</button></header>')), "a link on the mesh"],
  ["a link on the mesh", work.replace(HERO18, HERO18.replace('</p><p class="amb-hero__time">', ' <a href="#terms">Read the terms</a></p><p class="amb-hero__time">')), "a link on the mesh"],
  ["a pill that is a link, on the mesh", work.replace(HERO18, HERO18.replace("</header>", '<a class="amb-pill" href="#terms">Read the terms</a></header>')), null],
  ["two heads over the panes", headed(PHEAD + PHEAD + PLEAD), "two place heads"],
  ["two leads over the panes", headed(PHEAD + PLEAD + PLEAD), "two leads"],
  ["a head after the filters", headed(FILTERS18 + PHEAD + PLEAD), "a head after filters"],
  ["a lead after the filters", headed(PHEAD + FILTERS18 + PLEAD), "a lead after filters"],
  ["a head after a blurb", headed('<p class="amb-blurb">Six things wait.</p>' + PHEAD), "a head after filters"],
  ["a head with no hero before it", work.replace(HERO18, "").replace(PANES, PHEAD + PLEAD + "\n" + PANES), "a head with no hero before it"],
  ["a head with no hero above a place", PLACED.replace(HERO18, "").replace(PANES5, PHEAD + PLEAD + "\n" + PANES5), "a head with no hero before it"],
  ["a head and its lead under the panes", work.replace("</div>\n</div>\n</main>", "</div>\n</div>\n" + PHEAD + PLEAD + "\n</main>"), "after the hero and last"],
  ["a head and a lead in the screen of places, outside a place", PLACED.replace(HIDDEN, PHEAD + PLEAD + HIDDEN), "only places"],
  ["a head whose status end holds loose words", headed(PHEAD.replace("</div></div>", '<div class="amb-status__end">Waiting</div></div></div>') + PLEAD), "words loose in a status end"],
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
  ["three letters in a 44px mark thumb", salt(LG, LG.replace("amb-thumb--lg", "amb-thumb--md").replace('amb-thumb__letter"', 'amb-thumb__letter amb-thumb__letter--3" textLength="13.5" lengthAdjust="spacingAndGlyphs"').replace(">G<", ">POP<")), "three letters in a 44px mark thumb"],
  ["three letters in a mark not held to the shape", salt(LG, LG.replace('amb-thumb__letter"', 'amb-thumb__letter amb-thumb__letter--3"').replace(">G<", ">POP<")), "held to the shape whatever the face"],
  ["a letter in a 36px mark thumb", salt(LG, LG.replace("amb-thumb--lg", "amb-thumb--sm")), "a letter in a 36px mark thumb"],
  ["a mark's letter too long", salt(LG, LG.replace(">G<", ">OLIV<")), "one to three letters"],
  ["a word under a mark's shape", salt(LG, LG.replace("</svg>", '</svg><span class="amb-thumb__word">OIL</span>')), "holds its shape and nothing else"],
  ["a mark's letter off the grid", salt(LG, LG.replace('x="12"', 'x="10"')), "stands on the shape's 24 grid"],
  ["a capsule's letter moved half a unit across it, away from the straight side the letter's top meets", salt(LG, LG.replace('x="12"', 'x="12.5"')), null],
  ["a mark's letter more than 1 off the middle", salt(LG, LG.replace('x="12"', 'x="14"')), "by no more than 1"],
  ["a mark's letter with a fill", salt(LG, LG.replace('<text class', '<text fill="red" class')), "drawn by its class"],
  /* 0.7.59: an element thumb; since 0.7.63 its family's mark with a word and a figure */
  ["an element thumb at 72px", el59(E1.replace('amb-kind-2"', 'amb-kind-2 amb-thumb--lg"')), null],
  ["an element thumb with no figure", el59(E1.replace(/<span class="amb-thumb__foot">[^<]*<\/span>/, "")), null],
  ["an element thumb at 44px", el59(E1.replace('amb-kind-2"', 'amb-kind-2 amb-thumb--md"')), "an element thumb under 56px"],
  ["an element thumb at 36px", el59(E1.replace('amb-kind-2"', 'amb-kind-2 amb-thumb--sm"')), "an element thumb under 56px"],
  ["an element thumb with no ring", el59(E1.replace("amb-thumb--ring ", "")), "an element thumb is a ringed thumb"],
  ["an element thumb a reader hears", el59(E1.replace(' aria-hidden="true"', "")), "an element thumb is a ringed thumb"],
  ["an element thumb that is also a mark", el59(E1.replace("amb-thumb--element", "amb-thumb--element amb-thumb--mark")), "not with amb-thumb--mark, nor a round or a bare thumb"],
  ["an element thumb with no kind", el59(E1.replace(" amb-kind-2", "")), "carries its family's kind"],
  ["an element's shape before its word", el59(E1.replace(/(<span class="amb-thumb__corner">[^<]*<\/span>)(<svg[\s\S]*?<\/svg>)/, "$2$1")), "holds its word, its family's shape and its figure"],
  ["an element's figure before its word", el59(E1.replace(/(<span class="amb-thumb__corner">)Bulk(<\/span>)([\s\S]*)(<span class="amb-thumb__foot">)25(<\/span>)/, '<span class="amb-thumb__foot">25</span>$3<span class="amb-thumb__corner">Bulk</span>')), "holds its word, its family's shape and its figure"],
  ["an element's word in a b", el59(E1.replace('<span class="amb-thumb__corner">Bulk</span>', '<b class="amb-thumb__corner">Bulk</b>')), "holds its word, its family's shape and its figure"],
  ["an element's figure holding an element", el59(E1.replace('<span class="amb-thumb__foot">25</span>', '<span class="amb-thumb__foot"><b>25</b></span>')), "holds its word, its family's shape and its figure"],
  ["an element with a fourth line", el59(E1.replace(/<\/span><\/span>$/, '</span><span class="amb-thumb__foot">9</span></span>')), "holds its word, its family's shape and its figure"],
  ["an element with words loose in it", el59(E1.replace("<svg ", "kg<svg ")), "holds its word, its family's shape and its figure"],
  ["an element with its word alone", el59(E1.replace(/<svg[\s\S]*<\/span><\/span>$/, "</span>")), "holds its word, its family's shape and its figure"],
  ["an element's letter drawn as 0.7.59's symbol", el59(E1.replace(/<svg[\s\S]*?<\/svg>/, '<span class="amb-thumb__symbol">G</span>')), "amb-thumb__symbol is retired"],
  ["an element whose shape is no svg", el59(E1.replace(/<svg[\s\S]*?<\/svg>/, '<span class="amb-thumb__shape">G</span>')), "an element's shape is its family's mark"],
  ["an element whose shape draws nothing", el59(E1.replace(/<path [^>]*\/>/, "")), "an element's shape is its family's mark"],
  ["an element whose shape has no letter", el59(E1.replace(/<text[\s\S]*?<\/text>/, "")), "holds its family's letter"],
  ["an element's letter of three", el59(E1.replace(/(<text[^>]*>)G</, "$1GRN<")), "one or two letters"],
  ["an element's letter off the shape's middle", el59(E1.replace('x="12.5"', 'x="14"')), "a mark's letter stands on the shape's 24 grid"],
  ["an element's letter given a fill", el59(E1.replace('class="amb-thumb__letter"', 'class="amb-thumb__letter" fill="red"')), "a mark's letter is drawn by its class"],
  ["an element's shape given a hue", el59(E1.replace('class="amb-thumb__shape"', 'class="amb-thumb__shape amb-thumb__shape--kind"')), "a mark's shape is drawn in the ink"],
  ["an element's word of six letters", el59(E1.replace(">Bulk<", ">Bulked<")), "one word of five letters"],
  ["an element's word of two words", el59(E1.replace(">Bulk<", ">Very fine<")), "one word of five letters"],
  ["an element's word as wide as its corner holds", el59(E1.replace(">Bulk<", ">White<")), null],
  ["an element's word too wide for its corner", el59(E1.replace(">Bulk<", ">Sweet<")), "too wide for its corner"],
  ["an element's word of wide letters", el59(E1.replace(">Bulk<", ">MMMM<")), "too wide for its corner"],
  ["an element's figure that is no number", el59(E1.replace('foot">25<', 'foot">XL<')), "a number of four characters"],
  ["an element's figure too long", el59(E1.replace('foot">25<', 'foot">12500<')), "a number of four characters"],
  ["an element's word with a style", el59(E1.replace('<span class="amb-thumb__corner">', '<span class="amb-thumb__corner" style="color:red">')), "drawn by their classes alone"],
  ["an element's word with a tone", el59(E1.replace('<span class="amb-thumb__corner">', '<span class="amb-thumb__corner amb-warn">')), "drawn by their classes alone"],
  ["an element's figure with a tone", el59(E1.replace('<span class="amb-thumb__foot">', '<span class="amb-thumb__foot amb-warn">')), "drawn by their classes alone"],
  ["an element's word outside an element thumb", salt('<span class="amb-row__sub">In the store</span>', '<span class="amb-row__sub"><span class="amb-thumb__corner">Bulk</span></span>'), "stand only in an element thumb"],
  ["0.7.59's symbol outside an element thumb", salt('<span class="amb-row__sub">In the store</span>', '<span class="amb-row__sub"><span class="amb-thumb__symbol">G</span></span>'), "stand only in an element thumb"],
  ["a mark's letters sized by hand", salt(LG, LG.replace(">G<", ">GG<")), "sized by its class"],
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
  ["a row with a figure and a word under it", salt15(S15), null],
  ["a sub line on a row with no value", salt15('<span class="amb-setting__sub">measured</span>'), "a sub line with no value above it"],
  ["a sub line outside a row", salt(BAGS, '<p><span class="amb-setting__value">MYR 1<span class="amb-setting__sub">thin</span></span></p>' + BAGS), "a sub line with no value above it"],
  ["a sub line on a value with no figure", salt15('<span class="amb-setting__value"><span class="amb-setting__sub">measured</span></span>'), "a value that holds no figure"],
  ["a sub line of three words", salt15(sub15("on enough orders")), null],
  ["a sub line of four words", salt15(sub15("measured on enough orders")), "a sub line of 4 words"],
  ["a sub line holding a figure", salt15(sub15("of 3 orders")), "a figure in a sub line"],
  ["a title on a sub line", salt15('<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub" title="Built on enough orders to trust.">measured</span></span>'), "a title on a sub line"],
  ["a link in a sub line", salt15(sub15('<a href="#parts">measured</a>')), "a control in a sub line"],
  ["a button in a sub line", salt15(sub15('<button type="button" class="amb-pill amb-pill--sm">measured</button>')), "a control in a sub line"],
  ["two sub lines in one value", salt15('<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub">measured</span><span class="amb-setting__sub">thin</span></span>'), "two sub lines in one value"],
  ["a sub line that is not a span", salt15(sub15("measured", "em")), "a sub line is a <span>"],
  ["a sub line with words after it", salt15('<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub">measured</span> a month</span>'), "the last child of its value"],
  ["an empty sub line", salt15(sub15("")), "an empty sub line"],
  /* the review's R3: a tone on a sub line, or inside it, is refused (on the line itself it was lost in the cascade) */
  ["a sub line carrying amb-warn", salt15('<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub amb-warn">thin</span></span>'), "a tone on a sub line (amb-warn)"],
  ["a sub line carrying amb-neg", salt15('<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub amb-neg">thin</span></span>'), "a tone on a sub line (amb-neg)"],
  ["a sub line carrying amb-pos", salt15('<span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub amb-pos">thin</span></span>'), "a tone on a sub line (amb-pos)"],
  /* the re-check's Low 1: the way out the refusal names, a tone wrapped inside the value beside its sub line, builds */
  ["a sub line beside a tone wrapped in its value as it stands", salt15('<span class="amb-setting__value"><span class="amb-warn">MYR 1,200</span><span class="amb-setting__sub">thin</span></span>'), null],
  ["a sub line with a tone wrapped inside it", salt15(sub15('<span class="amb-warn">thin</span>')), "a tone on a sub line (amb-warn)"],
  /* the review's R5: a figure with a sub line is 16 characters at most, a unit span read with its space */
  ["a sub line under a figure of 16 characters as it stands", salt15('<span class="amb-setting__value">MYR 1,234,567.00<span class="amb-setting__sub">measured</span></span>'), null],
  ["a sub line under a figure of 17 characters", salt15('<span class="amb-setting__value">MYR 12,345,678.00<span class="amb-setting__sub">measured</span></span>'), "a figure of 17 characters with a sub line"],
  /* 0.7.42, the re-check's nit: a unit span written tight after its number is read with no space, as a reader sees it */
  ["a sub line under 16 characters with a unit tight after its number as it stands", salt15('<span class="amb-setting__value">1,234,567,890.1<span class="amb-unit">%</span><span class="amb-setting__sub">measured</span></span>'), null],
  ["a sub line under a figure of 17 characters with its unit in a span",salt15('<span class="amb-setting__value"><span class="amb-unit">MYR</span> 12,345,678.00<span class="amb-setting__sub">measured</span></span>'), "a figure of 17 characters with a sub line"],
  ["a row whose answer holds a list and pills", body13(T13 + L13(2) + P13A + P13B), null],
  ["a row's answer of words and a pill", body13(T13 + P13B), null],
  ["a row's answer of words and a list", body13(T13 + L13(2)), null],
  ["a row's answer of two paragraphs, a list of six and three pills", body13(T13 + T13 + L13(6) + P13A + P13B + P13B), null],
  ["a row's answer of 280 letters and a list", body13('<p class="amb-disclose__text">' + "abcd ".repeat(55) + "abcde</p>" + L13(2)), null],
  ["a row's answer of 281 letters and a list", body13('<p class="amb-disclose__text">' + "abcd ".repeat(56) + "a</p>" + L13(2)), "280 letters in all"],
  ["a row's answer of three paragraphs and a list", body13(T13 + T13 + T13 + L13(2) + P13B), "280 letters in all"],
  ["a row's answer of a list of seven items", body13(T13 + L13(7) + P13B), "a list of 7 items"],
  ["a row's answer of two lists", body13(T13 + L13(2) + L13(2) + P13B), "a second list in a row's answer"],
  ["a row's answer with a pill before the words", body13(P13B + T13 + L13(2)), "a pill before the words or the list"],
  ["a row's answer with a pill before the list", body13(T13 + P13B + L13(2)), "a pill before the words or the list"],
  ["a row's answer with words after the list", body13(T13 + L13(2) + T13 + P13B), "words after the list"],
  ["a row's answer of four pills", body13(T13 + L13(2) + P13A + P13B + P13B + P13B), "a fourth pill in a row's answer"],
  ["a row's answer with a filled pill", body13(T13 + L13(2) + P13B.replace(" amb-pill--quiet", "")), "a filled or large pill"],
  ["a row's answer with a large pill", body13(T13 + L13(2) + P13B.replace(" amb-pill--sm", "")), "a filled or large pill"],
  ["a row's answer with an accent pill", body13(T13 + L13(2) + P13B.replace("amb-pill--quiet", "amb-pill--quiet amb-pill--accent")), "a filled or large pill"],
  ["a row's answer with a pill that is not a link or a button", body13(T13 + L13(2) + P13B.replace("<button type=\"button\"", "<span").replace("</button>", "</span>")), "a link with an href or a button"],
  ["a row's answer with a link pill that has no href", body13(T13 + L13(2) + P13A.replace(' href="#parts"', "")), "a link with an href or a button"],
  ["a row's answer with a control in its words", body13('<p class="amb-disclose__text">Why <button type="button" class="amb-pill amb-pill--sm">Edit</button></p>' + L13(2) + P13B), "a control in the answer's words"],
  ["a row's answer with a heading", body13(T13 + "<h4>What it stands on</h4>" + L13(2) + P13B), "a heading in a row's answer"],
  ["a row's answer with a table", body13(T13 + '<table class="amb-table"><tbody><tr><td>A</td></tr></tbody></table>' + P13B), "a table in a row's answer"],
  ["a row's answer with an input", body13(T13 + '<input class="amb-input" type="text" aria-label="Why">' + P13B), "a field in a row's answer"],
  ["a row's answer with a bare list", body13(T13 + "<ul><li>An item</li></ul>" + P13B), "the answer holds words, one list and pills"],
  ["a row's answer with a stray block", body13(T13 + '<div class="amb-stack">x</div>' + L13(2)), "the answer holds words, one list and pills"],
  ["a row's answer with a numbered list", body13(T13 + '<div class="amb-prose"><ol><li>An item</li></ol></div>' + P13B), "the list of an answer is"],
  ["a row's answer with an empty list item", body13(T13 + '<div class="amb-prose"><ul><li></li></ul></div>' + P13B), "the list of an answer is"],
  ["a row's answer with a list in a list", body13(T13 + '<div class="amb-prose"><ul><li>An item<ul><li>Inner</li></ul></li></ul></div>' + P13B), "a list inside a list"],
  ["a row's answer with no words", body13(L13(2) + P13B), "an answer's body starts with its words"],
  ["a row's answer of words alone in a body", body13(T13 + T13), "an answer of words alone"],
  ["a row's answer of two bodies", salted.replace(SETFOOT, SETFOOT + "\n" + W15.replace(B13, B13 + B13)), "one or two <p"],
  ["amb-settings--wide with no group", salted.replace(SETFOOT, SETFOOT + "\n" + W15.replace('class="amb-settings amb-settings--wide"', 'class="amb-settings--wide"')), "amb-settings--wide is a modifier"],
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
  /* a system explained (0.7.31): the flow across places and the architecture map, broken one way at a time */
  ["system explained as it stands", sys, null],
  ["a key's value in a hand-off", sys.replace('<code class="amb-step__key">PUSH_KEY</code>', '<code class="amb-step__key">ghp_x8Kq2</code>'), "a key is named, never given"],
  ["a key's value in a road's row", sys.replace('<code class="amb-row__key">GATE_AUDIENCE</code>', '<code class="amb-row__key">aud=7f3a9</code>'), "a key is named, never given"],
  ["a key outside a hand-off", sys.replace("The owner pushes the code to the build service.", 'The owner pushes with <code class="amb-step__key">PUSH_KEY</code>.'), "a key outside a hand-off"],
  ["a key's name loose in the page", sys.replace("Three places, six boxes and three keys.", 'Three places and <code class="amb-row__key">PUSH_KEY</code>.'), "outside a diagram's key or a table"],
  ["a flow that is also a path", sys.replace("amb-steps amb-steps--flow", "amb-steps amb-steps--flow amb-steps--path"), "and nothing else"],
  ["a flow of one stop", sys.replace(/(<ol class="amb-steps amb-steps--flow">\n<li[\s\S]*?<\/li>)[\s\S]*?(<\/ol>)/, (m, a, b) => a + "\n" + b), "a flow of one stop"],
  ["a flow's stop marked done", sys.replace('<li class="amb-step"><span class="amb-step__head"><span class="amb-step__place">Laptop</span>', '<li class="amb-step is-done"><span class="amb-step__head"><span class="amb-step__place">Laptop</span>'), "a flow says how a system works"],
  ["a date in a flow", sys.replace('<span class="amb-step__title">Push the change', '<time class="amb-step__date">14:05</time><span class="amb-step__title">Push the change'), "a date or a leg in a flow"],
  ["a flow's stop with no head", sys.replace('<span class="amb-step__head"><span class="amb-step__place">Laptop</span><span class="amb-step__time">0 s</span></span>', '<span class="amb-step__title">Laptop</span>'), "opens with its head"],
  ["a place of five words", sys.replace(">Customer<", ">The customer on a phone<"), "a place reads"],
  ["a stop with no hand-off", sys.replace('<span class="amb-step__hand">The new prices, by a binding</span>', ""), "has no hand-off to the next"],
  ["a hand-off after the last stop", sys.replace("The next page opened shows the change.</span>", 'The next page opened shows the change.</span><span class="amb-step__hand">Nothing</span>'), "a hand-off after the last stop"],
  ["a hand-off before Slow", sys.replace('<span class="amb-chip amb-chip--warn">Slow</span><span class="amb-step__hand">The sealed receipt, by HTTPS</span>', '<span class="amb-step__hand">The sealed receipt, by HTTPS</span><span class="amb-chip amb-chip--warn">Slow</span>'), "the stop's last part"],
  ["a hand-off of two lines", sys.replace("The new prices, by a binding", "The new prices and every other change of the day, by a binding the Worker holds open"), "letters: 72 at most"],
  ["two keys on one hand-off", sys.replace('key <code class="amb-step__key">DEPLOY_TOKEN</code>', 'keys <code class="amb-step__key">DEPLOY_TOKEN</code> <code class="amb-step__key">ZONE_ID</code>'), "two keys on one hand-off"],
  ["a state word that is not Slow", sys.replace(">Slow<", ">Waits<"), "one state word is Slow"],
  ["a slow stop that does not say so", sys.replace('<span class="amb-chip amb-chip--warn">Slow</span>', ""), "a slow stop that does not say so"],
  ["Slow on a stop not is-slow", sys.replace('<li class="amb-step is-slow">', '<li class="amb-step">'), "Slow on a stop that is not is-slow"],
  ["two slow stops", sys.replace('<li class="amb-step"><span class="amb-step__head"><span class="amb-step__place">Cloud</span><span class="amb-step__time">+50 s</span>', '<li class="amb-step is-slow"><span class="amb-step__head"><span class="amb-step__place">Cloud</span><span class="amb-step__time">+50 s</span>').replace("The Shop Worker serves the new code.</span>", 'The Shop Worker serves the new code.</span><span class="amb-chip amb-chip--warn">Slow</span>'), "two slow stops"],
  ["a time at some stops", sys.replace('<span class="amb-step__time">+20 s</span>', ""), "a time at some stops and not others"],
  ["ninety seconds", sys.replace(">+50 s<", ">+90 s<"), "a time reads"],
  ["a time with .0", sys.replace(">+4.4 min<", ">+5.0 min<"), "a time reads"],
  ["a first stop not at 0 s", sys.replace(">0 s<", ">+5 s<"), "where the clock starts"],
  ["a time that goes back", sys.replace(">+50 s<", ">+10 s<"), "only go on"],
  ["Slow where the time does not go", sys.replace(">+50 s<", ">+4 min<"), "the largest wait"],
  ["a slow stop with no times", sys.replace(/<span class="amb-step__time">[^<]*<\/span>/g, ""), "a slow stop in a flow with no times"],
  ["a place outside a flow", sys.replace("Three places, six boxes and three keys.", 'Three places: <span class="amb-step__place">Laptop</span>.'), "outside a flow"],
  ["a diagram twice as wide", sys.replace('viewBox="0 0 320 396"', 'viewBox="0 0 640 396"'), "320 units wide"],
  ["a diagram too tall for a phone", sys.replace('viewBox="0 0 320 396"', 'viewBox="0 0 320 600"'), "320 units wide"],
  ["an arrowhead of another size", sys.replace('markerUnits="userSpaceOnUse"', 'markerUnits="strokeWidth"'), "opens with its arrowhead"],
  ["an arrowhead's id of capitals", sys.replace('id="shop-head"', 'id="Shop-head"'), "the arrowhead's id"],
  ["a word on a road", sys.replace('<g class="amb-diagram__lane"><rect x="8" y="8"', '<text x="200" y="300">HTTPS</text><g class="amb-diagram__lane"><rect x="8" y="8"'), "in a diagram: after its arrowhead"],
  ["a lane drawn last", sys.replace('</svg></div>\n<ol class="amb-list amb-list--keyed">', '<g class="amb-diagram__lane"><rect x="8" y="388" width="304" height="4"/><text x="18" y="404">Late</text></g></svg></div>\n<ol class="amb-list amb-list--keyed">'), "draws its lanes first"],
  ["a lane short of the width", sys.replace('<rect x="8" y="100" width="304" height="84"/>', '<rect x="8" y="100" width="200" height="84"/>'), "a lane is a band"],
  ["a lane's name off its place", sys.replace('<text x="18" y="113">Build</text>', '<text x="18" y="120">Build</text>'), "a lane is a band"],
  ["lanes that overlap", sys.replace('<rect x="8" y="100" width="304" height="84"/><text x="18" y="113">', '<rect x="8" y="70" width="304" height="114"/><text x="18" y="83">'), "runs into the one above"],
  ["a box of another height", sys.replace('<rect x="16" y="132" width="112" height="44"/>', '<rect x="16" y="132" width="112" height="40"/>'), "a box is"],
  ["a box's name off its middle", sys.replace('x="72" y="147">Build job', 'x="70" y="147">Build job'), "words stand at its middle"],
  ["a box's name too long", sys.replace('y="351">Orders store<', 'y="351">Orders and refunds<'), "letters at most in a box"],
  ["a box's line too long", sys.replace(">Runs the shop</text>", ">Runs the whole shop</text>"), "a box's line reads"],
  ["a box under its lane's name", sys.replace('<rect x="16" y="36" width="112" height="44"/><text class="amb-diagram__name" x="72" y="51">Editor</text><text class="amb-diagram__line" x="72" y="66">', '<rect x="16" y="20" width="112" height="44"/><text class="amb-diagram__name" x="72" y="35">Editor</text><text class="amb-diagram__line" x="72" y="50">'), "stands in no lane"],
  ["two boxes of one name", sys.replace('y="51">Browser<', 'y="51">Editor<'), "two boxes called"],
  ["boxes that overlap", sys.replace('<rect x="192" y="36" width="112" height="44"/><text class="amb-diagram__name" x="248" y="51">Browser</text><text class="amb-diagram__line" x="248" y="66">', '<rect x="100" y="36" width="112" height="44"/><text class="amb-diagram__name" x="156" y="51">Browser</text><text class="amb-diagram__line" x="156" y="66">'), "overlap: move one"],
  ["a road on a slant", sys.replace('points="72,80 72,132"', 'points="72,80 80,132"'), "a slant"],
  ["a road that ends short of a box", sys.replace('points="248,80 248,232"', 'points="248,80 248,220"'), "not on a box's edge"],
  ["a road through a box", sys.replace('points="72,80 72,132"', 'points="72,80 72,232"'), "runs through the box"],
  ["a road over a lane's name", sys.replace('points="72,176 72,232"', 'points="40,176 40,232"'), "over the lane's name"],
  ["roads that cross", sys.replace('points="128,154 220,154 220,232"', 'points="128,154 260,154 260,232"'), "crosses or touches road 3"],
  ["a road with no arrow", sys.replace(' marker-end="url(#shop-head)"', ""), "its arrow"],
  ["a road both ways with one arrow", sys.replace(' marker-start="url(#shop-head)"', ""), "its arrow"],
  ["a road numbered out of turn", sys.replace('<text x="72" y="104">1</text>', '<text x="72" y="104">2</text>'), "the road's number, 1"],
  ["a number off its road", sys.replace('<circle cx="248" cy="104" r="12"/><text x="248" y="104">', '<circle cx="250" cy="104" r="12"/><text x="250" y="104">'), "is not on its line"],
  ["a number on an arrow", sys.replace('<circle cx="72" cy="104" r="12"/><text x="72" y="104">', '<circle cx="72" cy="120" r="12"/><text x="72" y="120">'), "units from an end"],
  ["two ends close on one box", sys.replace('points="128,154 220,154 220,232"', 'points="128,154 236,154 236,232"'), "two ends on one box keep 16"],
  ["a diagram with no key", sys.replace(/<ol class="amb-list amb-list--keyed">[\s\S]*?<\/ol>\n/, ""), "a diagram with no key"],
  ["a key a row short", sys.replace(/\n<li class="amb-row"><span class="amb-key amb-key--locked">6<\/span>[^\n]*/, ""), "rows and the diagram 6 roads"],
  ["a locked road numbered plain", sys.replace('<span class="amb-key amb-key--locked">1</span>', '<span class="amb-key">1</span>'), "the road is locked"],
  ["a road's row the wrong way round", sys.replace(">Editor to Build job<", ">Build job to Editor<"), "its title reads"],
  ["a road both ways said one way", sys.replace(">Shop Worker and Orders store<", ">Shop Worker to Orders store<"), "its title reads"],
  ["a locked road with no key named", sys.replace('<span class="amb-row__trail"><code class="amb-row__key">PUSH_KEY</code></span>', ""), "a locked road ends its row"],
  ["an open road with a key", sys.replace('<span class="amb-row__sub">A staff sign-in, by HTTPS</span></span>', '<span class="amb-row__sub">A staff sign-in, by HTTPS</span></span><span class="amb-row__trail"><code class="amb-row__key">GATE_AUDIENCE</code></span>'), "an open road with a key"],
  ["a diagram with no table", sys.replace(/<details class="amb-chart__figures">[\s\S]*?<\/details>\n/, ""), "only on the drawing"],
  ["a table out of step with the drawing", sys.replace("<tr><th scope=\"row\">Build job</th><td>Build</td>", "<tr><th scope=\"row\">Build job</th><td>Cloud</td>"), "the table's line 3"],
  /* 0.7.41: a to-do that carries a meter (G17) */
  ["a to-do's meter as it stands", TSW(TODOM), null],
  ["a to-do's meter with two figures as it stands, the label holding one", TSW(TODOM.replace(TFIG, TFIG.replace(/<\/div>\n$/, '<div class="amb-stat"><span class="amb-stat__label">Orders</span><span class="amb-stat__value">3</span></div></div>\n'))), null],
  ["a done to-do with a figure and no meter as it stands", treed(TDONE0), null],
  ["a meter on a to-do that is done", treed(TDONE), "a meter on a to-do that is Done"],
  ["a meter on an approval", work.replace(/<div class="amb-task__figures">[\s\S]*?<\/div>\n/, (m) => m + TMETER + "\n"), "a meter on an approval"],
  ["a meter on a to-do with no figures", TM(TFIG, ""), "a meter on a to-do with no figures"],
  ["a meter after the to-do's text", TSW(TAFTER), "not straight after the to-do's figures"],
  ["a meter inside the to-do's figures", TSW(TODOM.replace(TMETER + "\n", "").replace(TFIG, TFIG.replace(/<\/div>\n$/, TMETER + "</div>\n"))), "not straight after the to-do's figures"],
  ["two meters on a to-do", TM(TMETER, TMETER + "\n" + TMETER), "two meters on a to-do"],
  ["a meter with no aria-label", TM(TLABEL, ""), "a meter with no aria-label"],
  ["a meter with an empty aria-label", TM(TLABEL, ' aria-label=""'), "a meter with no aria-label"],
  ["a meter whose label leaves the figure out", TM(TLABEL, ' aria-label="Share of the largest balance"'), "does not hold its figure"],
  ["a meter whose label writes the figure another way", TM(TLABEL, ' aria-label="MYR 2,670 of the MYR 5,000 largest balance"'), "does not hold its figure"],
  ["a meter whose value is above its max", TM('value="2670"', 'value="5200"'), "does not fit its whole"],
  ["a meter with a max of 0", TM('max="5000" value="2670"', 'max="0" value="0"'), "does not fit its whole"],
  ["a meter with no max", TM(' max="5000"', ""), "does not fit its whole"],
  ["a meter with no value", TM(' value="2670"', ""), "does not fit its whole"],
  ["a meter whose value is below nought", TM('value="2670"', 'value="-1"'), "does not fit its whole"],
  /* the review's M3: a tone on a settings value itself is lost (the value sets its own colour), so the tone goes on a span inside it */
  ["a settings value with the warn tone wrapped inside it as it stands", work.replace(VAL16, VAL16.replace(/>([^<]*)</, '><span class="amb-warn">$1</span><')), null],
  ["a settings value carrying amb-warn itself", tone16("amb-warn"), "a tone on a settings value itself (amb-warn)"],
  ["a settings value carrying amb-pos itself", tone16("amb-pos"), "a tone on a settings value itself (amb-pos)"],
  ["a settings value carrying amb-neg itself", tone16("amb-neg"), "a tone on a settings value itself (amb-neg)"],
  ["a settings value carrying amb-muted itself", tone16("amb-muted"), "a tone on a settings value itself (amb-muted)"],
  /* the review's M2: value is the number of the figure the label names, max the number of the whole it names, a figure found on number boundaries only */
  ["a meter whose value is not its figure", TM('value="2670"', 'value="1000"'), "is not its figure"],
  ["a meter in thousands, 2.67 of 5 for MYR 2,670.00 of MYR 5,000.00", TM('max="5000" value="2670"', 'max="5" value="2.67"'), "is not its figure"],
  ["a meter whose max is not the whole its label names", TM("of the MYR 5,000.00", "of the MYR 9,000.00"), "is not the whole its label names"],
  ["a meter whose label names no whole", TM(TLABEL, ' aria-label="MYR 2,670.00 largest balance"'), "names no whole"],
  ["a meter whose label holds its figure only inside a longer number", TM(TLABEL, ' aria-label="MYR 12,670.00 of the MYR 5,000.00 largest balance"'), "does not hold its figure"],
  ["a meter whose second figure is 3 and whose label holds 3 only inside 13 and 30", TF(TSTAT("Owed", TOWED) + TSTAT("Orders", "3"), TMET(5000, 2670, "Due 13 Nov, 30 days late")), "does not hold its figure"],
  ["a meter whose max is its own figure", TM('max="5000" value="2670"', 'max="2670" value="2670"'), "is not the whole its label names"],
  ["a meter whose figure is the tail of a longer number in its label", TF(TSTAT("Owed", "670.00"), TMET(5000, 670, "2,670.00 of the 5,000.00 largest balance")), "does not hold its figure"],
  ["a meter whose figure is the head of a longer number in its label", TF(TSTAT("Owed", "2,670"), TMET(5000, 2670, "2,670.50 of the 5,000.00 largest balance")), "does not hold its figure"],
  ["a meter on a figure that holds no number", TF(TSTAT("State", "Late"), TMET(5000, 2670, "Late of the MYR 5,000.00 largest balance")), "holds no number"],
  ["a meter with a percent in a unit span as it stands", TF(TSTAT("Used", '86<span class="amb-unit">%</span>'), TMET(100, 86, "86% of the 100% limit")), null],
  ["a meter with a percent and a label that spaces it as it stands", TF(TSTAT("Used", '86<span class="amb-unit">%</span>'), TMET(100, 86, "86 % of the 100 % limit")), null],
  ["a meter on the second of two figures as it stands", TF(TSTAT("Owed", TOWED) + TSTAT("Orders", "3"), TMET(5, 3, "3 of the 5 orders in one run")), null],
  ["a meter whose whole is the to-do's other figure as it stands", TF(TSTAT("Owed", TOWED) + TSTAT("Limit", '<span class="amb-unit">MYR</span> 5,000.00'), TMET(5000, 2670, "MYR 2,670.00 of the MYR 5,000.00 limit")), null],
  /* the re-check's Low 2: the figure taken out is the one measured, not the first found */
  ["a meter on the second figure whose whole is the first as it stands", TF(TSTAT("Limit", '<span class="amb-unit">MYR</span> 5,000.00') + TSTAT("Owed", TOWED), TMET(5000, 2670, "MYR 2,670.00 of the MYR 5,000.00 limit")), null],
  ["a meter at its whole, the figure written twice, as it stands", TF(TSTAT("Owed", '<span class="amb-unit">MYR</span> 5,000.00'), TMET(5000, 5000, "MYR 5,000.00 of the MYR 5,000.00 largest balance")), null],
  ["a meter whose label holds dates and a count of days as it stands", TM(TLABEL, ' aria-label="MYR 2,670.00 of the MYR 5,000.00 largest balance, due on 10 Nov, 30 days late"'), null],
  /* 0.7.41: a notice that acts (G12) */
  ["a notice with two actions and a status as it stands", abovePanes(ACTN), null],
  ["a notice with one filled action as it stands", NA(THROW, ""), null],
  ["a notice with one quiet action as it stands", NA(OPEN, ""), null],
  ["a notice with two quiet actions as it stands", NA(OPEN, OPEN.replace('amb-pill--sm"', 'amb-pill--sm amb-pill--quiet"')), null],
  ["a notice with a link as its second action as it stands", NA(THROW, '<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#drafts">Their drafts</a>'), null],
  ["a notice with no status as it stands", NA(STAT, ""), null],
  ["a warn notice that acts as it stands", NA('<div class="amb-notice">', '<div class="amb-notice amb-notice--warn">'), null],
  ["a notice with three actions", NA(THROW, THROW + THROW.replace("Throw it away", "Remind me")), "a notice with 3 actions"],
  ["a notice with two filled pills", NA(THROW, THROW.replace(" amb-pill--quiet", "")), "two filled pills in a notice"],
  ["a notice with a quiet action first and a filled one second", NA(OPEN + THROW, THROW + OPEN), "a filled pill after a quiet one in a notice"],
  ["a notice with a large pill", NA(OPEN, OPEN.replace("amb-pill amb-pill--sm", "amb-pill")), "louder than its sentence"],
  ["a notice with an accent pill", NA(OPEN, OPEN.replace("amb-pill--sm", "amb-pill--sm amb-pill--accent")), "louder than its sentence"],
  ["a notice with two actions of one name", NA("Throw it away</button>", "Open the draft</button>"), "both read"],
  ["a notice with a link that has no href", NA(THROW, '<a class="amb-pill amb-pill--sm amb-pill--quiet">Their drafts</a>'), "goes nowhere"],
  ["a notice with a link to a stand-in", NA(THROW, '<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#">Their drafts</a>'), "a stand-in"],
  ["a notice with a link that opens another window", NA(THROW, '<a class="amb-pill amb-pill--sm amb-pill--quiet" href="#drafts" target="_blank">Their drafts</a>'), "opens another window"],
  ["a notice with an action that is a bare button", NA(THROW, '<button type="button">Throw it away</button>'), "that is not a pill"],
  ["a notice with an action that is a span", NA(THROW, '<span class="amb-pill amb-pill--sm amb-pill--quiet">Throw it away</span>'), "that is not a pill"],
  ["a notice with its actions before its sentence", NA(TITLE + SENT + ACTS, TITLE + ACTS + SENT), "actions before its sentence"],
  ["a notice with words after its actions", NA(ACTS, ACTS + " Then wait."), "words after a notice's actions"],
  ["a notice's actions standing in a stack beside it", abovePanes(ACTN.replace(ACTS, "") + ACTS), "outside a notice's text span"],
  ["a notice's actions standing in the notice, outside its text", abovePanes(ACTN.replace(ACTS, "").replace(/<\/span><\/div>$/, "</span>" + ACTS + "</div>")), "outside a notice's text span"],
  ["a notice with a pill in its sentence", NA(" Open it to finish", ' <button type="button" class="amb-pill amb-pill--sm">Open</button> Open it to finish'), "a control in a notice outside its actions"],
  ["a notice with a second row of actions", NA(ACTS, ACTS + ACTS), "a second row of actions in a notice"],
  ["a notice with an empty row of actions", NA(ACTS, '<span class="amb-notice__acts"></span>'), "a notice with 0 actions"],
  ["a notice with words loose among its actions", NA('<span class="amb-notice__acts">', '<span class="amb-notice__acts">or '), "words loose among a notice's actions"],
  ["a notice with a status that has no role", NA(STAT, '<span class="amb-notice__status"></span>'), 'that is not role="status"'],
  ["a notice with a status of another role", NA(STAT, '<span class="amb-notice__status" role="alert"></span>'), 'that is not role="status"'],
  ["a notice with its status before its actions", NA(ACTS + STAT, STAT + ACTS), "does not follow its actions"],
  ["a notice with a status and no actions", NA(ACTS, ""), "does not follow its actions"],
  ["a status standing in a stack beside a notice", abovePanes(ACTN.replace(STAT, "") + STAT), "does not follow its actions"],
  /* 0.7.42: subtotal and group rows in a figures table (G19) */
  ["a statement of blocks, group rows and subtotals", T19("", ""), null],
  ["a group row opening the first block", T19("<tbody>\n" + REV19, "<tbody>\n" + G19 + "\n" + REV19), null],
  ["a subtotal straight after a group row", T19(G19 + "\n" + COLL19, G19 + "\n" + ASSUB19(COLL19)), null],
  ["a group row that is not first in its body", T19(G19 + "\n" + COLL19, COLL19 + "\n" + G19), "a group row that is not first in its <tbody>"],
  ["a group row that holds a cell of figures", T19(G19, '<tr class="amb-table__group"><th scope="rowgroup" colspan="3">Cash against it</th><td data-label="October, MYR \'000" class="is-num">1.0</td></tr>'), "a group row that holds a <td>"],
  ["a group row of two headings", T19(G19, '<tr class="amb-table__group"><th scope="rowgroup" colspan="2">Cash against it</th><th scope="rowgroup" colspan="1">Year</th></tr>'), "a group row of 2 cells"],
  ["a group row's heading with scope row", T19(G19, G19.replace('scope="rowgroup"', 'scope="row"')), 'a group row\'s heading with scope="row"'],
  ["a group row's heading with no scope", T19(G19, G19.replace(' scope="rowgroup"', "")), "a group row's heading with no scope"],
  ["a group row's heading with scope col", T19(G19, G19.replace('scope="rowgroup"', 'scope="col"')), 'a group row\'s heading with scope="col"'],
  ["a group row's heading with is-num", T19(G19, G19.replace('colspan="3"', 'colspan="3" class="is-num"')), "a group row with is-num"],
  ["a group row with is-num on its row", T19(G19, G19.replace('class="amb-table__group"', 'class="amb-table__group is-num"')), "a group row with is-num"],
  ["a group row whose colspan is under the columns", T19(G19, G19.replace('colspan="3"', 'colspan="2"')), "a group row's colspan reads 2"],
  ["a group row whose colspan is over the columns", T19(G19, G19.replace('colspan="3"', 'colspan="4"')), "a group row's colspan reads 4"],
  ["a group row with no colspan", T19(G19, G19.replace(' colspan="3"', "")), "a group row's colspan reads nothing"],
  ["a group row with no name", T19(G19, '<tr class="amb-table__group"><th scope="rowgroup" colspan="3"></th></tr>'), "a group row with no name"],
  ["a group row that is also a subtotal", T19(G19, G19.replace('class="amb-table__group"', 'class="amb-table__group amb-table__subtotal"')), "a group row and a subtotal both"],
  ["a subtotal that is the first row of its body", T19(REV19, SUB19.replace("Gross margin", "Revenue")), "a subtotal that is the first row of its <tbody>"],
  ["a subtotal that is the first row of a later body", T19("<tbody>\n" + G19 + "\n" + COLL19, "<tbody>\n" + ASSUB19(COLL19) + "\n" + G19 + "\n" + COLL19), "a subtotal that is the first row of its <tbody>"],
  ["two subtotals in a row", T19('<tr><th scope="row">Selling and delivery</th>', '<tr class="amb-table__subtotal"><th scope="row">Selling and delivery</th>'), "two subtotals in a row"],
  ["a subtotal that opens with a cell and not its name", T19(SUB19, '<tr class="amb-table__subtotal"><td data-label="Line">Gross margin</td>'), "a subtotal that does not open with its name"],
  ["a subtotal that opens with a cell that carries scope row", T19(SUB19, '<tr class="amb-table__subtotal"><td scope="row" data-label="Line">Gross margin</td>'), "a subtotal that does not open with its name"],
  ["a subtotal with no name", T19(SUB19, '<tr class="amb-table__subtotal"><th scope="row"></th>'), "a subtotal that does not open with its name"],
  ["a subtotal whose heading is scope col",T19(SUB19, SUB19.replace('scope="row"', 'scope="col"')), "a subtotal that does not open with its name"],
  /* 0.7.42, the review's L4: a subtotal has a cell for each column */
  ["a subtotal one cell short", T19(GM19, GM19.replace(/<td[^>]*>[^<]*<\/td><\/tr>$/, "</tr>")), "a subtotal of 2 cells in a table of 3 columns"],
  ["a subtotal one cell over", T19(GM19, GM19.replace(/<\/tr>$/, '<td data-label="Year to date, MYR \'000" class="is-num">1.0</td></tr>')), "a subtotal of 4 cells in a table of 3 columns"],
  ["a subtotal whose figure holds its unit",T19('<td data-label="October, MYR \'000" class="is-num">160.7</td>', '<td data-label="October, MYR \'000" class="is-num">MYR 160.7</td>'), "number alone"],
  ["a subtotal cell with no data-label", T19('<td data-label="October, MYR \'000" class="is-num">160.7</td>', '<td class="is-num">160.7</td>'), "no data-label"],
  ["a subtotal in the foot", T19("</tbody></table>", '</tbody><tfoot><tr class="amb-table__subtotal"><th scope="row">Total</th><td data-label="October, MYR \'000" class="is-num">8.0</td><td data-label="Year to date, MYR \'000" class="is-num">111.9</td></tr></tfoot></table>'), "a subtotal in a <tfoot>"],
  ["a group row in the head", T19("</tr></thead>", "</tr>" + G19 + "</thead>"), "a group row in a <thead>"],
  ["a subtotal in a table that is not an amb-table", T19('<table class="amb-table amb-table--stack amb-table--figures">', "<table>"), "a subtotal outside an amb-table"],
  ["a subtotal class on a div", report.replace(FIG19, '<div class="amb-stack"><div class="amb-table__subtotal">Gross margin</div>' + FIG19.replace('<div class="amb-stack">', "")), "on a <div>"],
  /* 0.7.45: a pace, two lanes under a row's second line, put into the work screen's first inbox row; PA swaps one exact string in it */
  ["a pace under a row's second line", PA(), null],
  ["a pace with goods ahead of money", PA(GL(5, 4), PL(450, 90)), null],
  ["a pace with money ahead of goods", PA(GL(5, 1), PL(450, 270)), null],
  ["a pace with goods done and money not begun", PA(GL(5, 5), PL(450, 0)), null],
  ["a pace with goods not begun and money paid in full", PA(GL(5, 0), PL(450, 450)), null],
  ["a pace with goods handed over and money part paid", PA(GL(5, 5), PL(450, 225)), null],
  ["a pace with every lane complete", PA(GL(5, 5), PL(450, 450)), "from the first movement until both are complete"],
  ["a pace with no lane begun", PA(GL(5, 0), PL(450, 0)), "from the first movement until both are complete"],
  ["a pace that is not aria-hidden", PA().replace('<span class="amb-pace" aria-hidden="true">', '<span class="amb-pace">'), "not aria-hidden"],
  ["a pace outside a row's text", PA().replace(PACE0, "").replace('<span class="amb-row__age">12 min</span>', '<span class="amb-row__age">12 min</span>' + PACE0), "outside a row's text"],
  ["a pace before the row's second line", PA().replace(PACE0, "").replace('<span class="amb-row__sub">Tide', PACE0 + '<span class="amb-row__sub">Tide'), "straight after the row's second line"],
  ["a pace with a word after it", PA().replace(PACE0, PACE0 + "<span>2.5 t</span>"), "straight after the row's second line"],
  ["a pace with three lanes", PA(GL(5, 2.5) + GL(5, 3), PL(450, 225)), "a pace of 3 parts"],
  ["a pace with one lane", PA(GL(5, 2.5), ""), "a pace of 1 parts"],
  ["a pace with a word between its lanes", PA(GL(5, 2.5) + "goods", PL(450, 225)), "words loose in a pace"],
  ["a pace with its lanes the wrong way round", PA(PL(450, 225), GL(5, 2.5)), "not the goods lane"],
  ["a pace with two goods lanes", PA(GL(5, 2.5), GL(450, 225)), "not the paid lane"],
  ["a pace lane that is not a meter", PA(GL(5, 2.5).replace("amb-meter ", ""), PL(450, 225)), "not the goods lane"],
  ["a pace lane with a label", PA(GL(5, 2.5).replace("<progress ", '<progress aria-label="Goods" '), PL(450, 225)), "a label or a title"],
  ["a pace lane with a title", PA(GL(5, 2.5), PL(450, 225).replace("<progress ", '<progress title="Paid" ')), "a label or a title"],
  ["a pace lane with no whole", PA(GL(0, 0), PL(450, 225)), "no whole or a figure outside it"],
  ["a pace lane above its whole", PA(GL(5, 6), PL(450, 225)), "no whole or a figure outside it"],
  ["a pace lane with no figure", PA(GL(5, 2.5).replace(' value="2.5"', ""), PL(450, 225)), "no whole or a figure outside it"],
  ["a pace lane with a figure in words", PA(GL(5, "half"), PL(450, 225)), "no whole or a figure outside it"],
  ["a pace lane outside a pace", PA().replace(PACE0, GL(5, 2.5)), "a pace's lane outside a pace"],
  ["a pace that is a div", PA().replace(PACE0, PACE0.replace("<span ", "<div ").replace("</span>", "</div>")), "outside a row's text"],
  ["a pace with a lane that is a div", PA(GL(5, 2.5).replace("<progress ", "<div ").replace("</progress>", "</div>"), PL(450, 225)), "a pace of 2 parts"],
  /* the same two fills on a labelled meter of an amb-row--meter row (the plan's one meter row); PM puts a class on that meter */
  ["a goods meter in a meter row, the pace's fill", PM("amb-meter amb-meter--goods"), null],
  ["a paid meter in a meter row, the pace's fill", PM("amb-meter amb-meter--paid"), null],
  ["a meter with the pace's goods and paid fills both", PM("amb-meter amb-meter--goods amb-meter--paid"), "one fill, never both"],
  ["a pace lane with the pace's goods modifier on it", PA(GL(5, 2.5).replace("amb-pace__lane", "amb-pace__lane amb-meter--goods"), PL(450, 225)), "on a pace's lane"],
  ["a pace lane with the pace's paid modifier on it", PA(GL(5, 2.5), PL(450, 225).replace("amb-pace__lane--paid", "amb-pace__lane--paid amb-meter--paid")), "on a pace's lane"],
  ["a meter outside a meter row with the pace's paid fill", PA().replace('<span class="amb-row__age">12 min</span>', '<span class="amb-row__age">12 min</span><progress class="amb-meter amb-meter--paid" max="100" value="40" aria-label="40 per cent"></progress>'), "outside a meter row"],
  ["an element that is not a meter with the pace's goods fill", PM("amb-meter--goods"), "outside a meter row"],
  ["a span that is a meter by class with the pace's goods fill, in a meter row", PLAN.replace("</progress>", '</progress><span class="amb-meter amb-meter--goods"></span>'), "outside a meter row"],
  ["a span with the pace's goods fill in a meter row", PLAN.replace("</progress>", '</progress><span class="amb-meter--goods"></span>'), "outside a meter row"],
  /* 0.7.46: a meter row with no thumb; PN builds the plan's meter row with the changes given (the thumb taken out, the meter moved, a second meter, a thumb after the text) */
  ["a meter row with no thumb", PN((r) => r.replace(THUMB, "")), null],
  ["a meter row with no thumb and the goods fill, as a Bill's Collected stands", PN((r) => r.replace(THUMB, "").replace('class="amb-meter"', 'class="amb-meter amb-meter--goods"')), null],
  ["a meter row whose meter is not last", PN((r) => r.replace(PLANM, "").replace(THUMB, THUMB + PLANM)), "not its last child"],
  ["a meter row with two meters", PN((r) => r.replace(PLANM, PLANM + PLANM)), "a meter row with 2 meters"],
  ["a meter row with no meter", PN((r) => r.replace(PLANM, "")), "a meter row with 0 meters"],
  ["a meter row with its thumb after the text", PN((r) => r.replace(THUMB, "").replace(ROWTRAIL, THUMB + ROWTRAIL)), "not the first child of a meter row"],
  ["a pace beside a meter that stands outside its button, in the same row", PA().replace('<li><button type="button" class="amb-row"><span class="amb-thumb" aria-hidden="true">TP</span><span class="amb-row__text"><span class="amb-row__title">Can you hold', '<li class="amb-row"><button type="button" class="amb-row__main"><span class="amb-thumb" aria-hidden="true">TP</span><span class="amb-row__text"><span class="amb-row__title">Can you hold').replace('<span class="amb-row__act">Answer</span></span></button></li>', '<span class="amb-row__act">Answer</span></span></button><progress class="amb-meter" max="100" value="40" aria-label="40 per cent"></progress></li>'), "a second measure"],
  ["a pace beside a meter", PA().replace('<span class="amb-row__age">12 min</span>', '<span class="amb-row__age">12 min</span><progress class="amb-meter" max="100" value="40" aria-label="40 per cent"></progress>'), "a second measure"],
  ["two paces on one row", PA().replace(PACE0, PACE0 + PACE0), "straight after the row's second line"],
  /* 0.7.43: column groups in a wide statement (G23) */
  ["a wide statement in column groups as the Parts show it", treed(STMT), null],
  ["a small wide statement of three groups and a year", treed(GSBASE), null],
  ["a wide statement of three groups and no year", treed(GS([["months", 3], ["quarters", 2], ["halves", 2]])), null],
  ["a wide statement of one group of six and the year", treed(GS([["months", 6], ["year", 1]])), null],
  ["a wide statement in column groups in a pane", treed('<div class="amb-pane">' + STMT + "</div>"), null],
  ["a wide figures table of six columns and no groups", treed(UNGROUP(GS([["months", 5]]))), "in a wide frame with no column groups: a table of figures scrolls"],
  ["a wide figures table of seven columns and no groups", treed(UNGROUP(GS([["months", 6]]))), "in a wide frame with no column groups: a table of figures scrolls"],
  /* the review's L6: the year is named "year", one column, last */
  ["a wide statement whose last group of one is not named year", treed(GS([["months", 3], ["quarters", 2], ["cy", 1]])), 'a last group of one column named "cy"'],
  ["a wide statement whose year group has two columns", treed(GS([["months", 3], ["quarters", 2], ["year", 2]])), 'a "year" group of 2 column(s) that is last'],
  ["a wide statement whose year group is not last", treed(GS([["months", 3], ["year", 1], ["quarters", 2]])), 'a "year" group of 1 column(s) that is not last'],
  ["a stacking figures table of six columns and no groups", FNREP(6), null],
  ["a stacking figures table of seven columns and no groups", FNREP(7), "a financial table of 7 columns: six at most"],
  ["a wide statement in column groups whose frame has no basis straight after it", GSB('</table></div>\n<p class="amb-basis">', '</table></div>\n<p class="amb-prose">'), "straight after the frame's </div>"],
  ["a wide statement in column groups with no unit in its corner head or its columns", GSB("<th scope=\"col\">Line, MYR '000</th>", '<th scope="col">Line</th>'), "a figure with no unit"],
  ["group marks on a table that is not wide", T19('<td data-label="October, MYR \'000" class="is-num">160.7</td>', '<td data-label="October, MYR \'000" class="is-num" data-amb-group="months">160.7</td>'), "column groups on a table that is not wide"],
  ["a group head row in a table that is not wide", T19("<thead><tr>", '<thead><tr><td></td><th scope="colgroup" colspan="2">Months</th></tr><tr>'), "a group head row in a table with no column groups, and no wide frame"],
  ["a group mark outside any table", treed('<div data-amb-group="months">Months</div>'), "data-amb-group outside a table"],
  ["a group mark on a span in a cell", GSB('<td class="is-num" data-amb-group="months" data-amb-group-start>4.0</td>', '<td class="is-num" data-amb-group="months" data-amb-group-start><span data-amb-group="months">4.0</span></td>'), "data-amb-group on a <span>"],
  ["a group start on a row", GSB('<tr><th scope="row">Revenue</th>', '<tr data-amb-group-start><th scope="row">Revenue</th>'), "data-amb-group-start on a <tr>"],
  ["a group mark with no name", GSB('<td class="is-num" data-amb-group="months" data-amb-group-start>4.0</td>', '<td class="is-num" data-amb-group data-amb-group-start>4.0</td>'), "data-amb-group with no name"],
  ["a group of seven columns", treed(GS([["months", 7], ["year", 1]])), "a group of 7 columns"],
  ["a group of six columns beside a group of six", treed(GS([["months", 6], ["quarters", 6], ["halves", 6], ["year", 1]])), null],
  ["a fourth group beside the year", treed(GS([["months", 2], ["quarters", 2], ["halves", 2], ["thirds", 2], ["year", 1]])), "a fourth group of columns"],
  ["a group of one column that is not last", treed(GS([["months", 3], ["quarters", 1], ["halves", 2]])), "a group of one column that is not last"],
  ["a group of one column before the year", treed(GS([["months", 3], ["quarters", 1], ["year", 1]])), "a group of one column that is not last"],
  ["a group's columns not side by side", treed(GS([["months", 2], ["quarters", 2], ["months", 2], ["year", 1]])), "columns not side by side"],
  ["a start on the second column of a group, in the head", GSB('<th scope="col" class="is-num" data-amb-group="months">M2</th>', '<th scope="col" class="is-num" data-amb-group="months" data-amb-group-start>M2</th>'), "data-amb-group-start on the second column"],
  ["a start missing from a group's first column, in the head", GSB(GSHEAD2, GSHEAD2.replace(" data-amb-group-start", "")), "data-amb-group-start missing from the first column"],
  ["a start missing from a group's first column, in a line", GSB('<td class="is-num" data-amb-group="months" data-amb-group-start>4.0</td>', '<td class="is-num" data-amb-group="months">4.0</td>'), "data-amb-group-start differs from its column head's"],
  ["a start on a cell of a group's second column, in a line", GSB('<td class="is-num" data-amb-group="months">4.0</td>', '<td class="is-num" data-amb-group="months" data-amb-group-start>4.0</td>'), "data-amb-group-start differs from its column head's"],
  ["a start missing from a cell of the foot", GSB('<tfoot><tr><th scope="row">Profit</th><td class="is-num" data-amb-group="months" data-amb-group-start>', '<tfoot><tr><th scope="row">Profit</th><td class="is-num" data-amb-group="months">'), "data-amb-group-start differs from its column head's"],
  ["a cell of another group than its column's, in a line", GSB('<td class="is-num" data-amb-group="months">4.0</td>', '<td class="is-num" data-amb-group="quarters">4.0</td>'), "a cell whose group differs from its column head's"],
  ["a cell of no group in a column of a group", GSB('<td class="is-num" data-amb-group="months">4.0</td>', '<td class="is-num">4.0</td>'), "a cell whose group differs from its column head's"],
  ["a cell of another group than its column's, in the foot", GSB('<tfoot><tr><th scope="row">Profit</th><td class="is-num" data-amb-group="months" data-amb-group-start>2.0</td><td class="is-num" data-amb-group="months">', '<tfoot><tr><th scope="row">Profit</th><td class="is-num" data-amb-group="months" data-amb-group-start>2.0</td><td class="is-num" data-amb-group="halves">'), "a cell whose group differs from its column head's"],
  ["a cell of a group in the column of the line's own heading", GSB('<tr><th scope="row">Tax</th>', '<tr><th scope="row" data-amb-group="months">Tax</th>'), "a group mark on a line's own heading"],
  ["a group mark on a group row", GSB('<th scope="rowgroup" colspan="14"><span>', '<th scope="rowgroup" colspan="14" data-amb-group="months"><span>'), "a group mark on a cell that is no single column's"],
  ["a group mark on the heading of the lines' own column", GSB('<th scope="col">Line, MYR \'000</th>', '<th scope="col" data-amb-group="months">Line, MYR \'000</th>'), "carrying a group mark"],
  ["a column that belongs to no group", GSB('<th scope="col" class="is-num" data-amb-group="quarters">Q2</th>', '<th scope="col" class="is-num">Q2</th>'), "a column of a grouped statement that belongs to no group"],
  ["a group head row with no corner", GSB(GSROW1, "<tr>"), "does not open with the empty corner"],
  ["a group head row with no corner and no cell", treed(GSBASE.replace(GSHEAD1, "<tr></tr>\n")), "does not open with the empty corner"],
  ["a group head row whose corner holds words", GSB(GSROW1, "<tr><td>Line</td>"), "does not open with the empty corner"],
  ["a group head row whose corner is a heading", GSB(GSROW1, '<tr><th scope="col"></th>'), "does not open with the empty corner"],
  ["a group head row whose corner carries a group mark", GSB(GSROW1, '<tr><td data-amb-group="months"></td>'), "does not open with the empty corner"],
  ["a group head row whose corner holds an empty element", GSB(GSROW1, "<tr><td><span></span></td>"), "does not open with the empty corner"],
  ["a group head row whose corner spans two columns", GSB(GSROW1, '<tr><td colspan="2"></td>'), "does not open with the empty corner"],
  ["a group head that is a plain heading", GSB('<th scope="colgroup" colspan="6" data-amb-group="months"', '<th scope="col" colspan="6" data-amb-group="months"'), 'a group head that is not <th scope="colgroup">'],
  ["a group head that is a cell", GSB('<th scope="colgroup" colspan="6" data-amb-group="months" data-amb-group-start>months</th>', '<td colspan="6" data-amb-group="months" data-amb-group-start>months</td>'), 'a group head that is not <th scope="colgroup">'],
  ["a group head with no name", GSB(GSMON, GSMON.replace(">months<", "><")), "a group head with no name"],
  ["a group head with no data-amb-group", GSB(GSMON, GSMON.replace(' data-amb-group="months"', "")), "a group head without data-amb-group:"],
  ["a group head with no data-amb-group-start", GSB(GSMON, GSMON.replace(" data-amb-group-start", "")), "a group head without data-amb-group-start:"],
  ["a colgroup head whose colspan is under its group", GSB('colspan="6" data-amb-group="months"', 'colspan="5" data-amb-group="months"'), "a colgroup head whose colspan reads 5"],
  ["a colgroup head whose colspan is over its group", GSB('colspan="2" data-amb-group="halves"', 'colspan="3" data-amb-group="halves"'), "a colgroup head whose colspan reads 3"],
  ["a colgroup head with no colspan", GSB('colspan="6" data-amb-group="months"', 'data-amb-group="months"'), "a colgroup head whose colspan reads nothing"],
  ["a group head row whose groups are out of the columns' order", GSB(/<th scope="colgroup" colspan="4"[^\n]*?quarters<\/th>/.exec(GSBASE)[0] + /<th scope="colgroup" colspan="2"[^\n]*?halves<\/th>/.exec(GSBASE)[0], /<th scope="colgroup" colspan="2"[^\n]*?halves<\/th>/.exec(GSBASE)[0] + /<th scope="colgroup" colspan="4"[^\n]*?quarters<\/th>/.exec(GSBASE)[0]), "a group head row whose groups are not in the columns' order"],
  ["a group head row that leaves a group out", GSB(/<th scope="colgroup" colspan="1"[^\n]*?year<\/th>/.exec(GSBASE)[0], ""), "a group head row whose groups are not in the columns' order"],
  ["a group head row that names a group twice", GSB(/<th scope="colgroup" colspan="1"[^\n]*?year<\/th>/.exec(GSBASE)[0], '<th scope="colgroup" colspan="1" data-amb-group="year" data-amb-group-start>year</th><th scope="colgroup" colspan="1" data-amb-group="year" data-amb-group-start>year</th>'), "a group head row whose groups are not in the columns' order"],
  ["a group head outside the group head row", GSB('<tr><th scope="col">Line, MYR \'000</th>', '<tr><th scope="colgroup" colspan="1" data-amb-group="year" data-amb-group-start>year</th><th scope="col">Line, MYR \'000</th>'), "a group head outside the group head row"],
  ["column groups with no group head row", treed(GSBASE.replace(GSHEAD1, "")), "column groups with no group head row naming them"],
  ["a head of three rows over column groups", GSB("</thead>", "<tr><th scope=\"col\">Line</th></tr></thead>"), "a head of 3 rows"],
  ["a group head row over columns that carry no groups", treed(GSBASE.replace(/(<\/tr>\n)([\s\S]*)/, (m, a, rest) => a + rest.replace(MARKS, ""))), "a group head row in a table with no column groups: its columns carry no data-amb-group"],
  ["a head that explains itself in a table of column groups", GSB('<th scope="col" class="is-num" data-amb-group="months">M2</th>', '<th scope="col" class="is-num" data-amb-group="months"><span class="amb-explain"><button type="button" class="amb-explain__btn" aria-expanded="false" aria-controls="explain-m2" aria-describedby="explain-m2">M2' + EXGLYPH + '</button><span class="amb-explain__line" id="explain-m2" aria-hidden="true" hidden>The second month of the group, as booked.</span></span></th>'), "a head that explains itself or sorts in a table of column groups"],
  ["a head that sorts in a table of column groups", GSB('<th scope="col" class="is-num" data-amb-group="months">M2</th>', '<th scope="col" class="is-num" data-amb-group="months"><button type="button" class="amb-sort" data-amb-sort="m2">M2' + SMARK + '</button></th>'), "a head that explains itself or sorts in a table of column groups"],
  ["a wide statement whose group row's name is loose words", SG('<span>After operating profit</span>', "After operating profit"), "a group row's name in a wide table with no <span> of its own"],
  ["a wide statement whose group row's name has an element in its span", SG('<span>After operating profit</span>', "<span><b>After operating profit</b></span>"), "a group row's name in a wide table with no <span> of its own"],
  ["a wide statement whose group row's name has words beside its span", SG('<span>After operating profit</span>', "<span>After</span> operating profit"), "a group row's name in a wide table with no <span> of its own"],
  ["a wide statement whose group row's name is in a b and not a span", SG('<span>After operating profit</span>', "<b>After operating profit</b>"), "a group row's name in a wide table with no <span> of its own"],
  ["a wide statement whose group row's name has two spans", SG('<span>After operating profit</span>', "<span>After</span><span>operating profit</span>"), "a group row's name in a wide table with no <span> of its own"],
  /* 0.7.43, G23: the finishing cases (the marks on a table that is no figures table, a subtotal one cell short, the guide's listener in a script after the shell) */
  ["column groups on a wide table that is not a figures table", treed(GSBASE.replace("amb-table--wide amb-table--figures", "amb-table--wide")), "column groups on a wide table that is not a figures table"],
  ["a wide statement in column groups with a subtotal one cell short", GSB('<td class="is-num" data-amb-group="year" data-amb-group-start>2.5</td></tr>', "</tr>"), "a subtotal of 13 cells in a table of 14 columns"],
  ["a wide statement in column groups with the guide's listener in a script after the shell", treed(STMT) + "<script>document.addEventListener(\"amb:change\", function (e) { var seg = e.target.closest(\".amb-segment\"), frame = seg && seg.nextElementSibling; if (!frame || !frame.classList.contains(\"amb-wide\")) return; Array.prototype.forEach.call(frame.querySelectorAll(\"[data-amb-group]\"), function (cell) { var group = cell.getAttribute(\"data-amb-group\"); cell.hidden = e.detail.value !== \"all\" && group !== e.detail.value && group !== \"year\"; }); });</script>", null],
  /* 0.7.47: a table that is a register, in parts. The Parts' register (a group that folds, a brief line, a none row) and the two tables that share their heads, in the work screen */
  ["a register in parts, a brief table with a toggle, a none row and amb-ref", treedRaw(REG47), null],
  ["a register in parts with every part open", RG('aria-expanded="false"', 'aria-expanded="true"'), null],
  ["a register in parts with every part folded", RG('aria-expanded="true"', 'aria-expanded="false"'), null],
  ["a brief line with a spare cell", RG('<td data-label="Day" class="amb-table__bare">04 Nov 2026</td>', '<td data-label="Day" class="amb-table__bare amb-table__spare">04 Nov 2026</td>'), null],
  ["a brief line with a link for its reference", RG(REFB, '<a class="amb-ref" href="#order-ax1-zed">AX1-ZED</a>'), null],
  ["a toggle's part with a subtotal ending it", RG(AXROW, AXROW + AXROW.replace("<tr>", '<tr class="amb-table__subtotal">')), null],
  ["a group row in a table that is not a figures table, any amb-table takes one", report.replace(/(<table class="amb-table amb-table--stack"><caption>What each figure rests on<\/caption>[\s\S]*?<tbody>\n?)<tr>/, '$1<tr class="amb-table__group"><th scope="rowgroup" colspan="3">Notes</th></tr><tr>'), null],
  ["a subtotal in a table that is not a figures table, any amb-table takes one", report.replace(/(<table class="amb-table amb-table--stack"><caption>What each figure rests on<\/caption>[\s\S]*?<tbody>\n?<tr>[\s\S]*?<\/tr>\n?)<tr>/, '$1<tr class="amb-table__subtotal">'), null],
  ["a group row of the register whose colspan is under its columns", RG('<th scope="rowgroup" colspan="6">Coal', '<th scope="rowgroup" colspan="5">Coal'), "a group row's colspan reads 5"],
  /* the toggle: the group row's own button */
  ["a toggle that is a div", RG(TOGO, TOGO.replace("<button", "<div").replace("</button>", "</div>")), "amb-table__toggle on a <div>"],
  ["a toggle with no type", RG(TOGO, TOGO.replace(' type="button"', "")), "a toggle with no type"],
  ["a toggle that submits", RG(TOGO, TOGO.replace('type="button"', 'type="submit"')), 'a toggle with type="submit"'],
  ["a toggle with no aria-expanded", RG(TOGO, TOGO.replace(' aria-expanded="true"', "")), "a toggle whose aria-expanded reads nothing"],
  ["a toggle whose aria-expanded is a word", RG(TOGO, TOGO.replace('aria-expanded="true"', 'aria-expanded="open"')), 'aria-expanded reads "open"'],
  ["a toggle whose aria-expanded is capitalised", RG(TOGO, TOGO.replace('aria-expanded="true"', 'aria-expanded="True"')), 'aria-expanded reads "True"'],
  ["a toggle that controls another part", RG(TOGO, TOGO.replace('aria-controls="orders-oil"', 'aria-controls="orders-gas"')), 'aria-controls reads "orders-gas"'],
  ["a toggle that controls nothing", RG(TOGO, TOGO.replace(' aria-controls="orders-oil"', "")), "a toggle whose aria-controls reads nothing"],
  ["a toggle whose part has no id", RG('<tbody id="orders-oil">', "<tbody>"), "missing, so give the <tbody> an id"],
  ["a toggle that shares its heading with a count", RG(TOGO, TOGO + '<span class="amb-chip">2</span>'), "not the only thing in its group row's heading"],
  ["a toggle that shares its heading with loose words", RG(TOGO, "Oil " + TOGO), "not the only thing in its group row's heading"],
  ["a toggle in a heading that is scope row", RG('<th scope="rowgroup" colspan="6">' + TOGO, '<th scope="row" colspan="6">' + TOGO), "not the only thing in its group row's heading"],
  ["a toggle in a cell of a line", RG(AXROW, AXROW.replace("</tr>", '<td data-label="Day">' + TOGO + "</td></tr>")), "not the only thing in its group row's heading"],
  ["a toggle outside a table", treedRaw('<div class="amb-stack">' + TOGO + "</div>"), "not the only thing in its group row's heading"],
  ["two toggles in one group row", RG(TOGO, TOGO + TOGO), "2 toggles in one group row"],
  ["a toggle on a part with no rows", RG(GASP, GASP.replace(/<\/tr>\n<tr>[\s\S]*<\/tr>\n<\/tbody>/, "</tr>\n</tbody>")), "a toggle on a part with no rows"],
  ["a toggle with no words", RG(TOGO, TOGO.replace(/>Oil[^<]*</, "><")), "a toggle with no words"],
  ["a toggle that holds an icon", RG(TOGO, TOGO.replace("Oil", '<svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg>Oil')), "a toggle that holds more than words"],
  ["a toggle that holds a tag", RG(TOGO, TOGO.replace("Oil", "<b>Oil</b>")), "a toggle that holds more than words"],
  /* the brief line: a stack that has no room draws each line as a Row */
  ["a brief table with no stack", RG("amb-table--stack amb-table--brief", "amb-table--brief"), "amb-table--brief with no amb-table--stack"],
  ["a brief class on a div", RG('<div class="amb-room"><table class="amb-table amb-table--stack amb-table--brief">', '<div class="amb-room"><div class="amb-table--brief"></div><table class="amb-table amb-table--stack amb-table--brief">'), "amb-table--brief on what is no amb-table"],
  ["a brief line with no lead figure", RG(AXROW, AXROW.replace(" amb-table__lead", "")), "a line of a brief table with 0 lead figures"],
  ["a brief line with two lead figures", RG(AXROW, AXROW.replace('<td data-label="Paid, RM" class="is-num">', '<td data-label="Paid, RM" class="is-num amb-table__lead">')), "a line of a brief table with 2 lead figures"],
  ["a brief line with no title", RG(AXROW, AXROW.replace("<th scope=\"row\">", '<td data-label="Order">').replace("</th>", "</td>")), "a line of a brief table with no title"],
  ["a brief line whose title is a column heading", RG(AXROW, AXROW.replace('scope="row"', 'scope="col"')), "a line of a brief table with no title"],
  ["a brief line with two titles", RG(AXROW, AXROW.replace("</tr>", '<th scope="row">Second</th></tr>')), "a line of a brief table with no title"],
  ["a lead figure in a table that is not a brief table", EV('<td data-label="Sold, RM" class="is-num">12,450.50</td>', '<td class="is-num amb-table__lead">12,450.50</td>'), "amb-table__lead on a cell of a table that is not amb-table--brief"],
  ["a bare cell in a table that is not a brief table", EV('<td data-label="Day" class="is-day">04 Nov 2026</td>', '<td class="is-day amb-table__bare">04 Nov 2026</td>'), "amb-table__bare on a cell of a table that is not amb-table--brief"],
  ["a spare cell in a table that is not a brief table", EV('<td data-label="Sold, RM" class="is-num">6,000.00</td>', '<td class="is-num amb-table__spare">6,000.00</td>'), "amb-table__spare on a cell of a table that is not amb-table--brief"],
  ["a bare class on a heading", RG('<th scope="rowgroup" colspan="6">Coal', '<th scope="rowgroup" class="amb-table__bare" colspan="6">Coal'), "amb-table__bare on a <th>"],
  ["a spare class on a div", treedRaw('<div class="amb-table__spare">Oil</div>'), "amb-table__spare on a <div>"],
  ["a lead figure that is also spare", RG(AXROW, AXROW.replace("is-num amb-table__lead", "is-num amb-table__lead amb-table__spare")), "a lead figure that is also bare or spare"],
  ["a lead figure that is also bare", RG(AXROW, AXROW.replace("is-num amb-table__lead", "is-num amb-table__lead amb-table__bare")), "a lead figure that is also bare or spare"],
  /* the none row: a part with nothing in it, one line */
  ["a none row on a div", RG(NONER, '<div class="amb-table__none">No orders on this book in November.</div>'), "amb-table__none on a <div>"],
  ["a none row of two cells", RG(NONER, NONER.replace("</td>", '</td><td colspan="1">None</td>')), "a none row of 2 cells"],
  ["a none row that is a heading cell", RG(NONER, NONER.replace("<td", "<th").replace("</td>", "</th>")), "a none row of 1 cell that is no <td>"],
  ["a none row whose colspan is under the columns", RG(NONER, NONER.replace('colspan="6"', 'colspan="5"')), "a none row's colspan reads 5"],
  ["a none row whose colspan is over the columns", RG(NONER, NONER.replace('colspan="6"', 'colspan="7"')), "a none row's colspan reads 7"],
  ["a none row with no colspan", RG(NONER, NONER.replace(' colspan="6"', "")), "a none row's colspan reads nothing"],
  ["a none row with a tag in its words", RG(NONER, NONER.replace("No orders", "<b>No</b> orders")), "a none row that is not one line of words"],
  ["a none row with no words", RG(NONER, NONER.replace(/>No orders[^<]*</, "><")), "a none row that is not one line of words"],
  ["a none row in the head", RG("</tr></thead>", "</tr>" + NONER + "</thead>"), "a none row in a <thead>"],
  ["a none row outside a table", treedRaw("<div class=\"amb-stack\">" + NONER + "</div>"), "a none row outside an amb-table"],
  /* tables that share their heads: one table where they follow each other, amb-table--even where something else stands between */
  ["two tables with the same heads, set apart and each even", treedRaw(EVEN47), null],
  ["two tables with different heads next to each other", EV(EVBETWEEN + "\n", "").replace(/(<caption>Gas, November 2026<\/caption>[\s\S]*?<th scope="col" class="is-num">)Sold, RM/, "$1Paid, RM"), null],
  ["two tables with one head each, next to each other", treedRaw('<table class="amb-table"><thead><tr><th scope="col">Item</th></tr></thead><tbody><tr><td>One</td></tr></tbody></table>\n<table class="amb-table"><thead><tr><th scope="col">Item</th></tr></thead><tbody><tr><td>Two</td></tr></tbody></table>'), null],
  ["two tables with the same heads, one standing in a card of its own", treedRaw(EVEN47.replace(EVBETWEEN + "\n", "").replace("<table class=\"amb-table amb-table--stack amb-table--even\"><caption>Gas", '<div class="amb-pane"><table class="amb-table amb-table--stack amb-table--even"><caption>Gas').replace(/<\/table>$/, "</table></div>")), null],
  ["two tables with the same heads that follow each other, neither even", treedRaw(EVPLAIN(EVEN47.replace(EVBETWEEN + "\n", ""))), "WARN stand next to each other", "set apart from it"],
  ["two tables with the same heads and a heading between them", EV(EVBETWEEN, '<h3 class="amb-section">Gas</h3>'), "WARN stand next to each other"],
  ["two tables with the same heads, each in a room of its own, that follow each other", treedRaw('<div class="amb-room">' + EVEN47.replace(EVBETWEEN + "\n", "").replace("</table>\n<table", '</table></div>\n<div class="amb-room"><table') + "</div>"), "WARN stand next to each other"],
  ["two tables with the same heads that follow each other, both even", EV(EVBETWEEN + "\n", ""), "WARN make them one table, a <tbody> to each part", "set apart from it"],
  ["two tables with the same heads in other letters that follow each other", treedRaw(EVEN47.replace(EVBETWEEN + "\n", "").replace(/(<caption>Gas[\s\S]*?<thead><tr>)(.*?)(<\/tr><\/thead>)/, (m, a, b, c) => a + b.replace(/>([^<]+)</g, (x, t) => ">" + t.toUpperCase() + "<") + c)), "WARN stand next to each other"],
  ["two tables with the same heads, set apart, neither even", treedRaw(EVPLAIN(EVEN47)), "WARN set apart from it, with no amb-table--even"],
  ["two tables with the same heads, set apart, the second not even", treedRaw(EVA + EVBETWEEN + EVPLAIN(EVB)), "WARN with no amb-table--even"],
  ["two tables with the same heads, set apart, the first not even", treedRaw(EVPLAIN(EVA) + EVBETWEEN + EVB), "WARN with no amb-table--even"],
  ["two tables with the same heads, set apart by a table of other heads, neither even", treedRaw(EVPLAIN(EVEN47).replace(EVBETWEEN, '<table class="amb-table"><thead><tr><th scope="col">Book</th><th scope="col">Parts</th></tr></thead><tbody><tr><th scope="row">Oil</th><td>2</td></tr></tbody></table>')), "WARN set apart from it, with no amb-table--even"],
  ["an even class on a div", treedRaw('<div class="amb-table--even"></div>'), "amb-table--even on what is no amb-table"],
  ["a day column in a table that is not even", treedRaw('<table class="amb-table"><thead><tr><th scope="col">Order</th><th scope="col" class="is-day">Day</th></tr></thead><tbody><tr><th scope="row">AX1-ZED</th><td class="is-day">04 Nov 2026</td></tr></tbody></table>'), "is-day on a cell of a table that is not amb-table--even"],
  ["a day class on a paragraph", treedRaw('<p class="is-day">04 Nov 2026</p>'), "is-day on a <p>"],
  /* amb-ref: a reference that opens its record, words in a button or a link */
  ["a reference that is a span", RG(REFB, '<span class="amb-ref">AX1-ZED</span>'), "amb-ref on a <span>"],
  ["a reference button with no type", RG(REFB, REFB.replace(' type="button"', "")), "a reference with no type"],
  ["a reference button that submits", RG(REFB, REFB.replace('type="button"', 'type="submit"')), 'a reference with type="submit"'],
  ["a reference link with no href", RG(REFB, '<a class="amb-ref">AX1-ZED</a>'), "a reference that is a link with no href"],
  ["a reference with an icon in it", RG(REFB, REFB.replace(">AX1-ZED", '><svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg>AX1-ZED')), "a reference that is not words alone"],
  ["a reference with a tag in it", RG(REFB, REFB.replace(">AX1-ZED<", "><b>AX1-ZED</b><")), "a reference that is not words alone"],
  ["a reference with no words", RG(REFB, REFB.replace(">AX1-ZED<", "><")), "a reference that is not words alone"],
  ["a reference outside a table", treedRaw('<button type="button" class="amb-ref">DO-1042</button>'), null],
  /* 0.7.47, Fable's review, finding 2: a wide table is no part of the same-heads rule (it keeps its columns in its own frame, sized by what they hold, and a statement in column groups has two head rows) */
  ["a wide board beside another with the same heads, set apart", treedRaw(WIDEBOARD), null],
  ["two wide statements in column groups for the same periods, one after the other", treedRaw(GSBASE + "\n" + GSBASE.replaceAll("gs-cap", "gs-cap2")), null],
  ["an even class on a wide table", treedRaw(WIDEBOARD.replace('<table class="amb-table amb-table--wide">', '<table class="amb-table amb-table--wide amb-table--even">')), "amb-table--even on a wide table"],
  ["an even class on a wide statement in column groups", treedRaw(GSBASE.replace('<table class="amb-table amb-table--wide amb-table--figures">', '<table class="amb-table amb-table--wide amb-table--figures amb-table--even">')), "amb-table--even on a wide table"],
  /* the review's finding 3: below 720px an even table of three columns or more with a figure or a day in it stacks, or the words are left a sliver */
  ["an even table of three columns with a figure and a day and no stack", EV('<table class="amb-table amb-table--stack amb-table--even"><caption>Oil', '<table class="amb-table amb-table--even"><caption>Oil'), "an even table of 3 columns with a figure or a day in it and no amb-table--stack"],
  ["an even table of two columns with a figure and no stack", treedRaw('<table class="amb-table amb-table--even"><thead><tr><th scope="col">Order</th><th scope="col" class="is-num">Sold, RM</th></tr></thead><tbody><tr><th scope="row">AX1-ZED</th><td class="is-num">1.00</td></tr></tbody></table>'), null],
  ["an even table of three columns of words and no stack", treedRaw('<table class="amb-table amb-table--even"><thead><tr><th scope="col">Order</th><th scope="col">Book</th><th scope="col">Stage</th></tr></thead><tbody><tr><th scope="row">AX1-ZED</th><td>Oil</td><td>Placed</td></tr></tbody></table>'), null],
  /* the review's finding 5: a wide table's group row keeps its name in a span, so a toggle cannot stand in one, and the refusal says so, once */
  ["a toggle in a wide table", treedRaw(GSBASE.replace("<span>After margin</span>", '<button class="amb-table__toggle" type="button" aria-controls="gs-after" aria-expanded="true">After margin</button>').replace('<tbody>\n<tr class="amb-table__group">', '<tbody id="gs-after">\n<tr class="amb-table__group">')), "a toggle in a wide table", "no <span> of its own"],
  /* the review's finding 6: a figures table in a room asks for its basis straight after the room */
  ["a financial table in a room, its basis straight after the room", T19(ST19, '<div class="amb-room">' + ST19.replace("</table>\n", "</table></div>\n")), null],
  ["a financial table in a room with no basis after the room", T19(ST19, '<div class="amb-room">' + ST19.replace("</table>\n", "</table></div>\n").replace('<p class="amb-basis">', '<p class="amb-prose">')), "straight after the room's </div>"],
  /* the review's finding 7: an id belongs to one element, so two parts cannot share one */
  ["a toggle whose part's id another part carries", RG(GASP, GASP.replace('id="orders-gas"', 'id="orders-oil"').replace('aria-controls="orders-gas"', 'aria-controls="orders-oil"')), "another element carries too"],
  /* the review's finding 8: a none row says its part has nothing in it, so no line stands beside it */
  ["a none row beside a line", RG(NONER, NONER + AXROW), "a none row beside 1 line"],
  ["a none row between two lines", RG(NONER, AXROW + NONER + AXROW), "a none row beside 2 lines"],
  /* rule 14: the mood follows the hour only by data-amb-hour beside a shell's mood, never beside slate, never on a part that keeps its own */
  ["the hour beside the shell's mood", HR(report, SHELL, SHELL.replace(">", " data-amb-hour>")), null],
  ["the hour on a shell with no mood", HR(report, SHELL, '<div class="amb-shell" data-amb-hour>'), "which has no data-mood"],
  ["the hour on a screen, not its shell", HR(report, '<main class="amb-screen">', '<main class="amb-screen" data-amb-hour>'), "only a shell turns with the hour"],
  ["the hour on a slide's own mood, not the deck's shell", HR(deck, '<section class="amb-slide" data-mood="lagoon">', '<section class="amb-slide" data-mood="lagoon" data-amb-hour>'), "only a shell turns with the hour"],
  ["the hour beside slate", HR(report, SHELL, '<div class="amb-shell" data-mood="slate" data-amb-hour>'), "slate is the system at rest and never turns"],
  ["the hour on a chip", HR(report, '<span class="amb-chip amb-chip--pos">Proceed', '<span class="amb-chip amb-chip--pos" data-mood="flare" data-amb-hour>Proceed'), "a chip keeps the mood it is given"],
  ["the hour on a thumb", HR(work, TP, '<span class="amb-thumb" data-mood="flare" data-amb-hour aria-hidden="true">TP</span>'), "a thumb keeps the mood it is given"],
  ["the hour on a card", HR(report, '<main class="amb-screen">', '<main class="amb-screen"><div class="amb-card" data-mood="flare" data-amb-hour></div>'), "a card keeps the mood it is given"],
  /* 0.7.54: a time that ages: a <time> with the moment whole and its offset, bare or plain, with words, and a limit of whole minutes beside it */
  ["an age in the hero", AT(), null],
  ["an age written ago, its moment in Z with seconds, and a limit", AG('<time datetime="2026-12-05T03:02:09Z" data-amb-age="ago" data-amb-stale="30">just now</time>'), null],
  ["an age written plain, its moment to the millisecond, and a limit of a day", AG('<time datetime="2026-12-05T11:02:09.250+08:00" data-amb-age="plain" data-amb-stale="1440">under a minute</time>'), null],
  ["an age on a span", AG("<span data-amb-age>just now</span>"), "an age is a <time>"],
  ["an age on a paragraph's own words", HR(report, '<p class="amb-hero__time">', '<p class="amb-hero__time" data-amb-age>'), "an age is a <time>"],
  ["an age with no datetime", AG("<time data-amb-age>just now</time>"), "an age with no datetime"],
  ["an age with an empty datetime", AG('<time datetime="" data-amb-age>just now</time>'), "an age with no datetime"],
  ["an age with no offset", AG('<time datetime="2026-12-05T11:02" data-amb-age>just now</time>'), "write the moment whole, with its offset"],
  ["an age with a day alone", AG('<time datetime="2026-12-05" data-amb-age>just now</time>'), "write the moment whole, with its offset"],
  ["an age on a month that is not one", AG('<time datetime="2026-13-05T11:02+08:00" data-amb-age>just now</time>'), "write the moment whole, with its offset"],
  ["an age with words for its moment", AG('<time datetime="today" data-amb-age>just now</time>'), "write the moment whole, with its offset"],
  ["an age written some other way", AT('data-amb-age="short"'), 'data-amb-age="short": write it bare'],
  ["an age with no words", AT("data-amb-age", ""), "an age with no words"],
  ["an age with only spaces for words", AT("data-amb-age", "  "), "an age with no words"],
  ["an age in an item's short age", HR(work, '<span class="amb-row__age">12 min</span>', '<span class="amb-row__age"><time datetime="2026-12-05T11:02+08:00" data-amb-age="plain">12 min</time></span>'), "data-amb-age in an item's age"],
  ["a limit with no age", AT('data-amb-stale="30"'), "with no data-amb-age"],
  ["a limit of nought", AT('data-amb-age data-amb-stale="0"'), 'data-amb-stale reads "0"'],
  ["a limit over a day", AT('data-amb-age data-amb-stale="1441"'), 'data-amb-stale reads "1441"'],
  ["a limit in words", AT('data-amb-age data-amb-stale="ten"'), 'data-amb-stale reads "ten"'],
  ["a limit in parts of a minute", AT('data-amb-age data-amb-stale="2.5"'), 'data-amb-stale reads "2.5"'],
  ["a limit written bare", AT("data-amb-age data-amb-stale"), 'data-amb-stale reads ""'],
  /* 0.7.54: what a page keeps across a reload: data-amb-keep, bare, on a <details> or a sheet with an id of its own */
  ["a kept fold and a kept sheet", KP(), null],
  ["a kept table of a chart's figures", HR(dash, '<details class="amb-chart__figures">', '<details class="amb-chart__figures" id="figures-1" data-amb-keep>'), null],
  ["a kept fold with no id", KP(KFOLD.replace(' id="sizes"', "")), "a kept fold with no id"],
  ["a kept fold with an empty id", KP(KFOLD.replace('id="sizes"', 'id=""')), "a kept fold with no id"],
  ["a kept fold whose id another element carries", KP(KFOLD.replace('id="sizes"', 'id="sheet-otp"')), `the kept fold's id "sheet-otp" is carried by 2 elements`],
  ["a kept sheet with no id", KP(KFOLD, KSHEET.replace(' id="sheet-otp"', "")), "a kept sheet with no id"],
  ["a kept fold written with a value", KP(KFOLD.replace("data-amb-keep", 'data-amb-keep="open"')), 'data-amb-keep="open": it is written bare'],
  ["a kept foot", HR(work, '<div class="amb-foot">', '<div class="amb-foot" id="the-foot" data-amb-keep>'), "only what opens and shuts is kept"],
  ["a kept screen", HR(report, '<main class="amb-screen">', '<main class="amb-screen" id="the-screen" data-amb-keep>'), "only what opens and shuts is kept"],
  /* 0.7.54: a ring that breathes: is-live on a ringed thumb, in a row whose second line says it is at work in amb-pos, or in a sheet's head */
  ["a live ring in a working row", LV(), null],
  ["a live ring with no kind, in its hairline", LV(RING("amb-thumb amb-thumb--ring amb-thumb--round amb-thumb--sm is-live")), null],
  ["a live ring in a sheet's head", HR(work, OTPH, OTPH.replace("<h2", HEADRING + "<h2")), null],
  ["a live ring with no word in its row", LV(RING(), "Counting the pocket"), "a live ring in a row whose second line says nothing in amb-pos"],
  ["a live ring whose word is a warning", LV(RING(), '<span class="amb-warn">Quiet</span>, no sign for 14 min'), "a live ring in a row whose second line says nothing in amb-pos"],
  ["a live ring whose word in amb-pos is empty", LV(RING(), '<span class="amb-pos"></span>Working, counting the pocket'), "a live ring in a row whose second line says nothing in amb-pos"],
  ["a live ring whose word stands in its title", LV(RING(), "Counting the pocket", '<span class="amb-pos">Working</span> on Harbour Savings'), "a live ring in a row whose second line says nothing in amb-pos"],
  ["a live ring in a sheet's body", HR(work, OTPB, OTPB + HEADRING), "a live ring outside a row and a sheet's head"],
  ["is-live on a thumb with no ring", LV(RING("amb-thumb amb-thumb--round amb-thumb--sm is-live")), "is-live on <span class=\"amb-thumb amb-thumb--round amb-thumb--sm is-live\">: it marks the ringed thumb"],
  ["is-live on a ring that is not a thumb", LV(RING("amb-thumb--ring amb-kind-4 is-live")), "is-live on <span class=\"amb-thumb--ring amb-kind-4 is-live\">: it marks the ringed thumb"],
  ["is-live on the row", HR(LV(), '<li class="amb-row amb-row--meter">', '<li class="amb-row amb-row--meter is-live">'), "is-live on <li class=\"amb-row amb-row--meter is-live\">: it marks the ringed thumb"],
  ["is-live on the word", LV(RING("amb-thumb amb-thumb--ring amb-thumb--round amb-thumb--sm amb-kind-4"), '<span class="amb-pos is-live">Working</span>, counting the pocket'), "is-live on <span class=\"amb-pos is-live\">: it marks the ringed thumb"],
];
/* 0.7.58: G25 a date with a step and Today, G26 a second line under a line's name, G28 a column of controls heard by name */
const DATE25 = cut(/<div class="amb-field"><label class="amb-field__label" for="part-date">[\s\S]*?<\/span><\/span><\/div>/);
const d25 = (a, b) => { const t = DATE25.replace(a, b); if (t === DATE25 && a !== b) throw new Error("not in the date: " + a); return r21(t); };
const TBL26 = cut(/<table class="amb-table amb-table--stack"><caption>Lots to land<\/caption>[\s\S]*?<\/table>/);
const t26 = (a, b) => { const t = TBL26.replace(a, b); if (t === TBL26 && a !== b) throw new Error("not in the table: " + a); return r21(t); };
CASES.push(
  ["a date with a step and Today, as it stands", d25("", ""), null],
  ["a date with no Today", d25('<button type="button" class="amb-date__today">Today</button>', ""), "a date's controls are a day earlier, a day later and Today"],
  ["a date's steps the wrong way round", d25('data-amb-day="-1" aria-label="A day earlier"', 'data-amb-day="1" aria-label="A day earlier"'), "a date's controls are a day earlier, a day later and Today"],
  ["a date's step with no name", d25(' aria-label="A day later"', ""), "a date's controls are a day earlier, a day later and Today"],
  ["a date's Today in other words", d25(">Today</button>", ">Now</button>"), "a date's controls are a day earlier, a day later and Today"],
  ["a date's step as a link", d25('<button type="button" class="amb-date__step" data-amb-day="1" aria-label="A day later">', '<a class="amb-date__step" data-amb-day="1" aria-label="A day later" href="#x">').replace(/(<use href="#amb-chevron"\/><\/svg>)<\/button>(<button type="button" class="amb-date__today">)/, "$1</a>$2"), "a date's controls are a day earlier, a day later and Today"],
  ["a date round a text field", d25('type="date"', 'type="text"'), "a date is the date field, then its controls"],
  ["a date with a hint inside it", d25('<span class="amb-date__acts">', '<span class="amb-field__hint">Mostly today.</span><span class="amb-date__acts">'), "a date is the date field, then its controls"],
  ["a date's field with no id", d25(' id="part-date"', ""), "a date's field with no id"],
  ["a date's Today outside a date", r21('<button type="button" class="amb-date__today">Today</button>'), "amb-date__today outside a date's own controls"],
  ["a date's controls outside a date", r21('<span class="amb-date__acts"><button type="button" class="amb-date__today">Today</button></span>'), "amb-date__acts outside a date's own controls"],
  ["a table with a line's second line and a head heard by name, as it stands", t26("", ""), null],
  ["a line's name with two second lines", t26("RM 38.00 a unit</span>", 'RM 38.00 a unit</span><span class="amb-table__sub">In the Port store</span>'), "a line's name with 2 second lines"],
  ["a line's second line before its name", t26('12 Nov 2026<span class="amb-table__sub">Harbour Salt Co, RM 38.00 a unit</span>', '<span class="amb-table__sub">Harbour Salt Co, RM 38.00 a unit</span>12 Nov 2026'), "a second line under a line's name that is not the last thing in its heading"],
  ["a line's second line that is a figure alone", t26("Harbour Salt Co, RM 38.00 a unit", "RM 38.00"), "a second line under a line's name that is a figure alone"],
  ["an empty column head", t26('<th scope="col"><span class="amb-vh">Actions</span></th>', '<th scope="col"></th>'), "an empty column head"],
  ["a column head of a space alone", t26('<th scope="col"><span class="amb-vh">Actions</span></th>', '<th scope="col">&nbsp;</th>'), "an empty column head"],
  ["a date that no label names", d25(' for="part-date"', ' for="part-other"'), "a date's field that no label names"],
  ["a disabled date with open controls", d25('value="2026-11-10"', 'value="2026-11-10" disabled'), "a date whose controls are not disabled with its field"],
  ["a disabled date, its controls disabled with it", d25('value="2026-11-10"', 'value="2026-11-10" disabled').replace(/<button type="button" class="amb-date__(step|today)"/g, '<button type="button" disabled class="amb-date__$1"'), null],
  ["an open date with a control disabled", d25('<button type="button" class="amb-date__today">', '<button type="button" class="amb-date__today" disabled>'), "a date whose controls are not disabled with its field"],
  ["an empty column head with no scope", t26('<th scope="col"><span class="amb-vh">Actions</span></th>', "<th></th>"), "an empty column head"],
);
let wrong = 0;
const ONLY = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].toLowerCase() : "", RUN = ONLY ? CASES.filter((c) => c[0].toLowerCase().includes(ONLY)) : CASES;
const STANDING = RUN.filter((c) => c[2] === null).length, WARNED = RUN.filter((c) => c[2] && c[2].startsWith("WARN ")).length;
for (const [name, html, expect, absent] of RUN) {
  const f = resolve(WORK, "case.body.html");
  writeFileSync(f, html, "utf8");
  let out = "", ok = true;
  try { out = execFileSync(process.execPath, [resolve(ROOT, "scripts", "build-page.mjs"), f, resolve(WORK, "case.html"), "Case"], { encoding: "utf8" }); } catch (e) { ok = false; out = e.stdout; }
  const fails = out.split("\n").filter((l) => l.includes("FAIL") && !l.includes("to put right"));
  const warns = out.split("\n").filter((l) => l.includes("WARN") && !l.includes("that a later version"));
  const good = expect === null ? ok && !warns.length : expect.startsWith("WARN ") ? ok && warns.some((l) => l.includes(expect.slice(5))) && (!absent || !warns.some((l) => l.includes(absent))) : !ok && fails.some((l) => l.includes(expect)) && (!absent || !fails.some((l) => l.includes(absent))) && ![report, plan, dash, deck, paper, work, stay, sys].includes(html);
  if (!good) wrong++;
  if (!good || process.argv.includes("--all")) console.log(`  ${good ? "ok   " : "FAIL "} ${name}: ${ok ? "built" + (warns.length ? ", " + warns.length + " warning(s): " + warns.map((l) => l.replace("  WARN  ", "").slice(0, 150)).join(" || ") : "") : fails.length + " refusal(s): " + fails.map((l) => l.replace("  FAIL  ", "").slice(0, 150)).join(" || ")}`);
}
/* 0.7.57: a page built for the Artifact tool opens with the doctype the tool knows a page by, and still has no html, head or body */
if (!ONLY || "artifact".includes(ONLY)) {
  const f = resolve(WORK, "case.body.html"), out = resolve(WORK, "artifact.html");
  writeFileSync(f, report, "utf8");
  execFileSync(process.execPath, [resolve(ROOT, "scripts", "build-page.mjs"), f, out, "Case", "--artifact"], { encoding: "utf8" });
  const page = readFileSync(out, "utf8"), good = page.startsWith("<!DOCTYPE html>\n") && !/<(html|head|body)\b/i.test(page.replace(/<(style|script)>[\s\S]*?<\/\1>/g, ""));
  if (!good) wrong++;
  console.log(`  ${good ? "ok   " : "FAIL "} a page built with --artifact opens with <!DOCTYPE html> and has no html, head or body: it opens "${page.slice(0, 24).replace(/\n/g, " ")}"`);
}
rmSync(WORK, { recursive: true });
console.log(wrong ? `  FAIL  ${wrong} of ${RUN.length} cases did not go as expected` : `  ok    ${RUN.length} cases: the ${STANDING} pages that stand build, ${WARNED ? WARNED + " build and warn by name, " : ""}and each of ${RUN.length - STANDING - WARNED} faults is refused by name`);
process.exit(wrong ? 1 : 0);
