#!/usr/bin/env node
/* app-icons.mjs: the icon of every app, home screen and browser tab, drawn from one recipe.
 *
 *   node scripts/app-icons.mjs             write icons/<app>.svg and icons/<app>-tab.svg (npm run build runs it)
 *   node scripts/app-icons.mjs --check     exit 1 if a file in icons/ is not what this draws, or a mark does not read (npm run check)
 *   node scripts/app-icons.mjs --png <app> <folder> <name>=<px> ...      PNG files for an app that carries them
 *                                          a "t" after the size draws the tab's icon: --png vault ../money-vault/src/app icon-192=192 favicon-tab=64t
 *                                          a ":" and an icon's name draws that icon of src/icons.svg in place of the app's mark, for an alert
 *                                          of one kind: --png admin <folder> alert-said=192:reply, and a "!" after it the solid disc of an
 *                                          alert that comes first: alert-order=192:inbox!
 *                                          a "b" after the size draws the mark alone, white on clear, for a phone's status bar: alert-badge=96b
 *                                          --plain after them leaves each row unfiltered, for a reader that knows no filter
 *
 * The recipe is "Glass", the owner's pick of 17 Dec 2026: one bold white mark on a disc of glass over a mood's mesh, the
 * `.amb-mesh` of src/ambient.css in the mood's dark tokens. A tab's icon has no disc, which would be lost at 16px: the mark
 * is larger and heavier, on a tile with round, clear corners. Each group of apps has one mood (his answer of 27 Dec 2026,
 * "One colour per group"), and each app in it a mark of its own.
 *
 * A NEW APP IS A LINE IN APPS, never a drawing of its own in its repository. An app's own tool runs --png against this
 * checkout, so there is one recipe and no copy. The colours are read from docs/contrast.json, which src/palette.mjs builds.
 * Every mark is measured against the ground it stands on, point by point: 3:1 for a glyph (CLAUDE.md, rule 3). A mark stands
 * inside the central circle of 40 per cent of the side, the zone Android keeps under any mask, so one tile serves as both
 * "any" and "maskable".
 *
 * --png needs Playwright (a global install, found through NODE_PATH), as shoot.mjs does; the build and the check do not. */
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import { over, parse, ratio } from "./colour.mjs";
import { TARGET } from "../src/palette.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), DIR = resolve(ROOT, "icons");
const S = 512, C = 256, DISC = 178, TAB = 212;

/* the marks, on a grid of 512 in the system's stroke manner: round caps and joins. w is the stroke, 40 at home and 60 in a tab */
const line = (d, w) => `<path d="${d}" fill="none" stroke-width="${w}"/>`;
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" stroke="none"/>`;
const MARKS = {
  /* a crate in the round: goods */
  crate: (w) => line("M256 128 L367 192 L367 320 L256 384 L145 320 L145 192 Z M256 256 L256 384 M256 256 L367 192 M256 256 L145 192", w),
  /* a keyhole */
  keyhole: (w) => `<circle cx="256" cy="256" r="122" fill="none" stroke-width="${w}"/><circle cx="256" cy="232" r="34" stroke="none"/><path d="M240 250 L226 320 Q256 330 286 320 L272 250 Z" stroke="none"/>`,
  /* a coin */
  coin: (w) => `<circle cx="256" cy="256" r="112" fill="none" stroke-width="${w}"/>` + dot(256, 256, 36),
  /* the eye of a QR code */
  eye: (w) => `<rect x="150" y="150" width="212" height="212" rx="44" fill="none" stroke-width="${w}"/><rect x="214" y="214" width="84" height="84" rx="18" stroke="none"/>`,
  /* a padlock */
  padlock: (w) => `<rect x="152" y="236" width="208" height="138" rx="34" fill="none" stroke-width="${w}"/>` + line("M196 236 V200 A60 60 0 0 1 316 200 V236", w) + dot(256, 305, w > 50 ? 20 : 24),
  /* a cloud with a letter's fold */
  cloud: (w) => line("M188 352 A62 62 0 0 1 176 229 A80 80 0 0 1 330 213 A70 70 0 0 1 322 352 Z", w) + line("M204 268 L248 302 L292 268", w * 0.8),
  /* an envelope */
  envelope: (w) => `<rect x="138" y="172" width="236" height="172" rx="36" fill="none" stroke-width="${w}"/>` + line("M186 226 L256 280 L326 226", w * 0.9),
  /* a bed */
  bed: (w) => line("M136 168 V344 M136 302 H376 V344 M376 302 V278 A50 50 0 0 0 326 228 H246 V302", w) + dot(192, 242, w > 50 ? 24 : 26),
  /* a ring and a point: a part and its light */
  orbit: (w) => `<circle cx="234" cy="277" r="82" fill="none" stroke-width="${w}"/>` + dot(338, 179, 46),
};

/* every app: its name as a person reads it, its group, the group's mood and its mark */
export const APPS = {
  desk: { name: "Salt Desk", group: "Salt", mood: "flare", mark: "crate" },
  admin: { name: "Salt Admin", group: "Salt", mood: "flare", mark: "keyhole" },
  counter: { name: "Salt Counter", group: "Salt", mood: "flare", mark: "coin" },
  qr: { name: "Money QR", group: "Money", mood: "lagoon", mark: "eye" },
  vault: { name: "Money Vault", group: "Money", mood: "lagoon", mark: "padlock" },
  icloud: { name: "iCloud Mail", group: "Mail and stays", mood: "dusk", mark: "cloud" },
  yahoo: { name: "Yahoo Mail", group: "Mail and stays", mood: "dusk", mark: "envelope" },
  stay: { name: "Stay Ledger", group: "Mail and stays", mood: "dusk", mark: "bed" },
  ambient: { name: "Ambient", group: "Ambient", mood: "slate", mark: "orbit" },
};

const MOODS = JSON.parse(readFileSync(resolve(ROOT, "docs", "contrast.json"), "utf8")).moods;
const ground = (mood) => ["base", "mesh-1", "mesh-2", "mesh-3"].map((k) => MOODS[mood].dark.tokens[k]);
/* .amb-mesh in dark: [the ground's colour, centre x, centre y, radius x, radius y, solid to, clear from], as shares of the side, in the order laid */
const RADIALS = [["a", 1, 0, 0.58, 0.98, 0.86, 0.16, 0.8], ["c", 3, 0.64, 0.48, 0.5, 0.5, 0, 0.74], ["b", 2, 1, 0, 0.74, 0.8, 0.14, 0.78]];
const GLASS = 0.16, WHITE = [255, 255, 255];

/** An app's icon as SVG: the home screen's, or with tab the browser tab's. */
export function iconSvg(app, tab = false) {
  const { mood, mark } = APPS[app], col = ground(mood), id = app + (tab ? "-t" : "-h");
  const grad = ([n, k, cx, cy, rx, ry, a, z]) => `<radialGradient id="${id}${n}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${cx * S} ${cy * S}) scale(${rx * S} ${ry * S})"><stop offset="${a}" stop-color="${col[k]}"/><stop offset="${z}" stop-color="${col[k]}" stop-opacity="0"/></radialGradient>`;
  const tile = (fill) => `<rect width="${S}" height="${S}" fill="${fill}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}"><defs>` + RADIALS.map(grad).join("")
    + (tab ? "" : `<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>`)
    + (tab ? `<clipPath id="${id}k"><rect width="${S}" height="${S}" rx="${Math.round(S * 0.22)}"/></clipPath>` : "") + "</defs>"
    + (tab ? `<g clip-path="url(#${id}k)">` : "") + tile(col[0]) + RADIALS.map(([n]) => tile(`url(#${id}${n})`)).join("") + (tab ? "</g>" : "")
    + (tab ? "" : `<circle cx="${C}" cy="${C}" r="${DISC}" fill="#fff" fill-opacity="${GLASS}" stroke="url(#${id}r)" stroke-width="5"/>`)
    + `<g transform="translate(${C} ${C}) scale(${tab ? 1.15 : 0.9}) translate(${-C} ${-C})" fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${MARKS[mark](tab ? 60 : 40)}</g></svg>\n`;
}

/* an icon of the system's own set, by its name without "amb-": what stands inside its symbol */
const SPRITE = readFileSync(resolve(ROOT, "src", "icons.svg"), "utf8");
export function glyph(name) {
  const m = new RegExp(`<symbol id="amb-${name}" viewBox="0 0 24 24">(.*?)</symbol>`, "s").exec(SPRITE);
  return m ? m[1] : null;
}
/** An alert's icon as SVG: the app's own tile with an icon of the system in place of its mark, so one kind is told from another in a
    phone's list. first: an alert that comes first stands on a solid white disc, the icon in the mood's own dark ground. */
export function alertSvg(app, name, first = false) {
  const base = ground(APPS[app].mood)[0], col = first ? base : "#fff";
  const tile = iconSvg(app).replace(/<g transform=[\s\S]*$/, "");
  return (first ? tile.replace(/fill="#fff" fill-opacity="[^"]*"/, 'fill="#fff"') : tile)
    + `<g transform="translate(${C} ${C}) scale(11.5) translate(-12 -12)" fill="none" color="${col}" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${glyph(name)}</g></svg>\n`;
}
/** An app's mark alone, white on nothing: a phone's status bar keeps only the shape. */
export const badgeSvg = (app) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${C - 170} ${C - 170} 340 340"><g fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${MARKS[APPS[app].mark](44)}</g></svg>\n`;

/** The least the white mark reads on its ground: every fourth point of the disc at home, and of the circle
    the marks reach in a tab. */
export function reads(mood) {
  const col = ground(mood).map(parse), low = [Infinity, Infinity];
  for (let y = 2; y < S; y += 4) for (let x = 2; x < S; x += 4) {
    const off = Math.hypot(x - C, y - C);
    if (off > TAB) continue;
    let c = col[0];
    for (const [, k, cx, cy, rx, ry, a, z] of RADIALS) {
      const t = Math.hypot((x / S - cx) / rx, (y / S - cy) / ry);
      c = over([...col[k].slice(0, 3), Math.min(1, Math.max(0, (z - t) / (z - a)))], c);
    }
    if (off <= DISC) low[0] = Math.min(low[0], ratio(WHITE, over([...WHITE, GLASS], c)));
    low[1] = Math.min(low[1], ratio(WHITE, c));
  }
  return low.map((r) => Math.floor(r * 100) / 100);
}

/* a PNG of three channels at home, where nothing is clear, and of four in a tab. Each row takes the filter that leaves the least, which more
   than halves the file; plain filters none, for a reader that knows none (Salt Command's suite) */
const CRC = Int32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = (b) => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (type, data) => { const td = Buffer.concat([Buffer.from(type, "ascii"), data]), n = Buffer.alloc(4), crc = Buffer.alloc(4); n.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(td)); return Buffer.concat([n, td, crc]); };
const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
const FILTERS = [() => 0, (a) => a, (a, b) => b, (a, b) => (a + b) >> 1, paeth];
function png(rgba, size, alpha, plain) {
  const bpp = alpha ? 4 : 3, wide = size * bpp, raw = Buffer.alloc(size * (wide + 1)), head = Buffer.alloc(13);
  const at = (x, y) => (x < 0 || y < 0 ? 0 : rgba[(y * size + Math.floor(x / bpp)) * 4 + (x % bpp)]);
  for (let y = 0; y < size; y++) {
    const rows = FILTERS.slice(0, plain ? 1 : 5).map((f, n) => {
      const row = Buffer.alloc(wide + 1); let sum = 0; row[0] = n;
      for (let x = 0; x < wide; x++) { const v = (at(x, y) - f(at(x - bpp, y), at(x, y - 1), at(x - bpp, y - 1))) & 255; row[x + 1] = v; sum += v < 128 ? v : 256 - v; }
      return [sum, row];
    });
    rows.reduce((a, b) => (b[0] < a[0] ? b : a))[1].copy(raw, y * (wide + 1));
  }
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = alpha ? 6 : 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
async function writePngs(app, folder, wants, plain) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch(), page = await browser.newPage();
  mkdirSync(folder, { recursive: true });
  for (const [, name, px, t, icon, first] of wants) {
    const size = +px, tab = t !== "";   /* a tab's and a badge's corners are clear */
    const got = await page.evaluate(async ([svg, size]) => {
      const img = new Image(); img.src = "data:image/svg+xml;base64," + btoa(svg); await img.decode();
      const cv = document.createElement("canvas"); cv.width = cv.height = size;
      const g = cv.getContext("2d"); g.drawImage(img, 0, 0, size, size);
      return Array.from(g.getImageData(0, 0, size, size).data);
    }, [icon ? alertSvg(app, icon, first === "!") : t === "b" ? badgeSvg(app) : iconSvg(app, tab), size]);
    writeFileSync(resolve(folder, name + ".png"), png(Uint8Array.from(got), size, tab, plain));
    console.log(`  ok    ${name}.png, ${size}px${icon ? ", the icon " + icon + (first ? ", solid" : "") : t === "b" ? ", a badge" : tab ? ", a tab's" : ""}`);
  }
  await browser.close();
}

const args = process.argv.slice(2), die = (m) => { console.log("  FAIL  " + m); process.exit(1); };
/* run as a command, however the path to this file was spelt (a junction, a symlink, another case): spelt otherwise it once did nothing, and passed */
if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  if (args[0] === "--png") {
    const [, app, folder, ...rest] = args, list = rest.filter((w) => w !== "--plain"), wants = list.map((w) => /^([\w-]+)=(\d+)(?:([tb]?)|:([a-z]+)(!?))$/.exec(w)).map((w) => w && [w[0], w[1], w[2], w[3] || "", w[4], w[5]]);
    if (!APPS[app]) die(`no app called ${app || "nothing"}: ${Object.keys(APPS).join(", ")}`);
    if (!folder || !wants.length || wants.includes(null)) die("write the folder, then each file as name=size, with a t after the size for a tab's, a b for a badge, or a colon and an icon for an alert's: icon-192=192 favicon-tab=64t badge=96b alert-order=192:inbox!");
    for (const w of wants) if (w[4] && !glyph(w[4])) die(`no icon called ${w[4]} in src/icons.svg`);
    await writePngs(app, resolve(folder), wants, rest.includes("--plain"));
  } else {
    const want = Object.fromEntries(Object.keys(APPS).flatMap((a) => [[a + ".svg", iconSvg(a)], [a + "-tab.svg", iconSvg(a, true)]])), wrong = [];
    const low = Object.fromEntries([...new Set(Object.values(APPS).map((a) => a.mood))].map((m) => [m, reads(m)]));
    for (const [m, [home, tab]] of Object.entries(low)) if (Math.min(home, tab) < TARGET.floorEdge) wrong.push(`a white mark on ${m} reads ${home}:1 at home and ${tab}:1 in a tab, under ${TARGET.floorEdge}:1`);
    for (const m of Object.keys(low)) { const on = ratio(parse(ground(m)[0]), WHITE); if (on < TARGET.floorEdge) wrong.push(`an alert's icon in ${m}'s ground reads ${on.toFixed(2)}:1 on the solid disc, under ${TARGET.floorEdge}:1`); }
    const marks = Object.values(APPS).map((a) => a.mark), moods = {};
    if (new Set(marks).size !== marks.length) wrong.push("two apps share a mark");
    for (const a of Object.values(APPS)) (moods[a.group] ||= new Set()).add(a.mood);
    for (const [g, m] of Object.entries(moods)) if (m.size > 1) wrong.push(`the group ${g} stands in ${[...m].join(" and ")}: a group has one mood`);
    if (args.includes("--check")) {
      const there = (() => { try { return readdirSync(DIR); } catch { return []; } })(), read = (f) => readFileSync(resolve(DIR, f), "utf8").replace(/\r\n/g, "\n");
      for (const [f, s] of Object.entries(want)) if (!there.includes(f) || read(f) !== s) wrong.push(`icons/${f} is not what scripts/app-icons.mjs draws; run: npm run build`);
      for (const f of there) if (!want[f]) wrong.push(`icons/${f} belongs to no app in scripts/app-icons.mjs`);
    } else if (!wrong.length) { mkdirSync(DIR, { recursive: true }); for (const [f, s] of Object.entries(want)) writeFileSync(resolve(DIR, f), s, "utf8"); }
    if (wrong.length) { for (const w of wrong) console.log("  FAIL  " + w); process.exit(1); }
    console.log(`  ok    ${Object.keys(APPS).length} apps' icons, a white mark on each: ${Object.entries(low).map(([m, [h, t]]) => `${m} ${h}:1 at home, ${t}:1 in a tab`).join("; ")}`);
  }
}
