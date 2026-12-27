#!/usr/bin/env node
/* face.mjs: the face the shoot is measured in, on a machine that has not got it.
 *
 *   FONTCONFIG_FILE=$(node scripts/face.mjs <an empty folder>) node scripts/shoot.mjs ...
 *
 * The looks were measured in Segoe UI, and eight of them hold how wide words fall. A Linux machine draws another face, and those eight are red
 * there for that alone (proved 27 Dec 2026: the same eight pass in this one). Selawik is Microsoft's open face (SIL OFL 1.1) made to Segoe UI's own
 * widths. It is taken from npm by its hash into the folder named, unpacked to TrueType (Chrome reads no woff2 from the system) and answers to
 * the names --amb-font asks for first. The last line printed is the fontconfig file that says so. Linux only, nothing is installed,
 * and no face is kept in this repo or reaches a page. */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const OUT = process.argv[2] && resolve(process.argv[2]);
if (!OUT) { console.error("  FAIL  name a folder: node scripts/face.mjs <an empty folder>"); process.exit(1); }
const FROM = {
  selawik: ["https://registry.npmjs.org/@fontsource/selawik/-/selawik-6.0.0.tgz", "sha512-ir4exih/PYBw7tM2DfYHTciJiDj1ckHmG99y86iBzXH+gCKKCV0CqFjm5dCoElYr+A6uQQveM+S44mqlggg73A=="],
  wawoff2: ["https://registry.npmjs.org/wawoff2/-/wawoff2-2.0.1.tgz", "sha512-r0CEmvpH63r4T15ebFqeOjGqU4+EgTx4I510NtK35EMciSdcTxCw3Byy3JnBonz7iyIFZ0AbVo0bbFpEVuhCYA=="],
};
for (const [name, [url, hash]] of Object.entries(FROM)) {
  const r = await fetch(url), bytes = Buffer.from(await r.arrayBuffer()), got = "sha512-" + createHash("sha512").update(bytes).digest("base64");
  if (!r.ok || got !== hash) { console.error(`  FAIL  ${url} answered ${r.status} with ${got}, not the bytes this file names`); process.exit(1); }
  const dir = resolve(OUT, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, "from.tgz"), bytes);
  execFileSync("tar", ["xzf", "from.tgz", "--strip-components=1"], { cwd: dir });
}
const { decompress } = createRequire(import.meta.url)(resolve(OUT, "wawoff2", "index.js")), from = resolve(OUT, "selawik", "files"), faces = resolve(OUT, "faces");
mkdirSync(faces, { recursive: true });
for (const f of readdirSync(from).filter((x) => /^selawik-latin-\d+-normal\.woff2$/.test(x))) writeFileSync(resolve(faces, f.replace("woff2", "ttf")), await decompress(readFileSync(resolve(from, f))));
/* Selawik names its light and semibold as families of their own: all four become one family, under each name the stack asks for */
const scan = ["Selawik", "Selawik Semibold", "Selawik Light"].map((n) => `<match target="scan"><test name="family"><string>${n}</string></test><edit name="family" mode="assign">${["-apple-system", "BlinkMacSystemFont", "Segoe UI"].map((x) => `<string>${x}</string>`).join("")}</edit></match>`).join("\n");
const conf = resolve(OUT, "fonts.conf");
writeFileSync(conf, `<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">\n<fontconfig>\n<dir>${faces}</dir>\n<cachedir>${resolve(OUT, "cache")}</cachedir>\n${scan}\n<include ignore_missing="yes">/etc/fonts/fonts.conf</include>\n</fontconfig>\n`);
console.log(conf);
