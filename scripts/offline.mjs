// Writes the list of files and the build name into sw.js. Run it after changing anything the game loads.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("..", import.meta.url));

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
  const { want, fresh, count } = await offline();
  if (!fresh) await writeFile(join(ROOT, "sw.js"), want);
  console.log(`sw.js ${fresh ? "was already right" : "updated"}: ${count} files`);
}
