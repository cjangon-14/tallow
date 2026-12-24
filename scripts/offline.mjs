/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// Writes the changelog into js/news.js for the What's New screen, then the list of files and the build name into sw.js. Run it after changing anything the game loads.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** What js/news.js should hold: every version in the changelog, newest first. */
export async function news() {
  const list = [];
  for (const line of (await readFile(join(ROOT, "CHANGELOG.md"), "utf8")).split(/\r?\n/)) {
    const head = /^## (\S+) \((.+)\)$/.exec(line);
    if (head) list.push({ v: head[1], date: head[2], lead: "", lines: [] });
    else if (list.length && line.startsWith("- ")) list.at(-1).lines.push(line.slice(2));
    else if (list.length && line.trim()) list.at(-1).lead = line.trim();
  }
  const want = `/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */\n/** Every version and what it brought. Written from CHANGELOG.md by \`npm run offline\`, so change it there. */\nexport const news = [\n${list.map((n) => `  ${JSON.stringify(n)},\n`).join("")}];\n`;
  const have = await readFile(join(ROOT, "js/news.js"), "utf8").catch(() => "");
  return { want, fresh: have.replaceAll("\r\n", "\n") === want };
}

export async function offline() {
  const inside = async (dir, keep) => (await readdir(join(ROOT, dir), { recursive: true, withFileTypes: true })).filter((f) => f.isFile() && keep.test(f.name)).map((f) => relative(ROOT, join(f.parentPath, f.name)).replaceAll("\\", "/"));
  const files = ["index.html", "icon.svg", "manifest.webmanifest", ...await inside("css", /\.css$/), ...await inside("fonts", /\.ttf$/), ...await inside("icons", /\.png$/), ...await inside("js", /\.js$/)].sort();
  const hash = createHash("sha256");
  for (const f of files) {
    const raw = await readFile(join(ROOT, f));
    // Windows and the web may end lines differently. That is not a change.
    hash.update(f).update(/\.(ttf|png)$/.test(f) ? raw : raw.toString("utf8").replaceAll("\r\n", "\n"));
  }
  const { version } = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8")), sw = await readFile(join(ROOT, "sw.js"), "utf8");
  const want = sw.replace(/^const BUILD = .*;/m, () => `const BUILD = "${version}-${hash.digest("hex").slice(0, 8)}";`).replace(/^const FILES = .*;/m, () => `const FILES = ${JSON.stringify(files)};`);
  return { want, fresh: want === sw, count: files.length };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const told = await news();
  if (!told.fresh) await writeFile(join(ROOT, "js/news.js"), told.want);
  const { want, fresh, count } = await offline();
  if (!fresh) await writeFile(join(ROOT, "sw.js"), want);
  console.log(`sw.js ${fresh ? "was already right" : "updated"}: ${count} files`);
}
