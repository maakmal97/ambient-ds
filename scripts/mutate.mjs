#!/usr/bin/env node
/* mutate.mjs: a refusal or a look is trusted only once it has been seen to fail (CLAUDE.md section 2). Takes a list of single breaks, makes
 * each alone on a copy of this repo (never here), runs the one proof meant to catch it and expects that proof to fail.
 *
 *   node scripts/mutate.mjs <list.json> [--jobs 3]
 *
 * The list: [{ "name": "the start is not read", "file": "scripts/build-page.mjs", "find": "exact text, once", "put": "what goes there",
 *   "run": "prove" with "only": "start 84", or "run": "shoot" with "only": "0.7.84's repairs", or "run": "build", or "run": "check",
 *   "says": "words the failure must hold" (optional) }]
 * A shoot is served from the copy on a port nobody holds, and read once that server says it is up. A break in src/palette.mjs or a generator is rebuilt first. Exit 1 if any break
 * passes its proof: the proof does not read what it says it does, or the line it broke does nothing and can go. */
import { execFile, spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { availableParallelism, tmpdir } from "node:os";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), at = process.argv.indexOf("--jobs");
const LIST = JSON.parse(readFileSync(resolve(process.argv[2]), "utf8")), JOBS = at > 0 ? +process.argv[at + 1] : Math.max(1, availableParallelism() - 1);
/* the list is read whole before any copy is made: a mistyped word found part way would end the run and leave its copies behind */
const text = (v) => typeof v === "string" && v !== "";
const wrong = !Array.isArray(LIST) ? ["the list is not a list: write [ { ... }, { ... } ]"] : LIST.flatMap((m, i) => {
  const w = [], say = `break ${i + 1}${m && text(m.name) ? ` (${m.name})` : ""}`;
  if (!m || typeof m !== "object") return [`${say} is not written as { "name": ..., "file": ..., "find": ..., "put": ..., "run": ... }`];
  for (const k of ["name", "file", "find"]) if (!text(m[k])) w.push(`${say} has no "${k}"`);
  if (text(m.file) && !existsSync(resolve(ROOT, m.file))) w.push(`${say} names ${m.file}, which is not in this repo`);
  if (typeof m.put !== "string") w.push(`${say} has no "put": write "" to take the text out`);
  if (!["build", "prove", "check", "shoot"].includes(m.run)) w.push(`${say} runs ${JSON.stringify(m.run) || "nothing"}: "run" is build, prove, check or shoot`);
  else if ((m.run === "prove" || m.run === "shoot") && !text(m.only)) w.push(`${say} runs ${m.run} with no "only": name the cases or the looks meant to catch it`);
  return w;
});
if (wrong.length) { for (const w of wrong) console.log("  FAIL  " + w); process.exit(2); }
const WORK = mkdtempSync(resolve(tmpdir(), "amb-mutate-"));
const run = (cwd, ...args) => new Promise((done) => execFile(process.execPath, args, { cwd, encoding: "utf8", maxBuffer: 1 << 26 }, (e, out, err) => done({ ok: !e, out: out + err })));
/* the servers and the copies go whatever ends the run: its end, a fault in one break, or a stop from outside */
const servers = new Set();
process.on("exit", () => { for (const s of servers) s.kill(); rmSync(WORK, { recursive: true, force: true }); });
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => process.exit(1));
const free = () => new Promise((ok) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => ok(port)); }); });
let green = 0;
const lines = [], one = async (m, i) => {
  const dir = resolve(WORK, String(i)), file = resolve(dir, m.file);
  cpSync(ROOT, dir, { recursive: true, filter: (f) => ![".git", "node_modules", "shots"].includes(basename(f)) });
  const src = readFileSync(file, "utf8"), n = src.split(m.find).length - 1;
  if (n !== 1) { green++; lines[i] = `  FAIL  ${m.name}: its text stands ${n} times in ${m.file}, not once`; console.log(lines[i]); return; }
  writeFileSync(file, src.replace(m.find, () => m.put));
  let r;
  if (m.run === "build" || /^src\/(palette|scale|icons)|^scripts\/(build-tokens|build-specimen|colour)/.test(m.file)) {
    r = await run(dir, "scripts/build-tokens.mjs"); if (r.ok) { const s = await run(dir, "scripts/build-specimen.mjs"); r = { ok: s.ok, out: r.out + s.out }; }
  }
  if (m.run === "prove" && (!r || r.ok)) r = await run(dir, "scripts/prove-rules.mjs", "--only", m.only);
  if (m.run === "check" && (!r || r.ok)) r = await run(dir, "scripts/check.mjs");
  if (m.run === "shoot" && (!r || r.ok)) {
    const port = await free(), server = spawn(process.execPath, ["scripts/serve.mjs", String(port)], { cwd: dir, stdio: ["ignore", "pipe", "ignore"] });
    servers.add(server);
    /* a fixed port could be another run's, whose copy the looks would read and call this break caught */
    const up = await new Promise((ok) => { server.stdout.once("data", () => ok(true)); server.once("exit", () => ok(false)); });
    if (!up) { green++; lines[i] = `  FAIL  ${m.name}: its server did not start, so nothing was read`; console.log(lines[i]); return; }
    r = await run(dir, "scripts/shoot.mjs", String(port), "--only", m.only, "--jobs", "1", "--out", resolve(dir, "out"));
    server.kill(); servers.delete(server);
  }
  const red = !r.ok && (!m.says || r.out.includes(m.says)), why = r.out.split("\n").filter((l) => /FAIL|Error|^ {8}\S/.test(l)).map((l) => l.trim()).join(" / ").slice(0, 260);
  if (!red) green++;
  lines[i] = `  ${red ? "red  " : "GREEN"} ${m.name}${red ? ": " + why : r.ok ? " passes its proof" : " fails, but not by the words it should: " + why}`;
  console.log(lines[i]);
  if (existsSync(dir)) rmSync(dir, { recursive: true });
};
const queue = LIST.map((m, i) => [m, i]);
await Promise.all(Array.from({ length: JOBS }, async () => { while (queue.length) await one(...queue.shift()); }));
console.log(green ? `  FAIL  ${green} of ${LIST.length} breaks were not caught` : `  ok    ${LIST.length} breaks, each caught alone`);
process.exit(green ? 1 : 0);
