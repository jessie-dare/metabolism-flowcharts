// Run explicitly to refresh the repository previews. The app always reads
// the metadata and regenerates the same content in memory.
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { catalog } from "../renderer/catalog.ts";

const previews = new Map<string, string>();
catalog(".", previews);
const changed = new Map<string, string>();
for (const [file, text] of previews) {
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (stat && !stat.isFile()) throw Error("拒绝覆盖非普通文件 " + file);
  if (stat && readFileSync(file, "utf8") === text) continue;
  changed.set(file, text);
}
for (const [file, text] of changed) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}
console.log("更新 " + changed.size + " 份 Markdown 预览");
