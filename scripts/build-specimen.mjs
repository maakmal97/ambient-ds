#!/usr/bin/env node
/* build-specimen.mjs: writes specimen/index.html, the page that shows the system whole.
 *
 * The page is an Ambient app: one shell, a screen that scrolls, a dock of five tabs that stands
 * up as a rail from 960px. Each screen of Money QR and the vault stands in a frame of its own,
 * which is a shell 390px wide, so it lays out as a phone at any width of page. Markup only: no
 * inline script, no inline style, no style attribute, nothing from another origin. Sample names
 * are invented; no real institution or person is in it. */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { KINDS as KIND_LADDER } from "../src/palette.mjs";
import { APPS } from "./app-icons.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (...p) => readFileSync(resolve(ROOT, ...p), "utf8").replace(/\r\n/g, "\n");
const VERSION = JSON.parse(read("package.json")).version;
const CONTRAST = JSON.parse(read("docs", "contrast.json"));
const MAP = JSON.parse(read("docs", "component-map.json"));
const SPRITE = read("src", "icons.svg").trim();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---- small pieces ---- */
const ic = (n, c = "") => `<svg class="amb-icon${c ? " " + c : ""}" aria-hidden="true"><use href="#amb-${n}"/></svg>`;
const thumb = (t, mood, c = "") => `<span class="amb-thumb${c ? " " + c : ""}"${mood ? ` data-mood="${mood}"` : ""} aria-hidden="true">${t}</span>`;
const text = (title, sub, extra = "") => `<span class="amb-row__text"><span class="amb-row__title">${title}</span>${sub ? `<span class="amb-row__sub">${sub}</span>` : ""}${extra}</span>`;
const circle = (icon, label, c = "", attrs = "") => `<button type="button" class="amb-circle${c ? " " + c : ""}" aria-label="${label}"${attrs ? " " + attrs : ""}>${ic(icon)}</button>`;
/* a plate row: o.raw is what Copy puts on the clipboard when the value is shown spaced or with its
   currency (a bank's field takes neither); o.words sets a name in the page's face, not the mono */
const plateRow = (label, value, copy = true, o = {}) => {
  const inner = `<span class="amb-plate__text"><span class="amb-plate__label">${label}</span><span class="amb-plate__value${o.words ? " amb-plate__value--words" : ""}">${value}</span></span>`;
  return copy ? `<button type="button" class="amb-plate__row" data-amb-copy="${o.raw || ""}">${inner}<span class="amb-plate__act">Copy</span></button>` : `<div class="amb-plate__row">${inner}</div>`;
};
const code = (label) => `<figure class="amb-codeframe"><div class="amb-codeframe__field"><canvas class="spec-code" role="img" aria-label="A specimen pattern, not a payable code"></canvas></div><figcaption class="amb-codeframe__caption">${label}</figcaption></figure>`;
/* every part and screen drawn here is also kept as data, so the Design System artifact on Claude
   is built from this same markup and never retyped (scripts/build-artifact.mjs) */
export const PARTS = [], FRAMES = [];
const frame = (caption, attrs, body, c = "") => { FRAMES.push({ caption, attrs, body, wide: !!c }); return `<figure class="spec-frame${c ? " " + c : ""}"><div class="amb-shell${c ? " amb-shell--rail" : ""}" ${attrs}>${body}</div><figcaption>${caption}</figcaption></figure>`; };
/* after: what stands after the shell for this part alone (an agenda's sheets), given with its markup on its component page */
const part = (title, note, stage, c = "", after = "") => { PARTS.push({ title, note, stage, c, after }); return `<h3 class="spec-h3">${title}</h3><p class="spec-note">${note}</p><div class="spec-stage${c ? " " + c : ""}">${stage}</div>`; };
/* a second stage under a part already named */
const more = (title, stage, c = "", after = "") => { PARTS.push({ title, note: "", stage, c, after }); return `<div class="spec-stage${c ? " " + c : ""}">${stage}</div>`; };

const ACCOUNTS = [
  { t: "MB", name: "Meridian Bank", tag: "Current account", mood: "lagoon", amount: "MYR 64,200.00", mark: true },
  { t: "HS", name: "Harbour Savings", tag: "Savings pocket", mood: "lagoon", amount: "MYR 28,400.00", mark: true },
  { t: "KW", name: "Kite Wallet", tag: "E-wallet float", mood: "lagoon", amount: "MYR 4,614.80" },
  { t: "TP", name: "Tide Pay Business", tag: "Merchant account", mood: "dusk", amount: "MYR 43,000.00", mark: true },
  { t: "AC", name: "Atlas Card Services", tag: "Bill payments", mood: "flare", amount: "MYR 2,635.20" },
];

/* ---- Moods ---- */
const KINDS = ["kind-1", "kind-2", "kind-3", "kind-4", "kind-5", "kind-6"];
const SWATCHES = ["base", "surface", "well", "mesh-1", "mesh-2", "mesh-3", "ink", "ink-2", "ink-3", "line-field", "accent", "pos", "neg", "warn", "series-1", "series-2", "series-3", "series-4", ...KINDS];
const INKS = ["ink", "ink-2", "ink-3", "accent", "pos", "neg", "warn", "line-field", "series-1", "series-2", "series-3", "series-4", ...KINDS];
function moodPanel(key, mode) {
  const m = CONTRAST.moods[key], d = m[mode];
  const lows = INKS.map((fg) => d.pairs.filter((p) => p.fg === fg).sort((a, b) => a.ratio - b.ratio)[0]);
  return `<article class="amb-pane spec-mood" data-theme="${mode}" data-mood="${key}">
<div class="amb-mesh spec-mood__mesh"><span>${m.name}, ${mode}</span><span class="amb-chip amb-chip--glass">text ${d.lowestText}:1 or better</span></div>
<div class="spec-sws">${SWATCHES.map((s) => `<span class="spec-sw spec-sw--${s}">${s}<code>${d.tokens[s]}</code></span>`).join("")}</div>
<table class="amb-table"><thead><tr><th>Ink</th><th>Its lowest, and where</th><th class="is-num">Ratio</th></tr></thead><tbody>
${lows.map((p) => `<tr><td>${p.fg}</td><td>${p.bg}</td><td class="is-num">${p.ratio.toFixed(2)}</td></tr>`).join("\n")}
</tbody></table>
</article>`;
}
/* 0.7.53, an accent a mood: what wears it (a link, the accent pill, a switch that is on, a meter's fill, a sparkline),
   with its colour, its lowest as text and the nearest it comes to a state, for any eye */
function accentPanel(key, mode) {
  const d = CONTRAST.moods[key][mode], name = CONTRAST.moods[key].name;
  const low = d.pairs.filter((p) => /^accent\b/.test(p.fg) && p.min === CONTRAST.floors.text).sort((a, b) => a.ratio - b.ratio)[0];
  const seen = d.eyes.filter((p) => p.fg === "accent"), lit = seen.filter((p) => p.ratio >= p.min), hued = seen.filter((p) => p.ratio < p.min);
  const state = [lit.length ? `${Math.min(...lit.map((p) => p.ratio)).toFixed(2)}:1 or more by lightness` : "", hued.length ? `${Math.min(...hued.map((p) => p.de))} or more in CIEDE2000 where they share a lightness` : ""].filter(Boolean).join(", or ");
  return `<article class="amb-pane spec-mood" data-theme="${mode}" data-mood="${key}"><h4 class="amb-pane__title">${name}, ${mode}</h4>
<p class="spec-note">Read the <a class="amb-ref" href="#moods">${name} accent</a>, <code>${d.tokens.accent}</code>.</p>
<div class="spec-row"><button type="button" class="amb-pill amb-pill--accent">Save</button><input type="checkbox" role="switch" class="amb-switch" checked aria-label="${name} in ${mode}: on"></div>
<progress class="amb-meter" max="10" value="6" aria-label="6 of 10, ${name} in ${mode}"></progress>
<div class="amb-tiles"><div class="amb-tile"><span class="amb-tile__label">In, October</span><span class="amb-tile__figure"><span class="amb-unit">MYR</span> 18,420.00</span><svg class="amb-tile__spark" viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,28 20,24 40,26 60,14 80,18 100,8 120,10"/></svg></div></div>
<p class="spec-note">As text ${low.ratio.toFixed(2)}:1 or better. From pos, neg and warn, for every eye: ${state}.</p></article>`;
}
const pairs = Object.values(CONTRAST.moods).reduce((n, m) => n + m.light.pairs.length + m.dark.pairs.length, 0);
const tally = (d) => MAP.filter((x) => x.decision === d).length;

const moods = `<section id="moods" class="spec-anchor">
<h2 class="amb-section">Moods <span class="amb-section__note">four, each in light and dark</span></h2>
<div class="spec-block">
<p class="spec-note">A mood is four seeds from the reference: a deep tone, two ribbons and a core of light. The build keeps each seed's hue and moves only its lightness, until the ink reads on it at 4.5:1 or better. Light is the page as drawn; dark follows the device, on a twilight ground that is never black.</p>
<table class="amb-table amb-table--stack"><thead><tr><th>Mood</th><th>In the reference</th><th>In Money QR</th><th>In the vault</th></tr></thead><tbody>
${Object.values(CONTRAST.moods).map((m) => `<tr><td data-label="Mood"><strong>${m.name}</strong></td><td data-label="In the reference">${m.was}</td><td data-label="In Money QR">${m.saltqr}</td><td data-label="In the vault">${m.vault}</td></tr>`).join("\n")}
</tbody></table>
<p class="spec-note">${pairs} pairs of colour are measured on every build, and a pair under its floor stops the build. Each panel below shows a mood's colours and, for every ink, the lowest ratio it reaches on any ground it may sit on.</p>
<div class="spec-grid">
${Object.keys(CONTRAST.moods).flatMap((k) => ["light", "dark"].map((mode) => moodPanel(k, mode))).join("\n")}
</div>
${part("The hour", "A page stands on its mood: a document, a dashboard, a place and the ground round a paper on the mood's wash, its headline on the mood's flood fading into it, its tiles glass; an app's screen asks for the same with amb-screen--wash. A shell that carries data-amb-hour beside its data-mood follows the hour, as Money QR does: Dusk turns to Lagoon at 05:00, Lagoon to Flare at 16:00 and Flare to Dusk at 19:00, each blended over an hour. src/hour.js reads the clock and sets data-amb-now (the mood at rest, or the two in a blend) and data-amb-turn (the minute into the blend) on the page's root; the stylesheet does the rest, so print and a page with no script keep the mood written, and Slate never turns. The three washes of the day, side by side, each with a tile of glass on it:",
  `<div class="spec-grid">${[["lagoon", "Lagoon", "05:00 to 16:00", "From Dusk over the hour from 05:00"], ["flare", "Flare", "16:00 to 19:00", "From Lagoon over the hour from 16:00"], ["dusk", "Dusk", "19:00 to 05:00", "From Flare over the hour from 19:00"]]
    .map(([k, name, when, turn]) => `<div class="spec-stage spec-stage--mesh amb-screen--wash" data-mood="${k}"><div class="amb-tiles"><div class="amb-tile"><span class="amb-tile__label">${name}</span><span class="amb-tile__figure">${when}</span><span class="amb-tile__delta amb-muted">${turn}</span></div></div></div>`).join("\n")}</div>`, "spec-stage--col")}
${part("The accent", "Each mood has its own accent: Lagoon a teal at its own hue, Flare an orchid, Dusk a violet, and Slate the blue that was every mood's before 0.7.53. Each keeps its seed's hue and moves in lightness only as far as it reads as text on its mood's grounds, so it turns with the hour like the rest, and it is held apart from pos, neg and warn by lightness or, where they share one, by hue, for normal vision, a deuteranope and a protanope. The ink on an accent is one a mode. What wears it, in each mood and mode:",
  `<div class="spec-grid">\n${Object.keys(CONTRAST.moods).flatMap((k) => ["light", "dark"].map((mode) => accentPanel(k, mode))).join("\n")}\n</div>`, "spec-stage--col")}
</div>
</section>`;

/* ---- Scale ---- */
const TYPE = [["display", "48", "An amount being entered"], ["large", "34", "A page's title"], ["title1", "28", "The hero"], ["title2", "22", "A tile's figure"],
  ["title3", "20", "A section"], ["body", "17", "Running text, a plate's value"], ["callout", "16", "A row's title, a button, a field"],
  ["subhead", "15", "A blurb, a table"], ["footnote", "13", "A row's second line, a hint"], ["caption", "12", "A time, a tab, an eyebrow. The floor."]];
const scale = `<section id="scale" class="spec-anchor">
<h2 class="amb-section">Scale <span class="amb-section__note">type, corners, glass, app icons, motion</span></h2>
<div class="spec-block">
<p class="spec-note">The type is the system's own face on each device, so no font is shipped: San Francisco on a Mac and an iPhone, Segoe UI on Windows, Roboto on Android. Nothing is set under 12px, and no field under 16px.</p>
<table class="amb-table amb-table--stack"><thead><tr><th>Token</th><th>Size</th><th>Used for</th><th>Sample</th></tr></thead><tbody>
${TYPE.map(([k, px, use]) => `<tr><td data-label="Token">--amb-text-${k}</td><td data-label="Size">${px}px</td><td data-label="Used for">${use}</td><td data-label="Sample"><span class="spec-type spec-type--${k} amb-num">MYR 1,420.00</span></td></tr>`).join("\n")}
</tbody></table>
${part("Corners", "Six radii. The thumb's is the reference's 6px on 48, carried to 56.", ["thumb", "sm", "md", "lg", "xl", "pill"].map((r) => `<span class="spec-box spec-box--${r}">${r}</span>`).join(""))}
${part("Glass", "What floats, or stands on the mesh, is clear glass: a thin fill, the mood through it, and a rim lit from the top left. How thin is worked out from what stands on it, a glyph less than a word and a word less than the accent, so everything still reads over whatever passes under. Each is solid first and turns to glass only where the browser can blur what is behind it, and stays solid for a person who asks for less transparency or more contrast.",
  `<span class="amb-tabbar spec-glass">Dock glass</span><span class="amb-mini spec-glass">Mini bar glass</span><span class="amb-glyph">${ic("lock")}</span>${circle("plus", "Clear glass")}<span class="amb-chip amb-chip--glass"><span class="amb-chip__dot"></span>Glass for a few words</span>`, "spec-stage--mesh amb-mesh")}
<p class="spec-note">What must be read over anything, or asks for an action, stays frosted and takes the lit rim alone: the save bar, the toast, a call and a chip in the app bar. A sheet, a pane, a list and a table are grounds, never clear glass.</p>
${more("Glass", `<span class="amb-savebar spec-glass"><span class="amb-savebar__text">2 changes not saved</span></span>`, "spec-stage--mesh amb-mesh")}
<h3 class="spec-h3">App icons</h3>
<p class="spec-note">One recipe for every app: a bold white mark on a disc of glass over the mood's mesh, on the home screen; the same mark larger and with no disc in a browser's tab. Each group of apps has one mood, and each app a mark of its own. An app never draws its own: it takes the files scripts/app-icons.mjs writes.</p>
<div class="spec-grid">
${Object.entries(Object.groupBy(Object.entries(APPS), ([, a]) => a.group)).map(([g, list]) => `<div class="spec-icons"><h4 class="amb-pane__title">${g}</h4><ul class="spec-icons__row">
${list.map(([k, a]) => `<li class="spec-icon"><img class="spec-icon__home" src="../icons/${k}.svg" width="512" height="512" alt=""><span class="spec-icon__name"><img class="spec-icon__tab" src="../icons/${k}-tab.svg" width="512" height="512" alt="">${a.name}</span></li>`).join("\n")}
</ul></div>`).join("\n")}
</div>
<h3 class="spec-h3">Motion</h3>
<p class="spec-note">Two tiers, and only transform and opacity move. Under reduced motion both go to nothing, and no script waits for an animation to end.</p>
<table class="amb-table amb-table--stack"><thead><tr><th>Tier</th><th>Tokens</th><th>Value</th><th>Moves</th></tr></thead><tbody>
<tr><td data-label="Tier">Slow</td><td data-label="Tokens">--amb-dur, --amb-ease</td><td data-label="Value">300ms, cubic-bezier(.22, .8, .36, 1)</td><td data-label="Moves">A surface: a sheet, a toast, a change of mood (at twice the length)</td></tr>
<tr><td data-label="Tier">Fast</td><td data-label="Tokens">--amb-dur-fast, --amb-ease-fast</td><td data-label="Value">140ms, cubic-bezier(.22, 1, .36, 1)</td><td data-label="Moves">Whatever answers a finger: a press, a switch, a segment</td></tr>
</tbody></table>
</div>
</section>`;

/* ---- Parts ---- */
const badge = `<span class="amb-badge" role="img" aria-label="Statement on file">${ic("check", "amb-icon--xs")}</span>`;
/* a row is tappable whole and trails one thing, its amount... */
const money = (amount) => amount.replace(/^MYR /, '<span class="amb-unit">MYR</span> ');
const accountRow = (a) => `<li><button type="button" class="amb-row" data-amb-open="sheet-actions">${thumb(a.t, a.mood)}${text(a.name, (a.mark ? badge : "") + a.tag)}<span class="amb-row__trail"><span class="amb-row__amount">${money(a.amount)}</span></span></button></li>`;
/* ...or it carries controls of its own, and then the amount moves to its second line */
const controlRow = (a) => `<li class="amb-row"><button type="button" class="amb-row__main" data-amb-open="sheet-actions">${thumb(a.t, a.mood)}${text(a.name, badge + a.tag + ", " + a.amount)}</button><span class="amb-row__trail">${circle("more", "More for " + a.name, "amb-circle--plain", 'data-amb-open="sheet-actions"')}</span></li>`;
/* a row that measures something: the meter is the row's last child, so it runs under the text and the amount alike */
const meterRow = (thumbHtml, name, sub, trail, max, value, label, mod = "") => `<li class="amb-row amb-row--meter">${thumbHtml}${text(name, sub)}<span class="amb-row__trail"><span class="amb-row__amount">${money(trail)}</span></span><progress class="amb-meter${mod ? " " + mod : ""}" max="${max}" value="${value}" aria-label="${label}"></progress></li>`;
/* 0.7.93: rows whose names are long: the same children in the same order, one class more */
const longRow = ([name, sub, amount, word]) => `<li><button type="button" class="amb-row amb-row--long" data-amb-open="sheet-actions">${text(name, sub)}${amount ? `<span class="amb-row__trail">${word ? `<span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">${money(amount)}</span><span class="amb-row__sub">${word}</span></span>` : `<span class="amb-row__amount">${money(amount)}</span>`}${ic("chevron", "amb-row__more")}</span>` : ic("chevron", "amb-row__more")}</button></li>`;
const LONG_ROWS = [["Lantern Quarter Residences at Canal Side", "Outside town, 2 nights", "MYR 1,250.00", "02 Jan 2027"], ["The Old Customs House by the Harbour Steps", "Lakeside, with breakfast, 4 nights", "MYR 2,480.00", "27 Dec 2026"], ["Quay Rooms", "Riverside, 3 nights", "MYR 900.00", "14 Dec 2026"], ["Hillside Garden Rooms and Long Stay Suites", "Hillside, asked for, no price yet"]];
const longList = `<ul class="amb-list amb-list--card">${LONG_ROWS.map(longRow).join("")}</ul>`;
const loanRow = (t, name, sub, paid, of, owed) => meterRow(thumb(t, "dusk"), name, sub, owed, of, paid, `${paid} of ${of} instalments paid`);
/* 0.7.45: a row that runs at two paces, goods handed over and money paid, two lanes on one fixed scale under the second line; the words say both, the lanes are for the eye */
const paceLane = (max, value, paid) => `<progress class="amb-meter amb-pace__lane${paid ? " amb-pace__lane--paid" : ""}" max="${max}" value="${value}"></progress>`;
const pace = (goods, paid, whole = 450) => `<span class="amb-pace" aria-hidden="true">${paceLane(5, goods, false)}${paceLane(whole, paid, true)}</span>`;
/* 0.7.45: the same row with a long amount and a 44px pill in its trail, so the pace's length is shown to hold whatever the trail takes (the audit measures it at 390) */
const paceWideRow = (t, mood, name, sub, goods, paid, whole) => `<li class="amb-row"><button type="button" class="amb-row__main" data-amb-open="sheet-actions">${thumb(t, mood)}${text(name, sub, pace(goods, paid, whole))}</button><span class="amb-row__trail"><span class="amb-row__amount">${money("MYR 12,450")}</span><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-amb-open="sheet-actions">Received</button></span></li>`;
const paceRow = (t, mood, name, sub, goods, paid) => `<li><button type="button" class="amb-row">${thumb(t, mood)}${text(name, sub, pace(goods, paid))}<span class="amb-row__trail"><span class="amb-row__amount">${money("MYR 450.00")}</span></span></button></li>`;
const figure = (amount) => `<span class="amb-tile__figure"><span class="amb-unit">MYR</span> ${amount}</span>`;
const secrets = (id, sealed = "") => `<div class="amb-plate">
<button type="button" class="amb-plate__row amb-secret" data-state="masked" aria-label="Card number, ending 4821, hidden. Show" data-spec-reveal="${id}" data-masked="&bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 4821" data-full="5412 7534 9821 4821"><span class="amb-plate__text"><span class="amb-plate__label">Card number</span><span class="amb-plate__value">&bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 4821</span></span><span class="amb-plate__act">Show</span></button>
${plateRow("Expires", "08 / 29", false)}
${plateRow("Statement closes", "23 Nov 2026", false)}
${plateRow("Payment due", "13 Dec 2026", false)}
${sealed}</div>`;
/* a secret this device holds no key for: the part alone shows one. Never a CVV or a PIN, which the vault keeps nowhere (0.7.88's audit) */
const sealedRow = `<div class="amb-plate__row amb-secret" data-state="sealed"><span class="amb-plate__text"><span class="amb-plate__label">Locker code</span><span class="amb-plate__value" aria-hidden="true">&bull;&bull;&bull;&bull;&bull;&bull;</span></span><span class="amb-seal">${ic("lock", "amb-icon--sm")}Not on this device</span></div>
`;
/* a card is an object, not a page: it keeps its dark face whatever the theme around it */
const card = (id, mood = "flare") => `<div class="amb-card" data-theme="dark" data-mood="${mood}" role="img" aria-label="Atlas Platinum card, ending 4821"><div class="amb-card__issuer"><span>Atlas Platinum</span>${ic("card")}</div><div class="amb-card__number" id="${id}">&bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 4821</div><div class="amb-card__meta"><span>Card holder<strong>Sample Holder</strong></span><span class="amb-card__network">Network</span></div></div>`;
const tiles = `<div class="amb-tiles">
<div class="amb-tile"><span class="amb-tile__label">In, October</span>${figure("18,420.00")}<span class="amb-tile__delta amb-pos">+4.2% on September</span><svg class="amb-tile__spark" viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,28 20,24 40,26 60,14 80,18 100,8 120,10"/></svg></div>
<div class="amb-tile"><span class="amb-tile__label">Out, October</span>${figure("12,490.80")}<span class="amb-tile__delta amb-neg">+11.0% on September</span><svg class="amb-tile__spark" viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,22 20,26 40,18 60,20 80,12 100,14 120,6"/></svg></div>
<div class="amb-tile"><span class="amb-tile__label">Kept</span>${figure("5,929.20")}<span class="amb-tile__delta amb-muted">32% of what came in</span></div>
<div class="amb-tile"><span class="amb-tile__label">Owed</span>${figure("68,920.00")}<span class="amb-tile__delta amb-pos">MYR 2,450.00 less than September</span></div>
<div class="amb-tile"><span class="amb-tile__label">Waiting to clear</span>${figure("3,180.00")}<span class="amb-tile__delta amb-warn">Near the MYR 3,500.00 limit</span></div>
</div>`;
const drop = (id) => `<label class="amb-drop">${ic("upload")}<span class="amb-drop__title">Add statements</span><span class="amb-drop__hint">PDF or CSV. Sealed on this device before anything is sent.</span><input class="amb-vh" type="file" id="${id}" accept="application/pdf,.csv" multiple></label>`;
const files = `<ul class="amb-list amb-list--ruled">
<li class="amb-row">${thumb(ic("doc"), "lagoon")}${text("Meridian Bank, October 2026", "Sealed and stored, 214 lines")}<span class="amb-row__trail"><span class="amb-chip amb-chip--pos">Stored</span></span></li>
${meterRow(thumb(ic("doc"), "lagoon"), "Harbour Savings, October 2026", "Sealing on this device", "62%", 100, 62, "62 per cent sealed")}
<li class="amb-row">${thumb(ic("doc"), "slate")}${text("Atlas Card, October 2026", "Could not be read. Try the bank's own PDF.")}<span class="amb-row__trail"><span class="amb-chip amb-chip--neg">Failed</span></span></li>
</ul>`;

/* the table stands in the page with no stage around it, so it is kept as data by hand */
const TABLE = { title: "Table", note: "Figures in columns. Where there is no room it becomes a stack of labelled lines, and never scrolls sideways.", c: "", stage: `<table class="amb-table amb-table--stack"><thead><tr><th>Date</th><th>Line</th><th>Kind</th><th class="is-num">Amount, MYR</th></tr></thead><tbody>
<tr><td data-label="Date">03 Oct 2026</td><td data-label="Line">Salary</td><td data-label="Kind">Income</td><td data-label="Amount, MYR" class="is-num amb-pos">+12,400.00</td></tr>
<tr><td data-label="Date">05 Oct 2026</td><td data-label="Line">Home financing, instalment 4 of 61</td><td data-label="Kind">Loan</td><td data-label="Amount, MYR" class="is-num">-2,450.00</td></tr>
<tr><td data-label="Date">09 Oct 2026</td><td data-label="Line">Electricity</td><td data-label="Kind">Home and bills</td><td data-label="Amount, MYR" class="is-num">-412.40</td></tr>
<tr><td data-label="Date">12 Oct 2026</td><td data-label="Line">Card payment</td><td data-label="Kind" class="amb-warn">Late</td><td data-label="Amount, MYR" class="is-num">-185.00</td></tr>
</tbody></table>` };
PARTS.push(TABLE);

/* ---- Documents (0.2 Pages): the parts a report, a plan or a memo is built from ----
   Two finished documents stand as pages of their own (specimen/report.html, specimen/plan.html).
   Their figures are worked out here, so every total, saving and ratio on the page agrees. */
const claim = (w) => `<span class="amb-claim amb-claim--${w}">${w[0].toUpperCase() + w.slice(1)}</span>`;
const cite = (t) => `<cite class="amb-cite">${t}</cite>`;
const chip = (word, tone = "") => `<span class="amb-chip${tone ? " amb-chip--" + tone : ""}">${word}</span>`;
const unitFigure = (unit, n) => `<span class="amb-tile__figure"><span class="amb-unit">${unit}</span> ${n}</span>`;
const docTile = (label, fig, delta, tone, basis) => `<div class="amb-tile"><span class="amb-tile__label">${label}</span>${fig}<span class="amb-tile__delta amb-${tone}">${delta}</span><span class="amb-basis">${basis}</span></div>`;
const r1 = (n) => Math.round(n * 10) / 10, sum = (a) => r1(a.reduce((s, x) => s + x, 0));
const f1 = (n) => n.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f2 = (n) => n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/* the report: a term loan of MYR 12.0m, repaid MYR 2.4m a year, moved from 6.10% to 4.85% p.a. (in MYR '000) */
const L = { years: [2027, 2028, 2029, 2030, 2031], bal: [12000, 9600, 7200, 4800, 2400], now: 6.1, after: 4.85, repay: 2400, breakFee: 120, legal: 60, cfads: 4200, covenant: 1.25 };
L.iNow = L.bal.map((b) => r1(b * L.now / 100)); L.iAfter = L.bal.map((b) => r1(b * L.after / 100)); L.saved = L.iNow.map((x, i) => r1(x - L.iAfter[i]));
L.costs = L.breakFee + L.legal; L.net = r1(sum(L.saved) - L.costs);
L.dscrNow = (L.cfads / (L.repay + L.iNow[0])).toFixed(2); L.dscrAfter = (L.cfads / (L.repay + L.iAfter[0])).toFixed(2);
/* the month the costs are won back, savings spread evenly within each year */
L.payback = (() => { let left = L.costs; for (let i = 0; i < L.saved.length; i++) { if (left <= L.saved[i]) return Math.ceil(i * 12 + 12 * left / L.saved[i]); left -= L.saved[i]; } return 0; })();
L.fall = Math.round(100 * (1 - L.covenant * (L.repay + L.iAfter[0]) / L.cfads));
const myr = (thousands) => "MYR " + f2(thousands * 1000);
const UNIT = "MYR '000";
const figTable = `<table class="amb-table amb-table--stack amb-table--figures"><caption>Interest by year, before and after the move</caption>
<thead><tr><th scope="col">Year</th><th scope="col" class="is-num">Balance at the start, ${UNIT}</th><th scope="col" class="is-num">Interest now, ${UNIT}</th><th scope="col" class="is-num">Interest after, ${UNIT}</th><th scope="col" class="is-num">Saving, ${UNIT}</th></tr></thead><tbody>
${L.years.map((y, i) => `<tr><th scope="row">${y}</th><td data-label="Balance at the start, ${UNIT}" class="is-num">${f1(L.bal[i])}</td><td data-label="Interest now, ${UNIT}" class="is-num">${f1(L.iNow[i])}</td><td data-label="Interest after, ${UNIT}" class="is-num">${f1(L.iAfter[i])}</td><td data-label="Saving, ${UNIT}" class="is-num">${f1(L.saved[i])}</td></tr>`).join("\n")}
</tbody><tfoot><tr><th scope="row">Total</th><td data-label="Balance at the start, ${UNIT}" class="is-num"></td><td data-label="Interest now, ${UNIT}" class="is-num">${f1(sum(L.iNow))}</td><td data-label="Interest after, ${UNIT}" class="is-num">${f1(sum(L.iAfter))}</td><td data-label="Saving, ${UNIT}" class="is-num">${f1(sum(L.saved))}</td></tr></tfoot></table>
<p class="amb-basis">${claim("estimate")} Interest at ${L.now.toFixed(2)}% p.a. now and ${L.after.toFixed(2)}% p.a. after, on the balance at the start of each year. Repayments of ${myr(L.repay)} a year, as scheduled.</p>`;
const compareTable = `<table class="amb-table amb-table--figures amb-table--compare"><caption>What the move changes</caption>
<thead><tr><th scope="col">Measure</th><th scope="col" class="is-num">Before</th><th scope="col" class="is-num">After</th></tr></thead><tbody>
<tr><th scope="row">Rate, % p.a.</th><td class="is-num">${L.now.toFixed(2)}</td><td class="is-num">${L.after.toFixed(2)}<span class="amb-table__sub amb-pos">${Math.round((L.now - L.after) * 100)} bp lower</span></td></tr>
<tr><th scope="row">Interest over five years, ${UNIT}</th><td class="is-num">${f1(sum(L.iNow))}</td><td class="is-num">${f1(sum(L.iAfter))}<span class="amb-table__sub amb-pos">${f1(sum(L.saved))} lower</span></td></tr>
<tr><th scope="row">DSCR in 2027, x</th><td class="is-num">${L.dscrNow}</td><td class="is-num">${L.dscrAfter}<span class="amb-table__sub amb-pos">${(L.dscrAfter - L.dscrNow).toFixed(2)} higher</span></td></tr>
<tr><th scope="row">Financial covenant</th><td>None</td><td>DSCR of ${L.covenant.toFixed(2)}x or more<span class="amb-table__sub amb-neg">A new condition</span></td></tr>
</tbody></table>
<p class="amb-basis">Rates from the facility agreement and the offer letter. DSCR is cash available for debt service in the 2027 budget, ${myr(L.cfads)}, over that year's repayment and interest.</p>`;
/* 0.7.42, G19: a statement in blocks, one <tbody> each. A block's lines, a subtotal that ends it under a heavier rule, and a group's name opening the
   next block. The subtotals are worked out here from the lines, so what the page shows adds up */
const ST = { rev: [412.6, 3905.4], cogs: [-251.9, -2402.7], frt: [-14.3, -131.8], sell: [-38.6, -366.0], cash: [398.2, 3741.0], kind: [6.4, 52.5] };
const STH = ["October", "Year to date"].map((h) => `${h}, ${UNIT}`);
const stLine = (name, v, sub) => `<tr${sub ? ' class="amb-table__subtotal"' : ""}><th scope="row">${name}</th>${v.map((x, i) => `<td data-label="${STH[i]}" class="is-num">${f1(x)}</td>`).join("")}</tr>`;
const stBoth = (f) => [0, 1].map(f);
const stGm = stBoth((i) => r1(ST.rev[i] + ST.cogs[i])), stOp = stBoth((i) => r1(stGm[i] + ST.frt[i] + ST.sell[i])), stUnc = stBoth((i) => r1(ST.rev[i] - ST.cash[i] - ST.kind[i]));
const statement = `<table class="amb-table amb-table--stack amb-table--figures"><caption>Profit and cash for the shop, October 2026</caption>
<thead><tr><th scope="col">Line</th>${STH.map((h) => `<th scope="col" class="is-num">${h}</th>`).join("")}</tr></thead>
<tbody>
${stLine("Revenue", ST.rev)}
${stLine("Cost of goods", ST.cogs)}
${stLine("Gross margin", stGm, 1)}
${stLine("Freight in", ST.frt)}
${stLine("Selling and delivery", ST.sell)}
${stLine("Operating profit", stOp, 1)}
</tbody>
<tbody>
<tr class="amb-table__group"><th scope="rowgroup" colspan="3">Cash against it</th></tr>
${stLine("Collected in cash", ST.cash)}
${stLine("Settled in kind", ST.kind)}
${stLine("Still uncollected", stUnc, 1)}
</tbody></table>
<p class="amb-basis">${claim("estimate")} Sales and costs from the shop's book for October and the year since 01 Jan 2026, cash from its bank statement. Gross margin is revenue less cost of goods; operating profit is gross margin less freight in and selling and delivery; still uncollected is revenue less the cash and the goods taken in kind.</p>`;
/* 0.7.42, G22: a column of words after a column of figures, spaced from it (the Desk's cash lines: Line, the amount, What it is). The net is worked out from the lines */
const CASH = { in: 398.2, goods: -238.4, fees: -22.7, wages: -61.0 }, cashNet = r1(CASH.in + CASH.goods + CASH.fees + CASH.wages), CASHH = `Amount, ${UNIT}`;
const cashLine = (name, v, words) => `<tr><th scope="row">${name}</th><td data-label="${CASHH}" class="is-num">${f1(v)}</td><td data-label="What it is">${words}</td></tr>`;
const cashLines = `<table class="amb-table amb-table--stack amb-table--figures"><caption>Cash lines, October 2026</caption>
<thead><tr><th scope="col">Line</th><th scope="col" class="is-num">${CASHH}</th><th scope="col">What it is</th></tr></thead><tbody>
${cashLine("Cash in from sales", CASH.in, "every ringgit actually received")}
${cashLine("Goods bought", CASH.goods, "paid to suppliers for stock")}
${cashLine("Freight and fees", CASH.fees, "carriers, and the bank's charges")}
${cashLine("Wages", CASH.wages, "paid out in the month")}
</tbody><tfoot><tr><th scope="row">Net cash</th><td data-label="${CASHH}" class="is-num">${f1(cashNet)}</td><td data-label="What it is"></td></tr></tfoot></table>
<p class="amb-basis">${claim("estimate")} From the shop's bank statement for October 2026. Net cash is the four lines added up.</p>`;
const verdict = `<div class="amb-verdict">${chip("Proceed", "pos")}<p class="amb-verdict__reading">Move the loan to Meridian Bank once the break fee is confirmed in writing at 1.0% or less.</p><p class="amb-basis">${claim("estimate")} A net saving of ${myr(L.net)} over five years, with the costs won back in month ${L.payback}.</p></div>`;
const finding = (word, tone, title, text, basis) => `<li class="amb-finding">${chip(word, tone)}<span class="amb-finding__title">${title}</span><p class="amb-finding__text">${text}</p><p class="amb-basis">${basis}</p></li>`;
const findings = `<ol class="amb-findings">
${finding("High", "neg", "The break fee is not confirmed in writing", `The facility agreement sets it at 1.0% of the amount prepaid, ${myr(L.breakFee)}. Juniper Finance said by telephone that it may waive half. Until that is written down, the full fee stays in the figures.`, `${claim("unverified")} ${cite('Juniper Finance, 06 Nov 2026, "Telephone call on early settlement" (#017)')}`)}
${finding("Medium", "warn", "The new facility brings a covenant", `Meridian Bank asks for a DSCR of ${L.covenant.toFixed(2)}x or more, tested each year. The 2027 budget gives ${L.dscrAfter}x, so there is ${(L.dscrAfter - L.covenant).toFixed(2)}x of room: a fall of about ${L.fall}% in cash available for debt service would use it up.`, `${claim("assumption")} The 2027 budget, approved 20 Oct 2026.`)}
${finding("Low", "", "Legal costs rest on one quotation", `${myr(L.legal)} is allowed for legal and arrangement costs. A second quotation is due by 21 Nov 2026.`, `${claim("estimate")} ${cite('Sample Legal LLP, 30 Oct 2026, "Refinancing, legal fees" (#015)')}`)}
</ol>`;
const evidenceTable = `<table class="amb-table amb-table--stack"><caption>What each figure rests on</caption>
<thead><tr><th scope="col">Claim</th><th scope="col">Standing</th><th scope="col">Source</th></tr></thead><tbody>
${[[`The offered rate is ${L.after.toFixed(2)}% p.a., fixed for five years`, "verified", 'Meridian Bank, 03 Nov 2026, "Indicative offer, term loan" (#014)'],
  ["The break fee is 1.0% of the amount prepaid", "verified", 'Juniper Finance, 14 Mar 2024, "Facility agreement, clause 9.2" (#003)'],
  [`Legal and arrangement costs are ${myr(L.legal)}`, "estimate", 'Sample Legal LLP, 30 Oct 2026, "Refinancing, legal fees" (#015)'],
  [`Cash available for debt service in 2027 is ${myr(L.cfads)}`, "assumption", 'Sample Trading Sdn Bhd, 20 Oct 2026, "Budget 2027" (#011)'],
  ["Half the break fee may be waived", "unverified", 'Juniper Finance, 06 Nov 2026, "Telephone call on early settlement" (#017)']]
  .map(([what, w, src]) => `<tr><th scope="row">${what}</th><td data-label="Standing">${claim(w)}</td><td data-label="Source">${cite(src)}</td></tr>`).join("\n")}
</tbody></table>`;
const prose = `<div class="amb-prose"><p>The loan stands at ${myr(L.bal[0])} and is repaid in five equal parts, the last in 2031. Juniper Finance charges ${L.now.toFixed(2)}% p.a.; Meridian Bank has offered ${L.after.toFixed(2)}% p.a., fixed for the whole term.</p>
<p>Moving costs <strong>${myr(L.costs)}</strong>: a break fee of ${myr(L.breakFee)} and ${myr(L.legal)} of legal and arrangement costs. Against that, interest falls by ${myr(sum(L.saved))} over the five years, most of it early, while the balance is highest.</p>
<ul><li>The saving is largest in 2027, at ${myr(L.saved[0])}, and smallest in 2031.</li><li>The costs are won back in month ${L.payback} of 60.</li></ul></div>`;
/* the plan: a reserve of six months' outgoings, built from what is held, one move and seven transfers */
const R = { target: 75000, held: 28400, float: 4600, each: 6000, n: 7, month: 12500 };
R.find = R.target - R.held; R.share = Math.round(100 * R.held / R.target);
if (R.held + R.float + R.each * R.n !== R.target || R.month * 6 !== R.target || L.net !== 270 || L.payback !== 15) throw new Error("the specimen's document figures no longer add up");
const m2 = (n) => "MYR " + f2(n);
const step = (state, title, text, word, tone, date = "") => `<li class="amb-step${state ? " is-" + state : ""}">${date ? `<time class="amb-step__date">${date}</time>` : ""}<span class="amb-step__title">${title}</span><span class="amb-step__text">${text}</span>${chip(word, tone)}</li>`;
const steps = `<ol class="amb-steps">
${step("done", "Agree the target", `Six months of outgoings at ${m2(R.month)} a month: ${m2(R.target)}.`, "Done", "pos")}
${step("now", "Move the wallet float", `${m2(R.float)} from Kite Wallet to Harbour Savings, in one transfer.`, "Now", "warn")}
${step("", "Set the standing transfer", `${m2(R.each)} on the first of each month, from Meridian Bank to Harbour Savings.`, "Next")}
${step("", "Review at the half-way mark", `After four transfers the reserve should stand at ${m2(R.held + R.float + 4 * R.each)}.`, "Then")}
${step("", "Close the plan", "Stop the standing transfer once the target is held, and say so here.", "Last")}
</ol>`;
/* the same job in two lists: what is left stands open, and what comes later waits in a fold and carries the numbers on (0.7.84) */
const stepsOn = `<ol class="amb-steps">
${step("done", "Book the room", "The small hall, for the first Saturday of the month.", "Done", "pos")}
${step("now", "Send the invitations", "Forty names, by post and by message.", "Now", "warn")}
</ol>
<details class="amb-disclose amb-disclose--fold" open><summary class="amb-disclose__head"><h3 class="amb-disclose__title">After the replies</h3><span class="amb-chip">2</span><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><div class="amb-disclose__body"><ol class="amb-steps" start="3">
${step("", "Order the food", "By the count of replies, with six more places.", "Next")}
${step("", "Set the tables", "Eight tables of six, on the morning.", "Last")}
</ol></div></details>`;
const timeline = `<ol class="amb-steps amb-steps--dated">
${step("done", "Target agreed", `${m2(R.target)}, six months of outgoings.`, "Done", "pos", "05 Nov 2026")}
${step("now", "Wallet float moved", `${m2(R.float)} reaches Harbour Savings; the reserve stands at ${m2(R.held + R.float)}.`, "Now", "warn", "14 Nov 2026")}
${step("", "First monthly transfer", `${m2(R.each)}, then the same on the first of each month.`, "To come", "", "01 Dec 2026")}
${step("", "Half-way review", `Four transfers made; the reserve should stand at ${m2(R.held + R.float + 4 * R.each)}.`, "To come", "", "01 Mar 2027")}
${step("", "Reserve full", `The seventh transfer brings it to ${m2(R.target)}.`, "To come", "", "01 Jun 2027")}
</ol>`;
const action = (what, why, who, due, word, tone) => `<tr><th scope="row">${what}${why ? `<span class="amb-table__sub amb-muted">${why}</span>` : ""}</th><td data-label="Owner">${who}</td><td data-label="Due">${due}</td><td data-label="State">${chip(word, tone)}</td></tr>`;
const register = `<table class="amb-table amb-table--stack amb-table--register"><caption>Who does what, and by when</caption>
<thead><tr><th scope="col">Action</th><th scope="col">Owner</th><th scope="col">Due</th><th scope="col">State</th></tr></thead><tbody>
${action(`Move ${m2(R.float)} from Kite Wallet to Harbour Savings`, "Leaves MYR 14.80 in the wallet for small payments.", "Account holder", "14 Nov 2026", "Due", "warn")}
${action("Confirm the savings rate in writing", "The plan assumes no fee on a monthly transfer in.", "Harbour Savings", "21 Nov 2026", "Open", "")}
${action(`Set the standing transfer of ${m2(R.each)}`, "", "Account holder", "28 Nov 2026", "Open", "")}
${action("Agree the target", "", "Household", "05 Nov 2026", "Done", "pos")}
</tbody></table>`;
const marks = `<div class="amb-notice">${ic("info")}<span><span class="amb-notice__title">Marked against the first draft, 05 Nov 2026</span>A line under words means they are new. A broken line under means they changed. A line through means they were removed.</span></div>
<div class="amb-prose"><p>The target is <mark class="amb-changed">${m2(R.target)}, six months of outgoings</mark>. <ins class="amb-new">The wallet float is moved first, so the monthly transfer can be a round ${m2(R.each)}.</ins> The reserve is held at Harbour Savings <del class="amb-removed">and topped up from the card's cashback</del>.</p></div>`;
const evidence = `<div class="amb-tiles">${docTile("Rate offered", unitFigure("% p.a.", L.after.toFixed(2)), `${Math.round((L.now - L.after) * 100)} bp lower than ${L.now.toFixed(2)}% today`, "pos", `${claim("verified")} Offer letter, 03 Nov 2026 (#014)`)}
${docTile("Cost of moving", figure(f2(L.costs * 1000)), "Break fee and legal costs", "muted", `${claim("estimate")} The fee is in the agreement; legal costs are one quotation.`)}</div>
<div class="amb-stack">${evidenceTable}
${[["verified", "Checked against a document."], ["estimate", "Worked out from figures that are."], ["assumption", "Taken as given."], ["unverified", "Said, and not yet checked."]].map(([w, t]) => `<p class="amb-basis">${claim(w)} ${t}</p>`).join("")}</div>`;

/* 0.7.86: how sure each is, a link in a sentence, a note, a quotation, and a picture with its caption */
const sure = (w, pc) => `<span class="amb-claim amb-claim--${w} amb-claim--${pc}">${w[0].toUpperCase() + w.slice(1)} <span class="amb-claim__level">${pc}% confident</span></span>`;
const levels = `<div class="amb-stack">${[["estimate", 100, "Two quotations agree to the ringgit."], ["estimate", 75, "One quotation, a month old."], ["assumption", 50, "Last year's figure, carried forward."], ["assumption", 25, "A rule of thumb in the trade."], ["assumption", 0, "A placeholder until the surveyor reports."]].map(([w, pc, t]) => `<p class="amb-basis">${sure(w, pc)} ${t}</p>`).join("")}</div>
<div class="amb-tiles">${docTile("New roof", figure("84,000.00"), "Labour and materials", "muted", `${sure("estimate", 75)} One quotation, 12 Nov 2026.`)}${docTile("Rent lost", figure("6,000.00"), "Two months closed", "muted", `${sure("assumption", 50)} Two months, as last time.`)}</div>`;
const call = (n) => `<a class="amb-call" href="#note-${n}" id="call-${n}" aria-label="Note ${n}">${n}</a>`;
const note = (n, t) => `<li id="note-${n}"><span>${t}</span><a class="amb-notes__back" href="#call-${n}" aria-label="Back to note ${n} in the text"><svg class="amb-icon amb-icon--sm" aria-hidden="true"><use href="#amb-back"/></svg></a></li>`;
const reading = `<div class="amb-prose"><p>The yard floods at the top of the spring tide, about nine days a year.${call(1)} The harbour office publishes <a class="amb-link" href="./stay.html"><span>a brief for visiting boats</span></a> each December, and the days that matter are marked in it.</p>
<p>Raising the sill by 30 cm keeps the water out on all but the highest of them.${call(2)} The work is set out in <a class="amb-link" href="./plan.html"><span>the plan for the reserve</span></a>.</p></div>`;
const notesList = `<ol class="amb-notes" aria-label="Notes">
${note(1, `Counted from the gauge at the slipway, 2019 to 2025. The least was six days and the most was thirteen.`)}
${note(2, `At 30 cm two days in seven years would still have reached the door, both in 2021.`)}
</ol>`;
const quotation = `<div class="amb-stack"><figure class="amb-quote"><blockquote class="amb-quote__words">We lose a morning every time, and nobody has ever written down what the morning costs</blockquote><figcaption class="amb-quote__who">Yard manager, Harbour Mart, 04 Dec 2026</figcaption></figure></div>`;
const pictured = `<div class="amb-stack"><figure class="amb-figure"><img class="amb-figure__img" src="./sill.svg" width="1600" height="900" alt="A doorway seen from the side: the sea at high water reaches the old sill and stands below the new one"><figcaption class="amb-figure__caption"><b>The sill, before and after.</b> High water on 21 Mar 2025 stood 12 cm over the old sill and would stand 18 cm under the new one.</figcaption></figure></div>`;
/* a document, whole: what stands inside its screen */
const contents = (links) => `<nav class="amb-contents" aria-label="Contents"><p class="amb-contents__title">Contents</p><ol class="amb-contents__list">${links.map(([id, t]) => `<li><a class="amb-contents__link" href="#${id}">${t}</a></li>`).join("")}</ol></nav>`;
const sec = (id, title, note, body) => `<section class="amb-sec" id="${id}"><h2 class="amb-section">${title}${note ? ` <span class="amb-section__note">${note}</span>` : ""}</h2>\n${body}\n</section>`;
const docHero = (kicker, title, sub, time) => `<header class="amb-hero amb-hero--doc amb-mesh"><span class="amb-chip amb-chip--glass">${kicker}</span><h1 class="amb-hero__title">${title}</h1><p class="amb-hero__sub">${sub}</p><p class="amb-hero__time">${time}</p></header>`;
/* ---- Data (0.3 Data): charts drawn in the page, and the parts of a dashboard ----
   A chart's SVG is in the data's own units: as wide as its points are many, as tall as its axis,
   and turned the right way up by one group. So a bar's height is its figure and a line's points
   are its figures, and nothing here works a coordinate out. One finished dashboard stands as a
   page of its own (specimen/dashboard.html); its figures are worked out here too. */
const f0 = (n) => n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
const chartTitle = (what, note) => `<figcaption class="amb-chart__title">${what}${note ? `<span class="amb-chart__note">${note}</span>` : ""}</figcaption>`;
const legend = (names, lines) => `<ul class="amb-legend${lines ? " amb-legend--lines" : ""}">${names.map((n, i) => `<li><span class="amb-legend__key amb-series-${i + 1}"></span><span class="amb-legend__name">${n}</span></li>`).join("")}</ul>`;
/* where a bar stands in its point's own unit of width: one series, or two side by side */
const BAR = { 1: { at: [0.2], w: 0.6 }, 2: { at: [0.14, 0.52], w: 0.34 } };
/* c: what, note, top and floor of the axis, steps between them, short and long labels, head (the
   table's first heading), series [{ name, values }], fmt, lines (else bars), open, basis, prov.
   0.7.39, bars of one series only: focus { points, name, rest } keeps those points in colour and puts the
   rest out of focus, values writes each bar's figure beside it, ref { value, name } draws a target line.
   0.7.85: stacked puts two or three series of bars on one another, with a last column of totals; a floor under zero with bars draws them
   either side of a line at 0; a null in a line's values is No figure, and the line breaks there. */
const minus = (t) => String(t).replace(/^-/, "\u2212");
const DIM = " amb-chart__dim";
function chart(c) {
  const n = c.short.length, floor = c.floor || 0, signed = floor < 0 && !c.lines, own = c.fmt || f1, fmt = (v) => (v === null ? "No figure" : minus(own(v))), sum = (i, k) => +c.series.slice(0, k).reduce((t, s) => t + s.values[i], 0).toFixed(4);
  const runs = (s) => s.values.reduce((out, v, i) => { if (v !== null) { if (i && s.values[i - 1] !== null) out[out.length - 1].push(i); else out.push([i]); } return out; }, []).map((r) => (r.length === 1 ? [r[0], r[0]] : r));
  const cell = (s, i) => (c.prov && c.prov[0] === s && c.prov[1] === i ? `<span class="amb-prov">${fmt(c.series[s].values[i])}</span>` : fmt(c.series[s].values[i]));
  const scale = Array.from({ length: c.steps + 1 }, (_, i) => minus((c.scaleFmt || f0)(c.top - (i * (c.top - floor)) / c.steps)));
  const dim = (i) => (c.focus && !c.focus.points.includes(i) ? DIM : "");
  const marks = c.lines
    ? c.series.map((s, k) => runs(s).map((r) => `<polyline class="amb-series-${k + 1}${r[0] === r[1] ? " amb-chart__dot" : ""}" points="${r.map((i) => `${i + 0.5},${s.values[i]}`).join(" ")}"/>`).join("")).join("")
    : (c.ref ? `<polyline class="amb-chart__ref" points="0,${c.ref.value} ${n},${c.ref.value}"/>` : "") + c.short.map((_, i) => c.series.map((s, k) => (c.stacked ? (s.values[i] ? `<rect class="amb-series-${k + 1}" x="${i}.2" y="${sum(i, k)}" width="0.6" height="${s.values[i]}"/>` : "") : `<rect class="amb-series-${k + 1}${dim(i)}" x="${+(i + BAR[c.series.length].at[k]).toFixed(2)}" y="${Math.min(0, s.values[i])}" width="${BAR[c.series.length].w}" height="${Math.abs(s.values[i])}"/>`)).join("")).join("");
  const values = c.values ? `\n<ol class="amb-chart__values" aria-hidden="true">${c.series[0].values.map((v, i) => `<li${dim(i) ? ` class="${dim(i).trim()}"` : ""}>${fmt(v)}</li>`).join("")}</ol>` : "";
  const keys = [...(c.focus ? [`<li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">${c.focus.name}</span></li>`, `<li><span class="amb-legend__key amb-series-1${DIM}"></span><span class="amb-legend__name">${c.focus.rest}</span></li>`]
    : c.series.length > 1 || c.ref ? c.series.map((s, i) => `<li><span class="amb-legend__key amb-series-${i + 1}"></span><span class="amb-legend__name">${s.name}</span></li>`) : []),
    ...(c.ref ? [`<li><span class="amb-legend__key amb-chart__ref"></span><span class="amb-legend__name">${c.ref.name}</span></li>`] : [])];
  return `<figure class="amb-chart">${chartTitle(c.what, c.note)}
<div class="amb-chart__plot${signed ? " amb-chart__plot--signed" : floor ? " amb-chart__plot--raised" : c.stacked ? " amb-chart__plot--stacked" : ""}"><ol class="amb-chart__scale" aria-hidden="true">${scale.map((v) => `<li${signed && v === "0" ? ' class="amb-chart__zero"' : ""}>${v}</li>`).join("")}</ol>
<svg class="amb-chart__marks" viewBox="0 0 ${n} ${+(c.top - floor).toFixed(4)}" preserveAspectRatio="none" aria-hidden="true"><g transform="translate(0 ${c.top}) scale(1 -1)">${marks}</g></svg>${values}
<ol class="amb-chart__axis" aria-hidden="true">${c.short.map((l) => `<li>${l}</li>`).join("")}</ol></div>
${keys.length ? `<ul class="amb-legend${c.lines ? " amb-legend--lines" : ""}">${keys.join("")}</ul>\n` : ""}<details class="amb-chart__figures"${c.open ? " open" : ""}><summary>The figures</summary><table class="amb-table"><thead><tr><th scope="col">${c.head}</th>${c.series.map((s) => `<th scope="col" class="is-num">${s.name}</th>`).join("")}${c.stacked ? '<th scope="col" class="is-num">Total</th>' : ""}</tr></thead><tbody>
${c.long.map((l, i) => `<tr><th scope="row">${l}</th>${c.series.map((_, s) => `<td class="is-num">${cell(s, i)}</td>`).join("")}${c.stacked ? `<td class="is-num">${fmt(sum(i, c.series.length))}</td>` : ""}</tr>`).join("\n")}
</tbody></table></details>
<p class="amb-basis">${c.basis}</p></figure>`;
}
/* 0.7.85: the three forms a chart gained, each on figures of its own */
const MON6 = [["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], ["July 2026", "August 2026", "September 2026", "October 2026", "November 2026", "December 2026"]];
const stackedChart = chart({ what: "Orders by channel, number", note: "July to December 2026", top: 500, steps: 5, short: MON6[0], long: MON6[1], head: "Month", stacked: true, fmt: f0,
  series: [{ name: "Shop", values: [180, 175, 190, 205, 210, 240] }, { name: "Delivery", values: [60, 72, 95, 110, 128, 150] }, { name: "Wholesale", values: [40, 0, 45, 38, 52, 60] }],
  basis: `${claim("verified")} Counted from the order book on 31 Dec 2026. No wholesale order was taken in August.` });
const signedChart = chart({ what: "Net cash by month, MYR '000", note: "What came in less what went out", top: 40, floor: -20, steps: 3, short: MON6[0], long: MON6[1], head: "Month", values: true,
  series: [{ name: "Net cash", values: [18.4, 6.2, -12.5, -4, 22.8, 31.6] }], basis: `${claim("verified")} Bank statements to 31 Dec 2026. September paid the year's insurance.` });
const gapChart = chart({ what: "Cold room at 06:00, \u00b0C", note: "4 to 13 December 2026", top: 6, steps: 3, short: ["4", "5", "6", "7", "8", "9", "10", "11", "12", "13"].map((d) => d), long: ["4", "5", "6", "7", "8", "9", "10", "11", "12", "13"].map((d) => d.padStart(2, "0") + " Dec 2026"), head: "Day", lines: true,
  series: [{ name: "Front room", values: [3.1, 3.2, 3.0, null, null, 3.6, null, 3.4, 3.2, 3.1] }, { name: "Back room", values: [4.2, 4.1, 4.3, 4.4, 4.2, 4.6, 4.5, 4.3, 4.2, 4.1] }],
  basis: `${claim("verified")} The rooms' own log, read on 13 Dec 2026. The front room's sensor was off on 7, 8 and 10 December.` });
/* a share bar: its pieces are as long as their figures, each starting where the one before ends */
function share(c) {
  const total = +c.pieces.reduce((s, p) => s + p[1], 0).toFixed(4), fmt = c.fmt || f1;
  let x = 0;
  return `<figure class="amb-chart">${chartTitle(c.what, c.note)}
<svg class="amb-chart__share" viewBox="0 0 ${total} 1" preserveAspectRatio="none" aria-hidden="true">${c.pieces.map(([, v], i) => { const r = `<rect class="amb-series-${i + 1}" x="${+x.toFixed(4)}" y="0" width="${v}" height="1"/>`; x += v; return r; }).join("")}</svg>
<ul class="amb-legend">${c.pieces.map(([name, v], i) => `<li><span class="amb-legend__key amb-series-${i + 1}"></span><span class="amb-legend__name">${name}</span><span class="amb-legend__value">${fmt(v)}</span><span class="amb-legend__share">${Math.round((100 * v) / total)}%</span></li>`).join("")}</ul>
<p class="amb-basis">${c.basis}</p></figure>`;
}
/* a calendar strip: a month by its weeks, Monday first. counts[0] is the 1st; first is the weekday
   of the 1st (0 Monday). A day's mark grows with its count; its figure is said beside it. */
const CAL_LEVELS = [[0, "None"], [1, "1 to 39"], [40, "40 to 59"], [60, "60 or more"]];
const calLevel = (v) => CAL_LEVELS.reduce((at, [from], i) => (v >= from ? i : at), 0);
const calMark = (l) => `<span class="amb-cal__mark${l ? " amb-cal__mark--" + l : ""}"></span>`;
function calendar(c) {
  const cells = [...Array(c.first).fill(null), ...c.counts.map((v, i) => [i + 1, v])];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  return `<figure class="amb-chart">${chartTitle(c.what, c.note)}
<table class="amb-cal"><thead><tr>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>
${weeks.map((w) => `<tr>${w.map((d) => (d ? `<td>${d[0]}${calMark(calLevel(d[1]))}<span class="amb-vh">${d[1] ? d[1] + " " + c.unit : "none"}</span></td>` : "<td></td>")).join("")}</tr>`).join("\n")}
</tbody></table>
<ul class="amb-legend">${CAL_LEVELS.map(([, words], l) => `<li>${calMark(l)}<span class="amb-legend__name">${words}</span></li>`).join("")}</ul>
<p class="amb-basis">${c.basis}</p></figure>`;
}
/* 0.7.93: a year of nights, a listing whose stretches carry the kind of their place. A month's stretches are [the day of its first night, how
   many nights, the place, or nothing]; a stay that runs over a month's end is a stretch in each. The key says each kind in words, with its nights */
const YEAR = {
  year: 2026, places: ["Riverside", "Old Town", "Harbour", "Hillside", "Lakeside"],
  months: [[[3, 3, 1], [14, 2, 2], [20, 5, 1]], [[6, 3, 3], [13, 2, 2], [25, 4, 1]], [[1, 2, 1], [12, 4, 4], [27, 2, 2]], [[9, 5, 3], [17, 3, 1]], [[1, 3, 5], [4, 2, 1], [22, 4, 2]], [[5, 2, 1], [18, 7, 3]],
    [[10, 3, 2], [24, 8, 4]], [[1, 2, 4], [14, 4, 1], [28, 3, 5]], [], [[2, 3, 3], [16, 6, 1]], [[6, 2, 2], [13, 4, 5], [17, 3, 1]], [[4, 3, 1]]],
};
const YEAR_PLAIN = { year: 2025, open: 4, months: [[[10, 2]], [[7, 3], [21, 2]], [], [[18, 4]], [[1, 4], [23, 3]], [[13, 2]], [[4, 5]], [[29, 3]], [[1, 1], [12, 3]], [[24, 4]], [], [[20, 9]]] };
const nightsSaid = (n) => (n === 1 ? "night" : "nights");
function yearOfNights(y) {
  const by = (list) => (y.places || []).map((p, i) => [p, list.filter((s) => s[2] === i + 1).reduce((t, s) => t + s[1], 0)]).filter(([, n]) => n);
  const row = (list, m) => {
    const days = new Date(Date.UTC(y.year, m + 1, 0)).getUTCDate(), n = list.reduce((t, s) => t + s[1], 0), in_ = by(list).sort((a, b) => b[1] - a[1]);
    const where = in_.length > 1 ? `, most in ${in_[0][0]}` : in_.length ? `, all in ${in_[0][0]}` : "";
    return `<li><button type="button" class="amb-year__month"${y.open === m ? ' aria-current="true"' : ""} data-spec-toast="Nothing opens: this is a specimen"><span class="amb-year__name">${AG_MON[m]}</span><svg class="amb-year__nights" viewBox="0 0 31 1" preserveAspectRatio="none" aria-hidden="true"><rect class="amb-year__track" x="0" y="0" width="${days}" height="1"/>${list.map(([d, k, p]) => `<rect${p ? ` class="amb-kind-${p}"` : ""} x="${d - 1}" y="0" width="${k}" height="1"/>`).join("")}</svg><span class="amb-year__count">${n}<span class="amb-vh"> ${nightsSaid(n)}${where}</span></span></button></li>`;
  };
  const key = y.places && by(y.months.flat()).map(([p, n]) => `<li><span class="amb-legend__key amb-kind-${y.places.indexOf(p) + 1}"></span><span class="amb-legend__name">${p}</span><span class="amb-legend__value">${n}<span class="amb-vh"> ${nightsSaid(n)}</span></span></li>`).join("");
  return `<ol class="amb-year" role="list" aria-label="Every night of ${y.year}">\n${y.months.map(row).join("\n")}\n</ol>${key ? `\n<ul class="amb-legend">${key}</ul>` : ""}`;
}
const rate = (label, unit, n, move, tone) => `<div class="amb-tile"><span class="amb-tile__label">${label}</span>${unitFigure(unit, n)}<span class="amb-tile__delta amb-${tone}">${move}</span></div>`;
const strip = (rates, basis) => `<div class="amb-tiles amb-tiles--strip">${rates.map((r) => rate(...r)).join("")}<p class="amb-basis">${basis}</p></div>`;

/* the dashboard: Sample Trading's sales for October 2026, in MYR '000 unless a line says otherwise */
const S = { months: ["May", "Jun", "Jul", "Aug", "Sep", "Oct"], now: [338.0, 352.4, 349.8, 371.5, 389.2, 412.6], then: [321.5, 330.2, 336.0, 341.8, 352.7, 368.9],
  channels: [["Wholesale", 206.3], ["Retail", 123.8], ["Online", 61.9], ["Everything else", 20.6]], collectedShare: 90, dso: [41, 40, 38, 39, 36, 34],
  orders: [48, 55, 21, 0, 44, 51, 47, 62, 58, 24, 0, 46, 53, 49, 66, 61, 19, 0, 52, 57, 45, 64, 68, 26, 0, 50, 59, 54, 71, 63, 23],
  ageing: [["Not yet due", 62, 248.5], ["1 to 30 days late", 21, 96.2], ["31 to 60 days late", 9, 41.3], ["More than 60 days late", 3, 12.4]] };
S.sales = S.now[5]; S.onYear = r1(100 * (S.sales / S.then[5] - 1)); S.onMonth = r1(100 * (S.sales / S.now[4] - 1));
S.collected = r1(S.sales * S.collectedShare / 10) / 10; S.count = S.orders.reduce((a, b) => a + b, 0); S.days = S.orders.filter(Boolean).length;
S.average = Math.round((S.sales * 1000 / S.count) * 100) / 100; S.owed = sum(S.ageing.map((a) => a[2])); S.late = S.ageing[3];
if (r1(sum(S.channels.map((c) => c[1]))) !== S.sales || S.onYear !== 11.8 || S.onMonth !== 6 || S.days !== 27 || S.dso[0] - S.dso[5] !== 7 || r1(sum(S.ageing.map((a) => r1(100 * a[2] / S.owed)))) !== 100)
  throw new Error("the specimen's dashboard figures no longer add up");
const longMonths = ["May 2026", "June 2026", "July 2026", "August 2026", "September 2026", "October 2026"];
const PROV = "October's books close on 20 Nov 2026";
const barsChart = (open) => chart({ what: "Sales by month, MYR '000", note: "May to October, this year against last", top: 500, steps: 5, short: S.months, long: ["May", "June", "July", "August", "September", "October"], head: "Month",
  series: [{ name: "2026", values: S.now }, { name: "2025", values: S.then }], prov: [0, 5], open, basis: `${claim("estimate")} October 2026 is provisional until ${PROV}. The other months are from closed books.` });
const dsoChart = (open) => chart({ what: "Time taken to collect an invoice, days", note: "May to October 2026, the average at each month's end", top: 50, steps: 5, short: S.months, long: longMonths, head: "Month end", fmt: f0, lines: true,
  series: [{ name: "Days", values: S.dso }], open, basis: `${claim("estimate")} Receivables at each month's end over that month's sales, times the days in the month.` });
const ratesChart = chart({ what: "What the money costs and earns, % p.a.", note: "May to October 2026, at each month's end", top: 8, steps: 4, short: S.months, long: longMonths, head: "Month end", fmt: f2, lines: true, open: true,
  series: [{ name: "Term loan", values: [6.1, 6.1, 5.85, 5.85, 5.6, 4.85] }, { name: "Overdraft", values: [7.4, 7.4, 7.15, 7.15, 6.9, 6.9] }, { name: "Deposit", values: [2.6, 2.6, 2.65, 2.7, 2.7, 2.75] }],
  basis: `${claim("verified")} Each lender's own notice of its rate, filed by month.` });
const fxChart = chart({ what: "One US dollar, MYR", note: "May to October 2026, at each month's end. The axis starts at 4.40, not zero.", top: 4.48, floor: 4.4, steps: 4, scaleFmt: f2, short: S.months, long: longMonths, head: "Month end", fmt: (n) => n.toFixed(4), lines: true,
  series: [{ name: "MYR", values: [4.468, 4.4525, 4.459, 4.4415, 4.4245, 4.421] }], basis: `${claim("assumption")} Indicative mid rates, not a bank's quotation.` });
/* 0.7.39: October's sales by branch against each branch's target, the two short of it in focus; the five add up to October's sales */
S.branches = [["North", "Nth", 102.4], ["South", "Sth", 94.8], ["East", "East", 61.5], ["West", "West", 83.7], ["Port", "Port", 70.2]]; S.target = 75;
S.missed = S.branches.map((b, i) => (b[2] < S.target ? i : -1)).filter((i) => i >= 0);
if (r1(sum(S.branches.map((b) => b[2]))) !== S.sales || S.missed.length !== 2) throw new Error("the specimen's branches no longer add up to October's sales");
const branchChart = chart({ what: "Sales by branch, October 2026, MYR '000", note: `Each branch's target is MYR ${f0(S.target * 1000)}`, top: 120, steps: 4, short: S.branches.map((b) => b[1]), long: S.branches.map((b) => b[0]), head: "Branch",
  series: [{ name: "Sales", values: S.branches.map((b) => b[2]) }], focus: { points: S.missed, name: "Short of target", rest: "At or above target" }, values: true, ref: { value: S.target, name: `Target, ${S.target}` },
  basis: `${claim("estimate")} Provisional until ${PROV}. Each target was set in January.` });
const shareChart = share({ what: "October sales by channel, MYR '000", pieces: S.channels, basis: `${claim("estimate")} Provisional, as the month's sales are.` });
const calChart = calendar({ what: "Orders by day, October 2026", note: `${f0(S.count)} orders. None on the four Sundays.`, first: 3, counts: S.orders, unit: "orders", basis: `${claim("verified")} The order book, as at 31 Oct 2026.` });
const ratesStrip = strip([["US dollar", "MYR", "4.4210", "0.0035 lower than September", "muted"], ["Singapore dollar", "MYR", "3.4105", "0.0060 higher than September", "muted"], ["Euro", "MYR", "4.7820", "0.0110 lower than September", "muted"],
  ["Term loan", "% p.a.", "4.85", "75 bp lower than September", "muted"], ["Overdraft", "% p.a.", "6.90", "No change", "muted"], ["Deposit", "% p.a.", "2.75", "5 bp higher than September", "muted"]],
  `${claim("assumption")} Indicative rates as at 31 Oct 2026, in ringgit for one unit of each currency. The loan and deposit rates are each lender's own.`);
const provFigure = (n) => `<span class="amb-tile__figure"><span class="amb-unit">MYR</span> <span class="amb-prov">${n}</span></span>`;
const leadTiles = `<div class="amb-tiles">
<div class="amb-tile amb-tile--lead"><span class="amb-tile__label">Sales, October</span>${provFigure(f2(S.sales * 1000))}<span class="amb-tile__delta amb-pos">+${S.onMonth.toFixed(1)}% on September, +${S.onYear.toFixed(1)}% on October 2025</span><span class="amb-basis">${claim("estimate")} Provisional until ${PROV}.</span></div>
${docTile("Collected", figure(f2(S.collected * 1000)), `${S.collectedShare}% of October's sales`, "muted", `${claim("verified")} Meridian Bank statement, 31 Oct 2026.`)}
${docTile("Orders", `<span class="amb-tile__figure">${f0(S.count)}</span>`, `On ${S.days} of 31 days`, "muted", `${claim("verified")} The order book, as at 31 Oct 2026.`)}
<div class="amb-tile"><span class="amb-tile__label">Average order</span>${provFigure(f2(S.average))}<span class="amb-tile__delta amb-muted">Sales over orders</span><span class="amb-basis">${claim("estimate")} Provisional, as the month's sales are.</span></div>
</div>`;
const ageingTable = `<table class="amb-table amb-table--stack amb-table--figures"><caption>What customers owe, by age, as at 31 Oct 2026</caption>
<thead><tr><th scope="col">Age</th><th scope="col" class="is-num">Invoices, number</th><th scope="col" class="is-num">Amount, MYR '000</th><th scope="col" class="is-num">Share, %</th></tr></thead><tbody>
${S.ageing.map(([age, n, v]) => `<tr><th scope="row">${age}</th><td data-label="Invoices, number" class="is-num">${n}</td><td data-label="Amount, MYR '000" class="is-num">${f1(v)}</td><td data-label="Share, %" class="is-num">${f1(100 * v / S.owed)}</td></tr>`).join("\n")}
</tbody><tfoot><tr><th scope="row">Total</th><td data-label="Invoices, number" class="is-num">${S.ageing.reduce((a, b) => a + b[1], 0)}</td><td data-label="Amount, MYR '000" class="is-num">${f1(S.owed)}</td><td data-label="Share, %" class="is-num">100.0</td></tr></tfoot></table>
<p class="amb-basis">${claim("verified")} The sales ledger, as at 31 Oct 2026.</p>`;
const pane = (size, title, body) => `<section class="amb-pane${size ? " amb-pane--" + size : ""}"><h2 class="amb-pane__title">${title}</h2>\n${body}\n</section>`;
/* ---- Decks and print: the same refinancing, as a deck for the board and as its paper ----
   A slide is a face 960 by 540 that takes a zoom from its frame's width; a paper is a sheet that
   grows on a screen and flows over A4 pages in print. Both are built from the parts above. */
const DECK = { name: "Sample Trading Sdn Bhd: refinancing the term loan", mark: "Draft, 13 Nov 2026" };
const slideFoot = `<footer class="amb-slide__foot"><span>${DECK.name}</span><span>${DECK.mark}</span></footer>`;
/* a slide or a break may take a part's own mood (0.7.51: a slide's head stands on the mood's flood, a break on its whole mesh) */
const moodOf = (mood) => (mood ? ` data-mood="${mood}"` : "");
const slide = (kicker, title, body, two = false, mood = "") => `<section class="amb-slide"${moodOf(mood)}><div class="amb-slide__face">
<header class="amb-slide__head"><p class="amb-slide__kicker">${kicker}</p><h2 class="amb-slide__title">${title}</h2></header>
<div class="amb-slide__body${two ? " amb-slide__body--two" : ""}">
${body}
</div>
${slideFoot}
</div></section>`;
const slideCover = (h) => `<section class="amb-slide amb-slide--cover"><div class="amb-slide__face amb-mesh">
<span class="amb-chip amb-chip--glass">Deck, 13 Nov 2026</span>
<${h} class="amb-hero__title">Moving the term loan to Meridian Bank saves ${myr(L.net)} over five years</${h}>
<p class="amb-hero__sub">The rate falls by ${Math.round((L.now - L.after) * 100)} bp and the costs of moving are won back in month ${L.payback}. One condition: the break fee is confirmed in writing first.</p>
<p class="amb-hero__time">Sample Trading Sdn Bhd. For the board, 20 Nov 2026.</p>
</div></section>`;
const slideBreak = (part, title, sub, mood = "") => `<section class="amb-slide amb-slide--break"${moodOf(mood)}><div class="amb-slide__face">
<p class="amb-slide__kicker">${part}</p>
<h2 class="amb-slide__title">${title}</h2>
<p class="amb-hero__sub">${sub}</p>
</div></section>`;
const slideTiles = `<div class="amb-tiles">
${docTile("Net saving, five years", figure(f2(L.net * 1000)), `${myr(sum(L.saved))} of interest, less ${myr(L.costs)} of costs`, "muted", `${claim("estimate")} Not discounted.`)}
${docTile("Rate offered", unitFigure("% p.a.", L.after.toFixed(2)), `${Math.round((L.now - L.after) * 100)} bp lower than ${L.now.toFixed(2)}% today`, "pos", `${claim("verified")} Offer letter, 03 Nov 2026.`)}
${docTile("Costs won back", unitFigure("month", L.payback), "of 60, in March 2028", "muted", `${claim("estimate")} Savings spread evenly within each year.`)}
</div>`;
const slideVerdict = `<div class="amb-verdict">${chip("Proceed", "pos")}<p class="amb-verdict__reading">Move the loan once the break fee is confirmed in writing at 1.0% or less.</p></div>`;
const interestChart = (open) => chart({ what: `Interest by year, ${UNIT}`, note: "2027 to 2031, at today's rate and at the rate offered", top: 800, steps: 4, short: L.years.map(String), long: L.years.map(String), head: "Year", open,
  series: [{ name: "At 6.10% p.a.", values: L.iNow }, { name: "At 4.85% p.a.", values: L.iAfter }], basis: `${claim("estimate")} On the balance at the start of each year, repaid ${myr(L.repay)} a year.` });
const slideCompare = `<table class="amb-table amb-table--figures amb-table--compare"><caption>What the move changes</caption>
<thead><tr><th scope="col">Measure</th><th scope="col" class="is-num">Before</th><th scope="col" class="is-num">After</th></tr></thead><tbody>
<tr><th scope="row">Rate, % p.a.</th><td class="is-num">${L.now.toFixed(2)}</td><td class="is-num">${L.after.toFixed(2)}</td></tr>
<tr><th scope="row">Interest over five years, ${UNIT}</th><td class="is-num">${f1(sum(L.iNow))}</td><td class="is-num">${f1(sum(L.iAfter))}</td></tr>
<tr><th scope="row">DSCR in 2027, x</th><td class="is-num">${L.dscrNow}</td><td class="is-num">${L.dscrAfter}</td></tr>
</tbody></table>
<p class="amb-basis">${claim("assumption")} DSCR from the 2027 budget: ${myr(L.cfads)} of cash for debt service.</p>`;
const slideNotice = `<div class="amb-notice amb-notice--warn">${ic("info")}<span><span class="amb-notice__title">The new facility brings a covenant</span>Meridian Bank asks for a DSCR of ${L.covenant.toFixed(2)}x or more, tested each year. The 2027 budget gives ${L.dscrAfter}x: a fall of about ${L.fall}% in cash for debt service would use the room up.</span></div>`;
const deckSteps = `<ol class="amb-steps">
${step("done", "The offer is in hand", "Meridian Bank, 03 Nov 2026: 4.85% p.a., fixed for five years.", "Done", "pos")}
${step("now", "The break fee is confirmed in writing", "Juniper Finance is asked to confirm 1.0% or less by 18 Nov 2026.", "Now", "warn")}
${step("", "The board decides", "20 Nov 2026, on this deck and the paper behind it.", "Next")}
${step("", "The loan moves", "Facility signed and the old loan settled on 01 Dec 2026.", "To come")}
</ol>`;
/* 0.7.87: a table of words whose columns are held (a share on each long one's head), and what is said over a slide, under it and shut */
const heldRow = (what, w, src) => `<tr><th scope="row">${what}</th><td data-label="Standing">${claim(w)}</td><td data-label="What it rests on">${src}</td></tr>`;
const slideHeld = `<table class="amb-table amb-table--stack amb-table--even"><caption>What the saving stands on</caption>
<thead><tr><th scope="col">Figure</th><th scope="col" class="amb-col-20">Standing</th><th scope="col" class="amb-col-50">What it rests on</th></tr></thead><tbody>
${heldRow(`The rate, ${L.after.toFixed(2)}% p.a.`, "verified", 'The offer letter of 03 Nov 2026, fixed for five years and open for acceptance until the end of the year')}
${heldRow("The break fee, 1.0%", "verified", "Clause 9.2 of the facility agreement, 14 Mar 2024. The lender has said by telephone that it may waive half")}
${heldRow("Legal costs", "estimate", "One quotation of 30 Oct 2026. A second is due before the board meets")}
${heldRow("Cash for the debt", "assumption", "The 2027 budget, approved on 20 Oct 2026")}
</tbody></table>`;
const notesFor = (...ps) => `\n<details class="amb-said"><summary>Notes</summary>${ps.map((p) => `<p>${p}</p>`).join("")}</details>`;
/* the cover and the proposal take the deck's mood from the shell (Dusk); each part takes one of its own, on its break and its slides */
const deckSlides = (h) => [slideCover(h),
  slide("The proposal", `The move saves ${myr(L.net)} after its costs are paid`, `${slideVerdict}\n${slideTiles}`) + notesFor("Start with the condition, not the saving: the board has been told twice that the fee may be waived, and nobody has it in writing.", "If asked about the covenant, say it is on the slide after next."),
  slideBreak("Part 1 of 2", "The figures", "What the loan costs now, what it would cost, and what the move does to the cover for the debt.", "lagoon"),
  slide("The figures", "Interest falls most while the balance is highest", interestChart(false), false, "lagoon") + notesFor("Point at 2027. A third of the whole saving comes in the first year, which is why waiting until the summer costs money."),
  slide("The figures", "Cover for the debt improves, and a covenant arrives", `<div class="amb-stack">${slideCompare}</div>\n${slideNotice}`, true, "lagoon"),
  slide("The figures", "Two of the four figures are on paper already", slideHeld, false, "lagoon"),
  slideBreak("Part 2 of 2", "What happens next", "One condition before the board decides, and the dates that follow.", "flare"),
  slide("What happens next", "The board decides on 20 Nov 2026, once the fee is confirmed", deckSteps, false, "flare")];
const deck = (slides) => `<div class="amb-deck">\n${slides.join("\n")}\n</div>`;
/* the paper: the report's own sections on a sheet, with a running head, a cover, and one section
   that asks for a page of its own */
const paperHead = `<header class="amb-paper__head"><span>${DECK.name}</span><span>${DECK.mark}</span></header>`;
const paperActions = `<table class="amb-table amb-table--stack amb-table--register"><caption>Who does what, and by when</caption>
<thead><tr><th scope="col">Action</th><th scope="col">Owner</th><th scope="col">Due</th><th scope="col">State</th></tr></thead><tbody>
${action("Confirm the break fee in writing", "At 1.0% of the amount prepaid, or less", "Finance manager", "18 Nov 2026", "Due", "warn")}
${action("Take a second quotation for the legal costs", "", "Company secretary", "21 Nov 2026", "Open", "")}
${action("Put the move to the board", "With this paper", "Finance director", "20 Nov 2026", "Open", "")}
</tbody></table>`;
const paperSecs = (short) => `${sec("decision", "Decision sought", "", `<div class="amb-stack">${verdict}</div>\n${prose}`)}
${sec("figures", "The figures", "in thousands of ringgit", `<div class="amb-stack">${figTable}${short ? "" : `\n${interestChart(true)}\n${compareTable}`}</div>`)}${short ? "" : `
${sec("findings", "Findings", "three, the most severe first", `<div class="amb-stack">${findings}</div>`)}
${sec("evidence", "Evidence", "how far each figure can be trusted", `<div class="amb-stack">${evidenceTable}</div>`).replace('class="amb-sec"', 'class="amb-sec amb-sec--page"')}
${sec("actions", "Actions", "before the board meets", `<div class="amb-stack">${paperActions}</div>`)}`}`;
const paperHero = (cover, h = "h1") => `<header class="amb-hero amb-hero--doc${cover ? " amb-hero--cover" : ""} amb-mesh"><span class="amb-chip amb-chip--glass">Board paper, 13 Nov 2026</span><${h} class="amb-hero__title">Moving the term loan to Meridian Bank saves ${myr(L.net)} over five years</${h}><p class="amb-hero__sub">The rate falls by ${Math.round((L.now - L.after) * 100)} bp and the costs of moving are won back in month ${L.payback}. One condition: the break fee is confirmed in writing first.</p><p class="amb-hero__time">Sample Trading Sdn Bhd. For the board, 20 Nov 2026. Figures as at 31 Oct 2026.</p></header>`;
const paperTiles = `<div class="amb-tiles">
${docTile("Net saving, five years", figure(f2(L.net * 1000)), `${myr(sum(L.saved))} of interest, less ${myr(L.costs)} of costs`, "muted", `${claim("estimate")} Not discounted.`)}
${docTile("Rate offered", unitFigure("% p.a.", L.after.toFixed(2)), `${Math.round((L.now - L.after) * 100)} bp lower than ${L.now.toFixed(2)}% today`, "pos", `${claim("verified")} Offer letter, 03 Nov 2026 (#014)`)}
${docTile("Cost of moving", figure(f2(L.costs * 1000)), `Break fee ${myr(L.breakFee)}, legal ${myr(L.legal)}`, "muted", `${claim("estimate")} The fee is in the agreement; legal costs are one quotation.`)}
${docTile("Costs won back", unitFigure("month", L.payback), "of 60, in March 2028", "muted", `${claim("estimate")} Savings spread evenly within each year.`)}
</div>`;
/* cover: the headline stands on a sheet of its own before the paper; without one it opens the paper */
const paper = (cover, short = false, h = "h1") => `${cover ? paperHero(true, h) + "\n" : ""}<div class="amb-paper">
${paperHead}
${cover ? "" : paperHero(false, h) + "\n"}<div class="amb-doc">${short ? "" : contents([["decision", "Decision sought"], ["figures", "The figures"], ["findings", "Findings"], ["evidence", "Evidence"], ["actions", "Actions"]])}
<div class="amb-doc__body">
${short ? "" : paperTiles + "\n"}${paperSecs(short)}
</div></div>
</div>`;
/* ---- Work: the parts of an app where people decide, answer and keep a record (0.5) ----
   An invented desk that sells an invented good in bags. Each figure is worked out here: a value is
   bags times the price, a margin is the price less the cost over the price, an account price is
   the transfer price and 1.0% more. The screen is Flare because supply is tight, and says so in a
   word for the staff who read it. */
const WK = { cost: 38.6, list: 44.5, stock: 140, ask: 41.2, bags: 120, kite: { bags: 300, price: 44.5 }, owed: 2670 };
WK.value = r2(WK.bags * WK.ask);
WK.margin = (100 * (WK.ask - WK.cost)) / WK.ask;
WK.kite.value = r2(WK.kite.bags * WK.kite.price);
WK.kite.margin = (100 * (WK.kite.price - WK.cost)) / WK.kite.price;
WK.account = r2(WK.value * 1.01);
function r2(n) { return Math.round(n * 100) / 100; }
const stat = (label, value) => `<div class="amb-stat"><span class="amb-stat__label">${label}</span><span class="amb-stat__value">${value}</span></div>`;
const approval = (decided) => `<article class="amb-task">
<div class="amb-task__head"><span class="amb-task__kind">Approval</span></div>
<h3 class="amb-task__title">Order 0418, Harbour Mart: ${WK.bags} bags at MYR ${f2(WK.ask)}</h3>
<div class="amb-task__figures">${stat("Value", money("MYR " + f2(WK.value)))}${stat("Margin", WK.margin.toFixed(1) + "%")}</div>
<p class="amb-task__text">Asked to match a rival's quotation. Stock covers it: ${WK.stock} bags on hand.</p>
<ul class="amb-task__flags"><li><span class="amb-chip amb-chip--warn">Margin under 8.0%</span></li><li><span class="amb-chip amb-chip--warn">MYR ${f2(WK.list - WK.ask)} a bag under the list</span></li></ul>
${decided ? `<p class="amb-task__decided"><span class="amb-chip amb-chip--pos">Approved</span>By the desk lead at 14:31</p>` : `<div class="amb-task__acts"><button type="button" class="amb-pill amb-pill--sm" data-amb-open="sheet-otp">Approve</button><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="Nothing was refused: this is a specimen">Refuse</button></div>`}
</article>`;
const approvalKite = `<article class="amb-task">
<div class="amb-task__head"><span class="amb-task__kind">Approval</span></div>
<h3 class="amb-task__title">Order 0415, Kite Grocers: ${WK.kite.bags} bags at MYR ${f2(WK.kite.price)}</h3>
<div class="amb-task__figures">${stat("Value", money("MYR " + f2(WK.kite.value)))}${stat("Margin", WK.kite.margin.toFixed(1) + "%")}</div>
<p class="amb-task__text">At the list price. Over the MYR 10,000.00 a desk approves alone.</p>
<p class="amb-task__decided"><span class="amb-chip amb-chip--pos">Approved</span>By the desk lead at 11:05</p>
</article>`;
/* a to-do's controls, up to three, the way there first: [words, what the specimen says] is a button, with a third, its href, a link; a string is the control as written */
const ctl = (c) => typeof c === "string" ? c : c[2] ? `<a class="amb-pill amb-pill--sm amb-pill--quiet" href="${c[2]}" data-spec-toast="${c[1]}">${c[0]}</a>` : `<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="${c[1]}">${c[0]}</button>`;
const todo = (tone, word, kind, title, text, figures, acts, meter = "") => `<article class="amb-task${tone ? " amb-task--" + tone : ""}">
<div class="amb-task__head"><span class="amb-task__kind">${kind}</span><span class="amb-chip${tone ? " amb-chip--" + tone : ""}">${word}</span></div>
<h3 class="amb-task__title">${title}</h3>
${figures ? `<div class="amb-task__figures">${figures}</div>\n` : ""}${meter ? meter + "\n" : ""}<p class="amb-task__text">${text}</p>
${acts ? `<div class="amb-task__acts">${acts.map(ctl).join("")}</div>` : ""}
</article>`;
/* 0.7.41 (G17): a to-do's figure against a stated whole, a meter straight after its figures (the Parts' to-do; the work screen's has none) */
const owedMeter = `<progress class="amb-meter" max="5000" value="${WK.owed}" aria-label="MYR ${f2(WK.owed)} of the MYR 5,000.00 largest balance"></progress>`;
const mkTodos = (meter = "") => [
  todo("neg", "Overdue", "To do", "Chase the payment for order 0402", "Juniper Kitchens was due to pay on 10 Nov 2026 and has not.", stat("Owed", money("MYR " + f2(WK.owed))), [["Send a reminder", "Nothing was sent: this is a specimen"], `<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-amb-copy="Juniper Kitchens: order 0402, MYR ${f2(WK.owed)}, was due on 10 Nov 2026.">Copy the reminder</button>`, ["Their rows", "This opens their rows: this is a specimen", "#rows"]], meter),
  todo("warn", "Due", "To do", "Confirm Friday's delivery with the supplier", "Due today: the supplier holds the lorry until 17:00.", stat("On hand", `${WK.stock} bags`), [["Confirm", "Nothing was confirmed: this is a specimen"]]),
];
const todos = mkTodos();
const todoWatch = todo("", "Watch", "To do", "Kite Grocers is a day past its usual order", "Nothing to do yet: if no order comes by Friday, it becomes a to-do.", "", [["Their orders", "This opens their orders: this is a specimen", "#orders"]]);
const todoDone = todo("pos", "Done", "To do", "Count the Port store", "Counted at 08:30: the count matches the book.", "", null);
const waiting = (t, who, title, kind, age, act) => `<li><button type="button" class="amb-row">${thumb(t, "")}${text(title, `${who}, ${kind}`)}<span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__age">${age}</span><span class="amb-row__act">${act}</span></span></button></li>`;
const inbox = `<ul class="amb-list amb-list--ruled">
${waiting("TP", "Tide Provisions", "Can you hold 80 bags until Monday?", "a question", "12 min", "Answer")}
${waiting("HM", "Harbour Mart", "The transfer slip for order 0411", "a payment", "1 h", "Match")}
${waiting("KG", "Kite Grocers", "Asks when Friday's delivery arrives", "a delivery", "3 h", "Reply")}
</ul>`;
const filters = `<div class="amb-segment amb-segment--wrap" role="group" aria-label="Show">
<button type="button" class="amb-segment__opt" aria-pressed="true">All <span class="amb-segment__count">6</span></button>
<button type="button" class="amb-segment__opt" aria-pressed="false">Approvals <span class="amb-segment__count">1</span></button>
<button type="button" class="amb-segment__opt" aria-pressed="false">To do <span class="amb-segment__count">2</span></button>
<button type="button" class="amb-segment__opt" aria-pressed="false">Messages <span class="amb-segment__count">3</span></button>
<button type="button" class="amb-segment__opt" aria-pressed="false" aria-disabled="true">Group orders <span class="amb-segment__count">0</span></button>
</div>`;
/* 0.7.36: a tree of introductions, who brought whom: [name, word, [brought...]] */
const TREE = [
  ["Harbour Mart", "Member", [
    ["Kite Grocers", "Member", [["Tide Provisions", "New this month"], ["Larch Cafe", "Paused"]]],
    ["Port Bakery", "Member", [["Maple Deli", "New this month"]]],
  ]],
  ["Juniper Kitchens", "Member", [
    ["Cedar Diner", "Member", [["Fern Canteen", "Member", [["Willow Bar and Grill at the Harbour Steps", "New this month"]]]]],
    ["Birch Pantry", "Paused"],
  ]],
  ["Moss Market", "Member"],
];
/* each box opens that person; the one open beside the tree is current */
const treeBox = (n, w) => `<button type="button" class="amb-tree__box"${n === "Kite Grocers" ? ' aria-current="true"' : ""} data-spec-toast="This opens ${n}: this is a specimen"><span class="amb-tree__name">${n}</span><span class="amb-tree__word">${w}</span></button>`;
const treeList = (people) => people.map(([n, w, kids]) => `<li>${treeBox(n, w)}${kids ? `<ul class="amb-tree__sub" role="list" aria-label="Brought by ${n}">${treeList(kids)}</ul>` : ""}</li>`).join("\n");
const tree = `<ul class="amb-tree" role="list" aria-label="Who brought whom">\n${treeList(TREE)}\n</ul>`;
/* 0.7.36: an agenda, a calendar of names: who falls due on which day. Rails of names on no day ([tone, word, [[name,
   figure]]]), then five weeks from a Monday, the days by their place from it; today is the sixth, Saturday 14 Nov 2026 */
const AG = {
  start: Date.UTC(2026, 10, 9), today: 5,
  rails: [
    ["neg", "Owes money", [["Juniper Kitchens", "MYR 2,670.00"]]],
    ["warn", "Past their usual day", [["Kite Grocers", "MYR 410.00"], ["Harbour Mart", "MYR 1,120.00"]]],
    ["", "Gone quiet", [["Larch Cafe", "MYR 95.00"]]],
  ],
  days: { 5: [["Tide Provisions", "MYR 240.00"]], 7: [["Port Bakery", "MYR 180.00"], ["Maple Deli", "MYR 75.00"]], 10: [["Cedar Diner", "MYR 320.00"]], 15: [["Fern Canteen", "MYR 140.00"]], 18: [["Willow Bar", "MYR 60.00"]], 24: [["Birch Pantry", "MYR 210.00"]], 31: [["Moss Market", "MYR 150.00"]] },
};
const AG_DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], AG_MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const agId = (n) => "due-" + n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
/* 0.7.93: a third thing in a name is its kind, whose dot the chip opens with */
const agChip = ([n, f, k]) => `<li><button type="button" class="amb-agenda__chip${k ? " amb-kind-" + k : ""}" data-amb-open="${agId(n)}">${k ? '<span class="amb-chip__dot"></span>' : ""}<span class="amb-agenda__name">${n}</span><span class="amb-agenda__figure">${f}</span></button></li>`;
const agDay = (i, at = AG) => {
  const d = new Date(at.start + i * 864e5), iso = d.toISOString().slice(0, 10), names = at.days[i];
  const state = i < at.today ? " is-past" : i === at.today ? " is-today" : "";
  return `<li class="amb-agenda__day${state}"><time class="amb-agenda__date" datetime="${iso}">${i === at.today ? "Today, " : ""}<span class="amb-agenda__dow">${AG_DOW[i % 7]}</span> ${String(d.getUTCDate()).padStart(2, "0")} ${AG_MON[d.getUTCMonth()]}</time>${names ? `<ul class="amb-agenda__chips" role="list">${names.map(agChip).join("")}</ul>` : ""}</li>`;
};
const agenda = `<div class="amb-agenda">
<div class="amb-agenda__rails">
${AG.rails.map(([tone, word, names]) => `<div class="amb-agenda__rail${tone ? " amb-agenda__rail--" + tone : ""}"><h3 class="amb-agenda__head">${word} <span class="amb-agenda__count">${names.length}</span></h3><ul class="amb-agenda__chips" role="list">${names.map(agChip).join("")}</ul></div>`).join("\n")}
</div>
<ol class="amb-agenda__dows" aria-hidden="true">${AG_DOW.map((d) => `<li>${d}</li>`).join("")}</ol>
<ol class="amb-agenda__days" role="list" aria-label="Five weeks from Monday 09 Nov 2026">
${Array.from({ length: 35 }, (_, i) => agDay(i)).join("\n")}
</ol>
</div>`;
/* each name's figures, in the sheet its chip opens: what is owed on a name that owes, what the next order earns on the rest */
const agSheet = ([n, f], what) => `<dialog class="amb-sheet" id="${agId(n)}" aria-labelledby="${agId(n)}-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="${agId(n)}-title">${n}</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body"><div class="amb-tiles"><div class="amb-tile"><span class="amb-tile__label">${what}</span><span class="amb-tile__figure">${f}</span></div><div class="amb-tile"><span class="amb-tile__label">Usual gap</span><span class="amb-tile__figure">12 days</span></div></div>
<p class="amb-field__hint">Last ordered on 02 Nov 2026.</p></div>
</dialog>`;
/* 0.7.93: a calendar of stays, each on the day it begins, its name opening with the dot of its area's kind and its second line with the area's word:
   three weeks from Monday 02 Nov 2026, the November of the year of nights in the parts for data, and no today, since all three are booked ahead */
const STAYS = { start: Date.UTC(2026, 10, 2), days: { 4: [["Old Mill House", "Old Town, 2 nights", 2, "08 Nov"]], 11: [["Lake Lodge", "Lakeside, 4 nights", 5, "17 Nov"]], 15: [["River House", "Riverside, 3 nights", 1, "20 Nov"]] } };
const stayAgenda = `<div class="amb-agenda">
<ol class="amb-agenda__dows" aria-hidden="true">${AG_DOW.map((d) => `<li>${d}</li>`).join("")}</ol>
<ol class="amb-agenda__days" role="list" aria-label="Three weeks from Monday 02 Nov 2026">
${Array.from({ length: 21 }, (_, i) => agDay(i, STAYS)).join("\n")}
</ol>
</div>`;
const staySheets = Object.values(STAYS.days).flat().map(([n, f, , out]) => `<dialog class="amb-sheet" id="${agId(n)}" aria-labelledby="${agId(n)}-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="${agId(n)}-title">${n}</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body"><div class="amb-tiles"><div class="amb-tile"><span class="amb-tile__label">Nights</span><span class="amb-tile__figure">${/\d+/.exec(f)[0]}</span></div><div class="amb-tile"><span class="amb-tile__label">Check out</span><span class="amb-tile__figure">${out}</span></div></div>
<p class="amb-field__hint">${f.split(",")[0]}. Booked on 02 Oct 2026.</p></div>
</dialog>`).join("\n");
const agSheets = [...AG.rails.flatMap(([tone, , names]) => names.map((x) => agSheet(x, tone === "neg" ? "Owed" : "Next order earns"))), ...Object.values(AG.days).flat().map((x) => agSheet(x, "Next order earns"))].join("\n");
const journal = `<ol class="amb-journal">
<li class="amb-journal__entry"><p class="amb-journal__meta"><time datetime="2026-11-14T14:12">14 Nov 2026, 14:12</time><span class="amb-journal__ref">ORD 0418</span><span class="amb-journal__kind">Price asked</span></p><p class="amb-journal__text">MYR ${f2(WK.ask)} a bag asked, MYR ${f2(WK.list - WK.ask)} under the list price of MYR ${f2(WK.list)}.</p><span class="amb-journal__by">Harbour Mart, by message</span></li>
<li class="amb-journal__entry"><p class="amb-journal__meta"><time datetime="2026-11-14T09:40">14 Nov 2026, 09:40</time><span class="amb-journal__ref">ORD 0418</span><span class="amb-journal__kind">Quantity changed</span></p><p class="amb-journal__text">${WK.bags} bags, up from 100.</p><span class="amb-journal__by">Desk lead</span></li>
<li class="amb-journal__entry"><p class="amb-journal__meta"><time datetime="2026-11-13T16:05">13 Nov 2026, 16:05</time><span class="amb-journal__ref">ORD 0418</span><span class="amb-journal__kind">Order placed</span></p><p class="amb-journal__text">100 bags at the list price, from the North store.</p><span class="amb-journal__by">Harbour Mart, at the Counter</span></li>
</ol>`;
/* 0.7.60: a thread over two days, lines that quote the line they answer, a line whose words open its acts (Reply and Copy) and, in the
   box, the line a reply answers. Drawn twice (the work screen and the Parts), so each draw names its acts by its own prefix */
const ASK_LINE = `Can you do ${WK.bags} bags at MYR ${f2(WK.ask)}? A rival has quoted us that.`, ANSWER_LINE = "I will put it to the desk lead now. You will have an answer by 15:00.", HOLD_LINE = "Thank you. We will hold the order until then.";
/* 0.7.61: a row of reactions first in a line's acts (the one chosen pressed), Edit and Delete in a line of mine, the reactions under a
   line's meta, Seen with two ticks and Sent with one, and Edited before a line's time */
const REACTS = [["\u{1F44D}", "Thumbs up"], ["\u2764\uFE0F", "Heart"], ["\u{1F602}", "Laughing"], ["\u{1F62E}", "Surprised"], ["\u{1F622}", "Sad"], ["\u{1F64F}", "Thank you"]];
const reactRow = (chosen) => `<span class="amb-react" role="group" aria-label="React">${REACTS.map(([e, n]) => `<button type="button" class="amb-react__opt" aria-pressed="${n === chosen}" aria-label="${n}" data-spec-toast="Nothing was sent: this is a specimen">${e}</button>`).join("")}</span>`;
/* 0.7.68: a line's acts are a menu that floats over the thread from the line, each row a glyph and its words, Delete last in the neg */
const item = (glyph, words, attrs = "", c = "") => `<button type="button" class="amb-menu__item${c ? " " + c : ""}"${attrs ? " " + attrs : ""}>${ic(glyph)}${words}</button>`;
const NO = (what) => `data-spec-toast="${what}: this is a specimen"`;
const lineActs = (id, on, chosen, mine, to) => `<div class="amb-msg__acts amb-menu" id="${id}"${on ? "" : " hidden"}>${reactRow(chosen)}${to ? item("up", "Go to quote", `data-amb-to="${to}"`) : ""}${item("reply", "Reply", NO("Nothing to answer"))}${item("copy", "Copy", NO("Nothing was copied"))}${mine ? item("edit", "Edit", NO("Nothing to edit")) + item("trash", "Delete", NO("Nothing was deleted"), "amb-menu__item--danger") : ""}</div>`;
/* 0.7.68: the Parts' thread opens with its head (a way back, who and what they owe, the line naming where the box answers and its menu of
   choices, then No reply needed and a More circle with its menu), a line not sent offers Send again in its menu, and the box holds the way
   down to the newest line, two lines come since */
const threadHead = (p) => `<header class="amb-thread__head">${circle("back", "Back to messages", "", NO("Nowhere to go back to"))}<div class="amb-thread__who"><h3 class="amb-thread__title">Harbour Mart</h3><p class="amb-thread__sub">Owes MYR 1,250.00</p><div class="amb-menu-at"><button type="button" class="amb-thread__to" aria-expanded="false" aria-controls="${p}-to"><span>On ORD 0418</span>${ic("chevron")}</button><div class="amb-menu" id="${p}-to" hidden>${[["ORD 0418", true], ["ORD 0412", false], ["The chat", false]].map(([w, on]) => `<button type="button" class="amb-menu__item" aria-pressed="${on}" ${NO("Nothing was chosen")}>${w}${ic("check")}</button>`).join("")}</div></div></div><div class="amb-thread__ends">${circle("check", "No reply needed", "", NO("Nothing was marked"))}<div class="amb-menu-at">${circle("more", "More", "", `aria-expanded="false" aria-controls="${p}-more"`)}<div class="amb-menu" id="${p}-more" hidden>${item("pin", "Pin", NO("Nothing was pinned"))}${item("doc", "Open the order", NO("No order to open"))}</div></div></div></header>`;
const jumpDown = `<button type="button" class="amb-circle amb-thread__jump" aria-label="Newest, 2 new lines" ${NO("Nothing to scroll to")}>${ic("down")}<span class="amb-thread__jump-n" aria-hidden="true">2</span></button>`;
const reacted = (...rx) => `<p class="amb-msg__rx">${rx.map(([e, who]) => `<span class="amb-chip">${e}<span class="amb-vh">, from ${who}</span></span>`).join("")}</p>`;
const stateSent = `<span class="amb-msg__state">${ic("check")}Sent</span>`, stateSeen = `<span class="amb-msg__state is-seen">${ic("checks")}Seen</span>`;
const lineText = (id, on, words) => `<button type="button" class="amb-msg__text" aria-expanded="${on}" aria-controls="${id}">${words}</button>`;
const quoted = (who, words, to) => `<span class="amb-msg__quote"${to ? ` data-amb-to="${to}"` : ""}><b class="amb-msg__quote-who">${who}</b><span class="amb-msg__quote-text">${words}</span></span>`;
/* 0.7.65: in the Parts, the two lines that answer another name the line they answer (a tap on the quote goes there, and Go to quote opens
   their acts, a fifth on a line of mine), and the typing line stands under the thread; the work screen's thread stays as 0.7.62 drew it */
const thread = (p, jump = p === "part", id = (n) => (jump ? ` id="${p}-line-${n}"` : "")) => `${jump ? threadHead(p) + "\n" : ""}<ol class="amb-thread" aria-label="Messages with Harbour Mart">
<li class="amb-thread__day"><time datetime="2026-11-13">Yesterday</time></li>
<li class="amb-msg"><p class="amb-msg__text">Is the North store open on Saturday morning?</p><p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-13T17:40">17:40</time></p></li>
<li class="amb-msg amb-msg--mine">${lineText(p + "-acts-1", false, "Yes, from 08:00 to 13:00.")}<p class="amb-msg__meta"><span>You</span><time datetime="2026-11-13T17:52">17:52</time>${stateSeen}</p>${reacted(["\u{1F44D}", "Harbour Mart"])}${lineActs(p + "-acts-1", false, "", true)}</li>
<li class="amb-thread__day"><time datetime="2026-11-14">Today</time></li>
<li class="amb-msg"${id(2)}>${lineText(p + "-acts-2", true, ASK_LINE)}<p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:12">14:12</time></p>${reacted(["\u{1F64F}", "you"])}${lineActs(p + "-acts-2", true, "Thank you")}</li>
<li class="amb-msg amb-msg--mine"${id(3)}>${lineText(p + "-acts-3", false, quoted("Harbour Mart", ASK_LINE, jump && p + "-line-2") + ANSWER_LINE)}<p class="amb-msg__meta"><span>You</span><span>Edited</span><time datetime="2026-11-14T14:16">14:16</time>${stateSeen}</p>${lineActs(p + "-acts-3", false, "", true, jump && p + "-line-2")}</li>
<li class="amb-msg">${lineText(p + "-acts-4", false, quoted("You", ANSWER_LINE, jump && p + "-line-3") + HOLD_LINE)}<p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:17">14:17</time></p>${lineActs(p + "-acts-4", false, "", false, jump && p + "-line-3")}</li>
<li class="amb-msg">${lineText(p + "-acts-5", false, `<span class="amb-msg__pic amb-msg__pic--none">${ic("lock")}Photo. Unlock to see it.</span>`)}<p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:17">14:17</time></p>${lineActs(p + "-acts-5", false)}</li>
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text">The desk lead says yes to ${WK.bags} bags at MYR ${f2(WK.ask)}.</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:18">14:18</time>${stateSent}</p></li>
${jump ? `<li class="amb-msg amb-msg--mine is-error">${lineText(p + "-acts-6", false, "Can you take the delivery on Tuesday morning?")}<p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:19">14:19</time><span class="amb-msg__state">Not sent</span></p><div class="amb-msg__acts amb-menu" id="${p}-acts-6" hidden>${item("send", "Send again", NO("Nothing was sent"))}${item("copy", "Copy", NO("Nothing was copied"))}${item("trash", "Delete", NO("Nothing was deleted"), "amb-menu__item--danger")}</div></li>` : '<li class="amb-msg amb-msg--mine is-error"><p class="amb-msg__text">Can you take the delivery on Tuesday morning?</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:19">14:19</time><span class="amb-msg__state">Not sent</span><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="Nothing was sent: this is a specimen">Send again</button></p></li>'}
</ol>
${jump ? '<p class="amb-thread__typing" role="status">Typing</p>\n' : ""}<form class="amb-compose">${jump ? jumpDown : ""}<p class="amb-compose__ref"><span class="amb-compose__ref-text"><b>Replying to Harbour Mart</b> ${HOLD_LINE}</span>${circle("close", "Cancel the reply", "", 'data-spec-toast="The reply is cancelled: this is a specimen"')}</p>${circle("image", "Add a photo", "amb-compose__add", 'data-spec-toast="No photo was taken: this is a specimen"')}<textarea class="amb-input" rows="1" aria-label="A message to Harbour Mart" placeholder="Write to Harbour Mart"></textarea>${circle("send", "Send", "amb-circle--lg")}</form>`;
const secret = (id, more) => `<span class="amb-peek"><input class="amb-input" type="password" id="${id}" ${more}><button type="button" class="amb-peek__eye" aria-pressed="false" aria-label="Show the passphrase">${ic("eye")}</button></span>`;
const stepper = (id) => `<div class="amb-field"><label class="amb-field__label" for="${id}">Bags</label>
<div class="amb-stepper">${circle("minus", "Ten bags fewer", "amb-circle--lg", 'data-amb-step="-1"')}<input class="amb-input" id="${id}" type="number" inputmode="numeric" min="10" max="${WK.stock}" step="10" value="${WK.bags}">${circle("plus", "Ten bags more", "amb-circle--lg", 'data-amb-step="1"')}</div>
<span class="amb-field__hint">${WK.stock} in stock, in tens.</span></div>`;
/* 0.7.43 (G20): a stepper whose unit is not in its label says its figure with the unit, signed: a head above the row (the label, then the
   figure in words) and data-amb-unit on the field, which ambient.js keeps as the figure moves. The word is written here as the script writes it */
const planStepper = (id, label, what, by, value) => {
  const word = (value > 0 ? "+" : value < 0 ? "\u2212" : "") + Math.abs(value) + "%";
  return `<div class="amb-field"><div class="amb-stepper__head"><label class="amb-field__label" for="${id}">${label}</label><output class="amb-stepper__value" for="${id}">${word}</output></div>
<div class="amb-stepper">${circle("minus", `${what} down ${by}%`, "amb-circle--lg", 'data-amb-step="-1"')}<input class="amb-input" id="${id}" type="number" inputmode="numeric" min="-50" max="50" step="${by}" value="${value}" data-amb-unit="%" aria-valuetext="${word}">${circle("plus", `${what} up ${by}%`, "amb-circle--lg", 'data-amb-step="1"')}</div></div>`;
};
/* 0.7.42 (G21): a row of fields that set one result together: two steppers, a figure field and one quiet Reset */
const fieldsRow = `<div class="amb-fields" role="group" aria-label="Plan the month">
${planStepper("plan-demand", "Demand", "Demand", 10, 10)}
${planStepper("plan-cost", "Buying cost", "Buying cost", 5, -5)}
<div class="amb-field"><label class="amb-field__label" for="plan-run">Running costs, MYR a month</label><input class="amb-input" id="plan-run" type="number" inputmode="numeric" min="0" step="10" placeholder="0"></div>
<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet amb-fields__act" aria-disabled="true" data-spec-toast="Put back where the row began">Reset</button>
</div>`;
const select = `<label class="amb-field"><span class="amb-field__label">Deliver from</span><span class="amb-select"><select class="amb-input"><option>North store</option><option selected>Port store</option><option>South store</option></select>${ic("chevron", "amb-icon--sm")}</span></label>`;
const option = (name, value, title, figure, sub, on, off) => `<label class="amb-option"><input class="amb-vh amb-option__input" type="radio" name="${name}" value="${value}"${on ? " checked" : ""}${off ? " disabled" : ""}><span class="amb-option__mark" aria-hidden="true"></span><span class="amb-option__title">${title}</span>${figure ? `<span class="amb-option__figure">${figure}</span>` : ""}<span class="amb-option__sub">${sub}</span></label>`;
const glyphed = (o, g) => o.replace('<span class="amb-option__mark" aria-hidden="true"></span>', '<span class="amb-option__mark" aria-hidden="true"></span>' + ic(g, "amb-option__glyph"));
const ways = (name) => `<fieldset class="amb-options"><legend class="amb-field__label">How to pay</legend>
${glyphed(option(name, "code", "Scan a code", "", "With any bank or wallet app", true), "qr")}
${glyphed(option(name, "transfer", "Transfer", "", "To our account, with your username as the reference", false), "bank")}
${glyphed(option(name, "bill", "Pay a bill", "", "From your bank's bill payments", false), "card")}
</fieldset>`;
const options = (name) => `<fieldset class="amb-options"><legend class="amb-field__label">How Harbour Mart pays</legend>
${option(name, "transfer", "Bank transfer", "MYR " + f2(WK.value), "Before delivery, from their banking app", true)}
${option(name, "account", "On account", "MYR " + f2(WK.account), "In 30 days, at 1.0% more", false)}
</fieldset>`;
/* 0.7.88: the four moods to choose from, each tile in its own; and the mode, a segment of three */
const look = (name, value, title, on) => `<label class="amb-look"><input class="amb-vh amb-look__input" type="radio" name="${name}" value="${value}"${on ? " checked" : ""}><span class="amb-look__face amb-mesh" data-mood="${value}">${title}${ic("check", "amb-icon--sm")}</span></label>`;
const looks = (name) => `<fieldset class="amb-looks"><legend class="amb-field__label">Theme</legend>
${look(name, "lagoon", "Lagoon", true)}
${look(name, "flare", "Flare", false)}
${look(name, "dusk", "Dusk", false)}
${look(name, "slate", "Slate", false)}
</fieldset>
<div class="amb-segment" role="group" aria-label="Light or dark"><button type="button" class="amb-segment__opt" aria-pressed="false" value="light">Light</button><button type="button" class="amb-segment__opt" aria-pressed="false" value="dark">Dark</button><button type="button" class="amb-segment__opt" aria-pressed="true" value="system">System</button></div>`;
/* a decision in a document: the same choice with no figure, each option saying what it brings, and its state under it.
   This one is a record: the page saves nothing, so nothing in it can be changed */
const decision = (name) => `<fieldset class="amb-options amb-options--record"><legend class="amb-field__label">Where the reserve is kept</legend>
${option(name, "one", "One account at Harbour Savings", "", "One statement to read. All of it sits with one bank.", true, true)}
${option(name, "two", "Split between two banks", "", "Half is in reach if one bank is not. Two statements to read.", false, true)}
<p class="amb-field__hint"><strong>Decided</strong> 12 Nov 2026</p>
</fieldset>`;
const otpField = (id) => `<label class="amb-field"><span class="amb-field__label">Code from the desk lead's phone</span><input class="amb-input amb-input--code" id="${id}" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="000000"><span class="amb-field__hint">Six digits. A code pasted with spaces lands whole.</span></label>`;
const settings = `<div class="amb-settings">
<h3 class="amb-settings__head">This order</h3>
<ul class="amb-settings__list">
<li><label class="amb-setting"><span class="amb-setting__name">Tell Harbour Mart when it leaves</span><input class="amb-switch" type="checkbox" role="switch" aria-label="Tell Harbour Mart when it leaves" checked></label></li>
<li><button type="button" class="amb-setting"><span class="amb-setting__name">Delivery window</span><span class="amb-setting__value">Tue, 08:00 to 12:00</span>${ic("next", "amb-icon--sm")}</button></li>
<li><div class="amb-setting"><span class="amb-setting__name">Placed by</span><span class="amb-setting__value">Harbour Mart, at the Counter</span></div></li>
<li><div class="amb-setting"><span class="amb-setting__name">Paid so far, by two bank transfers</span><span class="amb-setting__value"><span class="amb-unit">MYR</span> 900.00</span></div></li>
<li><button type="button" class="amb-action" data-spec-toast="Nothing was held: this is a specimen">Hold this order</button></li>
<li><button type="button" class="amb-action amb-action--danger" data-spec-toast="Nothing was cancelled: this is a specimen">Cancel this order</button></li>
</ul>
<p class="amb-settings__foot">A cancelled order stays in the journal, with who cancelled it.</p>
</div>`;
/* 0.7.4: questions that open in place, one at a time, in a group of settings */
const help = (name) => `<div class="amb-settings">
<h3 class="amb-settings__head">Help</h3>
<ul class="amb-settings__list">
<li><details class="amb-disclose" name="${name}" open><summary class="amb-setting"><span class="amb-setting__name">When do orders close?</span><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><p class="amb-disclose__text">At the hour the shop's hours give for that day. An order placed after it waits for the next opening.</p></details></li>
<li><details class="amb-disclose" name="${name}"><summary class="amb-setting"><span class="amb-setting__name">Can a customer change an order?</span><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><p class="amb-disclose__text">Until you agree it, they change it themselves.</p><p class="amb-disclose__text">Once it is agreed, they ask in its thread and you amend it.</p></details></li>
<li><details class="amb-disclose" name="${name}"><summary class="amb-setting"><span class="amb-setting__name">What does Hold the shop do?</span><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><p class="amb-disclose__text">It stops new orders for the time you choose, and orders already placed carry on.</p></details></li>
</ul>
<p class="amb-settings__foot">One answer stands open at a time.</p>
</div>`;
/* 0.7.41, G15 and G13: a row's figure with one word under it, how sure the figure is, read on a shut row; the word's meaning is said in the row's answer, which
   holds its why, a list of what it stands on and small quiet pills; the group is wide, as one in a fold or a wide column is */
const CHEV = '<svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg>';
const watch = (name) => `<div class="amb-settings amb-settings--wide">
<h3 class="amb-settings__head">Watching</h3>
<ul class="amb-settings__list">
<li><details class="amb-disclose" name="${name}" open><summary class="amb-setting"><span class="amb-setting__name">A bag sells below cost</span><span class="amb-setting__value">MYR 1,200<span class="amb-setting__sub">measured</span></span>${CHEV}</summary><div class="amb-disclose__body"><p class="amb-disclose__text">Two orders went out under what the bags cost the shop. Measured: both prices are in the journal.</p><p class="amb-disclose__text"><b>What it stands on</b></p><div class="amb-prose"><ul><li>Order 0402 at MYR 9.00 a bag</li><li>Order 0411 at MYR 8.50 a bag</li></ul></div><a class="amb-pill amb-pill--sm amb-pill--quiet" href="#parts">The 2 orders</a><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="Nothing was hidden: this is a specimen">Hide for now</button></div></details></li>
<li><details class="amb-disclose" name="${name}"><summary class="amb-setting"><span class="amb-setting__name">A customer buys less often</span><span class="amb-setting__value">MYR 340<span class="amb-setting__sub">thin</span></span>${CHEV}</summary><div class="amb-disclose__body"><p class="amb-disclose__text">Three orders in a row came later than the one before. Thin: three orders are too few to be sure of it.</p><div class="amb-prose"><ul><li>Order 0388, 8 days after the last</li><li>Order 0397, 11 days after</li><li>Order 0409, 14 days after</li></ul></div><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="Nothing was hidden: this is a specimen">Hide for now</button></div></details></li>
</ul>
<p class="amb-settings__foot">What the desk saw in the book. The word under a figure says how sure the desk is, and each answer says what it means.</p>
</div>`;
/* 0.7.12: a fold, the same part at a section's size: rows to tap in one, words in the other */
const sizeRow = (n, f) => `<li><button type="button" class="amb-row"><span class="amb-row__text"><span class="amb-row__title">${n}</span></span><span class="amb-row__trail"><span class="amb-row__amount">${f}</span></span></button></li>`;
const folds = `<div class="amb-stack">
<details class="amb-disclose amb-disclose--fold" open><summary class="amb-disclose__head"><h3 class="amb-disclose__title">Prices by size</h3><span class="amb-disclose__line">What one bag costs at each size</span><span class="amb-chip">3</span><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><div class="amb-disclose__body"><ul class="amb-list amb-list--ruled amb-list--full">
${sizeRow("1 bag", "MYR 44.50")}
${sizeRow("10 bags", "MYR 435.00")}
${sizeRow("50 bags", "MYR 2,150.00")}
</ul></div></details>
<details class="amb-disclose amb-disclose--fold"><summary class="amb-disclose__head"><h3 class="amb-disclose__title">History</h3><span class="amb-disclose__line">Who agreed the order, and when</span><span class="amb-chip">2</span><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><div class="amb-disclose__body"><p class="amb-disclose__text">Placed on 14 Nov 2026 at 09:40, and agreed at 14:20 the same day.</p><button type="button" class="amb-pill amb-pill--quiet" data-spec-toast="Nothing was opened: this is a specimen">Open the journal</button></div></details>
</div>`;
/* 0.7.54: a fold and a sheet the page keeps as they were left, across a reload in the same tab within 15 minutes */
const keptFold = `<!-- a fold and a sheet that stay as they were left: an id and data-amb-keep on each; a reload within 15 minutes opens the page as it was, scrolled as it was -->
<div class="amb-stack">
<details class="amb-disclose amb-disclose--fold" id="kept-fold" data-amb-keep><summary class="amb-disclose__head"><h3 class="amb-disclose__title">Kept as left</h3><span class="amb-disclose__line">Open it and reload the page: it opens again</span><svg class="amb-icon amb-icon--sm amb-disclose__mark" aria-hidden="true"><use href="#amb-chevron"/></svg></summary><div class="amb-disclose__body"><p class="amb-disclose__text">This fold, the sheet it opens and how far the page was scrolled come back as they were when the page loads again in this tab within 15 minutes.</p><button type="button" class="amb-pill amb-pill--quiet" data-amb-open="sheet-kept">Open a kept sheet</button></div></details>
</div>`;
const keptSheet = `<dialog class="amb-sheet" id="sheet-kept" aria-labelledby="sheet-kept-title" data-amb-keep>
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-kept-title">A kept sheet</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body">
<p class="amb-field__hint">Reload the page while this is open, and it opens again, over the page scrolled as it was.</p>
<button type="button" class="amb-pill amb-pill--block" data-amb-close>Done</button>
</div>
</dialog>`;
/* 0.7.54: a time that ages, as the page was drawn on 14 Nov 2026 at 14:20; the script writes each again as soon as the page opens */
const ageRows = `<ul class="amb-list amb-list--ruled">
<li><button type="button" class="amb-row" data-spec-toast="Nothing opens: this is a specimen">${thumb("OR", "lagoon")}${text("Order 0418 agreed", 'Agreed <time datetime="2026-11-14T14:20+08:00" data-amb-age>just now</time>')}<span class="amb-row__trail"><span class="amb-row__amount">MYR 435.00</span></span></button></li>
<li><button type="button" class="amb-row" data-spec-toast="Nothing opens: this is a specimen">${thumb("SR", "dusk")}${text("Statements read", 'Last read <time datetime="2026-11-14T12:05+08:00" data-amb-age>2 hours ago</time>')}<span class="amb-row__trail"><span class="amb-row__amount">41</span></span></button></li>
<li><button type="button" class="amb-row" data-spec-toast="Nothing opens: this is a specimen">${thumb("DS", "slate")}${text("Desk open", 'Open for <time datetime="2026-11-14T09:05+08:00" data-amb-age="plain">5 hours</time>')}<span class="amb-row__trail"><span class="amb-row__amount">6 waiting</span></span></button></li>
</ul>`;
const otpSheet = `<dialog class="amb-sheet" id="sheet-otp" aria-labelledby="sheet-otp-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-otp-title">Approve order 0418</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body">
<p class="amb-field__hint">A price under the list takes a second key: the six-digit code just sent to the desk lead's phone.</p>
${otpField("otp-sheet")}
<button type="button" class="amb-pill amb-pill--block" data-amb-close>Approve</button>
</div>
</dialog>`;
/* 0.7.93: a form in a sheet, longer than a phone is tall: its answer stands in the sheet's foot, and so does what a save could not do, over it */
const formSheet = `<dialog class="amb-sheet" id="sheet-form" aria-labelledby="sheet-form-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-form-title">Order 0418</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body">
<label class="amb-field"><span class="amb-field__label">Customer</span><input class="amb-input" type="text" value="Harbour Mart" autocomplete="off"></label>
<label class="amb-field"><span class="amb-field__label">Reference</span><input class="amb-input" type="text" value="INV-2041" autocomplete="off"></label>
${select}
<div class="amb-field"><label class="amb-field__label" for="form-day">To collect on</label><span class="amb-date"><input class="amb-input" type="date" id="form-day" value="2026-11-20"><span class="amb-date__acts"><button type="button" class="amb-date__step" data-amb-day="-1" aria-label="A day earlier">${ic("chevron")}</button><button type="button" class="amb-date__step" data-amb-day="1" aria-label="A day later">${ic("chevron")}</button><button type="button" class="amb-date__today">Today</button></span></span></div>
${stepper("form-bags")}
<label class="amb-field"><span class="amb-field__label">Price a bag, MYR</span><input class="amb-input" type="text" inputmode="decimal" value="12.50" autocomplete="off"></label>
<label class="amb-field"><span class="amb-field__label">Note for the driver</span><textarea class="amb-input" rows="3">Ring at the side gate.</textarea></label>
<div class="amb-settings"><h3 class="amb-settings__head">Alerts</h3><ul class="amb-settings__list"><li><label class="amb-setting"><span class="amb-setting__name">Tell Harbour Mart when it leaves</span><input class="amb-switch" type="checkbox" role="switch" aria-label="Tell Harbour Mart when it leaves" checked></label></li></ul></div>
</div>
<div class="amb-sheet__foot"><div class="amb-notice amb-notice--warn" role="alert">${ic("info")}<span><span class="amb-notice__title">Not saved</span>The line dropped. What you typed is still here.</span></div><button type="button" class="amb-pill amb-pill--block" data-spec-toast="Nothing was saved: this is a specimen">Save it again</button></div>
</dialog>`;
/* 0.7.32, the owner's answers of 22 Nov 2026: a place's head (the parts, then the status) and a filter */
const headStatus = (ledger = true) => `<div class="amb-status"><span class="amb-status__live"><span class="amb-chip__dot"></span>Live</span><span class="amb-status__time">14:20</span><button type="button" class="amb-status__state amb-status__state--pos" aria-label="Open to 22:00. Tap to change"><span class="amb-chip__dot"></span><span class="amb-status__label">Open<span class="amb-status__word"> to 22:00</span></span></button><span class="amb-status__flag" title="Supply tight"><span class="amb-chip__dot"></span><span class="amb-status__word">Supply tight</span></span><div class="amb-status__end">${ledger ? `<button type="button" class="amb-pill amb-pill--quiet" aria-pressed="false" aria-label="Ledger: level">${ic("check", "amb-icon--sm")}<span class="amb-status__word">Ledger</span></button>` : ""}<button type="button" class="amb-pill amb-pill--quiet">Approve 2</button></div></div>`;
/* a status end of five (0.7.37, G11): the indicators and a link to another app as quiet pills, each a glyph, its word and
   its count, then the bell and the key as plain circles. In a place's head it takes a line of its own where the row cannot
   hold it; where it still does not fit, ambient.js lets its words give way to the glyphs (data-amb-fit) */
const NOWG = "clock";
const endPill = (g, word, n, label, href) => `<${href ? `a class="amb-pill amb-pill--quiet" href="${href}"` : 'button type="button" class="amb-pill amb-pill--quiet"'} aria-label="${label}">${ic(g, "amb-icon--sm")}<span class="amb-status__word">${word}</span><span class="amb-segment__count">${n}</span></${href ? "a" : "button"}>`;
const fullEnd = `<div class="amb-status__end">${endPill(NOWG, "Now", 12, "Now, 12")}${endPill("inbox", "Waiting", 3, "Waiting, 3")}${endPill("check", "Approve", 12, "Approve, 12, in Accounts", "/accounts/approve")}<button type="button" class="amb-circle amb-circle--plain" aria-label="Alerts, this device">${ic("bell")}</button><button type="button" class="amb-circle amb-circle--plain" aria-label="Names and IDs">${ic("key")}</button></div>`;
const fullStatus = `<div class="amb-status" role="group" aria-label="Status"><span class="amb-status__live"><span class="amb-chip__dot"></span>Live</span><span class="amb-status__time">14:20</span><span class="amb-status__state amb-status__state--pos"><span class="amb-chip__dot"></span><span class="amb-status__label">Open<span class="amb-status__word"> to 22:00</span></span></span><span class="amb-status__flag" title="Supply tight"><span class="amb-chip__dot"></span><span class="amb-status__word">Supply tight</span></span>${fullEnd}</div>`;
const fullHead = `<div class="amb-head"><div class="amb-segment amb-segment--tabs amb-segment--slide" role="group" aria-label="Today"><button type="button" class="amb-segment__opt" aria-pressed="true">To do<span class="amb-segment__count">4</span></button><button type="button" class="amb-segment__opt" aria-pressed="false">Next 30 days<span class="amb-segment__count">9</span></button></div>${fullStatus}</div>`;
const placeHead = `<div class="amb-head"><div class="amb-segment amb-segment--slide" role="group" aria-label="Settings">${["Hours", "Market", "Calendar", "Notice", "Group orders", "Practice", "This device"].map((l, i) => `<button type="button" class="amb-segment__opt" aria-pressed="${i ? "false" : "true"}">${l}</button>`).join("")}</div>${headStatus()}</div>
<p class="amb-lead">Open now, until 22:00. Two orders wait on you.</p>`;
/* 0.7.64: a customer's status (Salt Counter's): no clock, the state, when it next changes, who is signed in and the bell. Where
   the row is short, who is signed in gives way first, so the state's word stays whole */
const customerHead = `<div class="amb-head"><div class="amb-status" role="group" aria-label="Status"><span class="amb-status__state"><span class="amb-chip__dot"></span><span class="amb-status__label">Closed</span></span><span class="amb-status__time">opens 21 Dec 2026, 00:00</span><span class="amb-status__text">${ic("person", "amb-icon--sm")}<span class="amb-status__word">Signed in as</span> <span>hm4r-q2xb</span></span><div class="amb-status__end"><button type="button" class="amb-circle amb-circle--plain" aria-label="Alerts, this device">${ic("bell")}</button></div></div></div>`;
const filterOpts = [["All", 6], ["Orders", 2], ["Payments", 1], ["Messages", 3], ["Accounts", 0]];
const filterPart = `<div class="amb-filter"><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter__btn" aria-expanded="false" aria-controls="show-filter">Show <span class="amb-filter__value">All</span>${ic("chevron")}</button>
<div class="amb-filter__menu" id="show-filter" role="group" aria-label="Show" hidden>${filterOpts.map(([l, n], i) => `<button type="button" class="amb-filter__opt" value="${l.toLowerCase()}" aria-pressed="${i ? "false" : "true"}"${n ? "" : ' aria-disabled="true"'}>${ic("check")}<span class="amb-filter__word">${l}</span><span class="amb-segment__count">${n}</span></button>`).join("")}</div></div>`;
/* filters that combine (0.7.37): filters of different kinds over one list, each choice counted with the other filters
   as they stand, so every pressed choice holds the same number, the list as it stands (7); one Clear at the row's end */
const FROW = [
  ["State", [["All", 24], ["Paid", 15], ["Owed", 7], ["Written off", 2]], 2],
  ["Month", [["All", 7], ["Sep", 1], ["Oct", 2], ["Nov", 4]], 0],
  ["Kind", [["All", 7], ["Sale", 5], ["Delivery", 2], ["Refund", 0]], 0],
];
const frowFilter = ([kind, opts, on]) => `<div class="amb-filter"><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter__btn" aria-expanded="false" aria-controls="row-${kind.toLowerCase()}">${kind} <span class="amb-filter__value">${opts[on][0]}</span>${ic("chevron")}</button>
<div class="amb-filter__menu" id="row-${kind.toLowerCase()}" role="group" aria-label="${kind}" hidden>${opts.map(([l, n], i) => `<button type="button" class="amb-filter__opt" value="${l.toLowerCase().replace(/ /g, "-")}" aria-pressed="${i === on}"${n ? "" : ' aria-disabled="true"'}>${ic("check")}<span class="amb-filter__word">${l}</span><span class="amb-segment__count">${n}</span></button>`).join("")}</div></div>`;
const filterRow = `<div class="amb-filter-row" role="group" aria-label="Filter the entries">
${FROW.map(frowFilter).join("\n")}
<button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter-row__clear" aria-disabled="${FROW.every((f) => !f[2])}">Clear</button></div>`;
/* a head that explains itself (0.7.37): the word is the button, its line under it on a tap or the focus a key brings,
   and on a phone the explained heads stand as a key over the stacked lines */
const EXPLAIN = (word, id, line) => `<span class="amb-explain"><button type="button" class="amb-explain__btn" aria-expanded="false" aria-controls="explain-${id}" aria-describedby="explain-${id}">${word}${ic("info")}</button><span class="amb-explain__line" id="explain-${id}" aria-hidden="true" hidden>${line}</span></span>`;
const EXHEADS = [["Book"], ["Held"], ["Out", "out", "Promised to customers and not yet handed over."], ["Cover, days", "cover", "How many days the inventory lasts at the last fortnight's rate."], ["Owed, MYR", "owed", "What customers owe on this book, due or not."]];
const EXROWS = [["Grain", "120", "18", "21", "2,400.00"], ["Oil", "64", "6", "9", "860.00"], ["Sugar", "30", "0", "40", "0.00"]];
const explainTable = `<table class="amb-table amb-table--stack"><caption>What each book holds</caption>
<thead><tr>${EXHEADS.map(([w, id, l], i) => `<th scope="col"${i ? ' class="is-num"' : ""}>${id ? EXPLAIN(w, id, l) : w}</th>`).join("")}</tr></thead><tbody>
${EXROWS.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, i) => `<td data-label="${EXHEADS[i + 1][0]}" class="is-num">${c}</td>`).join("")}</tr>`).join("\n")}
</tbody></table>`;
/* a wide table (0.7.38, G1): a board of lots, invented and in whole units. Its first column is each lot's name, which wraps in the
   pinned column; two heads explain themselves, so a line opens in the frame; the foot is the totals */
const WIDE_HEADS = [["Lot", 0, "lot", "What each lot is: its code, its goods and its pack size."], ["Grade", 0, "grade", "A is the first pick and B the second, as graded at the dock before the lot is priced."], ["Held, units", 1], ["Out, units", 1], ["Free, units", 1, "free", "What is held less what is promised out."], ["Cover, days", 1, "days", "How many days the free units last at the last fortnight's rate."], ["Floor, MYR", 1], ["Price, MYR", 1]];
const WIDE_LOTS = [["A12 Long grain, 25 unit bags", "A", 1240, 310, 18, "3.10", "3.45"], ["A14 Short grain, 25 unit bags", "A", 860, 120, 22, "2.95", "3.30"], ["B03 Palm oil, refined, 5 unit tins", "B", 640, 210, 9, "7.80", "8.40"], ["B07 Sunflower oil, 5 unit tins", "B", 410, 90, 14, "9.20", "9.95"], ["C21 White sugar, 10 unit bags", "A", 980, 340, 16, "2.40", "2.70"], ["C25 Brown sugar, 10 unit bags", "B", 520, 60, 25, "2.85", "3.15"], ["D02 Plain flour, 10 unit bags", "A", 730, 150, 20, "1.95", "2.25"], ["D09 Wholemeal flour, 10 unit bags", "B", 330, 80, 12, "2.30", "2.60"], ["E04 Table salt, 1 unit packs", "A", 1500, 220, 40, "0.55", "0.75"], ["E08 Coarse salt, 5 unit bags", "B", 270, 30, 28, "1.10", "1.35"], ["F01 Dried lentils, 5 unit bags", "A", 450, 110, 15, "4.60", "5.05"], ["F06 Dried chickpeas, 5 unit bags", "B", 380, 70, 17, "4.90", "5.40"]];
const wideBoard = (id, caption, n, foot, lotLine) => {
  const rows = WIDE_LOTS.slice(0, n), sum = (i) => rows.reduce((a, r) => a + r[i], 0), num = (v) => v.toLocaleString("en-GB");
  const head = WIDE_HEADS.map(([w, isnum, eid, line], i) => (i || lotLine ? [w, isnum, eid, line] : [w, isnum])).map(([w, isnum, eid, line]) => `<th scope="col"${isnum ? ' class="is-num"' : ""}>${eid ? EXPLAIN(w, id + "-" + eid, line) : w}</th>`).join("");
  const body = rows.map(([lot, grade, held, out, days, floor, price]) => `<tr><th scope="row">${lot}</th><td>${grade}</td><td class="is-num">${num(held)}</td><td class="is-num">${num(out)}</td><td class="is-num">${num(held - out)}</td><td class="is-num">${days}</td><td class="is-num">${floor}</td><td class="is-num">${price}</td></tr>`).join("\n");
  const tot = foot ? `\n<tfoot><tr><th scope="row">Total</th><td></td><td class="is-num">${num(sum(2))}</td><td class="is-num">${num(sum(3))}</td><td class="is-num">${num(sum(2) - sum(3))}</td><td></td><td></td><td></td></tr></tfoot>` : "";
  return `<div class="amb-wide" role="region" aria-labelledby="${id}-cap" tabindex="0"><table class="amb-table amb-table--wide"><caption id="${id}-cap">${caption}</caption>
<thead><tr>${head}</tr></thead>
<tbody>
${body}
</tbody>${tot}</table></div>`;
};
/* a head that sorts (0.7.40, G2): the word is the button, its mark last, and the head carries aria-sort once it is the one the rows
   are sorted by. A stacking table of four columns, sorted by lot, and a wide board of eight whose sorted head is Price; the specimen's own
   listener (specimen.js) sorts the rows, as an app does on amb:sort */
const SORT = (word, key, o = {}) => `<th scope="col"${o.num ? ' class="is-num"' : ""}${o.sort ? ` aria-sort="${o.sort}"` : ""}><button type="button" class="amb-sort" data-amb-sort="${key}"${o.first ? ` data-amb-sort-first="${o.first}"` : ""}>${word}${ic("chevron", "amb-sort__mark")}</button></th>`;
const SORTHEADS = [["Lot", "lot", { sort: "ascending" }], ["Held", "held", { num: 1, first: "descending" }], ["Out", "out", { num: 1, first: "descending" }], ["Price, MYR", "price", { num: 1, first: "descending" }]];
const SORTROWS = [["A12 Long grain", "120", "18", "3.45"], ["B03 Palm oil", "64", "6", "8.40"], ["C21 White sugar", "30", "0", "2.70"], ["D02 Plain flour", "85", "12", "2.25"], ["E04 Table salt", "150", "22", "0.75"]];
const sortTable = `<table class="amb-table amb-table--stack"><caption>Lots on the shelf</caption>
<thead><tr>${SORTHEADS.map(([w, k, o]) => SORT(w, k, o)).join("")}</tr></thead><tbody>
${SORTROWS.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, i) => `<td data-label="${SORTHEADS[i + 1][0]}" class="is-num">${c}</td>`).join("")}</tr>`).join("\n")}
</tbody></table>`;
const WIDE_SORT = [["Lot", "lot"], ["Grade", "grade"], ["Held, units", "held", 1], ["Out, units", "out", 1], ["Free, units", "free", 1], ["Cover, days", "days", 1], ["Floor, MYR", "floor", 1], ["Price, MYR", "price", 1]];
const wideSort = `<div class="amb-wide" role="region" aria-labelledby="sorted-cap" tabindex="0"><table class="amb-table amb-table--wide"><caption id="sorted-cap">Lots on the board, sorted by price</caption>
<thead><tr>${WIDE_SORT.map(([w, k, num], i) => SORT(w, k, { num, first: num ? "descending" : "", sort: k === "price" ? "ascending" : "" })).join("")}</tr></thead>
<tbody>
${WIDE_LOTS.slice(0, 6).sort((a, b) => parseFloat(a[6]) - parseFloat(b[6])).map(([lot, grade, held, out, days, floor, price]) => `<tr><th scope="row">${lot}</th><td>${grade}</td><td class="is-num">${held.toLocaleString("en-GB")}</td><td class="is-num">${out.toLocaleString("en-GB")}</td><td class="is-num">${(held - out).toLocaleString("en-GB")}</td><td class="is-num">${days}</td><td class="is-num">${floor}</td><td class="is-num">${price}</td></tr>`).join("\n")}
</tbody></table></div>`;
const wideParts = wideBoard("lots", "Lots on the board, in whole units", 6, true, true), wideWork = wideBoard("work", "Prices by lot, MYR a unit", 12, false);
/* 0.7.57: filters that narrow by themselves, and a table that sorts itself, on a page with no script of its own. The row names what it narrows
   (data-amb-narrows), each choice its tag (data-amb-tag, empty for All) and each line its tags (data-amb-tags); ambient.js hides the lines the
   pressed choices do not hold, counts each choice with the others as they stand, hides a part left with no line with its group row and shows the
   none line of a table or list left with nothing. A board of steps in two phases and what waits, every count worked out here from the lines;
   the steps table sorts itself too, so a sort keeps what the filters hid hidden */
const NLANES = [["Vendors", "vendors"], ["Desk", "desk"], ["Ledger", "ledger"]], NSTATES = [["Running", "running"], ["Waiting", "waiting"], ["Landed", "landed"]];
const NSTEPS = [
  ["Phase 1, build", [["S1 Price board fits", "vendors", "landed", "2026-11-24"], ["S2 Lot table stacks", "desk", "running", "2026-11-30"], ["S3 Book import", "ledger", "waiting", "2026-11-27"], ["S4 Order sheet", "vendors", "running", "2026-12-01"]]],
  ["Phase 2, land", [["S5 Counter slips", "desk", "waiting", "2026-11-29"], ["S6 Statement run", "ledger", "landed", "2026-11-25"], ["S7 Vendor prices", "vendors", "waiting", "2026-11-28"]]],
];
const NASKS = [["Approve the price board", "vendors", "waiting"], ["Read the book import", "ledger", "waiting"], ["Say yes to the lot table", "desk", "waiting"], ["Watch the statement run", "ledger", "running"]];
const NLINES = [...NSTEPS.flatMap(([, rows]) => rows.map(([, l, s]) => [l, s])), ...NASKS.map(([, l, s]) => [l, s])];
const NMON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const nword = (list, v) => list.find((x) => x[1] === v)[0], nday = (iso) => { const [y, m, d] = iso.split("-"); return `${d} ${NMON[Number(m) - 1]} ${y}`; };
const nfilter = (kind, at, list) => { const id = "narrow-" + kind.toLowerCase(), n = (v) => NLINES.filter((x) => !v || x[at] === v).length;
  return `<div class="amb-filter"><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter__btn" aria-expanded="false" aria-controls="${id}">${kind} <span class="amb-filter__value">All</span>${ic("chevron")}</button>
<div class="amb-filter__menu" id="${id}" role="group" aria-label="${kind}" hidden>${[["All", ""], ...list].map(([w, v]) => `<button type="button" class="amb-filter__opt" value="${v || "all"}" data-amb-tag="${v ? kind.toLowerCase() + "-" + v : ""}" aria-pressed="${!v}"${n(v) ? "" : ' aria-disabled="true"'}>${ic("check")}<span class="amb-filter__word">${w}</span><span class="amb-segment__count">${n(v)}</span></button>`).join("")}</div></div>`; };
const narrowRow = `<div class="amb-stack"><div class="amb-filter-row" role="group" aria-label="Filter the steps" data-amb-narrows="narrow-steps narrow-asks">
${nfilter("Lane", 0, NLANES)}
${nfilter("State", 1, NSTATES)}
<button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter-row__clear" aria-disabled="true">Clear</button></div>
<table class="amb-table amb-table--stack" id="narrow-steps" data-amb-sort="self"><caption>Steps by phase</caption>
<thead><tr>${SORT("Step", "step", { sort: "ascending" })}<th scope="col">Lane</th><th scope="col">State</th>${SORT("Changed", "changed")}</tr></thead>
${NSTEPS.map(([phase, rows]) => `<tbody><tr class="amb-table__group"><th scope="rowgroup" colspan="4">${phase}</th></tr>
${rows.map(([step, l, s, iso]) => `<tr data-amb-tags="lane-${l} state-${s}"><th scope="row">${step}</th><td data-label="Lane">${nword(NLANES, l)}</td><td data-label="State">${nword(NSTATES, s)}</td><td data-label="Changed"><time datetime="${iso}">${nday(iso)}</time></td></tr>`).join("\n")}
</tbody>`).join("\n")}
<tbody data-amb-none hidden><tr class="amb-table__none"><td colspan="4">No step holds these filters.</td></tr></tbody></table>
<h2 class="amb-section">What waits</h2>
<ul class="amb-list amb-list--ruled" id="narrow-asks" aria-label="What waits">
${NASKS.map(([ask, l, s]) => `<li class="amb-row" data-amb-tags="lane-${l} state-${s}">${text(ask, `${nword(NLANES, l)}, ${nword(NSTATES, s).toLowerCase()}`)}</li>`).join("\n")}
<li class="amb-empty" data-amb-none hidden>Nothing waits under these filters.</li></ul></div>`;
/* Filters that narrow one list: one kind, so each count is the lines holding its tag, and a book with none is dimmed */
const NBOOKS = [["B03 Palm oil, refined", "oil", 640], ["B07 Sunflower oil", "oil", 410], ["G02 Cooking gas, small", "gas", 220], ["G05 Cooking gas, large", "gas", 95], ["A12 Long grain", "rice", 1240]];
const narrowBooks = `<div class="amb-segment amb-segment--wrap" role="group" aria-label="Show the lots" data-amb-narrows="narrow-books">
${[["All", ""], ["Oil", "oil"], ["Gas", "gas"], ["Rice", "rice"], ["Sugar", "sugar"]].map(([w, v]) => { const n = NBOOKS.filter((b) => !v || b[1] === v).length; return `<button type="button" class="amb-segment__opt" data-amb-tag="${v ? "book-" + v : ""}" aria-pressed="${!v}"${n ? "" : ' aria-disabled="true"'}>${w} <span class="amb-segment__count">${n}</span></button>`; }).join("\n")}
</div>
<ul class="amb-list amb-list--ruled" id="narrow-books" aria-label="Lots by book">
${NBOOKS.map(([lot, b, held]) => `<li class="amb-row" data-amb-tags="book-${b}">${text(lot, held.toLocaleString("en-GB") + " units held")}</li>`).join("\n")}
<li class="amb-empty" data-amb-none hidden>No lot on this book.</li></ul>`;
/* a table that sorts itself: figures read from their words (RM, commas, a minus), days by their datetime, a due day by its key where the words
   are no date, and codes by locale with their digits as numbers. Two parts, each ending in its subtotal, a third with nothing in it, and a foot;
   the lines start in the order of the Order head. Gas's first line is a loss larger than its other lines, so its minus decides where it stands */
const SSORT = [["Oil", [["A3", "2026-11-02", "Today", "2026-12-01", 125000], ["A7", "2026-10-28", "In 9 days", "2026-12-10", 99900], ["A12", "2026-10-09", "3 days late", "2026-11-28", 99999900], ["B03", "2026-11-15", "Tomorrow", "2026-12-02", 9999900]]],
  ["Gas", [["C4", "2026-11-03", "In 30 days", "2026-12-31", -2500000], ["C21", "2026-10-21", "2 days late", "2026-11-29", 1250000], ["D02", "2026-11-12", "In 2 days", "2026-12-03", 800000]]]];
const rm = (sen) => (sen < 0 ? "−" : "") + "RM " + (Math.abs(sen) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const selfSortTable = `<table class="amb-table amb-table--stack" data-amb-sort="self"><caption>Orders on the book, November 2026</caption>
<thead><tr>${SORT("Order", "order", { sort: "ascending" })}${SORT("Day", "day")}${SORT("Due", "due")}${SORT("Value", "value", { num: 1 })}</tr></thead>
${SSORT.map(([book, rows]) => `<tbody><tr class="amb-table__group"><th scope="rowgroup" colspan="4">${book}</th></tr>
${rows.map(([code, day, due, dueIso, sen]) => `<tr><th scope="row">${code}</th><td data-label="Day"><time datetime="${day}">${nday(day)}</time></td><td data-label="Due" data-amb-key="${dueIso}">${due}</td><td data-label="Value" class="is-num">${rm(sen)}</td></tr>`).join("\n")}
<tr class="amb-table__subtotal"><th scope="row" colspan="3">${book} in all</th><td data-label="Value" class="is-num">${rm(rows.reduce((a, r) => a + r[4], 0))}</td></tr>
</tbody>`).join("\n")}
<tbody><tr class="amb-table__group"><th scope="rowgroup" colspan="4">Sugar</th></tr><tr class="amb-table__none"><td colspan="4">No order on this book.</td></tr></tbody>
<tfoot><tr><th scope="row" colspan="3">Total</th><td data-label="Value" class="is-num">${rm(SSORT.flatMap(([, rows]) => rows).reduce((a, r) => a + r[4], 0))}</td></tr></tfoot></table>`;
/* 0.7.43, G23: a wide statement in column groups, the last six months, the four quarters, the two halves and the year, with G19's subtotals, a
   group row and the foot. Every figure is worked out here, in tenths of MYR '000 so it adds exactly: a quarter is the three months it holds,
   a half the six, the year the twelve, and each subtotal is worked out from its column's lines, so the statement adds up across and down.
   The Segment above it is the app's: its handler (specimen.js) hides the groups it stands down, and the year always shows */
const GMON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GREV = [3012, 2874, 3290, 3388, 3541, 3467, 3650, 3721, 3589, 3920, 4016, 4380];
const GLINE = { rev: GREV, cogs: GREV.map((v) => -Math.round(v * 0.61)), frt: GREV.map((v) => -Math.round(v * 0.035)), sell: GREV.map((v) => -Math.round(v * 0.088)),
  int: [-128, -126, -125, -123, -121, -120, -118, -116, -115, -113, -111, -109], tax: GREV.map((v) => -Math.round(v * 0.012)) };
const GCOLS = [...[6, 7, 8, 9, 10, 11].map((i) => ({ g: "months", label: GMON[i], m: [i] })),
  ...[["Q1", 0, 1, 2], ["Q2", 3, 4, 5], ["Q3", 6, 7, 8], ["Q4", 9, 10, 11]].map(([label, ...m]) => ({ g: "quarters", label, m })),
  { g: "halves", label: "H1", m: [0, 1, 2, 3, 4, 5] }, { g: "halves", label: "H2", m: [6, 7, 8, 9, 10, 11] },
  { g: "year", label: "CY 2026", m: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }].map((c, i, all) => ({ ...c, start: !i || all[i - 1].g !== c.g }));
const GNAMES = { months: "Months", quarters: "Quarters", halves: "Halves", year: "Year" };
const gcol = (k) => GCOLS.map((c) => c.m.reduce((a, i) => a + GLINE[k][i], 0));
const gadd = (...cols) => cols[0].map((_, i) => cols.reduce((a, c) => a + c[i], 0));
const GGM = gadd(gcol("rev"), gcol("cogs")), GOP = gadd(GGM, gcol("frt"), gcol("sell")), GPP = gadd(GOP, gcol("int"), gcol("tax"));
const gcells = (vals) => vals.map((v, i) => `<td class="is-num" data-amb-group="${GCOLS[i].g}"${GCOLS[i].start ? " data-amb-group-start" : ""}>${f1(v / 10)}</td>`).join("");
const gline = (name, vals, sub) => `<tr${sub ? ' class="amb-table__subtotal"' : ""}><th scope="row">${name}</th>${gcells(vals)}</tr>`;
const GGROUPS = [...new Set(GCOLS.map((c) => c.g))].map((g) => ({ g, n: GCOLS.filter((c) => c.g === g).length }));
const statementGroups = `<!-- column groups: a first head row names the groups over their columns, each group's first column carries data-amb-group-start (a rule at its left) in every row, and the Segment is the app's, hiding the groups it stands down -->
<div class="amb-stack">
<div class="amb-segment" role="group" aria-label="Columns shown">
<button type="button" class="amb-segment__opt" aria-pressed="true" value="all">All</button>
<button type="button" class="amb-segment__opt" aria-pressed="false" value="months">Months</button>
<button type="button" class="amb-segment__opt" aria-pressed="false" value="quarters">Quarters</button>
<button type="button" class="amb-segment__opt" aria-pressed="false" value="halves">Halves</button>
</div>
<div class="amb-wide" role="region" aria-labelledby="stmt-cap" tabindex="0"><table class="amb-table amb-table--wide amb-table--figures"><caption id="stmt-cap">Shop statement by period, 2026</caption>
<thead>
<tr><td></td>${GGROUPS.map(({ g, n }) => `<th scope="col" colspan="${n}" data-amb-group="${g}" data-amb-group-start>${GNAMES[g]}</th>`).join("")}</tr>
<tr><th scope="col">Line, ${UNIT}</th>${GCOLS.map((c) => `<th scope="col" class="is-num" data-amb-group="${c.g}"${c.start ? " data-amb-group-start" : ""}>${c.label}</th>`).join("")}</tr>
</thead>
<tbody>
${gline("Revenue", gcol("rev"))}
${gline("Cost of goods", gcol("cogs"))}
${gline("Gross margin", GGM, 1)}
${gline("Freight in", gcol("frt"))}
${gline("Selling and delivery", gcol("sell"))}
${gline("Operating profit", GOP, 1)}
</tbody>
<tbody>
<tr class="amb-table__group"><th scope="rowgroup" colspan="${GCOLS.length + 1}"><span>After operating profit</span></th></tr>
${gline("Loan interest", gcol("int"))}
${gline("Tax", gcol("tax"))}
</tbody>
<tfoot><tr><th scope="row">Profit for the period</th>${gcells(GPP)}</tr></tfoot></table></div>
<p class="amb-basis">${claim("estimate")} From the shop's book for 2026, the months being the last six. A quarter is the three months it holds, a half is two quarters and the year is the two halves. Gross margin is revenue less cost of goods; operating profit is gross margin less freight in and selling and delivery; profit for the period is operating profit less loan interest and tax.</p>
</div>`;
/* a long table (0.7.40, G4): a ledger of twelve entries, invented and in whole units, its head kept in view as the rows scroll. The Parts' first one
   stays a table at a phone's width so its kept head is seen there; a page's own long table of four columns stacks on a phone, since at 200% text it
   does not fit (the report's does, the work screen's does from 0.7.41 as the guide's W3 row asks, the review's N1 of 0.7.40, and so does the part's
   second table: the review's M2 of 0.7.40). Two heads explain themselves, the code's from its
   start and the units' from its end. Cells of a stacked one carry data-label, the other none */
const LEDGER = [["EN-1041", "02 Nov 2026", "Rice, 25 unit bags", "1,240"], ["EN-1042", "02 Nov 2026", "Palm oil, 5 unit tins", "640"], ["EN-1043", "03 Nov 2026", "Sugar, 10 unit bags", "980"], ["EN-1044", "04 Nov 2026", "Plain flour, 10 unit bags", "730"], ["EN-1045", "04 Nov 2026", "Table salt, 1 unit packs", "1,500"], ["EN-1046", "05 Nov 2026", "Dried lentils, 5 unit bags", "450"], ["EN-1047", "06 Nov 2026", "Sunflower oil, 5 unit tins", "410"], ["EN-1048", "09 Nov 2026", "Brown sugar, 10 unit bags", "520"], ["EN-1049", "09 Nov 2026", "Wholemeal flour, 10 unit bags", "330"], ["EN-1050", "10 Nov 2026", "Coarse salt, 5 unit bags", "270"], ["EN-1051", "11 Nov 2026", "Dried chickpeas, 5 unit bags", "380"], ["EN-1052", "12 Nov 2026", "Short grain rice, 25 unit bags", "860"]];
const LEDGER_HEADS = [["Code", 0, "code", "The entry's number on the book, kept for good and never used twice."], ["Date"], ["Entry"], ["Units", 1, "units", "What the book holds of the entry, counted in whole units."]];
const LOANS = [["RP-1201", "05 Dec 2025", "Instalment 1 of 60", "5,200"], ["RP-1202", "05 Jan 2026", "Instalment 2 of 60", "5,200"], ["RP-1203", "05 Feb 2026", "Instalment 3 of 60", "5,200"], ["RP-1204", "05 Mar 2026", "Instalment 4 of 60", "5,200"], ["RP-1205", "06 Apr 2026", "Instalment 5 of 60", "5,200"], ["RP-1206", "05 May 2026", "Instalment 6 of 60", "5,200"], ["RP-1207", "08 Jun 2026", "Instalment 7 of 60, with a late fee", "5,250"], ["RP-1208", "06 Jul 2026", "Instalment 8 of 60", "5,200"], ["RP-1209", "05 Aug 2026", "Instalment 9 of 60", "5,200"], ["RP-1210", "07 Sep 2026", "Instalment 10 of 60", "5,200"], ["RP-1211", "05 Oct 2026", "Instalment 11 of 60", "5,200"], ["RP-1212", "05 Nov 2026", "Instalment 12 of 60", "5,200"]];
const longTable = (id, caption, o = {}) => {
  const rows = o.rows || LEDGER, heads = o.heads || LEDGER_HEADS, label = (i) => (o.stack ? ` data-label="${heads[i][0]}"` : "");
  return `<table class="amb-table amb-table--long${o.stack ? " amb-table--stack" : ""}"><caption>${caption}</caption>
<thead><tr>${heads.map(([w, isnum, eid, line]) => `<th scope="col"${isnum ? ' class="is-num"' : ""}>${eid ? EXPLAIN(w, id + "-" + eid, line) : w}</th>`).join("")}</tr></thead>
<tbody>
${rows.map(([code, date, entry, units]) => `<tr><th scope="row">${code}</th><td${label(1)}>${date}</td><td${label(2)}>${entry}</td><td${label(3)} class="is-num">${units}</td></tr>`).join("\n")}
</tbody></table>`;
};
const longParts = longTable("ledger", "Entries on the book, in whole units"), longStack = longTable("ledger-stack", "The same entries, stacked on a phone", { stack: true }), longWork = longTable("work-ledger", "Entries on the book, in whole units", { stack: true });
const longDoc = longTable("doc-ledger", "Instalments paid on the term loan, in whole ringgit", { stack: true, rows: LOANS, heads: [["Code", 0, "code", "The instalment's number on the loan's book, kept for good and never used twice."], ["Date"], ["Instalment"], ["Paid, MYR", 1, "paid", "What was paid on the day, the late fee included."]] });
/* 0.7.47: a table that is a register, in parts (the owner's words of 01 Dec 2026). One table, a <tbody> a part, each opened by a group row; a part that
   needs no room stands folded behind the group row's own button, and a part with nothing in it says so in one line. Where there is no room a line is a
   brief line: its title (a reference that opens its record, a second line under it), its one lead figure at the right, a line of the words that say what they
   are (a day, a stage), a line of the labelled figures, and the meter last. Codes and figures are invented */
const REG_HEADS = [["Order"], ["Day"], ["Stage"], ["Sold, RM", 1], ["Paid, RM", 1], ["Share paid"]];
const regRow = ([code, sub, day, stage, tone, sold, paid, pct]) => `<tr><th scope="row"><button type="button" class="amb-ref" data-spec-toast="Opened ${code}">${code}</button><span class="amb-table__sub amb-muted">${sub}</span></th><td data-label="Day" class="amb-table__bare">${day}</td><td data-label="Stage" class="amb-table__bare"><span class="amb-chip${tone ? " amb-chip--" + tone : ""}"><span class="amb-chip__dot"></span>${stage}</span></td><td data-label="Sold, RM" class="is-num amb-table__lead">${sold}</td><td data-label="Paid, RM" class="is-num">${paid}</td><td data-label="Share paid"><progress class="amb-meter" max="100" value="${pct}" aria-label="${pct} per cent of ${code} is paid"></progress><span>${pct}%</span></td></tr>`;
const regPart = (id, open, words, rows) => `<tbody id="${id}"><tr class="amb-table__group"><th scope="rowgroup" colspan="6"><button class="amb-table__toggle" type="button" aria-controls="${id}" aria-expanded="${open}">${words}</button></th></tr>
${rows.map(regRow).join("\n")}
</tbody>`;
const register47 = `<div class="amb-room"><table class="amb-table amb-table--stack amb-table--brief"><caption>Orders by book, November 2026</caption>
<thead><tr>${REG_HEADS.map(([w, n]) => `<th scope="col"${n ? ' class="is-num"' : ""}>${w}</th>`).join("")}</tr></thead>
${regPart("orders-oil", "true", "Oil · 2 orders · RM 18,450.50 sold", [["AX1-ZED", "3 lots to the Port store", "04 Nov 2026", "Delivered", "pos", "12,450.50", "12,450.50", 100], ["BK7-QOP", "1 lot to the North store", "11 Nov 2026", "Part paid", "warn", "6,000.00", "2,400.00", 40]])}
${regPart("orders-gas", "false", "Gas · 1 order · nothing paid yet", [["CM2-LUX", "2 lots, East store", "18 Nov 2026", "Placed", "", "4,980.00", "0.00", 0]])}
<tbody><tr class="amb-table__group"><th scope="rowgroup" colspan="6">Coal · no orders this month</th></tr>
<tr class="amb-table__none"><td colspan="6">No orders on this book in November.</td></tr></tbody>
</table></div>`;
/* tables that share their heads share their columns: two books' orders, set apart by a line between them, each amb-table--even, so a figure is 7rem, a day
   7.5rem and the words share what is left, whatever each table holds. The second holds a longer second line, which would have widened its words' column */
const EVEN_HEADS = [["Order"], ["Day", "day"], ["Sold, RM", "num"]];
const evenTable = (caption, rows) => `<table class="amb-table amb-table--stack amb-table--even"><caption>${caption}</caption>
<thead><tr>${EVEN_HEADS.map(([w, k]) => `<th scope="col"${k ? ` class="is-${k}"` : ""}>${w}</th>`).join("")}</tr></thead>
<tbody>
${rows.map(([code, sub, day, sold]) => `<tr><th scope="row"><button type="button" class="amb-ref" data-spec-toast="Opened ${code}">${code}</button>${sub ? `<span class="amb-table__sub amb-muted">${sub}</span>` : ""}</th><td data-label="Day" class="is-day">${day}</td><td data-label="Sold, RM" class="is-num">${sold}</td></tr>`).join("\n")}
</tbody></table>`;
const evenTables47 = `${evenTable("Oil, November 2026", [["AX1-ZED", "", "04 Nov 2026", "12,450.50"], ["BK7-QOP", "", "11 Nov 2026", "6,000.00"]])}
<p class="amb-basis">Another book, another card: its heads are the same, so its columns are too.</p>
${evenTable("Gas, November 2026", [["CM2-LUX", "Two lots to the East store", "18 Nov 2026", "4,980.00"], ["DR9-NIB", "One lot to the Port store", "25 Nov 2026", "720.00"]])}`;
/* 0.7.49: a figure after a figure in tables that share their heads. Each figure keeps its 7rem and its column adds the 16px before it, as a day's does
   after a figure, so "RM 999,999.00" stands on one line 16px or more clear of the figure before. A cell here writes its money with its code, as an app's
   register may. Codes and sums are invented */
const ASSOC_HEADS = [["Associate"], ["Sold", "num"], ["Introduced", "num"], ["Last paid", "day"]];
const assocTable = (caption, rows) => `<table class="amb-table amb-table--stack amb-table--even"><caption>${caption}</caption>
<thead><tr>${ASSOC_HEADS.map(([w, k]) => `<th scope="col"${k ? ` class="is-${k}"` : ""}>${w}</th>`).join("")}</tr></thead>
<tbody>
${rows.map(([code, sub, sold, intro, day]) => `<tr><th scope="row"><button type="button" class="amb-ref" data-spec-toast="Opened ${code}">${code}</button>${sub ? `<span class="amb-table__sub amb-muted">${sub}</span>` : ""}</th><td data-label="Sold" class="is-num">${sold}</td><td data-label="Introduced" class="is-num">${intro}</td><td data-label="Last paid" class="is-day">${day}</td></tr>`).join("\n")}
</tbody></table>`;
const assocTables49 = `${assocTable("Associates on the oil book, November 2026", [["KT2-ROV", "", "RM 123,456.00", "RM 999,999.00", "28 Nov 2026"], ["LM5-TAS", "", "RM 87,250.50", "RM 312,400.00", "21 Nov 2026"]])}
<p class="amb-basis">The gas book's associates, under a select of their own: the same heads, so the same columns.</p>
${assocTable("Associates on the gas book, November 2026", [["NP8-WEL", "Introduced by KT2-ROV in October", "RM 45,900.00", "RM 128,000.00", "26 Nov 2026"], ["QR3-DUN", "", "RM 6,120.00", "RM 9,875.25", "14 Nov 2026"]])}`;
/* 0.7.49: a figure keeps to one line in every table. Five columns of money with six-figure sums, written with their code as an app's register may:
   at the page's width the words give way and every figure, the totals included, keeps its line (a second line under a figure still wraps); in a column
   of 494px the same columns cannot stand, so the table stands in a room and stacks by the room's width, uncut. The longest label wraps in its own
   column where it stacks. Codes and sums are invented; each line's Owed is its Sold and Fees less its Paid and Refunded */
const rm49 = (v) => "RM " + v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const MONEY49 = ["Sold", "Paid", "Refunded", "Fees", "Owed after fees and refunds"];
const money49 = (first, caption, rows) => {
  const owed = (r) => r[2] + r[5] - r[3] - r[4], tot = (i) => rows.reduce((a, r) => a + (i === 6 ? owed(r) : r[i]), 0);
  const cells = (v, note) => v.map((x, i) => `<td data-label="${MONEY49[i]}" class="is-num">${rm49(x)}${i === 2 && note ? `<span class="amb-table__sub amb-muted">${note}</span>` : ""}</td>`).join("");
  return `<table class="amb-table amb-table--stack"><caption>${caption}</caption>
<thead><tr><th scope="col">${first}</th>${MONEY49.map((w) => `<th scope="col" class="is-num">${w}</th>`).join("")}</tr></thead>
<tbody>
${rows.map((r) => `<tr><th scope="row"><button type="button" class="amb-ref" data-spec-toast="Opened ${r[0]}">${r[0]}</button><span class="amb-table__sub amb-muted">${r[1]}</span></th>${cells([r[2], r[3], r[4], r[5], owed(r)], r[6])}</tr>`).join("\n")}
</tbody><tfoot><tr><th scope="row">Total</th>${cells([2, 3, 4, 5, 6].map(tot))}</tr></tfoot></table>`;
};
const wideMoney49 = money49("Associate", "Associates, the year to November 2026", [
  ["KT2-ROV", "Sells to the Port, North and East stores, three lots a week", 456789.5, 398200, 2400, 1250, "a late lot, returned on 12 Nov 2026"],
  ["NP8-WEL", "Introduced in October, sells to the North store alone", 123456, 120000, 0, 480],
  ["QR3-DUN", "Sells by the bag at the East store's counter, paid weekly", 419753.5, 400000, 15000, 2100]]);
const roomMoney49 = `<div class="amb-room">${money49("Order", "Earlier orders, in a column of 494px", [
  ["EO1-PAL", "Placed on 04 Nov 2026", 212500, 200000, 0, 640],
  ["EO2-HUN", "Placed on 11 Nov 2026", 148920.5, 148920.5, 0, 0],
  ["EO3-VAR", "Placed on 18 Nov 2026", 305000, 250000, 12500, 1100, "two lots short, refunded on 20 Nov 2026"]])}</div>`;
const workTabs = `<nav class="amb-tabbar" aria-label="Places">${[["check", "Queue"], ["doc", "Orders"], ["chart", "Prices"], ["search", "Search"]]
  .map(([i, l]) => `<button type="button" class="amb-tab"${l === "Queue" ? ' aria-current="page" aria-label="Queue, 6 waiting"' : ""}>${ic(i)}<span>${l}</span>${l === "Queue" ? '<span class="amb-tab__count" aria-hidden="true">6</span>' : ""}</button>`).join("")}</nav>`;
/* a working shell (0.7.16, redrawn 0.7.20): the same kind of screen with amb-shell--work, in a wide frame: the hero a
   bar on the page's ground with its time line and its action at the end, the place's parts as tabs under it, the
   rail to the foot, the queue up to 440px */
const workShell = `<figure class="spec-frame spec-frame--wide"><div class="amb-shell amb-shell--rail amb-shell--work" data-mood="lagoon">
<main class="amb-screen amb-screen--docked">
<header class="amb-hero amb-hero--compact amb-hero--title amb-mesh"><h4 class="amb-hero__title">Orders</h4></header>
<div class="amb-head"><div class="amb-segment amb-segment--tabs amb-segment--slide" role="group" aria-label="Orders">${[["To do", 2], ["Open", 5], ["Done", 41], ["Ended", 0]].map(([l, n], i) => `<button type="button" class="amb-segment__opt" aria-pressed="${i ? "false" : "true"}"${n ? "" : ' aria-disabled="true"'}>${l}<span class="amb-segment__count">${n}</span></button>`).join("")}</div>${fullStatus}</div>
<p class="amb-lead">Two wait on you.</p>
<div class="amb-split amb-split--panes">
<div class="amb-stack"><h5 class="amb-section">To do</h5><div class="amb-pane"><p>Ten bags of rice, to collect.</p></div><div class="amb-pane"><p>Four tins of oil, to deliver.</p></div></div>
<div class="amb-stack"><h5 class="amb-section">The open order</h5><div class="amb-pane"><p>Ten bags of rice, to collect on Friday.</p></div></div>
</div>
</main>
<div class="amb-dock"><nav class="amb-tabbar" aria-label="Places of the working shell">${[["check", "Queue"], ["doc", "Orders"], ["chart", "Prices"]].map(([i, l]) => `<button type="button" class="amb-tab"${l === "Orders" ? ' aria-current="page"' : ""}>${ic(i)}<span>${l}</span></button>`).join("")}</nav></div>
</div><figcaption>A working shell from 960px</figcaption></figure>`;
/* the work screen: one shell, the window, as an app draws it. From 960px a rail, and the queue and the
   order as panes that scroll apart, the order's one main action at its foot */
const workScreen = (h) => `<div class="amb-shell amb-shell--rail" data-mood="flare">
<div class="amb-appbar"><span></span>${circle("search", "Search the queue")}</div>
<main class="amb-screen amb-screen--docked">
<header class="amb-hero amb-hero--compact amb-mesh"><span class="amb-chip amb-chip--glass">Supply tight</span><${h} class="amb-hero__title">Six things wait for you</${h}><p class="amb-hero__sub">One approval, two to-dos and three messages, on 10 kg bags of rice.</p><p class="amb-hero__time">Updated 14:20</p></header>
<div class="amb-split amb-split--panes">
<div class="amb-stack">
${filters}
<h2 class="amb-section">To decide</h2>
${approval(false)}
<h2 class="amb-section">To do</h2>
${todos.join("\n")}
<h2 class="amb-section">Waiting for an answer</h2>
${inbox}
</div>
<div class="amb-stack">
<h2 class="amb-section">Order 0418, Harbour Mart</h2>
${stepper("work-bags")}
${select}
${options("work-pay")}
<h2 class="amb-section">Prices by lot</h2>
<div class="amb-pane">${wideWork}</div>
<h2 class="amb-section">Entries on the book</h2>
<div class="amb-pane">${longWork}</div>
<h2 class="amb-section">Messages</h2>
${thread("work")}
<h2 class="amb-section">Journal</h2>
${journal}
${settings}
<div class="amb-foot"><button type="button" class="amb-pill amb-pill--block" data-spec-toast="Nothing was saved: this is a specimen">Save the order</button></div>
</div>
</div>
</main>
<div class="amb-dock">${workTabs}</div>
</div>
${otpSheet.replace('<dialog class="amb-sheet"', '<dialog class="amb-sheet" data-mood="flare"')}
<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>`;

/* ---- Places: a map drawn in the page, the key it is read against, a path of stops, a Wi-Fi card (0.6) ----
   A brief for an invented flat, Sample Suites, a few streets from the hall its four guests have come
   for. The map is drawn on its own frame of 320 by 240 units, north up and not to scale; each mark is a
   row of the key, and the walk the route draws is the path of stops beside it, leg by leg. The two
   join codes are real: made with segno and decoded back (specimen/wifi.json). */
const WIFI = JSON.parse(read("specimen", "wifi.json"));
const PL = {
  stay: { name: "Sample Suites, Tower B", sub: "Where you stay: unit 12-07, on floor 12", at: [84, 100] },
  places: [
    { name: "Harbour Mart", sub: "Groceries, open day and night", at: [152, 98], far: "300 m", time: "4 min walk" },
    { name: "Lantern Street food court", sub: "Twelve stalls, breakfast from 07:00", at: [60, 36], far: "450 m", time: "6 min walk" },
    { name: "Sample Hall", sub: "The venue: door C faces the river", at: [206, 214], far: "650 m", time: "8 min walk" },
    { name: "Riverside Clinic", sub: "Doctor and pharmacy, 08:00 to 22:00", at: [270, 104], far: "750 m", time: "10 min walk" },
    { name: "Central station", sub: "Trains to the airport every 15 min", at: [282, 30], far: "900 m", time: "12 min walk" },
  ],
  route: { name: "The walk to Sample Hall", sub: "Along Riverside Road and over the footbridge", far: "650 m", time: "8 min walk", points: "84,100 86,146 172,150 175,204 206,214" },
};
const placeMark = (n, [x, y]) => `<g class="amb-map__mark"><circle cx="${x}" cy="${y}" r="12"/><text x="${x}" y="${y}">${n}</text></g>`;
const mapDrawing = `<div class="amb-map"><svg class="amb-map__drawing" viewBox="0 0 320 240" aria-hidden="true">
<polygon class="amb-map__water" points="10,206 52,198 70,222 44,236 12,232"/>
<polyline class="amb-map__water" points="0,188 90,176 170,190 250,168 320,160"/>
<polyline class="amb-map__road" points="0,150 100,140 180,152 320,128"/>
<polyline class="amb-map__road" points="122,0 130,240"/>
<polyline class="amb-map__street" points="0,68 320,56"/>
<polyline class="amb-map__street" points="232,0 238,240"/>
<polyline class="amb-map__street" points="36,0 48,142"/>
<polyline class="amb-map__street" points="172,150 176,240"/>
<polyline class="amb-map__route" points="${PL.route.points}"/>
<g class="amb-map__mark amb-map__mark--stay"><circle cx="${PL.stay.at[0]}" cy="${PL.stay.at[1]}" r="12"/></g>
${PL.places.map((p, i) => placeMark(i + 1, p.at)).join("\n")}
</svg></div>`;
const keyRow = (key, name, sub, far, time) => `<li class="amb-row">${key}${text(name, sub)}${far ? `<span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">${far}</span><span class="amb-row__time">${time}</span></span>` : ""}</li>`;
const mapKey = `<ol class="amb-list amb-list--keyed">
${keyRow('<span class="amb-key amb-key--stay" aria-hidden="true"></span>', PL.stay.name, PL.stay.sub)}
${PL.places.map((p, i) => keyRow(`<span class="amb-key">${i + 1}</span>`, p.name, p.sub, p.far, p.time)).join("\n")}
${keyRow('<span class="amb-key amb-key--route" aria-hidden="true"></span>', PL.route.name, PL.route.sub, PL.route.far, PL.route.time)}
</ol>`;
const placeMap = `<figure class="amb-chart">${chartTitle("Five places within a 12 min walk", "North is up. Not to scale: each distance is the way there, measured on a map.")}
${mapDrawing}
${mapKey}
<p class="amb-basis">Drawn from the host's directions and the operator's site plan, 12 Nov 2026.</p></figure>`;
/* a stop: when it is reached, where, what to do there, and the leg to the next */
const stop = (time, title, what, leg) => `<li class="amb-step">${time ? `<time class="amb-step__date">${time}</time>` : ""}<span class="amb-step__title">${title}</span><span class="amb-step__text">${what}</span>${leg ? `<span class="amb-step__leg">${leg}</span>` : ""}</li>`;
const arrivePath = `<ol class="amb-steps amb-steps--path">
${stop("14:05", "Sample International Airport, Terminal 1", "Collect your bags, then follow the signs for the airport train.", "33 min by train, 57 km")}
${stop("14:50", "Central station", "Leave by exit B. The taxi rank is on your left.", "5 min by car, 1.4 km")}
${stop("15:05", "Sample Suites, Tower B", "The guard in the lobby checks your names against the booking.", "")}
</ol>`;
const walkPath = `<ol class="amb-steps amb-steps--path">
${stop("08:15", "Tower B lobby", "Leave by the river door, beside the lifts.", "3 min walk, 220 m")}
${stop("08:18", "The lights on Riverside Road", "Cross at the lights, turn left along the river and take the footbridge.", "5 min walk, 430 m")}
${stop("08:23", "Sample Hall, door C", "Show your badge at the desk inside the door.", "")}
</ol>`;
/* ---- a system explained (0.7.31): a flow across places and an architecture map ----
   An invented shop: a laptop, a build service and a cloud. Each stop of the flow names its place, the
   time it is reached after the first, and the hand-off to the next; each road of the diagram is a row
   of its key, and each box a line of its table. A key is named, never given. */
const KEY = (k) => `<code class="amb-step__key">${k}</code>`;
const flowStop = (place, time, title, what, hand, slow) => `<li class="amb-step${slow ? " is-slow" : ""}"><span class="amb-step__head"><span class="amb-step__place">${place}</span>${time ? `<span class="amb-step__time">${time}</span>` : ""}</span><span class="amb-step__title">${title}</span><span class="amb-step__text">${what}</span>${slow ? '<span class="amb-chip amb-chip--warn">Slow</span>' : ""}${hand ? `<span class="amb-step__hand">${hand}</span>` : ""}</li>`;
const shopFlow = `<ol class="amb-steps amb-steps--flow">
${flowStop("Laptop", "0 s", "Push the change", "The owner pushes the code to the build service.", `The code, by git push, key ${KEY("PUSH_KEY")}`)}
${flowStop("Build", "+20 s", "Test and deploy", "The build job runs the tests, then sends the release.", `A release, by the deploy API, key ${KEY("DEPLOY_TOKEN")}`)}
${flowStop("Cloud", "+50 s", "The release goes live", "The Shop Worker serves the new code.", "The new prices, by a binding")}
${flowStop("Cloud", "+4.3 min", "Receipts are sealed again", "A timer seals each receipt every few minutes: most of the wait is here.", "The sealed receipt, by HTTPS", true)}
${flowStop("Customer", "+4.4 min", "The customer sees it", "The next page opened shows the change.", "")}
</ol>`;
const DG = {
  id: "shop", h: 396,
  lanes: [["Laptop", 8, 76], ["Build", 100, 84], ["Cloud", 200, 188]],
  boxes: [["Editor", "The code", "Laptop", 16, 36], ["Browser", "Staff at work", "Laptop", 192, 36], ["Build job", "Tests, ships", "Build", 16, 132],
    ["Shop Worker", "Runs the shop", "Cloud", 16, 232], ["Sign-in gate", "Lets staff in", "Cloud", 192, 232], ["Orders store", "Every order", "Cloud", 16, 336]],
  roads: [
    ["Editor", "Build job", "72,80 72,132", [72, 104], "The code, by git push", "PUSH_KEY"],
    ["Build job", "Shop Worker", "72,176 72,232", [72, 204], "A release, by the deploy API", "DEPLOY_TOKEN"],
    ["Browser", "Sign-in gate", "248,80 248,232", [248, 104], "A staff sign-in, by HTTPS", ""],
    ["Sign-in gate", "Shop Worker", "192,254 128,254", [162, 254], "The signed-in request, with a signed header", "GATE_AUDIENCE"],
    ["Shop Worker", "Orders store", "72,276 72,336", [72, 306], "Orders read and written, by a binding", "", true],
    ["Build job", "Sign-in gate", "128,154 220,154 220,232", [160, 154], "Its rules, by the deploy API", "DEPLOY_TOKEN"],
  ],
};
const HEAD = (id) => `<defs><marker id="${id}-head" class="amb-diagram__head" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>`;
const dgBox = ([name, what, , x, y]) => `<g class="amb-diagram__box"><rect x="${x}" y="${y}" width="112" height="44"/><text class="amb-diagram__name" x="${x + 56}" y="${y + 15}">${name}</text><text class="amb-diagram__line" x="${x + 56}" y="${y + 30}">${what}</text></g>`;
const dgRoad = ([, , points, [cx, cy], , key, both], i) => `<g class="amb-diagram__road${key ? " amb-diagram__road--locked" : ""}${both ? " amb-diagram__road--both" : ""}"><polyline points="${points}"${both ? ` marker-start="url(#${DG.id}-head)"` : ""} marker-end="url(#${DG.id}-head)"/><g class="amb-diagram__mark"><circle cx="${cx}" cy="${cy}" r="12"/><text x="${cx}" y="${cy}">${i + 1}</text></g></g>`;
const dgRow = ([from, to, , , what, key, both], i) => `<li class="amb-row"><span class="amb-key${key ? " amb-key--locked" : ""}">${i + 1}</span>${text(`${from} ${both ? "and" : "to"} ${to}`, what)}${key ? `<span class="amb-row__trail"><code class="amb-row__key">${key}</code></span>` : ""}</li>`;
const shopDiagram = `<figure class="amb-chart">${chartTitle("How the shop is wired", "An arrow runs the way the request goes. A filled number is a road a key opens.")}
<div class="amb-diagram"><svg class="amb-diagram__drawing" viewBox="0 0 320 ${DG.h}" aria-hidden="true">
${HEAD(DG.id)}
${DG.lanes.map(([n, y, h]) => `<g class="amb-diagram__lane"><rect x="8" y="${y}" width="304" height="${h}"/><text x="18" y="${y + 13}">${n}</text></g>`).join("\n")}
${DG.boxes.map(dgBox).join("\n")}
${DG.roads.map(dgRoad).join("\n")}
</svg></div>
<ol class="amb-list amb-list--keyed">
${DG.roads.map(dgRow).join("\n")}
</ol>
<details class="amb-chart__figures"><summary>The boxes in words</summary><table class="amb-table"><thead><tr><th scope="col">Box</th><th scope="col">Group</th><th scope="col">What it is</th></tr></thead><tbody>
${DG.boxes.map(([n, w, l]) => `<tr><th scope="row">${n}</th><td>${l}</td><td>${w}</td></tr>`).join("\n")}
</tbody></table></details>
<p class="amb-basis"><span class="amb-claim amb-claim--assumption">Assumption</span> An invented shop, drawn as an example.</p></figure>`;
const keyRows = [["PUSH_KEY", "The build service, to take the code", "The laptop"], ["DEPLOY_TOKEN", "The cloud, to replace a Worker or its rules", "The build service"], ["GATE_AUDIENCE", "The Shop Worker, to trust the sign-in gate", "The Shop Worker"]];
const systemDoc = `<div class="amb-shell" data-mood="slate">
<main class="amb-screen">
${docHero("System explained, 20 Nov 2026", "A price change reaches a customer in about 4 minutes", "Three places, six boxes and three keys. Most of the wait is one timer in the cloud, not the build.", "An invented shop. As at 20 Nov 2026.")}
<div class="amb-doc">${contents([["wired", "How it is wired"], ["change", "A change, step by step"], ["keys", "The keys"]])}
<div class="amb-doc__body">
${sec("wired", "How it is wired", "three places, six roads", `<div class="amb-stack">${shopDiagram}</div>`)}
${sec("change", "A change, step by step", "about 4 minutes", `<div class="amb-stack">${shopFlow}</div>`)}
${sec("keys", "The keys", "named, never given", `<div class="amb-stack"><table class="amb-table"><thead><tr><th scope="col">Key</th><th scope="col">Opens</th><th scope="col">Held by</th></tr></thead><tbody>
${keyRows.map(([k, o, h]) => `<tr><th scope="row"><code class="amb-row__key">${k}</code></th><td>${o}</td><td>${h}</td></tr>`).join("\n")}
</tbody></table></div>`)}
</div></div>
</main>
</div>`;
/* a code the page draws: the modules as one path, on the frame's field that always scans */
const joinCode = (w, band) => `<figure class="amb-codeframe"><div class="amb-codeframe__field"><svg class="amb-codeframe__code" viewBox="-4 -4 ${w.size + 8} ${w.size + 8}" role="img" aria-label="Code to join ${w.ssid}"><path d="${w.d}"/></svg></div><figcaption class="amb-codeframe__caption">Scan to join, ${band}</figcaption></figure>`;
const wifiCard = `<div class="amb-wifi">
<div class="amb-plate">${plateRow("Network, 5 GHz", WIFI[0].ssid, true, { raw: WIFI[0].ssid })}${plateRow("Network, 2.4 GHz", WIFI[1].ssid, true, { raw: WIFI[1].ssid })}${plateRow("Password", WIFI[0].password, true, { raw: WIFI[0].password })}</div>
${joinCode(WIFI[0], "5 GHz")}
${joinCode(WIFI[1], "2.4 GHz")}
</div>`;
const wifiNotice = `<div class="amb-notice">${ic("info")}<span><span class="amb-notice__title">On this phone, copy the password</span>The codes are for a second phone or a laptop. Join the 5 GHz network where it reaches: it is faster.</span></div>`;
const doorPlate = `<div class="amb-plate">${plateRow("Unit", "12-07, Tower B, floor 12", false, { words: true })}${plateRow("Lift", "Lift B, from the lobby", false, { words: true })}${plateRow("Keys", "In the lockbox left of the door", false, { words: true })}${plateRow("Parking", "Level P2, bays 214 and 215", false, { words: true })}</div>`;
const doorNotice = `<div class="amb-notice amb-notice--warn">${ic("key")}<span><span class="amb-notice__title">The lockbox code comes on the day</span>Your host sends it by message on 20 Nov 2026, by 12:00. Nobody at the lobby has it.</span></div>`;
const plainStep = (title, what) => `<li class="amb-step"><span class="amb-step__title">${title}</span><span class="amb-step__text">${what}</span></li>`;
const leaveSteps = `<ol class="amb-steps">
${plainStep("Strip the beds and leave the towels in the bath", "Fresh linen for a later stay is in the hall cupboard.")}
${plainStep("Take the rubbish to the chute", "There is one on every floor, beside lift B.")}
${plainStep("Lock the door and put both keys in the lockbox", "Scramble the code after you shut it.")}
${plainStep("Send your host a message", "Say you have gone, and anything that broke.")}
</ol>`;
const hostPlate = `<div class="amb-plate">${plateRow("Your host", "Sample Holder", false, { words: true })}${plateRow("Phone and messages", "+60 11 0000 1207", true, { raw: "+601100001207" })}${plateRow("Answers", "08:00 to 22:00, every day", false, { words: true })}</div>`;
const stayTile = (label, fig, delta, basis) => `<div class="amb-tile"><span class="amb-tile__label">${label}</span><span class="amb-tile__figure">${fig}</span><span class="amb-tile__delta amb-muted">${delta}</span><span class="amb-basis">${basis}</span></div>`;
/* the stay brief: a document, whole, and after it the toast its copies show */
const stayBrief = `<div class="amb-shell" data-mood="lagoon">
<main class="amb-screen">
${docHero("Stay brief, 14 Nov 2026", "Your flat at Sample Suites is ready from 15:00 on 20 Nov 2026", `Three nights for four guests, ${PL.route.time.replace(" walk", "")} on foot from Sample Hall. Everything from the airport to check-out is here, in the order you will need it.`, "Sample Suites, Tower B, unit 12-07. As at 14 Nov 2026.")}
<div class="amb-doc">${contents([["arrive", "Getting here"], ["door", "Keys and the door"], ["wifi", "Wi-Fi"], ["around", "Around the flat"], ["venue", "To Sample Hall"], ["leave", "Check-out"], ["host", "Your host"]])}
<div class="amb-doc__body">
<div class="amb-tiles">
${stayTile("Check-in", "15:00", "Fri 20 Nov 2026", "From the booking confirmation, 02 Nov 2026.")}
${stayTile("Check-out", "11:00", "Mon 23 Nov 2026", "From the booking confirmation, 02 Nov 2026.")}
${stayTile("Guests", "4", "Two bedrooms, two bathrooms", "From the booking confirmation, 02 Nov 2026.")}
${stayTile("To Sample Hall", PL.route.far, `${PL.route.time}, over the footbridge`, "Measured on a map, along the way you walk.")}
</div>
${sec("arrive", "Getting here", "from the airport, about an hour", `<div class="amb-stack">${arrivePath}</div>`)}
${sec("door", "Keys and the door", "", `<div class="amb-stack">${doorPlate}\n${doorNotice}</div>`)}
${sec("wifi", "Wi-Fi", "two networks, one password", `<div class="amb-stack">${wifiCard}\n${wifiNotice}</div>`)}
${sec("around", "Around the flat", "five places, nearest first", `<div class="amb-stack">${placeMap}</div>`)}
${sec("venue", "To Sample Hall", `${PL.route.far}, ${PL.route.time}`, `<div class="amb-stack">${walkPath}</div>`)}
${sec("leave", "Check-out", "by 11:00 on 23 Nov 2026", `<div class="amb-stack">${leaveSteps}</div>`)}
${sec("host", "Your host", "", `<div class="amb-stack">${hostPlate}</div>`)}
</div></div>
</main>
</div>
<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>`;

/* ---- Kinds (0.7): a hue for each kind of thing, on a mark only ----
   The invented desk sells six books of goods. Its own list numbers them, and each takes the kind of its
   number: rice is the first, so kind-1. A kind is drawn as a chip's dot or a thumb's ring, never as words. */
const BOOKS = [["RI", "Rice", "10 kg bags", "140 bags"], ["OI", "Oil", "5 litre tins", "40 tins"], ["SU", "Sugar", "50 kg sacks", "85 sacks"],
  ["FL", "Flour", "25 kg sacks", "60 sacks"], ["TE", "Tea", "Cases of 48", "24 cases"], ["SP", "Spices", "Cases of 24", "12 cases"]];
const kindChip = (i) => `<span class="amb-chip amb-kind-${i + 1}"><span class="amb-chip__dot"></span>${BOOKS[i][1]}</span>`;
/* 0.7.38, G24: pictures that are not square, in the squircle and the round thumb. Files under specimen/, drawn here and not in a part
   (a part is carried into the artifact, which holds no file of the specimen's) */
const pictureRows = `<ul class="amb-list amb-list--ruled">
${[["wide", "", "Quayside", "A wide picture, squircle"], ["wide", " amb-thumb--round", "Quayside", "A wide picture, round"], ["tall", "", "Lighthouse", "A tall picture, squircle"], ["tall", " amb-thumb--round", "Lighthouse", "A tall picture, round"]]
  .map(([shape, c, name, sub]) => `<li class="amb-row"><span class="amb-thumb${c}" aria-hidden="true"><img src="./picture-${shape}.svg" alt=""></span>${text(name, sub)}</li>`).join("\n")}
</ul>`;
/* 0.7.62: a photo in a thread, drawn here and not in a part (its picture is a file of the specimen's): their photo, whose acts open it
   large in a sheet, and the box with a photo ready to send */
const photoThread = `<ol class="amb-thread" aria-label="Photos from Harbour Mart">
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text"><span class="amb-msg__pic amb-msg__pic--none">${ic("image")}Photo sent</span></p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:10">14:10</time>${stateSeen}</p></li>
<li class="amb-msg">${lineText("photo-acts-1", false, '<img class="amb-msg__pic" src="./photo-wide.svg" width="1600" height="900" alt="Photo from Harbour Mart, 14:20">')}<p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:20">14:20</time></p>${reacted(["\u{1F44D}", "you"])}<div class="amb-msg__acts amb-menu" id="photo-acts-1" hidden>${reactRow("Thumbs up")}${item("eye", "View", 'data-amb-open="sheet-photo"')}${item("reply", "Reply", NO("Nothing to answer"))}</div></li>
<li class="amb-msg">${lineText("photo-acts-2", false, '<img class="amb-msg__pic" src="./photo-tall.svg" width="900" height="1600" alt="Photo from Harbour Mart, 14:21">')}<p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:21">14:21</time></p><div class="amb-msg__acts amb-menu" id="photo-acts-2" hidden>${reactRow("")}${item("eye", "View", 'data-amb-open="sheet-photo-tall"')}${item("reply", "Reply", NO("Nothing to answer"))}</div></li>
<li class="amb-msg amb-msg--mine">${lineText("photo-acts-3", false, '<img class="amb-msg__pic" src="./photo-wide.svg" width="1600" height="900" alt="Your photo, 14:24">')}<p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:24">14:24</time>${stateSeen}</p><div class="amb-msg__acts amb-menu" id="photo-acts-3" hidden>${reactRow("")}${item("eye", "View", 'data-amb-open="sheet-photo-mine"')}${item("trash", "Delete", NO("Nothing was deleted"), "amb-menu__item--danger")}</div></li>
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text"><img class="amb-msg__pic" src="./photo-tall.svg" width="900" height="1600" alt="Your photo, 14:25"></p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:25">14:25</time><span class="amb-msg__state">Sending</span></p></li>
</ol>
<form class="amb-compose"><p class="amb-compose__ref"><img class="amb-compose__ref-pic" src="./photo-wide.svg" width="1600" height="900" alt="Photo ready to send"><span class="amb-compose__ref-text"><b>Photo</b> ready to send</span>${circle("close", "Take the photo away", "", 'data-spec-toast="The photo is taken away: this is a specimen"')}</p>${circle("image", "Add a photo", "amb-compose__add", 'data-spec-toast="No photo was taken: this is a specimen"')}<textarea class="amb-input" rows="1" aria-label="A message to Harbour Mart" placeholder="Write to Harbour Mart"></textarea>${circle("send", "Send", "amb-circle--lg")}</form>`;
const photoSheet = `<dialog class="amb-sheet" id="sheet-photo" aria-labelledby="sheet-photo-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-photo-title">Photo from Harbour Mart</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body"><img class="amb-sheet__pic" src="./photo-wide.svg" width="1600" height="900" alt="Photo from Harbour Mart, 14:20"></div>
</dialog>
<dialog class="amb-sheet" id="sheet-photo-tall" aria-labelledby="sheet-photo-tall-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-photo-tall-title">Photo from Harbour Mart</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body"><img class="amb-sheet__pic" src="./photo-tall.svg" width="900" height="1600" alt="Photo from Harbour Mart, 14:21"></div>
</dialog>
<dialog class="amb-sheet" id="sheet-photo-mine" aria-labelledby="sheet-photo-mine-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-photo-mine-title">Your photo</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body"><img class="amb-sheet__pic" src="./photo-wide.svg" width="1600" height="900" alt="Your photo, 14:24"></div>
</dialog>`;
/* 0.7.70: several photos at once: an album of theirs whose acts open it large, one of mine, one with a photo no longer kept, and the
   box with three photos ready to send */
const albumPic = (i, n, who, at, shape) => `<img class="amb-msg__pic" src="./photo-${shape}.svg" width="${shape === "wide" ? 1600 : 900}" height="${shape === "wide" ? 900 : 1600}" alt="Photo ${i} of ${n} ${who}, ${at}">`;
const albumOf = (shapes, who, at) => `<span class="amb-msg__pics">${shapes.map((sh, i) => sh === "gone" ? `<span class="amb-msg__pic amb-msg__pic--none">${ic("image")}Gone</span>` : albumPic(i + 1, shapes.length, who, at, sh)).join("")}</span>`;
const albumThread = `<ol class="amb-thread" aria-label="Albums from Harbour Mart">
<li class="amb-msg">${lineText("album-acts-1", false, albumOf(["wide", "tall", "wide"], "from Harbour Mart", "14:30"))}<p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:30">14:30</time></p><div class="amb-msg__acts amb-menu" id="album-acts-1" hidden>${reactRow("")}${item("eye", "View", 'data-amb-open="sheet-album"')}${item("reply", "Reply", NO("Nothing to answer"))}</div></li>
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text">${albumOf(["tall", "wide", "tall", "wide", "tall"], "you sent", "14:34")}</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:34">14:34</time>${stateSeen}</p></li>
<li class="amb-msg"><p class="amb-msg__text">${albumOf(["wide", "gone", "tall", "wide"], "from Harbour Mart", "14:40")}</p><p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:40">14:40</time></p></li>
</ol>
<form class="amb-compose"><p class="amb-compose__ref"><span class="amb-compose__ref-pics">${["wide", "tall", "wide"].map((sh, i) => `<img class="amb-compose__ref-pic" src="./photo-${sh}.svg" width="${sh === "wide" ? 1600 : 900}" height="${sh === "wide" ? 900 : 1600}" alt="Photo ${i + 1} of 3">`).join("")}</span><span class="amb-compose__ref-text"><b>3 photos</b> ready to send</span>${circle("close", "Take the photos away", "", 'data-spec-toast="The photos are taken away: this is a specimen"')}</p>${circle("image", "Add photos", "amb-compose__add", 'data-spec-toast="No photo was taken: this is a specimen"')}<textarea class="amb-input" rows="1" aria-label="A message to Harbour Mart, with the photos" placeholder="Write to Harbour Mart"></textarea>${circle("send", "Send", "amb-circle--lg")}</form>`;
/* 0.7.81: a link in a thread: theirs with its card and picture, one that is the link alone, mine the link alone with a card and no picture, mine still
   Sending (no acts, so no button), and words in which two links stand. The links are paths of this origin: the specimen links nowhere else */
const away = (href, words) => `<a class="amb-msg__url" href="${href}" target="_blank" rel="noopener noreferrer"><span>${words}</span></a>`;
const cardOf = (href, title, text, site, pic) => `<a class="amb-msg__card" href="${href}" target="_blank" rel="noopener noreferrer">${pic ? `<img class="amb-msg__card-pic" src="${pic}" alt="">` : ""}<span class="amb-msg__card-title">${title}</span>${text ? `<span class="amb-msg__card-text">${text}</span>` : ""}<span class="amb-msg__card-site">${site}</span></a>`;
const opensBy = (id) => `<button type="button" class="amb-msg__open" aria-expanded="false" aria-controls="${id}" aria-label="What this message can do">${ic("more")}</button>`;
const linkActs = (id, mine) => `<div class="amb-msg__acts amb-menu" id="${id}" hidden>${reactRow("")}${item("reply", "Reply", NO("Nothing to answer"))}${item("copy", "Copy", NO("Nothing was copied"))}${mine ? item("trash", "Delete", NO("Nothing was deleted"), "amb-menu__item--danger") : ""}</div>`;
const linkThread = `<ol class="amb-thread" aria-label="Links with Harbour Mart">
<li class="amb-msg"><p class="amb-msg__text">The new berth times are at ${away("./report.html", "harbour.example/berths")}, from Monday.${cardOf("./report.html", "Berth times from 16 November 2026", "Which vessels berth at which quay, by day, with the hours each gate is open to lorries and the two mornings the North gate stays shut.", "harbour.example", "./photo-wide.svg")}${opensBy("link-acts-1")}</p><p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T15:10">15:10</time></p>${linkActs("link-acts-1")}</li>
<li class="amb-msg"><p class="amb-msg__text">${away("./report.html", "harbour.example/l/7Kq2mZ9a")}${opensBy("link-acts-2")}</p><p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T15:11">15:11</time></p>${linkActs("link-acts-2")}</li>
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text">${away("./report.html", "prices.example/w47")}${cardOf("./report.html", "Prices, week 47", "", "prices.example")}${opensBy("link-acts-3")}</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T15:12">15:12</time>${stateSeen}</p>${linkActs("link-acts-3", true)}</li>
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text">Either ${away("./report.html", "maps.example/north-gate")} or ${away("./report.html", "maps.example/a-very-long-way-round-by-the-south-gate-and-the-weighbridge")} will do.</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T15:14">15:14</time><span class="amb-msg__state">Sending</span></p></li>
</ol>`;
/* 0.7.72: a file in a thread: a PDF of theirs whose acts open it, one still sealed, one of mine Seen whose name is cut, one no longer kept,
   and the box whose one circle opens a menu of what it attaches, with a file ready to send */
const fileOf = (glyph, name, meta) => `<span class="amb-msg__file">${ic(glyph)}<span class="amb-msg__file-name">${name}</span><span class="amb-msg__file-meta">${meta}</span></span>`;
const fileThread = `<ol class="amb-thread" aria-label="Files with Harbour Mart">
<li class="amb-msg">${lineText("file-acts-1", false, fileOf("doc", "Invoice ORD 0418.pdf", "PDF, 2.4 MB"))}<p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:50">14:50</time></p><div class="amb-msg__acts amb-menu" id="file-acts-1" hidden>${reactRow("")}${item("doc", "Open", NO("Nothing opens"))}${item("reply", "Reply", NO("Nothing to answer"))}</div></li>
<li class="amb-msg"><p class="amb-msg__text">${fileOf("lock", "Delivery note 0418.pdf", "Sealed. Unlock to open.")}</p><p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:51">14:51</time></p></li>
<li class="amb-msg amb-msg--mine">${lineText("file-acts-3", false, fileOf("doc", "Statement for Harbour Mart, November 2026, every order, payment and refund by day.pdf", "PDF, 180 KB"))}<p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:55">14:55</time>${stateSeen}</p><div class="amb-msg__acts amb-menu" id="file-acts-3" hidden>${reactRow("")}${item("doc", "Open", NO("Nothing opens"))}${item("reply", "Reply", NO("Nothing to answer"))}${item("trash", "Delete", NO("Nothing was deleted"), "amb-menu__item--danger")}</div></li>
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text">${fileOf("doc", "Price list 2026.pdf", "No longer kept")}</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T14:58">14:58</time>${stateSent}</p></li>
</ol>
<form class="amb-compose"><p class="amb-compose__ref">${ic("doc", "amb-compose__ref-file")}<span class="amb-compose__ref-text"><b>Receipt 0418.pdf</b> ready to send</span>${circle("close", "Take the file away", "", NO("The file is taken away"))}</p><div class="amb-menu-at"><button type="button" class="amb-circle amb-compose__add" aria-label="Attach" aria-expanded="false" aria-controls="attach-menu">${ic("plus")}</button><div class="amb-menu" id="attach-menu" hidden>${item("image", "Photos", NO("No photo was taken"))}${item("doc", "PDF", NO("No file was taken"))}</div></div><textarea class="amb-input" rows="1" aria-label="A message to Harbour Mart, with the file" placeholder="Write to Harbour Mart"></textarea>${circle("send", "Send", "amb-circle--lg")}</form>`;
/* 0.7.73: a voice note, both ways. The circle plays it and the bar (how far it has played, then its length) opens its acts; a note the page
   cannot play holds its glyph and its words; the box records from a circle in Send's place, one line takes the box while it records, and a
   note ready to send stands first in the reply line behind its play circle */
const voiceOf = (lead, bar) => `<span class="amb-msg__voice">${lead}${bar}</span>`;
const voicePlay = (on) => circle(on ? "pause" : "play", on ? "Pause the voice note" : "Play the voice note", "amb-msg__play", NO(on ? "Nothing is paused" : "Nothing plays"));
const voiceLen = (len, said = "Voice note, ") => `<span class="amb-msg__voice-len">${said ? `<span class="amb-vh">${said}</span>` : ""}${len}</span>`;
const voiceBar = (acts, secs, played, len) => `<button type="button" class="amb-msg__voice-bar" aria-expanded="false" aria-controls="${acts}"><progress class="amb-msg__voice-track" max="${secs}" value="${played}" aria-hidden="true"></progress>${voiceLen(len)}</button>`;
const voiceShut = (glyph, words) => voiceOf(ic(glyph), `<span class="amb-msg__voice-bar">${voiceLen(words, "")}</span>`);
const voiceAdd = (hide) => circle("image", "Add a photo", "amb-compose__add", NO("No photo was taken") + (hide ? " hidden" : ""));
const voiceMic = (hide) => circle("mic", "Record a voice note", "amb-circle--lg amb-compose__voice", NO("Nothing was recorded") + (hide ? " hidden" : ""));
const voiceSend = (hide) => circle("send", "Send", "amb-circle--lg", hide ? "hidden" : "");
const voiceThread = `<ol class="amb-thread" aria-label="Voice notes with Harbour Mart">
<li class="amb-msg"><p class="amb-msg__text">${voiceOf(voicePlay(false), voiceBar("voice-acts-1", 42, 0, "0:42"))}</p><p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T15:02">15:02</time></p><div class="amb-msg__acts amb-menu" id="voice-acts-1" hidden>${reactRow("")}${item("reply", "Reply", NO("Nothing to answer"))}</div></li>
<li class="amb-msg"><p class="amb-msg__text">${voiceShut("lock", "Voice note, 0:18. Unlock to hear it.")}</p><p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T15:03">15:03</time></p></li>
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text">${voiceOf(voicePlay(true), voiceBar("voice-acts-3", 75, 31, "1:15"))}</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T15:06">15:06</time>${stateSeen}</p><div class="amb-msg__acts amb-menu" id="voice-acts-3" hidden>${reactRow("")}${item("reply", "Reply", NO("Nothing to answer"))}${item("trash", "Delete", NO("Nothing was deleted"), "amb-menu__item--danger")}</div></li>
<li class="amb-msg amb-msg--mine"><p class="amb-msg__text">${voiceShut("mic", "Voice note, 2:00. No longer kept.")}</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T15:09">15:09</time>${stateSent}</p></li>
<li class="amb-msg amb-msg--mine is-error"><p class="amb-msg__text">${voiceOf(voicePlay(false), voiceBar("voice-acts-5", 9, 0, "0:09"))}</p><p class="amb-msg__meta"><span>You</span><time datetime="2026-11-14T15:11">15:11</time><span class="amb-msg__state">Not sent</span></p><div class="amb-msg__acts amb-menu" id="voice-acts-5" hidden>${item("send", "Send again", NO("Nothing was sent"))}${item("trash", "Delete", NO("Nothing was deleted"), "amb-menu__item--danger")}</div></li>
</ol>
<form class="amb-compose"><p class="amb-compose__ref">${circle("play", "Play the voice note", "amb-compose__ref-play", NO("Nothing plays"))}<span class="amb-compose__ref-text"><b>Voice note, 0:42</b> ready to send</span>${circle("close", "Take the voice note away", "", NO("The voice note is taken away"))}</p>${voiceAdd(false)}<textarea class="amb-input" rows="1" aria-label="A message to Harbour Mart, with the voice note" placeholder="Write to Harbour Mart"></textarea>${voiceSend(false)}${voiceMic(true)}</form>
<form class="amb-compose">${voiceAdd(false)}<textarea class="amb-input" rows="1" aria-label="A message to Harbour Mart" placeholder="Write to Harbour Mart"></textarea>${voiceSend(true)}${voiceMic(false)}</form>
<form class="amb-compose">${voiceAdd(true)}<textarea class="amb-input" rows="1" aria-label="A message to Harbour Mart, while it records" placeholder="Write to Harbour Mart" hidden></textarea><div class="amb-compose__rec">${circle("trash", "Throw the recording away", "", NO("The recording is thrown away"))}<span class="amb-compose__rec-time" role="timer">Recording 0:07</span>${circle("stop", "Stop recording", "amb-circle--lg", NO("Nothing was recorded"))}</div>${voiceSend(true)}${voiceMic(true)}</form>`;
const albumSheet = `<dialog class="amb-sheet" id="sheet-album" aria-labelledby="sheet-album-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-album-title">3 photos from Harbour Mart</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body">${["wide", "tall", "wide"].map((sh, i) => `<img class="amb-sheet__pic" src="./photo-${sh}.svg" width="${sh === "wide" ? 1600 : 900}" height="${sh === "wide" ? 900 : 1600}" alt="Photo ${i + 1} of 3 from Harbour Mart, 14:30">`).join("")}</div>
</dialog>`;
const kindThumb = (i) => `<span class="amb-thumb amb-thumb--ring amb-kind-${i + 1}" aria-hidden="true">${BOOKS[i][0]}</span>`;
const kindStock = `<ul class="amb-list amb-list--ruled">
${BOOKS.map(([, name, sub, on], i) => `<li class="amb-row">${kindThumb(i)}${text(name, sub)}<span class="amb-row__trail"><span class="amb-row__amount">${on}</span></span></li>`).join("\n")}
</ul>`;
const kindOrders = `<ul class="amb-list amb-list--ruled">
${[["HM", "Order 0418, Harbour Mart", "120 bags, for Tue 17 Nov 2026", 0], ["KG", "Order 0421, Kite Grocers", "30 tins, for Wed 18 Nov 2026", 1], ["TP", "Order 0422, Tide Provisions", "8 cases, for Thu 19 Nov 2026", 4]]
  .map(([t, title, sub, k]) => `<li><button type="button" class="amb-row">${thumb(t, "")}${text(title, sub)}<span class="amb-row__trail">${kindChip(k)}</span></button></li>`).join("\n")}
</ul>`;
/* 0.7.54: a ring that breathes. The ringed thumb of something at work now carries is-live, and its row says so in a word; a finished one
   beside it stands still */
const liveRing = (t, k, live = "") => `<span class="amb-thumb amb-thumb--ring amb-thumb--round amb-thumb--sm amb-kind-${k}${live}" aria-hidden="true">${t}</span>`;
const liveRows = `<!-- something at work now: is-live on its ringed thumb, and its second line leads with the word in amb-pos; a finished one stands still -->
<ul class="amb-list amb-list--ruled">
<li><button type="button" class="amb-row amb-row--meter" data-spec-toast="Nothing opens: this is a specimen">${liveRing("SC", 4, " is-live")}${text("Shelf count, aisle 4", '<span class="amb-pos">Working</span>, counting the shelves')}<span class="amb-row__trail"><span class="amb-row__amount">11 min</span></span><progress class="amb-meter" max="6" value="3" aria-label="Stage 3 of 6: counting the shelves"></progress></button></li>
<li><button type="button" class="amb-row amb-row--meter" data-spec-toast="Nothing opens: this is a specimen">${liveRing("PC", 2)}${text("Price check, aisle 2", "Finished at 14:05, after 7 min")}<span class="amb-row__trail"><span class="amb-row__amount">7 min</span></span><progress class="amb-meter" max="6" value="6" aria-label="Stage 6 of 6: handed back"></progress></button></li>
</ul>`;

/* ---- 0.7.2, the Salt apps' move: a tab's count, a ringed thumb that holds the app's own mark, a week of
   open hours, a stepper that walks a list of sizes, and a rating. The marks are invented shapes ---- */
const tabCount = (n) => `<span class="amb-tab__count" aria-hidden="true">${n}</span>`;
const countTabs = `<nav class="amb-tabbar" aria-label="Places">${[["home", "Home"], ["doc", "Orders", 3], ["check", "Approve", 12, "to approve"], ["chart", "Prices"], ["search", "Search"]]
  .map(([i, l, n, w = "waiting"]) => `<button type="button" class="amb-tab"${l === "Orders" ? ' aria-current="page"' : ""}${n ? ` aria-label="${l}, ${n} ${w}"` : ""}>${ic(i)}<span>${l}</span>${n ? tabCount(n) : ""}</button>`).join("")}</nav>`;
/* a call in the app bar, beside its circle: shown while notifications are off, gone once they are on */
const barCall = (on) => `<div class="amb-appbar">${circle("back", "Home")}<div class="amb-appbar__group">${on ? "" : '<button type="button" class="amb-pill amb-pill--bar" aria-label="Turn on notifications">Turn on</button>'}${circle("bell", on ? "Notifications, on" : "Notifications, off")}</div></div>`;
const SHAPES = {
  grain: "M12 2.5c4.2 3.1 6 7 6 10.4S15.3 21.5 12 21.5 6 16.3 6 12.9 7.8 5.6 12 2.5z",
  drop: "M12 2.5c3.8 5 6.5 8.6 6.5 11.9a6.5 6.5 0 0 1-13 0c0-3.3 2.7-6.9 6.5-11.9z",
  crystal: "M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z",
  /* 0.7.63: a capsule on the diagonal from the bottom left to the top right, which leaves an element thumb's two corners free */
  capsule: "M12.74 19.74 L19.74 12.74 A6 6 0 0 0 11.26 4.26 L4.26 11.26 A6 6 0 0 0 12.74 19.74 Z",
};
const markThumb = (shape, word, k, c = "") => `<span class="amb-thumb amb-thumb--ring amb-thumb--mark amb-kind-${k}${c ? " " + c : ""}" aria-hidden="true"><svg class="amb-thumb__shape" viewBox="0 0 24 24"><path d="${SHAPES[shape]}"/>${word ? `<text class="amb-thumb__letter${word.length > 1 ? " amb-thumb__letter--" + word.length : ""}" x="12" y="${shape === "drop" ? 14.5 : shape === "grain" ? 13 : 12}"${word.length === 3 ? ' textLength="13.5" lengthAdjust="spacingAndGlyphs"' : ""}>${word}</text>` : ""}</svg></span>`;
const markSizes = `<div class="spec-row">${markThumb("drop", "G", 2, "amb-thumb--lg")}${markThumb("drop", "G", 2)}${markThumb("drop", "G", 2, "amb-thumb--md")}${markThumb("crystal", "SA", 1, "amb-thumb--round")}${markThumb("crystal", "POP", 4)}${markThumb("grain", "", 4, "amb-thumb--sm")}</div>`;
/* 0.7.59: an element thumb, a kind of one family; since 0.7.63 the family's own mark (a capsule and its letter), its word a superscript at the top
   left and its figure a subscript at the bottom right */
const elementThumb = (word, sym, num, k, c = "") => `<span class="amb-thumb amb-thumb--ring amb-thumb--element amb-kind-${k}${c ? " " + c : ""}" aria-hidden="true"><span class="amb-thumb__corner">${word}</span><svg class="amb-thumb__shape" viewBox="0 0 24 24"><path d="${SHAPES.capsule}"/><text class="amb-thumb__letter" x="12.5" y="12.5">${sym}</text></svg>${num ? `<span class="amb-thumb__foot">${num}</span>` : ""}</span>`;
const elementSizes = `<div class="spec-row">${elementThumb("Bulk", "G", "25", 2, "amb-thumb--lg")}${elementThumb("Bulk", "G", "25", 2)}${elementThumb("Fine", "G", "10", 2)}${elementThumb("Fine", "G", "", 2)}</div>`;
const elementRows = `<ul class="amb-list amb-list--ruled">
${[["Bulk", "25", "Bulk 25", "25 kg sacks", "18 sacks"], ["Fine", "10", "Fine 10", "10 kg bags", "64 bags"]]
  .map(([w, n, name, sub, on]) => `<li class="amb-row">${elementThumb(w, "G", n, 2)}${text(`<span class="amb-vh">Grain, ${name}, </span>${sub}`, "In the store")}<span class="amb-row__trail"><span class="amb-row__amount">${on}</span></span></li>`).join("\n")}
<li class="amb-row">${markThumb("crystal", "S", 1, "amb-thumb--md")}${text("<span class=\"amb-vh\">Crystal, </span>1 kg packs", "In the store")}<span class="amb-row__trail"><span class="amb-row__amount">212 packs</span></span></li>
</ul>`;
/* a mini bar holding an element grows to hold it */
const elementMini = `<div class="amb-mini">${elementThumb("Fine", "G", "10", 2)}<span class="amb-mini__text"><span class="amb-vh">Grain, Fine 10, </span><span class="amb-mini__title">Ready</span><span class="amb-mini__sub">Today, 14:20</span></span>${circle("next", "Open the order", "amb-circle--plain")}</div>`;
const markRows = `<ul class="amb-list amb-list--ruled">
${[["crystal", 1, "Salt", "Half a unit to 100 units", "212 units"], ["drop", 2, "Oil", "5 litre tins", "40 tins"], ["grain", 4, "Rice", "10 kg bags", "140 bags"]]
  .map(([s, k, name, sub, on]) => `<li class="amb-row">${markThumb(s, name[0], k, "amb-thumb--md")}${text(name, sub)}<span class="amb-row__trail"><span class="amb-row__amount">${on}</span></span></li>`).join("\n")}
</ul>`;
/* a week: each day's spans as [open, close] in hours; a close at or before its open runs past midnight */
const WEEK = [["Mon", [[9, 13], [15, 22]]], ["Tue", [[9, 13], [15, 22]]], ["Wed", [[0, 24]]], ["Thu", [[9, 13], [15, 22]]], ["Fri", [[9, 13], [15, 2]]], ["Sat", [[10, 2]]], ["Sun", []]];
const DATED = [["Fri 25 Dec", []]];
const hhmm = (h) => String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.round((h % 1) * 60)).padStart(2, "0");
const ownSaid = (spans) => !spans.length ? "Closed" : spans.length === 1 && spans[0][0] === 0 && spans[0][1] === 24 ? "All day" : spans.map(([o, c]) => `${hhmm(o)} to ${hhmm(c)}`).join(", ");
/* a day the night before runs into opens its words with it, so the words say all the bar shows */
const daySaid = (spans, before, from) => { const late = (before || []).find(([o, c]) => c < o && c > 0), own = ownSaid(spans); return late ? `Until ${hhmm(late[1])} from ${from}, then ${own === "Closed" ? "closed" : own === "All day" ? "all day" : own}` : own; };
const dayRects = (spans, before) => [
  ...(before || []).filter(([o, c]) => c < o && c > 0).map(([, c]) => `<rect x="0" y="0.3" width="${c}" height="0.4"/>`),
  ...spans.map(([o, c]) => `<rect x="${o}" y="0" width="${(c > o ? c : 24) - o}" height="1"/>`)].join("");
const weekDay = (name, spans, before, on, from = "", dated = false) => `<li${dated ? ' class="amb-week__dated"' : ""}><button type="button" class="amb-week__day"${on ? ' aria-current="true"' : ""}><span class="amb-week__name">${name}</span><svg class="amb-week__bar" viewBox="0 0 24 1" preserveAspectRatio="none" aria-hidden="true">${dayRects(spans, before)}</svg><span class="amb-week__said">${daySaid(spans, before, from)}</span></button></li>`;
const week = `<figure class="amb-chart"><figcaption class="amb-chart__title">Open hours, local time<span class="amb-chart__note">Closed on Sundays and on Fri 25 Dec.</span></figcaption>
<ol class="amb-week">
${WEEK.map(([n, s], i) => weekDay(n, s, WEEK[(i + 6) % 7][1], n === "Fri", WEEK[(i + 6) % 7][0])).join("\n")}
${DATED.map(([n, s], i) => weekDay(n, s, null, false, "", i === 0)).join("\n")}
</ol>
<ol class="amb-week__axis" aria-hidden="true"><li>00</li><li>06</li><li>12</li><li>18</li><li>24</li></ol>
<ul class="amb-legend"><li><span class="amb-week__key"></span><span class="amb-legend__name">Open</span></li><li><span class="amb-week__key amb-week__key--carry"></span><span class="amb-legend__name">Open past midnight, from the day before</span></li></ul>
</figure>`;
const SIZES = "0.5 1 1.5 2 2.5 3 3.5 4 4.5 5 6.25 12.5 25 50 100";
const sizeStepper = (id) => `<div class="amb-field"><label class="amb-field__label" for="${id}">Size, in units</label>
<div class="amb-stepper">${circle("minus", "A size smaller", "amb-circle--lg", 'data-amb-step="-1"')}<input class="amb-input" id="${id}" type="number" inputmode="decimal" min="0.5" max="100" step="any" data-amb-values="${SIZES}" value="6.25" aria-describedby="${id}-hint">${circle("plus", "A size larger", "amb-circle--lg", 'data-amb-step="1"')}</div>
<span class="amb-field__hint" id="${id}-hint">Sold in halves up to 5, then 6.25, 12.5, 25, 50 and 100.</span></div>`;
const slider = (id) => `<div class="amb-field amb-slider"><span class="amb-slider__head"><label class="amb-field__label" for="${id}">Starting price</label><output class="amb-slider__value" for="${id}">+30%</output></span>
<input class="amb-slider__input" id="${id}" type="range" min="-100" max="100" step="5" value="30" data-amb-unit="%" aria-valuetext="+30%" aria-describedby="${id}-hint">
<span class="amb-slider__ends" aria-hidden="true"><span>\u2212100%</span><span>+100%</span></span>
<span class="amb-field__hint" id="${id}-hint">From the floor to the ceiling, in steps of 5.</span></div>`;
const STAR = ic("star");
const rateAsk = (name) => `<fieldset class="amb-rating"><legend class="amb-field__label">How was order 0418?</legend><span class="amb-rating__stars">
${[1, 2, 3, 4, 5].map((v) => `<label class="amb-rating__star"><input class="amb-rating__input" type="radio" name="${name}" value="${v}">${STAR}<span class="amb-vh">${v} ${v === 1 ? "star" : "stars"}</span></label>`).join("\n")}
</span></fieldset>`;
const rateShown = (n) => `<p class="amb-rating amb-rating--shown"><span class="amb-rating__stars" aria-hidden="true">${[1, 2, 3, 4, 5].map((v) => ic("star", v <= n ? "is-on" : "")).join("")}</span><span class="amb-rating__said">${n} of 5<span class="amb-vh"> stars</span></span></p>`;
/* the six kinds in every mood and mode, as the build solved them: a chip's dot and a thumb's ring each, and
   how far each rung (this mode's) stands from the grounds, the rungs from each other, and the kinds from a state */
const kindPanel = (key, mode) => {
  const at = CONTRAST.moods[key][mode], pairs = at.pairs.filter((p) => /^kind-\d$/.test(p.fg));
  const low = (test) => Math.min(...pairs.filter(test).map((p) => p.ratio)).toFixed(2);
  const rung = (r) => low((p) => p.min === CONTRAST.floors.edge && KIND_LADDER.seeds[+p.fg.slice(5) - 1].rung[mode] === r);
  const on = (r) => { const n = KIND_LADDER.seeds.map((x, i) => (x.rung[mode] === r ? i + 1 : 0)).filter(Boolean); return (n.length > 1 ? "kinds " : "kind ") + n.join(", ").replace(/, (\d)$/, " and $1"); };
  const states = `${low((p) => / \(a state/.test(p.bg))}:1 or more by lightness${at.hues.length ? `, or ${Math.min(...at.hues.map((h) => h.de))} or more in CIEDE2000 where a kind shares a state's lightness` : ""}`;
  /* the rungs this mode uses, lowest first, and what a deuteranope or a protanope sees: the nearest a kind comes
     to a state, by lightness or, where they share one, by hue; the nearest two kinds come where any eye sees
     them within FLOORAPART; and the one kind near the ink */
  const ladder = [...new Set(KIND_LADDER.seeds.map((x) => x.rung[mode]))].sort().map((r) => `${on(r)} ${rung(r)}:1`).join(", ").replace(/, ([^,]*)$/, " and $1");
  const seenStates = at.eyes.filter((p) => / \(a state\)$/.test(p.bg)), lit = seenStates.filter((p) => p.ratio >= p.min), hued = seenStates.filter((p) => p.ratio < p.min);
  const mates = at.eyes.filter((p) => / \(another kind\)$/.test(p.bg) && p.ratio < p.min);
  const seenSay = `As a deuteranope or a protanope sees them, ${Math.min(...lit.map((p) => p.ratio)).toFixed(2)}:1 or more from a state by lightness${hued.length ? `, or ${Math.min(...hued.map((p) => p.de))} or more in CIEDE2000 where they share a lightness` : ""}${mates.length ? `; two kinds that any eye sees within ${CONTRAST.floors.apart}:1 stand ${Math.min(...mates.map((p) => p.de))} or more apart` : ""}${at.nearInk.length ? `; near the ink, ${at.nearInk.map((x) => x.replace("-", " ")).join(" and ")} alone` : ""}.`;
  return `<article class="amb-pane spec-mood" data-theme="${mode}" data-mood="${key}"><h4 class="amb-pane__title">${CONTRAST.moods[key].name}, ${mode}</h4>
<div class="spec-row">${BOOKS.map((_, i) => kindChip(i)).join("")}</div>
<div class="spec-row">${BOOKS.map((_, i) => kindThumb(i)).join("")}</div>
<p class="spec-note">On the base, a surface, a raised face and a well: ${ladder} or better. Two kinds on different rungs ${low((p) => p.min === CONTRAST.floors.apart && /^kind-/.test(p.bg))}:1 or more apart. From pos, neg and warn ${states}. ${seenSay}</p></article>`;
};
const kindPanels = `<div class="spec-grid">\n${Object.keys(CONTRAST.moods).flatMap((k) => ["light", "dark"].map((mode) => kindPanel(k, mode))).join("\n")}\n</div>`;

/* 0.8.0, a page that is walked through (amb-screen--day): something shown to a person who chooses. Every part of it stands here once: the opening
   with its window and its saying, the figures, the four leaves (one thing, two that share a photo, one with more photos, one with none), the
   sheet of rows that opens each leaf, the last part by night, and the bar that goes once the sheet has come. Invented, on the drawn pictures */
const window_ = (file, w, h, alt, o = {}) => `<figure class="amb-window${o.wide ? " amb-window--wide" : ""}"><img class="amb-window__img" src="./${file}.svg" width="${w}" height="${h}" alt="${alt}">${o.name ? `<figcaption class="amb-window__name">${o.name}</figcaption>` : ""}</figure>`;
const poster = (over, title, line, id = "") => `<header class="amb-poster"><p class="amb-poster__over">${over}</p>${id ? `<h2 class="amb-poster__title" id="${id}">${title}</h2>` : `<h1 class="amb-poster__title">${title}</h1>`}${line ? `<p class="amb-poster__line">${line}</p>` : ""}</header>`;
const ROOMS = [
  { name: "Quay Room", bed: "1 double bed", facts: "1 double bed. Up to 2 guests. 24 m\u00b2. A window over the quay.", sum: 210, pic: ["photo-wide", 1600, 900, "A drawn picture in three bands"] },
  { name: "Garden Room", bed: "2 single beds", facts: "2 single beds. Up to 2 guests. 26 m\u00b2.", sum: 225, pic: ["photo-tall", 900, 1600, "A drawn picture, tall"] },
  { name: "Garden Room with a sofa bed", bed: "2 single beds and a sofa bed", facts: "2 single beds and a sofa bed. Up to 3 guests. 30 m\u00b2.", sum: 255, pic: ["photo-tall", 900, 1600, "A drawn picture, tall"], card: 2 },
  { name: "Lantern Suite", bed: "1 king bed", facts: "1 king bed. Up to 3 guests. 48 m\u00b2. A room to sit in, and a bath.", due: "MYR 100.00 refundable deposit, at check-in.", sum: 340, pic: ["picture-wide", 1600, 900, "A drawn picture, wide"], more: [["photo-wide", 1600, 900, "A drawn picture in three bands"], ["picture-tall", 900, 1600, "A drawn picture, tall"]] },
  { name: "Loft over the boathouse", bed: "2 double beds", facts: "2 double beds. Up to 4 guests. Its photos come with the new windows, in December.", sum: 390 },
];
const roomSays = (r, i) => `<p class="amb-leaf__over">Room ${i + 1}</p><h3 class="amb-leaf__title">${r.name}</h3><p class="amb-leaf__figure">MYR ${f2(r.sum)}</p><p class="amb-leaf__facts">${r.facts}</p>${r.due ? `<p class="amb-leaf__facts">${r.due}</p>` : ""}`;
const leaf = (r, i) => {
  const mate = ROOMS.findIndex((x) => x.card === i + 1);
  return `<li class="amb-leaves__item" id="room-${i + 1}"><article class="amb-leaf${r.more ? " amb-leaf--more" : r.pic ? "" : " amb-leaf--plain"}">${r.pic ? window_(...r.pic) : ""}${r.more ? `<div class="amb-leaf__pair">${r.more.map((x) => window_(...x)).join("")}</div>` : ""}<div class="amb-leaf__body">${mate < 0 ? roomSays(r, i) : `<div class="amb-leaf__two"><div>${roomSays(r, i)}</div><div>${roomSays(ROOMS[mate], mate)}</div></div>`}</div></article></li>`;
};
const ledgerRow = (r, i) => `<li><a class="amb-row" href="#room-${r.card || i + 1}"><span class="amb-thumb"${r.pic ? "" : ' aria-hidden="true"'}>${r.pic ? `<img src="./${r.pic[0]}.svg" alt="" width="56" height="56">` : ic("bed")}</span>${text(`${i + 1}. ${r.name}`, r.bed)}<span class="amb-row__trail"><span class="amb-row__amount">${f2(r.sum)}</span></span></a></li>`;
const walked = `<div class="amb-shell" data-mood="lagoon">
<main class="amb-screen amb-screen--docked amb-screen--day">
<section class="amb-part amb-part--open" data-mood="lagoon">
${poster("Fri 20 to Sun 22 Nov 2026, for two guests", "Two nights by the harbour", `Five rooms at Sample House, from MYR ${f2(ROOMS[0].sum)} for both nights.`)}
${window_("photo-wide", 1600, 900, "A drawn picture in three bands", { wide: true, name: "The quay" })}
<p class="amb-say"><span class="amb-say__line">Breakfast is on the quay from seven.</span> <span class="amb-say__line">The boats leave from the same steps.</span></p>
</section>
<section class="amb-part" data-mood="slate" aria-labelledby="near">
${poster("Where it is", "Close to Sample Hall", "1 Sample Quay. Straight-line distances.", "near")}
<ul class="amb-grand"><li class="amb-grand__item"><span class="amb-grand__figure">180 m</span><span class="amb-grand__name">to Sample Hall</span></li><li class="amb-grand__item"><span class="amb-grand__figure">650 m</span><span class="amb-grand__name">to the market</span></li><li class="amb-grand__item"><span class="amb-grand__figure">1.2 km</span><span class="amb-grand__name">to the station</span></li></ul>
</section>
<section class="amb-part" data-mood="flare" aria-labelledby="rooms">
${poster("Check in from 15:00 on Fri 20 Nov", "Five rooms", "Lowest price first. Each price is for both nights.", "rooms")}
<ol class="amb-leaves">${ROOMS.map((r, i) => (r.card ? "" : leaf(r, i))).join("")}</ol>
</section>
<section class="amb-part amb-part--goal" data-mood="dusk" aria-labelledby="compare">
${poster("Two nights, in MYR", "Side by side", "", "compare")}
<div class="amb-ledger" id="prices"><ol class="amb-list">${ROOMS.map(ledgerRow).join("")}</ol></div>
</section>
<section class="amb-part amb-part--night" data-mood="dusk" data-theme="dark" aria-labelledby="reply">
${poster("To book", "Reply with the number you like", "", "reply")}
<ul class="amb-notes-plain"><li>Payment confirms the booking, if the room is still free at that moment.</li><li>Check out by 11:00 on Sun 22 Nov 2026.</li><li>Room 4 has a MYR 100.00 refundable deposit at check-in.</li></ul>
<p class="amb-poster__over">Prices as at 14 Nov 2026.</p>
</section>
</main>
<div class="amb-dock"><div class="amb-mini"><span class="amb-mini__text"><span class="amb-mini__title">Sample House</span><span class="amb-mini__sub">Five rooms, from MYR ${f2(ROOMS[0].sum)}</span></span><a class="amb-pill amb-pill--sm" href="#prices">Compare prices</a></div></div>
</div>`;

export const DOCS = [
  { file: "report", name: "DocReport", title: "A report", attrs: 'data-mood="dusk"', says: "The finding as the headline, four figures with what each rests on, a verdict, the financial table, before and after, a long ledger whose head stays in view, findings by severity, and the evidence.",
    body: `${docHero("Report, 12 Nov 2026", `Moving the term loan to Meridian Bank saves ${myr(L.net)} over five years`, `The rate falls by ${Math.round((L.now - L.after) * 100)} bp and the costs of moving are won back in month ${L.payback}. One condition: the break fee is confirmed in writing first.`, "Sample Trading Sdn Bhd. Figures as at 31 Oct 2026.")}
<div class="amb-doc">${contents([["verdict", "Verdict"], ["figures", "The figures"], ["ledger", "The ledger"], ["findings", "Findings"], ["evidence", "Evidence"]])}
<div class="amb-doc__body">
<div class="amb-tiles">
${docTile("Net saving, five years", figure(f2(L.net * 1000)), `${myr(sum(L.saved))} of interest, less ${myr(L.costs)} of costs`, "muted", `${claim("estimate")} Not discounted.`)}
${docTile("Rate offered", unitFigure("% p.a.", L.after.toFixed(2)), `${Math.round((L.now - L.after) * 100)} bp lower than ${L.now.toFixed(2)}% today`, "pos", `${claim("verified")} Offer letter, 03 Nov 2026 (#014)`)}
${docTile("Cost of moving", figure(f2(L.costs * 1000)), `Break fee ${myr(L.breakFee)}, legal ${myr(L.legal)}`, "muted", `${claim("estimate")} The fee is in the agreement; legal costs are one quotation.`)}
${docTile("Costs won back", unitFigure("month", L.payback), "of 60, in March 2028", "muted", `${claim("estimate")} Savings spread evenly within each year.`)}
</div>
${sec("verdict", "Verdict", "", `<div class="amb-stack">${verdict}</div>\n${prose}`)}
${sec("figures", "The figures", "in thousands of ringgit", `<div class="amb-stack">${figTable}\n${compareTable}</div>`)}
${sec("ledger", "The ledger", "twelve instalments, in whole ringgit", `<div class="amb-stack">${longDoc}</div>`)}
${sec("findings", "Findings", "three, the most severe first", `<div class="amb-stack">${findings}</div>`)}
${sec("evidence", "Evidence", "how far each figure can be trusted", `<p class="amb-blurb">Every figure in this report carries one of four words: verified, estimate, assumption or unverified. The sources are numbered as they are filed.</p>\n<div class="amb-stack">${evidenceTable}</div>`)}
</div></div>` },
  { file: "plan", name: "DocPlan", title: "A plan", attrs: 'data-mood="lagoon"', says: "A contents rail, where the plan stands in four figures, a decision taken, the steps with one in hand, a dated timeline, the action register, and what changed since the last draft.",
    body: `${docHero("Plan, 12 Nov 2026", "The six-month reserve can be full by 01 Jun 2027", `${m2(R.held)} is already held. One move from the wallet and seven monthly transfers of ${m2(R.each)} find the other ${m2(R.find)}, and no loan repayment changes.`, "Household accounts. Figures as at 31 Oct 2026.")}
<div class="amb-doc">${contents([["stands", "Where it stands"], ["decisions", "Decisions"], ["steps", "The steps"], ["timeline", "Timeline"], ["actions", "Actions"], ["changes", "Changes"]])}
<div class="amb-doc__body">
${sec("stands", "Where it stands", "as at 31 Oct 2026", `<div class="amb-tiles">
${docTile("Target", figure(f2(R.target)), `Six months at ${m2(R.month)} a month`, "muted", `${claim("estimate")} Average outgoings, August to October 2026 statements.`)}
${docTile("Held today", figure(f2(R.held)), `${R.share}% of the target`, "muted", `${claim("verified")} Harbour Savings statement, 31 Oct 2026.`)}
${docTile("Still to find", figure(f2(R.find)), `${m2(R.float)} from the wallet, ${m2(R.each * R.n)} by transfer`, "muted", "The target, less what is held.")}
${docTile("Each month", figure(f2(R.each)), "Seven transfers, Dec 2026 to Jun 2027", "muted", `${claim("assumption")} Income holds at its October 2026 level.`)}
</div>
<ul class="amb-list">${meterRow(thumb("HS", "lagoon"), "Harbour Savings", `Savings pocket, ${R.share}% of the target`, m2(R.held), 100, R.share, `${R.share} per cent of the target is held`)}</ul>
<div class="amb-prose"><p>The reserve is money set aside to meet six months of outgoings if income stops. It is kept apart from the current account, at Harbour Savings, and nothing is spent from it while the plan runs.</p><p>Nothing here touches the home or car financing: both instalments are paid before the monthly transfer is made.</p></div>`)}
${sec("decisions", "Decisions", "one, taken", `<div class="amb-stack">${decision("plan-reserve")}</div>`)}
${sec("steps", "The steps", "five, one in hand", `<div class="amb-stack">${steps}</div>`)}
${sec("timeline", "Timeline", "the dates that matter", `<div class="amb-stack">${timeline}</div>`)}
${sec("actions", "Actions", "by consequence: due first, done last", `<div class="amb-stack">${register}</div>`)}
${sec("changes", "Changes", "since the first draft", `<div class="amb-stack">${marks}</div>`)}
</div></div>` },
  { file: "dashboard", name: "DocDashboard", title: "A dashboard", attrs: 'data-mood="lagoon"', says: "The month in one headline, the large figure with three beside it, bars against last year, bars against a target with the two short of it in focus, a share bar, a line, a calendar strip, a rates strip, and what is owed by age.",
    body: `${docHero("Dashboard, October 2026", `October sales reached ${myr(S.sales)}, ${S.onYear}% up on last October`, "Sales have risen for three months running, and customers pay a week sooner than in May. October is provisional until its books close on 20 Nov 2026.", "Sample Trading Sdn Bhd. Figures as at 31 Oct 2026.")}
<div class="amb-dash">
${leadTiles}
${pane("wide", "Sales have risen for three months running", barsChart(false))}
${pane("", `Orders came in on ${S.days} of 31 days`, calChart)}
${pane("", "Wholesale brings in half of sales", shareChart)}
${pane("wide", `${myr(S.late[2])} is more than 60 days late`, ageingTable)}
${pane("half", `East and Port fell short of their MYR ${f0(S.target * 1000)} target`, branchChart)}
${pane("half", "Customers pay a week sooner than in May", dsoChart(false))}
${ratesStrip}
</div>` },
  { file: "deck", name: "DocDeck", kind: "deck", title: "A deck", attrs: 'data-mood="dusk"', says: "Eight slides, two with what is said over them: a cover on the mood's mesh, a verdict over three figures, two section breaks, a chart, a table beside a notice, a table of words whose columns are held, and the steps that follow. Every slide is on its mood: each head stands on the mood's flood over its wash, each break on the whole mesh, and each part takes a mood of its own. Each slide scales with its frame, and prints on a page of its own shape.",
    body: deck(deckSlides("h1")) },
  { file: "paper", name: "DocPaper", kind: "paper", title: "A printed paper", attrs: 'data-mood="dusk"', says: "A cover, then one sheet as wide as A4 that grows with what it holds: a running head, contents, four figures, and five sections, one of which asks for a page of its own. In print it flows over A4 pages, the head repeats and each page is numbered.",
    body: paper(true) },
  { file: "work", name: "WorkScreen", kind: "work", whole: true, title: "A work screen", attrs: 'data-mood="flare"', says: "A desk's queue as an app draws it: counted filters, an approval, two to-dos and three items waiting; beside them the open order, with a stepper, a select, a choice with its figure, its messages, its journal and its settings. From 960px the queue and the order are panes that scroll apart, and the order's one main action stays in view at its foot. Flare, because supply is tight, and a chip that says so.",
    body: workScreen("h1") },
  { file: "stay", name: "DocStay", kind: "place", whole: true, title: "A stay brief", attrs: 'data-mood="lagoon"', says: "A guest's way from the airport to check-out: four figures, the path from the airport stop by stop, the door, a Wi-Fi card with a code for each band, a map read against its key with the walk to the venue drawn on it, that walk as a path, check-out, and the host.",
    body: stayBrief },
  { file: "system", name: "DocSystem", whole: true, title: "A system explained", attrs: 'data-mood="slate"', says: "How an invented shop's parts talk: an architecture map of three places, six boxes and six roads read against its key, a change followed through those places step by step with the slow stop marked, and the keys named, never given.",
    body: systemDoc },
  { file: "day", name: "DocDay", title: "A page that is walked through", attrs: 'data-mood="lagoon"', whole: true, says: "One thing a person chooses from, a part at a time: an opening over a photo, distances as large as the screen lets them be, a card for each room that is held while the next comes over it, a sheet of prices whose rows open each card, and how to book. The light turns as it is read.",
    body: walked }
];

const parts = `<section id="parts" class="spec-anchor">
<h2 class="amb-section">Parts <span class="amb-section__note">in the mood chosen above</span></h2>
<div class="spec-block">
${part("Pill and circle", "The pill is the one solid object on the mesh. Circles are glass, 44px, or 48px either side of the pill.",
  `<div class="amb-cluster">${circle("swap", "Swap", "amb-circle--lg")}<button type="button" class="amb-pill" data-spec-toast="The pill was pressed">${ic("qr", "amb-icon--sm")}Show code</button>${circle("plus", "Add", "amb-circle--lg")}</div>`, "spec-stage--mesh amb-mesh")}
${more("Pill and circle", `<button type="button" class="amb-pill amb-pill--accent">Unlock</button><button type="button" class="amb-pill amb-pill--danger">Cancel order</button><button type="button" class="amb-pill amb-pill--quiet">${ic("key", "amb-icon--sm")}Use a passkey</button><button type="button" class="amb-pill amb-pill--sm">Save</button><button type="button" class="amb-pill" disabled>Not yet</button>${circle("back", "Back")}${circle("share", "Share")}${circle("more", "More", "amb-circle--plain")}`)}
${part("Chip", "An eyebrow, a count or a state. A state is always a word, never colour alone; a dot beside it takes the chip's tone.", `<span class="amb-chip">14 accounts</span><span class="amb-chip amb-chip--pos">Settled</span><span class="amb-chip amb-chip--warn">Pending</span><span class="amb-chip amb-chip--neg">Overdue</span><span class="amb-chip"><span class="amb-chip__dot"></span>Draft</span><span class="amb-chip amb-chip--pos"><span class="amb-chip__dot"></span>Live</span><span class="amb-chip amb-chip--warn"><span class="amb-chip__dot"></span>Held</span><span class="amb-chip amb-chip--neg"><span class="amb-chip__dot"></span>Down</span>`)}
${part("Segment", "One choice of a few: Money QR's rail switch. Here each rail carries its mood, so choosing one changes this page.",
  `<div class="amb-segment" role="group" aria-label="Payment method"><button type="button" class="amb-segment__opt" aria-pressed="true" data-amb-mood="lagoon" value="qr">QR <span class="amb-segment__count">13</span></button><button type="button" class="amb-segment__opt" aria-pressed="false" data-amb-mood="dusk" value="transfer">Transfer <span class="amb-segment__count">14</span></button><button type="button" class="amb-segment__opt" aria-pressed="false" data-amb-mood="flare" value="jompay">JomPAY <span class="amb-segment__count">1</span></button></div>`)}
${part("Place head", "What every place of an app opens with under its title, nothing between: its parts as a segment, sliding sideways inside itself where more than fit, then its status, a live chip, the time, the state and at its end the indicators. The two rows are one height on every place and every width. A place with one view has no parts, so its status stands first; a filter never stands here.", placeHead, "spec-stage--col")}
${part("Status end of five", "Up to five controls at the end of the status, each named where the eye lands: the indicators and a link to another app as quiet pills, a glyph, a word and a count each, then the bell and the key as plain circles. Where the row cannot hold them beside Live, the time and the state, they take a line of their own under them; where the words do not fit, a glyph beside its count names each.", fullHead, "spec-stage--col")}
${part("A customer's status", "A customer's app shows no clock: the state, when it next changes, who is signed in, then the bell. Where the row is short, who is signed in gives way first, ending in an ellipsis, so Closed and when it opens stay whole.", customerHead, "spec-stage--col")}
${more("A customer's status", customerHead.replace('class="amb-status__state"', 'class="amb-status__state amb-status__state--warn"').replace(">Closed<", ">Paused<").replace("opens 21 Dec 2026, 00:00", "until 14:00"), "spec-stage--col")}
${part("Filter", "A choice that narrows a list, at the head of that list: a quiet pill that names the choice made and opens a menu of the choices, each counted, the pressed one ticked. Escape or a tap elsewhere closes it.", filterPart, "spec-stage--col")}
${part("Filters that combine", "Several filters of different kinds over one list, in one row: each pill names its kind and the choice made, a filter set to anything but All is edged, and one Clear at the row's end puts every filter back to All. Each choice is counted with the other filters as they stand, so every pressed choice holds the same number.", filterRow, "spec-stage--col")}
<p class="spec-note">The same row narrowing by itself, on a page with no script of its own: data-amb-narrows names the table and the list it narrows, each choice carries its tag and each line its tags. A choice hides the lines it does not hold, the two filters combine, each count says what a choice would leave, a part left empty goes with its group row, and a table or list left with nothing says so. Clear shows every line again.</p>
${more("Filters that combine", narrowRow, "spec-stage--col")}
${part("Head that explains", "A column's head whose word opens its line of explanation, on a tap, a click or the focus a key brings, never on a hover alone: the info glyph after the word says a line is there. A second tap, Escape or a tap elsewhere shuts it. On a phone the stacked table keeps these heads in sight as a key over its lines.", explainTable, "spec-stage--col")}
${part("Wide table", "A board with more columns than a phone holds keeps its columns at every width and scrolls inside its own frame, both ways: the first column and the head stay in sight, a head can explain itself, and where the frame meets an end the scroll goes on to the page. A table that fits takes no scroll, and a short one its own height. A statement of figures may keep its columns in groups (months, quarters, halves, then the year): a first head row names them over their columns, a rule starts each, and the app's Segment chooses which group shows.", wideParts, "spec-stage--col")}
${more("Wide table", statementGroups, "spec-stage--col")}
${part("Long table", "A table of ten lines or more keeps its column heads in sight as the rows scroll under them: amb-table--long, on a table that is not wide (a wide table pins its own head in its own frame). The head stands just under what floats over the screen, the app bar here, on the ground the table stands on, and its rule moves with it; the caption scrolls away. A head can still explain itself, its line opening over the rows. The first stays a table at every width, to show its kept head on a phone. A page's own long table of four columns or more takes amb-table--stack as the second does: on a phone it stacks, its head already out of the way and nothing sticking, and from 720px it is a table whose head stays in view.", `<div class="amb-stack">${longParts}\n${longStack}</div>`, "spec-stage--col")}
${part("Head that sorts", "A column's head whose word is a button: a tap, a click, Enter or Space sorts the table by that column, ascending first (descending first for figures that matter most when large), and a second tap turns it. The mark says the order: the sorted head's chevron points up for ascending and down for descending, an unsorted head shows a quiet pair. The app sorts its rows. On a phone the stacked table keeps these heads in sight as a key over its lines.", sortTable, "spec-stage--col")}
<p class="spec-note">A table that sorts itself, on a page with no script of its own (data-amb-sort="self"): figures by the figure in their words, so RM 999,999.00 stands after RM 99,999.00, days by their datetime, a due day by its key, codes with their digits as numbers, and a line with no key last. Each part keeps its lines, its group row, its subtotal and the line that says it holds nothing stay where they stand, and the foot stays put.</p>
${more("Head that sorts", selfSortTable, "spec-stage--col")}
${part("Sortable heads in a wide table", "The same heads in a wide board: the sorted one is in the ink, the others show their pair, and a key's focus brings a head clear of the pinned column.", wideSort, "spec-stage--col")}
${part("Table in parts", "One table, a part to each tbody, each opened by a group row that names it. A part that needs no room stands folded behind its own group row's button (ambient.js turns aria-expanded, and the stylesheet hides or draws the rows), and a part with nothing in it says so in one line. Where the table has no room, a line is a brief line: its title and a second line, its one lead figure at the right, the words that say what they are, the labelled figures, and the meter last. A register whose folded part may hold wider cells than the open ones takes amb-table--even, since an automatic layout fits its columns to the cells it draws and folding would move them. A reference that opens its record is amb-ref, words in a button, 44px for a thumb, and a line that holds one is 44px tall or more, its words level with the line's; where the table stacks, a reference alone in its cell has its 44px in its own line.", register47, "spec-stage--col")}
${part("Tables that share their heads", "Where the heads are the same, the columns are the same. Tables that follow each other are one table, a part to each tbody; tables set apart by something else (a card each, a month's select) are each amb-table--even (with amb-table--stack where a table has three columns or more, so it stacks where there is no room), a fixed layout in which a figure is 7rem, a day (is-day) 7.5rem and the words share what is left, so the columns meet down the page at any width, whatever each table holds; a reference or a code that has no break in it is broken at its column's edge.", evenTables47, "spec-stage--col")}
${part("Figures after figures", "In tables that share their heads, a figure after a figure keeps its own 7rem, and its column adds the 16px that stands it off the figure before; a day after a figure the same. So every figure has 7rem whatever stands before it, and RM 999,999.00 stands on one line, 16px or more clear of the figure before.", assocTables49, "spec-stage--col")}
${part("A figure keeps its line", "In every table a figure keeps to one line, a total in the foot too, with its code where a cell writes one: where the columns run short the words give way, and a second line under a figure still wraps.", wideMoney49, "spec-stage--col")}
${part("A table in a narrow column", "A column of 494px cannot hold five columns of six-figure sums. The table stands in a room (amb-room), which stacks it by the room's own width, so nothing is cut and nothing scrolls sideways; a label longer than its 7.5rem wraps in its own column.", roomMoney49, "spec-stage--col spec-stage--494")}
${more("A table in a narrow column", `<div class="amb-room amb-room--late">${money49("Lot", "Lots by store, stacked 6rem sooner", [["LT1-PAL", "Placed on 04 Nov 2026", 212500, 200000, 0, 640], ["LT2-HUN", "Placed on 11 Nov 2026", 148920.5, 148920.5, 0, 0]])}</div>`, "spec-stage--col")}
${part("Row", "A 56px thumb, two lines, what trails, and a hairline that starts where the text does. The thumb takes the mood of its own kind. A row is tappable whole and trails its amount, or it carries controls of its own and the amount moves to the second line. A suspended row says why in words. A meter row may stand with no thumb (an order's Collected and Paid, under a coin the order already shows): its label starts at the list's edge, its meter runs the row's whole width and its hairline from the row's own edge.",
  `<ul class="amb-list amb-list--ruled">${ACCOUNTS.slice(0, 2).map(accountRow).join("")}${controlRow(ACCOUNTS[3])}
${loanRow("HF", "Home financing", "Instalment 4 of 61, MYR 2,450.00 a month", 4, 61, "MYR 139,650.00")}
<li class="amb-row is-off">${thumb("JF")}${text("Juniper Finance", "Under maintenance")}</li>
<li class="amb-row" aria-hidden="true"><span class="amb-thumb amb-skeleton"></span><span class="amb-row__text"><span class="amb-skeleton amb-skeleton--line"></span><span class="amb-skeleton amb-skeleton--line amb-skeleton--short"></span></span></li></ul>
<p class="amb-empty">No account matches that.</p>`)}
${part("Lead screen", "A screen that leads with one thing (the owner's pick of 21 Dec 2026, Build this look): the place's title large and at the start under one line that says the state in words, then the one figure the screen is about with one line on it and one or two actions, the first the way forward, then plain lists on a card. A row that opens something ends in a chevron.",
  `<div class="amb-frame"><div class="amb-shell" data-mood="lagoon"><main class="amb-screen"><header class="amb-hero amb-hero--lead amb-mesh"><p class="amb-hero__kicker">Open until 17:00</p><h4 class="amb-hero__title">Needs you</h4></header>
<div class="amb-lede"><p class="amb-lede__label">To pay now</p><p class="amb-lede__figure">MYR 152.00</p><p class="amb-lede__line">1 bill is due. 1 account is low.</p><p class="amb-lede__acts"><button type="button" class="amb-pill">Pay Harbour Mart</button><button type="button" class="amb-pill amb-pill--quiet">Approve</button></p></div>
<h4 class="amb-section amb-section--quiet">To do</h4>
<ul class="amb-list amb-list--card"><li><button type="button" class="amb-row"><span class="amb-thumb" aria-hidden="true">HM</span><span class="amb-row__text"><span class="amb-row__title">Harbour Mart</span><span class="amb-row__sub">To pay today</span></span><span class="amb-row__trail"><span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">MYR 152.00</span><span class="amb-row__sub">Bill</span></span><svg class="amb-icon amb-row__more" aria-hidden="true"><use href="#amb-chevron"/></svg></span></button></li><li><button type="button" class="amb-row"><span class="amb-thumb" aria-hidden="true">JF</span><span class="amb-row__text"><span class="amb-row__title">Juniper Finance</span><span class="amb-row__sub">Goods late, due 24 Nov</span></span><span class="amb-row__trail"><span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">MYR 650.00</span><span class="amb-row__sub">Bill</span></span><svg class="amb-icon amb-row__more" aria-hidden="true"><use href="#amb-chevron"/></svg></span></button></li><li><button type="button" class="amb-row"><span class="amb-thumb" aria-hidden="true">MB</span><span class="amb-row__text"><span class="amb-row__title">Meridian Bank</span><span class="amb-row__sub">Part received</span></span><span class="amb-row__trail"><span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">MYR 500.00</span><span class="amb-row__sub">Bill</span></span><svg class="amb-icon amb-row__more" aria-hidden="true"><use href="#amb-chevron"/></svg></span></button></li></ul></main></div></div>`)}
${more("Lead screen", `<div class="amb-frame"><div class="amb-shell" data-mood="lagoon"><main class="amb-screen"><header class="amb-hero amb-hero--lead amb-mesh"><p class="amb-hero__kicker">Live, 14:20 <button type="button" class="amb-hero__act">Open to 17:00</button></p><h4 class="amb-hero__title">Needs you</h4></header>
<div class="amb-lede"><p class="amb-lede__figure">MYR 152.00</p><p class="amb-lede__line">to pay now. 1 bill is due.</p></div></main></div></div>`)}
${more("Lead screen", `<div class="amb-frame"><div class="amb-shell" data-mood="lagoon"><main class="amb-screen amb-screen--docked"><header class="amb-hero amb-hero--lead amb-mesh"><h4 class="amb-hero__title">Orders</h4></header>
<div class="amb-lede amb-lede--beside"><div class="amb-lede__say"><p class="amb-lede__figure">850</p><p class="amb-lede__line">waits on you across 5 orders.</p></div><div class="amb-lede__acts"><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm">${ic("plus", "amb-icon--sm")}New</button></div></div></main>
<div class="amb-dock"><div class="amb-mini"><span class="amb-mini__text"><span class="amb-mini__title">To pay now</span><span class="amb-mini__sub">Due today</span></span><button type="button" class="amb-pill amb-pill--sm">Pay 100.00</button></div></div></div></div>`)}
${more("Lead screen", `<div class="amb-frame"><div class="amb-shell" data-mood="lagoon"><main class="amb-screen"><header class="amb-hero amb-hero--lead amb-mesh"><h4 class="amb-hero__title">Money</h4></header>
<div class="amb-stack"><div class="amb-segment" role="group" aria-label="Part of Money"><button type="button" class="amb-segment__opt" value="owed" aria-pressed="true">Owed</button><button type="button" class="amb-segment__opt" value="year" aria-pressed="false">This year</button></div></div>
<div class="amb-lede"><p class="amb-lede__label">Owed to you</p><p class="amb-lede__figure">MYR 345.00</p><p class="amb-lede__line">2 bills are late.</p></div>
<div class="amb-stack"><div class="amb-notice">${ic("info")}<span>Paid bills leave this place the day they are paid.</span></div></div></main></div></div>`)}
<p class="spec-note">The same rows where the names are long (amb-row--long beside amb-row, on every row of the list): the name has the line to itself, up to three of them, and what trails goes down to the second line's end, a figure with its date always under it. Use it where a list's names run past about 20 letters beside a thumb and an amount, or about 40 with no thumb: a row is found by its name, so the name is never the part that is cut.</p>
${more("Row", longList)}
${more("Row", `<ul class="amb-list amb-list--ruled">${meterRow("", "Collected", "", "1 of 2 units", 2, 1, "1 of 2 units collected", "amb-meter--goods")}
${meterRow("", "Paid", "", "RM 50 of RM 100", 100, 50, "RM 50 of RM 100 paid", "amb-meter--paid")}</ul>`)}
<h3 class="spec-h3">Thumb with a picture</h3><p class="spec-note">A picture fills its thumb and is cropped to the shape, never stretched: centred, so a wide one keeps its middle and a tall one too, in the squircle and in the round thumb. The pictures are invented files of this origin (a Content-Security-Policy that allows no <code>data:</code> image), so this stands in the specimen only.</p><div class="spec-stage spec-stage--col">${pictureRows}</div>
<h3 class="spec-h3">A photo in a thread</h3><p class="spec-note">A photo is a line of its own, the picture alone in its words, its own shape, at most 15rem wide and 20rem high (half the window on a phone held wide), its corners inside its bubble's, theirs or mine; its acts open it large in a sheet. A photo takes its room once it has loaded, so a page draws its line when the picture can be shown; width and height attributes never stretch it. The box can hold a photo ready to send, and a circle that adds one. The pictures are files of this origin, so this stands in the specimen only; the Thread part shows a photo the page cannot show.</p><div class="spec-stage spec-stage--col">${photoThread}</div>
<h3 class="spec-h3">Several photos at once</h3><p class="spec-note">An album is two to ten photos in one line, a grid of squares as wide as a photo line: two across up to four, three across from five, the first wide where the count leaves a row short, so every row is full. Each square is cut from its photo and holds its room before it loads; a photo the page cannot show is its glyph and a word in its square. Its acts open it large, its photos one under another in a sheet. The box can hold several photos ready to send, in a row of their own over the words that say how many.</p><div class="spec-stage spec-stage--col">${albumThread}</div>
<h3 class="spec-h3">A file in a thread</h3><p class="spec-note">A file is a line of its own: a document's glyph in a round tile, then its name on one line, cut where its bubble ends at 15rem, and under it what it is and its size, or its state where the page cannot open it (a lock while it is sealed). Its acts open it, in the phone's own viewer. The box attaches from one circle before its field: a menu over it of a photo and a file, so nothing stands between the thread and the words but the box. A file ready to send stands first in the reply line as the same tile, its name in the words.</p><div class="spec-stage spec-stage--col">${fileThread}</div>
<h3 class="spec-h3">A link in a thread</h3><p class="spec-note">A link in a line's words is a link: underlined, the accent in their bubble and the accent's ink in mine, its tap 44px high, opening in a tab of its own. Its card says what is behind it: a picture where the page has one, its title, a line of what it is and its site, all one tap to the same place; a line whose card has not come, or never will, keeps its link. Words that hold a link stay a paragraph, so a button at the bubble's end opens the line's menu, and a tap on the words anywhere but the link opens it too. A line still sending has no menu and no button.</p><div class="spec-stage spec-stage--col">${linkThread}</div>
<h3 class="spec-h3">A voice note in a thread</h3><p class="spec-note">A voice note is a line of its own: a circle that plays it, the accent in their bubble and the accent's ink in mine (a line of mine not sent stands on the well, as theirs, and draws its note as theirs), then a bar that fills as it plays over its length in words. The circle plays it in one tap and pauses it in the next; the bar opens the line's acts, as a line's words do. A note the page cannot play (sealed until a lock opens, or no longer kept) is its glyph in a round tile and its words. The box records from a circle in Send's place while it holds nothing to send; while it records, one line takes the box: a circle that throws the recording away, the time so far, a circle that stops. A note ready to send stands first in the reply line behind its own play circle.</p><div class="spec-stage spec-stage--col">${voiceThread}</div>
${part("Pace", "Two slim lanes on one fixed scale, for a row that runs at two paces: goods handed over (the top lane) and money paid (the bottom). They stand under the row's second line, 6rem (96px) long whatever the row's width or what trails it, so every row's lanes compare: the fourth row trails a five-figure amount and the longest pill word, Received, and its lanes are as long as the others'. Use it for a row that runs at two paces, drawn from the first movement until both are complete; the host row's label says both in words, since the lanes are for the eye alone and are hidden from a screen reader. Shown: both partial and even, goods ahead of money, money ahead of goods, and the same beside a long amount and a 44px pill. Where each pace has a row and a label of its own (an order card's Collected and Paid), the meter takes the same fill by amb-meter--goods or amb-meter--paid.",
  `<ul class="amb-list amb-list--ruled">${paceRow("T4", "lagoon", "Order 0412", "2.5 of 5 t handed over, MYR 225.00 of MYR 450.00 paid", 2.5, 225)}
${paceRow("T5", "dusk", "Order 0413", "4 of 5 t handed over, MYR 90.00 of MYR 450.00 paid", 4, 90)}
${paceRow("T6", "flare", "Order 0414", "1 of 5 t handed over, MYR 270.00 of MYR 450.00 paid", 1, 270)}
${paceWideRow("T7", "lagoon", "Order 0415", "2 of 5 t handed over, MYR 5,000 of MYR 12,450 paid", 2, 5000, 12450)}</ul>`)}
${more("Pace", `<ul class="amb-list amb-list--ruled">${meterRow(thumb("T4", "lagoon"), "Collected", "Order 0412", "2.5 of 5", 5, 2.5, "2.5 of 5 t collected", "amb-meter--goods")}
${meterRow(thumb("T4", "lagoon"), "Paid", "Order 0412", "RM 225 of RM 450", 450, 225, "RM 225 of RM 450 paid", "amb-meter--paid")}</ul>`)}
${part("Plate", "Label over value. Each value is a button that copies, and it wraps before it shrinks.", `<div class="amb-plate">${plateRow("Bank", "Meridian Bank Berhad", false, { words: true })}${plateRow("Account number", "5123 0098 4471", true, { raw: "512300984471" })}${plateRow("Reference", "INV-2041")}</div>`)}
${part("Code frame", "The system frames a payment code and never draws, rounds or covers one. The pattern here is a specimen and pays nobody.", code("Meridian Bank, DuitNow QR"))}
${part("Fields", "16px or more, 48px tall, an edge at 3:1. An error is a sentence, in words.",
  `<label class="amb-field"><span class="amb-field__label">Reference</span><input class="amb-input" type="text" value="INV-2041" autocomplete="off"><span class="amb-field__hint">Shown to the payer under the code.</span></label>
<div class="amb-field is-error"><label class="amb-field__label" for="part-wrong">Passphrase</label>${secret("part-wrong", 'value="wrong" autocomplete="off" aria-invalid="true"')}<span class="amb-field__error">That passphrase does not open this vault.</span></div>
<div class="amb-search">${ic("search", "amb-icon--sm")}<input class="amb-input" type="search" placeholder="Search accounts" aria-label="Search accounts"></div>
<label class="amb-field"><span class="amb-field__label">Amount, MYR</span><input class="amb-input amb-input--amount" type="text" inputmode="decimal" value="250.00" autocomplete="off"></label>`)}
${part("Secret that can be seen", "An eye inside the field shows what was typed, and hides it again. The tap leaves the keyboard up and the caret where it was.",
  `<div class="amb-field"><label class="amb-field__label" for="part-peek">Passphrase</label>${secret("part-peek", 'value="harbour lantern" autocomplete="off" autocapitalize="none" spellcheck="false"')}</div>`)}
${part("Date with a step and Today", "A date is mostly today or yesterday, so a day either way and Today are taps inside the field's right edge. The field under them is the browser's own, with its picker.",
  `<div class="amb-field"><label class="amb-field__label" for="part-date">Received on</label><span class="amb-date"><input class="amb-input" type="date" id="part-date" value="2026-11-10"><span class="amb-date__acts"><button type="button" class="amb-date__step" data-amb-day="-1" aria-label="A day earlier">${ic("chevron")}</button><button type="button" class="amb-date__step" data-amb-day="1" aria-label="A day later">${ic("chevron")}</button><button type="button" class="amb-date__today">Today</button></span></span></div>`)}
${part("A short table with a column of controls", "A line's name may carry a second line under it, quieter than the name. A column of controls takes a head a screen reader hears, never an empty one. A head explains itself in a table of two lines as it does in ten.",
  `<table class="amb-table amb-table--stack"><caption>Lots to land</caption><thead><tr><th scope="col">Lot</th><th scope="col" class="is-num"><span class="amb-explain"><button type="button" class="amb-explain__btn" aria-expanded="false" aria-controls="part-short-units" aria-describedby="part-short-units">Units<svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg></button><span class="amb-explain__line" id="part-short-units" aria-hidden="true" hidden>Units still on their way, not yet counted in.</span></span></th><th scope="col"><span class="amb-vh">Actions</span></th></tr></thead><tbody><tr><th scope="row">12 Nov 2026<span class="amb-table__sub">Harbour Salt Co, RM 38.00 a unit</span></th><td data-label="Units" class="is-num">40</td><td data-label="Actions"><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="Marked as landed">Landed</button></td></tr><tr><th scope="row">19 Nov 2026<span class="amb-table__sub">Juniper Mills, RM 41.50 a unit</span></th><td data-label="Units" class="is-num">25</td><td data-label="Actions"><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="Marked as landed">Landed</button></td></tr></tbody></table>`)}
${part("Switch, handle and meter", "A native checkbox drawn as a switch, a handle to drag a row by, and a native progress element.",
  `<ul class="amb-list amb-list--ruled amb-list--full"><li class="amb-row"><button type="button" class="amb-handle" aria-label="Move Meridian Bank">${ic("grip")}</button>${thumb("MB", "lagoon", "amb-thumb--sm")}${text("Meridian Bank", "Shown, first")}<input type="checkbox" role="switch" class="amb-switch" checked aria-label="Show Meridian Bank"></li>
<li class="amb-row"><button type="button" class="amb-handle" aria-label="Move Juniper Finance">${ic("grip")}</button>${thumb("JF", "slate", "amb-thumb--sm")}${text("Juniper Finance", "Suspended")}<input type="checkbox" role="switch" class="amb-switch" aria-label="Show Juniper Finance"></li></ul>`)}
${part("Card and secrets", "A card at its true proportion, in the mood of its kind. The number is masked or shown in full on any unlocked device; a secret this device holds no key for is sealed, and says so. A CVV or a PIN is never drawn.", `${card("part-card")}${secrets("part-card", sealedRow)}`, "spec-stage--col")}
${part("Tiles", "One figure each. A change carries its sign as well as its colour.", tiles)}
${part("Statement upload", "A label around a file input, so it works from the keyboard and by dropping a file on it.", `${drop("part-drop")}${files}`, "spec-stage--col")}
${part("Notice", "A sentence the page needs said, with a title. A notice may carry one or two small pills after its sentence: it is then the screen's one notice, and the pills say what each does.",
  `<div class="amb-notice">${ic("info")}<span><span class="amb-notice__title">Sealed on this device</span>Only ciphertext leaves it. The cloud never holds a key.</span></div>
<div class="amb-notice amb-notice--warn">${ic("info")}<span><span class="amb-notice__title">This link has expired</span>Ask for a new one. Nothing was paid through it.</span></div>
<div class="amb-notice">${ic("info")}<span><span class="amb-notice__title">Draft kept on this device.</span> Open it to finish, or throw it away.<span class="amb-notice__acts"><button type="button" class="amb-pill amb-pill--sm" data-spec-toast="Nothing was opened: this is a specimen">Open the draft</button><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet" data-spec-toast="Nothing was thrown away: this is a specimen">Throw it away</button></span><span class="amb-notice__status" role="status"></span></span></div>`)}
${part("Sheet and toast", "A sheet is a native dialog: from the foot of a phone, a card in the middle of anything wider. A form longer than its sheet keeps its answer in the foot, and over it what a save could not do. A toast drops from the top and shows over an open sheet.",
  `<button type="button" class="amb-pill amb-pill--quiet" data-amb-open="sheet-actions">Open a sheet of actions</button><button type="button" class="amb-pill amb-pill--quiet" data-amb-open="sheet-code">Open the code sheet</button><button type="button" class="amb-pill amb-pill--quiet" data-amb-open="sheet-form">Open a form not saved</button><button type="button" class="amb-pill amb-pill--quiet" data-spec-toast="Saved to this device">Show a toast</button>`)}
${part("Blurb, More and the drawer", "Two or three plain lines, and a 44px More that opens four figures.",
  `<p class="amb-blurb">Six accounts across three banks and a wallet. Statements are read on this device and sealed before they are stored.</p><button type="button" class="amb-more" aria-expanded="false" aria-controls="part-drawer" data-amb-less="Less">More</button>
<div class="amb-drawer" id="part-drawer" hidden><div class="amb-stat"><span class="amb-stat__label">Accounts</span><span class="amb-stat__value">6</span></div><div class="amb-stat"><span class="amb-stat__label">Statements stored</span><span class="amb-stat__value">41</span></div><div class="amb-stat"><span class="amb-stat__label">Last sealed</span><span class="amb-stat__value">12 Nov 2026</span></div><div class="amb-stat"><span class="amb-stat__label">Held in the cloud</span><span class="amb-stat__value">Ciphertext only</span></div></div>`)}
<h3 class="spec-h3">Table</h3>
<p class="spec-note">${TABLE.note}</p>
${TABLE.stage}
<h3 class="spec-h3">Parts for documents</h3>
<p class="spec-note">What a report, a plan or a memo is built from. Each stands in a section of a document page; the two finished documents under Screens show them together.</p>
${part("Prose", "Running text at a measure of about 68 characters, in the full ink. Paragraphs, a list, a word made strong, a file name or a command as code in the mono face at the line's size. A link is never set inside a sentence: it would be a control under 44px.", prose.replace("<ul>", "<p>The schedule is read from <code>samples/<wbr>loans/<wbr>2026/<wbr>schedules/<wbr>loan_<wbr>schedule_<wbr>2026_<wbr>quarterly_<wbr>revised.csv</code>, one line a month, and checked again with <code>npm run check</code>.</p>\n<ul>"), "spec-stage--col")}
${part("Evidence", "How far a claim can be trusted, as one of four words, each with a mark of its own shape; a source in one format; and the one line under a figure that says what it rests on.", evidence, "spec-stage--col")}
${part("Financial table", "A caption that says what it shows, the unit in each heading and never in a cell, figures to the right on tabular numerals, a totals row under a heavier rule, and its basis beneath. On a phone each year becomes a short ledger. A statement carries its blocks as one body each: a group row names what the lines under it are, and a subtotal ends a block under the same rule as the total. A column of words after a column of figures stands 16px from it.", `<div class="amb-stack">${figTable}</div>`, "spec-stage--col")}
${more("Financial table", `<!-- a statement in blocks: a <tbody> each, a group row opening a block, a subtotal ending it under a heavier rule, the one total staying in <tfoot> -->
<div class="amb-stack">${statement}</div>`, "spec-stage--col")}
${more("Financial table", `<!-- a column of words after a column of figures stands 16px from the figure; where the table stacks the lines have no gap to keep -->
<div class="amb-stack">${cashLines}</div>`, "spec-stage--col")}
${part("Compare", "Before and after for a few measures. What was steps back, what is now stands forward, and each move is said in words.", `<div class="amb-stack">${compareTable}</div>`, "spec-stage--col")}
${part("Verdict", "The judgement as a word on a line of its own, over one line that reads it. One a page.", `<div class="amb-stack">${verdict}</div>`, "spec-stage--col")}
${part("Findings", "Each finding with its severity as a word, most severe first, then what was found and what it rests on.", `<div class="amb-stack">${findings}</div>`, "spec-stage--col")}
${part("How sure a figure is", "An Estimate or an Assumption may say how sure it is: 0, 25, 50, 75 or 100% confident, in words after its own, its mark filled as far. A page says it of all of them or of none, and one that does holds nothing Unverified.", levels, "spec-stage--col")}
${part("Links and notes", "A link inside a sentence, underlined, its tap 44px high though the line is not. A note's call is a small figure after the words it is about; the notes stand last in the document, each with a way back to where it was called.", `<div class="amb-doc__body">
<section class="amb-sec" id="tides"><h2 class="amb-section">The tides</h2>
${reading}
</section>
${notesList}
</div>`, "spec-stage--col")}
${part("Quotation", "Somebody's own words, large, with who said them and when. One a section, one sentence that matters.", quotation, "spec-stage--col")}
${part("Picture with a caption", "A picture in its own shape, never cut, and what to notice in it. Its alt says what it shows to a reader who cannot see it; its width and height keep its room before it loads.", pictured, "spec-stage--col")}
${part("Steps", "A sequence with one stage in hand. Done is filled, now is ringed, what is to come is hollow, and each says so in a word.", `<div class="amb-stack">${steps}</div>`, "spec-stage--col")}
${more("Steps", `<div class="amb-stack">${stepsOn}</div>`, "spec-stage--col")}
${part("Timeline", "The same list, dated: each event with its date, oldest first.", `<div class="amb-stack">${timeline}</div>`, "spec-stage--col")}
${part("Action register", "Who does what, by when, and where it stands. On a phone each action leads its own short stack.", `<div class="amb-stack">${register}</div>`, "spec-stage--col")}
${part("Change marks", "On a draft only: the words that are new, that changed, and that were removed, each with a form of its own and a notice that says what they are measured against.", `<div class="amb-stack">${marks}</div>`, "spec-stage--col")}
<h3 class="spec-h3">Parts for data</h3>
<p class="spec-note">What a dashboard or an analysis is built from. A chart is drawn in the page with no library: an SVG in the data's own units, so a bar's height is its figure, with its figures as a table beside it. The series take the mood chosen above. The finished dashboard under Screens shows the parts together.</p>
${part("Bars", "Figures side by side, from a true zero: one series, or two to compare. What is measured and its unit above, the scale's own lines behind, the figures one tap away, the basis beneath.", `<div class="amb-stack">${barsChart(true)}</div>`, "spec-stage--col")}
${part("Bars with a point", "One series of bars made to say one thing: the bars that carry the point in colour and the rest out of focus, each bar's figure written beside it, and a target line drawn behind the bars. The legend names what is in focus, what is not, and the target with its figure.", `<div class="amb-stack">${branchChart}</div>`, "spec-stage--col")}
${part("Bars that stack", "A whole and its pieces, month by month: two or three series on one another, the first on zero, with a hair of the ground between two pieces. The whole is read by its height and the first piece by its own; the others are read from the table, which ends with each month's total.", `<div class="amb-stack">${stackedChart}</div>`, "spec-stage--col")}
${part("Bars either side of zero", "Figures that can be a loss: the scale runs on below its 0, which carries the line every bar stands on or hangs from. The side a bar takes says which way it went, and its figure carries a minus; no colour does.", `<div class="amb-stack">${signedChart}</div>`, "spec-stage--col")}
${part("Line with a gap", "Where a figure is missing the line stops and starts again, so nothing is drawn that nobody measured. The table says No figure, a figure alone between two gaps is a dot, and the basis says why.", `<div class="amb-stack">${gapChart}</div>`, "spec-stage--col")}
${part("Lines", "A figure over time, up to four series, each with its own make of line as well as its colour. The axis starts at zero unless the note under the title says where it starts.", `<div class="amb-stack">${ratesChart}
${fxChart}</div>`, "spec-stage--col")}
${part("Share bar", "One whole in two to four pieces, each as long as its figure, largest first and everything else last. Its legend is its table: the name, the figure and the share.", `<div class="amb-stack">${shareChart}</div>`, "spec-stage--col")}
${part("Legend", "A key and a name for each series, in the order they are drawn. A line's key is its line; with figures the legend becomes the chart's own table.", `<div class="amb-stack">${legend(["This year", "Last year", "The year before", "Everything else"])}${legend(["Term loan", "Overdraft", "Deposit", "Benchmark"], true)}</div>`, "spec-stage--col")}
${part("Calendar strip", "A month by its weeks. Each day's mark grows with its count, hollow for none, so size carries it and colour is not needed. Each day's figure is there for a screen reader, and the count is said in words.", `<div class="amb-stack">${calChart}</div>`, "spec-stage--col")}
${part("Year of nights", "Twelve rows, one a month: its short name, its days as a strip with each stretch of nights drawn where it falls, and how many nights, the figure at the end. Every strip is 31 days wide, so a date stands under the same date of the month above, and a shorter month ends where it ends. A stretch carries the kind of its place; the key under the year names every place with its nights, so no hue is alone, and a tap on a month opens it.", `<div class="amb-stack">${yearOfNights(YEAR)}</div>`, "spec-stage--col")}
${more("Year of nights", `<!-- one kind of night: no classes on the stretches and no key. The month open beside the year is current -->
<div class="amb-stack">${yearOfNights(YEAR_PLAIN)}</div>`, "spec-stage--col")}
${part("Rates strip", "Several rates and their moves on one surface, with one basis for them all. It wraps and never scrolls.", `<div class="amb-stack">${ratesStrip}</div>`, "spec-stage--col")}
${part("Large and provisional figure", "The one number the page is about leads its tiles, twice the size of the others. A figure that may still move stands in a broken edge and says Provisional in words, with the date it becomes final.", leadTiles)}
<h3 class="spec-h3">Parts for decks and print</h3>
<p class="spec-note">A slide is a face drawn at 960 by 540 that takes its scale from the width of its frame, with no script: from 960px everything on it grows as one, and under that it keeps its type and grows taller. A paper is one sheet as wide as A4 on a screen and A4 pages in print. Both hold the parts above. The finished deck and paper under Screens show them whole.</p>
${part("Slide", "The 16:9 face: which part of the deck it belongs to, a title that says what the slide shows, one part or two in the body, and a running foot that counts the slides. The head stands on the mood's flood, which fades into the mood's wash the body stands on, its tiles and verdict on glass. It scales with its frame and grows before it cuts.", deck([slide("The proposal", `The move saves ${myr(L.net)} after its costs are paid`, `${slideVerdict}
${slideTiles}`), slide("The figures", "Cover for the debt improves, and a covenant arrives", `<div class="amb-stack">${slideCompare}</div>
${slideNotice}`, true)]), "spec-stage--col")}
${part("Notes under a slide", "What the speaker says over a slide, straight after it in the deck: shut, so a deck on a wall shows its slides alone. A tap opens one; N opens and shuts them all, and the slide on show stays where it is. Never printed.", `<div class="amb-deck">${slide("The figures", "Two of the four figures are on paper already", slideHeld)}${notesFor("Say which two before anybody asks. The second quotation will move the third line and nothing else.")}</div>`, "spec-stage--col")}
${part("Cover slide", "The deck's title block, low on the mood's mesh: a chip, the finding as the title, what follows from it, and whose deck it is. The same four lines as a document's headline.", deck([slideCover("h3")]), "spec-stage--col")}
${part("Section break", "A slide that only says which part begins: a short bar, the part, its name, and a line on what it holds, on the whole of the mood's mesh.", deck([slideBreak("Part 1 of 2", "The figures", "What the loan costs now, what it would cost, and what the move does to the cover for the debt.")]), "spec-stage--col")}
${part("Paper", "One sheet as wide as A4 that grows with what it holds and is never cut. Its running head is written once and repeats on every printed page; the page marks are drawn in print. The headline's mesh fades into the sheet.", paper(false, true, "h3"), "spec-stage--col")}
<h3 class="spec-h3">Parts for work</h3>
<p class="spec-note">What an app's working screens are built from: a desk that decides, answers and keeps a record. Each takes the mood chosen above. The finished work screen under Screens shows them together, as an app draws them: from 960px its queue and its open order are panes that scroll apart, and the order's one main action stays at its foot.</p>
${part("Approval", "A decision put to a person with the figures that decide it: what is asked, its value and its margin, why it was flagged, one line of reasons, then the small pill that approves and the quiet pill that refuses. Once decided, a word and who decided replace the controls.", `${approval(false)}${approvalKite}`, "spec-stage--col")}
${part("To-do", "Something to do, how pressing it is in a word and on a rule down its left edge, why, what is at stake, and up to three small quiet controls, the way there first. The words are the action register's: Overdue, Due, Open, Watch, Done. Watch is something to keep an eye on, with nothing to do yet, so it keeps only links to look. A to-do's figure may stand against a stated whole, a meter straight under it: here what Juniper Kitchens owes against the largest balance, MYR 5,000.00. What a figure means is said in the section's note, never in a title.",`${mkTodos(owedMeter).join("\n")}${todoWatch}${todoDone}`, "spec-stage--col")}
${part("Inbox row", "An item that waits: what it waits on, from whom and of what kind, how long it has waited, and the one thing a tap on the whole row does.", inbox, "spec-stage--col")}
${part("Journal", "What was done to a record, newest first: when, its reference and what kind of change on one line, the change in a sentence, and who made it.", `${journal}`, "spec-stage--col")}
${part("A time that ages", "A time that says how long ago it was, and keeps saying it while the page stays open: the script writes it again every 30 seconds and whenever the page is shown again, on one ladder, just now, 5 min ago, 2 hours ago, 3 days ago, or plainly how long, 5 hours. Its moment carries its offset, so every device counts from the same moment, and its words are written as they stood when the page was drawn. With a limit of minutes beside it, once that long has passed its words end, may be out of date, and anything that pulses stops.", ageRows, "spec-stage--col")}
${part("Tree of introductions", "Who brought whom, any number of people: each a box with the name and a word under it, and a line from each up to whoever brought them. It runs down the page at every width and never scrolls sideways, six generations at most, the first people in columns where there is room.", tree, "spec-stage--col")}
${part("Agenda", "A calendar of names: who falls due on which day. Rails of names that sit on no day, each under its word and its count, then weeks of Monday to Sunday, each day holding the names that fall due on it. A name is a chip with its figure, and a tap opens its figures in a sheet; nothing opens on hover. Under 820px of its own width the weeks are a list of the days that hold a name. A name may open with the dot of its kind, its second line then opening with the word that hue stands for, as the calendar of stays under it shows.", agenda, "spec-stage--col", agSheets)}
${more("Agenda", `<!-- a calendar of stays: each name opens with the dot of its kind, and its second line with the word that hue stands for -->
${stayAgenda}`, "spec-stage--col", staySheets)}
${part("Thread", "A conversation about one record. Theirs on the left, mine on the right; under each line who and when, and of mine where it is: Sending, Sent with a tick, Seen with two once the other side has opened it, or Not sent. A line not sent says so and can be sent again. A day stands over its lines; a line that answers another quotes it first; a line edited says so before its time; the reactions to a line stand under it; a tap on a line that has arrived opens a menu over it, its reactions across the top and Reply and Copy under them (Edit and Delete in a line of mine), one line at a time, and nothing under it moves; a line not sent opens Send again, Copy and Delete; a tap on a quote goes to the line it answers, as Go to quote does in the menu; Typing stands under the thread while the other side writes; the head holds a way back, who they are and what they owe, the line naming where the box answers (a tap chooses another order), No reply needed and More; the box says which line a reply answers, with a way to cancel it; and a circle over the box's end goes down to the newest lines, with how many came since.", `${thread("part")}`, "spec-stage--col")}
${part("One-time code", "One field for the whole code, in the mono face and spaced to be counted. The device can fill it from a message, and a code pasted with its spaces or hyphens lands whole.", `${otpField("code-part")}`, "spec-stage--col")}
${part("Stepper", "How many, a step at a time: one fewer and one more round the figure, which can also be typed. It holds between its least and its most, and a control at either end says it can go no further. Where the unit is not in the label (a percentage), a head above the row says the figure with its unit and its sign as it moves: +10%, 0%, \u22125%.", `${stepper("bags-part")}
${planStepper("demand-part", "Demand", "Demand", 10, 10)}`, "spec-stage--col")}
${part("Select", "One of many, in the device's own list, with the system's chevron at its end. For a few choices that should all be seen, a segment or a choice with its figure.", `${select}`, "spec-stage--col")}
${part("Row of fields", "Two to four fields that set one result together (a plan's demand and costs), side by side where each has 12rem and wrapping where not, and at most one quiet Reset, last. Each field stands at its foot, so a label that wraps lifts its own field and the controls still meet on one line. A hint or an error belongs in a form, not in this row.", `${fieldsRow}`, "spec-stage--col")}
${part("Filters", "More choices than a segment holds, each with its count. They wrap onto a second line and never slide sideways; the one pressed is the pill.", `${filters}`, "spec-stage--col")}
<p class="spec-note">Filters that narrow a list by themselves: data-amb-narrows names the list, and each filter carries its tag.</p>
${more("Filters", narrowBooks, "spec-stage--col")}
${part("Choice with a figure", "Real radios, each a tile carrying its figure and a line on what it means. The one chosen is marked by its edge and a filled mark, never by a fill.", `${options("pay-part")}`, "spec-stage--col")}
${more("Choice with a figure", `<!-- a choice whose options lead with a glyph: on every option or none, straight after the mark -->${ways("ways-part")}`)}
${more("Choice with a figure", `<!-- a decision in a document. This one is a record: nothing on the page saves a change -->${decision("decide-part")}`)}
${part("Theme and mode", "Where an app lets a person choose how it looks: the four moods, each a tile that shows its own, and under them Light, Dark or System. The one chosen is told by its edge and a tick. The app applies the choice as it is tapped and keeps it.", `${looks("look-part")}`, "spec-stage--col")}
${part("Settings", "A group of rows under a short head: one name and at most one control a row, a value that opens, a value that is only read, an action and one that cannot be undone, and at most one line under the group.", `${settings}`, "spec-stage--col")}
${part("A fold", "The same part at a section\x27s size: a head with the turning chevron, the whole head the one control, and a body holding what opens: rows to tap, words, and a pill as wide as its words. A line of words may stand under the title, with a count at the end, and is read shut as well as open. Tap, Enter or Space opens it.", `${folds}`, "spec-stage--col")}
${more("A fold", keptFold, "spec-stage--col")}
${part("Questions that open", "A row that opens in place to its answer, a sentence or two, in a group of settings: the question is the row, the chevron turns as it opens, and with one name on the group one answer stands open at a time. Tap, Enter or Space opens it; the answer stands at once. A figure in the row may carry one word under it, and an answer may hold its words, one list and up to three small pills, in a group that takes the measure.", `${help("shop-help")}`, "spec-stage--col")}
${more("Questions that open", watch("shop-watch"), "spec-stage--col")}
<h3 class="spec-h3">Parts for places</h3>
<p class="spec-note">What a brief for a stay or a visit is built from: a map drawn in the page and the key it is read against, a path of stops, and a Wi-Fi card. No map tile and nothing from another origin: the map is an SVG on a frame of its own, in the mood chosen above. The finished stay brief under Screens shows them together.</p>
${part("Map", "A place drawn in the page: land, water, roads and streets, the route as a line of dots, the stay as the one solid mark and each place as a numbered ring. The land and the water scale with the map; a road's line and a mark keep their size. Beside it, or under it on a phone, the key: each mark as a row, in words, with how far it is and how long it takes.", placeMap, "spec-stage--col")}
${part("Path of stops", "The steps, numbered in the order they are reached: when each is reached, what to do there, and under every stop but the last the leg to the next, how long, how and how far. The line between two stops is broken, as a way travelled is.", walkPath, "spec-stage--col")}
${part("Flow across places", "The steps of a system, in the order they happen: each led by the place it happens in and the time it is reached after the first, what happens there, and under every stop but the last the hand-off to the next: what travels, by what road, opened by which key. The hand-off is the connector, solid, with an arrow on it. The stop where the time goes is ringed in the warn and says Slow.", `<div class="amb-stack">${shopFlow}</div>`, "spec-stage--col")}
${part("Architecture map", "Places and the roads between them, drawn in the page: each place a band holding its boxes, each road an arrow with its number, filled where a key opens it. The frame is 320 units wide, so a phone draws it about 1:1; its words stay between 12px and 15px at any width. What travels on each road is its row in the key, and every word on the drawing is in the table under it.", `<div class="amb-stack">${shopDiagram}</div>`, "spec-stage--col")}
${part("Wi-Fi card", "One network as a guest meets it: each name and the password to copy whole, and beside them the code that joins each band. The page draws the code; the frame keeps it on the white field that always scans. On a phone the copies are the way in.", wifiCard, "spec-stage--col")}
<h3 class="spec-h3">Parts for kinds</h3>
<p class="spec-note">A kind is one of a small set of things told apart by hue: the books of goods a desk sells, the kinds of a list. An app numbers its own list in order, its first thing kind 1, and each takes the kind of its number. Six, each solved in every mood and mode on a ladder of contrast against the four grounds a mark stands on, its rungs set for each mode by the same rules for every eye: in light the gold and the rose at 3:1, the first a step further, the indigo and the teal two, and the flame three, a deep brick; in dark the gold and the rose at 3:1, the first a step further, the indigo and the flame two, the flame a pale peach, and the teal three, near-white. So no kind reads as a state or as another kind for normal vision, a deuteranope or a protanope, and one kind at most stands near the ink. The first, the salt coin's grey, stands alone on its step and well apart from the line that carries meaning.</p>
${part("Kinds", "A kind is a mark's colour and never text's: the dot of a chip, whose words stay in the ink, or the ring of a thumb, round what the thumb holds. A name on an agenda opens with the same dot, and a year of nights is drawn in them, both shown above in their own places. Here each book of an invented desk, on hand and on its orders, in the mood chosen above. Under them, something at work now: its ring breathes, softly, beside the word that says so, and a finished one stands still.", `${kindStock}\n${kindOrders}`, "spec-stage--col")}
${more("Kinds", liveRows, "spec-stage--col")}
<div class="spec-stage spec-stage--col spec-kinds">${kindPanels}</div>
<h3 class="spec-h3">Parts for the Salt apps</h3>
<p class="spec-note">What the Salt apps draw that the parts above did not: a count of what waits on a tab, a thumb that holds the app's own mark, a week of open hours, a stepper that walks a list of sizes, a slider, a rating, and a call in the app bar. A shell with <code>amb-shell--page</code> also holds its screen to one page width from 1080px, so every app that carries it stands in the same box. Each takes the mood chosen above.</p>
${part("Tab count", "How many things wait in a place, on its tab: a small count over the glyph on the tab bar, and from 960px the figure at the end of the rail's row. Drawn only while one or more waits; read with the tab's name, Orders, 3 waiting.", countTabs, "spec-stage--col")}
${part("Mark thumb", "A ringed thumb that holds the app's own mark: its shape in the ink, filling the thumb, the ring in the thumb's kind, and its letter inside the shape, cut out in the thumb's ground. 72px on a start tile, 56px by default, 44px in a row or a card. One or two letters from 44px, three from 56px; at 36px the shape stands alone.", `${markSizes}\n${markRows}`, "spec-stage--col")}
${part("Element thumb", "A kind of one family, drawn as the family's own mark with its word as a superscript at the top left and its figure as a subscript at the bottom right, in the two corners a shape on the diagonal leaves free; the shape and its letter are a mark's, the words in the ink, the ring in the family's kind. 56px or 72px, never smaller: the word and figure are 9px in the 56px thumb, the floor's one exception, and 12px in the 72px one. The word is five letters at most, the figure four. In a list that holds one, a 44px thumb takes the 56px room so every title lines up; a mini bar that holds one grows to 64px.", `${elementSizes}\n${elementRows}\n${elementMini}`, "spec-stage--col")}
${part("Week", "A week of open hours, a row a day and then any dated days: a bar of the day's 24 hours drawn in hours, and the day's hours in words under it. A close earlier than its open runs past midnight, so the hours after it lead the next day's bar as a thinner strip. The day open beside it is marked.", week, "spec-stage--col")}
${part("Stepper of sizes", "A stepper that walks a list of sizes rather than one fixed step: one size smaller and one larger. A figure typed between two sizes stands, for the app to check, and the next step lands on a size.", sizeStepper("size-part"), "spec-stage--col")}
${part("Slider", "A figure set by sliding, in even steps, where the place between two ends matters more than the exact figure: the figure in words beside its label, the ends under the track. The arrow keys move it a step at a time.", slider("slide-part"), "spec-stage--col")}
${part("Bar call", "A call in the app bar: a word or two in the circle's glass, beside the circle it belongs to, shown only while what it calls for is still to do. Here notifications are off, so Turn on stands beside the bell; once they are on the call goes and the bell stands alone.", `${barCall(false)}\n${barCall(true)}`, "spec-stage--mesh amb-mesh")}
${part("Working shell", "A shell with <code>amb-shell--work</code> gives a laptop's height and width to the work. From 960px its compact hero is a bar on the page's own ground, as wide as the content and closed by a hairline: with <code>amb-hero--title</code> the title alone at its start and the place's status at its end (0.7.33), the place's parts under it, and the mood only a strip along the top edge. A segment with <code>amb-segment--tabs</code> is a row of underlined tabs across the content, so a place's parts never read as the filters under them. Its rail runs to the screen's foot, and its panes give the queue up to 440px. On a phone nothing changes.", workShell, "spec-stage--col")}
${part("Rating", "One to five stars, chosen once about an order: five real radios under stars 44px across. Once chosen it is shown and not asked again: the stars, smaller, then the figure in words.", `${rateAsk("rate-part")}\n${rateShown(4)}`, "spec-stage--col")}
</div>
</section>`;

/* ---- Screens ---- */
const tabbar = (on) => `<nav class="amb-tabbar" aria-label="Places">${[["home", "Accounts"], ["card", "Cards"], ["doc", "Statements"], ["chart", "Analysis"], ["search", "Search"]]
  .map(([i, l]) => `<button type="button" class="amb-tab"${l === on ? ' aria-current="page"' : ""}>${ic(i)}<span>${l}</span></button>`).join("")}</nav>`;
const mini = `<div class="amb-mini">${thumb(ic("upload", "amb-icon--sm"), "slate", "amb-thumb--sm")}<span class="amb-mini__text"><span class="amb-mini__title">Sealing 2 statements</span><span class="amb-mini__sub">Meridian Bank, October 2026</span></span><span class="amb-eq" aria-hidden="true"><i></i><i></i><i></i></span>${circle("close", "Stop sealing", "amb-circle--plain")}</div>`;
const railOpts = (on) => [["QR", 13, "lagoon"], ["Transfer", 14, "dusk"], ["JomPAY", 1, "flare"]]
  .map(([l, n, m]) => `<button type="button" class="amb-segment__opt" aria-pressed="${l === on}" data-amb-mood="${m}">${l} <span class="amb-segment__count">${n}</span></button>`).join("");
const homeHero = (id) => `<header class="amb-hero amb-mesh"><span class="amb-chip amb-chip--glass"><span class="amb-chip__dot"></span>Savings and deposits</span><h3 class="amb-hero__title">MYR 142,850.00</h3><p class="amb-hero__sub">Across six accounts</p><p class="amb-hero__time">Updated 4 h ago</p>
<div class="amb-cluster">${circle("eye", "Hide the figures", "amb-circle--lg")}<button type="button" class="amb-pill">${ic("upload", "amb-icon--sm")}Add statement</button>${circle("plus", "Add an account", "amb-circle--lg")}</div></header>
<p class="amb-blurb">Six accounts across three banks and a wallet. Statements are read on this device and sealed before they are stored.</p><button type="button" class="amb-more" aria-expanded="false" aria-controls="${id}" data-amb-less="Less">More</button>
<div class="amb-drawer" id="${id}" hidden><div class="amb-stat"><span class="amb-stat__label">Statements stored</span><span class="amb-stat__value">41</span></div><div class="amb-stat"><span class="amb-stat__label">Last sealed</span><span class="amb-stat__value">12 Nov 2026</span></div><div class="amb-stat"><span class="amb-stat__label">Sign-in lasts</span><span class="amb-stat__value">24 hours</span></div><div class="amb-stat"><span class="amb-stat__label">In the cloud</span><span class="amb-stat__value">Ciphertext only</span></div></div>`;
const homeBar = `<div class="amb-appbar">${circle("search", "Search")}<div class="amb-appbar__group">${circle("share", "Export")}${circle("lock", "Lock the vault")}</div></div>`;

/* 0.7.52, an app's screen on its mood's wash (amb-screen--wash), drawn for the shoot to measure on a page of their own
   (specimen/wash.html: a foot inside the catalogue's own docked screen would set that screen's scroll padding), not kept
   as a screen of the artifact. A working shell at 1180: its compact hero a bar with no flood from 960px, the panes masked over their top
   24px with no fade laid over them, a long ledger on its own card and the order's foot. A phone whose record ends the
   screen over the dock: its foot lays no ground and its capsule glass runs on under the dock */
const washPane = (t) => `<div class="amb-pane"><p>${t}</p></div>`;
const washFrames = `<div class="spec-wide"><figure class="spec-frame spec-frame--wide spec-frame--wash"><div class="amb-shell amb-shell--rail amb-shell--work" data-mood="lagoon">
<main class="amb-screen amb-screen--docked amb-screen--wash">
<header class="amb-hero amb-hero--compact amb-mesh"><h3 class="amb-hero__title">Orders on the wash</h3><p class="amb-hero__sub">Two wait on you.</p></header>
<div class="amb-split amb-split--panes">
<div class="amb-stack"><h4 class="amb-section">To do</h4>${["Ten bags of rice, to collect.", "Four tins of oil, to deliver.", "Six bags of sugar, to count.", "Two sacks of flour, to collect.", "Eight packs of salt, to deliver.", "Three bags of lentils, to count."].map(washPane).join("")}</div>
<div class="amb-stack"><h4 class="amb-section">Entries on the book</h4>${longTable("wash-ledger", "Entries on the book, in whole units")}
<div class="amb-foot"><button type="button" class="amb-pill amb-pill--block" data-spec-toast="Nothing was saved: this is a specimen">Save the order</button></div></div>
</div>
</main>
<div class="amb-dock">${workTabs.replace('aria-label="Places"', 'aria-label="Places on the wash"')}</div>
</div><figcaption>An app's working shell on its mood's wash, from 960px</figcaption></figure></div>
<div class="spec-wide"><figure class="spec-frame spec-frame--wide spec-frame--wash"><div class="amb-shell amb-shell--rail amb-shell--work" data-mood="lagoon">
<main class="amb-screen amb-screen--docked">
<header class="amb-hero amb-hero--compact amb-mesh"><h3 class="amb-hero__title">Nothing open</h3></header>
<div class="amb-split amb-split--panes amb-split--alone">
<div class="amb-stack"><ul class="amb-list amb-list--card"><li class="amb-row"><a class="amb-row__main" href="#top"><span class="amb-thumb" aria-hidden="true">HM</span><span class="amb-row__text"><span class="amb-row__title">Harbour Mart</span><span class="amb-row__sub">Collect 1 unit, 1 h</span></span></a><span class="amb-row__trail"><span class="amb-row__amount">100</span><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm">Agree</button></span></li><li class="amb-row"><a class="amb-row__main" href="#top"><span class="amb-thumb" aria-hidden="true">JF</span><span class="amb-row__text"><span class="amb-row__title">Juniper Finance</span><span class="amb-row__sub">Deliver 2.5 units, 10 h</span></span></a><span class="amb-row__trail"><span class="amb-row__amount">250</span><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm">Received</button></span></li></ul>
<h4 class="amb-section">Stays</h4>${longList}</div>
<div class="amb-stack"><p class="amb-empty">No order open.</p></div>
</div>
</main>
<div class="amb-dock">${workTabs.replace('aria-label="Places"', 'aria-label="Places with nothing open"')}</div>
</div><figcaption>Panes with nothing open: the list has the width</figcaption></figure></div>
<div class="spec-frames spec-pad"><figure class="spec-frame spec-frame--wash"><div class="amb-shell" data-mood="flare">
<div class="amb-appbar">${circle("back", "Orders")}<span></span></div>
<main class="amb-screen amb-screen--docked amb-screen--wash">
<header class="amb-hero amb-hero--compact amb-mesh"><h3 class="amb-hero__title">Order 0418</h3><p class="amb-hero__sub">Harbour Mart, to collect on Friday</p></header>
<div class="amb-stack"><h4 class="amb-section">What it holds</h4>${["Ten bags of rice, 25 units each.", "Four tins of palm oil, 5 units each.", "Six bags of sugar, 10 units each.", "Two sacks of plain flour, 10 units each.", "Eight packs of table salt.", "Three bags of dried lentils.", "One crate of tinned tomatoes."].map(washPane).join("")}
<div class="amb-foot"><button type="button" class="amb-pill amb-pill--block" data-spec-toast="Nothing was saved: this is a specimen">Save the order</button></div></div>
</main>
<div class="amb-dock">${workTabs.replace('aria-label="Places"', 'aria-label="Places of the order"')}</div>
</div><figcaption>A phone's record on its mood's wash, its foot over the dock</figcaption></figure></div>`;

const screens = `<section id="screens" class="spec-anchor">
<h2 class="amb-section">Screens <span class="amb-section__note">each a shell 390px wide</span></h2>
<div class="spec-block"><p class="spec-note">Every frame is a real shell, so it scrolls and its parts work. Frames marked dark are held dark; the rest follow the button at the top right. All names and figures are invented.</p></div>
<div class="spec-frames spec-pad">
${frame("Money QR: the accounts, on the QR rail", 'data-mood="lagoon"', `<div class="amb-appbar"><span></span>${circle("key", "Sign in")}</div>
<main class="amb-screen"><header class="amb-hero amb-mesh"><span class="amb-chip amb-chip--glass">14 accounts</span><h3 class="amb-hero__title">Accounts</h3><p class="amb-hero__sub">Choose one to show how to pay it</p></header>
<div class="amb-stack"><div class="amb-segment" role="group" aria-label="Payment method">${railOpts("QR")}</div></div>
<ul class="amb-list spec-pad">${ACCOUNTS.map((a) => `<li><button type="button" class="amb-row">${thumb(a.t, a.mood)}${text(a.name, a.tag)}</button></li>`).join("")}
<li><button type="button" class="amb-row is-off">${thumb("JF")}${text("Juniper Finance", "Under maintenance")}</button></li></ul></main>`)}
${frame("Money QR: a code, opened from a payer's link (dark)", 'data-theme="dark" data-mood="lagoon"', `<div class="amb-appbar">${circle("back", "Accounts")}<span></span></div>
<main class="amb-screen"><header class="amb-hero amb-hero--compact amb-mesh"><h3 class="amb-hero__title">Meridian Bank</h3><p class="amb-hero__sub">DuitNow QR</p></header>
<div class="amb-stack">${code("Press and hold the code to save it")}
<div class="amb-plate">${plateRow("Amount", "MYR 250.00", true, { raw: "250.00" })}${plateRow("Reference", "INV-2041")}</div>
<div class="spec-row"><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm">Return to order page</button><button type="button" class="amb-pill amb-pill--sm">Paid? Go back</button></div></div></main>`)}
${frame("Money QR: the same account on the Transfer rail", 'data-mood="dusk"', `<div class="amb-appbar">${circle("back", "Accounts")}<span></span></div>
<main class="amb-screen"><header class="amb-hero amb-hero--compact amb-mesh"><h3 class="amb-hero__title">Meridian Bank</h3><p class="amb-hero__sub">DuitNow Transfer</p></header>
<div class="amb-stack"><div class="amb-segment" role="group" aria-label="Payment method">${railOpts("Transfer")}</div>
<div class="amb-plate">${plateRow("Bank", "Meridian Bank Berhad", false, { words: true })}${plateRow("Account number", "5123 0098 4471", true, { raw: "512300984471" })}${plateRow("Account holder", "Sample Trading Sdn Bhd", true, { words: true })}</div>
<div class="amb-notice">${ic("info")}<span><span class="amb-notice__title">Tap a value to copy it</span>Paste it into your bank's own app.</span></div></div></main>`)}
${frame("Vault: locked (dark)", 'data-theme="dark" data-mood="slate"', `<main class="amb-screen"><header class="amb-hero amb-mesh"><span class="amb-glyph">${ic("lock")}</span><h3 class="amb-hero__title">Vault locked</h3><p class="amb-hero__sub">Your passphrase never leaves this device</p></header>
<form class="amb-form" novalidate><div class="amb-field"><label class="amb-field__label" for="lock-pass">Passphrase</label>${secret("lock-pass", 'autocomplete="current-password"')}</div>
<button type="submit" class="amb-pill amb-pill--accent amb-pill--block">Unlock</button><p class="amb-or">or</p>
<button type="button" class="amb-pill amb-pill--quiet amb-pill--block" data-spec-toast="A passkey would be asked for here">${ic("key", "amb-icon--sm")}Use a passkey</button>
<p class="amb-field__hint">Signed in for 24 hours. The vault locks itself when this tab closes.</p></form></main>`)}
${frame("Vault: home, with the dock", 'data-mood="lagoon"', `${homeBar}<main class="amb-screen amb-screen--docked">${homeHero("home-drawer")}
<ul class="amb-list amb-list--ruled">${ACCOUNTS.map(accountRow).join("")}</ul></main>
<div class="amb-dock">${mini}${tabbar("Accounts")}</div>`)}
${frame("Vault: a card (dark)", 'data-theme="dark" data-mood="flare"', `<div class="amb-appbar">${circle("back", "Cards")}${circle("more", "More")}</div>
<main class="amb-screen"><header class="amb-hero amb-hero--compact amb-mesh"><span class="amb-chip amb-chip--glass">Cards and spending</span><h3 class="amb-hero__title">Atlas Platinum</h3><p class="amb-hero__sub">Statement closes in 9 days</p></header>
<div class="amb-stack">${card("screen-card")}${secrets("screen-card")}</div></main>`)}
${frame("Vault: loans", 'data-mood="dusk"', `<div class="amb-appbar">${circle("back", "Accounts")}<span></span></div>
<main class="amb-screen"><header class="amb-hero amb-mesh"><span class="amb-chip amb-chip--glass">Loans and commitments</span><h3 class="amb-hero__title">MYR 207,340.00</h3><p class="amb-hero__sub">Owed across three loans</p><p class="amb-hero__time">Next instalment on 05 Dec 2026</p></header>
<ul class="amb-list amb-list--ruled">${loanRow("HF", "Home financing", "Instalment 4 of 61", 4, 61, "MYR 139,650.00")}${loanRow("CF", "Car financing", "Instalment 31 of 84", 31, 84, "MYR 58,920.00")}${loanRow("PF", "Personal financing", "Instalment 22 of 36", 22, 36, "MYR 8,770.00")}</ul></main>`)}
${frame("Vault: statements", 'data-mood="slate"', `<div class="amb-appbar">${circle("back", "Accounts")}<span></span></div>
<main class="amb-screen"><header class="amb-hero amb-hero--compact amb-mesh"><h3 class="amb-hero__title">Statements</h3><p class="amb-hero__sub">41 stored, all sealed</p></header>
<div class="amb-stack">${drop("screen-drop")}</div>${files}</main>`)}
${frame("Vault: analysis (dark)", 'data-theme="dark" data-mood="lagoon"', `<div class="amb-appbar">${circle("back", "Accounts")}${circle("share", "Export")}</div>
<main class="amb-screen"><header class="amb-hero amb-hero--compact amb-mesh"><h3 class="amb-hero__title">October 2026</h3><p class="amb-hero__sub">Read from 6 statements</p></header>
${tiles}<h3 class="amb-section">Where it went</h3>
<ul class="amb-list amb-list--ruled">${[["HB", "Home and bills", 38, "dusk"], ["FD", "Food", 24, "flare"], ["TR", "Travel", 17, "lagoon"], ["OT", "Everything else", 21, "slate"]].map(([t, n, v, m]) =>
  meterRow(thumb(t, m), n, "", v + "%", 100, v, `${v} per cent of what went out`)).join("")}</ul></main>`)}
${frame("The payer's link: public, no sign-in", 'data-mood="lagoon"', `<main class="amb-screen"><header class="amb-hero amb-hero--compact amb-mesh">${thumb("ST", "", "amb-thumb--round")}<h3 class="amb-hero__title">MYR 250.00</h3><p class="amb-hero__sub">to Sample Trading</p><p class="amb-hero__time">Reference INV-2041</p></header>
<div class="amb-stack amb-wrap amb-wrap--narrow">${code("Scan with any bank or wallet app")}
<div class="amb-plate">${plateRow("Amount", "MYR 250.00", true, { raw: "250.00" })}${plateRow("Reference", "INV-2041")}</div>
<button type="button" class="amb-pill amb-pill--block" data-spec-toast="Thank you. You can close this page.">I have paid</button>
<p class="amb-field__hint">This page can only show how to pay. It cannot take or move money.</p></div></main>`)}
${frame("Admin: order and suspend (dark)", 'data-theme="dark" data-mood="slate"', `<div class="amb-appbar">${circle("back", "Accounts")}<span class="amb-chip amb-chip--glass">Signed in</span></div>
<main class="amb-screen amb-screen--docked"><header class="amb-hero amb-hero--compact amb-mesh"><h3 class="amb-hero__title">Manage</h3><p class="amb-hero__sub">Drag to order. Switch off to suspend.</p></header>
<ul class="amb-list amb-list--ruled amb-list--full">${[...ACCOUNTS, { t: "JF", name: "Juniper Finance", off: true, mood: "slate" }].map((a) =>
  `<li class="amb-row"><button type="button" class="amb-handle" aria-label="Move ${a.name}: up and down arrow keys">${ic("grip")}</button>${thumb(a.t, a.mood, "amb-thumb--sm")}${text(a.name, a.off ? "Suspended" : "")}<input type="checkbox" role="switch" class="amb-switch"${a.off ? "" : " checked"} aria-label="Show ${a.name}"></li>`).join("")}</ul></main>
<div class="amb-dock"><div class="amb-savebar"><span class="amb-savebar__text">2 changes not saved</span><button type="button" class="amb-pill amb-pill--accent amb-pill--sm" data-spec-toast="Saved">Save</button></div></div>`)}
</div>
<div class="spec-wide">
${frame("Vault: home on a wide screen. This frame is as wide as the page gives it: from 960px its dock stands up as a rail and the list sits beside what it opens.", 'data-mood="lagoon"', `${homeBar}<main class="amb-screen amb-screen--docked">${homeHero("wide-drawer")}
<div class="amb-split spec-pad"><ul class="amb-list amb-list--ruled">${ACCOUNTS.map(accountRow).join("")}</ul><div class="amb-stack">${card("wide-card")}${secrets("wide-card")}</div></div></main>
<div class="amb-dock">${mini}${tabbar("Accounts")}</div>`, "spec-frame--wide")}
</div>
<div class="spec-block spec-pad">
<h3 class="spec-h3">Documents, a dashboard, a deck, a paper, a work screen, a stay brief and a page that is walked through</h3>
<p class="spec-note">A document is one shell with no frame: it fills the window, its headline states the finding, and from 960px its contents stand beside it. A dashboard is the same shell with a grid of panes under the headline: one column on a phone, twelfths from 960px. A deck is the same shell holding slides, and a paper the same shell holding a sheet for print. A stay brief is a document whose sections hold a place: a path of stops, a Wi-Fi card, and a map read against its key. A page that is walked through is one long screen in parts, each with its own light, for something a person chooses from. Each opens as a page of its own.</p>
<ul class="amb-list amb-list--ruled">${DOCS.map((d) => `<li><a class="amb-row" href="./${d.file}.html">${thumb(ic(d.file === "dashboard" ? "chart" : d.file === "deck" ? "grid" : d.file === "work" ? "check" : d.file === "stay" ? "home" : d.file === "day" ? "bed" : d.file === "system" ? "laptop" : "doc"), /data-mood="([a-z]+)"/.exec(d.attrs)[1])}${text(d.title, d.says)}<span class="amb-row__trail">${ic("next")}</span></a></li>`).join("")}</ul>
</div>
</section>`;

/* ---- Map ---- */
const CHIP = { kept: "amb-chip--pos", merged: "", dropped: "amb-chip--neg" };
const map = `<section id="map" class="spec-anchor">
<h2 class="amb-section">Component map <span class="amb-section__note">${tally("kept")} kept, ${tally("merged")} merged, ${tally("dropped")} dropped</span></h2>
<div class="spec-block">
<p class="spec-note">The reference lists 100 components. Each is kept as a part of its own, merged into a part that already does its job, or dropped, with the reason.</p>
<div class="amb-segment" id="mapfilter" role="group" aria-label="Show">
<button type="button" class="amb-segment__opt" aria-pressed="true" value="">All <span class="amb-segment__count">100</span></button>
${["kept", "merged", "dropped"].map((d) => `<button type="button" class="amb-segment__opt" aria-pressed="false" value="${d}">${d[0].toUpperCase() + d.slice(1)} <span class="amb-segment__count">${tally(d)}</span></button>`).join("")}
</div>
<table class="amb-table amb-table--stack"><thead><tr><th>No.</th><th>In the reference</th><th>Decision</th><th>Now</th><th>Why</th></tr></thead><tbody id="maprows">
${MAP.map((x) => `<tr data-decision="${x.decision}"><td data-label="No.">${x.id}</td><td data-label="In the reference">${esc(x.name)}</td><td data-label="Decision"><span class="amb-chip ${CHIP[x.decision]}">${x.decision}</span></td><td data-label="Now">${esc(x.now) || "Nothing"}</td><td data-label="Why">${esc(x.why)}</td></tr>`).join("\n")}
</tbody></table>
</div>
</section>`;

/* ---- Contract and audit ---- */
const contract = `<section id="contract" class="spec-anchor">
<h2 class="amb-section">Pull contract <span class="amb-section__note">how an app takes its design from here</span></h2>
<div class="spec-block">
<p class="spec-note">No app can load anything at run time, so each carries a copy, and each build refuses to ship while its copy differs from this repository. The full contract is docs/CONTRACT.md.</p>
<table class="amb-table amb-table--stack"><thead><tr><th>File</th><th>What it is</th><th>How an app carries it</th></tr></thead><tbody>
<tr><td data-label="File">src/tokens.css</td><td data-label="What it is">Every token. Generated from the palette.</td><td data-label="How an app carries it">Whole, between the DESIGN markers in its stylesheet</td></tr>
<tr><td data-label="File">src/ambient.css</td><td data-label="What it is">The parts on this page, as plain classes</td><td data-label="How an app carries it">As a file beside its stylesheet</td></tr>
<tr><td data-label="File">src/ambient.js</td><td data-label="What it is">Their behaviour. No dependency.</td><td data-label="How an app carries it">As a file, loaded from its own origin</td></tr>
<tr><td data-label="File">src/icons.svg</td><td data-label="What it is">Every glyph, one sprite</td><td data-label="How an app carries it">Set into the page by its build</td></tr>
<tr><td data-label="File">src/hour.js</td><td data-label="What it is">The mood follows the hour. No dependency.</td><td data-label="How an app carries it">Where its mood follows the hour: as a file, loaded in the head</td></tr>
</tbody></table>
<p class="spec-note">In an app, after copying consumer/designsync.mjs to its tools folder (Salt Command's copy is tools/ambientsync.mjs):</p>
<pre class="amb-code">node tools/designsync.mjs --pull
node tools/designsync.mjs --check</pre>
<p class="spec-note">Here, to carry a change to every app that stands on Ambient:</p>
<pre class="amb-code">npm run propagate -- --qr-command &lt;worktree&gt; --money-vault &lt;worktree&gt; --salt-command &lt;worktree&gt;</pre>
<h3 class="spec-h3">This page, measured as it stands</h3>
<p class="spec-note">The page audits itself in the browser at the width it is shown, under the same Content-Security-Policy Money QR's Worker sets.</p>
<pre class="amb-code" id="audit" role="status">Measuring</pre>
</div>
</section>`;

/* ---- the two sheets and the toast ---- */
const sheets = `<dialog class="amb-sheet" id="sheet-actions" aria-labelledby="sheet-actions-title">
<div class="amb-sheet__head">${thumb("MB", "lagoon")}<h2 class="amb-sheet__title" id="sheet-actions-title">Meridian Bank<br><span class="amb-field__hint">Current account, 4471</span></h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body">
<div><button type="button" class="amb-action" data-amb-copy="512300984471" data-amb-label="Account number"><span class="amb-action__icon">${ic("copy", "amb-icon--sm")}</span>Copy account number<span class="amb-action__hint">4471</span></button>
<button type="button" class="amb-action" data-spec-toast="The statement would open here"><span class="amb-action__icon">${ic("doc", "amb-icon--sm")}</span>Open the October statement<span class="amb-action__hint">Sealed</span></button>
<button type="button" class="amb-action amb-action--danger" data-spec-toast="Nothing was suspended: this is a specimen"><span class="amb-action__icon">${ic("lock", "amb-icon--sm")}</span>Suspend this account</button></div>
<button type="button" class="amb-pill amb-pill--block" data-amb-close>Done</button>
</div>
</dialog>
<dialog class="amb-sheet amb-sheet--full" id="sheet-code" aria-labelledby="sheet-code-title">
<div class="amb-sheet__head"><h2 class="amb-sheet__title" id="sheet-code-title">Meridian Bank</h2>${circle("close", "Close", "", "data-amb-close")}</div>
<div class="amb-sheet__body">
<div class="amb-segment" role="group" aria-label="Payment method"><button type="button" class="amb-segment__opt" aria-pressed="true">QR</button><button type="button" class="amb-segment__opt" aria-pressed="false">Transfer</button></div>
${code("A specimen pattern. It pays nobody.")}
<div class="amb-plate">${plateRow("Amount", "MYR 250.00", true, { raw: "250.00" })}${plateRow("Reference", "INV-2041")}</div>
</div>
<div class="amb-sheet__foot"><button type="button" class="amb-pill amb-pill--block" data-amb-close>Done</button></div>
</dialog>
${otpSheet}
${formSheet}
${agSheets}
${staySheets}
${keptSheet}
${photoSheet}
${albumSheet}
<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>`;

const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="light dark">
<title>Ambient specimen</title>
<link rel="icon" href="../icons/ambient-tab.svg" type="image/svg+xml">
<link rel="stylesheet" href="../src/tokens.css">
<link rel="stylesheet" href="../src/ambient.css">
<link rel="stylesheet" href="./specimen.css">
</head>
<body class="amb">
<!-- GENERATED by scripts/build-specimen.mjs. Change that and run npm run build; never this file. -->
${SPRITE}
<div class="amb-shell amb-shell--rail" id="page" data-mood="lagoon">
<div class="amb-appbar"><span></span><button type="button" class="amb-circle" id="theme" aria-label="Switch between light and dark">${ic("moon")}</button></div>
<main class="amb-screen amb-screen--docked spec-page" id="top" data-amb-version="v${VERSION}">
<header class="amb-hero amb-mesh">
<span class="amb-chip amb-chip--glass"><span class="amb-chip__dot"></span>Design system, version ${VERSION}</span>
<h1 class="amb-hero__title">Ambient</h1>
<p class="amb-hero__sub">One look for the apps, and for the pages that are read</p>
<p class="amb-hero__time">On Money QR, the vault and the three Salt apps</p>
<div class="amb-cluster"><a class="amb-circle amb-circle--lg" href="#parts" aria-label="Parts">${ic("grid")}</a><a class="amb-pill" href="#screens">See the screens</a><a class="amb-circle amb-circle--lg" href="#map" aria-label="Component map">${ic("doc")}</a></div>
</header>
<div class="amb-wrap amb-wrap--wide">
<p class="amb-blurb">Ambient takes the playlist screen of a music player and makes it a wallet. A mood floods the top of the screen, a solid ground carries the rows below, and glass floats over both. Every colour is solved from four seeds a mood, and every pair is measured before it ships.</p>
<button type="button" class="amb-more" aria-expanded="false" aria-controls="lead-drawer" data-amb-less="Less">More</button>
<div class="amb-drawer" id="lead-drawer" hidden><div class="amb-stat"><span class="amb-stat__label">Moods</span><span class="amb-stat__value">4, in 2 modes</span></div><div class="amb-stat"><span class="amb-stat__label">Pairs measured</span><span class="amb-stat__value">${pairs}</span></div><div class="amb-stat"><span class="amb-stat__label">Of 100 in the reference</span><span class="amb-stat__value">${tally("kept")} kept, ${tally("merged")} merged</span></div><div class="amb-stat"><span class="amb-stat__label">Fonts shipped</span><span class="amb-stat__value">None</span></div></div>
<div class="amb-stack"><div class="amb-segment" role="group" aria-label="Mood of this page">
${Object.entries(CONTRAST.moods).map(([k, m], i) => `<button type="button" class="amb-segment__opt" aria-pressed="${i === 0}" data-amb-mood="${k}">${m.name}</button>`).join("")}
</div></div>
${moods}
${scale}
${parts}
${screens}
${map}
${contract}
</div>
</main>
<div class="amb-dock"><nav class="amb-tabbar" aria-label="Sections">
<a class="amb-tab" href="#moods" aria-current="page">${ic("swap")}<span>Moods</span></a>
<a class="amb-tab" href="#parts">${ic("grid")}<span>Parts</span></a>
<a class="amb-tab" href="#screens">${ic("home")}<span>Screens</span></a>
<a class="amb-tab" href="#map">${ic("doc")}<span>Map</span></a>
<a class="amb-tab" href="#contract">${ic("check")}<span>Contract</span></a>
</nav></div>
${sheets}
</div>
<script src="./audit.js"></script>
<script src="../src/ambient.js"></script>
<script src="./specimen.js"></script>
</body>
</html>
`;

writeFileSync(resolve(ROOT, "specimen", "index.html"), html, "utf8");
/* each document as a page of its own: one shell, the system linked as files, under the same policy */
/* <html> takes the shell's mood, theme and hour, as build-page.mjs writes it, so a pull past the page's end shows its own ground (0.7.84) */
const groundOf = (d) => { const a = d.whole ? /<div class="amb-shell[^"]*"([^>]*)>/.exec(d.body)[1] : " " + d.attrs; return (a.match(/\sdata-(?:mood|theme|amb-hour)(?:="[^"]*")?/g) || []).join(""); };
for (const d of DOCS) writeFileSync(resolve(ROOT, "specimen", d.file + ".html"), `<!DOCTYPE html>
<html lang="en-GB"${groundOf(d)}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="light dark">
<title>Ambient specimen: ${d.title.toLowerCase()}</title>
<link rel="icon" href="../icons/ambient-tab.svg" type="image/svg+xml">
<link rel="stylesheet" href="../src/tokens.css">
<link rel="stylesheet" href="../src/ambient.css">
<link rel="stylesheet" href="./specimen.css">
</head>
<body class="amb">
<!-- GENERATED by scripts/build-specimen.mjs. Change that and run npm run build; never this file. -->
${SPRITE}
${d.whole ? d.body : `<div class="amb-shell" ${d.attrs}>
<main class="amb-screen">
${d.body}
</main>
</div>`}
<script src="./audit.js"></script>
<script src="../src/ambient.js"></script>
</body>
</html>
`, "utf8");
/* the wash frames' own page (0.7.52), under the same head and policy as a document's */
writeFileSync(resolve(ROOT, "specimen", "wash.html"), `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="light dark">
<title>Ambient specimen: an app on its wash</title>
<link rel="icon" href="../icons/ambient-tab.svg" type="image/svg+xml">
<link rel="stylesheet" href="../src/tokens.css">
<link rel="stylesheet" href="../src/ambient.css">
<link rel="stylesheet" href="./specimen.css">
</head>
<body class="amb">
<!-- GENERATED by scripts/build-specimen.mjs. Change that and run npm run build; never this file. -->
${SPRITE}
<div class="amb-shell" data-mood="slate">
<main class="amb-screen">
<h1 class="spec-h3">An app on its wash</h1>
${washFrames}
</main>
</div>
<script src="./audit.js"></script>
<script src="../src/ambient.js"></script>
</body>
</html>
`, "utf8");
console.log(`  ok    specimen ${VERSION}: ${html.split("\n").length} lines, ${DOCS.length} documents, ${MAP.length} items mapped (${tally("kept")} kept, ${tally("merged")} merged, ${tally("dropped")} dropped)`);

/* for scripts/build-artifact.mjs: the sheets and toast, the sprite, what was measured, and the six kinds' marks */
const KIND_MARKS = { chips: BOOKS.map((_, i) => kindChip(i)).join(""), thumbs: BOOKS.map((_, i) => kindThumb(i)).join("") };
export { sheets as SHEETS, SPRITE, VERSION, CONTRAST, ACCOUNTS, KIND_MARKS };
