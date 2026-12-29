#!/usr/bin/env node
/* engines.mjs: the finished pages in the two engines the shoot cannot launch everywhere, Firefox and WebKit, driven by WebDriver with no
 * dependency (0.7.84). It reads what holds or not in any engine: the page's own audit (every tap 44px, every text 12px, nothing sideways,
 * nothing refused), that the script ran, that a colour resolved in its mode, and the parts listed in PARTS below. It takes no picture.
 *
 *   node scripts/engines.mjs [port]     the server must be running (npm run serve)
 *   ... --need firefox,webkit           an engine named here that is not on the machine is a failure (ci.yml), never a note
 *
 *   Firefox:  FIREFOX=<firefox> GECKODRIVER=<geckodriver>, or both on the path. Read at 1180 and 500px wide (its narrowest window), light
 *             and dark, and in forced colours.
 *   WebKit:   WebKitGTK's WebKitWebDriver and MiniBrowser (Ubuntu: webkit2gtk-driver), under a display (xvfb-run -a node ...). Light only:
 *             WebDriver sets no scheme there. It is the same engine as Safari's, not Safari: say so in a record.
 * An engine that is not on the machine is named and skipped; none at all is a failure. */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";
const NEED = (process.argv.includes("--need") ? process.argv[process.argv.indexOf("--need") + 1] || "" : "").split(",");
const PORT = /^\d+$/.test(process.argv[2] || "") ? process.argv[2] : 4173, URL = `http://localhost:${PORT}/specimen/`;
const PAGES = ["index", "report", "plan", "dashboard", "deck", "paper", "work", "stay", "system", "wash", "day"];
const which = (x) => { try { return execFileSync("which", [x], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
const cached = () => { const d = resolve(homedir(), ".cache/selenium/geckodriver/linux64"); return existsSync(d) ? resolve(d, readdirSync(d).sort().pop(), "geckodriver") : ""; };
const FIREFOX = process.env.FIREFOX || which("firefox"), GECKO = process.env.GECKODRIVER || which("geckodriver") || cached();
const WKD = which("WebKitWebDriver"), MINI = ["/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser", "/usr/lib/aarch64-linux-gnu/webkit2gtk-4.1/MiniBrowser", which("MiniBrowser")].find((f) => f && existsSync(f));
/* page-side: a part this version or a later one draws, true where it holds, or the words of what is wrong */
const PARTS = {
  index: () => {
    const q = (s) => document.querySelector(s), out = [], cs = (e, p) => getComputedStyle(e, p);
    const st = q(".amb-steps[start]");
    if (st && cs(st).counterReset !== "amb-step " + (st.getAttribute("start") - 1)) out.push("steps that carry on count from " + cs(st).counterReset);
    const wide = q(".amb-wide");
    const link = q(".amb-prose .amb-link"), call = q("a.amb-call"), h = (e) => Math.min(e.getClientRects()[0].height, 99);
    if (link && (h(link) < 43.5 || h(call) < 43.5)) out.push("a link is " + h(link) + "px tall and a note's call " + h(call));
    const pic = q(".amb-figure__img"), r = pic && pic.getBoundingClientRect();
    if (pic && Math.abs((r.width - 2) * 9 / 16 - (r.height - 2)) > 1.5) out.push("a picture of 16:9 is " + r.width + " by " + r.height);
    for (const f of document.querySelectorAll(".amb-chart__plot--stacked .amb-chart__marks, .amb-chart__plot--signed .amb-chart__marks")) {
      const box = f.getBoundingClientRect(), one = box.height / f.viewBox.baseVal.height;
      for (const b of f.querySelectorAll("rect")) { const d = b.getBoundingClientRect().height - b.height.baseVal.value * one; if (Math.abs(d) > 2.5) { out.push("a bar is " + d.toFixed(1) + "px off its figure"); break; } }
    }
    const even = q(".amb-slide .amb-table--even"), c = even && [...even.tHead.rows[0].cells].map((x) => x.getBoundingClientRect().width / even.getBoundingClientRect().width);
    if (even && document.documentElement.clientWidth > 1100 && Math.abs(c[2] - 0.5) > 0.01) out.push("a column held at 50% is " + c[2]);
    /* 0.7.89: a link's words are its own, from their top to their foot, whatever link stands on the next line */
    document.getElementById("top").style.scrollBehavior = "auto";
    const own = [...document.querySelectorAll(".amb-link > span, .amb-msg__url > span")], stolen = own.filter((s) => { s.scrollIntoView({ block: "center" }); return [...s.getClientRects()].some((r) => [r.top + 2, (r.top + r.bottom) / 2, r.bottom - 2].some((y) => { const e = document.elementFromPoint(r.left + Math.min(6, r.width / 2), y); return !e || e.closest("a") !== s.parentElement; })); });
    if (own.length < 6 || stolen.length) out.push(`of ${own.length} links' words another part takes a tap on ${stolen.length}: ` + stolen.map((s) => s.textContent.slice(0, 24)).join(", "));
    if (wide && !(wide.scrollWidth > wide.clientWidth || wide.clientWidth > 700)) out.push("a wide table neither fits nor scrolls");
    return out;
  },
  deck: () => [...document.querySelectorAll(".amb-slide")].flatMap((s, i) => (document.documentElement.clientWidth > 1100 && Math.abs(s.clientHeight - s.clientWidth * 9 / 16) > 2 ? ["slide " + (i + 1) + " is " + s.clientWidth + " by " + s.clientHeight] : [])),
};
async function session(base, caps) {
  const call = async (method, path, body) => { const r = await fetch(base + path, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), j = await r.json(); if (j.value && j.value.error) throw new Error(j.value.error + ": " + String(j.value.message).slice(0, 200)); return j.value; };
  for (let i = 0; ; i++) { try { await call("GET", "/status"); break; } catch (e) { if (i > 40) throw e; await new Promise((ok) => setTimeout(ok, 150)); } }
  const s = await call("POST", "/session", { capabilities: { alwaysMatch: caps } }), at = "/session/" + s.sessionId;
  return { version: s.capabilities.browserVersion, go: (url) => call("POST", at + "/url", { url }), size: (width, height) => call("POST", at + "/window/rect", { width, height }), run: (f) => call("POST", at + "/execute/sync", { script: `return (${f})();`, args: [] }), end: () => call("DELETE", at) };
}
const AUDIT = () => {
  const a = window.AmbientAudit(), cs = getComputedStyle(document.querySelector(".amb-shell"));
  return { w: innerWidth, bad: [...a.small, ...a.thin, ...a.tiny, ...a.sideways, ...a.refused].slice(0, 5), pass: a.pass, controls: a.controls, script: !!window.Ambient, dark: matchMedia("(prefers-color-scheme: dark)").matches, base: cs.getPropertyValue("--amb-base").trim(), ground: cs.backgroundColor };
};
let failed = 0, ran = 0;
async function engine(name, bin, args, port, caps, widths, dark) {
  const drv = spawn(bin, args, { stdio: "ignore" }), bad = [];
  let n = 0, s;
  try {
    s = await session("http://127.0.0.1:" + port, caps);
    for (const [w, h] of widths) {
      await s.size(w, h);
      for (const p of PAGES) {
        await s.go(URL + p + ".html"); await new Promise((ok) => setTimeout(ok, 350));
        const r = await s.run(AUDIT), more = PARTS[p] ? await s.run(PARTS[p]) : [], K = `${p} at ${r.w}px`;
        n++;
        if (!r.pass || r.bad.length) bad.push(K + ": " + (r.bad.join("; ") || "its audit fails"));
        if (!r.script) bad.push(K + ": the script did not run");
        if (r.dark !== dark) bad.push(K + `: it reads ${r.dark ? "dark" : "light"}`);
        if (!r.base || r.ground === "rgba(0, 0, 0, 0)") bad.push(K + ": the shell has no ground");
        more.forEach((x) => bad.push(K + ": " + x));
      }
    }
    await s.end();
  } catch (e) { bad.push(String(e).slice(0, 300)); }
  drv.kill();
  ran++; if (bad.length) failed++;
  console.log(`  ${bad.length ? "FAIL" : "ok  "}  ${name} ${s ? s.version : ""}: ${n} pages read${bad.length ? "\n        " + [...new Set(bad)].slice(0, 14).join("\n        ") : ""}`);
}
try { await fetch(URL); } catch { console.log(`  FAIL  nothing is served on port ${PORT}: run "node scripts/serve.mjs ${PORT}" first`); process.exit(1); }
const jobs = [], absent = (who, words) => { const bad = NEED.includes(who); console.log(`  ${bad ? "FAIL" : "note"}  ${words}`); if (bad) failed++; };
if (FIREFOX && GECKO) {
  const ff = (prefs) => ({ browserName: "firefox", "moz:firefoxOptions": { binary: FIREFOX, args: ["-headless"], prefs } }), W = [[1180, 900], [500, 900]];
  jobs.push(engine("Firefox, light,", GECKO, ["--port", "4761", "--websocket-port", "4771"], 4761, ff({ "layout.css.prefers-color-scheme.content-override": 1 }), W, false));
  jobs.push(engine("Firefox, dark,", GECKO, ["--port", "4762", "--websocket-port", "4772"], 4762, ff({ "layout.css.prefers-color-scheme.content-override": 0 }), W, true));
  jobs.push(engine("Firefox, forced colours,", GECKO, ["--port", "4763", "--websocket-port", "4773"], 4763, ff({ "layout.css.prefers-color-scheme.content-override": 1, "browser.display.document_color_use": 2 }), [[1180, 900]], false));
} else absent("firefox", "Firefox is not on this machine (FIREFOX and GECKODRIVER name it): not read");
if (WKD && MINI && (process.env.DISPLAY || process.env.WAYLAND_DISPLAY)) jobs.push(engine("WebKitGTK, light,", WKD, ["--port=4764"], 4764, { "webkitgtk:browserOptions": { binary: MINI, args: ["--automation"] } }, [[1180, 900], [450, 900]], false));
else absent("webkit", "WebKitGTK is not on this machine, or there is no display (xvfb-run -a): not read");
await Promise.all(jobs);
if (!ran) { console.log("  FAIL  no engine ran"); process.exit(1); }
process.exit(failed ? 1 : 0);
