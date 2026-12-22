import { readdirSync, readFileSync, lstatSync, readlinkSync } from "node:fs";
import { posix, join } from "node:path";

// Read only direct children of the content directories. Resolve against the
// inventory first, including Git checkouts with core.symlinks=false.
export function catalog(root: string) {
  const files: Record<string, string> = {};
  const aliases: Record<string, string> = {};
  const dirs = readdirSync(root);
  for (const dir of ["edges", "nodes", "reactions", "metabolites"]) {
    if (!dirs.includes(dir)) continue;
    const folder = join(root, dir);
    if (!lstatSync(folder).isDirectory()) throw Error("需要真实目录 " + dir);
    for (const name of readdirSync(folder).filter((n) => n.endsWith(".md"))) {
      const key = dir + "/" + name;
      const path = join(root, key);
      const stat = lstatSync(path);
      if (!stat.isSymbolicLink() && !stat.isFile())
        throw Error("无效文档 " + key);
      const value = stat.isSymbolicLink()
        ? readlinkSync(path)
        : readFileSync(path, "utf8");
      if (
        stat.isSymbolicLink() ||
        /^(?:\.\.\/edges\/)?[^/\n]+\.md$/.test(value.trim())
      ) {
        const dest = value.trim();
        if (!/^(?:\.\.\/edges\/)?[^/\\\n]+\.md$/.test(dest))
          throw Error("非法链接 " + key);
        aliases[key] = posix.join(dir, dest);
      } else files[key] = value;
    }
  }
  for (const key of Object.keys(aliases)) {
    const seen = new Set([key]);
    let dest = aliases[key];
    while (aliases[dest]) {
      if (seen.has(dest)) throw Error("循环链接 " + key);
      seen.add(dest);
      dest = aliases[dest];
    }
    if (!files[dest]) throw Error("失效链接 " + key);
    aliases[key] = dest;
  }
  return { files, aliases };
}
