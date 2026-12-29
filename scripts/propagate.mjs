#!/usr/bin/env node
/* propagate.mjs: a change here reaches every app that has moved onto Ambient, at once.
 *
 * No app can load the design system at run time, so each carries a copy (docs/CONTRACT.md).
 * This runs each app's own pull and build against THIS checkout and prints what moved. It
 * commits nothing: each repo commits, versions and ships by its own CLAUDE.md.
 *
 *   npm run propagate -- --qr-command <worktree> --money-vault <worktree> --salt-command <worktree> --stay-ledger <worktree>/projects/stay-ledger [--only <name>] [--preview]
 *
 * Each app must be a worktree on a branch of its own, clean. A path left out defaults to the
 * sibling checkout, which is refused if it sits on main or master. An app that is a folder of a
 * repository (Stay Ledger) is given as that folder, and only that folder has to be clean. Each app has
 * its own sync tool (CONSUMERS below): tools/designsync.mjs in Money QR, the vault and Stay Ledger, tools/ambientsync.mjs in Salt
 * Command, whose designsync.mjs sets the pulled files into the Desk's page. An app whose tool does not
 * name ambient-ds is skipped. Only main is pulled: --preview pulls this branch as it stands, never to
 * ship. */
import { execFileSync, execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DS = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const preview = args.includes("--preview");
const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8" }).trim();
const die = (m) => { console.log("  FAIL  " + m); process.exit(1); };
/* the main checkout's parent where the apps' checkouts stand beside it, from a worktree too */
const code = dirname(dirname(resolve(DS, git(DS, "rev-parse", "--git-common-dir"))));

const head = git(DS, "rev-parse", "HEAD");
if (!preview) {
  let tip;
  try { git(DS, "fetch", "-q", "origin", "main"); tip = git(DS, "rev-parse", "origin/main"); }
  catch { die("ambient-ds has no origin/main to stand level with: push main first, or --preview"); }
  if (head !== tip) die(`ambient-ds HEAD ${head.slice(0, 7)} is not origin/main ${tip.slice(0, 7)}: land the change first, or --preview`);
  if (git(DS, "status", "--porcelain")) die("ambient-ds has uncommitted changes; commit and land them first, or --preview");
  /* each app's pull reads the branch's name as well as its commit (consumer/designsync.mjs): said here, before any app is entered */
  const on = git(DS, "rev-parse", "--abbrev-ref", "HEAD");
  if (on !== "main") die(`ambient-ds is on ${on === "HEAD" ? "no branch" : on}: the apps pull only from a branch named main. Run this from a worktree on main (git worktree add <folder> main), or --preview`);
}
/* never hand an app tokens the palette does not build */
execFileSync("node", ["scripts/build-tokens.mjs", "--check"], { cwd: DS, stdio: "inherit" });

const run = (cwd, cmd, ...a) => {
  console.log(`  run   ${cmd} ${a.join(" ")}`);
  const opts = { cwd, stdio: "inherit", env: { ...process.env, AMBIENT_DS: DS } };
  /* npm is a .cmd on Windows, which only a shell can start; the line is fixed text, so nothing in it needs escaping */
  if (cmd === "npm") execSync([cmd, ...a].join(" "), opts); else execFileSync(cmd, a, opts);
};
/* each app, the tool that pulls Ambient into it, and what builds it after a pull, in order. In Salt
   Command the pull is a tool of its own; then stmt-style carries the system to Salt Admin and the
   Counter, ordersync copies what the order book imports, and designsync sets it into the Desk's page.
   at: where an app stands that is a folder of a repository, from the folder that holds the checkouts */
const CONSUMERS = [
  { name: "qr-command", tool: "tools/designsync.mjs", build: [["npm", "run", "build"]] },
  { name: "money-vault", tool: "tools/designsync.mjs", build: [["npm", "run", "build"]] },
  { name: "salt-command", tool: "tools/ambientsync.mjs", build: [["node", "tools/stmt-style.mjs", "--sync"], ["node", "tools/ordersync.mjs", "--sync"], ["node", "tools/designsync.mjs", "--sync"], ["npm", "run", "build"]] },
  { name: "stay-ledger", tool: "tools/designsync.mjs", build: [["npm", "run", "build"]], at: "claude-code/projects/stay-ledger" },
];
/* an app's icon files are no part of a pull: its own tool draws them from here, by hand (CLAUDE.md, rule 15). The tool, then the app's icons in icons/ */
const ICONS = { "qr-command": ["tools/icons.mjs", "qr"], "money-vault": ["tools/icons.mjs", "vault"], "salt-command": ["tools/app-icons.mjs", "desk", "admin", "counter"], "stay-ledger": ["tools/icons.mjs", "stay"] };
const done = [];
for (const { name, tool: path, build, at = name } of CONSUMERS.filter((c) => !opt("--only") || c.name === opt("--only"))) {
  const dir = resolve(opt("--" + name) || resolve(code, ...at.split("/")));
  const tool = resolve(dir, ...path.split("/"));
  console.log(`\n${name}  ${dir}`);
  /* a path given by hand that holds no tool is a mistyped path, not an app that has yet to move */
  if (opt("--" + name) && !existsSync(tool)) die(`${dir} has no ${path}: check the path given as --${name}`);
  if (!existsSync(dir)) { console.log(`  skip  it is not there: give its folder as --${name} <path>`); continue; }
  if (!existsSync(tool) || !readFileSync(tool, "utf8").includes("ambient-ds")) { console.log(`  skip  not on Ambient: its ${path} does not name ambient-ds`); continue; }
  const branch = git(dir, "rev-parse", "--abbrev-ref", "HEAD");
  if (["master", "main", "HEAD"].includes(branch)) die(`${name} is on ${branch}: work in a worktree on a branch of its own (--${name} <path>)`);
  if (git(dir, "status", "--porcelain", "--", ".")) die(`${name} has uncommitted changes; they may be someone's, so commit or move them first`);
  /* read before the pull writes a new lock; a commit this checkout has not got is said as a change */
  const [draws, ...apps] = ICONS[name];
  let icon = "unread";
  try { icon = git(DS, "diff", "--name-only", JSON.parse(readFileSync(resolve(dir, "tools", "ambient.lock.json"), "utf8")).commit, "HEAD", "--", ...apps.flatMap((a) => [`icons/${a}.svg`, `icons/${a}-tab.svg`])); } catch { /* no lock yet, or a shallow checkout */ }
  run(dir, "node", path, "--pull", ...(preview ? ["--preview"] : []));
  /* a preview is for looking at: the app's build refuses one, as it must, so it is not run */
  if (preview) console.log("  note  pulled as a preview: not built, and the app's own build will refuse it until a real pull");
  else for (const [cmd, ...a] of build) run(dir, cmd, ...a);
  const moved = git(dir, "status", "--short", "--", ".");
  console.log(moved ? moved.split("\n").map((l) => "  moved " + l).join("\n") : "  ok    already level with the design system");
  if (icon) console.log(`  note  its icon has changed since its last pull: run node ${draws} in it too`);
  done.push(name);
}
console.log(`\n  ok    ambient-ds ${head.slice(0, 7)}${preview ? " (preview, not to ship)" : ""} is in: ${done.join(", ") || "no app yet"}. In each: read the diff, run its suite, commit, ship by its CLAUDE.md.`);
