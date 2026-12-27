#!/usr/bin/env node
/* shoot.mjs: the specimen in a real browser at the three widths, measured and kept.
 *
 *   node scripts/shoot.mjs [port]     the server must be running (npm run serve)
 *   ... --only "thread"               only the looks whose name holds that word; --list names them all
 *   ... --out <dir>                   its shots and audit.json there, never in docs/ (a machine whose faces are not the owner's)
 *   ... --jobs 3                      how many looks run at once
 *
 * Writes docs/shots/<width>-<what>.jpg and docs/audit.json, and exits 1 if any width fails its
 * audit. It is a look for a person and a record for the next version, not part of the check:
 * it needs Playwright (a global install, found through NODE_PATH), which this repo does not
 * depend on. Nothing here reaches a consumer. */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { inflateSync } from "node:zlib";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ARG = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : "");
const OUT = ARG("--out") ? resolve(ARG("--out")) : resolve(ROOT, "docs"), SHOTS = resolve(OUT, "shots");
const LOOK = ARG("--look"), PORT = /^\d+$/.test(process.argv[2] || "") ? process.argv[2] : 4173;
const URL = `http://localhost:${PORT}/specimen/`;
/* 0.7.84: the file is a row of looks, each a block behind look("its name"). With no --look this process only runs the others: every look in
   a process of its own, --jobs of them at once (three on four cores), so the whole takes minutes and one that crashes takes no other with it.
   A child (--look 7) opens the browser, runs that one block and writes what it read for the parent to join in the file's own order. */
if (!LOOK) {
  const NAMES = [...readFileSync(fileURLToPath(import.meta.url), "utf8").matchAll(/^if \(look\("([^"]+)"\)\) /gm)].map((m) => m[1]);
  if (process.argv.includes("--list")) { NAMES.forEach((n, i) => console.log(`  ${String(i).padStart(3)}  ${n}`)); process.exit(0); }
  const only = ARG("--only").toLowerCase(), want = NAMES.map((n, i) => i).filter((i) => !only || NAMES[i].toLowerCase().includes(only));
  if (!want.length) { console.log(`  FAIL  no look's name holds "${only}": --list names them`); process.exit(1); }
  try { await fetch(URL); } catch { console.log(`  FAIL  nothing is served on port ${PORT}: run "node scripts/serve.mjs ${PORT}" first`); process.exit(1); }
  mkdirSync(SHOTS, { recursive: true });
  if (!only) for (const f of readdirSync(SHOTS)) if (f.endsWith(".jpg")) rmSync(resolve(SHOTS, f));
  const WORK = mkdtempSync(resolve(tmpdir(), "amb-shoot-")), jobs = +ARG("--jobs") || Math.max(1, Math.min(6, availableParallelism() - 1)), got = {}, notes = new Set(), t0 = Date.now();
  const run = (i) => new Promise((done) => {
    const f = resolve(WORK, i + ".json"), c = spawn(process.execPath, [fileURLToPath(import.meta.url), String(PORT), "--look", String(i), "--out", OUT, "--part", f], { stdio: ["ignore", "pipe", "pipe"] }), at = Date.now();
    let said = "", err = "";
    c.stdout.on("data", (d) => { said += d; }); c.stderr.on("data", (d) => { err += d; });
    c.on("close", (code) => {
      let r; try { r = JSON.parse(readFileSync(f, "utf8")); } catch { r = { failed: 1, audits: [{ what: NAMES[i], pass: false, bad: ["it crashed: " + err.trim().split("\n").slice(0, 6).join(" ").slice(0, 600)] }], notes: [] }; said += `  FAIL  ${NAMES[i]} crashed (exit ${code}): ${err.trim().slice(0, 900)}\n`; }
      got[i] = r; (r.notes || []).forEach((n) => notes.add(n));
      process.stdout.write(said.trimEnd() + `\n        ${NAMES[i]}, ${Math.round((Date.now() - at) / 1000)} s\n`); done();
    });
  });
  /* the longest first (they stand early in the file), each worker taking the next */
  const queue = want.slice();
  await Promise.all(Array.from({ length: jobs }, async () => { while (queue.length) await run(queue.shift()); }));
  rmSync(WORK, { recursive: true });
  const audits = want.flatMap((i) => got[i].audits), failed = want.reduce((n, i) => n + got[i].failed, 0);
  if (!only) writeFileSync(resolve(OUT, "audit.json"), JSON.stringify({ url: "/specimen/", audits }, null, 2) + "\n");
  for (const n of notes) console.log("  note  " + n);
  const mins = ((Date.now() - t0) / 60000).toFixed(1);
  console.log(failed ? `  FAIL  ${failed} of ${audits.length} looks, ${mins} min` : `  ok    ${audits.length} audits at 390, 1180, 1440px, ${readdirSync(SHOTS).length} shots in ${SHOTS}, ${mins} min`);
  process.exit(failed ? 1 : 0);
}
let looked = -1;
const look = () => String(++looked) === LOOK;
const { chromium: chromiumOwn, webkit: webkitOwn } = createRequire(import.meta.url)("playwright");
/* a channel this machine lacks is stood in for by Playwright's own whole Chromium, and WebKit too where it does not launch, and the run's
   last lines say so: such a look proves nothing about Edge or WebKit beyond what the markup asks */
const notes = [];
const standIn = (o, who) => { notes.push(`${who} is not on this machine: Chromium stood in for it, so nothing here is proved in ${who}`); const { channel, ...rest } = o || {}; return chromiumOwn.launch({ channel: "chromium", ...rest }); };
const chromium = { launch: async (o) => { try { return await chromiumOwn.launch(o); } catch (e) { if (!o || !o.channel || !/not found|Executable/i.test(String(e))) throw e; return standIn(o, o.channel); } } };
const webkit = { launch: async (o) => { try { return await webkitOwn.launch(o); } catch (e) { if (!/Executable/i.test(String(e))) throw e; return standIn(o, "WebKit"); } } };
const SIZES = [[390, 844, 2], [1180, 820, 1], [1440, 900, 1]];
const FRAMES = ["saltqr-list", "saltqr-code", "saltqr-transfer", "vault-lock", "vault-home", "vault-card", "vault-loans", "vault-statements", "vault-analysis", "payer-link", "admin-list", "vault-wide"];

mkdirSync(SHOTS, { recursive: true });
/* A whole browser where the PC has one. Playwright's own headless shell draws no blur behind
   glass, so its shots show the rows sharp through every bar; Edge and Chrome blur as a phone does. */
let browser;
for (const channel of ["msedge", "chrome", "chromium", ""]) {
  try { browser = await chromiumOwn.launch(channel ? { channel } : {}); notes.push("shot with " + (channel || "Playwright's headless shell: glass will not blur in these shots")); break; } catch { /* the next one */ }
}
const audits = [];
let failed = 0;

async function open(width, height, scale, more = {}, at = URL) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: "light", ...more });
  const page = await context.newPage(), said = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") said.push(m.text()); });
  page.on("pageerror", (e) => said.push(String(e)));
  await page.goto(at, { waitUntil: "load" });
  await page.waitForTimeout(500);
  const shot = (what, target = page) => target.screenshot({ path: resolve(SHOTS, `${width}-${what}.jpg`), type: "jpeg", quality: 80 });
  const audit = async (what) => {
    const a = await page.evaluate(() => self.AmbientAudit());
    const bad = !a.pass || said.length > 0;
    if (bad) failed++;
    audits.push({ width, what, pass: a.pass, controls: a.controls, fields: a.fields, texts: a.texts, small: a.small, thin: a.thin, tiny: a.tiny, sideways: a.sideways, refused: a.refused, motion: a.motion, console: said.slice() });
    console.log(`  ${bad ? "FAIL" : "ok  "}  ${width}px ${what}: ${a.controls} controls, ${a.fields} fields, ${a.texts} runs of text, ${a.small.length + a.thin.length + a.tiny.length} under a floor, ${a.sideways.length} sideways, ${a.refused.length} refused, ${said.length} console`);
    for (const line of [...a.small, ...a.thin, ...a.tiny, ...a.sideways, ...a.refused, ...said]) console.log("        " + line);
  };
  return { context, page, shot, audit };
}

if (look("the specimen at three widths")) for (const [width, height, scale] of SIZES) {
  const { context, page, shot, audit } = await open(width, height, scale);
  await audit("light");
  await shot("top");
  for (const id of ["moods", "parts", "map", "contract"]) {
    await page.evaluate((x) => { const t = document.getElementById("top"); t.style.scrollBehavior = "auto"; document.getElementById(x).scrollIntoView(); }, id);
    await page.waitForTimeout(150);
    await shot(id);
  }
  /* each screen whole: a taller window, the frame set under the page's own bar and clear of its dock */
  await page.setViewportSize({ width, height: 1000 });
  const frames = page.locator(".spec-frame");
  for (let i = 0; i < FRAMES.length; i++) {
    /* the phone frames are the same at every width: keep them once, and the wide one at each */
    if (width !== 390 && i !== FRAMES.length - 1) continue;
    await frames.nth(i).evaluate((f) => { document.getElementById("top").scrollTop += f.getBoundingClientRect().top - 64; });
    await page.waitForTimeout(200);
    await shot("screen-" + FRAMES[i], frames.nth(i));
  }
  /* the kinds (0.7): on the rows of a list in the page's own mood, and the six in every mood and mode. A
     window as tall as each, so the whole of it is in the screen that scrolls it and clear of the dock */
  for (const [what, sel] of [["kinds-rows", ".spec-stage:has(.amb-thumb--ring)"], ["kinds", ".spec-kinds"]]) {
    const el = page.locator(sel).first();
    await page.setViewportSize({ width, height: Math.ceil(await el.evaluate((e) => e.getBoundingClientRect().height)) + 160 });
    await el.evaluate((e) => { const t = document.getElementById("top"); t.style.scrollBehavior = "auto"; t.scrollTop += e.getBoundingClientRect().top - 64; });
    await page.waitForTimeout(200);
    await shot(what, el);
  }
  await page.setViewportSize({ width, height });
  /* a sheet, open; then a toast over the page */
  await page.locator('.spec-frame [data-amb-open="sheet-actions"]').first().click();
  await page.waitForTimeout(600);
  await shot("sheet");
  await audit("sheet open");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await page.evaluate(() => self.Ambient.toast("Copied account number"));
  await page.waitForTimeout(500);
  await shot("toast");
  await context.close();

  const dark = await open(width, height, scale, { colorScheme: "dark" });
  await dark.audit("dark");
  await dark.shot("top-dark");
  await dark.context.close();
}

/* the two documents, the dashboard, the deck and the paper, each whole: the window is made as tall as the page, so nothing is left unmeasured */
if (look("the two documents, the dashboard, the deck and the paper, each whole: the")) for (const name of ["report", "plan", "dashboard", "deck", "paper", "work", "stay", "system"]) for (const [width, height, scale] of SIZES) for (const scheme of ["light", "dark"]) {
  const { context, page, shot, audit } = await open(width, height, scale, { colorScheme: scheme }, URL + name + ".html");
  const tall = await page.evaluate(() => document.querySelector(".amb-screen").scrollHeight);
  await page.setViewportSize({ width, height: Math.min(tall, 12000) });
  await page.waitForTimeout(200);
  await audit(name + (["report", "plan"].includes(name) ? " document, " : ", ") + scheme);
  await shot("doc-" + name + (scheme === "dark" ? "-dark" : ""));
  await context.close();
}
/* a deck: from a frame 960px wide every slide is 16:9 and scaled up, never down; on a phone none is
   scaled and each grows to what it holds; the arrow keys go from slide to slide */
if (look("a deck: from a frame 960px wide every slide is 16:9 and scaled up, never")) {
  const got = {};
  for (const [width, height] of [[390, 844], [1180, 820], [1440, 900]]) {
    const { context, page } = await open(width, height, 1, {}, URL + "deck.html");
    got[width] = await page.evaluate(() => [...document.querySelectorAll(".amb-slide")].map((s) => ({ w: s.clientWidth, h: s.clientHeight, zoom: +getComputedStyle(s.firstElementChild).zoom })));
    if (width === 1180) {
      const mid = () => page.evaluate(() => { const all = [...document.querySelectorAll(".amb-slide")]; return all.map((s) => { const r = s.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - innerHeight / 2); }).reduce((at, d, i, a) => (d < a[at] ? i : at), 0); });
      got.keys = [await mid()];
      for (const key of ["ArrowRight", "ArrowRight", "ArrowLeft"]) { await page.keyboard.press(key); await page.waitForTimeout(150); got.keys.push(await mid()); }
    }
    await context.close();
  }
  const wide = [...got[1180], ...got[1440]];
  const ok = got[390].length > 2 && got[390].every((s) => s.zoom === 1 && s.w <= 390) && wide.every((s) => s.zoom > 1 && Math.abs(s.w / s.h - 16 / 9) < 0.01) && got.keys.join() === "0,1,2,1";
  console.log(`  ${ok ? "ok  " : "FAIL"}  deck: ${got[390].length} slides, each 16:9 and scaled up at 1180px and 1440px (by ${wide[0].zoom.toFixed(2)} and ${wide[wide.length - 1].zoom.toFixed(2)}), none scaled on a phone, and the arrow keys go from slide to slide${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "deck", slides: got[390].length, zoom1180: wide[0].zoom, zoom1440: wide[wide.length - 1].zoom, keys: got.keys, pass: ok });
}
/* 0.7.51, every slide on its mood. Read from the page (FLOOD) and as drawn (the screenshot's pixels,
   decoded here by floodPng): every face but the cover's carries its mood. A slide's head has the
   flood computed on its face's ::before (three stops, masked away down its height, in the face's
   first row, not positioned while the head is, so the head is drawn over it, its margins the face's padding turned
   back, within 0.5px as WebKit's zoom rounds them, so it reaches the slide's top and sides), drawn
   at the slide's top edge (some pixel across it 24 or more from the surface) and faded into the
   wash by the head's foot (2px above it and 3px under it, at both edges, within 4 of each other: no
   seam); the face is the wash (three stops computed on it, and drawn: the body's middle at its left
   edge 8 or more from the surface); on the wash a tile, a strip and a verdict are glass (a ground
   that lets the wash through, no shadow) and a strip's own tiles lay none of their own. A break has
   the whole mesh on its face (drawn: its top right 24 or more from its base) and its bar in the
   ink; every kicker is the ink; and the head is drawn over the flood (some pixel of the title within
   10 of the ink: under the flood's layer it is tinted). The print audit reads the same in print. Each red with its
   declaration taken out or put back, one at a time: the flood's content, its mask, its zoomed
   margins, the head's position, the wash, the tiles' glass, the break's mesh (the well put back), the break's ink bar,
   the kicker's ink; in print, the flood's rows 1 and 2 and the held-dark switch. */
const floodPng = (buf) => {
  let p = 8, w = 0, h = 0, ct = 0;
  const idat = [];
  while (p < buf.length) {
    const n = buf.readUInt32BE(p), t = buf.toString("latin1", p + 4, p + 8);
    if (t === "IHDR") { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ct = buf[p + 17]; } else if (t === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + n));
    p += 12 + n;
  }
  const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), out = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      out[y * stride + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
    }
  }
  return { w, h, at: (x, y) => { x = Math.min(w - 1, Math.max(0, Math.round(x))); y = Math.min(h - 1, Math.max(0, Math.round(y))); return [out[y * stride + x * bpp], out[y * stride + x * bpp + 1], out[y * stride + x * bpp + 2]]; } };
};
/* page-side: each slide's face, its flood and its inks, and where its parts stand */
const FLOOD = () => {
  const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  return [...document.querySelectorAll(".amb-slide")].map((s) => {
    const face = s.firstElementChild, q = (c) => face.querySelector(c), before = getComputedStyle(face, "::before"), cs = getComputedStyle(face);
    const brk = s.classList.contains("amb-slide--break"), head = q(".amb-slide__head"), body = q(".amb-slide__body"), kicker = q(".amb-slide__kicker");
    const glass = [...face.querySelectorAll(".amb-slide__body :is(.amb-tile, .amb-tiles--strip, .amb-verdict)")].map((e) => ({ inner: !!e.closest(".amb-tiles--strip > .amb-tile"), ground: getComputedStyle(e).backgroundColor, shadow: getComputedStyle(e).boxShadow }));
    return { cover: s.classList.contains("amb-slide--cover"), brk, mood: s.closest("[data-mood]").getAttribute("data-mood"), image: (brk ? cs : before).backgroundImage,
      content: before.content, mask: before.maskImage || before.webkitMaskImage || "none", wash: body ? cs.backgroundImage : null, glass, row: before.gridRowStart + " / " + before.gridRowEnd, pos: before.position, bleed: [before.marginTop, before.marginLeft, before.marginRight, cs.paddingTop, cs.paddingLeft, cs.paddingRight].map(parseFloat), bar: brk ? before.backgroundColor : null, ink: cs.color,
      kicker: kicker ? getComputedStyle(kicker).color : null, surface: getComputedStyle(s).backgroundColor, base: cs.backgroundColor,
      slide: R(s), head: head ? R(head) : null, body: body ? R(body) : null, title: head && q(".amb-slide__title") ? R(q(".amb-slide__title")) : null };
  });
};
/* every slide on its mood (0.7.51) wanted ("1 / auto" on a screen, "1 / 3" in print) */
const floodCheck = (K, slides, png, row, need) => {
  const rgb = (c) => (/rgba?\(([^)]*)\)/.exec(c) || [0, "0,0,0"])[1].split(/[ ,/]+/).filter(Boolean).slice(0, 3).map(Number), far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  const stops = (img) => (img.match(/radial-gradient/g) || []).length;
  need(K + ": the deck has slides and breaks", slides.some((s) => s.brk) && slides.some((s) => !s.brk && !s.cover));
  slides.forEach((s, i) => {
    const at = `${K} slide ${i + 1} (${s.mood})`;
    if (s.cover) return;
    need(at + ": the kicker is the ink (" + s.kicker + ", ink " + s.ink + ")", !s.kicker || s.kicker === s.ink);
    if (s.brk) {
      const corner = png.at(s.slide.r - 32, s.slide.t + 4), base = rgb(s.base);
      need(at + ": a break's face is on the whole mesh, three stops", stops(s.image) === 3);
      need(at + ": a break's bar is the ink (" + s.bar + ")", s.bar === s.ink);
      need(at + ": the mesh is drawn (its top right " + corner + ", " + far(corner, base) + " from the base " + base + ")", far(corner, base) >= 24);
      return;
    }
    const surface = rgb(s.surface), xs = [...Array(9)].map((_, k) => s.slide.l + 32 + (s.slide.r - s.slide.l - 64) * k / 8);
    const top = Math.max(...xs.map((x) => far(png.at(x, s.slide.t + 3), surface)));
    const seam = [s.slide.l + 3, s.slide.r - 3].map((x) => far(png.at(x, s.head.b - 2), png.at(x, s.head.b + 3))), body = far(png.at(s.slide.l + 3, (s.body.t + s.body.b) / 2), surface);
    const alpha = (c) => { const v = (/rgba?\(([^)]*)\)/.exec(c) || [0, "0,0,0,0"])[1].split(/[ ,/]+/).filter(Boolean).map(Number); return v.length > 3 ? v[3] : 1; };
    need(at + ": the head's flood is computed, three stops masked away down its height, in rows " + s.row + ", not positioned", s.content !== "none" && stops(s.image) === 3 && /linear-gradient/.test(s.mask) && s.row === row && s.pos === "static");
    need(at + ": the face is the wash, three stops computed and drawn (the body's middle at its edge " + body + " from the surface)", stops(s.wash || "") === 3 && body >= 8);
    need(at + ": on the wash a tile, a strip and a verdict are glass with no shadow, and a strip's own tiles lay no ground (" + JSON.stringify(s.glass) + ")", s.glass.every((g) => g.inner ? alpha(g.ground) === 0 : alpha(g.ground) > 0 && alpha(g.ground) < 1 && g.shadow === "none"));
    need(at + ": the flood is bled over the face's padding to the slide's top and sides (margins " + s.bleed.slice(0, 3) + ", padding " + s.bleed.slice(3) + ")", [0, 1, 2].every((k) => Math.abs(s.bleed[k] + s.bleed[k + 3]) <= 0.5));
    need(at + ": the flood is drawn at the slide's top edge (" + top + " from the surface)", top >= 24);
    let near = 255;
    for (let y = s.title.t + (s.title.b - s.title.t) / 4; y <= s.title.b - (s.title.b - s.title.t) / 4; y++) for (let x = s.title.l; x <= Math.min(s.title.r, s.title.l + 400); x++) near = Math.min(near, far(png.at(x, y), rgb(s.ink)));
    need(at + ": the head is drawn over the flood, its title in the ink itself (its nearest pixel " + near + " from the ink)", near <= 10);
    need(at + ": faded into the wash by the head's foot, no seam (2px above it against 3px under it, at each edge: " + seam.join(", ") + ")", seam.every((d) => d <= 4));
  });
};
if (look("every slide on its mood (0.7.51)")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  for (const [kit, width, scheme] of [["edge", 390, "light"], ["edge", 390, "dark"], ["edge", 1180, "light"], ["edge", 1180, "dark"], ["edge", 1440, "light"], ["edge", 1440, "dark"], ["webkit", 390, "light"], ["webkit", 1180, "dark"]]) {
    const K = `${kit} ${width} ${scheme}`;
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width, height: 844 }, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "deck.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(width, 844, 1, { colorScheme: scheme }, URL + "deck.html"));
    const tall = await page.evaluate(() => document.querySelector(".amb-screen").scrollHeight);
    await page.setViewportSize({ width, height: Math.min(tall, 12000) });
    await page.waitForTimeout(200);
    const slides = await page.evaluate(FLOOD);
    floodCheck(K, slides, floodPng(await page.screenshot({ type: "png" })), "1 / auto", need);
    got[K] = slides.map((s) => s.cover ? "cover" : (s.brk ? "break " : "slide ") + s.mood);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  every slide on its mood: each head on its mood's flood (computed, drawn at the slide's top edge and faded into the wash by the head's foot with no seam), each body on the mood's wash with its tiles and verdict on glass, each break on the whole mesh with its bar in the ink, every kicker the ink, at 390, 1180 and 1440 in Edge, light and dark, and 390 light and 1180 dark in WebKit${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "every slide on its mood", slides: got, pass: ok });
}
/* a map: at every width each mark is drawn 24px across and stands where its cx,cy put it on the
   320 by 240 frame, its number is 13px, and the key stands beside the map from the stay brief's
   wide body and under it on a phone. Read in the shooting browser and in WebKit, where the mark's
   scale (a ratio worked out from the map's own width) is the part a browser could read otherwise. */
if (look("a map: at every width each mark is drawn 24px across and stands where its")) {
  const got = {};
  const engines = [["edge", browser]];
  try { engines.push(["webkit", await webkit.launch()]); } catch { console.log("  note  WebKit did not launch: the map is read in the shooting browser alone"); }
  for (const [engine, b] of engines) for (const [width, height] of [[390, 844], [1180, 820], [1440, 900]]) {
    const context = await b.newContext({ viewport: { width, height } }), page = await context.newPage();
    await page.goto(URL + "stay.html", { waitUntil: "load" });
    await page.waitForTimeout(400);
    got[engine + width] = await page.evaluate(() => {
      const map = document.querySelector(".amb-map"), svg = map.querySelector("svg").getBoundingClientRect(), key = document.querySelector(".amb-list--keyed").getBoundingClientRect();
      const marks = [...map.querySelectorAll(".amb-map__mark")].map((g) => {
        const c = g.querySelector("circle"), b = c.getBoundingClientRect(), t = g.querySelector("text");
        return { size: Math.round(b.width * 10) / 10, off: Math.max(Math.abs(((b.x + b.width / 2 - svg.x) / svg.width) * 320 - +c.getAttribute("cx")), Math.abs(((b.y + b.height / 2 - svg.y) / svg.height) * 240 - +c.getAttribute("cy"))), text: t ? Math.round(t.getBoundingClientRect().height) : null };
      });
      return { map: Math.round(svg.width), beside: key.left >= svg.right - 1, marks };
    });
    await context.close();
  }
  for (const [, b] of engines.slice(1)) await b.close();
  const all = Object.values(got).flatMap((g) => g.marks);
  const ok = all.every((m) => Math.abs(m.size - 24) <= 0.6 && m.off <= 1.5) && Object.entries(got).every(([k, g]) => g.beside === !k.endsWith("390"));
  console.log(`  ${ok ? "ok  " : "FAIL"}  map: ${got.edge390.marks.length} marks drawn 24px across at maps ${Object.values(got).map((g) => g.map).join(", ")}px wide in ${engines.map((e) => e[0]).join(" and ")}, each where its cx,cy put it, and the key under the map on a phone and beside it from 1180px${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "map", engines: engines.map((e) => e[0]), ...got, pass: ok });
}
/* panes (0.7): from 960px wide and 640px tall the work screen holds still, its queue and its order scroll
   apart, and the order's one main action is in view at its foot without scrolling, over a fade of the
   ground, with a fade under the hero too; scrolled to its end, the order's last part rests clear above the
   fade. In a shorter window, and on a phone, the screen scrolls as one; on a phone the foot meets the dock
   and its pill stands a dock's inset above it. Read in the shooting browser and in WebKit; the shooting
   browser keeps a shot of each width as it is left, both panes scrolled or the phone half way down. */
if (look("panes (0.7): from 960px wide and 640px tall the work screen holds still")) {
  const got = {};
  const engines = [["edge", browser]];
  try { engines.push(["webkit", await webkit.launch()]); } catch { console.log("  note  WebKit did not launch: the panes are read in the shooting browser alone"); }
  for (const [engine, b] of engines) for (const [width, height] of [[390, 844], [1180, 820], [1440, 900], [1180, 560], [960, 640], [1920, 1080]]) {
    const context = await b.newContext({ viewport: { width, height } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    await page.waitForTimeout(400);
    got[engine + width + (height < 640 ? "short" : "")] = await page.evaluate(async () => {
      const wait = (n) => new Promise((r) => setTimeout(r, n)), box = (el) => el.getBoundingClientRect(), seen = (r) => r.top >= 0 && r.bottom <= innerHeight + 0.5;
      const screen = document.querySelector(".amb-screen"), [queue, record] = document.querySelectorAll(".amb-split--panes > .amb-stack");
      const foot = document.querySelector(".amb-foot"), pill = foot.querySelector(".amb-pill"), hero = document.querySelector(".amb-hero");
      const faded = /gradient/.test(getComputedStyle(foot).backgroundImage), heroFade = /gradient/.test(getComputedStyle(document.querySelector(".amb-split--panes"), "::before").backgroundImage);
      if (innerWidth < 960 || innerHeight < 640) {
        const scrolls = screen.scrollHeight > screen.clientHeight + 1, panes = getComputedStyle(record).overflowY !== "visible";
        record.querySelector(".amb-journal").scrollIntoView({ block: "center" });
        await wait(200);
        const p = box(pill), tab = innerWidth < 960 ? box(document.querySelector(".amb-tabbar")).top : innerHeight;
        /* the fade lets a tap through to what shows in it, the pill takes its own, and on a phone the ground runs
           on under the dock to the screen's foot, taking the taps meant for what it hides */
        const f = box(foot), inFade = document.elementFromPoint(p.left + p.width / 2, f.top + 6), onPill = document.elementFromPoint(p.left + p.width / 2, p.top + p.height / 2);
        const tapsThrough = !!inFade && !foot.contains(inFade), pillTaps = pill.contains(onPill);
        const under = innerWidth < 960 ? document.elementFromPoint(4, innerHeight - 6) : null, after = getComputedStyle(foot, "::after");
        const probe = document.createElement("i"); probe.style.background = "var(--amb-base)"; foot.parentElement.append(probe);
        const base = getComputedStyle(probe).backgroundColor; probe.remove();
        const groundUnder = innerWidth < 960 ? under === foot && after.backgroundColor === base && Math.abs(box(foot).bottom + parseFloat(after.height) - innerHeight) <= 1 : true;
        return { scrolls, panes, heroFade, faded, seen: seen(p), gap: Math.round(tab - p.bottom), footMeets: Math.round(tab - box(foot).bottom), tapsThrough, pillTaps, groundUnder };
      }
      const still = screen.scrollHeight <= screen.clientHeight + 1, apart = queue.scrollHeight > queue.clientHeight + 1 && record.scrollHeight > record.clientHeight + 1;
      const p0 = box(pill), seen0 = seen(p0) && p0.bottom <= box(record).bottom + 0.5, heroAt = box(hero).top, recordAt = box(record.firstElementChild).top;
      queue.scrollTop = 400;
      await wait(150);
      const queueMoved = queue.scrollTop > 0, recordKept = record.scrollTop === 0 && Math.abs(box(record.firstElementChild).top - recordAt) < 0.5, heroKept = Math.abs(box(hero).top - heroAt) < 0.5;
      record.scrollTop = record.scrollHeight;
      await wait(150);
      const lastClear = box(foot.previousElementSibling).bottom <= box(foot).top + 0.5;
      /* a control the keyboard takes to, scrolled out of view above, comes to rest below the fade under the hero */
      const offs = (x) => x.getBoundingClientRect().top - box(record).top + record.scrollTop;
      const ctl = [...record.querySelectorAll("button, input, select, textarea, a[href]")].find((x) => x.getBoundingClientRect().height > 0 && !x.closest(".amb-foot") && offs(x) > 200);
      if (ctl) { record.scrollTop = offs(ctl) + 120; await wait(150); ctl.focus(); await wait(250); }
      const focusClear = !!ctl && box(ctl).top >= box(record).top + 24 - 0.5, padTop = parseFloat(getComputedStyle(record).scrollPaddingTop);
      const p1 = box(pill), tapsThrough = !foot.contains(document.elementFromPoint(p1.left + p1.width / 2, box(foot).top + 6)), pillTaps = pill.contains(document.elementFromPoint(p1.left + p1.width / 2, p1.top + p1.height / 2));
      record.scrollTop = 600;
      await wait(150);
      return { still, apart, faded, heroFade, seen: seen0 && seen(box(pill)), queueMoved, recordKept, heroKept, lastClear, recordMoved: record.scrollTop > 0, queueKept: Math.abs(queue.scrollTop - 400) < 1, pillFromFoot: Math.round(innerHeight - p0.bottom), queue: Math.round(box(queue).width + parseFloat(getComputedStyle(queue).marginLeft)), record: Math.round(box(record).width), focusClear, padTop, tapsThrough, pillTaps };
    });
    if (engine === "edge" && height >= 640) await page.screenshot({ path: resolve(SHOTS, `${width}-work-${width < 960 ? "foot" : "panes"}.jpg`), type: "jpeg", quality: 80 });
    await context.close();
  }
  for (const [, b] of engines.slice(1)) await b.close();
  const ok = Object.entries(got).every(([k, g]) => k.endsWith("390") ? g.scrolls && !g.panes && g.faded && g.seen && g.gap >= 8 && g.gap <= 16 && Math.abs(g.footMeets) <= 1 && g.tapsThrough && g.pillTaps && g.groundUnder
    : k.endsWith("short") ? g.scrolls && !g.panes && !g.heroFade && g.faded && g.seen && g.tapsThrough && g.pillTaps
    : g.still && g.apart && g.faded && g.heroFade && g.seen && g.queueMoved && g.recordKept && g.heroKept && g.lastClear && g.recordMoved && g.queueKept && g.queue <= 340 && g.record > g.queue && g.focusClear && g.padTop >= 24 && g.tapsThrough && g.pillTaps);
  console.log(`  ${ok ? "ok  " : "FAIL"}  panes: at 960 by 640, 1180, 1440 and 1920 by 1080 the work screen holds still, its queue (${got.edge1180.queue}px) and its order scroll apart under a fade, a control the keyboard takes to rests below it, and the order's main action is in view at its foot without scrolling, ${got.edge1180.pillFromFoot}px from the window's foot over a fade of the ground that lets taps through, its last part clear above it at the end; 560px tall, the screen scrolls as one; on a phone the foot meets the dock, its pill stands ${got.edge390.gap}px above it and the ground runs on under the dock to the screen's foot, in ${engines.map((e) => e[0]).join(" and ")}${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "panes", engines: engines.map((e) => e[0]), ...got, pass: ok });
}
/* the page width (0.7.3): the work screen with amb-shell--page, from 1080px to 1920px. The box is the screen's
   width less a side each way, the side the gutter or half of what passes the page's width; the rail stands a
   dock's inset in from the box, the split runs from the rail to the box's right edge, the bar's last circle
   a space in from it, the hero's ground still runs the whole width, and nothing scrolls sideways */
if (look("the page width (0.7.3): the work screen with amb-shell--page, from 1080px")) {
  const got = {};
  for (const [width, height] of [[1080, 820], [1180, 820], [1440, 900], [1920, 1080]]) {
    const context = await browser.newContext({ viewport: { width, height } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    await page.evaluate(() => document.querySelector(".amb-shell").classList.add("amb-shell--page"));
    await page.waitForTimeout(300);
    got[width] = await page.evaluate(() => {
      const W = document.querySelector(".amb-shell").clientWidth, side = Math.max(18, (W - 1376) / 2), r = (s) => document.querySelector(s).getBoundingClientRect();
      const bar = [...document.querySelectorAll(".amb-appbar > *")].pop().getBoundingClientRect(), screen = document.querySelector(".amb-screen");
      const rail = r(".amb-dock").left, split = r(".amb-split"), hero = r(".amb-hero");
      return { W, side, box: Math.round(W - 2 * side), rail: Math.round(rail - side), splitL: Math.round(split.left - side), splitR: Math.round(W - side - split.right), bar: Math.round(W - side - bar.right), heroL: Math.round(hero.left), heroR: Math.round(W - hero.right), wide: screen.scrollWidth - screen.clientWidth };
    });
    if (width === 1180 || width === 1920) await page.screenshot({ path: resolve(SHOTS, `${width}-work-page.jpg`), type: "jpeg", quality: 80 });
    await context.close();
  }
  const ok = Object.values(got).every((g) => g.box === Math.min(g.W - 36, 1376) && g.rail === 12 && g.splitL === 280 && Math.abs(g.splitR) <= 1 && g.bar === Math.max(g.side, 20) - g.side && g.heroL === 0 && g.heroR === 0 && g.wide <= 0);
  console.log(`  ${ok ? "ok  " : "FAIL"}  page: at 1080, 1180, 1440 and 1920 the work screen with amb-shell--page stands in one box (${Object.values(got).map((g) => g.box).join(", ")}px), the rail and the split in it, the bar's ends at its edges, the hero's ground the whole width, nothing scrolling sideways${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "page", ...got, pass: ok });
}
/* places and a save bar (0.7.5), on the work screen. At 1180 the split moved into the one place shown, beside a
   hidden place: the screen holds still, the queue and the record scroll apart, and the record's foot stays at its
   pane's foot. With its foot taken out and a save bar over its tab bar: at 390 the bar stands a peek over the tab
   bar; at 1180 it stands at the screen's foot beside the rail, at the rail's inset, and the panes end above it */
if (look("places and a save bar (0.7.5), on the work screen. At 1180 the split moved")) {
  const got = {};
  {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    await page.evaluate(() => {
      const sc = document.querySelector(".amb-screen"), sp = sc.querySelector(":scope > .amb-split--panes"), hid = document.createElement("div"), pl = document.createElement("div");
      hid.className = "amb-place"; hid.hidden = true; hid.innerHTML = '<div class="amb-stack"><p class="amb-empty">No group orders open.</p></div>'; pl.className = "amb-place";
      sc.insertBefore(hid, sp); sc.insertBefore(pl, sp); pl.appendChild(sp);
    });
    await page.waitForTimeout(300);
    got.places = await page.evaluate(() => {
      const sc = document.querySelector(".amb-screen"), [q, r] = [...document.querySelectorAll(".amb-place > .amb-split--panes > .amb-stack")], foot = r.querySelector(".amb-foot").getBoundingClientRect();
      r.scrollTop = 400;
      return { screen: getComputedStyle(sc).overflowY, still: sc.scrollHeight - sc.clientHeight, panes: [getComputedStyle(q).overflowY, getComputedStyle(r).overflowY], scrolled: [q.scrollTop, r.scrollTop], footGap: Math.round(r.getBoundingClientRect().bottom - foot.bottom) };
    });
    await page.screenshot({ path: resolve(SHOTS, "1180-work-places.jpg"), type: "jpeg", quality: 80 });
    await context.close();
  }
  for (const [width, height] of [[390, 844], [1180, 820]]) {
    const context = await browser.newContext({ viewport: { width, height } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    await page.evaluate(() => {
      document.querySelector(".amb-foot").remove();
      const d = document.createElement("div"); d.className = "amb-savebar"; d.innerHTML = '<span class="amb-savebar__text">2 approvals ticked</span><button type="button" class="amb-pill amb-pill--accent amb-pill--sm">Confirm</button>';
      const dock = document.querySelector(".amb-dock"); dock.insertBefore(d, dock.querySelector(".amb-tabbar"));
    });
    await page.waitForTimeout(300);
    got["save" + width] = await page.evaluate(() => {
      const R = (s) => document.querySelector(s).getBoundingClientRect(), sb = R(".amb-savebar"), tb = R(".amb-tabbar"), dock = R(".amb-dock"), shell = R(".amb-shell"), sc = document.querySelector(".amb-screen"), split = R(".amb-split");
      return { over: Math.round(tb.top - sb.bottom), besideRail: Math.round(sb.left - dock.right), fromFoot: Math.round(shell.bottom - sb.bottom), w: Math.round(sb.width), h: Math.round(sb.height), pad: parseFloat(getComputedStyle(sc).paddingBottom), splitClear: Math.round(sb.top - split.bottom), content: Math.round(sb.left - document.querySelector(".amb-split > .amb-stack > *").getBoundingClientRect().left), dim: (() => { const o = document.querySelector('.amb-segment__opt[aria-disabled="true"]'), ink3 = getComputedStyle(document.querySelector(".amb-shell")).getPropertyValue("--amb-ink-3"), t = document.createElement("i"); t.style.color = ink3; o.appendChild(t); const r = [getComputedStyle(o).color, getComputedStyle(o.querySelector(".amb-segment__count")).color, getComputedStyle(t).color]; t.remove(); return r; })() };
    });
    await page.screenshot({ path: resolve(SHOTS, width + "-work-savebar.jpg"), type: "jpeg", quality: 80 });
    await context.close();
  }
  const P = got.places, s3 = got.save390, s1 = got.save1180;
  const ok = P.screen === "hidden" && P.still <= 0 && P.panes.join() === "auto,auto" && P.scrolled[0] === 0 && P.scrolled[1] > 0 && Math.abs(P.footGap) <= 24
    && s3.over === 6 && s3.pad >= s3.h + 6 + 62 && s1.besideRail === 20 && s1.content === 0 && s1.fromFoot === 24 && s3.dim[0] === s3.dim[2] && s3.dim[1] === s3.dim[2] && s1.w === 520 && s1.splitClear >= 0;
  console.log(`  ${ok ? "ok  " : "FAIL"}  places and a save bar: the panes in the one place shown scroll apart with the foot at the record's foot; the save bar ${s3.over}px over the tab bar at 390, at 1180 ${s1.besideRail}px beside the rail on the content's edge and ${s1.fromFoot}px from the foot, the panes ending above it, a dimmed filter's words and count in the third ink${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "places and save bar", ...got, pass: ok });
}
/* sheets, chips, filters and glyphs (0.7.6): a stacking table in a full sheet stacks, at 390 and at 1180, as the
   sheet answers to its own width; a kind chip on a pressed filter keeps 4.5:1, light and dark; seven filters at 1440
   take their row, uncapped; a choice that leads with glyphs keeps mark, glyph and words apart at 390 and at 320 */
if (look("sheets, chips, filters and glyphs (0.7.6): a stacking table in a full sheet")) {
  const got = {}, lum = (s) => { const [r, g, b] = s.match(/\d+(\.\d+)?/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (x, y) => { const [h, l] = [lum(x), lum(y)].sort((m, n) => n - m); return Math.round(((h + 0.05) / (l + 0.05)) * 100) / 100; };
  for (const [width, scheme] of [[360, "light"], [390, "light"], [1180, "light"], [1180, "dark"]]) {
    const context = await browser.newContext({ viewport: { width, height: 860 }, colorScheme: scheme }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    const r = await page.evaluate(() => {
      const d = document.querySelector("dialog.amb-sheet"); d.classList.add("amb-sheet--full");
      (d.querySelector(".amb-sheet__body") || d).insertAdjacentHTML("beforeend", '<table class="amb-table amb-table--stack"><thead><tr><th scope="col">Order</th><th scope="col">Date</th><th scope="col" class="is-num">Amount</th></tr></thead><tbody><tr><th scope="row">Order 0418</th><td data-label="Date">14 Nov 2026</td><td class="is-num" data-label="Amount">MYR 4,944.00</td></tr></tbody></table>');
      d.showModal();
      const tr = d.querySelector(".amb-table--stack tbody tr"), stacked = getComputedStyle(tr).display;
      d.close();
      const seg = document.querySelector(".amb-segment--wrap"), on = seg.querySelector('[aria-pressed="true"]');
      on.insertAdjacentHTML("beforeend", '<span class="amb-chip amb-kind-3"><span class="amb-chip__dot"></span>Oil</span>');
      const ch = on.querySelector(".amb-chip"), cs = getComputedStyle(ch);
      return { stacked, chip: [cs.color, cs.backgroundColor] };
    });
    got[width + scheme] = { stacked: r.stacked, chip: ratio(r.chip[0], r.chip[1]) };
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got.filters = await page.evaluate(() => {
      const seg = document.querySelector(".amb-segment--wrap"), sp = document.querySelector(".amb-split--panes");
      sp.before(seg); for (const w of ["Payments", "Customers", "Stock"]) seg.insertAdjacentHTML("beforeend", '<button type="button" class="amb-segment__opt" aria-pressed="false">' + w + ' <span class="amb-segment__count">0</span></button>');
      const tops = new Set([...seg.children].map((o) => Math.round(o.getBoundingClientRect().top)));
      return { max: getComputedStyle(seg).maxWidth, w: Math.round(seg.getBoundingClientRect().width), lines: tops.size, words: [...seg.children].every((o) => o.getBoundingClientRect().height < 50) };
    });
    await page.screenshot({ path: resolve(SHOTS, "1440-work-filters.jpg"), type: "jpeg", quality: 80 });
    await context.close();
  }
  for (const width of [390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 860 } }), page = await context.newPage();
    await page.goto(URL + "index.html", { waitUntil: "load" });
    const f = page.locator(".amb-options", { has: page.locator(".amb-option__glyph") }).first();
    await f.scrollIntoViewIfNeeded();
    got["glyph" + width] = await f.evaluate((fs) => [...fs.querySelectorAll(".amb-option")].map((o) => { const R = (s) => o.querySelector(s).getBoundingClientRect(), m = R(".amb-option__mark"), g = R(".amb-option__glyph"), t = R(".amb-option__title"); return { gap1: Math.round(g.left - m.right), gap2: Math.round(t.left - g.right), size: Math.round(g.width) }; }));
    if (width === 390) await f.screenshot({ path: resolve(SHOTS, "390-options-glyph.jpg"), type: "jpeg", quality: 85 });
    await context.close();
  }
  const ok = ["360light", "390light", "1180light", "1180dark"].every((k) => got[k].stacked === "grid" && got[k].chip >= 4.5)
    && got.filters.max === "none" && got.filters.w > 480 && got.filters.words && got.filters.lines === 1
    && [got.glyph390, got.glyph320].every((g) => g.length === 3 && g.every((x) => x.gap1 >= 8 && x.gap2 >= 8 && x.size === 24));
  console.log(`  ${ok ? "ok  " : "FAIL"}  sheets, chips, filters and glyphs: a table stacks in a full sheet at 360, 390 and 1180, a kind chip on a pressed filter reads ${["360light", "390light", "1180light", "1180dark"].map((k) => got[k].chip).join(", ")}:1, seven filters at 1440 take ${got.filters.w}px on ${got.filters.lines} line(s), a glyph stands between mark and words at 390 and 320${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "sheets chips filters glyphs", ...got, pass: ok });
}
/* places three deep (0.7.8), on the work screen: the split at the end of a chain of shown places, a hidden part
   beside it at every step. At 1180 the screen holds still and the panes scroll apart, the foot at the record's foot; a
   hidden place in the middle of the chain, or a hidden split, leaves the screen scrolling as one. At 390 the foot's
   ground still runs under the dock with a hidden part after the split */
if (look("places three deep (0.7.8), on the work screen: the split at the end of a")) {
  const got = {};
  const nest = (how) => {
    const sc = document.querySelector(".amb-screen"), sp = sc.querySelector(":scope > .amb-split--panes");
    const part = (words, hidden) => { const d = document.createElement("div"); d.className = "amb-place"; if (hidden) d.hidden = true; if (words) d.innerHTML = '<div class="amb-stack">' + ('<p class="amb-empty">' + words + "</p>").repeat(how !== "shown" ? 40 : 1) + "</div>"; return d; };
    const p1 = part(), p2 = part(), p3 = part();
    sc.insertBefore(part("Shop", true), sp); sc.insertBefore(p1, sp); sc.append(part("Messages", true));
    p1.append(part("Payments", how !== "long"), p2); p2.append(part("Ended", true), p3); p3.append(sp, part("Group orders", true));
    if (how === "long") p2.hidden = true;
    if (how === "split") { sp.hidden = true; p3.lastChild.hidden = false; }
  };
  const read = () => { const sc = document.querySelector(".amb-screen"), st = [...document.querySelectorAll(".amb-split--panes > .amb-stack")], r = st[1] && st[1].querySelector(".amb-foot"); if (st[1]) st[1].scrollTop = st[1].scrollHeight;
    return { ground: r ? getComputedStyle(r, "::after").content : null, screen: getComputedStyle(sc).overflowY, still: sc.scrollHeight - sc.clientHeight, panes: st.map((s) => getComputedStyle(s).overflowY).join(), scrolled: st.map((s) => s.scrollTop), footGap: r && !document.querySelector(".amb-split--panes").hidden ? Math.round(st[1].getBoundingClientRect().bottom - r.getBoundingClientRect().bottom) : null }; };
  for (const how of ["shown", "long", "split"]) {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    await page.evaluate(nest, how); await page.waitForTimeout(300);
    got[how] = await page.evaluate(read);
    if (how === "shown") await page.screenshot({ path: resolve(SHOTS, "1180-work-places-deep.jpg"), type: "jpeg", quality: 80 });
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    await page.evaluate(nest, "shown"); await page.waitForTimeout(300);
    got.phone = await page.evaluate(() => getComputedStyle(document.querySelector(".amb-foot"), "::after").content);
    await context.close();
  }
  const s = got.shown, ok = s.screen === "hidden" && s.still <= 0 && s.panes === "auto,auto" && s.scrolled[0] === 0 && s.scrolled[1] > 0 && Math.abs(s.footGap) <= 24 && s.ground === "none"
    && got.long.screen === "auto" && got.long.still > 0 && got.split.screen === "auto" && got.split.still > 0 && got.phone !== "none";
  console.log(`  ${ok ? "ok  " : "FAIL"}  places three deep: the panes at the end of the chain scroll apart with the foot at the record's foot at the end of its scroll, no ground under it; a hidden place in the chain, or a hidden split, leaves the screen scrolling; on a phone the foot's ground runs under the dock${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "places three deep", ...got, pass: ok });
}
/* the work screen's look (0.7.9, 0.7.10), the owner's answers of 16 Nov 2026: no card casts a drop shadow (a task, a
   tile, a plate and anything in a pane; from 0.7.52 a document's tile stands on its wash as its own glass (--amb-glass-tile, read on the tile) with no
   shadow, and a tile in a pane there keeps the card's), panes 14px apart; the cap (a moved screen marks its
   shell and is drawn from the bar's middle down, at rest the mark goes; panes under a hero mark nothing; with no hero
   the panes open a bar and 20px down and a moved pane marks it); the rail 24px above the foot and 20px from its column */
if (look("the work screen's look (0.7.9, 0.7.10), the owner's answers of 16 Nov 2026")) {
  const got = {};
  const look = () => { const sc = document.querySelector(".amb-screen"), st = sc.querySelector(".amb-stack"), task = sc.querySelector(".amb-task"), add = document.createElement("div");
    add.innerHTML = '<div class="amb-tile"><span class="amb-tile__label">Owed</span><span class="amb-tile__figure">3</span></div><div class="amb-plate"><div class="amb-plate__row"><span class="amb-plate__text"><span class="amb-plate__label">Ref</span><span class="amb-plate__value">INV-1</span></span></div></div><div class="amb-pane"><div class="amb-task"><div class="amb-task__head"><span class="amb-task__kind">To do</span><span class="amb-chip">Open</span></div><h3 class="amb-task__title">Inner</h3></div></div>';
    [...add.children].forEach((x) => st.append(x));
    const sh = (s) => getComputedStyle(st.querySelector(s)).boxShadow;
    return { gap: getComputedStyle(st).rowGap, task: getComputedStyle(task).boxShadow !== "none", tile: sh(":scope > .amb-tile"), plate: sh(":scope > .amb-plate"), inner: sh(".amb-pane > .amb-task"), pane: getComputedStyle(st.querySelector(":scope > .amb-pane")).boxShadow !== "none" }; };
  {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got.look = await page.evaluate(look);
    got.rail = await page.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), dock = r(".amb-dock"), sh = r(".amb-shell"), split = r(".amb-split--panes"); return { foot: Math.round(sh.bottom - dock.bottom), gap: Math.round(split.left - dock.right) }; });
    got.heroPanes = await page.evaluate(async () => { const r = document.querySelectorAll(".amb-split--panes > .amb-stack")[1]; r.scrollTop = 300; r.dispatchEvent(new Event("scroll")); await new Promise((f) => setTimeout(f, 100)); return document.querySelector(".amb-shell").hasAttribute("data-amb-moved"); });
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got.bare = await page.evaluate(async () => { document.querySelector(".amb-hero").remove(); await new Promise((f) => setTimeout(f, 200));
      const bar = document.querySelector(".amb-appbar").getBoundingClientRect().bottom, [q, rec] = document.querySelectorAll(".amb-split--panes > .amb-stack"), first = q.firstElementChild.getBoundingClientRect().top;
      rec.scrollTop = 300; rec.dispatchEvent(new Event("scroll")); await new Promise((f) => setTimeout(f, 100));
      const shell = document.querySelector(".amb-shell"), sc = document.querySelector(".amb-screen");
      return { below: Math.round(first - bar), moved: shell.hasAttribute("data-amb-moved"), clip: getComputedStyle(sc).clipPath, room: getComputedStyle(q).marginLeft };
    });
    await page.screenshot({ path: resolve(SHOTS, "1180-work-bare.jpg"), type: "jpeg", quality: 80 });
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got.phone = await page.evaluate(async () => { const sc = document.querySelector(".amb-screen"), shell = document.querySelector(".amb-shell"), wait = () => new Promise((f) => setTimeout(f, 120));
      const rest = shell.hasAttribute("data-amb-moved"); sc.scrollTop = 400; sc.dispatchEvent(new Event("scroll")); await wait();
      const moved = shell.hasAttribute("data-amb-moved"), clip = getComputedStyle(sc).clipPath; sc.scrollTop = 0; sc.dispatchEvent(new Event("scroll")); await wait();
      return { rest, moved, clip, back: shell.hasAttribute("data-amb-moved") }; });
    await page.evaluate(() => { const sc = document.querySelector(".amb-screen"); sc.scrollTop = 400; sc.dispatchEvent(new Event("scroll")); });
    await page.waitForTimeout(200);
    await page.screenshot({ path: resolve(SHOTS, "390-work-cap.jpg"), type: "jpeg", quality: 80 });
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 } }), page = await context.newPage();
    await page.goto(URL + "report.html", { waitUntil: "load" });
    /* 0.7.52: a document stands on its wash, where a tile is its own glass (--amb-glass-tile as resolved on it) with no shadow; a tile in a pane there is still the card */
    got.doc = await page.evaluate(() => { const cs = getComputedStyle, st = document.querySelector(".amb-stack"), t = document.querySelector(".amb-tile"), probe = document.createElement("i"), pane = document.createElement("div");
      if (!st || !t) return { gap: null, tile: null };
      const gap = cs(st).rowGap, own = document.createElement("i"); probe.style.boxShadow = "var(--amb-shadow-card)"; t.parentElement.append(probe);
      own.style.backgroundColor = "var(--amb-glass-tile)"; t.append(own); const glass = cs(own).backgroundColor; own.remove();
      pane.className = "amb-pane"; pane.innerHTML = '<div class="amb-tile"><span class="amb-tile__label">Owed</span><span class="amb-tile__figure">3</span></div>'; st.append(pane);
      return { gap, tile: { shadow: cs(t).boxShadow, ground: cs(t).backgroundColor }, glass, card: cs(probe).boxShadow, inPane: cs(pane.firstElementChild).boxShadow }; });
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 } }), page = await context.newPage(), wait = (n) => page.waitForTimeout(n);
    /* a hidden place holds the split, the shown place a task, no hero: the task opens under the bar */
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got.hiddenSplit = await page.evaluate(async () => { const sc = document.querySelector(".amb-screen"), sp = sc.querySelector(":scope > .amb-split--panes"); sc.querySelector(".amb-hero").remove();
      const off = document.createElement("div"), on = document.createElement("div"); off.className = on.className = "amb-place"; off.hidden = true; sc.insertBefore(off, sp); off.append(sp);
      on.innerHTML = '<div class="amb-stack"><article class="amb-task"><div class="amb-task__head"><span class="amb-task__kind">To do</span><span class="amb-chip">Open</span></div><h3 class="amb-task__title">Shop</h3></article></div>'; sc.append(on);
      await new Promise((f) => setTimeout(f, 150)); return Math.round(on.querySelector(".amb-task").getBoundingClientRect().top - document.querySelector(".amb-appbar").getBoundingClientRect().bottom); });
    /* filters before the split, no hero: the filters open under the bar and the panes add nothing */
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got.filtersFirst = await page.evaluate(async () => { const sc = document.querySelector(".amb-screen"), sp = sc.querySelector(":scope > .amb-split--panes"), seg = document.querySelector(".amb-segment--wrap"), st = document.createElement("div"); sc.querySelector(".amb-hero").remove();
      st.className = "amb-stack"; st.append(seg); sc.insertBefore(st, sp); await new Promise((f) => setTimeout(f, 150));
      const bar = document.querySelector(".amb-appbar").getBoundingClientRect().bottom, q = sp.querySelector(".amb-stack");
      return { below: Math.round(seg.getBoundingClientRect().top - bar), queuePad: getComputedStyle(q).paddingTop }; });
    /* a pane scrolled, then its split hidden: the mark goes */
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got.stale = await page.evaluate(async () => { document.querySelector(".amb-hero").remove(); await new Promise((f) => setTimeout(f, 100));
      const rec = document.querySelectorAll(".amb-split--panes > .amb-stack")[1], shell = document.querySelector(".amb-shell"); rec.scrollTop = 300; rec.dispatchEvent(new Event("scroll")); await new Promise((f) => setTimeout(f, 100));
      const before = shell.hasAttribute("data-amb-moved"); document.querySelector(".amb-split--panes").hidden = true; await new Promise((f) => setTimeout(f, 150));
      return { before, after: shell.hasAttribute("data-amb-moved") }; });
    /* the catalogue keeps the document look: its page is no wash, so its tiles keep the card; from 0.7.52 the hour's stages
       (amb-screen--wash) show a tile on a wash, glass with none */
    await page.goto(URL + "index.html", { waitUntil: "load" });
    got.catalogue = await page.evaluate(() => { const tiles = [...document.querySelectorAll("#top .amb-tile")].filter((x) => !x.closest(".amb-tiles--strip") && !x.closest(".amb-frame")), t = tiles.find((x) => !x.closest(".amb-screen--wash")), w = tiles.find((x) => x.closest(".amb-screen--wash")), st = [...document.querySelectorAll("#top .amb-stack")].find((x) => !x.closest(".amb-frame"));
      return { tile: t ? getComputedStyle(t).boxShadow !== "none" : null, washTile: w ? getComputedStyle(w).boxShadow !== "none" : null, gap: st ? getComputedStyle(st).rowGap : null }; });
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    /* print, on a phone: no opening for a bar that is not printed */
    await page.evaluate(() => document.querySelector(".amb-hero").remove());
    await page.emulateMedia({ media: "print" }); await page.waitForTimeout(100);
    got.print = await page.evaluate(() => getComputedStyle(document.querySelector(".amb-screen")).paddingTop);
    await page.emulateMedia({ media: "screen" });
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got.small = await page.evaluate(async () => { const sc = document.querySelector(".amb-screen"); sc.scrollTop = 40; sc.dispatchEvent(new Event("scroll")); await new Promise((f) => setTimeout(f, 120)); return document.querySelector(".amb-shell").hasAttribute("data-amb-moved"); });
    await context.close();
  }
  const L = got.look, B = got.bare, P = got.phone;
  const ok = L.gap === "14px" && !L.task && !L.pane && L.tile === "none" && L.plate === "none" && L.inner === "none"
    && got.rail.foot === 24 && got.rail.gap === 20 && got.heroPanes === false
    && B.below >= 19 && B.moved && B.clip !== "none" && B.room === "-20px"
    && !P.rest && P.moved && P.clip !== "none" && !P.back
    && got.doc.gap === "16px" && !!got.doc.tile && got.doc.tile.shadow === "none" && got.doc.tile.ground === got.doc.glass && /rgba\(.*, 0?\.\d+\)$/.test(got.doc.glass) && got.doc.card !== "none" && got.doc.inPane === got.doc.card
    && got.hiddenSplit >= 19 && got.filtersFirst.below >= 19 && got.filtersFirst.queuePad === "28px" && got.stale.before && !got.stale.after
    && got.print === "0px" && got.catalogue.tile === true && got.catalogue.washTile === false && got.catalogue.gap === "16px" && got.small === false;
  console.log(`  ${ok ? "ok  " : "FAIL"}  the work screen's look: panes ${L.gap} apart, no shadow on a task, a pane, a tile, a plate or an inner pane; the rail ${got.rail.foot}px above the foot and ${got.rail.gap}px from its column; the cap on a moved screen and gone at rest, none from panes under a hero; with no hero the panes open ${B.below}px under the bar; a hidden place with the split, filters first, a stale mark, a 40px scroll, print and the catalogue (its tiles the card, a tile on the hour's wash glass) each right; a document keeps its gap, its tiles glass with no shadow on its wash and the card's in a pane${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "work screen look", ...got, pass: ok });
}
/* a pane's room (0.7.10): on a work screen with panes the queue's first card stands 20px from the rail, the room at
   each pane's outer side is 20px alone, and no card stands nearer the screen's edge than 20px, at 1180, 1440 and 1920,
   with the page's box and without */
if (look("a pane's room (0.7.10): on a work screen with panes the queue's first card")) {
  const got = {};
  for (const page of [false, true]) for (const width of [1180, 1440, 1920]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } }), pg = await context.newPage();
    await pg.goto(URL + "work.html", { waitUntil: "load" });
    if (page) await pg.evaluate(() => document.querySelector(".amb-shell").classList.add("amb-shell--page"));
    await pg.waitForTimeout(200);
    got[(page ? "page" : "plain") + width] = await pg.evaluate(() => {
      const R = (e) => e.getBoundingClientRect(), [q, r] = document.querySelectorAll(".amb-split--panes > .amb-stack"), rail = R(document.querySelector(".amb-dock")), sc = R(document.querySelector(".amb-screen"));
      const qc = [...q.children].find((x) => x.getClientRects().length && !x.classList.contains("amb-foot")), rc = [...r.children].find((x) => x.getClientRects().length && !x.classList.contains("amb-foot"));
      const bar = document.querySelector(".amb-appbar"); if (bar.firstElementChild.tagName === "SPAN") bar.firstElementChild.outerHTML = '<button type="button" class="amb-circle" aria-label="Back"><svg class="amb-icon" aria-hidden="true"><use href="#amb-back"/></svg></button>';
      const ends = [...bar.querySelectorAll(".amb-circle")]; return { barStart: Math.round(R(ends[0]).left - R(qc).left), barEnd: Math.round(R(ends[ends.length - 1]).right - R(rc).right), fromRail: Math.round(R(qc).left - rail.right), queueRoom: Math.round(R(qc).left - R(q).left), recordRoom: Math.round(R(r).right - R(rc).right), toEdge: Math.round(sc.right - R(rc).right) };
    });
    await context.close();
  }
  /* the page box below 1080px, where its side is not yet set, and a page shell with panes and no rail */
  for (const [key, width, height, rail] of [["page1024", 1024, 768, true], ["pageNoRail1180", 1180, 900, false]]) {
    const context = await browser.newContext({ viewport: { width, height } }), pg = await context.newPage();
    await pg.goto(URL + "work.html", { waitUntil: "load" });
    await pg.evaluate((rail) => { const sh = document.querySelector(".amb-shell"); sh.classList.add("amb-shell--page"); if (!rail) sh.classList.remove("amb-shell--rail"); const bar = document.querySelector(".amb-appbar"); if (bar.firstElementChild.tagName === "SPAN") bar.firstElementChild.outerHTML = '<button type="button" class="amb-circle" aria-label="Back"><svg class="amb-icon" aria-hidden="true"><use href="#amb-back"/></svg></button>'; }, rail);
    await pg.waitForTimeout(200);
    got[key] = await pg.evaluate(() => { const R = (e) => e.getBoundingClientRect(), [q, r] = document.querySelectorAll(".amb-split--panes > .amb-stack"), first = (st) => [...st.children].find((x) => x.getClientRects().length && !x.classList.contains("amb-foot")), ends = [...document.querySelectorAll(".amb-appbar .amb-circle")];
      return { bar: { start: Math.round(R(ends[0]).left - R(first(q)).left), end: Math.round(R(ends[ends.length - 1]).right - R(first(r)).right) } }; });
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }), pg = await context.newPage();
    await pg.goto(URL + "work.html", { waitUntil: "load" });
    got.phone = await pg.evaluate(() => getComputedStyle(document.querySelector(".amb-appbar")).paddingLeft);
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1180, height: 560 } }), pg = await context.newPage();
    await pg.goto(URL + "work.html", { waitUntil: "load" });
    got.short = await pg.evaluate(() => getComputedStyle(document.querySelector(".amb-appbar")).paddingLeft);
    await context.close();
  }
  const ok = Object.values(got).filter((g) => g.fromRail !== undefined).every((g) => g.fromRail === 20 && g.queueRoom === 20 && g.recordRoom === 20 && g.toEdge >= 20 && g.barStart === 0 && g.barEnd === 0)
    && got.phone === "16px" && got.short === "16px" && got.page1024.bar.start === 0 && got.page1024.bar.end === 0 && got.pageNoRail1180.bar.start === 0 && got.pageNoRail1180.bar.end === 0;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a pane's room: the queue's first card 20px from the rail, 20px of room at each pane's outer side, no card nearer the screen's edge and the app bar's ends on the card edges (16px on a phone and without panes), at 1180, 1440 and 1920, with the page's box and without${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "pane room", ...got, pass: ok });
}
/* no drop shadow (0.7.10, R25): on a work screen no task, settings group, pane or tile casts one, nor the app bar's
   circles; the tab bar and the save bar keep theirs on a phone, where they float over the page, and from 960px keep
   only their top highlight; the catalogue keeps its shadows, and from 0.7.52 a document's tiles, strips and verdicts on its
   wash are their own glass (--amb-glass-tile, read on each) with none, while a pane there and a tile in that pane keep the card's */
if (look("no drop shadow (0.7.10, R25): on a work screen no task, settings group")) {
  const got = {}, outer = (s) => s !== "none" && s.split(/,(?![^(]*\))/).some((x) => { if (/inset/.test(x)) return false; const n = (x.replace(/(rgba?|hsla?|oklch|color)\([^)]*\)/g, "").match(/-?[\d.]+px/g) || []).map(parseFloat); return n.slice(0, 3).some((v) => v !== 0); });
  for (const width of [390, 1180, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 860 } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got[width] = await page.evaluate(() => {
      const sh = (e) => e ? getComputedStyle(e).boxShadow : "none", sc = document.querySelector(".amb-screen"), d = document.createElement("div");
      d.className = "amb-savebar"; d.innerHTML = '<span class="amb-savebar__text">2 ticked</span><button type="button" class="amb-pill amb-pill--accent amb-pill--sm">Confirm</button>';
      const dock = document.querySelector(".amb-dock"); dock.insertBefore(d, dock.querySelector(".amb-tabbar"));
      const mini = document.createElement("div"); mini.className = "amb-mini"; mini.innerHTML = '<span class="amb-mini__text"><span class="amb-mini__title">Sealing</span></span>'; dock.insertBefore(mini, d);
      const more = document.createElement("div"); more.innerHTML = '<div class="amb-verdict"><p>Proceed</p></div><div class="amb-tiles amb-tiles--strip"><div class="amb-tile"><span class="amb-tile__label">A</span></div><div class="amb-tile"><span class="amb-tile__label">B</span></div></div><div class="amb-card"></div><figure class="amb-codeframe"><div class="amb-codeframe__field"></div></figure>';
      const st = sc.querySelector(".amb-stack"); [...more.children].forEach((x) => st.append(x));
      return { mini: sh(mini), field: sh(sc.querySelector(".amb-codeframe__field")), cards: [...sc.querySelectorAll(".amb-task, .amb-settings__list, .amb-pane, .amb-verdict, .amb-tiles--strip, .amb-card, .amb-tile:not(.amb-tiles--strip > .amb-tile), .amb-plate")].map(sh), bar: [...document.querySelectorAll(".amb-appbar > *, .amb-appbar__group > *")].map(sh), tabbar: sh(document.querySelector(".amb-tabbar")), savebar: sh(d) };
    });
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1180, height: 860 } }), page = await context.newPage();
    await page.goto(URL + "report.html", { waitUntil: "load" });
    /* 0.7.52: on a document's wash every tile, strip and verdict is its own glass (--amb-glass-tile, read on each) and casts none; a pane there, and a tile in it, cast the card's */
    got.doc = await page.evaluate(() => {
      const cs = getComputedStyle, sc = document.querySelector(".amb-screen"), st = sc.querySelector(".amb-stack"), add = document.createElement("div"), probe = document.createElement("i");
      add.innerHTML = '<div class="amb-pane"><div class="amb-tile"><span class="amb-tile__label">In a pane</span></div></div><div class="amb-tiles amb-tiles--strip"><div class="amb-tile"><span class="amb-tile__label">A</span></div><div class="amb-tile"><span class="amb-tile__label">B</span></div></div>';
      const [pane] = add.children; [...add.children].forEach((x) => st.append(x));

      const wash = [...sc.querySelectorAll(".amb-tile:not(.amb-tiles--strip > .amb-tile), .amb-tiles--strip, .amb-verdict")].filter((e) => !e.closest(".amb-pane")).map((e) => { const own = document.createElement("i"); own.style.backgroundColor = "var(--amb-glass-tile)"; e.append(own); const glass = cs(own).backgroundColor; own.remove(); return { shadow: cs(e).boxShadow, ground: cs(e).backgroundColor, glass }; });
      return { wash, pane: cs(pane).boxShadow, inPane: cs(pane.firstElementChild).boxShadow };
    });
    await page.goto(URL + "index.html", { waitUntil: "load" });
    got.catalogue = await page.evaluate(() => { const t = [...document.querySelectorAll("#top .amb-task")].find((x) => !x.closest(".amb-frame")); return { task: t ? getComputedStyle(t).boxShadow : null, rail: getComputedStyle(document.querySelector("#page > .amb-dock > .amb-tabbar")).boxShadow }; });
    await context.close();
  }
  const ok = [390, 1180, 1440].every((w) => got[w].cards.length > 0 && got[w].cards.every((s) => s === "none") && !outer(got[w].field) && got[w].field !== "none" && got[w].bar.every((s) => !outer(s)))
    && outer(got[390].tabbar) && outer(got[390].savebar) && !outer(got[1180].tabbar) && !outer(got[1440].tabbar) && !outer(got[1180].savebar) && !outer(got[1440].savebar) && !outer(got[1180].mini) && outer(got[390].mini) && got[1180].tabbar !== "none"
    && got.doc.wash.length >= 6 && got.doc.wash.every((e) => e.shadow === "none" && e.ground === e.glass && /rgba\(.*, 0?\.\d+\)$/.test(e.glass)) && outer(got.doc.pane) && outer(got.doc.inPane) && outer(got.catalogue.task) && outer(got.catalogue.rail);
  console.log(`  ${ok ? "ok  " : "FAIL"}  no drop shadow: no card or app bar casts one at 390, 1180 and 1440; the dock and the save bar float on a phone and keep only their highlight beside the rail; on a document's wash its ${got.doc.wash.length} tiles, strips and verdicts are glass with none, while a pane there and a tile in it keep the card's; the catalogue keeps its shadows${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "no drop shadow", ...got, pass: ok });
}
/* a fold (0.7.12): each head and each row in a body 44px or more; the open fold's chevron turned and the shut one's
   not; Enter opens the shut fold and Space shuts it; its mark reads 3:1 or more on its ground; light and dark */
if (look("a fold (0.7.12): each head and each row in a body 44px or more; the open")) {
  const got = {}, lum = (s) => { const [r, g, b] = s.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  for (const [width, scheme] of [[390, "light"], [390, "dark"], [1180, "light"]]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme }), page = await context.newPage();
    await page.goto(URL + "index.html", { waitUntil: "load" });
    const stage = page.locator("h3.spec-h3", { hasText: /^A fold$/ }).locator("xpath=following-sibling::div[contains(@class,'spec-stage')][1]");
    await stage.scrollIntoViewIfNeeded();
    const read = () => stage.evaluate((st) => [...st.querySelectorAll(".amb-disclose--fold")].map((d) => ({ open: d.open, head: Math.round(d.querySelector("summary").getBoundingClientRect().height), turned: getComputedStyle(d.querySelector(".amb-disclose__mark")).transform !== "none", rows: [...d.querySelectorAll(".amb-disclose__body .amb-row")].filter((r) => r.getClientRects().length).map((r) => Math.round(r.getBoundingClientRect().height)), pill: (() => { const p = d.querySelector(".amb-disclose__body > .amb-pill"), b = d.querySelector(".amb-disclose__body"); return p && p.getClientRects().length ? { h: Math.round(p.getBoundingClientRect().height), narrow: p.getBoundingClientRect().width < b.getBoundingClientRect().width - 40 } : null; })() })));
    const before = await read();
    await stage.locator(".amb-disclose--fold summary").nth(1).focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(150);
    const entered = await read();
    if (width === 390) await stage.screenshot({ path: resolve(SHOTS, "390-fold-" + scheme + ".jpg"), type: "jpeg", quality: 85 });
    await stage.locator(".amb-disclose--fold summary").nth(1).focus(); await page.keyboard.press("Space"); await page.waitForTimeout(250);
    const spaced = await read();
    const contrast = await stage.evaluate((st) => { const m = getComputedStyle(st.querySelector(".amb-disclose__mark")).color; let e = st, bg = "rgba(0, 0, 0, 0)"; while (e && (bg === "rgba(0, 0, 0, 0)" || bg === "transparent")) { bg = getComputedStyle(e).backgroundColor; e = e.parentElement; } return [m, bg]; });
    const [l1, l2] = [lum(contrast[0]), lum(contrast[1])].sort((x, y) => y - x);
    got[width + scheme] = { before, entered, spaced, contrast: Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100 };
    await context.close();
  }
  const ok = Object.values(got).every((g) => g.before.length === 2 && g.before.every((f) => f.head >= 44) && g.before[0].open && g.before[0].turned && g.before[0].rows.length === 3 && g.before[0].rows.every((h) => h >= 44)
    && !g.before[1].open && !g.before[1].turned && g.entered[1].open && g.entered[1].turned && g.entered[1].pill && g.entered[1].pill.h >= 44 && g.entered[1].pill.narrow && !g.spaced[1].open && !g.spaced[1].turned && g.contrast >= 3);
  console.log(`  ${ok ? "ok  " : "FAIL"}  a fold: heads and rows 44px or more, the chevron turned only on the open one, Enter opens and Space shuts, a pill as wide as its words, its mark ${Object.values(got).map((g) => g.contrast).join(", ")}:1 on its ground, light and dark${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "fold", ...got, pass: ok });
}
/* 0.7.41: a fold's line (G14), in the Parts' two folds (one open, one shut), each a title, a line of words, a count and the chevron, at 320
   and 390 by touch and at 1180 by mouse in Edge and at 390 by touch in WebKit, light and dark where the colour is read. The line is drawn
   while its fold is shut and while it is open (each fold is also toggled and read again), on a line of its own under the title, from
   the title's left edge across the head; the count and the chevron stay on the title's line, the chevron at the head's end and the count
   beside it, never under the line; the line's text is 12px or more and its ink 4.5:1 on the ground drawn under it; the summary's words
   read in the order title, line, count; at 320 a long title with a count of three digits and a line of 80 letters wraps without pushing
   the count or the chevron off its row or the head wider than its place; a fold with no line draws as before, its count beside the
   chevron at the head's end with no margin of the page's own; no page error. A failing case is named */
if (look("0.7.41: a fold's line (G14), in the Parts' two folds (one open, one shut)")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const rgba = (c) => { const a = c.match(/[\d.]+/g).map(Number); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const seen = (fg, bg) => { const f = rgba(fg), b = rgba(bg), m = (x, y) => Math.round(x * f.a + y * (1 - f.a)); return `rgb(${m(f.r, b.r)}, ${m(f.g, b.g)}, ${m(f.b, b.b)})`; };
  const wk = await webkit.launch();
  /* every fold of the stage as it is drawn now: the boxes of its head and its four parts, what each draws, the line's size and ink and
     the ground under it, and the order its words are read in */
  const read = (stage) => stage.evaluate((st) => [...st.querySelectorAll(".amb-disclose--fold")].map((d) => {
    const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const h = d.querySelector(".amb-disclose__head"), ti = h.querySelector(".amb-disclose__title"), li = h.querySelector(".amb-disclose__line"), ch = h.querySelector(".amb-chip"), mk = h.querySelector(".amb-disclose__mark");
    const ground = (el) => { for (let n = el; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor, a = c.match(/[\d.]+/g).map(Number); if (a.length < 4 || a[3] > 0) return c; } return "rgb(255, 255, 255)"; };
    const drawn = (e) => !!e && (e.checkVisibility ? e.checkVisibility() : !!e.getClientRects().length);
    return { open: d.open, head: R(h), title: R(ti), line: R(li), chip: R(ch), mark: R(mk), lineDrawn: drawn(li), lineWords: li ? li.textContent.trim().length : 0, lineSize: li ? parseFloat(getComputedStyle(li).fontSize) : 0,
      lineInk: li ? getComputedStyle(li).color : "", ground: li ? ground(li) : "", words: h.textContent.replace(/\s+/g, " ").trim(), parts: [ti, li, ch].map((e) => (e ? e.textContent.trim() : "")), sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  }));
  const kits = [["edge", 320, "light"], ["edge", 390, "light"], ["edge", 390, "dark"], ["edge", 1180, "light"], ["edge", 1180, "dark"], ["webkit", 390, "light"]];
  for (const [kit, w, scheme] of kits) {
    const K = `${w} ${kit} ${scheme}`, touch = w < 500, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const stage = page.locator("h3.spec-h3", { hasText: /^A fold$/ }).locator("xpath=following-sibling::div[contains(@class,'spec-stage')][1]");
    await stage.evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); });
    const toggle = async (i) => { const s = stage.locator(".amb-disclose--fold > summary").nth(i); if (touch) await s.tap(); else await s.click(); await page.waitForTimeout(150); };
    const before = await read(stage);
    await toggle(0); await toggle(1);
    const after = await read(stage);
    got[K] = { before, after };
    for (const [phase, folds] of [["as drawn", before], ["toggled", after]]) {
      need(K + " " + phase + ": two folds, one open and one shut", folds.length === 2 && folds[0].open !== folds[1].open);
      folds.forEach((f, i) => {
        const at = `${K} ${phase} fold ${i + 1} (${f.open ? "open" : "shut"})`;
        need(at + ": the line is drawn and holds words, shut or open", f.lineDrawn && f.lineWords > 0);
        need(at + ": the line stands under the title", !!f.line && !!f.title && f.line.t >= f.title.b - 1);
        need(at + ": the line starts at the title's left edge and spans the head", !!f.line && Math.abs(f.line.l - f.title.l) <= 1 && f.line.w >= f.head.w - 1);
        need(at + ": the count is on the title's line, not under the line", !!f.chip && f.chip.t < f.title.b && f.chip.b > f.title.t && f.chip.b <= f.line.t + 1);
        need(at + ": the chevron is on the title's line, not under the line", !!f.mark && f.mark.t < f.title.b && f.mark.b > f.title.t && f.mark.b <= f.line.t + 1);
        need(at + ": the chevron ends the head and the count stands beside it", !!f.mark && f.head.r - f.mark.r <= 1 && f.chip.r <= f.mark.l && f.mark.l - f.chip.r <= 14);
        need(at + ": the head is 44px or more", f.head.h >= 44);
        need(at + ": the line's text is 12px or more", f.lineSize >= 12);
        need(at + ": the line's ink is 4.5:1 on its ground, " + ratio(seen(f.lineInk, f.ground), f.ground).toFixed(2), ratio(seen(f.lineInk, f.ground), f.ground) >= 4.5);
        need(at + ": the summary reads title, line, count", f.words.replace(/\s/g, "") === f.parts.join("").replace(/\s/g, "") && f.parts.every(Boolean));
      });
    }
    need(K + " no sideways scroll", !before.some((f) => f.sideways) && !after.some((f) => f.sideways));
    /* a fold with no line draws as before: the count beside the chevron at the head's end, with no margin of the page's own */
    await stage.evaluate((st) => st.querySelectorAll(".amb-disclose__line")[0].remove());
    const bare = (await read(stage))[0];
    got[K].bare = bare;
    need(K + " a fold with no line: the count beside the chevron at the head's end", !!bare.chip && !!bare.mark && bare.head.r - bare.mark.r <= 1 && bare.chip.r <= bare.mark.l && bare.mark.l - bare.chip.r <= 14 && !bare.line);
    need(K + " a fold with no line: the head is 44px or more", bare.head.h >= 44);
    if (w === 320) {
      /* the narrowest: a long title, a count of three digits and a line of 80 letters in the second fold */
      await stage.evaluate((st) => {
        const d = st.querySelectorAll(".amb-disclose--fold")[1], h = d.querySelector(".amb-disclose__head");
        h.querySelector(".amb-disclose__title").textContent = "A very long title that has to wrap onto more lines than one before it reaches the count";
        h.querySelector(".amb-chip").textContent = "128";
        h.querySelector(".amb-disclose__line").textContent = "Eighty letters of words in one line, written to run past the width of a narrow head so far";
      });
      const lg = (await read(stage))[1];
      got[K].long = lg;
      need(K + " a long title wraps: it is taller than one line", lg.title.h > 30);
      need(K + " a long title: the count is on the title's rows, not under the line", lg.chip.t < lg.title.b && lg.chip.b > lg.title.t && lg.chip.b <= lg.line.t + 1);
      need(K + " a long title: the chevron is on the title's rows and ends the head", lg.mark.t < lg.title.b && lg.mark.b > lg.title.t && lg.mark.b <= lg.line.t + 1 && lg.head.r - lg.mark.r <= 1);
      need(K + " a long title: the title stays left of the count", lg.title.r <= lg.chip.l);
      need(K + " a line of 80 letters stays inside the head and wraps under the title", lg.line.r <= lg.head.r + 1 && lg.line.l >= lg.head.l - 1 && lg.line.t >= lg.title.b - 1 && lg.line.h > 20);
      need(K + " a long head does not widen the page", !lg.sideways);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a fold's line (G14): drawn on a line of its own under the title, shut and open, the count and the chevron on the title's line at the head's end, 12px or more and 4.5:1, read title, line, count, a long title wrapping without pushing the chevron off at 320, a fold with no line as before, at 320, 390 and 1180 in Edge and at 390 in WebKit${ok ? "" : " " + bad.join("; ")}`);
  if (!ok) failed++;
  audits.push({ what: "a fold's line (G14)", ...got, pass: ok });
}

/* a hidden save bar (0.7.13): with hidden on the bar the screen keeps no room for it (a pane reaches the foot from
   960px, the screen's own padding on a phone), and the room comes back once it shows */
if (look("a hidden save bar (0.7.13): with hidden on the bar the screen keeps no room")) {
  const got = {};
  for (const [width, height] of [[390, 844], [1180, 820]]) {
    const context = await browser.newContext({ viewport: { width, height } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    got[width] = await page.evaluate(async () => {
      const wait = () => new Promise((f) => setTimeout(f, 150)), sc = document.querySelector(".amb-screen"), dock = document.querySelector(".amb-dock"), d = document.createElement("div");
      const rec = () => { const s = document.querySelectorAll(".amb-split--panes > .amb-stack")[1]; return s ? Math.round(sc.getBoundingClientRect().bottom - s.getBoundingClientRect().bottom) : null; };
      d.className = "amb-savebar"; d.hidden = true; d.innerHTML = '<span class="amb-savebar__text">2 ticked</span><button type="button" class="amb-pill amb-pill--accent amb-pill--sm">Confirm</button>';
      /* a foot standing beside a hidden bar keeps its place */
      const foot = document.querySelector(".amb-foot"), f0 = Math.round(foot.getBoundingClientRect().bottom);
      dock.insertBefore(d, dock.querySelector(".amb-tabbar")); await wait();
      const footSame = Math.round(foot.getBoundingClientRect().bottom) === f0;
      d.remove(); foot.remove(); await wait();
      const bare = { pad: parseFloat(getComputedStyle(sc).paddingBottom), foot: rec() };
      dock.insertBefore(d, dock.querySelector(".amb-tabbar")); await wait();
      const hidden = { pad: parseFloat(getComputedStyle(sc).paddingBottom), foot: rec(), shows: d.getClientRects().length, footSame };
      d.hidden = false; await wait();
      const shown = { pad: parseFloat(getComputedStyle(sc).paddingBottom), foot: rec(), clear: Math.round(d.getBoundingClientRect().top - document.querySelectorAll(".amb-split--panes > .amb-stack")[1].getBoundingClientRect().bottom) };
      return { bare, hidden, shown };
    });
    await context.close();
  }
  const P = got[390], L = got[1180];
  const ok = P.hidden.pad === P.bare.pad && P.shown.pad > P.bare.pad && L.hidden.pad === L.bare.pad && L.hidden.foot === L.bare.foot && L.hidden.foot <= 0 && P.hidden.shows === 0 && L.hidden.shows === 0 && P.hidden.footSame && L.hidden.footSame && L.shown.pad > L.bare.pad && L.shown.clear >= 0;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a hidden save bar: no room kept while hidden (${P.hidden.pad}px at 390 as with none, the record ${L.hidden.foot}px from the foot at 1180), the room kept once it shows${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "hidden save bar", ...got, pass: ok });
}
/* a hidden mini bar (0.7.14, 0.7.15): at 390, with a foot on the record, a mini carrying hidden keeps no room at all,
   in the screen's padding, its scroll padding or the bleed, so the screen reads as with no mini: pinned, the foot sits
   on the tab bar, and at the scroll's end it stands as near the tab bar as it stands to a shown mini. A shown mini
   keeps what it had in 0.7.14, and a shown save bar's room does not move */
if (look("a hidden mini bar (0.7.14, 0.7.15): at 390, with a foot on the record, a")) {
  const { context, page } = await open(390, 844, 1, {}, URL + "work.html");
  const got = await page.evaluate(async () => {
    const wait = () => new Promise((f) => setTimeout(f, 150)), sc = document.querySelector(".amb-screen"), dock = document.querySelector(".amb-dock"), foot = document.querySelector(".amb-foot"), tab = dock.querySelector(".amb-tabbar");
    const px = (n) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--amb-" + n));
    dock.querySelectorAll(".amb-mini").forEach((m) => m.remove()); await wait();
    const m = document.createElement("div");
    m.className = "amb-mini"; m.innerHTML = '<span class="amb-mini__text"><span class="amb-mini__title">Sealing 2 statements</span></span>';
    const over = () => Math.round((m.isConnected && !m.hidden ? m : tab).getBoundingClientRect().top);
    const read = async () => {
      sc.scrollTop = sc.scrollHeight; await wait();
      const end = over() - Math.round(foot.getBoundingClientRect().bottom);
      sc.scrollTop = sc.scrollHeight - sc.clientHeight - 400; await wait();
      const pinned = over() - Math.round(foot.getBoundingClientRect().bottom);
      return { end, pinned, pad: parseFloat(getComputedStyle(sc).scrollPaddingBottom), screen: parseFloat(getComputedStyle(sc).paddingBottom) };
    };
    const none = await read();
    m.hidden = true; dock.insertBefore(m, tab); await wait();
    const hidden = { ...(await read()), shows: m.getClientRects().length };
    const s = document.createElement("div");
    s.className = "amb-savebar"; s.innerHTML = '<span class="amb-savebar__text">2 ticked</span><button type="button" class="amb-pill amb-pill--accent amb-pill--sm">Confirm</button>';
    foot.hidden = true; dock.insertBefore(s, tab); await wait();
    const saving = parseFloat(getComputedStyle(sc).paddingBottom);
    s.remove(); foot.hidden = false; m.hidden = false; await wait();
    const shown = await read();
    const room = px("mini-h") + px("peek"), was = room + px("tabbar-h") + 2 * px("dock-inset") + 12;
    return { none, hidden, shown, saving, room, was, wasSaving: was + px("tabbar-h") - px("mini-h") };
  });
  await context.close();
  const { none, hidden, shown, saving, room, was, wasSaving } = got;
  const same = (a, b) => a.end === b.end && a.pinned === b.pinned && a.pad === b.pad && a.screen === b.screen;
  const ok = hidden.shows === 0 && same(hidden, none) && none.pinned === 0 && shown.pinned === 0 && none.end === shown.end && none.end > 0
    && shown.screen === was && shown.screen - none.screen === room && shown.pad - none.pad === room && saving === wasSaving;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a hidden mini bar at 390: as with none, the screen keeps ${hidden.screen}px under itself, the pinned foot sits on the tab bar and at the end stands ${hidden.end}px above it, as a shown mini's ${shown.end}px; shown, ${shown.screen}px as before, and a save bar's ${saving}px unmoved${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "hidden mini bar", ...got, pass: ok });
}
/* the sheet as a card (0.7.7): at 390 it rises from the foot, the window's width; from 720px it is a card in the
   middle, 480px wide, clear of every edge, a full one min(720px, the window less 96px) tall, a short window too */
if (look("the sheet as a card (0.7.7): at 390 it rises from the foot, the window's")) {
  const got = {};
  for (const [width, height] of [[390, 844], [1180, 820], [1440, 900], [1180, 600]]) {
    const context = await browser.newContext({ viewport: { width, height } }), page = await context.newPage();
    await page.goto(URL + "work.html", { waitUntil: "load" });
    const key = height === 600 ? "short" : width;
    got[key] = await page.evaluate(async ([W, H]) => {
      const d = document.querySelector("dialog.amb-sheet"), read = () => { const r = d.getBoundingClientRect(); return { w: Math.round(r.width), left: Math.round(r.left - (W - r.width) / 2), top: Math.round(r.top), under: Math.round(H - r.bottom), h: Math.round(r.height) }; };
      d.showModal(); await new Promise((f) => setTimeout(f, 400)); const plain = read(); d.close();
      d.classList.add("amb-sheet--full"); d.showModal(); await new Promise((f) => setTimeout(f, 400)); const full = read(); d.close();
      return { plain, full };
    }, [width, height]);
    if (key === 1180) { await page.evaluate(() => { const d = document.querySelector("dialog.amb-sheet"); d.classList.remove("amb-sheet--full"); d.showModal(); }); await page.waitForTimeout(400); await page.screenshot({ path: resolve(SHOTS, "1180-sheet-card.jpg"), type: "jpeg", quality: 80 }); }
    await context.close();
  }
  const p = got[390], ok = p.plain.w === 390 && p.plain.under === 0 && [[1180, 820], [1440, 900], ["short", 600]].every(([w, h]) => { const g = got[w]; return g.plain.w === 480 && Math.abs(g.plain.left) <= 1 && g.plain.top > 0 && g.plain.under > 0 && g.full.w === 480 && g.full.h === Math.min(720, h - 96) && g.full.top > 0 && g.full.under > 0; });
  console.log(`  ${ok ? "ok  " : "FAIL"}  the sheet as a card: at 390 from the foot, ${p.plain.w}px; at 1180 and 1440 a card in the middle, ${got[1180].plain.w}px, a full one ${got[1180].full.h}, ${got[1440].full.h} and, in a window 600px tall, ${got.short.full.h}px tall${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "sheet card", ...got, pass: ok });
}
/* print, read from the page as the printer lays it out, on a device held to dark: the mode is
   light, the shell is no longer a window, the sheet is a table whose head is a header group, and
   the floating parts are gone. A PDF of the paper and of the deck goes to a folder outside the
   repo, to be read page by page; this repo keeps one format of each page. */
if (look("print, read from the page as the printer lays it out, on a device held to")) {
  /* 0.7.51: and the deck again with its shell held dark (0.7.50's exception), which prints dark: every
     slide on a ground that is not white, one page a slide. In both decks the flood is read in print,
     as drawn (floodCheck, above): each head's flood spans the room above the head and the head */
  const dir = mkdtempSync(resolve(tmpdir(), "amb-print-")), got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  for (const name of ["paper", "deck", "deck held dark"]) {
    const { context, page } = await open(1180, 820, 1, { colorScheme: "dark" }, URL + name.split(" ")[0] + ".html");
    if (name === "deck held dark") await page.evaluate(() => document.querySelector(".amb-shell").setAttribute("data-theme", "dark"));
    const pages = ((await page.pdf({ path: resolve(dir, name.replace(/ /g, "-") + ".pdf"), preferCSSPageSize: true, printBackground: true })).toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    await page.emulateMedia({ media: "print", colorScheme: "dark" });
    got[name] = await page.evaluate(() => {
      const css = (sel, p) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[p] : "none there"; };
      return { slides: document.querySelectorAll(".amb-slide").length, scheme: css(".amb-shell", "colorScheme"), shell: css(".amb-shell", "overflowY"), screen: css(".amb-screen", "position"), paper: css(".amb-paper", "display"), head: css(".amb-paper__head", "display"),
        slide: css(".amb-slide", "breakInside"), ground: css(".amb-paper, .amb-slide", "backgroundColor"), grounds: [...new Set([...document.querySelectorAll(".amb-slide")].map((s) => getComputedStyle(s).backgroundColor))] };
    });
    got[name].pages = pages;
    if (name !== "paper") {
      await page.setViewportSize({ width: 1180, height: Math.min(await page.evaluate(() => document.documentElement.scrollHeight), 12000) });
      await page.waitForTimeout(200);
      floodCheck("print, " + name, await page.evaluate(FLOOD), floodPng(await page.screenshot({ type: "png" })), "1 / 3", need);
    }
    await context.close();
  }
  const p = got.paper, d = got.deck, h = got["deck held dark"], dim = (c) => { const v = (/rgba?\(([^)]*)\)/.exec(c) || [0, "255,255,255"])[1].split(/[ ,/]+/).map(Number); return v[0] + v[1] + v[2] < 3 * 96; };
  need("the paper prints light: " + JSON.stringify(p), p.scheme === "light" && p.shell === "visible" && p.screen === "static" && p.paper === "table" && p.head === "table-header-group" && p.ground === "rgb(255, 255, 255)" && p.pages > 1);
  need("the deck prints light, a slide a page: " + JSON.stringify(d), d.scheme === "light" && d.slide === "avoid" && d.ground === "rgb(255, 255, 255)" && d.grounds.join() === "rgb(255, 255, 255)" && d.pages === d.slides);
  need("the deck held dark prints dark, every slide on a dark ground, a slide a page: " + JSON.stringify(h), h.scheme === "dark" && h.slide === "avoid" && h.grounds.length > 0 && h.grounds.every(dim) && h.pages === h.slides);
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  print, from a dark device: light, the shell unclipped, the sheet a table with its head a header group, the paper white, ${p.pages} pages of paper and ${d.slides} slides on ${d.pages} pages; held dark, ${h.slides} slides on ${h.pages} pages on ${h.grounds.join(" and ")}; in both decks each head on its flood and each break on its mesh, as printed. PDFs to read: ${dir}${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "print", ...got, pass: ok });
}
/* a document's contents: beside the body from 960px, a link goes to its section and takes the
   focus there, and the link of the section on screen is the one marked */
if (look("a document's contents: beside the body from 960px, a link goes to its")) {
  const { context, page } = await open(1180, 820, 1, {}, URL + "plan.html");
  const got = await page.evaluate(async () => {
    const links = [...document.querySelectorAll(".amb-contents__link")], screen = document.querySelector(".amb-screen");
    const first = links.filter((l) => l.hasAttribute("aria-current")).map((l) => l.getAttribute("href"));
    links[2].click();
    await new Promise((r) => setTimeout(r, 400));
    const sec = document.getElementById(links[2].getAttribute("href").slice(1));
    return { first, current: links.filter((l) => l.hasAttribute("aria-current")).map((l) => l.getAttribute("href")), want: links[2].getAttribute("href"),
      top: Math.round(sec.getBoundingClientRect().top - screen.getBoundingClientRect().top), focus: document.activeElement === sec, rail: getComputedStyle(document.querySelector(".amb-contents")).position };
  });
  const ok = got.first.length === 1 && got.current.length === 1 && got.current[0] === got.want && got.top >= 0 && got.top <= 48 && got.focus && got.rail === "sticky";
  console.log(`  ${ok ? "ok  " : "FAIL"}  contents: a link goes to its section and takes the focus there, and the section on screen is the one marked${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "contents", ...got, pass: ok });
  await context.close();
}

/* nesting: the nearest data-theme decides the mode and the nearest data-mood the colours, however
   they are nested. Each case: the device's scheme, data-theme on <html>, a chain of [theme, mood]
   elements from the outside in, and the mode and mood the innermost one must show. */
const NESTS = [
  ["light", "", [["", "flare"]], "light", "flare"],
  ["dark", "", [["", "flare"]], "dark", "flare"],
  ["dark", "", [["light", "flare"]], "light", "flare"],
  ["dark", "", [["light", ""], ["", "dusk"]], "light", "dusk"],
  ["light", "", [["dark", ""], ["", "dusk"]], "dark", "dusk"],
  ["light", "", [["light", ""], ["dark", "flare"]], "dark", "flare"],
  ["dark", "", [["light", ""], ["dark", ""], ["", "slate"]], "dark", "slate"],
  ["dark", "", [["dark", ""], ["light", ""], ["", "flare"]], "light", "flare"],
  ["light", "", [["", "flare"], ["dark", ""]], "dark", "flare"],
  ["dark", "", [["", "dusk"], ["light", ""]], "light", "dusk"],
  ["dark", "", [["light", "flare"], ["dark", ""]], "dark", "flare"],
  ["dark", "light", [["", "dusk"]], "light", "dusk"],
  ["light", "dark", [["light", "lagoon"]], "light", "lagoon"],
  ["light", "dark", [["", "slate"], ["light", ""], ["dark", "flare"]], "dark", "flare"],
];
const solved = JSON.parse(readFileSync(resolve(ROOT, "docs", "contrast.json"), "utf8")).moods;
const rgb = (h) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`;
let nestBad = 0, nested = false;
if (look("nesting: the nearest data-theme decides the mode and the nearest data-mood")) for (const device of ["light", "dark"]) {
  nested = true;
  const { context, page } = await open(390, 844, 1, { colorScheme: device });
  for (const [, rootTheme, chain, mode, mood] of NESTS.filter((n) => n[0] === device)) {
    const got = await page.evaluate(([theme, links]) => {
      const html = document.documentElement;
      if (theme) html.setAttribute("data-theme", theme); else html.removeAttribute("data-theme");
      let at = document.body, first = null;
      for (const [t, m] of links) {
        const el = document.createElement("div");
        if (t) el.setAttribute("data-theme", t);
        if (m) el.setAttribute("data-mood", m);
        at.appendChild(el);
        first = first || el;
        at = el;
      }
      const cs = getComputedStyle(at), out = { base: cs.getPropertyValue("--amb-base").trim(), ink: cs.color, accent: cs.getPropertyValue("--amb-accent").trim(), scheme: cs.colorScheme };
      first.remove();
      html.removeAttribute("data-theme");
      return out;
    }, [rootTheme, chain]);
    const t = solved[mood][mode].tokens, ok = got.base === rgb(t.base) && got.ink === rgb(t.ink) && got.accent === rgb(t.accent) && got.scheme === mode;
    if (!ok) { nestBad++; console.log(`  FAIL  nesting: device ${device}, html ${rootTheme || "unset"}, ${JSON.stringify(chain)} should be ${mode} ${mood}, got ${JSON.stringify(got)}`); }
  }
  await context.close();
}
if (nested) {
console.log(`  ${nestBad ? "FAIL" : "ok  "}  nesting: ${NESTS.length - nestBad} of ${NESTS.length} ways to nest a theme and a mood come out as the nearest of each`);
if (nestBad) failed++;
audits.push({ what: "nesting", cases: NESTS.length, wrong: nestBad });
}

/* said aloud: with two sheets stacked the words go into the one on top (the earlier in the markup,
   opened second), and words still waiting when a sheet closes are said in what is left open */
if (look("said aloud: with two sheets stacked the words go into the one on top (the")) {
  const { context, page } = await open(390, 844, 1);
  const got = await page.evaluate(async () => {
    const wait = (n) => new Promise((r) => setTimeout(r, n));
    const under = document.getElementById("sheet-code"), top = document.getElementById("sheet-actions");
    const said = (d) => { const r = d.querySelector(":scope > [data-amb-live]"); return r ? r.textContent : ""; };
    under.showModal(); top.showModal();
    self.Ambient.say("On top");
    await wait(150);
    const stacked = [said(top), said(under)];
    self.Ambient.say("Copied, then closed");
    top.close();
    await wait(250);
    const moved = [said(top), said(under)];
    under.close();
    await wait(100);
    return { order: top.compareDocumentPosition(under) & Node.DOCUMENT_POSITION_FOLLOWING ? "top is first in the markup" : "top is last in the markup", stacked, moved, after: [said(top), said(under)] };
  });
  const ok = got.order === "top is first in the markup" && got.stacked[0] === "On top" && got.stacked[1] === ""
    && got.moved[0] === "" && got.moved[1] === "Copied, then closed" && got.after.join("") === "";
  console.log(`  ${ok ? "ok  " : "FAIL"}  said aloud: the top sheet of two speaks, and words cut off by a close are said in the sheet under it${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "said aloud", ...got, pass: ok });
  await context.close();
}

/* questions that open (0.7.4): each row a tap target at the group's row height, the chevron turned on the
   open one, Enter opening the next and closing the first (one name), Space closing it, the answer under its
   question inside the group, and with reduced motion the chevron's turn running 0s */
if (look("questions that open (0.7.4): each row a tap target at the group's row")) {
  const got = {};
  for (const motion of ["no-preference", "reduce"]) {
    const { context, page } = await open(390, 844, 2, { reducedMotion: motion });
    const g = page.locator(".amb-settings", { has: page.locator(".amb-disclose") }).first();
    await g.scrollIntoViewIfNeeded();
    const read = () => g.evaluate((st) => [...st.querySelectorAll(".amb-disclose")].map((d) => { const s = d.querySelector("summary").getBoundingClientRect(), m = getComputedStyle(d.querySelector(".amb-disclose__mark")); return { open: d.open, h: Math.round(s.height), turn: m.transform, dur: m.transitionDuration }; }));
    const before = await read();
    await g.locator("summary").nth(1).focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(250);
    const entered = await read();
    const inside = await g.evaluate((st) => { const l = st.querySelector(".amb-settings__list").getBoundingClientRect(), t = [...st.querySelectorAll(".amb-disclose[open] > .amb-disclose__text")].map((p) => p.getBoundingClientRect()); return t.length > 0 && t.every((r) => r.left >= l.left && r.right <= l.right && r.bottom <= l.bottom); });
    if (motion === "no-preference") await g.screenshot({ path: resolve(SHOTS, "390-disclose.jpg"), type: "jpeg", quality: 85 });
    await page.keyboard.press("Space");
    await page.waitForTimeout(250);
    const spaced = await read();
    got[motion] = { before, entered, spaced, inside };
    await context.close();
  }
  {
    const { context, page } = await open(320, 700, 2);
    const g = page.locator(".amb-settings", { has: page.locator(".amb-disclose") }).first();
    await g.evaluate((st) => { const s = st.querySelectorAll(".amb-setting__name")[1]; s.textContent = "Can a customer change an order after you have agreed it with them?"; });
    got.narrow = await g.evaluate((st) => [...st.querySelectorAll(".amb-disclose > summary")].map((s) => { const r = s.getBoundingClientRect(), m = s.querySelector(".amb-disclose__mark").getBoundingClientRect(), n = s.querySelector(".amb-setting__name").getBoundingClientRect(); return { right: Math.round(r.right - m.right), beside: m.left >= n.right - 1 }; }));
    await context.close();
  }
  const a = got["no-preference"], b = got.reduce, turned = (x) => x.turn !== "none";
  const ok = a.before.every((r) => r.h >= 44) && a.before[0].open && turned(a.before[0]) && !turned(a.before[1])
    && !a.entered[0].open && a.entered[1].open && turned(a.entered[1]) && !a.spaced[1].open && a.inside
    && a.before[0].dur !== "0s" && b.before.every((r) => r.dur === "0s") && b.entered[1].open && got.narrow.every((r) => r.right <= 1 && r.beside);
  console.log(`  ${ok ? "ok  " : "FAIL"}  questions that open: rows ${a.before.map((r) => r.h).join(", ")}px, the open one's chevron turned, Enter opens the next and closes the first, Space closes it, the answer inside its group, the chevron beside a long question at 320px, still with reduced motion${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "disclose", ...got, pass: ok });
}

/* 0.7.41: a row's second line under its value (G15), in the Parts' group of rows that open (Watching), whose two rows carry a figure and
   a word under it ("MYR 1,200", "measured": one open, one shut), at 320 and 390 by touch and at 1180 by mouse in Edge and at 390 by touch
   in WebKit, light and dark. The value holds its words whole (no shrink, no wrap: its computed flex and white-space), the figure stands
   on one line and the word under it as a block of its own, in the footnote size (12px or more), weight 500, a line of 1.35 and the second
   ink at 4.5:1 on the ground drawn under it; the name stays clear of the value and the value of the chevron, which ends the row; a row is
   still 56px; at 320 and 390 a figure of twenty-four characters is whole and clear of the name and the chevron; and, under the 20rem container
   query, a value in a row that does not open, given the same word, stands under its name, left aligned and whole; no page error. A
   failing case is named.
   M1 (the review's): under 20rem (320px at 100% text, 640px at 200%) every row with a sub line, one that opens, a button with an arrow and a
   plain one, stacks the figure under its name with the chevron or arrow at the row's end, centred on both lines, and above 20rem it stays beside
   the name; and the group, its list and every row stay inside their place at 320 and 360, at 100% and 200% text, in Edge and WebKit, with the
   specimen's figure, a figure of MYR 12,670.00 and a figure of twenty-four characters (not at 360 and 100%, where a row beside its name holds
   a figure of sixteen at most: the name's own longest word would run into it): nothing spills out of the group, the list or a row, the value and
   the chevron are inside the row, the name's words are inside the name's box and the value is whole in its own box */
if (look("0.7.41: a row's second line under its value (G15), in the Parts' group of")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const rgba = (c) => { const a = c.match(/[\d.]+/g).map(Number); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const seen = (fg, bg) => { const f = rgba(fg), b = rgba(bg), m = (x, y) => Math.round(x * f.a + y * (1 - f.a)); return `rgb(${m(f.r, b.r)}, ${m(f.g, b.g)}, ${m(f.b, b.b)})`; };
  const wk = await webkit.launch();
  /* each row of the group as it is drawn now: the boxes of the name, the value, its figure (how many lines its words fill), its sub line
     and the chevron, what the value and the sub compute to, and the ground under the sub */
  const read = (g) => g.evaluate((st) => [...st.querySelectorAll(".amb-setting__value:has(> .amb-setting__sub)")].map((v) => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, cs = (e) => getComputedStyle(e);
    const row = v.parentElement, sub = v.querySelector(".amb-setting__sub"), name = row.querySelector(".amb-setting__name"), mk = row.querySelector(".amb-disclose__mark"), fig = [...v.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    const range = document.createRange(); range.selectNodeContents(fig);
    const ground = (el) => { for (let n = el; n; n = n.parentElement) { const c = cs(n).backgroundColor, a = c.match(/[\d.]+/g).map(Number); if (a.length < 4 || a[3] > 0) return c; } return "rgb(255, 255, 255)"; };
    return { word: sub.textContent.trim(), figure: fig.textContent.trim(), row: R(row), name: R(name), value: R(v), sub: R(sub), figureLines: range.getClientRects().length, figB: range.getBoundingClientRect().bottom, mark: mk ? R(mk) : null, whole: v.scrollWidth <= v.clientWidth + 1,
      grow: cs(v).flexGrow, shrink: cs(v).flexShrink, wrap: cs(v).whiteSpace, maxW: cs(v).maxWidth, display: cs(sub).display, size: parseFloat(cs(sub).fontSize), weight: cs(sub).fontWeight, lh: parseFloat(cs(sub).lineHeight), ink: cs(sub).color, ground: ground(sub) };
  }));
  const kits = [["edge", 320, "light"], ["edge", 390, "light"], ["edge", 390, "dark"], ["edge", 1180, "light"], ["edge", 1180, "dark"], ["webkit", 390, "light"]];
  for (const [kit, w, scheme] of kits) {
    const K = `${w} ${kit} ${scheme}`, touch = w < 500, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const g = page.locator(".amb-settings", { has: page.locator(".amb-setting__sub") }).first();
    await g.evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); });
    const rows = await read(g);
    got[K] = { rows };
    need(K + ": two rows carry a sub line", rows.length === 2);
    const opens = await g.evaluate((st) => [...st.querySelectorAll(".amb-disclose")].map((d) => d.open));
    need(K + ": one row stands open and one shut", opens.length === 2 && opens[0] !== opens[1]);
    rows.forEach((r, i) => {
      const at = `${K} row ${i + 1} (${r.figure} ${r.word})`;
      need(at + ": the value is not let to shrink or grow", r.grow === "0" && r.shrink === "0");
      need(at + ": the value keeps its words whole (white-space nowrap; normal under 20rem, where only a figure wider than the row wraps, at its spaces)", r.wrap === (w <= 320 ? "normal" : "nowrap"));
      need(at + ": the figure stands on one line", r.figureLines === 1);
      need(at + ": the word is a block of its own under the figure", r.display === "block" && r.sub.t >= r.figB - 1);
      need(at + ": the word is 12px or more", r.size >= 12);
      need(at + ": the word is weight 500 on a line of 1.35", r.weight === "500" && Math.abs(r.lh - r.size * 1.35) < 0.1);
      need(at + ": the word's ink is 4.5:1 on its ground, " + ratio(seen(r.ink, r.ground), r.ground).toFixed(2), ratio(seen(r.ink, r.ground), r.ground) >= 4.5);
      need(at + ": the name is clear of the value, beside it above 20rem and over it under 20rem", w <= 320 ? r.value.t >= r.name.b - 1 && Math.abs(r.value.l - r.name.l) <= 1 : r.name.r <= r.value.l + 0.5 && r.value.t < r.name.b);
      need(at + ": the chevron ends the row, centred on its lines", !!r.mark && r.row.r - r.mark.r <= 1 && Math.abs((r.mark.t + r.mark.b) / 2 - (r.row.t + r.row.b) / 2) <= 2);
      need(at + ": the value is clear of the chevron", !!r.mark && r.value.r <= r.mark.l + 0.5);
      need(at + ": the row is 56px or more and the sub line is inside it", r.row.h >= 55.5 && r.sub.b <= r.row.b + 0.5);
      need(at + ": the value is whole, not clipped or run over", r.whole);
    });
    if (w <= 390) {
      /* a phone: a figure of twenty-four characters is whole, on one line, clear of the name and the chevron (at 390 the value's 55% of the row would run over) */
      await g.evaluate((st) => { const v = st.querySelectorAll(".amb-setting__value:has(> .amb-setting__sub)")[1]; [...v.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()).textContent = "MYR 1,234,567,890,123.00"; });
      const wide = (await read(g))[1];
      got[K].wide = wide;
      need(K + " a wide figure: on one line", wide.figureLines === 1);
      need(K + " a wide figure: whole in its own box (no max-width of 55% to run over)", wide.whole && wide.maxW === "none");
      need(K + " a wide figure: clear of the name and of the chevron", (w <= 320 ? wide.value.t >= wide.name.b - 1 : wide.name.r <= wide.value.l + 0.5) && wide.value.r <= wide.mark.l + 0.5);
    }
    if (w === 320) {
      /* under the 20rem container query: a row that does not open, given the same word, puts the value under its name, left aligned */
      const stacked = await page.locator(".amb-settings", { has: page.locator(".amb-setting__name", { hasText: "Placed by" }) }).first().evaluate((st) => {
        const row = [...st.querySelectorAll("div.amb-setting")].find((r) => r.querySelector(".amb-setting__name").textContent.includes("Placed by")), v = row.querySelector(".amb-setting__value");
        const s = document.createElement("span"); s.className = "amb-setting__sub"; s.textContent = "measured"; v.append(s);
        const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width }; };
        return { name: R(row.querySelector(".amb-setting__name")), value: R(v), row: R(row), whole: v.scrollWidth <= v.clientWidth + 1, align: getComputedStyle(v).textAlign };
      });
      got[K].stacked = stacked;
      need(K + " under 20rem a value with a word stands under its name, left aligned", stacked.value.t >= stacked.name.b - 1 && Math.abs(stacked.value.l - stacked.name.l) <= 1 && /^(left|start)$/.test(stacked.align));
      need(K + " under 20rem that value is whole and inside its row", stacked.whole && stacked.value.r <= stacked.row.r + 0.5);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  /* M1: a group with sub lines in it, as it is drawn: what spills out of the group, its list and each row, and where the name, the value and the
     chevron stand against the row */
  const place = (st) => st.evaluate((g) => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, cs = (e) => getComputedStyle(e);
    const par = g.parentElement, pc = cs(par), pr = R(par), list = g.querySelector(".amb-settings__list");
    return { vw: document.documentElement.clientWidth, group: R(g), spill: g.scrollWidth - g.clientWidth, list: R(list), listSpill: list.scrollWidth - list.clientWidth, placeL: pr.l + parseFloat(pc.paddingLeft) + parseFloat(pc.borderLeftWidth), placeR: pr.r - parseFloat(pc.paddingRight) - parseFloat(pc.borderRightWidth),
      rows: [...g.querySelectorAll(".amb-setting")].filter((r) => r.querySelector(".amb-setting__sub")).map((row) => {
        const v = row.querySelector(".amb-setting__value"), name = row.querySelector(".amb-setting__name"), mk = row.querySelector(":scope > .amb-icon");
        return { what: name.textContent.trim(), tag: row.tagName.toLowerCase(), row: R(row), rowSpill: row.scrollWidth - row.clientWidth, name: R(name), nameSpill: name.scrollWidth - name.clientWidth, value: R(v), valueSpill: v.scrollWidth - v.clientWidth, mark: mk ? R(mk) : null };
      }) };
  });
  const FIGS = ["MYR 1,200", "MYR 12,670.00", "MYR 1,234,567,890,123.00"];
  for (const [kit, w, pct] of [["edge", 320, 100], ["edge", 320, 200], ["edge", 360, 100], ["edge", 360, 200], ["webkit", 320, 100], ["webkit", 320, 200], ["webkit", 360, 100], ["webkit", 360, 200]]) {
    const K = `${w} ${kit} ${pct}% text`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: true, isMobile: true }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    if (pct !== 100) await page.evaluate((p) => { document.documentElement.style.fontSize = p + "%"; }, pct);
    /* the two rows that do not open get a word too: the button with an arrow and the plain row */
    await page.evaluate(() => { for (const t of ["Delivery window", "Placed by"]) { const row = [...document.querySelectorAll(".amb-setting")].find((r) => r.querySelector(".amb-setting__name")?.textContent.includes(t)), v = row.querySelector(".amb-setting__value"), s = document.createElement("span"); s.className = "amb-setting__sub"; s.textContent = "measured"; v.append(s); } });
    const stack = w <= 20 * 16 * pct / 100;
    for (const fig of FIGS) {
      if (fig.length > 20 && w === 360 && pct === 100) continue;
      for (const st of [page.locator(".amb-settings", { has: page.locator(".amb-disclose .amb-setting__sub") }).first(), page.locator(".amb-settings", { has: page.locator(".amb-setting__name", { hasText: "Placed by" }) }).first()]) {
        await st.evaluate((g, f) => { for (const v of g.querySelectorAll(".amb-setting__value:has(> .amb-setting__sub)")) { const t = [...v.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (t) t.textContent = f; } }, fig);
        const g = await place(st), at = `${K}, ${g.rows.some((r) => r.tag === "summary") ? "the group that opens" : "the group of plain rows"}, ${fig}`;
        got["inside " + at] = g;
        need(at + ": nothing spills out of the group", g.spill <= 1);
        need(at + ": the group is inside its place and the window", g.group.l >= g.placeL - 0.5 && g.group.r <= g.placeR + 0.5 && g.group.r <= g.vw + 0.5);
        need(at + ": the list is inside the group, nothing spilling out of it", g.list.r <= g.group.r + 0.5 && g.listSpill <= 1);
        g.rows.forEach((r) => {
          const on = at + " (" + r.what + ")";
          need(on + ": nothing runs past the row's end", r.rowSpill <= 1 && r.row.r <= g.list.r + 0.5);
          need(on + ": the value and the chevron are inside the row", r.value.l >= r.row.l - 0.5 && r.value.r <= r.row.r + 0.5 && (!r.mark || (r.mark.r <= r.row.r + 0.5 && r.value.r <= r.mark.l + 0.5)));
          need(on + ": the name's words are inside its box", r.nameSpill <= 1);
          need(on + ": the value is whole in its own box", r.valueSpill <= 1);
          need(on + ": " + (stack ? "under 20rem the value stands right under its name, left aligned" : "above 20rem the value stands beside its name"), stack ? r.value.t >= r.name.b - 1 && r.value.t - r.name.b <= 2 && Math.abs(r.value.l - r.name.l) <= 1 : r.name.r <= r.value.l + 0.5 && r.value.t < r.name.b);
          if (r.mark) need(on + ": the arrow ends the row" + (stack ? ", centred on both lines, 12px clear of the words" : ""), r.row.r - r.mark.r <= 1 && (!stack || (Math.abs((r.mark.t + r.mark.b) / 2 - (r.row.t + r.row.b) / 2) <= 2 && r.mark.l - Math.max(r.name.r, r.value.r) >= 11.5)));
        });
      }
    }
    /* a name that is one long word: the group's one column stays where it is (an auto column grew to the word's width, and the list past the group) */
    const lone = page.locator(".amb-settings", { has: page.locator(".amb-setting__name", { hasText: "Placed by" }) }).first();
    await lone.evaluate((g) => { g.querySelector(".amb-setting__name").textContent = "Reconciliationreconciliationreconciliation"; });
    const lw = await place(lone);
    need(K + ", a name of one long word: the list stays inside the group and the group inside its place", lw.list.r <= lw.group.r + 0.5 && lw.group.l >= lw.placeL - 0.5 && lw.group.r <= lw.placeR + 0.5 && lw.group.r <= lw.vw + 0.5);
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a row's second line (G15): the figure whole on one line and its word under it, 12px or more, weight 500 and 4.5:1, the name clear of the value and the value of the chevron, a figure of twenty-four characters whole at 320 and 390, the value under its name under 20rem, the group, its list and every row inside their place at 320 and 360 at 100% and 200% text, at 320, 390 and 1180 in Edge and at 390 in WebKit${ok ? "" : " " + bad.join("; ")}`);
  if (!ok) failed++;
  audits.push({ what: "a row's second line (G15)", ...got, pass: ok });
}

/* 0.7.41: a row whose answer holds a list and pills (G13), in the Parts' group Watching (amb-settings--wide): its first row stands open
   on two paragraphs, a list of two items and two small quiet pills, its second row shut on a paragraph, a list and one pill, at 320 and
   390 by touch and at 1180 by mouse in Edge and at 390 by touch in WebKit, light and dark. A tap or a click opens a row and shuts it
   again (the answer drawn, then not); in each open answer the paragraphs, the list and the pills stand in that order, all inside the
   group's box; the list is the answer's own size (15px), line 1.45, the paragraphs' ink, with no padding of its own and the measure of its
   place; each pill is 44px tall, stands at the answer's start as wide as its words and the last stands 12px clear of the row's end (the
   body's foot); the group's max-width is the measure of its place (the token as that place sets it: 720px by default, 1080px in the
   Parts' wide wrap, which no place of the specimen is wide enough to reach), it fills a place narrower than that and at 1180 stands
   wider than the plain group (576px) beside it; no page error. A failing case is named.
   L2 (the review's): a row's answer lines up with a plain answer in the group beside it (its words start straight under the question and end 24px short
   of the row's end), and its pills are a wrapping row with 8px between them, side by side where they fit and the next under the first where they do not.
   L1 (the review's): the group stops at 720px whatever the place's measure (1080px in the Parts' wide wrap: 1014px at 1440 was about 720px of empty row
   between a name and its figure), so at 1440 it is 720px and the place's own measure rules only where it is narrower; and the answer's list stands in
   prose's measure, 60ch at its own size, never the place's, so at 1180 and 1440 it is narrower than the paragraphs over it */
if (look("0.7.41: a row whose answer holds a list and pills (G13), in the Parts'")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  /* the open rows of the group as they are drawn now: the boxes of the group, its list, each answer's body, paragraphs, list and pills */
  const read = (g) => g.evaluate((st) => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, cs = (e) => getComputedStyle(e);
    const ch60 = (el) => { const d = document.createElement("div"); d.style.width = "60ch"; el.append(d); const w = d.getBoundingClientRect().width; d.remove(); return w; };
    const box = st.querySelector(".amb-settings__list"), help = [...document.querySelectorAll(".amb-settings")].find((x) => x !== st && x.querySelector(".amb-disclose") && !x.classList.contains("amb-settings--wide"));
    return { group: R(st), box: R(box), plain: help ? R(help) : null, plainAns: (() => { const pd = help && help.querySelector(".amb-disclose[open]"), pp = pd && pd.querySelector(":scope > .amb-disclose__text"), ps = pd && pd.querySelector(":scope > summary"); return pp ? { top: pp.getBoundingClientRect().top - ps.getBoundingClientRect().bottom, endGap: pd.getBoundingClientRect().right - (pp.getBoundingClientRect().right - parseFloat(cs(pp).paddingRight)) } : null; })(), wide: st.classList.contains("amb-settings--wide"), vw: document.documentElement.clientWidth, place: st.parentElement.clientWidth - parseFloat(cs(st.parentElement).paddingLeft) - parseFloat(cs(st.parentElement).paddingRight), measure: parseFloat(cs(st).getPropertyValue("--amb-measure")), maxW: cs(st).maxWidth, rows: [...st.querySelectorAll(".amb-disclose")].map((d) => {
      const body = d.querySelector(":scope > .amb-disclose__body"), drawn = !!body && (body.checkVisibility ? body.checkVisibility() : body.getClientRects().length > 0);
      if (!body || !drawn) return { open: d.open, drawn, row: R(d), body: null, bodyFoot: "", texts: [], textInk: "", prose: null, proseSize: 0, proseLh: 0, proseInk: "", proseMax: "", prose60: 0, prosePad: [], items: [], pills: [] };
      const texts = [...body.querySelectorAll(":scope > .amb-disclose__text")], prose = body.querySelector(":scope > .amb-prose"), pills = [...body.querySelectorAll(":scope > .amb-pill")], items = prose ? [...prose.querySelectorAll("li")] : [];
      const ul = prose ? prose.querySelector(":scope > ul") : null;
      return { open: d.open, drawn, row: R(d), sum: R(d.querySelector(":scope > summary")), body: R(body), bodyFoot: cs(body).paddingBottom, bodyPad: [cs(body).paddingTop, cs(body).paddingRight], textPadR: texts.length ? parseFloat(cs(texts[0]).paddingRight) : 0, ul: ul ? R(ul) : null, texts: texts.map(R), textInk: texts.length ? cs(texts[0]).color : "", prose: prose ? R(prose) : null, proseSize: prose ? parseFloat(cs(prose).fontSize) : 0, proseLh: prose ? parseFloat(cs(prose).lineHeight) : 0, proseInk: prose ? cs(prose).color : "",
        proseMax: ul ? cs(ul).maxWidth : "", prose60: prose ? ch60(prose) : 0, prosePad: prose ? [cs(prose).paddingLeft, cs(prose).paddingRight] : [], items: items.map(R), pills: pills.map((p) => ({ ...R(p), tag: p.tagName.toLowerCase(), href: p.getAttribute("href") })) };
    }) };
  });
  const kits = [["edge", 320, "light"], ["edge", 390, "light"], ["edge", 390, "dark"], ["edge", 1180, "light"], ["edge", 1180, "dark"], ["edge", 1440, "light"], ["webkit", 390, "light"]];
  for (const [kit, w, scheme] of kits) {
    const K = `${w} ${kit} ${scheme}`, touch = w < 500, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const g = page.locator(".amb-settings", { has: page.locator(".amb-disclose__body") }).first();
    await g.evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "start" }); });
    const press = async (i) => { const s = g.locator(".amb-disclose > summary").nth(i); if (touch) await s.tap(); else await s.click(); await page.waitForTimeout(150); };
    const start = await read(g);
    need(K + ": the group takes amb-settings--wide", start.wide);
    need(K + ": two rows, the first open and the second shut", start.rows.length === 2 && start.rows[0].open && !start.rows[1].open && start.rows[0].drawn && !start.rows[1].drawn);
    /* a tap shuts the open row (its answer is not drawn) and a second tap opens it again; the shut row opens too */
    await press(0);
    const shut = await read(g);
    await press(0);
    const again = await read(g);
    await press(1);
    const second = await read(g);
    got[K] = { start, shut, again, second };
    need(K + ": a tap shuts the open row, its answer not drawn", !shut.rows[0].open && !shut.rows[0].drawn);
    need(K + ": a second tap opens it again and its answer is drawn", again.rows[0].open && again.rows[0].drawn && !again.rows[1].open && !again.rows[1].drawn);
    need(K + ": opening the second row shuts the first (they share a name) and draws its answer", second.rows[1].open && second.rows[1].drawn && !second.rows[0].open && !second.rows[0].drawn);
    const both = again;
    /* the group's width: as wide as the measure where the place allows, never wider than the place */
    need(K + ": the group is no wider than the window", both.group.r <= both.vw + 0.5 && both.group.l >= -0.5);
    need(K + ": the group's max-width is 720px, or the place's measure of " + both.measure + "px where that is less (it is " + both.maxW + ")", both.maxW === Math.min(both.measure, 720) + "px");
    need(K + ": the group is as wide as its place allows, 720px at most (" + Math.round(both.group.w) + "px of " + Math.round(Math.min(both.measure, 720, both.place)) + "px)", Math.abs(both.group.w - Math.min(both.measure, 720, both.place)) <= 1);
    need(K + ": the group is never wider than 720px, whatever the place's measure of " + both.measure + "px (it is " + Math.round(both.group.w) + "px)", both.group.w <= 720.5);
    /* a narrow wrap (a place whose measure is 440px) holds the group to 440px: the cap is the least of the place's measure and 720px */
    const narrow = await g.evaluate((st) => { const par = st.parentElement; par.style.setProperty("--amb-measure", "440px"); const r = { w: st.getBoundingClientRect().width, max: getComputedStyle(st).maxWidth }; par.style.removeProperty("--amb-measure"); return r; });
    need(K + ": in a place whose measure is 440px the group's max-width is 440px and it is no wider (" + narrow.max + ", " + Math.round(narrow.w) + "px)", narrow.max === "440px" && narrow.w <= 440.5 && (w < 1180 || Math.abs(narrow.w - 440) <= 1));
    if (w >= 1180 && both.plain) { need(K + ": the plain group beside it stays at 36rem (" + Math.round(both.plain.w) + "px)", Math.abs(both.plain.w - 576) <= 1); need(K + ": the group is wider than the plain group beside it (" + Math.round(both.group.w) + "px, " + Math.round(both.plain.w) + "px)", both.group.w > both.plain.w + 100); }
    else if (both.plain) need(K + ": a narrow place gives the group its width (" + Math.round(both.group.w) + "px, the plain group's " + Math.round(both.plain.w) + "px)", Math.abs(both.group.w - both.plain.w) <= 1);
    [again.rows[0], second.rows[1]].forEach((r, i) => {
      const X = i ? second : again, at = `${K} row ${i + 1}`, inside = (b) => b.l >= X.box.l - 0.5 && b.r <= X.box.r + 0.5 && b.b <= X.box.b + 0.5;
      need(at + ": the answer is inside the group's box", !!r.body && inside(r.body));
      need(at + ": a paragraph, then the list, then the pills, in that order", !!r.body && r.texts.length >= 1 && !!r.prose && r.pills.length >= 1 && r.texts.every((t, j) => j === 0 || t.t >= r.texts[j - 1].b - 1) && r.prose.t >= r.texts[r.texts.length - 1].b - 1 && r.pills[0].t >= r.prose.b - 1 && r.pills.every((p, j) => j === 0 || p.t >= r.pills[j - 1].b - 0.5 || (Math.abs(p.t - r.pills[j - 1].t) <= 1 && p.l >= r.pills[j - 1].r - 0.5)));
      need(at + ": the list and every item are inside the group's box", !!r.prose && inside(r.prose) && r.items.length >= 1 && r.items.every(inside));
      need(at + ": the list is the answer's size, 15px, line 1.45", !!r.prose && r.proseSize === 15 && Math.abs(r.proseLh - 15 * 1.45) < 0.1);
      need(at + ": the list is in the paragraphs' ink", !!r.prose && r.proseInk === r.textInk);
      need(at + ": the list has no padding of its own", !!r.prose && r.prosePad.every((p) => p === "0px"));
      need(at + ": the list has prose's measure, 60ch (" + Math.round(r.prose60) + "px), never the place's (its max-width is " + r.proseMax + ")", !!r.ul && /px$/.test(r.proseMax) && Math.abs(parseFloat(r.proseMax) - r.prose60) <= 0.5 && r.ul.w <= r.prose60 + 0.5);
      need(at + ": where the paragraphs are wider than 60ch the list is narrower than they are", !!r.ul && r.texts.length > 0 && (r.texts[0].w <= r.prose60 + 50 || r.ul.w < r.texts[0].w - 50));
      need(at + ": every pill is 44px or more tall and inside the group's box", r.pills.length >= 1 && r.pills.every((p) => p.h >= 44 && p.h <= 60 && inside(p)));
      need(at + ": the first pill stands at the answer's start, as wide as its words", r.pills.length > 0 && Math.abs(r.pills[0].l - r.body.l) <= 1 && r.pills.every((p) => w < 1180 || p.w < r.body.w - 40));
      need(at + ": the pills are a wrapping row, 8px apart: side by side where they fit, the next at the start 8px under where they do not", r.pills.every((p, j) => { if (!j) return true; const q = r.pills[j - 1], room = r.body.r - parseFloat(r.bodyPad[1]); return q.r + 8 + p.w <= room + 0.5 ? Math.abs(p.t - q.t) <= 1 && Math.abs(p.l - q.r - 8) <= 1 : p.t - q.b >= 7 && p.t - q.b <= 9 && Math.abs(p.l - r.body.l) <= 1; }));
      need(at + ": two pills share a line from 390px, where both fit", r.pills.length < 2 || w < 390 || Math.abs(r.pills[1].t - r.pills[0].t) <= 1);
      need(at + ": the pills are a link with an href and a button", r.pills.every((p) => (p.tag === "a" ? !!p.href : p.tag === "button")));
      need(at + ": the body's foot is 12px", r.bodyFoot === "12px");
      need(at + ": the body has no room over its words and 24px at their end, as a plain answer has", r.bodyPad[0] === "0px" && r.bodyPad[1] === "24px");
      need(at + ": the answer starts straight under its question, as a plain answer does (" + (X.plainAns ? Math.round(X.plainAns.top) : "none") + "px)", !!X.plainAns && Math.abs(r.texts[0].t - r.sum.b) <= 0.5 && Math.abs(r.texts[0].t - r.sum.b - X.plainAns.top) <= 0.5);
      need(at + ": its words end 24px short of the row's end, as a plain answer's do", !!X.plainAns && Math.abs(r.row.r - (r.texts[0].r - r.textPadR) - 24) <= 1 && Math.abs(r.row.r - (r.texts[0].r - r.textPadR) - X.plainAns.endGap) <= 1);
      need(at + ": the last pill stands 12px clear of the row's end", r.pills.length > 0 && r.row.b - r.pills[r.pills.length - 1].b >= 11.5);
    });
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a row whose answer holds a list and pills (G13): a paragraph, a list in the measure at the answer's size and ink, and small pills 44px tall at the answer's start, all inside the group's box, 12px clear of the row's end, the group's max-width 720px at most (the place's measure only where less) and as wide as the place allows, the list prose's 60ch, the answer lined up with a plain one and its pills a wrapping row, at 320, 390, 1180 and 1440 in Edge and at 390 in WebKit${ok ? "" : " " + bad.join("; ")}`);
  if (!ok) failed++;
  audits.push({ what: "a row whose answer holds a list and pills (G13)", ...got, pass: ok });
}

/* 0.7.42: a row of fields with one action (G21), the Parts' Row of fields (two steppers, a figure field and one quiet Reset), at 320 and 390 by
   touch and at 1180 and 1440 by mouse in Edge and at 390 by touch in WebKit, then the row held to widths of its own (150, 240, 319, 395, 396,
   599, 600, 803, 804 and 1100px) in Edge at 1440 and in WebKit at 390, each read as it stands and with the third field's label made long
   enough to wrap. Each: the group has its role and its name and holds three fields, then the Reset last; the fields share a line where 12rem
   each fits (the columns are the row's width over 204px, at most four, at least one: one column under 396px, and a row narrower than 12rem
   still holds one without leaving it) and wrap where not; every track is as wide as the others, a field is its track's width, the gaps are
   12px both ways; the Reset is as wide as its words and stands at the start of its cell, which is the row's start on a line of its own or
   the end of the last line; no field or control passes the row's edge; the controls of a shared line end within 1px of each other, and still
   do with a label that wraps (that field lifts, the controls do not); every control is 44px each way or more and a stepper's circles are the
   pill's height at every width; no page error. And (the review's M1) at each of the five: the Reset drawn from the first draw with
   aria-disabled="true", dimmed, whole once "false", and the row and every field where they were when it goes live and back. A failing case is named */
if (look("0.7.42: a row of fields with one action (G21), the Parts' Row of fields")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  const LONG = "Running costs, MYR a month, before any tax, any levy and any rent paid ahead of the month";
  /* the row as it is drawn now: its boxes, its controls, its tracks (the resolved columns and rows) and the gaps */
  const read = (row) => row.evaluate((r) => {
    const R = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; }, cs = getComputedStyle(r);
    const kids = [...r.children].map((k) => {
      const act = k.classList.contains("amb-fields__act"), c = act ? k : k.querySelector(".amb-stepper, .amb-input, select"), lab = k.querySelector(".amb-field__label");
      return { act, box: R(k), ctl: R(c), label: lab ? R(lab) : null };
    });
    const controls = [...r.querySelectorAll("button, input, select")].map((c) => ({ ...R(c), circle: c.classList.contains("amb-circle") }));
    return { row: R(r), kids, controls, cols: cs.gridTemplateColumns.split(" ").map(parseFloat), rows: cs.gridTemplateRows.split(" ").map(parseFloat), gap: parseFloat(cs.columnGap), rgap: parseFloat(cs.rowGap),
      pill: parseFloat(cs.getPropertyValue("--amb-pill-h")), space: parseFloat(cs.getPropertyValue("--amb-space-3")), role: r.getAttribute("role"), name: r.getAttribute("aria-label"), classes: [...r.children].map((k) => k.className), sw: r.scrollWidth, cw: r.clientWidth, vw: document.documentElement.clientWidth };
  });
  const widen = (row, text) => row.evaluate((r, t) => { const l = r.querySelector('label[for="plan-run"]'); if (t === null) { l.textContent = l.getAttribute("data-was") || l.textContent; } else { l.setAttribute("data-was", l.getAttribute("data-was") || l.textContent); l.textContent = t; } }, text);
  const check = (K, X, base, forced, long) => {
    const { row, kids, controls, cols, rows, gap, rgap, pill, space } = X, W = row.w, at = `${K}${long ? " with a long label" : ""}`;
    const n = Math.min(kids.length, Math.max(1, Math.floor((W + gap) / (192 + gap)))), live = cols.filter((c) => c > 0.01), track = (W - (live.length - 1) * gap) / live.length;
    const edges = []; let y = row.t; for (const h of rows) { edges.push([y, y + h]); y += h + rgap; }
    const line = (k) => { const c = (k.box.t + k.box.b) / 2; return edges.findIndex(([a, b]) => c >= a - 0.5 && c <= b + 0.5); };
    const lines = kids.map(line), count = (i) => lines.filter((x) => x === i).length, act = kids[kids.length - 1], fields = kids.slice(0, -1), last = rows.length - 1;
    need(at + ": three fields then the Reset, last", kids.length === 4 && X.classes.slice(0, 3).every((c) => c.split(" ").includes("amb-field")) && X.classes[3].split(" ").includes("amb-fields__act") && fields.every((k) => !k.act) && act.act);
    need(at + ": the group's role and name", X.role === "group" && !!X.name);
    need(at + ": " + n + " column" + (n > 1 ? "s" : "") + " where the row is " + Math.round(W) + "px (" + live.length + ")", live.length === n);
    need(at + ": " + n + " on the first line (" + count(0) + ")", count(0) === n);
    need(at + ": every track is as wide as the others, " + Math.round(track) + "px (" + live.map(Math.round).join(", ") + ")", live.every((c) => Math.abs(c - track) <= 0.6));
    need(at + ": each field is its track's width", fields.every((k) => Math.abs(k.box.w - track) <= 0.6));
    need(at + ": the gaps are 12px, the token (" + gap + ", " + rgap + ")", space === 12 && gap === space && rgap === space);
    for (let i = 0; i < lines.length - 1; i++) if (lines[i + 1] === lines[i]) need(at + ": 12px between " + (i + 1) + " and " + (i + 2) + " on a line", Math.abs(kids[i + 1].box.l - kids[i].box.r - space) <= 0.6);
    for (let i = 0; i < rows.length - 1; i++) {
      const above = Math.max(...kids.filter((_, j) => lines[j] === i).map((k) => k.box.b)), below = Math.min(...kids.filter((_, j) => lines[j] === i + 1).map((k) => k.box.t));
      need(at + ": 12px between line " + (i + 1) + " and line " + (i + 2) + " (" + (below - above).toFixed(1) + ")", Math.abs(below - above - space) <= 0.6);
    }
    const others = kids.filter((k, j) => lines[j] === lines[kids.length - 1] && k !== act), cell = row.l + others.length * (track + gap);
    need(at + ": the Reset is on the last line", lines[kids.length - 1] === last);
    need(at + ": the Reset stands at the start of its cell, " + (others.length ? "after the " + others.length + " field" + (others.length > 1 ? "s" : "") + " of the last line" : "at the row's start on a line of its own"), Math.abs(act.box.l - cell) <= 0.6 && others.every((k) => k.box.r < act.box.l));
    need(at + ": the Reset is as wide as its words (" + Math.round(act.box.w) + "px)", act.box.w < 120 && (track < 150 || act.box.w < track - 30));
    need(at + ": no field passes the row's edge", kids.every((k) => k.box.l >= row.l - 0.5 && k.box.r <= row.r + 0.5) && controls.every((c) => c.l >= row.l - 0.5 && c.r <= row.r + 0.5) && X.sw <= X.cw + 0.5);
    if (!forced) need(at + ": the row is inside the window", row.l >= -0.5 && row.r <= X.vw + 0.5);
    need(at + ": eight controls, each 44px each way or more" + (track < 164 ? " (the row is narrower than a stepper, 164px: its figure is squeezed, the controls are only counted)" : ""), controls.length === 8 && (track < 164 || controls.every((c) => c.w >= 43.99 && c.h >= 43.99)));
    need(at + ": a stepper's four circles are the pill's height, " + pill + "px", controls.filter((c) => c.circle).length === 4 && controls.filter((c) => c.circle).every((c) => Math.abs(c.w - pill) <= 0.5 && Math.abs(c.h - pill) <= 0.5));
    let shared = 0;
    for (let i = 0; i <= last; i++) {
      const on = kids.filter((_, j) => lines[j] === i);
      if (on.length > 1) { shared++; const bs = on.map((k) => k.ctl.b); need(at + ": the controls of line " + (i + 1) + " end within 1px of each other (" + (Math.max(...bs) - Math.min(...bs)).toFixed(2) + ")", Math.max(...bs) - Math.min(...bs) <= 1); }
    }
    if (n > 1) need(at + ": a line is shared by more than one", shared >= 1);
    if (long) {
      const own = base.kids[2].label.h, f = kids[2], mates = kids.filter((k, j) => j !== 2 && lines[j] === lines[2]);
      if (track < 300) need(at + ": the long label wraps (" + f.label.h.toFixed(1) + "px against " + own.toFixed(1) + "px)", f.label.h >= own + 10);
      need(at + ": the field with the long label is the taller, lifted above the others on its line", !mates.length || mates.every((k) => f.box.t < k.box.t - 8));
      need(at + ": the long label's field stays inside the row", f.box.l >= row.l - 0.5 && f.box.r <= row.r + 0.5);
    }
  };
  const kits = [["edge", 320, true], ["edge", 390, true], ["edge", 1180, false], ["edge", 1440, false], ["webkit", 390, true]], WIDTHS = [150, 240, 319, 395, 396, 599, 600, 803, 804, 1100];
  for (const [kit, w, touch] of kits) {
    const K = `${w} ${kit}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const row = page.locator(".amb-fields").first();
    await row.evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); });
    const steps = [[K, null]];
    if ((kit === "edge" && w === 1440) || kit === "webkit") for (const f of WIDTHS) steps.push([`${K} held to ${f}px`, f]);
    for (const [name, f] of steps) {
      if (f !== null) await row.evaluate((e, v) => { e.style.width = v + "px"; e.style.maxWidth = "none"; }, f);
      await page.waitForTimeout(60);
      const base = await read(row);
      check(name, base, base, f !== null, false);
      await widen(row, LONG);
      await page.waitForTimeout(60);
      const long = await read(row);
      check(name, long, base, f !== null, true);
      await widen(row, null);
      got[name] = { base, long };
    }
    await row.evaluate((e) => { e.style.width = ""; e.style.maxWidth = ""; });
    /* the review's M1 (0.7.42): the Reset stands from the first draw, dimmed while nothing differs, and going live and back moves no field.
       The 0.7.42 review's L2: a real stepper is pressed (the specimen's own listener wakes the Reset, as an app does), then the live Reset */
    const m1 = await row.evaluate(async (r) => {
      const act = r.querySelector(".amb-fields__act"), up = r.querySelector('.amb-stepper [data-amb-step="1"]'), field = up.closest(".amb-stepper").querySelector("input");
      const wait = () => new Promise((f) => setTimeout(f, 450)), was = field.value;
      /* 0.7.43 (G20): the stepper's head says its figure too: the output follows the step and the Reset puts it back with the figure */
      const outEl = field.closest(".amb-field").querySelector("output"), said0 = outEl ? outEl.textContent : null;
      const boxes = () => [r, ...r.children].map((k) => { const b = k.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
      const moved = (a, b) => Math.max(...a.flatMap((x, i) => x.map((v, j) => Math.abs(v - b[i][j]))));
      const ab = act.getBoundingClientRect(), drawn = act.checkVisibility(), state = act.getAttribute("aria-disabled"), dim = parseFloat(getComputedStyle(act).opacity), before = boxes();
      up.click(); await wait();
      const live = boxes(), lit = parseFloat(getComputedStyle(act).opacity), woke = act.getAttribute("aria-disabled"), stepped = field.value, said1 = outEl ? outEl.textContent : null, vt1 = field.getAttribute("aria-valuetext");
      act.click(); await wait();
      return { drawn, state, dim, lit, woke, was, stepped, said0, said1, vt1, said2: outEl ? outEl.textContent : null, vt2: field.getAttribute("aria-valuetext"), after: field.value, slept: act.getAttribute("aria-disabled"), w: ab.width, h: ab.height, live: moved(before, live), back: moved(before, boxes()) };
    });
    need(K + ': the Reset is drawn from the first draw, aria-disabled="true", 44px each way (' + m1.state + ", " + Math.round(m1.w) + " by " + Math.round(m1.h) + ")", m1.drawn && m1.state === "true" && m1.w >= 43.5 && m1.h >= 43.5);
    need(K + ": a stepper pressed wakes the Reset (" + m1.was + " to " + m1.stepped + ", " + m1.woke + "), and the live Reset puts the figure back and dims again (" + m1.after + ", " + m1.slept + ")", m1.stepped !== m1.was && m1.woke === "false" && m1.after === m1.was && m1.slept === "true");
    need(K + ": the stepper's output says the figure with its unit through the step and the Reset (" + m1.said0 + ", " + m1.said1 + ", " + m1.said2 + "), and so does its aria-valuetext (" + m1.vt1 + ", " + m1.vt2 + ")", m1.said0 === "+10%" && m1.said1 === "+20%" && m1.said2 === "+10%" && m1.vt1 === "+20%" && m1.vt2 === "+10%");
    need(K + ": the Reset is dimmed while nothing differs (" + m1.dim + ") and whole once live (" + m1.lit + ")", m1.dim < 0.6 && m1.lit > 0.85);
    need(K + ": the Reset going live and back moves no field and not the row (" + m1.live.toFixed(2) + ", " + m1.back.toFixed(2) + "px)", m1.live <= 0.5 && m1.back <= 0.5);
    got[K + " M1"] = m1;
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a row of fields with one action (G21): three fields and a Reset share a line where 12rem each fits and wrap where not (one column under 396px, never past the row), tracks equal, gaps 12px, the Reset as wide as its words at the start of its cell, controls ending within 1px of each other with a label that wraps, every control 44px, a stepper's circles the pill's height, at 320, 390, 1180 and 1440 and held to ten widths of its own, Edge and WebKit${ok ? "" : ": " + bad.length + " failing"}`);
  for (const b of bad.slice(0, 400)) console.log("        " + b);
  if (!ok) failed++;
  audits.push({ what: "a row of fields with one action (G21)", ...got, pass: ok });
}

/* 0.7.43: a stepper that says its figure with its unit (G20), the Parts' Demand stepper and the Row of fields' two (Demand in tens, Buying cost
   in fives, minus 50 to 50), at 390 by touch in Edge and WebKit and at 1180 by mouse in Edge. Each: the page opens with the output reading "+10%"
   and aria-valuetext the same (and, in a copy of the page served with the word taken out of the markup, the script writes it on load); a tap on
   plus reads "+20%"; two taps on minus read "0%" with no sign and then the true minus (U+2212) before 10; a typed figure updates it ("+35%",
   the minus before 25, nothing and no aria-valuetext when the field is empty, "0%"); a change with no input before it updates it; a tap on a
   circle updates it where the field's input and change are stopped (the step says it itself); the live region says "+20%" after a tap; the
   field's value is the figure and no word; a word for a unit (bags) stands a space after the figure, and a figure in the thousands takes its
   comma, with the true minus (the review's M2: a currency code is never a unit);
   a stepper with no data-amb-unit (the bags) gains neither a word nor an aria-valuetext, and the slider still says "+55%" and "+55kg" (no
   space). Layout: the head's label and output share one line where they fit, the output wraps close under the label where not, and never
   leaves the field (held to 164, 192 and 320px, with a long label and a long figure); the head is the stepper row's width and the output ends where
   the row's right-hand circle ends; every circle is 44px each way or more; in the row, where the fields share a line, the stepper rows' and
   the figure field's bottoms are within 1px. A failing case is named */
if (look("0.7.43: a stepper that says its figure with its unit (G20), the Parts'")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  const MINUS = 0x2212;
  const read = (page, id) => page.evaluate((i) => {
    const f = document.getElementById(i), fl = f.closest(".amb-field"), o = fl.querySelector("output"), p = fl.querySelector('[data-amb-step="1"]'), m = fl.querySelector('[data-amb-step="-1"]');
    return { value: f.value, out: o ? o.textContent : null, vt: f.getAttribute("aria-valuetext"), c0: o && o.textContent ? o.textContent.charCodeAt(0) : 0, plusOff: p.getAttribute("aria-disabled"), minusOff: m.getAttribute("aria-disabled"), outs: fl.querySelectorAll("output").length };
  }, id);
  const lay = (page, id) => page.evaluate((i) => {
    const f = document.getElementById(i), fl = f.closest(".amb-field"), R = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    const head = fl.querySelector(".amb-stepper__head"), row = fl.querySelector(".amb-stepper");
    return { field: R(fl), head: R(head), lab: R(head.querySelector("label")), out: R(head.querySelector("output")), row: R(row), input: R(f), circles: [...row.querySelectorAll(".amb-circle")].map(R), gap: parseFloat(getComputedStyle(head).columnGap), first: head.firstElementChild.tagName, last: head.lastElementChild.tagName, kids: head.children.length };
  }, id);
  const said = (page) => page.evaluate(() => (document.querySelector("[data-amb-live]") || {}).textContent || "");
  const field = (page, id) => page.locator(".amb-field:has(#" + id + ")");
  for (const [kit, w, touch] of [["edge", 390, true], ["edge", 1180, false], ["webkit", 390, true]]) {
    const K = `${w} ${kit}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const hit = async (id, dir) => { const c = field(page, id).locator(`[data-amb-step="${dir}"]`); await c.scrollIntoViewIfNeeded(); if (touch) await c.tap(); else await c.click(); await page.waitForTimeout(80); };
    const fix = (id) => page.evaluate((i) => { for (let n = document.getElementById(i); n; n = n.parentElement) n.style.scrollBehavior = "auto"; document.getElementById(i).scrollIntoView({ block: "center" }); }, id);
    await fix("demand-part");
    /* the page as it opens, the Parts' field */
    let r = await read(page, "demand-part");
    need(K + ": the field opens with the figure 10, the output reading +10% and aria-valuetext the same", r.value === "10" && r.out === "+10%" && r.vt === "+10%");
    need(K + ": one output in the field", r.outs === 1);
    await hit("demand-part", 1);
    r = await read(page, "demand-part");
    need(K + ": a tap on plus reads +20% (" + r.out + ")", r.value === "20" && r.out === "+20%" && r.vt === "+20%");
    await page.waitForTimeout(150);
    const sd = await said(page);
    need(K + ": the live region says the figure with its unit (" + sd + ")", sd === "+20%");
    await hit("demand-part", -1); await hit("demand-part", -1);
    r = await read(page, "demand-part");
    need(K + ": two taps on minus read 0% with no sign (" + r.out + ")", r.value === "0" && r.out === "0%" && r.vt === "0%");
    await hit("demand-part", -1);
    r = await read(page, "demand-part");
    need(K + ": below nought the sign is the true minus, U+2212 (" + r.out + ", " + r.c0.toString(16) + ")", r.value === "-10" && r.out.length === 4 && r.c0 === MINUS && r.out.slice(1) === "10%" && r.vt === r.out);
    /* a typed figure */
    const inp = page.locator("#demand-part");
    await inp.fill("35"); await page.waitForTimeout(40); r = await read(page, "demand-part");
    need(K + ": a typed 35 reads +35% (" + r.out + ")", r.out === "+35%" && r.vt === "+35%");
    await inp.fill("-25"); await page.waitForTimeout(40); r = await read(page, "demand-part");
    need(K + ": a typed -25 reads the true minus, 25% (" + r.out + ")", r.c0 === MINUS && r.out.slice(1) === "25%" && r.vt === r.out);
    const headH = () => page.evaluate(() => document.getElementById("demand-part").closest(".amb-field").querySelector(".amb-stepper__head").getBoundingClientRect().height);
    const h1 = await headH();
    await inp.fill(""); await page.waitForTimeout(40); r = await read(page, "demand-part");
    need(K + ": an empty field says nothing: no output text and no aria-valuetext (" + JSON.stringify(r.out) + ", " + r.vt + ")", r.out === "" && r.vt === null);
    const h2 = await headH();
    need(K + ": an empty word keeps the head's height (" + h1.toFixed(1) + " and " + h2.toFixed(1) + "px, the review's L2)", Math.abs(h1 - h2) < 0.5);
    await inp.fill("0"); await page.waitForTimeout(40); r = await read(page, "demand-part");
    need(K + ": a typed 0 reads 0% (" + r.out + ")", r.out === "0%" && r.vt === "0%");
    await page.evaluate(() => { const f = document.getElementById("demand-part"); f.value = "45"; f.dispatchEvent(new Event("change", { bubbles: true })); });
    r = await read(page, "demand-part");
    need(K + ": a change with no input before it reads +45% (" + r.out + ")", r.out === "+45%" && r.vt === "+45%");
    await hit("demand-part", 1);
    r = await read(page, "demand-part");
    need(K + ": a step up from 45 holds at the field's max, +50%, and plus is then aria-disabled (" + r.out + ")", r.value === "50" && r.out === "+50%" && r.plusOff === "true");
    /* the row's field, its input and change stopped on the way up: the step says the figure itself */
    await fix("plan-cost");
    r = await read(page, "plan-cost");
    need(K + ": the row's Buying cost opens at -5 reading the true minus, 5% (" + r.out + ")", r.value === "-5" && r.c0 === MINUS && r.out.slice(1) === "5%" && r.vt === r.out);
    await page.evaluate(() => { const f = document.getElementById("plan-cost"); for (const t of ["input", "change"]) f.addEventListener(t, (e) => e.stopPropagation()); });
    await hit("plan-cost", 1);
    r = await read(page, "plan-cost");
    need(K + ": a step of 5 from -5 reads 0% with the field's input and change stopped (" + r.out + ")", r.value === "0" && r.out === "0%" && r.vt === "0%");
    await hit("plan-cost", 1);
    r = await read(page, "plan-cost");
    need(K + ": and +5% after the next (" + r.out + ")", r.value === "5" && r.out === "+5%" && r.vt === "+5%");
    /* a stepper with no unit is left as it was */
    await fix("bags-part");
    await hit("bags-part", 1);
    const bags = await page.evaluate(() => { const f = document.getElementById("bags-part"); return { value: f.value, vt: f.getAttribute("aria-valuetext"), outs: f.closest(".amb-field").querySelectorAll("output").length, unit: f.hasAttribute("data-amb-unit") }; });
    need(K + ": the bags stepper (no unit) steps to 130 and gains no aria-valuetext and no output", bags.value === "130" && bags.vt === null && bags.outs === 0 && !bags.unit);
    /* the review's L1 and L3: a stepper with no unit and a word of the page's own says its figure after a step, never the stale word; a
       decimal step lands on its own decimals (0.2 and 0.1 make 0.3, not 0.30000000000000004) */
    const was = await page.evaluate(() => { const f = document.getElementById("bags-part"), w = { step: f.step, min: f.min, value: f.value }; f.setAttribute("aria-valuetext", "a word of the page's own"); f.step = "0.1"; f.min = "0"; f.value = "0.2"; return w; });
    await hit("bags-part", 1);
    await page.waitForTimeout(150);
    const sd3 = await said(page);
    const dec = await page.evaluate((w) => { const f = document.getElementById("bags-part"), v = f.value; f.removeAttribute("aria-valuetext"); f.step = w.step; f.min = w.min; f.value = w.value; f.dispatchEvent(new Event("input", { bubbles: true })); return v; }, was);
    need(K + ": a decimal step lands on its decimals, 0.3 (" + dec + ")", dec === "0.3");
    /* the re-check's N1: an end with more decimals than the step holds the step (max 2.5, step 1, from 2: 2.5, never 3) */
    const was2 = await page.evaluate(() => { const f = document.getElementById("bags-part"), w = { step: f.step, min: f.min, max: f.max, value: f.value }; f.step = "1"; f.min = "0"; f.max = "2.5"; f.value = "2"; return w; });
    await hit("bags-part", 1);
    const top = await page.evaluate((w) => { const f = document.getElementById("bags-part"), v = f.value; f.step = w.step; f.min = w.min; f.max = w.max; f.value = w.value; f.dispatchEvent(new Event("input", { bubbles: true })); return v; }, was2);
    need(K + ": a step stops at an end with more decimals than the step, 2.5 (" + top + ")", top === "2.5");
    need(K + ": a stepper with no unit says its figure after a step, never a word of its own (" + sd3 + ")", sd3 === "0.3");
    /* the slider is as it was */
    await fix("slide-part");
    await page.evaluate(() => { const f = document.getElementById("slide-part"); f.value = "55"; f.dispatchEvent(new Event("input", { bubbles: true })); });
    const sl = await page.evaluate(() => { const f = document.getElementById("slide-part"); return { out: f.closest(".amb-slider").querySelector(".amb-slider__value").textContent, vt: f.getAttribute("aria-valuetext") }; });
    need(K + ": the slider still reads +55% (" + sl.out + ")", sl.out === "+55%" && sl.vt === "+55%");
    const kg = await page.evaluate(() => { const f = document.getElementById("slide-part"); f.setAttribute("data-amb-unit", "kg"); f.value = "55"; f.dispatchEvent(new Event("input", { bubbles: true })); const o = f.closest(".amb-slider").querySelector(".amb-slider__value").textContent; f.setAttribute("data-amb-unit", "%"); f.dispatchEvent(new Event("input", { bubbles: true })); return o; });
    need(K + ": the slider's word for a unit is as it was, no space after the figure (" + kg + ")", kg === "+55kg");
    await fix("demand-part");
    const words = await page.evaluate(() => {
      const f = document.getElementById("demand-part"), o = f.closest(".amb-field").querySelector("output"), set = (u, v) => { f.setAttribute("data-amb-unit", u); f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); return [o.textContent, f.getAttribute("aria-valuetext")]; };
      const a = set("bags", "20"), b = set("bags", "-1250"), c = set("%", "10");
      return { a, b, c };
    });
    need(K + ": a word for a unit stands a space after the figure (" + words.a[0] + ")", words.a[0] === "+20 bags" && words.a[1] === "+20 bags");
    need(K + ": a figure in the thousands takes its comma, with the true minus (" + words.b[0] + ")", words.b[0].charCodeAt(0) === MINUS && words.b[0].slice(1) === "1,250 bags" && words.b[1] === words.b[0]);
    need(K + ": put back to %, +10% (" + words.c[0] + ")", words.c[0] === "+10%" && words.c[1] === "+10%");
    /* layout, the three fields as they stand */
    const L = {};
    for (const id of ["demand-part", "plan-demand", "plan-cost"]) {
      await fix(id);
      const x = L[id] = await lay(page, id);
      const sameLine = x.lab.b > x.out.t && x.out.b > x.lab.t;
      need(K + " " + id + ": the head holds the label then the output", x.kids === 2 && x.first === "LABEL" && x.last === "OUTPUT");
      need(K + " " + id + ": the label and the output share a line (" + x.lab.t.toFixed(1) + "-" + x.lab.b.toFixed(1) + ", " + x.out.t.toFixed(1) + "-" + x.out.b.toFixed(1) + ")", sameLine);
      need(K + " " + id + ": the head is the stepper row's width (" + x.head.w.toFixed(1) + ", " + x.row.w.toFixed(1) + ") and the output ends where its right-hand circle ends (" + x.out.r.toFixed(1) + ", " + x.row.r.toFixed(1) + ")", Math.abs(x.head.w - x.row.w) <= 0.6 && Math.abs(x.out.r - x.row.r) <= 1 && Math.abs(x.head.l - x.row.l) <= 0.6);
      need(K + " " + id + ": the head is over the row and in the field", x.head.b <= x.row.t + 0.6 && x.head.l >= x.field.l - 0.5 && x.head.r <= x.field.r + 0.5);
      need(K + " " + id + ": two circles, each 44px each way or more", x.circles.length === 2 && x.circles.every((c) => c.w >= 43.99 && c.h >= 43.99));
    }
    if (w === 1180) {
      const b = ["plan-demand", "plan-cost"].map((i) => L[i].row.b);
      const run = await page.evaluate(() => document.getElementById("plan-run").getBoundingClientRect().bottom);
      need(K + ": in the Row of fields the controls' bottoms are within 1px of each other (" + [...b, run].map((n) => n.toFixed(1)).join(", ") + ")", Math.max(...b, run) - Math.min(...b, run) <= 1);
    }
    need(K + " no page error", !errs.length);
    got[K] = L;
    await context.close();
  }
  /* a head held to widths of its own, with a long label, in Edge at 1440 by mouse */
  {
    const { context, page } = await open(1440, 900, 1, {}, URL + "index.html");
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.evaluate(() => { for (let n = document.getElementById("demand-part"); n; n = n.parentElement) n.style.scrollBehavior = "auto"; document.getElementById("demand-part").scrollIntoView({ block: "center" }); });
    const LONG = "Demand over the next quarter, all the stores";
    const WIDE = "+12,500 stock units";
    for (const [width, label, word] of [[320, "Demand", "+10%"], [192, "Demand", "+10%"], [164, "Demand", "+10%"], [192, LONG, "+10%"], [320, LONG, "+10%"], [192, "Demand", WIDE]]) {
      await page.evaluate(([wd, lb, wo]) => { const f = document.getElementById("demand-part"), fl = f.closest(".amb-field"); fl.style.width = wd + "px"; fl.querySelector("label").textContent = lb; fl.querySelector("output").textContent = wo; }, [width, label, word]);
      await page.waitForTimeout(60);
      const x = await lay(page, "demand-part"), at = `held to ${width}px${label === LONG ? " with a long label" : ""}${word === WIDE ? " with a long figure" : ""}`;
      const sameLine = x.lab.b > x.out.t && x.out.b > x.lab.t, below = x.out.t >= x.lab.b - 1;
      const fits = x.lab.w + x.out.w + x.gap <= x.head.w + 0.5 && x.lab.h < 24 && x.out.h < 40;
      need(at + ": the output is beside the label or under it", sameLine || below);
      need(at + ": the output stands " + (fits ? "beside" : "under") + " the label where " + (fits ? "both fit one line" : "they do not fit one line") + " (label " + x.lab.w.toFixed(0) + ", output " + x.out.w.toFixed(0) + ", head " + x.head.w.toFixed(0) + ")", fits ? sameLine : below);
      need(at + ": the label and the output stay inside the field", x.lab.l >= x.field.l - 0.5 && x.lab.r <= x.field.r + 0.5 && x.out.l >= x.field.l - 0.5 && x.out.r <= x.field.r + 0.5);
      need(at + ": the output ends at the head's end", Math.abs(x.out.r - x.head.r) <= 1);
      if (!sameLine) need(at + ": the output stands close under the label (" + (x.out.t - x.lab.b).toFixed(1) + "px)", x.out.t - x.lab.b <= 2);
      got[at] = x;
    }
    need("held no page error", !errs.length);
    await context.close();
  }
  /* the page served with the figure's word taken out of the markup: the script writes it on load */
  {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, colorScheme: "light" });
    await context.route("**/specimen/index.html", async (route) => {
      const res = await route.fetch();
      let body = await res.text();
      const was = body;
      body = body.replace(/(for="(?:demand-part|plan-demand|plan-cost)">)[^<]*(<\/output>)/g, "$1$2").replace(/ data-amb-unit="%" aria-valuetext="[^"]*"/g, ' data-amb-unit="%"');
      got.served = { changed: body !== was };
      await route.fulfill({ response: res, body });
    });
    const page = await context.newPage(), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(URL + "index.html", { waitUntil: "load" });
    await page.waitForTimeout(500);
    need("served with no word: the markup was changed", got.served.changed);
    for (const [id, want] of [["demand-part", "+10%"], ["plan-demand", "+10%"], ["plan-cost", String.fromCharCode(MINUS) + "5%"]]) {
      const r = await read(page, id);
      need("served with no word: " + id + " opens reading " + want + " on load (" + JSON.stringify(r.out) + ", " + r.vt + ")", r.out === want && r.vt === want);
    }
    need("served no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a stepper that says its figure with its unit (G20): +10% on load (and written on load into a page that holds no word), +20% after a tap, 0% with no sign and the true minus below nought, a typed figure, a change alone and a step with the field's events stopped each update it, the live region says it, a stepper with no unit and the slider as they were, the head's label and output on one line or the output under the label inside the field at 164 to 320px, circles 44px, the row's controls within 1px, at 390 in Edge and WebKit and 1180 in Edge`);
  for (const b of bad.slice(0, 400)) console.log("        " + b);
  if (!ok) failed++;
  audits.push({ what: "a stepper that says its figure with its unit (G20)", ...got, pass: ok });
}

/* 0.7.37: filters that combine, at 390 by touch and at 1440 by mouse, light and dark: the set filter's pill edged and
   Clear live; every menu opened inside the window, a menu that would leave it at its end opened toward its start; Clear
   puts every pill back to All, fires one amb:change with detail.clear and dims itself; a tap on it dimmed does nothing;
   a choice made sets its pill and wakes Clear again */
if (look("0.7.37: filters that combine, at 390 by touch and at 1440 by mouse, light")) {
  const got = {};
  for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) for (const scheme of ["light", "dark"]) {
    const { context, page } = await open(w, h, 1, { colorScheme: scheme, hasTouch: touch, isMobile: touch }), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const row = page.locator(".amb-filter-row").first(), tap = (l, o) => (touch ? l.tap(o) : l.click(o));
    await row.scrollIntoViewIfNeeded();
    const read = () => row.evaluate((r) => ({ pills: [...r.querySelectorAll(".amb-filter__btn")].map((b) => b.textContent.trim() + (b.hasAttribute("data-amb-set") ? " [set]" : "")), clear: r.querySelector(".amb-filter-row__clear").getAttribute("aria-disabled") }));
    const start = await read(), menus = [];
    for (let i = 0; i < 3; i++) {
      await tap(row.locator(".amb-filter__btn").nth(i));
      await page.waitForTimeout(120);
      menus.push(await row.locator(".amb-filter__menu").nth(i).evaluate((m) => { const b = m.getBoundingClientRect(); return { open: !m.hidden, l: Math.round(b.left), r: Math.round(b.right), w: document.documentElement.clientWidth }; }));
      await page.keyboard.press("Escape");
    }
    await page.evaluate(() => { self.__ch = []; document.addEventListener("amb:change", (e) => self.__ch.push(e.detail)); });
    const clear = row.locator(".amb-filter-row__clear");
    await tap(clear, { force: true });
    await page.waitForTimeout(150);
    const cleared = await read(), events = await page.evaluate(() => self.__ch.slice());
    await tap(clear, { force: true });
    await page.waitForTimeout(100);
    const after = await page.evaluate(() => self.__ch.length);
    await tap(row.locator(".amb-filter__btn").nth(1));
    await page.waitForTimeout(100);
    await tap(row.locator(".amb-filter").nth(1).locator(".amb-filter__opt").nth(3));
    await page.waitForTimeout(150);
    got[w + " " + scheme] = { start, menus, cleared, events, after, set: await read(), errs };
    await context.close();
  }
  /* at 360 by touch, the middle filter's menu given long words (a menu too wide for either side of its pill), then the
     same filter marked amb-filter--end: the menu stays inside the window and nothing on the screen slides sideways */
  const long = {};
  for (const endIt of [false, true]) {
    const { context, page } = await open(360, 740, 1, { hasTouch: true, isMobile: true }), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const row = page.locator(".amb-filter-row").first();
    await row.scrollIntoViewIfNeeded();
    await row.evaluate((r, endIt) => {
      const f = r.querySelectorAll(".amb-filter")[1];
      if (endIt) f.classList.add("amb-filter--end");
      f.querySelectorAll(".amb-filter__word").forEach((w, i) => { if (i) w.textContent = ["Harbour Street Provisions Trading", "Juniper Kitchens and Catering", "Port Bakery"][i - 1]; });
      self.__sl = [...document.querySelectorAll("*")].map((e) => e.scrollLeft);
    }, endIt);
    await row.locator(".amb-filter__btn").nth(1).tap();
    await page.waitForTimeout(200);
    long[endIt ? "360 long, end" : "360 long"] = await row.evaluate((r) => {
      const m = r.querySelectorAll(".amb-filter__menu")[1], b = m.getBoundingClientRect(), all = [...document.querySelectorAll("*")];
      return { open: !m.hidden, l: Math.round(b.left), r: Math.round(b.right), w: document.documentElement.clientWidth, slid: all.filter((e, i) => e.scrollLeft !== self.__sl[i]).length, cut: m.scrollWidth > m.clientWidth + 1 };
    });
    long[endIt ? "360 long, end" : "360 long"].errs = errs;
    await context.close();
  }
  Object.assign(got, long);
  /* a row in a sheet, its fourth filter on the row's second line with five long choices, at 360 and 390 by touch: the
     menu that spans the row opens up or down from the row, so its top and the choice it focuses stay in the sheet */
  for (const [sw, sh] of [[360, 700], [390, 844]]) {
    const { context, page } = await open(sw, sh, 1, { hasTouch: true, isMobile: true }), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.evaluate(() => {
      const sheet = document.querySelector("dialog.amb-sheet"), body = sheet.querySelector(".amb-sheet__body"), row = document.querySelector(".amb-filter-row").cloneNode(true);
      row.querySelectorAll("[id]").forEach((e) => { e.id = "s-" + e.id; });
      row.querySelectorAll("[aria-controls]").forEach((e) => e.setAttribute("aria-controls", "s-" + e.getAttribute("aria-controls")));
      const who = row.querySelectorAll(".amb-filter")[1].cloneNode(true), menu = who.querySelector(".amb-filter__menu");
      menu.id = "s-row-who"; menu.setAttribute("aria-label", "Who");
      who.querySelector(".amb-filter__btn").setAttribute("aria-controls", "s-row-who");
      who.querySelector(".amb-filter__btn").firstChild.textContent = "Who ";
      menu.appendChild(menu.lastElementChild.cloneNode(true));
      menu.querySelectorAll(".amb-filter__word").forEach((w, i) => { if (i) w.textContent = ["Harbour Street Provisions Trading", "Juniper Kitchens and Catering", "Port Bakery and Cafe", "Willow Bar and Grill"][i - 1]; });
      row.insertBefore(who, row.querySelector(".amb-filter-row__clear"));
      body.innerHTML = '<p class="amb-field__hint">Narrow the entries, then close.</p><div class="amb-search"><input class="amb-input" type="search" aria-label="Find an entry"></div>';
      body.appendChild(row);
      sheet.showModal();
    });
    await page.waitForTimeout(450);
    const who = page.locator("dialog[open] .amb-filter-row .amb-filter").nth(3);
    await who.locator(".amb-filter__btn").tap();
    await page.waitForTimeout(250);
    got[`sheet ${sw}x${sh}`] = { ...(await who.evaluate((b) => {
      const m = b.querySelector(".amb-filter__menu"), mr = m.getBoundingClientRect(), f = m.querySelector(".amb-filter__opt").getBoundingClientRect();
      let sc = b.closest("dialog"); for (let x = b.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if (o === "auto" || o === "scroll") { sc = x; break; } }
      const s = sc.getBoundingClientRect();
      return { open: !m.hidden, up: m.hasAttribute("data-amb-up"), span: m.hasAttribute("data-amb-span"), top: Math.round(mr.top), sheetTop: Math.round(s.top), topIn: mr.top >= s.top - 0.5, firstIn: f.top >= s.top - 0.5 && f.bottom <= s.bottom + 0.5 };
    })), errs };
    await context.close();
  }
  const ok = Object.entries(got).every(([k, g]) => !g.errs.length && (k.startsWith("360") ? g.open && g.l >= 0 && g.r <= g.w && !g.slid && !g.cut : k.startsWith("sheet") ? g.open && g.topIn && g.firstIn : g.start.clear === "false" && g.start.pills[0].endsWith("[set]") && g.start.pills.slice(1).every((p) => !p.endsWith("[set]"))
    && g.menus.every((m) => m.open && m.l >= 0 && m.r <= m.w)
    && g.cleared.clear === "true" && g.cleared.pills.every((p) => / All$/.test(p)) && g.events.length === 1 && g.events[0].clear === true && g.after === 1
    && g.set.clear === "false" && g.set.pills[1] === "Month Nov [set]"));
  console.log(`  ${ok ? "ok  " : "FAIL"}  filters that combine: a set pill edged and Clear live, every menu inside the window (a long one at 360 too, and at the end, with nothing sliding, and one spanning its row in a sheet), Clear puts all back to All in one amb:change and dims, a dimmed tap does nothing, a choice wakes it, at 390 and 1440, light and dark${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "filters that combine", ...got, pass: ok });
}

/* 0.7.37: a head that explains itself (G3), at 390 by touch in Edge and in WebKit (the table stacked, its explained heads a
   key over its lines) and at 1180, 1440 and 1920 by mouse, light and dark, and by key in Edge: every head's button a 44px
   target, shown and in the window; a hover alone opens nothing; a tap or a click opens its own line, one drawn at a time,
   under its head, inside the window, its words at 4.5:1 or more on its ground and the same words that describe its button;
   a second tap, a tap elsewhere (a touch in WebKit sends no click for it) and Escape shut it, read by what is drawn; a line
   that would leave the window at its end turns to its start; one with no room at either side spans its head row; one short
   of room under it opens upward, the page unmoved; the focus a key brings opens it and the focus leaving shuts it; no page
   error */
if (look("0.7.37: a head that explains itself (G3), at 390 by touch in Edge and in")) {
  const got = {}, lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const wk = await webkit.launch();
  for (const [w, h, touch, kit] of [[390, 844, true, "edge"], [390, 844, true, "webkit"], [1180, 820, false, "edge"], [1440, 900, false, "edge"], [1920, 1080, false, "edge"]]) for (const scheme of ["light", "dark"]) {
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, h, 1, { colorScheme: scheme, hasTouch: touch, isMobile: touch }));
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const t = page.locator("table:has(.amb-explain)").first(), btns = t.locator(".amb-explain__btn"), tap = (l) => (touch ? l.tap() : l.click()), wait = () => page.waitForTimeout(150);
    await t.scrollIntoViewIfNeeded();
    const state = () => t.evaluate((t) => [...t.querySelectorAll(".amb-explain__btn")].map((b) => { const l = document.getElementById(b.getAttribute("aria-controls")); return ((l.checkVisibility ? l.checkVisibility() : !l.hidden) ? "open" : "") + (b.getAttribute("aria-expanded") === "true" ? "+" : ""); }).join(","));
    const boxes = await btns.evaluateAll((bs) => bs.map((b) => { const r = b.getBoundingClientRect(), hd = b.closest("thead").getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), in: r.left >= 0 && r.right <= document.documentElement.clientWidth, shown: hd.height > 2 && hd.width > 2 }; }));
    let hovered = ",,";
    if (!touch) { await btns.nth(1).hover(); await page.waitForTimeout(300); hovered = await state(); await page.mouse.move(1, 1); }
    const lines = [];
    for (let i = 0; i < 3; i++) {
      await tap(btns.nth(i));
      await wait();
      lines.push(await t.evaluate((t, i) => { const b = t.querySelectorAll(".amb-explain__btn")[i], l = document.getElementById(b.getAttribute("aria-controls")), r = l.getBoundingClientRect(), s = getComputedStyle(l), d = document.getElementById(b.getAttribute("aria-describedby")), see = (x) => (x.checkVisibility ? x.checkVisibility() : !x.hidden);
        return { l: Math.round(r.left), r: Math.round(r.right), w: document.documentElement.clientWidth, under: r.top >= b.getBoundingClientRect().bottom - 1, same: !!d && d === l, fg: s.color, bg: s.backgroundColor, open: [...t.querySelectorAll(".amb-explain__line")].filter(see).length, exp: b.getAttribute("aria-expanded") }; }, i));
    }
    await tap(btns.nth(2)); await wait();
    const again = await state();
    /* opened by a click that brings no focus, as Safari's does, so only the tap elsewhere can shut it */
    await btns.nth(0).evaluate((b) => b.click()); await wait();
    const opened = await state();
    await tap(t.locator("caption")); await wait();
    const elsewhere = await state();
    await tap(btns.nth(1)); await wait();
    await page.keyboard.press("Escape"); await wait();
    const escaped = await state();
    /* a line that hangs from its head's start and would leave the window at its end turns to its start: the last head's
       word held at its cell's end with its line hung from its start (a script's own style, which the page's policy allows);
       then, the table held in a box of 330px that clips it, the middle head's line has room at neither side and spans the
       head row inside the box; then, the head moved to the window's foot, a line opens upward and the page does not move */
    let turned = null, spanned = null, upward = null;
    if (w === 1440) {
      await t.evaluate((t) => { const th = [...t.querySelectorAll("thead th")].pop(); th.classList.remove("is-num"); th.style.textAlign = "right"; });
      await tap(btns.nth(2)); await wait();
      turned = await t.evaluate((t) => { const l = t.querySelectorAll(".amb-explain__line")[2], r = l.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: document.documentElement.clientWidth, end: l.hasAttribute("data-amb-end") }; });
      await page.keyboard.press("Escape"); await wait();
      await t.evaluate((t) => { const th = [...t.querySelectorAll("thead th")].pop(); th.classList.add("is-num"); th.style.textAlign = ""; const s = t.parentElement; s.style.width = "330px"; s.style.overflowX = "hidden"; });
      await tap(btns.nth(1)); await wait();
      spanned = await t.evaluate((t) => { const l = t.querySelectorAll(".amb-explain__line")[1], r = l.getBoundingClientRect(), s = t.parentElement.getBoundingClientRect(); return { span: l.hasAttribute("data-amb-span"), in: r.left >= s.left - 0.5 && r.right <= s.right + 0.5 && r.width > 200, under: r.top >= t.querySelector("thead").getBoundingClientRect().bottom - 1 }; });
      await page.keyboard.press("Escape"); await wait();
      /* the spanning line shut, the next head's line hangs from its own head again (or spans in its own right), inside the box */
      await tap(btns.nth(2)); await wait();
      spanned.after = await t.evaluate((t) => { const l = t.querySelectorAll(".amb-explain__line")[2], r = l.getBoundingClientRect(), s = t.parentElement.getBoundingClientRect(); return { own: l.offsetParent === l.closest(".amb-explain") || l.hasAttribute("data-amb-span"), in: r.left >= s.left - 0.5 && r.right <= s.right + 0.5, l: Math.round(r.left), r: Math.round(r.right), box: [Math.round(s.left), Math.round(s.right)] }; });
      await page.keyboard.press("Escape"); await wait();
      await t.evaluate((t) => { const s = t.parentElement; s.style.width = ""; s.style.overflowX = ""; let n = t.parentElement; while (n && !/(auto|scroll)/.test(getComputedStyle(n).overflowY)) n = n.parentElement; n = n || document.scrollingElement; n.style.scrollBehavior = "auto"; n.scrollTop += t.querySelector("thead").getBoundingClientRect().bottom - (innerHeight - 20); });
      await wait();
      const at = await t.evaluate((t) => { let n = t.parentElement; while (n && !/(auto|scroll)/.test(getComputedStyle(n).overflowY)) n = n.parentElement; return (n || document.scrollingElement).scrollTop; });
      await tap(btns.nth(0)); await wait();
      upward = await t.evaluate((t, at) => { const l = t.querySelectorAll(".amb-explain__line")[0], r = l.getBoundingClientRect(); let n = t.parentElement; while (n && !/(auto|scroll)/.test(getComputedStyle(n).overflowY)) n = n.parentElement; return { up: l.hasAttribute("data-amb-up"), in: r.top >= 0 && r.bottom <= innerHeight, still: Math.abs((n || document.scrollingElement).scrollTop - at) < 1 }; }, at);
      await page.keyboard.press("Escape"); await wait();
      await t.scrollIntoViewIfNeeded();
    }
    let keyed = ",,open+", left = ",,";
    if (kit === "edge") {
      await tap(t.locator("caption")); await page.waitForTimeout(900);
      await btns.nth(1).focus();
      await page.keyboard.press("Tab"); await wait();
      keyed = await state();
      await page.keyboard.press("Tab"); await wait();
      left = await state();
    }
    got[w + " " + kit + " " + scheme] = { boxes, hovered, lines, again, opened, elsewhere, escaped, turned, spanned, upward, keyed, left, errs };
    await context.close();
  }
  await wk.close();
  const shut = (s) => s === ",,";
  const ok = Object.entries(got).every(([k, g]) => g.boxes.length === 3 && g.boxes.every((b) => b.w >= 44 && b.h >= 44 && b.in && b.shown)
    && shut(g.hovered) && g.lines.every((l) => l.l >= 0 && l.r <= l.w && l.under && l.same && l.open === 1 && l.exp === "true" && ratio(l.fg, l.bg) >= 4.5)
    && shut(g.again) && g.opened === "open+,," && shut(g.elsewhere) && shut(g.escaped)
    && (!k.startsWith("1440") || (g.turned && g.turned.end && g.turned.l >= 0 && g.turned.r <= g.turned.w && g.spanned && g.spanned.span && g.spanned.in && g.spanned.under && g.spanned.after && g.spanned.after.own && g.spanned.after.in && g.upward && g.upward.up && g.upward.in && g.upward.still))
    && g.keyed === ",,open+" && shut(g.left) && !g.errs.length);
  console.log(`  ${ok ? "ok  " : "FAIL"}  a head that explains itself: each head a 44px target in sight (a key over the stack at 390, in Edge and WebKit), a hover alone opens nothing, a tap or a click opens its own line, one drawn at a time, under its head and inside the window at 4.5:1, a second tap, a tap elsewhere and Escape shut it, a line at the window's end turns, one with no room either side spans its row and, once shut, leaves the next to hang from its own head, one at the window's foot opens upward, a key's focus opens it and leaving shuts it, at 390, 1180, 1440 and 1920, light and dark${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "a head that explains itself", ...got, pass: ok });
}

/* 0.7.38: a wide table (G1), the board of lots in Parts (six lines, a short table, its first head and two more explaining
   themselves) and the prices by lot in the work screen's pane (twelve lines, a tall one, two heads explaining themselves), at 390
   by touch in Edge and in WebKit and at 1180 and 1440 by mouse in Edge, light and dark. The frame scrolls inside itself and the
   page does not (nor the screen holding it); no scrollbar takes room; a table that fits, at 1440, does not scroll; a short table
   takes its own height, with nothing to scroll; a tall one is no taller than the room the page leaves, less the 88px of page in
   view beside it (a phone's room is the window under the app bar and over the dock, 52 and 98px; from 960px the pane's). After
   the frame is scrolled to its ends the first column's left edge, the head's top and the corner's two stay where they were
   (within 1px), the corner is drawn over the head and the column, each pinned cell stands on the ground the table stands on
   (the nearest ground drawn under it), its end edge a 1px rule in the colour of the head's rule, the second column's start
   padded; the pinned column is at most 144px and wraps a long name; every text is 12px or more; the frame has overscroll
   auto, and (in Edge by a touch gesture at 390) once it is at its end a swipe that starts on the table moves the screen (one
   gesture does not chain, Chromium latches it to the frame; WebKit cannot be driven by a swipe here). A head's line, opened by
   a tap or a click at either end of the scroll, with the head partly under the pinned column and with it partly past the
   frame's end, leaves the head clear of both, stands wholly inside the frame's box, over the body cells, never spanning; the
   corner's line over the pinned column's cells. The frame takes the focus by Tab and the arrow keys scroll it (Edge). Under
   forced colours the pinned cells stay opaque and their end rule drawn; in print the table is drawn as it stands, nothing
   pinned, and fits an A4 sheet's width. No page error. A failing case is named */
if (look("0.7.38: a wide table (G1), the board of lots in Parts (six lines, a short")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  /* one frame, read where it stands and at the ends of its scroll; every box is the frame's own cells */
  const read = (frame) => frame.evaluate((f) => {
    const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e), num = (s) => parseFloat(s) || 0;
    const heads = [...f.querySelectorAll("thead > tr > th")], corner = heads[0], bodies = [...f.querySelectorAll("tbody > tr > th")], foots = [...f.querySelectorAll("tfoot > tr > th")], pins = [corner, ...bodies, ...foots];
    const opaque = (c) => { const a = /^rgba\(.*,\s*([\d.]+)\)$/.exec(c); return !(a && +a[1] === 0) && c !== "transparent"; };
    let ground = ""; for (let n = f.parentElement; n && !ground; n = n.parentElement) if (opaque(cs(n).backgroundColor)) ground = cs(n).backgroundColor;
    for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    const fs = cs(f), fr0 = R(f), lines = (c) => { const rg = document.createRange(); rg.selectNodeContents(c); return new Set([...rg.getClientRects()].map((r) => Math.round(r.top))).size; };
    const texts = [...f.querySelectorAll("*")].filter((e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.nodeValue.trim()) && e.getClientRects().length).map((e) => num(cs(e).fontSize));
    const out = {
      scrolls: f.scrollWidth > f.clientWidth + 1, tall: f.scrollHeight > f.clientHeight + 1, sw: f.scrollWidth, cw: f.clientWidth, sh: f.scrollHeight, ch: f.clientHeight, h: Math.round(fr0.height), tableH: Math.round(R(f.querySelector("table")).height),
      doc: document.documentElement.scrollWidth <= innerWidth + 1, screenOk: !f.closest(".amb-screen") || f.closest(".amb-screen").scrollWidth <= f.closest(".amb-screen").clientWidth + 1,
      barX: f.offsetWidth - f.clientWidth - num(fs.borderLeftWidth) - num(fs.borderRightWidth), barY: f.offsetHeight - f.clientHeight - num(fs.borderTopWidth) - num(fs.borderBottomWidth),
      overscroll: CSS.supports("overscroll-behavior", "contain") ? fs.overscrollBehaviorX + " " + fs.overscrollBehaviorY : "unsupported", region: f.getAttribute("role") + "/" + f.getAttribute("tabindex") + "/" + !!f.getAttribute("aria-labelledby"), tip: Math.min(...texts),
      sticky: pins.every((c) => cs(c).position === "sticky" && cs(c).left === "0px") && heads.every((c) => cs(c).position === "sticky" && cs(c).top === "0px"),
      z: [num(cs(corner).zIndex), num(cs(heads[1]).zIndex), num(cs(bodies[0]).zIndex)], pinW: Math.round(Math.max(...pins.map((c) => R(c).width)) * 10) / 10, wraps: bodies.some((c) => lines(c) > 1),
      ground, grounded: [...heads, ...bodies, ...foots].every((c) => cs(c).backgroundColor === ground), rule: cs(heads[1]).borderBottomColor,
      hair: pins.every((c) => cs(c).borderRightStyle === "solid" && num(cs(c).borderRightWidth) >= 1 && cs(c).borderRightColor === cs(heads[1]).borderBottomColor),
      pad: num(cs(bodies[0].nextElementSibling).paddingLeft), footRule: !foots.length || [...f.querySelectorAll("tbody > tr:last-child > *")].every((c) => num(cs(c).borderBottomWidth) === 0), room: innerWidth < 960 ? innerHeight - 52 - 98 : (f.closest(".amb-stack") || f.closest(".amb-screen")).clientHeight,
    };
    /* the ends of the scroll: the column, the head and the corner stay where they were */
    f.scrollLeft = 99999; f.scrollTop = 99999;
    const fr = R(f), r = R(corner);
    out.endsAt = [f.scrollLeft, f.scrollTop];
    out.pinsStay = pins.every((c) => Math.abs(R(c).left - fr.left) <= 1);
    out.headsStay = !out.tall || heads.every((c) => Math.abs(R(c).top - fr.top) <= 1);
    out.cornerStays = Math.abs(r.left - fr.left) <= 1 && (!out.tall || Math.abs(r.top - fr.top) <= 1);
    out.capStays = Math.abs(R(f.querySelector("caption")).left - fr.left) <= 1;
    const top = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest("th"); };
    out.over = out.tall && out.scrolls ? [top(r.left + r.width / 2, r.top + r.height / 2) === corner, top(r.right - 6, r.top + r.height / 2) === corner, !!top(r.right + 20, r.top + r.height / 2) && !!top(r.right + 20, r.top + r.height / 2).closest("thead")] : [true, true, true];
    f.scrollLeft = 0; f.scrollTop = 0;
    return out;
  });
  /* the line a head opens: where it stands, against the frame's box, the head against the pinned column, and what is drawn on top */
  const line = (frame, i) => frame.evaluate((f, i) => {
    const b = f.querySelectorAll(".amb-explain__btn")[i], l = document.getElementById(b.getAttribute("aria-controls")), lr = l.getBoundingClientRect(), fr = f.getBoundingClientRect(), th = b.closest("th"), tr = th.getBoundingClientRect(), pin = f.querySelector("thead th").getBoundingClientRect();
    const at = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && l.contains(e); };
    return { head: b.textContent.trim(), exp: b.getAttribute("aria-expanded"), vis: l.checkVisibility ? l.checkVisibility() : !l.hidden, span: l.hasAttribute("data-amb-span"),
      in: lr.left >= fr.left - 0.5 && lr.right <= fr.right + 0.5 && lr.top >= fr.top - 0.5 && lr.bottom <= fr.bottom + 0.5 && lr.left >= 0 && lr.right <= innerWidth,
      clear: th === f.querySelector("thead th") || (tr.left >= pin.right - 0.5 && tr.right <= fr.right + 0.5), over: at(lr.left + lr.width / 2, lr.top + 10) && at(lr.left + 8, lr.bottom - 4) && at(lr.right - 8, lr.bottom - 4), w: Math.round(lr.width), at: Math.round(lr.left - fr.left) + " to " + Math.round(lr.right - fr.left) + " of " + Math.round(fr.width) };
  }, i);
  const ENVS = [[390, 844, true, "edge"], [390, 844, true, "webkit"], [1180, 820, false, "edge"], [1440, 900, false, "edge"]];
  for (const [w, h, touch, kit] of ENVS) for (const scheme of ["light", "dark"]) for (const which of ["parts", "work"]) {
    const K = `${w} ${kit} ${scheme} ${which}`, at = which === "work" ? URL + "work.html" : URL, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(at, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, h, 1, { colorScheme: scheme, hasTouch: touch, isMobile: touch }, at));
    page.on("pageerror", (e) => errs.push(String(e)));
    const frame = page.locator(".amb-wide").first(), btns = frame.locator(".amb-explain__btn"), wait = () => page.waitForTimeout(150);
    await frame.evaluate((f) => { for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto"; f.scrollIntoView({ block: "center" }); });
    await wait();
    const g = got[K] = await read(frame);
    need(K + " frame scrolls inside itself, page and screen do not", (which === "work" || w === 390 ? g.scrolls : w === 1440 ? !g.scrolls : true) && g.doc && g.screenOk);
    need(K + " a table that fits does not scroll (1440)", w !== 1440 || which !== "parts" || (!g.scrolls && g.sw <= g.cw + 1));
    need(K + " no scrollbar takes room", g.barX === 0 && g.barY === 0);
    need(K + " a short table takes its own height, nothing to scroll", which !== "parts" || (!g.tall && g.h === g.tableH));
    need(K + " a tall table is capped, with the page in view beside it", which !== "work" || (g.tall && g.room - g.h >= 87.5));
    need(K + " frame named, focusable", g.region === "region/0/true");
    need(K + " overscroll auto both ways", g.overscroll === "auto auto" || g.overscroll === "unsupported");
    need(K + " text 12px or more", g.tip >= 12);
    need(K + " first column and head are sticky", g.sticky);
    need(K + " first column stays at the frame's edge at the end of the scroll", g.pinsStay);
    need(K + " head keeps its top at the end of the scroll", g.headsStay);
    need(K + " corner keeps its corner", g.cornerStays);
    need(K + " caption stays in sight as the frame scrolls", g.capStays);
    need(K + " the foot's rule is not doubled by the last line's", g.footRule);
    need(K + " corner over head and column, head over column", g.z[0] > g.z[1] && g.z[1] > g.z[2] && g.over.every(Boolean));
    need(K + " pinned column wraps a long name, at most 144px", !g.scrolls || (g.pinW <= 144.5 && g.wraps));
    need(K + " pinned cells on the ground the table stands on", !!g.ground && g.grounded);
    need(K + " pinned column's end rule in the head's rule colour", g.hair);
    need(K + " second column padded from the rule", g.pad >= 8);
    need(K + " no page error", !errs.length);
    got[K].lines = [];
    /* each head's line, at the start and at the end of the scroll, then with the head partly under the pinned column and partly past the end */
    for (let i = 0, n = await btns.count(); i < n; i++) {
      const pinned = await btns.nth(i).evaluate((b) => b.closest("th") === b.closest(".amb-wide").querySelector("thead th"));
      for (const how of ["start", "end", "under", "past"]) {
        if (pinned && (how === "under" || how === "past")) continue;
        await frame.evaluate((f, [i, how]) => {
          const th = f.querySelectorAll(".amb-explain__btn")[i].closest("th"), pin = f.querySelector("thead th").getBoundingClientRect();
          f.scrollLeft = 0; const left = th.getBoundingClientRect().left - f.getBoundingClientRect().left, wd = th.getBoundingClientRect().width;
          f.scrollLeft = how === "start" ? 0 : how === "end" ? 99999 : how === "under" ? left - pin.width + wd / 2 : left + wd - f.clientWidth + wd / 2;
        }, [i, how]);
        await wait();
        if (how === "under" || how === "past") await btns.nth(i).evaluate((b) => b.click());
        else if (touch) await btns.nth(i).tap(); else await btns.nth(i).click();
        await wait();
        const l = await line(frame, i);
        got[K].lines.push({ how, ...l });
        need(`${K} ${l.head} line (${how}) opens`, l.exp === "true" && l.vis);
        need(`${K} ${l.head} line (${how}) stands inside the frame's box`, l.in);
        need(`${K} ${l.head} line (${how}) is drawn over the cells`, l.over);
        need(`${K} ${l.head} line (${how}) never spans the row`, !l.span);
        need(`${K} ${l.head} head (${how}) is clear of the pinned column and of the end`, l.clear);
        await page.keyboard.press("Escape"); await wait();
      }
    }
    /* a long line in a narrow frame (0.7.38, the review's M2): the parts board's second head (Grade), its line a sentence of twenty-six words, the
       frame held at 300 to 440px (a pane at 960 to 1100 is as wide), the head as text and as a column of figures, opened by a click from a script:
       the line opens, stands wholly inside the frame's box, is drawn over the cells and never spans, and the head is left clear of the pinned column.
       Neither side of a figures head held it between 380 and 440px: the line began 14 to 66px outside the frame and was clipped */
    if (which === "parts") {
      const LONG = "A is the first pick and B the second, as graded at the dock by the yard's own team before the lot is priced for sale.";
      got[K].narrow = [];
      for (const fig of [false, true]) for (const fw of [300, 340, 380, 400, 420, 440]) {
        if (fw > w - 24) continue;
        const was = await frame.evaluate((f, [fw, fig, text]) => { const th = f.querySelectorAll("thead th")[1], l = th.querySelector(".amb-explain__line"), was = l.textContent; l.textContent = text; th.classList.toggle("is-num", fig); f.style.width = fw + "px"; f.scrollIntoView({ block: "center" }); f.scrollLeft = 0; return was; }, [fw, fig, LONG]);
        await wait();
        await btns.nth(1).evaluate((b) => b.click());
        await wait();
        const l = await line(frame, 1), k2 = `${K} a long line in a ${fw}px frame, ${fig ? "figures" : "text"}`;
        got[K].narrow.push({ fw, fig, ...l });
        need(`${k2}: is Grade's, opens`, l.head === "Grade" && l.exp === "true" && l.vis);
        need(`${k2}: stands inside the frame's box (${l.at})`, l.in);
        need(`${k2}: is drawn over the cells`, l.over);
        need(`${k2}: never spans the row`, !l.span);
        need(`${k2}: the head is clear of the pinned column and of the end`, l.clear);
        await page.keyboard.press("Escape"); await wait();
        await frame.evaluate((f, was) => { const th = f.querySelectorAll("thead th")[1]; th.querySelector(".amb-explain__line").textContent = was; th.classList.remove("is-num"); f.style.width = ""; f.scrollLeft = 0; }, was);
      }
      /* a head neither side of which holds its line (the review's M2, the case the stylesheet's room alone does not reach): a narrow second column
         puts the third column's narrow explained head 40px past the pinned column, so the longest line the frame allows (the frame less 160px) fits neither from its start
         (it would end past the frame) nor from its end (it would begin before it). The frame is scrolled until the head stands against the pinned column and the line hangs
         from its start, wholly inside the frame, never spanning. The board's markup is put back after */
      for (const fw of [420, 440]) {
        if (fw > w - 24) continue;
        const keep = await frame.evaluate((f, [fw, text]) => {
          const keep = f.innerHTML, heads = f.querySelectorAll("thead th"), ex = heads[1].querySelector(".amb-explain").cloneNode(true);
          ex.querySelector(".amb-explain__btn").firstChild.nodeValue = "Qty";
          ex.querySelector(".amb-explain__btn").setAttribute("aria-controls", "explain-narrow"); ex.querySelector(".amb-explain__btn").setAttribute("aria-describedby", "explain-narrow");
          const ln = ex.querySelector(".amb-explain__line"); ln.id = "explain-narrow"; ln.textContent = text;
          heads[1].textContent = "G"; heads[2].textContent = ""; heads[2].append(ex);
          f.style.width = fw + "px"; f.scrollIntoView({ block: "center" }); f.scrollLeft = 0;
          return keep;
        }, [fw, LONG]);
        await wait();
        const before = await frame.evaluate((f) => { const b = f.querySelectorAll(".amb-explain__btn")[1].getBoundingClientRect(), fr = f.getBoundingClientRect(); return { b0: Math.round(b.left - fr.left), b1: Math.round(b.right - fr.left) }; });
        await btns.nth(1).evaluate((b) => b.click());
        await wait();
        const l = await line(frame, 1), sl = await frame.evaluate((f) => Math.round(f.scrollLeft)), k2 = `${K} a head neither side holds, ${fw}px frame`;
        got[K].neither = { fw, sl, ...before, ...l };
        need(`${k2}: the head stands where neither side holds a ${fw - 160}px line (${before.b0} to ${before.b1})`, before.b0 + (fw - 160) > fw && before.b1 - (fw - 160) < 0);
        need(`${k2}: is Qty's, opens`, l.head === "Qty" && l.exp === "true" && l.vis);
        need(`${k2}: the frame scrolled to bring the head to the pinned column (${sl})`, sl > 0);
        need(`${k2}: stands inside the frame's box (${l.at})`, l.in);
        need(`${k2}: is drawn over the cells`, l.over);
        need(`${k2}: never spans the row`, !l.span);
        need(`${k2}: the head is clear of the pinned column and of the end`, l.clear);
        await page.keyboard.press("Escape"); await wait();
        await frame.evaluate((f, keep) => { f.innerHTML = keep; f.style.width = ""; f.scrollLeft = 0; }, keep);
      }
    }
    /* the keyboard (Edge): Tab reaches the frame, the arrow keys scroll it */
    if (kit === "edge") {
      await frame.evaluate((f) => { f.scrollLeft = 0; f.scrollTop = 0; const all = [...document.querySelectorAll("a[href],button,input,select,textarea,summary,[tabindex]")].filter((e) => e.getClientRects().length), i = all.indexOf(f); if (i > 0) all[i - 1].focus(); });
      await page.keyboard.press("Tab"); await wait();
      const on = await frame.evaluate((f) => document.activeElement === f);
      for (let k = 0; k < 3; k++) { await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowDown"); }
      await wait();
      const sc = await frame.evaluate((f) => [f.scrollLeft, f.scrollTop, f.scrollWidth > f.clientWidth + 1, f.scrollHeight > f.clientHeight + 1]);
      got[K].key = { on, sc };
      need(K + " Tab reaches the frame", on);
      need(K + " the arrow keys scroll it", (!sc[2] || sc[0] > 0) && (!sc[3] || sc[1] > 0));
    }
    /* a swipe (Edge, a touch gesture at 390): once the frame is at its end the next swipe from the table moves the screen */
    if (kit === "edge" && touch && which === "work") {
      const cdp = await context.newCDPSession(page);
      const info = () => frame.evaluate((f) => { const sc = f.closest(".amb-screen"), r = f.getBoundingClientRect(); return { ft: f.scrollTop, max: f.scrollHeight - f.clientHeight, st: Math.round(sc.scrollTop), r: [r.left, r.top, r.width, r.height], doc: document.documentElement.scrollWidth <= innerWidth + 1 }; });
      const swipe = async (x, y, dy, steps = 24) => {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
        for (let k = 1; k <= steps; k++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + (dy * k) / steps }] }); await page.waitForTimeout(8); }
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await page.waitForTimeout(600);
      };
      await frame.evaluate((f) => { f.scrollTop = 0; f.scrollIntoView({ block: "start" }); f.closest(".amb-screen").scrollTop += 0; });
      await wait();
      let i0 = await info();
      for (let k = 0; k < 3 && i0.ft < i0.max - 1; k++) { await swipe(i0.r[0] + i0.r[2] / 2, i0.r[1] + i0.r[3] - 80, -300); i0 = await info(); }
      const before = i0.st;
      await swipe(i0.r[0] + i0.r[2] / 2, i0.r[1] + i0.r[3] - 80, -300);
      const after = await info();
      got[K].swipe = { reached: i0.ft >= i0.max - 1, before, after: after.st, doc: after.doc };
      need(K + " the frame took the swipe to its end", i0.ft >= i0.max - 1);
      need(K + " a swipe from the table at its end moves the page", after.st - before >= 100 && after.doc);
    }
    /* the page a thumb can reach beside the frame (0.7.38, the review's M1): with the frame's top at the view's top (under the app bar on a phone, at the
       pane's top in a pane), read by hit tests down the frame's left edge from its foot until what is hit is the foot's pill or the dock, the band of
       the page's own is 88px or more. It was 52px at 390 and 35px at 1180 and 1440, the foot's pill and its room standing in what the frame left */
    if (which === "work") {
      const band = await frame.evaluate(async (f) => {
        const wait = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 120)))), R = (e) => e.getBoundingClientRect();
        for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto";
        let sc = f.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
        const bar = document.querySelector(".amb-appbar"), top = Math.max(R(sc).top, bar ? R(bar).bottom : 0);
        for (let i = 0; i < 4; i++) { sc.scrollTop += R(f).top - top; await wait(); }
        f.scrollTop = 0; await wait();
        const fr = R(f), pill = document.querySelector(".amb-foot .amb-pill"), cls = (e) => !e ? "none" : f.contains(e) ? "frame" : e.closest(".amb-foot") ? "foot" : e.closest(".amb-dock") ? "dock" : e.closest(".amb-appbar") ? "bar" : "page";
        let px = 0, stop = "window";
        for (let y = Math.ceil(fr.bottom) + 0.5; y < innerHeight; y += 1) { const c = cls(document.elementFromPoint(fr.left + 8, y)); if (c !== "page") { stop = c; break; } px++; }
        return { px, stop, frameTop: Math.round(fr.top - top), frameBottom: Math.round(fr.bottom), pillTop: Math.round(R(pill).top), keep: getComputedStyle(f).getPropertyValue("--amb-wide-keep") };
      });
      got[K].band = band;
      need(`${K} the page a thumb can reach beside the frame, to the foot's pill, is ${band.px}px, not 88 or more (frame top ${band.frameTop} from the view's top, bottom ${band.frameBottom}, pill top ${band.pillTop}, keeping ${band.keep})`, band.px >= 88 && band.stop === "foot" && Math.abs(band.frameTop) <= 2);
    }
    /* a phone held wide (0.7.40, the re-check's Low of 0.7.38): in a window under 480px tall the frame beside the foot keeps 88px, not 88 and the
       pill's height, so it holds its head and the head's line whole (the frame was 89px at 667 by 375 and 34px at 568 by 320, the line cut at 41
       of its 54px); the band a thumb reaches, to the pill, stays a tap's 44px or more. Read at 390 by touch, the window turned for the case */
    if (which === "work" && w === 390 && scheme === "light") {
      for (const [lw, lh, least] of [[667, 375, 130], [568, 320, 75]]) {
        await page.setViewportSize({ width: lw, height: lh }); await wait(); await wait();
        const land = await frame.evaluate(async (f) => {
          const wait = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 120)))), R = (e) => e.getBoundingClientRect();
          let sc = f.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
          const bar = document.querySelector(".amb-appbar"), top = Math.max(R(sc).top, bar ? R(bar).bottom : 0);
          for (let i = 0; i < 4; i++) { sc.scrollTop += R(f).top - top; await wait(); }
          f.scrollTop = 0; f.scrollLeft = 0; await wait();
          const fr = R(f), cls = (e) => !e ? "none" : f.contains(e) ? "frame" : e.closest(".amb-foot") ? "foot" : e.closest(".amb-dock") ? "dock" : e.closest(".amb-appbar") ? "bar" : "page";
          let px = 0, stop = "window";
          for (let y = Math.ceil(fr.bottom) + 0.5; y < innerHeight; y += 1) { const c = cls(document.elementFromPoint(fr.left + 8, y)); if (c !== "page") { stop = c; break; } px++; }
          return { h: Math.round(fr.height), px, stop, frameTop: Math.round(fr.top - top), keep: getComputedStyle(f).getPropertyValue("--amb-wide-keep").trim() };
        });
        (got[K].land = got[K].land || {})[lw + "x" + lh] = land;
        need(`${K} held wide at ${lw} by ${lh}, the frame beside the foot is ${land.h}px, not ${least} or more (keeping ${land.keep})`, land.h >= least && Math.abs(land.frameTop) <= 2);
        need(`${K} held wide at ${lw} by ${lh}, the page a thumb reaches to the foot's pill is ${land.px}px, not 44 or more (stops at ${land.stop})`, land.px >= 44 && land.stop === "foot");
      }
      await page.setViewportSize({ width: w, height: h }); await wait(); await wait();
    }
    /* the work screen's foot (the order's main action) stands over the frame: scrolled so a pinned head cell lies under the pill's centre, a
       hit test there lands on the pill, not on the cell (0.7.38) */
    if (which === "work") {
      /* a pane is shorter than the table in a 900px window: the head row can reach the pill only in a window as tall as 820 */
      if (w >= 960) { await page.setViewportSize({ width: w, height: 820 }); await wait(); }
      const under = await frame.evaluate((f) => {
        const pill = document.querySelector(".amb-foot .amb-pill");
        let sc = f.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
        const mid = () => { const q = pill.getBoundingClientRect(); return q.top + q.height / 2; };
        const cx = () => { const q = pill.getBoundingClientRect(); return q.left + q.width / 2; }, cell = [...f.querySelectorAll("thead th")].find((th) => th.getBoundingClientRect().left <= cx() && th.getBoundingClientRect().right >= cx());
        f.scrollTop = 0; f.scrollLeft = 0; sc.scrollTop += cell.getBoundingClientRect().top + cell.getBoundingClientRect().height / 2 - mid();
        const e = document.elementFromPoint(cx(), mid()), r = cell.getBoundingClientRect();
        return { overlaps: r.top <= mid() && r.bottom >= mid(), on: !!e && pill.contains(e), hit: e ? e.tagName + "." + e.className.toString().slice(0, 30) : "" };
      });
      if (w >= 960) await page.setViewportSize({ width: w, height: h });
      got[K].foot = under;
      need(K + " the pane's foot stands over the frame", under.overlaps && under.on);
    }
    /* forced colours (Edge, 1180, light): the pinned cells stay opaque and their end rule stays drawn. The rule is a solid 1px border, which forced
       colours keep and colour themselves (the review's L1: a rule here that set its colour was redundant, and the check stayed green without it,
       so there is none); what this reads is that the rule is still a border and not a shadow or a ground, which forced colours would take away */
    if (kit === "edge" && w === 1180 && scheme === "light") {
      await page.emulateMedia({ forcedColors: "active" });
      await wait();
      const fc = await frame.evaluate((f) => { const cs = (e) => getComputedStyle(e), clear = (c) => /^rgba\(.*,\s*0\)$/.test(c) || c === "transparent", cells = [...f.querySelectorAll("thead > tr > th"), ...f.querySelectorAll("tbody > tr > th")];
        return { opaque: cells.every((c) => !clear(cs(c).backgroundColor)), rule: [...f.querySelectorAll("tbody > tr > th")].every((c) => cs(c).borderRightStyle === "solid" && parseFloat(cs(c).borderRightWidth) >= 1 && !clear(cs(c).borderRightColor) && cs(c).borderRightColor !== cs(c).backgroundColor) }; });
      await page.emulateMedia({ forcedColors: "none" });
      got[K].forced = fc;
      need(K + " forced colours: pinned cells opaque", fc.opaque);
      need(K + " forced colours: the end rule still drawn, a solid border in a colour of its own", fc.rule);
    }
    /* print (Edge, 1180, light, the board in Parts): drawn as it stands on an A4 sheet's width, nothing pinned, nothing scrolling */
    if (kit === "edge" && w === 1180 && scheme === "light" && which === "parts") {
      await page.emulateMedia({ media: "print" });
      await page.setViewportSize({ width: 680, height: 900 });
      await wait();
      const pr = await frame.evaluate((f) => { const cs = (e) => getComputedStyle(e), t = f.querySelector("table"); return { overflow: cs(f).overflowX + " " + cs(f).overflowY, maxh: cs(f).maxHeight, fits: f.scrollWidth <= f.clientWidth + 1 && t.getBoundingClientRect().width <= f.getBoundingClientRect().width + 1, sticky: [...f.querySelectorAll("th, td, caption")].some((c) => cs(c).position === "sticky"), w: Math.round(t.getBoundingClientRect().width), fw: Math.round(f.getBoundingClientRect().width) }; });
      await page.emulateMedia({ media: "screen" });
      await page.setViewportSize({ width: w, height: h });
      got[K].print = pr;
      need(K + " print: no frame, nothing pinned", pr.overflow === "visible visible" && pr.maxh === "none" && !pr.sticky);
      need(K + " print: the table fits an A4 sheet's width", pr.fits);
    }
    await context.close();
  }
  /* a browser that draws its scrollbars (a headless one hides them by default): the frame in the work screen, which scrolls both ways, loses no room to one */
  {
    const sb = await chromium.launch({ channel: "msedge", ignoreDefaultArgs: ["--hide-scrollbars"] }), sctx = await sb.newContext({ viewport: { width: 1180, height: 820 } }), spage = await sctx.newPage();
    await spage.goto(URL + "work.html", { waitUntil: "load" });
    await spage.waitForTimeout(500);
    got.scrollbars = await spage.locator(".amb-wide").first().evaluate((f) => ({ x: f.offsetWidth - f.clientWidth, y: f.offsetHeight - f.clientHeight, both: f.scrollWidth > f.clientWidth && f.scrollHeight > f.clientHeight }));
    need("1180 edge drawing its scrollbars: none takes room", got.scrollbars.both && got.scrollbars.x === 0 && got.scrollbars.y === 0);
    await sctx.close(); await sb.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a wide table: the frame scrolls inside itself and nothing else does, no scrollbar takes room, a table that fits takes none, a short one its own height and a tall one the room less 88px of page; the column, head and corner pinned on the table's ground with an end rule, the corner over both; the pinned column at most 144px; a head's line inside the frame's box over the cells, the head clear of the pinned column and of the end; Tab and the arrow keys; a swipe at its end moves the page; forced colours; print, at 390 in Edge and WebKit and 1180 and 1440, light and dark${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "a wide table", ...got, pass: ok });
}

/* 0.7.40: a sortable head (G2), the specimen's stacking table of four sortable heads (sorted by lot) and its wide board of eight (sorted
   by price), at 390 by touch in Edge and in WebKit and at 1180 and 1440 by mouse and by key in Edge, light and dark. Every head's
   button is 44px each way and the head's whole height, in the head's own type; at 390 the stacked table keeps every sortable head in
   sight as a key (and no other head); a tap, a click, Enter or Space sets that head's aria-sort (ascending first, descending first
   for a head that says so, then it turns) and takes it off every other head of the table and of no other table; amb:sort is fired
   once for each, on the table, bubbling, with the key and the order; the words "Sorted by Held, descending" are said; the marks
   are read as drawn (the chevron's own transform, never the attribute alone): pointing up for ascending, down for descending, and
   the pair of an unsorted head (the glyph shifted down and the up chevron drawn by the button's ::after); the sorted mark and word
   are the ink, the unsorted pair 3:1 and every word 4.5:1 on the ground drawn under them; a key's focus is a drawn ring, Enter and
   Space sort, Tab sorts nothing; a pointer over an unsorted pair darkens it; in a wide table's frame a key's focus brings a head
   under the pinned column clear; print draws the word and the sorted mark alone; under forced colours the pair is drawn in the
   text's colour; the specimen's listener puts a lot A3 before A12 (1180 and 1440 in Edge); no page error. A failing case is named */
if (look("0.7.40: a sortable head (G2), the specimen's stacking table of four")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const wk = await webkit.launch();
  const rgba = (c) => { const a = c.match(/[\d.]+/g).map(Number); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const seen = (fg, bg) => { const f = rgba(fg), b = rgba(bg), m = (x, y) => Math.round(x * f.a + y * (1 - f.a)); return `rgb(${m(f.r, b.r)}, ${m(f.g, b.g)}, ${m(f.b, b.b)})`; };
  /* every sortable head of a table as it is drawn now: its box and its head's, its type, its aria-sort, the mark's own transform and
     colour, the button's ::after (the up chevron of an unsorted pair), the colour of its word and the ground drawn under it */
  const read = (t) => t.evaluate((t) => {
    const R = (e) => e.getBoundingClientRect(), cs = (e, p) => getComputedStyle(e, p);
    const ground = (el) => { for (let n = el; n; n = n.parentElement) { const c = cs(n).backgroundColor, a = c.match(/[\d.]+/g).map(Number); if (a.length < 4 || a[3] > 0) return c; } return "rgb(255, 255, 255)"; };
    return [...t.querySelectorAll("thead th")].filter((th) => th.querySelector(".amb-sort")).map((th) => {
      const p = th.appendChild(document.createElement("i")); p.style.color = "var(--amb-ink)"; const ink = cs(p).color; p.remove();
      const b = th.querySelector(".amb-sort"), m = b.querySelector(".amb-sort__mark"), r = R(b), hr = R(th), mx = new DOMMatrix(cs(m).transform), af = cs(b, "::after"), bs = cs(b), ts = cs(th), sees = (e) => !!e.getClientRects().length && cs(e).display !== "none" && cs(e).visibility !== "hidden";
      return { key: b.getAttribute("data-amb-sort"), word: b.textContent.trim(), sort: th.getAttribute("aria-sort"), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, headH: th.clientHeight, left: r.left, right: r.right, top: r.top, bottom: r.bottom,
        inWin: r.left >= -0.5 && r.right <= document.documentElement.clientWidth + 0.5, shown: sees(b), markShown: sees(m), a: mx.a, d: mx.d, f: mx.f, glyph: m.querySelector("use").getAttribute("href"), markColour: cs(m).color, ink,
        after: af.content, afterDisplay: af.display, afterBg: af.backgroundColor, word_colour: bs.color, ground: ground(th),
        type: [bs.fontSize, bs.fontWeight, bs.letterSpacing, bs.textTransform].join("|") === [ts.fontSize, ts.fontWeight, ts.letterSpacing, ts.textTransform].join("|"), typeAt: [bs.fontSize, ts.fontSize].join("/"),
        ring: bs.outlineStyle + " " + bs.outlineWidth, first: t.tBodies[0].rows[0].children[[...th.parentNode.children].indexOf(th)].textContent.trim() };
    });
  });
  const bank = (K, name, heads, model, wide) => {
    for (const h of heads) {
      const want = model[h.key] || null, at = K + " " + name + " " + h.key;
      need(at + ": aria-sort is " + (want || "absent"), h.sort === want);
      need(at + ": the glyph is the chevron", h.glyph === "#amb-chevron");
      if (want === "ascending") need(at + ": the sorted mark is drawn turned to point up", Math.abs(h.a + 1) < 0.02 && Math.abs(h.d + 1) < 0.02 && h.after === "none");
      else if (want === "descending") need(at + ": the sorted mark is drawn pointing down, as the glyph is", Math.abs(h.a - 1) < 0.02 && Math.abs(h.d - 1) < 0.02 && Math.abs(h.f) < 0.5 && h.after === "none");
      else need(at + ": an unsorted head draws its pair, the glyph shifted down and the up chevron over it, both unturned", Math.abs(h.a - 1) < 0.02 && Math.abs(h.d - 1) < 0.02 && h.f > 1 && h.after !== "none" && h.afterDisplay !== "none" && h.afterBg === h.markColour);
      if (want) need(at + ": the sorted mark and word are the ink, 4.5:1 or more on the ground", h.markColour === h.ink && h.word_colour === h.ink && ratio(seen(h.ink, h.ground), h.ground) >= 4.5);
      else need(at + ": the unsorted pair is 3:1 on the ground and its word 4.5:1", ratio(seen(h.markColour, h.ground), h.ground) >= 3 && ratio(seen(h.afterBg, h.ground), h.ground) >= 3 && ratio(seen(h.word_colour, h.ground), h.ground) >= 4.5);
      need(at + ": the button is 44px each way, the head's whole height, in the head's own type", h.w >= 44 && h.h >= 44 && Math.abs(h.h - h.headH) < 1 && h.type);
      need(at + ": the button is drawn" + (wide ? "" : ", inside the window"), h.shown && h.markShown && (wide || h.inWin));
    }
  };
  for (const [w, h, touch, kit] of [[390, 844, true, "edge"], [390, 844, true, "webkit"], [1180, 820, false, "edge"], [1440, 900, false, "edge"]]) for (const scheme of ["light", "dark"]) {
    const K = w + " " + kit + " " + scheme, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, h, 1, { colorScheme: scheme, hasTouch: touch, isMobile: touch }));
    page.on("pageerror", (e) => errs.push(String(e)));
    const t1 = page.locator("table.amb-table--stack:has(.amb-sort):not([data-amb-sort])").first(), t2 = page.locator(".amb-wide:has(.amb-sort) table").first(), wait = () => page.waitForTimeout(450);
    const tap = async (l, what) => { try { await (touch ? l.tap({ timeout: 4000 }) : l.click({ timeout: 4000 })); } catch (e) { bad.push(K + " " + what + ": the head cannot be " + (touch ? "tapped" : "clicked") + " (hidden, covered or cut)"); } }, head = (t, key) => t.locator(`.amb-sort[data-amb-sort="${key}"]`);
    await page.evaluate(() => { window.__sorts = []; document.addEventListener("amb:sort", (e) => window.__sorts.push({ key: e.detail.key, order: e.detail.order, onTable: e.target.tagName === "TABLE", bubbled: e.bubbles })); });
    const sorts = () => page.evaluate(() => window.__sorts.slice()), said = () => page.evaluate(() => (document.querySelector("[data-amb-live]") || {}).textContent || "");
    const m1 = { lot: "ascending" }, m2 = { price: "ascending" };
    await t1.scrollIntoViewIfNeeded();
    /* as drawn before any tap: Lot sorted ascending, the rest unsorted */
    const first1 = await read(t1);
    bank(K, "stack at rest", first1, m1);
    got[K] = { rest: first1.map((x) => [x.key, x.sort, x.w, x.h, x.headH]) };
    if (w === 390) {
      /* the stacked table at 390 keeps its four sortable heads in sight as a key, and no other head */
      const key = await t1.evaluate((t) => { const th = [...t.querySelectorAll("thead th")], seen = th.filter((x) => x.getClientRects().length && x.getBoundingClientRect().width > 2 && x.getBoundingClientRect().height > 2); return { all: th.length, seen: seen.length, sortable: th.filter((x) => x.querySelector(".amb-sort")).length, row: new Set(seen.map((x) => Math.round(x.getBoundingClientRect().top))).size, rows: Math.round(t.tHead.getBoundingClientRect().height) }; });
      need(K + " stack: at 390 the key holds every sortable head and shows no other", key.seen === key.sortable && key.sortable === 4 && key.rows >= 44);
      got[K].key = key;
    }
    /* by key (Edge, a pointer): Tab to Lot, Enter turns it, Tab to Held, Space sorts it (descending first), Tab to Out, Enter; Tab alone sorts nothing */
    if (!touch) {
      await t1.locator("caption").click();
      await page.keyboard.press("Tab"); await wait();
      const at0 = await page.evaluate(() => { const a = document.activeElement; return { key: a.getAttribute("data-amb-sort"), ring: getComputedStyle(a).outlineStyle + " " + getComputedStyle(a).outlineWidth }; });
      need(K + " key: Tab reaches the first sortable head, which draws a 2px ring", at0.key === "lot" && at0.ring === "solid 2px");
      need(K + " key: Tab alone sorts nothing", (await sorts()).length === 0);
      await page.keyboard.press("Enter"); await wait();
      m1.lot = "descending";
      let ev = await sorts();
      need(K + " key: Enter turns the sorted head (ascending to descending), once", ev.length === 1 && ev[0].key === "lot" && ev[0].order === "descending" && ev[0].onTable && ev[0].bubbled);
      need(K + " key: the focus stays on the button after Enter", (await page.evaluate(() => document.activeElement.getAttribute("data-amb-sort"))) === "lot");
      await page.keyboard.press("Tab"); await page.keyboard.press("Space"); await wait();
      delete m1.lot; m1.held = "descending";
      ev = await sorts();
      need(K + " key: Space sorts the next head, descending first as it says, once", ev.length === 2 && ev[1].key === "held" && ev[1].order === "descending");
      await page.keyboard.press("Tab"); await page.keyboard.press("Enter"); await wait();
      delete m1.held; m1.out = "descending";
      ev = await sorts();
      need(K + " key: Enter on the third head, once", ev.length === 3 && ev[2].key === "out" && ev[2].order === "descending");
      bank(K, "stack after the keys", await read(t1), m1);
      need(K + " key: the words are said", /Sorted by Out, descending/.test(await said()));
      /* a pointer over an unsorted pair darkens it to the second ink */
      const before = (await read(t1)).find((x) => x.key === "lot").markColour;
      await head(t1, "lot").hover(); await page.waitForTimeout(300);
      const over = (await read(t1)).find((x) => x.key === "lot").markColour;
      need(K + " pointer: an unsorted pair darkens under the pointer, still 3:1", over !== before && ratio(seen(over, (await read(t1))[0].ground), (await read(t1))[0].ground) >= 3);
      await page.mouse.move(1, 1);
    }
    /* by tap or click: held three times (descending first, then it turns), lot three times (ascending first, never sorted now), price once */
    const steps = [["held", "descending"], ["held", "ascending"], ["held", "descending"], ["lot", "ascending"], ["lot", "descending"], ["lot", "ascending"], ["price", "descending"]];
    for (const [key, order] of steps) {
      const n = (await sorts()).length;
      await tap(head(t1, key), "tap " + key); await wait();
      for (const k of Object.keys(m1)) delete m1[k];
      m1[key] = order;
      const ev = await sorts(), heads = await read(t1), me = heads.find((x) => x.key === key);
      need(K + " tap " + key + " " + order + ": amb:sort fired once, on the table, bubbling, with the key and the order", ev.length === n + 1 && ev[n].key === key && ev[n].order === order && ev[n].onTable && ev[n].bubbled);
      need(K + " tap " + key + " " + order + ": the others carry no aria-sort", heads.filter((x) => x.key !== key).every((x) => x.sort === null));
      need(K + " tap " + key + " " + order + ": the rows follow (the demo's listener)", me.first === (key === "lot" ? (order === "ascending" ? "A12 Long grain" : "E04 Table salt") : key === "held" ? (order === "descending" ? "150" : "30") : "8.40"));
      need(K + " tap " + key + " " + order + ": said aloud", (await said()).includes("Sorted by " + me.word + ", " + order));
      bank(K, "stack after " + key + " " + order, heads, m1);
    }
    /* the wide board's heads: the same behaviour in a frame that scrolls, and no other table's heads touched */
    await t2.scrollIntoViewIfNeeded();
    bank(K, "wide at rest", await read(t2), m2, true);
    {
      const n = (await sorts()).length;
      await tap(head(t2, "held"), "wide tap held"); await wait();
      for (const k of Object.keys(m2)) delete m2[k];
      m2.held = "descending";
      const ev = await sorts(), heads = await read(t2);
      need(K + " wide: a tap on Held sorts it descending first, once, on the wide table", ev.length === n + 1 && ev[n].key === "held" && ev[n].order === "descending" && ev[n].onTable);
      need(K + " wide: Price lost its aria-sort and the stack's Price kept its own", heads.find((x) => x.key === "price").sort === null && (await read(t1)).find((x) => x.key === "price").sort === "descending");
      bank(K, "wide after Held", heads, m2, true);
      const stick = await t2.evaluate((t) => [...t.querySelectorAll("thead th")].every((th) => getComputedStyle(th).position === "sticky"));
      need(K + " wide: the heads stay pinned", stick);
      await tap(head(t2, "lot"), "wide tap lot"); await wait();
      for (const k of Object.keys(m2)) delete m2[k];
      m2.lot = "ascending";
      bank(K, "wide after the pinned corner", await read(t2), m2, true);
    }
    if (kit === "edge" && !touch) {
      /* a key's focus in the frame: the frame cut short so it scrolls, then scrolled so that the second head stands wholly inside the
         frame yet partly under the pinned column (the browser sees it in view and leaves it there); Tab to it and it is brought clear of the pin */
      await t2.evaluate((t) => { const f = t.parentElement; f.style.maxWidth = "520px"; f.style.scrollBehavior = "auto"; });
      await t2.scrollIntoViewIfNeeded();
      await head(t2, "lot").focus();
      await t2.evaluate((t) => { const th = t.querySelectorAll("thead th")[1]; t.parentElement.scrollLeft = th.getBoundingClientRect().left - t.getBoundingClientRect().left - 40; });
      const under = await t2.evaluate((t) => ({ left: t.querySelectorAll("thead th")[1].getBoundingClientRect().left, pin: t.querySelector("thead th").getBoundingClientRect().right }));
      need(K + " wide: the second head stands under the pinned column before the key reaches it", under.left < under.pin - 20);
      await page.keyboard.press("Tab"); await page.waitForTimeout(200);
      const clear = await t2.evaluate((t) => { const f = t.parentElement, a = document.activeElement, th = a.closest("th"), pin = t.querySelector("thead th"), fr = f.getBoundingClientRect(), hr = th.getBoundingClientRect(); return { key: a.getAttribute("data-amb-sort"), scrolls: f.scrollWidth > f.clientWidth + 1, left: Math.round(hr.left), pin: Math.round(pin.getBoundingClientRect().right), right: Math.round(hr.right), end: Math.round(fr.right) }; });
      need(K + " wide: the frame scrolls once cut short", clear.scrolls);
      need(K + " wide: a key's focus brings a head under the pinned column clear of it, inside the frame", clear.key === "grade" && clear.left >= clear.pin - 0.5 && clear.right <= clear.end + 0.5);
      got[K].clear = clear;
      await t2.evaluate((t) => { t.parentElement.style.maxWidth = ""; });
      /* print draws the word and the sorted mark alone; forced colours draw the pair in the text's colour */
      await page.emulateMedia({ media: "print" });
      const pr = await read(t2);
      const sortedHead = pr.find((x) => x.sort), plain = pr.filter((x) => !x.sort);
      need(K + " print: the sorted head keeps its mark and every other head shows its word alone", !!sortedHead && sortedHead.markShown && plain.every((x) => !x.markShown && x.afterDisplay === "none" && x.w >= 20));
      await page.emulateMedia({ media: "screen", forcedColors: "active" });
      const fc = await t1.evaluate((t) => { const p = document.createElement("span"); p.style.color = "CanvasText"; p.style.backgroundColor = "Canvas"; document.body.appendChild(p); const want = getComputedStyle(p).color, canvas = getComputedStyle(p).backgroundColor; p.remove(); const b = [...t.querySelectorAll("thead th:not([aria-sort]) .amb-sort")][0]; if (!b) return { none: true, want, canvas }; return { bg: getComputedStyle(b, "::after").backgroundColor, want, canvas }; });
      need(K + " forced colours: the unsorted pair's up chevron is drawn in the text's colour, never in the ground's", !fc.none && fc.bg === fc.want && fc.bg !== fc.canvas);
      await page.emulateMedia({ forcedColors: "none" });
      /* the specimen's listener sorts words with digits in them as numbers (0.7.40, the review's L2): a lot A3 stands before A12, as it does in a ledger */
      await t1.evaluate((t) => { const r = t.tBodies[0].rows[0].cloneNode(true); r.cells[0].textContent = "A3 Brown rice"; t.tBodies[0].append(r); });
      for (let i = 0; i < 2 && (await t1.evaluate((t) => t.querySelector('.amb-sort[data-amb-sort="lot"]').closest("th").getAttribute("aria-sort"))) !== "ascending"; i++) { await tap(head(t1, "lot"), "A3 before A12"); await wait(); }
      const lots = await t1.evaluate((t) => [...t.tBodies[0].rows].map((r) => r.cells[0].textContent.trim().split(" ")[0]));
      got[K].lots = lots;
      need(K + " words with digits in them sort as numbers, A3 before A12 in a column sorted ascending (" + lots.join(",") + ")", lots.indexOf("A3") >= 0 && lots.indexOf("A3") < lots.indexOf("A12") && lots.indexOf("A12") < lots.indexOf("B03"));
      /* figures with a percent sign sort by their number (0.7.40, the review's L2 of 0.7.40): a column of another sortable head given -1.3%, +4.2%,
         -5.0%, 12.5% and 0.4% in turn, sorted ascending, reads -5.0% before -1.3% before +4.2% (by words, -1.3% stood before -5.0%) */
      const pk = await t1.evaluate((t) => { const b = [...t.querySelectorAll(".amb-sort")].find((x) => x.getAttribute("data-amb-sort") !== "lot"), th = b.closest("th"), at = [...th.parentNode.children].indexOf(th), v = ["-1.3%", "+4.2%", "-5.0%", "12.5%", "0.4%"];
        [...t.tBodies[0].rows].forEach((r, i) => { r.children[at].textContent = v[i % v.length]; }); return b.getAttribute("data-amb-sort"); });
      for (let i = 0; i < 2 && (await t1.evaluate((t, k) => t.querySelector('.amb-sort[data-amb-sort="' + k + '"]').closest("th").getAttribute("aria-sort"), pk)) !== "ascending"; i++) { await tap(head(t1, pk), "figures with a percent sign"); await wait(); }
      const pcts = got[K].pcts = await t1.evaluate((t, k) => { const th = t.querySelector('.amb-sort[data-amb-sort="' + k + '"]').closest("th"), at = [...th.parentNode.children].indexOf(th); return [...t.tBodies[0].rows].map((r) => r.children[at].textContent.trim()); }, pk);
      need(K + " figures with a percent sign sort by their number, ascending (" + pcts.join(",") + ")", pcts.length > 4 && pcts.map((x) => parseFloat(x)).every((x, i, a) => !i || a[i - 1] <= x));
    }
    need(K + ": no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a sortable head: each head's button 44px each way and the head's whole height in the head's own type, the stacked key at 390 holding every sortable head (Edge and WebKit), a tap, a click, Enter and Space set ascending, descending, ascending and clear the others, amb:sort once for each on the table with the key and order, the words said, the marks read as drawn (up for ascending, down for descending, the pair unsorted) at 3:1 and the words 4.5:1, a pointer darkening the pair, a key's focus clearing the pinned column in a wide frame, print, forced colours, at 390, 1180 and 1440, light and dark${ok ? "" : " " + bad.slice(0, 40).join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "a sortable head", ...got, pass: ok, failures: bad.slice(0, 40) });
}

/* 0.7.40 (the review's M1): the sort mark under forced colours is drawn in the colour of its word, both halves of the unsorted pair and the sorted
   chevron. Chromium keeps an svg's own colour under forced colours, so the mark's own colour was drawn in the palette's Canvas or in a
   mid grey and only the pair's upper half (a ::after) took the system's text colour: on a dark palette with the shell held light the sorted chevron
   was a dark blue on black (1.41:1), and on a light palette with the shell held dark a white one on white. Each case is read as pixels (the page at four times the
   pixels, the mark's box cut out, the stroke pixel farthest from the ground taken, decoded here): the stacking table's four heads (one sorted
   ascending, three not) at 1180 in Edge, with the device light, the device dark, the device dark with the shell held light and the device light
   with the shell held dark. A sorted head's chevron is read whole. An unsorted head's pair is read in its two halves apart, the upper one (the
   button's ::after) with the glyph hidden, and the lower one (the glyph) in the rows under the upper chevron's, where nothing else is drawn. Every
   read is the colour the system draws the button's word in, within 12 a channel, and 7:1 or more on the ground under it. No page error. A failing
   case is named */
if (look("0.7.40 (the review's M1): the sort mark under forced colours is drawn in")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const decode = (buf) => {
    let p = 8, w = 0, h = 0, ct = 0;
    const idat = [];
    while (p < buf.length) {
      const n = buf.readUInt32BE(p), t = buf.toString("latin1", p + 4, p + 8);
      if (t === "IHDR") { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ct = buf[p + 17]; } else if (t === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + n));
      p += 12 + n;
    }
    const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), out = Buffer.alloc(stride * h);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)];
      for (let x = 0; x < stride; x++) {
        const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        out[y * stride + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
    }
    return { w, h, at: (x, y) => [out[y * stride + x * bpp], out[y * stride + x * bpp + 1], out[y * stride + x * bpp + 2]] };
  };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const [scheme, held] of [["light", ""], ["dark", ""], ["dark", "light"], ["light", "dark"]]) {
    const K = `1180 edge forced colours, device ${scheme}${held ? ", shell held " + held : ""}`, errs = [];
    const { context, page } = await open(1180, 820, 4, { colorScheme: scheme, forcedColors: "active" });
    page.on("pageerror", (e) => errs.push(String(e)));
    const boxes = await page.evaluate((held) => {
      const t = document.querySelector("table.amb-table--stack:has(.amb-sort):not([data-amb-sort])");
      if (held) document.getElementById("page").setAttribute("data-theme", held);
      for (let n = t; n; n = n.parentElement) n.style.scrollBehavior = "auto";
      t.scrollIntoView({ block: "center" });
      return [...t.querySelectorAll("thead th")].map((th) => { const m = th.querySelector(".amb-sort__mark"), r = m.getBoundingClientRect(), b = th.querySelector(".amb-sort"); return { sort: th.getAttribute("aria-sort") || "no", x: r.left, y: r.top, w: r.width, h: r.height, word: getComputedStyle(b).color, key: b.getAttribute("data-amb-sort") }; });
    }, held);
    await page.waitForTimeout(150);
    need(K + " the four heads' marks were found", boxes.length === 4 && boxes.filter((b) => b.sort === "ascending").length === 1);
    got[K] = [];
    const num = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
    const hide = (key, on) => page.evaluate(([key, on]) => { document.querySelector('table.amb-table--stack .amb-sort[data-amb-sort="' + key + '"] .amb-sort__mark').style.visibility = on ? "hidden" : ""; }, [key, on]);
    const grab = async (m) => decode(await page.screenshot({ type: "png", clip: { x: m.x, y: m.y - 2, width: m.w, height: m.h + 4 } }));
    /* the stroke pixel farthest from the ground (the shot's corner) in rows y0 to y1 and columns x0 to x1 of the shot, in pixels at four times */
    const far = (shot, y0, y1, x0, x1) => { const g = shot.at(0, 0); let best = g, d = -1; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = shot.at(x, y), e = Math.abs(c[0] - g[0]) + Math.abs(c[1] - g[1]) + Math.abs(c[2] - g[2]); if (e > d) { d = e; best = c; } } return best; };
    for (const m of boxes) {
      const want = num(m.word), near = (c) => c.every((v, i) => Math.abs(v - want[i]) <= 12), reads = [];
      if (m.sort === "no") {
        await hide(m.key, true);
        const a = await grab(m);
        await hide(m.key, false);
        const b = await grab(m);
        reads.push(["upper half (the ::after)", far(a, 0, a.h, 0, a.w), a.at(0, 0)], ["lower half (the glyph)", far(b, 42, 50, 24, 40), b.at(0, 0)]);
      } else {
        const a = await grab(m);
        reads.push(["chevron", far(a, 0, a.h, 0, a.w), a.at(0, 0)]);
      }
      got[K].push({ head: m.key, sort: m.sort, word: m.word, reads: reads.map(([what, c, g]) => what + " " + c.join(",") + " on " + g.join(",") + " " + ratio(c, g).toFixed(2)) });
      for (const [what, c, g] of reads) {
        const at = `${K}, ${m.sort === "no" ? "the unsorted " + m.key + " head's pair" : "the sorted " + m.key + " head's"}: the ${what}`;
        need(at + " is drawn in the word's colour (" + c.join(",") + " for " + want.join(",") + ")", near(c));
        need(at + " is 7:1 or more on the ground (" + ratio(c, g).toFixed(2) + ")", ratio(c, g) >= 7);
      }
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  the sort mark under forced colours: both halves of an unsorted pair and the sorted chevron, read as pixels at four times, are the colour of the head's word and 7:1 on the ground, at 1180 in Edge with the device light, dark, dark with the shell held light and light with the shell held dark${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "the sort mark under forced colours", ...got, pass: ok });
}

/* 0.7.38: an explained head opens where its line has no offset parent (a line under a display:none ancestor, or on a page with no
   layout, reads null): a tap or a click opens it all the same, never a throw. The lines of a stacking table made to read a null
   offsetParent, the first head opened by a click at 1180 in Edge and by a tap at 390 in WebKit: no page error, its line drawn and its
   button expanded; and a wide table's line (the work screen's board at 1180, its Free head hung from its start, where the line has no
   room at its end and turns to its other side), made to read null too, still turns and stays inside its frame. A failing case is named */
if (look("0.7.38: an explained head opens where its line has no offset parent (a line")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  const mute = (loc) => loc.evaluate((root) => { for (const l of root.querySelectorAll(".amb-explain__line")) Object.defineProperty(l, "offsetParent", { get: () => null }); });
  for (const [w, h, touch, kit] of [[1180, 820, false, "edge"], [390, 844, true, "webkit"]]) {
    const K = w + " " + kit, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, h, 1, { hasTouch: touch, isMobile: touch }));
    page.on("pageerror", (e) => errs.push(String(e)));
    const t = page.locator("table:has(.amb-explain)").first(), btn = t.locator(".amb-explain__btn").first();
    await t.scrollIntoViewIfNeeded();
    await mute(t);
    if (touch) await btn.tap(); else await btn.click();
    await page.waitForTimeout(150);
    got[K] = await btn.evaluate((b) => { const l = document.getElementById(b.getAttribute("aria-controls")); return { exp: b.getAttribute("aria-expanded"), drawn: l.checkVisibility ? l.checkVisibility() : !l.hidden, op: l.offsetParent }; });
    need(K + " a line with no offset parent: no page error", !errs.length);
    need(K + " a line with no offset parent opens and is drawn", got[K].exp === "true" && got[K].drawn && got[K].op === null);
    await context.close();
  }
  await wk.close();
  {
    const { context, page } = await open(1180, 820, 1, {}, URL + "work.html"), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const frame = page.locator(".amb-wide").first(), free = frame.locator(".amb-explain__btn", { hasText: "Free" });
    await frame.evaluate((f) => { for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto"; f.scrollIntoView({ block: "center" }); f.scrollLeft = 0; [...f.querySelectorAll("thead th")].find((th) => th.textContent.includes("Free")).classList.remove("is-num"); });
    await mute(frame);
    await free.click();
    await page.waitForTimeout(150);
    got.wide = await free.evaluate((b) => { const l = document.getElementById(b.getAttribute("aria-controls")), r = l.getBoundingClientRect(), f = b.closest(".amb-wide").getBoundingClientRect(); return { exp: b.getAttribute("aria-expanded"), turned: l.hasAttribute("data-amb-end"), in: r.left >= f.left - 0.5 && r.right <= f.right + 0.5, op: l.offsetParent }; });
    need("1180 edge a wide table's line with no offset parent: no page error", !errs.length);
    need("1180 edge a wide table's line with no offset parent still turns to its other side and stays in the frame", got.wide.exp === "true" && got.wide.op === null && got.wide.turned && got.wide.in);
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  an explained head opens where its line has no offset parent: no throw, the line drawn and its button expanded, by a click at 1180 in Edge and a tap at 390 in WebKit, and a wide table's line from a head hung from its start, which has no room at its end, still turns to its other side inside its frame${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "an explained head with a line that has no offset parent", ...got, pass: ok });
}

/* 0.7.40 (the review's L1): an explained head's line opens and shuts without moving the screen sideways. At 390 with the text at 200% the
   Parts' ledger (four columns, 431 to 448px wide in a screen 390px wide that clips what it holds) is wider than its screen, and a line
   that fits neither side was brought into view by scrollIntoView, which also scrolls an overflow-x: hidden screen sideways (94px for the
   Date head, 74px for Units) and left it there once the line shut. A line is opened by a click and shut by a second (from the page: a tap
   by Playwright scrolls the screen itself to reach a button that stands partly outside it, as the Units head's does), the long ledger
   and the same ledger as a plain table, the Date head given the Code head's explanation (as the long table's audit does) and the Units
   head's own, in Edge and in WebKit by touch. Read before the tap, with the line open and after it shut: the screen's scrollLeft and the
   page's are 0 each time, and the line is drawn and its head's button says so. In a wide table's frame the sideways scroll is the point
   (the wide table's audit holds that). What the vertical scroll still does is held too: in a window 330px tall the Units head's line, which has no room
   above it and too little below, opens downward and the screen scrolls up to bring the whole line in, clear of its scroll padding at the foot. No page error.
   A failing case is named */
if (look("0.7.40 (the review's L1): an explained head's line opens and shuts without")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  /* page-side: the ledger found by its mark, the screen that scrolls it, and the two sideways positions */
  const READ = (tb) => {
    let sc = tb.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    sc = sc || document.scrollingElement;
    return [sc.scrollLeft, document.scrollingElement.scrollLeft, sc.scrollWidth > sc.clientWidth + 1];
  };
  for (const kit of ["edge", "webkit"]) for (const table of ["long", "plain"]) for (const head of [1, 3]) {
    const K = `390 ${kit} 200% ${table} table, the ${["Code", "Date", "Entry", "Units"][head]} head's line`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(390, 800, 1, { hasTouch: true, isMobile: true }));
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.evaluate(([table, head]) => {
      document.documentElement.style.fontSize = "200%";
      const tb = document.querySelector("table.amb-table--long:not(.amb-table--stack)");
      tb.setAttribute("data-k", "ledger");
      if (table === "plain") tb.classList.remove("amb-table--long");
      const heads = [...tb.querySelectorAll("thead > tr > th")];
      if (head === 1) {
        const from = heads[0].querySelector(".amb-explain"), clone = from.cloneNode(true), line = clone.querySelector(".amb-explain__line"), btn = clone.querySelector(".amb-explain__btn");
        line.id = "explain-ledger-date"; btn.setAttribute("aria-controls", line.id); btn.setAttribute("aria-describedby", line.id); btn.firstChild.nodeValue = "Date";
        heads[1].textContent = ""; heads[1].append(clone);
      }
      for (let n = tb; n; n = n.parentElement) n.style.scrollBehavior = "auto";
      let sc = tb.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      sc = sc || document.scrollingElement;
      sc.scrollTop += tb.getBoundingClientRect().top - (sc === document.scrollingElement ? 0 : sc.getBoundingClientRect().top) - 120;
    }, [table, head]);
    await page.waitForTimeout(200);
    const tbl = page.locator("table[data-k]"), btn = tbl.locator("thead > tr > th").nth(head).locator(".amb-explain__btn");
    const before = got[K] = { before: await tbl.evaluate(READ) };
    need(K + " the ledger is wider than its screen's room and the screen clips it, so the case means something", before.before[2]);
    await btn.evaluate((b) => b.click());
    await page.waitForTimeout(300);
    before.open = await tbl.evaluate(READ);
    before.line = await tbl.evaluate((tb, head) => { const b = tb.querySelectorAll("thead > tr > th")[head].querySelector(".amb-explain__btn"), l = document.getElementById(b.getAttribute("aria-controls")); return { vis: l.checkVisibility ? l.checkVisibility() : !l.hidden, exp: b.getAttribute("aria-expanded"), fit: l.hasAttribute("data-amb-fit"), span: l.hasAttribute("data-amb-span") }; }, head);
    need(K + " the click opened the line", before.line.vis && before.line.exp === "true");
    need(K + " the screen's and the page's scrollLeft stay 0 with the line open (" + before.open[0] + " and " + before.open[1] + ")", before.open[0] === 0 && before.open[1] === 0);
    await btn.evaluate((b) => b.click());
    await page.waitForTimeout(300);
    before.shut = await tbl.evaluate(READ);
    need(K + " the second click shut it", (await btn.getAttribute("aria-expanded")) === "false");
    need(K + " the screen's and the page's scrollLeft stay 0 once it is shut (" + before.shut[0] + " and " + before.shut[1] + ")", before.shut[0] === 0 && before.shut[1] === 0);
    need(K + " no page error", !errs.length);
    await context.close();
  }
  /* what the vertical scroll still does: in a window 330px tall with the text at 200%, the Units head 110px from the screen's top has no room for its line
     above it and not enough under it (the dock and the screen's scroll padding hold the foot), so it opens downward and the screen scrolls up by what is
     left out of sight: the whole line stands within the screen less its scroll padding at the foot, the screen moved up, the screen's scrollLeft 0 */
  for (const kit of ["edge", "webkit"]) {
    const K = `330 tall ${kit} 200% the Units head's line under a short room`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 390, height: 330 }, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(390, 330, 1, { hasTouch: true, isMobile: true }));
    page.on("pageerror", (e) => errs.push(String(e)));
    const set = await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      const R = (e) => e.getBoundingClientRect(), tb = document.querySelector("table.amb-table--long:not(.amb-table--stack)");
      tb.setAttribute("data-k", "ledger");
      for (let n = tb; n; n = n.parentElement) n.style.scrollBehavior = "auto";
      let sc = tb.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      const th = tb.querySelectorAll("thead > tr > th")[3];
      sc.scrollTop += R(tb).top - R(sc).top;
      sc.scrollTop += R(th).top - R(sc).top - 110;
      return { headAt: Math.round(R(th).top - R(sc).top), scrolled: sc.scrollTop };
    });
    await page.waitForTimeout(200);
    await page.locator("table[data-k] thead > tr > th").nth(3).locator(".amb-explain__btn").evaluate((b) => b.click());
    await page.waitForTimeout(300);
    const g = got[K] = await page.evaluate(() => {
      const R = (e) => e.getBoundingClientRect(), tb = document.querySelector("table[data-k]"), l = tb.querySelectorAll("thead > tr > th")[3].querySelector(".amb-explain__line");
      let sc = tb.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      const cs = getComputedStyle(sc), S = R(sc), r = R(l);
      return { up: l.hasAttribute("data-amb-up"), vis: l.checkVisibility ? l.checkVisibility() : !l.hidden, top: r.top - S.top, bottom: S.bottom - r.bottom, padFoot: parseFloat(cs.scrollPaddingBottom) || 0, scrolled: sc.scrollTop, left: sc.scrollLeft };
    });
    got[K].headAt = set.headAt; got[K].before = set.scrolled;
    /* about 110px: WebKit's scrollTop is whole pixels, so where the page's own offset is a fraction the head stands at 109 or 111 (0.7.43 moved the Parts by 1,175px) */
    need(K + " the head stood about 110px down (" + set.headAt + ") and the line opened downward, with no room above it", Math.abs(set.headAt - 110) <= 1 && g.vis && !g.up);
    need(K + " the screen scrolled up to bring the line in (" + Math.round(set.scrolled) + " to " + Math.round(g.scrolled) + ")", g.scrolled > set.scrolled + 5);
    need(K + " the whole line stands clear of the screen's scroll padding at its foot (" + Math.round(g.bottom) + "px of room against " + g.padFoot + "px)", g.bottom >= g.padFoot - 1.5 && g.top >= 0);
    need(K + " the screen's scrollLeft is 0", g.left === 0);
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  an explained head's line opens and shuts without moving the screen sideways: at 390 with the text at 200%, the long ledger and the plain one, the Date head's line and the Units head's, a click and a second click, scrollLeft 0 on the screen and the page before, open and shut, in Edge and WebKit; and in a window 330px tall the line the screen has to scroll up for is brought in whole${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "an explained head's line moves nothing sideways", ...got, pass: ok });
}

/* 0.7.40: a stacked table's head stands still, whatever a page sets (the Desk's finding b). A page's own CSS that makes `thead th`
   sticky (written here as a consumer would, a plain `thead th { position: sticky; top: 0 }` in a stylesheet of the page's own origin,
   which the page's policy allows) would make each cell of a stacked table's key the containing block of its line: the line drew as
   wide as its word. At 390 by touch in Edge and in WebKit, in the Parts' stacking table whose heads explain themselves, the consumer's
   rule is live (a table that does not stack has a sticky head), every head cell of the stacked table is static, and a tapped head's
   line spans the key (the head row's width, within 1px), hangs from it (its top the row's foot, 4px under, within 2px) and is no
   narrower than 100px nor taller than 120px (a line stuck to a cell drew 46px wide and 360px tall). A failing case is named */
if (look("0.7.40: a stacked table's head stands still, whatever a page sets (the")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  for (const kit of ["edge", "webkit"]) {
    const K = "390 " + kit, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); page = await context.newPage(); }
    else ({ context, page } = await open(390, 844, 1, { hasTouch: true, isMobile: true }, "about:blank"));
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.route("**/consumer-head.css", (r) => r.fulfill({ contentType: "text/css", body: "thead th { position: sticky; top: 0; background: Canvas; }" }));
    await page.goto(URL, { waitUntil: "load" });
    await page.waitForTimeout(400);
    await page.evaluate(() => new Promise((done) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "./consumer-head.css"; l.onload = done; l.onerror = done; document.head.append(l); }));
    const t = page.locator("table.amb-table--stack:has(.amb-explain)").first(), btn = t.locator(".amb-explain__btn").first();
    await t.evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); });
    await page.waitForTimeout(200);
    await btn.tap();
    await page.waitForTimeout(200);
    got[K] = await t.evaluate((tb) => {
      const rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right }; }, th = [...tb.querySelectorAll("thead th")], own = th.find((x) => x.querySelector(".amb-explain")), tr = own.parentElement, line = tb.querySelector(".amb-explain__line:not([hidden])");
      const plain = [...document.querySelectorAll("table.amb-table:not(.amb-table--stack) thead th")][0];
      return { live: plain ? getComputedStyle(plain).position : "no plain table", stacked: getComputedStyle(tb).display, pos: th.map((x) => getComputedStyle(x).position), tr: rect(tr), line: line ? rect(line) : null };
    });
    const g = got[K];
    need(K + " the consumer's sticky rule is live on a table that does not stack", g.live === "sticky");
    need(K + " every head cell of the stacked table is static", g.pos.length >= 5 && g.pos.every((p) => p === "static" || p === "absolute"));
    need(K + " a tapped head's line is drawn", !!g.line);
    need(K + " the line spans the key", !!g.line && Math.abs(g.line.l - g.tr.l) <= 1 && Math.abs(g.line.r - g.tr.r) <= 1);
    need(K + " the line hangs from the key's foot", !!g.line && Math.abs(g.line.t - (g.tr.b + 4)) <= 2);
    need(K + " the line is no narrower than 100px and no taller than 120px (a few lines, not a tower)", !!g.line && g.line.w >= 100 && g.line.h <= 120);
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a stacked table's head stands still: with a page's own rule that makes thead th sticky live, each head cell of the stacked table is static and a tapped head's line spans the key and hangs from its foot, at 390 by touch in Edge and WebKit${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "a stacked table's head stands still", ...got, pass: ok });
}

/* 0.7.40: a long table's head kept in view (G4). A long ledger of twelve lines (amb-table--long) in the Parts (the page's screen, its app bar
   floating over it and its dock under it), in the work screen's order (a screen at 390; from 960 a pane that scrolls apart under its place
   head) and in the report (a document's page, nothing floating); the work screen's and the report's ledgers stack on a phone (the review's M2
   and N1 of 0.7.40), so at 390 each is read with amb-table--stack taken off, as a long table that fits a phone would stand (N2), at 390 by touch in Edge and in WebKit, at 1180 in Edge and WebKit and at 1440 in Edge, light and dark. Scrolled to 40 per cent of the table, every head cell stands where it was sent and nowhere else:
   its top is the room above it (the bar's foot where the bar floats over the scroller, 0 in a pane and a page), within 1px; each is
   sticky; its ground is the nearest ground drawn under the table, or the surface where that ground is a mood's wash (a
   document's page from 0.7.52, which must be one); its rule is a 1px solid bottom border, the table's borders
   are separate, and as drawn (the screenshot's pixels, decoded here) the row at the head's foot is that rule's colour; nothing
   of a row shows through it (a hit at the start, the middle and the end of each cell lands on that cell), also when every cell of
   the body is positioned as a chip or a glyph may make it (the head is over the rows); the caption is not pinned. In light: a head's
   line opens below it (or above), never spans the row, stays inside what scrolls it, is no wider than 11rem where it was narrowed,
   and is drawn over the cells, positioned or not; the dock and a pane's foot stand over the head where it passes under them, and the
   app bar's circle stands over the head where the table's end pushes it up under it. Where a table stacks (390: the Parts' second, the
   work screen's and the report's), the stacked long table lays out exactly as it does without amb-table--long; from 720px of its container its head sticks as the other's does. A
   control the keyboard takes to in a line is the next audit's. At 1180 in Edge (light, Parts): forced colours keep the head
   opaque with its rule drawn, and print sets nothing sticky. In Edge (a page at 1180, and a screen with a bar at 390) the safe area is
   part of the room above. A screen at 390 and a pane at 1180 that run under the bar (the hero taken away) keep their head below the
   bar's foot. In a sheet (390 and 1180) the head stands at the sheet's own top. At 360, in Edge and WebKit, a line that fits neither
   side (the Date head given the Code head's explanation) narrows to 11rem, from its start where that holds it and from its end,
   the head made a column of figures, where only the start does; it stays inside the screen, below its head, over the cells. No page
   error. A failing case is named. G4_ENVS (a list of "390 edge", "1180 edge", "360 webkit" and the like) narrows a mutation run to
   the environments it needs */
if (look("0.7.40: a long table's head kept in view (G4). A long ledger of twelve")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  /* a PNG as Playwright writes it, as the thumb's audit reads one */
  const decode = (buf) => {
    let p = 8, w = 0, h = 0, ct = 0;
    const idat = [];
    while (p < buf.length) {
      const n = buf.readUInt32BE(p), t = buf.toString("latin1", p + 4, p + 8);
      if (t === "IHDR") { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ct = buf[p + 17]; } else if (t === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + n));
      p += 12 + n;
    }
    const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), out = Buffer.alloc(stride * h);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)];
      for (let x = 0; x < stride; x++) {
        const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        out[y * stride + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
    }
    return { w, h, at: (x, y) => [out[y * stride + x * bpp], out[y * stride + x * bpp + 1], out[y * stride + x * bpp + 2]] };
  };
  const rgba = (c) => { const m = /rgba?\(([^)]*)\)/.exec(c) || [0, "0,0,0,0"], p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const blend = (top, under) => { const t = rgba(top), u = rgba(under); return [0, 1, 2].map((i) => t[i] * t[3] + u[i] * (1 - t[3])); };
  /* page-side: the long table scrolled to 40 per cent of it, measured where it stands */
  const HALF = (tb, positioned) => {
    const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e), num = (s) => parseFloat(s) || 0;
    for (let n = tb; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    let sc = tb.parentElement; while (sc && !/(auto|scroll)/.test(cs(sc).overflowY)) sc = sc.parentElement;
    const bar = document.querySelector(".amb-appbar"), S = R(sc), B = bar && R(bar), room = B && B.left < S.right && B.right > S.left ? Math.max(0, B.bottom - S.top) : 0;
    const ths = [...tb.querySelectorAll("thead > tr > th")], body = [...tb.querySelectorAll("tbody > tr > *")], T0 = R(tb);
    if (positioned) for (const c of body) c.style.position = "relative";
    sc.scrollTop += T0.top - (S.top + room) + 0.4 * T0.height;
    const T = R(tb), opaque = (c) => { const a = /^rgba\(.*,\s*([\d.]+)\)$/.exec(c); return !(a && +a[1] === 0) && c !== "transparent"; };
    let ground = "", washed = false; for (let n = tb.parentElement; n && !ground; n = n.parentElement) if (opaque(cs(n).backgroundColor)) { ground = cs(n).backgroundColor; washed = /radial-gradient/.test(cs(n).backgroundImage); }
    /* 0.7.52: where that ground is a mood's wash, the head stands on a surface (nothing it hides shows through; glass seamed) */
    const probe = document.createElement("i"); probe.style.backgroundColor = "var(--amb-surface)"; tb.parentElement.append(probe); const surface = cs(probe).backgroundColor; probe.remove();
    const at = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest("th"); };
    const hits = ths.map((t) => { const r = R(t), y = r.top + r.height / 2; return [r.left + 6, r.left + r.width / 2, r.right - 6].map((x) => at(x, y) === t); });
    const r0 = R(ths[0]), line = cs(ths[0]);
    return {
      kind: /amb-stack/.test(sc.className) ? "pane" : /amb-sheet/.test(sc.className) ? "sheet" : "screen", room, scrolled: Math.round(sc.scrollTop), tops: ths.map((t) => Math.round((R(t).top - S.top) * 10) / 10),
      sticky: ths.every((t) => cs(t).position === "sticky"), z: ths.map((t) => num(cs(t).zIndex)), ground, washed, surface, bgs: ths.map((t) => cs(t).backgroundColor), collapse: cs(tb).borderCollapse,
      rule: [line.borderBottomStyle, num(line.borderBottomWidth), line.borderBottomColor], caption: cs(tb.querySelector("caption")).position, hits, inTable: T.bottom - r0.bottom,
      head: { left: r0.left, top: r0.top, bottom: r0.bottom, width: r0.width }, rows: body.length, doc: document.documentElement.scrollWidth <= innerWidth + 1, scr: sc.scrollWidth <= sc.clientWidth + 1,
    };
  };
  /* page-side: one head's line, where it stands, against the head, what scrolls the table and what is drawn on top */
  const LINE = (tb, i) => {
    const R = (e) => e.getBoundingClientRect(), b = tb.querySelectorAll(".amb-explain__btn")[i], l = document.getElementById(b.getAttribute("aria-controls")), lr = R(l), th = b.closest("th"), tr = R(th);
    let sc = tb.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    const S = R(sc), on = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && l.contains(e); };
    return { head: b.textContent.trim(), exp: b.getAttribute("aria-expanded"), vis: l.checkVisibility ? l.checkVisibility() : !l.hidden, span: l.hasAttribute("data-amb-span"), fit: l.hasAttribute("data-amb-fit"), start: l.hasAttribute("data-amb-start"), up: l.hasAttribute("data-amb-up"),
      below: l.hasAttribute("data-amb-up") ? lr.bottom <= tr.top + 1 : lr.top >= tr.bottom - 1, in: lr.left >= S.left - 0.5 && lr.right <= S.right + 0.5 && lr.left >= -0.5 && lr.right <= innerWidth + 0.5,
      over: on(lr.left + lr.width / 2, lr.top + 8) && on(lr.left + 8, lr.bottom - 4) && on(lr.right - 8, lr.bottom - 4), w: Math.round(lr.width), th: { left: tr.left, right: tr.right } };
  };
  const ENVS = [[390, 844, true, "edge"], [390, 844, true, "webkit"], [1180, 820, false, "edge"], [1180, 820, false, "webkit"], [1440, 900, false, "edge"]].filter(([w, , , k]) => !process.env.G4_ENVS || process.env.G4_ENVS.split(",").includes(w + " " + k));
  const PLACES = [["parts", URL], ["work", URL + "work.html"], ["doc", URL + "report.html"]], SEL = "table.amb-table--long:not(.amb-table--stack)";
  /* the report's and the work screen's ledgers stack on a phone (the review's M2 and N1 of 0.7.40): from 720px each is read as it stands, a table
     whose head sticks; at 390 amb-table--stack is taken off it, so each is read as a long table that fits a phone would stand there (N2: a
     document's long table read at 390), and the stacked block below reads them stacked */
  const SELOF = (which) => (which === "parts" ? SEL : "table.amb-table--long");
  for (const [w, h, touch, kit] of ENVS) for (const scheme of ["light", "dark"]) for (const [which, at] of PLACES) {
    const K = `${w} ${kit} ${scheme} ${which}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: touch, isMobile: touch }); page = await context.newPage(); await page.goto(at, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, h, 1, { colorScheme: scheme, hasTouch: touch, isMobile: touch }, at));
    page.on("pageerror", (e) => errs.push(String(e)));
    const tbl = page.locator(SELOF(which)).first(), wait = () => page.waitForTimeout(150), press = (loc) => loc.evaluate((b) => b.click());
    if (which !== "parts" && w < 720) { await tbl.evaluate((tb) => tb.classList.remove("amb-table--stack")); await wait(); }
    const g = got[K] = await tbl.evaluate(HALF, false);
    await wait();
    const room = g.room;
    need(K + " twelve lines, a table the screen can scroll by", g.rows >= 40 && g.inTable > 100);
    need(K + " the scroller is " + (which === "work" && w >= 960 ? "a pane" : "a screen"), g.kind === (which === "work" && w >= 960 ? "pane" : "screen"));
    need(K + " the room above is " + (which === "doc" || (which === "work" && w >= 960) ? "0" : "the app bar's foot, 52px"), which === "doc" || (which === "work" && w >= 960) ? room === 0 : room >= 40);
    need(K + " every head cell is sticky", g.sticky);
    need(K + " every head cell stands at the room above, within 1px " + g.tops.join(","), g.tops.every((t) => Math.abs(t - room) <= 1));
    /* 0.7.52: a document's page is its mood's wash, so there the head stands on a surface; elsewhere on the nearest ground drawn */
    const headGround = g.washed ? g.surface : g.ground;
    if (which === "doc") need(K + " a document's page is its mood's wash (" + g.ground + ")", g.washed);
    need(K + (g.washed ? " on the wash the head cell's ground is the surface " + g.surface : " the head cell's ground is the nearest ground drawn under the table") + " (" + g.bgs.join(", ") + ")", !!g.ground && rgba(headGround)[3] === 1 && g.bgs.every((b) => b === headGround));
    need(K + " the head's rule is a 1px solid bottom border, in a table of separate borders", g.rule[0] === "solid" && g.rule[1] === 1 && g.collapse === "separate" && rgba(g.rule[2])[3] > 0);
    need(K + " the caption is not pinned", g.caption === "static");
    need(K + " no row shows through the head (a hit at each cell's start, middle and end lands on that cell)", g.hits.every((x) => x.every(Boolean)));
    need(K + " nothing scrolls sideways", g.doc && g.scr);
    /* the rule as drawn: the row at the head's foot is the rule's colour over the head's ground */
    const y0 = Math.round(g.head.bottom) - 4, want = blend(g.rule[2], headGround);
    let shot = null;
    try { shot = decode(await page.screenshot({ type: "png", clip: { x: Math.round(g.head.left) + 2, y: y0, width: 4, height: 6 } })); } catch (x) { shot = null; }
    g.drawn = shot ? [2, 3, 4].map((r) => shot.at(1, r).join(",")) : ["the head is off the screen"];
    need(K + " the rule is drawn at the head's foot, as pixels " + g.drawn.join(" | ") + " for " + want.map(Math.round).join(","), !!shot && [2, 3, 4].some((r) => shot.at(1, r).every((v, i) => Math.abs(v - want[i]) <= 8)));
    /* the head is over the rows, though every cell of the body is positioned */
    const p = got[K].positioned = await tbl.evaluate(HALF, true);
    need(K + " the head is over the rows when the body's cells are positioned too", p.hits.every((x) => x.every(Boolean)) && p.z.every((z) => z >= 1));
    await tbl.evaluate((tb) => { for (const c of tb.querySelectorAll("tbody > tr > *")) c.style.position = ""; });
    if (scheme === "light") {
      /* each head that explains itself, its line opened while the head is stuck, the body positioned and not */
      const btns = tbl.locator(".amb-explain__btn");
      got[K].lines = [];
      for (let i = 0, n = await btns.count(); i < n; i++) for (const positioned of [false, true]) {
        await tbl.evaluate(HALF, positioned);
        await wait();
        await press(btns.nth(i));
        await wait();
        const l = await tbl.evaluate(LINE, i);
        got[K].lines.push({ positioned, ...l });
        const L = `${K} ${l.head} line${positioned ? " (body positioned)" : ""}`;
        need(L + " opens", l.exp === "true" && l.vis);
        need(L + " opens below its head, or above", l.below);
        need(L + " never spans the row", !l.span);
        need(L + " stands inside what scrolls it", l.in);
        need(L + " is drawn over the cells", l.over);
        need(L + " is 11rem wide where it was narrowed", !l.fit || l.w <= 177);
        await page.keyboard.press("Escape"); await wait();
        await tbl.evaluate((tb) => { for (const c of tb.querySelectorAll("tbody > tr > *")) c.style.position = ""; });
      }
      /* the dock, and a pane's foot, stand over the head where it passes under them, and the bar's circle where the table's end pushes the head up under it */
      const over = await tbl.evaluate((tb) => {
        const R = (e) => e.getBoundingClientRect(), th = [...tb.querySelectorAll("thead > tr > th")], out = {};
        let sc = tb.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
        const inHead = (x, y) => th.find((t) => { const r = R(t); return r.left <= x && r.right >= x && r.top <= y && r.bottom >= y; });
        const shell = document.querySelector(".amb-shell"), dock = shell.querySelector(":scope > .amb-dock > .amb-tabbar"), bar = shell.querySelector(":scope > .amb-appbar .amb-circle"), pill = document.querySelector(".amb-foot .amb-pill");
        if (dock && dock.getClientRects().length) {
          const d = R(dock), x = d.left + d.width / 2, y = d.top + d.height / 2, nat = () => R(tb.querySelector("caption")).bottom;
          sc.scrollTop += nat() - (d.top + 4);
          const e = document.elementFromPoint(x, y);
          out.dock = { overlaps: !!inHead(x, y), on: !!e && !!e.closest(".amb-tabbar") };
        }
        if (pill && pill.getClientRects().length) {
          const q = R(pill), x = q.left + q.width / 2, y = q.top + q.height / 2, nat = () => R(tb.querySelector("caption")).bottom;
          sc.scrollTop += nat() + R(th[0]).height / 2 - y;
          const e = document.elementFromPoint(x, y);
          out.foot = { overlaps: !!inHead(x, y), on: !!e && pill.contains(e) };
        }
        if (bar) {
          const c = R(bar), x = c.left + c.width / 2, y = c.top + c.height / 2, T = R(tb), r0 = R(th[0]);
          sc.scrollTop += T.bottom - (y + r0.height / 2);
          const e = document.elementFromPoint(x, y);
          out.bar = { overlaps: !!inHead(x, y), on: !!e && !!e.closest(".amb-circle") };
        }
        return out;
      });
      got[K].over = over;
      for (const [what, o] of Object.entries(over)) need(`${K} the ${what} stands over the head where it passes under it` + (o.overlaps ? "" : " (they do not meet here: " + JSON.stringify(o) + ")"), !o.overlaps || o.on);
      if (w === 390 && which !== "doc") need(K + " the dock and the bar were both met by the head", !!over.dock && over.dock.overlaps && !!over.bar && over.bar.overlaps);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  /* where a table stacks: the stacked long table lays out as it does without amb-table--long (390: the Parts' second table, the work screen's and
     the report's, 0.7.41), and from 720px of its container its head sticks as the other's does (the Parts' second table) */
  for (const [w, h, touch, kit] of ENVS.filter(([w]) => w === 390 || w === 1180)) for (const [which, at] of w === 390 ? PLACES : PLACES.slice(0, 1)) {
    const K = `${w} ${kit} ${which === "parts" ? "" : which + " "}stacked`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }); page = await context.newPage(); await page.goto(at, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, h, 1, { hasTouch: touch, isMobile: touch }, at));
    page.on("pageerror", (e) => errs.push(String(e)));
    const stk = page.locator("table.amb-table--long.amb-table--stack").first();
    if (w === 390) {
      got[K] = await stk.evaluate((tb) => {
        const R = (e) => e.getBoundingClientRect(), shape = () => [...tb.querySelectorAll("caption, thead, thead > tr > th, tbody > tr, tbody > tr > *")].map((e) => { const r = R(e); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(","); });
        tb.scrollIntoView({ block: "center" });
        const th = [...tb.querySelectorAll("thead > tr > th")], pos = th.map((t) => getComputedStyle(t).position), long = shape();
        tb.classList.remove("amb-table--long");
        const plain = shape();
        tb.classList.add("amb-table--long");
        return { same: long.length === plain.length && long.every((v, i) => v === plain[i]), n: long.length, pos, bg: th.map((t) => getComputedStyle(t).backgroundColor) };
      });
      need(K + " the stacked long table lays out as it does without amb-table--long", got[K].same && got[K].n > 40);
      need(K + " its head cells stand still, on no ground of their own", got[K].pos.every((p) => p === "static" || p === "absolute") && got[K].bg.every((b) => /^rgba\(.*,\s*0\)$/.test(b) || b === "transparent"));
    } else {
      const s = await stk.evaluate(HALF, false);
      got[K] = s;
      need(K + " from 720px of its container the stacked long table's head sticks at the room above, within 1px", s.sticky && s.tops.every((t) => Math.abs(t - s.room) <= 1) && s.room >= 40);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  /* a line that fits neither side (360, by touch, in Edge and WebKit): the Date head given the Code head's explanation, which hangs from a third of the way
     along a screen 360px wide, with no room at either side for 18rem. The line narrows (data-amb-fit, no wider than 11rem), takes a side that holds it, and
     stays inside the screen, below its head, never spanning, over the cells. Given the head's start (the Date head as it is) it keeps its side; made a column of figures (the line
     hung from its end, where the head has 148px) it takes the start's. */
  for (const [kit, from] of [["edge", "its start"], ["edge", "its end"], ["webkit", "its start"], ["webkit", "its end"]]) {
    if (process.env.G4_ENVS && !process.env.G4_ENVS.split(",").includes("360 " + kit)) continue;
    const K = `360 ${kit} a line that fits neither side, hung from ${from}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(360, 800, 1, { hasTouch: true, isMobile: true }));
    page.on("pageerror", (e) => errs.push(String(e)));
    const tbl = page.locator(SEL).first();
    await tbl.evaluate(HALF, false);
    await tbl.evaluate((tb) => {
      const heads = [...tb.querySelectorAll("thead > tr > th")], from = heads[0].querySelector(".amb-explain"), clone = from.cloneNode(true), line = clone.querySelector(".amb-explain__line"), btn = clone.querySelector(".amb-explain__btn");
      line.id = "explain-ledger-date"; btn.setAttribute("aria-controls", line.id); btn.setAttribute("aria-describedby", line.id); btn.firstChild.nodeValue = "Date";
      heads[1].textContent = ""; heads[1].append(clone);
    });
    if (from === "its end") await tbl.evaluate((tb) => tb.querySelectorAll("thead > tr > th")[1].classList.add("is-num"));
    await page.waitForTimeout(150);
    await tbl.locator(".amb-explain__btn").nth(1).evaluate((b) => b.click());
    await page.waitForTimeout(150);
    const l = got[K] = await tbl.evaluate(LINE, 1);
    need(K + " opens", l.exp === "true" && l.vis);
    need(K + " was narrowed, to 11rem or less (" + l.w + "px)", l.fit && l.w <= 177);
    need(K + " stands on the side that holds it", from === "its start" ? !l.start : l.start);
    need(K + " never spans the row", !l.span);
    need(K + " stands inside the screen", l.in);
    need(K + " opens below its head", l.below);
    need(K + " is drawn over the cells", l.over);
    need(K + " no page error", !errs.length);
    await context.close();
  }
  /* a sheet (Edge, 390 and 1180): a long table in the work screen's sheet, with a second under it to scroll by, keeps its head at the sheet's own top, the room above it nothing */
  for (const [w, h, touch] of [[390, 844, true], [1180, 820, false]]) {
    if (process.env.G4_ENVS && !process.env.G4_ENVS.split(",").includes(w + " edge")) continue;
    const K = `${w} edge a long table in a sheet`, { context, page } = await open(w, h, 1, { hasTouch: touch, isMobile: touch }, URL + "work.html");
    got[K] = await page.evaluate(async () => {
      const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e), src = document.querySelector("table.amb-table--long"), sheet = document.querySelector("dialog.amb-sheet"), body = sheet.querySelector(".amb-sheet__body") || sheet, tb = src.cloneNode(true);
      for (const x of tb.querySelectorAll(".amb-explain")) x.parentElement.textContent = x.querySelector(".amb-explain__btn").textContent;
      /* the work screen's ledger stacks under 720px (0.7.41), and a sheet is its own amb container: the copy is the long table a sheet would hold */
      tb.classList.remove("amb-table--stack");
      body.append(tb); body.append(tb.cloneNode(true));
      sheet.showModal();
      await new Promise((done) => setTimeout(done, 700));
      sheet.style.scrollBehavior = "auto";
      const S = R(sheet), T = R(tb), th = [...tb.querySelectorAll("thead > tr > th")], edge = S.top + sheet.clientTop;
      sheet.scrollTop += T.top - S.top + 0.4 * T.height;
      return { scrolled: Math.round(sheet.scrollTop), tops: th.map((t) => Math.round((R(t).top - edge) * 10) / 10), sticky: th.every((t) => cs(t).position === "sticky"), hits: th.every((t) => { const r = R(t), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && e.closest("th") === t; }) };
    });
    need(K + " the head stands at the sheet's top, sticky, nothing through it (" + got[K].tops.join(",") + ")", got[K].scrolled > 100 && got[K].sticky && got[K].tops.every((t) => Math.abs(t) <= 1) && got[K].hits);
    await context.close();
  }
  /* the safe area is part of the room above (Edge): a page's head stands as far down as the notch (1180: the report's ledger stacks on a phone), and a
     screen with a bar under the bar, which holds the notch too (390) */
  for (const [which, at, w] of [["doc", URL + "report.html", 1180], ["parts", URL, 390]]) {
    if (process.env.G4_ENVS && !process.env.G4_ENVS.split(",").includes(w + " edge")) continue;
    const K = `${w} edge ${which} safe area`, { context, page } = await open(w, 844, 1, { hasTouch: w < 720, isMobile: w < 720 }, at);
    await page.evaluate(() => document.documentElement.style.setProperty("--amb-safe-top", "47px"));
    await page.waitForTimeout(100);
    got[K] = await page.locator(SELOF(which)).first().evaluate(HALF, false);
    const bar = await page.evaluate(() => { const b = document.querySelector(".amb-appbar"), s = document.querySelector(".amb-screen").getBoundingClientRect(); return b ? b.getBoundingClientRect().bottom - s.top : 0; });
    const want = which === "doc" ? 47 : bar;
    need(K + " the head stands " + (which === "doc" ? "47px down, at the notch's foot" : "at the bar's foot, which holds the notch") + " (" + got[K].tops.join(",") + " for " + want + ")", want >= 47 && got[K].tops.every((t) => Math.abs(t - want) <= 1));
    await context.close();
  }
  /* a screen or a pane that runs under the bar (Edge, 390 and 1180): the work screen's hero taken away leaves its screen, and from 960px its pane, opening
     under the bar's foot a gap down, its head just below the bar's foot */
  for (const [w, h, touch] of [[390, 844, true], [1180, 820, false]]) {
    if (process.env.G4_ENVS && !process.env.G4_ENVS.split(",").includes(w + " edge")) continue;
    const K = `${w} edge ${w < 960 ? "a screen" : "a pane"} with no hero under the bar`, { context, page } = await open(w, h, 1, { hasTouch: touch, isMobile: touch }, URL + "work.html");
    /* the work screen's ledger stacks under 720px (0.7.41): at 390 it is read without amb-table--stack, as a long table that fits a phone */
    await page.evaluate(() => { for (const x of document.querySelectorAll(".amb-screen > .amb-hero")) x.remove(); document.querySelector("table.amb-table--long").classList.remove("amb-table--stack"); });
    await page.waitForTimeout(150);
    const s = got[K] = await page.locator("table.amb-table--long").first().evaluate(HALF, false);
    need(K + ": it scrolls (" + s.kind + "), and its head stands at the bar's foot (" + s.tops.join(",") + " for " + Math.round(s.room) + ")", s.kind === (w < 960 ? "screen" : "pane") && s.room >= 40 && s.sticky && s.tops.every((t) => Math.abs(t - s.room) <= 1));
    await context.close();
  }
  /* a long table with a foot (Edge, 1180): the last line's rule is not doubled by the foot's heavier one, as the wide table's is not */
  if (!process.env.G4_ENVS || process.env.G4_ENVS.split(",").includes("1180 edge")) {
    const { context, page } = await open(1180, 820, 1, {});
    const f = got["1180 edge a foot"] = await page.locator(SEL).first().evaluate((tb) => {
      const cs = (e) => getComputedStyle(e), n = tb.querySelectorAll("thead > tr > th").length, foot = document.createElement("tfoot");
      foot.innerHTML = '<tr><th scope="row">Total</th>' + "<td></td>".repeat(n - 2) + '<td class="is-num">0</td></tr>';
      tb.append(foot);
      return { last: [...tb.querySelectorAll("tbody > tr:last-child > *")].map((c) => cs(c).borderBottomWidth), foot: [...foot.querySelectorAll("tr > *")].map((c) => cs(c).borderTopWidth) };
    });
    need("1180 edge a long table with a foot: the last line's rule is not doubled by the foot's (" + f.last.join(",") + " over " + f.foot.join(",") + ")", f.last.length > 3 && f.last.every((w) => w === "0px") && f.foot.every((w) => w === "2px"));
    await context.close();
  }
  /* forced colours and print (1180, Edge, light, Parts) */
  if (!process.env.G4_ENVS || process.env.G4_ENVS.split(",").includes("1180 edge")) {
    const { context, page } = await open(1180, 820, 1, {}), tb = page.locator(SEL).first();
    await tb.evaluate(HALF, false);
    await page.emulateMedia({ forcedColors: "active" });
    await page.waitForTimeout(150);
    const fc = await tb.evaluate((t) => { const th = [...t.querySelectorAll("thead > tr > th")], cs = (e) => getComputedStyle(e), clear = (c) => /^rgba\(.*,\s*0\)$/.test(c) || c === "transparent"; return { opaque: th.every((c) => !clear(cs(c).backgroundColor)), rule: th.every((c) => cs(c).borderBottomStyle === "solid" && parseFloat(cs(c).borderBottomWidth) >= 1 && !clear(cs(c).borderBottomColor)) }; });
    await page.emulateMedia({ forcedColors: "none", media: "print" });
    await page.setViewportSize({ width: 680, height: 900 });
    await page.waitForTimeout(150);
    const pr = await tb.evaluate((t) => { const th = [...t.querySelectorAll("thead > tr > th")], cs = (e) => getComputedStyle(e); return { sticky: th.some((c) => cs(c).position === "sticky"), clear: th.every((c) => /^rgba\(.*,\s*0\)$/.test(cs(c).backgroundColor) || cs(c).backgroundColor === "transparent"), fits: t.getBoundingClientRect().width <= innerWidth + 1 }; });
    got["1180 edge forced colours and print"] = { fc, pr };
    need("1180 edge forced colours: the head stays opaque", fc.opaque);
    need("1180 edge forced colours: the head's rule is drawn", fc.rule);
    need("1180 edge print: nothing is pinned, no ground drawn, the table fits", !pr.sticky && pr.clear && pr.fits);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a long table's head kept in view: scrolled to 40 per cent of a ledger of twelve lines, every head cell is sticky at the room above it (the bar's foot where the bar floats over the screen, 0 in a pane that scrolls apart and on a document's page, the safe area as part of it), on the ground the table stands on (a surface on a document's wash), its rule drawn at its foot, no row through it, over the rows; a head's line below it, never spanning, over the cells; the dock, a pane's foot and the bar over the head; a stacked one unchanged; forced colours and print; at 390 in Edge and WebKit, 1180 in Edge and WebKit and 1440 in Edge, light and dark${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "a long table's head kept in view", ...got, pass: ok });
}

/* 0.7.40 (the review's H1): a control the keyboard takes to in a long table comes to rest clear below the stuck head. The control's scroll
   margin (52px) clears the head only where the scroller holds the room above the head in its own scroll-padding (a docked screen, a pane);
   a plain screen under an app bar has none, and a larger text makes the head taller than 52px, so a link wholly under the stuck head
   counted as in view and nothing scrolled. A link is set in the fifth line of the Parts' long ledger and the ledger scrolled until the link
   stands wholly under the head (its top 6px under the head's top); then the keyboard takes the focus to it: a real Shift+Tab from a link
   in the eighth line in Edge, a script's focus after a key press in WebKit (whose Tab does not reach a link). At rest the link is 8px or
   more below the head's foot and is what a point at its centre lands on. In the Parts (a docked screen
   under a bar), the report (a document's page, nothing floating), the work screen (a docked screen at 390, a pane from 960) and the Salt
   QR accounts frame's plain screen under a bar (the long ledger cloned into it), at 100% and at 200% text, at 390 by touch and at 1180,
   in Edge and WebKit. A click's focus is left alone: a click on a control that stands 2px below the head takes the focus (not
   :focus-visible), and the scroller moves nothing, the 6px that 8px clear would ask for included; so does a click in a text field there, which
   is :focus-visible (the review's L1 of 0.7.40). The report's and the work screen's ledgers stack on a phone (four columns, the guide's W3 row):
   at 390 the audit takes amb-table--stack off them, so each is read as a long table that fits a phone would stand there (the review's N1 and
   N2 of 0.7.40), and as they stand from 720px. A failing case is named. G4_ENVS narrows a mutation run to environments ("390 edge" and the
   like) and G4_PLACES to places ("parts", "plain", "work", "doc") */
if (look("0.7.40 (the review's H1): a control the keyboard takes to in a long table")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  const ENVS = [[390, 844, true, "edge"], [390, 844, true, "webkit"], [1180, 820, false, "edge"], [1180, 820, false, "webkit"]].filter(([w, , , k]) => !process.env.G4_ENVS || process.env.G4_ENVS.split(",").includes(w + " " + k));
  const PLACES = [["parts", URL], ["work", URL + "work.html"], ["doc", URL + "report.html"], ["plain", URL]].filter(([p]) => !process.env.G4_PLACES || process.env.G4_PLACES.split(",").includes(p));
  /* page-side: the text size set, the plain screen made where asked, a link set in the fifth and in the eighth line, and the ledger scrolled until the
     fifth line's link stands wholly under the stuck head */
  const SET = ([pct, plain, near, stacked, field, unstack]) => {
    document.documentElement.style.fontSize = pct;
    const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e);
    let tb = document.querySelector(stacked ? "table.amb-table--long" : "table.amb-table--long:not(.amb-table--stack)");
    if (unstack) tb.classList.remove("amb-table--stack");
    if (plain) {
      const shell = [...document.querySelectorAll(".spec-frame > .amb-shell")].find((s) => s.querySelector(":scope > .amb-appbar") && s.querySelector(":scope > .amb-screen:not(.amb-screen--docked)"));
      if (!shell) return { err: "no plain screen under a bar" };
      const screen = shell.querySelector(":scope > .amb-screen"), copy = tb.cloneNode(true), box = document.createElement("div"), after = document.createElement("div");
      for (const x of copy.querySelectorAll("[id]")) x.id = "k-" + x.id;
      for (const b of copy.querySelectorAll(".amb-explain__btn")) { b.setAttribute("aria-controls", "k-" + b.getAttribute("aria-controls")); b.setAttribute("aria-describedby", "k-" + b.getAttribute("aria-describedby")); }
      box.className = "amb-stack"; box.append(copy); screen.append(box);
      for (let i = 0; i < 30; i++) { const p = document.createElement("p"); p.textContent = "End"; after.append(p); }
      screen.append(after);
      tb = copy;
    }
    for (let n = tb; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    if (plain) tb.closest(".amb-shell").scrollIntoView({ block: "start" });
    let sc = tb.parentElement; while (sc && !/(auto|scroll)/.test(cs(sc).overflowY)) sc = sc.parentElement;
    sc = sc || document.scrollingElement;
    const S = sc === document.scrollingElement ? { top: 0 } : R(sc), rows = tb.tBodies[0].rows;
    const mk = (r, id) => { const a = document.createElement("a"); a.href = "#" + id; a.id = id; a.textContent = "Open"; rows[r].children[2].append(" ", a); return a; };
    let tgt;
    if (near) { tgt = document.createElement(field ? "input" : "span"); if (field) { tgt.type = "text"; tgt.size = 6; tgt.setAttribute("aria-label", "Note"); } else { tgt.tabIndex = 0; tgt.textContent = "Note"; } tgt.id = "k-tgt"; rows[4].children[2].append(" ", tgt); } else { tgt = mk(4, "k-tgt"); mk(7, "k-start"); }
    const th = tb.querySelector("thead > tr > th");
    sc.scrollTop += R(tb).top - S.top + 0.3 * R(tb).height;
    sc.scrollTop += R(tgt).top - (near ? R(th).bottom + 2 : R(th).top + 6);
    const t = R(tgt), h = R(th);
    return { kind: sc === document.scrollingElement ? "page" : /amb-stack/.test(sc.className) ? "pane" : "screen", docked: sc.classList.contains("amb-screen--docked"), spt: cs(sc).scrollPaddingTop, headH: Math.round(h.height), headTop: Math.round(h.top - S.top), under: near ? t.top >= h.bottom && t.top < h.bottom + 4 : t.top >= h.top && t.bottom <= h.bottom, scrolled: sc.scrollTop };
  };
  const AFTER = () => {
    const R = (e) => e.getBoundingClientRect(), t = document.getElementById("k-tgt"), th = t.closest("table").querySelector("thead > tr > th"), r = R(t), h = R(th), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { focused: document.activeElement === t, fv: t.matches(":focus-visible"), gap: Math.round((r.top - h.bottom) * 10) / 10, seen: hit === t || t.contains(hit) };
  };
  for (const [w, h, touch, kit] of ENVS) for (const pct of ["", "200%"]) for (const [which, at] of PLACES) {
    const K = `${w} ${kit} ${which} ${pct || "100%"} keyboard`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }); page = await context.newPage(); await page.goto(at, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, h, 1, { hasTouch: touch, isMobile: touch }, at));
    page.on("pageerror", (e) => errs.push(String(e)));
    const own = which === "doc" || which === "work", set = got[K] = await page.evaluate(SET, [pct, which === "plain", false, own, false, own && w < 720]);
    need(K + " the case was made (" + (set.err || "") + ")", !set.err);
    if (!set.err) {
      await page.waitForTimeout(150);
      need(K + " the link began wholly under the head", set.under);
      await page.keyboard.press("Shift");
      if (kit === "edge") { await page.evaluate(() => document.getElementById("k-start").focus({ preventScroll: true })); await page.keyboard.press("Shift+Tab"); }
      else await page.evaluate(() => document.getElementById("k-tgt").focus());
      /* a bounded poll, never a fixed pause: under a full shoot's load WebKit read the link at 300ms before the frame that clears it had run
         (1180, the report at 200%, once in a full run, green five times alone). It waits up to 2s in wall time for 8px clear, then reads */
      await page.waitForTimeout(300);
      await page.waitForFunction(() => { const t = document.getElementById("k-tgt"), th = t && t.closest("table").querySelector("thead > tr > th"); return !!th && t.getBoundingClientRect().top - th.getBoundingClientRect().bottom >= 8; }, null, { timeout: 2000, polling: 50 }).catch(() => {});
      const a = got[K].after = await page.evaluate(AFTER);
      need(K + " the keyboard's focus reached the link, as :focus-visible", a.focused && a.fv);
      need(K + " the link comes to rest 8px or more below the head's foot (" + a.gap + "px, the head " + set.headH + "px, " + set.kind + ")", a.gap >= 8);
      need(K + " a point at the link's centre lands on the link, not on the head", a.seen);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  /* a click's focus is left alone: a note (a span with a tab stop) stands 2px below the head; a real click on it takes the focus, which is not
     :focus-visible, and the scroller moves nothing (where the keyboard's focus would move it the 6px that lacks of 8px) */
  /* a click in a text field (the review's L1 of 0.7.40): a field matches :focus-visible on a click, so the keyboard's scroll ran under the pointer */
  for (const [w, h, touch, kit] of ENVS.filter(([w]) => w === 1180)) for (const which of ["plain", "parts"]) for (const field of [false, true]) {
    if (!PLACES.some(([p]) => p === which)) continue;
    const K = `${w} ${kit} ${which} click${field ? " in a text field" : ""}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, h, 1, { hasTouch: touch, isMobile: touch }));
    page.on("pageerror", (e) => errs.push(String(e)));
    const set = await page.evaluate(SET, ["200%", which === "plain", true, false, field]);
    need(K + " the case was made (" + (set.err || "") + ")", !set.err && set.under);
    if (!set.err) {
      await page.waitForTimeout(150);
      const SCROLL = () => { const t = document.getElementById("k-tgt"); let sc = t.parentElement; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement; sc = sc || document.scrollingElement; return sc.scrollTop; };
      const spot = await page.evaluate(() => { const t = document.getElementById("k-tgt"), r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return { x, y, hit: document.elementFromPoint(x, y) === t }; });
      need(K + " the note can be clicked (nothing over it)", spot.hit);
      const before = await page.evaluate(SCROLL);
      await page.mouse.click(spot.x, spot.y);
      await page.waitForTimeout(300);
      const c = got[K] = await page.evaluate(() => { const t = document.getElementById("k-tgt"); return { focused: document.activeElement === t, fv: t.matches(":focus-visible") }; });
      c.before = before; c.after = await page.evaluate(SCROLL);
      need(K + " the click took the focus" + (field ? "" : ", and it is not :focus-visible"), c.focused && (field || !c.fv));
      need(K + " the scroller does not move (" + c.before + " to " + c.after + ")", c.before === c.after);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a control the keyboard takes to in a long table rests 8px or more below the stuck head: a link set wholly under it, in the Parts, the work screen, the report and a plain screen under an app bar, at 100% and 200% text, at 390 by touch and 1180, a real Shift+Tab in Edge and a script's focus after a key in WebKit, and the link is what is hit at its centre; a click's focus moves nothing${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "a control the keyboard takes to rests clear below the stuck head", ...got, pass: ok });
}

/* 0.7.37: a status end of five (G11). What always holds, wherever it stands: every control 44px each way, inside its
   status and the window, its glyph drawn; in a working shell's bar row nothing of the bar within 12px of it and one line;
   the segment's row its own height; the link a real address with no target. And where the room is, what it keeps: its
   words at 720 (on a line of its own) and from 1180 (one line); in the bar row at 1300px its words, and from 960px the
   flag's word. The part at 360, 390, 600, 720, 1180, 1440 and 1920 (by touch under 720), light and dark. The bar row (the
   wide frame, its shell's own box held at a width), in Edge and WebKit: as it stands at 960, 1012, 1280 and 1300 (at 960
   the end's words go and the state's word is kept, 0.7.38); the Desk's six titles with its counts and with counts of 128 and
   999, at 960, 1180, 1280, 1440 and 1920, always in the bar's row (the moderator's condition of 24 Nov 2026); counts of
   128, 1,204 and 999 at 960 (the state's word goes, the flag keeps its own), then counts of five digits raised in place
   (read again the next frame, a further step taken); a title of 23 letters
   (cut at 960, the status keeping the bar; whole at 1300); that title with counts of four digits at 960 (the head's row),
   1280 and 1440 (the bar's); text at 125% with counts over 99 at 960 (the bar's row, the flag's word gone) and at 200%
   (the head's row at 960, the bar's at 1280 and 1920); a window at 150% text resized back and forth across the width
   where it leaves the bar, which it never crosses back before 16px more, and widened 4px at a time, back by 20px. Under
   forced colours a phone's flag dot, its word gone, drawn apart from its ground; an end of three worded pills (its circles
   taken out) at 480 by touch; an end drawn again twice from a template at 560, read both times; the link, tapped, opens in
   its own tab. No page error. A failing case is named */
if (look("0.7.37: a status end of five (G11). What always holds, wherever it stands")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); }, settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))));
  const read = (st) => st.evaluate((st) => {
    const R = (e) => e.getBoundingClientRect(), s = R(st), end = st.querySelector(".amb-status__end"), e = R(end), l = R(st.querySelector(".amb-status__live")), lab = st.querySelector(".amb-status__label"), seg = st.parentElement.querySelector(".amb-segment"), vw = document.documentElement.clientWidth;
    const ctl = [...end.children].map((x) => { const r = R(x), wd = x.querySelector(".amb-status__word"), g = x.querySelector(".amb-icon"); return { w: Math.round(r.width), h: Math.round(r.height), word: !!wd && getComputedStyle(wd).position !== "absolute", glyph: !!g && R(g).width > 0 && getComputedStyle(g).display !== "none", in: r.left >= s.left - 0.5 && r.right <= s.right + 0.5 && r.left >= -0.5 && r.right <= vw + 0.5 }; });
    const kids = [...st.children].every((x) => { const r = R(x); return !r.width || (r.left >= s.left - 0.5 && r.right <= s.right + 0.5); });
    const flag = st.querySelector(".amb-status__flag > .amb-status__word"), sw = st.querySelector(".amb-status__state .amb-status__word"), link = end.querySelector("a"), lifted = getComputedStyle(st).position === "absolute";
    const hero = st.closest(".amb-screen") && st.closest(".amb-screen").querySelector(".amb-hero--compact"), title = hero && hero.querySelector(".amb-hero__title");
    const clear = !lifted || !hero || [...hero.children].every((x) => { const t = R(x); return !t.width || t.right <= s.left - 11.5 || t.bottom <= s.top || t.top >= s.bottom; });
    const sh = st.closest(".amb-shell"), scs = getComputedStyle(sh);
    return { shell: Math.round(sh.clientWidth - parseFloat(scs.paddingLeft) - parseFloat(scs.paddingRight)), h: Math.round(s.height), line2: e.top > l.bottom - 2, cut: lab.scrollWidth > lab.clientWidth + 1, seg: seg ? Math.round(R(seg).height) : 0, ctl, kids, lifted, clear, mark: st.getAttribute("data-amb-fit") || "", titleCut: !!title && title.hasAttribute("data-amb-fit"), flagWord: !!flag && getComputedStyle(flag).position !== "absolute", stateWord: !!sw && getComputedStyle(sw).position !== "absolute", link: link ? { target: link.hasAttribute("target"), whole: /^[^#]./.test(link.getAttribute("href") || "") } : null };
  });
  const fit = (r, n = 5) => !!r && r.ctl.length === n && r.kids && r.ctl.every((c) => c.w >= 44 && c.h >= 44 && c.in && c.glyph), pills = (r) => r.ctl.filter((c, i) => i < 3);
  const words = (r) => pills(r).every((c) => c.word), bare = (r) => pills(r).every((c) => !c.word);
  const barOk = (r) => fit(r) && r.clear && (r.lifted ? !r.line2 && r.h <= 48 : r.mark.includes("out"));
  for (const [w, h, touch] of [[360, 780, true], [390, 844, true], [600, 900, true], [720, 900, false], [1180, 820, false], [1440, 900, false], [1920, 1080, false]]) for (const scheme of ["light", "dark"]) {
    const { context, page } = await open(w, h, 1, { colorScheme: scheme, hasTouch: touch, isMobile: touch }), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const part = page.locator(".spec-stage .amb-status:has(> .amb-status__end > :nth-child(5))").first();
    await part.scrollIntoViewIfNeeded(); await settle(page);
    const p = await read(part), k = "part " + w + " " + scheme;
    got[k] = p;
    need(k, fit(p) && p.seg <= 60 && p.link && !p.link.target && p.link.whole && !errs.length);
    need(k + " words", w < 480 ? p.line2 && bare(p) : w === 720 ? p.line2 && words(p) : w >= 1180 ? !p.line2 && words(p) : true);
    await context.close();
  }
  /* the bar row and its cases, in Edge and in WebKit; the frame's shell held at a width by a script's own style */
  const wk = await webkit.launch(), bar = {};
  const BIG = ["128", "1,204", "999"], SMALL = ["12", "3", "12"], FOUR = ["1,204", "2,310", "1,875"], FIVE = ["12,345", "23,456", "34,567"], DESK = ["Today", "Money", "Stock", "Pricing", "Network", "Record"];
  for (const kit of ["edge", "webkit"]) for (const scheme of ["light", "dark"]) {
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 2700, height: 1080 }, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300); }
    else ({ context, page } = await open(2700, 1080, 1, { colorScheme: scheme }));
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const st = page.locator(".spec-frame--wide .amb-status:has(> .amb-status__end > :nth-child(5))").first();
    await st.scrollIntoViewIfNeeded();
    /* the shell's own box held at px, the width its container queries read, whatever its frame's border, and slid to the
       window's start so a wide one stays in the window (the specimen centres its column) */
    const at = async (px) => { await st.evaluate((s, px) => { const sh = s.closest(".amb-shell"); sh.style.width = ""; sh.style.marginLeft = ""; if (!px) return; sh.style.width = px + "px"; const cs = getComputedStyle(sh), c = sh.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); sh.style.width = 2 * px - c + "px"; sh.style.marginLeft = 8 - sh.getBoundingClientRect().left + "px"; }, px); await settle(page); return read(st); };
    const counts = (list) => st.evaluate((s, list) => s.querySelectorAll(".amb-status__end .amb-segment__count").forEach((n, i) => { n.textContent = list[i]; }), list);
    const titled = (t) => st.evaluate((s, t) => { s.closest(".amb-screen").querySelector(".amb-hero__title").textContent = t; }, t);
    const text = (pct) => st.evaluate((s, pct) => { document.documentElement.style.fontSize = pct; }, pct);
    const g = { errs }, K = kit + " " + scheme;
    for (const px of [960, 0, 1280, 1300]) g["at" + (px || "own")] = await at(px);
    /* the Desk's places, light only (the scheme moves nothing here) */
    if (scheme === "light") {
      g.desk = [];
      for (const t of DESK) for (const c of [SMALL, ["128", "999", "999"]]) {
        await titled(t); await counts(c);
        for (const px of [960, 1180, 1280, 1440, 1920]) { const r = await at(px); g.desk.push(t + " " + c.join("/") + " " + px + (r.lifted && barOk(r) && r.shell === px ? "" : " FAIL")); }
      }
      await titled("Orders"); await counts(SMALL);
    }
    /* counts raised in place at 960, the width unmoved, so only the end's own size can bring the read again */
    /* counts over 99 at 960, read fresh: the state's word goes and the flag keeps its own; then counts of five digits raised
       in place, the width unmoved, so only the end's own size can bring the read again, and it must take a further step */
    await counts(BIG); g.big960k = await at(960); await counts(FIVE); await settle(page); g.raised = await read(st); await counts(BIG);
    g.big1280 = await at(1280);
    await text("125%"); g.outBig = await at(960); await text(""); await counts(SMALL);
    await titled("Orders and payments due"); g.title960 = await at(960); g.title1100 = await at(1100); g.title1300 = await at(1300);
    await counts(FOUR); g.long960 = await at(960); g.long1280 = await at(1280); g.long1440 = await at(1440);
    await counts(SMALL); await titled("Orders");
    await text("125%"); g.text960 = await at(960); g.text1280 = await at(1280);
    await text("200%"); g.big960 = await at(960); g.big1280b = await at(1280); g.big1920 = await at(1920);
    await text(""); await settle(page);
    /* back and forth across the edge: 150% text and counts of four digits, the widest width at which it leaves the bar
       found by halving, then that width and one more five times over, then 16px more (back in the bar) */
    if (scheme === "light") {
      await text("150%"); await counts(FOUR);
      let lo = 960, hi = 2000;
      if ((await at(hi)).lifted && !(await at(lo)).lifted) {
        /* each probe forgets where it last left, so the search finds the edge itself, not the hold */
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; await st.evaluate((s) => { s.ambOut = null; }); if ((await at(mid)).lifted) hi = mid; else lo = mid; }
        await at(lo + 40); await at(lo);
        const seq = [];
        for (let i = 0; i < 5; i++) { seq.push((await at(lo + 1)).lifted); seq.push((await at(lo)).lifted); }
        const back = await at(lo + 17);
        /* and widened 4px at a time from where it left: back in the bar by 20px, the hold never carried along */
        await st.evaluate((s) => { s.ambOut = null; }); await at(lo + 40); await at(lo);
        let came = null;
        for (let d = 4; d <= 40; d += 4) if ((await at(lo + d)).lifted) { came = d; break; }
        g.edge = { at: lo, seq: seq.map((x) => (x ? "bar" : "head")).join(" "), back: back.lifted && barOk(back), came };
      } else g.edge = { at: null };
      await text(""); await counts(SMALL); await settle(page);
    }
    bar[K] = g;
    need(K + " errors", !errs.length);
    for (const c of ["at960", "atown", "at1280", "at1300", "big960k", "raised", "big1280", "outBig", "title960", "title1100", "title1300", "long960", "long1280", "long1440", "text960", "text1280", "big960", "big1280b", "big1920"]) need(K + " " + c, g[c] && barOk(g[c]));
    for (const [c, px] of Object.entries({ at960: 960, big960k: 960, raised: 960, outBig: 960, title960: 960, text960: 960, title1100: 1100, at1280: 1280, big1280: 1280, text1280: 1280, at1300: 1300, title1300: 1300, long960: 960, long1280: 1280, long1440: 1440, big960: 960, big1280b: 1280, big1920: 1920 })) need(K + " " + c + " width", g[c] && g[c].shell === px);
    need(K + " flag kept", [g.at960, g.atown, g.at1280, g.at1300, g.big1280, g.big960k].every((r) => r.lifted && r.flagWord));
    need(K + " words at 1300", words(g.at1300) && !g.at1300.mark);
    need(K + " only the words at 960", g.at960.lifted && /words/.test(g.at960.mark) && !/flag|title|out/.test(g.at960.mark));
    need(K + " counts over 99 at 960", g.big960k.lifted && g.big960k.stateWord === false && !/flag|title|out/.test(g.big960k.mark));
    need(K + " raised read again", g.raised.mark !== g.big960k.mark && /flag|out/.test(g.raised.mark));
    need(K + " title cut", g.title960.lifted && g.title960.titleCut && !g.title1300.titleCut);
    need(K + " long title, four digits", !g.long960.lifted && g.long1280.lifted && g.long1440.lifted);
    need(K + " text125", g.outBig.lifted && /flag/.test(g.outBig.mark) && !g.outBig.flagWord && !g.outBig.stateWord);
    need(K + " text200 out", !g.big960.lifted && g.big1280b.lifted && g.big1920.lifted);
    if (g.desk) need(K + " desk " + g.desk.filter((x) => x.endsWith("FAIL")).join(", "), g.desk.length === 60 && g.desk.every((x) => !x.endsWith("FAIL")));
    if (g.edge) need(K + " edge held " + JSON.stringify(g.edge), g.edge.at && g.edge.seq === "head head head head head head head head head head" && g.edge.back);
    if (g.edge) need(K + " edge let go " + JSON.stringify(g.edge), g.edge.came >= 16 && g.edge.came <= 20);
    /* the link, tapped, opens where it is: one tab, at its address */
    if (kit === "edge" && scheme === "light") {
      await page.route("**/accounts/approve", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Approve</title>" }));
      await at(1300);
      await st.locator("a").click();
      await page.waitForURL("**/accounts/approve", { timeout: 5000 }).catch(() => {});
      g.opened = { here: page.url().endsWith("/accounts/approve"), tabs: context.pages().length };
      need("link opens here", g.opened.here && g.opened.tabs === 1);
      /* under forced colours, the flag's word not drawn (a phone's row), its dot is still drawn apart from its ground */
      const fc = await open(390, 844, 1, { forcedColors: "active", hasTouch: true, isMobile: true }), fst = fc.page.locator(".spec-stage .amb-status:has(> .amb-status__end > :nth-child(5))").first();
      await fst.scrollIntoViewIfNeeded();
      await settle(fc.page);
      g.forced = await fst.evaluate((s) => { const d = s.querySelector(".amb-status__flag > .amb-chip__dot"), w = s.querySelector(".amb-status__flag > .amb-status__word"); let n = s, bg = ""; while (n && /^rgba\(.*,\s*0\)$|^transparent$/.test(bg = getComputedStyle(n).backgroundColor)) n = n.parentElement; return { hidden: getComputedStyle(w).position === "absolute", dot: getComputedStyle(d).backgroundColor, ground: bg }; });
      need("forced dot", g.forced.hidden && g.forced.dot !== g.forced.ground);
      await fc.context.close();
    }
    await context.close();
  }
  await wk.close();
  /* an end of three worded pills, its circles taken out, at 480 by touch: the steps reach it too */
  {
    const { context, page } = await open(480, 900, 1, { hasTouch: true, isMobile: true }), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const part = await page.locator(".spec-stage .amb-status:has(> .amb-status__end > :nth-child(5))").first().elementHandle();
    await part.scrollIntoViewIfNeeded();
    await part.evaluate((s) => s.querySelectorAll(".amb-status__end > .amb-circle").forEach((c) => c.remove())); await settle(page);
    got.three = await read(part);
    need("three worded pills", fit(got.three, 3) && !errs.length);
    await context.close();
  }
  /* an end the app draws again from a template, twice, at 560 by touch: the second, with counts over 99, is read too */
  {
    const { context, page } = await open(560, 900, 1, { hasTouch: true, isMobile: true }), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const part = await page.locator(".spec-stage .amb-status:has(> .amb-status__end > :nth-child(5))").first().elementHandle();
    await part.scrollIntoViewIfNeeded(); await settle(page);
    const redraw = (c) => part.evaluate((s, c) => { const t = document.createElement("template"); t.innerHTML = s.innerHTML; t.content.querySelectorAll(".amb-status__end .amb-segment__count").forEach((n, i) => { n.textContent = c[i]; }); s.replaceChildren(t.content); }, c);
    await redraw(SMALL); await settle(page); await redraw(BIG); await settle(page); await page.waitForTimeout(200);
    got.redrawn = await read(part);
    need("redrawn twice", fit(got.redrawn) && !errs.length);
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a status end of five: every control 44px, inside its status and the window, its glyph drawn, the link a real address with no target; its words kept at 720 on its own line and from 1180 on one, given way under 480; in a working shell's bar row one line clear of the title, its words at 1300 and the flag's word from 960; the Desk's six titles in the bar's row from 960 to 1920; counts over 99 raised in place giving way at 960; a long title cut at 960 and 1100, and with counts of four digits; text at 125% and 200%, the head's row where the bar cannot hold it, never swapped back before 16px more; in Edge and WebKit; a dot seen under forced colours; an end of three worded pills at 480; the link opens in its own tab; light and dark${ok ? "" : " FAILED: " + bad.join("; ") + " " + JSON.stringify({ got, bar })}`);
  if (!ok) failed++;
  audits.push({ what: "a status end of five", ...got, bar, pass: ok });
}

/* 0.7.38: the state's word comes back (G11 Low 1). The steps a status end takes are the fewest that fit, each taken only
   where the row without it does not, and given back as soon as it fits again. In a working shell's bar row (the wide
   frame, its shell's own box held at a width), in Edge and WebKit: at 960 as the specimen stands the state's word is
   drawn with the end's words gone (the room measured: at least 12px clear of the title, and the word 52px wide, where the
   row with both gone had 67px); counts over 99 raised at 960 take it away (the room is short), and counts put back give
   it back; with those counts a window narrowed until it goes and widened back gives it back; at the width where the word is drawn on one side and not the other (found by halving) the read is the same
   across three frames, and a window moved a pixel either side of it five times over reads the same each time, never
   swapping on and off as it is measured. No page error. A failing case is named */
if (look("0.7.38: the state's word comes back (G11 Low 1). The steps a status end")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); }, settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))));
  const wk = await webkit.launch();
  for (const kit of ["edge", "webkit"]) {
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 2700, height: 1080 } }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300); }
    else ({ context, page } = await open(2700, 1080, 1));
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const st = page.locator(".spec-frame--wide .amb-status:has(> .amb-status__end > :nth-child(5))").first();
    await st.scrollIntoViewIfNeeded();
    const at = async (px) => { await st.evaluate((s, px) => { const sh = s.closest(".amb-shell"); sh.style.width = ""; sh.style.marginLeft = ""; if (!px) return; sh.style.width = px + "px"; const cs = getComputedStyle(sh), c = sh.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); sh.style.width = 2 * px - c + "px"; sh.style.marginLeft = 8 - sh.getBoundingClientRect().left + "px"; }, px); await settle(page); return read(); };
    const read = () => st.evaluate((s) => {
      const R = (e) => e.getBoundingClientRect(), r = R(s), hero = s.closest(".amb-screen").querySelector(".amb-hero--compact"), w = s.querySelector(".amb-status__state .amb-status__word"), shown = getComputedStyle(w).position !== "absolute";
      let clear = 1e9; for (const t of hero.children) { const b = R(t); if (b.width) clear = Math.min(clear, r.left - b.right); }
      const sh = s.closest(".amb-shell"), cs = getComputedStyle(sh), wide = R(s.querySelector(".amb-status__label")).width;
      return { shell: Math.round(sh.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), mark: s.getAttribute("data-amb-fit"), word: shown, lifted: getComputedStyle(s).position === "absolute", clear: Math.round(clear * 10) / 10, wordW: shown ? Math.round(R(w).width * 10) / 10 : 0, labelW: Math.round(wide) };
    });
    const counts = (list) => st.evaluate((s, list) => s.querySelectorAll(".amb-status__end .amb-segment__count").forEach((n, i) => { n.textContent = list[i]; }), list);
    const g = { errs }, K = kit;
    g.at960 = await at(960);
    need(K + " word drawn at 960 " + JSON.stringify(g.at960), g.at960.lifted && g.at960.shell === 960 && g.at960.word && g.at960.clear >= 11.5 && g.at960.wordW > 40 && !/state|flag|title|out/.test(g.at960.mark || ""));
    await counts(["128", "1,204", "999"]); await settle(page); g.big = await read();
    need(K + " counts over 99 take the word away " + JSON.stringify(g.big), g.big.lifted && !g.big.word && /state/.test(g.big.mark || ""));
    await counts(["12", "3", "12"]); await settle(page); g.small = await read();
    need(K + " counts put back give the word back " + JSON.stringify(g.small), g.small.lifted && g.small.word && g.small.mark === g.at960.mark && g.small.clear === g.at960.clear);
    /* and by width: counts over 99, a window narrowed until the word must go, then widened back, gives it back */
    await counts(["128", "1,204", "999"]);
    const w1 = await at(1100), w2 = await at(960), w3 = await at(1100);
    need(K + " narrowed until the word goes, widened back " + [w1, w2, w3].map((x) => x.word + "/" + x.mark).join(" "), w1.word && !w2.word && w3.word && w3.mark === w1.mark);
    await counts(["12", "3", "12"]);
    /* the width where the word is drawn on one side and not the other (the end's words come back instead): by halving */
    let lo = 1060, hi = 1100;
    const has = async (px) => (await at(px)).word;
    if ((await has(lo)) && !(await has(hi))) { while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (await has(mid)) lo = mid; else hi = mid; } }
    else lo = hi = 0;
    g.edge = { lo, hi };
    if (lo) {
      const frames = [], seq = [];
      for (const px of [lo, hi]) { const r = [await at(px)]; for (let i = 0; i < 2; i++) { await settle(page); r.push(await read()); } frames.push(r.map((x) => (x.word ? "W" : "-") + "/" + x.mark + "/" + x.clear).join(" | ")); }
      for (let i = 0; i < 5; i++) { const a = await at(lo), b = await at(hi); seq.push((a.word ? "W" : "-") + (b.word ? "W" : "-")); }
      g.edge.frames = frames; g.edge.seq = seq.join(" ");
      need(K + " threshold frames " + JSON.stringify(frames), frames.every((f) => new Set(f.split(" | ")).size === 1) && frames[0].startsWith("W") && frames[1].startsWith("-"));
      need(K + " threshold swaps nothing " + g.edge.seq, g.edge.seq === "W- W- W- W- W-");
    } else need(K + " a threshold was found", false);
    need(K + " errors", !errs.length);
    got[K] = g;
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  the state's word comes back: drawn at 960 with 12px clear, taken away by counts over 99 and given back with them put right, and still across three frames and a pixel either side of the width where it changes, in Edge and WebKit`);
  console.log("        measured: " + ["edge", "webkit"].map((k) => k + " at 960 " + got[k].at960.clear + "px clear with the word " + got[k].at960.wordW + "px, the word changes between " + got[k].edge.lo + " and " + got[k].edge.hi + " (frames " + got[k].edge.seq + ")").join("; "));
  if (!ok) { console.log("        failed: " + bad.join("; ")); failed++; }
  audits.push({ what: "the state's word comes back (G11 Low 1)", ...got, pass: ok });
}

/* 0.7.38: a long state label gives way before the status leaves the bar. The Desk's real state is one label of 332px (about 337px drawn in the bar row at 960, which the audit holds to 325 to 345)
   ("24 Nov 2026 . updated 08:12 . stock counted . build v1565", middle dots, on a button with no aria-label of its own), with no
   amb-status__word to drop; it ends in an ellipsis at 7rem, the last step before the status leaves the bar's row
   (data-amb-fit: label), taken only where the row does not fit without it and given back as it fits. The same state with
   its stamp and version as its word ("Open" then the word, as PlaceHead draws it) gives that word up first (step state)
   and needs no label step. In a working shell's bar row (the wide frame, its shell held at a width), in Edge and WebKit,
   for each of the two shapes: the Desk's six titles with counts of 12/3/12 and of 128/999/999 at 960, 1180, 1280, 1440 and
   1920 stay in the bar's row, one line, 11.5px clear of the title; at 960 one label is cut with an ellipsis (a scroll
   width past its box, mark label) and the other is not (mark state, label "Open"), the button's name in the accessibility
   tree whole in both; at 1440, where the row fits without it, the label is whole and uncut; and for the label alone, text
   at 125% (the status out at 960, in the bar from 1180) and at 200% (out at 960 and 1180, in the bar from 1280 by the
   label's step) behaves as G11's audit has it. No page error. A failing case is named */
if (look("0.7.38: a long state label gives way before the status leaves the bar. The")) {
  const bad = [], got = {}, need = (name, cond) => { if (!cond) bad.push(name); }, settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))));
  const STAMP = "24 Nov 2026 · updated 08:12 · v1565", LABEL = "24 Nov 2026 · updated 08:12 · stock counted · build v1565", WORDED = "Open · " + STAMP;
  const DESK = ["Today", "Money", "Stock", "Pricing", "Network", "Record"], wk = await webkit.launch();
  for (const kit of ["edge", "webkit"]) {
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 2700, height: 1080 } }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300); }
    else ({ context, page } = await open(2700, 1080, 1));
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const st = page.locator(".spec-frame--wide .amb-status:has(> .amb-status__end > :nth-child(5))").first();
    await st.scrollIntoViewIfNeeded();
    /* the Desk's state: a button holding the label, named by what it shows; one label, or "Open" with the rest as its word */
    await st.evaluate((s) => { const old = s.querySelector(".amb-status__state"), b = document.createElement("button"); b.type = "button"; b.className = old.className; b.innerHTML = old.innerHTML; old.replaceWith(b); });
    const shape = (worded) => st.evaluate((s, [worded, label, stamp]) => { const l = s.querySelector(".amb-status__label"); if (worded) { l.textContent = "Open"; const w = document.createElement("span"); w.className = "amb-status__word"; w.textContent = " · " + stamp; l.append(w); } else l.textContent = label; }, [worded, LABEL, STAMP]);
    const at = async (px) => { await st.evaluate((s, px) => { const sh = s.closest(".amb-shell"); sh.style.width = ""; sh.style.marginLeft = ""; if (!px) return; sh.style.width = px + "px"; const cs = getComputedStyle(sh), c = sh.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); sh.style.width = 2 * px - c + "px"; sh.style.marginLeft = 8 - sh.getBoundingClientRect().left + "px"; }, px); await settle(page); return read(); };
    const read = () => st.evaluate((s) => {
      const R = (e) => e.getBoundingClientRect(), r = R(s), hero = s.closest(".amb-screen").querySelector(".amb-hero--compact"), l = s.querySelector(".amb-status__label");
      let clear = 1e9; for (const t of hero.children) { const b = R(t); if (b.width) clear = Math.min(clear, r.left - b.right); }
      const sh = s.closest(".amb-shell"), cs = getComputedStyle(sh);
      return { shell: Math.round(sh.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), mark: s.getAttribute("data-amb-fit"), lifted: getComputedStyle(s).position === "absolute", clear: Math.round(clear * 10) / 10, oneLine: r.height <= 48, cut: l.scrollWidth > l.clientWidth + 1, text: l.textContent, labelW: Math.round(R(l).width), whole: Math.round((() => { const g = document.createRange(); g.selectNodeContents(l); return g.getBoundingClientRect().width; })()) };
    });
    const counts = (list) => st.evaluate((s, list) => s.querySelectorAll(".amb-status__end .amb-segment__count").forEach((n, i) => { n.textContent = list[i]; }), list);
    const titled = (t) => st.evaluate((s, t) => { s.closest(".amb-screen").querySelector(".amb-hero__title").textContent = t; }, t);
    const text = (pct) => st.evaluate((s, pct) => { document.documentElement.style.fontSize = pct; }, pct);
    const inBar = (r, px) => r.lifted && r.shell === px && r.oneLine && r.clear >= 11.5;
    const has = (r, step) => new RegExp("(^| )" + step + "( |$)").test(r.mark || "");
    for (const worded of [false, true]) {
      const g = { desk: [], errs }, K = kit + (worded ? " worded" : " one label");
      await shape(worded);
      for (const t of DESK) for (const c of [["12", "3", "12"], ["128", "999", "999"]]) {
        await titled(t); await counts(c);
        for (const px of [960, 1180, 1280, 1440, 1920]) { const r = await at(px); g.desk.push(t + " " + c[0] + " " + px + (inBar(r, px) ? "" : " FAIL")); }
      }
      need(K + " desk " + g.desk.filter((x) => x.endsWith("FAIL")).join(", "), g.desk.length === 60 && g.desk.every((x) => !x.endsWith("FAIL")));
      await titled("Orders"); await counts(["12", "3", "12"]);
      g.at960 = await at(960);
      if (!worded) need(K + " cut at 960 " + JSON.stringify(g.at960), inBar(g.at960, 960) && g.at960.cut && has(g.at960, "label") && g.at960.text === LABEL && g.at960.whole >= 325 && g.at960.whole <= 345);
      else need(K + " the word first at 960 " + JSON.stringify(g.at960), inBar(g.at960, 960) && has(g.at960, "state") && !has(g.at960, "label") && !g.at960.cut && g.at960.text === WORDED);
      /* the accessibility tree: the button's name is the whole label, not what the ellipsis or the clip leaves */
      g.tree = await st.locator("button.amb-status__state").ariaSnapshot();
      need(K + " name whole " + g.tree, g.tree.includes(worded ? WORDED : LABEL));
      g.at1440 = await at(1440);
      need(K + " whole at 1440 " + JSON.stringify(g.at1440), inBar(g.at1440, 1440) && !g.at1440.cut && !has(g.at1440, "label") && (worded ? !has(g.at1440, "state") : true));
      if (!worded) for (const [pct, rows] of [["125%", { 960: false, 1180: true }], ["200%", { 960: false, 1180: false, 1280: true, 1920: true }]]) {
        await text(pct); g["t" + pct] = {};
        for (const [px, bar] of Object.entries(rows)) { const r = await at(+px); g["t" + pct][px] = r.lifted ? r.mark || "whole" : "out"; need(K + " " + pct + " at " + px + (bar ? " in the bar" : " out"), bar ? inBar(r, +px) : !r.lifted && r.shell === +px); }
        await text("");
      }
      if (!worded) need(K + " 200% at 1280 by the label's step " + g["t200%"][1280], /label/.test(g["t200%"][1280]));
      need(K + " errors", !errs.length);
      got[K] = g;
    }
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a long state label gives way before the status leaves the bar: the Desk's six titles with counts stay in the bar's row from 960 to 1920 on a 332px label with no word (cut with an ellipsis at 960) and on a state whose stamp is its word (the word goes first), the name whole in the accessibility tree, whole at 1440, text at 125% and 200% out where it must, in Edge and WebKit`);
  console.log("        measured: " + Object.entries(got).map(([k, g]) => k + " at 960 " + g.at960.mark + " clear " + g.at960.clear + "px label " + g.at960.labelW + "px of " + g.at960.whole + (g["t125%"] ? "; 125% " + JSON.stringify(g["t125%"]) + "; 200% " + JSON.stringify(g["t200%"]) : "")).join("; "));
  if (!ok) { console.log("        failed: " + bad.join("; ")); failed++; }
  audits.push({ what: "a long state label gives way before the status leaves the bar", ...got, pass: ok });
}

/* 0.7.36: the agenda's weeks are a list up to 819px of its own width and a grid of seven from 820 (the owner's answer of
   23 Nov 2026, amending his 720), and at 820 each day's chip holds its figure whole, MYR 12,670.00 put on the first,
   breaks a name only between words, keeps to its cell and stays a 44px target, light and dark */
if (look("0.7.36: the agenda's weeks are a list up to 819px of its own width and a")) {
  const got = {};
  for (const scheme of ["light", "dark"]) {
    const { context, page } = await open(1440, 900, 1, { colorScheme: scheme });
    const a = page.locator(".amb-agenda").first();
    await a.scrollIntoViewIfNeeded();
    for (const w of [819, 820]) {
      got[scheme + " " + w] = await a.evaluate((ag, w) => {
        ag.style.width = w + "px"; ag.style.maxWidth = "none";
        ag.querySelector(".amb-agenda__days .amb-agenda__figure").textContent = "MYR 12,670.00";
        const breaks = (el) => { const t = el.firstChild, r = document.createRange(), at = []; let top = null; for (let i = 0; i < t.length; i++) { r.setStart(t, i); r.setEnd(t, i + 1); const b = r.getClientRects()[0]; if (!b || b.width === 0) continue; if (top !== null && b.top > top + 1) at.push(i); top = b.top; } return at; };
        const chips = [...ag.querySelectorAll(".amb-agenda__days .amb-agenda__chip")], dows = getComputedStyle(ag.querySelector(".amb-agenda__dows"));
        return {
          width: Math.round(ag.getBoundingClientRect().width), grid: dows.display !== "none",
          tracks: getComputedStyle(ag.querySelector(".amb-agenda__days")).gridTemplateColumns.split(" ").length,
          split: chips.map((c) => c.querySelector(".amb-agenda__figure")).filter((f) => breaks(f).length).map((f) => f.textContent),
          midWord: chips.map((c) => c.querySelector(".amb-agenda__name")).filter((n) => breaks(n).some((i) => n.textContent[i - 1] !== " " && n.textContent[i] !== " ")).map((n) => n.textContent),
          spill: chips.filter((c) => { const r = c.getBoundingClientRect(), d = c.closest(".amb-agenda__day").getBoundingClientRect(); return c.scrollWidth > c.clientWidth || r.left < d.left || r.right > d.right + 0.5; }).map((c) => c.textContent),
          small: chips.filter((c) => { const r = c.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length,
        };
      }, w);
      if (w === 820) await a.screenshot({ path: resolve(SHOTS, `820-agenda-${scheme}.jpg`), type: "jpeg", quality: 85 });
    }
    await context.close();
  }
  const ok = Object.entries(got).every(([k, g]) => k.endsWith("819") ? g.width === 819 && !g.grid && g.tracks === 1
    : g.width === 820 && g.grid && g.tracks === 7 && !g.split.length && !g.midWord.length && !g.spill.length && !g.small);
  console.log(`  ${ok ? "ok  " : "FAIL"}  the agenda: a list at 819px of its own width, a grid of seven at 820 where every chip holds its figure whole (MYR 12,670.00), breaks a name only between words and keeps to its cell, light and dark${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "agenda at 819 and 820", ...got, pass: ok });
}

/* 0.7.36: a part's preview in the Design System artifact takes the ground to its edges in dark, never the browser's
   near-black canvas round a margin (found on 22 Nov 2026, against the owner's rule that dark is a twilight grey) */
if (look("0.7.36: a part's preview in the Design System artifact takes the ground to")) {
  const dir = mkdtempSync(resolve(tmpdir(), "amb-cards-")), got = {};
  execFileSync(process.execPath, [resolve(ROOT, "scripts", "build-artifact.mjs"), dir, "--local"], { stdio: "ignore" });
  for (const name of ["Approval", "ToDo", "Shell"]) {
    const context = await browser.newContext({ viewport: { width: 720, height: 600 }, colorScheme: "dark" }), page = await context.newPage();
    await page.goto(pathToFileURL(resolve(dir, "local", name + ".html")).href);
    got[name] = await page.evaluate(() => { const b = getComputedStyle(document.body); return { margin: b.marginTop, body: b.backgroundColor, root: getComputedStyle(document.querySelector(".root")).backgroundColor }; });
    await context.close();
  }
  rmSync(dir, { recursive: true, force: true });
  const ok = Object.values(got).every((g) => g.margin === "0px" && g.body === g.root);
  console.log(`  ${ok ? "ok  " : "FAIL"}  a card's preview in dark: no margin, and the page's ground is the root's own (${Object.keys(got).join(", ")})${ok ? "" : " " + JSON.stringify(got)}`);
  if (!ok) failed++;
  audits.push({ what: "card preview ground", ...got, pass: ok });
}

/* 0.7.38: a thumb's picture covers its shape (G24). The specimen's four pictures (a wide one and a tall one, each in the
   squircle and in the round thumb; their middle square is yellow, their sides blue and red, a dark disc at the centre),
   at 390 and 1440, light and dark: the image's computed object-fit is cover, centred, its box the thumb's own inner box,
   its intrinsic aspect not 1; and as drawn (the screenshot's pixels, decoded here) the middle of each of the four edges,
   3px in, is the picture's yellow, so no side of the picture is stretched into view and the thumb's ground shows nowhere,
   and the centre is the disc's dark blue, so the picture is drawn at all. A failing case is named */
if (look("0.7.38: a thumb's picture covers its shape (G24). The specimen's four")) {
  const bad = [], need = (name, cond) => { if (!cond) bad.push(name); }, got = {};
  /* a PNG as Playwright writes it: 8 bits, RGB or RGBA, not interlaced */
  const decode = (buf) => {
    let p = 8, w = 0, h = 0, ct = 0;
    const idat = [];
    while (p < buf.length) {
      const n = buf.readUInt32BE(p), t = buf.toString("latin1", p + 4, p + 8);
      if (t === "IHDR") { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ct = buf[p + 17]; } else if (t === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + n));
      p += 12 + n;
    }
    const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), out = Buffer.alloc(stride * h);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)];
      for (let x = 0; x < stride; x++) {
        const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        out[y * stride + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
    }
    return { w, h, at: (x, y) => [out[y * stride + x * bpp], out[y * stride + x * bpp + 1], out[y * stride + x * bpp + 2]] };
  };
  const near = (px, want) => px.every((v, i) => Math.abs(v - want[i]) <= 10), YELLOW = [0xf2, 0xc1, 0x4e], NAVY = [0x1f, 0x3a, 0x5f];
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const scheme of ["light", "dark"]) {
    const { context, page } = await open(w, h, 1, { colorScheme: scheme }), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    const imgs = page.locator(".spec-stage .amb-thumb > img");
    need(`${w} ${scheme} four pictures`, (await imgs.count()) === 4);
    for (let i = 0; i < (await imgs.count()); i++) {
      const img = imgs.nth(i), k = `${w} ${scheme} picture ${i + 1}`;
      await img.evaluate((e) => { document.getElementById("top").style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); return e.decode(); });
      await page.waitForTimeout(150);
      const r = await img.evaluate((e) => {
        const t = e.parentElement, a = e.getBoundingClientRect(), b = t.getBoundingClientRect(), cs = getComputedStyle(e), near = (x, y) => Math.abs(x - y) < 0.5;
        return { fit: cs.objectFit, pos: cs.objectPosition, aspect: e.naturalWidth / e.naturalHeight, drawn: e.complete && e.naturalWidth > 0, round: t.classList.contains("amb-thumb--round"),
          box: near(a.left, b.left + t.clientLeft) && near(a.top, b.top + t.clientTop) && near(a.width, t.clientWidth) && near(a.height, t.clientHeight), x: a.left, y: a.top, w: a.width, h: a.height };
      });
      got[k] = r;
      need(k + " cover", r.fit === "cover" && r.pos === "50% 50%");
      need(k + " box", r.box && r.w > 40 && r.h > 40);
      need(k + " not square", r.drawn && Math.abs(r.aspect - 1) > 0.3);
      const px = decode(await page.screenshot({ type: "png", clip: { x: r.x, y: r.y, width: r.w, height: r.h } })), W = px.w, H = px.h;
      const edges = [[3, H >> 1], [W - 4, H >> 1], [W >> 1, 3], [W >> 1, H - 4]], seen = edges.map(([x, y]) => px.at(x, y));
      got[k].seen = seen.map((s) => s.join(","));
      need(k + " drawn to every edge " + got[k].seen.join(" | "), seen.every((s) => near(s, YELLOW)));
      need(k + " disc at the centre", near(px.at(W >> 1, H >> 1), NAVY));
    }
    need(`${w} ${scheme} errors`, !errs.length);
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a thumb's picture covers its shape: object-fit cover, centred, its box the thumb's inner box, its aspect not 1, and drawn to each of its four edges with no side stretched in and no ground showing, a wide and a tall picture in the squircle and the round thumb, at 390 and 1440, light and dark${ok ? "" : "\n        " + bad.join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "a thumb's picture covers its shape", ...got, pass: ok });
}

/* 0.7.38: the lifted status keeps the circles' room (L6). A working shell's place head lifts its status into the bar's row, and
   the bar keeps the room of the app bar's circles, one or two, only while they show (and one circle's under a window 640px tall
   or more whether or not its place shows one); the status takes the same number off its right and its max-width. In the
   specimen's wide frame (its shell held at 960 and at 1280, as G11's audit does), in Edge and in WebKit (Edge also at 600px
   tall, where the base rule stands, not the tall window's), with an app bar of no circle, one, one in a group, two, and one
   hidden: the bar's padding is 0, 56, 56, 108 and (hidden) 56 tall or 0 short; the status's right edge is the bar's content
   edge to the half pixel; its last control ends 12px or more before the first shown circle and nothing of it lies under a
   circle; nothing of the bar stands within 12px of it; its data-amb-fit is one of the steps in their order. A status of two
   controls and a long label, which the max-width holds, is as wide as the head less two gutters, 12rem and the room (the
   room as the bar has it, wherever the circles stand); a full end with a label too long to fit is no wider than the head less its
   gutters and the room, and reaches that in the steps that cut the title; with the script refused it is exactly that wide. Then at
   1180 a circle hidden and shown again reads the status again: its marks change as the room does and equal a fresh read. A failing case
   is named. Dark moves nothing here */
if (look("0.7.38: the lifted status keeps the circles' room (L6). A working shell's")) {
  const bad = [], need = (name, cond) => { if (!cond) bad.push(name); }, got = {}, settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
  /* a mark is the steps taken (the fewest that fit, the given back ones left out), in the chain's order: in the bar's row from state, words,
     title, flag, label; after "out" from words, state, flag */
  const inOrder = (mark) => { const t = mark ? mark.split(" ") : [], o = t[0] === "out", chain = o ? ["words", "state", "flag"] : ["state", "words", "title", "flag", "label"]; let at = 0; return t.slice(o ? 1 : 0).every((x) => { const i = chain.indexOf(x, at); at = i + 1; return i >= 0; }); };
  const wk = await webkit.launch();
  const probe = (page, args) => page.evaluate(({ px, n, mode, hidden }) => {
    const sh = document.querySelector(".spec-frame--wide .amb-shell"), s = sh.querySelector(".amb-status"), head = s.parentElement, R = (e) => e.getBoundingClientRect();
    const hold = (w) => { sh.style.width = w + "px"; const cs = getComputedStyle(sh), c = sh.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); sh.style.width = 2 * w - c + "px"; sh.style.marginLeft = 8 - R(sh).left + "px"; };
    const wait = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 120))));
    const circ = () => { const b = document.createElement("button"); b.type = "button"; b.className = "amb-circle"; b.setAttribute("aria-label", "A circle of the bar"); b.innerHTML = '<svg class="amb-icon" aria-hidden="true"><use href="#amb-search"/></svg>'; return b; };
    return (async () => {
      sh.querySelectorAll(":scope > .amb-appbar").forEach((b) => b.remove());
      if (n) {
        const bar = document.createElement("div"); bar.className = "amb-appbar"; bar.append(document.createElement("span"));
        if (n === 1) bar.append(circ()); else { const g = document.createElement("div"); g.className = "amb-appbar__group"; g.append(...[...Array(n)].map(circ)); bar.append(g); }
        if (hidden) bar.querySelector(".amb-circle:last-child").hidden = true;
        sh.prepend(bar);
      }
      hold(px + 40); await wait(); hold(px); await wait();
      const hero = sh.querySelector(".amb-hero--compact"), hs = getComputedStyle(hero), cr = [...sh.querySelectorAll(":scope > .amb-appbar .amb-circle")].filter((c) => c.getClientRects().length).map(R);
      const sr = R(s), hr = R(head), lifted = getComputedStyle(s).position === "absolute", last = R(s.querySelector(".amb-status__end").lastElementChild), first = cr.length ? Math.min(...cr.map((c) => c.left)) : null;
      let under = 0; for (const e of s.querySelectorAll("*")) { const a = R(e); if (a.width) for (const c of cr) if (a.right > c.left && a.left < c.right && a.bottom > c.top && a.top < c.bottom) under++; }
      const clear = !lifted || [...hero.children].every((x) => { const t = R(x); return !t.width || t.right <= sr.left - 11.5 || t.bottom <= sr.top || t.top >= sr.bottom; });
      return { padR: hs.paddingRight, lifted, mark: s.getAttribute("data-amb-fit") || "", edge: Math.abs(sr.right - (R(hero).right - parseFloat(hs.paddingRight))), gap: first === null ? null : first - last.right, under, clear, left: sr.left, headLeft: hr.left, headRight: hr.right, right: sr.right, fontRem: parseFloat(getComputedStyle(document.documentElement).fontSize) };
    })();
  }, args);
  const forms = [["no circle", 0, false, 0], ["one circle", 1, false, 1], ["two circles", 2, false, 2], ["one in a group", 2, true, 1], ["one hidden", 1, true, 0]];
  for (const kit of ["edge", "webkit"]) for (const height of kit === "edge" ? [1080, 600] : [1080]) {
    const context = await (kit === "webkit" ? wk : browser).newContext({ viewport: { width: 2700, height }, colorScheme: "light" }), page = await context.newPage(), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(400);
    const st = page.locator(".spec-frame--wide .amb-status:has(> .amb-status__end > :nth-child(5))").first();
    await st.scrollIntoViewIfNeeded();
    for (const px of [960, 1280]) for (const [name, n, hidden, shown] of forms) {
      const k = `${kit} ${height} ${px} ${name}`, r = await probe(page, { px, n, hidden });
      got[k] = r;
      const want = shown === 2 ? 108 : shown === 1 ? 56 : name === "one hidden" && height >= 640 ? 56 : 0;
      need(k + " bar padding " + r.padR, r.padR === want + "px");
      need(k + " status in the bar's row or out of it", inOrder(r.mark) && (r.lifted === !/^out/.test(r.mark)));
      if (r.lifted) need(k + " right edge is the bar's content edge, off by " + r.edge.toFixed(1), r.edge <= 0.5);
      need(k + " nothing under a circle " + r.under, r.under === 0);
      if (r.lifted && shown) need(k + " 12px before the first circle, " + (r.gap === null ? "" : r.gap.toFixed(1)), r.gap >= 11.9);
      need(k + " the bar's title 12px clear", r.clear);
      if (kit === "edge" || px === 960) need(k + " lifted", r.lifted || /^out/.test(r.mark));
    }
    /* a status of two controls and a long label: the max-width holds it, whatever stands at the bar's end */
    await st.evaluate((s) => { const e = s.querySelector(".amb-status__end"); [...e.children].slice(0, 3).forEach((c) => c.remove()); s.querySelector(".amb-status__label").firstChild.textContent = "Open, with the supply of rice and oil for the week ahead held tight across every shelf of the stores, the yards and the cold rooms, and every order that waits on them"; s.querySelector(".amb-status__flag").remove(); });
    for (const px of [960, 1280]) for (const [name, n, hidden, shown] of forms) {
      const room = shown === 2 ? 108 : shown === 1 ? 56 : name === "one hidden" && height >= 640 ? 56 : 0;
      const k = `${kit} ${height} ${px} ${name} long label`, r = await probe(page, { px, n, hidden }), bound = r.right - (r.headRight - r.headLeft - 2 * 16 - 12 * r.fontRem - room);
      got[k] = r;
      need(k + " holds the title's room and the circles': begins at " + r.left.toFixed(1) + ", not before " + bound.toFixed(1), r.left >= bound - 0.6);
      need(k + " the max-width bites (begins within 1px of it)", r.left - bound < 1);
      need(k + " lifted, in the bar's row", r.lifted);
    }
    await page.reload({ waitUntil: "load" }); await page.waitForTimeout(400);
    /* the full end's box stays inside the head's gutters and the circles' room, wherever its steps land */
    for (const px of [960, 1280]) for (const [name, n, hidden, shown] of forms) {
      const k = `${kit} ${height} ${px} ${name} gutters`, r = await probe(page, { px, n, hidden });
      need(k + " inside the head's gutters", !r.lifted || (r.left >= r.headLeft + 16 - 0.5 && r.right <= r.headRight - 16 + 0.5));
    }
    /* a full end with a label too long to fit, so its box is its max-width, with the bar's title short and long: the box is no wider than the head
       less its two gutters and the room (and, once the title is cut, a third gutter and 12rem), and reaches it in the cut-title steps */
    await page.reload({ waitUntil: "load" }); await page.waitForTimeout(400);
    await st.evaluate((s) => { s.querySelector(".amb-status__label").firstChild.textContent = "Open until the last order of the evening has been picked, packed and sent out"; });
    let reached = 0;
    for (const title of ["Orders", "Orders and payments due today"]) {
      await st.evaluate((s, t) => { s.closest(".amb-screen").querySelector(".amb-hero__title").textContent = t; }, title);
      for (const px of [960, 1280]) for (const [name, n, hidden, shown] of forms) {
        const room = shown === 2 ? 108 : shown === 1 ? 56 : name === "one hidden" && height >= 640 ? 56 : 0;
        const k = `${kit} ${height} ${px} ${name} ${title.length > 10 ? "long title" : "short title"} full box`, r = await probe(page, { px, n, hidden });
        got[k] = r;
        if (r.lifted) {
          const want = r.headRight - r.headLeft - 2 * 16 - room - (/title/.test(r.mark) ? 16 + 12 * r.fontRem : 0);
          need(k + " is no wider than the head less its gutters, the room" + (/title/.test(r.mark) ? " and the title's" : "") + ": " + (r.right - r.left).toFixed(1) + " over " + want.toFixed(1), r.right - r.left <= want + 0.5);
          if (Math.abs(r.right - r.left - want) < 1) reached++;
        }
      }
    }
    need(`${kit} ${height} a lifted full box reached its max-width ${reached} times`, reached >= 3);
    /* without the script (the file refused) nothing steps the status, so the CSS alone holds a full end with a long label: its box is
       the head less two gutters and the room, to the pixel, whatever stands at the bar's end */
    if (kit === "edge") {
      const bare = await browser.newContext({ viewport: { width: 2700, height }, colorScheme: "light" }), bp = await bare.newPage();
      await bp.route("**/src/ambient.js", (r) => r.abort());
      await bp.goto(URL, { waitUntil: "load" }); await bp.waitForTimeout(400);
      const bst = bp.locator(".spec-frame--wide .amb-status:has(> .amb-status__end > :nth-child(5))").first();
      await bst.scrollIntoViewIfNeeded();
      await bst.evaluate((s) => { s.querySelector(".amb-status__label").firstChild.textContent = "Open until the last order of the evening has been picked, packed and sent out and every shelf counted"; });
      for (const px of [960, 1280]) for (const [name, n, hidden, shown] of forms) {
        const room = shown === 2 ? 108 : shown === 1 ? 56 : name === "one hidden" && height >= 640 ? 56 : 0;
        const k = `${kit} ${height} ${px} ${name} without the script`, r = await probe(bp, { px, n, hidden }), w = r.right - r.left, max = r.headRight - r.headLeft - 2 * 16 - room;
        need(k + " its box is the head less its gutters and the room: " + w.toFixed(1) + " not " + max.toFixed(1), r.lifted && Math.abs(w - max) < 1);
      }
      await bare.close();
    }
    await page.reload({ waitUntil: "load" }); await page.waitForTimeout(400);
    /* a circle hidden and shown again reads the status again: its step relaxes and tightens as the room does */
    if (height === 1080) {
      const mark = () => st.evaluate((s) => s.getAttribute("data-amb-fit") || "");
      const two = await probe(page, { px: 1180, n: 2, hidden: false }), m2 = await mark();
      await page.locator(".spec-frame--wide").first().locator(".amb-appbar .amb-circle").last().evaluate((c) => { c.hidden = true; }); await settle(page);
      const m1 = await mark();
      await page.locator(".spec-frame--wide").first().locator(".amb-appbar .amb-circle").last().evaluate((c) => { c.hidden = false; }); await settle(page);
      const again = await mark();
      /* the mark read fresh, by a nudge of the width, with the circle hidden again */
      await page.locator(".spec-frame--wide").first().locator(".amb-appbar .amb-circle").last().evaluate((c) => { c.hidden = true; }); await settle(page);
      await st.evaluate(async (s) => { const sh = s.closest(".amb-shell"), w = parseFloat(sh.style.width), wait = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 150)))); sh.style.width = w + 40 + "px"; await wait(); sh.style.width = w + "px"; await wait(); });
      const fresh = await mark();
      await page.locator(".spec-frame--wide").first().locator(".amb-appbar .amb-circle").last().evaluate((c) => { c.hidden = false; }); await settle(page);
      got[kit + " toggle"] = { m2, m1, again, fresh };
      need(`${kit} a circle hidden reads the status again, ${JSON.stringify(m2)} then ${JSON.stringify(m1)}`, two.lifted && m1 !== m2 && inOrder(m1));
      need(`${kit} the mark read at once is the mark read fresh, ${JSON.stringify(m1)} and ${JSON.stringify(fresh)}`, m1 === fresh);
      need(`${kit} the circle shown again tightens it, ${JSON.stringify(again)}`, again === m2);
    }
    need(`${kit} ${height} errors`, !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  the lifted status keeps the circles' room: at 960 and 1280, in Edge and WebKit, with no circle, one, one in a group, two and one hidden, its right edge the bar's content edge, its last control 12px or more before the first circle, nothing under a circle, the title clear, its steps in order, its max-width holding the title's room; a circle hidden and shown reads it again${ok ? "" : "\n        " + bad.join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "the lifted status keeps the circles' room", ...got, pass: ok });
}

/* 0.7.38 (H1): a working shell at the top of a page keeps the circles' room. A container query never styles its own container, and a working
   shell is its own, so the room declared inside the 960px query reached only a shell nested in another `amb` container (the specimen's frames):
   on a page whose body holds the shell the bar's padding was 0 and the lifted status sat 44px (one circle) or 96px (two) under the circles. A page
   of its own is loaded, served from a route under specimen/ (the specimen's wide frame's shell and sprite, taken whole into a body that holds
   nothing else, with the same sheets and script), at 1180 by 820, 1280 by 900 and 1280 by 600, in Edge and WebKit, with one circle, with two and with one hidden: the shell is
   the body's child, the bar's padding is 56 and 108 (a hidden one's is 56 in a window 640px tall or more, 0 under it), the status stands in the bar's row and ends at the bar's content edge, its last control ends
   12px or more before the first circle with nothing of it under a circle, nothing of the bar stands under one, and the bar's title is 12px clear;
   the rule under min-height 640px, which stands outside the query too, keeps one circle's room for a circle hidden. A failing case is named */
if (look("0.7.38 (H1): a working shell at the top of a page keeps the circles' room")) {
  const bad = [], need = (name, cond) => { if (!cond) bad.push(name); }, got = {};
  const seed = await browser.newContext({ viewport: { width: 1280, height: 900 } }), sp = await seed.newPage();
  await sp.goto(URL, { waitUntil: "load" });
  const part = await sp.evaluate(() => ({ sprite: document.querySelector("svg.amb-sprite").outerHTML, shell: document.querySelector(".spec-frame--wide .amb-shell.amb-shell--work").outerHTML }));
  await seed.close();
  const circ = '<button type="button" class="amb-circle" aria-label="A circle of the bar"><svg class="amb-icon" aria-hidden="true"><use href="#amb-search"/></svg></button>';
  const hid = circ.replace("<button ", "<button hidden ");
  const html = (n) => `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>A working shell at the top of a page</title><link rel="stylesheet" href="../src/tokens.css"><link rel="stylesheet" href="../src/ambient.css"><link rel="stylesheet" href="./specimen.css"></head><body class="amb">${part.sprite}${part.shell.replace("<main", '<div class="amb-appbar"><span></span>' + (n === 1 ? circ : n === 2 ? '<div class="amb-appbar__group">' + circ + circ + "</div>" : hid) + "</div><main")}<script src="../src/ambient.js"></script></body></html>`;
  const wk = await webkit.launch();
  for (const kit of ["edge", "webkit"]) for (const [vw, vh] of [[1180, 820], [1280, 900], [1280, 600]]) {
    const context = await (kit === "webkit" ? wk : browser).newContext({ viewport: { width: vw, height: vh }, colorScheme: "light" }), page = await context.newPage(), errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    for (const n of [1, 2, 3]) {
      const k = `${kit} ${vw}x${vh} ${n === 1 ? "one circle" : n === 2 ? "two circles" : "one circle hidden"}`, room = n === 2 ? 108 : n === 1 || vh >= 640 ? 56 : 0, shown = n === 3 ? 0 : n;
      await page.route(URL + "top-shell-" + n + ".html", (r) => r.fulfill({ status: 200, contentType: "text/html", body: html(n) }));
      await page.goto(URL + "top-shell-" + n + ".html", { waitUntil: "load" }); await page.waitForTimeout(500);
      const r = await page.evaluate(async (n) => {
        const R = (e) => e.getBoundingClientRect(), sh = document.querySelector(".amb-shell--work"), bar = sh.querySelector(":scope > .amb-appbar");
        const hero = sh.querySelector(".amb-hero--compact"), hs = getComputedStyle(hero), s = sh.querySelector(".amb-head > .amb-status"), sr = R(s), cr = [...bar.querySelectorAll(".amb-circle")].filter((c) => c.getClientRects().length).map(R);
        const last = R(s.querySelector(".amb-status__end").lastElementChild), first = Math.min(...cr.map((c) => c.left));
        const lifted = getComputedStyle(s).position === "absolute", under = (box) => { let u = 0; for (const e of box.querySelectorAll("*")) { const a = R(e); if (a.width) for (const c of cr) if (a.right > c.left && a.left < c.right && a.bottom > c.top && a.top < c.bottom) u++; } return u; };
        const clear = [...hero.children].every((x) => { const t = R(x); return !t.width || t.right <= sr.left - 11.5 || t.bottom <= sr.top || t.top >= sr.bottom; });
        return { top: sh.parentElement === document.body && document.body.querySelectorAll(".amb-shell").length === 1 && !document.querySelector(".spec-frame"), shellW: Math.round(R(sh).width), padR: hs.paddingRight, lifted, mark: s.getAttribute("data-amb-fit") || "", edge: Math.abs(sr.right - (R(hero).right - parseFloat(hs.paddingRight))), gap: first - last.right, under: under(s), heroUnder: under(hero), clear, circles: cr.length };
      }, n);
      got[k] = r;
      need(k + " the shell is the body's only shell, no frame about it", r.top);
      need(k + " the shell is the window wide, " + r.shellW, r.shellW === vw);
      need(k + " bar padding " + r.padR + ", not " + room + "px", r.padR === room + "px");
      need(k + " the status in the bar's row, steps '" + r.mark + "'", r.lifted && !/^out/.test(r.mark));
      need(k + " right edge is the bar's content edge, off by " + r.edge.toFixed(1), r.edge <= 0.5);
      need(k + " 12px before the first circle, " + r.gap.toFixed(1), r.gap >= 11.9);
      need(k + " nothing of the status under a circle, " + r.under, r.under === 0);
      need(k + " nothing of the bar under a circle, " + r.heroUnder, r.heroUnder === 0);
      need(k + " the bar's title 12px clear", r.clear);
      need(k + " " + shown + " circles shown", r.circles === shown);
    }
    need(`${kit} ${vw}x${vh} errors`, !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a working shell at the top of a page keeps the circles' room: loaded as a page whose body is the shell, at 1180 and 1280 wide, in Edge and WebKit, one circle (bar padding 56), two (108) and one hidden (56 in a window 640px tall or more, 0 under it), the status in the bar's row ending at the bar's content edge, 12px before the first circle, nothing under a circle${ok ? "" : "\n        " + bad.join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "a working shell at the top of a page keeps the circles' room", ...got, pass: ok });
}

/* 0.7.41: a warn tone for words (G16). `amb-warn` is the colour of the page's --amb-warn on a tile's change (the Parts' Tiles, twice: in the part
   and in a frame), on a table cell's word (the Parts' Table) and, wrapped inside it, on a settings row's value (the value sets its own colour,
   so the class on the value itself would lose: the guide says to wrap). In Edge at 390 and 1440, light and dark: each word's computed colour is
   the --amb-warn its own place resolves (a probe inside it reads it), and it reads 4.5:1 or more on the ground drawn under it (the layers
   under it composed up to the first solid one). A failing case is named */
if (look("0.7.41: a warn tone for words (G16). `amb-warn` is the colour of the page's")) {
  const bad = [], got = {}, need = (name, cond) => { if (!cond) bad.push(name); };
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const low = {};
  for (const [width, height] of [[390, 844], [1440, 900]]) for (const scheme of ["light", "dark"]) {
    const K = `${width} ${scheme}`, { context, page } = await open(width, height, 1, { colorScheme: scheme });
    got[K] = await page.evaluate(() => {
      const cs = (e) => getComputedStyle(e);
      const probe = (el) => { const p = el.appendChild(document.createElement("i")); p.style.color = "var(--amb-warn)"; const c = cs(p).color; p.remove(); return c; };
      const ground = (el) => {
        const layers = [];
        for (let n = el; n; n = n.parentElement) { const c = cs(n).backgroundColor.match(/[\d.]+/g).map(Number), a = c.length > 3 ? c[3] : 1; if (a > 0) { layers.push([c[0], c[1], c[2], a]); if (a === 1) break; } }
        let under = [255, 255, 255];
        for (const l of layers.reverse()) under = under.map((v, i) => Math.round(l[i] * l[3] + v * (1 - l[3])));
        return `rgb(${under.join(", ")})`;
      };
      const read = (el, what) => ({ what, colour: cs(el).color, warn: probe(el), ground: ground(el), shown: el.getClientRects().length > 0, text: el.textContent.trim() });
      const tiles = [...document.querySelectorAll(".amb-tile__delta.amb-warn")].map((e, i) => read(e, "a tile's change " + (i + 1)));
      const cells = [...document.querySelectorAll("td.amb-warn")].map((e, i) => read(e, "a table cell's word " + (i + 1)));
      const value = document.querySelector(".amb-setting__value"), span = value.appendChild(document.createElement("span"));
      span.className = "amb-warn"; span.textContent = "Near the limit";
      const inner = read(span, "a settings value's word");
      span.remove();
      return { tiles, cells, inner };
    });
    const g = got[K];
    need(K + " the specimen draws a tile's change in amb-warn twice (the part and a frame)", g.tiles.length === 2);
    need(K + " the specimen draws a table cell's word in amb-warn", g.cells.length === 1);
    for (const w of [...g.tiles, ...g.cells, g.inner]) {
      need(`${K} ${w.what} (${w.text}) is drawn`, w.shown);
      need(`${K} ${w.what} is the page's --amb-warn`, w.colour === w.warn);
      const r = ratio(w.colour, w.ground);
      low[K] = Math.min(low[K] ?? 99, r);
      need(`${K} ${w.what} reads 4.5:1 on its ground`, r >= 4.5);
    }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a warn tone for words: a tile's change (twice), a table cell's word and a settings value's word are the page's --amb-warn and read ${Object.entries(low).map(([k, v]) => k + " " + v.toFixed(2)).join(", ")}:1 on their grounds, at 390 and 1440 in Edge, light and dark${ok ? "" : " " + bad.join("; ")}`);
  if (!ok) failed++;
  audits.push({ what: "a warn tone for words", low, ...got, pass: ok });
}

/* 0.7.41: a notice that carries actions (G12). The specimen's notice (two small pills and an empty status) and four written beside it as a
   page would write them (the Desk's long words with a status that speaks, a short sentence with one pill, one pill whose name is longer than
   the row, an unbroken word), at 320, 390 and 1180 in Edge and at 390 by touch in WebKit. Each: it stands in the window; its text takes the
   row's room; the icon stays at the top of its first line; the pills stand 8px under the sentence, never beside the icon, none past the row's
   edge, each 44px each way or more and taking a hit at its middle; two pills share a line where they fit (8px apart) and wrap under each other
   (8px apart, from the same edge) where not; a status that speaks stands 8px under them and an empty one takes no room, so the notice ends
   14px under its last block. A failing case is named */
if (look("0.7.41: a notice that carries actions (G12). The specimen's notice (two")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  const ICON = '<svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg>';
  const MORE = [
    ["Encrypted input retained on this device.", " Unlock to retry unchanged or review the latest pair.", '<button type="button" class="amb-pill amb-pill--sm">Unlock retained input</button><button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Cancel retained input</button>', "Unlocked on this device. Review the pair below."],
    ["Draft kept.", " Open it.", '<button type="button" class="amb-pill amb-pill--sm">Go</button>', ""],
    ["A reminder is waiting.", " It was set for 09 Nov 2026.", '<button type="button" class="amb-pill amb-pill--sm amb-pill--quiet">Review and unlock the retained input held on this device</button>', ""],
    ["Reference held.", " Quote AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA when you ask.", '<button type="button" class="amb-pill amb-pill--sm">Copy it</button>', ""],
  ].map(([t, s, a, st]) => `<div class="amb-notice">${ICON}<span><span class="amb-notice__title">${t}</span>${s}<span class="amb-notice__acts">${a}</span><span class="amb-notice__status" role="status">${st}</span></span></div>`).join("");
  for (const [kit, width] of [["edge", 320], ["edge", 390], ["edge", 1180], ["webkit", 390]]) {
    const K = `${width} ${kit}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width, height: 844 }, hasTouch: true, isMobile: true }); page = await context.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(400); }
    else ({ context, page } = await open(width, 844, 1, width < 1000 ? { hasTouch: true, isMobile: true } : {}));
    page.on("pageerror", (e) => errs.push(String(e)));
    got[K] = await page.evaluate((html) => {
      const first = document.querySelector(".amb-notice:has(.amb-notice__acts)");
      first.insertAdjacentHTML("afterend", html);
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      return [...document.querySelectorAll(".amb-notice:has(.amb-notice__acts)")].map((n) => {
        for (let p = n; p; p = p.parentElement) p.style.scrollBehavior = "auto";
        n.scrollIntoView({ block: "center" });
        const cs = getComputedStyle(n), icon = n.querySelector(":scope > .amb-icon"), span = n.querySelector(":scope > span"), title = span.querySelector(".amb-notice__title"), acts = span.querySelector(".amb-notice__acts"), status = span.querySelector(".amb-notice__status");
        const tn = [...span.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim()), rg = document.createRange();
        rg.selectNodeContents(tn);
        const pills = [...acts.children].map((p) => { const r = R(p), c = document.elementFromPoint(r.l + r.w / 2, r.t + r.h / 2); return { ...r, hit: !!c && (c === p || p.contains(c)), name: p.textContent.trim() }; });
        return { name: title.textContent, vw: document.documentElement.clientWidth, n: R(n), padR: parseFloat(cs.paddingRight), padB: parseFloat(cs.paddingBottom), bw: parseFloat(cs.borderRightWidth), icon: R(icon), span: R(span), title: R(title), sentenceB: rg.getBoundingClientRect().bottom, acts: R(acts), pills, status: { ...R(status), text: status.textContent } };
      });
    }, MORE);
    need(K + " the specimen's notice and four written beside it are measured", got[K].length === 5);
    for (const m of got[K]) {
      const N = `${K} "${m.name}"`, inner = m.n.r - m.bw - m.padR, last = m.status.text ? m.status : m.acts;
      need(`${N} stands in the window`, m.n.l >= -0.5 && m.n.r <= m.vw + 0.5);
      need(`${N} the text takes the row's room`, Math.abs(m.span.r - inner) <= 1);
      need(`${N} the icon stays at the top of its first line`, Math.abs(m.icon.t - m.span.t) <= 1 && m.icon.t < m.title.b);
      need(`${N} the actions stand 8px under the sentence`, m.acts.t - m.sentenceB >= 7 && m.acts.t - m.sentenceB <= 14);
      need(`${N} the actions never stand beside the icon`, m.acts.l >= m.icon.r + 8 && m.pills.every((p) => p.l >= m.acts.l - 0.5));
      need(`${N} no pill passes the row's edge`, m.pills.every((p) => p.r <= inner + 0.5));
      need(`${N} every pill is 44px each way or more`, m.pills.every((p) => p.h >= 43.5 && p.w >= 43.5));
      need(`${N} every pill takes a hit at its middle`, m.pills.every((p) => p.hit));
      if (m.pills.length === 2) {
        const [a, b] = m.pills, one = a.w + b.w + 8 <= m.acts.w + 0.5;
        need(`${N} two pills share a line where they fit and wrap under each other where not`, one ? Math.abs(a.t - b.t) <= 1 && Math.abs(b.l - a.r - 8) <= 1 : b.t >= a.b + 7 && b.t <= a.b + 9 && Math.abs(b.l - a.l) <= 1);
        need(`${N} two pills never squeeze each other's words onto a second line`, Math.abs(a.t - b.t) > 1 || (a.h <= 44.5 && b.h <= 44.5));
      }
      need(`${N} a status that speaks stands 8px under the pills, inside the row`, !m.status.text || (m.status.t >= m.acts.b + 7 && m.status.t <= m.acts.b + 9 && m.status.r <= inner + 0.5));
      need(`${N} the notice ends 14px under its last block`, Math.abs(m.n.b - last.b - m.bw - m.padB) <= 1.5);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a notice that carries actions: five notices at 320, 390 and 1180 in Edge and 390 by touch in WebKit, the pills under the sentence (never beside the icon, none past the edge, 44px each way, wrapping under each other where they do not fit), the icon at the top, an empty status taking no room${ok ? "" : " " + bad.join("; ")}`);
  if (!ok) failed++;
  audits.push({ what: "a notice that carries actions", ...got, pass: ok });
}

/* 0.7.42: subtotal and group rows in a figures table (G19), the Parts' statement (Profit and cash: two blocks of ten rows, three subtotals and one
   group row), at 390 (the table stacked) by touch in Edge and in WebKit and at 1180 and 1440 in Edge (the table in columns), light and dark. Each
   subtotal: where the table is in columns every cell of it computes a 2px solid border on top in --amb-line-field and weight 700, and where it
   stacks the row itself does and its cells draw no rule of their own; as drawn (the screenshot's pixels, decoded here) the rule is two pixel rows of
   the rule's colour above every cell (the row's start, middle and end where it stacks), and the row above it has given up its own rule, so the pixel
   row over the rule is the ground and not the line's colour. The group row: one heading across the whole table (the table's width), in the head's
   own size (12px or more), weight 600, spacing and ink, upper case, 16px of room above it, no border under it and, as drawn, no rule of any colour
   in the 8px under it, its words at 4.5:1 on the ground drawn under them; stacked, its row is that heading alone (no cell, no label, no padding of
   its own) and its words stand whole inside the table. A plain line keeps weight 600 and 400. At 1180 in Edge, light: print keeps a group row with
   the line after it (break-after: avoid). No page error. A failing case is named. G19_ENVS (a list of "390 edge", "1180 edge", "1440 edge",
   "390 webkit") narrows a mutation run to the environments it needs */
if (look("0.7.42: subtotal and group rows in a figures table (G19), the Parts'")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  /* a PNG as Playwright writes it, as the long table's audit reads one */
  const decode = (buf) => {
    let p = 8, w = 0, h = 0, ct = 0;
    const idat = [];
    while (p < buf.length) {
      const n = buf.readUInt32BE(p), t = buf.toString("latin1", p + 4, p + 8);
      if (t === "IHDR") { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ct = buf[p + 17]; } else if (t === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + n));
      p += 12 + n;
    }
    const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), out = Buffer.alloc(stride * h);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)];
      for (let x = 0; x < stride; x++) {
        const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        out[y * stride + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
    }
    return { w, h, at: (x, y) => [out[y * stride + x * bpp], out[y * stride + x * bpp + 1], out[y * stride + x * bpp + 2]] };
  };
  const rgba = (c) => { const m = /rgba?\(([^)]*)\)/.exec(c) || [0, "0,0,0,0"], p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const blend = (top, under) => { const t = rgba(top), u = rgba(under); return [0, 1, 2].map((i) => t[i] * t[3] + u[i] * (1 - t[3])); };
  const lum = (c) => { const [r, g, b] = rgba(c).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const near = (a, b, t = 10) => a.every((v, i) => Math.abs(v - b[i]) <= t);
  /* page-side: row i of the statement's bodies scrolled to the middle of the window, with what it and its cells compute to */
  const ROW = (tb, i) => {
    const rows = [...tb.querySelectorAll("tbody > tr")], tr = rows[i], cs = (e) => getComputedStyle(e), R = (e) => e.getBoundingClientRect();
    for (let n = tr; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    tr.scrollIntoView({ block: "center" });
    const stacked = cs(tb.querySelector("tbody td")).display === "grid", r = R(tr), prev = tr.previousElementSibling, head = tb.querySelector("thead th"), th = tr.querySelector("th");
    const probe = document.createElement("span"); probe.style.color = "var(--amb-line-field)"; tb.parentElement.append(probe); const rule = cs(probe).color; probe.remove();
    const opaque = (c) => { const a = /^rgba\(.*,\s*([\d.]+)\)$/.exec(c); return !(a && +a[1] === 0) && c !== "transparent"; };
    let ground = ""; for (let n = tb.parentElement; n && !ground; n = n.parentElement) if (opaque(cs(n).backgroundColor)) ground = cs(n).backgroundColor;
    const line = rows[0], lineCell = line.querySelector("td"), tx = document.createRange(); tx.selectNodeContents(th);
    return {
      stacked, rule, ground, vw: document.documentElement.clientWidth, table: { l: R(tb).left, w: R(tb).width },
      tr: { l: r.left, t: r.top, b: r.bottom, w: r.width, h: r.height, bt: cs(tr).borderTopWidth, bs: cs(tr).borderTopStyle, bc: cs(tr).borderTopColor, bb: cs(tr).borderBottomWidth, pad: cs(tr).paddingTop + " " + cs(tr).paddingBottom, kids: tr.children.length },
      cells: [...tr.children].map((c) => ({ tag: c.tagName.toLowerCase(), l: R(c).left, r: R(c).right, bt: cs(c).borderTopWidth, bs: cs(c).borderTopStyle, bc: cs(c).borderTopColor, weight: cs(c).fontWeight })),
      prev: prev ? { row: cs(prev).borderBottomWidth, cells: [...prev.children].map((c) => cs(c).borderBottomWidth) } : null,
      lineCol: stacked ? cs(line).borderBottomColor : cs(lineCell).borderBottomColor, linePlain: { th: cs(line.querySelector("th")).fontWeight, td: cs(lineCell).fontWeight },
      th: { size: cs(th).fontSize, weight: cs(th).fontWeight, ls: cs(th).letterSpacing, tt: cs(th).textTransform, color: cs(th).color, padTop: cs(th).paddingTop, bb: cs(th).borderBottomWidth, display: cs(th).display, w: R(th).width, h: R(th).height, colspan: th.getAttribute("colspan"), text: th.innerText.trim(), textR: tx.getBoundingClientRect().right, scrollW: th.scrollWidth, clientW: th.clientWidth, before: cs(th, "::before").content },
      head: { size: cs(head).fontSize, ls: cs(head).letterSpacing, color: cs(head).color },
    };
  };
  const ENVS = [[390, true, "edge"], [1180, false, "edge"], [1440, false, "edge"], [390, true, "webkit"]].filter(([w, , k]) => !process.env.G19_ENVS || process.env.G19_ENVS.split(",").includes(w + " " + k));
  for (const [w, touch, kit] of ENVS) for (const scheme of kit === "webkit" ? ["light"] : ["light", "dark"]) {
    const K = `${w} ${kit} ${scheme}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 1, colorScheme: scheme, hasTouch: touch, isMobile: touch }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { colorScheme: scheme, hasTouch: touch, isMobile: touch }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const tb = page.locator("table", { has: page.locator("caption", { hasText: "Profit and cash" }) }).first();
    const kinds = await tb.evaluate((t) => [...t.querySelectorAll("tbody > tr")].map((r) => (r.classList.contains("amb-table__subtotal") ? "sub" : r.classList.contains("amb-table__group") ? "group" : "line")));
    need(K + ": ten rows, three subtotals and one group row", kinds.length === 10 && kinds.filter((k) => k === "sub").length === 3 && kinds.filter((k) => k === "group").length === 1);
    got[K] = {};
    /* a screenshot of a strip across the row, 8px either side of the edge asked for: its pixels, and the ground read at the strip's corner */
    const strip = async (m, edge, gx = 0) => { const sh = decode(await page.screenshot({ type: "png", clip: { x: Math.round(m.tr.l) + 1, y: Math.round(edge) - 8, width: Math.max(8, Math.round(m.tr.w) - 2), height: 16 } })), g = sh.at(gx, 0); return { sh, g, ground: `rgb(${g.join(",")})` }; };
    for (let i = 0; i < kinds.length; i++) {
      const m = await tb.evaluate(ROW, i), L = `${K} row ${i + 1} (${kinds[i]})`;
      if (!i) { got[K].line = m.linePlain; need(L + ": a plain line keeps weight 600 and 400", m.linePlain.th === "600" && m.linePlain.td === "400"); need(K + ": the table stands " + (w < 720 ? "stacked" : "in columns"), m.stacked === (w < 720)); }
      if (kinds[i] === "line") continue;
      if (kinds[i] === "sub") {
        const { sh, g, ground } = await strip(m, m.tr.t), want = blend(m.rule, ground), lineWant = blend(m.lineCol, ground);
        const xs = m.stacked ? [4, Math.round(m.tr.w / 2), Math.round(m.tr.w) - 8] : m.cells.map((c) => Math.round((c.l + c.r) / 2 - (m.tr.l + 1)));
        const runs = xs.map((x) => [...Array(16).keys()].filter((k) => near(sh.at(x, k), want, 10)));
        got[K]["sub" + i] = { rule: m.rule, runs, ground: g.join(",") };
        need(L + ": every cell's text is weight 700, " + m.cells.map((c) => c.weight).join(","), m.cells.every((c) => c.weight === "700"));
        if (m.stacked) {
          need(L + ": the row draws the rule, 2px solid in --amb-line-field (" + m.tr.bt + " " + m.tr.bs + " " + m.tr.bc + ")", m.tr.bt === "2px" && m.tr.bs === "solid" && m.tr.bc === m.rule);
          need(L + ": its cells draw no rule of their own", m.cells.every((c) => c.bt === "0px"));
          need(L + ": the row above has given up its rule (" + m.prev.row + ")", m.prev.row === "0px");
        } else {
          need(L + ": every cell draws a 2px solid border on top in --amb-line-field (" + m.cells.map((c) => c.bt + " " + c.bs).join(", ") + ")", m.cells.every((c) => c.bt === "2px" && c.bs === "solid" && c.bc === m.rule));
          need(L + ": the cells of the row above have given up their rules (" + m.prev.cells.join(",") + ")", m.prev.cells.every((b) => b === "0px"));
        }
        need(L + ": the rule is two pixel rows of its colour above each of " + xs.length + " places across the row, as pixels " + runs.map((r) => r.join("+")).join(" | ") + " for " + want.map(Math.round).join(","), runs.every((r) => r.length === 2 && r[1] - r[0] === 1 && r[0] >= 4 && r[1] <= 11));
        need(L + ": the pixel row over the rule is the ground, not the line's colour " + lineWant.map(Math.round).join(","), runs.every((r, j) => r.length === 2 && near(sh.at(xs[j], r[0] - 1), g, 6)));
      } else {
        /* the ground and the reads are taken past the heading's own words: at x=0 and x=2 they fell on its capital C, so the ground
           a translucent line was blended over was a glyph's colour and WebKit's C read as a rule (01 Dec 2026) */
        const { sh, g, ground } = await strip(m, m.tr.b, Math.round(m.tr.w) - 6), want = blend(m.rule, ground), lineWant = blend(m.lineCol, ground);
        const t = m.th, x0 = Math.ceil(t.textR - (Math.round(m.tr.l) + 1)) + 4, xs = [x0, Math.round((x0 + m.tr.w) / 2), Math.round(m.tr.w) - 6];
        need(L + ": room past its words to read for a rule (" + x0 + " to " + (Math.round(m.tr.w) - 6) + "px)", x0 + 8 < Math.round(m.tr.w) - 6);
        const lines = xs.map((x) => [...Array(16).keys()].filter((k) => near(sh.at(x, k), lineWant, 6) || near(sh.at(x, k), want, 6)));
        got[K].group = { th: t, lines, ground: g.join(",") };
        need(L + ": one heading across the whole table (" + Math.round(t.w) + "px of " + Math.round(m.table.w) + "px) and its row holds it alone", m.tr.kids === 1 && t.colspan === "3" && Math.abs(t.w - m.table.w) <= 1);
        need(L + ": the words are Cash against it, upper case as drawn (" + t.text + ")", t.text === "CASH AGAINST IT");
        need(L + ": the head's own size, " + t.size + ", 12px or more", t.size === m.head.size && parseFloat(t.size) >= 12);
        need(L + ": weight 600, the head's spacing (" + t.ls + ") and upper case", t.weight === "600" && t.ls === m.head.ls && t.ls !== "normal" && t.ls !== "0px" && t.tt === "uppercase");
        need(L + ": the head's own ink (" + t.color + ")", t.color === m.head.color);
        need(L + ": 16px of room above it (" + t.padTop + ")", t.padTop === "16px");
        need(L + ": no border under it (" + t.bb + ")", t.bb === "0px");
        need(L + ": no rule of any colour in the 8px under it, as pixels " + lines.map((r) => r.length).join("+"), lines.every((r) => !r.length));
        need(L + ": its words are 4.5:1 on the ground " + ratio(t.color, m.ground).toFixed(2), ratio(t.color, m.ground) >= 4.5);
        if (m.stacked) {
          need(L + ": stacked, a heading line and no label: it is a block, no cell, nothing drawn before it (" + t.display + ", " + t.before + ")", t.display === "block" && m.cells.length === 1 && m.cells[0].tag === "th" && /^(none|normal)$/.test(t.before));
          need(L + ": stacked, its row has no padding of its own (" + m.tr.pad + ") and is as tall as the heading", m.tr.pad === "0px 0px" && m.tr.h <= t.h + 1);
          need(L + ": stacked, its words stand whole inside the table", t.textR <= m.table.l + m.table.w + 0.5 && t.scrollW <= t.clientW + 1);
        }
      }
    }
    if (kit === "edge" && w === 1180 && scheme === "light") {
      await page.emulateMedia({ media: "print" });
      const after = await tb.evaluate((t) => getComputedStyle(t.querySelector("tr.amb-table__group")).breakAfter);
      await page.emulateMedia({ media: "screen" });
      got[K].print = after;
      need(K + ": print keeps a group row with the line after it (break-after " + after + ")", after === "avoid");
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  subtotal and group rows (G19): a rule of two pixel rows above every cell of a subtotal, weight 700, the row above it giving up its own rule; a group row one heading across the table, 12px or more, 4.5:1, with room above and no rule under it; stacked, the rule on the row and the group a line with no label, at 390 in Edge and WebKit and 1180 and 1440 in Edge${ok ? "" : " " + bad.join("; ")}`);
  if (!ok) failed++;
  audits.push({ what: "subtotal and group rows (G19)", ...got, pass: ok });
}

/* 0.7.42: a gap between a figure and the words after it, in every table (G22). The Parts' cash lines (Line, the amount, What it is: a stacking table
   whose words follow its figures) and a plain table the audit puts beside it (Line, Kind, a figure, a second figure, What it is: no amb-table--stack,
   so it never stacks), at 1180 and 1440 in Edge and at 390 by touch in Edge and in WebKit. Where a table is in columns, the words after a figure start
   16px or more from the figure's right edge, measured between the text ranges (the figure's own words to the next cell's), in the head and in every
   line, and no further than 17px (the gap is one padding, never two); a cell after a figure that is a figure takes none, and nor does a cell after
   a cell of words. Where the table stacks (390) the words' cell takes no padding at its start and stands on the same edge as the figure's cell, as the
   line was; the plain table at 390 still opens the gap. The compare table and the wide table keep the padding they had (12px, 16px). No page error.
   A failing case is named. G22_ENVS (a list of "390 edge", "1180 edge", "1440 edge", "390 webkit") narrows a mutation run to the environments it needs */
if (look("0.7.42: a gap between a figure and the words after it, in every table")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  /* page-side: a plain table that never stacks, put in the cash lines' place: a word, a word, a figure, a second figure, then words */
  const PLAIN = (cash) => {
    const t = document.createElement("table"); t.className = "amb-table"; t.id = "g22-plain";
    t.innerHTML = '<thead><tr><th scope="col">Line</th><th scope="col">Kind</th><th scope="col" class="is-num">RM</th><th scope="col" class="is-num">Share</th><th scope="col">What it is</th></tr></thead><tbody><tr><th scope="row">Cash in</th><td>Inflow</td><td class="is-num">12,400</td><td class="is-num">64</td><td>every ringgit received</td></tr><tr><th scope="row">Cash out</th><td>Outflow</td><td class="is-num">-8,150</td><td class="is-num">36</td><td>paid to suppliers</td></tr></tbody>';
    cash.parentElement.append(t);
  };
  /* page-side: every cell after another, whether each holds words or figures, its padding at the start, and the gap between the two text ranges */
  const GAPS = (tb) => {
    const cs = (e) => getComputedStyle(e), out = [], span = (c) => { const r = document.createRange(); r.selectNodeContents(c); const k = [...r.getClientRects()].filter((x) => x.width); return k.length ? { l: Math.min(...k.map((x) => x.left)), r: Math.max(...k.map((x) => x.right)) } : null; };
    for (const tr of tb.querySelectorAll("tr")) {
      const cells = [...tr.children];
      cells.forEach((c, i) => {
        if (!i) return;
        const a = cells[i - 1], sa = span(a), sc = span(c);
        if (!sa || !sc) return;
        out.push({ part: tr.parentElement.tagName.toLowerCase(), after: a.classList.contains("is-num") ? "figure" : "words", cell: c.classList.contains("is-num") ? "figure" : "words", pad: cs(c).paddingLeft, gap: sc.l - sa.r, same: Math.abs(c.getBoundingClientRect().left - a.getBoundingClientRect().left) < 0.5 });
      });
    }
    return { stacked: cs(tb.querySelector("tbody td")).display === "grid", cells: out, fits: tb.scrollWidth <= tb.clientWidth + 1 };
  };
  const ENVS = [[390, true, "edge"], [1180, false, "edge"], [1440, false, "edge"], [390, true, "webkit"]].filter(([w, , k]) => !process.env.G22_ENVS || process.env.G22_ENVS.split(",").includes(w + " " + k));
  for (const [w, touch, kit] of ENVS) {
    const K = `${w} ${kit}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const cash = page.locator("table", { has: page.locator("caption", { hasText: "Cash lines" }) }).first();
    await cash.evaluate(PLAIN);
    await cash.evaluate((t) => { for (let n = t; n; n = n.parentElement) n.style.scrollBehavior = "auto"; t.scrollIntoView({ block: "center" }); });
    const c = await cash.evaluate(GAPS), plain = await page.locator("#g22-plain").evaluate(GAPS);
    got[K] = { cash: c, plain };
    need(K + ": the cash lines stand " + (w < 720 ? "stacked" : "in columns"), c.stacked === (w < 720));
    need(K + ": the plain table never stacks and fits its place", !plain.stacked && plain.fits);
    const fig = (t) => t.cells.filter((x) => x.after === "figure" && x.cell === "words");
    need(K + ": the cash lines have words after a figure, in the head and in four lines (" + fig(c).length + ")", fig(c).length === 5);
    need(K + ": the plain table has words after a figure, in the head and in two lines (" + fig(plain).length + ")", fig(plain).length === 3);
    if (!c.stacked) {
      need(K + ": the cash lines' words start 16px to 17px from the figure's edge, between the text ranges (" + fig(c).map((x) => x.gap.toFixed(1)).join(", ") + ")", fig(c).every((x) => x.gap >= 15.5 && x.gap <= 17));
      need(K + ": the cash lines' padding is 16px at the words' start (" + fig(c).map((x) => x.pad).join(", ") + ")", fig(c).every((x) => x.pad === "16px"));
    } else {
      need(K + ": stacked, the words' cell takes no padding at its start (" + fig(c).map((x) => x.pad).join(", ") + ")", fig(c).every((x) => x.pad === "0px"));
      need(K + ": stacked, the words' cell stands on the figure's edge, as the line was", fig(c).filter((x) => x.part === "tbody").every((x) => x.same));
    }
    need(K + ": the plain table's words start 16px to 17px from the figure's edge (" + fig(plain).map((x) => x.gap.toFixed(1)).join(", ") + ")", fig(plain).every((x) => x.gap >= 15.5 && x.gap <= 17 && x.pad === "16px"));
    const second = plain.cells.filter((x) => x.after === "figure" && x.cell === "figure"), after = plain.cells.filter((x) => x.after === "words");
    need(K + ": a figure after a figure takes 16px too, since 0.7.47, so two figures never meet (" + second.map((x) => x.pad).join(", ") + ")", second.length === 3 && second.every((x) => x.pad === "16px"));
    need(K + ": a cell after a cell of words takes none (" + after.map((x) => x.pad).join(", ") + ")", after.length === 6 && after.every((x) => x.pad === "0px"));
    /* the compare table's and the wide table's cells keep the padding they had: 12px after the first column of the compare table, 16px after the first of the wide table */
    const keep = await page.evaluate(() => {
      const cs = (e) => getComputedStyle(e), cmp = document.querySelector(".amb-table--compare"), wide = document.querySelector(".amb-table--wide"), pads = (t) => [...t.querySelectorAll("tbody tr")].flatMap((tr) => [...tr.children].slice(1).map((c) => cs(c).paddingLeft));
      /* the wide board has no cell of words after a figure, so make one: its second figure of the first line given up as words, read, and put back */
      const pair = wide.querySelector("tbody tr").children[3]; pair.classList.remove("is-num"); const widePair = cs(pair).paddingLeft; pair.classList.add("is-num");
      return { cmp: pads(cmp), wide: pads(wide), widePair };
    });
    got[K].keep = keep;
    need(K + ": the compare table keeps its 12px after the first column (" + [...new Set(keep.cmp)].join(",") + ")", keep.cmp.length > 0 && keep.cmp.every((x) => x === "12px"));
    need(K + ": the wide table's words after a figure keep its 16px (" + keep.widePair + ")", keep.widePair === "16px");
    need(K + ": the wide table keeps its 16px after the first column (" + [...new Set(keep.wide)].join(",") + ")", keep.wide.length > 0 && keep.wide.every((x) => x === "16px"));
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a gap between a figure and the words after it (G22): 16px between the figure's edge and the words, measured between the text ranges, in the cash lines and in a plain table, 16px after a figure too (0.7.47), none after words, none where the table stacks, the compare and wide tables as they were, at 1180 and 1440 in Edge and 390 in Edge and WebKit${ok ? "" : " " + bad.join("; ")}`);
  if (!ok) failed++;
  audits.push({ what: "a gap between a figure and the words after it (G22)", ...got, pass: ok });
}

/* 0.7.45: a pace (two lanes under a row's second line), in the Parts' four rows (the fourth trails a wide trail: a five-figure amount and a 44px
   pill that says Received), and the two meter rows that take its fills, at 320 and 390 by touch and 1180 and 1440 by mouse in Edge, light and dark, and
   390 by touch in WebKit. ONE LENGTH: every pace is 6rem (96px), the same in all four rows, at 390 (the list held to 358px, a 390 viewport with 16px
   gutters, which is the app's row and wider than the specimen's stage), 1180 and 1440, and stands inside its row's text under the second line; at
   320 (the 20rem query's width) each is fit-only, at most 96px and no wider than its text. Its lanes are 6px tall, the goods lane over the paid, each
   lane's fill a colour of its own and at 3:1 on the track; the pace is aria-hidden and takes no tap; the row is 56px or more; and, in forced
   colours, the fills are the text colour and the highlight and the paid lane's edge is dashed. A failing case is named */
if (look("0.7.45: a pace (two lanes under a row's second line), in the Parts' four")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const wk = await webkit.launch();
  /* a lane read as pixels (the fill is a pseudo-element no computed style reports): a PNG as Playwright writes it, the fill taken a tenth along (every fill here runs
     past a fifth) and the track a twentieth from the end (none runs past four fifths) */
  const decode = (buf) => {
    let p = 8, w = 0, h = 0, ct = 0;
    const idat = [];
    while (p < buf.length) { const n = buf.readUInt32BE(p), t = buf.toString("latin1", p + 4, p + 8); if (t === "IHDR") { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ct = buf[p + 17]; } else if (t === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + n)); p += 12 + n; }
    const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), out = Buffer.alloc(stride * h);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)];
      for (let x = 0; x < stride; x++) {
        const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        out[y * stride + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
    }
    return { w, h, at: (x, y) => `rgb(${out[y * stride + x * bpp]}, ${out[y * stride + x * bpp + 1]}, ${out[y * stride + x * bpp + 2]})` };
  };
  const pixels = async (page, ps) => { for (let i = 0; i < ps.length; i++) for (const [j, k] of [["goods", "g"], ["paid", "p"]]) {
    const im = decode(await page.locator(".amb-pace").nth(i).locator(".amb-pace__lane").nth(j === "goods" ? 0 : 1).screenshot({ type: "png" })), y = Math.floor(im.h / 2);
    ps[i][k + "Fill"] = im.at(Math.round(im.w * 0.1), y); ps[i][k + "Track"] = im.at(Math.round(im.w * 0.95), y);
  } return ps; };
  const read = (page) => page.evaluate(() => [...document.querySelectorAll(".amb-pace")].map((p) => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, cs = (e, s) => getComputedStyle(e, s);
    const [g, m] = [...p.querySelectorAll(".amb-pace__lane")], text = p.parentElement, row = text.closest(".amb-row"), sub = text.querySelector(".amb-row__sub");
    return { pace: R(p), goods: R(g), paid: R(m), text: R(text), row: R(row), sub: R(sub), hidden: p.getAttribute("aria-hidden"), gInk: cs(g).color, pInk: cs(m).color, gEdge: cs(g).borderTopColor, gEdgeStyle: cs(g).borderTopStyle, pEdgeStyle: cs(m).borderTopStyle, events: cs(p).pointerEvents, fillsMoved: [g, m].map((e) => e.value / e.max) };
  }));
  const kits = [["edge", 320, "light"], ["edge", 390, "light"], ["edge", 390, "dark"], ["edge", 1180, "light"], ["edge", 1180, "dark"], ["edge", 1440, "light"], ["webkit", 390, "light"]];
  for (const [kit, w, scheme] of kits) {
    const K = `${w} ${kit} ${scheme}`, touch = w < 500, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    /* at 390 the app's row is 358px (16px gutters); the specimen's stage (a flex box that shrinks the list to 324px) is narrower, so the list is held to the app's width for the measure */
    if (w === 390) await page.locator(".amb-pace").first().evaluate((e) => { const u = e.closest("ul"); u.style.flex = "none"; u.style.width = "358px"; u.style.maxWidth = "none"; });
    await page.locator(".amb-pace").first().evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); });
    const ps = await pixels(page, await read(page));
    got[K] = ps;
    need(K + ": four paces", ps.length === 4);
    ps.forEach((p, i) => {
      const at = `${K} pace ${i + 1}`, forced = false;
      need(at + (w < 390 ? ": fit-only at " + w + ", at most 96px and no wider than its text" : ": 96px wide (6rem), the long trail of the fourth row included (" + p.pace.w.toFixed(1) + "px, its text " + p.text.w.toFixed(1) + "px)"), w < 390 ? p.pace.w <= 96.5 && p.pace.w <= p.text.w + 0.5 : Math.abs(p.pace.w - 96) <= 0.5);
      need(at + ": inside its row's text, under the second line", p.pace.t >= p.sub.b - 0.5 && p.pace.l >= p.text.l - 0.5 && p.pace.r <= p.text.r + 0.5);
      need(at + ": both lanes 6px tall, the goods lane over the paid, the width of the pace", Math.abs(p.goods.h - 6) <= 0.5 && Math.abs(p.paid.h - 6) <= 0.5 && p.paid.t >= p.goods.b + 2.5 && Math.abs(p.goods.w - p.pace.w) <= 0.5 && Math.abs(p.paid.w - p.pace.w) <= 0.5);
      need(at + ": aria-hidden", p.hidden === "true");
      need(at + ": the row is 56px or more", p.row.h >= 55.5);
      need(at + ": the two fills are two colours", p.gFill !== p.pFill);
      if (!forced) need(at + ": the goods fill is the second ink and the paid fill the positive colour (" + p.gFill + " and " + p.pFill + ")", p.gFill === p.gInk && p.pFill === p.pInk);
      need(at + ": each fill is 3:1 on its track, " + ratio(p.gFill, p.gTrack).toFixed(2) + " and " + ratio(p.pFill, p.pTrack).toFixed(2), ratio(p.gFill, p.gTrack) >= 3 && ratio(p.pFill, p.pTrack) >= 3);
      need(at + ": the track has an edge of its own, not the track's colour", p.gEdge !== "rgba(0, 0, 0, 0)" && p.gEdge !== p.gTrack);
    });
    if (w >= 390) need(K + ": every pace is the same length (" + ps.map((p) => p.pace.w.toFixed(1)).join(", ") + ")", ps.every((p) => Math.abs(p.pace.w - ps[0].pace.w) <= 0.25) && ps.every((p) => Math.abs(p.goods.w - ps[0].goods.w) <= 0.25 && Math.abs(p.paid.w - ps[0].paid.w) <= 0.25));
    need(K + ": the first three rows' lanes differ (even, goods ahead, money ahead)", new Set(ps.slice(0, 3).map((p) => p.fillsMoved.join())).size === 3);
    /* a labelled meter of a meter row takes the same two fills by amb-meter--goods and amb-meter--paid: read as pixels, equal to the pace's own, and the paid one dashed in forced colours */
    const meters = async () => { const o = []; for (const c of ["goods", "paid"]) { const l = page.locator(".amb-meter--" + c).first(), im = decode(await l.screenshot({ type: "png" })); o.push({ c, fill: im.at(Math.round(im.w * 0.1), Math.floor(im.h / 2)), ink: await l.evaluate((e) => getComputedStyle(e).color), edge: await l.evaluate((e) => getComputedStyle(e).borderTopStyle), h: await l.evaluate((e) => e.getBoundingClientRect().height) }); } return o; };
    const mt = await meters();
    got[K + " meters"] = mt;
    need(K + ": a goods meter and a paid meter take the pace's two fills", mt[0].fill === mt[0].ink && mt[1].fill === mt[1].ink && mt[0].fill === ps[0].gFill && mt[1].fill === ps[0].pFill && mt[0].fill !== mt[1].fill);
    need(K + ": the two meters stay a meter's 8px tall with a solid edge", mt.every((m) => Math.abs(m.h - 8) <= 0.5 && m.edge === "solid"));
    if (w === 320) {
      need(K + ": at 320 a pace is not wider than its row's text", ps.every((p) => p.pace.w <= p.text.w + 0.5));
      /* a row's text narrower than the pace's 6rem: the pace gives way to it (inline-size: min(6rem, 100%)) and its lanes with it */
      const narrow = await page.locator(".amb-pace").first().evaluate((e) => { const t = e.parentElement; t.style.maxWidth = "72px"; t.style.width = "72px"; const r = e.getBoundingClientRect(), l = e.querySelector(".amb-pace__lane").getBoundingClientRect(); return { pace: r.width, lane: l.width }; });
      need(K + ": in a text 72px wide the pace is 72px and its lanes with it", Math.abs(narrow.pace - 72) <= 0.5 && Math.abs(narrow.lane - 72) <= 0.5);
    }
    if (kit === "edge" && w === 390 && scheme === "light") {
      await page.emulateMedia({ forcedColors: "active" });
      const fc = await pixels(page, await read(page));
      got[K + " forced"] = fc;
      need(K + " forced colours: the goods fill and the paid fill are two colours", fc.every((p) => p.gFill !== p.pFill));
      need(K + " forced colours: the paid lane's edge is dashed and the goods lane's solid", fc.every((p) => p.pEdgeStyle === "dashed" && p.gEdgeStyle === "solid"));
      const fm = await meters();
      got[K + " forced meters"] = fm;
      need(K + " forced colours: the goods meter and the paid meter fill in two colours, the paid one with a dashed edge", fm[0].fill !== fm[1].fill && fm[0].edge === "solid" && fm[1].edge === "dashed");
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a pace: four rows at 320 (fit only), 390 (a 358px list), 1180 and 1440 in Edge and 390 by touch in WebKit, every pace 96px wide, one length in all four rows, under its row's second line (the fourth beside a five-figure amount and a 44px Received pill), its two 6px lanes in two colours at 3:1 on their track, aria-hidden, and in forced colours two fills and a dashed edge on the paid lane${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "a pace", ...got, pass: ok });
}

/* 0.7.46: a meter row with no thumb (a Bill's Collected and Paid), in the Parts' Row part, at 320 and 390 by touch and 1180 by mouse in Edge, light and dark. Each
   bare row's label starts at the list's own edge (no thumb's column in front of it), its meter spans the row from edge to edge, its hairline starts at the row's
   own edge (0, not the 68px inset) and its minimum height is 0; what trails it stands at the row's end beside the label and, where the row is narrow enough for the
   one-column form, under the label at the same edge; and the thumbed meter row beside it keeps its label past the thumb. No page error, nothing run over sideways. A
   failing case is named */
if (look("0.7.46: a meter row with no thumb (a Bill's Collected and Paid), in the")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const kits = [["edge", 320, "light"], ["edge", 390, "light"], ["edge", 390, "dark"], ["edge", 1180, "light"], ["edge", 1180, "dark"]];
  for (const [, w, scheme] of kits) {
    const K = `${w} edge ${scheme}`, touch = w < 500, errs = [];
    const { context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html");
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.locator(".amb-row--meter:not(:has(> .amb-thumb))").first().evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); });
    const rows = await page.evaluate(() => {
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const read = (row) => { const cs = getComputedStyle(row), t = row.querySelector(".amb-row__title"), tr = row.querySelector(".amb-row__trail"), m = row.querySelector(".amb-meter"); return { row: R(row), title: R(t), trail: R(tr), meter: R(m), list: R(row.closest("ul")), after: getComputedStyle(row, "::after").left, afterShown: getComputedStyle(row, "::after").display !== "none", minH: cs.minHeight, cols: cs.gridTemplateColumns.split(" ").length, view: document.documentElement.clientWidth }; };
      return { bare: [...document.querySelectorAll(".amb-row--meter:not(:has(> .amb-thumb))")].map(read), thumbed: [...document.querySelectorAll(".amb-row--meter:has(> .amb-thumb)")].map(read).slice(0, 1) };
    });
    got[K] = rows;
    need(K + ": two bare meter rows (Collected and Paid)", rows.bare.length === 2);
    rows.bare.forEach((r, i) => {
      const at = `${K} bare row ${i + 1}`;
      need(at + ": the label starts at the list's edge", Math.abs(r.title.l - r.list.l) <= 0.5 && Math.abs(r.row.l - r.list.l) <= 0.5);
      need(at + ": the meter spans the row from edge to edge", Math.abs(r.meter.l - r.row.l) <= 0.5 && Math.abs(r.meter.r - r.row.r) <= 0.5);
      need(at + ": the minimum height is 0 (no thumb to hold the row up)", r.minH === "0px");
      need(at + ": what trails stands at the row's end beside the label, or under it at the label's edge in the one-column form", r.cols === 2 ? Math.abs(r.trail.r - r.row.r) <= 0.5 && r.trail.t < r.title.b : r.cols === 1 && Math.abs(r.trail.l - r.title.l) <= 0.5 && r.trail.t >= r.title.b - 0.5);
      need(at + ": the meter is under the label and what trails", r.meter.t >= r.title.b - 0.5 && r.meter.t >= r.trail.b - 0.5);
      need(at + ": inside the window, nothing run over", r.row.r <= r.view + 0.5 && r.row.l >= -0.5);
      if (r.afterShown) need(at + ": the hairline starts at the row's own edge", r.after === "0px");
    });
    need(K + ": the first bare row's hairline is drawn (it is not the list's last)", rows.bare[0] && rows.bare[0].afterShown);
    need(K + ": the thumbed meter row keeps its label past the thumb", rows.thumbed.length === 1 && rows.thumbed[0].title.l - rows.thumbed[0].row.l >= 56);
    need(K + " no page error", !errs.length);
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a meter row with no thumb: at 320, 390 and 1180, light and dark, its label at the list's edge, its meter across the row, its hairline from the row's own edge, nothing held up by a thumb, and the thumbed row's label still past its thumb${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "a meter row with no thumb", ...got, pass: ok });
}

/* 0.7.43: column groups in a wide statement (G23), the Parts' shop statement (Months six, Quarters four, Halves two and the year, with two subtotals, a group row and a
   foot) and the Segment above it that chooses which group shows, at 390 by touch in Edge and in WebKit and at 1180 and 1440 in Edge, light and dark, in a window 700px
   tall so the frame scrolls both ways where the table is larger than it. Where each group starts (head, group head, a line, a subtotal and the foot, scrolled to bring
   each in view beside the pinned column): the cell draws a 1px solid border at its left in --amb-line-field, as pixels (one pixel of the rule's colour at the cell's
   left edge, none beside it), and 12px of padding after it, except the first group shown, whose rule is the pinned column's own end edge (the start draws none of its
   own, so no rule is drawn twice); the column before a start keeps 12px of padding at its right and no other figure takes any, and a column that does not start a group
   keeps the wide table's 16px before it (the G22 gap is not added to the group's). Each group head is 12px or more, weight 600, 4.5:1 on the ground drawn under it, its
   text at its start, no border under it, one set height (34px) and the column heads' row stands directly under it. After the frame is scrolled to its ends and to its
   middle both ways: both head rows stay at the frame's top (the first at it, the second a whole first row under it), the corner and the line heads stay at the frame's
   left, each is drawn on the ground the table stands on and over the cells scrolled under it (hit tests), and a line scrolled under the heads is the cell under the
   point just below them. A group row's name stays at the pinned column's edge as the frame scrolls to either end (the row itself spans every column and scrolls away),
   whole in the frame. A subtotal's rule is two pixel rows of the rule's colour across every pixel of the frame between the vertical rules, at the start and at the end
   of the scroll, and the group stood down by each choice (Months, Quarters, Halves, then All) leaves no cell of it drawn, a zero-width box, no gap in any row (the
   visible cells meet and fill the table), the year always shown, the table as wide as its columns or the frame, no scroll beyond it, and the first group shown without
   a rule of its own whichever it is. Nothing outside the frame scrolls sideways. No page error. A failing case is named. G23_ENVS (a list of "390 edge", "1180 edge",
   "1440 edge", "390 webkit") narrows a mutation run to the environments it needs */
if (look("0.7.43: column groups in a wide statement (G23), the Parts' shop statement")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  /* a PNG as Playwright writes it, as the G19 audit reads one */
  const decode = (buf) => {
    let p = 8, w = 0, h = 0, ct = 0;
    const idat = [];
    while (p < buf.length) {
      const n = buf.readUInt32BE(p), t = buf.toString("latin1", p + 4, p + 8);
      if (t === "IHDR") { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ct = buf[p + 17]; } else if (t === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + n));
      p += 12 + n;
    }
    const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), out = Buffer.alloc(stride * h);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)];
      for (let x = 0; x < stride; x++) {
        const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        out[y * stride + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
    }
    return { w, h, at: (x, y) => [out[y * stride + x * bpp], out[y * stride + x * bpp + 1], out[y * stride + x * bpp + 2]] };
  };
  const rgba = (c) => { const m = /rgba?\(([^)]*)\)/.exec(c) || [0, "0,0,0,0"], p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const blend = (top, under) => { const t = rgba(top), u = rgba(under); return [0, 1, 2].map((i) => t[i] * t[3] + u[i] * (1 - t[3])); };
  const lum = (c) => { const [r, g, b] = rgba(c).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const near = (a, b, t = 10) => a.every((v, i) => Math.abs(v - b[i]) <= t);
  /* page-side: the cell that starts a group in the row of a kind, brought in view beside the pinned column (the row clear of the heads), with what it and the cell before it compute to */
  const PUT = (f, [g, kind]) => {
    const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e), t = f.querySelector("table"), px = (s) => parseFloat(s) || 0;
    for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    f.scrollIntoView({ block: "center" });
    const rows = { group: t.tHead.rows[0], head: t.tHead.rows[1], line: t.tBodies[0].rows[0], sub: t.tBodies[0].rows[2], foot: t.tFoot.rows[0] }, row = rows[kind], start = row.querySelector(`[data-amb-group="${g}"][data-amb-group-start]`);
    const fr = R(f), pinW = R(t.tHead.rows[1].cells[0]).width, heads = R(t.tHead.rows[0]).height + R(t.tHead.rows[1]).height;
    f.scrollLeft = Math.max(0, f.scrollLeft + (R(start).left - fr.left) - pinW - 24);
    f.scrollTop = kind === "foot" ? 99999 : kind === "line" || kind === "sub" ? Math.max(0, f.scrollTop + R(row).top - fr.top - heads - 6) : 0;
    const r = R(start), prev = start.previousElementSibling, s = cs(start), p = cs(prev), tx = document.createRange(); tx.selectNodeContents(start);
    const words = [...tx.getClientRects()].filter((x) => x.width), probe = document.createElement("span"); probe.style.color = "var(--amb-line-field)"; f.parentElement.append(probe); const rule = cs(probe).color; probe.remove();
    const opaque = (c) => { const a = /^rgba\(.*,\s*([\d.]+)\)$/.exec(c); return !(a && +a[1] === 0) && c !== "transparent"; };
    let ground = ""; for (let n = start; n && !ground; n = n.parentElement) if (opaque(cs(n).backgroundColor)) ground = cs(n).backgroundColor;
    return {
      l: r.left, t: r.top, w: r.width, h: r.height, rule, ground, bl: s.borderLeftWidth, bs: s.borderLeftStyle, bc: s.borderLeftColor, bb: s.borderBottomWidth, pl: s.paddingLeft, prevPr: p.paddingRight, prevBb: p.borderBottomWidth, prevBr: p.borderRightWidth, prevBs: p.borderRightStyle, prevBc: p.borderRightColor,
      text: words.length ? Math.min(...words.map((x) => x.left)) : null, size: s.fontSize, weight: s.fontWeight, color: s.color, bg: s.backgroundColor, inFrame: r.left >= fr.left + pinW - 1 && r.left < fr.right, tag: start.tagName,
    };
  };
  /* page-side: the padding of every cell of a line, by what it is: a start, the cell before a start, or neither */
  const PADS = (f) => {
    const t = f.querySelector("table"), cs = (e) => getComputedStyle(e), out = { start: [], before: [], plain: [], plainRight: [] };
    for (const tr of [t.tBodies[0].rows[0], t.tBodies[0].rows[2], t.tFoot.rows[0]]) {
      const cells = [...tr.cells].slice(1);
      cells.forEach((c, i) => {
        const next = cells[i + 1], start = c.hasAttribute("data-amb-group-start"), before = !!next && next.hasAttribute("data-amb-group-start");
        if (start) out.start.push(cs(c).paddingLeft); else out.plain.push(cs(c).paddingLeft);
        if (before) out.before.push(cs(c).paddingRight); else if (next) out.plainRight.push(cs(c).paddingRight);
      });
    }
    return out;
  };
  /* page-side: both head rows, the corner and the pinned column with the frame scrolled to its ends ("max") or its middle, and what stands on top at each */
  const PINS = (f, mode) => {
    const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e), t = f.querySelector("table"), h1 = t.tHead.rows[0], h2 = t.tHead.rows[1], corner = h1.cells[0], line = h2.cells[0];
    for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    f.scrollIntoView({ block: "center" });
    const canX = f.scrollWidth > f.clientWidth + 1, canY = f.scrollHeight > f.clientHeight + 1;
    if (mode === "max") { f.scrollLeft = 99999; f.scrollTop = 99999; } else { f.scrollLeft = (f.scrollWidth - f.clientWidth) / 2; f.scrollTop = (f.scrollHeight - f.clientHeight) / 2; }
    const fr = R(f), at = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest("th, td"); };
    const hh1 = R(corner).height, hh2 = R(line).height, pinW = R(line).width, c2 = [...h2.cells].find((c, i) => i && R(c).left >= fr.left + pinW + 2 && R(c).right <= fr.right - 2), x2 = c2 ? (R(c2).left + R(c2).right) / 2 : null;
    const opaque = (c) => { const a = /^rgba\(.*,\s*([\d.]+)\)$/.exec(c); return !(a && +a[1] === 0) && c !== "transparent"; };
    let ground = ""; for (let n = f.parentElement; n && !ground; n = n.parentElement) if (opaque(cs(n).backgroundColor)) ground = cs(n).backgroundColor;
    const gh = x2 === null ? undefined : at(x2, fr.top + hh1 / 2), ch = x2 === null ? null : at(x2, fr.top + hh1 + hh2 / 2), below = x2 === null ? null : at(x2, fr.top + hh1 + hh2 + 4), pinBelow = at(fr.left + 10, fr.top + hh1 + hh2 + 8);
    return {
      canX, canY, scroll: [Math.round(f.scrollLeft), Math.round(f.scrollTop)], h1: hh1, h2: hh2, pinW, fr: { l: fr.left, t: fr.top },
      top1: [...h1.cells].filter((c) => c.getClientRects().length).map((c) => R(c).top - fr.top), top2: [...h2.cells].filter((c) => c.getClientRects().length).map((c) => R(c).top - fr.top), left: [R(corner).left - fr.left, R(line).left - fr.left],
      pins: [...t.querySelectorAll("tbody > tr > th, tfoot > tr > th")].filter((c) => c.getAttribute("scope") === "row").map((c) => R(c).left - fr.left),
      over: { corner: at(fr.left + 10, fr.top + 5) === corner, line: at(fr.left + 10, fr.top + hh1 + 5) === line, group: gh === undefined ? null : !!gh && gh.getAttribute("scope") === "col" && gh.hasAttribute("colspan"), col: x2 === null ? null : ch === c2,
        below: below === null ? null : !!below && !!below.closest("tbody, tfoot"), pinBelow: !!pinBelow && !!pinBelow.closest("tbody, tfoot") },
      grounded: [corner, line, ...h1.cells, ...h2.cells].filter((c) => c.getClientRects().length).every((c) => cs(c).backgroundColor === ground), z: [cs(corner).zIndex, cs(line).zIndex, cs(h1.cells[1]).zIndex, cs(h2.cells[1]).zIndex], pos: [cs(corner).position, cs(line).position, cs(h1.cells[1]).position, cs(h2.cells[1]).position],
    };
  };
  /* page-side: the group row, with the frame scrolled to its start or its end: the row's cell spans the table and scrolls away, its name stays at the pinned column's edge */
  const GROUPROW = (f, end) => {
    const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e), t = f.querySelector("table"), tr = t.querySelector("tr.amb-table__group"), th = tr.cells[0], span = th.firstElementChild;
    for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    f.scrollIntoView({ block: "center" });
    const fr = R(f), heads = R(t.tHead.rows[0]).height + R(t.tHead.rows[1]).height;
    f.scrollTop = Math.max(0, f.scrollTop + R(tr).top - fr.top - heads - 10); f.scrollLeft = end ? 99999 : 0;
    const rs = R(span), rt = R(th), rg = document.createRange(); rg.selectNodeContents(span); const w = rg.getBoundingClientRect(), hit = document.elementFromPoint((w.left + w.right) / 2, (w.top + w.bottom) / 2);
    const was = span.textContent; span.textContent = "A group of lines named at such length that no frame of a phone or a laptop could hold the name in one line of its own, so it wraps inside the frame " + was; const lg = R(span), lw = document.createRange(); lw.selectNodeContents(span); const lr = lw.getBoundingClientRect(); span.textContent = was;
    return { long: { l: lg.left - fr.left, r: fr.right - lg.right, words: lr.right - lr.left }, thBr: cs(th).borderRightWidth, canX: f.scrollWidth > f.clientWidth + 1, th: { l: rt.left - fr.left, w: rt.width, cols: th.colSpan }, table: R(t).width, span: { l: rs.left - fr.left, r: fr.right - rs.right, pos: cs(span).position }, words: { l: w.left - fr.left, r: fr.right - w.right }, hit: !!hit && (hit === span || span.contains(hit)), row: { t: R(tr).top - fr.top - heads } };
  };
  /* page-side: what a choice left: every cell of each group (hidden, drawn, zero wide), each row's visible cells against the table's edges, the table against the frame, the starts shown */
  const STATE = (f) => {
    for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    f.scrollLeft = 0; f.scrollTop = 0; /* the pinned cells stand where the table does only at the start of its scroll */
    const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e), t = f.querySelector("table"), tr = R(t), by = {}, drawn = (c) => (c.checkVisibility ? c.checkVisibility() : c.getClientRects().length > 0);
    for (const c of t.querySelectorAll("[data-amb-group]")) (by[c.getAttribute("data-amb-group")] ||= []).push(c);
    const groups = Object.fromEntries(Object.entries(by).map(([g, a]) => [g, { n: a.length, hidden: a.filter((c) => c.hidden).length, drawn: a.filter(drawn).length, zero: a.filter((c) => R(c).width === 0).length }]));
    const rows = [...t.rows].filter((r) => !r.classList.contains("amb-table__group")).map((r) => { const v = [...r.cells].filter(drawn); return { first: R(v[0]).left - tr.left, last: tr.right - R(v[v.length - 1]).right, gap: Math.max(0, ...v.slice(1).map((c, i) => Math.abs(R(c).left - R(v[i]).right))), n: v.length }; });
    const heads = [...t.tHead.rows[1].cells], starts = heads.filter((c) => drawn(c) && c.hasAttribute("data-amb-group-start")).map((c) => ({ g: c.getAttribute("data-amb-group"), bl: cs(c).borderLeftWidth, bs: cs(c).borderLeftStyle }));
    const gr = t.querySelector("tr.amb-table__group > th"), pin = cs(heads[0]);
    return { groups, rows, tw: tr.width, fw: f.clientWidth, sw: f.scrollWidth, starts, pin: pin.borderRightWidth + " " + pin.borderRightStyle, grow: gr ? Math.abs(R(gr).width - tr.width) : -1, cols: heads.filter(drawn).length };
  };
  /* page-side: the subtotal row, scrolled clear of the heads, with the frame at the start or at the end of its scroll: its edges, the vertical rules that cross it, its cells' borders */
  const SUB = (f, end) => {
    const R = (e) => e.getBoundingClientRect(), cs = (e) => getComputedStyle(e), t = f.querySelector("table"), tr = t.tBodies[0].rows[2];
    for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto";
    f.scrollIntoView({ block: "center" });
    const fr = R(f), heads = R(t.tHead.rows[0]).height + R(t.tHead.rows[1]).height;
    f.scrollTop = Math.max(0, f.scrollTop + R(tr).top - fr.top - heads - 14); f.scrollLeft = end ? 99999 : 0;
    const v = [...tr.cells].filter((c) => c.getClientRects().length), probe = document.createElement("span"); probe.style.color = "var(--amb-line-field)"; f.parentElement.append(probe); const rule = cs(probe).color; probe.remove();
    const opaque = (c) => { const a = /^rgba\(.*,\s*([\d.]+)\)$/.exec(c); return !(a && +a[1] === 0) && c !== "transparent"; };
    let ground = ""; for (let n = tr.cells[1]; n && !ground; n = n.parentElement) if (opaque(cs(n).backgroundColor)) ground = cs(n).backgroundColor;
    return { l: fr.left, w: f.clientWidth, t: R(tr).top, rule, ground, borders: v.map((c) => cs(c).borderTopWidth + " " + cs(c).borderTopStyle + " " + (cs(c).borderTopColor === rule)), vertical: [...tr.querySelectorAll("[data-amb-group-start]")].map((c) => R(c).left - fr.left).concat([R(tr.cells[0]).right - 1 - fr.left]), covers: v.reduce((a, c) => a + R(c).width, 0) };
  };
  /* page-side: everything above the frame that could scroll sideways, and the frame's own scrollbars */
  const SIDE = (f) => { const out = []; for (let n = f.parentElement; n; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== "visible") out.push(n.tagName.toLowerCase() + "." + [...n.classList].join(".") + " " + n.scrollWidth + " in " + n.clientWidth); const fs = getComputedStyle(f); return { out, doc: document.documentElement.scrollWidth <= innerWidth + 1, bar: f.offsetWidth - f.clientWidth - parseFloat(fs.borderLeftWidth) - parseFloat(fs.borderRightWidth) }; };
  const ENVS = [[390, true, "edge"], [1180, false, "edge"], [1440, false, "edge"], [390, true, "webkit"]].filter(([w, , k]) => !process.env.G23_ENVS || process.env.G23_ENVS.split(",").includes(w + " " + k));
  const KINDS = ["group", "head", "line", "sub", "foot"];
  for (const [w, touch, kit] of ENVS) for (const scheme of kit === "webkit" ? ["light"] : ["light", "dark"]) {
    const K = `${w} ${kit} ${scheme}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 700 }, deviceScaleFactor: 1, colorScheme: scheme, hasTouch: touch, isMobile: touch }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 700, 1, { colorScheme: scheme, hasTouch: touch, isMobile: touch }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const frame = page.locator(".amb-wide", { has: page.locator("#stmt-cap") }), seg = frame.locator("xpath=preceding-sibling::div[contains(@class,'amb-segment')][1]");
    await frame.evaluate((f) => { for (let n = f; n; n = n.parentElement) n.style.scrollBehavior = "auto"; f.scrollIntoView({ block: "center" }); });
    got[K] = { starts: {} };
    /* a tap or a click at the centre of the choice, which the page has scrolled to the middle of the window */
    const choose = async (word) => {
      const o = seg.locator(".amb-segment__opt", { hasText: word }), at = await o.evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      if (touch) await page.touchscreen.tap(at[0], at[1]); else await page.mouse.click(at[0], at[1]);
      await page.waitForTimeout(120);
      need(`${K} ${word} is pressed after the tap`, (await o.getAttribute("aria-pressed")) === "true");
    };
    /* each group's start in each kind of row */
    const GROUPS = ["months", "quarters", "halves", "year"];
    for (const g of GROUPS) for (const kind of KINDS) {
      const L = `${K} ${g} start in the ${kind} row`;
      const m = await frame.evaluate(PUT, [g, kind]);
      if (!m.inFrame) { need(L + ": brought in view beside the pinned column", false); continue; }
      const ground = m.ground, want = blend(m.rule, ground), x0 = Math.floor(m.l) - 3, y = Math.round(m.t + m.h / 2);
      const sh = decode(await page.screenshot({ type: "png", clip: { x: x0, y, width: 9, height: 2 } }));
      const hits = [...Array(9).keys()].filter((k) => near(sh.at(k, 0), want, 12));
      got[K].starts[g + " " + kind] = { hits, bl: m.bl, pl: m.pl, prevBr: m.prevBr, prevPr: m.prevPr };
      need(L + ": the start cell is a " + (kind === "group" || kind === "head" ? "th" : "td") + " (" + m.tag + ")", m.tag === (kind === "group" || kind === "head" ? "TH" : "TD"));
      need(L + ": 12px of padding after the rule (" + m.pl + ")", m.pl === "12px");
      need(L + ": exactly one pixel of the rule's colour at the start's edge, none beside it (as pixels " + hits.join("+") + " of " + x0 + " to " + (x0 + 8) + ")", hits.length === 1 && Math.abs(hits[0] - (g === "months" ? 2 : 3)) <= 1);
      if (g === "months") {
        need(L + ": the first group shown draws no rule of its own (" + m.bl + "), the pinned column's end edge is the rule (" + m.prevBr + " " + m.prevBs + ")", m.bl === "0px" && m.prevBr === "1px" && m.prevBs === "solid" && m.prevBc === m.rule);
      } else {
        need(L + ": a 1px solid border at its left in --amb-line-field (" + m.bl + " " + m.bs + " " + m.bc + ")", m.bl === "1px" && m.bs === "solid" && m.bc === m.rule);
        need(L + ": the column before it keeps 12px of padding at its right (" + m.prevPr + ")", m.prevPr === "12px");
      }
      if (kind === "group") {
        need(L + ": the group head is 12px or more (" + m.size + "), weight 600 (" + m.weight + ")", parseFloat(m.size) >= 12 && m.weight === "600");
        need(L + ": the group head's words are 4.5:1 on the ground (" + ratio(m.color, m.bg).toFixed(2) + ")", ratio(m.color, m.bg) >= 4.5);
        need(L + ": the group head's words start " + (m.text - m.l).toFixed(1) + "px from its edge, 12px after the rule's", Math.abs(m.text - m.l - (g === "months" ? 12 : 13)) <= 1.5);
        need(L + ": the group head draws no rule under it (" + m.bb + ")" + (g === "months" ? ", nor does the corner (" + m.prevBb + ")" : ""), m.bb === "0px" && (g !== "months" || m.prevBb === "0px"));
        need(L + ": the group head is 34px high, one set height (" + m.h.toFixed(1) + ")", Math.abs(m.h - 34) <= 0.5);
      }
    }
    /* the padding of every cell of a line: the starts 12px, the column before a start 12px at its right, no other figure any, the rest 16px before them */
    const pads = await frame.evaluate(PADS);
    got[K].pads = pads;
    need(K + ": every start has 12px of padding before it, none doubled with the wide table's 16px (" + [...new Set(pads.start)].join(",") + ")", pads.start.length > 0 && pads.start.every((p) => p === "12px"));
    need(K + ": every cell that is no start keeps the wide table's 16px before it (" + [...new Set(pads.plain)].join(",") + ")", pads.plain.length > 0 && pads.plain.every((p) => p === "16px"));
    need(K + ": the column before a start has 12px at its right and every other figure none (" + [...new Set(pads.before)].join(",") + " and " + [...new Set(pads.plainRight)].join(",") + ")", pads.before.length > 0 && pads.before.every((p) => p === "12px") && pads.plainRight.every((p) => p === "0px"));
    /* the heads and the corner, pinned, with the frame at its ends and at its middle */
    for (const mode of ["max", "mid"]) {
      const p = await frame.evaluate(PINS, mode), L = `${K} scrolled to its ${mode === "max" ? "ends" : "middle"} (${p.scroll.join(",")})`;
      got[K]["pins " + mode] = p;
      need(L + ": the frame scrolls both ways here (x " + p.canX + ", y " + p.canY + ")", p.canY && (p.canX || w >= 1440));
      need(L + ": the first head row stays at the frame's top (" + p.top1.map((v) => v.toFixed(1)).join(",") + ")", p.top1.every((v) => Math.abs(v) <= 1));
      need(L + ": the second head row stands directly under the first, " + p.h1.toFixed(1) + "px under it (" + p.top2.map((v) => v.toFixed(1)).join(",") + ")", p.top2.every((v) => Math.abs(v - p.h1) <= 1));
      need(L + ": the corner and the line heads stay at the frame's left (" + p.left.map((v) => v.toFixed(1)).join(",") + ") and so does every pinned line (" + [...new Set(p.pins.map((v) => Math.round(v)))].join(",") + ")", p.left.every((v) => Math.abs(v) <= 1) && p.pins.every((v) => Math.abs(v) <= 1));
      need(L + ": every head cell is drawn on the ground the table stands on", p.grounded);
      need(L + ": the corner is over what is scrolled under it, and the line heads over it (hit tests " + JSON.stringify(p.over) + ")", p.over.corner && p.over.line);
      need(L + ": the group heads and the column heads are over the lines scrolled under them (hit tests " + JSON.stringify(p.over) + ")", p.over.group !== false && p.over.col !== false);
      need(L + ": a line scrolled under the heads is what stands just under them, in the columns and in the pinned column (hit tests " + JSON.stringify(p.over) + ")", p.over.below !== false && p.over.pinBelow);
      need(L + ": the cells are sticky (" + p.pos.join(",") + ") and the corner over the heads (" + p.z.join(",") + ")", p.pos.every((v) => v === "sticky") && +p.z[0] > +p.z[2] && +p.z[1] >= +p.z[2]);
    }
    /* the group row's name, at the frame's start and at its end */
    for (const end of [false, true]) {
      const g = await frame.evaluate(GROUPROW, end), L = `${K} the group row at the ${end ? "end" : "start"} of the scroll`;
      got[K]["group row " + (end ? "end" : "start")] = g;
      need(L + ": the row is one cell across every column (" + g.th.cols + " columns, " + Math.round(g.th.w) + "px of " + Math.round(g.table) + "px)", g.th.cols === 14 && Math.abs(g.th.w - g.table) <= 1);
      need(L + ": the name stays at the pinned column's edge, sticky (" + g.span.pos + ", " + g.span.l.toFixed(1) + "px from the frame's left)", g.span.pos === "sticky" && Math.abs(g.span.l) <= 1);
      need(L + ": the name is whole in the frame (" + g.words.l.toFixed(1) + " from the left, " + g.words.r.toFixed(1) + " from the right) and drawn (a hit test)", g.words.l >= -0.5 && g.words.r >= -0.5 && g.hit);
      need(L + ": the row's cell draws no rule at its end (" + g.thBr + ")", g.thBr === "0px");
      need(L + ": a name of 140 letters wraps inside the frame, at the pinned column's edge (" + g.long.l.toFixed(1) + " from the left, " + g.long.r.toFixed(1) + " from the right)", Math.abs(g.long.l) <= 1 && g.long.r >= -0.5);
      if (end && g.canX) need(L + ": the row's cell itself has scrolled away (" + g.th.l.toFixed(0) + "px), so the name is the span's doing", g.th.l < -10);
    }
    /* the rule above a subtotal runs the table's width, at the start and at the end of the scroll */
    for (const end of [false, true]) {
      const s = await frame.evaluate(SUB, end), L = `${K} the subtotal's rule at the ${end ? "end" : "start"} of the scroll`;
      const sh = decode(await page.screenshot({ type: "png", clip: { x: Math.round(s.l) + 1, y: Math.round(s.t) - 8, width: Math.max(8, Math.round(s.w) - 2), height: 16 } })), want = blend(s.rule, s.ground);
      const skip = new Set(s.vertical.flatMap((x) => [-2, -1, 0, 1, 2].map((d) => Math.round(x) - 1 + d))), runs = [];
      for (let x = 0; x < sh.w; x++) { if (skip.has(x)) continue; runs.push([...Array(16).keys()].filter((k) => near(sh.at(x, k), want, 10))); }
      const whole = runs.filter((r) => r.length === 2 && r[1] - r[0] === 1 && r[0] >= 4 && r[1] <= 11).length;
      got[K]["subtotal " + (end ? "end" : "start")] = { checked: runs.length, whole, borders: [...new Set(s.borders)] };
      need(L + ": every cell draws 2px solid in --amb-line-field (" + [...new Set(s.borders)].join(" | ") + ")", s.borders.every((b) => b === "2px solid true"));
      need(L + ": two pixel rows of the rule's colour at every one of " + runs.length + " places across the frame (" + whole + " do)", runs.length > 100 && whole === runs.length);
    }
    /* each choice stands the others down; the year stays; no gap; the first group shown has no rule of its own */
    for (const [word, shown] of [["Months", ["months", "year"]], ["Quarters", ["quarters", "year"]], ["Halves", ["halves", "year"]], ["All", GROUPS]]) {
      await choose(word);
      const s = await frame.evaluate(STATE), L = `${K} ${word} chosen`;
      got[K]["choose " + word] = { cols: s.cols, tw: Math.round(s.tw), fw: s.fw, sw: s.sw, starts: s.starts };
      need(L + ": the groups not chosen have every cell hidden, none drawn and none with a box (" + GROUPS.filter((g) => !shown.includes(g)).map((g) => g + " " + s.groups[g].hidden + "/" + s.groups[g].n + " hidden, " + s.groups[g].drawn + " drawn, " + s.groups[g].zero + " empty").join("; ") + ")",
        GROUPS.filter((g) => !shown.includes(g)).every((g) => s.groups[g].hidden === s.groups[g].n && s.groups[g].drawn === 0 && s.groups[g].zero === s.groups[g].n));
      need(L + ": the groups chosen, and the year, keep every cell drawn (" + shown.map((g) => g + " " + s.groups[g].drawn + "/" + s.groups[g].n).join("; ") + ")", shown.every((g) => s.groups[g].hidden === 0 && s.groups[g].drawn === s.groups[g].n));
      need(L + ": every row's drawn cells meet, and fill the table from edge to edge (worst gap " + Math.max(...s.rows.map((r) => r.gap)).toFixed(2) + ", first " + Math.max(...s.rows.map((r) => Math.abs(r.first))).toFixed(2) + ", last " + Math.max(...s.rows.map((r) => Math.abs(r.last))).toFixed(2) + ")", s.rows.every((r) => r.gap <= 0.5 && Math.abs(r.first) <= 0.5 && Math.abs(r.last) <= 0.5));
      need(L + ": every row under the group heads draws a cell for each of the " + s.cols + " columns shown (" + [...new Set(s.rows.slice(1).map((r) => r.n))].join(",") + ")", s.rows.slice(1).every((r) => r.n === s.cols));
      need(L + ": the group row still spans the table (" + s.grow.toFixed(1) + "px short)", s.grow >= 0 && s.grow <= 1);
      need(L + ": the table is as wide as its columns or the frame, and the frame scrolls no further (" + Math.round(s.tw) + " table, " + s.fw + " frame, " + s.sw + " scroll)", s.tw >= s.fw - 0.5 && Math.abs(s.sw - Math.max(s.tw, s.fw)) <= 1);
      need(L + ": the first group shown draws no rule of its own and the others one (" + s.starts.map((x) => x.g + " " + x.bl).join(", ") + "), the pinned column's end edge being the first (" + s.pin + ")", s.starts.length === shown.length && s.starts.every((x, i) => (i ? x.bl === "1px" && x.bs === "solid" : x.bl === "0px")) && s.pin === "1px solid");
      if (word === "Quarters") {
        /* the subtotal's rule with only Quarters and the year shown: the whole table's width at once */
        const sub = await frame.evaluate(SUB, false), shot = decode(await page.screenshot({ type: "png", clip: { x: Math.round(sub.l) + 1, y: Math.round(sub.t) - 8, width: Math.max(8, Math.round(sub.w) - 2), height: 16 } })), w2 = blend(sub.rule, sub.ground);
        const skip = new Set(sub.vertical.flatMap((x) => [-2, -1, 0, 1, 2].map((d) => Math.round(x) - 1 + d))), cols = [];
        for (let x = 0; x < shot.w; x++) { if (skip.has(x)) continue; cols.push([...Array(16).keys()].filter((k) => near(shot.at(x, k), w2, 10))); }
        need(L + ": the subtotal's rule runs the table's width, two pixel rows at every one of " + cols.length + " places", cols.length > 100 && cols.every((r) => r.length === 2 && r[1] - r[0] === 1 && r[0] >= 4 && r[1] <= 11));
        const p = await frame.evaluate(PINS, "max");
        need(L + ": both head rows stay pinned, the second under the first, the corner over both (" + p.top1.map((v) => v.toFixed(1)).join(",") + " / " + p.top2.map((v) => v.toFixed(1)).join(",") + ")", p.top1.every((v) => Math.abs(v) <= 1) && p.top2.every((v) => Math.abs(v - p.h1) <= 1) && p.over.corner && p.over.line && p.grounded);
      }
    }
    const side = await frame.evaluate(SIDE);
    got[K].side = side;
    need(K + ": nothing outside the frame scrolls sideways (" + side.out.join("; ") + "), the page does not, no scrollbar takes room (" + side.bar + ")", side.out.length === 0 && side.doc && side.bar === 0);
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  column groups in a wide statement (G23): each group's start a 1px rule in --amb-line-field with 12px after it (the first shown, the pinned column's edge) in the head, the group head, a line, a subtotal and the foot, as pixels; the group heads 12px, 4.5:1, 34px; both head rows and the corner pinned both ways, the second under the first; a group row's name kept at the pinned column's edge; the subtotal's rule the table's width; each choice stands the others down with no gap, the year kept; nothing outside the frame scrolls sideways${ok ? "" : "\n        " + bad.join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "column groups in a wide statement (G23)", ...got, pass: ok });
}
/* 0.7.47: tables that share their heads share their columns (the owner's word of 01 Dec 2026: "tables with the same column headers should not have different widths").
   The Parts' two tables, set apart by a line, each amb-table--stack amb-table--even, in Edge at 320 and 390 by touch (stacked: no columns, so each line's cells, label
   and value, start and measure the same in both tables) and at 1180 and 1440 by mouse (columns), light and dark, and in WebKit at 1180. In columns: every column's left
   edge and width the same in both to the pixel (1px at most), every cell's left edge its head's, a figure's column 7rem (112px) and a day's 7.5rem (120px), the two tables as
   wide as each other. At every width: a day is one line in its cell (the review's finding 4: a date wraps in a narrower column; WebKit runs here on this laptop's faces, not Apple's, so it shows the engine holds a day on one line and says nothing of an iPhone's own faces), and a reference of a hundred characters with no break in it,
   put into the second table's first cell, moves nothing, is broken inside its own cell and runs the page over nowhere (finding 3: a fixed column breaks what it cannot hold).
   With amb-table--even taken off both, the columns do NOT line up where there are columns, so the audit can see what it asks for. A failing case is named */
if (look("0.7.47: tables that share their heads share their columns (the owner's word")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  const kits = [["edge", 320, "light"], ["edge", 390, "light"], ["edge", 390, "dark"], ["edge", 1180, "light"], ["edge", 1180, "dark"], ["edge", 1440, "light"], ["edge", 1440, "dark"], ["webkit", 1180, "light"]];
  /* 0.7.49: the Parts hold other even tables since (figures after figures): this audit reads its own pair, Oil and Gas, by caption */
  const read = (page) => page.evaluate(() => [...document.querySelectorAll("table.amb-table--even, table[data-spec-was-even]")].filter((t) => /^(Oil|Gas), November 2026$/.test(t.caption ? t.caption.textContent : "")).map((t) => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width }; }, rows = [...t.tBodies[0].rows], first = rows[0], head = [...t.tHead.rows[0].cells];
    const lines = (c) => { const g = document.createRange(); g.selectNodeContents(c); return new Set([...g.getClientRects()].map((r) => Math.round(r.top))).size; };
    return {
      w: R(t).w, left: R(t).l, r: R(t).r, stage: (() => { const p = t.parentElement, c = getComputedStyle(p); return p.getBoundingClientRect().right - parseFloat(c.paddingRight) - parseFloat(c.borderRightWidth); })(), view: document.documentElement.clientWidth, page: document.documentElement.scrollWidth, stacked: getComputedStyle(first.cells[1]).display === "grid",
      cols: head.map((th, i) => ({ cls: th.className, l: R(th).l, w: R(th).w, body: rows.map((tr) => R(tr.cells[i]).l) })), row: [...first.cells].map(R),
      ref: R(first.querySelector(".amb-ref")), refCell: R(first.cells[0]), days: [...t.querySelectorAll("tbody td.is-day")].map((c) => ({ lines: lines(c), scroll: c.scrollWidth, client: c.clientWidth })),
    };
  }));
  for (const [kit, w, scheme] of kits) {
    const K = `${w} ${kit} ${scheme}`, touch = w < 500, errs = [], d = (x, y) => Math.abs(x - y);
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const t = await read(page);
    got[K] = t;
    need(K + ": two even tables", t.length === 2);
    const same = (x) => x.length === 2 && d(x[0].w, x[1].w) <= 1 && d(x[0].left, x[1].left) <= 1 && (x[0].stacked ? x[0].row.every((c, i) => d(c.l, x[1].row[i].l) <= 1 && d(c.w, x[1].row[i].w) <= 1) : x[0].cols.every((c, i) => d(c.l, x[1].cols[i].l) <= 1 && d(c.w, x[1].cols[i].w) <= 1 && c.body.every((l) => d(l, c.l) <= 1) && x[1].cols[i].body.every((l) => d(l, x[1].cols[i].l) <= 1)));
    if (t.length === 2) {
      const [a, b] = t;
      need(K + ": the tables stack below 720px and stand in columns above it (" + (a.stacked ? "stacked" : "columns") + ")", a.stacked === (w < 720) && b.stacked === a.stacked);
      need(K + ": the two tables are as wide as each other (" + a.w.toFixed(1) + " and " + b.w.toFixed(1) + ")", d(a.w, b.w) <= 1 && d(a.left, b.left) <= 1);
      if (a.stacked) need(K + ": each line's label and value start and measure the same in both tables", a.row.length === 3 && b.row.length === 3 && a.row.every((c, i) => d(c.l, b.row[i].l) <= 1 && d(c.w, b.row[i].w) <= 1));
      else {
        need(K + ": three columns each", a.cols.length === 3 && b.cols.length === 3);
        a.cols.forEach((c, i) => {
          const o = b.cols[i], at = `${K} column ${i + 1}`;
          need(at + ": the left edge is the same in both (" + c.l.toFixed(1) + " and " + o.l.toFixed(1) + ")", d(c.l, o.l) <= 1);
          need(at + ": the width is the same in both (" + c.w.toFixed(1) + " and " + o.w.toFixed(1) + ")", d(c.w, o.w) <= 1);
          need(at + ": every cell starts at its head's left edge", c.body.every((l) => d(l, c.l) <= 1) && o.body.every((l) => d(l, o.l) <= 1));
          if (/is-num/.test(c.cls)) need(at + ": a figure's column is 7rem (112px)", d(c.w, 112) <= 1 && d(o.w, 112) <= 1);
          if (/is-day/.test(c.cls)) need(at + ": a day's column is 7.5rem (120px)", d(c.w, 120) <= 1 && d(o.w, 120) <= 1);
        });
      }
      need(K + ": a day is one line in its cell, which holds it (" + [...a.days, ...b.days].map((x) => x.lines).join(",") + ")", a.days.length === 2 && b.days.length === 2 && [...a.days, ...b.days].every((x) => x.lines === 1 && x.scroll <= x.client + 1));
    }
    /* whatever each table holds: a reference of a hundred characters with no break in it, put into the second table's first cell */
    const was = await page.evaluate(() => { const b = document.querySelectorAll("table.amb-table--even")[1].querySelector("tbody .amb-ref"), text = b.textContent; b.textContent = "REF-" + "0123456789".repeat(10); return text; });
    const s = await read(page);
    got[K + " long word"] = s;
    need(K + ": with a hundred unbroken characters in the second table the columns (or lines) still match, the tables are as wide as each other and neither runs past its stage", same(s) && s.length === 2 && s.every((x) => x.r <= x.stage + 0.5));
    need(K + ": the long reference ends inside its own cell (" + (s[1] ? s[1].ref.l.toFixed(1) + " to " + s[1].ref.r.toFixed(1) + " in " + s[1].refCell.l.toFixed(1) + " to " + s[1].refCell.r.toFixed(1) : "") + ") and the table's right edge stays inside its stage (" + (s[1] ? s[1].r.toFixed(1) + " of " + s[1].stage.toFixed(1) : "") + ")", s.length === 2 && s[1].ref.r <= s[1].refCell.r + 0.5 && s[1].ref.l >= s[1].refCell.l - 0.5 && s[1].r <= s[1].stage + 0.5);
    /* the audit can see it, where there are columns: with the even class off both tables the second table's longer words move them. The long reference goes back first, or its hundred characters would be what moves them */
    await page.evaluate((text) => { document.querySelectorAll("table.amb-table--even")[1].querySelector("tbody .amb-ref").textContent = text; }, was);
    if (!t[0] || !t[0].stacked) {
      await page.evaluate(() => document.querySelectorAll("table.amb-table--even").forEach((x) => { x.setAttribute("data-spec-was-even", ""); x.classList.remove("amb-table--even"); }));
      const u = await read(page), odd = u.length === 2 ? Math.max(...u[0].cols.map((c, i) => Math.max(d(c.l, u[1].cols[i].l), d(c.w, u[1].cols[i].w)))) : 0;
      got[K + " without even"] = u;
      need(K + ": without amb-table--even the columns differ by more than 1px (" + odd.toFixed(1) + "px), so the audit sees what it asks for", odd > 1);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  tables that share their heads: the Parts' two even tables, set apart, stacked at 320 and 390 and in columns at 1180 and 1440 (Edge, light and dark; WebKit at 1180), every column's left edge and width the same in both, a figure 7rem and a day 7.5rem on one line, a hundred unbroken characters moving nothing and ending inside their own cell, and with amb-table--even off the columns differ${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "tables that share their heads", ...got, pass: ok });
}

/* 0.7.49 (a): a figure after a figure keeps its 7rem. Every even table on the Parts, in Edge at 1180 and 1440 and in WebKit at 1180, light, where each
   stands in columns: every figure column's content (its width less its padding) is 112px, a figure's 7rem, whether words, a day or a figure stands
   before it, and a day column's 108px, its 7.5rem less its own 12px; tables with the same heads have each head's left edge and width the same within
   1px and every cell starts at its head's left edge; and "RM 999,999.00", written in a figure after a figure, is one line inside its cell's content
   box and 16px or more clear of the figure before it, as text. A failing case is named */
if (look("0.7.49 (a): a figure after a figure keeps its 7rem. Every even table on the")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  for (const [kit, w] of [["edge", 1180], ["edge", 1440], ["webkit", 1180]]) {
    const K = `${w} ${kit}`, errs = [], d = (x, y) => Math.abs(x - y);
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 } }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, {}, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const t = await page.evaluate(() => {
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width }; }, px = (e, p) => parseFloat(getComputedStyle(e)[p]);
      const ink = (c) => { const g = document.createRange(); g.selectNodeContents(c); const rs = [...g.getClientRects()].filter((r) => r.width > 0); return { lines: new Set(rs.map((r) => Math.round(r.top))).size, l: Math.min(...rs.map((r) => r.left)), r: Math.max(...rs.map((r) => r.right)) }; };
      return [...document.querySelectorAll("table.amb-table--even")].map((tb) => {
        const head = [...tb.tHead.rows[0].cells], rows = [...tb.tBodies[0].rows];
        return {
          cap: tb.caption ? tb.caption.textContent : "", key: head.map((c) => c.textContent.trim()).join(" | "), stacked: getComputedStyle(rows[0].cells[1]).display === "grid",
          cols: head.map((th, i) => ({ word: th.textContent.trim(), num: th.classList.contains("is-num"), day: th.classList.contains("is-day"), l: R(th).l, w: R(th).w, content: R(th).w - px(th, "paddingLeft") - px(th, "paddingRight"), body: rows.map((tr) => R(tr.cells[i]).l) })),
          big: [...tb.querySelectorAll("td.is-num")].filter((c) => c.textContent.trim() === "RM 999,999.00").map((c) => ({ afterFigure: !!c.previousElementSibling && c.previousElementSibling.classList.contains("is-num"), box: { l: R(c).l + px(c, "paddingLeft"), r: R(c).r - px(c, "paddingRight") }, text: ink(c), before: c.previousElementSibling ? ink(c.previousElementSibling) : null })),
        };
      });
    });
    got[K] = t;
    const groups = new Map();
    for (const x of t) groups.set(x.key, [...(groups.get(x.key) || []), x]);
    need(K + ": two pairs of tables that share their heads (" + [...groups.values()].map((g) => g.length).join(", ") + ")", [...groups.values()].filter((g) => g.length >= 2).length >= 2);
    need(K + ": a figure after a figure and a day after a figure stand on the Parts", t.some((x) => x.cols.some((c, i) => i && c.num && x.cols[i - 1].num)) && t.some((x) => x.cols.some((c, i) => i && c.day && x.cols[i - 1].num)));
    for (const x of t) {
      const at = `${K} ${x.cap}`;
      need(at + ": in columns", !x.stacked);
      x.cols.forEach((c, i) => {
        if (c.num) need(`${at} ${c.word}: a figure's content is 112px after ${i && x.cols[i - 1].num ? "a figure" : "words or a day"} (${c.content.toFixed(1)})`, d(c.content, 112) <= 1);
        if (c.day) need(`${at} ${c.word}: a day's content is 108px after ${i && x.cols[i - 1].num ? "a figure" : "words"} (${c.content.toFixed(1)})`, d(c.content, 108) <= 1);
        need(`${at} ${c.word}: every cell starts at its head's left edge`, c.body.every((l) => d(l, c.l) <= 1));
      });
    }
    for (const g of groups.values()) if (g.length >= 2) g.slice(1).forEach((o) => g[0].cols.forEach((c, i) => need(`${K} ${g[0].cap} and ${o.cap}, ${c.word}: the same left edge and width (${c.l.toFixed(1)}, ${c.w.toFixed(1)} and ${o.cols[i].l.toFixed(1)}, ${o.cols[i].w.toFixed(1)})`, d(c.l, o.cols[i].l) <= 1 && d(c.w, o.cols[i].w) <= 1)));
    const big = t.flatMap((x) => x.big);
    need(K + ": RM 999,999.00 stands in a figure after a figure", big.length >= 1 && big.every((b) => b.afterFigure));
    for (const b of big) {
      need(`${K}: RM 999,999.00 is one line (${b.text.lines})`, b.text.lines === 1);
      need(`${K}: RM 999,999.00 is inside its cell's content box (${b.text.l.toFixed(1)} to ${b.text.r.toFixed(1)} in ${b.box.l.toFixed(1)} to ${b.box.r.toFixed(1)})`, b.text.l >= b.box.l - 0.5 && b.text.r <= b.box.r + 0.5);
      need(`${K}: RM 999,999.00 stands 16px or more clear of the figure before (${b.before ? (b.text.l - b.before.r).toFixed(1) : "none"}px)`, !!b.before && b.text.l - b.before.r >= 15.5);
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a figure after a figure keeps its 7rem: every even table at 1180 and 1440 in Edge and 1180 in WebKit, each figure's content 112px and a day's 108px whatever stands before it, tables with the same heads level to 1px, and RM 999,999.00 on one line inside its cell, 16px or more clear of the figure before${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "a figure after a figure keeps its 7rem", ...got, pass: ok });
}

/* 0.7.49 (b): a line holding a reference is the reference's 44px. Every bare line on the Parts holding an amb-ref (no second line in the reference's
   cell), in Edge at 320 and 390 by touch and 1180 and 1440 by mouse, and in WebKit at 390 by touch and 1180, light: the line is 44px tall or more; a hit
   test 1px inside the top and the foot of the reference's box, at its middle, returns the reference, and the box stands inside its line; and where the
   table stands in columns the reference's words sit on the line's baseline, every other cell's first words within 1px of it. A failing case is named */
if (look("0.7.49 (b): a line holding a reference is the reference's 44px. Every bare")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  for (const [kit, w] of [["edge", 320], ["edge", 390], ["edge", 1180], ["edge", 1440], ["webkit", 390], ["webkit", 1180]]) {
    const K = `${w} ${kit}`, touch = w < 500, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: touch, isMobile: touch }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const count = await page.evaluate(() => { const rows = [...document.querySelectorAll(".amb-table tr")].filter((tr) => { const ref = tr.querySelector(".amb-ref"), cell = ref && ref.closest("th, td"); return ref && !cell.querySelector(".amb-table__sub") && tr.checkVisibility(); }); rows.forEach((tr, i) => tr.setAttribute("data-audit-bare", i)); return rows.length; });
    const lines = [];
    for (let i = 0; i < count; i++) {
      lines.push(await page.evaluate((i) => {
        const tr = document.querySelector(`[data-audit-bare="${i}"]`), ref = tr.querySelector(".amb-ref"), cell = ref.closest("th, td");
        for (let n = tr; n; n = n.parentElement) n.style.scrollBehavior = "auto";
        tr.scrollIntoView({ block: "center" });
        const R = (e) => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height }; };
        const foot = (node) => { const g = document.createRange(); g.selectNodeContents(node); const rs = [...g.getClientRects()].filter((r) => r.width > 0); return rs.length ? rs[0].bottom : null; };
        const first = (c) => { const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() && !n.parentElement.closest(".amb-table__sub") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT }), n = w.nextNode(); return n ? foot(n) : null; };
        const row = R(tr), box = R(ref), x = (box.l + box.r) / 2, hit = (y) => { const e = document.elementFromPoint(x, y); return !!e && ref.contains(e); };
        const stacked = getComputedStyle(tr).display === "grid" || getComputedStyle(tr).display === "flex";
        return { code: ref.textContent.trim(), table: tr.closest("table").caption ? tr.closest("table").caption.textContent : "", stacked, row, box, top: hit(box.t + 1), foot: hit(box.b - 1), refFoot: first(ref), cells: [...tr.cells].filter((c) => c !== cell && c.checkVisibility()).map(first).filter((v) => v !== null) };
      }, i));
    }
    got[K] = lines;
    need(K + ": four bare lines or more hold a reference (" + count + ")", count >= 4);
    for (const r of lines) {
      const at = `${K} ${r.code} (${r.table}, ${r.stacked ? "stacked" : "columns"})`;
      need(`${at}: the line is 44px or more (${r.row.h.toFixed(1)})`, r.row.h >= 43.5);
      need(`${at}: a hit 1px inside the box's top (${r.top}) and foot (${r.foot}) returns the reference`, r.top && r.foot);
      need(`${at}: the box (${r.box.t.toFixed(1)} to ${r.box.b.toFixed(1)}) stands inside its line (${r.row.t.toFixed(1)} to ${r.row.b.toFixed(1)})`, r.box.t >= r.row.t - 0.5 && r.box.b <= r.row.b + 0.5);
      if (!r.stacked) need(`${at}: the reference's words sit on the line's baseline, each cell's within 1px (${r.refFoot === null ? "none" : r.refFoot.toFixed(1)} and ${r.cells.map((v) => v.toFixed(1)).join(", ")})`, r.refFoot !== null && r.cells.length > 0 && r.cells.every((v) => Math.abs(v - r.refFoot) <= 1));
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a line holding a reference is its 44px: every bare line holding an amb-ref at 320, 390, 1180 and 1440 in Edge and 390 and 1180 in WebKit, the line 44px or more, a hit inside the box's top and foot returning the reference, the box inside its line, and in columns its words level with the line's to 1px${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "a line holding a reference is its 44px", ...got, pass: ok });
}

/* 0.7.49 (c): a figure keeps to one line in every table. In Edge at 390 by touch and 1180 and 1440 by mouse, and in WebKit at 1180, light: every drawn
   td.is-num and figure in a foot on the Parts has its own words (its second line aside) on one line; every second line under a figure keeps its words
   inside its cell, at 390 and 1180 one of them wraps, and where the table stacks each stands under its figure, not its label; the table in the column of 494px stands in a room under 720px wide (494px where the page has
   the room), stacks, and is cut nowhere: every cell's words inside the room, the table no wider than it, nothing it stands in scrolling or clipping
   sideways, the page not scrolling sideways; and, stacked, its label longer than 7.5rem wraps in its own column, its line taller than a line of words.
   As a control, at 1180 in Edge the room taken away stands the table in columns, past the column. A failing case is named */
if (look("0.7.49 (c): a figure keeps to one line in every table. In Edge at 390 by")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  const read = (page) => page.evaluate(() => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
    const lines = (rs) => { let n = 0, foot = -Infinity; for (const r of [...rs].filter((x) => x.width > 0).sort((a, b) => a.top - b.top)) { if (r.top >= foot - 2) { n++; foot = r.bottom; } else foot = Math.max(foot, r.bottom); } return n; };
    const rects = (node) => { const g = document.createRange(); g.selectNodeContents(node); return [...g.getClientRects()].filter((x) => x.width > 0); };
    const own = (c) => { const rs = [], w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() && !n.parentElement.closest(".amb-table__sub") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT }); for (let n; (n = w.nextNode());) rs.push(...rects(n)); return lines(rs); };
    const name = (c) => { const t = c.closest("table"); return (t.caption ? t.caption.textContent : "a table") + ": " + c.textContent.trim().slice(0, 32); };
    const cells = [...document.querySelectorAll(".amb-table td.is-num, .amb-table tfoot .is-num")].filter((c) => c.checkVisibility() && c.textContent.trim());
    const subs = [...document.querySelectorAll(".amb-table td.is-num > .amb-table__sub")].filter((s) => s.checkVisibility()).map((s) => {
      const td = s.closest("td"), c = R(td), rs = rects(s), fig = [...td.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).flatMap(rects);
      return { at: name(td), lines: lines(rs), inside: rs.every((x) => x.left >= c.l - 0.5 && x.right <= c.r + 0.5), stacked: getComputedStyle(td).display === "grid", under: fig.length && rs.length ? Math.min(...rs.map((x) => x.left)) - Math.min(...fig.map((x) => x.left)) : null };
    });
    const tb = [...document.querySelectorAll("table.amb-table")].find((t) => t.caption && /^Earlier orders/.test(t.caption.textContent)), room = tb.parentElement;
    const out = [...tb.querySelectorAll("th, td")].filter((c) => c.checkVisibility() && rects(c).some((x) => x.left < R(room).l - 0.5 || x.right > R(room).r + 0.5)).map(name);
    const ups = []; for (let n = room; n && n !== document.documentElement; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== "visible") ups.push(n.tagName.toLowerCase() + "." + [...n.classList].join("."));
    const first = tb.tBodies[0].rows[0], long = [...first.cells].find((c) => c.getAttribute("data-label") === "Owed after fees and refunds"), plain = [...first.cells].find((c) => c.getAttribute("data-label") === "Sold");
    return { count: cells.length, broken: cells.filter((c) => own(c) > 1).map(name), subs, room: { isRoom: room.classList.contains("amb-room"), w: R(room).w, tw: R(tb).w, stacked: [...tb.tBodies[0].rows].every((tr) => getComputedStyle(tr).display === "grid"), out, ups, page: document.documentElement.scrollWidth - document.documentElement.clientWidth, label: R(long).h, line: R(plain).h } };
  });
  for (const [kit, w] of [["edge", 390], ["edge", 1180], ["edge", 1440], ["webkit", 1180]]) {
    const K = `${w} ${kit}`, touch = w < 500, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 } }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const t = await read(page), r = t.room;
    got[K] = t;
    need(`${K}: figures to read (${t.count})`, t.count >= 40);
    need(`${K}: every figure's own words are one line (${t.broken.join("; ")})`, !t.broken.length);
    need(`${K}: every second line under a figure keeps its words inside its cell (${t.subs.filter((s) => !s.inside).map((s) => s.at).join("; ")})`, t.subs.length >= 2 && t.subs.every((s) => s.inside));
    if (w < 1440) need(`${K}: a second line under a figure still wraps (${t.subs.map((s) => s.lines).join(",")} lines)`, t.subs.some((s) => s.lines >= 2));
    need(`${K}: where the table stacks a second line stands under its figure, not its label (${t.subs.filter((s) => s.stacked).map((s) => s.under === null ? "none" : s.under.toFixed(1)).join(", ")}px from the figure's start)`, t.subs.some((s) => s.stacked) && t.subs.filter((s) => s.stacked).every((s) => s.under !== null && Math.abs(s.under) <= 1));
    need(`${K}: the table in the narrow column stands in a room under 720px wide (${r.w.toFixed(1)}px)${w >= 720 ? ", 494px" : ""}`, r.isRoom && r.w < 720 && (w < 720 || Math.abs(r.w - 494) <= 1));
    need(`${K}: it stacks`, r.stacked);
    need(`${K}: it is cut nowhere: its words inside the room (${r.out.join("; ")}), the table ${r.tw.toFixed(1)}px in ${r.w.toFixed(1)}px, nothing it stands in scrolling or clipping sideways (${r.ups.join(", ")}), the page not scrolling sideways (${r.page}px)`, !r.out.length && r.tw <= r.w + 0.5 && !r.ups.length && r.page <= 0);
    need(`${K}: the label longer than 7.5rem wraps in its own column (its line ${r.label.toFixed(1)}px against ${r.line.toFixed(1)}px)`, r.label >= r.line + 8);
    if (kit === "edge" && w === 1180) {
      /* the control: without its room the table stands in columns in 494px and runs past the column */
      await page.evaluate(() => [...document.querySelectorAll("table.amb-table")].find((x) => x.caption && /^Earlier orders/.test(x.caption.textContent)).parentElement.classList.remove("amb-room"));
      const u = (await read(page)).room;
      got[K + " without the room"] = u;
      need(`${K}: without its room the table stands in columns and runs past the column (${u.stacked ? "stacked" : "columns"}, ${u.tw.toFixed(1)}px in ${u.w.toFixed(1)}px, ${u.out.length} cells outside), so the audit sees what it asks for`, !u.stacked && (u.tw > u.w + 1 || u.out.length > 0));
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a figure keeps to one line in every table: at 390, 1180 and 1440 in Edge and 1180 in WebKit, every figure's own words one line, a second line under one inside its cell, wrapping and, stacked, under its figure, the table in the column of 494px in a room, stacked, cut nowhere and scrolling nowhere, its long label wrapping in its column; without the room it runs past${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "a figure keeps to one line in every table", ...got, pass: ok });
}

/* 0.7.47: a group that folds, in the Parts' register at 390 and 320 by touch and 1180 and 1440 by mouse in Edge, light and dark. The folded part (Gas): its rows are not drawn (display
   none, no height), at the brief widths and at the table's own; the open part's rows are drawn; each toggle is 44px tall or more, takes its cell's whole width, and
   its group row is no taller than the button needs (44px and a hairline); the chevron stands at 45 degrees folded and -135 open; a click on the folded one opens it
   (aria-expanded true, its rows drawn, its chevron turned) and a click on it folds it again; Enter from the keyboard opens it too, and a key's focus shows a 2px ring;
   on paper a folded part prints whole, its rows drawn and its chevron left off; and, where the table stands in columns (an automatic layout, which fits them to the cells it draws), folding
   and opening a part moves no column: every head's left edge is where it was, to the pixel (the review's finding 12). A failing case is named */
if (look("0.7.47: a group that folds, in the Parts' register at 390 and 320 by touch")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const kits = [["edge", 320, "light"], ["edge", 390, "light"], ["edge", 390, "dark"], ["edge", 1180, "light"], ["edge", 1180, "dark"], ["edge", 1440, "light"]];
  const heads = (page) => page.evaluate(() => [...document.querySelectorAll(".amb-table--brief > thead th")].map((th) => th.getBoundingClientRect().left));
  const read = (page) => page.evaluate(() => ["orders-oil", "orders-gas"].map((id) => {
    const body = document.getElementById(id), btn = body.querySelector(".amb-table__toggle"), grp = btn.closest("tr"), th = btn.closest("th"), rows = [...body.children].filter((r) => r !== grp);
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }, cs = (e, p) => getComputedStyle(e, p);
    const ang = (t) => { const m = /matrix\(([^)]+)\)/.exec(t); if (!m) return null; const [a, b] = m[1].split(",").map(Number); return Math.round(Math.atan2(b, a) * 180 / Math.PI); };
    return { id, expanded: btn.getAttribute("aria-expanded"), btn: R(btn), th: R(th), row: R(grp), padTop: cs(th).paddingTop, padBottom: cs(th).paddingBottom, rows: rows.map((r) => ({ display: cs(r).display, h: R(r).h })), angle: ang(cs(btn, "::after").transform), after: cs(btn, "::after").display, minH: cs(btn).minHeight, tap: cs(btn).touchAction, cursor: cs(btn).cursor };
  }));
  for (const [, w, scheme] of kits) {
    const K = `${w} edge ${scheme}`, touch = w < 500, errs = [];
    const { context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html");
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.locator("#orders-gas").evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); });
    const [oil, gas] = await read(page);
    const h0 = w >= 720 ? await heads(page) : [];
    got[K] = { oil, gas, h0 };
    need(K + ": the open part is open and its rows are drawn", oil.expanded === "true" && oil.rows.length === 2 && oil.rows.every((r) => r.display !== "none" && r.h > 20));
    need(K + ": the folded part is folded and none of its rows is drawn", gas.expanded === "false" && gas.rows.length === 1 && gas.rows.every((r) => r.display === "none" && r.h === 0));
    for (const p of [oil, gas]) {
      need(`${K} ${p.id}: the toggle is 44px tall or more (${p.btn.h.toFixed(1)}) and takes its cell's whole width (${p.btn.w.toFixed(1)} of ${p.th.w.toFixed(1)})`, p.btn.h >= 43.5 && Math.abs(p.btn.w - p.th.w) <= 1);
      need(`${K} ${p.id}: its group row is no taller than the button needs (${p.row.h.toFixed(1)}px for a ${p.btn.h.toFixed(1)}px button)`, p.row.h <= p.btn.h + 1.5 && p.padTop === "0px" && p.padBottom === "0px");
      need(`${K} ${p.id}: a pointer and a touch that does not zoom`, p.cursor === "pointer" && p.tap === "manipulation");
    }
    need(K + ": the chevron is at 45 degrees folded and at -135 open", gas.angle === 45 && oil.angle === -135);
    /* a click opens the folded part and a second one folds it */
    await page.locator("#orders-gas .amb-table__toggle").click();
    await page.waitForTimeout(350);
    const opened = (await read(page))[1], h1 = w >= 720 ? await heads(page) : [];
    need(K + ": a click opens the folded part: aria-expanded true, its row drawn, its chevron turned", opened.expanded === "true" && opened.rows.every((r) => r.display !== "none" && r.h > 20) && opened.angle === -135);
    need(K + ": the opened part's toggle is still 44px tall", opened.btn.h >= 43.5);
    await page.locator("#orders-gas .amb-table__toggle").click();
    await page.waitForTimeout(350);
    const shut = (await read(page))[1], h2 = w >= 720 ? await heads(page) : [];
    if (w >= 720) need(K + ": folding and opening a part moves no column (heads at " + h0.map((x) => x.toFixed(1)).join(" ") + ", opened " + h1.map((x) => x.toFixed(1)).join(" ") + ", folded " + h2.map((x) => x.toFixed(1)).join(" ") + ")", h0.length === 6 && h1.length === 6 && h2.length === 6 && h0.every((x, i) => Math.abs(x - h1[i]) <= 1 && Math.abs(x - h2[i]) <= 1));
    need(K + ": a second click folds it again: its row not drawn and its chevron back at 45", shut.expanded === "false" && shut.rows.every((r) => r.display === "none") && shut.angle === 45);
    if (w === 390 || w === 1180) {
      /* the keyboard: a key's focus draws the ring, and Enter opens the part */
      await page.locator("#orders-gas .amb-table__toggle").evaluate((e) => e.focus());
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const ring = await page.locator("#orders-gas .amb-table__toggle").evaluate((e) => { const c = getComputedStyle(e); return { on: document.activeElement === e, style: c.outlineStyle, width: c.outlineWidth }; });
      need(K + ": a key's focus draws a 2px ring on the toggle (" + ring.style + " " + ring.width + ")", ring.on && ring.style === "solid" && ring.width === "2px");
      await page.keyboard.press("Enter");
      await page.waitForTimeout(350);
      const key = (await read(page))[1];
      need(K + ": Enter opens the folded part", key.expanded === "true" && key.rows.every((r) => r.display !== "none"));
      await page.keyboard.press("Space");
      await page.waitForTimeout(350);
      need(K + ": Space folds it again", (await read(page))[1].expanded === "false");
    }
    if (w === 1180 && scheme === "light") {
      await page.emulateMedia({ media: "print" });
      const [po, pg] = await read(page);
      got[K + " print"] = { po, pg };
      need(K + " print: the folded part prints whole, its row drawn", pg.expanded === "false" && pg.rows.every((r) => r.display !== "none" && r.h > 20));
      need(K + " print: no chevron on paper", po.after === "none" && pg.after === "none");
      await page.emulateMedia({ media: "screen" });
    }
    need(K + " no page error", !errs.length);
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a group that folds: the folded part's rows not drawn, the toggle 44px and its cell's whole width, a click, Enter and Space open and fold it, the chevron at 45 and -135 degrees, a key's ring, and on paper the part whole with no chevron, at 320, 390, 1180 and 1440, light and dark${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "a group that folds", ...got, pass: ok });
}

/* 0.7.47: a brief line, in the Parts' register at 320 and 390 by touch in Edge and 390 in WebKit, light and dark. In every line (the folded part opened for the measure): the title
   and the one lead figure on the first line, the lead at the row's right edge and clear of the title, the title's second line under it, the words that say what they are
   (a day, a stage) in a line of their own under the title, the labelled figure under those, the bar last and the width of the row, no two cells overlapping, the whole
   inside the row, and a chip drawn as its dot and its word, no pill. A failing case is named */
if (look("0.7.47: a brief line, in the Parts' register at 320 and 390 by touch in")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const wk = await webkit.launch();
  const kits = [["edge", 320, "light"], ["edge", 390, "light"], ["edge", 390, "dark"], ["webkit", 390, "light"]];
  for (const [kit, w, scheme] of kits) {
    const K = `${w} ${kit} ${scheme}`, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: true, isMobile: true, colorScheme: scheme }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.locator("#orders-gas .amb-table__toggle").evaluate((e) => { for (let n = e; n; n = n.parentElement) n.style.scrollBehavior = "auto"; e.scrollIntoView({ block: "center" }); });
    await page.locator("#orders-gas .amb-table__toggle").click();
    await page.waitForTimeout(350);
    const rows = await page.evaluate(() => [...document.querySelectorAll(".amb-table--brief > tbody > tr:not(.amb-table__group):not(.amb-table__none)")].map((tr) => {
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }, cs = (e) => getComputedStyle(e);
      const cells = [...tr.children].filter((c) => cs(c).display !== "none"), th = tr.querySelector("th"), ref = th.querySelector(".amb-ref"), sub = th.querySelector(".amb-table__sub"), lead = tr.querySelector("td.amb-table__lead");
      const bare = [...tr.querySelectorAll("td.amb-table__bare")], meter = tr.querySelector("td:has(> .amb-meter)"), figure = [...tr.querySelectorAll("td")].find((c) => !c.classList.contains("amb-table__lead") && !c.classList.contains("amb-table__bare") && !c.querySelector(".amb-meter")), chip = tr.querySelector(".amb-chip"), dot = tr.querySelector(".amb-chip__dot");
      return { code: ref.textContent, others: cells.filter((c) => c !== meter).map((c) => R(c).b), display: cs(tr).display, view: document.documentElement.clientWidth, row: R(tr), cells: cells.map((c) => ({ tag: c.tagName.toLowerCase(), cls: c.className, ...R(c) })), th: R(th), ref: R(ref), sub: R(sub), lead: R(lead), bare: bare.map(R), figure: R(figure), meter: R(meter), chip: { border: cs(chip).borderTopWidth, ground: cs(chip).backgroundColor, dot: R(dot).w } };
    }));
    got[K] = rows;
    need(K + ": three lines in the register", rows.length === 3);
    rows.forEach((r) => {
      const at = `${K} ${r.code}`, mid = (x) => (x.t + x.b) / 2, over = [];
      need(at + ": a flex line (the brief form)", r.display === "flex");
      need(at + ": the title and the lead figure share the first line", Math.abs(mid(r.lead) - mid(r.ref)) <= 8 && r.lead.t < r.ref.b);
      need(at + ": the lead stands at the row's right edge (" + r.lead.r.toFixed(1) + " of " + r.row.r.toFixed(1) + ") and clear of the title", Math.abs(r.lead.r - r.row.r) <= 1 && r.th.r <= r.lead.l + 0.5);
      need(at + ": the title's second line is under the title", r.sub.t >= r.ref.t + 18 && r.sub.l >= r.th.l - 0.5);
      need(at + ": the words that say what they are (a day, a stage) share a line under the title and the lead", r.bare.length === 2 && Math.abs(r.bare[0].t - r.bare[1].t) <= 3 && r.bare.every((b) => b.t >= r.th.b - 0.5 && b.t >= r.lead.b - 0.5));
      need(at + ": the labelled figure is under the words", r.figure.t >= Math.max(...r.bare.map((b) => b.b)) - 0.5);
      need(at + ": the bar is last, under every other cell, the width of the row", r.meter.t >= Math.max(...r.others) - 0.5 && Math.abs(r.meter.w - r.row.w) <= 1);
      for (let i = 0; i < r.cells.length; i++) for (let j = i + 1; j < r.cells.length; j++) { const a = r.cells[i], b = r.cells[j], x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (x > 0.5 && y > 0.5) over.push(a.tag + "." + a.cls + " and " + b.tag + "." + b.cls); }
      need(at + ": no two cells overlap" + (over.length ? " (" + over.join("; ") + ")" : ""), !over.length);
      need(at + ": every cell is inside the row and the window", r.cells.every((c) => c.l >= r.row.l - 0.5 && c.r <= r.row.r + 0.5) && r.row.r <= r.view + 0.5 && r.row.l >= -0.5);
      need(at + ": a chip is its dot and its word, no pill (border " + r.chip.border + ", ground " + r.chip.ground + ", dot " + r.chip.dot + "px)", r.chip.border === "0px" && /^rgba\(0, 0, 0, 0\)|transparent/.test(r.chip.ground) && r.chip.dot >= 5);
    });
    need(K + " no page error", !errs.length);
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a brief line: at 320 and 390 in Edge and 390 in WebKit, light and dark, the title and the one lead figure on the first line, the words under them, the labelled figure under those, the bar last and the width of the row, no two cells overlapping and a chip with no pill${ok ? "" : " " + JSON.stringify(bad)}`);
  if (!ok) failed++;
  audits.push({ what: "a brief line", ...got, pass: ok });
}

/* 0.7.57: filters that narrow by themselves, on the specimen's own page with no script of its own: the Lane and State row over the steps
   table and the asks list ("Filters that combine"), and the Filters over the lots ("Filters"), at 390 by touch in Edge and WebKit and at 1440
   by mouse in Edge (dark). Every reading is checked against what the lines' own data-amb-tags say: a line shows exactly when it holds
   every pressed tag (one choice alone, then two filters combined), hidden by its hidden attribute and not drawn; each choice's count is
   how many lines (of both the table and the list) it would leave with the other filters as they stand, and one that would leave none is
   aria-disabled while one that would leave any is not; a part of the table whose every line is hidden is hidden whole, its group row not
   drawn, and a table or list left with no line draws its none line, which is hidden while a line shows; Clear puts back the page as it
   opened, count for count; amb:change, after a choice, Clear and the lots' Gas, fires with the lines already narrowed. With no script
   every line is drawn, no none line, and the counts as written are what All leaves. Then the
   observer: the row and the lots' Filters, each drawn again with a stale count and a hidden line shown, are read again (the count right,
   the line hidden), and drawn again once more, nothing in them or in what they narrow is written. A failing case is named */
if (look("0.7.57: filters that narrow by themselves, on the specimen's own page with")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const kits = [["edge", 390, "light"], ["webkit", 390, "light"], ["edge", 1440, "dark"]];
  const wk = await webkit.launch();
  /* the page as it stands: each line with its tags, whether it is hidden and drawn; each part of the steps table; each none line; each
     choice with its filter, tag, pressed, dimmed and count */
  const read = (page) => page.evaluate(() => {
    const drawn = (e) => !!e && e.getClientRects().length > 0;
    const lines = (id) => [...document.getElementById(id).querySelectorAll("[data-amb-tags]")].map((l) => ({ name: (l.querySelector("th, .amb-row__title") || l).textContent.trim(), tags: l.getAttribute("data-amb-tags").trim().split(/\s+/), hidden: l.hidden, drawn: drawn(l) }));
    const none = (id) => { const n = document.getElementById(id).querySelector("[data-amb-none]"); return { hidden: n.hidden, drawn: drawn(n.querySelector("td") || n) }; };
    const choices = (box, sets) => sets.flatMap((s, i) => [...s.querySelectorAll("[data-amb-tag]")].map((o) => ({ set: i, tag: o.getAttribute("data-amb-tag"), pressed: o.getAttribute("aria-pressed"), dimmed: o.getAttribute("aria-disabled"), count: o.querySelector(".amb-segment__count").textContent })));
    const row = document.querySelector(".amb-filter-row[data-amb-narrows]"), seg = document.querySelector(".amb-segment[data-amb-narrows]");
    return {
      steps: lines("narrow-steps"), asks: lines("narrow-asks"), books: lines("narrow-books"),
      parts: [...document.getElementById("narrow-steps").tBodies].filter((tb) => !tb.hasAttribute("data-amb-none")).map((tb) => ({ hidden: tb.hidden, group: drawn(tb.querySelector(".amb-table__group > th")), lines: [...tb.rows].filter((r) => r.hasAttribute("data-amb-tags")).map((r) => r.hidden) })),
      none: { steps: none("narrow-steps"), asks: none("narrow-asks"), books: none("narrow-books") },
      row: choices(row, [...row.querySelectorAll(".amb-filter")]), seg: choices(seg, [seg]),
      clear: row.querySelector(".amb-filter-row__clear").getAttribute("aria-disabled"),
    };
  });
  /* what a reading should be, worked out here from the tags alone: the pressed tag of each filter, then each line, part, none line and count */
  const holds = (tags, want) => want.every((g) => !g || tags.includes(g));
  const judge = (K, s, which) => {
    for (const [what, lines, choices, nones] of [["the row", [...s.steps, ...s.asks], s.row, [["steps", s.steps], ["asks", s.asks]]], ["the lots' Filters", s.books, s.seg, [["books", s.books]]]]) {
      const sets = [...new Set(choices.map((c) => c.set))], on = sets.map((i) => (choices.find((c) => c.set === i && c.pressed === "true") || {}).tag || "");
      need(`${K} ${which}, ${what}: one choice pressed in each filter`, sets.every((i) => choices.filter((c) => c.set === i && c.pressed === "true").length === 1));
      const wrong = lines.filter((l) => l.hidden === holds(l.tags, on) || l.drawn !== holds(l.tags, on)).map((l) => l.name);
      need(`${K} ${which}, ${what}: a line shows exactly when it holds every pressed tag (${on.filter(Boolean).join(" and ") || "All"}), hidden and not drawn when not${wrong.length ? "; wrong: " + wrong.join(", ") : ""}`, !wrong.length);
      for (const c of choices) {
        const want = on.slice(); want[c.set] = c.tag;
        const n = lines.filter((l) => holds(l.tags, want)).length;
        need(`${K} ${which}, ${what}: the choice ${c.tag || "All"} counts ${c.count}, the ${n} line${n === 1 ? "" : "s"} it would leave`, c.count === String(n));
        need(`${K} ${which}, ${what}: the choice ${c.tag || "All"} is ${c.dimmed === "true" ? "" : "not "}aria-disabled, leaving ${n}`, n === 0 && c.pressed !== "true" ? c.dimmed === "true" : c.dimmed === null);
      }
      for (const [id, ls] of nones) need(`${K} ${which}: ${id}'s none line ${s.none[id].drawn ? "drawn" : "not drawn"} with ${ls.filter((l) => !l.hidden).length} line(s) shown`, s.none[id].drawn === !ls.some((l) => !l.hidden) && s.none[id].hidden === ls.some((l) => !l.hidden));
    }
    s.parts.forEach((p, i) => need(`${K} ${which}: part ${i + 1} of the steps table is ${p.hidden ? "hidden" : "shown"} and its group row ${p.group ? "drawn" : "not drawn"}, its lines hidden ${p.lines.join(" ")}`, p.hidden === p.lines.every(Boolean) && p.group === !p.hidden));
  };
  for (const [kit, w, scheme] of kits) {
    const K = `${w} ${kit} ${scheme}`, touch = w < 500, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const press = async (sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await (touch ? l.tap() : l.click()); await page.waitForTimeout(150); };
    const choose = async (pill, tag) => { await press(`.amb-filter-row[data-amb-narrows] .amb-filter:nth-of-type(${pill}) .amb-filter__btn`); await press(`.amb-filter-row[data-amb-narrows] .amb-filter__opt[data-amb-tag="${tag}"]`); };
    const steps = [];
    const at = async (which) => { const s = await read(page); steps.push([which, s]); judge(K, s, which); return s; };
    /* amb:change fires with the lines already narrowed, so an app that listens reads what shows: each fire notes how many lines show then */
    await page.evaluate(() => { self.__atChange = []; document.addEventListener("amb:change", () => self.__atChange.push(document.querySelectorAll("#narrow-steps tr[data-amb-tags]:not([hidden]), #narrow-asks li[data-amb-tags]:not([hidden]), #narrow-books li[data-amb-tags]:not([hidden])").length)); });
    const atChange = async (s, which) => { const then = await page.evaluate(() => self.__atChange[self.__atChange.length - 1]), now = [...s.steps, ...s.asks, ...s.books].filter((l) => !l.hidden).length; need(`${K} ${which}: amb:change fires with the lines already narrowed (${then} shown then, ${now} after)`, then === now); };
    const opened = await at("as the page opens");
    need(K + " as the page opens: every line shows", [...opened.steps, ...opened.asks, ...opened.books].every((l) => !l.hidden && l.drawn));
    await choose(1, "lane-ledger");
    const one = await at("Lane Ledger");
    await atChange(one, "Lane Ledger");
    need(K + " Lane Ledger: lines hidden and lines shown, in the table and the list", one.steps.some((l) => l.hidden) && one.steps.some((l) => !l.hidden) && one.asks.some((l) => l.hidden) && one.asks.some((l) => !l.hidden));
    await choose(2, "state-running");
    const two = await at("Lane Ledger and State Running");
    need(K + " Lane Ledger and State Running: the two combine, so the table holds none and both its parts and their group rows go, its none line drawn, while the list keeps one", two.steps.every((l) => l.hidden) && two.parts.every((p) => p.hidden && !p.group) && two.none.steps.drawn && two.asks.filter((l) => !l.hidden).length === 1);
    await choose(1, "lane-vendors");
    const three = await at("Lane Vendors and State Running");
    need(K + " Lane Vendors and State Running: one part shows and the other goes with its group row, the list's none line drawn", three.parts.filter((p) => !p.hidden).length === 1 && three.parts.filter((p) => p.hidden && !p.group).length === 1 && three.none.asks.drawn && !three.none.steps.drawn);
    await choose(1, "lane-desk");
    const four = await at("Lane Desk and State Running");
    need(K + " Lane Desk: State Landed would leave nought and is aria-disabled", four.row.some((c) => c.tag === "state-landed" && c.count === "0" && c.dimmed === "true"));
    await press(".amb-filter-row[data-amb-narrows] .amb-filter-row__clear");
    await page.waitForTimeout(150);
    const cleared = await at("after Clear");
    await atChange(cleared, "Clear");
    need(K + " Clear puts back the page as it opened, line for line and count for count", JSON.stringify(cleared) === JSON.stringify(opened));
    /* the lots' Filters: one kind, so each count is the lines holding its tag; Sugar holds none and is dimmed */
    await press('.amb-segment[data-amb-narrows] .amb-segment__opt[data-amb-tag="book-gas"]');
    const gas = await at("the lots' Gas");
    await atChange(gas, "the lots' Gas");
    need(K + " the lots' Gas: the gas lines alone show", gas.books.filter((l) => !l.hidden).every((l) => l.tags.includes("book-gas")) && gas.books.some((l) => l.hidden) && gas.seg.some((c) => c.tag === "book-sugar" && c.dimmed === "true"));
    await press('.amb-segment[data-amb-narrows] .amb-segment__opt[data-amb-tag=""]');
    const all = await at("the lots' All");
    need(K + " the lots' All: every lot shows again", all.books.every((l) => !l.hidden && l.drawn));
    /* the observer: the row and the lots' Filters (which holds no amb-filter of its own) each drawn again (moved where it stands, as an
       app's redraw does) with a stale count and a hidden line shown are read again; drawn again once more, nothing is written in either
       or in the table and lists they narrow */
    await choose(1, "lane-ledger");
    await press('.amb-segment[data-amb-narrows] .amb-segment__opt[data-amb-tag="book-gas"]');
    const fresh = await page.evaluate(async () => {
      const row = document.querySelector(".amb-filter-row[data-amb-narrows]"), seg = document.querySelector(".amb-segment[data-amb-narrows]");
      const s1 = document.querySelector('#narrow-steps tr[data-amb-tags~="lane-vendors"]'), b1 = document.querySelector('#narrow-books li[data-amb-tags~="book-oil"]');
      const c = row.querySelector('.amb-filter__opt[data-amb-tag="lane-desk"] .amb-segment__count'), d = seg.querySelector('.amb-segment__opt[data-amb-tag="book-oil"] .amb-segment__count');
      const now = () => ({ row: c.textContent, seg: d.textContent, line: s1.hidden, lot: b1.hidden });
      const was = now();
      c.textContent = d.textContent = "99"; s1.hidden = b1.hidden = false;
      for (const el of [row, seg]) el.parentNode.insertBefore(el, el.nextSibling);
      await new Promise((f) => setTimeout(f, 300));
      const first = now();
      const seen = [], mo = new MutationObserver((r) => seen.push(...r));
      for (const el of [row, seg, ...["narrow-steps", "narrow-asks", "narrow-books"].map((id) => document.getElementById(id))]) mo.observe(el, { subtree: true, childList: true, attributes: true, characterData: true });
      for (const el of [row, seg]) el.parentNode.insertBefore(el, el.nextSibling);
      await new Promise((f) => setTimeout(f, 300));
      mo.disconnect();
      return { was, first, second: seen.map((r) => r.type + " " + (r.attributeName || "") + " on " + (r.target.nodeType === 1 ? r.target.tagName.toLowerCase() + "." + r.target.className : "#text")) };
    });
    need(K + ` the observer, first pass: the row drawn again is read again (the count ${fresh.first.row}, was ${fresh.was.row}; the line hidden ${fresh.first.line})`, fresh.first.row === fresh.was.row && fresh.first.line === true && fresh.was.line === true);
    need(K + ` the observer, first pass: the lots' Filters drawn again are read again (the count ${fresh.first.seg}, was ${fresh.was.seg}; the lot hidden ${fresh.first.lot})`, fresh.first.seg === fresh.was.seg && fresh.first.lot === true && fresh.was.lot === true);
    need(K + ` the observer, second pass: nothing written (${fresh.second.length}${fresh.second.length ? ": " + fresh.second.slice(0, 6).join("; ") : ""})`, !fresh.second.length);
    await at("after the observer's passes");
    need(K + " no page error", !errs.length);
    got[K] = { steps: steps.map(([w, s]) => [w, s.row.map((c) => (c.tag || "all") + " " + c.count + (c.pressed === "true" ? " pressed" : "") + (c.dimmed ? " dimmed" : "")).join(", "), [...s.steps, ...s.asks].filter((l) => !l.hidden).map((l) => l.name).join(", ")]), fresh };
    await context.close();
  }
  /* with no script: every line drawn, no none line, and each count as written is what that choice leaves with the others at All */
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }), page = await context.newPage();
    await page.goto(URL + "index.html", { waitUntil: "load" });
    const s = await read(page);
    got["390 edge, no script"] = s;
    need("390 edge, no script: every line of the table, the list and the lots drawn", [...s.steps, ...s.asks, ...s.books].every((l) => !l.hidden && l.drawn));
    need("390 edge, no script: no none line drawn", Object.values(s.none).every((n) => !n.drawn));
    judge("390 edge", s, "no script");
    await context.close();
  }
  /* what an app draws itself (the 0.7.57 review), at 1180 by mouse in Edge and WebKit, on markup put into the page as an app puts it: a
     Filter alone that narrows a list; a row over a table whose lines are drawn after the page opened (its counts follow, its none line
     goes); a row whose choice the app presses itself (setting aria-pressed); a control in a line keeps the focus while the lines round
     it are hidden; and 500 lines under a row, a choice narrowing them painted within NARROW_MS (measured on this laptop in the specimen,
     08 Dec 2026: 68 to 72 ms in Edge and 56 in WebKit; 124 in Edge and 19,493 in WebKit when each line is hidden in place) */
  const NARROW_MS = 600;
  for (const kit of ["edge", "webkit"]) {
    const K = "1180 " + kit, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 1180, height: 900 } }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(1180, 900, 1, {}, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.evaluate(() => {
      const CHECK = '<svg class="amb-icon" aria-hidden="true"><use href="#amb-check"/></svg>', CHEV = '<svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg>';
      const filter = (id, kind, choices, counts, narrows = "") => `<div class="amb-filter"${narrows ? ` data-amb-narrows="${narrows}"` : ""}><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter__btn" aria-expanded="false" aria-controls="${id}">${kind} <span class="amb-filter__value">All</span>${CHEV}</button><div class="amb-filter__menu" id="${id}" role="group" aria-label="${kind}" hidden>${choices.map(([w, tag], i) => `<button type="button" class="amb-filter__opt" value="${tag || "all"}" data-amb-tag="${tag}" aria-pressed="${i === 0}">${CHECK}<span class="amb-filter__word">${w}</span><span class="amb-segment__count">${counts[i]}</span></button>`).join("")}</div></div>`;
      const LANE = [["All", ""], ["Desk", "lane-desk"], ["Ledger", "lane-ledger"]], STATE = [["All", ""], ["Running", "state-running"], ["Waiting", "state-waiting"]];
      const row = (n, tid, c) => `<div class="amb-filter-row" role="group" aria-label="Probe ${n}" data-amb-narrows="${tid}">${filter("p-lane-" + n, "Lane", LANE, c)}${filter("p-state-" + n, "State", STATE, c)}<button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter-row__clear" aria-disabled="true">Clear</button></div>`;
      self.__lines = (ls) => ls.map(([s, t]) => `<tr data-amb-tags="${t}"><th scope="row">${s}</th><td>${t}</td><td><button type="button" class="amb-ref">${s}</button></td></tr>`).join("");
      const table = self.__table = (tid, ls) => `<table class="amb-table" id="${tid}"><caption>${tid}</caption><thead><tr><th scope="col">Step</th><th scope="col">Tags</th><th scope="col">Open</th></tr></thead><tbody>${self.__lines(ls)}</tbody><tbody data-amb-none hidden><tr class="amb-table__none"><td colspan="3">No step holds these filters.</td></tr></tbody></table>`;
      self.__four = [["S1", "lane-desk state-running"], ["S2", "lane-ledger state-waiting"], ["S3", "lane-desk state-waiting"], ["S4", "lane-ledger state-running"]];
      const many = Array.from({ length: 500 }, (_, i) => [`M${i}`, `${["lane-desk", "lane-ledger"][i % 2]} ${["state-running", "state-waiting"][(i >> 1) % 2]}`]);
      const lone = filter("p-book", "Book", [["All", ""], ["Oil", "book-oil"], ["Gas", "book-gas"]], [3, 2, 1], "p-lone") + `<ul class="amb-list" id="p-lone">${[["L1", "book-oil"], ["L2", "book-oil"], ["L3", "book-gas"]].map(([n, t]) => `<li class="amb-row" data-amb-tags="${t}"><span class="amb-row__text"><span class="amb-row__title">${n}</span></span></li>`).join("")}<li class="amb-empty" data-amb-none hidden>No lot on this book.</li></ul>`;
      const box = document.createElement("div");
      box.className = "amb-stack"; box.id = "p-narrow";
      const wide = `<div class="amb-wide" role="region" aria-labelledby="p-t7-cap" tabindex="0"><table class="amb-table amb-table--wide" id="p-t7"><caption id="p-t7-cap">p-t7</caption><thead><tr><th scope="col">Step</th>${Array.from({ length: 12 }, (_, i) => `<th scope="col" class="is-num">M${i + 1}</th>`).join("")}</tr></thead><tbody>${self.__four.map(([n, t]) => `<tr data-amb-tags="${t}"><th scope="row">${n}</th>${Array.from({ length: 12 }, () => '<td class="is-num">RM 123,456.00</td>').join("")}</tr>`).join("")}</tbody></table></div>`;
      box.innerHTML = [lone, row(2, "p-t2", [4, 2, 2]), table("p-t2", []), row(3, "p-t3", [4, 2, 2]), table("p-t3", self.__four), row(4, "p-t4", [500, 250, 250]), table("p-t4", many), row(5, "p-t5", [0, 0, 0]), '<div id="p-t5-home"></div>', row(6, "p-t6", [4, 2, 2]), table("p-t6", self.__four), row(7, "p-t7", [4, 2, 2]), wide, filter("p-lane8", "Lane", LANE, [4, 2, 2], "p-t8"), filter("p-state8", "State", STATE, [4, 2, 2], "p-t8"), `<ul class="amb-list" id="p-t8">${self.__four.map(([n, t]) => `<li class="amb-row" data-amb-tags="${t}"><span class="amb-row__text"><span class="amb-row__title">${n}</span></span></li>`).join("")}<li class="amb-empty" data-amb-none hidden>Nothing here.</li></ul>`].join("\n");
      document.getElementById("narrow-asks").closest(".spec-stage").after(box);
    });
    await page.waitForTimeout(250);
    const lines = (id) => page.evaluate((id) => [...document.getElementById(id).querySelectorAll("[data-amb-tags]")].map((l) => (l.hidden ? "-" : "+") + (l.querySelector("th, .amb-row__title") || l).textContent.trim()).join(" "), id);
    const counts = (sel) => page.evaluate((sel) => [...document.querySelectorAll(sel + " [data-amb-tag]")].map((o) => (o.getAttribute("data-amb-tag") || "all") + "=" + o.querySelector(".amb-segment__count").textContent + (o.getAttribute("aria-disabled") === "true" ? " dimmed" : "")).join(", "), sel);
    const noneShown = (id) => page.evaluate((id) => !document.getElementById(id).querySelector("[data-amb-none]").hidden, id);
    const app = { };
    /* a Filter alone: Gas leaves the one gas lot */
    await page.locator('.amb-filter[data-amb-narrows="p-lone"] .amb-filter__btn').click();
    await page.locator('#p-book [data-amb-tag="book-gas"]').click();
    await page.waitForTimeout(150);
    app.lone = (await lines("p-lone")) + " | " + (await counts('.amb-filter[data-amb-narrows="p-lone"]'));
    need(`${K} a Filter alone that narrows: Gas leaves the gas lot alone, each count what its choice leaves (${app.lone})`, app.lone === "-L1 -L2 +L3 | all=3, book-oil=2, book-gas=1");
    /* lines drawn after the page opened */
    await page.evaluate(() => { document.querySelector("#p-t2 > tbody").innerHTML = self.__lines(self.__four); });
    await page.waitForTimeout(250);
    app.late = (await lines("p-t2")) + " | " + (await counts('[aria-label="Probe 2"]')) + " | none " + ((await noneShown("p-t2")) ? "shown" : "hidden");
    need(`${K} lines drawn after the page opened: every line shows, the counts follow them and the none line goes (${app.late})`, app.late === "+S1 +S2 +S3 +S4 | all=4, lane-desk=2, lane-ledger=2, all=4, state-running=2, state-waiting=2 | none hidden");
    /* lines taken away by the app: the counts follow them */
    await page.evaluate(() => { [...document.querySelectorAll("#p-t2 tr[data-amb-tags]")].filter((r) => /S1|S2/.test(r.cells[0].textContent)).forEach((r) => r.remove()); });
    await page.waitForTimeout(250);
    app.gone = (await lines("p-t2")) + " | " + (await counts('[aria-label="Probe 2"]'));
    need(`${K} lines taken away by the app: the counts follow what is left (${app.gone})`, app.gone === "+S3 +S4 | all=2, lane-desk=1, lane-ledger=1, all=2, state-running=1, state-waiting=1");
    /* the app presses a choice itself */
    await page.evaluate(() => { document.querySelectorAll("#p-lane-3 .amb-filter__opt").forEach((o) => o.setAttribute("aria-pressed", o.getAttribute("data-amb-tag") === "lane-ledger" ? "true" : "false")); });
    await page.waitForTimeout(250);
    app.pressed = (await lines("p-t3")) + " | " + (await counts('[aria-label="Probe 3"]'));
    need(`${K} a choice the app presses itself narrows the lines and the counts (${app.pressed})`, app.pressed === "-S1 +S2 -S3 +S4 | all=4, lane-desk=2, lane-ledger=2, all=2, state-running=1, state-waiting=1");
    /* a control in a line keeps the focus while the lines round it are hidden */
    app.focus = await page.evaluate(async () => {
      const ref = [...document.querySelectorAll("#p-t3 .amb-ref")].find((b) => b.textContent === "S2");
      ref.focus();
      document.querySelector('#p-state-3 [data-amb-tag="state-waiting"]').click();
      await new Promise((f) => setTimeout(f, 150));
      return (document.activeElement === ref ? "kept" : "lost to " + document.activeElement.tagName.toLowerCase() + "." + document.activeElement.className) + ", S4 " + ([...document.querySelectorAll("#p-t3 tr")].find((r) => r.cells[0].textContent === "S4").hidden ? "hidden" : "shown");
    });
    need(`${K} a control in a line keeps the focus while the lines round it are hidden (${app.focus})`, app.focus === "kept, S4 hidden");
    /* a control in a line hears no blur while the lines round it are hidden (its table stays in the page) */
    app.blur = await page.evaluate(async () => {
      const ref = [...document.querySelectorAll("#p-t3 .amb-ref")].find((b) => b.textContent === "S2");
      let n = 0; ref.addEventListener("blur", () => n++); ref.focus();
      document.querySelector('#p-state-3 [data-amb-tag=""]').click();
      await new Promise((f) => setTimeout(f, 150));
      return n + " blur, " + (document.activeElement === ref ? "kept" : "lost");
    });
    need(`${K} a control in a line hears no blur while the lines round it are shown again (${app.blur})`, app.blur === "0 blur, kept");
    /* a row in the page before its table: the table, drawn later in a box of its own, is read as it arrives */
    await page.evaluate(() => { const b = document.createElement("div"); b.innerHTML = self.__table("p-t5", self.__four); document.getElementById("p-t5-home").appendChild(b); });
    await page.waitForTimeout(250);
    app.later = (await lines("p-t5")) + " | " + (await counts('[aria-label="Probe 5"]'));
    need(`${K} a row in the page before its table: the table, drawn later inside a box, is read as it arrives (${app.later})`, app.later === "+S1 +S2 +S3 +S4 | all=4, lane-desk=2, lane-ledger=2, all=4, state-running=2, state-waiting=2");
    /* a table drawn again as a new element under Ledger: its lines are narrowed as it arrives */
    await page.evaluate(async () => {
      document.querySelector('#p-lane-6 [data-amb-tag="lane-ledger"]').click();
      await new Promise((f) => setTimeout(f, 100));
      const t = document.createElement("div"); t.innerHTML = self.__table("p-t6", self.__four);
      document.getElementById("p-t6").replaceWith(t.firstElementChild);
    });
    await page.waitForTimeout(250);
    app.redrawn = (await lines("p-t6")) + " | " + (await counts('[aria-label="Probe 6"]'));
    need(`${K} a table drawn again as a new element under Ledger is narrowed as it arrives (${app.redrawn})`, app.redrawn === "-S1 +S2 -S3 +S4 | all=4, lane-desk=2, lane-ledger=2, all=2, state-running=1, state-waiting=1");
    /* a wide table's frame scrolled sideways keeps its place when a choice hides lines in it */
    app.frame = await page.evaluate(async () => {
      const fr = document.getElementById("p-t7").closest(".amb-wide");
      fr.scrollIntoView({ block: "center" }); fr.scrollLeft = 300;
      await new Promise((f) => setTimeout(f, 100));
      const was = fr.scrollLeft;
      document.querySelector('#p-lane-7 [data-amb-tag="lane-desk"]').click();
      await new Promise((f) => requestAnimationFrame(() => setTimeout(f, 50)));
      return { was: Math.round(was), now: Math.round(fr.scrollLeft), wide: fr.scrollWidth > fr.clientWidth + 300, hid: [...document.querySelectorAll("#p-t7 tr[data-amb-tags]")].filter((r) => r.hidden).length };
    });
    need(`${K} a wide table's frame keeps its sideways scroll when a choice hides lines in it (${app.frame.was} before, ${app.frame.now} after, ${app.frame.hid} lines hidden)`, app.frame.wide && app.frame.was === 300 && Math.abs(app.frame.now - 300) <= 1 && app.frame.hid === 2);
    /* 500 lines: a choice narrows them, painted within NARROW_MS */
    app.time = await page.evaluate(() => new Promise((f) => { const b = document.querySelector('#p-lane-4 [data-amb-tag="lane-desk"]'), t0 = performance.now(); b.click(); const js = performance.now() - t0; requestAnimationFrame(() => setTimeout(() => f({ js: Math.round(js), paint: Math.round(performance.now() - t0), shown: [...document.querySelectorAll("#p-t4 tr[data-amb-tags]")].filter((l) => !l.hidden).length }), 0)); }));
    need(`${K} 500 lines narrowed to ${app.time.shown} and painted in ${app.time.paint} ms (${app.time.js} ms of script), within ${NARROW_MS}`, app.time.shown === 250 && app.time.paint <= NARROW_MS);
    need(K + " no page error", !errs.length);
    /* a custom element in a line that takes away what stands after the list as it leaves the page (the review's last probe): the list
       still goes back, last in its box, no error is thrown, and no put-back is left counted to swallow the app's next change */
    app.gone = await page.evaluate(async () => {
      const errs = [], onErr = (e) => errs.push(String(e.message || e));
      self.addEventListener("error", onErr);
      if (!customElements.get("p-takes-next")) customElements.define("p-takes-next", class extends HTMLElement { disconnectedCallback() { const n = document.getElementById("p-t9-next"); if (n) n.remove(); } });
      const CHECK = '<svg class="amb-icon" aria-hidden="true"><use href="#amb-check"/></svg>', CHEV = '<svg class="amb-icon" aria-hidden="true"><use href="#amb-chevron"/></svg>';
      const box = document.createElement("div");
      box.innerHTML = `<div class="amb-filter" data-amb-narrows="p-t9"><button type="button" class="amb-pill amb-pill--quiet amb-pill--sm amb-filter__btn" aria-expanded="false" aria-controls="p-book9">Book <span class="amb-filter__value">All</span>${CHEV}</button><div class="amb-filter__menu" id="p-book9" role="group" aria-label="Book" hidden>${[["All", ""], ["Oil", "book-oil"], ["Gas", "book-gas"]].map(([w, t], i) => `<button type="button" class="amb-filter__opt" value="${t || "all"}" data-amb-tag="${t}" aria-pressed="${!i}">${CHECK}<span class="amb-filter__word">${w}</span><span class="amb-segment__count">${[3, 2, 1][i]}</span></button>`).join("")}</div></div><div id="p-t9-box"><ul class="amb-list" id="p-t9">${[["G1", "book-gas"], ["O1", "book-oil"], ["O2", "book-oil"]].map(([n, t], i) => `<li class="amb-row" data-amb-tags="${t}"><span class="amb-row__text"><span class="amb-row__title">${n}</span></span>${i ? "" : "<p-takes-next></p-takes-next>"}</li>`).join("")}<li class="amb-empty" data-amb-none hidden>No lot on this book.</li></ul><p id="p-t9-next">After the list.</p></div>`;
      document.getElementById("p-narrow").appendChild(box);
      await new Promise((f) => setTimeout(f, 100));
      document.querySelector('#p-book9 [data-amb-tag="book-oil"]').click();
      await new Promise((f) => setTimeout(f, 150));
      const list = document.getElementById("p-t9"), state = { inPage: !!list && document.contains(list), last: !!list && list.parentNode && list.parentNode.lastElementChild === list, count: list ? list.ambBack || 0 : "gone", errors: errs.length };
      self.removeEventListener("error", onErr);
      return state;
    });
    need(`${K} a line whose element takes away what stands after the list as it leaves: the list goes back, nothing is thrown, no put-back left counted (${JSON.stringify(app.gone)})`, app.gone.inPage && app.gone.last && app.gone.count === 0 && app.gone.errors === 0);
    /* the worst a page may draw, two Filters alone over one list (the builder refuses it; an app's own page may still draw it), Desk on
       one and Waiting on the other, then a line the app draws: narrow puts the list back once for each Filter and passes over its own
       put-backs, so the page settles at once and nothing moves after; a page that cannot settle is reported as frozen and closed */
    const settle = page.evaluate(async () => {
      const list = document.getElementById("p-t8"), box = list.parentNode;
      let back = 0;
      const mo = new MutationObserver((rs) => rs.forEach((r) => [...r.addedNodes].forEach((x) => { if (x === list) back++; })));
      mo.observe(box, { childList: true });
      document.querySelector('#p-lane8 [data-amb-tag="lane-desk"]').click();
      document.querySelector('#p-state8 [data-amb-tag="state-waiting"]').click();
      await new Promise((f) => setTimeout(f, 150));
      back = 0;
      const li = document.createElement("li");
      li.className = "amb-row"; li.setAttribute("data-amb-tags", "lane-desk state-waiting"); li.innerHTML = '<span class="amb-row__text"><span class="amb-row__title">S5</span></span>';
      list.insertBefore(li, list.querySelector("[data-amb-none]"));
      await new Promise((f) => setTimeout(f, 300));
      const then = back;
      await new Promise((f) => setTimeout(f, 300));
      mo.disconnect();
      return { back: then, after: back - then };
    });
    settle.catch(() => {});
    app.settle = await Promise.race([settle, new Promise((f) => setTimeout(() => f("frozen: no answer in 6 s"), 6000))]);
    need(`${K} two Filters alone over one list, and a line the app draws: the page settles (${JSON.stringify(app.settle)}: the list put back at most twice, then nothing)`, typeof app.settle === "object" && app.settle.back <= 2 && app.settle.after === 0);
    got[K + ", what an app draws"] = app;
    await Promise.race([context.close(), new Promise((f) => setTimeout(f, 5000))]);
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  filters that narrow by themselves: at 390 in Edge and WebKit by touch and 1440 in Edge by mouse, a choice hides the lines without its tag, two filters combine, each count is what its choice would leave and a nought is aria-disabled, a part left empty goes with its group row and the none line shows, Clear puts the page back, the lots' Filters narrow their list; with no script every line shows; the observer reads a row drawn again and writes nothing on a second pass; at 1180 in Edge and WebKit a Filter alone narrows, lines drawn later and a choice the app presses are followed, a control in a line keeps the focus, and 500 lines narrow within ${NARROW_MS} ms${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "filters that narrow by themselves", ...got, pass: ok });
}

/* 0.7.57: a table that sorts itself (data-amb-sort="self"), the specimen's "Orders on the book, November 2026" (two parts, each ending in its
   subtotal, a third holding a none row, a foot) and the steps table under the row that narrows it, at 390 by touch in Edge and WebKit and at
   1180 by mouse in Edge. Each order is checked against one worked out here from the cells (a figure read from its words, the minus too; a day
   from its datetime; a due day from its key; a code by its letters, then its digits as a number): Value ascending puts RM 99,999.00 before
   RM 999,999.00 and the loss first, descending turns it, Order ascending puts A3 before A12, Day goes by the day and Due by its key. After
   every sort each part holds the lines it held, its group row first, its subtotal last, the none row's part as it was, the same <tbody>s in
   the same order and the foot's own row; a none row an app keeps at a part's head, beside its lines, stays there. amb:sort still fires, once
   a tap, with the order the head now says. On the steps table, a sort with the row's filters set keeps every hidden line hidden, already
   when amb:sort fires. A failing
   case is named */
if (look("0.7.57: a table that sorts itself (data-amb-sort=self), the specimen's")) {
  const got = {}, bad = [], need = (name, cond) => { if (!cond) bad.push(name); };
  const kits = [["edge", 390, "light"], ["webkit", 390, "light"], ["edge", 1180, "light"]];
  const wk = await webkit.launch();
  const CAP = "Orders on the book, November 2026";
  const read = (page, cap) => page.evaluate((cap) => {
    const t = [...document.querySelectorAll("table")].find((x) => x.caption && x.caption.textContent === cap);
    const kind = (r) => r.classList.contains("amb-table__group") ? "group" : r.classList.contains("amb-table__subtotal") ? "subtotal" : r.classList.contains("amb-table__none") ? "none" : "line";
    return {
      bodies: [...t.tBodies].map((tb) => ({ same: tb === (self.__bodies || [])[[...t.tBodies].indexOf(tb)], rows: [...tb.rows].map((r) => ({ kind: kind(r), name: r.cells[0].textContent.trim(), hidden: r.hidden, cells: [...r.cells].map((c) => ({ text: c.textContent.trim(), key: c.getAttribute("data-amb-key"), day: c.querySelector("time[datetime]") ? c.querySelector("time[datetime]").getAttribute("datetime") : null, span: c.colSpan })) })) })),
      foot: t.tFoot && t.tFoot.rows.length === 1 ? { same: t.tFoot.rows[0] === self.__foot, text: t.tFoot.rows[0].textContent } : null,
      sort: [...t.tHead.rows[0].cells].map((th) => th.getAttribute("aria-sort")),
      events: (self.__sorts || []).slice(),
    };
  }, cap);
  const mark = (page, cap) => page.evaluate((cap) => { const t = [...document.querySelectorAll("table")].find((x) => x.caption && x.caption.textContent === cap); self.__bodies = [...t.tBodies]; self.__foot = t.tFoot ? t.tFoot.rows[0] : null; self.__sorts = []; self.__hidAtSort = null; t.addEventListener("amb:sort", (e) => { self.__sorts.push(e.detail.key + " " + e.detail.order); self.__hidAtSort = [...t.querySelectorAll("tbody > tr[hidden]")].map((r) => "line " + r.cells[0].textContent.trim()).sort().join(", "); }); }, cap);
  /* the keys, worked out here: a figure from its words (RM, commas, the true minus or a hyphen), a code as its letters then its digits */
  const figure = (s) => { const m = /([−-])?\D*?([\d,]+(?:\.\d+)?)/.exec(s); return m ? (m[1] ? -1 : 1) * Number(m[2].replace(/,/g, "")) : null; };
  const code = (a, b) => { const [, pa, na] = /^([A-Z]+)(\d+)$/.exec(a), [, pb, nb] = /^([A-Z]+)(\d+)$/.exec(b); return pa < pb ? -1 : pa > pb ? 1 : Number(na) - Number(nb); };
  const COLS = { order: [0, (a, b) => code(a.text, b.text)], day: [1, (a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0)], due: [2, (a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)], value: [3, (a, b) => figure(a.text) - figure(b.text)] };
  const cellAt = (r, col) => { let c = 0; for (const x of r.cells) { if (c === col) return x; c += x.span; if (c > col) return null; } return null; };
  for (const [kit, w, scheme] of kits) {
    const K = `${w} ${kit} ${scheme}`, touch = w < 500, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true, colorScheme: scheme }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(w, 844, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme }, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    const press = async (sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await (touch ? l.tap() : l.click()); await page.waitForTimeout(200); };
    /* an app's none row kept at the head of the Oil part, beside its lines (hidden while they show), as an app may draw one */
    await page.evaluate((cap) => { const t = [...document.querySelectorAll("table")].find((x) => x.caption && x.caption.textContent === cap), g = t.tBodies[0].rows[0], n = document.createElement("tr"); n.className = "amb-table__none"; n.hidden = true; n.innerHTML = '<td colspan="4">No oil order this month.</td>'; g.after(n); }, CAP);
    await mark(page, CAP);
    const start = await read(page, CAP), held = start.bodies.map((b) => b.rows.filter((r) => r.kind === "line").map((r) => r.name).sort().join(" "));
    const shape = (b) => b.rows.map((r) => (r.kind === "line" ? "line" : r.kind + " " + r.name)).join(" | ");
    const check = (s, which, key, order) => {
      const [col, cmp] = COLS[key], dir = order === "descending" ? -1 : 1;
      s.bodies.forEach((b, i) => {
        const lines = b.rows.filter((r) => r.kind === "line"), names = lines.map((r) => r.name), want = lines.slice().sort((x, y) => dir * cmp(cellAt(x, col), cellAt(y, col))).map((r) => r.name);
        need(`${K} ${which}: part ${i + 1} in the order of ${key}, ${order} (${names.join(" ")}; worked out ${want.join(" ")})`, names.join(" ") === want.join(" "));
        need(`${K} ${which}: part ${i + 1} holds the lines it held`, names.slice().sort().join(" ") === held[i]);
        need(`${K} ${which}: part ${i + 1}'s group row, none row and subtotal stand where they stood (${shape(b)})`, shape(b) === shape(start.bodies[i]));
        need(`${K} ${which}: part ${i + 1} is the same <tbody>, in its place`, b.same);
      });
      need(`${K} ${which}: the foot's own row, alone and as it was`, !!s.foot && s.foot.same && s.foot.text === start.foot.text);
      need(`${K} ${which}: amb:sort fired once, ${key} ${order} (${s.events.join(", ")})`, s.events.length && s.events[s.events.length - 1] === key + " " + order);
    };
    const tapHead = async (key) => { const n = (await read(page, CAP)).events.length; await press(`table[data-amb-sort="self"] .amb-sort[data-amb-sort="${key}"]`); const s = await read(page, CAP); need(`${K} a tap on ${key} fires amb:sort once`, s.events.length === n + 1); return s; };
    const v1 = await tapHead("value");
    check(v1, "Value ascending", "value", "ascending");
    const oil = v1.bodies[0].rows.filter((r) => r.kind === "line").map((r) => r.cells[3].text), gas = v1.bodies[1].rows.filter((r) => r.kind === "line").map((r) => r.cells[3].text);
    need(`${K} Value ascending: RM 99,999.00 before RM 999,999.00 (${oil.join(", ")})`, oil.indexOf("RM 99,999.00") >= 0 && oil.indexOf("RM 99,999.00") < oil.indexOf("RM 999,999.00"));
    need(`${K} Value ascending: the loss first (${gas.join(", ")})`, /^[−-]/.test(gas[0]));
    const v2 = await tapHead("value");
    check(v2, "Value descending", "value", "descending");
    need(`${K} Value descending: the loss last`, /^[−-]/.test(v2.bodies[1].rows.filter((r) => r.kind === "line").pop().cells[3].text));
    const o1 = await tapHead("order");
    check(o1, "Order ascending", "order", "ascending");
    const codes = o1.bodies[0].rows.filter((r) => r.kind === "line").map((r) => r.name);
    need(`${K} Order ascending: A3 before A12 (${codes.join(" ")})`, codes.indexOf("A3") >= 0 && codes.indexOf("A3") < codes.indexOf("A12"));
    check(await tapHead("day"), "Day ascending", "day", "ascending");
    check(await tapHead("due"), "Due ascending", "due", "ascending");
    check(await tapHead("due"), "Due descending", "due", "descending");
    /* the steps table under the row that narrows it: a sort keeps the hidden lines hidden */
    await press('.amb-filter-row[data-amb-narrows] .amb-filter:nth-of-type(1) .amb-filter__btn');
    await press('.amb-filter-row[data-amb-narrows] .amb-filter__opt[data-amb-tag="lane-vendors"]');
    await mark(page, "Steps by phase");
    const before = await read(page, "Steps by phase"), hid = (s) => s.bodies.flatMap((b) => b.rows.filter((r) => r.hidden).map((r) => r.kind + " " + r.name)).sort().join(", ");
    await press('#narrow-steps .amb-sort[data-amb-sort="changed"]');
    const after = await read(page, "Steps by phase");
    need(`${K} the steps sorted by Changed with Lane Vendors set: the same lines hidden (${hid(before)}; after, ${hid(after)})`, hid(before) === hid(after) && /line/.test(hid(before)));
    const hidThen = await page.evaluate(() => self.__hidAtSort);
    need(`${K} the steps sorted by Changed: the same lines hidden when amb:sort fires (${hidThen})`, hidThen === hid(before));
    after.bodies.forEach((b, i) => {
      const lines = b.rows.filter((r) => r.kind === "line"), names = lines.map((r) => r.name), want = lines.slice().sort((x, y) => COLS.day[1](cellAt(x, 3), cellAt(y, 3))).map((r) => r.name);
      need(`${K} the steps sorted by Changed: part ${i + 1} by its day, hidden lines too (${names.join(", ")})`, names.join() === want.join());
      need(`${K} the steps sorted by Changed: part ${i + 1}'s rows other than lines where they stood`, shape(b) === shape(before.bodies[i]));
    });
    need(K + " no page error", !errs.length);
    got[K] = { value: v1.bodies.map((b) => b.rows.map((r) => r.name).join(" ")), order: o1.bodies.map((b) => b.rows.map((r) => r.name).join(" ")), hidden: hid(after) };
    await context.close();
  }
  /* keys an app writes (the 0.7.57 review), at 1180 by mouse in Edge and WebKit, on a table put into the page: a due day keyed as a
     number of days (-3, -2, 0, 1, 9, 30, which as words would read -2 before -3 and 30 before 9), figures with a k or an m (MYR 3.2k,
     MYR 950k, MYR 1.4m), a code or a figure written as a dash for nothing, which goes last whichever way, and a control in a line that
     keeps its focus while the lines move round it */
  /* the dash line is recorded as the word, since no file here holds an em dash (check.mjs) */
  const DASH = "dash";
  for (const kit of ["edge", "webkit"]) {
    const K = "1180 " + kit, errs = [];
    let context, page;
    if (kit === "webkit") { context = await wk.newContext({ viewport: { width: 1180, height: 900 } }); page = await context.newPage(); await page.goto(URL + "index.html", { waitUntil: "load" }); await page.waitForTimeout(500); }
    else ({ context, page } = await open(1180, 900, 1, {}, URL + "index.html"));
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.evaluate(() => {
      const MARK = '<svg class="amb-icon amb-sort__mark" aria-hidden="true"><use href="#amb-chevron"/></svg>', head = (w, k, o = "") => `<th scope="col"${o}><button type="button" class="amb-sort" data-amb-sort="${k}">${w}${MARK}</button></th>`;
      const LINES = [["P1", -3, "3 days late", "MYR 1.4m"], ["P2", 30, "In 30 days", "MYR 950k"], [String.fromCharCode(0x2014), 0, "Today", "MYR 2,000,000.00"], ["P3", -2, "2 days late", "MYR 12,500.00"], ["P4", 9, "In 9 days", "MYR 3.2k"], ["P5", 1, "Tomorrow", String.fromCharCode(0x2014)]];
      const box = document.createElement("div");
      box.innerHTML = `<table class="amb-table" data-amb-sort="self" id="p-sort"><caption>Keys an app writes</caption><thead><tr>${head("Code", "code", ' aria-sort="ascending"')}${head("Due", "due")}${head("Value", "value", ' class="is-num"')}<th scope="col">Open</th></tr></thead><tbody>${LINES.map(([c, d, w, v]) => `<tr><th scope="row">${c}</th><td data-amb-key="${d}">${w}</td><td class="is-num">${v}</td><td><button type="button" class="amb-ref">Open ${c}</button></td></tr>`).join("")}</tbody></table>`;
      document.getElementById("narrow-asks").closest(".spec-stage").after(box);
    });
    const order = () => page.evaluate(() => [...document.querySelectorAll("#p-sort tbody tr")].map((r) => r.cells[0].textContent.replace(/\u2014/g, "dash")).join(" "));
    const tapKey = async (k) => { await page.locator(`#p-sort .amb-sort[data-amb-sort="${k}"]`).click(); await page.waitForTimeout(150); return order(); };
    const keys = {};
    keys.due = await tapKey("due");
    need(`${K} a due day keyed as a number of days goes by the number (${keys.due})`, keys.due === `P1 P3 ${DASH} P5 P4 P2`);
    keys.value = await tapKey("value");
    need(`${K} figures with a k or an m go by what they stand for, a dash last (${keys.value})`, keys.value === `P4 P3 P2 P1 ${DASH} P5`);
    keys.valueDown = await tapKey("value");
    need(`${K} turned, a dash still last (${keys.valueDown})`, keys.valueDown === `${DASH} P1 P2 P3 P4 P5`);
    keys.code = await tapKey("code");
    keys.codeDown = await tapKey("code");
    need(`${K} a code written as a dash goes last, ascending and descending (${keys.code}; ${keys.codeDown})`, keys.code === `P1 P2 P3 P4 P5 ${DASH}` && keys.codeDown === `P5 P4 P3 P2 P1 ${DASH}`);
    keys.focus = await page.evaluate(async () => {
      const ref = [...document.querySelectorAll("#p-sort .amb-ref")].find((b) => b.textContent === "Open P3");
      ref.focus();
      document.querySelector('#p-sort .amb-sort[data-amb-sort="due"]').click();
      await new Promise((f) => setTimeout(f, 150));
      return (document.activeElement === ref ? "kept" : "lost to " + document.activeElement.tagName.toLowerCase()) + ", " + [...document.querySelectorAll("#p-sort tbody tr")].map((r) => r.cells[0].textContent.replace(/\u2014/g, "dash")).join(" ");
    });
    need(`${K} a control in a line keeps its focus as the lines move (${keys.focus})`, keys.focus === `kept, P1 P3 ${DASH} P5 P4 P2`);
    need(K + " no page error", !errs.length);
    got[K + ", keys an app writes"] = keys;
    await context.close();
  }
  await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  a table that sorts itself: at 390 in Edge and WebKit by touch and 1180 in Edge by mouse, Value puts RM 99,999.00 before RM 999,999.00 and the loss first (and turns), Order puts A3 before A12, Day goes by its datetime and Due by its key, each part keeps its lines, its group row, its none rows and its subtotal where they stood, the foot stays, amb:sort fires once a tap, and a sort under the row's filters keeps the hidden lines hidden; at 1180 in Edge and WebKit a key written as a number goes by the number, a k or an m by what it stands for, a dash last, and a control in a line keeps its focus${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "a table that sorts itself", ...got, pass: ok });
}

/* 0.7.52: every page on its mood, and the mood that follows the hour (rule 14, CONTRACT section 4).
   (a) The wash: the report, the plan, the dashboard, the stay and the paper, at 390 and 1180, light and dark, in Edge. The
   screen's computed ground is the base with three radials over it, in the computed --amb-wash-1, -2 and -3; with what the
   screen holds hidden (the hero's flood kept), its pixels just under the hero and across the screen's middle are not the
   flat base (some pixel of each row 4 or more from it, the dark moods' washes being near their base); and a column of
   pixels across the flood's end (from 80 per cent of the hero's height to 30px past its foot, the mask ending at 96), at
   10, 50 and 90 per cent of its width, steps no more than SEAM
   from one pixel to the next: the flood fades into the wash with no seam where it ends.
   The hour, on the plan (Lagoon) served as hour-on.html with data-amb-hour beside its mood and src/hour.js in its head
   (a route here, so no specimen page turns with the clock the shots are taken at), the clock held (page.clock) in Kuala
   Lumpur's time:
   (b) at 10:00, 16:00, 16:30, 19:30 and 05:30, light and dark, data-amb-now and data-amb-turn are lagoon and none, lagoon
   flare and 0, lagoon flare and 30, flare dusk and 30, dusk lagoon and 30; at rest and at minute 0 the shell's --amb-base,
   mesh and ink are the written mood's (docs/contrast.json, within 1); at minute 30 each lies between the two moods' (each
   channel of an sRGB token within them, and every token more than 2 from both ends where they differ);
   (f) at minute 30 of each turn, light and dark, twelve tokens (the grounds, the mesh, the wash and the inks) within 2 a
   channel of the build's own mix (scripts/build-tokens.mjs between(): the mesh in OKLab, the rest in sRGB, a token the
   build turns at the middle whole from minute 30), recomputed here with scripts/colour.mjs;
   (c) under reduced motion, 16:20 is lagoon and 16:40 flare, with no data-amb-turn, each in its mood's colours;
   (d) in print at 16:30 the attributes are set but the shell's colours are the written mood's (as with data-amb-hour taken
   off), and no wash is drawn; (e) at 16:30 a shell with no data-amb-hour, and a slate shell with it, set no attribute and
   keep their written colours, also with lagoon flare 30 forced onto <html>;
   (g) the restyle one step costs on the longest specimen page (the catalogue, its shell given data-amb-hour): data-amb-turn
   30 to 31 and back, timed to a forced style and layout and to the frame that draws it, the median printed. No page
   error. Each red by a mutation of a served copy (scripts kept out of the tree): the wash's radials, the flood's mask,
   the hour block in tokens.css, hour.js's turn, its reduced-motion rule, the block's screen query, and slate's exclusion */
if (look("0.7.52: every page on its mood, and the mood that follows the hour (rule")) {
  const C = await import(pathToFileURL(resolve(ROOT, "scripts", "colour.mjs")).href);
  const SOLVED = JSON.parse(readFileSync(resolve(ROOT, "docs", "contrast.json"), "utf8"));
  const tok = (mood, mode, k) => C.parse(SOLVED.moods[mood][mode].tokens[k]);
  const KEYS = ["base", "surface", "well", "mesh-1", "mesh-2", "mesh-3", "wash-1", "wash-2", "wash-3", "ink", "ink-2", "ink-3"], MESH = new Set(["mesh-1", "mesh-2", "mesh-3", "accent"]);
  const lerp = (a, b, p) => a.map((x, i) => x + (b[i] - x) * p);
  const labOf = (c) => { const o = C.oklch(c); return [o.l, o.c * Math.cos(o.h), o.c * Math.sin(o.h)]; };
  const labMix = (a, b, p) => { const [l, x, y] = lerp(labOf(a), labOf(b), p); return C.srgb({ l, c: Math.hypot(x, y), h: Math.atan2(y, x) }); };
  const legs = (n) => [Number(Math.min((n * 200) / 60, 100).toFixed(4)), Number(Math.max((n * 200) / 60 - 100, 0).toFixed(4))];
  const fromLab = ([l, x, y]) => C.srgb({ l, c: Math.hypot(x, y), h: Math.atan2(y, x) });
  const labVia = (a, via, b, n) => { const [p, q] = legs(n).map((x) => x / 100); return fromLab(lerp(lerp(labOf(a), labOf(via), p), labOf(b), q)); };
  const mixAt = (from, to, mode, k, n) => { const via = SOLVED.hour?.[from + " " + to]?.[mode]?.via?.[k]; if (via) return labVia(tok(from, mode, k), C.parse(via), tok(to, mode, k), n); const half = (SOLVED.hour?.[from + " " + to]?.[mode]?.half || []).includes(k), p = half ? (n < 30 ? 0 : 1) : Number(((n * 100) / 60).toFixed(4)) / 100;
    /* as build-tokens.mjs OKLAB: the mesh's stops in OKLab in both modes, the accent in OKLab in dark and in sRGB in light */
    return (MESH.has(k) && !(k === "accent" && mode === "light") ? labMix : lerp)(tok(from, mode, k), tok(to, mode, k), p); };
  const far = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
  const SEAM = 8;
  /* page-side: tokens as the shell computes them, each turned into 0 to 255 by a canvas (a mix computes to color() or oklab()) */
  const READ = (keys) => {
    const el = document.querySelector("[data-amb-hour]") || document.querySelector(".amb-shell"), p = document.createElement("i"), cv = document.createElement("canvas");
    cv.width = cv.height = 1; const x = cv.getContext("2d", { willReadFrequently: true }), out = {};
    el.append(p);
    for (const k of keys) { p.style.color = "var(--amb-" + k + ")"; const c = getComputedStyle(p).color; x.clearRect(0, 0, 1, 1); x.fillStyle = "#000"; x.fillStyle = c; x.fillRect(0, 0, 1, 1); out[k] = [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); }
    p.remove();
    const sc = document.querySelector(".amb-screen");
    return { now: document.documentElement.getAttribute("data-amb-now"), turn: document.documentElement.getAttribute("data-amb-turn"), tokens: out, wash: sc ? getComputedStyle(sc).backgroundImage : null };
  };
  const got = { wash: {}, hour: {}, mix: {}, still: {}, print: {}, alone: {}, cost: {}, app: {}, panes: {}, accent: {} }, bad = { wash: [], hour: [], mix: [], still: [], print: [], alone: [], cost: [], app: [], panes: [], accent: [] };
  const needOf = (which) => (name, cond) => { if (!cond) bad[which].push(name); };

  /* (a) the wash */
  {
    const need = needOf("wash");
    for (const name of ["report", "plan", "dashboard", "stay", "paper"]) for (const width of [390, 1180]) for (const scheme of ["light", "dark"]) {
      const K = `${name} ${width} ${scheme}`, context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: scheme }), page = await context.newPage(), errs = [];
      page.on("pageerror", (e) => errs.push(String(e)));
      await page.goto(URL + name + ".html", { waitUntil: "load" });
      await page.waitForTimeout(300);
      const g = got.wash[K] = await page.evaluate(() => {
        const sc = document.querySelector(".amb-screen"), cs = getComputedStyle(sc), hero = sc.querySelector(":scope > .amb-hero.amb-mesh:not(.amb-hero--cover)"), p = document.createElement("i");
        const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
        sc.append(p); const col = (k) => { p.style.color = "var(--amb-" + k + ")"; return getComputedStyle(p).color; };
        const base = col("base"), washes = ["wash-1", "wash-2", "wash-3"].map(col); p.remove();
        for (const e of sc.children) if (e !== hero) e.style.visibility = "hidden";
        if (hero) for (const e of hero.children) e.style.visibility = "hidden";
        for (const e of document.querySelectorAll(".amb-shell > :not(.amb-screen)")) e.style.visibility = "hidden";
        const after = hero && getComputedStyle(hero, "::after");
        return { image: cs.backgroundImage, ground: cs.backgroundColor, base, washes, screen: R(sc), hero: hero && R(hero), flood: after && { content: after.content, mask: after.maskImage || after.webkitMaskImage || "none", stops: (after.backgroundImage.match(/radial-gradient/g) || []).length } };
      });
      await page.waitForTimeout(100);
      const png = floodPng(await page.screenshot({ type: "png" })), base = (/\d+, \d+, \d+/.exec(g.base) || ["0, 0, 0"])[0].split(", ").map(Number);
      const S = g.screen, xs = Array.from({ length: 12 }, (_, i) => S.l + ((i + 0.5) / 12) * (S.r - S.l));
      const row = (y) => Math.max(...xs.map((x) => far(png.at(x, y), base)));
      g.under = row(Math.min((g.hero ? g.hero.b : S.t + 28) + 12, S.b - 2));
      g.middle = row((S.t + S.b) / 2);
      need(K + ": the screen's ground is the base (" + g.ground + " against " + g.base + ")", g.ground === g.base);
      need(K + ": three radials in the computed wash over it", (g.image.match(/radial-gradient/g) || []).length === 3 && g.washes.every((w) => g.image.includes(w)));
      need(K + ": drawn under the hero, not the flat base (" + g.under + " from it at most)", g.under >= 4);
      need(K + ": drawn mid-screen, not the flat base (" + g.middle + " from it at most)", g.middle >= 4);
      if (name !== "paper") {
        need(K + ": the hero's flood is its own layer, three stops masked away down it", !!g.flood && g.flood.content !== "none" && g.flood.stops === 3 && /gradient/.test(g.flood.mask));
        if (g.hero) {
          const H = g.hero, steps = [0.1, 0.5, 0.9].map((f) => { const x = H.l + f * (H.r - H.l); let worst = 0; for (let y = Math.round(H.t + 0.8 * (H.b - H.t)); y < Math.min(H.b + 30, S.b - 1); y++) worst = Math.max(worst, far(png.at(x, y), png.at(x, y + 1))); return worst; });
          g.seam = steps;
          need(K + ": no seam where the flood ends (the largest step a pixel across the flood's end, at 10, 50 and 90 per cent: " + steps.join(", ") + ")", steps.every((s) => s <= SEAM));
        }
      }
      need(K + ": no page error", !errs.length);
      await context.close();
    }
  }

  /* the hour's page: the plan (Lagoon), served with data-amb-hour beside its mood (or not, or slate) and hour.js in its head */
  const SHELL = '<div class="amb-shell" data-mood="lagoon">', VARIANT = { on: '<div class="amb-shell" data-mood="lagoon" data-amb-hour>', none: SHELL, slate: '<div class="amb-shell" data-mood="slate" data-amb-hour>' };
  const hourAt = async (hhmm, { variant = "on", scheme = "light", motion = "no-preference", media = "screen", width = 1180 } = {}) => {
    const context = await browser.newContext({ viewport: { width, height: 820 }, colorScheme: scheme, reducedMotion: motion, timezoneId: "Asia/Kuala_Lumpur" }), errs = [];
    let served = false;
    await context.route(URL + "hour-*.html", async (route) => {
      const res = await route.fetch({ url: URL + "plan.html" }), text = await res.text(), body = text.replace(SHELL, VARIANT[route.request().url().replace(/^.*hour-|\.html$/g, "")]).replace("</head>", '<script src="../src/hour.js"></script>\n</head>');
      served = body.includes("../src/hour.js") && (variant === "none" || body.includes("data-amb-hour>")); await route.fulfill({ response: res, body });
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.clock.setFixedTime(new Date(`2026-12-04T${hhmm}:00+08:00`));
    await page.goto(URL + "hour-" + variant + ".html", { waitUntil: "load" });
    await page.waitForTimeout(300);
    if (media !== "screen") { await page.emulateMedia({ media }); await page.waitForTimeout(100); }
    return { context, page, errs, served: () => served };
  };
  const TIMES = [["10:00", "lagoon", null, "lagoon", "lagoon", 60], ["16:00", "lagoon flare", "0", "lagoon", "flare", 0], ["16:30", "lagoon flare", "30", "lagoon", "flare", 30], ["19:30", "flare dusk", "30", "flare", "dusk", 30], ["05:30", "dusk lagoon", "30", "dusk", "lagoon", 30]];
  /* (b) and (f): the hour at five times, light and dark */
  {
    const need = needOf("hour"), needMix = needOf("mix");
    for (const [hhmm, now, turn, from, to, n] of TIMES) for (const mode of ["light", "dark"]) {
      const K = `${hhmm} ${mode}`, { context, page, errs, served } = await hourAt(hhmm, { scheme: mode });
      const r = got.hour[K] = await page.evaluate(READ, KEYS);
      need(K + ": served with data-amb-hour and hour.js", served());
      need(K + `: data-amb-now "${r.now}" (want "${now}"), data-amb-turn ${r.turn} (want ${turn})`, r.now === now && r.turn === turn);
      for (const k of ["base", "mesh-1", "mesh-2", "mesh-3", "ink"]) {
        const v = r.tokens[k], a = tok(from, mode, k), b = tok(to, mode, k), at = n === 60 ? b : n === 0 ? a : null;
        if (at) need(K + `: --amb-${k} ${v} is ${n === 60 ? "the written mood's" : from + "'s at minute 0"} ${at}`, far(v, at) <= 1);
        else need(K + `: --amb-${k} ${v} lies between ${from}'s ${a} and ${to}'s ${b}`, (MESH.has(k) || v.every((x, i) => x >= Math.min(a[i], b[i]) - 1 && x <= Math.max(a[i], b[i]) + 1)) && (far(a, b) <= 4 || (far(v, a) > 2 && far(v, b) > 2)));
      }
      if (n === 30) for (const k of KEYS) {
        const want = mixAt(from, to, mode, k, 30).map(Math.round), mid = SOLVED.hour?.[from + " " + to]?.[mode]?.middle?.[k];
        needMix(K + `: --amb-${k} ${r.tokens[k]} against the build's ${want}`, far(r.tokens[k], want) <= 2);
        if (mid) needMix(K + `: the recomputed ${k} ${want} is the build's own middle ${mid}`, far(want, C.parse(mid)) <= 1);
      }
      need(K + ": no page error", !errs.length);
      await context.close();
    }
  }
  /* (c) reduced motion: the mood turns at the blend's middle, with no minute */
  {
    const need = needOf("still");
    for (const [hhmm, mood] of [["16:20", "lagoon"], ["16:40", "flare"]]) {
      const { context, page, errs } = await hourAt(hhmm, { motion: "reduce" }), r = got.still[hhmm] = await page.evaluate(READ, ["base", "mesh-1", "ink"]);
      need(hhmm + `: data-amb-now "${r.now}" (want "${mood}") and no data-amb-turn (${r.turn})`, r.now === mood && r.turn === null);
      for (const k of ["base", "mesh-1", "ink"]) need(hhmm + `: --amb-${k} ${r.tokens[k]} is ${mood}'s ${tok(mood, "light", k)}`, far(r.tokens[k], tok(mood, "light", k)) <= 1);
      need(hhmm + ": no page error", !errs.length);
      await context.close();
    }
  }
  /* (d) print at 16:30: the attributes set, the colours the written mood's, no wash */
  {
    const need = needOf("print"), keys = ["base", "surface", "mesh-1", "wash-1", "ink", "ink-2"];
    const { context, page, errs } = await hourAt("16:30", { media: "print" });
    const turned = got.print.turned = await page.evaluate(READ, keys);
    await page.evaluate(() => document.querySelector("[data-amb-hour]").removeAttribute("data-amb-hour"));
    const written = got.print.written = await page.evaluate(READ, keys);
    need(`the attributes are set (${turned.now}, ${turned.turn})`, turned.now === "lagoon flare" && turned.turn === "30");
    for (const k of keys) need(`--amb-${k} in print ${turned.tokens[k]} is the written mood's ${written.tokens[k]}`, far(turned.tokens[k], written.tokens[k]) === 0);
    need("no wash in print (" + turned.wash + ")", turned.wash === "none");
    need("no page error", !errs.length);
    await context.close();
  }
  /* (e) a shell with no data-amb-hour, and a slate shell with it, at 16:30: no attribute, the written colours, also with the turn forced */
  {
    const need = needOf("alone"), keys = ["base", "mesh-1", "wash-1", "ink", "accent"];
    for (const [variant, mood] of [["none", "lagoon"], ["slate", "slate"]]) for (const mode of ["light", "dark"]) {
      const K = `${variant} ${mode}`, { context, page, errs, served } = await hourAt("16:30", { variant, scheme: mode });
      const r = await page.evaluate(READ, keys);
      await page.evaluate(() => { document.documentElement.setAttribute("data-amb-now", "lagoon flare"); document.documentElement.setAttribute("data-amb-turn", "30"); });
      const forced = await page.evaluate(READ, keys);
      got.alone[K] = { r, forced };
      need(K + ": served with hour.js", served());
      need(K + `: no attribute set (${r.now}, ${r.turn})`, r.now === null && r.turn === null);
      for (const k of keys) for (const [how, x] of [["", r], [" with lagoon flare 30 forced", forced]]) need(K + `: --amb-${k}${how} ${x.tokens[k]} is ${mood}'s ${tok(mood, mode, k)}`, far(x.tokens[k], tok(mood, mode, k)) <= 1);
      need(K + ": no page error", !errs.length);
      await context.close();
    }
  }
  /* (g) one step's restyle on the longest specimen page */
  {
    const need = needOf("cost");
    for (const width of [390, 1180]) {
      const context = await browser.newContext({ viewport: { width, height: 844 } }), page = await context.newPage(), errs = [];
      page.on("pageerror", (e) => errs.push(String(e)));
      await page.goto(URL, { waitUntil: "load" });
      await page.waitForTimeout(500);
      const g = got.cost[width] = await page.evaluate(async () => {
        const sh = document.querySelector(".amb-shell"), root = document.documentElement, frame = () => new Promise((f) => requestAnimationFrame(() => f()));
        const base = () => getComputedStyle(sh).getPropertyValue("--amb-base").trim(), med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
        sh.setAttribute("data-amb-hour", ""); root.setAttribute("data-amb-now", "lagoon flare"); root.setAttribute("data-amb-turn", "30"); await frame(); await frame();
        const at30 = base(), forced = [], drawn = [];
        root.setAttribute("data-amb-turn", "31"); const at31 = base(); root.setAttribute("data-amb-turn", "30"); await frame(); await frame();
        for (let i = 0; i < 11; i++) { const t0 = performance.now(); root.setAttribute("data-amb-turn", i % 2 ? "30" : "31"); void document.body.offsetHeight; base(); forced.push(performance.now() - t0); await frame(); }
        for (let i = 0; i < 11; i++) drawn.push(await new Promise((f) => requestAnimationFrame(() => { const t0 = performance.now(); root.setAttribute("data-amb-turn", i % 2 ? "30" : "31"); setTimeout(() => f(performance.now() - t0), 0); })));
        return { elements: document.querySelectorAll("*").length, at30, at31, forced: Math.round(med(forced) * 10) / 10, drawn: Math.round(med(drawn) * 10) / 10, worst: Math.round(Math.max(...forced) * 10) / 10 };
      });
      console.log(`  note  the hour's restyle at ${width}px on the catalogue (${g.elements} elements): data-amb-turn 30 to 31, a forced style and layout ${g.forced} ms (median of 11, worst ${g.worst} ms), to the frame drawn ${g.drawn} ms`);
      need(width + ": the step changes the base (" + g.at30 + " to " + g.at31 + ")", g.at30 !== g.at31 && !!g.at30);
      need(width + ": timed", Number.isFinite(g.forced) && Number.isFinite(g.drawn));
      need(width + ": no page error", !errs.length);
      await context.close();
    }
  }
  /* (h) to (k), the review's finding 4: an app's screen on its wash, read in the two wash frames of specimen/wash.html (spec-frame--wash:
     a working shell with split panes, a long ledger and a foot; a phone whose record ends the screen over its dock), at 390
     (each frame under 960px) and 1180 (the working shell 960px or more), light and
     dark, in Edge. (h) The bar: the working shell's compact hero's ::after (its flood) is none from 960px, in the screen and
     with the hero and panes moved into a place, and "" under 960px. (i) The foot: no ground of its own (no image, a clear
     colour); its ::before is the capsule's glass (the computed --amb-glass-capsule, a blur where backdrop-filter is
     supported), masked in from its top; where the record ends the screen over the dock (the phone, and the working shell
     under 960px) the ::before runs on under the dock (its bottom 40px or more below the foot), beside the rail (1180) it
     stops at the foot, and in a pane its mask is two gradients, in from its top over 48px and from its start over 16px,
     intersected; its ::after lays no ground; in forced colours the foot is Canvas and its ::before is none. (j) The
     panes from 960px (the frame 960px or more, the window 640px or more tall): the split's ::before is drawn ("") where
     backdrop-filter is supported (else none), absolute, z-index 1, top 0, 24px tall, with no ground (rgba(0, 0, 0, 0)) and
     no image, a blur of 32px alone (no saturate), masked from the ink down to clear; no pane stack is masked; with the
     record pane scrolled past the ledger's head, the head stands at the pane's top within 1px, z-index 1, on the surface,
     with no row above it. Fable's design review of 04 Dec 2026 set these, and a tile's glass as --amb-glass-tile. (k) The report as a window shows it, not page-tall, at its top and scrolled
     (docs/shots/<width>-doc-report-view*.jpg), each shot taken */
  {
    const need = needOf("app"), needPanes = needOf("panes");
    for (const width of [390, 1180]) for (const scheme of ["light", "dark"]) for (const forced of ["none", "active"]) {
      if (forced === "active" && scheme === "dark") continue;
      const K = `${width} ${scheme}${forced === "active" ? " forced" : ""}`, context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme }), page = await context.newPage(), errs = [];
      page.on("pageerror", (e) => errs.push(String(e)));
      await page.emulateMedia({ forcedColors: forced });
      await page.goto(URL + "wash.html", { waitUntil: "load" });
      await page.waitForTimeout(400);
      const g = got.app[K] = await page.evaluate(async () => {
        const cs = (e, x) => getComputedStyle(e, x), out = {}, wait = () => new Promise((f) => setTimeout(f, 150));
        for (const f of document.querySelectorAll(".spec-frame--wash")) {
          const sh = f.querySelector(".amb-shell"), sc = sh.querySelector(".amb-screen"), foot = sc.querySelector(".amb-foot"), hero = sc.querySelector(":scope > .amb-hero"), probe = document.createElement("i");
          if (!foot) continue;   /* a split with nothing open has no record and no foot (0.7.79) */
          probe.style.backgroundColor = "Canvas"; probe.style.color = "var(--amb-glass-capsule)"; foot.append(probe); const canvas = cs(probe).backgroundColor, glass = cs(probe).color; probe.remove();
          const b = cs(foot, "::before"), a = cs(foot, "::after"), inPane = !!foot.closest(".amb-split--panes");
          const o = out[f.classList.contains("spec-frame--wide") ? "work" : "phone"] = { width: Math.round(sh.getBoundingClientRect().width), flood: cs(hero, "::after").content, canvas, glass, blurs: CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)"),
            foot: { image: cs(foot).backgroundImage, ground: cs(foot).backgroundColor, before: { content: b.content, ground: b.backgroundColor, blur: b.backdropFilter || b.webkitBackdropFilter || "none", mask: b.maskImage || b.webkitMaskImage || "none", composite: b.maskComposite || b.webkitMaskComposite || "", inPane, below: Math.round(parseFloat(b.bottom)) }, after: { content: a.content, ground: a.backgroundColor } } };
          const sp = sc.querySelector(":scope > .amb-split--panes");
          if (sp) {
            const sb = cs(sp, "::before"), surf = document.createElement("i"); surf.style.backgroundColor = "var(--amb-surface)"; sp.append(surf);
            o.split = { content: sb.content, position: sb.position, z: sb.zIndex, top: sb.top, height: sb.height, image: sb.backgroundImage, ground: sb.backgroundColor, blur: sb.backdropFilter || sb.webkitBackdropFilter || "none", mask: sb.maskImage || sb.webkitMaskImage || "none" };
            /* the record pane scrolled past the ledger's head: the head flush at the pane's top, on the surface, no row above it */
            const rec = sp.querySelectorAll(":scope > .amb-stack")[1], tb = rec.querySelector("table.amb-table--long"), th = tb.querySelector("thead th"), R = (e) => e.getBoundingClientRect(), surface = cs(surf).backgroundColor; surf.remove();
            rec.style.scrollBehavior = "auto"; rec.scrollTop += R(tb).top - R(rec).top + 0.4 * R(tb).height; await wait();
            const S = R(rec), H = R(th), above = [...tb.querySelectorAll("tbody > tr")].map((r) => R(r)).map((r) => Math.min(r.bottom, H.top) - Math.max(r.top, S.top)).filter((v) => v > 0.5);
            o.stacks = [...sp.querySelectorAll(":scope > .amb-stack")].map((st) => ({ mask: cs(st).maskImage || cs(st).webkitMaskImage || "none", headTop: cs(st).getPropertyValue("--amb-head-top").trim() }));
            o.head = { scrolled: rec.scrollTop > 0, sticky: cs(th).position === "sticky", gap: Math.round((H.top - S.top) * 10) / 10, z: cs(th).zIndex, ground: cs(th).backgroundColor, surface, above: above.length };
            /* the bar's flood in a place: the hero and the panes moved into one */
            const place = document.createElement("div"); place.className = "amb-place"; sc.insertBefore(place, hero); place.append(hero, sp); await wait();
            o.placeFlood = cs(hero, "::after").content;
          }
        }
        return out;
      });
      need(K + ": both wash frames found (" + Object.keys(g).join(", ") + ")", !!g.work && !!g.phone && !!g.work.split);
      if (!g.work || !g.phone || !g.work.split) { await context.close(); continue; }
      const wide = g.work.width >= 960, none =(c) => /^rgba\(.*,\s*0\)$/.test(c) || c === "transparent";
      for (const [which, o] of Object.entries(g)) {
        const at = `${K} ${which} (${o.width}px)`, f = o.foot, under = which === "phone" || !wide;
        if (which === "work") need(at + `: the bar's flood ${wide ? "none from 960px" : '"" under 960px'} (${o.flood}, in a place ${o.placeFlood})`, forced === "active" ? o.flood === "none" : wide ? o.flood === "none" && o.placeFlood === "none" : o.flood === '""' && o.placeFlood === '""');
        if (forced === "active") { need(at + `: in forced colours the foot is Canvas (${f.ground} against ${o.canvas}) and its ::before none (${f.before.content})`, f.ground === o.canvas && f.before.content === "none"); continue; }
        need(at + `: the foot lays no ground (${f.image}, ${f.ground})`, f.image === "none" && none(f.ground));
        need(at + `: its ::before is the capsule's glass (${f.before.ground} against ${o.glass}, ${f.before.blur})`, f.before.content === '""' && f.before.ground === o.glass && (!o.blurs || /blur\(/.test(f.before.blur)));
        need(at + `: masked in from its top (${f.before.mask.slice(0, 60)})`, /^linear-gradient\(rgba\(0, 0, 0, 0\)/.test(f.before.mask));
        if (f.before.inPane && wide) need(at + `: in a pane, masked in from its top over 48px and from its start over 16px, the two intersected (${f.before.mask}, ${f.before.composite})`, /^linear-gradient\(rgba\(0, 0, 0, 0\), rgb\([^)]*\) 48px\), linear-gradient\(to right, rgba\(0, 0, 0, 0\), rgb\([^)]*\) 16px\)$/.test(f.before.mask) && /^intersect(, intersect)?$/.test(f.before.composite));
        need(at + `: ${under ? "running on under the dock" : "stopping at the foot beside the rail"} (its bottom ${f.before.below}px)`, under ? f.before.below <= -40 : f.before.below === 0);
        need(at + `: its ::after lays no ground (${f.after.ground})`, none(f.after.ground));
        if (which === "work" && wide) {
          const s = o.split, h = o.head, alpha = (c) => { const m = /rgba\(.*,\s*([\d.]+)\)$/.exec(c); return m ? +m[1] : 1; };
          needPanes(at + `: the split's ::before is ${o.blurs ? "drawn" : "none"}, absolute, z-index 1, at the top, 24px tall (${s.content}, ${s.position}, ${s.z}, ${s.top}, ${s.height})`, s.content === (o.blurs ? '""' : "none") && (!o.blurs || (s.position === "absolute" && s.z === "1" && s.top === "0px" && s.height === "24px")));
          needPanes(at + `: a blur of 32px alone, no ground and no image (${s.blur}, ${s.ground}, ${s.image})`, s.ground === "rgba(0, 0, 0, 0)" && s.image === "none" && (!o.blurs || s.blur === "blur(32px)"));
          needPanes(at + `: masked from the ink down to clear (${s.mask})`, /^linear-gradient\(rgb\([^)]*\), rgba\(0, 0, 0, 0\)\)$/.test(s.mask));
          needPanes(at + `: no mask on a pane stack (${o.stacks.map((x) => x.mask).join("; ")})`, o.stacks.every((x) => x.mask === "none"));
          needPanes(at + `: the ledger's head pinned at the pane's top (${h.gap}px off), z-index ${h.z}, on the surface (${h.ground} against ${h.surface}), no row above it (${h.above})`, h.scrolled && h.sticky && Math.abs(h.gap) <= 1 && h.z === "1" && h.ground === h.surface && h.above === 0);
        }
      }
      if (forced === "none") await page.locator(".spec-frame--wash:has(.amb-foot)").nth(width >= 960 ? 0 : 1).screenshot({ path: resolve(SHOTS, `${width}-wash-${width >= 960 ? "work" : "phone"}${scheme === "dark" ? "-dark" : ""}.jpg`), type: "jpeg", quality: 80 });
      need(K + ": no page error", !errs.length);
      await context.close();
    }
    for (const [width, height] of [[390, 844], [1180, 820]]) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: width === 390 ? 2 : 1 }), page = await context.newPage();
      await page.goto(URL + "report.html", { waitUntil: "load" });
      await page.waitForTimeout(300);
      const views = got.app["view " + width] = [];
      for (const [what, by] of [["view", 0], ["view-scrolled", 1.5]]) {
        views.push(await page.evaluate((by) => { const sc = document.querySelector(".amb-screen"); sc.style.scrollBehavior = "auto"; sc.scrollTop = by * innerHeight; return Math.round(sc.scrollTop); }, by));
        await page.waitForTimeout(250);
        await page.screenshot({ path: resolve(SHOTS, `${width}-doc-report-${what}.jpg`), type: "jpeg", quality: 80 });
      }
      need(`the report at ${width} as a window shows it, at its top and scrolled (${views.join(", ")})`, views[0] === 0 && views[1] > 0);
      await context.close();
    }
  }
  /* (l) 0.7.53, each mood's own accent, following the hour. On the hour page, light and dark: at rest in Lagoon (10:00),
     Flare (17:30) and Dusk (22:00), a slate shell at 10:00, and minutes 0, 29, 30 and 59 of each turn (05:00, 16:00, 19:00),
     the shell's computed --amb-accent, a reference link's colour (amb-ref) and an accent pill's ground are each within 2 a
     channel of the build's value: the mood's accent from docs/contrast.json at rest, and between two moods the build's
     mix at the minute (build-tokens.mjs OKLAB: OKLab in dark, sRGB in light; share(n)). And on every load the focus ring on the mesh (a pill in the
     hero, focused as a keyboard focuses it) is the ink there, not the accent, while one off the mesh is the accent. A slate
     shell's accent never turning is held by (e), whose tokens now include the accent */
  {
    const need = needOf("accent");
    const ACC = () => {
      const cs = getComputedStyle, sh = document.querySelector(".amb-shell"), sc = sh.querySelector(".amb-screen"), hero = sc.querySelector(".amb-hero.amb-mesh"), cv = document.createElement("canvas");
      cv.width = cv.height = 1; const x = cv.getContext("2d", { willReadFrequently: true });
      const rgb = (c) => { x.clearRect(0, 0, 1, 1); x.fillStyle = "#000"; x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const a = document.createElement("a"), pill = document.createElement("button"), mesh = document.createElement("button"), p = document.createElement("i"), ink = document.createElement("i");
      a.className = "amb-ref"; a.href = "#accent"; a.textContent = "A reference"; pill.type = mesh.type = "button"; pill.className = "amb-pill amb-pill--accent"; pill.textContent = "Go";
      mesh.className = "amb-pill"; mesh.textContent = "On the mesh"; sc.append(a, pill); hero.append(mesh, ink); sh.append(p);
      p.style.color = "var(--amb-accent)"; ink.style.color = "var(--amb-ink)";
      const out = { now: document.documentElement.getAttribute("data-amb-now"), turn: document.documentElement.getAttribute("data-amb-turn"), accent: rgb(cs(p).color), link: rgb(cs(a).color), pill: rgb(cs(pill).backgroundColor), ink: rgb(cs(ink).color) };
      mesh.focus({ focusVisible: true }); out.mesh = { visible: mesh.matches(":focus-visible"), ring: rgb(cs(mesh).outlineColor), style: cs(mesh).outlineStyle };
      pill.focus({ focusVisible: true }); out.off = { visible: pill.matches(":focus-visible"), ring: rgb(cs(pill).outlineColor), style: cs(pill).outlineStyle };
      return out;
    };
    const hh = (h, m) => String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
    const CASES = [["10:00", "on", "lagoon"], ["17:30", "on", "flare"], ["22:00", "on", "dusk"], ["10:00", "slate", "slate"],
      ...[[5, "dusk", "lagoon"], [16, "lagoon", "flare"], [19, "flare", "dusk"]].flatMap(([h, from, to]) => [0, 29, 30, 59].map((n) => [hh(h, n), "on", null, from, to, n]))];
    for (const mode of ["light", "dark"]) for (const [at, variant, mood, from, to, n] of CASES) {
      const K = `${at} ${mode}${variant === "slate" ? " slate" : ""}`, { context, page, errs } = await hourAt(at, { variant, scheme: mode });
      const g = got.accent[K] = await page.evaluate(ACC);
      const want = (mood ? tok(mood, mode, "accent") : mixAt(from, to, mode, "accent", n)).map(Math.round);
      g.want = want;
      need(K + `: --amb-accent ${g.accent}, a link ${g.link} and an accent pill ${g.pill} are the build's ${want}${mood ? " (" + mood + " at rest)" : " (" + from + " to " + to + ", minute " + n + ")"}`, far(g.accent, want) <= 2 && far(g.link, want) <= 2 && far(g.pill, want) <= 2);
      if (!mood) need(K + `: the clock read as ${from} ${to}, minute ${n} (${g.now}, ${g.turn})`, g.now === from + " " + to && g.turn === String(n));
      need(K + `: the focus ring on the mesh is the ink there (${g.mesh.ring} against ${g.ink}), not the accent`, g.mesh.visible && g.mesh.style === "solid" && far(g.mesh.ring, g.ink) <= 1 && far(g.mesh.ring, g.accent) > 2);
      need(K + `: the focus ring off the mesh is the accent (${g.off.ring})`, g.off.visible && g.off.style === "solid" && far(g.off.ring, g.accent) <= 1);
      need(K + ": no page error", !errs.length);
      await context.close();
    }
    /* the catalogue's part "The accent", shot whole at 390 and 1180, light and dark (docs/shots/<width>-accent[-dark].jpg) */
    for (const [width, scale] of [[390, 2], [1180, 1]]) for (const scheme of ["light", "dark"]) {
      const context = await browser.newContext({ viewport: { width, height: 1000 }, deviceScaleFactor: scale, colorScheme: scheme }), page = await context.newPage();
      await page.goto(URL, { waitUntil: "load" });
      await page.waitForTimeout(300);
      const stage = page.locator("h3.spec-h3", { hasText: /^The accent$/ }).locator("xpath=following-sibling::div[contains(@class, 'spec-stage')][1]");
      const found = await stage.count();
      need(`the accent's part is in the catalogue at ${width} ${scheme}`, found === 1);
      if (found) {
        await stage.evaluate((e) => { const t = document.getElementById("top"); t.style.scrollBehavior = "auto"; t.scrollTop += e.getBoundingClientRect().top - 64; });
        await page.setViewportSize({ width, height: Math.ceil(await stage.evaluate((e) => e.getBoundingClientRect().height)) + 200 });
        await page.waitForTimeout(200);
        await stage.screenshot({ path: resolve(SHOTS, `${width}-accent${scheme === "dark" ? "-dark" : ""}.jpg`), type: "jpeg", quality: 80 });
      }
      await context.close();
    }
  }
  const SAY = {
    accent: "the accent: each mood's own at rest (a slate shell's too), and between two moods the build's mix (OKLab in dark, sRGB in light) at minutes 0, 29, 30 and 59 of each turn, in the shell's --amb-accent, a link and an accent pill, light and dark; the focus ring the ink on the mesh and the accent off it",
    app: "an app on its wash: in specimen/wash.html's two frames at 390 and 1180, light and dark, the working bar's flood none from 960px (in a place too) and there under it; the foot no ground, its ::before the capsule's glass masked in from the top, on under the dock where the record ends the screen and not beside the rail, its ::after no ground, and in forced colours Canvas with no ::before; the report shot as a window shows it, at its top and scrolled",
    panes: "an app's panes on the wash: from 960px the split's ::before is a 24px band at its top, z-index 1, no ground, a 32px blur alone, masked from the ink down to clear; no pane stack is masked; a foot in a pane masked from its top and its start, intersected; a pinned ledger head stands at its pane's top on the surface, z-index 1, with no row above it",
    wash: `a page on its wash: the report, the plan, the dashboard, the stay and the paper at 390 and 1180, light and dark, stand on the base with the mood's three wash radials over it, drawn under the hero and mid-screen, and the hero's flood fades into it with no step over ${SEAM} a pixel`,
    hour: "the hour: with the clock held at 10:00, 16:00, 16:30, 19:30 and 05:30, light and dark, data-amb-now and data-amb-turn are right and the shell's base, mesh and ink are the written mood's at rest and between the two moods in a blend",
    mix: "the hour's mix: at minute 30 of each turn, light and dark, twelve tokens within 2 a channel of the build's own mix",
    still: "the hour under reduced motion: 16:20 is lagoon and 16:40 flare, with no minute, each in its mood's colours",
    print: "the hour in print: at 16:30 the attributes are set but the colours are the written mood's, and no wash is drawn",
    alone: "the hour leaves a page alone: at 16:30 a shell with no data-amb-hour and a slate shell set no attribute and keep their colours, light and dark, also with a turn forced",
    cost: "the hour's restyle: one step timed on the catalogue at 390 and 1180",
  };
  for (const which of Object.keys(SAY)) {
    const ok = !bad[which].length;
    console.log(`  ${ok ? "ok  " : "FAIL"}  ${SAY[which]}${ok ? "" : " " + bad[which].join(" | ")}`);
    if (!ok) failed++;
    audits.push({ what: SAY[which].split(":")[0], ...got[which], pass: ok });
  }
}

/* 0.7.57: shots of its parts at 390 (by touch) and 1180, light and dark, named as the others are ("-dark" for dark): the filter row with
   Lane Ledger and State Running chosen, Clear live, the table's parts gone and its none line shown, one line of what waits left
   ("narrow"); the orders table sorted by Value ("self-sort"); and code in prose ("code"). The audit is that each part was found in the
   state it is shot in and its shot taken */
if (look("0.7.57: shots of its parts at 390 (by touch) and 1180, light and dark")) {
  const got = {}, bad = [];
  for (const [w, h, scale] of [[390, 844, 2], [1180, 820, 1]]) for (const scheme of ["light", "dark"]) {
    const K = `${w} ${scheme}`, touch = w < 500, sfx = scheme === "dark" ? "-dark" : "", taken = [];
    const { context, page, shot } = await open(w, h, scale, { colorScheme: scheme, hasTouch: touch, isMobile: touch }, URL + "index.html");
    const press = async (sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await (touch ? l.tap() : l.click()); await page.waitForTimeout(150); };
    /* each part whole: a window as tall as it and 160px more, the part 64px under its top, so nothing floats over it (as the kinds are shot) */
    const whole = async (what, loc) => {
      await page.setViewportSize({ width: w, height: Math.ceil(await loc.evaluate((e) => e.getBoundingClientRect().height)) + 160 });
      await loc.evaluate((e) => { const t = document.getElementById("top"); t.style.scrollBehavior = "auto"; t.scrollTop += e.getBoundingClientRect().top - 64; });
      await page.waitForTimeout(200);
      await shot(what, loc);
      await page.setViewportSize({ width: w, height: h });
    };
    try {
      await press(".amb-filter-row[data-amb-narrows] .amb-filter:nth-of-type(1) .amb-filter__btn");
      await press('.amb-filter-row[data-amb-narrows] .amb-filter__opt[data-amb-tag="lane-ledger"]');
      await press(".amb-filter-row[data-amb-narrows] .amb-filter:nth-of-type(2) .amb-filter__btn");
      await press('.amb-filter-row[data-amb-narrows] .amb-filter__opt[data-amb-tag="state-running"]');
      const narrowed = await page.evaluate(() => ({ clear: document.querySelector(".amb-filter-row[data-amb-narrows] .amb-filter-row__clear").getAttribute("aria-disabled"), none: !document.querySelector("#narrow-steps > tbody[data-amb-none]").hidden, asks: document.querySelectorAll("#narrow-asks > li[data-amb-tags]:not([hidden])").length }));
      if (narrowed.clear !== "false" || !narrowed.none || narrowed.asks !== 1) bad.push(`${K}: the row is not in the state it is shot in (${JSON.stringify(narrowed)})`);
      const stage = page.locator(".spec-stage:has(> .amb-stack > .amb-filter-row[data-amb-narrows])");
      await whole("narrow" + sfx, stage); taken.push("narrow");
      await press('table[data-amb-sort="self"] .amb-sort[data-amb-sort="value"]');
      const sorted = await page.evaluate(() => document.querySelector('table[data-amb-sort="self"] .amb-sort[data-amb-sort="value"]').closest("th").getAttribute("aria-sort"));
      if (sorted !== "ascending") bad.push(`${K}: the orders table is not sorted by Value (${sorted})`);
      const orders = page.locator('.spec-stage:has(> table[data-amb-sort="self"])');
      await whole("self-sort" + sfx, orders); taken.push("self-sort");
      const prose = page.locator(".spec-stage:has(> .amb-prose code)");
      await whole("code" + sfx, prose); taken.push("code");
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    got[K] = taken;
    if (taken.length !== 3) bad.push(`${K}: ${taken.length} of 3 shots taken`);
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.57's parts shot: the filter row narrowed to its none line, the orders table sorted by Value and code in prose, at 390 and 1180, light and dark${ok ? "" : " " + bad.join(" | ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.57's parts shot", ...got, pass: ok });
}

/* 0.7.58: G25 a date with a step and Today, G26 a second line under a line's name, G27 a short table's head that explains itself, G28 a
   column of controls heard by name. On the specimen's parts "Date with a step and Today" and "A short table with a column of controls",
   at 320 and 390 by touch and 1180 by mouse, light and dark, in the shooting browser and in WebKit where it launches (390 by touch).
   The date: its three controls stand inside the field's right edge, each the field's height and 44px or more each way, each takes the tap
   at its middle, and the field's words stop short of them; a day earlier and a day later move the day by one, Today sets the device's own
   day, an empty field steps from today, min and max hold, each move fires input and change, and a disabled field moves nothing. The
   table: the second line under a line's name is a block in the second ink at weight 400 (the name in the ink), under the name when the
   table stacks; the head of the column of controls is 1px by 1px and its words name it; the short table's explained head opens its line
   whole, inside the window, at the top of what is drawn at its corners; nothing runs sideways. */
if (look("0.7.58: G25 a date with a step and Today, G26 a second line under a line's")) {
  const bad = [], seen = [], ymd = "(function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);})";
  const kits = [["shoot", browser]];
  try { kits.push(["webkit", await webkit.launch()]); } catch { console.log("  note  WebKit did not launch: G25 to G28 are read in the shooting browser alone"); }
  for (const [kit, br] of kits) for (const [width, touch] of kit === "webkit" ? [[390, true]] : [[320, true], [390, true], [1180, false]]) for (const scheme of ["light", "dark"]) {
    const K = `${kit} ${width} ${scheme}`;
    const context = await br.newContext({ viewport: { width, height: 844 }, colorScheme: scheme, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const date = page.locator("#part-date"), acts = page.locator("#part-date ~ .amb-date__acts");
      await date.scrollIntoViewIfNeeded();
      const g = await page.evaluate(() => {
        const f = document.getElementById("part-date"), fr = f.getBoundingClientRect(), a = f.parentElement.querySelector(".amb-date__acts").getBoundingClientRect();
        const b = [...f.parentElement.querySelectorAll(".amb-date__acts > button")].map((x) => { const r = x.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return { w: r.width, h: r.height, inside: r.left >= fr.left - 0.5 && r.right <= fr.right + 0.5 && r.top >= fr.top - 0.5 && r.bottom <= fr.bottom + 0.5, hit: !!hit && hit.closest("button") === x }; });
        return { wide: f.parentElement.getBoundingClientRect().width >= 19 * parseFloat(getComputedStyle(document.documentElement).fontSize), b, words: fr.right - parseFloat(getComputedStyle(f).paddingRight) - parseFloat(getComputedStyle(f).borderRightWidth) <= a.left + 0.5, fh: fr.height };
      });
      if (g.b.length !== 3) bad.push(`${K}: ${g.b.length} controls in the date`);
      if (g.wide) g.b.forEach((x, i) => { if (x.w < 44 || x.h < 44 || !x.inside || !x.hit || x.h < g.fh - 2.5) bad.push(`${K}: the date's control ${i + 1} is ${x.w.toFixed(1)} by ${x.h.toFixed(1)}px in a ${g.fh.toFixed(1)}px field, inside ${x.inside}, takes its tap ${x.hit}`); });
      if (g.wide && !g.words) bad.push(`${K}: the date's words run under its controls`);
      if (!g.wide && g.b.some((x) => x.w < 44 || x.h < 44 || !x.hit)) bad.push(`${K}: the date's controls under a narrow field: ${JSON.stringify(g.b)}`);
      /* the review's M2: a control's ring stands inside the field (outline-offset -3px), never over its neighbour */
      if (!touch) { await page.keyboard.press("Escape"); await acts.locator('[data-amb-day="-1"]').focus();
        const ring = await page.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { cls: a.className, off: cs.outlineOffset, w: cs.outlineWidth, style: cs.outlineStyle }; });
        if (ring.cls !== "amb-date__step" || ring.off !== "-3px" || ring.style === "none") bad.push(`${K}: a step's focus ring ${JSON.stringify(ring)}`); }
      /* the review's M3: held to 220px the controls stand under the field, each 44px or more, and the field's words are whole */
      const narrow = await page.evaluate(() => { const box = document.getElementById("part-date").parentElement, w = box.style.width; box.style.width = "220px";
        const f = box.querySelector("input").getBoundingClientRect(), bs = [...box.querySelectorAll(".amb-date__acts > button")].map((x) => x.getBoundingClientRect());
        const out = { under: bs.every((r) => r.top >= f.bottom - 0.5), tap: bs.every((r) => r.width >= 44 && r.height >= 44), inBox: bs.every((r) => r.right <= f.right + 0.5 && r.left >= f.left - 0.5), pad: parseFloat(getComputedStyle(box.querySelector("input")).paddingRight) };
        box.style.width = w; return out; });
      if (!narrow.under || !narrow.tap || !narrow.inBox || narrow.pad > 20) bad.push(`${K}: held to 220px the date reads ${JSON.stringify(narrow)}`);
      await page.evaluate(() => { window.__ev = []; const f = document.getElementById("part-date"); ["input", "change"].forEach((t) => f.addEventListener(t, () => window.__ev.push(t))); });
      const press = async (sel) => { const l = acts.locator(sel); if (touch) await l.tap(); else await l.click(); };
      const today = await page.evaluate(`${ymd}(new Date())`), tomorrow = await page.evaluate(`${ymd}(new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()+1))`);
      await page.evaluate(() => { const f = document.getElementById("part-date"); f.value = "2026-03-01"; f.min = ""; f.max = ""; });
      await press('[data-amb-day="-1"]'); const v1 = await date.inputValue();
      await press('[data-amb-day="1"]'); await press('[data-amb-day="1"]'); const v2 = await date.inputValue();
      await press(".amb-date__today"); const v3 = await date.inputValue();
      const ev = await page.evaluate(() => window.__ev.join(","));
      await page.evaluate(() => { document.getElementById("part-date").value = ""; }); await press('[data-amb-day="1"]'); const v4 = await date.inputValue();
      await page.evaluate(() => { const f = document.getElementById("part-date"); f.value = "2026-11-10"; f.min = "2026-11-10"; f.max = "2026-11-11"; });
      await press('[data-amb-day="-1"]'); const v5 = await date.inputValue(); await press('[data-amb-day="1"]'); await press('[data-amb-day="1"]'); const v6 = await date.inputValue();
      await page.evaluate(() => { const f = document.getElementById("part-date"); f.min = ""; f.max = ""; f.value = "2026-11-10"; f.disabled = true; window.__ev = []; });
      await acts.locator('[data-amb-day="1"]').dispatchEvent("click"); const v7 = await date.inputValue(), ev7 = await page.evaluate(() => window.__ev.length);
      await page.evaluate(() => { document.getElementById("part-date").disabled = false; document.getElementById("part-date").value = "2026-11-10"; });
      if (v1 !== "2026-02-28" || v2 !== "2026-03-02") bad.push(`${K}: a day earlier then two later read ${v1} and ${v2} (want 2026-02-28 and 2026-03-02)`);
      if (v3 !== today) bad.push(`${K}: Today set ${v3}, the device's day is ${today}`);
      if (ev !== "input,change,input,change,input,change,input,change") bad.push(`${K}: the moves fired ${ev}`);
      if (v4 !== tomorrow) bad.push(`${K}: a day later on an empty field set ${v4}, want ${tomorrow}`);
      if (v5 !== "2026-11-10" || v6 !== "2026-11-11") bad.push(`${K}: min and max held the day at ${v5} and ${v6}`);
      if (v7 !== "2026-11-10" || ev7) bad.push(`${K}: a disabled field moved to ${v7} and fired ${ev7}`);
      /* the table */
      const cap = page.locator("caption", { hasText: "Lots to land" });
      await cap.scrollIntoViewIfNeeded();
      const t = await page.evaluate(() => {
        const tbl = [...document.querySelectorAll("caption")].find((c) => c.textContent === "Lots to land").closest("table");
        const sub = tbl.querySelector('th[scope="row"] > .amb-table__sub'), th = sub.parentElement, cs = getComputedStyle(sub), probe = document.createElement("span");
        probe.style.color = "var(--amb-ink-2)"; th.appendChild(probe); const ink2 = getComputedStyle(probe).color; probe.style.color = "var(--amb-ink)"; const ink = getComputedStyle(probe).color; probe.remove();
        const sr = sub.getBoundingClientRect(), range = document.createRange(); range.setStart(th.firstChild, 0); range.setEnd(th.firstChild, th.firstChild.length); const nr = range.getBoundingClientRect();
        const hid = tbl.querySelector("thead .amb-vh"), hr = hid.getBoundingClientRect();
        return { weight: cs.fontWeight, colour: cs.color, ink2, name: getComputedStyle(th).color, ink, display: cs.display, under: sr.top >= nr.bottom - 1 && Math.abs(sr.left - nr.left) < 1, hid: [hr.width, hr.height], words: hid.textContent, sideways: document.scrollingElement.scrollWidth > innerWidth };
      });
      if (t.weight !== "400" || t.colour !== t.ink2 || t.display !== "block" || !t.under) bad.push(`${K}: the line's second line is ${t.weight} in ${t.colour} (ink-2 ${t.ink2}), ${t.display}, under its name ${t.under}`);
      if (t.name !== t.ink) bad.push(`${K}: the line's name is ${t.name}, not the ink ${t.ink}`);
      /* the review's M4: a tone written on the second line still wins */
      const tone = await page.evaluate(() => { const sub = [...document.querySelectorAll("caption")].find((c) => c.textContent === "Lots to land").closest("table").querySelector('th[scope="row"] > .amb-table__sub');
        sub.classList.add("amb-neg"); const c = getComputedStyle(sub).color; sub.classList.remove("amb-neg"); const p = document.createElement("span"); p.className = "amb-neg"; sub.parentElement.appendChild(p); const n = getComputedStyle(p).color; p.remove(); return [c, n]; });
      if (tone[0] !== tone[1]) bad.push(`${K}: amb-neg on the second line draws ${tone[0]}, the tone is ${tone[1]}`);
      if (t.hid[0] > 1 || t.hid[1] > 1 || t.words !== "Actions") bad.push(`${K}: the column of controls' head is ${t.hid.join(" by ")}px, saying "${t.words}"`);
      if (t.sideways) bad.push(`${K}: the page runs sideways`);
      const ex = page.locator('[aria-controls="part-short-units"]'); if (touch) await ex.tap(); else await ex.click();
      await page.locator("#part-short-units").scrollIntoViewIfNeeded();
      const l = await page.evaluate(() => { const n = document.getElementById("part-short-units"), r = n.getBoundingClientRect();
        return { shown: !n.hidden && n.checkVisibility(), top: [[r.left + 10, r.top + 6], [r.right - 10, r.top + 6], [r.left + 10, r.bottom - 6], [r.right - 10, r.bottom - 6]].every(([x, y]) => document.elementFromPoint(x, y) === n || n.contains(document.elementFromPoint(x, y))), inView: r.left >= 0 && r.right <= innerWidth }; });
      if (!l.shown || !l.top || !l.inView) bad.push(`${K}: the short table's explained head opens its line shown ${l.shown}, whole ${l.top}, in the window ${l.inView}`);
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
      seen.push(K);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  for (const [kit, br] of kits) if (kit === "webkit") await br.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.58's parts (G25 to G28): a date's step and Today, a line's second line, a short table's explained head and a column of controls heard by name, ${seen.length} views${ok ? "" : "\n        " + bad.slice(0, 12).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.58's parts (G25 to G28)", seen, pass: ok, bad });
}

/* ---- 0.7.63's element thumb ---- a kind of one family, drawn as the family's own mark (its shape and letter a mark's, 40px in the 56px thumb and
   52px in the 72px one, centred) with its word a superscript at the top left and its figure a subscript at the bottom right (the owner's word of 20 Dec
   2026), 9px in the 56px thumb and 12px in the 72px one, in the ink at 4.5:1 on the ring's surface. What is drawn is read as pixels, at device scale 2,
   three times for each thumb: the words alone (the shape hidden, the ring clear), the shape alone and the ring alone, so every inked pixel of the word
   and the figure is found a whole pixel or more clear of the shape and of the ring, the word in the top left quarter and the figure in the bottom right.
   In the shooting browser at 320 and 390 by touch and 1180 by mouse and in WebKit at 390, light and dark; the room beside an element as 0.7.59's. */
if (look("0.7.63's element thumb")) {
  const bad = [], seen = [];
  const kits = [["shoot", browser]];
  try { kits.push(["webkit", await webkit.launch()]); } catch { console.log("  note  WebKit did not launch: the element thumb is read in the shooting browser alone"); }
  for (const [kit, br] of kits) for (const [width, touch] of kit === "webkit" ? [[390, true]] : [[320, true], [390, true], [1180, false]]) for (const scheme of ["light", "dark"]) {
    const K = `${kit} ${width} ${scheme}`;
    const context = await br.newContext({ viewport: { width, height: 844 }, colorScheme: scheme, hasTouch: touch, deviceScaleFactor: 2 }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      /* the widest lines the builder lets through, beside the specimen's own: White (2,722 thousandths of its size, the widest under the builder's
         2,750) over a figure with a comma and over four wide figures, at 72 and 56, on the darkest ring (kind 4), each a copy of a specimen thumb
         standing a quarter, a half or three quarters of a pixel off across and down, since a page sets a thumb between pixels and a word that
         clears the ring at a whole pixel can meet it there (Salt's Counter, 20 Dec 2026: 0.7px at a half), so the corners are proved for any line
         a page may write wherever it falls */
      await page.evaluate(() => {
        const ts = [...document.querySelectorAll(".amb-thumb--element")], lg = ts.find((t) => t.classList.contains("amb-thumb--lg")), md = ts.find((t) => !t.classList.contains("amb-thumb--lg") && t.querySelector(":scope > .amb-thumb__foot") && t.parentElement === (lg && lg.parentElement));
        if (!lg) return;
        [[lg, "2,00"], [md, "2,00"], [md, "8888"]].forEach(([t, f]) => { if (!t) return;
          for (const [x, y] of [[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], [0.25, 0.5], [0.5, 0.5]]) {
            const c = t.cloneNode(true); c.querySelector(":scope > .amb-thumb__corner").textContent = "White"; c.querySelector(":scope > .amb-thumb__foot").textContent = f;
            c.className = c.className.replace(/amb-kind-\d/, "amb-kind-4"); c.style.left = x + "px"; c.style.top = y + "px"; lg.parentElement.appendChild(c); } });
      });
      const g = await page.evaluate(() => {
        const rgba = (c) => { const m = (c || "").match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number), k = /^color\(srgb/.test(c) ? 255 : 1; return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
        const over = (a, b) => [0, 1, 2].map((j) => a[j] * a[3] + b[j] * (1 - a[3])).concat(1);
        const ground = (el) => { const ls = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { ls.push(c); if (c[3] >= 1) break; } } let g = ls.length && ls[ls.length - 1][3] >= 1 ? ls.pop() : null; if (!g) return null; for (let i = ls.length - 1; i >= 0; i--) g = over(ls[i], g); return g; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        const ratio = (fg, bg) => { if (!bg) return 0; const f = fg[3] < 1 ? over(fg, bg) : fg, x = lum(f), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        return [...document.querySelectorAll(".amb-thumb--element")].map((t, i) => {
          t.setAttribute("data-el-audit", String(i));
          const cs = getComputedStyle(t), r = t.getBoundingClientRect(), sh = t.querySelector(":scope > .amb-thumb__shape"), q = sh ? sh.getBoundingClientRect() : null;
          const part = (c) => { const e = t.querySelector(":scope > .amb-thumb__" + c); if (!e) return null; const s = getComputedStyle(e); return { px: parseFloat(s.fontSize), lh: s.lineHeight, ws: s.whiteSpace, ratio: ratio(rgba(s.color), ground(t)) }; };
          return { i, size: r.width, h: r.height, shape: q && { w: q.width, h: q.height, dx: (q.left + q.right) / 2 - (r.left + r.right) / 2, dy: (q.top + q.bottom) / 2 - (r.top + r.bottom) / 2 }, letter: !!(sh && sh.querySelector("text.amb-thumb__letter")), corner: part("corner"), foot: part("foot") };
        });
      });
      if (g.length < 7) bad.push(`${K}: ${g.length} element thumbs on the page, not 7`);
      /* what stands beside an element makes room: a 44px thumb in its list takes the 56px room (its title and hairline where the element's row's are),
         and a mini bar holding one is 64px, the element 3px or more from its top and foot and its corner clear of the bar's rounded end */
      const room = await page.evaluate(() => {
        const list = [...document.querySelectorAll(".amb-list")].find((l) => l.querySelector(".amb-thumb--element") && l.querySelector(".amb-thumb--md"));
        const rows = list ? [...list.querySelectorAll(":scope > .amb-row")].map((r) => { const t = r.querySelector(":scope > .amb-thumb"), x = r.querySelector(".amb-row__title"), q = r.getBoundingClientRect();
          const sh = t.querySelector(".amb-thumb__shape");
          return { md: t.classList.contains("amb-thumb--md"), shape: sh ? sh.getBoundingClientRect().width : 0, w: t.getBoundingClientRect().width, h: t.getBoundingClientRect().height, title: x.getBoundingClientRect().left - q.left, line: parseFloat(getComputedStyle(r, "::after").left) }; }) : [];
        const m = [...document.querySelectorAll(".amb-mini")].find((b) => b.querySelector(":scope > .amb-thumb--element"));
        if (!m) return { rows, mini: null };
        const e = m.querySelector(":scope > .amb-thumb--element"), b = m.getBoundingClientRect(), t = e.getBoundingClientRect();
        const rad = Math.min(parseFloat(getComputedStyle(m).borderTopLeftRadius), b.height / 2), tr = parseFloat(getComputedStyle(e).borderTopLeftRadius);
        const px = t.left + tr * (1 - Math.SQRT1_2), py = t.top + tr * (1 - Math.SQRT1_2), dy = Math.max(0, rad - (py - b.top)), edge = b.left + rad - Math.sqrt(Math.max(0, rad * rad - dy * dy));
        return { rows, mini: { h: b.height, top: t.top - b.top, bot: b.bottom - t.bottom, clear: px - edge } };
      });
      const R = room.rows, md = R.filter((r) => r.md);
      if (R.length < 3 || !md.length) bad.push(`${K}: no list holding an element and a 44px thumb (${R.length} rows)`);
      else {
        if (R.some((r) => Math.abs(r.w - 56) > 0.5 || Math.abs(r.h - 56) > 0.5)) bad.push(`${K}: a thumb in a list holding an element is not 56px: ${R.map((r) => r.w + "x" + r.h).join(", ")}`);
        if (md.some((r) => Math.abs(r.shape - 40) > 0.5)) bad.push(`${K}: a 44px thumb's shape in a list holding an element is not the 56px thumb's 40px: ${md.map((r) => r.shape).join(", ")}`);
        if (Math.max(...R.map((r) => r.title)) - Math.min(...R.map((r) => r.title)) > 0.5) bad.push(`${K}: the titles of a list holding an element start apart: ${R.map((r) => r.title.toFixed(1)).join(", ")}`);
        if (Math.max(...R.map((r) => r.line)) - Math.min(...R.map((r) => r.line)) > 0.5) bad.push(`${K}: the hairlines of a list holding an element start apart: ${R.map((r) => r.line).join(", ")}`);
      }
      /* a shell whose dock's mini bar holds an element keeps 10px more room under its screen: a 44px thumb swapped for an element, read and put back */
      const foot = await page.evaluate(() => {
        const m = [...document.querySelectorAll(".amb-shell > .amb-dock > .amb-mini")].find((x) => !x.hidden && x.querySelector(":scope > .amb-thumb")), el = document.querySelector(".amb-mini > .amb-thumb--element");   /* a mini bar may hold a pill and no thumb (0.7.79) */
        if (!m || !el) return null;
        const sh = m.parentElement.parentElement, probe = document.createElement("div"); probe.style.height = "var(--amb-foot-mini)"; sh.appendChild(probe);
        const t = m.querySelector(":scope > .amb-thumb"), before = probe.getBoundingClientRect().height, e = el.cloneNode(true); t.replaceWith(e);
        const after = probe.getBoundingClientRect().height, h = m.getBoundingClientRect().height; e.replaceWith(t); probe.remove();
        return { before, after, h };
      });
      /* a group of settings and a table holding an element give a 44px thumb the same room: built in the page from the part's own thumbs, read and taken away */
      const groups = await page.evaluate(() => {
        const md = document.querySelector(".amb-list .amb-row > .amb-thumb--md"), el = document.querySelector(".amb-list .amb-row > .amb-thumb--element"), host = document.querySelector(".amb-list").parentElement;
        if (!md || !el) return null;
        const set = document.createElement("div"); set.className = "amb-settings";
        [md, el].forEach((t) => { const r = document.createElement("div"); r.className = "amb-setting"; r.appendChild(t.cloneNode(true)); set.appendChild(r); });
        const tb = document.createElement("table"), tr = tb.insertRow(); tb.className = "amb-table";
        [md, el].forEach((t) => tr.insertCell().appendChild(t.cloneNode(true)));
        host.appendChild(set); host.appendChild(tb);
        const w = (root) => root.querySelector(".amb-thumb--md").getBoundingClientRect().width, out = { settings: w(set), table: w(tb) };
        set.remove(); tb.remove(); return out;
      });
      if (!groups || Math.abs(groups.settings - 56) > 0.5 || Math.abs(groups.table - 56) > 0.5) bad.push(`${K}: a 44px thumb in a group of settings or a table holding an element is not 56px: ${JSON.stringify(groups)}`);
      if (!foot) bad.push(`${K}: no shell with a mini bar to read`);
      else if (Math.abs(foot.after - foot.before - 10) > 0.5 || Math.abs(foot.h - 64) > 0.5) bad.push(`${K}: a shell's room for its mini bar went from ${foot.before} to ${foot.after}px when the bar took an element (the bar ${foot.h}px), not 10px more`);
      const M = room.mini;
      if (!M) bad.push(`${K}: no mini bar holding an element`);
      else if (M.h < 63.5 || M.top < 3 || M.bot < 3 || M.clear < 2) bad.push(`${K}: the mini bar holding an element is ${M.h.toFixed(1)}px, the element ${M.top.toFixed(1)} and ${M.bot.toFixed(1)}px from its top and foot, its corner ${M.clear.toFixed(1)}px inside the bar's end`);
      for (const x of g) {
        const T = `${K} element ${x.i + 1} (${x.size}px)`, lg = x.size >= 72, c = x.corner, f = x.foot;
        if (Math.abs(x.size - x.h) > 0.5 || (x.size !== 56 && x.size !== 72)) bad.push(`${T}: drawn ${x.size} by ${x.h}px, not 56 or 72 square`);
        if (!x.shape || !x.letter) { bad.push(`${T}: no shape with its letter`); continue; }
        if (Math.abs(x.shape.w - (lg ? 52 : 40)) > 0.5 || Math.abs(x.shape.h - x.shape.w) > 0.5) bad.push(`${T}: the shape is ${x.shape.w} by ${x.shape.h}px, not the mark's ${lg ? 52 : 40}`);
        if (Math.abs(x.shape.dx) > 0.5 || Math.abs(x.shape.dy) > 0.5) bad.push(`${T}: the shape stands ${x.shape.dx.toFixed(1)} and ${x.shape.dy.toFixed(1)}px off the thumb's middle`);
        if (!c) { bad.push(`${T}: no word`); continue; }
        [["word", c], ["figure", f]].forEach(([w, p]) => { if (!p) return; if (p.px !== (lg ? 12 : 9)) bad.push(`${T}: the ${w} is ${p.px}px, not ${lg ? 12 : 9}`); if (p.lh !== p.px + "px") bad.push(`${T}: the ${w}'s line is ${p.lh}, not its size`); if (p.ws !== "nowrap") bad.push(`${T}: the ${w} may wrap (${p.ws})`); if (p.ratio < 4.5) bad.push(`${T}: the ${w} reads ${p.ratio.toFixed(2)}:1 on the ring's surface`); });
        /* the pixels: four shots of the thumb (the word, the figure, the shape, the ring), each with what is not read made invisible through the CSSOM, then
           put back; each line is read from its own shot, so a long word that runs past the middle is still the word's */
        const loc = page.locator(`[data-el-audit="${x.i}"]`);
        const shot = async (keep) => {
          await page.evaluate(([i, keep]) => { const t = document.querySelector(`[data-el-audit="${i}"]`);
            for (const e of t.children) e.style.visibility = (e.matches(".amb-thumb__shape") ? keep === "shape" : e.matches(".amb-thumb__corner") ? keep === "word" : keep === "figure") ? "" : "hidden";
            t.style.borderColor = keep === "ring" ? "" : "transparent";
            /* what stands round the thumb (a mini bar's glass, a row's ground) is covered by an outline in the ring's own surface, which follows
               the rounded corners, so only the thumb's own drawing differs from its ground */
            t.style.outline = "6px solid " + getComputedStyle(t).backgroundColor; t.style.outlineOffset = "0px";
            /* and a mini bar's own shadow is off while it is read: 0.7.74's light at its foot came through the hairline seam between the thumb's corner and
               that outline, four pixels of it, 29 of 765 at the most, and was counted as the word's ink */
            const bar = t.closest(".amb-mini"); if (bar) bar.style.boxShadow = "none"; }, [x.i, keep]);
          const png = floodPng(await loc.screenshot({ type: "png", animations: "disabled" }));
          return png;
        };
        const W = await shot("word"), Fg = await shot("figure"), S = await shot("shape"), Rg = await shot("ring");
        await page.evaluate((i) => { const t = document.querySelector(`[data-el-audit="${i}"]`); for (const e of t.children) e.style.visibility = ""; t.style.borderColor = ""; t.style.outline = ""; t.style.outlineOffset = ""; const bar = t.closest(".amb-mini"); if (bar) bar.style.boxShadow = ""; }, x.i);
        const ground = W.at(W.w / 2, W.h / 2), inked = (p, X, Y) => { const v = p.at(X, Y); return Math.abs(v[0] - ground[0]) + Math.abs(v[1] - ground[1]) + Math.abs(v[2] - ground[2]) > 24; };   /* 8 a channel: an edge's faint antialiasing counts as ink */
        const pts = (p) => { const o = []; for (let Y = 0; Y < p.h; Y++) for (let X = 0; X < p.w; X++) if (inked(p, X, Y)) o.push([X, Y]); return o; };
        const word = pts(W), fig = f ? pts(Fg) : [], shape = pts(S), ring = pts(Rg), half = W.w / 2;
        if (!word.length) { bad.push(`${T}: no inked pixel of the word`); continue; }
        if (f && !fig.length) bad.push(`${T}: no inked pixel of the figure`);
        if (!shape.length || !ring.length) { bad.push(`${T}: the shape or the ring drew nothing`); continue; }
        const gap = (A, B) => { let m = Infinity; for (const [ax, ay] of A) for (const [bx, by] of B) { const d = (ax - bx) ** 2 + (ay - by) ** 2; if (d < m) m = d; } return Math.sqrt(m) / 2; };
        const box = (A) => A.reduce((b, [X, Y]) => [Math.min(b[0], X), Math.min(b[1], Y), Math.max(b[2], X), Math.max(b[3], Y)], [Infinity, Infinity, -Infinity, -Infinity]);
        const wb = box(word);
        if (wb[0] >= half || wb[1] >= half || wb[3] >= half) bad.push(`${T}: the word stands from ${(wb[0] / 2).toFixed(1)} across and ${(wb[1] / 2).toFixed(1)} down to ${(wb[3] / 2).toFixed(1)}px down: it starts in the top left quarter and stays above the middle`);
        const ws = gap(word, shape), wr = gap(word, ring);
        if (ws < 1) bad.push(`${T}: the word's ink comes ${ws.toFixed(2)}px from the shape's, under a pixel`);
        if (wr < 1) bad.push(`${T}: the word's ink comes ${wr.toFixed(2)}px from the ring's, under a pixel`);
        if (f && fig.length) {
          const fb = box(fig), fs = gap(fig, shape), fr = gap(fig, ring);
          if (fb[2] < half || fb[3] < half || fb[1] < half) bad.push(`${T}: the figure stands from ${(fb[1] / 2).toFixed(1)} down to ${(fb[2] / 2).toFixed(1)} across and ${(fb[3] / 2).toFixed(1)}px down: it ends in the bottom right quarter and stays below the middle`);
          x.fig = { fs: +fs.toFixed(2), fr: +fr.toFixed(2) };
          if (fs < 1) bad.push(`${T}: the figure's ink comes ${fs.toFixed(2)}px from the shape's, under a pixel`);
          if (fr < 1) bad.push(`${T}: the figure's ink comes ${fr.toFixed(2)}px from the ring's, under a pixel`);
        }
        x.read = { ws: +ws.toFixed(2), wr: +wr.toFixed(2) };
      }
      if (process.env.EL_AUDIT_SAY) console.log("   ", K, g.map((x) => x.read ? x.size + ":" + x.read.ws + "/" + x.read.wr + (x.fig ? "|" + x.fig.fs + "/" + x.fig.fr : "") : "-").join(" "));
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
      seen.push(K);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  for (const [kit, br] of kits) if (kit === "webkit") await br.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.63's element thumb: the family's mark with its word at the top left and its figure at the bottom right, each inked a pixel or more clear of the shape and the ring, ${seen.length} views${ok ? "" : "\n        " + bad.slice(0, 12).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.63's element thumb", seen, pass: ok, bad });
}
/* ---- end of 0.7.63's element thumb ---- */

/* ---- 0.7.60's thread parts ---- a day over its lines, a line that quotes the line it answers, a line whose words open its acts, and the
   box's reply line, read on the Parts' thread in the shooting browser at 320 and 390 by touch and 1180 by mouse and in WebKit at 390, light
   and dark: a day centred and no wider than its words, a line's words drawn the same as a paragraph's whether they are a button or not, 44px
   or more each way and starting at the padding, a quote on one line however long, inside its bubble, its bar and words measured on it, one
   line open at a time by a tap, Enter or Escape, the acts under the meta at the line's own side, the reply line a row of its own above the
   field, and nothing sideways. Since 0.7.68 a line's acts are a menu over the thread: under the line (or over it where the room under it
   is short), at the line's own side, its rows stacked; a line's open menu may cover the next line, so a tap that opens a line is made
   where no menu covers it. An app's bare button rule, served as a stylesheet of the page's own origin, changes none of it. And Escape
   (the review of 0.7.60): in a sheet it shuts the line and the sheet stays, a second shuts the sheet; a line on the page behind a sheet is
   left open, so the act that opened the sheet takes the focus back; a line not drawn takes no Escape; an app's listener on the thread
   reads the Escape prevented; a sheet still asked to shut after it is told no; a sheet that shuts takes its open lines with it. */
if (look("0.7.60's thread parts")) {
  const bad = [], seen = [];
  const kits = [["shoot", browser]];
  try { kits.push(["webkit", await webkit.launch()]); } catch { console.log("  note  WebKit did not launch: the thread's parts are read in the shooting browser alone"); }
  const LONG = "A rival quoted us MYR 39.80 a bag for 300 bags delivered to the Port store on Tuesday, and asked whether we could match it before noon";
  for (const [kit, br] of kits) for (const [width, touch] of kit === "webkit" ? [[390, true]] : [[320, true], [390, true], [1180, false]]) for (const scheme of ["light", "dark"]) {
    const K = `${kit} ${width} ${scheme}`;
    const context = await br.newContext({ viewport: { width, height: 844 }, colorScheme: scheme, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.route("**/consumer-button.css", (r) => r.fulfill({ contentType: "text/css", body: "button { font-family: monospace; font-weight: 700; color: rgb(255, 0, 0); text-align: center; display: inline-flex; align-items: center; justify-content: center; gap: 8px; letter-spacing: 2px; text-transform: uppercase; }" }));
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      await page.evaluate(() => { const t = document.getElementById("top"); if (t) t.style.scrollBehavior = "auto"; document.documentElement.style.scrollBehavior = "auto"; document.getElementById("part-acts-1").closest(".amb-thread").scrollIntoView({ block: "center" }); });
      await page.waitForTimeout(150);
      const read = () => page.evaluate((LONG) => {
        const rgba = (c) => { const m = (c || "").match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number), k = /^color\(srgb/.test(c) ? 255 : 1; return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
        const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3])).concat(1);
        const ground = (el) => { const ls = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { ls.push(c); if (c[3] >= 1) break; } } let g = ls.length && ls[ls.length - 1][3] >= 1 ? ls.pop() : null; if (!g) return null; for (let i = ls.length - 1; i >= 0; i--) g = over(ls[i], g); return g; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        const ratio = (fg, bg) => { if (!bg) return 0; const f = fg[3] < 1 ? over(fg, bg) : fg, x = lum(f), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        const ink = (e, g) => ratio(rgba(getComputedStyle(e).color), g || ground(e));
        const bar = (e, g) => ratio(rgba(getComputedStyle(e).borderInlineStartColor || getComputedStyle(e).borderLeftColor), g || ground(e));
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, cx: (r.left + r.right) / 2 }; };
        const seen = (e) => !!e && (e.checkVisibility ? e.checkVisibility() : e.offsetParent !== null);
        const th = document.getElementById("part-acts-1").closest(".amb-thread"), form = [...document.querySelectorAll(".amb-compose")].find((f) => th.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING), T = box(th);
        const days = [...th.querySelectorAll(":scope > .amb-thread__day")].map((d) => { const r = document.createRange(); r.selectNodeContents(d.querySelector("time")); const w = r.getBoundingClientRect(); return { box: box(d), words: { l: w.left, r: w.right, cx: (w.left + w.right) / 2 }, px: parseFloat(getComputedStyle(d).fontSize), ink: ink(d), next: box(d.nextElementSibling) }; });
        const para = th.querySelector("p.amb-msg__text"), ps = getComputedStyle(para);
        const face = (e) => { const s = getComputedStyle(e); return [s.fontFamily, s.fontSize, s.fontWeight, s.lineHeight, s.fontStyle, s.letterSpacing, s.textTransform].join(" | "); };
        const lines = [...th.querySelectorAll(":scope > .amb-msg")].map((m) => {
          const t = m.querySelector(":scope > .amb-msg__text"), s = getComputedStyle(t), g = ground(t), q = t.querySelector(":scope > .amb-msg__quote"), a = m.querySelector(":scope > .amb-msg__acts");
          const lead = q || (() => { const r = document.createRange(); r.selectNodeContents(t); return r.getClientRects()[0]; })();
          const out = { mine: m.classList.contains("amb-msg--mine"), err: m.classList.contains("is-error"), button: t.tagName === "BUTTON", display: s.display, box: box(t), msg: box(m), face: face(t), bg: s.backgroundColor, color: s.color, ink: ink(t, g), align: s.textAlign,
            start: (lead.getBoundingClientRect ? lead.getBoundingClientRect() : lead).left - t.getBoundingClientRect().left - parseFloat(s.borderLeftWidth) - parseFloat(s.paddingLeft), meta: box(m.querySelector(":scope > .amb-msg__meta")),
            expanded: t.getAttribute("aria-expanded"), id: t.getAttribute("aria-controls") };
          if (q) {
            const who = q.querySelector(".amb-msg__quote-who"), qt = q.querySelector(".amb-msg__quote-text"), qs = getComputedStyle(qt), lh = parseFloat(getComputedStyle(q).lineHeight) || parseFloat(qs.fontSize) * 1.35;
            const inner = t.getBoundingClientRect().right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight) + 0.5;
            out.quote = { box: box(q), text: box(qt), lh, px: Math.min(parseFloat(getComputedStyle(who).fontSize), parseFloat(qs.fontSize)), whoInk: ink(who, g), textInk: ink(qt, g), bar: bar(q, g), barW: parseFloat(getComputedStyle(q).borderLeftWidth), cut: qs.overflow + " " + qs.textOverflow + " " + qs.whiteSpace, inside: qt.getBoundingClientRect().right <= inner && q.getBoundingClientRect().right <= inner };
          }
          if (a) out.acts = { shown: seen(a), box: box(a), pills: [...a.children].map((b) => ({ ...box(b), ink: ink(b) })), rows: [...a.querySelectorAll(":scope > .amb-menu__item")].map(box) };
          return out;
        });
        const ref = form.querySelector(":scope > .amb-compose__ref"), area = form.querySelector(":scope > textarea"), send = form.querySelector(":scope > textarea ~ .amb-circle"), add = form.querySelector(":scope > .amb-compose__add");
        let r = null;
        if (ref) { const rt = ref.querySelector(".amb-compose__ref-text"), rs = getComputedStyle(rt), x = ref.querySelector(".amb-circle"), g = ground(ref);
          r = { box: box(ref), text: box(rt), lh: parseFloat(rs.fontSize) * 1.6, px: parseFloat(rs.fontSize), ink: ink(rt, g), bold: ink(rt.querySelector("b"), g), bar: bar(ref, g), barW: parseFloat(getComputedStyle(ref).borderLeftWidth), cut: rs.overflow + " " + rs.textOverflow + " " + rs.whiteSpace, x: box(x), inside: rt.getBoundingClientRect().right <= x.getBoundingClientRect().left + 0.5 }; }
        const bare = document.getElementById("probe-bare");
        return { T, days, lines, bare: bare ? getComputedStyle(bare).letterSpacing : "", para: face(para), paraBg: ps.backgroundColor, paraColor: ps.color, form: box(form), ref: r, area: { ...box(area), px: parseFloat(getComputedStyle(area).fontSize) }, send: box(send), add: add ? box(add) : null, sideways: document.documentElement.scrollWidth - innerWidth, vw: document.documentElement.clientWidth, gap: parseFloat(getComputedStyle(form).columnGap) };
      }, LONG);
      const check = (g, when) => {
        const W = `${K}${when}`;
        if (g.days.length !== 2) bad.push(`${W}: ${g.days.length} days in the Parts' thread, not 2`);
        g.days.forEach((d, i) => {
          if (Math.abs(d.box.cx - g.T.cx) > 1) bad.push(`${W} day ${i + 1}: its middle is ${(d.box.cx - g.T.cx).toFixed(1)}px from the thread's`);
          if (d.box.w > g.T.w - 8 || d.box.l > d.words.l + 0.5 || d.box.r < d.words.r - 0.5) bad.push(`${W} day ${i + 1}: ${d.box.w.toFixed(1)}px wide in a thread of ${g.T.w.toFixed(1)}: a day is as wide as its words and their padding`);
          if (d.px < 12) bad.push(`${W} day ${i + 1}: ${d.px}px, under 12`);
          if (d.ink < 4.5) bad.push(`${W} day ${i + 1}: reads ${d.ink.toFixed(2)}:1 on its ground`);
          if (d.box.b > d.next.t + 0.5) bad.push(`${W} day ${i + 1}: runs into the line under it`);
        });
        if (g.lines.filter((l) => l.quote).length !== 2 || g.lines.filter((l) => l.acts).length !== 6) bad.push(`${W}: ${g.lines.filter((l) => l.quote).length} quotes and ${g.lines.filter((l) => l.acts).length} lines that open in the Parts' thread, not 2 and 6`);
        if (!g.ref && when !== " (no reply line)") bad.push(`${W}: no reply line in the Parts' box`);
        g.lines.forEach((l, i) => {
          const L = `${W} line ${i + 1}`;
          if (l.button && l.display !== "block") bad.push(`${L}: words that open are display ${l.display}, not block`);
          if (l.face !== g.para) bad.push(`${L}: drawn in ${l.face}, not a paragraph line's ${g.para}`);
          if (!l.mine && (l.bg !== g.paraBg || l.color !== g.paraColor)) bad.push(`${L}: its ground is ${l.bg} and its words ${l.color}, not a paragraph line's ${g.paraBg} and ${g.paraColor}`);
          if (l.ink < 4.5) bad.push(`${L}: its words read ${l.ink.toFixed(2)}:1 on the bubble`);
          if (Math.abs(l.start) > 1) bad.push(`${L}: its words start ${l.start.toFixed(1)}px from the padding (text-align ${l.align})`);
          if (l.box.r > l.msg.r + 0.5 || l.msg.r > g.T.r + 0.5) bad.push(`${L}: the bubble runs ${(l.box.r - l.msg.r).toFixed(1)}px past its line, or the line past the thread`);
          if (l.button && (l.box.w < 44 || l.box.h < 44)) bad.push(`${L}: words that open are ${l.box.w.toFixed(1)} by ${l.box.h.toFixed(1)}px, under 44`);
          if (l.quote) {
            const q = l.quote;
            if (q.text.h > q.lh + 1) bad.push(`${L}: a quote's words take ${q.text.h.toFixed(1)}px, more than one line of ${q.lh.toFixed(1)}`);
            if (q.cut !== "hidden ellipsis nowrap") bad.push(`${L}: a quote's words are cut by "${q.cut}", not "hidden ellipsis nowrap"`);
            if (!q.inside) bad.push(`${L}: a quote stands past its bubble's padding`);
            if (q.px < 12) bad.push(`${L}: a quote's words are ${q.px}px, under 12`);
            if (q.whoInk < 4.5 || q.textInk < 4.5) bad.push(`${L}: a quote's who reads ${q.whoInk.toFixed(2)}:1 and its words ${q.textInk.toFixed(2)}:1 on the bubble`);
            if (q.barW < 2 || q.bar < 3) bad.push(`${L}: a quote's bar is ${q.barW}px at ${q.bar.toFixed(2)}:1 on the bubble`);
          }
          if (l.acts) {
            const a = l.acts, open = l.expanded === "true";
            if (a.shown !== open) bad.push(`${L}: aria-expanded is ${l.expanded} and its acts are ${a.shown ? "shown" : "hidden"}`);
            if (open) {
              if (a.box.t < l.msg.b - 0.5 && a.box.b > l.msg.t + 0.5) bad.push(`${L}: its acts stand over the line itself, not under its foot or over its top`);
              if (a.pills.some((p) => p.h < 44 || p.w < 44)) bad.push(`${L}: an act under 44px: ${a.pills.map((p) => p.w.toFixed(0) + "x" + p.h.toFixed(0)).join(", ")}`);
              if (a.pills.some((p) => p.ink < 4.5)) bad.push(`${L}: an act's word under 4.5:1`);
              if (l.mine ? Math.abs(a.box.r - l.box.r) > 1 : Math.abs(a.box.l - l.box.l) > 1) bad.push(`${L}: its acts do not stand at ${l.mine ? "the bubble's end" : "the bubble's start"} (${(l.mine ? a.box.r - l.box.r : a.box.l - l.box.l).toFixed(1)}px off)`);
              if (a.rows.some((r, k) => k && (r.t < a.rows[k - 1].b - 0.5 || Math.abs(r.l - a.rows[0].l) > 0.5 || Math.abs(r.w - a.rows[0].w) > 0.5))) bad.push(`${L}: its rows are not stacked one under another, each as wide as the menu`);
              if (a.box.l < -0.5 || a.box.r > g.vw + 0.5) bad.push(`${L}: its acts run ${Math.max(-a.box.l, a.box.r - g.vw).toFixed(1)}px off the window`);
            }
          }
        });
        if (g.lines.filter((l) => l.expanded === "true").length > 1) bad.push(`${W}: ${g.lines.filter((l) => l.expanded === "true").length} lines open in one thread`);
        if (g.sideways > 0) bad.push(`${W}: the page scrolls ${g.sideways}px sideways`);
        if (g.area.px < 16 || g.area.h < 44) bad.push(`${W}: the field is ${g.area.px}px text and ${g.area.h.toFixed(1)}px tall`);
        if (g.send.w < 44 || g.send.h < 44) bad.push(`${W}: Send is ${g.send.w} by ${g.send.h}px`);
        if (Math.abs(g.send.b - g.area.b) > 1 || g.send.l < g.area.r - 0.5) bad.push(`${W}: Send does not stand at the field's end, on its foot`);
        if (g.ref) {
          const r = g.ref;
          if (r.box.b > g.area.t + 0.5 || r.box.b > g.send.t + 0.5) bad.push(`${W}: the reply line stands beside the field or Send, not above them`);
          if (Math.abs(r.box.l - g.form.l) > 0.5 || Math.abs(r.box.r - g.form.r) > 0.5) bad.push(`${W}: the reply line is ${r.box.w.toFixed(1)}px wide in a box of ${g.form.w.toFixed(1)}: it takes the box's whole row`);
          if (r.text.h > r.lh + 1) bad.push(`${W}: the reply line's words take ${r.text.h.toFixed(1)}px, more than one line`);
          if (r.cut !== "hidden ellipsis nowrap") bad.push(`${W}: the reply line's words are cut by "${r.cut}"`);
          if (!r.inside) bad.push(`${W}: the reply line's words run under its cancel`);
          if (r.px < 12 || r.ink < 4.5 || r.bold < 4.5) bad.push(`${W}: the reply line's words are ${r.px}px at ${r.ink.toFixed(2)}:1, its who at ${r.bold.toFixed(2)}:1`);
          if (r.barW < 2 || r.bar < 3) bad.push(`${W}: the reply line's bar is ${r.barW}px at ${r.bar.toFixed(2)}:1`);
          if (r.x.w < 44 || r.x.h < 44) bad.push(`${W}: the reply line's cancel is ${r.x.w} by ${r.x.h}px`);
        } else if (Math.abs(g.send.l - g.area.r - g.gap) > 1 || (g.add ? Math.abs(g.add.l - g.form.l) > 0.5 || Math.abs(g.area.l - g.add.r - g.gap) > 1 || Math.abs(g.add.b - g.area.b) > 1 : Math.abs(g.area.l - g.form.l) > 0.5) || Math.abs(g.send.r - g.form.r) > 0.5) bad.push(`${W}: with no reply line ${g.add ? "the circle that adds a photo, " : ""}the field and Send are not one row across the box`);
      };
      const btn = (n) => page.locator(`[aria-controls="part-acts-${n}"]`);
      const hit = async (n) => { await btn(n).scrollIntoViewIfNeeded(); if (touch) await btn(n).tap(); else await btn(n).click(); await page.waitForTimeout(120); };
      check(await read(), "");
      /* one line at a time: a tap on a shut line opens it and shuts the open one, and amb:line says so */
      await page.evaluate(() => { self.__lines = []; document.addEventListener("amb:line", (e) => self.__lines.push((e.target.getAttribute("aria-controls") || "") + ":" + e.detail.open)); });
      await hit(1);
      let g = await read();
      check(g, " (the first line tapped)");
      const ex = (n) => g.lines.find((l) => l.id === "part-acts-" + n).expanded;
      if (ex(1) !== "true" || ex(2) !== "false") bad.push(`${K}: a tap on the first line left it ${ex(1)} and the open line ${ex(2)}`);
      const heard = await page.evaluate(() => self.__lines.join(" "));
      if (!/part-acts-2:false/.test(heard) || !/part-acts-1:true/.test(heard)) bad.push(`${K}: amb:line said "${heard}", not the second line shut and the first opened`);
      /* a tap beside an open menu (on the thread's day, which acts on nothing) shuts it, as the press begins */
      await page.evaluate(() => { const d = document.getElementById("part-acts-1").closest(".amb-thread").querySelector(".amb-thread__day"); d.scrollIntoView({ block: "center" }); });
      { const d = page.locator("#part-acts-1 >> xpath=ancestor::ol[1]/li[contains(@class,'amb-thread__day')]").first(); if (touch) await d.tap(); else await d.click(); await page.waitForTimeout(80); }
      if ((await btn(1).getAttribute("aria-expanded")) !== "false") bad.push(`${K}: a tap beside the open line did not shut it`);
      await hit(3);
      g = await read();
      check(g, " (the third line tapped)");
      /* Escape from one of its acts shuts it and gives the focus back to its words; Enter opens it again; a second tap shuts it */
      await page.locator("#part-acts-3 > .amb-menu__item").first().focus(); await page.keyboard.press("Escape"); await page.waitForTimeout(80);
      const esc = await page.evaluate(() => { const b = document.querySelector('[aria-controls="part-acts-3"]'); return { ex: b.getAttribute("aria-expanded"), hidden: document.getElementById("part-acts-3").hidden, focus: document.activeElement === b }; });
      if (esc.ex !== "false" || !esc.hidden || !esc.focus) bad.push(`${K}: Escape left the line ${esc.ex}, its acts ${esc.hidden ? "hidden" : "shown"}, the focus ${esc.focus ? "on its words" : "elsewhere"}`);
      await page.keyboard.press("Enter"); await page.waitForTimeout(80);
      if ((await btn(3).getAttribute("aria-expanded")) !== "true") bad.push(`${K}: Enter on a line's words did not open it`);
      await hit(3);
      if ((await btn(3).getAttribute("aria-expanded")) !== "false" || !(await page.evaluate(() => document.getElementById("part-acts-3").hidden))) bad.push(`${K}: a second tap did not shut the line`);
      /* a short line is still 44px wide; a long quote and a long reply line stay one line, inside their boxes; acts that wrap in my
         line keep to its end; and nothing goes sideways */
      await page.evaluate((LONG) => {
        const th = document.getElementById("part-acts-1").closest(".amb-thread"), q = th.querySelectorAll(".amb-msg__quote-text");
        q.forEach((x) => { x.textContent = LONG; });
        document.querySelector('[aria-controls="part-acts-1"]').textContent = "1";
        [...document.querySelectorAll(".amb-compose")].find((f) => th.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING).querySelector(".amb-compose__ref-text").lastChild.textContent = " " + LONG;
        const acts = document.getElementById("part-acts-3");
        for (const word of ["Pin", "Forward", "Select", "Report"]) { const b = acts.querySelector(".amb-menu__item").cloneNode(true); b.textContent = word; acts.append(b); }
      }, LONG);
      await hit(3);
      if ((await btn(3).getAttribute("aria-expanded")) !== "true") bad.push(`${K}: a third tap did not open the line again`);
      check(await read(), " (long quotes, a short line)");
      /* an app's bare button rule moves nothing */
      await page.evaluate(() => new Promise((done) => { const b = document.createElement("button"); b.id = "probe-bare"; b.type = "button"; b.textContent = "x"; document.body.append(b); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "./consumer-button.css"; l.onload = done; l.onerror = done; document.head.append(l); }));
      await page.waitForTimeout(80);
      g = await read();
      if (g.bare !== "2px") bad.push(`${K}: the app's button rule did not reach a bare button (letter-spacing ${g.bare})`);
      check(g, " (an app's button rule)");
      /* with no reply line the field and Send are one row, as before */
      await page.evaluate(() => { const th = document.getElementById("part-acts-1").closest(".amb-thread"); [...document.querySelectorAll(".amb-compose")].find((f) => th.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING).querySelector(".amb-compose__ref").remove(); });
      check(await read(), " (no reply line)");
      /* Escape and the layers (the review of 0.7.60): an app's listener on the thread and on the document reads the Escape prevented */
      await page.evaluate(() => {
        const th = document.getElementById("part-acts-1").closest(".amb-thread");
        self.__esc = [];
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") self.__esc.push("doc:" + e.defaultPrevented); });
        th.addEventListener("keydown", (e) => { if (e.key === "Escape") self.__esc.push("thread:" + e.defaultPrevented); });
        const d = document.createElement("dialog"); d.className = "amb-sheet"; d.id = "probe-sheet"; d.setAttribute("aria-label", "A thread in a sheet");
        const c = th.cloneNode(true);
        c.querySelectorAll("[aria-controls]").forEach((b) => { b.setAttribute("aria-controls", "sheet-" + b.getAttribute("aria-controls")); b.setAttribute("aria-expanded", "false"); });
        c.querySelectorAll(".amb-msg__acts[id]").forEach((a) => { a.id = "sheet-" + a.id; a.hidden = true; });
        d.append(c);
        document.getElementById("sheet-actions").after(d);
      });
      const escOf = () => page.evaluate(() => self.__esc.splice(0));
      const lineOf = (id) => page.evaluate((id) => { const b = document.querySelector(`[aria-controls="${id}"]`); return { ex: b.getAttribute("aria-expanded"), shown: !document.getElementById(id).hidden, focus: document.activeElement === b, open: document.getElementById("probe-sheet").open }; }, id);
      if ((await btn(3).getAttribute("aria-expanded")) !== "true") await hit(3);
      await page.locator("#part-acts-3 > .amb-menu__item").first().focus(); await page.keyboard.press("Escape"); await page.waitForTimeout(80);
      let heardE = (await escOf()).join(" ");
      if (heardE !== "thread:true doc:true") bad.push(`${K}: an Escape that shut a line on the page was heard as "${heardE}", not prevented on the thread and the document`);
      /* in a sheet: the first Escape shuts the line and the sheet stays, the second shuts the sheet */
      await page.evaluate(() => document.getElementById("probe-sheet").showModal()); await page.waitForTimeout(80);
      const sb = page.locator('[aria-controls="sheet-part-acts-2"]');
      if (touch) await sb.tap(); else await sb.click();
      await page.waitForTimeout(80);
      await page.locator("#sheet-part-acts-2 > .amb-menu__item").first().focus(); await page.keyboard.press("Escape"); await page.waitForTimeout(80);
      let st = await lineOf("sheet-part-acts-2");
      if (st.ex !== "false" || st.shown || !st.focus || !st.open) bad.push(`${K}: Escape in a sheet left its line ${st.ex}, the focus ${st.focus ? "on its words" : "elsewhere"}, and the sheet ${st.open ? "open" : "shut"}`);
      await page.keyboard.press("Escape"); await page.waitForTimeout(80);
      if ((await lineOf("sheet-part-acts-2")).open) bad.push(`${K}: a second Escape did not shut the sheet`);
      /* a browser that asks the sheet to shut after that Escape is told no, and only then */
      await page.evaluate(() => document.getElementById("probe-sheet").showModal()); await page.waitForTimeout(80);
      if (touch) await sb.tap(); else await sb.click();
      await page.waitForTimeout(80);
      const asked = await page.evaluate(() => new Promise((done) => {
        const d = document.getElementById("probe-sheet"), act = document.querySelector("#sheet-part-acts-2 > .amb-menu__item");
        act.focus(); act.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        const c1 = new Event("cancel", { cancelable: true }); d.dispatchEvent(c1);
        setTimeout(() => { const c2 = new Event("cancel", { cancelable: true }); d.dispatchEvent(c2); done([c1.defaultPrevented, c2.defaultPrevented]); }, 20);
      }));
      if (asked[0] !== true || asked[1] !== false) bad.push(`${K}: a sheet asked to shut straight after an Escape that shut its line was told ${asked[0] ? "no" : "yes"}, and later ${asked[1] ? "no" : "yes"}`);
      /* a sheet that shuts takes its open line with it */
      if (touch) await sb.tap(); else await sb.click();
      await page.waitForTimeout(80);
      await page.evaluate(() => document.getElementById("probe-sheet").close()); await page.waitForTimeout(80);
      if ((await lineOf("sheet-part-acts-2")).ex !== "false") bad.push(`${K}: a sheet shut by the app left its line open`);
      /* a line on the page behind a sheet its act opened is left open, and the act takes the focus back */
      if ((await btn(3).getAttribute("aria-expanded")) !== "true") await hit(3);
      await escOf();
      await page.evaluate(() => { const a = document.querySelector("#part-acts-3 > .amb-menu__item:not([data-amb-to])"); a.addEventListener("click", () => document.getElementById("probe-sheet").showModal(), { once: true }); a.focus(); });
      await page.keyboard.press("Enter"); await page.waitForTimeout(80);
      await page.keyboard.press("Escape"); await page.waitForTimeout(120);
      const behind = await page.evaluate(() => ({ open: document.getElementById("probe-sheet").open, ex: document.querySelector('[aria-controls="part-acts-3"]').getAttribute("aria-expanded"), focus: document.activeElement === document.querySelector("#part-acts-3 > .amb-menu__item:not([data-amb-to])") }));
      heardE = (await escOf()).join(" ");
      if (behind.open || behind.ex !== "true" || !behind.focus || !/doc:false/.test(heardE)) bad.push(`${K}: Escape in a sheet opened by a line's act left the sheet ${behind.open ? "open" : "shut"}, the line behind ${behind.ex}, the focus ${behind.focus ? "on the act" : "elsewhere"}, heard "${heardE}"`);
      /* a line not drawn takes no Escape */
      await page.evaluate(() => { document.getElementById("part-acts-1").closest(".amb-thread").hidden = true; document.activeElement.blur(); });
      await page.keyboard.press("Escape"); await page.waitForTimeout(80);
      heardE = (await escOf()).join(" ");
      const unseen = await page.evaluate(() => { const th = document.getElementById("part-acts-1").closest(".amb-thread"); th.hidden = false; return document.querySelector('[aria-controls="part-acts-3"]').getAttribute("aria-expanded"); });
      if (heardE !== "doc:false" || unseen !== "true") bad.push(`${K}: an Escape with the open line's thread hidden was heard as "${heardE}" and left the line ${unseen}`);
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
      seen.push(K);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  for (const [kit, br] of kits) if (kit === "webkit") await br.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.60's thread parts: days, quotes, a line that opens its acts and the box's reply line, ${seen.length} views${ok ? "" : "\n        " + bad.slice(0, 14).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.60's thread parts", seen, pass: ok, bad });
}
/* ---- end of 0.7.60's thread parts ---- */
/* ---- 0.7.61's thread parts ---- Seen and its ticks, the reactions under a line, the row to choose one from and Delete, read on the
   Parts' thread in the shooting browser at 320 and 390 by touch and 1180 by mouse, light and dark, at 390 under forced colours and at 390
   with the text at 200%:
   each tick drawn (pixels in the word's own colour, two strokes for Seen) 2px before its word and centred on it; Seen in a colour of
   its own beside Sent's, 4.5:1 on the ground it stands on, the ticks 3:1; each reaction to choose 44px each way by hit test, the row
   inside the line's acts, wrapping where six do not fit and keeping to the line's side; the one chosen inside a 2px ring 3:1 on the
   well and on the ground (Highlight under forced colours), the rest with none; the reactions under a line at its own side, under the
   meta, 12px or more; Edited before the time and read; Delete last at my line's end; and Escape from a reaction shuts its line.
   The review of 0.7.61: the ticks a third larger than the word at every text size; Seen's two ticks hold 1.4 times Sent's one in pixels;
   the keyboard's ring on a reaction is the ink, never the chosen one's accent; under forced colours a reaction not chosen has a 1px edge.
   Since 0.7.68 the acts are a menu over the thread: the row of reactions is its first row, edge to edge (each row of it from the menu's
   start, and from its end where it holds more than one), Delete its last row, and an open line is shut before the next is tapped, since
   its menu may cover it. */
if (look("0.7.61's thread parts")) {
  const bad = [], seen = [], ticks = {};
  const views = [[320, true, "light", false], [320, true, "dark", false], [390, true, "light", false], [390, true, "dark", false], [1180, false, "light", false], [1180, false, "dark", false], [390, true, "light", true], [390, true, "dark", true], [390, true, "light", false, true]];
  for (const [width, touch, scheme, forced, big] of views) {
    const K = `${width} ${scheme}${forced ? " forced colours" : ""}${big ? " 200% text" : ""}`;
    const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: touch, forcedColors: forced ? "active" : "none" }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      await page.evaluate((big) => { const t = document.getElementById("top"); if (t) t.style.scrollBehavior = "auto"; document.documentElement.style.scrollBehavior = "auto"; if (big) document.documentElement.style.fontSize = "200%"; }, !!big);
      if (big) await page.waitForTimeout(150);
      const tap = async (sel) => {
        const open = await page.evaluate((sel) => { const t = document.querySelector(sel), o = document.querySelector('.amb-msg__text[aria-controls][aria-expanded="true"]'); return o && o !== t ? o.getAttribute("aria-controls") : null; }, sel);
        if (open) { const o = page.locator(`[aria-controls="${open}"]`).first(); await o.scrollIntoViewIfNeeded(); if (touch) await o.tap(); else await o.click(); await page.waitForTimeout(80); }
        const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); if (touch) await l.tap(); else await l.click(); await page.waitForTimeout(120);
      };
      /* every line of the Parts' thread open in turn, read, then the next */
      const ids = await page.evaluate(() => [...document.getElementById("part-acts-1").closest(".amb-thread").querySelectorAll(":scope > .amb-msg > button.amb-msg__text")].map((b) => b.getAttribute("aria-controls")));
      const read = (id) => page.evaluate((id) => {
        const rgba = (c) => { const m = (c || "").match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number), k = /^color\(srgb/.test(c) ? 255 : 1; return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
        const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3])).concat(1);
        const ground = (el) => { const ls = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { ls.push(c); if (c[3] >= 1) break; } } let g = ls.length && ls[ls.length - 1][3] >= 1 ? ls.pop() : null; if (!g) return null; for (let i = ls.length - 1; i >= 0; i--) g = over(ls[i], g); return g; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        const ratio = (fg, bg) => { if (!bg) return 0; const f = fg[3] < 1 ? over(fg, bg) : fg, x = lum(f), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2 }; };
        const words = (e) => { const r = document.createRange(), n = [...e.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim()); if (!n) return null; r.selectNodeContents(n); const b = r.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, cy: (b.top + b.bottom) / 2 }; };
        const probe = document.createElement("span"); probe.style.color = "Highlight"; document.body.append(probe); const highlight = getComputedStyle(probe).color; probe.remove();
        const th = document.getElementById(id).closest(".amb-thread");
        const states = [...th.querySelectorAll(".amb-msg__state")].map((st, i) => {
          const svg = st.querySelector(":scope > svg"), w = words(st), g = ground(st), s = getComputedStyle(st);
          return { i, word: st.textContent.trim(), seen: st.classList.contains("is-seen"), color: s.color, weight: s.fontWeight, ink: ratio(rgba(s.color), g), px: parseFloat(s.fontSize), words: w, svg: svg ? { ...box(svg), color: getComputedStyle(svg).color, ink: ratio(rgba(getComputedStyle(svg).color), g), href: svg.querySelector("use").getAttribute("href") } : null, ground: g };
        });
        const lines = [...th.querySelectorAll(":scope > .amb-msg")].map((m) => {
          const t = m.querySelector(":scope > .amb-msg__text"), meta = m.querySelector(":scope > .amb-msg__meta"), rx = m.querySelector(":scope > .amb-msg__rx"), a = m.querySelector(":scope > .amb-msg__acts");
          const edited = [...meta.querySelectorAll(":scope > span")].find((s) => s.textContent.trim() === "Edited"), time = meta.querySelector("time");
          const out = { id: t.getAttribute("aria-controls"), mine: m.classList.contains("amb-msg--mine"), err: m.classList.contains("is-error"), open: t.getAttribute("aria-expanded") === "true", text: box(t), meta: box(meta) };
          if (edited) out.edited = { ...box(edited), time: box(time), ink: ratio(rgba(getComputedStyle(edited).color), ground(edited)), px: parseFloat(getComputedStyle(edited).fontSize) };
          if (rx) out.rx = { ...box(rx), chips: [...rx.children].map((c) => ({ ...box(c), px: parseFloat(getComputedStyle(c).fontSize), ink: ratio(rgba(getComputedStyle(c).color), ground(c)), face: words(c) })) };
          if (a && !a.hidden) {
            const row = a.querySelector(":scope > .amb-react"), pills = [...a.querySelectorAll(":scope > .amb-menu__item")];
            out.acts = { ...box(a), pills: pills.map((p) => ({ ...box(p), word: p.textContent.trim(), danger: p.classList.contains("amb-menu__item--danger"), ink: ratio(rgba(getComputedStyle(p).color), ground(p)) })) };
            if (row) out.react = { ...box(row), opts: [...row.children].map((o) => {
              const b = box(o), s = getComputedStyle(o), hits = o;
              const g = ground(o.parentElement), well = rgba(s.backgroundColor);
              return { ...b, name: o.getAttribute("aria-label"), pressed: o.getAttribute("aria-pressed") === "true", hits, ring: parseFloat(s.borderTopWidth), ringColor: s.borderTopColor, onWell: ratio(rgba(s.borderTopColor), well[3] ? over(well, g || [255, 255, 255, 1]) : g), onGround: ratio(rgba(s.borderTopColor), g), px: parseFloat(s.fontSize) };
            }) };
          }
          return out;
        });
        /* each reaction tapped where it stands in view, after every box is read: a tap at its middle and 21px from it each way lands on it */
        for (const l of lines) if (l.react) for (const x of l.react.opts) {
          const o = x.hits; o.scrollIntoView({ block: "center", inline: "nearest" });
          const b = box(o);
          x.hits = [[b.cx, b.cy], [b.cx - 21, b.cy], [b.cx + 21, b.cy], [b.cx, b.cy - 21], [b.cx, b.cy + 21]].map(([px, py]) => { const h = document.elementFromPoint(px, py); return !!h && (h === o || o.contains(h)); });
        }
        return { states, lines, highlight, sideways: document.documentElement.scrollWidth - innerWidth };
      }, id);
      const shotOf = async (b) => floodPng(await page.screenshot({ type: "png", clip: { x: Math.max(0, b.l - 1), y: Math.max(0, b.t - 1), width: b.w + 2, height: b.h + 2 } }));
      const rgbaN = (c) => { const m = (c || "").match(/[\d.]+/g); if (!m) return [0, 0, 0]; const v = m.map(Number), k = /^color\(srgb/.test(c) ? 255 : 1; return [v[0] * k, v[1] * k, v[2] * k]; };
      const near = (p, c, d) => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) + Math.abs(p[2] - c[2]) <= d;
      const done = new Set();
      for (const id of ids) {
        if ((await page.locator(`[aria-controls="${id}"]`).getAttribute("aria-expanded")) !== "true") await tap(`[aria-controls="${id}"]`);
        const g = await read(id), W = `${K} (${id} open)`;
        if (g.sideways > 0) bad.push(`${W}: the page scrolls ${g.sideways}px sideways`);
        if (!done.has("states")) {
          done.add("states");
          const seenSt = g.states.filter((s) => s.word === "Seen"), sentSt = g.states.filter((s) => s.word === "Sent");
          if (seenSt.length < 2 || sentSt.length < 1) bad.push(`${W}: ${seenSt.length} lines Seen and ${sentSt.length} Sent in the Parts' thread, not 2 and 1 or more`);
          for (const s of [...seenSt, ...sentSt]) {
            const S = `${W} ${s.word}`;
            if (!s.svg) { bad.push(`${S}: no ticks before the word`); continue; }
            if (s.svg.href !== (s.word === "Seen" ? "#amb-checks" : "#amb-check")) bad.push(`${S}: drawn with ${s.svg.href}`);
            if (s.svg.w < 12 || s.svg.h < 12) bad.push(`${S}: the ticks are ${s.svg.w.toFixed(1)} by ${s.svg.h.toFixed(1)}px`);
            if (Math.abs(s.svg.h - Math.max(16, s.px * 4 / 3)) > 0.75) bad.push(`${S}: the ticks are ${s.svg.h.toFixed(1)}px beside a word of ${s.px}px, not a third larger`);
            if (!s.words || Math.abs(s.words.l - s.svg.r - 2) > 0.75) bad.push(`${S}: the ticks stand ${s.words ? (s.words.l - s.svg.r).toFixed(1) : "?"}px before the word, not 2`);
            if (s.words && Math.abs(s.words.cy - s.svg.cy) > 1.5) bad.push(`${S}: the ticks' middle is ${(s.svg.cy - s.words.cy).toFixed(1)}px off the word's`);
            if (s.svg.color !== s.color) bad.push(`${S}: the ticks are ${s.svg.color}, the word ${s.color}`);
            if (s.ink < 4.5 || s.px < 12) bad.push(`${S}: the word is ${s.px}px at ${s.ink.toFixed(2)}:1 on its ground`);
            if (s.svg.ink < 3) bad.push(`${S}: the ticks read ${s.svg.ink.toFixed(2)}:1 on their ground`);
            if (s.weight !== "700") bad.push(`${S}: the word's weight is ${s.weight}`);
            /* the ticks as pixels: the word's colour inside their box, two strokes apart for Seen */
            const at = await page.evaluate(([id, i]) => { const svg = document.getElementById(id).closest(".amb-thread").querySelectorAll(".amb-msg__state")[i].querySelector(":scope > svg"); svg.scrollIntoView({ block: "center" }); const r = svg.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; }, [id, s.i]);
            const png = await shotOf(at), ink = rgbaN(s.color), cols = new Array(png.w).fill(0);
            let n = 0;
            for (let y = 0; y < png.h; y++) for (let x = 0; x < png.w; x++) if (near(png.at(x, y), ink, 90)) { n++; cols[x]++; }
            const half = Math.floor(png.w / 2), left = cols.slice(0, half).reduce((a, b) => a + b, 0), right = cols.slice(half).reduce((a, b) => a + b, 0);
            seen.push(`${S}: ${n} tick pixels, ${left} left and ${right} right`); (ticks[s.word] = ticks[s.word] || []).push(n);
            if (n < 24) bad.push(`${S}: ${n} pixels of the word's colour in the ticks' box: no ticks drawn`);
            else if (s.word === "Seen" && (left < 8 || right < 8)) bad.push(`${S}: the ticks' pixels stand ${left} left and ${right} right of their middle: not drawn across their box`);
          }
          if (!forced && seenSt[0] && sentSt[0] && seenSt[0].color === sentSt[0].color) bad.push(`${W}: Seen is drawn in ${seenSt[0].color}, the same as Sent: Seen is the accent`);
          if (ticks.Seen && ticks.Sent && Math.min(...ticks.Seen) < 1.4 * Math.max(...ticks.Sent)) bad.push(`${W}: Seen's ticks hold ${Math.min(...ticks.Seen)} pixels against Sent's ${Math.max(...ticks.Sent)}: not two ticks against one`);
          delete ticks.Seen; delete ticks.Sent;
        }
        for (const l of g.lines) {
          const L = `${W} ${l.id}`;
          if (l.rx && !done.has("rx " + l.id)) {
            done.add("rx " + l.id);
            if (l.rx.t < l.meta.b - 0.5 || l.rx.t - l.meta.b > 8) bad.push(`${L}: its reactions stand ${(l.rx.t - l.meta.b).toFixed(1)}px under its meta`);
            const c0 = l.rx.chips[0], cn = l.rx.chips[l.rx.chips.length - 1];
            if (l.mine ? Math.abs(cn.r - l.text.r) > 1 : Math.abs(c0.l - l.text.l) > 1) bad.push(`${L}: its reactions stand ${l.mine ? (cn.r - l.text.r).toFixed(1) + "px from the bubble's end" : (c0.l - l.text.l).toFixed(1) + "px from the bubble's start"}`);
            for (const c of l.rx.chips) {
              if (c.px < 12 || c.ink < 4.5) bad.push(`${L}: a reaction is ${c.px}px at ${c.ink.toFixed(2)}:1`);
              if (!c.face || c.face.l < c.l - 0.5 || c.face.r > c.r + 0.5) bad.push(`${L}: a reaction's emoji stands outside its chip`);
            }
          }
          if (l.edited && !done.has("edited " + l.id)) {
            done.add("edited " + l.id);
            if (l.edited.r > l.edited.time.l + 0.5 && l.edited.t === l.edited.time.t) bad.push(`${L}: Edited stands after the time`);
            if (l.edited.px < 12 || l.edited.ink < 4.5) bad.push(`${L}: Edited is ${l.edited.px}px at ${l.edited.ink.toFixed(2)}:1`);
          }
          if (l.id !== id || !l.acts) continue;
          const dn = l.acts.pills.filter((p) => p.danger);
          if (l.mine ? dn.length !== 1 || !l.acts.pills[l.acts.pills.length - 1].danger : dn.length) bad.push(`${L}: ${dn.length} danger rows, ${l.mine ? "not one, last" : "in their line"}`);
          if (dn[0] && (dn[0].ink < 4.5 || l.acts.pills.some((p) => p !== dn[0] && p.b > dn[0].t + 0.5))) bad.push(`${L}: Delete reads ${dn[0].ink.toFixed(2)}:1, or a row stands under it`);
          if (l.err) { if (l.react || !l.acts.pills[0] || l.acts.pills[0].word !== "Send again") bad.push(`${L}: a line not sent opens ${l.react ? "a row of reactions and " : ""}${l.acts.pills.map((p) => p.word).join(", ")}, not Send again first`); continue; }
          if (!l.react) { bad.push(`${L}: an open line with no row of reactions`); continue; }
          const r = l.react, o = r.opts;
          if (o.length !== 6) bad.push(`${L}: ${o.length} reactions to choose, not 6`);
          if (!l.acts.pills[0] || Math.abs(r.l - l.acts.pills[0].l) > 0.5 || Math.abs(r.r - l.acts.pills[0].r) > 0.5) bad.push(`${L}: the row of reactions is not as wide as the menu's rows`);
          if (l.acts.pills[0] && l.acts.pills[0].t < r.b - 0.5) bad.push(`${L}: an act stands beside the row of reactions, not under it`);
          const rows = [...new Set(o.map((x) => Math.round(x.t)))];
          for (const x of o) {
            const X = `${L} ${x.name}`;
            if (x.w < 44 || x.h < 44) bad.push(`${X}: ${x.w.toFixed(1)} by ${x.h.toFixed(1)}px`);
            if (x.hits.some((h) => !h)) bad.push(`${X}: a tap ${["at its middle", "21px left", "21px right", "21px up", "21px down"][x.hits.indexOf(false)]} of its middle lands elsewhere`);
            if (x.l < r.l - 0.5 || x.r > r.r + 0.5) bad.push(`${X}: stands ${Math.max(r.l - x.l, x.r - r.r).toFixed(1)}px outside the row`);
            if (x.px < 12) bad.push(`${X}: its emoji is ${x.px}px`);
            if (x.pressed) {
              if (x.ring < 2) bad.push(`${X}: chosen, inside a ring of ${x.ring}px`);
              if (forced ? x.ringColor !== g.highlight : x.onWell < 3 || x.onGround < 3) bad.push(`${X}: chosen, its ring ${forced ? x.ringColor + ", not Highlight " + g.highlight : "reads " + x.onWell.toFixed(2) + ":1 on the well and " + x.onGround.toFixed(2) + ":1 on the ground"}`);
            } else if (forced ? x.ring !== 1 : x.ring > 0) bad.push(`${X}: not chosen, and inside ${forced ? "an edge of " + x.ring + "px under forced colours, not 1px" : "a ring of " + x.ring + "px"}`);
          }
          for (const t of rows) {
            const on = o.filter((x) => Math.round(x.t) === t), first = Math.min(...on.map((x) => x.l)), last = Math.max(...on.map((x) => x.r));
            if (Math.abs(first - r.l) > 1 || (on.length > 1 && Math.abs(last - r.r) > 1)) bad.push(`${L}: a row of reactions keeps ${(first - r.l).toFixed(1)}px from the menu's start and ${(r.r - last).toFixed(1)}px from its end, not edge to edge`);
          }
          if (rows.length > 1 && 6 * Math.max(44, o[0].w) <= r.w + 0.5) bad.push(`${L}: the reactions wrap to ${rows.length} rows in a row of ${r.w.toFixed(1)}px that holds six`);
          seen.push(`${K} ${id}: ${rows.length} row${rows.length > 1 ? "s" : ""} of reactions in ${r.w.toFixed(0)}px`);
        }
      }
      /* the keyboard's ring on a reaction not chosen, beside the one chosen: the ink, 2px, never the chosen one's accent */
      if (!forced) {
        const pid = "part-acts-2";
        if ((await page.locator(`[aria-controls="${pid}"]`).getAttribute("aria-expanded")) !== "true") await tap(`[aria-controls="${pid}"]`);
        await page.locator(`#${pid} .amb-react__opt`).first().focus(); await page.keyboard.press("Tab"); await page.waitForTimeout(60);
        const fr = await page.evaluate(() => { const a = document.activeElement, row = a.closest(".amb-react"); if (!row) return null; const pr = row.querySelector('[aria-pressed="true"]'), pb = document.createElement("span"); pb.style.color = "var(--amb-ink)"; row.append(pb); const ink = getComputedStyle(pb).color; pb.remove(); const s = getComputedStyle(a); return { name: a.getAttribute("aria-label"), pressed: a.getAttribute("aria-pressed"), fv: a.matches(":focus-visible"), oc: s.outlineColor, ow: parseFloat(s.outlineWidth), os: s.outlineStyle, ink, ring: pr ? getComputedStyle(pr).borderTopColor : "" }; });
        if (!fr) bad.push(`${K}: Tab from a reaction left the row`);
        else if (fr.pressed !== "false" || !fr.fv || fr.os !== "solid" || fr.ow < 2 || fr.oc !== fr.ink || fr.oc === fr.ring) bad.push(`${K}: the keyboard on ${fr.name} (pressed ${fr.pressed}, focus-visible ${fr.fv}) draws a ${fr.ow}px ${fr.os} ring in ${fr.oc}: the ink is ${fr.ink}, the chosen ring ${fr.ring}`);
      }
      /* Escape from a reaction to choose shuts its line and gives the focus back to its words */
      const last = (await page.evaluate((ids) => ids.filter((id) => document.getElementById(id).querySelector(":scope > .amb-react")), ids)).pop();
      if ((await page.locator(`[aria-controls="${last}"]`).getAttribute("aria-expanded")) !== "true") await tap(`[aria-controls="${last}"]`);
      await page.locator(`#${last} .amb-react__opt`).first().focus(); await page.keyboard.press("Escape"); await page.waitForTimeout(80);
      const esc = await page.evaluate((id) => { const b = document.querySelector(`[aria-controls="${id}"]`); return { ex: b.getAttribute("aria-expanded"), hidden: document.getElementById(id).hidden, focus: document.activeElement === b }; }, last);
      if (esc.ex !== "false" || !esc.hidden || !esc.focus) bad.push(`${K}: Escape from a reaction left the line ${esc.ex}, the focus ${esc.focus ? "on its words" : "elsewhere"}`);
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.61's thread parts: Seen and its ticks, reactions, the row to choose one from and Delete, ${views.length} views (${seen.filter((s) => /rows /.test(s)).length} wrapped rows)${ok ? "" : "\n        " + bad.slice(0, 14).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.61's thread parts", seen, pass: ok, bad });
}
/* ---- end of 0.7.61's thread parts ---- */
/* ---- 0.7.62's photo parts ---- a photo in a thread (theirs, a wide one and a tall one, and one of mine), a photo the page cannot
   show, a photo seen large and the box's two photo parts, read in the shooting browser at 320 and 390 by touch and 1180 by mouse,
   light and dark, at 390 and 320 with the text at 200%, and on a phone held wide (568 by 320, where 55% of the window is less than
   a photo seen large, and half of it less than 20rem). The pictures are files of this origin drawn with preserveAspectRatio none,
   so they stretch as a photo would if its shape were lost.
   Each photo drawn, its own shape, as large as its room lets it up to 15rem wide and 20rem or half the window high (the wide one
   held by the width, the tall one by the height), 5px inside its bubble each way (4px and the bubble's 1px edge), so the bubble
   is the photo's width and no wider, at its line's side; the room for mine read from the thread, not its own bubble; each corner
   the bubble's own less 5, a hit 1px in from a corner of 6px or more lands off the photo, its first corner's pixel is not the
   picture, its middle and its edge are the picture's own colours, and a tap on it opens its acts. A photo smaller than its room
   (20px, served in its place at 390 light) is drawn at its own size and centred in its bubble. A photo the page cannot show is
   its glyph 8px before its words and centred on them, in their colour, the words 4.5:1 and 12px or more. The photo ready to send
   is 44px square, the picture covering it (its middle's yellow 3px in from its start and its top), its corners the thumb's, first
   in its reply line, centred on its words and 8px before them. The circle that adds a photo is 44px or more each way, a tap at its
   middle on it, drawn with the image glyph, straight before the field, on its row and 8px before it. Seen large (each photo in a
   button line opened by its View, the wide one and the tall one, theirs and mine), the sheet shows that photo (its alt), in its
   own shape, no wider than the sheet's body and no taller than 55% of the window, centred, with nothing under it, the sheet not
   scrolling, its corners the thumb's, its middle and its edge the picture's own colours and its corner not. */
if (look("0.7.62's photo parts")) {
  const bad = [], seen = [];
  const views = [[320, 844, true, "light"], [320, 844, true, "dark"], [390, 844, true, "light"], [390, 844, true, "dark"], [1180, 820, false, "light"], [1180, 820, false, "dark"], [390, 844, true, "light", true], [320, 844, true, "light", true], [568, 320, true, "light"]];
  const BLUE = [42, 111, 151], YELLOW = [242, 193, 78], DISC = [31, 58, 95];
  const near = (p, c, d) => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) + Math.abs(p[2] - c[2]) <= d;
  for (const [width, height, touch, scheme, big] of views) {
    const K = `${width} by ${height} ${scheme}${big ? " 200% text" : ""}`;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      await page.evaluate((big) => { const t = document.getElementById("top"); if (t) t.style.scrollBehavior = "auto"; document.documentElement.style.scrollBehavior = "auto"; if (big) document.documentElement.style.fontSize = "200%"; }, !!big);
      await page.waitForFunction(() => [...document.querySelectorAll("img.amb-msg__pic, img.amb-sheet__pic, img.amb-compose__ref-pic")].every((i) => i.complete), null, { timeout: 5000 });
      await page.waitForTimeout(big ? 150 : 50);
      const tap = async (sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); if (touch) await l.tap(); else await l.click(); await page.waitForTimeout(120); };
      /* an element's pixels, decoded: the box set in the middle of the window first, so nothing that floats stands over it */
      const pixels = async (sel, i = 0) => {
        const at = await page.evaluate(([sel, i]) => { const e = document.querySelectorAll(sel)[i]; e.scrollIntoView({ block: "center", inline: "nearest" }); const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; }, [sel, i]);
        if (at.t < 0 || at.t + at.h > height || at.l < 0 || at.l + at.w > width) return null;
        const png = floodPng(await page.screenshot({ type: "png", clip: { x: at.l, y: at.t, width: at.w, height: at.h } }));
        return { at: (x, y) => png.at(x * png.w / at.w, y * png.h / at.h), w: at.w, h: at.h };
      };
      const tokens = await page.evaluate(() => { const s = getComputedStyle(document.documentElement); return { root: parseFloat(s.fontSize), lg: parseFloat(s.getPropertyValue("--amb-radius-lg")), thumb: parseFloat(s.getPropertyValue("--amb-radius-thumb")), gap: parseFloat(s.getPropertyValue("--amb-space-2")) }; });
      /* (1) each photo in its line */
      const photos = await page.evaluate(() => {
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        return [...document.querySelectorAll(".amb-msg__text > img.amb-msg__pic")].map((img, i) => {
          const t = img.parentElement, th = t.closest(".amb-thread"), ts = getComputedStyle(th), root = parseFloat(getComputedStyle(document.documentElement).fontSize); img.scrollIntoView({ block: "center" });
          const b = box(img), tb = box(t), c = (x, y) => { const h = document.elementFromPoint(x, y); return h === img ? "photo" : h === t ? "bubble" : h ? h.tagName.toLowerCase() + "." + h.className : "away"; };
          const rad = (e) => ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((k) => parseFloat(getComputedStyle(e)["border" + k + "Radius"]));
          return { i, id: t.getAttribute("aria-controls"), alt: img.alt, button: t.tagName === "BUTTON", room: Math.min(0.85 * (th.clientWidth - parseFloat(ts.paddingLeft) - parseFloat(ts.paddingRight)), 32 * root), edges: [th.getBoundingClientRect().left + th.clientLeft + parseFloat(ts.paddingLeft), th.getBoundingClientRect().left + th.clientLeft + th.clientWidth - parseFloat(ts.paddingRight)], mine: t.parentElement.classList.contains("amb-msg--mine"), img: b, text: tb, msg: box(t.parentElement), nat: [img.naturalWidth, img.naturalHeight], drawn: img.complete && img.naturalWidth > 0, radii: rad(img), bubble: rad(t),
            corner: [c(b.l + 1, b.t + 1), c(b.r - 1, b.t + 1), c(b.r - 1, b.b - 1), c(b.l + 1, b.b - 1)], middle: c(b.l + b.w / 2, b.t + b.h / 2) };
        });
      });
      if (photos.length < 4 || !photos.some((p) => p.mine) || !photos.some((p) => !p.button)) bad.push(`${K}: ${photos.length} photos in lines, ${photos.filter((p) => p.mine).length} of mine and ${photos.filter((p) => !p.button).length} in a line that opens nothing, not 4 or more with one of each`);
      for (const p of photos) {
        const P = `${K} photo ${p.i + 1} (${p.nat.join(" by ")}${p.mine ? ", mine" : ""})`;
        if (!p.drawn) { bad.push(`${P}: not drawn`); continue; }
        const maxW = Math.min(15 * tokens.root, p.room - 10), maxH = Math.min(20 * tokens.root, height / 2), s = Math.min(1, maxW / p.nat[0], maxH / p.nat[1]), ew = p.nat[0] * s, eh = p.nat[1] * s;
        seen.push(`${P}: ${p.img.w.toFixed(1)} by ${p.img.h.toFixed(1)}px in a bubble of ${p.text.w.toFixed(1)}, its line's room ${p.room.toFixed(1)}`);
        if (Math.abs(p.img.w - ew) > 0.75 || Math.abs(p.img.h - eh) > 0.75) bad.push(`${P}: drawn ${p.img.w.toFixed(1)} by ${p.img.h.toFixed(1)}px, not ${ew.toFixed(1)} by ${eh.toFixed(1)} (its shape, up to 15rem by 20rem or half the window, and its line's room)`);
        if (Math.abs(p.img.w / p.img.h - p.nat[0] / p.nat[1]) > 0.01 * p.nat[0] / p.nat[1]) bad.push(`${P}: drawn at ${(p.img.w / p.img.h).toFixed(3)}, not its own shape ${(p.nat[0] / p.nat[1]).toFixed(3)}`);
        const ins = [p.img.l - p.text.l, p.img.t - p.text.t, p.text.r - p.img.r, p.text.b - p.img.b];
        if (ins.some((v) => Math.abs(v - 5) > 0.5)) bad.push(`${P}: stands ${ins.map((v) => v.toFixed(1)).join(", ")}px inside its bubble (start, top, end, foot), not 5 each way`);
        if (p.mine ? Math.abs(p.text.r - p.edges[1]) > 0.5 : Math.abs(p.text.l - p.edges[0]) > 0.5) bad.push(`${P}: its bubble stands ${p.mine ? (p.edges[1] - p.text.r).toFixed(1) + "px from the thread's end" : (p.text.l - p.edges[0]).toFixed(1) + "px from the thread's start"}`);
        if (p.radii.some((r, k) => Math.abs(r - (p.bubble[k] - 5)) > 0.25)) bad.push(`${P}: its corners are ${p.radii.join(", ")}px in a bubble of ${p.bubble.join(", ")}: not each the bubble's less 5`);
        /* a hit 1px in from each corner whose round is 6px or more (a smaller round is read by its computed value alone) */
        if (p.corner.some((c, k) => c === "photo" && p.radii[k] >= 6)) bad.push(`${P}: a hit 1px in from its corners (${p.radii.join(", ")}px) lands on ${p.corner.join(", ")}: a corner not rounded`);
        if (p.middle !== "photo") bad.push(`${P}: a hit at its middle lands on ${p.middle}`);
        const px = await pixels(".amb-msg__text > img.amb-msg__pic", p.i), wide = p.nat[0] > p.nat[1];
        if (!px) { seen.push(`${P}: taller than the window, its pixels not read`); continue; }
        const mid = px.at(px.w / 2, px.h / 2), edge = wide ? px.at(Math.min(8, px.w * 0.1), px.h / 2) : px.at(px.w / 2, Math.min(8, px.h * 0.1)), cor = px.at(0.5, 0.5);
        if (!near(mid, DISC, 40)) bad.push(`${P}: its middle is rgb(${mid.join(",")}), not the picture's disc`);
        if (!near(edge, BLUE, 40)) bad.push(`${P}: near its ${wide ? "start" : "top"} rgb(${edge.join(",")}), not the picture's blue: not drawn to its edge`);
        if (near(cor, BLUE, 60)) bad.push(`${P}: its first corner's pixel is rgb(${cor.join(",")}), the picture's blue: the corner not rounded`);
      }
      /* a picture smaller than the bubble's least width (20px against a line's 44px tap less its 5px each side) stands in its
         middle: a line added to the photo thread, its picture a file of this origin served by the audit, at 390 light alone */
      if (width === 390 && scheme === "light" && !big) {
        await page.route("**/photo-small.svg", (r) => r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" preserveAspectRatio="none"><rect width="20" height="20" fill="#2a6f97"/></svg>' }));
        const small = await page.evaluate(async () => {
          const th = document.querySelector('.amb-thread[aria-label="Photos from Harbour Mart"]'), li = document.createElement("li");
          li.className = "amb-msg"; li.innerHTML = '<button type="button" class="amb-msg__text" aria-expanded="false"><img class="amb-msg__pic" src="./photo-small.svg" alt="Photo from Harbour Mart, 14:30"></button><p class="amb-msg__meta"><span>Harbour Mart</span><time datetime="2026-11-14T14:30">14:30</time></p>';
          th.append(li); const img = li.querySelector("img"); await img.decode(); const t = li.firstElementChild.getBoundingClientRect(), r = img.getBoundingClientRect(); li.remove();
          return { w: r.width, sides: [r.left - t.left, t.right - r.right] };
        });
        seen.push(`${K} a photo of 20px: ${small.w}px wide, ${small.sides.map((v) => v.toFixed(1)).join(" and ")}px from its bubble's sides`);
        if (Math.abs(small.w - 20) > 0.5 || Math.abs(small.sides[0] - small.sides[1]) > 0.5) bad.push(`${K} a photo of 20px: drawn ${small.w}px wide, ${small.sides.map((v) => v.toFixed(1)).join(" and ")}px from its bubble's sides: not in its middle`);
      }
      /* a tap on a photo opens its acts */
      const first = photos.find((p) => p.button && !p.mine);
      if (first) {
        await tap(`[aria-controls="${first.id}"]`);
        const ex = await page.locator(`[aria-controls="${first.id}"]`).getAttribute("aria-expanded"), shown = await page.evaluate((id) => !document.getElementById(id).hidden, first.id);
        if (ex !== "true" || !shown) bad.push(`${K}: a tap on the first photo left its line ${ex}, its acts ${shown ? "shown" : "hidden"}`);
      }
      /* (2) a photo the page cannot show */
      const none = await page.evaluate(() => {
        const rgba = (c) => { const m = (c || "").match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number), k = /^color\(srgb/.test(c) ? 255 : 1; return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
        const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3])).concat(1);
        const ground = (el) => { const ls = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { ls.push(c); if (c[3] >= 1) break; } } let g = ls.length && ls[ls.length - 1][3] >= 1 ? ls.pop() : null; if (!g) return null; for (let i = ls.length - 1; i >= 0; i--) g = over(ls[i], g); return g; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        const ratio = (fg, bg) => { if (!bg) return 0; const f = fg[3] < 1 ? over(fg, bg) : fg, x = lum(f), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        /* a line's own words only: since 0.7.70 a cell of an album may be one, its glyph over its word, read by that version's audit */
        return [...document.querySelectorAll(".amb-msg__text > .amb-msg__pic--none")].map((n) => {
          n.scrollIntoView({ block: "center" });
          const svg = n.querySelector(":scope > svg"), r = document.createRange(), tn = [...n.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim());
          r.selectNodeContents(tn); const w = r.getBoundingClientRect(), s = svg.getBoundingClientRect(), cs = getComputedStyle(n);
          return { href: svg.querySelector("use").getAttribute("href"), svg: { l: s.left, r: s.right, w: s.width, h: s.height, cy: (s.top + s.bottom) / 2, color: getComputedStyle(svg).color }, words: { l: w.left, cy: (w.top + w.bottom) / 2, lines: r.getClientRects().length }, color: cs.color, px: parseFloat(cs.fontSize), ink: ratio(rgba(cs.color), ground(n)) };
        });
      });
      if (!none.length) bad.push(`${K}: no photo the page cannot show`);
      for (const [i, n] of none.entries()) {
        const N = `${K} the photo not shown ${i + 1}`;
        seen.push(`${N}: its glyph ${n.svg.w.toFixed(0)}px, ${(n.words.l - n.svg.r).toFixed(1)}px before its words on ${n.words.lines} line${n.words.lines > 1 ? "s" : ""}`);
        if (!["#amb-lock", "#amb-image"].includes(n.href)) bad.push(`${N}: drawn with ${n.href}`);
        if (n.svg.w < 16 || Math.abs(n.svg.w - n.svg.h) > 0.5) bad.push(`${N}: its glyph is ${n.svg.w.toFixed(1)} by ${n.svg.h.toFixed(1)}px`);
        if (Math.abs(n.words.l - n.svg.r - tokens.gap) > 0.75) bad.push(`${N}: its glyph stands ${(n.words.l - n.svg.r).toFixed(1)}px before its words, not ${tokens.gap}`);
        if (Math.abs(n.words.cy - n.svg.cy) > 1.5) bad.push(`${N}: its glyph's middle is ${(n.svg.cy - n.words.cy).toFixed(1)}px off its words'`);
        if (n.svg.color !== n.color) bad.push(`${N}: its glyph is ${n.svg.color}, its words ${n.color}`);
        if (n.px < 12 || n.ink < 4.5) bad.push(`${N}: its words are ${n.px}px at ${n.ink.toFixed(2)}:1`);
      }
      /* (3) the box: the photo ready to send, and the circle that adds one */
      const box = await page.evaluate(() => {
        const bx = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, cy: (r.top + r.bottom) / 2 }; };
        const pic = document.querySelector("img.amb-compose__ref-pic"); pic.scrollIntoView({ block: "center" });
        const ref = pic.parentElement, txt = bx(ref.querySelector(".amb-compose__ref-text")), pr = bx(pic), h = document.elementFromPoint(pr.l + 1, pr.t + 1);
        /* the circle that opens a menu of what a box attaches (0.7.72) is read by its own audit */
        const adds = [...document.querySelectorAll(".amb-compose__add")].filter((a) => !a.parentElement.classList.contains("amb-menu-at") && !a.hidden).map((a) => {
          a.scrollIntoView({ block: "center" });
          const b = bx(a), f = a.nextElementSibling, hit = document.elementFromPoint(b.l + b.w / 2, b.t + b.h / 2);
          return { b, field: f && f.matches("textarea.amb-input") ? bx(f) : null, hit: !!hit && (hit === a || a.contains(hit)), href: (a.querySelector("use") || { getAttribute: () => "" }).getAttribute("href") };
        });
        return { pic: pr, first: ref.firstElementChild === pic, txt, radius: parseFloat(getComputedStyle(pic).borderTopLeftRadius), corner: h === pic ? "photo" : h ? h.tagName.toLowerCase() : "nothing", adds };
      });
      const R = `${K} the photo ready to send`;
      if (Math.abs(box.pic.w - 44) > 0.5 || Math.abs(box.pic.h - 44) > 0.5) bad.push(`${R}: ${box.pic.w.toFixed(1)} by ${box.pic.h.toFixed(1)}px, not 44 square`);
      if (!box.first) bad.push(`${R}: not first in its reply line`);
      if (Math.abs(box.pic.cy - box.txt.cy) > 1) bad.push(`${R}: its middle is ${(box.pic.cy - box.txt.cy).toFixed(1)}px off its words'`);
      if (Math.abs(box.txt.l - box.pic.r - tokens.gap) > 0.75) bad.push(`${R}: its words stand ${(box.txt.l - box.pic.r).toFixed(1)}px after it, not ${tokens.gap}`);
      if (Math.abs(box.radius - tokens.thumb) > 0.25 || box.corner === "photo") bad.push(`${R}: its corners are ${box.radius}px, a hit 1px in lands on the ${box.corner}`);
      {
        const px = await pixels("img.amb-compose__ref-pic"), mid = px.at(px.w / 2, px.h / 2), start = px.at(3, px.h / 2), top = px.at(px.w / 2, 3);
        if (!near(mid, DISC, 40)) bad.push(`${R}: its middle is rgb(${mid.join(",")}), not the picture's disc`);
        if (!near(start, YELLOW, 50)) bad.push(`${R}: 3px in from its start rgb(${start.join(",")}), not the yellow of the picture's middle: not covered`);
        if (!near(top, YELLOW, 50)) bad.push(`${R}: 3px under its top rgb(${top.join(",")}), not the picture: not covered`);
      }
      if (box.adds.length < 2) bad.push(`${K}: ${box.adds.length} circles that add a photo, not 2 or more`);
      for (const [i, a] of box.adds.entries()) {
        const A = `${K} the circle that adds a photo ${i + 1}`;
        if (a.b.w < 44 || a.b.h < 44) bad.push(`${A}: ${a.b.w.toFixed(1)} by ${a.b.h.toFixed(1)}px`);
        if (!a.hit) bad.push(`${A}: a tap at its middle lands elsewhere`);
        if (a.href !== "#amb-image") bad.push(`${A}: drawn with ${a.href}`);
        if (!a.field) { bad.push(`${A}: not straight before the field`); continue; }
        if (Math.abs(a.field.l - a.b.r - tokens.gap) > 0.75 || Math.abs(a.field.b - a.b.b) > 0.75) bad.push(`${A}: ends ${(a.field.l - a.b.r).toFixed(1)}px before the field, its foot ${(a.b.b - a.field.b).toFixed(1)}px off the field's: not on its row`);
      }
      /* (4) seen large: each photo's View in turn (a wide one and a tall one, theirs and mine), in its sheet, the same photo */
      for (const p of photos.filter((p) => p.button)) {
        const target = await page.locator(`#${p.id} [data-amb-open]`).first().getAttribute("data-amb-open");
        if ((await page.locator(`[aria-controls="${p.id}"]`).getAttribute("aria-expanded")) !== "true") await tap(`[aria-controls="${p.id}"]`);
        await tap(`#${p.id} [data-amb-open]`); await page.waitForTimeout(200);
        const sh = await page.evaluate((target) => {
          const d = document.getElementById(target), img = d.querySelector("img.amb-sheet__pic"), body = img.parentElement, r = img.getBoundingClientRect(), br = body.getBoundingClientRect(), bs = getComputedStyle(body);
          const c = (x, y) => { const h = document.elementFromPoint(x, y); return h === img ? "photo" : h === body ? "body" : h ? h.tagName.toLowerCase() : "nothing"; };
          const inL = br.left + parseFloat(bs.borderLeftWidth) + parseFloat(bs.paddingLeft), inR = br.right - parseFloat(bs.borderRightWidth) - parseFloat(bs.paddingRight);
          return { open: d.open, l: r.left, t: r.top, w: r.width, h: r.height, nat: [img.naturalWidth, img.naturalHeight], cw: inR - inL, sides: [r.left - inL, inR - r.right], foot: br.bottom - parseFloat(bs.paddingBottom) - parseFloat(bs.borderBottomWidth) - r.bottom, ih: innerHeight, scroll: d.scrollHeight - d.clientHeight, radius: parseFloat(getComputedStyle(img).borderTopLeftRadius), corner: c(r.left + 1, r.top + 1), alt: img.alt };
        }, target);
        const S = `${K} photo ${p.i + 1} seen large`;
        if (!sh.open) { bad.push(`${S}: View did not open its sheet`); continue; }
        if (sh.alt !== p.alt) bad.push(`${S}: its sheet shows "${sh.alt}", not the line's "${p.alt}"`);
        const cap = 0.55 * sh.ih, sc = Math.min(1, sh.cw / sh.nat[0], cap / sh.nat[1]), ew = sh.nat[0] * sc, eh = sh.nat[1] * sc;
        seen.push(`${S}: ${sh.w.toFixed(1)} by ${sh.h.toFixed(1)}px in a body of ${sh.cw.toFixed(1)}, 55% of the window ${cap.toFixed(1)}, the sheet scrolling ${sh.scroll}px`);
        if (Math.abs(sh.w - ew) > 0.75 || Math.abs(sh.h - eh) > 0.75) bad.push(`${S}: ${sh.w.toFixed(1)} by ${sh.h.toFixed(1)}px, not ${ew.toFixed(1)} by ${eh.toFixed(1)} (its own shape, as wide as its body of ${sh.cw.toFixed(1)} and no taller than ${cap.toFixed(1)})`);
        if (Math.abs(sh.sides[0] - sh.sides[1]) > 1) bad.push(`${S}: stands ${sh.sides.map((v) => v.toFixed(1)).join(" and ")}px from its body's sides, not in its middle`);
        if (Math.abs(sh.foot) > 0.75) bad.push(`${S}: ${sh.foot.toFixed(1)}px stand under it in its body`);
        if (sh.scroll > 1) bad.push(`${S}: its sheet scrolls ${sh.scroll}px`);
        if (Math.abs(sh.radius - tokens.thumb) > 0.25 || sh.corner === "photo") bad.push(`${S}: its corners are ${sh.radius}px, a hit 1px in lands on the ${sh.corner}`);
        const px = await pixels(`#${target} img.amb-sheet__pic`), wide = sh.nat[0] > sh.nat[1];
        if (!px) bad.push(`${S}: not wholly in the window`);
        else {
          const mid = px.at(px.w / 2, px.h / 2), edge = wide ? px.at(4, px.h / 2) : px.at(px.w / 2, 4), cor = px.at(0.5, 0.5);
          if (!near(mid, DISC, 40)) bad.push(`${S}: its middle is rgb(${mid.join(",")}), not the picture's disc`);
          if (!near(edge, BLUE, 40)) bad.push(`${S}: 4px in from its ${wide ? "start" : "top"} rgb(${edge.join(",")}), not the picture's blue: not drawn to its edge, or stretched`);
          if (near(cor, BLUE, 60)) bad.push(`${S}: its first corner's pixel is the picture's blue: the corner not rounded`);
        }
        await page.keyboard.press("Escape"); await page.waitForTimeout(200);
      }
      const side = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (side > 0) bad.push(`${K}: the page scrolls ${side}px sideways`);
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.62's photo parts: a photo in its line, one the page cannot show, one seen large, one ready to send and the circle that adds one, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 14).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.62's photo parts", seen, pass: ok, bad });
}
/* ---- end of 0.7.62's photo parts ---- */
/* ---- 0.7.64's customer status ---- a customer's status (Salt Counter's): the state Closed, when it opens (a date and a time, the
   longest it says), who is signed in and the bell, read in the shooting browser at 320, 360 and 390 by touch and 1180 by mouse, and
   held to the rows of Salt Counter's phones (288, 328 and 352px at 390, where the row draws closer, 380 and 600px at 1180). Beside a
   state, who is signed in gives way first: wherever the state, the time and the end fit, the state's label is whole, the time is
   whole, the who line starts a gap after the time and takes the room left (cut where its words do not fit, whole where they do),
   and the end stands at the row's end, inside it. Where even the state, the time and the end do not fit (the 320 view's 254px row,
   and a 320px phone's 288px), the label gives way only once the who line has none left. A long username changes nothing but the who line. A status with no state (the
   Desk's) keeps its line at its own width, as before 0.7.64. */
if (look("0.7.64's customer status")) {
  const bad = [], seen = [];
  const views = [[320, true], [360, true], [390, true], [1180, false]];
  for (const [width, touch] of views) {
    const K = `${width}px`;
    const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, colorScheme: "light", hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const read = (hold, who) => page.evaluate(([hold, who]) => {
        const s = [...document.querySelectorAll(".spec-stage .amb-status")].find((x) => x.querySelector(":scope > .amb-status__state") && x.querySelector(":scope > .amb-status__text"));
        if (!s) return null;
        const name = s.querySelector(".amb-status__text > span:last-child"), was = name.textContent;
        s.style.width = hold ? hold + "px" : ""; s.style.maxWidth = hold ? "none" : "";
        if (who) name.textContent = who;
        const R = (e) => e.getBoundingClientRect(), l = s.querySelector(".amb-status__label"), tm = s.querySelector(".amb-status__time"), t = s.querySelector(".amb-status__text"), end = s.querySelector(".amb-status__end");
        const o = { row: R(s), gap: parseFloat(getComputedStyle(s).columnGap), label: [l.clientWidth, l.scrollWidth], time: [tm.clientWidth, tm.scrollWidth], timeR: R(tm).right, text: R(t), textCut: t.scrollWidth > t.clientWidth, end: R(end) };
        /* whether the state (its label whole), the time and the end fit the row with their gaps, the who line taking none */
        const need = R(s.querySelector(".amb-status__state")).width + (l.scrollWidth - l.clientWidth) + R(tm).width + o.end.width + 3 * o.gap;
        const out = { rowW: o.row.width, rowR: o.row.right, gap: o.gap, label: o.label, time: o.time, textL: o.text.left, textW: o.text.width, textCut: o.textCut, timeR: o.timeR, endR: o.end.right, endL: o.end.left, textR: o.text.right, fits: need <= o.row.width + 0.5, need };
        s.style.width = ""; s.style.maxWidth = ""; name.textContent = was;
        return out;
      }, [hold || 0, who || ""]);
      const holds = width === 390 ? [0, 288, 328, 352] : width === 1180 ? [0, 380, 600] : [0];
      for (const h of holds) {
        const P = `${K}${h ? ` held to ${h}px` : ""}`, r = await read(h);
        if (!r) { bad.push(`${P}: no customer's status in the Parts`); break; }
        seen.push(`${P}: label ${r.label.join("/")}, time ${r.time.join("/")}, who ${Math.round(r.textW)}px${r.textCut ? " cut" : ""}, end ${Math.round(r.rowR - r.endR)}px from the row's end`);
        const labelWhole = r.label[1] <= r.label[0], timeWhole = r.time[1] <= r.time[0];
        if (!timeWhole) bad.push(`${P}: the time is cut (${r.time.join(" of ")})`);
        /* a row too short for the state, the time and the end (the 320 view's 254px, a 320px phone's 288px): the label gives way, and only once the who line has nothing left */
        if (!r.fits) { seen.push(`${P}: the state, the time and the end need ${Math.round(r.need)}px of ${Math.round(r.rowW)}`); if (!labelWhole && r.textW > 1) bad.push(`${P}: the state's label is cut (${r.label.join(" of ")}) while who is signed in still has ${Math.round(r.textW)}px`); continue; }
        if (Math.abs(r.endR - r.rowR) > 1) bad.push(`${P}: the end stands ${Math.round(r.rowR - r.endR)}px from the row's end`);
        if (r.endR > r.rowR + 0.5) bad.push(`${P}: the end runs ${Math.round(r.endR - r.rowR)}px past the row`);
        if (!labelWhole) bad.push(`${P}: the state's label is cut (${r.label.join(" of ")}) though the state, the time and the end fit`);
        if (Math.abs(r.textL - (r.timeR + r.gap)) > 1) bad.push(`${P}: who is signed in starts ${Math.round(r.textL - r.timeR)}px after the time, not its ${r.gap}px gap`);
        if (Math.abs(r.textR + r.gap - r.endL) > 1) bad.push(`${P}: who is signed in ends ${Math.round(r.endL - r.textR)}px before the end, not its ${r.gap}px gap: it does not take the room left`);
        const wide = width === 1180 && (!h || h >= 600);
        if (wide && r.textCut) bad.push(`${P}: who is signed in is cut where the row has room for it`);
        if (!wide && !r.textCut) bad.push(`${P}: who is signed in is whole in a row too short for it, so the audit does not read the giving way`);
      }
      if (width === 390 || width === 1180) {
        const r = await read(width === 390 ? 352 : 380, "a-username-of-forty-characters-12345678");
        if (r && (r.label[1] > r.label[0] || r.time[1] > r.time[0] || !r.textCut || Math.abs(r.endR - r.rowR) > 1)) bad.push(`${K}, a long username: label ${r.label.join("/")}, time ${r.time.join("/")}, who ${r.textCut ? "cut" : "whole"}, end ${Math.round(r.rowR - r.endR)}px from the row's end`);
      }
      /* a status with no state keeps its line at its own width (the Desk's date and version), so what stands after the line stays beside it */
      const noState = await page.evaluate(() => {
        const s = [...document.querySelectorAll(".spec-stage .amb-status")].find((x) => x.querySelector(":scope > .amb-status__state") && x.querySelector(":scope > .amb-status__text"));
        const c = s.cloneNode(true); c.querySelector(".amb-status__state").remove(); s.after(c);
        const t = c.querySelector(".amb-status__text"), o = { basis: getComputedStyle(t).flexBasis, w: t.getBoundingClientRect().width, need: t.scrollWidth };
        c.remove(); return o;
      });
      if (noState.basis !== "auto" || (width === 1180 && Math.abs(noState.w - noState.need) > 1)) bad.push(`${K}: a status with no state gives its line a basis of ${noState.basis} and ${Math.round(noState.w)}px for ${noState.need}px of words`);
      /* the review's L3: Salt Counter's first paint, the state and its time hidden until the hours are read: the who line takes the row from
         its start to a gap before the end, and the end stays at the row's end */
      const first = await page.evaluate(() => {
        const s = [...document.querySelectorAll(".spec-stage .amb-status")].find((x) => x.querySelector(":scope > .amb-status__state") && x.querySelector(":scope > .amb-status__text"));
        const c = s.cloneNode(true); c.querySelector(".amb-status__state").hidden = true; c.querySelector(".amb-status__time").hidden = true; s.after(c);
        const R = (e) => e.getBoundingClientRect(), cs = getComputedStyle(c), row = R(c), t = R(c.querySelector(".amb-status__text")), end = R(c.querySelector(".amb-status__end"));
        const o = { start: t.left - row.left - parseFloat(cs.paddingLeft), toEnd: end.left - t.right, gap: parseFloat(cs.columnGap), endR: row.right - parseFloat(cs.paddingRight) - end.right };
        c.remove(); return o;
      });
      if (Math.abs(first.start) > 1 || Math.abs(first.toEnd - first.gap) > 1 || Math.abs(first.endR) > 1) bad.push(`${K}: with the state and its time hidden, who is signed in starts ${Math.round(first.start)}px in and ends ${Math.round(first.toEnd)}px before the end (its gap ${first.gap}px), the end ${Math.round(first.endR)}px from the row's end`);
      const side = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (side > 0) bad.push(`${K}: the page scrolls ${side}px sideways`);
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.64's customer status: who is signed in gives way before the state, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 14).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.64's customer status", seen, pass: ok, bad });
}
/* ---- end of 0.7.64's customer status ---- */
/* ---- 0.7.65's typing line and quote jump ---- the typing line under the Parts' thread and a quote that takes the reader to the line it
   answers, read in the shooting browser at 320 and 390 by touch and 1180 by mouse, light and dark, at 1180 under forced colours, and in
   WebKit at 390 by touch where it launches.
   The typing line: straight after its thread, a status, the word Typing at the caption's size and weight 600 in the second ink, 4.5:1
   on the ground it stands on, its words from the thread's start (their side), one line high, and as high with its word taken away, so
   the box under it does not move. The jump: with the line a quote answers half out of the window, a tap on the quote (not the words
   round it) leaves the quoting line's acts shut, brings the line it answers into the window, gives that line's words the focus and marks
   it: a 2px ring in the accent 2px outside its words, read as pixels (the ring's middle the accent, the gap between ring and words the
   ground, the ring 3:1 on it), on a line of theirs and on a line of mine (whose words are the accent themselves), gone 1.3 s later. Go to
   quote stands first of the five acts of the line of mine, each 44px high, and Enter on it does the same and shuts the line it came from.
   A quote whose line is not there (no line of that id, a line hidden, a day, the quoting line itself, a line of another thread) opens its
   own line's acts as any tap on the words does, and marks nothing. Under forced colours the ring is Highlight. Since 0.7.68 the acts are
   a menu over the thread, so the line the Parts open in their markup is shut first: its menu would cover the quote under it. */
if (look("0.7.65's typing line and quote jump")) {
  const bad = [], seen = [], engines = [["edge", browser]];
  let wk = null;
  try { wk = await webkit.launch(); engines.push(["webkit", wk]); } catch { seen.push("WebKit did not launch: read in the shooting browser alone"); }
  const views = [["edge", 320, true, "light"], ["edge", 390, true, "light"], ["edge", 390, true, "dark"], ["edge", 1180, false, "light"], ["edge", 1180, false, "dark"], ["edge", 1180, false, "light", true], ["webkit", 390, true, "light"]];
  const near = (p, c, d) => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) + Math.abs(p[2] - c[2]) <= d;
  for (const [eng, width, touch, scheme, forced] of views) {
    const run = engines.find((e) => e[0] === eng);
    if (!run) continue;
    const K = `${eng} ${width} ${scheme}${forced ? " forced colours" : ""}`;
    const context = await run[1].newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: touch, ...(forced ? { forcedColors: "active" } : {}) }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      await page.evaluate(() => {
        const t = document.getElementById("top"); if (t) t.style.scrollBehavior = "auto"; document.documentElement.style.scrollBehavior = "auto";
        const rgba = (c) => { const m = (c || "").match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number), k = /^color\(srgb/.test(c) ? 255 : 1; return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
        const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
        const ground = (el) => { const ls = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { ls.push(c); if (c[3] >= 1) break; } } let g = ls.length && ls[ls.length - 1][3] >= 1 ? ls.pop() : null; if (!g) return null; for (let i = ls.length - 1; i >= 0; i--) g = over(ls[i], g); return g; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        const ratio = (fg, bg) => { if (!bg) return 0; const f = fg[3] < 1 ? over(fg, bg) : fg, x = lum(f), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const words = (e) => { const n = [...e.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim()); if (!n) return null; const r = document.createRange(); r.selectNodeContents(n); return box(r); };
        const probe = (prop, val, at) => { const p = document.createElement("span"); p.style[prop] = val; at.append(p); const v = getComputedStyle(p)[prop]; p.remove(); return v; };
        const scroller = () => { const t = document.getElementById("top"); return t && t.scrollHeight > t.clientHeight + 1 ? t : document.scrollingElement; };
        window.__a64 = { rgba, ground, ratio, box, words, probe, scroller };
        document.querySelectorAll('.amb-msg__text[aria-controls][aria-expanded="true"]').forEach((b) => b.click());
      });
      const tap = async (sel) => { const l = page.locator(sel).first(); if (touch) await l.tap(); else await l.click(); await page.waitForTimeout(150); };
      /* (1) the typing line */
      const ty = await page.evaluate(() => {
        const A = window.__a64, th = document.getElementById("part-line-2").closest(".amb-thread"), t = th.nextElementSibling, f = t && t.nextElementSibling;
        if (!t || !t.classList.contains("amb-thread__typing")) return { missing: (t && t.className) || "nothing" };
        t.scrollIntoView({ block: "center" });
        const s = getComputedStyle(t), w = A.words(t), tb = A.box(t), fb = f && A.box(f);
        const out = { role: t.getAttribute("role"), word: t.textContent.trim(), px: parseFloat(s.fontSize), caption: parseFloat(A.probe("fontSize", "var(--amb-text-caption)", t)), weight: s.fontWeight, color: s.color, ink2: A.probe("color", "var(--amb-ink-2)", t), ink: A.ratio(A.rgba(s.color), A.ground(t)), wl: w ? w.l : null, thl: A.box(th).l, h: tb.h, lh: parseFloat(s.lineHeight), form: !!f && f.classList.contains("amb-compose") };
        const ps = getComputedStyle(t.parentElement), gap = /flex|grid/.test(ps.display) ? parseFloat(ps.rowGap) || 0 : 0;
        out.gap = gap; out.above = tb.t - A.box(th).b; out.below = fb ? fb.t - tb.b : null;
        t.textContent = "";
        out.hEmpty = A.box(t).h; out.moved = fb ? A.box(f).t - fb.t : null;
        t.textContent = "Typing";
        return out;
      });
      if (!ty.missing && (Math.abs(ty.above - ty.gap) > 0.5 || ty.below === null || Math.abs(ty.below - ty.gap) > 0.5)) bad.push(`${K} typing: ${ty.above.toFixed(1)}px under the thread and ${ty.below} over the box, not the ${ty.gap}px its place sets between its parts`);
      if (ty.missing) bad.push(`${K}: after the Parts' thread stands ${ty.missing}, not the typing line`);
      else {
        seen.push(`${K} typing: ${ty.px}px ${ty.weight}, ${ty.ink.toFixed(2)}:1, ${ty.h.toFixed(1)}px high, ${ty.hEmpty.toFixed(1)} empty`);
        if (ty.role !== "status" || ty.word !== "Typing") bad.push(`${K} typing: role ${ty.role}, words "${ty.word}"`);
        if (Math.abs(ty.px - ty.caption) > 0.1 || ty.weight !== "600") bad.push(`${K} typing: ${ty.px}px at ${ty.weight}, not the caption's ${ty.caption}px at 600`);
        if (!forced && ty.color !== ty.ink2) bad.push(`${K} typing: drawn in ${ty.color}, not the second ink ${ty.ink2}`);
        if (!forced && ty.ink < 4.5) bad.push(`${K} typing: ${ty.ink.toFixed(2)}:1 on its ground`);
        if (ty.wl === null || Math.abs(ty.wl - ty.thl) > 0.5) bad.push(`${K} typing: its word starts at ${ty.wl}, the thread at ${ty.thl.toFixed(1)}: not at their side`);
        if (Math.abs(ty.h - ty.lh) > 0.6) bad.push(`${K} typing: ${ty.h.toFixed(1)}px high, not one line of ${ty.lh.toFixed(1)}`);
        if (Math.abs(ty.hEmpty - ty.h) > 0.1 || !ty.form || ty.moved === null || Math.abs(ty.moved) > 0.1) bad.push(`${K} typing: empty it is ${ty.hEmpty.toFixed(1)}px high (${ty.h.toFixed(1)} with its word) and the box under it moves ${ty.moved}px${ty.form ? "" : " (no box straight after it)"}`);
      }
      /* (2) a quote tapped where the line it answers stands half out of the window, on a line of theirs and on a line of mine */
      const ring = async (to, P, mine) => {
        const r = await page.evaluate((to) => {
          const A = window.__a64, l = document.getElementById(to), w = l.querySelector(":scope > .amb-msg__text"), s = getComputedStyle(w), b = l.getBoundingClientRect(), wb = A.box(w), g = A.ground(l);
          return { flash: l.classList.contains("is-flash"), focus: document.activeElement === w, t: b.top, b: b.bottom, vh: innerHeight, os: s.outlineStyle, ow: parseFloat(s.outlineWidth), oo: parseFloat(s.outlineOffset), oc: s.outlineColor, accent: A.probe("color", "var(--amb-accent)", w), highlight: A.probe("color", "Highlight", w), on: A.ratio(A.rgba(s.outlineColor), g), g: g && g.slice(0, 3), wb };
        }, to);
        if (!r.flash) bad.push(`${P}: the line it answers is not marked is-flash`);
        if (!r.focus) bad.push(`${P}: the focus is not on the words of the line it answers`);
        if (r.t < 0 || r.b > r.vh) bad.push(`${P}: the line it answers stands from ${r.t.toFixed(1)} to ${r.b.toFixed(1)}px in a window of ${r.vh}`);
        if (r.os !== "solid" || Math.abs(r.ow - 2) > 0.01 || Math.abs(r.oo - 2) > 0.01) bad.push(`${P}: its ring is ${r.os} ${r.ow}px ${r.oo}px out, not solid 2px 2px out`);
        if (r.oc !== (forced ? r.highlight : r.accent)) bad.push(`${P}: its ring is ${r.oc}, not ${forced ? "Highlight " + r.highlight : "the accent " + r.accent}`);
        if (!forced && r.on < 3) bad.push(`${P}: its ring is ${r.on.toFixed(2)}:1 on the ground`);
        if (!forced && r.g && r.wb.t > 4 && r.wb.b < r.vh - 4) {
          /* across the words' outer edge at its middle: 3px out the ring's middle, 1px out the gap */
          const x0 = mine ? r.wb.r - 2 : r.wb.l - 8, y0 = r.wb.t + r.wb.h / 2 - 2, png = floodPng(await page.screenshot({ type: "png", clip: { x: x0, y: y0, width: 10, height: 4 } }));
          const at = (x) => png.at((x - x0) * 2, 4), ringAt = at(mine ? r.wb.r + 3 : r.wb.l - 3), gapAt = at(mine ? r.wb.r + 1 : r.wb.l - 1);
          const want = (await page.evaluate((c) => window.__a64.rgba(c), r.accent)).slice(0, 3);
          if (!near(ringAt, want, 36)) bad.push(`${P}: 3px outside the words reads rgb(${ringAt.join(",")}), not the accent rgb(${want.map(Math.round).join(",")})`);
          if (!near(gapAt, r.g, 36)) bad.push(`${P}: 1px outside the words reads rgb(${gapAt.join(",")}), not the ground rgb(${r.g.map(Math.round).join(",")})`);
          seen.push(`${P}: ring rgb(${ringAt.join(",")}), gap rgb(${gapAt.join(",")}), ${r.on.toFixed(2)}:1`);
        }
        await page.waitForTimeout(1300);
        const later = await page.evaluate((to) => { const l = document.getElementById(to), w = l.querySelector(":scope > .amb-msg__text"); return { flash: l.classList.contains("is-flash"), os: getComputedStyle(w).outlineStyle, fv: w.matches(":focus-visible") }; }, to);
        if (later.flash || (!later.fv && later.os !== "none")) bad.push(`${P}: 1.3 s later the mark is ${later.flash ? "still on" : "gone but its ring " + later.os}`);
      };
      for (const [from, to, mine] of [["part-line-3", "part-line-2", false], ["part-acts-4", "part-line-3", true]]) {
        const P = `${K} quote to ${to}`;
        const sel = from.startsWith("part-line") ? `#${from} .amb-msg__quote` : `[aria-controls="${from}"] > .amb-msg__quote`;
        const pre = await page.evaluate(([sel, to]) => { const A = window.__a64, q = document.querySelector(sel), sc = A.scroller(); sc.scrollTop += q.getBoundingClientRect().top - 150; const r = document.getElementById(to).getBoundingClientRect(); return { t: r.top, st: sc.scrollTop }; }, [sel, to]);
        if (pre.t >= 0) seen.push(`${P}: the line it answers stood whole in the window before the tap (${pre.t.toFixed(1)}px)`);
        await tap(sel);
        const own = await page.evaluate((sel) => { const b = document.querySelector(sel).closest(".amb-msg__text"); return { open: b.getAttribute("aria-expanded"), hidden: document.getElementById(b.getAttribute("aria-controls")).hidden, st: window.__a64.scroller().scrollTop }; }, sel);
        if (own.open !== "false" || !own.hidden) bad.push(`${P}: the quoting line opened its acts`);
        if (pre.t < 0 && own.st === pre.st) bad.push(`${P}: nothing scrolled`);
        await ring(to, P, mine);
      }
      /* (3) Go to quote, first of five acts on the line of mine, by the keyboard */
      const acts = await page.evaluate(() => {
        const b = document.querySelector("#part-line-3 > .amb-msg__text"); b.scrollIntoView({ block: "center" }); b.click();
        const a = document.getElementById(b.getAttribute("aria-controls")), pills = [...a.querySelectorAll(":scope > .amb-menu__item")];
        const out = { open: b.getAttribute("aria-expanded"), pills: pills.map((p) => ({ word: p.textContent.trim(), h: p.getBoundingClientRect().height, to: p.getAttribute("data-amb-to") })) };
        if (pills[0]) pills[0].focus();
        return out;
      });
      if (acts.open !== "true" || acts.pills.length !== 5 || acts.pills[0].word !== "Go to quote" || acts.pills[0].to !== "part-line-2") bad.push(`${K} Go to quote: the line of mine ${acts.open === "true" ? "opens" : "does not open"} with ${acts.pills.map((p) => p.word).join(", ")}`);
      if (acts.pills.some((p) => p.h < 44)) bad.push(`${K} Go to quote: acts under 44px high (${acts.pills.map((p) => p.h.toFixed(1)).join(", ")})`);
      await page.keyboard.press("Enter"); await page.waitForTimeout(150);
      const gone = await page.evaluate(() => { const b = document.querySelector("#part-line-3 > .amb-msg__text"), w = document.querySelector("#part-line-2 > .amb-msg__text"); return { open: b.getAttribute("aria-expanded"), hidden: document.getElementById(b.getAttribute("aria-controls")).hidden, fv: w.matches(":focus-visible") }; });
      if (gone.open !== "false" || !gone.hidden) bad.push(`${K} Go to quote: the line it came from stays open`);
      seen.push(`${K} Go to quote: the words it lands on ${gone.fv ? "show" : "do not show"} the keyboard's ring`);
      await ring("part-line-2", `${K} Go to quote`, false);
      /* (4) a quote whose line is not there opens its own line's acts and marks nothing */
      const cases = [
        ["no line of that id", () => { document.getElementById("part-line-2").setAttribute("id", "part-line-2-gone"); }, () => { document.getElementById("part-line-2-gone").setAttribute("id", "part-line-2"); }],
        ["the line hidden", () => { document.getElementById("part-line-2").hidden = true; }, () => { document.getElementById("part-line-2").hidden = false; }],
        ["a day", () => { const d = document.getElementById("part-line-2").previousElementSibling; d.id = "part-day-x"; document.querySelector("#part-line-3 .amb-msg__quote").setAttribute("data-amb-to", "part-day-x"); }, () => { document.getElementById("part-day-x").removeAttribute("id"); document.querySelector("#part-line-3 .amb-msg__quote").setAttribute("data-amb-to", "part-line-2"); }],
        ["the quoting line itself", () => { document.querySelector("#part-line-3 .amb-msg__quote").setAttribute("data-amb-to", "part-line-3"); }, () => { document.querySelector("#part-line-3 .amb-msg__quote").setAttribute("data-amb-to", "part-line-2"); }],
        ["a line of another thread", () => { const th = document.getElementById("part-line-2").closest(".amb-thread"), other = [...document.querySelectorAll(".amb-thread")].find((t) => t !== th && t.querySelector(":scope > .amb-msg")); other.querySelector(":scope > .amb-msg").id = "other-line-x"; document.querySelector("#part-line-3 .amb-msg__quote").setAttribute("data-amb-to", "other-line-x"); }, () => { document.getElementById("other-line-x").removeAttribute("id"); document.querySelector("#part-line-3 .amb-msg__quote").setAttribute("data-amb-to", "part-line-2"); }],
      ];
      for (const [what, set, undo] of cases) {
        await page.evaluate(`(${set})()`);
        await page.evaluate(() => document.querySelector("#part-line-3 .amb-msg__quote").scrollIntoView({ block: "center" }));
        await tap("#part-line-3 .amb-msg__quote");
        const r = await page.evaluate(() => { const b = document.querySelector("#part-line-3 > .amb-msg__text"); const o = { open: b.getAttribute("aria-expanded"), flashed: document.querySelectorAll(".is-flash").length }; if (o.open === "true") b.click(); return o; });
        if (r.open !== "true" || r.flashed) bad.push(`${K} a quote to ${what}: ${r.open === "true" ? "" : "its line's acts stay shut"}${r.flashed ? " " + r.flashed + " line marked" : ""}`);
        await page.evaluate(`(${undo})()`);
      }
      /* (5) a second jump before the first mark has gone moves the mark: the first line loses it at once, the second keeps it 1.2 s */
      await page.evaluate(() => document.querySelector("#part-line-3 .amb-msg__quote").scrollIntoView({ block: "center" }));
      await tap("#part-line-3 .amb-msg__quote");
      await tap('[aria-controls="part-acts-4"] > .amb-msg__quote');
      const twice = await page.evaluate(() => [...document.querySelectorAll(".is-flash")].map((l) => l.id));
      if (twice.join() !== "part-line-3") bad.push(`${K} two jumps in a row: marked ${twice.join(", ") || "nothing"}, not part-line-3 alone`);
      await page.waitForTimeout(1300);
      /* (6) a line whose words are no button takes the focus itself */
      const plain = await page.evaluate(() => { const l = document.getElementById("part-line-2"), w = l.querySelector(":scope > .amb-msg__text"), p = document.createElement("p"); p.className = "amb-msg__text"; p.textContent = w.textContent; w.replaceWith(p); return true; });
      await page.evaluate(() => document.querySelector("#part-line-3 .amb-msg__quote").scrollIntoView({ block: "center" }));
      await tap("#part-line-3 .amb-msg__quote");
      const onLine = await page.evaluate(() => ({ focus: document.activeElement === document.getElementById("part-line-2"), flash: document.getElementById("part-line-2").classList.contains("is-flash") }));
      if (plain && (!onLine.focus || !onLine.flash)) bad.push(`${K} a line whose words are no button: ${onLine.focus ? "" : "the focus is not on the line"}${onLine.flash ? "" : " it is not marked"}`);
      const side = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (side > 0) bad.push(`${K}: the page scrolls ${side}px sideways`);
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  if (wk) await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.65's typing line and quote jump: the typing line, a tap on a quote, Go to quote and a quote whose line is gone, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.65's typing line and quote jump", seen, pass: ok, bad });
}
/* ---- end of 0.7.65's typing line and quote jump ---- */
/* ---- 0.7.66's lead screen ---- the Parts' Lead screen (the owner's pick of 21 Dec 2026, Build this look), read at 320 and 390 by
   touch and 1180 by mouse, light and dark: the lead hero's kicker and title at the start, one over the other, in the ink; the lede's
   label, figure, line and actions in that order from the same left edge, the figure the display size on one line, its first action
   the wider or the row's whole width, each 44px; the quiet head small in the second ink over its list; the list on a card of the
   surface with rounded corners, its rows 64px or more inside it, the figure a tenth of its shell's width held between 28 and 48px and a 14-character figure on one line, the card on the lede's own left edge, the lede held to the measure and its first action to 22rem, no hairline under the last, and each row's open mark a 16px chevron
   pointing on, last in the row, 3:1 on the card. Nothing sideways. */
if (look("0.7.66's lead screen")) {
  const bad = [], seen = [];
  const views = [[320, true, "light"], [390, true, "light"], [390, true, "dark"], [1180, false, "light"], [1180, false, "dark"]];
  for (const [width, touch, scheme] of views) {
    const K = `${width}px ${scheme}`;
    const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, colorScheme: scheme, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const h3 = [...document.querySelectorAll(".spec-h3")].find((x) => x.textContent === "Lead screen"), st = h3 && h3.nextElementSibling.nextElementSibling;
        if (!st || !st.querySelector(".amb-hero--lead")) return null;
        for (const t of [document.getElementById("top"), document.documentElement]) if (t) t.style.scrollBehavior = "auto";
        st.scrollIntoView({ block: "center" });
        const R = (e) => e.getBoundingClientRect(), C = (e, ps) => getComputedStyle(e, ps), q = (x) => st.querySelector(x), qa = (x) => [...st.querySelectorAll(x)];
        const rgb = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c).slice(1)[0].split(/[ ,/]+/).map(Number); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]]; };
        const ground = (e) => { const stack = []; for (let n = e; n; n = n.parentElement) { const c = rgb(C(n).backgroundColor); if (c[3] > 0) { stack.push(c); if (c[3] === 1) break; } } let g = [255, 255, 255]; for (const c of stack.reverse()) g = g.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); return g; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        const ratio = (e, on = e) => { const g = ground(on), c = rgb(C(e).color), t = c.map((v, i) => i < 3 ? v * c[3] + g[i] * (1 - c[3]) : v), a = lum(t), b = lum(g); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
        const probe = (v) => { const p = document.createElement("span"); p.style.color = `var(${v})`; st.appendChild(p); const c = C(p).color; p.remove(); return c; };
        const lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; };
        const hero = q(".amb-hero--lead"), kick = q(".amb-hero__kicker"), title = q(".amb-hero__title"), lede = q(".amb-lede"), label = q(".amb-lede__label"), fig = q(".amb-lede__figure"), line = q(".amb-lede__line"), acts = q(".amb-lede__acts"), pills = qa(".amb-lede__acts > .amb-pill");
        const head = q(".amb-section--quiet"), card = q(".amb-list--card"), rows = qa(".amb-list--card .amb-row"), mores = qa(".amb-row__more"), last = rows[rows.length - 1];
        const mid = (e) => { e.scrollIntoView({ block: "center" }); const b = R(e); return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); };
        const hits = (list) => list.map((e) => mid(e) === e || e.contains(mid(e)));
        const out = {
          ink2: probe("--amb-ink-2"), ink3: probe("--amb-ink-3"), ink: probe("--amb-ink"), surface: (() => { const p = document.createElement("span"); p.style.backgroundColor = "var(--amb-surface)"; st.appendChild(p); const c = C(p).backgroundColor; p.remove(); return c; })(),
          hero: { align: C(hero).textAlign, items: C(hero).alignItems, h: R(hero).height, w: R(hero).width },
          kick: { l: R(kick).left, b: R(kick).bottom, fs: C(kick).fontSize, fw: C(kick).fontWeight, c: C(kick).color },
          title: { l: R(title).left, t: R(title).top, lh: C(title).lineHeight, fs: C(title).fontSize, c: C(title).color, r: R(title).right },
          lede: { l: R(lede).left, r: R(lede).right },
          label: { l: R(label).left, b: R(label).bottom, fs: C(label).fontSize, fw: C(label).fontWeight, c: C(label).color, k: ratio(label) },
          fig: { l: R(fig).left, t: R(fig).top, b: R(fig).bottom, lh: C(fig).lineHeight, fs: C(fig).fontSize, fw: C(fig).fontWeight, n: lines(fig), r: R(fig).right, tab: C(fig).fontVariantNumeric },
          line: { l: R(line).left, t: R(line).top, b: R(line).bottom, fs: C(line).fontSize, c: C(line).color, k: ratio(line) },
          acts: { t: R(acts).top, l: R(acts).left, r: R(acts).right, gap: C(acts).columnGap },
          pills: pills.map((p) => ({ l: R(p).left, r: R(p).right, t: R(p).top, w: R(p).width, h: R(p).height })),
          head: { l: (() => { const r = document.createRange(); r.selectNodeContents(head); return r.getBoundingClientRect().left; })(), fs: C(head).fontSize, fw: C(head).fontWeight, c: C(head).color, k: ratio(head), b: R(head).bottom, pb: C(head).paddingBottom, pl: C(head).paddingLeft, pt: C(head).paddingTop },
          card: { bg: C(card).backgroundColor, rad: C(card).borderTopLeftRadius, radB: C(card).borderBottomRightRadius, l: R(card).left, r: R(card).right, t: R(card).top, b: R(card).bottom, pl: C(card).paddingLeft, pr: C(card).paddingRight },
          rows: rows.map((x) => ({ h: R(x).height, l: R(x).left, r: R(x).right, t: R(x).top, b: R(x).bottom })),
          lastRule: C(last, "::after").display, firstRule: C(rows[0], "::after").display,
          mores: mores.map((m) => ({ w: R(m).width, h: R(m).height, tf: C(m).transform, c: C(m).color, k: ratio(m), r: R(m).right, rowR: R(m.closest(".amb-row")).right, lastIn: m.parentElement.lastElementChild === m, prevR: m.previousElementSibling ? R(m.previousElementSibling).right : null, l: R(m).left })),
          sideways: st.scrollWidth - st.clientWidth, docSide: document.documentElement.scrollWidth - document.documentElement.clientWidth, shellW: st.querySelector(".amb-shell").clientWidth, natural: (() => { const f = pills[0].style.flex; pills[0].style.flex = "0 0 auto"; const n = pills.reduce((a, p) => a + R(p).width, 0) + 8 * (pills.length - 1); pills[0].style.flex = f; return n; })(), figFits: (() => { const r = document.createRange(); r.selectNodeContents(fig); const w = fig.style.whiteSpace; fig.style.whiteSpace = "nowrap"; const n = r.getBoundingClientRect().width; fig.style.whiteSpace = w; return n <= R(lede).width + 0.5; })(),
        };
        out.pillHit = hits(pills); out.rowHit = hits(rows);
        /* a row with no thumb and one line (Owed to you, a chevron): the card's own 64px holds it */
        const li = document.createElement("li"); li.innerHTML = '<button type="button" class="amb-row"><span class="amb-row__text"><span class="amb-row__title">Owed</span></span></button>'; card.appendChild(li); out.bare = R(li.firstChild).height; li.remove();
        /* 0.7.66's review: a meter row with no thumb keeps its own height on a card; the longest figure a lede may hold stays on one line */
        const lm = document.createElement("li"); lm.innerHTML = '<div class="amb-row amb-row--meter"><span class="amb-row__text"><span class="amb-row__title">Paid</span></span><progress class="amb-meter" max="2" value="1" aria-label="1 of 2"></progress></div>'; card.appendChild(lm); out.meterMin = C(lm.firstChild).minHeight; lm.remove();
        const was = fig.textContent; fig.textContent = "MYR 152,000.00"; out.longN = lines(fig); out.longR = R(fig).right; fig.textContent = was;
        out.ledeMax = C(lede).maxWidth; out.pillMax = C(pills[0]).maxWidth;
        return out;
      });
      if (!r) { bad.push(`${K}: no Lead screen in the Parts`); continue; }
      const near = (a, b, t = 1) => Math.abs(a - b) <= t, px = (v) => parseFloat(v);
      const want = (ok, what) => { if (!ok) bad.push(`${K}: ${what}`); };
      want(r.hero.align === "start" && /start$/.test(r.hero.items), `the lead hero is not at the start (text-align ${r.hero.align}, align-items ${r.hero.items})`);
      want(r.hero.h < 200, `the lead hero keeps the mesh's whole height (${Math.round(r.hero.h)}px)`);
      want(near(r.kick.l, r.title.l) && r.kick.b <= r.title.t + 0.5, `the kicker is not over the title from its left edge (kicker ${Math.round(r.kick.l)},${Math.round(r.kick.b)}; title ${Math.round(r.title.l)},${Math.round(r.title.t)})`);
      want(r.title.t - r.kick.b >= 3 && r.title.t - r.kick.b <= 12, `the title stands ${(r.title.t - r.kick.b).toFixed(1)}px under the kicker, not close under it`);
      want(px(r.title.fs) === 34 && near(px(r.title.lh), 37.4, 0.2), `the lead title is ${r.title.fs} on a line of ${r.title.lh}, not the large 34px on 1.1`);
      want(near(px(r.fig.lh), px(r.fig.fs) * 1.05, 0.2), `the lede's figure stands on a line of ${r.fig.lh} at ${r.fig.fs}, not 1.05`);
      want(near(r.bare, 64, 0.5), `a one-line row with no thumb is ${r.bare}px on the card, not 64`);
      want(r.head.pt === "20px", `the quiet head keeps ${r.head.pt} over it, not 20px`);
      want(px(r.kick.fs) === 13 && r.kick.fw === "600", `the kicker is ${r.kick.fs} at ${r.kick.fw}, not 13px at 600`);
      want(r.kick.c === r.ink && r.title.c === r.ink, `on the mesh the kicker (${r.kick.c}) and the title (${r.title.c}) are not the ink ${r.ink}`);
      want(near(r.label.l, r.title.l) && near(r.fig.l, r.label.l) && near(r.line.l, r.label.l) && near(r.acts.l, r.label.l) && near(r.head.l, r.label.l), `the title, label, figure, line, actions and quiet head do not share a left edge (${[r.title.l, r.label.l, r.fig.l, r.line.l, r.acts.l, r.head.l].map(Math.round).join(", ")})`);
      want(r.label.b <= r.fig.t + 3 && r.fig.b <= r.line.t + 0.5 && r.line.b <= r.acts.t, "the lede is not label, figure, line, actions from the top");
      want(r.fig.t - r.label.b <= 6 && r.line.t - r.fig.b <= 8, `the lede's lines stand apart (figure ${(r.fig.t - r.label.b).toFixed(1)}px under its label, line ${(r.line.t - r.fig.b).toFixed(1)}px under the figure)`);
      want(near(px(r.fig.fs), Math.max(28, Math.min(48, r.shellW * 0.1)), 0.3) && r.fig.fw === "700" && r.fig.tab.includes("tabular-nums"), `the lede's figure is ${r.fig.fs} at ${r.fig.fw} (${r.fig.tab}), not a tenth of the shell held between 28 and 48px, at 700 in tabular figures`);
      want((r.fig.n === 1 || !r.figFits) && r.fig.r <= r.lede.r + 0.5, `the lede's figure is on ${r.fig.n} lines though it fits one, or runs past the lede`);
      if (r.shellW >= 320) want(r.longN === 1 && r.longR <= r.lede.r + 0.5, `a figure of 14 characters (MYR 152,000.00) is on ${r.longN} lines or runs past the lede`);
      want(near(r.card.l, r.label.l), `the card starts at ${Math.round(r.card.l)}px and the lede's words at ${Math.round(r.label.l)}: two left edges`);
      want(r.meterMin === "0px", `a meter row with no thumb is held to ${r.meterMin} on a card, not its own height`);
      want(r.pillMax === "352px" && r.pills[0].w <= 352.5, `the lede's first action is ${Math.round(r.pills[0].w)}px wide (max-width ${r.pillMax}), not held to 22rem`);
      if (r.shellW >= 720) want(r.ledeMax !== "none" && r.lede.r - r.lede.l <= px(r.ledeMax) + 0.5, `from 720px the lede is ${Math.round(r.lede.r - r.lede.l)}px wide with max-width ${r.ledeMax}, not held to the measure`);
      want(px(r.label.fs) === 13 && r.label.fw === "600" && r.label.c === r.ink2 && r.label.k >= 4.5, `the lede's label is ${r.label.fs} at ${r.label.fw} in ${r.label.c} (${r.label.k.toFixed(2)}:1), not 13px at 600 in the second ink at 4.5:1`);
      want(px(r.line.fs) === 15 && r.line.c === r.ink2 && r.line.k >= 4.5, `the lede's line is ${r.line.fs} in ${r.line.c} (${r.line.k.toFixed(2)}:1), not 15px in the second ink at 4.5:1`);
      want(near(r.acts.t - r.line.b, 16), `the actions stand ${(r.acts.t - r.line.b).toFixed(1)}px under the line, not 16`);
      want(r.pills.length === 2 && r.pillHit.every(Boolean) && r.pills.every((p) => p.h >= 44 && p.w >= 44 && p.l >= r.acts.l - 0.5 && p.r <= r.acts.r + 0.5), "a lede's action is under 44px, covered or outside its row");
      if (r.pills.length === 2) {
        const [a, b] = r.pills, same = near(a.t, b.t, 2);
        want(same ? near(b.l - a.r, 8) && (near(b.r, r.acts.r) || near(a.w, 352)) && a.w > b.w : near(a.w, r.acts.r - r.acts.l) && near(b.l, r.acts.l) && near(b.t - (a.t + a.h), 8), same ? `side by side the first action does not take the room left, 8px before the second (first ${Math.round(a.w)}px, gap ${(b.l - a.r).toFixed(1)}, second ends ${(r.acts.r - b.r).toFixed(1)}px short)` : `wrapped, the first action is not the row's width with the second 8px under it at the start (first ${Math.round(a.w)} of ${Math.round(r.acts.r - r.acts.l)}px)`);
        want(same === (r.natural <= r.acts.r - r.acts.l + 0.5), `the two actions ${same ? "share a line with no room for both" : "do not share a line though there is room"} (${Math.round(r.natural)} in ${Math.round(r.acts.r - r.acts.l)}px)`);
      }
      want(px(r.head.fs) === 13 && r.head.fw === "600" && r.head.c === r.ink2 && r.head.k >= 4.5, `the quiet head is ${r.head.fs} at ${r.head.fw} in ${r.head.c} (${r.head.k.toFixed(2)}:1), not 13px at 600 in the second ink`);
      want(near(r.card.t, r.head.b) && r.head.pb === "8px" && r.head.pl === "16px", `the card does not stand straight under its quiet head's 8px (${(r.card.t - r.head.b).toFixed(1)}px apart, the head padded ${r.head.pb} under and ${r.head.pl} at its start)`);
      want(r.card.bg === r.surface && r.card.rad === "22px" && r.card.radB === "22px", `the card is ${r.card.bg} with corners of ${r.card.rad}, not the surface ${r.surface} at 22px`);
      want(r.card.pl === "16px" && r.card.pr === "16px", `the card's rows start ${r.card.pl} and end ${r.card.pr} in from its edge, not 16px`);
      want(r.rows.length === 3 && r.rowHit.every(Boolean) && r.rows.every((x) => x.h >= 64 && near(x.l, r.card.l + 16) && near(x.r, r.card.r - 16) && x.t >= r.card.t - 0.5 && x.b <= r.card.b + 0.5), `a row of the card is under 64px, covered or outside it (${r.rows.map((x) => Math.round(x.h)).join(", ")}px)`);
      want(near(r.rows[0].t, r.card.t) && near(r.rows[r.rows.length - 1].b, r.card.b), "the card is taller than its rows");
      want(r.lastRule === "none" && r.firstRule !== "none", `the hairlines are wrong: under the first row ${r.firstRule}, under the last ${r.lastRule}`);
      want(r.mores.length === 3 && r.mores.every((m) => near(m.w, 16, 0.5) && near(m.h, 16, 0.5) && /^matrix\(0, -1, 1, 0/.test(m.tf.replace(/-?\d\.\d+e-\d+/g, "0")) && m.c === r.ink3 && m.k >= 3 && m.lastIn && near(m.r, m.rowR) && (m.prevR === null || m.l - m.prevR >= 7.5)), `a row's open mark is not a 16px chevron turned to point on, in the third ink at 3:1, last in its row 8px or more after the amount (${r.mores.map((m) => `${m.w}x${m.h} ${m.tf} ${m.c} ${m.k.toFixed(2)}:1 ${(m.rowR - m.r).toFixed(1)}px from the end, ${m.prevR === null ? "" : (m.l - m.prevR).toFixed(1)}px after`).join("; ")})`);
      if (width === 320) {
        /* a shell too narrow for an eighth to stay readable: the figure stops at the title's 28px */
        const small = await page.evaluate(() => { const h3 = [...document.querySelectorAll(".spec-h3")].find((x) => x.textContent === "Lead screen"), st = h3.nextElementSibling.nextElementSibling, f = st.querySelector(".amb-frame"); f.style.width = "200px"; const fg = st.querySelector(".amb-lede__figure"), was = fg.textContent, v = getComputedStyle(fg).fontSize; fg.textContent = "MYR 15,200,000.00"; const rg = document.createRange(); rg.selectNodeContents(fg); const out = { v, figR: rg.getBoundingClientRect().right, ledeR: st.querySelector(".amb-lede").getBoundingClientRect().right, shellR: st.querySelector(".amb-shell").getBoundingClientRect().right, side: st.querySelector(".amb-screen").scrollWidth - st.querySelector(".amb-screen").clientWidth }; fg.textContent = was; f.style.width = ""; return out; });
        want(small.v === "28px", `in a 200px shell the lede's figure is ${small.v}, not held at 28px`);
        want(small.figR <= small.ledeR + 0.5 && small.ledeR <= small.shellR - 16, `in a 200px shell a long figure runs out of its lede (${Math.round(small.figR)} past ${Math.round(small.ledeR)} where the shell ends at ${Math.round(small.shellR)})`);
      }
      want(r.sideways <= 0 && r.docSide <= 0, `the part runs ${r.sideways}px sideways (the page ${r.docSide})`);
      want(!said.length, said.join("; "));
      seen.push(`${K}: hero ${Math.round(r.hero.h)}px, figure ${r.fig.fs} on ${r.fig.n} line, actions ${r.pills.map((p) => Math.round(p.w)).join(" and ")}px, rows ${r.rows.map((x) => Math.round(x.h)).join(", ")}px, label ${r.label.k.toFixed(2)}:1, mark ${r.mores[0] ? r.mores[0].k.toFixed(2) : "?"}:1`);
    } finally { await context.close(); }
  }
  const ok = bad.length === 0;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.66's lead screen: the lead hero, the lede, the quiet head, the list on a card and its open marks, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.66's lead screen", seen, pass: ok, bad });
}
/* ---- end of 0.7.66's lead screen ---- */
/* ---- 0.7.68's menu, head and way down ---- the menu over a line, a thread's head and the circle that goes down to the newest lines,
   read on the Parts' thread in the shooting browser at 320 and 390 by touch and 1180 by mouse, light and dark, at 390 under forced
   colours, in WebKit at 390 by touch where it launches, and at 568 by 320 (a phone held wide).
   The menu over a line: drawn over the thread, so nothing under it moves as it opens; under the line where the room under it holds it
   and over it where not (the last line, over the box); at the line's own side; each row 44px high, its glyph 20px before its words, the
   words and Delete's (the neg) 4.5:1 on the menu's ground, a hit at each row's middle landing on it; the arrow keys walk the rows (round
   at the ends), Home and End go to them; a menu turned toward the other side where it would leave the window there.
   The head: pinned at the top of what scrolls it while the thread runs under it, on the thread's ground (a line under it is hidden by
   it); the back circle first and the circles at its end 44px; the title one line however long; the line under it 12px or more at 4.5:1;
   the line naming where the box answers in the accent at 4.5:1, its tap 44px high, its chevron turned while its menu is open; that
   menu's choices with a tick on the one chosen alone, shut by a choice and by Escape (the focus back on its line); More's menu at the
   head's end; one menu open at a time. The way down: 44px, 12px over the box's end, a hit at its middle landing on it, taking no room in
   the box, its count 12px and bold, on-accent on the accent at 4.5:1, 6px out past its top end corner, gone when hidden. A phone held
   wide: where the head rides down onto the box, the box stands over it, each of its controls hit where it stands. Under forced colours
   the chosen choice carries a 2px ring in CanvasText 2px inside it and the count a 1px edge. Its second round (the first round's
   mutations left green): a pointer over a row fills it with the well; a line near the foot of a scroller shorter than the window opens
   its menu over it; an app's own Escape listener reads a menu's Escape as taken; the answer line's words start under the title's, the
   line as wide as what it says and its menu's place as wide as the line, its chevron 16 by 16, a long one cut by its clip; a title
   written as a paragraph as bold as a heading; the count in the caption's size, a circle with one figure (centred to 0.1px) and 6px in
   from its ends with three; and at 390, under an app's bare button rule (a face, a size, spacing, capitals, a margin, a padding, a
   colour, a ground and an edge, served as a stylesheet of the page's origin), a menu's rows and the answer line drawn as they were. */
if (look("0.7.68's menu, head and way down")) {
  const bad = [], seen = [], engines = [["edge", browser]];
  let wk = null;
  try { wk = await webkit.launch(); engines.push(["webkit", wk]); } catch { seen.push("WebKit did not launch: read in the shooting browser alone"); }
  const views = [["edge", 320, 844, true, "light"], ["edge", 390, 844, true, "light"], ["edge", 390, 844, true, "dark"], ["edge", 1180, 844, false, "light"], ["edge", 1180, 844, false, "dark"], ["edge", 390, 844, true, "light", true], ["webkit", 390, 844, true, "light"], ["edge", 568, 320, true, "light"], ["edge", 320, 568, true, "light"]];
  for (const [eng, width, height, touch, scheme, forced] of views) {
    const run = engines.find((e) => e[0] === eng);
    if (!run) continue;
    const K = `${eng} ${width}${height !== 844 ? " by " + height : ""} ${scheme}${forced ? " forced colours" : ""}`;
    const context = await run[1].newContext({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: touch, ...(forced ? { forcedColors: "active" } : {}) }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      await page.evaluate(() => {
        const t = document.getElementById("top"); if (t) t.style.scrollBehavior = "auto"; document.documentElement.style.scrollBehavior = "auto";
        const rgba = (c) => { const m = (c || "").match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number), k = /^color\(srgb/.test(c) ? 255 : 1; return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
        const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
        const ground = (el) => { const ls = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { ls.push(c); if (c[3] >= 1) break; } } let g = ls.length && ls[ls.length - 1][3] >= 1 ? ls.pop() : null; if (!g) return null; for (let i = ls.length - 1; i >= 0; i--) g = over(ls[i], g); return g; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        const ratio = (fg, bg) => { if (!bg) return 0; const f = fg[3] < 1 ? over(fg, bg) : fg, x = lum(f), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2 }; };
        const words = (e) => { const n = [...e.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim()); if (!n) return null; const r = document.createRange(); r.selectNodeContents(n); return box(r); };
        const probe = (prop, val, at) => { const p = document.createElement("span"); p.style[prop] = val; at.append(p); const v = getComputedStyle(p)[prop]; p.remove(); return v; };
        const hits = (e) => { const b = box(e), h = document.elementFromPoint(b.cx, b.cy); return !!h && (h === e || e.contains(h)); };
        const scroller = () => { const t = document.getElementById("top"); return t && t.scrollHeight > t.clientHeight + 1 ? t : document.scrollingElement; };
        const head = document.querySelector(".amb-thread__head"), th = head.nextElementSibling, form = [...document.querySelectorAll(".amb-compose")].find((f) => th.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING);
        window.__a68 = { rgba, ground, ratio, box, words, probe, hits, scroller, head, th, form };
        document.querySelectorAll('.amb-msg__text[aria-controls][aria-expanded="true"]').forEach((b) => b.click());
      });
      const tapAt = async (sel) => { const l = page.locator(sel).first(); try { if (touch) await l.tap({ timeout: 5000 }); else await l.click({ timeout: 5000 }); } catch (e) { throw new Error(`a tap on ${sel}: ${String(e).split("\n")[0]}`); } await page.waitForTimeout(120); };
      const shut = () => page.evaluate(() => document.querySelectorAll('.amb-msg__text[aria-controls][aria-expanded="true"]').forEach((b) => b.click()));
      if (height === 844) {
        /* (1) the menu over a line: a line with room under it opens down, nothing under it moving */
        await page.evaluate(() => { const b = document.querySelector('[aria-controls="part-acts-3"]'); b.scrollIntoView({ block: "center" }); });
        const before = await page.evaluate(() => { const A = window.__a68, li = document.querySelector('[aria-controls="part-acts-3"]').closest(".amb-msg"); return { next: A.box(li.nextElementSibling), form: A.box(A.form), li: A.box(li) }; });
        await tapAt('[aria-controls="part-acts-3"]');
        const m = await page.evaluate(() => {
          const A = window.__a68, btn = document.querySelector('[aria-controls="part-acts-3"]'), li = btn.closest(".amb-msg"), menu = document.getElementById("part-acts-3"), mg = A.ground(menu);
          const rows = [...menu.querySelectorAll(":scope > .amb-menu__item")].map((r) => { const g = r.querySelector(":scope > svg"), w = A.words(r), s = getComputedStyle(r); return { word: r.textContent.trim(), ...A.box(r), glyph: g ? A.box(g) : null, wl: w ? w.l : null, ink: A.ratio(A.rgba(s.color), mg), danger: r.classList.contains("amb-menu__item--danger"), color: s.color, hit: A.hits(r) }; });
          const ms = getComputedStyle(menu);
          return { open: btn.getAttribute("aria-expanded"), shown: !menu.hidden && !!menu.getClientRects().length, up: menu.hasAttribute("data-amb-up"), box: A.box(menu), li: A.box(li), next: A.box(li.nextElementSibling), form: A.box(A.form), mine: li.classList.contains("amb-msg--mine"), text: A.box(btn), rows, pos: ms.position, border: parseFloat(ms.borderTopWidth), neg: A.probe("color", "var(--amb-neg)", menu), raised: A.probe("backgroundColor", "var(--amb-raised)", menu), bg: ms.backgroundColor, vw: document.documentElement.clientWidth, sideways: document.documentElement.scrollWidth - innerWidth };
        });
        const M = `${K} the menu over a line`;
        if (m.open !== "true" || !m.shown) bad.push(`${M}: a tap left the line ${m.open} and its menu ${m.shown ? "shown" : "hidden"}`);
        /* read against the line: where the menu would leave its room, opening it scrolls what holds the line (the review's H1) */
        const nx0 = before.next.t - before.li.t, fm0 = before.form.t - before.li.t, nx1 = m.next.t - m.li.t, fm1 = m.form.t - m.li.t;
        if (Math.abs(nx1 - nx0) > 0.5 || Math.abs(fm1 - fm0) > 0.5 || Math.abs(m.li.h - before.li.h) > 0.5) bad.push(`${M}: opening it moved the line under it ${(nx1 - nx0).toFixed(1)}px and the box ${(fm1 - fm0).toFixed(1)}px against the line, and grew its line ${(m.li.h - before.li.h).toFixed(1)}px`);
        seen.push(`${M}: opening it scrolled the page ${(before.li.t - m.li.t).toFixed(1)}px`);
        if (m.up || m.box.t < m.li.b - 0.5) bad.push(`${M}: with room under the line it stands ${m.up ? "over it" : (m.li.b - m.box.t).toFixed(1) + "px into it"}`);
        if (Math.abs(m.box.t - m.li.b - 4) > 0.5) bad.push(`${M}: it stands ${(m.box.t - m.li.b).toFixed(1)}px under its line, not 4`);
        if (m.mine ? Math.abs(m.box.r - m.text.r) > 1 : Math.abs(m.box.l - m.text.l) > 1) bad.push(`${M}: not at the line's ${m.mine ? "end" : "start"}`);
        if (!forced && (m.bg !== m.raised || m.border < 1)) bad.push(`${M}: its ground is ${m.bg}, not the raised ${m.raised}, its edge ${m.border}px`);
        if (m.box.l < -0.5 || m.box.r > m.vw + 0.5 || m.sideways > 0) bad.push(`${M}: it runs off the window (${m.box.l.toFixed(1)} to ${m.box.r.toFixed(1)} in ${m.vw}), the page ${m.sideways}px sideways`);
        if (m.rows.length < 3) bad.push(`${M}: ${m.rows.length} rows`);
        for (const r of m.rows) {
          const R = `${M} ${r.word}`;
          if (r.h < 44 || r.w < 44) bad.push(`${R}: ${r.w.toFixed(1)} by ${r.h.toFixed(1)}px`);
          if (!r.hit) bad.push(`${R}: a hit at its middle lands elsewhere`);
          if (!r.glyph || Math.abs(r.glyph.w - 20) > 0.5 || Math.abs(r.glyph.h - 20) > 0.5) bad.push(`${R}: its glyph is ${r.glyph ? r.glyph.w.toFixed(1) + " by " + r.glyph.h.toFixed(1) + "px" : "missing"}, not 20px`);
          else if (r.wl === null || r.wl < r.glyph.r + 8 || Math.abs(r.glyph.cy - r.cy) > 1) bad.push(`${R}: its glyph does not stand before its words, centred on the row`);
          if (!forced && r.ink < 4.5) bad.push(`${R}: its words read ${r.ink.toFixed(2)}:1 on the menu`);
          if (!forced && r.danger && r.color !== m.neg) bad.push(`${R}: Delete is ${r.color}, not the neg ${m.neg}`);
        }
        if (m.rows.some((r, k) => k && r.t < m.rows[k - 1].b - 0.5)) bad.push(`${M}: its rows overlap`);
        seen.push(`${M}: ${m.box.w.toFixed(0)} by ${m.box.h.toFixed(0)}px, ${(m.box.t - m.li.b).toFixed(1)}px under its line, ${m.rows.length} rows`);
        /* a pointer over a row fills it with the well (by mouse; a tap leaves no hover to read) */
        if (!touch && !forced) {
          await page.hover("#part-acts-3 > .amb-menu__item:not(.amb-menu__item--danger)"); await page.waitForTimeout(250);
          const hv = await page.evaluate(() => { const A = window.__a68, r = document.querySelector("#part-acts-3 > .amb-menu__item:not(.amb-menu__item--danger)"); return { bg: getComputedStyle(r).backgroundColor, well: A.probe("backgroundColor", "var(--amb-well)", r.parentElement) }; });
          if (hv.bg !== hv.well) bad.push(`${M}: a pointer over a row leaves it ${hv.bg}, not the well ${hv.well}`);
          await page.mouse.move(1, 1); await page.waitForTimeout(100);
        }
        /* the arrow keys walk its rows, round at the ends; Home and End */
        const keys = [];
        await page.evaluate(() => document.querySelector("#part-acts-3 > .amb-menu__item").focus());
        const at = () => page.evaluate(() => [...document.querySelectorAll("#part-acts-3 > .amb-menu__item")].indexOf(document.activeElement));
        const n = m.rows.length;
        for (const [k, want] of [["ArrowDown", 1], ["End", n - 1], ["ArrowDown", 0], ["ArrowUp", n - 1], ["Home", 0]]) { await page.keyboard.press(k); await page.waitForTimeout(30); const got = await at(); keys.push(k + ":" + got); if (got !== want) bad.push(`${M}: ${k} took the focus to row ${got + 1}, not ${want + 1}`); }
        const st = await page.evaluate(() => { const A = window.__a68; return A.scroller().scrollTop; });
        await page.keyboard.press("ArrowDown"); await page.waitForTimeout(30);
        if ((await page.evaluate(() => window.__a68.scroller().scrollTop)) !== st) bad.push(`${M}: an arrow key in the menu scrolled the page`);
        await shut();
        /* the last line, over the box: the menu opens over the line */
        const lastId = await page.evaluate(() => { const ls = [...window.__a68.th.querySelectorAll(":scope > .amb-msg > button.amb-msg__text")]; const b = ls[ls.length - 1]; b.scrollIntoView({ block: "center" }); return b.getAttribute("aria-controls"); });
        await tapAt(`[aria-controls="${lastId}"]`);
        const u = await page.evaluate((id) => { const A = window.__a68, menu = document.getElementById(id), li = document.querySelector(`[aria-controls="${id}"]`).closest(".amb-msg"); return { up: menu.hasAttribute("data-amb-up"), box: A.box(menu), li: A.box(li), head: A.box(A.head), form: A.box(A.form) }; }, lastId);
        if (!u.up || Math.abs(u.li.t - u.box.b - 4) > 0.5) bad.push(`${K} the last line's menu: ${u.up ? "" : "not marked up, "}its foot ${(u.box.b - u.li.t).toFixed(1)}px from its line's top: over the box it opens over its line`);
        seen.push(`${K} the last line's menu: ${(u.li.t - u.box.b).toFixed(1)}px over its line, the box ${(u.form.t - u.li.b).toFixed(1)}px under the line`);
        await shut();
        /* a menu that would leave the window at its side turns toward the other: the head's answer line moved to the window's end */
        const fl = await page.evaluate(() => {
          const A = window.__a68, to = A.head.querySelector(".amb-thread__to"), at = to.parentElement;
          A.head.scrollIntoView({ block: "center" });
          at.style.position = "fixed"; at.style.top = "120px"; at.style.right = "8px"; at.style.width = "96px";
          to.click();
          const menu = document.getElementById(to.getAttribute("aria-controls")), out = { flip: menu.hasAttribute("data-amb-flip"), box: A.box(menu), to: A.box(to), vw: document.documentElement.clientWidth };
          to.click(); at.style.position = at.style.top = at.style.right = at.style.width = "";
          return out;
        });
        if (fl.box.l < -0.5 || fl.box.r > fl.vw + 0.5) bad.push(`${K} a menu at the window's end: it runs off the window, ${fl.box.l.toFixed(1)} to ${fl.box.r.toFixed(1)} in ${fl.vw}`);
        if (fl.to.l + fl.box.w > fl.vw + 0.5 && (!fl.flip || Math.abs(fl.box.r - fl.to.r) > 1)) bad.push(`${K} a menu at the window's end: ${fl.flip ? "turned, but its end is " + (fl.box.r - fl.to.r).toFixed(1) + "px from its line's" : "not turned toward the other side"}`);
        seen.push(`${K} a menu at the window's end: ${fl.flip ? "turned" : "not turned"}, ${fl.box.l.toFixed(1)} to ${fl.box.r.toFixed(1)} in ${fl.vw}`);
        /* (2) the head */
        const h = await page.evaluate(() => {
          const A = window.__a68, hd = A.head, g = A.ground(hd), back = hd.querySelector(":scope > .amb-circle"), who = hd.querySelector(".amb-thread__who"), title = who.querySelector(".amb-thread__title"), sub = who.querySelector(".amb-thread__sub"), to = who.querySelector(".amb-thread__to"), ends = [...hd.querySelectorAll(".amb-thread__ends .amb-circle")], ch = to.querySelector("svg");
          hd.scrollIntoView({ block: "center" });
          const ts = getComputedStyle(title), ss = getComputedStyle(sub), tos = getComputedStyle(to);
          return { head: A.box(hd), back: { ...A.box(back), first: hd.firstElementChild === back, hit: A.hits(back) }, ends: ends.map((e) => ({ ...A.box(e), hit: A.hits(e) })), title: { ...A.box(title), lh: parseFloat(ts.lineHeight) || parseFloat(ts.fontSize) * 1.25, ink: A.ratio(A.rgba(ts.color), g) }, sub: { px: parseFloat(ss.fontSize), ink: A.ratio(A.rgba(ss.color), g) }, to: { ...A.box(to), px: parseFloat(tos.fontSize), color: tos.color, ink: A.ratio(A.rgba(tos.color), g), accent: A.probe("color", "var(--amb-accent)", to), hit: A.hits(to), chev: A.box(ch), turn: getComputedStyle(ch).transform }, bg: getComputedStyle(hd).backgroundColor, ground: A.probe("backgroundColor", "var(--amb-table-ground, var(--amb-base))", hd.parentElement), pos: getComputedStyle(hd).position };
        });
        const H = `${K} the head`;
        if (h.back.w < 44 || h.back.h < 44 || !h.back.first || !h.back.hit) bad.push(`${H}: the back circle is ${h.back.w.toFixed(1)} by ${h.back.h.toFixed(1)}px, ${h.back.first ? "first" : "not first"}, ${h.back.hit ? "hit" : "a hit at its middle lands elsewhere"}`);
        if (h.ends.length < 1 || h.ends.some((e) => e.w < 44 || e.h < 44 || !e.hit)) bad.push(`${H}: its end circles are ${h.ends.map((e) => e.w.toFixed(0) + "x" + e.h.toFixed(0) + (e.hit ? "" : " missed")).join(", ")}`);
        if (h.ends.length && Math.abs(h.ends[h.ends.length - 1].r - h.head.r) > 1) bad.push(`${H}: its last circle ends ${(h.head.r - h.ends[h.ends.length - 1].r).toFixed(1)}px short of its end`);
        if (h.ends.some((e) => Math.abs(e.cy - h.back.cy) > 1)) bad.push(`${H}: its circles do not stand on one line`);
        if (h.title.h > h.title.lh + 1 || h.title.r > h.ends[0].l) bad.push(`${H}: the title takes ${h.title.h.toFixed(1)}px, or runs into the circles`);
        if (!forced && (h.title.ink < 4.5 || h.sub.ink < 4.5 || h.sub.px < 12)) bad.push(`${H}: the title reads ${h.title.ink.toFixed(2)}:1, the line under it ${h.sub.px}px at ${h.sub.ink.toFixed(2)}:1`);
        if (h.to.h < 44 || !h.to.hit || h.to.px < 12) bad.push(`${H}: the answer line's tap is ${h.to.h.toFixed(1)}px high at ${h.to.px}px${h.to.hit ? "" : ", a hit at its middle lands elsewhere"}`);
        if (!forced && (h.to.color !== h.to.accent || h.to.ink < 4.5)) bad.push(`${H}: the answer line is ${h.to.color} at ${h.to.ink.toFixed(2)}:1, not the accent ${h.to.accent}`);
        if (Math.abs(h.to.chev.w - 16) > 0.5 || h.to.turn !== "none") bad.push(`${H}: the answer line's chevron is ${h.to.chev.w.toFixed(1)}px and ${h.to.turn} while shut`);
        if (!forced && h.bg !== h.ground) bad.push(`${H}: its ground is ${h.bg}, not the thread's ${h.ground}`);
        /* pinned while the thread runs under it: a line under its middle is hidden by it */
        const pin = await page.evaluate(() => {
          const A = window.__a68, hd = A.head, sc = A.scroller(), doc = sc === document.scrollingElement, stuck = parseFloat(getComputedStyle(hd).top), sct = doc ? 0 : A.box(sc).t + parseFloat(getComputedStyle(sc).paddingTop);
          sc.scrollTop += A.box(A.th).t + A.box(A.th).h * 0.5 - (sct + stuck);
          const hb = A.box(hd), el = document.elementFromPoint(hb.cx, hb.cy);
          const under = [...A.th.querySelectorAll(":scope > .amb-msg")].find((l) => { const b = A.box(l); return b.t < hb.cy && b.b > hb.cy; });
          return { t: hb.t, b: hb.b, stuck, sct, onHead: !!el && hd.contains(el), under: !!under, th: A.box(A.th) };
        });
        if (!pin.under) seen.push(`${H}: no line ran under the head's middle at this scroll`);
        if (Math.abs(pin.t - (pin.sct + pin.stuck)) > 1 || !pin.onHead) bad.push(`${H}: with the thread under it, its top stands at ${pin.t.toFixed(1)}px, not ${(pin.sct + pin.stuck).toFixed(1)}, ${pin.onHead ? "" : "and a hit at its middle lands on what runs under it"}`);
        seen.push(`${H}: pinned at ${pin.t.toFixed(1)}px with the thread from ${pin.th.t.toFixed(0)} to ${pin.th.b.toFixed(0)}`);
        /* the answer line's menu of choices: a tick on the chosen one alone; its chevron turned while open; a choice shuts it */
        await page.evaluate(() => window.__a68.head.scrollIntoView({ block: "center" }));
        await tapAt(".amb-thread__to");
        const c = await page.evaluate(() => {
          document.getAnimations().forEach((a) => { try { a.finish(); } catch { /* an endless one stays */ } });
          const A = window.__a68, to = A.head.querySelector(".amb-thread__to"), menu = document.getElementById(to.getAttribute("aria-controls")), mg = A.ground(menu);
          const rows = [...menu.querySelectorAll(":scope > .amb-menu__item")].map((r) => { const t = r.querySelector(":scope > svg:last-child"), s = getComputedStyle(r); return { word: r.textContent.trim(), pressed: r.getAttribute("aria-pressed"), tick: t ? getComputedStyle(t).visibility : "none", tickBox: t ? A.box(t) : null, weight: s.fontWeight, ...A.box(r), ink: A.ratio(A.rgba(s.color), mg), outline: s.outlineStyle + " " + parseFloat(s.outlineWidth) + " " + s.outlineColor + " " + s.outlineOffset, hit: A.hits(r) }; });
          return { open: to.getAttribute("aria-expanded"), shown: !menu.hidden, box: A.box(menu), to: A.box(to), head: A.box(A.head), words: A.box(to.querySelector(":scope > span")), turn: getComputedStyle(to.querySelector("svg")).transform, rows, canvasText: A.probe("color", "CanvasText", menu) };
        });
        const C = `${K} the answer line's menu`;
        if (c.open !== "true" || !c.shown) bad.push(`${C}: a tap left it ${c.open}, ${c.shown ? "shown" : "hidden"}`);
        if (Math.abs(c.box.t - c.head.b - 4) > 0.75 || Math.abs(c.box.l - c.head.l) > 1) bad.push(`${C}: it stands ${(c.box.t - c.head.b).toFixed(1)}px under the head and ${(c.box.l - c.head.l).toFixed(1)}px from its start, not 4px under it from its start`);
        if (!/^matrix\(-1, /.test(c.turn)) bad.push(`${C}: the chevron is ${c.turn} while it is open, not turned`);
        if (c.rows.filter((r) => r.pressed === "true").length !== 1) bad.push(`${C}: ${c.rows.filter((r) => r.pressed === "true").length} choices pressed`);
        for (const r of c.rows) {
          const R = `${C} ${r.word}`;
          if (r.h < 44 || !r.hit) bad.push(`${R}: ${r.h.toFixed(1)}px high${r.hit ? "" : ", a hit at its middle lands elsewhere"}`);
          if ((r.pressed === "true") !== (r.tick === "visible")) bad.push(`${R}: pressed ${r.pressed} with its tick ${r.tick}`);
          if (r.tickBox && Math.abs(r.tickBox.r - r.r) > 16) bad.push(`${R}: its tick stands ${(r.r - r.tickBox.r).toFixed(1)}px from the row's end`);
          if (r.pressed === "true" && r.weight !== "700") bad.push(`${R}: the chosen one is weight ${r.weight}`);
          if (!forced && r.ink < 4.5) bad.push(`${R}: reads ${r.ink.toFixed(2)}:1`);
          if (forced && r.pressed === "true" && r.outline !== `solid 2 ${c.canvasText} -2px`) bad.push(`${R}: chosen, under forced colours its ring is ${r.outline}, not solid 2px ${c.canvasText} 2px inside the row`);
        }
        /* More opens its own menu at the head's end and shuts this one */
        await tapAt('.amb-thread__ends [aria-label="More"]');
        const mo = await page.evaluate(() => { document.getAnimations().forEach((a) => { try { a.finish(); } catch { /* an endless one stays */ } }); const A = window.__a68, more = A.head.querySelector('.amb-thread__ends [aria-label="More"]'), menu = document.getElementById(more.getAttribute("aria-controls")), to = A.head.querySelector(".amb-thread__to"); return { open: more.getAttribute("aria-expanded"), shown: !menu.hidden, box: A.box(menu), more: A.box(more), to: to.getAttribute("aria-expanded"), toShown: !document.getElementById(to.getAttribute("aria-controls")).hidden, rows: [...menu.querySelectorAll(":scope > .amb-menu__item")].map((r) => ({ ...A.box(r), g: !!r.querySelector(":scope > svg:first-child"), hit: A.hits(r) })), vw: document.documentElement.clientWidth }; });
        if (mo.open !== "true" || !mo.shown || mo.to !== "false" || mo.toShown) bad.push(`${K} More: left its menu ${mo.open} and the answer line's ${mo.to}: one menu open at a time`);
        if (Math.abs(mo.box.r - mo.more.r) > 1 || mo.box.t < mo.more.b - 0.5 || mo.box.r > mo.vw + 0.5) bad.push(`${K} More: its menu ends ${(mo.box.r - mo.more.r).toFixed(1)}px from the circle's end and stands ${(mo.box.t - mo.more.b).toFixed(1)}px under it`);
        if (mo.rows.some((r) => r.h < 44 || !r.g || !r.hit)) bad.push(`${K} More: a row under 44px, with no glyph first or missed by a hit`);
        await tapAt('.amb-thread__ends [aria-label="More"]');
        /* a choice shuts the menu; Escape from a choice shuts it and gives its line the focus */
        await tapAt(".amb-thread__to");
        await tapAt('#part-to > .amb-menu__item[aria-pressed="false"]');
        const ch1 = await page.evaluate(() => { const to = window.__a68.head.querySelector(".amb-thread__to"); return { ex: to.getAttribute("aria-expanded"), hidden: document.getElementById(to.getAttribute("aria-controls")).hidden }; });
        if (ch1.ex !== "false" || !ch1.hidden) bad.push(`${C}: a choice left it ${ch1.ex}, ${ch1.hidden ? "hidden" : "shown"}`);
        await tapAt(".amb-thread__to");
        await page.evaluate(() => document.querySelector("#part-to > .amb-menu__item").focus());
        await page.keyboard.press("Escape"); await page.waitForTimeout(60);
        const ch2 = await page.evaluate(() => { const to = window.__a68.head.querySelector(".amb-thread__to"); return { ex: to.getAttribute("aria-expanded"), focus: document.activeElement === to, hidden: document.getElementById(to.getAttribute("aria-controls")).hidden }; });
        if (ch2.ex !== "false" || !ch2.hidden || !ch2.focus) bad.push(`${C}: Escape left it ${ch2.ex}, the focus ${ch2.focus ? "on its line" : "elsewhere"}`);
        /* a long title stays one line, the circles whole */
        const lt = await page.evaluate(() => { const A = window.__a68, t = A.head.querySelector(".amb-thread__title"), was = t.textContent; t.textContent = "Harbour Mart and the Eastern Seaboard Trading Company of the Old Port Road"; const o = { t: A.box(t), lh: parseFloat(getComputedStyle(t).lineHeight), ends: [...A.head.querySelectorAll(".amb-thread__ends .amb-circle")].map(A.box), back: A.box(A.head.querySelector(":scope > .amb-circle")), cut: getComputedStyle(t).textOverflow, clip: getComputedStyle(t).overflowX, side: document.documentElement.scrollWidth - innerWidth }; t.textContent = was; const p = document.createElement("p"); p.className = t.className; p.textContent = was; t.replaceWith(p); o.pWeight = getComputedStyle(p).fontWeight; p.replaceWith(t); return o; });
        if (lt.pWeight !== "700") bad.push(`${H}: a title written as a paragraph is weight ${lt.pWeight}`);
        if (lt.t.h > lt.lh + 1 || lt.cut !== "ellipsis" || lt.clip !== "hidden" || lt.t.r > lt.ends[0].l || lt.ends.some((e) => e.w < 44) || lt.back.w < 44 || lt.side > 0) bad.push(`${H}: a long title takes ${lt.t.h.toFixed(1)}px cut by ${lt.cut}, ${lt.clip === "hidden" ? "" : "(not clipped, so no ellipsis is drawn) "}runs to ${lt.t.r.toFixed(1)} against the circles at ${lt.ends[0].l.toFixed(1)}, the circles ${lt.ends.map((e) => e.w.toFixed(0)).join(", ")}px, the page ${lt.side}px sideways`);
        /* (3) the way down */
        const j = await page.evaluate(() => {
          const A = window.__a68, f = A.form, jm = f.querySelector(":scope > .amb-thread__jump"), n = jm.querySelector(".amb-thread__jump-n"), area = f.querySelector(":scope > textarea"), first = [...f.children].find((x) => x !== jm && x.getClientRects().length);
          f.scrollIntoView({ block: "center" });
          const ns = getComputedStyle(n), nb = A.box(n), jb = A.box(jm), bg = A.rgba(ns.backgroundColor);
          const out = { jm: jb, form: A.box(f), area: A.box(area), first: A.box(first), firstIs: first.className, hit: A.hits(jm), n: { ...nb, px: parseFloat(ns.fontSize), caption: parseFloat(A.probe("fontSize", "var(--amb-text-caption)", n)), weight: ns.fontWeight, ink: A.ratio(A.rgba(ns.color), bg[3] ? bg : A.ground(n)), hidden: n.getAttribute("aria-hidden"), edge: parseFloat(getComputedStyle(jm).borderTopWidth), border: ns.borderTopStyle + " " + parseFloat(ns.borderTopWidth) + " " + ns.borderTopColor }, canvasText: A.probe("color", "CanvasText", f), name: jm.getAttribute("aria-label"), href: jm.querySelector("use").getAttribute("href") };
          jm.hidden = true; out.hiddenDrawn = !!jm.getClientRects().length; out.areaHidden = A.box(area); jm.hidden = false;
          return out;
        });
        const J = `${K} the way down`;
        if (j.jm.w < 44 || j.jm.h < 44 || !j.hit) bad.push(`${J}: ${j.jm.w.toFixed(1)} by ${j.jm.h.toFixed(1)}px${j.hit ? "" : ", a hit at its middle lands elsewhere"}`);
        if (Math.abs(j.form.t - j.jm.b - 12) > 0.75 || Math.abs(j.jm.r - j.form.r) > 0.75) bad.push(`${J}: its foot stands ${(j.form.t - j.jm.b).toFixed(1)}px over the box and its end ${(j.form.r - j.jm.r).toFixed(1)}px from the box's, not 12 and 0`);
        if (Math.abs(j.first.l - j.form.l) > 0.5 || Math.abs(j.areaHidden.l - j.area.l) > 0.1 || Math.abs(j.areaHidden.t - j.area.t) > 0.1) bad.push(`${J}: it takes room in the box (${j.firstIs} starts ${(j.first.l - j.form.l).toFixed(1)}px in, the field moves ${(j.areaHidden.t - j.area.t).toFixed(1)}px when it goes)`);
        if (j.hiddenDrawn) bad.push(`${J}: drawn while hidden`);
        if (j.href !== "#amb-down" || !/newest/i.test(j.name || "")) bad.push(`${J}: drawn with ${j.href}, named "${j.name}"`);
        if (j.n.px < 12 || Math.abs(j.n.px - j.n.caption) > 0.1 || j.n.weight !== "700" || j.n.hidden !== "true") bad.push(`${J}: its count is ${j.n.px}px (the caption ${j.n.caption}) at ${j.n.weight}, aria-hidden ${j.n.hidden}`);
        if (!forced && j.n.ink < 4.5) bad.push(`${J}: its count reads ${j.n.ink.toFixed(2)}:1`);
        if (Math.abs(j.n.r - j.jm.r - (6 - j.n.edge)) > 0.75 || Math.abs(j.jm.t - j.n.t - (6 - j.n.edge)) > 0.75) bad.push(`${J}: its count stands ${(j.n.r - j.jm.r).toFixed(1)}px past its end and ${(j.jm.t - j.n.t).toFixed(1)}px over its top, not 6 out from inside the circle's ${j.n.edge}px edge`);
        if (forced && j.n.border !== `solid 1 ${j.canvasText}`) bad.push(`${J}: under forced colours its count's edge is ${j.n.border}`);
        seen.push(`${J}: ${(j.form.t - j.jm.b).toFixed(1)}px over the box, the count ${j.n.px}px at ${j.n.ink.toFixed(2)}:1`);
        /* (5) the parts' measures: the menu's room, edge, corners, shadow and rows; the head's room, type and circles; the count's shape */
        await page.evaluate(() => document.querySelector('[aria-controls="part-acts-3"]').scrollIntoView({ block: "center" }));
        await tapAt('[aria-controls="part-acts-3"]');
        const d = await page.evaluate(() => {
          const A = window.__a68, P = (prop, val, at) => A.probe(prop, val, at), menu = document.getElementById("part-acts-3"), ms = getComputedStyle(menu), rx = menu.querySelector(":scope > .amb-react"), rs = getComputedStyle(rx), items = [...menu.querySelectorAll(":scope > .amb-menu__item")], it = items[0], is = getComputedStyle(it), ig = it.querySelector(":scope > svg"), iw = A.words(it);
          const opt = [...rx.children].map(A.box);
          const out = {
            menu: A.box(menu), mBorder: ms.borderTopWidth + " " + ms.borderTopStyle + " " + ms.borderTopColor, line: P("color", "var(--amb-line)", menu), radius: ms.borderTopLeftRadius, radiusLg: P("borderTopLeftRadius", "var(--amb-radius-lg)", menu), shadow: ms.boxShadow, shadowCard: P("boxShadow", "var(--amb-shadow-card)", menu),
            rx: A.box(rx), rxBorder: rs.borderBottomWidth + " " + rs.borderBottomStyle + " " + rs.borderBottomColor, optB: Math.max(...opt.map((o) => o.b)), items: items.map(A.box), item: A.box(it), glyph: A.box(ig), wl: iw ? iw.l : null,
            iBg: is.backgroundColor, iBorder: parseFloat(is.borderTopWidth), iPx: parseFloat(is.fontSize), body: parseFloat(P("fontSize", "var(--amb-text-body)", menu)), iWeight: is.fontWeight, iColor: is.color, ink: P("color", "var(--amb-ink)", menu), iFont: is.fontFamily, mFont: getComputedStyle(menu.closest(".amb-thread")).fontFamily, iRadius: is.borderTopLeftRadius, radiusMd: P("borderTopLeftRadius", "var(--amb-radius-md)", menu), cursor: is.cursor, touch: is.touchAction, trans: is.transitionProperty
          };
          it.focus(); out.focusBg = getComputedStyle(it).backgroundColor; out.well = P("backgroundColor", "var(--amb-well)", menu); out.fv = it.matches(":focus-visible");
          /* a long row wraps inside the menu, the menu no wider than 20rem, its words lined up after the glyph */
          const last = items[items.length - 1], was = last.lastChild.textContent;
          last.lastChild.textContent = "Delete this line for everyone in the conversation, today and on every other phone";
          const lw = document.createRange(); lw.selectNodeContents(last.lastChild);
          out.long = { menu: A.box(menu), rects: [...lw.getClientRects()].map((r) => r.left), glyph: A.box(last.querySelector(":scope > svg")), item: A.box(last), rem: parseFloat(getComputedStyle(document.documentElement).fontSize) };
          last.lastChild.textContent = was;
          return out;
        });
        const D = `${K} the menu's measures`;
        if (Math.abs(d.item.l - d.menu.l - 5) > 0.5 || Math.abs(d.menu.r - d.item.r - 5) > 0.5) bad.push(`${D}: its rows stand ${(d.item.l - d.menu.l).toFixed(1)}px and ${(d.menu.r - d.item.r).toFixed(1)}px in from its edges, not its 1px edge and 4px`);
        if (!forced && d.mBorder !== `1px solid ${d.line}`) bad.push(`${D}: its edge is ${d.mBorder}, not 1px in the line ${d.line}`);
        if (d.radius !== d.radiusLg || d.shadow !== d.shadowCard) bad.push(`${D}: its corners are ${d.radius} (not ${d.radiusLg}) and its shadow ${d.shadow.slice(0, 40)}`);
        if (!forced && d.rxBorder !== `1px solid ${d.line}`) bad.push(`${D}: the row of reactions is parted from the rows by ${d.rxBorder}, not 1px in the line`);
        if (Math.abs(d.rx.b - d.optB - 5) > 0.5 || Math.abs(d.items[0].t - d.rx.b - 4) > 0.5) bad.push(`${D}: the reactions end ${(d.rx.b - d.optB).toFixed(1)}px over the parting line and the first row starts ${(d.items[0].t - d.rx.b).toFixed(1)}px under it, not 4 and 1 and 4`);
        if (d.items.some((r, k) => k && Math.abs(r.t - d.items[k - 1].b - 2) > 0.5)) bad.push(`${D}: its rows stand ${d.items.slice(1).map((r, k) => (r.t - d.items[k].b).toFixed(1)).join(", ")}px apart, not 2`);
        if (Math.abs(d.glyph.l - d.item.l - 12) > 0.5 || d.wl === null || Math.abs(d.wl - d.glyph.r - 12) > 0.75) bad.push(`${D}: a row's glyph stands ${(d.glyph.l - d.item.l).toFixed(1)}px in and its words ${d.wl === null ? "?" : (d.wl - d.glyph.r).toFixed(1)}px after it, not 12 and 12`);
        if (!forced && (/rgba?\(0, 0, 0, 0\)|transparent/.test(d.iBg) === false || d.iBorder !== 0)) bad.push(`${D}: a row at rest has a ground of ${d.iBg} and an edge of ${d.iBorder}px`);
        if (d.iPx !== d.body || d.iWeight !== "500" || (!forced && d.iColor !== d.ink) || d.iFont !== d.mFont) bad.push(`${D}: a row's words are ${d.iPx}px (body ${d.body}) at ${d.iWeight} in ${d.iColor} (ink ${d.ink}), ${d.iFont === d.mFont ? "the page's face" : "in " + d.iFont}`);
        if (d.iRadius !== d.radiusMd || d.cursor !== "pointer" || d.touch !== "manipulation" || !/background-color/.test(d.trans)) bad.push(`${D}: a row's corners ${d.iRadius}, cursor ${d.cursor}, touch ${d.touch}, its fill moving by ${d.trans}`);
        if (!forced && d.fv && d.focusBg !== d.well) bad.push(`${D}: a row the keyboard is on fills ${d.focusBg}, not the well ${d.well}`);
        if (d.long.menu.w > 20 * d.long.rem + 0.5 || d.long.rects.length < 2 || d.long.rects.some((l) => Math.abs(l - d.long.rects[0]) > 0.75) || d.long.item.r > d.long.menu.r) bad.push(`${D}: a long row leaves the menu ${d.long.menu.w.toFixed(1)}px wide in ${d.long.rects.length} lines starting at ${d.long.rects.map((l) => l.toFixed(0)).join(", ")}`);
        await shut();
        const e = await page.evaluate(() => {
          const A = window.__a68, P = (prop, val, at) => A.probe(prop, val, at), hd = A.head, back = hd.querySelector(":scope > .amb-circle"), who = hd.querySelector(".amb-thread__who"), title = who.querySelector(".amb-thread__title"), sub = who.querySelector(".amb-thread__sub"), to = who.querySelector(".amb-thread__to"), tw = to.querySelector(":scope > span"), ch = to.querySelector(":scope > svg"), ends = [...hd.querySelectorAll(".amb-thread__ends > *")], more = hd.querySelector('.amb-thread__ends [aria-label="More"]'), ts = getComputedStyle(title), ss = getComputedStyle(sub), tos = getComputedStyle(to);
          hd.scrollIntoView({ block: "center" });
          const out = { head: A.box(hd), back: A.box(back), who: A.box(who), title: A.box(title), sub: A.box(sub), tw: A.box(tw), ch: A.box(ch), ends: ends.map(A.box), tPx: parseFloat(ts.fontSize), title3: parseFloat(P("fontSize", "var(--amb-text-title3)", hd)), tWeight: ts.fontWeight, tLh: parseFloat(ts.lineHeight), sPx: parseFloat(ss.fontSize), foot: parseFloat(P("fontSize", "var(--amb-text-footnote)", hd)), sColor: ss.color, ink2: P("color", "var(--amb-ink-2)", hd), sLh: parseFloat(ss.lineHeight), toWeight: tos.fontWeight, toBg: tos.backgroundColor, toBorder: parseFloat(tos.borderTopWidth), toLh: parseFloat(tos.lineHeight), toCursor: tos.cursor, toTouch: tos.touchAction, chTrans: getComputedStyle(ch).transitionProperty, maxW: parseFloat(getComputedStyle(hd).maxWidth), rem: parseFloat(getComputedStyle(document.documentElement).fontSize) };
          /* a long answer line stays inside who, cut by an ellipsis */
          const was = tw.textContent; tw.textContent = "On ORD 0418, the second of three this week, for the Port store's Tuesday delivery";
          out.long = { to: A.box(to), tw: A.box(tw), ch: A.box(ch), who: A.box(who), ends: A.box(ends[0]), cut: getComputedStyle(tw).textOverflow, clip: getComputedStyle(tw).overflowX, lh: parseFloat(getComputedStyle(tw).lineHeight) };
          tw.textContent = was;
          out.to = A.box(to); out.twWords = A.words(tw); out.toAt = A.box(to.parentElement);
          /* More's menu at its narrowest: 12rem */
          more.click(); const mm = document.getElementById(more.getAttribute("aria-controls")); out.moreW = A.box(mm).w; more.click();
          return out;
        });
        const E = `${K} the head's measures`;
        if (Math.abs(e.back.t - e.head.t - 8) > 0.75 && Math.abs(e.who.t - e.head.t - 8) > 0.75) bad.push(`${E}: its contents stand ${(Math.min(e.back.t, e.who.t) - e.head.t).toFixed(1)}px under its top, not 8`);
        if (Math.abs(e.who.l - e.back.r - 8) > 0.5 || Math.abs(e.ends[0].l - e.who.r - 8) > 0.5) bad.push(`${E}: who stands ${(e.who.l - e.back.r).toFixed(1)}px after the back circle and ${(e.ends[0].l - e.who.r).toFixed(1)}px before the circles, not 8 and 8`);
        if (e.ends.length > 1 && Math.abs(e.ends[1].l - e.ends[0].r - 8) > 0.5) bad.push(`${E}: its end circles stand ${(e.ends[1].l - e.ends[0].r).toFixed(1)}px apart, not 8`);
        if (e.head.w > 36 * e.rem + 0.5) bad.push(`${E}: ${e.head.w.toFixed(1)}px wide, past 36rem`);
        if (Math.abs(e.tPx - e.title3) > 0.1 || e.tWeight !== "700" || Math.abs(e.tLh - e.tPx * 1.25) > 0.6 || Math.abs(e.title.h - e.tLh) > 1) bad.push(`${E}: the title is ${e.tPx}px (title3 ${e.title3}) at ${e.tWeight}, a line of ${e.tLh} and ${e.title.h.toFixed(1)}px high`);
        if (Math.abs(e.sub.t - e.title.b) > 0.75 || Math.abs(e.sPx - e.foot) > 0.1 || (!forced && e.sColor !== e.ink2) || Math.abs(e.sLh - e.sPx * 1.35) > 0.6) bad.push(`${E}: the line under the title stands ${(e.sub.t - e.title.b).toFixed(1)}px under it at ${e.sPx}px (footnote ${e.foot}) in ${e.sColor}, a line of ${e.sLh}`);
        if (Math.abs(e.tw.t - e.sub.b) > 1 || Math.abs(e.ch.l - e.tw.r - 2) > 0.75 || e.toWeight !== "600" || (!forced && !/rgba?\(0, 0, 0, 0\)|transparent/.test(e.toBg)) || e.toBorder !== 0 || Math.abs(e.toLh - e.foot * 1.35) > 0.6 || e.toCursor !== "pointer" || e.toTouch !== "manipulation" || !/transform/.test(e.chTrans)) bad.push(`${E}: the answer line's words stand ${(e.tw.t - e.sub.b).toFixed(1)}px under the line over them, its chevron ${(e.ch.l - e.tw.r).toFixed(1)}px after them, weight ${e.toWeight}, ground ${e.toBg}, edge ${e.toBorder}, a line of ${e.toLh}, cursor ${e.toCursor}, touch ${e.toTouch}, the chevron turning by ${e.chTrans}`);
        if (!e.twWords || Math.abs(e.twWords.l - e.title.l) > 0.5 || Math.abs(e.to.r - e.ch.r) > 0.75 || Math.abs(e.toAt.r - e.to.r) > 0.75 || Math.abs(e.ch.w - 16) > 0.1 || Math.abs(e.ch.h - 16) > 0.1) bad.push(`${E}: the answer line's words start ${e.twWords ? (e.twWords.l - e.title.l).toFixed(1) : "?"}px from the title's, the line ends ${(e.to.r - e.ch.r).toFixed(1)}px past its chevron and its menu's place ${(e.toAt.r - e.to.r).toFixed(1)}px past the line (a menu turned toward the start ends where the line does), the chevron ${e.ch.w.toFixed(1)} by ${e.ch.h.toFixed(1)}px, not 16`);
        if (e.long.to.r > e.long.who.r + 0.5 || e.long.ch.r > e.long.who.r + 0.5 || e.long.tw.r > e.long.ch.l + 0.5 || e.long.ch.w < 15.9 || e.long.tw.h > e.long.lh + 1 || e.long.cut !== "ellipsis" || e.long.clip !== "hidden") bad.push(`${E}: a long answer line runs to ${e.long.to.r.toFixed(1)}, its words to ${e.long.tw.r.toFixed(1)} and its chevron (${e.long.ch.w.toFixed(1)}px) to ${e.long.ch.r.toFixed(1)} against who's end at ${e.long.who.r.toFixed(1)}, ${e.long.tw.h.toFixed(1)}px high, cut by ${e.long.cut}, ${e.long.clip}`);
        if (Math.abs(e.moreW - 12 * e.rem) > 0.5) bad.push(`${E}: More's menu of two short rows is ${e.moreW.toFixed(1)}px wide, not 12rem`);
        const nb = await page.evaluate(() => { const A = window.__a68, n = A.form.querySelector(".amb-thread__jump-n"), s = getComputedStyle(n), w = A.words(n), b = A.box(n), was = n.textContent; n.textContent = "3"; const one = { b: A.box(n), w: A.words(n) }; n.textContent = "99+"; const three = { b: A.box(n), w: A.words(n) }; n.textContent = was; return { one, three, b, w, radius: s.borderTopLeftRadius, pill: A.probe("borderTopLeftRadius", "var(--amb-radius-pill)", n), bg: s.backgroundColor, accent: A.probe("backgroundColor", "var(--amb-accent)", n), color: s.color, on: A.probe("color", "var(--amb-on-accent)", n), num: s.fontVariantNumeric, shadow: getComputedStyle(n.parentElement).boxShadow, card: A.probe("boxShadow", "var(--amb-shadow-glass)", n) }; });
        if (Math.abs(nb.one.b.h - 20) > 0.5 || nb.one.b.w < nb.one.b.h - 0.1 || !nb.one.w || Math.abs((nb.one.w.l + nb.one.w.r) / 2 - nb.one.b.cx) > 0.1) bad.push(`${J}: a count of one figure is ${nb.one.b.w.toFixed(1)} by ${nb.one.b.h.toFixed(1)}px, its figure ${nb.one.w ? ((nb.one.w.l + nb.one.w.r) / 2 - nb.one.b.cx).toFixed(2) + "px off its middle" : "missing"}`);
        if (!nb.three.w || nb.three.w.l - nb.three.b.l < 5.5 || nb.three.b.r - nb.three.w.r < 5.5 || Math.abs(nb.three.b.h - 20) > 0.5) bad.push(`${J}: a count of 99+ stands ${nb.three.w ? (nb.three.w.l - nb.three.b.l).toFixed(1) + " and " + (nb.three.b.r - nb.three.w.r).toFixed(1) : "?"}px in from its ends, ${nb.three.b.h.toFixed(1)}px high`);
        if (Math.abs(nb.b.h - 20) > 0.5 || nb.b.w < 19.5 || nb.radius !== nb.pill || !nb.w || Math.abs((nb.w.l + nb.w.r) / 2 - nb.b.cx) > 0.75 || Math.abs((nb.w.t + nb.w.b) / 2 - nb.b.cy) > 1.5) bad.push(`${J}: its count is ${nb.b.w.toFixed(1)} by ${nb.b.h.toFixed(1)}px, corners ${nb.radius}, its figure ${nb.w ? "off its middle" : "missing"}`);
        if (!forced && (nb.bg !== nb.accent || nb.color !== nb.on)) bad.push(`${J}: its count is ${nb.color} on ${nb.bg}, not on-accent on the accent`);
        if (!/tabular-nums/.test(nb.num) || nb.shadow !== nb.card) bad.push(`${J}: its figure is ${nb.num}, its circle's shadow ${nb.shadow.slice(0, 40)}`);
        /* (6) a menu turned at the other end: a line of mine, and More at the head's start */
        const fl2 = await page.evaluate(() => {
          const A = window.__a68, out = {};
          const mine = A.th.querySelector(':scope > .amb-msg--mine > button.amb-msg__text[aria-controls]'), li = mine.closest(".amb-msg");
          li.style.position = "fixed"; li.style.left = "8px"; li.style.top = "200px"; li.style.width = "120px";
          mine.click(); const m1 = document.getElementById(mine.getAttribute("aria-controls")); out.mine = { flip: m1.hasAttribute("data-amb-flip"), box: A.box(m1), li: A.box(li) }; mine.click();
          li.style.position = li.style.left = li.style.top = li.style.width = "";
          const ends = A.head.querySelector(".amb-thread__ends"), more = ends.querySelector('[aria-label="More"]');
          ends.style.position = "fixed"; ends.style.left = "8px"; ends.style.top = "200px";
          more.click(); const m2 = document.getElementById(more.getAttribute("aria-controls")); out.more = { flip: m2.hasAttribute("data-amb-flip"), box: A.box(m2), at: A.box(more) }; more.click();
          ends.style.position = ends.style.left = ends.style.top = "";
          out.vw = document.documentElement.clientWidth;
          return out;
        });
        if (!fl2.mine.flip || Math.abs(fl2.mine.box.l - fl2.mine.li.l) > 1 || fl2.mine.box.r > fl2.vw + 0.5) bad.push(`${K} a menu of mine at the window's start: ${fl2.mine.flip ? "turned" : "not turned"}, from ${fl2.mine.box.l.toFixed(1)} (its line from ${fl2.mine.li.l.toFixed(1)})`);
        if (!fl2.more.flip || Math.abs(fl2.more.box.l - fl2.more.at.l) > 1) bad.push(`${K} More at the window's start: ${fl2.more.flip ? "turned" : "not turned"}, its menu from ${fl2.more.box.l.toFixed(1)} (the circle from ${fl2.more.at.l.toFixed(1)})`);
        /* (7) a tap in a sheet leaves an open line and an open menu on the page behind it open */
        await page.evaluate(() => document.querySelector('[aria-controls="part-acts-3"]').scrollIntoView({ block: "center" }));
        await tapAt('[aria-controls="part-acts-3"]');
        await page.evaluate(() => { const A = window.__a68, more = A.head.querySelector('.amb-thread__ends [aria-label="More"]'); const d = document.createElement("dialog"); d.className = "amb-sheet"; d.id = "probe68"; d.setAttribute("aria-label", "A sheet"); const p = document.createElement("p"); p.textContent = "Words in a sheet"; p.id = "probe68-p"; d.append(p); document.getElementById("sheet-actions").after(d); d.showModal(); window.__more = more; });
        await page.waitForTimeout(80);
        await tapAt("#probe68-p");
        const ly = await page.evaluate(() => ({ line: document.querySelector('[aria-controls="part-acts-3"]').getAttribute("aria-expanded") }));
        await page.evaluate(() => document.getElementById("probe68").close());
        await shut();
        await page.evaluate(() => { const more = window.__more; more.scrollIntoView({ block: "center" }); more.click(); document.getElementById("probe68").showModal(); });
        await page.waitForTimeout(80);
        await tapAt("#probe68-p");
        const ly2 = await page.evaluate(() => { const o = window.__more.getAttribute("aria-expanded"); document.getElementById("probe68").close(); window.__more.click(); return o; });
        if (ly.line !== "true" || ly2 !== "true") bad.push(`${K}: a tap in a sheet shut ${ly.line !== "true" ? "the open line" : ""}${ly.line !== "true" && ly2 !== "true" ? " and " : ""}${ly2 !== "true" ? "the open menu" : ""} on the page behind it`);
        /* (8) a line the app draws open is placed as it lands: the last line drawn again with its menu open opens over the line */
        const drawn = await page.evaluate(() => new Promise((done) => {
          const A = window.__a68, ls = [...A.th.querySelectorAll(":scope > .amb-msg > button.amb-msg__text[aria-controls]")], b = ls[ls.length - 1], li = b.closest(".amb-msg");
          li.scrollIntoView({ block: "center" });
          const c = li.cloneNode(true); c.querySelector(".amb-msg__text").setAttribute("aria-expanded", "true"); const acts = c.querySelector(".amb-msg__acts"); acts.hidden = false; acts.removeAttribute("data-amb-up");
          li.replaceWith(c);
          setTimeout(() => { const o = { up: acts.hasAttribute("data-amb-up"), box: A.box(acts), li: A.box(c) }; c.querySelector(".amb-msg__text").click(); done(o); }, 60);
        }));
        if (!drawn.up || drawn.box.b > drawn.li.t + 0.5) bad.push(`${K}: a last line drawn open by the app is ${drawn.up ? "marked up" : "not placed"}, its menu's foot ${(drawn.box.b - drawn.li.t).toFixed(1)}px from the line's top`);
        /* (8b) a line near the foot of what scrolls it opens its menu over it, though the window has room under that foot: the menu stays
           inside the scroller's view, never cut by its edge */
        const sb = await page.evaluate(() => new Promise((done) => {
          const A = window.__a68, sc = A.scroller();
          if (sc === document.scrollingElement) { done(null); return; }
          sc.style.height = sc.style.maxHeight = Math.round(innerHeight * 0.55) + "px";
          const b = document.querySelector('[aria-controls="part-acts-3"]'), li = b.closest(".amb-msg");
          sc.scrollTop += A.box(li).b - (A.box(sc).b - 40);
          setTimeout(() => {
            const s0 = A.box(sc), l0 = A.box(li);
            b.click(); const m = document.getElementById("part-acts-3"), o = { up: m.hasAttribute("data-amb-up"), menu: A.box(m), sc: s0, li: l0, vh: innerHeight }; b.click();
            sc.style.height = sc.style.maxHeight = ""; done(o);
          }, 60);
        }));
        if (!sb) seen.push(`${K}: the page scrolls itself, so no scroller's foot stands over the window's`);
        else if (sb.vh - sb.sc.b < sb.menu.h + 16 || sb.sc.b - sb.li.b > sb.menu.h) seen.push(`${K}: a line at a scroller's foot not read (the scroller ends ${sb.sc.b.toFixed(0)}, the line ${sb.li.b.toFixed(0)}, the menu ${sb.menu.h.toFixed(0)}px)`);
        else if (!sb.up || sb.menu.b > sb.sc.b + 0.5) bad.push(`${K}: a line ${(sb.sc.b - sb.li.b).toFixed(1)}px over its scroller's foot opened its menu ${sb.up ? "over it" : "under it"}, its foot at ${sb.menu.b.toFixed(1)} against the scroller's at ${sb.sc.b.toFixed(1)}`);
        /* (9) the keyboard: Enter on More while the answer line's menu is open shuts that one; Escape gives More the focus back; an
           Escape with the focus nowhere in a menu shuts every open menu */
        await page.evaluate(() => window.__a68.head.scrollIntoView({ block: "center" }));
        await tapAt(".amb-thread__to");
        await page.evaluate(() => window.__a68.head.querySelector('.amb-thread__ends [aria-label="More"]').focus());
        await page.keyboard.press("Enter"); await page.waitForTimeout(60);
        const k1 = await page.evaluate(() => { const h = window.__a68.head; return { to: h.querySelector(".amb-thread__to").getAttribute("aria-expanded"), more: h.querySelector('[aria-label="More"]').getAttribute("aria-expanded") }; });
        if (k1.to !== "false" || k1.more !== "true") bad.push(`${K}: Enter on More left the answer line's menu ${k1.to} and More's ${k1.more}`);
        await page.evaluate(() => document.querySelector("#part-more > .amb-menu__item").focus());
        await page.keyboard.press("Escape"); await page.waitForTimeout(60);
        const k2 = await page.evaluate(() => { const m = window.__a68.head.querySelector('[aria-label="More"]'); return { ex: m.getAttribute("aria-expanded"), focus: document.activeElement === m }; });
        if (k2.ex !== "false" || !k2.focus) bad.push(`${K}: Escape in More's menu left it ${k2.ex}, the focus ${k2.focus ? "on More" : "elsewhere"}`);
        await tapAt(".amb-thread__to");
        await page.evaluate(() => document.activeElement && document.activeElement.blur());
        await page.keyboard.press("Escape"); await page.waitForTimeout(60);
        if ((await page.evaluate(() => window.__a68.head.querySelector(".amb-thread__to").getAttribute("aria-expanded"))) !== "false") bad.push(`${K}: an Escape with the focus outside the open menu left it open`);
        /* (10) a tap elsewhere (the head's title, which acts on nothing) shuts an open menu, and an open line */
        await tapAt(".amb-thread__to");
        await tapAt(".amb-thread__head .amb-thread__title");
        const t1 = await page.evaluate(() => window.__a68.head.querySelector(".amb-thread__to").getAttribute("aria-expanded"));
        await page.evaluate(() => document.querySelector('[aria-controls="part-acts-3"]').scrollIntoView({ block: "center" }));
        await tapAt('[aria-controls="part-acts-3"]');
        await page.evaluate(() => { const A = window.__a68, sc = A.scroller(), b = document.querySelector('[aria-controls="part-acts-3"]'); sc.scrollTop += A.box(b).t - A.box(A.head).b - 60; });
        await tapAt(".amb-thread__head .amb-thread__title");
        const t2 = await page.evaluate(() => document.querySelector('[aria-controls="part-acts-3"]').getAttribute("aria-expanded"));
        if (t1 !== "false" || t2 !== "false") bad.push(`${K}: a tap elsewhere left ${t1 !== "false" ? "the open menu " + t1 : ""}${t2 !== "false" ? " the open line " + t2 : ""}`);
        await shut();
        /* (11) in a sheet: Escape in a menu shuts it, gives its control the focus and the sheet stays; a sheet asked to shut straight
           after is told no; a second Escape shuts the sheet */
        await page.evaluate(() => { const A = window.__a68, d = document.getElementById("probe68"), c = A.head.cloneNode(true); c.querySelectorAll("[id]").forEach((x) => { x.id = "s68-" + x.id; }); c.querySelectorAll("[aria-controls]").forEach((x) => x.setAttribute("aria-controls", "s68-" + x.getAttribute("aria-controls"))); c.querySelectorAll("[aria-expanded]").forEach((x) => x.setAttribute("aria-expanded", "false")); c.querySelectorAll(".amb-menu").forEach((x) => { x.hidden = true; }); d.append(c); d.showModal(); });
        await page.waitForTimeout(80);
        await tapAt("#probe68 .amb-thread__to");
        await page.evaluate(() => { document.querySelector("#s68-part-to > .amb-menu__item").focus(); window.__esc = null; document.addEventListener("keydown", (e) => { if (e.key === "Escape" && window.__esc === null) window.__esc = e.defaultPrevented; }); });
        await page.keyboard.press("Escape"); await page.waitForTimeout(60);
        const sh = await page.evaluate(() => { const to = document.querySelector("#probe68 .amb-thread__to"); return { ex: to.getAttribute("aria-expanded"), focus: document.activeElement === to, open: document.getElementById("probe68").open, taken: window.__esc }; });
        if (sh.taken !== true) bad.push(`${K}: an app's own Escape listener reads the Escape that shut a menu as ${sh.taken === null ? "never sent" : "not taken"}`);
        if (sh.ex !== "false" || !sh.focus || !sh.open) bad.push(`${K}: Escape in a menu in a sheet left it ${sh.ex}, the focus ${sh.focus ? "on its control" : "elsewhere"}, the sheet ${sh.open ? "open" : "shut"}`);
        await tapAt("#probe68 .amb-thread__to");
        const asked = await page.evaluate(() => new Promise((done) => {
          const d = document.getElementById("probe68"), row = document.querySelector("#s68-part-to > .amb-menu__item");
          row.focus(); row.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
          const c1 = new Event("cancel", { cancelable: true }); d.dispatchEvent(c1);
          setTimeout(() => { const c2 = new Event("cancel", { cancelable: true }); d.dispatchEvent(c2); done([c1.defaultPrevented, c2.defaultPrevented]); }, 20);
        }));
        if (asked[0] !== true || asked[1] !== false) bad.push(`${K}: a sheet asked to shut straight after an Escape that shut its menu was told ${asked[0] ? "no" : "yes"}, and later ${asked[1] ? "no" : "yes"}`);
        await page.keyboard.press("Escape"); await page.waitForTimeout(80);
        if (await page.evaluate(() => document.getElementById("probe68").open)) bad.push(`${K}: a second Escape did not shut the sheet`);
        /* (13) an app's own bare button rule, in a stylesheet of the page's origin, reaches neither a menu's rows nor the answer line */
        if (width === 390 && scheme === "light" && !forced) {
          await page.route("**/consumer-68.css", (r) => r.fulfill({ contentType: "text/css", body: "button { font: italic 700 13px/1 monospace; letter-spacing: 2px; text-transform: uppercase; text-align: center; margin: 6px; padding: 9px 13px; color: rgb(255, 0, 0); background: rgb(255, 255, 0); border: 3px solid rgb(255, 0, 0); }" }));
          await page.evaluate(() => new Promise((done) => { const b = document.createElement("button"); b.id = "probe68-bare"; b.type = "button"; b.textContent = "x"; document.body.append(b); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "./consumer-68.css"; l.id = "probe68-css"; l.onload = done; l.onerror = done; document.head.append(l); }));
          await page.evaluate(() => document.querySelector('[aria-controls="part-acts-3"]').scrollIntoView({ block: "center" }));
          await tapAt('[aria-controls="part-acts-3"]');
          const cs = await page.evaluate(() => {
            const A = window.__a68, P = (prop, val, at) => A.probe(prop, val, at), menu = document.getElementById("part-acts-3"), it = menu.querySelector(":scope > .amb-menu__item"), is = getComputedStyle(it), g = it.querySelector(":scope > svg"), w = A.words(it);
            const face = getComputedStyle(menu.closest(".amb-thread")).fontFamily, bare = getComputedStyle(document.getElementById("probe68-bare")).fontFamily;
            const row = { in: A.box(it).l - A.box(menu).l, g: A.box(g).l - A.box(it).l, w: w ? w.l - A.box(g).r : null, h: A.box(it).h, px: parseFloat(is.fontSize), body: parseFloat(P("fontSize", "var(--amb-text-body)", menu)), font: is.fontFamily, style: is.fontStyle, weight: is.fontWeight, ls: is.letterSpacing, tt: is.textTransform, color: is.color, ink: P("color", "var(--amb-ink)", menu), bg: is.backgroundColor, border: parseFloat(is.borderTopWidth) };
            it.closest(".amb-msg").querySelector(".amb-msg__text").click();
            const hd = A.head, title = hd.querySelector(".amb-thread__title"), to = hd.querySelector(".amb-thread__to"), tw = to.querySelector(":scope > span"), ch = to.querySelector(":scope > svg"), ts = getComputedStyle(to), tww = A.words(tw);
            hd.scrollIntoView({ block: "center" });
            const line = { wl: tww ? tww.l - A.box(title).l : null, end: A.box(to).r - A.box(ch).r, font: ts.fontFamily, tFont: getComputedStyle(title).fontFamily, px: parseFloat(ts.fontSize), foot: parseFloat(P("fontSize", "var(--amb-text-footnote)", hd)), style: ts.fontStyle, weight: ts.fontWeight, ls: ts.letterSpacing, tt: ts.textTransform, color: ts.color, accent: P("color", "var(--amb-accent)", to), bg: ts.backgroundColor, border: parseFloat(ts.borderTopWidth), h: A.box(to).h };
            document.getElementById("probe68-css").remove(); document.getElementById("probe68-bare").remove();
            return { face, bare, row, line };
          });
          const X = `${K} under an app's bare button rule`;
          if (!/monospace/.test(cs.bare)) bad.push(`${X}: the rule is not live (a bare button is in ${cs.bare})`);
          else {
            const r = cs.row, l = cs.line;
            if (Math.abs(r.in - 5) > 0.5 || Math.abs(r.g - 12) > 0.5 || r.w === null || Math.abs(r.w - 12) > 0.75 || r.h < 44) bad.push(`${X}: a menu's row stands ${r.in.toFixed(1)}px in, its glyph ${r.g.toFixed(1)}px in and its words ${r.w === null ? "?" : r.w.toFixed(1)}px after it, ${r.h.toFixed(1)}px high`);
            if (r.font !== cs.face || r.style !== "normal" || Math.abs(r.px - r.body) > 0.1 || r.weight !== "500" || r.ls !== "normal" || r.tt !== "none" || r.color !== r.ink || !/rgba?\(0, 0, 0, 0\)|transparent/.test(r.bg) || r.border !== 0) bad.push(`${X}: a menu's row is ${r.style} ${r.weight} ${r.px}px (body ${r.body}) in ${r.font === cs.face ? "the page's face" : r.font}, spaced ${r.ls}, ${r.tt}, ${r.color} on ${r.bg}, an edge of ${r.border}px`);
            if (l.wl === null || Math.abs(l.wl) > 0.5 || Math.abs(l.end) > 0.75 || l.h < 44) bad.push(`${X}: the answer line's words start ${l.wl === null ? "?" : l.wl.toFixed(1)}px from the title's, the line ends ${l.end.toFixed(1)}px past its chevron, ${l.h.toFixed(1)}px high`);
            if (l.font !== l.tFont || l.style !== "normal" || Math.abs(l.px - l.foot) > 0.1 || l.weight !== "600" || l.ls !== "normal" || l.tt !== "none" || l.color !== l.accent || !/rgba?\(0, 0, 0, 0\)|transparent/.test(l.bg) || l.border !== 0) bad.push(`${X}: the answer line is ${l.style} ${l.weight} ${l.px}px (footnote ${l.foot}) in ${l.font === l.tFont ? "the title's face" : l.font}, spaced ${l.ls}, ${l.tt}, ${l.color} on ${l.bg}, an edge of ${l.border}px`);
          }
        }
        /* (14) the keyboard (the review's M4, M5, L1 and L2): a choice made by Enter shuts its menu and gives its control the focus back; Tab
           past a menu's last row shuts it; a menu opened shuts an open line, and a line opened shuts an open menu, though the focus never
           left it (a script's click, as a screen reader's may be); ArrowUp from a line's reactions goes to its last row */
        await page.evaluate(() => window.__a68.head.scrollIntoView({ block: "center" }));
        await page.evaluate(() => window.__a68.head.querySelector(".amb-thread__to").focus());
        await page.keyboard.press("Enter"); await page.waitForTimeout(40);
        await page.keyboard.press("Tab"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter"); await page.waitForTimeout(60);
        const kc = await page.evaluate(() => { const to = window.__a68.head.querySelector(".amb-thread__to"); return { ex: to.getAttribute("aria-expanded"), focus: document.activeElement === to, on: document.activeElement ? document.activeElement.className || document.activeElement.nodeName : "none" }; });
        if (kc.ex !== "false" || !kc.focus) bad.push(`${K}: a choice made by Enter left its menu ${kc.ex}, the focus on ${kc.focus ? "its control" : kc.on}`);
        await page.evaluate(() => { const more = window.__a68.head.querySelector('.amb-thread__ends [aria-label="More"]'); more.focus(); });
        await page.keyboard.press("Enter"); await page.waitForTimeout(40);
        await page.evaluate(() => { const rows = document.querySelectorAll("#part-more > .amb-menu__item"); rows[rows.length - 1].focus(); });
        await page.keyboard.press("Tab"); await page.waitForTimeout(60);
        const kt = await page.evaluate(() => { const more = window.__a68.head.querySelector('.amb-thread__ends [aria-label="More"]'); return { ex: more.getAttribute("aria-expanded"), hidden: document.getElementById("part-more").hidden, inside: document.getElementById("part-more").contains(document.activeElement) }; });
        if (kt.inside) bad.push(`${K}: Tab from More's last row stayed in the menu`);
        else if (kt.ex !== "false" || !kt.hidden) bad.push(`${K}: Tab past More's last row left its menu ${kt.ex}, ${kt.hidden ? "hidden" : "shown"}`);
        /* a line's acts too: Tab past its last row shuts the line (the re-check's M2: it stood open over the next line's words, which took the focus) */
        await page.evaluate(() => { const b = document.querySelector('[aria-controls="part-acts-4"]'); b.scrollIntoView({ block: "center" }); if (b.getAttribute("aria-expanded") !== "true") b.click(); const rows = document.querySelectorAll("#part-acts-4 > .amb-menu__item"); rows[rows.length - 1].focus(); });
        await page.keyboard.press("Tab"); await page.waitForTimeout(60);
        const ka = await page.evaluate(() => { const b = document.querySelector('[aria-controls="part-acts-4"]'), m = document.getElementById("part-acts-4"); return { ex: b.getAttribute("aria-expanded"), hidden: m.hidden, inside: m.contains(document.activeElement) }; });
        if (ka.inside) bad.push(`${K}: Tab from a line's last row stayed in its menu`);
        else if (ka.ex !== "false" || !ka.hidden) bad.push(`${K}: Tab past a line's last row left it ${ka.ex}, its menu ${ka.hidden ? "hidden" : "shown"}`);
        await page.evaluate(() => { const b = document.querySelector('[aria-controls="part-acts-4"]'); if (b.getAttribute("aria-expanded") === "true") b.click(); });
        await page.evaluate(() => { const more = window.__a68.head.querySelector('.amb-thread__ends [aria-label="More"]'); if (more.getAttribute("aria-expanded") === "true") more.click(); });
        const kl = await page.evaluate(() => {
          const A = window.__a68, more = A.head.querySelector('.amb-thread__ends [aria-label="More"]'), line = document.querySelector('[aria-controls="part-acts-3"]');
          line.click(); more.click(); const a = { line: line.getAttribute("aria-expanded"), more: more.getAttribute("aria-expanded") };
          line.click(); const b = { line: line.getAttribute("aria-expanded"), more: more.getAttribute("aria-expanded") };
          if (line.getAttribute("aria-expanded") === "true") line.click(); if (more.getAttribute("aria-expanded") === "true") more.click();
          return { a, b };
        });
        if (kl.a.line !== "false" || kl.a.more !== "true") bad.push(`${K}: More opened by a click with a line open left the line ${kl.a.line} and More ${kl.a.more}: one open at a time`);
        if (kl.b.line !== "true" || kl.b.more !== "false") bad.push(`${K}: a line opened by a click with More open left the line ${kl.b.line} and More ${kl.b.more}: one open at a time`);
        await page.evaluate(() => { const b = document.querySelector('[aria-controls="part-acts-3"]'); b.scrollIntoView({ block: "center" }); b.focus(); });
        await page.keyboard.press("Enter"); await page.waitForTimeout(60);
        await page.evaluate(() => document.querySelector("#part-acts-3 .amb-react__opt").focus());
        await page.keyboard.press("ArrowUp"); await page.waitForTimeout(30);
        const ku = await page.evaluate(() => { const rows = [...document.querySelectorAll("#part-acts-3 > .amb-menu__item")]; return { at: rows.indexOf(document.activeElement), n: rows.length }; });
        if (ku.at !== ku.n - 1) bad.push(`${K}: ArrowUp from a line's reactions went to row ${ku.at + 1} of ${ku.n}, not the last`);
        await shut();
        /* (15) a short thread brings the box up under the head: a menu of the head stands over the box, every row taken by a tap (the
           review's H2) */
        const hb = await page.evaluate(() => {
          const A = window.__a68, lis = [...A.th.children];
          lis.forEach((x, i) => { if (i > 1) x.style.display = "none"; });
          A.head.scrollIntoView({ block: "start" });
          const out = [];
          for (const [n, c] of [["More", A.head.querySelector('.amb-thread__ends [aria-label="More"]')], ["the answer line", A.head.querySelector(".amb-thread__to")]]) {
            c.click(); const m = document.getElementById(c.getAttribute("aria-controls"));
            out.push({ n, over: A.box(m).b > A.box(A.form).t + 1, rows: [...m.querySelectorAll(":scope > .amb-menu__item")].map((r) => A.hits(r)) });
            c.click();
          }
          lis.forEach((x) => { x.style.display = ""; });
          return out;
        });
        for (const o of hb) {
          if (!o.over) seen.push(`${K} a short thread: ${o.n}'s menu did not reach the box`);
          else if (o.rows.some((h) => !h)) bad.push(`${K} a short thread: ${o.n}'s menu runs over the box and ${o.rows.filter((h) => !h).length} of its ${o.rows.length} rows are covered (a hit at a row's middle lands elsewhere)`);
        }
        /* (16) a long choice keeps the answer line's menu inside the window: it hangs from the head's start (the review's M2) */
        const lc = await page.evaluate(() => {
          const A = window.__a68, to = A.head.querySelector(".amb-thread__to"), m = document.getElementById(to.getAttribute("aria-controls")), row = m.querySelector(":scope > .amb-menu__item"), was = row.firstChild.textContent;
          A.head.scrollIntoView({ block: "center" });
          row.firstChild.textContent = "ORD 0418, the second of three orders this week, for the Port store's Tuesday delivery";
          to.click(); const o = { box: A.box(m), vw: document.documentElement.clientWidth, rh: A.box(row).h }; to.click();
          row.firstChild.textContent = was; return o;
        });
        if (lc.box.l < -0.5 || lc.box.r > lc.vw + 0.5) bad.push(`${K}: with a long choice the answer line's menu stands ${lc.box.l.toFixed(1)} to ${lc.box.r.toFixed(1)} in a window of ${lc.vw}`);
        seen.push(`${K}: a long choice's menu ${lc.box.l.toFixed(1)} to ${lc.box.r.toFixed(1)} of ${lc.vw}, the row ${lc.rh.toFixed(0)}px high`);
        /* (17) at 200% text the count on the way down holds its figure: as high as its line and as wide (the review's L4) */
        const ct = await page.evaluate(() => {
          const A = window.__a68, n = A.form.querySelector(".amb-thread__jump-n");
          document.documentElement.style.fontSize = "200%";
          const s = getComputedStyle(n), o = { h: A.box(n).h, w: A.box(n).w, px: parseFloat(s.fontSize), lh: parseFloat(s.lineHeight) };
          document.documentElement.style.fontSize = ""; return o;
        });
        if (ct.h < ct.px * 1.25 - 0.5 || ct.w < ct.h - 0.5) bad.push(`${K}: at 200% text the count is ${ct.w.toFixed(1)} by ${ct.h.toFixed(1)}px for ${ct.px}px figures (its line ${ct.lh}px)`);
        /* (18) a line written open in the page's own markup is placed as the page opens, and moves nothing: the Parts' last line, below the
           window, opens over its line (the review's M1) */
        if (width === 390 && scheme === "light" && !forced) {
          const p2 = await context.newPage();
          await p2.route("**/specimen/", async (r) => { const res = await r.fetch(); const html = (await res.text()).replace('aria-expanded="false" aria-controls="part-acts-6"', 'aria-expanded="true" aria-controls="part-acts-6"').replace('id="part-acts-6" hidden', 'id="part-acts-6"'); await r.fulfill({ response: res, body: html }); });
          await p2.goto(URL, { waitUntil: "load" });
          await p2.waitForTimeout(200);
          const wo = await p2.evaluate(() => { const m = document.getElementById("part-acts-6"), t = document.getElementById("top"); const m2 = document.getElementById("part-acts-2"); return { written: !!m && !m.hidden, up: !!m && m.hasAttribute("data-amb-up"), up2: !m2 || m2.hidden ? null : m2.hasAttribute("data-amb-up"), y: t ? t.scrollTop : -1, py: document.scrollingElement.scrollTop }; });
          await p2.close();
          if (!wo.written) bad.push(`${K}: the specimen served with its last line open did not hold it open`);
          else if (!wo.up || wo.y > 0 || wo.py > 0) bad.push(`${K}: a line written open below the window is ${wo.up ? "placed" : "not placed"} as the page opens, the page scrolled ${wo.y}px and ${wo.py}px`);
          /* out of sight, a line reads its own place: the specimen's second line, written open with four lines under it, keeps its menu under
             it (read on the window, it went over the first line and took its taps) */
          if (wo.up2 === null) bad.push(`${K}: the specimen's second line is not written open`);
          else if (wo.up2) bad.push(`${K}: the second line, written open with lines under it, was placed over its line as the page opened`);
          /* (21) a line the app draws open above the window reads its own place, and a box the page does not draw bounds nothing there (the
             re-check's L1: a hidden box measures 0, which turned such a menu over its line) */
          const hz = await page.evaluate(() => new Promise((done) => {
            const A = window.__a68, sc = A.scroller(), li = document.querySelector('[aria-controls="part-acts-5"]').closest(".amb-msg");
            li.scrollIntoView({ block: "center", behavior: "instant" });
            sc.scrollTo({ top: sc.scrollTop + A.box(li).b + 40, behavior: "instant" });
            const f = document.createElement("form"); f.className = "amb-compose"; f.hidden = true; document.querySelector(".amb-shell").appendChild(f);
            const c = li.cloneNode(true), acts = c.querySelector(".amb-msg__acts");
            c.querySelector(".amb-msg__text").setAttribute("aria-expanded", "true"); acts.hidden = false;
            li.replaceWith(c);
            setTimeout(() => { const o = { up: acts.hasAttribute("data-amb-up"), b: A.box(c).b }; c.replaceWith(li); f.remove(); done(o); }, 80);
          }));
          if (hz.b > 0) bad.push(`${K}: the line drawn open for the box not drawn stood in the window (its foot at ${hz.b.toFixed(0)}), so it proves nothing`);
          else if (hz.up) bad.push(`${K}: a line the app drew open above the window, with a box the page does not draw, turned its menu over its line`);
        }
      } else {
        /* (4) a phone held wide: the head rides down onto the box, and the box stands over it */
        const w = await page.evaluate(() => {
          const A = window.__a68, f = A.form, add = f.querySelector(":scope > .amb-compose__add"), area = f.querySelector(":scope > textarea"), send = f.querySelector(":scope > textarea ~ .amb-circle"), ref = f.querySelector(":scope > .amb-compose__ref .amb-circle");
          add.scrollIntoView({ block: "center" });
          const hb = A.box(A.head), fb = A.box(f), over = hb.b > fb.t && hb.t < fb.b;
          return { over, head: hb, form: fb, hits: [["the circle that adds a photo", add], ["the field", area], ["Send", send], ["the reply line's cancel", ref]].filter((x) => x[1]).map(([n, e]) => [n, A.hits(e)]), bg: getComputedStyle(f).backgroundColor, ground: A.probe("backgroundColor", "var(--amb-table-ground, var(--amb-base))", f.parentElement) };
        });
        if (!w.over) seen.push(`${K}: the head did not reach the box at this scroll (head ${w.head.t.toFixed(0)} to ${w.head.b.toFixed(0)}, box from ${w.form.t.toFixed(0)})`);
        else seen.push(`${K}: the head ${w.head.t.toFixed(0)} to ${w.head.b.toFixed(0)} over the box from ${w.form.t.toFixed(0)}`);
        for (const [n, ok] of w.hits) if (!ok) bad.push(`${K}: ${n} is covered where it stands (a hit at its middle lands elsewhere)`);
        if (w.bg !== w.ground) bad.push(`${K}: the box's ground is ${w.bg}, not the thread's ${w.ground}`);
        /* (12) on a short screen a line's menu stands whole between the head (or, with no head, the app bar) and the dock under the thread,
           what scrolls the line moving to make room; a menu taller than that room stands from the head's foot, its first rows in sight; and
           every row in sight is taken by a tap. Read on the lines the review found cut (the first, the third, a photo's), each from the middle
           of the screen, and on a line just under the head and just under the bar, made tall (the review's H1: at 320 by 568 two rows stood
           under the tab bar, at 568 by 320 seven of a photo's eight) */
        const room68 = (id, place, noHead, opt) => page.evaluate(([id, place, noHead, opt]) => {
          const A = window.__a68, sc = A.scroller(), b = document.querySelector(`[aria-controls="${id}"]`), li = b.closest(".amb-msg"), w = b.lastChild;
          /* a short thread: the line is its thread's last, so its box stands straight under it */
          const after = opt === "short" ? [...li.parentElement.children].slice([...li.parentElement.children].indexOf(li) + 1) : [];
          after.forEach((x) => { x.style.display = "none"; });
          if (noHead) { A.head.style.display = "none"; window.__words = w.textContent; w.textContent += " And a second sentence, long enough to make this line tall on a phone held wide. And a third one, to be sure of it. And a fourth, and a fifth, since the line must stand taller than the room the bar leaves over it."; }
          /* what floats over the line: its own thread's head where it has one, else the page's app bar where one stands at the window's top */
          const th = li.closest(".amb-thread"), own = !noHead && th && th.previousElementSibling && th.previousElementSibling.matches(".amb-thread__head") ? th.previousElementSibling : null;
          const bar = [...document.querySelectorAll(".amb-appbar")].find((x) => x.getClientRects().length && A.box(x).t <= 1 && !x.closest(".amb-thread"));
          const cap = own || bar || null, capOn = !!cap;
          /* the specimen's scroller glides: every scroll here is at once */
          li.scrollIntoView({ block: "center", behavior: "instant" });
          if (place === "top") sc.scrollTo({ top: sc.scrollTop + A.box(li).t - (capOn ? A.box(cap).b : 0) - 2, behavior: "instant" });
          /* partly under the head: the line's top 12px behind the head's foot */
          if (place === "under") sc.scrollTo({ top: sc.scrollTop + A.box(li).t - A.box(cap).b + 12, behavior: "instant" });
          /* partly under the dock: the line's foot 12px behind the dock's top */
          const dk = document.querySelector(".amb-shell").querySelector(":scope > .amb-dock");
          if (place === "dock") sc.scrollTo({ top: sc.scrollTop + A.box(li).b - A.box(dk).t - 12, behavior: "instant" });
          /* the scroller as the specimen draws it, gliding: the menu still stands where it belongs at once */
          if (opt === "glide") sc.style.scrollBehavior = "smooth";
          b.click();
          /* after the menu has moved what scrolls it: the head floats over the line only while it is held under the bar (a thread moved down
             stands its head in the flow, and a menu may stand over it) */
          const held = own && A.box(own).t <= (bar ? A.box(bar).b : 0) + 1, over = held ? own : bar || null;
          const m = document.getElementById(id), top = over ? A.box(over).b : sc === document.scrollingElement ? 0 : A.box(sc).t, dock = document.querySelector(".amb-shell").querySelector(":scope > .amb-dock");
          const lim = Math.min(innerHeight, dock && dock.getClientRects().length ? A.box(dock).t : innerHeight, sc === document.scrollingElement ? innerHeight : A.box(sc).b);
          const topBar = bar ? A.box(bar).b : sc === document.scrollingElement ? 0 : A.box(sc).t;
          const o = { up: m.hasAttribute("data-amb-up"), held: !!held, box: A.box(m), top, topBar, lim, li: A.box(li), rows: [...m.querySelectorAll(":scope > .amb-menu__item, :scope > .amb-react > .amb-react__opt")].map((r) => ({ ...A.box(r), hit: A.hits(r) })) };
          b.click();
          if (opt === "glide") sc.style.scrollBehavior = "auto";
          after.forEach((x) => { x.style.display = ""; });
          if (noHead) { A.head.style.display = ""; w.textContent = window.__words; }
          return o;
        }, [id, place, noHead, opt]);
        const where68 = { middle: "", top: ", just under the head", under: ", partly under the head", dock: ", partly under the dock" };
        for (const [id, place, noHead, opt] of [["part-acts-1", "middle", false], ["part-acts-3", "middle", false], ["photo-acts-2", "middle", false], ["part-acts-3", "top", false], ["part-acts-3", "top", true], ["part-acts-3", "under", false], ["part-acts-3", "dock", false], ["part-acts-1", "middle", false, "glide"], ["part-acts-3", "top", false, "short"]]) {
          if (!(await page.evaluate((id) => !!document.querySelector(`[aria-controls="${id}"]`), id))) { bad.push(`${K}: no line opens ${id}`); continue; }
          const g = await room68(id, place, noHead, opt || ""), W = `${K} ${id}${noHead ? ", just under the app bar" : where68[place]}${opt === "glide" ? ", the page gliding" : opt === "short" ? ", its thread's last line" : ""}`, room = g.lim - g.top;
          /* a menu that fits under the held head stands there; one that fits only under the bar stands over the head (it is drawn over it,
             the re-check's M1), its line clear of the head; a taller one from the bar's foot */
          const roomBar = g.lim - g.topBar, under = g.box.h <= room - 0.5, overHead = !under && g.box.h <= roomBar - 0.5;
          if (g.box.t < (under ? g.top : g.topBar) - 0.5) bad.push(`${W}: its menu's top stands ${((under ? g.top : g.topBar) - g.box.t).toFixed(1)}px under the ${under && !noHead ? "head" : "bar"}`);
          if (under || overHead ? g.box.b > g.lim + 0.5 : Math.abs(g.box.t - g.topBar) > 0.75) bad.push(`${W}: its menu, ${g.box.h.toFixed(0)}px tall in a room of ${room.toFixed(0)} under the head and ${roomBar.toFixed(0)} under the bar, stands ${g.box.t.toFixed(1)} to ${g.box.b.toFixed(1)} against ${g.top.toFixed(1)} (${g.topBar.toFixed(1)}) to ${g.lim.toFixed(1)}`);
          if (g.held && g.li.t < g.top - 0.5 && g.li.b > g.topBar + 0.5) bad.push(`${W}: its line stands ${g.li.t.toFixed(1)} to ${g.li.b.toFixed(1)}, under the held head (to ${g.top.toFixed(1)})`);
          const lost = g.rows.filter((r) => r.t >= g.topBar - 0.5 && r.b <= g.lim + 0.5 && !r.hit).length;
          if (lost) bad.push(`${W}: ${lost} of the rows in sight are missed by a tap at their middle`);
          seen.push(`${W}: the menu ${g.box.h.toFixed(0)}px ${g.up ? "over" : "under"} its line, ${g.box.t.toFixed(0)} to ${g.box.b.toFixed(0)} in ${g.top.toFixed(0)} to ${g.lim.toFixed(0)}${g.held ? ", the head held" : ""}, the line ${g.li.t.toFixed(0)} to ${g.li.b.toFixed(0)}`);
        }
        /* (19) a line the app draws open on a short screen is placed where it stands and moves nothing: a redraw never scrolls the page under
           the reader, though its menu has not the room (the review's M1) */
        const rd = await page.evaluate(() => new Promise((done) => {
          const A = window.__a68, sc = A.scroller(), b = document.querySelector('[aria-controls="part-acts-3"]'), li = b.closest(".amb-msg");
          li.scrollIntoView({ block: "center", behavior: "instant" });
          const y = sc.scrollTop, c = li.cloneNode(true), acts = c.querySelector(".amb-msg__acts");
          c.querySelector(".amb-msg__text").setAttribute("aria-expanded", "true"); acts.hidden = false;
          li.replaceWith(c);
          setTimeout(() => { const o = { moved: sc.scrollTop - y, placed: acts.hasAttribute("data-amb-up"), h: acts.getBoundingClientRect().height }; c.replaceWith(li); done(o); }, 80);
        }));
        if (Math.abs(rd.moved) > 0.5) bad.push(`${K}: a line the app drew open scrolled the page ${rd.moved}px under the reader`);
        seen.push(`${K}: a line the app drew open, its menu ${rd.h.toFixed(0)}px ${rd.placed ? "over" : "under"} it, the page moved ${rd.moved}px`);
        /* (20) a menu of a head held under the bar moves nothing: what scrolls the thread cannot bring a control that stays where it is
           any nearer, so the page is left where the reader had it */
        const hh = await page.evaluate(() => {
          const A = window.__a68, sc = A.scroller(), li = A.th.children[Math.floor(A.th.children.length / 2)], out = [];
          li.scrollIntoView({ block: "center", behavior: "instant" });
          for (const [n, c] of [["More", A.head.querySelector('.amb-thread__ends [aria-label="More"]')], ["the answer line", A.head.querySelector(".amb-thread__to")]]) {
            const y = sc.scrollTop, t = A.box(A.head).t;
            c.click(); const m = document.getElementById(c.getAttribute("aria-controls"));
            out.push({ n, moved: sc.scrollTop - y, held: Math.abs(A.box(A.head).t - t) < 0.5, h: A.box(m).h });
            c.click();
          }
          return out;
        });
        for (const o of hh) {
          if (!o.held) bad.push(`${K}: ${o.n}'s menu moved the held head`);
          if (Math.abs(o.moved) > 0.5) bad.push(`${K}: ${o.n}'s menu, in a head held under the bar, scrolled the page ${o.moved.toFixed(1)}px`);
          seen.push(`${K}: ${o.n}'s menu in the held head, ${o.h.toFixed(0)}px, the page moved ${o.moved.toFixed(1)}px`);
        }
      }
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  if (wk) await wk.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.68's menu, head and way down: the menu over a line, the thread's head and its menus, the circle down to the newest lines, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.68's menu, head and way down", seen, pass: ok, bad });
}
/* ---- end of 0.7.68's menu, head and way down ---- */
/* ---- 0.7.69's kicker control ---- the Parts' second Lead screen (the owner's pick of 21 Dec 2026, Slim it, keep every control), at 320
   and 390 by touch and 1180 by mouse, light and dark: the kicker's one control is the kicker's own ink, underlined, a 44px tap each way
   that is hit at its middle and 20px over and under it, and the hero and the kicker are no taller for it than the first Lead screen's,
   whose kicker is words alone; held in a working shell 1000px wide the kicker is not drawn, and at the frame's own width it is. */
if (look("0.7.69's kicker control")) {
  const bad = [], seen = [];
  const views = [[320, true, "light"], [390, true, "light"], [390, true, "dark"], [1180, false, "light"], [1180, false, "dark"]];
  for (const [width, touch, scheme] of views) {
    const K = `${width}px ${scheme}`;
    const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, colorScheme: scheme, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const h3 = [...document.querySelectorAll(".spec-h3")].find((x) => x.textContent === "Lead screen"), st1 = h3 && h3.nextElementSibling.nextElementSibling, st = st1 && st1.nextElementSibling;
        const act = st && st.querySelector(".amb-hero__act");
        if (!act) return null;
        for (const t of [document.getElementById("top"), document.documentElement]) if (t) t.style.scrollBehavior = "auto";
        st.scrollIntoView({ block: "center" });
        const R = (e) => e.getBoundingClientRect(), C = (e) => getComputedStyle(e);
        const hero = st.querySelector(".amb-hero--lead"), kick = st.querySelector(".amb-hero__kicker"), hero1 = st1.querySelector(".amb-hero--lead"), kick1 = st1.querySelector(".amb-hero__kicker");
        const a = R(act), cx = a.left + a.width / 2, cy = a.top + a.height / 2, hit = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && (e === act || act.contains(e)); };
        const out = { w: a.width, h: a.height, mid: hit(cx, cy), over: hit(cx, cy - 20), under: hit(cx, cy + 20), start: hit(a.left + 2, cy), end: hit(a.right - 2, cy),
          c: C(act).color, kc: C(kick).color, heroInk: C(st.querySelector(".amb-hero__title")).color, line: C(act).textDecorationLine, fs: C(act).fontSize, kfs: C(kick).fontSize, fw: C(act).fontWeight,
          heroH: R(hero).height, hero1H: R(hero1).height, kickH: R(kick).height, kick1H: R(kick1).height, inKick: a.left >= R(kick).left - 0.5 && a.right <= R(hero).right + 0.5,
          side: document.documentElement.scrollWidth - document.documentElement.clientWidth };
        /* held in a working shell: the frame's own width first, then 1000px */
        const frame = st.querySelector(".amb-frame"), shell = st.querySelector(".amb-shell");
        shell.classList.add("amb-shell--work"); hero.classList.add("amb-hero--compact", "amb-hero--title");
        out.narrow = { w: shell.clientWidth, d: C(kick).display };
        frame.style.width = "1000px"; frame.style.maxWidth = "none"; shell.style.width = "1000px"; shell.style.maxWidth = "none";
        out.wide = { w: shell.clientWidth, d: C(kick).display };
        return out;
      });
      if (!r) { bad.push(`${K}: the Parts hold no second Lead screen with a kicker's control`); continue; }
      const want = (ok, what) => { if (!ok) bad.push(`${K}: ${what}`); };
      seen.push({ view: K, ...r });
      want(r.w >= 44 && r.h >= 44, `the control is ${r.w.toFixed(1)} by ${r.h.toFixed(1)}px, under 44px`);
      want(r.mid && r.over && r.under && r.start && r.end, `the control is not hit at its middle (${r.mid}), 20px over (${r.over}) and under it (${r.under}) and at its ends (${r.start}, ${r.end})`);
      want(r.c === r.kc && r.c === r.heroInk, `the control (${r.c}) is not the kicker's ink (${r.kc}), the title's (${r.heroInk})`);
      want(r.line.includes("underline"), `the control is not underlined (${r.line})`);
      want(r.fs === r.kfs && r.fw === "600", `the control is ${r.fs} at ${r.fw}, not the kicker's ${r.kfs} at 600`);
      want(Math.abs(r.heroH - r.hero1H) <= 0.5, `the hero is ${r.heroH.toFixed(1)}px with a control in its kicker and ${r.hero1H.toFixed(1)}px with words alone`);
      want(Math.abs(r.kickH - r.kick1H) <= 0.5, `the kicker is ${r.kickH.toFixed(1)}px with its control and ${r.kick1H.toFixed(1)}px with words alone`);
      want(r.inKick, "the control runs out of its hero");
      want(r.side <= 0, `the page scrolls ${r.side}px sideways`);
      want(r.narrow.w < 960 && r.narrow.d !== "none", `in a working shell ${r.narrow.w}px wide the kicker is ${r.narrow.d}, not drawn`);
      want(r.wide.w >= 960 && r.wide.d === "none", `in a working shell ${r.wide.w}px wide the kicker is ${r.wide.d}, where the bar's status says the state`);
      want(!said.length, `the page said ${said.join("; ")}`);
      /* the review's M1 and M2: an app's bare button rule, served as a stylesheet of the page's own origin, moves nothing; the ring is drawn inside the tap */
      await page.route("**/consumer-kick.css", (rt) => rt.fulfill({ contentType: "text/css", body: "button { font: italic 400 20px/2 serif; letter-spacing: .2em; text-transform: uppercase; }" }));
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(200);
      const c = await page.evaluate(async () => {
        const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "./consumer-kick.css"; const done = new Promise((r) => { l.onload = r; l.onerror = r; }); document.head.appendChild(l); await done;
        const act = document.querySelector(".amb-hero__act"), k = act.parentElement, A = getComputedStyle(act), Kc = getComputedStyle(k), loaded = [...document.styleSheets].some((x) => (x.href || "").includes("consumer-kick"));
        const o = { loaded, same: ["fontStyle", "fontWeight", "fontSize", "fontFamily", "lineHeight", "letterSpacing", "textTransform"].filter((p) => A[p] !== Kc[p]) };
        act.focus(); o.vis = act.matches(":focus-visible"); o.off = getComputedStyle(act).outlineOffset; o.ow = getComputedStyle(act).outlineStyle;
        return o;
      });
      want(c.loaded, "the app's stylesheet did not load, so its rule was not tried");
      want(!c.same.length, `under an app's bare button rule the control's ${c.same.join(", ")} left the kicker's`);
      want(c.vis && c.off === "-4px" && c.ow !== "none", `the control's focus ring is ${c.ow} at ${c.off} (seen by keyboard: ${c.vis}), not drawn 4px inside its tap`);
    } finally { await context.close(); }
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.69's kicker control: its ink, underline, 44px tap, the hero no taller, and no kicker in a working shell's bar row, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.69's kicker control", seen, pass: ok, bad });
}
/* ---- end of 0.7.69's kicker control ---- */
/* ---- 0.7.70's album and photos ready ---- several photos at once: an album in a line (theirs of three, mine of five, theirs of four with
   one no longer kept), the album seen large, and three photos ready in the box, read in the shooting browser at 320 and 390 by touch and
   1180 by mouse, light and dark, and at 390 with the text at 200%. The pictures are the 0.7.62 files drawn with preserveAspectRatio none.
   Each album is the bubble's content 4px in each way with the bubble's 1px edge, the bubble 15rem and 10px wide or its line's room where
   that is less, at its line's side; two columns up to four photos and three from five; each row full, the cells meeting 2px apart and
   covering the album, every cell square but a first that spans the row's shortfall (two or three columns, its height a square's); the
   album's corners the bubble's own less 5 (theirs and mine), a hit 1px in from its first corner landing off every cell; each photo cut
   square from its picture (a wide one's blue edge band and a tall one's top band cut away, read as pixels 15% in), the room of a photo
   that never loads held square; a cell the page cannot show on the well, its glyph 4px over its word, the two centred in the cell, its
   word the caption's size at 4.5:1 on the well, a cell of mine all gone square, its twelve-letter word wrapped inside it 4px in and
   centred line by line, and that album as wide as the one of photos beside it; a cell's own corner square, its picture's edge 1.5px in;
   every count from two to ten in a copy of the first album (its columns, the first cell's span, each row full, each cell a square's
   height to the pixel); a photo of 20px filling its cell; a cell square in a window held to 200px tall; a tap on an album that opens
   its line's acts opens them. Seen large, the album's View opens a sheet holding
   its three photos one under another the body's 12px apart, each its own shape, no wider than the body and no taller than 55% of the window,
   centred, the last reached by the sheet's own scroll. Ready to send, the photos stand in a row of their own first in the reply line,
   each 44px, 4px apart, from the line's start, the words and the circle on the line under them 8px down; ten of them wrap inside the
   reply line; nothing scrolls sideways. */
if (look("0.7.70's album and photos ready")) {
  const bad = [], seen = [];
  const views = [[320, 844, true, "light"], [320, 844, true, "dark"], [390, 844, true, "light"], [390, 844, true, "dark"], [1180, 820, false, "light"], [1180, 820, false, "dark"], [390, 844, true, "light", true], [320, 844, true, "light", true]];
  const BLUE = [42, 111, 151], YELLOW = [242, 193, 78];
  const near = (p, c, d) => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) + Math.abs(p[2] - c[2]) <= d;
  for (const [width, height, touch, scheme, big] of views) {
    const K = `${width} by ${height} ${scheme}${big ? " 200% text" : ""}`;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      await page.evaluate((big) => { const t = document.getElementById("top"); if (t) t.style.scrollBehavior = "auto"; document.documentElement.style.scrollBehavior = "auto"; if (big) document.documentElement.style.fontSize = "200%"; }, !!big);
      await page.waitForFunction(() => [...document.querySelectorAll(".amb-msg__pics img, img.amb-compose__ref-pic")].every((i) => i.complete), null, { timeout: 5000 });
      await page.waitForTimeout(big ? 150 : 50);
      const pixels = async (sel, i = 0) => {
        const at = await page.evaluate(([sel, i]) => { const e = document.querySelectorAll(sel)[i]; e.scrollIntoView({ block: "center", inline: "nearest" }); const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; }, [sel, i]);
        if (at.t < 0 || at.t + at.h > height || at.l < 0 || at.l + at.w > width) return null;
        const png = floodPng(await page.screenshot({ type: "png", clip: { x: at.l, y: at.t, width: at.w, height: at.h } }));
        return { at: (x, y) => png.at(x * png.w / at.w, y * png.h / at.h), w: at.w, h: at.h };
      };
      /* (1) each album in its line */
      const albums = await page.evaluate(() => {
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const rad = (e) => ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((k) => parseFloat(getComputedStyle(e)["border" + k + "Radius"]));
        const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
        return [...document.querySelectorAll(".amb-msg__pics")].map((al, i) => {
          al.scrollIntoView({ block: "center" });
          const t = al.parentElement, msg = t.parentElement, th = msg.closest(".amb-thread"), ts = getComputedStyle(th), a = box(al), tb = box(t);
          const room = Math.min(0.85 * (th.clientWidth - parseFloat(ts.paddingLeft) - parseFloat(ts.paddingRight)), 32 * root);
          const edges = [th.getBoundingClientRect().left + th.clientLeft + parseFloat(ts.paddingLeft), th.getBoundingClientRect().left + th.clientLeft + th.clientWidth - parseFloat(ts.paddingRight)];
          const cells = [...al.children].map((c) => { const cs = getComputedStyle(c), b = box(c), w = c.querySelector(":scope > svg"), r = document.createRange(), tn = [...c.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim());
            let words = null; if (tn) { r.selectNodeContents(tn); const q = r.getBoundingClientRect(); words = { cx: (q.left + q.right) / 2, t: q.top, b: q.bottom, px: parseFloat(cs.fontSize), ink: ratio(cs.color, cs.backgroundColor), ground: cs.backgroundColor }; }
            const g = w && w.getClientRects().length ? w.getBoundingClientRect() : null;
            return { img: c.tagName === "IMG", alt: c.getAttribute("alt") || "", nat: c.tagName === "IMG" ? [c.naturalWidth, c.naturalHeight] : null, b, words, glyph: g ? { cx: (g.left + g.right) / 2, t: g.top, b: g.bottom, w: g.width } : null, well: cs.backgroundColor }; });
          const hit = document.elementFromPoint(a.l + 1, a.t + 1), hitIs = hit === t ? "bubble" : hit && al.contains(hit) ? "cell" : hit ? hit.tagName.toLowerCase() : "away";
          const probe = document.createElement("i"); probe.style.background = "var(--amb-well)"; probe.style.fontSize = "var(--amb-text-caption)"; al.append(probe); const well = getComputedStyle(probe).backgroundColor, caption = parseFloat(getComputedStyle(probe).fontSize); probe.remove();
          return { i, button: t.tagName === "BUTTON", id: t.getAttribute("aria-controls"), mine: msg.classList.contains("amb-msg--mine"), a, t: tb, edges, room, root, cols: getComputedStyle(al).gridTemplateColumns.split(" ").length, cells, radii: rad(al), bubble: rad(t), hitIs, well, caption, overflow: getComputedStyle(al).overflow, fs: parseFloat(getComputedStyle(al).fontSize) };
        });
      });
      if (albums.length < 3 || !albums.some((a) => a.mine) || !albums.some((a) => a.button) || !albums.some((a) => a.cells.some((c) => !c.img))) bad.push(`${K}: ${albums.length} albums, not 3 or more with one of mine, one that opens its acts and one with a photo not shown`);
      for (const al of albums) {
        const A = `${K} album ${al.i + 1} (${al.cells.length} photos${al.mine ? ", mine" : ""})`, n = al.cells.length;
        const want = Math.min(15 * al.root + 10, al.room);
        seen.push(`${A}: bubble ${al.t.w.toFixed(1)}px, album ${al.a.w.toFixed(1)} by ${al.a.h.toFixed(1)}, ${al.cols} columns`);
        if (Math.abs(al.t.w - want) > 1) bad.push(`${A}: its bubble is ${al.t.w.toFixed(1)}px wide, not ${want.toFixed(1)} (15rem and 10px, or the line's room)`);
        for (const [k, v] of [["start", al.a.l - al.t.l], ["top", al.a.t - al.t.t], ["end", al.t.r - al.a.r], ["foot", al.t.b - al.a.b]]) if (Math.abs(v - 5) > 0.75) bad.push(`${A}: the album stands ${v.toFixed(1)}px in from its bubble's ${k}, not 5`);
        if (al.mine ? Math.abs(al.t.r - al.edges[1]) > 1 : Math.abs(al.t.l - al.edges[0]) > 1) bad.push(`${A}: its bubble is not at its line's side`);
        if (al.cols !== (n >= 5 ? 3 : 2)) bad.push(`${A}: ${al.cols} columns for ${n} photos, not ${n >= 5 ? 3 : 2}`);
        const sq = al.cells.filter((c, j) => j > 0 || (n % al.cols === 0)), unit = sq.length ? sq[0].b.w : 0;
        for (const [j, c] of al.cells.entries()) {
          const span = j === 0 && n % al.cols ? al.cols - (n % al.cols) + 1 : 1, ww = span * unit + (span - 1) * 2;
          if (Math.abs(c.b.w - ww) > 1 || Math.abs(c.b.h - unit) > 1.25) bad.push(`${A} cell ${j + 1}: ${c.b.w.toFixed(1)} by ${c.b.h.toFixed(1)}px, not ${ww.toFixed(1)} by ${unit.toFixed(1)}`);
        }
        const area = al.cells.reduce((s, c) => s + c.b.w * c.b.h, 0), rows = Math.ceil((n + (n % al.cols ? al.cols - (n % al.cols) : 0)) / al.cols), gaps = al.a.w * al.a.h - area;
        if (Math.abs(al.cols * unit + (al.cols - 1) * 2 - al.a.w) > 1.25) bad.push(`${A}: ${al.cols} cells of ${unit.toFixed(1)}px and their gaps are not the album's ${al.a.w.toFixed(1)}px`);
        if (Math.abs(rows * unit + (rows - 1) * 2 - al.a.h) > 1.5) bad.push(`${A}: ${rows} rows do not fill the album's ${al.a.h.toFixed(1)}px`);
        if (Math.abs(gaps - ((al.cols - 1) * 2 * al.a.h + (rows - 1) * 2 * al.a.w - (al.cols - 1) * (rows - 1) * 4) + (n % al.cols ? (al.cols - (n % al.cols)) * 2 * unit : 0)) > 3 * al.a.w) bad.push(`${A}: its cells leave ${gaps.toFixed(0)}px of it bare`);
        const wantR = al.bubble.map((r) => r - 5);
        if (al.radii.some((r, k) => Math.abs(r - wantR[k]) > 0.75)) bad.push(`${A}: its corners are ${al.radii.map((r) => r.toFixed(1)).join(" ")}, not its bubble's less 5 (${wantR.map((r) => r.toFixed(1)).join(" ")})`);
        if (al.hitIs !== "bubble") bad.push(`${A}: a hit 1px in from its first corner lands on the ${al.hitIs}, not the bubble: the album does not cut its corners`);
        for (const [j, c] of al.cells.entries()) {
          if (c.img && !c.nat[0]) bad.push(`${A} cell ${j + 1}: its photo did not load`);
          if (!c.img) {
            const C = `${A} cell ${j + 1}, not shown`;
            if (c.well !== al.well) bad.push(`${C}: its ground is ${c.well}, not the well ${al.well}`);
            /* a cell gives its glyph up where the album is no wider than three and a half of its own size a column and the gaps */
            const edge = (al.cols === 3 ? 10.5 : 7) * al.fs, giveUp = al.a.w <= edge;
            if (!c.words) { bad.push(`${C}: no word`); continue; }
            if (Math.abs(al.a.w - edge) > 0.5 && !!c.glyph === giveUp) bad.push(`${C}: its glyph is ${c.glyph ? "drawn" : "given up"} in an album ${al.a.w.toFixed(1)}px wide, ${(al.a.w / al.fs).toFixed(2)} of its own size (${al.cols} columns give it up from ${al.cols === 3 ? 10.5 : 7})`);
            if (c.words.px < 12 || c.words.ink < 4.5) bad.push(`${C}: its word is ${c.words.px}px at ${c.words.ink.toFixed(2)}:1 on the well`);
            if (!c.glyph) { if (Math.abs((c.words.t + c.words.b) / 2 - (c.b.t + c.b.h / 2)) > 2) bad.push(`${C}: its word stands ${((c.words.t + c.words.b) / 2 - c.b.t - c.b.h / 2).toFixed(1)}px off its cell's middle, up or down`); if (Math.abs(c.words.px - al.caption) > 0.25) bad.push(`${C}: its word is ${c.words.px}px, not the caption's ${al.caption}`); continue; }
            if (Math.abs(c.glyph.cx - c.words.cx) > 1 || c.glyph.b > c.words.t + 0.5) bad.push(`${C}: its glyph is not over its word and centred on it`);
            if (Math.abs(c.glyph.cx - (c.b.l + c.b.w / 2)) > 1) bad.push(`${C}: its glyph is ${(c.glyph.cx - c.b.l - c.b.w / 2).toFixed(1)}px off its cell's middle`);
            if (Math.abs((c.glyph.t + c.words.b) / 2 - (c.b.t + c.b.h / 2)) > 2) bad.push(`${C}: its glyph and word stand ${((c.glyph.t + c.words.b) / 2 - c.b.t - c.b.h / 2).toFixed(1)}px off its cell's middle, up or down`);
            if (Math.abs(c.words.t - c.glyph.b - 4) > 1.5) bad.push(`${C}: its word stands ${(c.words.t - c.glyph.b).toFixed(1)}px under its glyph, not 4`);
            if (Math.abs(c.words.px - al.caption) > 0.25) bad.push(`${C}: its word is ${c.words.px}px, not the caption's ${al.caption}`);
          }
        }
        /* pixels: each photo cut square from its picture, not squeezed into it */
        for (const [j, c] of al.cells.entries()) {
          if (!c.img || j === 0 && n % al.cols) continue;
          const px = await pixels(`.amb-msg__pics`, al.i); if (!px) { bad.push(`${A}: not in the window to be read`); break; }
          const ox = c.b.l - al.a.l, oy = c.b.t - al.a.t, wide = c.nat[0] > c.nat[1];
          const p15 = wide ? px.at(ox + c.b.w * 0.15, oy + c.b.h / 2) : px.at(ox + c.b.w / 2, oy + c.b.h * 0.15), mid = px.at(ox + c.b.w / 2, oy + c.b.h * 0.6);
          if (!near(p15, YELLOW, 60)) bad.push(`${A} cell ${j + 1}: 15% in from its ${wide ? "start" : "top"} it is rgb(${p15.slice(0, 3).join(", ")}), not the picture's middle: the photo is squeezed, not cut square`);
          if (!near(mid, YELLOW, 60) && !near(mid, [31, 58, 95], 60)) bad.push(`${A} cell ${j + 1}: its middle is rgb(${mid.slice(0, 3).join(", ")}), not the picture's`);
          if (ox > 1 || oy > 1) { const tl = px.at(ox + 1.5, oy + 1.5); if (!near(tl, BLUE, 70)) bad.push(`${A} cell ${j + 1}: 1.5px in from its top left it is rgb(${tl.slice(0, 3).join(", ")}), not its picture's edge: the cell rounds its own corner`); }
        }
      }
      /* (1b) every count from two to ten, in a copy of the first album's bubble: two columns to four, three from five, the first cell
         spanning the shortfall (two in two columns at an odd count; two at 3n+2 and three at 3n+1 in three), every row full and the
         cells square; a photo smaller than its cell fills it all the same */
      await page.route("**/specimen/album-tiny.svg", (r) => r.fulfill({ status: 200, contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><rect width="20" height="20" fill="rgb(242,193,78)"/></svg>' }));
      const counts = await page.evaluate(async () => {
        const first = document.querySelector(".amb-msg__pics"), bub = first.parentElement.cloneNode(true); bub.removeAttribute("aria-controls"); first.parentElement.after(bub);
        const al = bub.querySelector(".amb-msg__pics"), img = first.querySelector("img.amb-msg__pic").outerHTML, out = [];
        for (let n = 2; n <= 10; n++) {
          al.innerHTML = img.repeat(n); bub.scrollIntoView({ block: "center" });
          await new Promise((ok) => requestAnimationFrame(() => ok()));
          const a = al.getBoundingClientRect(), cells = [...al.children].map((c) => { const r = c.getBoundingClientRect(); return { l: r.left - a.left, r: a.right - r.right, w: r.width, h: r.height, t: r.top - a.top }; });
          out.push({ n, cols: getComputedStyle(al).gridTemplateColumns.split(" ").length, aw: a.width, ah: a.height, cells });
        }
        al.innerHTML = img + img + img.replace(/src="[^"]*"/, 'src="./album-tiny.svg"');
        const tiny = al.children[2];
        await new Promise((ok) => { if (tiny.complete) ok(); else { tiny.onload = ok; tiny.onerror = ok; setTimeout(ok, 1500); } });
        const tr = tiny.getBoundingClientRect(), sr = al.children[1].getBoundingClientRect();
        bub.remove();
        return { out, tiny: { w: tr.width, h: tr.height, nat: tiny.naturalWidth, sw: sr.width, sh: sr.height } };
      });
      for (const c of counts.out) {
        const N = `${K} an album of ${c.n}`, cols = c.n >= 5 ? 3 : 2, short = c.n % cols ? cols - (c.n % cols) : 0, span = short + 1;
        if (c.cols !== cols) { bad.push(`${N}: ${c.cols} columns, not ${cols}`); continue; }
        const unit = (c.aw - (cols - 1) * 2) / cols, rows = (c.n + short) / cols;
        for (const [j, x] of c.cells.entries()) {
          const ww = j === 0 ? span * unit + (span - 1) * 2 : unit;
          if (Math.abs(x.w - ww) > 1 || Math.abs(x.h - unit) > 1.25) { bad.push(`${N} cell ${j + 1}: ${x.w.toFixed(1)} by ${x.h.toFixed(1)}px, not ${ww.toFixed(1)} by ${unit.toFixed(1)}`); break; }
        }
        const ends = c.cells.filter((x) => x.r < 1).length;
        if (ends !== rows) bad.push(`${N}: ${ends} cells end its rows, not ${rows}: a row is not full`);
        if (Math.abs(rows * unit + (rows - 1) * 2 - c.ah) > 1.5) bad.push(`${N}: ${rows} rows do not fill its ${c.ah.toFixed(1)}px`);
      }
      seen.push(`${K}: albums of 2 to 10, first cells ${counts.out.map((c) => c.cells[0].w.toFixed(0)).join(", ")}px wide`);
      if (!counts.tiny.nat) bad.push(`${K}: the small photo did not load`);
      else if (Math.abs(counts.tiny.w - counts.tiny.sw) > 1 || Math.abs(counts.tiny.h - counts.tiny.sh) > 1) bad.push(`${K}: a photo of ${counts.tiny.nat}px in an album is ${counts.tiny.w.toFixed(1)} by ${counts.tiny.h.toFixed(1)}px, not its cell's ${counts.tiny.sw.toFixed(1)} by ${counts.tiny.sh.toFixed(1)}`);
      /* a window as short as a phone held wide with its keyboard up still draws each cell square */
      if (width === 390 && scheme === "light" && !big) {
        await page.setViewportSize({ width: 390, height: 200 }); await page.waitForTimeout(100);
        const sq = await page.evaluate(() => { const c = document.querySelectorAll(".amb-msg__pics")[0].children[1].getBoundingClientRect(); return { w: c.width, h: c.height }; });
        await page.setViewportSize({ width, height }); await page.waitForTimeout(100);
        if (Math.abs(sq.w - sq.h) > 1) bad.push(`${K} held to 200px tall: album 1's second cell is ${sq.w.toFixed(1)} by ${sq.h.toFixed(1)}px, not square`);
        seen.push(`${K} held to 200px tall: album 1's second cell ${sq.w.toFixed(1)} by ${sq.h.toFixed(1)}`);
      }
      /* (2) a photo that never loads holds its square, and a tap on an album that opens its line's acts opens them */
      const held = await page.evaluate(() => {
        const al = document.querySelector(".amb-msg__pics"), copy = al.cloneNode(true); copy.id = "album-held"; al.parentElement.after(copy);
        const img = copy.querySelector("img.amb-msg__pic"); img.removeAttribute("width"); img.removeAttribute("height"); img.src = "./no-such-photo.svg";
        return new Promise((ok) => { const done = () => { const sib = copy.querySelectorAll("img.amb-msg__pic")[1].getBoundingClientRect(), r = img.getBoundingClientRect(); copy.remove(); ok({ w: r.width, h: r.height, sib: sib.height }); }; img.onerror = done; setTimeout(done, 1500); });
      });
      /* albums of mine with a photo and the rest no longer kept, of two (two columns) and of five (three): each cell square, its word of
         eight letters at most inside it 4px in, centred line by line, its glyph whole inside it where it is drawn, nothing cut by the
         cell (at 200% text at 320 a three-column cell gives its glyph up), and the album as wide as the one of photos beside it */
      for (const words of [["Unloaded"], ["Gone", "Sealed", "Not kept", "Unloaded"]]) {
      const goneR = await page.evaluate((words) => {
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const mine = document.querySelector(".amb-msg--mine .amb-msg__pics"), bub = mine.parentElement.cloneNode(true); mine.parentElement.after(bub);
        const copy = bub.querySelector(".amb-msg__pics");
        const cell = (w) => `<span class="amb-msg__pic amb-msg__pic--none"><svg class="amb-icon" aria-hidden="true"><use href="#amb-image"/></svg>${w}</span>`;
        copy.innerHTML = mine.querySelector("img.amb-msg__pic").outerHTML + words.map(cell).join(""); copy.scrollIntoView({ block: "center" });
        const bw = [bub.getBoundingClientRect().width, mine.parentElement.getBoundingClientRect().width];
        const out = [...copy.querySelectorAll(":scope > .amb-msg__pic--none")].map((c) => { const b = c.getBoundingClientRect(), cs = getComputedStyle(c), r = document.createRange(); r.selectNodeContents([...c.childNodes].find((x) => x.nodeType === 3)); const q = r.getBoundingClientRect(), lines = [...r.getClientRects()].map((q) => ({ l: q.left, r: q.right })); const g = c.querySelector(":scope > svg"), gr = g.getClientRects().length ? g.getBoundingClientRect() : null;
          return { w: b.width, h: b.height, l: b.left, r: b.right, t: b.top, b: b.bottom, wt: q.top, wb: q.bottom, lines, glyph: gr ? { t: gr.top, b: gr.bottom } : null, fits: c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1, ink: ratio(cs.color, cs.backgroundColor), word: c.textContent }; });
        bub.remove(); return { cells: out, bw };
      }, words);
      const gone = goneR.cells, of = `an album of mine of ${words.length + 1}, a photo and ${words.length} no longer kept`;
      if (Math.abs(goneR.bw[0] - goneR.bw[1]) > 1) bad.push(`${K}: ${of} is ${goneR.bw[0].toFixed(1)}px wide, the album of photos beside it ${goneR.bw[1].toFixed(1)}: an album is not as wide as its line lets it`);
      for (const [j, c] of gone.entries()) {
        const G = `${K} ${of}, its cell "${c.word}"`;
        if (Math.abs(c.w - c.h) > 1) bad.push(`${G}: ${c.w.toFixed(1)} by ${c.h.toFixed(1)}px, not square`);
        if (c.ink < 4.5) bad.push(`${G}: its word is ${c.ink.toFixed(2)}:1 on the well`);
        if (c.lines.some((q) => q.l < c.l + 3.5 || q.r > c.r - 3.5)) bad.push(`${G}: its word runs within 4px of its cell's side`);
        if (c.lines.some((q) => Math.abs((q.l + q.r) / 2 - (c.l + c.r) / 2) > 1)) bad.push(`${G}: a line of its word is not centred in its cell`);
        if (!c.fits || c.wt < c.t + 3.5 || c.wb > c.b - 3.5 || (c.glyph && (c.glyph.t < c.t + 3.5 || c.glyph.b > c.wt + 0.5))) bad.push(`${G}: what it holds does not fit inside it 4px in (${c.h.toFixed(1)}px, its word from ${(c.wt - c.t).toFixed(1)} to ${(c.wb - c.t).toFixed(1)}${c.glyph ? `, its glyph from ${(c.glyph.t - c.t).toFixed(1)}` : ", no glyph"})`);
      }
      seen.push(`${K}: ${of}, cells ${gone.map((c) => c.w.toFixed(0)).join(", ")}px, words on ${gone.map((c) => c.lines.length).join(", ")} lines, glyphs ${gone.map((c) => c.glyph ? "drawn" : "given up").join(", ")}`);
      }
      if (Math.abs(held.h - held.w / 2) > 1.5 && Math.abs(held.h - held.sib) > 1.5) bad.push(`${K}: a photo of an album that never loads is ${held.w.toFixed(1)} by ${held.h.toFixed(1)}px: its room is not held`);
      seen.push(`${K}: a photo that never loads, ${held.w.toFixed(1)} by ${held.h.toFixed(1)}px`);
      const opener = albums.find((a) => a.button);
      if (opener) {
        const mid = await page.evaluate((id) => { const t = document.querySelector(`[aria-controls="${id}"]`); t.scrollIntoView({ block: "center" }); const r = t.querySelector(".amb-msg__pics").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, opener.id);
        if (touch) await page.touchscreen.tap(mid[0], mid[1]); else await page.mouse.click(mid[0], mid[1]);
        await page.waitForTimeout(150);
        if ((await page.locator(`[aria-controls="${opener.id}"]`).getAttribute("aria-expanded")) !== "true") bad.push(`${K}: a tap on the album does not open its line's acts`);
        /* (3) seen large: its View */
        await page.locator(`#${opener.id} [data-amb-open]`).first().click(); await page.waitForTimeout(250);
        const target = await page.locator(`#${opener.id} [data-amb-open]`).first().getAttribute("data-amb-open");
        const sh = await page.evaluate((target) => {
          const d = document.getElementById(target), body = d.querySelector(".amb-sheet__body"), pics = [...body.querySelectorAll(":scope > img.amb-sheet__pic")], br = body.getBoundingClientRect(), bs = getComputedStyle(body);
          const inL = br.left + parseFloat(bs.borderLeftWidth) + parseFloat(bs.paddingLeft), inR = br.right - parseFloat(bs.borderRightWidth) - parseFloat(bs.paddingRight);
          const out = pics.map((p) => { const r = p.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height, nat: [p.naturalWidth, p.naturalHeight] }; });
          const sc = [d, body].find((x) => x.scrollHeight > x.clientHeight + 1); const last = pics[pics.length - 1]; last.scrollIntoView({ block: "end" }); const lr = last.getBoundingClientRect();
          return { open: d.open, pics: out, inL, inR, lastSeen: lr.bottom <= innerHeight + 1 && lr.top >= 0 - 1, scrolls: !!sc };
        }, target);
        if (!sh.open) bad.push(`${K}: the album's View did not open its sheet`);
        else {
          if (sh.pics.length !== opener.cells.length) bad.push(`${K}: the sheet holds ${sh.pics.length} photos, the album ${opener.cells.length}`);
          for (const [j, p] of sh.pics.entries()) {
            const S = `${K} the sheet's photo ${j + 1}`;
            if (p.w > sh.inR - sh.inL + 0.5 || p.h > 0.55 * height + 0.5) bad.push(`${S}: ${p.w.toFixed(1)} by ${p.h.toFixed(1)}px, past its body's width or 55% of the window`);
            if (Math.abs(p.w / p.h - p.nat[0] / p.nat[1]) > 0.02) bad.push(`${S}: drawn ${(p.w / p.h).toFixed(3)} wide to its height, its picture ${(p.nat[0] / p.nat[1]).toFixed(3)}`);
            if (Math.abs((p.l + p.r) / 2 - (sh.inL + sh.inR) / 2) > 1) bad.push(`${S}: ${((p.l + p.r) / 2 - (sh.inL + sh.inR) / 2).toFixed(1)}px off its body's middle`);
            if (j && Math.abs(p.t - sh.pics[j - 1].b - 12) > 0.75) bad.push(`${S}: ${(p.t - sh.pics[j - 1].b).toFixed(1)}px under the one before, not the body's 12`);
          }
          if (!sh.lastSeen) bad.push(`${K}: the sheet's last photo cannot be scrolled into view`);
          seen.push(`${K}: the sheet holds ${sh.pics.length} photos, ${sh.scrolls ? "and scrolls" : "with no scroll"}`);
        }
        await page.keyboard.press("Escape"); await page.waitForTimeout(150);
      }
      /* (4) ready to send: three in a row of their own, then ten wrapping inside the reply line */
      const ready = await page.evaluate(() => {
        const row = document.querySelector(".amb-compose__ref-pics"), ref = row.parentElement; ref.scrollIntoView({ block: "center" });
        const read = () => { const rr = ref.getBoundingClientRect(), rs = getComputedStyle(ref), start = rr.left + parseFloat(rs.borderLeftWidth) + parseFloat(rs.paddingLeft), end = rr.right - parseFloat(rs.paddingRight);
          const pics = [...row.children].map((p) => { const r = p.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; });
          const tx = ref.querySelector(".amb-compose__ref-text").getBoundingClientRect(), x = ref.querySelector(":scope > button").getBoundingClientRect();
          return { start, end, pics, text: { l: tx.left, t: tx.top }, x: { t: x.top, b: x.bottom, r: x.right }, ref: { t: rr.top, b: rr.bottom } }; };
        const three = read(); const first = row.firstElementChild; for (let k = 0; k < 7; k++) row.append(first.cloneNode(true)); const ten = read(); for (let k = 0; k < 7; k++) row.lastElementChild.remove();
        return { three, ten, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      for (const [what, r] of [["three", ready.three], ["ten", ready.ten]]) {
        const R = `${K} ${what} photos ready`, rowsAt = [...new Set(r.pics.map((p) => Math.round(p.t)))], foot = Math.max(...r.pics.map((p) => p.b));
        seen.push(`${R}: ${rowsAt.length} row${rowsAt.length > 1 ? "s" : ""}, the circle ${(r.x.t - foot).toFixed(1)}px under them`);
        if (r.pics.some((p) => Math.abs(p.w - 44) > 0.5 || Math.abs(p.h - 44) > 0.5)) bad.push(`${R}: a photo is not 44px square`);
        if (Math.abs(r.pics[0].l - r.start) > 0.75) bad.push(`${R}: the first stands ${(r.pics[0].l - r.start).toFixed(1)}px from the reply line's start`);
        for (let j = 1; j < r.pics.length; j++) { const p = r.pics[j], q = r.pics[j - 1]; if (Math.abs(p.t - q.t) < 1 ? Math.abs(p.l - q.r - 4) > 0.75 : Math.abs(p.t - q.b - 4) > 0.75 || Math.abs(p.l - r.start) > 0.75) { bad.push(`${R}: photo ${j + 1} is not 4px after the one before, or at the line's start under it`); break; } }
        if (r.pics.some((p) => p.r > r.end + 0.5 || p.l < r.start - 0.5)) bad.push(`${R}: a photo stands outside the reply line`);
        if (Math.abs(r.x.t - foot - 8) > 0.75) bad.push(`${R}: the words' line stands ${(r.x.t - foot).toFixed(1)}px under the photos, not 8`);
        if (r.text.l > r.start + 0.75) bad.push(`${R}: the words start ${(r.text.l - r.start).toFixed(1)}px in from the line's start, under the photos`);
        if (Math.abs(r.x.r - r.end) > 0.75) bad.push(`${R}: the circle ends ${(r.end - r.x.r).toFixed(1)}px short of the line's end`);
        if (what === "ten" && (r.end - r.start) < 10 * 44 + 9 * 4 && rowsAt.length < 2) bad.push(`${R}: ten in ${(r.end - r.start).toFixed(0)}px and one row: they do not wrap`);
      }
      if (ready.sideways > 0) bad.push(`${K}: the page scrolls ${ready.sideways}px sideways`);
      for (const s of said) bad.push(`${K}: ${s}`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  const ok = !bad.length;
  if (!ok) failed++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.70's album and photos ready: an album in a line, one the page cannot show in part, seen large, and several photos ready in the box, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  audits.push({ what: "0.7.70's album and photos ready", seen, pass: ok, bad });
}
/* ---- end of 0.7.70's album and photos ready ---- */

/* ---- 0.7.71's lede in a split ---- a lede in the first column of a split (Salt Counter's Home: To pay now over its lines), built in the
   page at 960, 1180 and 1440 by mouse and 390 by touch: from 960px, where the split is two columns, the figure is the large size (34px) and a
   14-character sum is one line inside its column; under 960px, one column, it is sized from the shell as any lede's; and a lede outside a
   split keeps the shell's size at every width. */
if (look("0.7.71's lede in a split")) {
  const bad = [], seen = [];
  const views = [[390, true], [960, false], [1180, false], [1440, false]];
  for (const [width, touch] of views) {
    const K = `${width}px`;
    const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const shell = document.createElement("div"); shell.className = "amb amb-shell"; shell.setAttribute("data-mood", "lagoon");
        shell.innerHTML = '<main class="amb-screen"><div class="amb-lede" id="t71out"><p class="amb-lede__label">Sales</p><p class="amb-lede__figure">MYR 123,456.00</p></div>'
          + '<div class="amb-split"><div class="amb-stack"><div class="amb-lede" id="t71in"><p class="amb-lede__label">To pay now</p><p class="amb-lede__figure">MYR 123,456.00</p></div></div><div class="amb-stack"><p>Other</p></div></div></main>';
        document.body.textContent = ""; document.body.appendChild(shell);
        const one = (id) => { const f = document.querySelector("#" + id + " .amb-lede__figure"), cs = getComputedStyle(f), g = document.createRange(); g.selectNodeContents(f);
          const st = f.closest(".amb-stack"), box = (st || f.parentNode).getBoundingClientRect(), fr = f.getBoundingClientRect();
          return { size: parseFloat(cs.fontSize), lines: new Set([...g.getClientRects()].map((q) => Math.round(q.top))).size, inside: fr.right <= box.right + 0.5 && fr.left >= box.left - 0.5, col: Math.round(box.width) }; };
        const sp = document.querySelector(".amb-split"), cols = getComputedStyle(sp).gridTemplateColumns.split(" ").length, two = getComputedStyle(sp).display === "grid" && cols === 2;
        return { shellW: shell.getBoundingClientRect().width, two, inn: one("t71in"), out: one("t71out"), sideways: document.documentElement.scrollWidth > innerWidth };
      });
      seen.push(`${K}: two ${r.two}, in ${r.inn.size}px ${r.inn.lines} line(s) in ${r.inn.col}px, out ${r.out.size}px`);
      const shellSize = Math.min(48, Math.max(28, r.shellW / 10));
      if (said.length) bad.push(`${K}: ${said[0]}`);
      if (r.two !== (width >= 960)) bad.push(`${K}: the split is ${r.two ? "two columns" : "one column"}`);
      if (Math.abs(r.out.size - shellSize) > 0.6) bad.push(`${K}: a lede outside a split is ${r.out.size}px, not the shell's ${shellSize.toFixed(1)}px`);
      if (width >= 960) {
        if (Math.abs(r.inn.size - 34) > 0.6) bad.push(`${K}: the figure in a split's column is ${r.inn.size}px, not 34px`);
        if (r.inn.lines !== 1) bad.push(`${K}: a 14-character figure in a split's column takes ${r.inn.lines} lines`);
      } else if (Math.abs(r.inn.size - shellSize) > 0.6) bad.push(`${K}: in one column the figure is ${r.inn.size}px, not the shell's ${shellSize.toFixed(1)}px`);
      if (!r.inn.inside) bad.push(`${K}: the figure runs out of its column`);
      if (r.sideways) bad.push(`${K}: the page scrolls sideways`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.71's lede in a split: the figure is the large size in a column and one line, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.71's lede in a split", seen, pass: ok, bad });
}
/* ---- end of 0.7.71's lede in a split ---- */

/* ---- 0.7.76's room round a lede ---- a lede under the segment that chooses a place's part, over a stack, in a screen and in a place of a
   screen, read at 320 and 390 by touch and 1180 by mouse: 16px between the segment's stack and the label and between the lede's foot and
   the stack after it, as between any two blocks of a screen; straight under the hero it stands where it did; nothing sideways. */
if (look("0.7.76's room round a lede")) {
  const bad = [], seen = [];
  const views = [[320, true], [390, true], [1180, false]];
  for (const [width, touch] of views) {
    const K = `${width}px`;
    const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const hero = '<header class="amb-hero amb-hero--lead amb-mesh"><h1 class="amb-hero__title">Money</h1></header>', seg = '<div class="amb-stack"><div class="amb-segment" role="group" aria-label="Part"><button type="button" class="amb-segment__opt" aria-pressed="true">Owed</button><button type="button" class="amb-segment__opt" aria-pressed="false">Year</button></div></div>';
        const lede = '<div class="amb-lede"><p class="amb-lede__label">Owed to you</p><p class="amb-lede__figure">MYR 345.00</p></div>', after = '<div class="amb-stack"><p>After</p></div>';
        const build = (inner) => { const s = document.createElement("div"); s.className = "amb amb-shell"; s.setAttribute("data-mood", "lagoon"); s.innerHTML = '<main class="amb-screen">' + inner + "</main>"; document.body.textContent = ""; document.body.appendChild(s);
          const l = s.querySelector(".amb-lede"), R = (e) => e.getBoundingClientRect(), p = l.previousElementSibling, n = l.nextElementSibling;
          return { over: R(l).top - R(p).bottom, under: R(n).top - R(l).bottom, sideways: document.documentElement.scrollWidth > innerWidth }; };
        return { screen: build(hero + seg + lede + after), place: build('<div class="amb-place">' + hero + seg + lede + after + "</div>"), hero: build(hero + lede + after) };
      });
      seen.push(`${K}: ${["screen", "place", "hero"].map((k) => `${k} ${r[k].over.toFixed(1)} over, ${r[k].under.toFixed(1)} under`).join("; ")}`);
      if (said.length) bad.push(`${K}: ${said[0]}`);
      for (const k of ["screen", "place"]) if (Math.abs(r[k].over - 16) > 0.6) bad.push(`${K}: a lede under a segment in a ${k} stands ${r[k].over.toFixed(1)}px under it, not 16`);
      for (const k of ["screen", "place", "hero"]) { if (Math.abs(r[k].under - 16) > 0.6) bad.push(`${K}: a stack stands ${r[k].under.toFixed(1)}px under a lede (${k}), not 16`); if (r[k].sideways) bad.push(`${K}: ${k} scrolls sideways`); }
      if (Math.abs(r.hero.over) > 0.6) bad.push(`${K}: a lede straight under its hero moved ${r.hero.over.toFixed(1)}px`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.76's room round a lede: 16px over it and under it, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.76's room round a lede", seen, pass: ok, bad });
}
/* ---- end of 0.7.76's room round a lede ---- */

/* ---- 0.7.77's dropped trail and link row ---- a row whose trail holds a figure over a longer or a shorter word, in a shell of 300px (under
   20rem, where the trail drops under the words) and one of 390px: dropped, the two stand on the words' own left edge; beside them, they end
   on one right edge as before. And a menu row that is a link is drawn as the button beside it: no underline, the same ink. */
if (look("0.7.77's dropped trail and link row")) {
  const bad = [], seen = [];
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width: 800, height: 844 }, deviceScaleFactor: 1, colorScheme: scheme }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const row = (thumb, fig, word) => `<li><button type="button" class="amb-row">${thumb ? '<span class="amb-thumb" aria-hidden="true">HM</span>' : ""}<span class="amb-row__text"><span class="amb-row__title">Harbour Mart</span></span><span class="amb-row__trail"><span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">${fig}</span><span class="amb-row__sub">${word}</span></span><svg class="amb-icon amb-row__more" aria-hidden="true"><use href="#amb-chevron"/></svg></span></button></li>`;
        const frame = (w) => `<div class="amb-frame" id="f${w}"><div class="amb-shell" data-mood="lagoon"><main class="amb-screen"><ul class="amb-list amb-list--card">${row(true, "MYR 1,900.00", "Buy")}${row(true, "36", "Collect today")}${row(false, "MYR 1,900.00", "Buy")}</ul></main></div></div>`;
        document.body.innerHTML = '<div class="amb" id="hold">' + frame(300) + frame(390) + '<div class="amb-menu-at"><button type="button" class="amb-circle" aria-label="More" aria-expanded="true" aria-controls="m77">M</button><div class="amb-menu" id="m77"><button type="button" class="amb-menu__item">Pin</button><a class="amb-menu__item" href="#x">Approve</a></div></div></div>';
        const cut = new CSSStyleSheet(); cut.replaceSync("#f300 { width: 302px; } #f390 { width: 392px; } #hold .amb-shell { height: 400px; }"); document.adoptedStyleSheets = [cut];
        const T = (e) => { const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(); return [b.left, b.right, b.top]; };
        const rows = (id) => [...document.querySelectorAll(id + " .amb-row")].map((x) => ({ title: T(x.querySelector(".amb-row__title")), fig: T(x.querySelector(".amb-row__amount")), word: T(x.querySelector(".amb-row__trail .amb-row__sub")) }));
        const [b, a] = document.querySelectorAll(".amb-menu__item"), cs = getComputedStyle(a), cb = getComputedStyle(b);
        return { small: rows("#f300"), wide: rows("#f390"), line: cs.textDecorationLine, same: cs.color === cb.color && cs.fontWeight === cb.fontWeight, wS: document.querySelector("#f300 .amb-shell").clientWidth, wW: document.querySelector("#f390 .amb-shell").clientWidth };
      });
      if (said.length) bad.push(`${scheme}: ${said[0]}`);
      if (r.wS !== 300 || r.wW !== 390) bad.push(`${scheme}: the shells are ${r.wS} and ${r.wW}px, not 300 and 390`);
      r.small.forEach((x, i) => { if (x.fig[2] <= x.title[2] + 4) bad.push(`${scheme}: 300px row ${i}: the trail has not dropped, so nothing is read`); if (Math.abs(x.fig[0] - x.title[0]) > 1 || Math.abs(x.word[0] - x.title[0]) > 1) bad.push(`${scheme}: 300px row ${i}: words at ${x.title[0].toFixed(1)}, figure at ${x.fig[0].toFixed(1)}, its word at ${x.word[0].toFixed(1)}`); });
      r.wide.forEach((x, i) => { if (Math.abs(x.fig[1] - x.word[1]) > 1) bad.push(`${scheme}: 390px row ${i}: the figure ends at ${x.fig[1].toFixed(1)}, its word at ${x.word[1].toFixed(1)}`); });
      if (r.line !== "none") bad.push(`${scheme}: a link row is underlined (${r.line})`);
      if (!r.same) bad.push(`${scheme}: a link row is not drawn as the button beside it`);
      seen.push(`${scheme}: ${JSON.stringify(r.small.map((x) => [x.title[0], x.fig[0], x.word[0]].map(Math.round)))}`);
    } catch (e) { bad.push(`${scheme}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.77's dropped trail and link row: the figure and its word on the words' edge, a link row with no underline${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.77's dropped trail and link row", seen, pass: ok, bad });
}
/* ---- end of 0.7.77's dropped trail and link row ---- */

/* ---- 0.7.78's lede with actions and lone mark ---- under a lede's actions the next block stands 16px down, as under a lede without them, in a
   screen and in a stack's place; and in a shell of 300px (under 20rem, where a row's trail drops under its words) a trail that is the open mark
   alone stays at the row's end, level with the words, while one with a figure still drops. Read at 300 and 390px, light and dark. */
if (look("0.7.78's lede with actions and lone mark")) {
  const bad = [], seen = [];
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width: 800, height: 844 }, deviceScaleFactor: 1, colorScheme: scheme }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const mark = '<svg class="amb-icon amb-row__more" aria-hidden="true"><use href="#amb-chevron"/></svg>', row = (thumb, fig) => `<li><button type="button" class="amb-row">${thumb ? '<span class="amb-thumb" aria-hidden="true">HM</span>' : ""}<span class="amb-row__text"><span class="amb-row__title">Harbour Mart, the whole of its account</span><span class="amb-row__sub">Paid by the week</span></span><span class="amb-row__trail">${fig ? `<span class="amb-row__amount">${fig}</span>` : ""}${mark}</span></button></li>`;
        const lede = (acts) => `<div class="amb-lede"><p class="amb-lede__label">Owed to you</p><p class="amb-lede__figure">MYR 345.00</p>${acts ? '<p class="amb-lede__acts"><button type="button" class="amb-pill">Remind</button></p>' : ""}</div><h2 class="amb-section amb-section--quiet">Who</h2><ul class="amb-list amb-list--card">${row(true)}${row(false)}${row(true, "MYR 90.00")}</ul>`;
        const frame = (id, w, acts) => `<div class="amb-frame w${w}" id="${id}"><div class="amb-shell" data-mood="lagoon"><main class="amb-screen">${lede(acts)}</main></div></div>`;
        document.body.innerHTML = '<div class="amb" id="hold">' + frame("a300", 300, 1) + frame("b300", 300, 0) + frame("a390", 390, 1) + frame("b390", 390, 0) + "</div>";
        const cut = new CSSStyleSheet(); cut.replaceSync(".w300 { width: 302px; } .w390 { width: 392px; } #hold .amb-shell { height: 600px; }"); document.adoptedStyleSheets = [cut];
        const R = (e) => e.getBoundingClientRect(), gap = (id) => { const l = document.querySelector("#" + id + " .amb-lede"); return R(l.nextElementSibling).top - R(l.lastElementChild).bottom; };
        const rows = (id) => [...document.querySelectorAll("#" + id + " .amb-row")].map((x) => { const t = R(x.querySelector(".amb-row__text")), m = R(x.querySelector(".amb-row__more")), b = R(x), p = parseFloat(getComputedStyle(x).paddingRight); return { under: m.top >= t.bottom - 1, end: b.right - p - m.right, mid: (m.top + m.bottom) / 2 - (t.top + t.bottom) / 2, room: m.left - t.right, side: x.scrollWidth - x.clientWidth }; });
        return { gap: Object.fromEntries(["a300", "b300", "a390", "b390"].map((k) => [k, gap(k)])), small: rows("a300"), wide: rows("a390") };
      });
      if (said.length) bad.push(`${scheme}: ${said[0]}`);
      for (const w of ["300", "390"]) if (Math.abs(r.gap["a" + w] - r.gap["b" + w]) > 0.6) bad.push(`${scheme}: ${w}px: the head stands ${r.gap["a" + w].toFixed(1)}px under a lede's actions and ${r.gap["b" + w].toFixed(1)} under a lede without them`);
      r.small.forEach((x, i) => { if (i < 2 ? x.under : !x.under) bad.push(`${scheme}: 300px row ${i}: the mark ${x.under ? "dropped under" : "stayed beside"} the words`); });
      r.wide.forEach((x, i) => { if (x.under) bad.push(`${scheme}: 390px row ${i}: the mark dropped under the words`); });
      [...r.small.slice(0, 2), ...r.wide].forEach((x, i) => { if (Math.abs(x.end) > 1 || Math.abs(x.mid) > 1) bad.push(`${scheme}: row ${i}: the mark stands ${x.end.toFixed(1)}px short of the row's end and ${x.mid.toFixed(1)}px off the words' middle`); });
      r.small.slice(0, 2).forEach((x, i) => { if (x.room > 16.5) bad.push(`${scheme}: 300px row ${i}: ${x.room.toFixed(1)}px stand empty between the words and the mark`); });
      [...r.small, ...r.wide].forEach((x, i) => { if (x.side > 0) bad.push(`${scheme}: row ${i} runs ${x.side}px over`); });
      seen.push(`${scheme}: ${JSON.stringify(r.gap)}`);
    } catch (e) { bad.push(`${scheme}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.78's lede with actions and lone mark: one gap under a lede with or without actions, a lone mark at the row's end${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.78's lede with actions and lone mark", seen, pass: ok, bad });
}
/* ---- end of 0.7.78's lede with actions and lone mark ---- */

/* ---- 0.7.72's file and attach menu ---- a file in a thread (theirs, theirs sealed, mine Seen with a long name, mine no longer kept), a file
   ready in the box and the box's one circle that opens a menu of what it attaches, read in the shooting browser at 320 and 390 by touch
   and 1180 by mouse, light and dark, and at 390 with the text at 200%. Each file: its glyph a 44px round tile on the surface at the file's
   start, the glyph 24px and centred in it, in the ink at 4.5:1 on the tile; its name and its second line from one left edge 12px after
   the tile, the name over the second line, the pair centred on the tile; the name bold, one line where it fits, three lines at most and
   cut by an ellipsis after them (line-clamp) where it is longer (the bubble then as wide as 15rem and its 30px of padding and edge, or
   the line's room where that is less), never cut sideways, its end inside the bubble's content; the second line (a copy of the sealed one
   says 40 letters) never cut, wrapping where it is longer than its room (the review of 21 Dec 2026, M1), the footnote size, at 4.5:1 on
   the bubble, ink-2 in theirs and the line's own ink in mine; each bubble at its line's side; a tap on a file whose words open its acts opens them, Open its first
   row, the menu inside the window (to the specimen stage's 1px border, the room a line's acts at 200% text leave there since 0.7.68).
   The box: the circle 44px or more each way, straight before the field on its row; a tap opens its menu over the circle (data-amb-up),
   4px above it, inside the window, every row 44px tall and taken by a tap at its middle, a glyph before its words; Escape shuts it and
   gives the focus back to the circle; a row's tap shuts it. A file ready to send: the tile 44px and round, first in the reply line, its
   words 8px after it and centred on it. Nothing scrolls sideways. Under forced colours, light and dark, each tile CanvasText on Canvas
   with a 1px edge. */
if (look("0.7.72's file and attach menu")) {
  const bad = [], seen = [];
  const views = [[320, 844, true, "light"], [320, 844, true, "dark"], [390, 844, true, "light"], [390, 844, true, "dark"], [1180, 820, false, "light"], [1180, 820, false, "dark"], [390, 844, true, "light", true]];
  for (const [width, height, touch, scheme, big] of views) {
    const K = `${width} by ${height} ${scheme}${big ? " 200% text" : ""}`;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      await page.evaluate((big) => { const t = document.getElementById("top"); if (t) t.style.scrollBehavior = "auto"; document.documentElement.style.scrollBehavior = "auto"; if (big) document.documentElement.style.fontSize = "200%"; }, !!big);
      await page.waitForTimeout(big ? 150 : 50);
      /* (1) each file in its line, and a copy of the sealed one whose second line is 40 letters, cut at every width */
      await page.evaluate(() => { const li = document.querySelectorAll(".amb-msg__file")[1].closest(".amb-msg"), c = li.cloneNode(true); c.querySelector(".amb-msg__file-meta").textContent = "Sealed. Unlock to open it on this phone."; li.after(c); });
      const files = await page.evaluate(() => {
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const textBox = (e) => { const r = document.createRange(); r.selectNodeContents(e.firstChild); const tops = new Set([...r.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))); return { n: tops.size, ...box({ getBoundingClientRect: () => r.getBoundingClientRect() }) }; };
        const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const probe = document.createElement("i"); probe.style.color = "var(--amb-ink-2)"; probe.style.fontSize = "var(--amb-text-footnote)"; probe.style.outlineColor = "var(--amb-ink)";
        const shell = document.querySelector(".amb-msg__file").closest(".amb-thread"); shell.append(probe);
        const ink2 = getComputedStyle(probe).color, foot = parseFloat(getComputedStyle(probe).fontSize), ink = getComputedStyle(probe).outlineColor; probe.remove();
        return [...document.querySelectorAll(".amb-msg__file")].map((f, i) => {
          f.scrollIntoView({ block: "center" });
          const t = f.parentElement, msg = t.parentElement, th = msg.closest(".amb-thread"), ts = getComputedStyle(th), g = f.querySelector(":scope > svg"), nm = f.querySelector(".amb-msg__file-name"), mt = f.querySelector(".amb-msg__file-meta");
          const tcs = getComputedStyle(t), gcs = getComputedStyle(g), ncs = getComputedStyle(nm), mcs = getComputedStyle(mt);
          const pad = parseFloat(tcs.paddingLeft) + parseFloat(tcs.paddingRight) + parseFloat(tcs.borderLeftWidth) + parseFloat(tcs.borderRightWidth);
          const room = Math.min(0.85 * (th.clientWidth - parseFloat(ts.paddingLeft) - parseFloat(ts.paddingRight)), 32 * root);
          const edges = [th.getBoundingClientRect().left + th.clientLeft + parseFloat(ts.paddingLeft), th.getBoundingClientRect().left + th.clientLeft + th.clientWidth - parseFloat(ts.paddingRight)];
          const gp = ["Left", "Right", "Top", "Bottom"].map((k) => parseFloat(gcs["padding" + k])), gb = g.getBoundingClientRect();
          const surface = document.createElement("i"); surface.style.background = "var(--amb-surface)"; f.append(surface); const surf = getComputedStyle(surface).backgroundColor; surface.remove();
          return { i, mine: msg.classList.contains("amb-msg--mine"), button: t.tagName === "BUTTON", id: t.getAttribute("aria-controls"), t: box(t), pad, room, root, edges, maxW: parseFloat(tcs.maxWidth), f: box(f),
            g: box(g), gRad: gcs.borderTopLeftRadius, gBg: gcs.backgroundColor, surf, gInk: ratio(gcs.color, gcs.backgroundColor), gStroke: gcs.stroke, gColor: gcs.color, u: { w: gb.width - gp[0] - gp[1], h: gb.height - gp[2] - gp[3], dx: gp[0] - gp[1], dy: gp[2] - gp[3] },
            n: box(nm), nText: textBox(nm), nCut: nm.scrollHeight > nm.clientHeight + 0.5, nSide: nm.scrollWidth > nm.clientWidth + 0.5, nClamp: ncs.webkitLineClamp, nDisplay: ncs.display, nFlow: ncs.overflowY, mCut: mt.scrollWidth > mt.clientWidth + 0.5 || mt.scrollHeight > mt.clientHeight + 0.5, nWeight: parseInt(ncs.fontWeight, 10), nLine: parseFloat(ncs.lineHeight) || parseFloat(ncs.fontSize) * 1.4,
            m: box(mt), mText: textBox(mt), mPx: parseFloat(mcs.fontSize), mInk: ratio(mcs.color, tcs.backgroundColor), mColor: mcs.color, tColor: tcs.color, ink2, ink, foot, nName: nm.textContent };
        });
      });
      if (files.length < 5 || !files.some((f) => f.mine) || !files.some((f) => f.button) || !files.some((f) => f.nCut) || (width >= 390 && !big && !files.some((f) => !f.nCut && f.nText.n === 1)) || !files.some((f) => f.mText.n > 1)) bad.push(`${K}: ${files.length} files, not 5 or more with one of mine, one that opens its acts, one whose name is cut, one whose name is one line (from 390 at 100% text) and one whose second line wraps`);
      for (const f of files) {
        const F = `${K} file ${f.i + 1}${f.mine ? " (mine)" : ""}`, contentR = f.t.r - f.pad / 2;
        seen.push(`${F}: bubble ${f.t.w.toFixed(1)}px, tile ${f.g.w.toFixed(1)}, name ${f.n.w.toFixed(1)} by ${f.n.h.toFixed(1)}${f.nCut ? " cut" : ""}, second line ${f.mText.n} line${f.mText.n === 1 ? "" : "s"}, ${f.mPx}px at ${f.mInk.toFixed(2)}:1`);
        if (Math.abs(f.g.w - 44) > 0.5 || Math.abs(f.g.h - 44) > 0.5 || f.gRad !== "50%") bad.push(`${F}: its tile is ${f.g.w.toFixed(1)} by ${f.g.h.toFixed(1)}px with a radius of ${f.gRad}, not a 44px circle`);
        if (f.gBg !== f.surf) bad.push(`${F}: its tile is ${f.gBg}, not the surface ${f.surf}`);
        if (Math.abs(f.u.w - 24) > 0.5 || Math.abs(f.u.h - 24) > 0.5 || f.u.dx || f.u.dy) bad.push(`${F}: its glyph is drawn ${f.u.w.toFixed(1)} by ${f.u.h.toFixed(1)}px${f.u.dx || f.u.dy ? ", not centred in its tile" : ""}, not 24px in the middle`);
        if (f.gStroke !== f.ink || f.gInk < 4.5) bad.push(`${F}: its glyph is ${f.gStroke} at ${f.gInk.toFixed(2)}:1 on its tile, not the ink ${f.ink} at 4.5:1`);
        if (Math.abs(f.g.l - f.f.l) > 0.5) bad.push(`${F}: its tile stands ${(f.g.l - f.f.l).toFixed(1)}px in from the file's start`);
        if (Math.abs(f.n.l - (f.g.r + 12)) > 0.75 || Math.abs(f.m.l - f.n.l) > 0.5) bad.push(`${F}: its name starts ${(f.n.l - f.g.r).toFixed(1)}px and its second line ${(f.m.l - f.g.r).toFixed(1)}px after the tile, not 12`);
        if (!["-webkit-box", "flow-root"].includes(f.nDisplay) || f.nClamp !== "3") bad.push(`${F}: its name is display ${f.nDisplay} with a line clamp of ${f.nClamp}, not cut after three lines`);
        if (f.n.h > 3 * f.nLine + 0.5 || (!f.nCut && f.nText.n > 3)) bad.push(`${F}: its name takes ${(f.n.h / f.nLine).toFixed(2)} lines, more than three`);
        if (f.nSide) bad.push(`${F}: its name is cut sideways`);
        /* a clamped name's lines past the third are laid out and drawn over the second line unless the name clips them (seen at 320) */
        if (f.nCut && !["hidden", "clip"].includes(f.nFlow)) bad.push(`${F}: its name is cut with overflow ${f.nFlow}, so its lines past the third are drawn over its second line`);
        if (f.mCut) bad.push(`${F}: its second line is cut, not whole`);
        if (f.n.b > f.m.t + 0.5) bad.push(`${F}: its name's foot ${f.n.b.toFixed(1)} stands under its second line's top ${f.m.t.toFixed(1)}`);
        const pairMid = (f.n.t + f.m.b) / 2, tileMid = f.g.t + f.g.h / 2;
        if (Math.abs(pairMid - tileMid) > 2) bad.push(`${F}: its name and second line stand ${(pairMid - tileMid).toFixed(1)}px off the tile's middle`);
        if (f.nWeight < 600) bad.push(`${F}: its name's weight is ${f.nWeight}, not 600`);
        if (f.n.r > contentR + 0.5 || f.m.r > contentR + 0.5) bad.push(`${F}: its name or second line runs ${Math.max(f.n.r, f.m.r) - contentR}px past its bubble's content`);
        const want = Math.min(15 * f.root + 30, f.room);
        if (f.nCut || f.n.h > 1.5 * f.nLine) { if (Math.abs(f.t.w - want) > 1) bad.push(`${F}: its name ${f.nCut ? "is cut" : "wraps"} in a bubble ${f.t.w.toFixed(1)}px wide, not ${want.toFixed(1)} (15rem and 30px, or the line's room)`); }
        else if (f.t.w > want + 0.5) bad.push(`${F}: its bubble is ${f.t.w.toFixed(1)}px wide, past ${want.toFixed(1)}`);
        if (Math.abs(f.mPx - f.foot) > 0.1) bad.push(`${F}: its second line is ${f.mPx}px, not the footnote's ${f.foot}`);
        if (f.mInk < 4.5) bad.push(`${F}: its second line is ${f.mInk.toFixed(2)}:1 on its bubble`);
        if (f.mine ? f.mColor !== f.tColor : f.mColor !== f.ink2) bad.push(`${F}: its second line is ${f.mColor}, not ${f.mine ? "the line's own ink " + f.tColor : "ink-2 " + f.ink2}`);
        if (f.mine ? Math.abs(f.t.r - f.edges[1]) > 1 : Math.abs(f.t.l - f.edges[0]) > 1) bad.push(`${F}: its bubble is not at its line's side`);
      }
      /* a tap on a file whose words open its acts opens them, Open its first row */
      for (const f of files.filter((x) => x.button)) {
        await page.evaluate((id) => document.querySelector(`[aria-controls="${id}"]`).scrollIntoView({ block: "center" }), f.id);
        const at = await page.evaluate((id) => { const r = document.querySelector(`[aria-controls="${id}"] .amb-msg__file-name`).getBoundingClientRect(); return { x: r.left + Math.min(20, r.width / 2), y: r.top + r.height / 2 }; }, f.id);
        if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
        await page.waitForTimeout(80);
        const o = await page.evaluate((id) => { const b = document.querySelector(`[aria-controls="${id}"]`), m = document.getElementById(id), rows = [...m.querySelectorAll(":scope > .amb-menu__item")]; const r = m.getBoundingClientRect(); return { open: b.getAttribute("aria-expanded"), shown: m.checkVisibility(), first: rows[0] ? rows[0].textContent.trim() : "", l: r.left, r: r.right, vw: document.documentElement.clientWidth }; }, f.id);
        if (o.open !== "true" || !o.shown || o.first !== "Open") bad.push(`${K} file ${f.i + 1}: a tap on its name leaves it ${o.open === "true" ? "open" : "shut"}, its acts ${o.shown ? "shown" : "hidden"}, the first row "${o.first}", not Open`);
        if (o.l < -1.5 || o.r > o.vw + 1.5) bad.push(`${K} file ${f.i + 1}: its acts stand from ${o.l.toFixed(1)} to ${o.r.toFixed(1)}px, past the window of ${o.vw}px`);
        await page.keyboard.press("Escape"); await page.waitForTimeout(50);
      }
      /* (2) the box: the attach circle, its menu, and a file ready to send */
      const box0 = await page.evaluate(() => {
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const menu = document.getElementById("attach-menu"), at = menu.parentElement, c = at.querySelector(":scope > .amb-compose__add"), form = at.parentElement, field = form.querySelector(":scope > textarea");
        form.scrollIntoView({ block: "center" });
        const ref = form.querySelector(".amb-compose__ref"), tile = ref.querySelector(":scope > .amb-compose__ref-file"), words = ref.querySelector(".amb-compose__ref-text"), tcs = getComputedStyle(tile);
        const surf = document.createElement("i"); surf.style.background = "var(--amb-surface)"; ref.append(surf); const surface = getComputedStyle(surf).backgroundColor; surf.remove();
        return { c: box(c), field: box(field), next: at.nextElementSibling === field, tile: box(tile), tRad: tcs.borderTopLeftRadius, tBg: tcs.backgroundColor, surface, first: ref.firstElementChild === tile, words: box(words), ref: box(ref), sideways: document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth };
      });
      if (box0.c.w < 44 || box0.c.h < 44) bad.push(`${K}: the attach circle is ${box0.c.w.toFixed(1)} by ${box0.c.h.toFixed(1)}px`);
      if (!box0.next || box0.c.r > box0.field.l || Math.abs(box0.c.b - box0.field.b) > 3) bad.push(`${K}: the attach circle does not stand straight before the field on its row (circle ${box0.c.l.toFixed(1)} to ${box0.c.r.toFixed(1)}, foot ${box0.c.b.toFixed(1)}; field from ${box0.field.l.toFixed(1)}, foot ${box0.field.b.toFixed(1)})`);
      if (Math.abs(box0.tile.w - 44) > 0.5 || Math.abs(box0.tile.h - 44) > 0.5 || box0.tRad !== "50%" || box0.tBg !== box0.surface || !box0.first) bad.push(`${K}: the file ready to send is ${box0.tile.w.toFixed(1)} by ${box0.tile.h.toFixed(1)}px, radius ${box0.tRad}, ${box0.tBg}${box0.first ? "" : ", not first in the reply line"}`);
      if (Math.abs(box0.words.l - (box0.tile.r + 8)) > 0.75 || Math.abs((box0.words.t + box0.words.b) / 2 - (box0.tile.t + box0.tile.b) / 2) > 1.5) bad.push(`${K}: the ready file's words stand ${(box0.words.l - box0.tile.r).toFixed(1)}px after its tile and ${((box0.words.t + box0.words.b) / 2 - (box0.tile.t + box0.tile.b) / 2).toFixed(1)}px off its middle`);
      seen.push(`${K}: attach circle ${box0.c.w.toFixed(1)}px before the field, ready tile ${box0.tile.w.toFixed(1)}px`);
      const cAt = { x: box0.c.l + box0.c.w / 2, y: box0.c.t + box0.c.h / 2 };
      if (touch) await page.touchscreen.tap(cAt.x, cAt.y); else await page.mouse.click(cAt.x, cAt.y);
      await page.waitForTimeout(120);
      const mo = await page.evaluate(() => {
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const menu = document.getElementById("attach-menu"), c = menu.previousElementSibling, rows = [...menu.children];
        return { open: c.getAttribute("aria-expanded"), shown: menu.checkVisibility(), up: menu.hasAttribute("data-amb-up"), m: box(menu), c: box(menu.parentElement) /* the circle's own box, which its pressed shrink does not move */, vw: document.documentElement.clientWidth, vh: innerHeight,
          rows: rows.map((r) => { const b = box(r), hit = document.elementFromPoint(b.l + b.w / 2, b.t + b.h / 2), g = r.querySelector("svg"); return { w: r.textContent.trim(), h: b.h, hit: hit === r || r.contains(hit), glyph: !!g && g.getBoundingClientRect().right <= [...r.childNodes].reduce((x, n) => { if (n.nodeType !== 3 || !n.textContent.trim()) return x; const q = document.createRange(); q.selectNodeContents(n); return Math.min(x, q.getBoundingClientRect().left); }, Infinity) }; }) };
      });
      if (mo.open !== "true" || !mo.shown) bad.push(`${K}: a tap on the attach circle leaves it ${mo.open === "true" ? "open" : "shut"} and its menu ${mo.shown ? "shown" : "hidden"}`);
      else {
        if (!mo.up || Math.abs(mo.c.t - mo.m.b - 4) > 0.75) bad.push(`${K}: the attach menu stands ${mo.up ? "" : "under its circle, "}${(mo.c.t - mo.m.b).toFixed(1)}px over it, not 4px over it`);
        if (mo.m.t < 0 || mo.m.l < 0 || mo.m.r > mo.vw + 0.5 || mo.m.b > mo.vh) bad.push(`${K}: the attach menu stands outside the window (${mo.m.l.toFixed(1)}, ${mo.m.t.toFixed(1)} to ${mo.m.r.toFixed(1)}, ${mo.m.b.toFixed(1)})`);
        if (mo.rows.length !== 2) bad.push(`${K}: the attach menu holds ${mo.rows.length} rows`);
        for (const r of mo.rows) { if (r.h < 44 - 0.5 || !r.hit || !r.glyph) bad.push(`${K}: the attach menu's ${r.w} row is ${r.h.toFixed(1)}px tall, ${r.hit ? "" : "not "}taken by a tap at its middle, ${r.glyph ? "" : "no "}glyph before its words`); }
        await page.keyboard.press("Escape"); await page.waitForTimeout(60);
        const es = await page.evaluate(() => { const menu = document.getElementById("attach-menu"), c = menu.previousElementSibling; return { open: c.getAttribute("aria-expanded"), shown: menu.checkVisibility(), focus: document.activeElement === c }; });
        if (es.open !== "false" || es.shown || !es.focus) bad.push(`${K}: Escape leaves the attach menu ${es.shown ? "shown" : "shut"}${es.focus ? "" : ", the focus away from its circle"}`);
        if (touch) await page.touchscreen.tap(cAt.x, cAt.y); else await page.mouse.click(cAt.x, cAt.y);
        await page.waitForTimeout(120);
        const rAt = await page.evaluate(() => { const r = document.getElementById("attach-menu").children[1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
        if (touch) await page.touchscreen.tap(rAt.x, rAt.y); else await page.mouse.click(rAt.x, rAt.y);
        await page.waitForTimeout(120);
        const rs = await page.evaluate(() => { const menu = document.getElementById("attach-menu"); return { open: menu.previousElementSibling.getAttribute("aria-expanded"), shown: menu.checkVisibility() }; });
        if (rs.open !== "false" || rs.shown) bad.push(`${K}: a tap on the attach menu's PDF row leaves it ${rs.shown ? "shown" : "shut"}`);
      }
      const side = await page.evaluate(() => document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth);
      if (side > 0) bad.push(`${K}: the page scrolls ${side}px sideways`);
      for (const s of said) bad.push(`${K}: ${s}`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  /* forced colours, light and dark (the review's L1): each tile, in a line and in the box, takes the palette's text on its ground with its
     1px edge, since Chromium keeps an svg's own colours there */
  for (const scheme of ["light", "dark"]) {
    const K = `390 forced colours ${scheme}`, context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, forcedColors: "active" }), page = await context.newPage();
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(200);
      const fc = await page.evaluate(() => { const probe = document.createElement("i"); probe.style.color = "CanvasText"; probe.style.background = "Canvas"; document.body.append(probe); const want = getComputedStyle(probe); const w = [want.color, want.backgroundColor]; probe.remove();
        return { w, tiles: [...document.querySelectorAll(".amb-msg__file > svg, .amb-compose__ref-file")].map((g) => { const cs = getComputedStyle(g); return [cs.color, cs.backgroundColor, cs.outlineStyle, cs.outlineWidth]; }) }; });
      if (!fc.tiles.length) bad.push(`${K}: no tile read`);
      fc.tiles.forEach((t, i) => { if (t[0] !== fc.w[0] || t[1] !== fc.w[1] || t[2] !== "solid" || t[3] !== "1px") bad.push(`${K} tile ${i + 1}: ${t[0]} on ${t[1]}, its edge ${t[2]} ${t[3]}, not CanvasText ${fc.w[0]} on Canvas ${fc.w[1]} in a 1px edge`); });
      seen.push(`${K}: ${fc.tiles.length} tiles, CanvasText on Canvas`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  const ok = !bad.length;
  if (!ok) failed++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.72's file and attach menu: a file in a line, a file ready in the box and the box's one circle and its menu, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  audits.push({ what: "0.7.72's file and attach menu", seen, pass: ok, bad });
}
/* ---- end of 0.7.72's file and attach menu ---- */
/* ---- 0.7.73's voice note ---- a voice note in a thread (theirs playable, theirs sealed, mine Seen and playing, mine no longer kept, mine
   not sent and playable, drawn as theirs on the well), a voice ready in the box, the circle that records in Send's place and the recording
   line, read in the shooting browser at 320 and 390 by touch and 1180 by mouse, light and dark, and at 390 and 320 with the text at 200%.
   Each play circle and bar that opens, focused after a key: a 2px solid ring, the accent's ink inside my line and the accent elsewhere, 3:1
   on its bubble. The recording's words, read by a range, inside the time's box. Each note: its bubble as wide as 15rem and its 30px of
   padding and edge, or the line's room where that is less, at its line's side; the circle that plays it 44px and round, the accent in
   theirs and the accent's ink in mine, 3:1 on its bubble, its glyph the other colour at 3:1 on it, taken by a tap at its middle, a tap
   there leaving the line shut; a note the page cannot play holds its glyph in a 44px round tile on the surface, 24px and centred, the ink
   at 4.5:1; the bar 12px after the circle or tile to the note's end, 44px tall or more where it opens the line's acts; its track 8px tall
   across the bar, its edge 1px in the field's line in theirs and the accent's ink in mine, 3:1 on the bubble, its played part read as
   pixels (the note playing: the accent's ink at a fifth of the way across, the bubble at four fifths); its length the footnote's size,
   whole, ink-2 at 4.5:1 in theirs and the line's own ink in mine; a tap on the bar opens the line's acts inside the window. The boxes:
   a voice ready, its play circle 44px and first in the reply line, its words 8px after it and centred on it, the circle that records
   not drawn beside a Send that is; an empty box, the circle that records drawn where Send stands in the first box (its end and size),
   Send not drawn; a box recording, the line from the box's start to its end, the bin 44px first, the stop the large circle last at the
   box's end, the time between them 600 and whole, every other control not drawn. Nothing scrolls sideways. Under forced colours, light
   and dark, each play circle ButtonText on ButtonFace with its edge, each tile CanvasText on Canvas with a 1px edge, each track's edge
   CanvasText. */
if (look("0.7.73's voice note")) {
  const bad = [], seen = [];
  const views = [[320, 844, true, "light"], [320, 844, true, "dark"], [390, 844, true, "light"], [390, 844, true, "dark"], [1180, 820, false, "light"], [1180, 820, false, "dark"], [390, 844, true, "light", true], [320, 844, true, "light", true]];
  for (const [width, height, touch, scheme, big] of views) {
    const K = `${width} by ${height} ${scheme}${big ? " 200% text" : ""}`;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: touch }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      await page.evaluate((big) => { const t = document.getElementById("top"); if (t) t.style.scrollBehavior = "auto"; document.documentElement.style.scrollBehavior = "auto"; if (big) document.documentElement.style.fontSize = "200%"; }, !!big);
      await page.waitForTimeout(big ? 150 : 50);
      const notes = await page.evaluate(() => {
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const tok = (el, v, prop = "color") => { const i = document.createElement("i"); i.style[prop] = v; el.append(i); const c = getComputedStyle(i)[prop]; i.remove(); return c; };
        return [...document.querySelectorAll(".amb-msg__voice")].map((v, i) => {
          v.scrollIntoView({ block: "center" });
          const t = v.parentElement, msg = t.parentElement, th = msg.closest(".amb-thread"), ts = getComputedStyle(th), tcs = getComputedStyle(t), lead = v.firstElementChild, bar = v.querySelector(".amb-msg__voice-bar"), track = bar.querySelector(".amb-msg__voice-track"), len = bar.querySelector(".amb-msg__voice-len");
          const play = lead.classList.contains("amb-msg__play"), lcs = getComputedStyle(lead), g = play ? lead.querySelector("svg") : lead, gcs = getComputedStyle(g), gb = g.getBoundingClientRect(), gp = ["Left", "Right", "Top", "Bottom"].map((k) => parseFloat(gcs["padding" + k]));
          const room = Math.min(0.85 * (th.clientWidth - parseFloat(ts.paddingLeft) - parseFloat(ts.paddingRight)), 32 * root);
          const edges = [th.getBoundingClientRect().left + th.clientLeft + parseFloat(ts.paddingLeft), th.getBoundingClientRect().left + th.clientLeft + th.clientWidth - parseFloat(ts.paddingRight)];
          const lb = box(lead), hit = document.elementFromPoint(lb.l + lb.w / 2, lb.t + lb.h / 2), trcs = track ? getComputedStyle(track) : null, ncs = getComputedStyle(len);
          return { i, mine: msg.classList.contains("amb-msg--mine"), err: msg.classList.contains("is-error"), play, opens: bar.tagName === "BUTTON", id: bar.getAttribute("aria-controls"), root, room, edges, t: box(t), v: box(v), lead: lb, leadRad: lcs.borderTopLeftRadius, leadBg: lcs.backgroundColor, bubble: tcs.backgroundColor, tColor: tcs.color,
            leadOn: play ? ratio(lcs.backgroundColor, tcs.backgroundColor) : 0, glyphOn: ratio(play ? gcs.color : gcs.stroke, play ? lcs.backgroundColor : gcs.backgroundColor), glyphColor: play ? gcs.color : gcs.stroke, hit: hit === lead || lead.contains(hit),
            accent: tok(t, "var(--amb-accent)"), onAccent: tok(t, "var(--amb-on-accent)"), surf: tok(t, "var(--amb-surface)", "backgroundColor"), ink: tok(t, "var(--amb-ink)"), ink2: tok(t, "var(--amb-ink-2)"), lineField: tok(t, "var(--amb-line-field)"), foot: parseFloat(tok(t, "var(--amb-text-footnote)", "fontSize")),
            u: { w: gb.width - (play ? 0 : gp[0] + gp[1]), h: gb.height - (play ? 0 : gp[2] + gp[3]), dx: play ? 0 : gp[0] - gp[1], dy: play ? 0 : gp[2] - gp[3] }, tileBg: play ? "" : gcs.backgroundColor, tileRad: play ? "" : gcs.borderTopLeftRadius,
            bar: box(bar), track: track ? box(track) : null, trBorder: trcs ? [trcs.borderTopWidth, trcs.borderTopStyle, trcs.borderTopColor] : null, trOn: trcs ? ratio(trcs.borderTopColor, tcs.backgroundColor) : 0, trValue: track ? +track.value / +track.max : 0,
            len: box(len), lt: (() => { const r = document.createRange(); r.selectNodeContents(len); const b = r.getBoundingClientRect(); return { t: b.top, b: b.bottom }; })(), lenCut: len.scrollWidth > len.clientWidth + 0.5, lenPx: parseFloat(ncs.fontSize), lenColor: ncs.color, lenOn: ratio(ncs.color, tcs.backgroundColor) };
        });
      });
      if (notes.length !== 5 || !notes.some((n) => n.mine && n.play && n.trValue > 0) || notes.filter((n) => !n.play).length !== 2 || !notes.some((n) => n.opens) || !notes.some((n) => n.err && n.play && n.opens)) bad.push(`${K}: ${notes.length} voice notes, not the stage's five (theirs playable, theirs sealed, mine playing, mine no longer kept, mine not sent)`);
      for (const n of notes) {
        /* a line of mine not sent stands on the well, as theirs does, and draws its note as theirs (the review's M1) */
        const N = `${K} note ${n.i + 1}${n.mine ? (n.err ? " (mine, not sent)" : " (mine)") : ""}`, want = Math.min(15 * n.root + 30, n.room), lit = n.mine && !n.err;
        seen.push(`${N}: bubble ${n.t.w.toFixed(1)}px, ${n.play ? "circle" : "tile"} ${n.lead.w.toFixed(1)}, bar ${n.bar.w.toFixed(1)} by ${n.bar.h.toFixed(1)}${n.track ? `, track ${n.track.h.toFixed(1)}px at ${n.trOn.toFixed(2)}:1` : ""}, length ${n.lenPx}px at ${n.lenOn.toFixed(2)}:1`);
        if (Math.abs(n.t.w - want) > 1) bad.push(`${N}: its bubble is ${n.t.w.toFixed(1)}px wide, not ${want.toFixed(1)} (15rem and 30px, or the line's room)`);
        if (n.mine ? Math.abs(n.t.r - n.edges[1]) > 1 : Math.abs(n.t.l - n.edges[0]) > 1) bad.push(`${N}: its bubble is not at its line's side`);
        if (Math.abs(n.lead.w - 44) > 0.5 || Math.abs(n.lead.h - 44) > 0.5 || (n.play ? n.leadRad : n.tileRad) !== "50%") bad.push(`${N}: its ${n.play ? "circle" : "tile"} is ${n.lead.w.toFixed(1)} by ${n.lead.h.toFixed(1)}px with a radius of ${n.play ? n.leadRad : n.tileRad}, not a 44px circle`);
        if (Math.abs(n.lead.l - n.v.l) > 0.5) bad.push(`${N}: its ${n.play ? "circle" : "tile"} stands ${(n.lead.l - n.v.l).toFixed(1)}px in from the note's start`);
        if (n.play) {
          if (n.leadBg !== (lit ? n.onAccent : n.accent) || n.glyphColor !== (lit ? n.accent : n.onAccent)) bad.push(`${N}: its circle is ${n.leadBg} with its glyph ${n.glyphColor}, not ${lit ? "the accent's ink with the accent" : "the accent with the accent's ink"}`);
          if (n.leadOn < 3) bad.push(`${N}: its circle is ${n.leadOn.toFixed(2)}:1 on its bubble, under 3:1`);
          if (n.glyphOn < 3) bad.push(`${N}: its circle's glyph is ${n.glyphOn.toFixed(2)}:1 on it, under 3:1`);
          if (!n.hit) bad.push(`${N}: a tap at its circle's middle lands on something else`);
        } else {
          if (n.tileBg !== n.surf) bad.push(`${N}: its tile is ${n.tileBg}, not the surface ${n.surf}`);
          if (Math.abs(n.u.w - 24) > 0.5 || Math.abs(n.u.h - 24) > 0.5 || n.u.dx || n.u.dy) bad.push(`${N}: its glyph is drawn ${n.u.w.toFixed(1)} by ${n.u.h.toFixed(1)}px${n.u.dx || n.u.dy ? ", not centred" : ""}, not 24px in its tile`);
          if (n.glyphColor !== n.ink || n.glyphOn < 4.5) bad.push(`${N}: its glyph is ${n.glyphColor} at ${n.glyphOn.toFixed(2)}:1 on its tile, not the ink at 4.5:1`);
          if (n.track) bad.push(`${N}: a note the page cannot play draws a track`);
        }
        if (Math.abs(n.bar.l - (n.lead.r + 12)) > 0.75 || Math.abs(n.bar.r - n.v.r) > 0.75) bad.push(`${N}: its bar stands from ${(n.bar.l - n.lead.r).toFixed(1)}px after the ${n.play ? "circle" : "tile"} to ${(n.v.r - n.bar.r).toFixed(1)}px short of the note's end, not 12px after it to its end`);
        if (n.opens && n.bar.h < 44 - 0.5) bad.push(`${N}: its bar opens the line's acts and is ${n.bar.h.toFixed(1)}px tall, under 44`);
        /* the words' own line, read by a range: their box stretches to its row where the bar's rows are not centred */
        const inner = n.track ? (n.track.t + n.lt.b) / 2 : (n.lt.t + n.lt.b) / 2;
        if (Math.abs(inner - (n.bar.t + n.bar.h / 2)) > 1.5) bad.push(`${N}: its bar's ${n.track ? "track and length stand" : "words stand"} ${(inner - (n.bar.t + n.bar.h / 2)).toFixed(1)}px off the bar's middle`);
        if (Math.abs((n.bar.t + n.bar.h / 2) - (n.lead.t + n.lead.h / 2)) > 1.5) bad.push(`${N}: its bar stands ${((n.bar.t + n.bar.h / 2) - (n.lead.t + n.lead.h / 2)).toFixed(1)}px off its ${n.play ? "circle" : "tile"}'s middle`);
        if (n.track) {
          if (Math.abs(n.track.h - 8) > 0.5 || Math.abs(n.track.l - n.bar.l) > 0.5 || Math.abs(n.track.r - n.bar.r) > 0.5) bad.push(`${N}: its track is ${n.track.w.toFixed(1)} by ${n.track.h.toFixed(1)}px, not 8px tall across its bar`);
          if (n.trBorder[0] !== "1px" || n.trBorder[1] !== "solid" || n.trBorder[2] !== (lit ? n.onAccent : n.lineField)) bad.push(`${N}: its track's edge is ${n.trBorder.join(" ")}, not 1px solid ${lit ? "the accent's ink" : "the field's line"}`);
          if (n.trOn < 3) bad.push(`${N}: its track's edge is ${n.trOn.toFixed(2)}:1 on its bubble, under 3:1`);
        }
        if (n.lenCut) bad.push(`${N}: its words are cut`);
        if (Math.abs(n.lenPx - n.foot) > 0.1) bad.push(`${N}: its words are ${n.lenPx}px, not the footnote's ${n.foot}`);
        if (lit ? n.lenColor !== n.tColor : n.lenColor !== n.ink2) bad.push(`${N}: its words are ${n.lenColor}, not ${lit ? "the line's own ink" : "ink-2"}`);
        if (n.lenOn < 4.5) bad.push(`${N}: its words are ${n.lenOn.toFixed(2)}:1 on its bubble`);
      }
      /* the played part of the note that plays, read as pixels: the accent's ink a fifth of the way across, the bubble four fifths across */
      const p = notes.find((n) => n.mine && n.play && n.trValue > 0);
      if (p) {
        await page.evaluate((i) => document.querySelectorAll(".amb-msg__voice")[i].scrollIntoView({ block: "center" }), p.i);
        const tr = await page.evaluate((i) => { const r = document.querySelectorAll(".amb-msg__voice")[i].querySelector(".amb-msg__voice-track").getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, p.i);
        const png = floodPng(await page.screenshot({ type: "png", clip: { x: tr.x, y: tr.y, width: tr.w, height: tr.h }, animations: "disabled" }));
        const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number), near = (a, b) => a.every((x, k) => Math.abs(x - b[k]) <= 14);
        const at = (f) => png.at(png.w * f, png.h / 2), want = rgb(p.onAccent), ground = rgb(p.bubble);
        const lo = at(Math.min(0.2, p.trValue / 2)), hi = at(Math.max(0.8, (1 + p.trValue) / 2));
        seen.push(`${K}: the playing note's track ${lo.join(",")} a fifth across, ${hi.join(",")} four fifths across`);
        if (!near(lo, want)) bad.push(`${K}: the playing note's track reads ${lo.join(",")} in its played part, not the accent's ink ${want.join(",")}`);
        if (!near(hi, ground)) bad.push(`${K}: the playing note's track reads ${hi.join(",")} past its played part, not its bubble ${ground.join(",")}`);
      }
      /* a tap on the play circle leaves the line shut; a tap on the bar opens the line's acts inside the window */
      for (const n of notes.filter((x) => x.opens)) {
        await page.evaluate((id) => document.querySelector(`[aria-controls="${id}"]`).scrollIntoView({ block: "center" }), n.id);
        const pos = await page.evaluate((id) => { const b = document.querySelector(`[aria-controls="${id}"]`), c = b.parentElement.firstElementChild.getBoundingClientRect(), r = b.querySelector(".amb-msg__voice-len").getBoundingClientRect(); return { c: { x: c.left + c.width / 2, y: c.top + c.height / 2 }, b: { x: r.left + Math.min(12, r.width / 2), y: r.top + r.height / 2 } }; }, n.id);
        if (touch) await page.touchscreen.tap(pos.c.x, pos.c.y); else await page.mouse.click(pos.c.x, pos.c.y);
        await page.waitForTimeout(80);
        const c0 = await page.evaluate((id) => document.querySelector(`[aria-controls="${id}"]`).getAttribute("aria-expanded"), n.id);
        if (c0 !== "false") bad.push(`${K} note ${n.i + 1}: a tap on its play circle opens the line's acts`);
        if (touch) await page.touchscreen.tap(pos.b.x, pos.b.y); else await page.mouse.click(pos.b.x, pos.b.y);
        await page.waitForTimeout(80);
        const o = await page.evaluate((id) => { const b = document.querySelector(`[aria-controls="${id}"]`), m = document.getElementById(id), r = m.getBoundingClientRect(); return { open: b.getAttribute("aria-expanded"), shown: m.checkVisibility(), l: r.left, r: r.right, vw: document.documentElement.clientWidth }; }, n.id);
        if (o.open !== "true" || !o.shown) bad.push(`${K} note ${n.i + 1}: a tap on its length leaves it ${o.open === "true" ? "open" : "shut"}, its acts ${o.shown ? "shown" : "hidden"}`);
        else if (o.l < -1.5 || o.r > o.vw + 1.5) bad.push(`${K} note ${n.i + 1}: its acts stand from ${o.l.toFixed(1)} to ${o.r.toFixed(1)}px, past the window of ${o.vw}px`);
        await page.keyboard.press("Escape"); await page.waitForTimeout(50);
        const e = await page.evaluate((id) => ({ open: document.querySelector(`[aria-controls="${id}"]`).getAttribute("aria-expanded"), shown: document.getElementById(id).checkVisibility() }), n.id);
        if (e.open !== "false" || e.shown) bad.push(`${K} note ${n.i + 1}: Escape leaves its line ${e.open === "true" ? "open" : "shut"} and its acts ${e.shown ? "shown" : "hidden"}`);
      }
      /* a keyboard's ring on each play circle and each bar that opens: 2px solid, the accent's ink inside my line and the accent in theirs
         and in mine not sent, 3:1 on the bubble it stands on (the review's H1: the accent ring read 1:1 on my accent bubble) */
      await page.keyboard.press("Shift");
      const rings = await page.evaluate(() => {
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const tok = (el, v) => { const i = document.createElement("i"); i.style.color = v; el.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
        const out = [];
        [...document.querySelectorAll(".amb-msg__voice")].forEach((v, i) => {
          const t = v.parentElement, msg = t.parentElement, lit = msg.classList.contains("amb-msg--mine") && !msg.classList.contains("is-error"), bg = getComputedStyle(t).backgroundColor;
          for (const el of [v.querySelector(".amb-msg__play"), v.querySelector("button.amb-msg__voice-bar")].filter(Boolean)) {
            el.focus(); const cs = getComputedStyle(el);
            out.push({ i, what: el.classList.contains("amb-msg__play") ? "play circle" : "bar", lit, visible: el.matches(":focus-visible"), style: cs.outlineStyle, width: cs.outlineWidth, color: cs.outlineColor, want: tok(t, lit ? "var(--amb-on-accent)" : "var(--amb-accent)"), on: ratio(cs.outlineColor, bg) });
            el.blur();
          }
        });
        return out;
      });
      if (rings.length < 4) bad.push(`${K}: ${rings.length} rings read, not every play circle and bar`);
      for (const r of rings) {
        const R = `${K} note ${r.i + 1}'s ${r.what}`;
        if (!r.visible) { bad.push(`${R}: takes the focus with no ring shown`); continue; }
        if (r.style !== "solid" || r.width !== "2px" || r.color !== r.want) bad.push(`${R}: its ring is ${r.width} ${r.style} ${r.color}, not 2px solid ${r.lit ? "the accent's ink" : "the accent"}`);
        if (r.on < 3) bad.push(`${R}: its ring is ${r.on.toFixed(2)}:1 on its bubble, under 3:1`);
      }
      seen.push(`${K}: rings ${rings.map((r) => r.on.toFixed(2)).join(", ")}`);
      /* the boxes: a voice ready, the circle that records in Send's place, a box recording */
      const bx = await page.evaluate(() => {
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const forms = [...document.querySelectorAll(".amb-compose")].filter((f) => f.querySelector(".amb-compose__voice"));
        return forms.map((f) => {
          f.scrollIntoView({ block: "center" });
          const fs = getComputedStyle(f), inner = { l: f.getBoundingClientRect().left + f.clientLeft + parseFloat(fs.paddingLeft), r: f.getBoundingClientRect().left + f.clientLeft + f.clientWidth - parseFloat(fs.paddingRight) };
          const kids = [...f.children], send = kids.find((k) => k.getAttribute("aria-label") === "Send"), mic = f.querySelector(".amb-compose__voice"), rec = f.querySelector(".amb-compose__rec"), rp = f.querySelector(".amb-compose__ref-play");
          const drawn = (e) => !!e && e.checkVisibility();
          const out = { inner, send: drawn(send) ? box(send) : null, mic: drawn(mic) ? box(mic) : null, others: kids.filter((k) => k !== rec && drawn(k)).map((k) => k.className || k.tagName) };
          if (rp) { const words = rp.parentElement.querySelector(".amb-compose__ref-text"); out.rp = box(rp); out.rpFirst = rp.parentElement.firstElementChild === rp; out.words = box(words); }
          if (drawn(rec)) { const [bin, tm, stop] = rec.children, tcs = getComputedStyle(tm), rg = document.createRange(); rg.selectNodeContents(tm); const words = [...rg.getClientRects()]; out.rec = box(rec); out.bin = box(bin); out.tm = box(tm); out.stop = box(stop); out.tmWeight = parseInt(tcs.fontWeight, 10); out.tmCut = tm.scrollWidth > tm.clientWidth + 0.5; out.tmWords = { l: Math.min(...words.map((w) => w.left)), r: Math.max(...words.map((w) => w.right)) }; }
          return out;
        });
      });
      const [ready, empty, recb] = bx;
      if (bx.length !== 3) bad.push(`${K}: ${bx.length} boxes that record, not the stage's three`);
      else {
        if (!ready.rp || !ready.rpFirst || Math.abs(ready.rp.w - 44) > 0.5 || Math.abs(ready.rp.h - 44) > 0.5) bad.push(`${K}: the voice ready's play circle is ${ready.rp ? ready.rp.w.toFixed(1) + " by " + ready.rp.h.toFixed(1) + "px" : "missing"}${ready.rpFirst ? "" : ", not first in the reply line"}`);
        else if (Math.abs(ready.words.l - (ready.rp.r + 8)) > 0.75 || Math.abs((ready.words.t + ready.words.b) / 2 - (ready.rp.t + ready.rp.b) / 2) > 1.5) bad.push(`${K}: the voice ready's words stand ${(ready.words.l - ready.rp.r).toFixed(1)}px after its circle and ${((ready.words.t + ready.words.b) / 2 - (ready.rp.t + ready.rp.b) / 2).toFixed(1)}px off its middle`);
        if (!ready.send || ready.mic) bad.push(`${K}: the box with a voice ready draws ${ready.send ? "" : "no "}Send and ${ready.mic ? "the" : "no"} circle that records`);
        if (!empty.mic || empty.send) bad.push(`${K}: the empty box draws ${empty.mic ? "the" : "no"} circle that records and ${empty.send ? "" : "no "}Send`);
        else if (ready.send && (Math.abs((empty.inner.r - empty.mic.r) - (ready.inner.r - ready.send.r)) > 0.75 || Math.abs(empty.mic.w - ready.send.w) > 0.5 || Math.abs(empty.mic.h - ready.send.h) > 0.5)) bad.push(`${K}: the circle that records is ${empty.mic.w.toFixed(1)}px, ${(empty.inner.r - empty.mic.r).toFixed(1)}px from its box's end, where Send is ${ready.send.w.toFixed(1)}px, ${(ready.inner.r - ready.send.r).toFixed(1)}px from its end`);
        if (!recb.rec) bad.push(`${K}: the box recording draws no recording line`);
        else {
          if (recb.others.length) bad.push(`${K}: the box recording draws ${recb.others.join(", ")} beside its recording line`);
          if (Math.abs(recb.rec.l - recb.inner.l) > 0.75 || Math.abs(recb.rec.r - recb.inner.r) > 0.75) bad.push(`${K}: the recording line stands from ${(recb.rec.l - recb.inner.l).toFixed(1)}px to ${(recb.inner.r - recb.rec.r).toFixed(1)}px short of the box's end, not across it`);
          if (Math.abs(recb.bin.w - 44) > 0.5 || Math.abs(recb.bin.l - recb.rec.l) > 0.5) bad.push(`${K}: the recording line's bin is ${recb.bin.w.toFixed(1)}px, ${(recb.bin.l - recb.rec.l).toFixed(1)}px in`);
          if (!ready.send || Math.abs(recb.stop.w - ready.send.w) > 0.5 || Math.abs(recb.stop.r - recb.rec.r) > 0.5) bad.push(`${K}: the recording line's stop is ${recb.stop.w.toFixed(1)}px, ${(recb.rec.r - recb.stop.r).toFixed(1)}px short of its end, not Send's large circle at its end`);
          if (recb.tm.l < recb.bin.r || recb.tm.r > recb.stop.l || recb.tmWeight < 600 || recb.tmCut) bad.push(`${K}: the recording's time stands from ${recb.tm.l.toFixed(1)} to ${recb.tm.r.toFixed(1)}, weight ${recb.tmWeight}${recb.tmCut ? ", cut" : ""}`);
          /* its words, read by a range, inside the time's own box (the review's M2: at 320 with 200% text "Recording" ran under the stop) */
          if (recb.tmWords.l < recb.tm.l - 0.5 || recb.tmWords.r > recb.tm.r + 0.5) bad.push(`${K}: the recording's words run from ${recb.tmWords.l.toFixed(1)} to ${recb.tmWords.r.toFixed(1)}px, past its box from ${recb.tm.l.toFixed(1)} to ${recb.tm.r.toFixed(1)}`);
        }
        seen.push(`${K}: ready circle ${ready.rp ? ready.rp.w.toFixed(1) : "-"}px, record circle ${empty.mic ? empty.mic.w.toFixed(1) : "-"}px, recording line ${recb.rec ? recb.rec.w.toFixed(1) : "-"}px`);
      }
      const side = await page.evaluate(() => document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth);
      if (side > 0) bad.push(`${K}: the page scrolls ${side}px sideways`);
      for (const s of said) bad.push(`${K}: ${s}`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  for (const scheme of ["light", "dark"]) {
    const K = `390 forced colours ${scheme}`, context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, forcedColors: "active" }), page = await context.newPage();
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(200);
      const fc = await page.evaluate(() => { const probe = document.createElement("i"); probe.style.color = "CanvasText"; probe.style.background = "Canvas"; probe.style.borderColor = "ButtonText"; probe.style.outlineColor = "ButtonFace"; document.body.append(probe); const w = getComputedStyle(probe); const want = [w.color, w.backgroundColor, w.borderTopColor, w.outlineColor]; probe.remove();
        return { want, plays: [...document.querySelectorAll(".amb-msg__play")].map((b) => { const cs = getComputedStyle(b); return [cs.color, cs.backgroundColor, cs.borderTopColor, cs.borderTopStyle]; }),
          tiles: [...document.querySelectorAll(".amb-msg__voice > svg")].map((g) => { const cs = getComputedStyle(g); return [cs.color, cs.backgroundColor, cs.outlineStyle, cs.outlineWidth]; }),
          tracks: [...document.querySelectorAll(".amb-msg__voice-track")].map((t) => getComputedStyle(t).borderTopColor) }; });
      if (!fc.plays.length || !fc.tiles.length || !fc.tracks.length) bad.push(`${K}: ${fc.plays.length} play circles, ${fc.tiles.length} tiles and ${fc.tracks.length} tracks read`);
      fc.plays.forEach((p, i) => { if (p[0] !== fc.want[2] || p[1] !== fc.want[3] || p[2] !== fc.want[2] || p[3] === "none") bad.push(`${K} play circle ${i + 1}: ${p[0]} on ${p[1]}, its edge ${p[3]} ${p[2]}, not ButtonText on ButtonFace with its edge`); });
      fc.tiles.forEach((t, i) => { if (t[0] !== fc.want[0] || t[1] !== fc.want[1] || t[2] !== "solid" || t[3] !== "1px") bad.push(`${K} tile ${i + 1}: ${t[0]} on ${t[1]}, its edge ${t[2]} ${t[3]}, not CanvasText on Canvas in a 1px edge`); });
      fc.tracks.forEach((c, i) => { if (c !== fc.want[0]) bad.push(`${K} track ${i + 1}: its edge is ${c}, not CanvasText ${fc.want[0]}`); });
      seen.push(`${K}: ${fc.plays.length} play circles, ${fc.tiles.length} tiles, ${fc.tracks.length} tracks`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  const ok = !bad.length;
  if (!ok) failed++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.73's voice note: a voice note in a line, a voice ready, the circle that records and the recording line, ${views.length} views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  audits.push({ what: "0.7.73's voice note", seen, pass: ok, bad });
}
/* ---- end of 0.7.73's voice note ---- */

/* ---- 0.7.74's clear glass ---- what floats or stands on the mesh, on a screen the audit builds (a hero with a glyph, a plain glass chip, a
   chip toned by a state and a cluster of two circles; an app bar of two circles; a mini bar with its live bars, a tab bar of four; a thread's
   box with its way down; a save bar and a toast), read in the four moods, light and dark, at 390 by touch.
   (a) Each fill is its own token's: clear on a hero's circles and glyph, word on its plain chip, float on the bar's circles and the way down,
   dock and perch, and the lens under the current tab with its hairline; the toned chip, a chip and a call in the app bar and a circle beside
   that call keep the frosted circle, the box's own circles too, the save bar the capsule and the toast the mini glass.
   (b) Each of those that floats or stands on the mesh, and no other circle, draws the lit rim: a ::before 1px outside it, masked to its
   edge, taking no tap, its host's own border clear, its corners the host's.
   (c) The rim is lit from the top left, read as pixels on the glyph in dark: its top left is lighter than its top right by 24 of 255 or more.
   (d) What stands on the glass still reads, on pixels: with the words and glyphs made clear, white, the ink, then the mesh is put under the
   dock, the mini bar and the app bar, and the worst pixel under each word is 4.5:1 to it, under each glyph 3:1.
   (e) Each tab is a tap wide and tall or more, taken at its middle; a key's focus ring in the dock and the mini bar is the ink; a pointer
   over the current tab leaves its lens; every tab is a pill, so a pointer's fill and the lens are one shape.
   (f) Under less transparency, and under more contrast, each is the solid ground with no blur; under forced colours, and in print, no rim is
   drawn. Beside a rail (1180) the dock is the frosted capsule and the mini bar the mini glass, no rim, no lens, the labels in ink-2, its tabs' own corners, a focus ring in the accent and a pointer's fill on the current tab, and the
   working shell's bar draws neither rim nor clear glass. */
if (look("0.7.74's clear glass")) {
  const bad = [], seen = [];
  const SCREEN = '<div class="amb-appbar"><button type="button" class="amb-circle" aria-label="Back"><svg class="amb-icon" aria-hidden="true"><use href="#amb-back"/></svg></button><button type="button" class="amb-circle" aria-label="Share"><svg class="amb-icon" aria-hidden="true"><use href="#amb-share"/></svg></button></div>'
    + '<main class="amb-screen amb-screen--docked"><header class="amb-hero amb-mesh"><span class="amb-glyph"><svg class="amb-icon amb-icon--lg" aria-hidden="true"><use href="#amb-lock"/></svg></span><span class="amb-chip amb-chip--glass" id="t74word"><span class="amb-chip__dot"></span>Six accounts</span><span class="amb-chip amb-chip--glass amb-chip--warn" id="t74tone">Held</span><h1 class="amb-hero__title">Accounts</h1><p class="amb-hero__sub">Across three banks</p>'
    + '<div class="amb-cluster"><button type="button" class="amb-circle amb-circle--lg" aria-label="Hide"><svg class="amb-icon" aria-hidden="true"><use href="#amb-eye"/></svg></button><button type="button" class="amb-pill">Add</button><button type="button" class="amb-circle amb-circle--lg" aria-label="More"><svg class="amb-icon" aria-hidden="true"><use href="#amb-plus"/></svg></button></div></header>'
    + '<div class="amb-stack"><div id="t74tall"></div><form class="amb-compose"><button type="button" class="amb-circle amb-thread__jump" aria-label="Newest, 2 new lines"><svg class="amb-icon" aria-hidden="true"><use href="#amb-down"/></svg></button><textarea class="amb-input" aria-label="Write"></textarea><button type="button" class="amb-circle amb-circle--lg" id="t74send" aria-label="Send"><svg class="amb-icon" aria-hidden="true"><use href="#amb-up"/></svg></button></form></div></main>'
    + '<div class="amb-dock"><div class="amb-savebar"><span class="amb-savebar__text">2 changes not saved</span><button type="button" class="amb-pill amb-pill--sm">Save</button></div><div class="amb-mini"><span class="amb-thumb amb-thumb--sm" aria-hidden="true">S</span><span class="amb-mini__text"><span class="amb-mini__title">Sealing two</span><span class="amb-mini__sub">Meridian Bank</span></span><span class="amb-eq" aria-hidden="true"><i></i><i></i><i></i></span><button type="button" class="amb-circle amb-circle--plain" aria-label="Stop"><svg class="amb-icon" aria-hidden="true"><use href="#amb-close"/></svg></button></div>'
    + '<nav class="amb-tabbar" aria-label="Places">' + [["home", "Accounts"], ["card", "Cards"], ["doc", "Files"], ["search", "Search"]].map(([g, w], i) => `<button type="button" class="amb-tab"${i ? "" : ' aria-current="page"'}><svg class="amb-icon" aria-hidden="true"><use href="#amb-${g}"/></svg><span>${w}</span></button>`).join("") + '</nav></div><div class="amb-toast is-open" role="status">Copied</div>';
  const build = async (page, cls, mood) => {
    await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(200);
    await page.evaluate(([html, cls, mood]) => {
      const sprite = document.querySelector("svg.amb-sprite, #amb-sprite, svg:has(> symbol)"), shell = document.createElement("div");
      shell.className = "amb amb-shell" + cls; shell.setAttribute("data-mood", mood); shell.innerHTML = html;
      document.body.textContent = ""; if (sprite) document.body.appendChild(sprite); document.body.appendChild(shell);
      document.getElementById("t74tall").style.height = "1400px";
    }, [SCREEN, cls, mood]);
    await page.waitForTimeout(700);
  };
  /* every part's fill, blur, rim, border and corners, against the token each should be */
  const FILLS = { ".amb-hero .amb-circle": "glass-clear", ".amb-glyph": "glass-clear", "#t74word": "glass-word", "#t74tone": "glass-circle", ".amb-appbar .amb-circle": "glass-float", ".amb-thread__jump": "glass-float", "#t74send": "glass-circle",
    ".amb-tabbar": "glass-dock", ".amb-mini": "glass-perch", ".amb-tab[aria-current]": "glass-lens", ".amb-savebar": "glass-capsule", ".amb-toast": "glass-mini" };
  const NORIM = ["#t74send", ".amb-mini .amb-circle", ".amb-tab[aria-current]"];
  const read = (page, FILLS, NORIM) => page.evaluate(([FILLS, NORIM]) => {
    const probe = document.createElement("i"), shell = document.querySelector(".amb-shell"); shell.appendChild(probe);
    const token = (t) => { probe.style.background = `var(--amb-${t})`; return getComputedStyle(probe).backgroundColor; };
    const out = {}, tok = Object.fromEntries(["glass-clear", "glass-word", "glass-float", "glass-dock", "glass-perch", "glass-lens", "glass-circle", "glass-capsule", "glass-mini", "solid-circle", "solid-capsule", "solid-mini", "ink", "ink-2", "accent", "rim-end"].map((t) => [t, token(t)]));
    for (const q of [...Object.keys(FILLS), ...NORIM]) out[q] = [...document.querySelectorAll(q)].map((e) => {
      const c = getComputedStyle(e), b = getComputedStyle(e, "::before");
      return { bg: c.backgroundColor, blur: c.backdropFilter, border: c.borderTopColor, radius: c.borderTopLeftRadius, shadow: c.boxShadow, ink: c.color, rim: b.content !== "none" && b.content !== "normal", top: b.top, mask: b.maskComposite || b.webkitMaskComposite, tap: b.pointerEvents, corner: b.borderTopLeftRadius };
    });
    probe.remove();
    return { out, tok };
  }, [FILLS, NORIM]);
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const nums = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  let lowText = 99, lowGlyph = 99;
  for (const mood of ["lagoon", "flare", "dusk", "slate"]) for (const scheme of ["light", "dark"]) {
    const K = `${mood} ${scheme}`, context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: true }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await build(page, "", mood);
      const { out, tok } = await read(page, FILLS, NORIM);
      for (const [q, t] of Object.entries(FILLS)) {
        if (!out[q].length) bad.push(`${K}: no ${q}`);
        for (const e of out[q]) {
          if (e.bg !== tok[t]) bad.push(`${K}: ${q} is filled ${e.bg}, not --amb-${t} ${tok[t]}`);
          if (q !== ".amb-tab[aria-current]" && !/blur/.test(e.blur)) bad.push(`${K}: ${q} blurs nothing behind it`);
          if (NORIM.includes(q)) continue;
          if (!e.rim || e.top !== "-1px" || !/exclude|xor/.test(e.mask) || e.tap !== "none" || e.corner !== e.radius) bad.push(`${K}: ${q}'s rim is not a masked ring on its edge that takes no tap (${JSON.stringify([e.rim, e.top, e.mask, e.tap, e.corner, e.radius])})`);
          if (!/^rgba\(.*, 0\)$/.test(e.border)) bad.push(`${K}: ${q} draws a flat border ${e.border} beside its rim`);
        }
      }
      for (const q of NORIM) for (const e of out[q]) if (e.rim) bad.push(`${K}: ${q} draws the lit rim`);
      if (!out[".amb-tab[aria-current]"][0].shadow.includes(tok["rim-end"])) bad.push(`${K}: the current tab's lens has no hairline`);
      if (out[".amb-tab[aria-current]"][0].ink !== tok.accent) bad.push(`${K}: the current tab is not in the accent`);
      /* (e) */
      const dock = await page.evaluate(() => [...document.querySelectorAll(".amb-tab")].map((t) => { const r = t.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { w: r.width, h: r.height, hit: !!h && t.contains(h), ink: getComputedStyle(t).color }; }));
      const shapes = await page.evaluate(() => [...document.querySelectorAll(".amb-tab")].map((t) => getComputedStyle(t).borderTopLeftRadius));
      if (new Set(shapes).size !== 1 || shapes[0] !== "999px") bad.push(`${K}: the dock's tabs are not one shape (${shapes.join(", ")})`);
      dock.forEach((t, i) => { if (t.w < 44 || t.h < 44 || !t.hit) bad.push(`${K}: tab ${i + 1} is ${t.w.toFixed(1)} by ${t.h.toFixed(1)}px${t.hit ? "" : " and takes no tap at its middle"}`); if (i && t.ink !== tok.ink) bad.push(`${K}: tab ${i + 1} is ${t.ink}, not the ink`); });
      await page.keyboard.press("Tab");
      for (const q of [".amb-tab:nth-child(2)", ".amb-mini .amb-circle"]) { const ring = await page.evaluate((q) => { const e = document.querySelector(q); e.focus(); const c = getComputedStyle(e); return [c.outlineStyle, c.outlineColor]; }, q); if (ring[0] !== "solid" || ring[1] !== tok.ink) bad.push(`${K}: the focus ring on ${q} is ${ring.join(" ")}, not the ink`); }
      await page.evaluate(() => document.activeElement.blur());
      /* (c) */
      if (scheme === "dark") {
        const g = await page.evaluate(() => { const r = document.querySelector(".amb-glyph").getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width }; }), png = floodPng(await page.screenshot({ type: "png", clip: { x: g.x - 2, y: g.y - 2, width: g.w + 4, height: g.w + 4 } }));
        const peak = (deg) => { let top = 0; for (let d = -1.5; d <= 1; d += 0.25) { const R = g.w / 2 + d, a = deg * Math.PI / 180, x = Math.round((g.w / 2 + 2 + R * Math.cos(a)) * 2), y = Math.round((g.w / 2 + 2 + R * Math.sin(a)) * 2), p = png.at(x, y); top = Math.max(top, (p[0] + p[1] + p[2]) / 3); } return top; };
        const lit = peak(-135), dim = peak(-45); seen.push(`${K}: rim ${lit.toFixed(0)} at the top left, ${dim.toFixed(0)} at the top right`);
        if (lit - dim < 24) bad.push(`${K}: the rim is not lit from the top left (${lit.toFixed(0)} against ${dim.toFixed(0)})`);
      }
      /* (d) */
      const spots = await page.evaluate(() => { const o = [], put = (sel, kind) => document.querySelectorAll(sel).forEach((e) => { const r = e.getBoundingClientRect(); if (r.width) o.push({ sel, kind, ink: getComputedStyle(e).color, x: r.x, y: r.y, w: r.width, h: r.height }); });
        put(".amb-tab > span", "text"); put(".amb-tab > .amb-icon", "glyph"); put(".amb-mini__title", "text"); put(".amb-mini__sub", "text"); put(".amb-mini .amb-circle > .amb-icon", "glyph"); put(".amb-appbar .amb-icon", "glyph"); return o; });
      for (const under of ["white", "ink", "mesh"]) {
        await page.evaluate((under) => { let u = document.getElementById("t74under"); if (!u) { u = document.createElement("div"); u.id = "t74under"; document.querySelector(".amb-screen").after(u); u.style.position = "absolute"; u.style.inset = "0"; }
          u.className = under === "mesh" ? "amb-mesh" : ""; u.style.background = under === "mesh" ? "" : under === "ink" ? "var(--amb-ink)" : "#fff";
          for (const e of document.querySelectorAll(".amb-tab > *, .amb-mini__text, .amb-mini .amb-icon, .amb-eq, .amb-appbar .amb-icon, .amb-toast, .amb-savebar")) e.style.visibility = "hidden"; }, under);
        await page.waitForTimeout(80);
        const png = floodPng(await page.screenshot({ type: "png" }));
        for (const s of spots) { let low = 99; const ink = nums(s.ink);
          for (let y = Math.ceil(s.y * 2); y < (s.y + s.h) * 2; y += 2) for (let x = Math.ceil(s.x * 2); x < (s.x + s.w) * 2; x += 2) low = Math.min(low, contrast(ink, png.at(x, y)));
          if (s.kind === "text") lowText = Math.min(lowText, low); else lowGlyph = Math.min(lowGlyph, low);
          if (low < (s.kind === "text" ? 4.5 : 3)) bad.push(`${K} over ${under}: ${s.sel} reads ${low.toFixed(2)}:1`); }
      }
      for (const s of said) bad.push(`${K}: ${s}`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  /* (a) again: beside a call the bar's circle matches it, and a chip in the bar is frosted; and (e)'s pointer */
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "dark" }), page = await context.newPage();
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await build(page, "", "lagoon");
      const before = await page.evaluate(() => getComputedStyle(document.querySelector(".amb-tab[aria-current]")).backgroundColor);
      await page.hover(".amb-tab[aria-current]"); await page.waitForTimeout(250);
      const after = await page.evaluate(() => getComputedStyle(document.querySelector(".amb-tab[aria-current]")).backgroundColor);
      if (before !== after) bad.push(`a pointer over the current tab takes its lens (${before} to ${after})`);
      await page.evaluate(() => { document.querySelector(".amb-appbar").innerHTML = '<span class="amb-chip amb-chip--glass" id="t74barchip">Signed in</span><div class="amb-appbar__group"><button type="button" class="amb-pill amb-pill--bar">Turn on</button><button type="button" class="amb-circle" aria-label="Notifications, off"></button></div>'; });
      const r = await read(page, { "#t74barchip": 1, ".amb-pill--bar": 1, ".amb-appbar .amb-circle": 1 }, []);
      for (const [q, es] of Object.entries(r.out)) for (const e of es) { if (e.bg !== r.tok["glass-circle"]) bad.push(`${q} in a bar with a call is ${e.bg}, not the frosted circle`); if (!e.rim) bad.push(`${q} in a bar with a call has no lit rim`); }
    } catch (e) { bad.push("a bar with a call: " + String(e).split("\n")[0]); }
    await context.close();
  }
  /* (f) */
  const SOLID = { ".amb-hero .amb-circle": "solid-circle", ".amb-glyph": "solid-circle", "#t74word": "solid-circle", ".amb-appbar .amb-circle": "solid-circle", ".amb-thread__jump": "solid-circle", ".amb-tabbar": "solid-capsule", ".amb-mini": "solid-mini" };
  for (const [width, cls] of [[390, ""], [1180, " amb-shell--rail"]]) for (const [name, value] of [["prefers-reduced-transparency", "reduce"], ["prefers-contrast", "more"]]) {
    const K = `${width} with ${name}: ${value}`, context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: "light" }), page = await context.newPage();
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      const cdp = await context.newCDPSession(page); await cdp.send("Emulation.setEmulatedMedia", { features: [{ name, value }] });
      await build(page, cls, "dusk"); await cdp.send("Emulation.setEmulatedMedia", { features: [{ name, value }] }); await page.waitForTimeout(100);
      if (!(await page.evaluate(([n, v]) => matchMedia(`(${n}: ${v})`).matches, [name, value]))) { bad.push(`${K}: not emulated`); continue; }
      const r = await read(page, SOLID, []);
      for (const [q, t] of Object.entries(SOLID)) for (const e of r.out[q]) if (e.bg !== r.tok[t] || e.blur !== "none") bad.push(`${K}: ${q} is ${e.bg} with ${e.blur}, not --amb-${t} with no blur`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  for (const [K, media] of [["forced colours", { forcedColors: "active" }], ["print", { media: "print" }]]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await context.newPage();
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await build(page, "", "flare"); await page.emulateMedia(media); await page.waitForTimeout(100);
      const r = await read(page, FILLS, NORIM), only = K === "print" ? [".amb-hero .amb-circle", ".amb-glyph", "#t74word", "#t74tone"] : Object.keys(FILLS);
      for (const q of only) for (const e of r.out[q]) { if (e.rim) bad.push(`${K}: ${q} still draws the lit rim`); if (q !== ".amb-tab[aria-current]" && /^rgba\(.*, 0\)$/.test(e.border)) bad.push(`${K}: ${q} has no edge (${e.border})`); }
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  for (const scheme of ["light", "dark"]) {
    const K = `beside a rail, ${scheme}`, context = await browser.newContext({ viewport: { width: 1180, height: 820 }, colorScheme: scheme }), page = await context.newPage();
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await build(page, " amb-shell--rail amb-shell--work", "lagoon");
      await page.evaluate(() => document.querySelector(".amb-hero").classList.add("amb-hero--compact")); await page.waitForTimeout(400);
      const r = await read(page, { ".amb-tabbar": 1, ".amb-mini": 1, ".amb-savebar": 1, ".amb-tab[aria-current]": 1, ".amb-tab:nth-child(2)": 1, ".amb-hero .amb-circle": 1, "#t74word": 1 }, []);
      const want = { ".amb-tabbar": "glass-capsule", ".amb-mini": "glass-mini", ".amb-savebar": "glass-capsule", ".amb-hero .amb-circle": "glass-circle" };
      for (const [q, t] of Object.entries(want)) for (const e of r.out[q]) if (e.bg !== r.tok[t]) bad.push(`${K}: ${q} is ${e.bg}, not --amb-${t}`);
      for (const [q, es] of Object.entries(r.out)) for (const e of es) if (e.rim) bad.push(`${K}: ${q} draws the lit rim`);
      if (!/^rgba\(.*, 0\)$/.test(r.out[".amb-tab[aria-current]"][0].bg)) bad.push(`${K}: the current tab stands on a lens`);
      if (r.out[".amb-tab:nth-child(2)"][0].ink !== r.tok["ink-2"]) bad.push(`${K}: a tab at rest is ${r.out[".amb-tab:nth-child(2)"][0].ink}, not ink-2`);
      if (!/^rgba\(.*, 0\)$/.test(r.out["#t74word"][0].bg)) bad.push(`${K}: the working shell's chip has a ground`);
      if (r.out[".amb-tab:nth-child(2)"][0].radius !== "14px") bad.push(`${K}: a rail's tab has corners of ${r.out[".amb-tab:nth-child(2)"][0].radius}`);
      await page.keyboard.press("Tab");
      const ring = await page.evaluate(() => { const e = document.querySelector(".amb-tab:nth-child(2)"); e.focus(); const c = getComputedStyle(e).outlineColor; e.blur(); return c; });
      if (ring !== r.tok.accent) bad.push(`${K}: a rail's focus ring is ${ring}, not the accent`);
      await page.hover(".amb-tab[aria-current]"); await page.waitForTimeout(250);
      if (/^rgba\(.*, 0\)$/.test(await page.evaluate(() => getComputedStyle(document.querySelector(".amb-tab[aria-current]")).backgroundColor))) bad.push(`${K}: a pointer over the rail's current tab fills nothing`);
    } catch (e) { bad.push(`${K}: ${String(e).split("\n")[0]}`); }
    await context.close();
  }
  const ok = !bad.length;
  if (!ok) failed++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.74's clear glass: each part its own glass and the lit rim, in 4 moods and both modes, words ${lowText.toFixed(2)}:1 and glyphs ${lowGlyph.toFixed(2)}:1 at the least over white, the ink and the mesh, solid when asked, frosted beside a rail${ok ? "" : "\n        " + bad.slice(0, 24).join("\n        ")}`);
  audits.push({ what: "0.7.74's clear glass", seen, pass: ok, bad });
}
/* ---- end of 0.7.74's clear glass ---- */
/* ---- 0.7.75's version ---- one attribute on a screen, data-amb-version, drawn by the stylesheet at the screen's foot on the right. Read as
   pixels, since no box can be asked of an ::after: each view is shot with the attribute and without it, and what differs is the mark. Nine
   views, light and dark: the work screen at 390 by touch (a dock and a foot), at 1180 by 820 (panes that scroll apart) and at 1180 by 600 (a
   rail, one scroll), the report at 390 and 1180 (no dock), the report and the work screen cut to their heroes (shorter than the window), and
   the work screen's second pane filled with the ink, which scrolls under the corner and is hidden there by the base.
   (a) The mark alone differs: it ends 16px from the screen's end, no taller than its line, over the dock or in the last 24px of the
   window, and nothing else on the screen has moved. (b) 12px, 500, ink-3 at 4.5:1 or more on what is drawn under it. (c) On a screen
   longer than the window nothing of it shows before the end of the scroll. (d) It takes no height: the scroll is as long without it.
   (e) A tap where it stands reaches what is under it. (f) Print draws none. */
if (look("0.7.75's version")) {
  const bad = [], seen = [], SITE = URL;
  const views = [["work", 390, 844, true], ["work", 1180, 820, false], ["work", 1180, 600, false], ["report", 390, 844, true], ["report", 1180, 820, false], ["short", 390, 844, true], ["workshort", 390, 844, true], ["workshort", 1180, 820, false], ["dark", 1180, 820, false]];
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  let low = 99;
  for (const [name, width, height, touch] of views) for (const scheme of ["light", "dark"]) {
    const K = `${name} ${width} by ${height} ${scheme}`, want = (ok, what) => { if (!ok) bad.push(`${K}: ${what}`); };
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: scheme, hasTouch: touch, reducedMotion: "reduce" }), page = await context.newPage();
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      await page.goto(SITE + (name === "short" ? "report" : name === "workshort" || name === "dark" ? "work" : name) + ".html", { waitUntil: "load" }); await page.waitForTimeout(250);
      const set = (v, end) => page.evaluate(([v, end, short, dark]) => {
        const s = document.querySelector(".amb-shell > .amb-screen"); s.style.scrollBehavior = "auto";
        if (short) for (const k of [...s.children].slice(1)) k.remove();
        if (dark) { const p = s.querySelector(".amb-split--panes > .amb-stack:last-child"); p.textContent = ""; const f = document.createElement("div"); f.style.cssText = "height:3000px;background:var(--amb-ink)"; p.appendChild(f); }
        if (v) s.setAttribute("data-amb-version", v); else s.removeAttribute("data-amb-version");
        s.scrollTop = end ? s.scrollHeight : 0;
        const c = getComputedStyle(s, "::after"), dock = document.querySelector(".amb-dock"), d = dock && dock.getBoundingClientRect(), pr = document.createElement("i"); pr.style.color = "var(--amb-ink-3)"; s.parentNode.appendChild(pr);
        const ink3 = getComputedStyle(pr).color; pr.remove();
        return { sh: s.scrollHeight, ch: s.clientHeight, right: s.getBoundingClientRect().right, content: c.content, fs: c.fontSize, fw: c.fontWeight, color: c.color, ink3, taps: c.pointerEvents, dock: d && d.width > d.height ? d.top : null };
      }, [v, end, name.endsWith("short"), name === "dark"]);
      const none = await set("", true), plain = floodPng(await page.screenshot()), on = await set("v2.0.0", true), drawn = floodPng(await page.screenshot());
      let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, inked = null, far = 0;
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const p = plain.at(x, y), q = drawn.at(x, y), d = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]);
        if (d < 24) continue;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        if (d > far) { far = d; inked = [x, y]; }
      }
      seen.push({ view: K, box: [x0, y0, x1, y1], ...on });
      want(on.content === '"v2.0.0"', `its words are ${on.content}`);
      want(on.sh === none.sh, `the scroll is ${on.sh}px long with it and ${none.sh} without`);
      if (x1 < 0) { bad.push(`${K}: nothing is drawn at the end of the scroll`); continue; }
      if (name === "dark") {
        const base = await page.evaluate(() => { const i = document.createElement("i"); i.style.color = "var(--amb-base)"; document.querySelector(".amb-shell").appendChild(i); const c = getComputedStyle(i).color; i.remove(); return c.match(/[\d.]+/g).slice(0, 3).map(Number); });
        const under = plain.at(on.right - 30, height - 4), over = drawn.at(on.right - 30, height - 4);
        want(under.some((v, i) => Math.abs(v - base[i]) > 60), "the ink does not scroll under the corner, so nothing is proved");
        want(over.every((v, i) => Math.abs(v - base[i]) <= 2), `over a pane that scrolls under it, it stands on ${over}, not the base (${base})`);
        await context.close(); continue;
      }
      const foot = on.dock === null ? height : on.dock;
      want(Math.abs(on.right - 16 - x1 - 1) <= 1.5, `it ends ${(on.right - x1 - 1).toFixed(1)}px from the screen's end, not 16`);
      want(x1 - x0 <= 48 && y1 - y0 <= 14, `what differs is ${x1 - x0 + 1} by ${y1 - y0 + 1}px: something beside the mark moved`);
      want(y0 >= foot - 24 && y1 < foot, `it stands from ${y0} to ${y1}, not in the 24px over ${foot}`);
      want(on.fs === "12px" && on.fw === "500" && on.color === on.ink3, `it is ${on.fs} at ${on.fw} in ${on.color}, not 12px at 500 in ink-3 (${on.ink3})`);
      const g = plain.at(x0 - 3, Math.round((y0 + y1) / 2)), ink = on.color.match(/[\d.]+/g).slice(0, 3).map(Number), A = lum(g), B = lum(ink), c = (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05);
      low = Math.min(low, c); want(c >= 4.5, `it reads ${c.toFixed(2)}:1 on what is under it`);
      want(on.taps === "none", `it takes taps (${on.taps})`);
      if (on.sh > on.ch + 40) {
        await set("", false); const top0 = floodPng(await page.screenshot()); await set("v2.0.0", false); const top1 = floodPng(await page.screenshot()); let moved = 0;
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const p = top0.at(x, y), q = top1.at(x, y); if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) >= 24) moved++; }
        want(!moved, `${moved} pixels of it show before the end of the scroll`);
      }
      await page.emulateMedia({ media: "print" });
      const print = await page.evaluate(() => getComputedStyle(document.querySelector(".amb-shell > .amb-screen"), "::after").content);
      want(print === "none", `print draws ${print}`);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.75's version: at the foot of a screen on the right, 9 views in both modes, ${low.toFixed(2)}:1 at the least, nothing moved${ok ? "" : "\n        " + bad.slice(0, 20).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.75's version", seen, pass: ok, bad });
}
/* ---- end of 0.7.75's version ---- */

/* ---- 0.7.81's link in a thread ---- the specimen's thread of links, at 320 and 390 by touch and 1180 by mouse, light and dark, and at 390 with 200% text.
   (a) Each line of a link's tap is 44px high and the bubble no taller for it; it is underlined, the accent in their line and the line's ink in mine,
   4.5:1 on its bubble, and is what a tap at its middle lands on. (b) The button of a line with acts covers its bubble, its glyph in a gutter of 44px
   that no link reaches, so a tap there opens the menu in a line that is a link and nothing else; a tap on the words does too, and Escape gives the
   focus back to it. (c) A card stands inside its bubble by 15px each side, on the surface, a tap high or more, its picture 40 by 21 and to its edges, its title
   and words two lines at most and never cut sideways, its words 4.5:1, a tap on it landing on it. (d) A ring in my line is the accent's ink and in theirs the accent.
   (e) Nothing runs sideways. */
if (look("0.7.81's link in a thread")) {
  const bad = [], seen = [];
  for (const [width, height, touch, text] of [[320, 700, true, 1], [390, 844, true, 1], [1180, 820, false, 1], [390, 844, true, 2]]) for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: scheme, hasTouch: touch, reducedMotion: "reduce" }), page = await context.newPage(), K = `${width}px ${scheme}${text > 1 ? " at 200%" : ""}`, want = (ok, w) => { if (!ok) bad.push(K + ": " + w); };
    page.on("pageerror", (e) => bad.push(K + ": " + String(e)));
    try {
      if (process.env.AMB_SWAP_CSS) await page.route("**/src/ambient.css", (r) => r.fulfill({ path: process.env.AMB_SWAP_CSS, contentType: "text/css" }));
      if (process.env.AMB_SWAP_JS) await page.route("**/src/ambient.js", (r) => r.fulfill({ path: process.env.AMB_SWAP_JS, contentType: "text/javascript" }));
      await page.goto(URL, { waitUntil: "load" });
      const list = page.locator('ol[aria-label="Links with Harbour Mart"]').first();
      await list.evaluate((o, big) => { document.getElementById("top").style.scrollBehavior = "auto"; if (big) document.documentElement.style.fontSize = "200%"; o.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }); }, text > 1);
      await page.waitForTimeout(250);
      const r = await list.evaluate((o) => {
        const top = document.getElementById("top"), C = getComputedStyle, R = (e) => e.getBoundingClientRect(), num = (s) => (s.match(/[\d.]+/g) || []).map(Number), out = [];
        const lum = (c) => { const [x, y, z] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * x + 0.7152 * y + 0.0722 * z; }, ratio = (p, q) => { const [a, b] = [lum(num(p)), lum(num(q))].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };
        const token = (n, at) => { const i = document.createElement("i"); i.style.setProperty("color", `var(${n})`); at.append(i); const v = C(i).color; i.remove(); return v; };
        const see = (e, y) => { top.scrollTop += R(e).top + (y || 0) - 260; }, at = (x, y) => document.elementFromPoint(x, y);
        [...o.querySelectorAll(":scope > .amb-msg")].forEach((m, i) => {
          const w = m.querySelector(".amb-msg__text"), op = m.querySelector(".amb-msg__open"), card = m.querySelector(".amb-msg__card"), mine = m.classList.contains("amb-msg--mine"), ground = C(w).backgroundColor, L = [];
          see(w);
          const b = R(w), bare = w.cloneNode(true); bare.querySelectorAll(".amb-msg__url").forEach((u) => { u.style.setProperty("padding", "0"); }); m.append(bare); const flat = R(bare).height; bare.remove();
          for (const u of m.querySelectorAll(".amb-msg__url")) for (const q of u.getClientRects()) {
            const g = document.createRange(); g.selectNodeContents(u);
            see(u); const now = [...u.getClientRects()].find((z) => Math.abs(z.width - q.width) < 0.5) || u.getClientRects()[0], hit = at(now.left + Math.min(8, now.width / 2), now.top + now.height / 2);
            L.push({ h: q.height, color: C(u).color, line: C(u).textDecorationLine, ratio: ratio(C(u).color, ground), hit: hit === u, right: b.right - q.right });
          }
          let ob = null, cb = null;
          if (op) { see(w); const p = R(op), t = R(w), g = R(op.firstElementChild), hit = at(t.right - 22, t.top + 22); ob = { in: [p.left - t.left, p.top - t.top, t.right - p.right, t.bottom - p.bottom].map((v) => +v.toFixed(1)), glyph: [t.right - g.right, g.top - t.top, g.width], hit: !!hit && hit.closest(".amb-msg__open") === op, ratio: ratio(C(op).color, ground) }; }
          if (card) { see(card); const q = R(card), t = R(w), im = card.querySelector("img"), ir = im && R(im), hit = at(q.left + 20, q.bottom - 14); cb = { l: q.left - t.left, r: t.right - q.right, h: q.height, ground: C(card).backgroundColor, want: token("--amb-surface", w), ink: C(card).color, inkWant: token("--amb-ink", o), w: t.width, room: Math.min(R(m.parentElement).width * 0.85, 18 * parseFloat(C(document.documentElement).fontSize) + 30), pic: ir ? { ok: im.naturalWidth > 0, w: ir.width - q.width, l: ir.left - q.left, t: ir.top - q.top, shape: ir.width / ir.height } : null, hit: !!hit && hit.closest(".amb-msg__card") === card, gap: q.top - t.top,
            parts: [...card.querySelectorAll("span")].map((s) => ({ c: s.className, lines: Math.round(R(s).height / parseFloat(C(s).lineHeight)), over: s.scrollWidth - s.clientWidth, out: R(s).right - q.right, ratio: ratio(C(s).color, C(card).backgroundColor), px: parseFloat(C(s).fontSize) })) }; }
          out.push({ mine, L, ob, cb, tall: b.height - flat, want: mine ? C(w).color : token("--amb-accent", w), side: w.scrollWidth - w.clientWidth, out: R(m).right - R(o).right });
        });
        return { out, side: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      want(r.out.length === 4, `${r.out.length} lines`); want(r.side <= 0, `the page runs ${r.side}px sideways`);
      r.out.forEach((m, i) => {
        const N = "line " + (i + 1) + " ";
        want(m.side <= 0 && m.out < 1, N + `runs ${m.side}px or ${m.out.toFixed(1)}px sideways`); want(Math.abs(m.tall) < 0.5, N + `is ${m.tall.toFixed(1)}px taller for its links' taps`);
        want(m.L.length > 0, N + "holds no link");
        for (const u of m.L) { want(u.h >= 43.5, N + `a link's tap is ${u.h}px high`); want(u.color === m.want, N + `a link is ${u.color}, not ${m.want}`); want(u.line.includes("underline"), N + "a link has no underline"); want(u.ratio >= 4.5, N + `a link reads ${u.ratio.toFixed(2)}:1`); want(u.hit, N + "a tap on a link lands elsewhere"); if (m.ob) want(u.right >= 43.5, N + `a link runs into the gutter, ${u.right.toFixed(1)}px from the end`); }
        want(!!m.ob === i < 3, N + "has or lacks its button");
        if (m.ob) { want(m.ob.in.every((v) => Math.abs(v - 1) < 0.6), N + `its button covers it but for ${m.ob.in}`); want(m.ob.glyph[0] > 8 && m.ob.glyph[0] < 16 && m.ob.glyph[1] > 8 && m.ob.glyph[1] < 16 && m.ob.glyph[2] === 20, N + `its glyph stands at ${m.ob.glyph}`); want(m.ob.hit, N + "a tap in the gutter misses the button"); want(m.ob.ratio >= 3, N + `its glyph reads ${m.ob.ratio.toFixed(2)}:1`); }
        want(!!m.cb === (i === 0 || i === 2), N + "has or lacks its card");
        if (m.cb) {
          const c = m.cb; want(Math.abs(c.l - 15) < 0.6 && Math.abs(c.r - 15) < 0.6, N + `its card stands ${c.l.toFixed(1)}px and ${c.r.toFixed(1)}px in`); want(c.h >= 44, N + `its card is ${c.h}px high`); want(c.ground === c.want, N + `its card's ground is ${c.ground}`); want(c.ink === c.inkWant, N + `its card's title is ${c.ink}`); want(Math.abs(c.w - c.room) < 1, N + `its bubble is ${c.w.toFixed(1)}px wide, not ${c.room.toFixed(1)}`); want(c.hit, N + "a tap on its card lands elsewhere"); want(c.gap >= 44, N + `its card leaves ${c.gap.toFixed(1)}px to the button's glyph`);
          want(!!c.pic === (i === 0), N + "its card has or lacks its picture");
          if (c.pic) want(c.pic.ok && Math.abs(c.pic.w + 2) < 0.6 && Math.abs(c.pic.l - 1) < 0.6 && Math.abs(c.pic.t - 1) < 0.6 && Math.abs(c.pic.shape - 40 / 21) < 0.03, N + `its card's picture ${JSON.stringify(c.pic)}`);
          for (const p of c.parts) { want(p.lines <= 2 && p.over <= 0 && p.out < 0, N + `${p.c} takes ${p.lines} lines, ${p.over}px over`); want(p.ratio >= 4.5 && p.px >= 12, N + `${p.c} reads ${p.ratio.toFixed(2)}:1 at ${p.px}px`); }
        }
      });
      /* the menu: from the gutter of the line that is a link alone, from the first line's words, and Escape */
      for (const [i, x, y] of [[1, "end", 22], [0, 20, 20]]) {
        const op = list.locator(".amb-msg__open").nth(i);
        await op.evaluate((e) => { document.getElementById("top").scrollTop += e.getBoundingClientRect().top - 300; });
        const b = await op.boundingBox(), px = x === "end" ? b.x + b.width - 22 : b.x + x;
        if (touch) await page.touchscreen.tap(px, b.y + y); else await page.mouse.click(px, b.y + y);
        await page.waitForTimeout(80);
        const m = await op.evaluate((e) => ({ on: e.getAttribute("aria-expanded"), shown: document.getElementById(e.getAttribute("aria-controls")).getClientRects().length > 0, open: document.querySelectorAll('.amb-msg__open[aria-expanded="true"]').length }));
        want(m.on === "true" && m.shown && m.open === 1, `a tap ${x === "end" ? "in the gutter" : "on the words"} left the menu ${JSON.stringify(m)}`);
      }
      await list.locator(".amb-msg__open").first().evaluate((e) => document.getElementById(e.getAttribute("aria-controls")).querySelector(".amb-menu__item").focus());
      await page.keyboard.press("Escape");
      want(await list.locator(".amb-msg__open").first().evaluate((e) => e.getAttribute("aria-expanded") === "false" && document.activeElement === e), "Escape left the menu open or the focus elsewhere");
      const rings = await list.evaluate((o) => [0, 2].flatMap((i) => { const m = o.querySelectorAll(":scope > .amb-msg")[i], C = getComputedStyle, i2 = document.createElement("i"); i2.style.setProperty("color", "var(--amb-accent)"); m.append(i2); const acc = C(i2).color; i2.remove(); return [...m.querySelectorAll(".amb-msg__url, .amb-msg__card")].map((e) => { e.focus({ focusVisible: true }); return { i, w: C(e).outlineWidth, ok: C(e).outlineColor === (i ? C(m.querySelector(".amb-msg__text")).color : acc), c: C(e).outlineColor }; }); }));
      for (const g of rings) want(g.w === "2px" && g.ok, `line ${g.i + 1} a focus ring of ${g.w} in ${g.c}`);
      seen.push(K + ": " + r.out.reduce((a, m) => a + m.L.length, 0) + " lines of links, the least " + Math.min(...r.out.flatMap((m) => m.L.map((u) => u.ratio))).toFixed(2) + ":1");
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.81's link in a thread: taps, colours, the card, the menu's gutter, 8 views${ok ? "" : "\n        " + bad.slice(0, 16).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.81's link in a thread", seen, pass: ok, bad });
}
/* ---- end of 0.7.81's link in a thread ---- */

/* 0.7.82: a secret that can be seen, on the specimen's part "Secret that can be seen", at 320 and 390 by touch and 1180 by mouse, light and
   dark, and in WebKit at 390 where it launches. The eye stands inside the field's right edge, 44px or more each way, takes its tap at its
   middle and corners, is drawn in the second ink, and the field's words stop short of it. A tap with the field in focus shows the words and
   leaves the focus and the caret where they were, with no blur on the way (a blur puts a phone's keyboard down); a second tap hides them. A
   tap with the focus elsewhere gives the field no focus. The strike through the eye is drawn only while the words show. */
if (look("0.7.82: a secret that can be seen, on the specimen's part Secret that can")) {
  const bad = [], seen = [], kits = [["shoot", browser]];
  try { kits.push(["webkit", await webkit.launch()]); } catch { console.log("  note  WebKit did not launch: the secret's eye is read in the shooting browser alone"); }
  for (const [kit, br] of kits) for (const [width, touch] of kit === "webkit" ? [[390, true]] : [[320, true], [390, true], [1180, false]]) for (const scheme of ["light", "dark"]) {
    const K = `${kit} ${width} ${scheme}`, need = (what, ok) => { if (!ok) bad.push(`${K}: ${what}`); };
    const context = await br.newContext({ viewport: { width, height: 844 }, colorScheme: scheme, hasTouch: touch, isMobile: touch && kit === "shoot" }), page = await context.newPage(), said = [];
    page.on("pageerror", (e) => said.push(String(e)));
    try {
      await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(300);
      const f = page.locator("#part-peek"), eye = page.locator("#part-peek + .amb-peek__eye"), press = () => touch ? eye.tap({ timeout: 4000 }) : eye.click({ timeout: 4000 });
      await f.scrollIntoViewIfNeeded();
      const look = () => page.evaluate(() => {
        const f = document.getElementById("part-peek"), e = f.nextElementSibling, a = f.getBoundingClientRect(), r = e.getBoundingClientRect(), cs = getComputedStyle(f), st = getComputedStyle(e, "::after");
        const hit = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && t.closest("button") === e; }, p = document.createElement("span");
        p.style.color = "var(--amb-ink-2)"; e.parentElement.appendChild(p); const ink2 = getComputedStyle(p).color; p.remove();
        const g = e.querySelector("svg").getBoundingClientRect();
        return { w: r.width, h: r.height, inside: r.left > a.left && r.right <= a.right + .5 && r.top >= a.top - .5 && r.bottom <= a.bottom + .5, end: a.right - r.right, hits: [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 6, r.top + 6], [r.right - 6, r.top + 6], [r.left + 6, r.bottom - 6], [r.right - 6, r.bottom - 6]].every(([x, y]) => hit(x, y)),
          words: a.right - parseFloat(cs.paddingRight) <= r.left + 1.5, mid: Math.abs((g.left + g.right) / 2 - (r.left + r.right) / 2) + Math.abs((g.top + g.bottom) / 2 - (r.top + r.bottom) / 2), ink: getComputedStyle(e).color === ink2, strike: st.content !== "none" && parseFloat(st.width) >= 20 && parseFloat(st.height) === 2 && st.transform !== "none",
          type: f.type, on: e.getAttribute("aria-pressed"), name: e.getAttribute("aria-label"), at: document.activeElement === f, a: f.selectionStart, b: f.selectionEnd, value: f.value, blurs: window.__blurs, sideways: document.scrollingElement.scrollWidth > innerWidth };
      });
      await page.evaluate(() => { window.__blurs = 0; document.getElementById("part-peek").addEventListener("blur", () => window.__blurs++); });
      const g0 = await look();
      need(`the eye is ${g0.w.toFixed(1)} by ${g0.h.toFixed(1)}px, inside ${g0.inside}, ${g0.end}px from the field's end, takes its tap ${g0.hits}`, g0.w >= 44 && g0.h >= 44 && g0.inside && g0.end <= 1.5 && g0.hits);
      need("the field's words run under the eye", g0.words);
      need(`the glyph is ${g0.mid}px off the eye's middle, or not the second ink`, g0.mid < 1 && (touch ? g0.ink : true));
      need("hidden, the eye is struck through or says it shows", !g0.strike && g0.on === "false" && g0.type === "password");
      await press(); const g1 = await look();
      need(`a tap with the focus elsewhere: ${g1.type}, pressed ${g1.on}, struck ${g1.strike}, focus given ${g1.at}`, g1.type === "text" && g1.on === "true" && g1.strike && !g1.at);
      await press(); await f.focus(); await page.evaluate(() => { document.getElementById("part-peek").setSelectionRange(3, 7); window.__blurs = 0; });
      await press(); const g2 = await look();
      need(`shown while typing: ${g2.type}, focus kept ${g2.at}, ${g2.blurs} blurs, caret ${g2.a} to ${g2.b}`, g2.type === "text" && g2.at && g2.blurs === 0 && g2.a === 3 && g2.b === 7);
      await page.keyboard.type("X"); await press(); const g3 = await look();
      need(`hidden again while typing: ${g3.type}, pressed ${g3.on}, struck ${g3.strike}, focus kept ${g3.at}, ${g3.blurs} blurs, caret ${g3.a}, reads ${g3.value}`, g3.type === "password" && g3.on === "false" && !g3.strike && g3.at && g3.blurs === 0 && g3.a === 4 && g3.value === "harX lantern");
      need("the eye's name moved", g0.name === "Show the passphrase" && g3.name === g0.name && g1.name === g0.name);
      if (!touch) { await page.keyboard.press("Tab"); const ring = await page.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { cls: a.className, off: cs.outlineOffset, style: cs.outlineStyle }; });
        need(`the eye's focus ring ${JSON.stringify(ring)}`, ring.cls === "amb-peek__eye" && ring.off === "-4px" && ring.style === "solid"); await page.keyboard.press("Space"); need("Space on the eye shows nothing", (await look()).type === "text"); await page.keyboard.press("Space"); }
      await page.evaluate(() => { const f = document.getElementById("part-peek"); f.disabled = true; f.nextElementSibling.click(); }); need("a disabled field was shown", (await look()).type === "password");
      need("the page runs sideways", !g0.sideways);
      if (said.length) bad.push(`${K}: ${said.join("; ")}`);
      seen.push(K);
    } catch (e) { bad.push(K + ": " + String(e).split("\n")[0]); }
    await context.close();
  }
  for (const [kit, br] of kits) if (kit === "webkit") await br.close();
  const ok = !bad.length;
  console.log(`  ${ok ? "ok  " : "FAIL"}  0.7.82's secret that can be seen: the eye's place, tap and strike, the focus and the caret kept, ${seen.length} views${ok ? "" : "\n        " + bad.slice(0, 12).join("\n        ")}`);
  if (!ok) failed++;
  audits.push({ what: "0.7.82's secret that can be seen", seen, pass: ok, bad });
}
/* ---- end of 0.7.82's secret that can be seen ---- */

/* ---- 0.7.84's repairs ---- (a) A page of one shell shows its own ground past its end: <html> carries the shell's mood and the page's canvas
   (the body's ground, which the browser draws past the end) is that mood's base, light and dark. (b) A list of steps that carries on says its
   next number: its counter starts one under its start, so the first number drawn is the start. (c) A group head names its columns by scope col over a colspan, and no head asks for a colgroup the table has not. (d) A
   page of many changes is searched for what narrows once a callback, not once a node. (e) A mix that leaves sRGB is measured as the
   browser draws it, clipped: Dusk to Lagoon's second mesh stop at 05:46, in dark, read as a pixel. */
if (look("0.7.84's repairs")) {
  const bad = [];
  for (const scheme of ["light", "dark"]) for (const [name, mood] of [["report", "dusk"], ["work", "flare"], ["system", "slate"], ["stay", "lagoon"]]) {
    const { context, page } = await open(390, 844, 1, { colorScheme: scheme }, URL + name + ".html");
    const g = await page.evaluate(() => ({ html: document.documentElement.dataset.mood, body: getComputedStyle(document.body).backgroundColor, shell: getComputedStyle(document.querySelector(".amb-shell")).getPropertyValue("--amb-base").trim() }));
    const want = JSON.parse(readFileSync(resolve(ROOT, "docs", "contrast.json"), "utf8")).moods[mood][scheme].tokens.base, rgbOf = (h) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`;
    if (g.html !== mood || g.body !== rgbOf(want)) bad.push(`${name} ${scheme}: the page's ground is ${g.body} under ${g.html || "no mood"}, not ${mood}'s ${rgbOf(want)}`);
    await context.close();
  }
  const { context, page } = await open(1180, 820, 1);
  const s = await page.evaluate(async () => {
    const list = document.querySelector('.amb-steps[start]'), out = { reset: getComputedStyle(list).counterReset, start: list.getAttribute("start") };
    out.colgroup = document.querySelectorAll('th[scope="colgroup"]').length;
    const heads = [...document.querySelectorAll(".amb-table--wide > thead > tr:first-child > th[data-amb-group]")];
    out.heads = heads.length; out.over = heads.every((h) => h.getAttribute("scope") === "col" && h.colSpan === [...h.closest("thead").rows[1].cells].filter((c) => c.dataset.ambGroup === h.dataset.ambGroup).length);
    out.pinned = heads.length ? getComputedStyle(heads[0]).height + " " + getComputedStyle(heads[0].closest("thead").rows[1].cells[0]).top : "";
    let asked = 0; const own = document.querySelectorAll;
    document.querySelectorAll = function (q) { if (q === "[data-amb-narrows]") asked++; return own.call(this, q); };
    const box = document.createElement("div"); document.querySelector(".amb-screen").append(box);
    for (let i = 0; i < 300; i++) box.append(document.createElement("p"));
    await new Promise((ok) => setTimeout(ok, 100)); out.asked = asked; box.remove(); document.querySelectorAll = own;
    return out;
  });
  if (s.reset !== `amb-step ${s.start - 1}`) bad.push(`a list of steps with start ${s.start} counts from ${s.reset}`);
  if (s.colgroup || !s.heads || !s.over) bad.push(`group heads: ${s.colgroup} with scope colgroup, ${s.heads} over their columns, each spanning its group: ${s.over}`);
  if (s.pinned.split(" ")[0] !== s.pinned.split(" ")[1]) bad.push(`the second head row is pinned at ${s.pinned.split(" ")[1]} under a group row ${s.pinned.split(" ")[0]} high`);
  if (s.asked !== 1) bad.push(`300 nodes drawn at once searched the page for what narrows ${s.asked} times, not once`);
  await context.close();
  /* (e) */
  const at46 = await open(390, 844, 1, { colorScheme: "dark" }, URL + "report.html");
  await at46.page.evaluate(() => {
    const sh = document.querySelector(".amb-shell"), d = document.createElement("div"), h = document.documentElement;
    sh.setAttribute("data-amb-hour", ""); h.setAttribute("data-amb-now", "dusk lagoon"); h.setAttribute("data-amb-turn", "46");
    d.id = "at46"; Object.assign(d.style, { position: "fixed", inset: "0", zIndex: "99", background: "var(--amb-mesh-2)" }); sh.append(d);
  });
  await at46.page.waitForTimeout(500);
  const px = floodPng(await at46.page.screenshot()).at(200, 400).slice(0, 3), moods = JSON.parse(readFileSync(resolve(ROOT, "docs", "contrast.json"), "utf8"));
  const { parse, oklch, drawn } = await import("./colour.mjs"), ok = (x) => { const o = oklch(parse(x)); return [o.l, o.c * Math.cos(o.h), o.c * Math.sin(o.h)]; }, to = (x, y, p) => x.map((v, i) => v + (y[i] - v) * p);
  const mid = to(ok(moods.hour["dusk lagoon"].dark.via["mesh-2"]), ok(moods.moods.lagoon.dark.tokens["mesh-2"]), 92 / 60 - 1), lch = { l: mid[0], c: Math.hypot(mid[1], mid[2]), h: Math.atan2(mid[2], mid[1]) };
  const off = (c) => Math.max(...px.map((v, i) => Math.abs(v - c[i])));
  if (off(drawn(lch)) > 1) bad.push(`05:46's second mesh stop is drawn ${px} and measured ${drawn(lch)}`);
  await at46.context.close();
  console.log(`  ${bad.length ? "FAIL" : "ok  "}  0.7.84's repairs: a page's own ground past its end, steps that carry on, group heads over their columns, one search a callback${bad.length ? "\n        " + bad.join("\n        ") : ""}`);
  if (bad.length) failed++;
  audits.push({ what: "0.7.84's repairs", pass: !bad.length, bad });
}

/* ---- 0.7.85's charts ---- the three charts of the Parts, as pixels, at 390 and 1180, light and dark. Stacked: each piece as tall as its
   figure on the scale (1px), starting where the one under it ends, in its series' colour at its middle, a hair of the ground between two.
   Signed: the line at 0 is the axis's own (line-field), the foot's is one more of the scale, every bar above 0 ends on that line and every
   one under it starts there. Gap: nothing of the first series is drawn in the columns that say No figure, and the figure alone is a dot of
   its colour 8px wide or more. Nothing sideways. */
if (look("0.7.85's charts")) {
  const bad = [], seen = [];
  for (const width of [390, 1180]) for (const scheme of ["light", "dark"]) {
    const K = `${width} ${scheme}`, { context, page } = await open(width, 1000, 2, { colorScheme: scheme });
    const read = async (title, f) => {
      const fig = page.locator("figure.amb-chart", { hasText: title }).first();
      await fig.evaluate((n) => { const t = document.getElementById("top"); t.style.scrollBehavior = "auto"; t.scrollTop += n.getBoundingClientRect().top - 90; });
      await page.waitForTimeout(150);
      const png = floodPng(await page.screenshot()), at = (x, y) => png.at(Math.round(x * 2), Math.round(y * 2)).slice(0, 3);
      return { at, ...(await fig.evaluate(f)) };
    };
    const HEAD = `(fig) => { const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, probe = (v) => { const d = document.createElement("i"); d.style.color = v; fig.append(d); const c = getComputedStyle(d).color.match(/[\\d.]+/g).slice(0, 3).map(Number); d.remove(); return c; };
      const svg = fig.querySelector(".amb-chart__marks"), lis = [...fig.querySelectorAll(".amb-chart__scale > li")], cells = [...fig.querySelectorAll("tbody tr")].map((r) => [...r.cells].slice(1).map((c) => c.textContent));
      return { svg: box(svg), vb: svg.viewBox.baseVal.height, n: svg.viewBox.baseVal.width, cells, ticks: lis.map((l) => ({ say: l.textContent, line: getComputedStyle(l, "::after").borderTopColor })), rects: [...svg.querySelectorAll("rect")].map((r) => ({ ...box(r), s: +/series-(\\d)/.exec(r.getAttribute("class"))[1], i: Math.floor(r.x.baseVal.value + 1e-6), v: r.height.baseVal.value, y: r.y.baseVal.value })),
        s: [1, 2, 3].map((k) => probe("var(--amb-series-" + k + ")")), ground: probe("var(--amb-base)"), field: probe("var(--amb-line-field)"), line: probe("var(--amb-line)"), wide: document.documentElement.scrollWidth > innerWidth || fig.scrollWidth > fig.clientWidth + 1 }; }`;
    const near = (a, b, d = 6) => a.every((v, i) => Math.abs(v - b[i]) <= d), rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number), run = eval(HEAD);
    const st = await read("Orders by channel", run), one = st.svg.h / st.vb;
    if (st.rects.length !== 17) bad.push(`${K} stacked: ${st.rects.length} pieces, not 17`);
    for (let i = 0; i < 6; i++) { let foot = st.svg.b; for (const r of st.rects.filter((q) => q.i === i)) {
      if (Math.abs(r.b - foot) > 1 || Math.abs(r.h - r.v * one) > 1) bad.push(`${K} stacked: month ${i + 1}'s piece ${r.s} stands ${r.t.toFixed(1)} to ${r.b.toFixed(1)}, the one under it ends at ${foot.toFixed(1)}`);
      const c = st.at((r.l + r.r) / 2, (r.t + r.b) / 2); if (!near(c, st.s[r.s - 1])) bad.push(`${K} stacked: month ${i + 1}'s piece ${r.s} is drawn ${c}, not ${st.s[r.s - 1]}`);
      const hair = st.at((r.l + r.r) / 2, r.t); if (!near(hair, st.ground, 40)) bad.push(`${K} stacked: no hair of the ground over month ${i + 1}'s piece ${r.s}: ${hair}`);
      foot = r.t;
    } }
    const sg = await read("Net cash by month", run), zero = sg.ticks.findIndex((t) => t.say === "0"), zy = sg.svg.t + sg.svg.h * (40 / 60);
    if (!near(rgb(sg.ticks[zero].line), sg.field, 1)) bad.push(`${K} signed: the line at 0 is ${sg.ticks[zero].line}`);
    if (near(rgb(sg.ticks[3].line), sg.field, 1)) bad.push(`${K} signed: the foot, under 0, is drawn as the axis`);
    for (const r of sg.rects) if (Math.abs((r.y < 0 ? r.t : r.b) - zy) > 1) bad.push(`${K} signed: month ${r.i + 1}'s bar meets 0 at ${(r.y < 0 ? r.t : r.b).toFixed(1)}, not ${zy.toFixed(1)}`);
    if (sg.rects.filter((r) => r.y < 0).length !== 2) bad.push(`${K} signed: not two bars under 0`);
    const gp = await read("Cold room", run), col = gp.svg.w / gp.n;
    const inks = (i) => { let n = 0; for (let x = gp.svg.l + col * i + 1; x < gp.svg.l + col * (i + 1) - 1; x += 0.5) for (let y = gp.svg.t; y < gp.svg.b; y += 0.5) if (near(gp.at(x, y), gp.s[0], 4)) n++; return n; };
    for (const i of [4, 6]) if (inks(i)) bad.push(`${K} gap: ${inks(i)} pixels of the line in day ${i + 4}, which has no figure`);
    if (inks(5) < 150) bad.push(`${K} gap: the figure alone draws ${inks(5)} pixels, not a dot`);
    for (const [w, r] of [["stacked", st], ["signed", sg], ["gap", gp]]) if (r.wide) bad.push(`${K} ${w}: it runs sideways`);
    for (const [w, t] of [["stacked", "Orders by channel"], ["signed", "Net cash by month"], ["gap", "Cold room"]]) if (scheme === "light" || width === 390) await page.locator("figure.amb-chart", { hasText: t }).first().screenshot({ path: resolve(SHOTS, `${width}-chart-${w}${scheme === "dark" ? "-dark" : ""}.jpg`), type: "jpeg", quality: 85 });
    seen.push(K);
    await context.close();
  }
  console.log(`  ${bad.length ? "FAIL" : "ok  "}  0.7.85's charts: bars that stack, bars either side of zero and a line with a gap, read as pixels in ${seen.length} views${bad.length ? "\n        " + bad.slice(0, 14).join("\n        ") : ""}`);
  if (bad.length) failed++;
  audits.push({ what: "0.7.85's charts", seen, pass: !bad.length, bad });
}

/* ---- 0.7.86's reading parts ---- at 390 by touch and 1180 by mouse, light and dark. An evidence word's level: the mark filled as far as the
   words say, read as pixels inside its ring (each quarter within 12 in the hundred), its words level with the basis they open. A link in a
   sentence: 44px tall and hit 20px over and under its words, no taller a paragraph for it, underlined in the accent. A note's call: 44px each
   way, hit, on the line of the word it follows, no taller a paragraph; a tap brings its note into view and marks it, and the note's way back
   brings the call back. A quotation: its marks drawn and its words large. A picture: 16:9 as its file is, inside its place, the same room
   before its file comes. Nothing sideways. */
if (look("0.7.86's reading parts")) {
  const bad = [], seen = [];
  for (const [width, touch] of [[390, true], [1180, false]]) for (const scheme of ["light", "dark"]) {
    const K = `${width} ${scheme}`, { context, page } = await open(width, 1000, 2, { colorScheme: scheme, hasTouch: touch, isMobile: touch }), need = (what, ok) => { if (!ok) bad.push(K + ": " + what); };
    const to = async (sel) => { await page.locator(sel).first().evaluate((n) => { const t = document.getElementById("top"); t.style.scrollBehavior = "auto"; t.scrollTop += n.getBoundingClientRect().top - 300; }); await page.waitForTimeout(120); };
    await to(".amb-claim__level");
    const png = floodPng(await page.screenshot());
    const marks = await page.evaluate(() => [...document.querySelectorAll(".amb-stack > .amb-basis > .amb-claim:has(> .amb-claim__level)")].map((c) => { const r = c.getBoundingClientRect(), q = (e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getClientRects()[0]; }, rest = document.createRange(); rest.selectNode(c.nextSibling); const w = q(c.querySelector(".amb-claim__level")), t = rest.getClientRects()[0];
      return { pc: +/--(\d+)$/.exec(c.className)[1], x: r.left + 7, y: (w.top + w.bottom) / 2, ink: getComputedStyle(c).color.match(/[\d.]+/g).slice(0, 3).map(Number), low: w.bottom - t.bottom }; }));
    need(`five levels, ${marks.length} drawn`, marks.length === 5);
    for (const m of marks) {
      let on = 0, all = 0;
      /* the ring's middle is found by the word's: the disc inside the ring is 10px across */
      for (let dx = -4; dx <= 4; dx += 0.5) for (let dy = -4; dy <= 4; dy += 0.5) if (Math.hypot(dx, dy) <= 4) { all++; const p = png.at(Math.round((m.x + dx) * 2), Math.round((m.y + dy) * 2)); if (m.ink.every((v, j) => Math.abs(v - p[j]) < 40)) on++; }
      need(`${m.pc}% confident fills ${Math.round((100 * on) / all)}% of its mark`, Math.abs((100 * on) / all - m.pc) <= 12);
      need(`the level's words stand ${m.low.toFixed(1)}px off their basis's line`, Math.abs(m.low) <= 2.5);
    }
    await to(".amb-prose .amb-link");
    const words = await page.evaluate(() => {
      const a = document.querySelector(".amb-prose .amb-link"), c = document.querySelector("a.amb-call"), p = a.closest("p"), box = (e) => { const r = e.getClientRects()[0]; return { l: r.left, t: r.top, w: r.width, h: r.height }; }, hit = (e, dx, dy) => { const r = e.getClientRects()[0], at = document.elementFromPoint(r.left + r.width / 2 + dx, r.top + r.height / 2 + dy); return !!at && e.contains(at); };
      const plain = p.cloneNode(true); plain.querySelectorAll("a").forEach((x) => { if (x.classList.contains("amb-call")) x.remove(); else x.className = ""; }); p.after(plain); const bare = plain.getBoundingClientRect().height; plain.remove();
      const before = document.createRange(); before.setStart(c.previousSibling, c.previousSibling.length - 1); before.setEnd(c.previousSibling, c.previousSibling.length);
      return { link: box(a), hits: [-20, 20].map((dy) => [-0.4, 0, 0.4].some((k) => hit(a, k * box(a).w, dy)))   /* a call on the line beside it keeps its own 44px of the strip they share */, call: box(c), callHits: [hit(c, 0, -20), hit(c, 0, 20), hit(c, -20, 0), hit(c, 20, 0)], tall: p.getBoundingClientRect().height, bare, gap: before.getBoundingClientRect().top - (box(c).t + 15), near: box(c).l + 19 - before.getBoundingClientRect().right, line: getComputedStyle(a).textDecorationLine, ink: getComputedStyle(a).color, accent: (() => { const d = document.createElement("i"); d.style.color = "var(--amb-accent)"; p.append(d); const v = getComputedStyle(d).color; d.remove(); return v; })() };
    });
    need(`the link is ${words.link.h.toFixed(1)}px tall, hit ${words.hits}`, words.link.h >= 43.5 && words.hits.every(Boolean));
    need(`the link is ${words.line} in ${words.ink}`, words.line === "underline" && words.ink === words.accent);
    need(`a call is ${words.call.w.toFixed(1)} by ${words.call.h.toFixed(1)}px, hit ${words.callHits}`, words.call.w >= 43.5 && words.call.h >= 43.5 && words.callHits.every(Boolean));
    need(`the paragraph is ${words.tall.toFixed(1)}px and ${words.bare.toFixed(1)}px without its link and call`, Math.abs(words.tall - words.bare) <= 0.5);
    need(`the call's figure stands ${words.near.toFixed(1)}px after the word it follows`, words.near >= -1 && words.near <= 4);
    need(`the call stands ${words.gap.toFixed(1)}px from the line of the word it follows`, Math.abs(words.gap) <= 8);
    /* a tall gap put between the text and its notes, so that going to one is a journey */
    await page.evaluate(() => { const d = document.createElement("div"); d.style.height = "2400px"; document.querySelector(".amb-notes").before(d); });
    const inView = (sel) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, sel), press = (sel) => (touch ? page.locator(sel).first().tap({ timeout: 4000 }) : page.locator(sel).first().click({ timeout: 4000 }));
    need("the note is out of view before its call is pressed", !(await inView("#note-1")));
    await press("#call-1"); await page.waitForTimeout(900);
    need("a call brings its note into view", await inView("#note-1"));
    need("the note called is marked", await page.evaluate(() => { const c = getComputedStyle(document.getElementById("note-1")); return c.outlineStyle === "solid" && parseFloat(c.outlineWidth) === 2; }));
    await press("#note-1 .amb-notes__back"); await page.waitForTimeout(900);
    need("the way back brings the call into view", await inView("#call-1"));
    const rest = await page.evaluate(() => { const q = document.querySelector(".amb-quote__words"), im = document.querySelector(".amb-figure__img"), r = im.getBoundingClientRect(), b = document.querySelector(".amb-notes__back").getBoundingClientRect(); return { marks: getComputedStyle(q, "::before").content + getComputedStyle(q, "::after").content, size: parseFloat(getComputedStyle(q).fontSize), w: r.width, h: r.height, room: im.parentElement.getBoundingClientRect().width, came: im.naturalWidth, back: [b.width, b.height], wide: document.querySelector(".amb-screen").scrollWidth > document.querySelector(".amb-screen").clientWidth }; });
    need(`the quotation's marks are ${rest.marks} at ${rest.size}px`, rest.marks === "open-quoteclose-quote" && rest.size >= 20);
    need(`the picture is ${rest.w.toFixed(1)} by ${rest.h.toFixed(1)}`, rest.came === 1600 && Math.abs((rest.w - 2) * 9 / 16 - (rest.h - 2)) <= 1.5 && rest.w <= rest.room + 0.5);
    need(`a note's way back is ${rest.back}`, rest.back.every((v) => v >= 43.5));
    need("the page runs sideways", !rest.wide);
    await context.close();
    const c2 = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: scheme }), p2 = await c2.newPage();
    await p2.route("**/sill.svg", () => {}); await p2.goto(URL, { waitUntil: "domcontentloaded" }); await p2.waitForTimeout(800);
    const h2 = await p2.evaluate(() => document.querySelector(".amb-figure__img").getBoundingClientRect().height);
    need(`a picture not yet come keeps ${h2.toFixed(1)}px of ${rest.h.toFixed(1)}`, Math.abs(h2 - rest.h) <= 1.5);
    await c2.close();
    seen.push(K);
  }
  console.log(`  ${bad.length ? "FAIL" : "ok  "}  0.7.86's reading parts: levels, links, notes, a quotation and a picture, ${seen.length} views${bad.length ? "\n        " + bad.slice(0, 16).join("\n        ") : ""}`);
  if (bad.length) failed++;
  audits.push({ what: "0.7.86's reading parts", seen, pass: !bad.length, bad });
}

/* ---- 0.7.87's deck parts ---- the finished deck at 390 by touch and 1180 by mouse. Notes: shut as the page opens, as wide as their slide and
   nearer to it than to the next, their head 44px; a tap opens one set; N opens every set and shuts them again, the slide on show moving no
   pixel; typed in a field it does nothing; in print none is drawn. Held columns: each stands at its share (1px) and a cell given four times the
   words moves no column. */
if (look("0.7.87's deck parts")) {
  const bad = [];
  for (const [width, touch] of [[390, true], [1180, false]]) {
    const { context, page } = await open(width, 900, 1, { hasTouch: touch, isMobile: touch }, URL + "deck.html"), need = (what, ok) => { if (!ok) bad.push(width + ": " + what); };
    const read = () => page.evaluate(() => [...document.querySelectorAll(".amb-said")].map((d) => { const r = d.getBoundingClientRect(), a = d.previousElementSibling.getBoundingClientRect(), b = d.nextElementSibling.getBoundingClientRect(), h = d.querySelector("summary").getBoundingClientRect(); return { open: d.open, w: r.width - a.width, over: r.top - a.bottom, under: b.top - r.bottom, head: h.height, said: d.querySelector("p").checkVisibility() }; }));
    const shut = await read();
    need(`${shut.length} sets of notes, shut: ${shut.map((d) => !d.open && !d.said)}`, shut.length === 2 && shut.every((d) => !d.open && !d.said));
    for (const d of shut) need(`notes ${d.w.toFixed(1)}px wider than their slide, ${d.over.toFixed(1)}px under it, ${d.under.toFixed(1)}px over the next, a head of ${d.head.toFixed(1)}px`, Math.abs(d.w) <= 0.5 && d.over >= 0 && d.over < d.under && d.head >= 43.5);
    const head = page.locator(".amb-said > summary").first();
    await head.scrollIntoViewIfNeeded(); if (touch) await head.tap(); else await head.click();
    await page.waitForTimeout(200);
    const one = await read(); need("a tap opens its own notes alone", one[0].open && one[0].said && !one[1].open);
    await page.evaluate(() => { document.querySelector(".amb-said").open = false; document.activeElement.blur(); const sc = document.querySelector(".amb-screen"); sc.style.overflowAnchor = "none";   /* as WebKit, which holds no place of its own when what stands above grows */
      document.querySelectorAll(".amb-slide")[5].scrollIntoView({ block: "center", behavior: "instant" }); });
    const at = () => page.evaluate(() => document.querySelectorAll(".amb-slide")[5].getBoundingClientRect().top), was = await at();
    await page.keyboard.press("n"); await page.waitForTimeout(150);
    need(`N opens every set, the slide on show moved ${(await at()) - was}px`, (await read()).every((d) => d.open) && Math.abs((await at()) - was) <= 1);
    await page.keyboard.press("n"); await page.waitForTimeout(150);
    need(`N shuts them, the slide on show moved ${(await at()) - was}px`, (await read()).every((d) => !d.open) && Math.abs((await at()) - was) <= 1);
    await page.evaluate(() => { const f = document.createElement("input"); f.id = "typed"; document.querySelector(".amb-deck").after(f); f.focus({ preventScroll: true }); });
    await page.keyboard.press("n");
    need("N typed in a field opens nothing", (await read()).every((d) => !d.open));
    if (width === 1180) {
      const cols = () => page.evaluate(() => { const t = document.querySelector(".amb-slide .amb-table--even"), r = t.getBoundingClientRect(); return [...t.tHead.rows[0].cells].map((c) => { const b = c.getBoundingClientRect(); return [(b.left - r.left) / r.width, b.width / r.width]; }); });
      const c = await cols();
      need(`the columns stand at ${c.map((x) => x[1].toFixed(3))}`, Math.abs(c[1][1] - 0.2) < 0.002 && Math.abs(c[2][1] - 0.5) < 0.002 && Math.abs(c[0][1] - 0.3) < 0.002);
      await page.evaluate(() => { for (const d of [0, 2]) { const x = document.querySelector(".amb-slide .amb-table--even").tBodies[0].rows[1].cells[d]; x.textContent = (x.textContent + " ").repeat(4); } });
      const c2 = await cols(); need("a longer cell moves a column", c.every((x, j) => Math.abs(x[0] - c2[j][0]) < 0.0005));
    }
    await page.evaluate(() => document.querySelectorAll(".amb-said").forEach((d) => { d.open = true; }));
    await page.emulateMedia({ media: "print" });
    need("notes are drawn in print", await page.evaluate(() => [...document.querySelectorAll(".amb-said")].every((d) => !d.checkVisibility())));
    await context.close();
  }
  console.log(`  ${bad.length ? "FAIL" : "ok  "}  0.7.87's deck parts: what is said under a slide, and columns that hold${bad.length ? "\n        " + bad.slice(0, 14).join("\n        ") : ""}`);
  if (bad.length) failed++;
  audits.push({ what: "0.7.87's deck parts", pass: !bad.length, bad });
}

/* ---- 0.7.88's choice of a mood ---- the specimen's part at 390 by touch and 1180 by mouse, light and dark, and under forced colours. Four tiles,
   two to a row on a phone and four on a wide page, each 44px or more and drawn in its own mood in the page's mode; the name read as pixels on
   its mesh; the one chosen told by an edge in the page's accent and by a tick, and by a tap or an arrow key it moves, and one stands chosen. */
if (look("0.7.88's choice of a mood")) {
  const bad = [];
  for (const [width, touch, scheme, forced] of [[390, true, "light", "none"], [390, true, "dark", "none"], [1180, false, "light", "none"], [1180, false, "dark", "none"], [390, true, "light", "active"]]) {
    const { context, page } = await open(width, 900, 1, { hasTouch: touch, isMobile: touch, colorScheme: scheme, forcedColors: forced }), at = `${width} ${scheme}${forced === "active" ? " forced" : ""}`, need = (what, ok) => { if (!ok) bad.push(at + ": " + what); };
    await page.locator(".amb-looks").first().scrollIntoViewIfNeeded();
    const read = () => page.evaluate(() => {
      const f = document.querySelector(".amb-looks"), root = getComputedStyle(f.closest(".amb-shell") || document.documentElement), px = (c) => { const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); x.canvas.width = x.canvas.height = 1; x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].join(); };
      return { accent: px(getComputedStyle(f).getPropertyValue("--amb-accent")), wide: f.scrollWidth - f.clientWidth, tiles: [...f.querySelectorAll(".amb-look")].map((l) => {
        const r = l.getBoundingClientRect(), c = l.querySelector(".amb-look__face"), s = getComputedStyle(c), i = l.querySelector("input"), n = document.createElement("i"); n.setAttribute("data-mood", i.value); f.closest("[data-mood]").append(n); const own = getComputedStyle(n), out = { v: i.value, on: i.checked, x: r.left, y: r.top, w: r.width, h: r.height, edge: px(getComputedStyle(l).borderTopColor), ring: getComputedStyle(l).outlineStyle + " " + getComputedStyle(l).outlineWidth, tick: getComputedStyle(c.querySelector("svg")).visibility, mesh: ["--amb-mesh-1", "--amb-mesh-2", "--amb-mesh-3", "--amb-base"].map((k) => px(s.getPropertyValue(k))).join(" "), own: ["--amb-mesh-1", "--amb-mesh-2", "--amb-mesh-3", "--amb-base"].map((k) => px(own.getPropertyValue(k))).join(" "), painted: s.backgroundImage !== "none" && px(s.backgroundColor) === px(s.getPropertyValue("--amb-base")), ink: px(s.color) === px(s.getPropertyValue("--amb-ink")), size: parseFloat(s.fontSize) }; n.remove(); return out; }) };
    });
    const a = await read(), rows = new Set(a.tiles.map((t) => Math.round(t.y))).size, on = (r) => r.tiles.filter((t) => t.on).map((t) => t.v).join();
    need(`tiles ${a.tiles.map((t) => t.v)}`, a.tiles.map((t) => t.v).join() === "lagoon,flare,dusk,slate");
    need(`${rows} rows`, rows === (width === 390 ? 2 : 1));
    need(`runs ${a.wide}px past its width`, a.wide <= 0);
    for (const t of a.tiles) {
      need(`${t.v} is ${t.w.toFixed(0)} by ${t.h.toFixed(0)}, its name ${t.size}px`, t.w >= 44 && t.h >= 44 && t.size >= 12);
      if (forced === "none") need(`${t.v} is not drawn in its own mood`, t.mesh === t.own && t.painted && t.ink);
    }
    if (forced === "none") need("two tiles draw one mesh", new Set(a.tiles.map((t) => t.mesh)).size === 4);
    const told = (r, how) => { for (const t of r.tiles) { need(`${how}: ${t.v}'s tick is ${t.tick}`, (t.tick === "visible") === t.on); if (forced === "none") need(`${how}: ${t.v}'s edge ${t.on ? "is not" : "is"} the page's accent`, (t.edge === r.accent) === t.on); else need(`${how}: ${t.v}'s ring ${t.ring}`, t.ring.startsWith("solid") === t.on); } };
    need(`chosen at first: ${on(a)}`, on(a) === "lagoon"); told(a, "at first");
    const dusk = page.locator(".amb-looks").first().locator(".amb-look").nth(2);
    if (touch) await dusk.tap(); else await dusk.click();
    await page.waitForTimeout(350); const b = await read(); need(`chosen by a tap: ${on(b)}`, on(b) === "dusk"); told(b, "after a tap");
    if (!touch) { await page.keyboard.press("ArrowRight"); await page.waitForTimeout(350); const c = await read(); need(`chosen by an arrow: ${on(c)}`, on(c) === "slate"); need(`the focus on it is ${c.tiles[3].ring}`, c.tiles[3].ring === "solid 2px"); }
    if (forced === "none") { const f = page.locator(".amb-looks").first(); await f.screenshot({ path: resolve(SHOTS, `${width}-choice-of-a-mood-${scheme}.jpg`), type: "jpeg", quality: 90 }); }
    await context.close();
  }
  console.log(`  ${bad.length ? "FAIL" : "ok  "}  0.7.88's choice of a mood: four tiles, each in its own, one chosen${bad.length ? "\n        " + bad.slice(0, 14).join("\n        ") : ""}`);
  if (bad.length) failed++;
  audits.push({ what: "0.7.88's choice of a mood", pass: !bad.length, bad });
}

/* reduced motion: both tiers must read 0ms and a pill's transition must run 0s */
if (look("reduced motion")) {
const still = await open(390, 844, 1, { reducedMotion: "reduce" });
await still.audit("reduced motion");
const m = audits[audits.length - 1].motion;
const stillOk = m.reduced && parseFloat(m.dur) === 0 && parseFloat(m.durFast) === 0 && m.pillTransition.split(",").every((t) => parseFloat(t) === 0);
console.log(`  ${stillOk ? "ok  " : "FAIL"}  reduced motion: --amb-dur ${m.dur}, --amb-dur-fast ${m.durFast}, a pill's transition ${m.pillTransition}`);
if (!stillOk) failed++;
await still.context.close();
}
await browser.close();

writeFileSync(ARG("--part"), JSON.stringify({ failed, audits, notes: [...new Set(notes)] }));
process.exit(failed ? 1 : 0);
