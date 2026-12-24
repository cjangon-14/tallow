/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// Checks that every script parses and every local file the site asks for exists.
import { readdir, readFile, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { offline, news } from "./offline.mjs";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const files = (await readdir(ROOT, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)).filter((f) => !/[\\/](node_modules|\.git|\.wrangler)[\\/]/.test(f));
let bad = 0;
const fail = (m) => { bad++; console.error(m); };
for (const f of files) {
  const name = relative(ROOT, f), css = f.endsWith(".css"), html = f.endsWith(".html"), js = /\.m?js$/.test(f);
  if (js) try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); } catch (e) { fail(`${name}: ${e.stderr}`); }
  if (!js && !css && !html) continue;
  const text = await readFile(f, "utf8");
  const pattern = js ? /(?:^(?:import|export)[^"`;=]* from |^import |\bimport\()"([^"]+)"/gm : css ? /url\(["']?([^"')]+)/g : /(?:src|href)="([^"]+)"/g;
  const refs = [...text.matchAll(pattern)].map((m) => m[1]);
  for (const r of refs) {
    if (/^(node:|data:|#|https?:)/.test(r)) { if (r.startsWith("http")) fail(`${name}: external file ${r}`); continue; }
    if (r.startsWith("/")) { fail(`${name}: ${r} breaks when hosted in a subfolder`); continue; }
    await access(join(dirname(f), r)).catch(() => fail(`${name}: missing ${r}`));
  }
}
const NOTICE = "Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE.";
for (const f of files) { const name = relative(ROOT, f).replaceAll("\\", "/"); if (/^((js|scripts|server|tests|css)\/.*|sw|index|icon)\.(m?js|css|html|svg|sql|jsonc)$/.test(name) && !(await readFile(f, "utf8")).slice(0, 400).includes(NOTICE)) fail(`${name}: no copyright notice at the top`); }
const { version } = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
if (!(await readFile(join(ROOT, "js/version.js"), "utf8")).includes(`"${version}"`)) fail(`js/version.js does not match package.json (${version})`);
if (!(await readFile(join(ROOT, "CHANGELOG.md"), "utf8")).includes(`## ${version} `)) fail(`CHANGELOG.md has no section for ${version}`);
if (!(await news()).fresh) fail("js/news.js does not match CHANGELOG.md: run npm run offline");
if (!(await offline()).fresh) fail("sw.js is out of date: run npm run offline");
console.log(bad ? `${bad} problem(s)` : `${files.length} files, no problems`);
process.exit(bad ? 1 : 0);
