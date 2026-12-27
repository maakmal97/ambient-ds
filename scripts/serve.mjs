#!/usr/bin/env node
/* serve.mjs: the specimen, served under the same Content-Security-Policy Money QR's Worker sets.
 *
 *   node scripts/serve.mjs [port]      http://localhost:4173/specimen/
 *
 * An inline script, an inline style, a style attribute or anything from another origin is
 * refused by the browser here exactly as it would be in the app, and the specimen's own audit
 * counts every refusal. No dependency. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.argv[2] || process.env.PORT || 4173);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png" };
export const CSP = ["default-src 'none'", "script-src 'self'", "style-src 'self'", "img-src 'self'", "font-src 'self'", "connect-src 'self'",
  "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"].join("; ");

createServer(async (req, res) => {
  /* an address that is no address (a percent escape cut short) is answered, never thrown: thrown here, it ends the server and every look after it */
  let path;
  try { path = decodeURIComponent(new URL(req.url, "http://x").pathname); }
  catch { res.writeHead(400, { "content-type": "text/plain; charset=utf-8", "content-security-policy": CSP }); return res.end("bad request"); }
  if (path === "/") { res.writeHead(302, { location: "/specimen/" }); return res.end(); }
  if (path.endsWith("/")) path += "index.html";
  const file = resolve(ROOT, "." + path);
  if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "content-security-policy": CSP,
      "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "cache-control": "no-store" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8", "content-security-policy": CSP });
    res.end("not found");
  }
}).listen(PORT, "127.0.0.1", () => console.log(`  ok    http://localhost:${PORT}/specimen/ under the CSP: ${CSP}`));
