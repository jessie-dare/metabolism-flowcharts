import { readdirSync, readFileSync, lstatSync, readlinkSync } from "node:fs";
import { posix, join } from "node:path";
import { indexDatabase } from "./database/index.ts";
import { loadDatabase } from "./database/read.ts";
import { indexes, lectureIndex, renderEntry } from "./database/markdown.ts";
import { diagramNames, parse } from "./parser.ts";

// Resolve old links only against the known inventory, never follow them on disk.
// Git with core.symlinks=false materializes the target as one line of text.
function legacy(
  root: string,
  files: Record<string, string>,
  aliases: Record<string, string>,
) {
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
      const dest = value.trim();
      if (stat.isSymbolicLink() || /^[^\n]+\.md$/.test(dest)) {
        if (
          !/^(?:\.\.\/(?:edges|database\/(?:compounds|reactions))\/)?[^/\\\n]+\.md$/.test(
            dest,
          )
        )
          throw Error("非法链接 " + key);
        aliases[key] = posix.join(dir, dest);
      } else files[key] = value;
    }
  }
}

function mapReferences(
  root: string,
  paths: Set<string>,
  aliases: Record<string, string>,
) {
  const refs = new Map<string, string[]>();
  const folder = join(root, "diagrams");
  if (!readdirSync(root).includes("diagrams")) return refs;
  if (!lstatSync(folder).isDirectory()) throw Error("需要真实目录 diagrams");
  const maps = readdirSync(folder, { withFileTypes: true }).filter(
    (f) => f.isFile() && f.name.endsWith(".mmd"),
  );
  maps.forEach(({ name }, i) => {
    const graph = parse(
      readFileSync(join(folder, name), "utf8"),
      true,
      paths,
      aliases,
    );
    for (const [id, [a, b]] of graph.edges) {
      const target = graph.links.get(id);
      if (!target) continue;
      const path = aliases[target] ?? target;
      const lines = refs.get(path) ?? [];
      const title = diagramNames[i] ?? name;
      lines.push(
        "- [" +
          title +
          "](../../README.md#map-" +
          (i + 1) +
          ") · " +
          graph.nodes.get(a) +
          " " +
          graph.arrows.get(id) +
          " " +
          graph.nodes.get(b),
      );
      refs.set(path, lines);
    }
  });
  return refs;
}

export function catalog(root: string, previews?: Map<string, string>) {
  const { data, sources } = loadDatabase(root);
  const db = indexDatabase(data);
  const files: Record<string, string> = {},
    aliases: Record<string, string> = {};
  legacy(root, files, aliases);
  function alias(key: string, path: string) {
    if (!files[key] && !aliases[key]) aliases[key] = path;
  }
  // New entries also work without any legacy files.
  for (const c of data.compounds) {
    for (const name of [c.name, ...c.aliases])
      alias("nodes/" + name + ".md", c.path);
  }
  for (const r of data.reactions) alias("reactions/" + r.id + ".md", r.path);
  if (sources.size) {
    const notes = Object.keys(files).filter(
      (p) => p.startsWith("nodes/") && !p.endsWith("/README.md"),
    );
    for (const [path, body] of Object.entries(indexes(db, notes))) {
      files[path] = body;
      previews?.set(path, body);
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
    if (!files[dest] && !sources.has(dest))
      throw Error("失效链接 " + key + " → " + dest);
    aliases[key] = dest;
  }
  for (const r of data.reactions) {
    if (aliases["reactions/" + r.id + ".md"] !== r.path)
      throw Error("反应编号与原链接不一致 " + r.id);
  }
  const available = new Set([
    ...Object.keys(files),
    ...Object.keys(aliases),
    ...sources.keys(),
  ]);
  const refs = mapReferences(root, available, aliases);
  const citations = lectureIndex(db, sources);
  for (const item of db.byPath.values()) {
    const page = renderEntry(
      item,
      sources.get(item.path)!,
      db,
      refs.get(item.path) ?? [],
      citations,
    );
    files[item.path] = page.markdown;
    previews?.set(item.path, page.source);
  }
  return { files, aliases, data };
}
