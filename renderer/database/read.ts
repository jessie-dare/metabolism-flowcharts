import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseDocument } from "yaml";
import {
  kinds,
  roles,
  type Compound,
  type Database,
  type Reaction,
  type Term,
} from "./index.ts";

type Fields = Record<string, unknown>;
function fields(value: unknown, keys: string[]): Fields {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("需要键值对象");
  for (const key of Object.keys(value))
    if (!keys.includes(key)) throw Error("未知字段 " + key);
  return value as Fields;
}
function text(value: unknown, key: string) {
  if (typeof value !== "string" || !value.trim() || /[\r\n]/.test(value))
    throw Error(key + " 必须是非空单行文本");
  return value.trim();
}
function optional(m: Fields, k: string) {
  return m[k] === undefined ? undefined : text(m[k], k);
}
function list(m: Fields, key: string) {
  const value = m[key] === undefined ? [] : m[key];
  if (!Array.isArray(value)) throw Error(key + " 必须是列表");
  const values = value.map((v) => text(v, key));
  if (new Set(values).size !== values.length) throw Error(key + " 含重复值");
  return values;
}
function enumKey<T extends object>(
  value: unknown,
  options: T,
  key: string,
): keyof T {
  if (typeof value !== "string" || !Object.hasOwn(options, value))
    throw Error("无效的 " + key + "，允许 " + Object.keys(options).join("、"));
  return value as keyof T;
}
function parseCompound(
  path: string,
  value: unknown,
  assets: Set<string>,
): Compound {
  const m = fields(value, [
    "id",
    "name",
    "english",
    "aliases",
    "category",
    "role",
    "carbon",
    "carbonGroup",
    "formula",
    "structure",
    "openStructure",
  ]);
  const id = text(m.id, "id");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id === "constructor")
    throw Error("无效的化合物 ID " + id);
  const carbon = m.carbon;
  if (
    carbon !== undefined &&
    (typeof carbon !== "number" || !Number.isSafeInteger(carbon) || carbon < 0)
  )
    throw Error("carbon 应为非负整数");
  const structure = optional(m, "structure"),
    openStructure = optional(m, "openStructure");
  const carbonGroup = optional(m, "carbonGroup");
  if (carbonGroup && !carbon) throw Error("carbonGroup 需要非零的 carbon");
  if (openStructure && !structure)
    throw Error("开链结构需要同时提供 structure");
  for (const src of [structure, openStructure]) {
    if (src && (!/^[\w-]+\.svg$/.test(src) || !assets.has(src)))
      throw Error("无效或不存在的结构图 " + src);
  }
  return {
    path,
    id,
    name: text(m.name, "name"),
    category: text(m.category, "category"),
    role: enumKey(m.role === undefined ? "metabolite" : m.role, roles, "role"),
    english: optional(m, "english"),
    aliases: list(m, "aliases"),
    carbon,
    carbonGroup,
    formula: optional(m, "formula"),
    structure,
    openStructure,
  };
}
function parseReaction(
  path: string,
  value: unknown,
  compounds: Map<string, Compound>,
): Reaction {
  const m = fields(value, [
    "id",
    "name",
    "kind",
    "enzyme",
    "pathways",
    "location",
    "reversible",
    "inputs",
    "outputs",
    "intermediates",
    "related",
  ]);
  const id = text(m.id, "id");
  if (!/^R[0-9]+$/.test(id)) throw Error("无效的反应 ID " + id);
  const kind = enumKey(m.kind === undefined ? "step" : m.kind, kinds, "kind");
  const overview = kind === "overview";
  if (
    overview &&
    ["inputs", "outputs", "reversible", "intermediates"].some((k) =>
      Object.hasOwn(m, k),
    )
  )
    throw Error("概述仅能通过 related 关联物质，不参与计量");
  if (!overview && typeof m.reversible !== "boolean")
    throw Error("reversible 必须为 true 或 false");
  function lookup(compound: string) {
    const c = compounds.get(compound);
    if (!c) throw Error("未知化合物 " + compound);
    return c;
  }
  const seen = new Set<string>();
  function terms(key: string): Term[] {
    if (overview) return [];
    const items = m[key];
    if (!Array.isArray(items) || !items.length)
      throw Error(key + " 应为非空列表");
    const side = new Set<string>();
    return items.map((raw) => {
      const t = fields(raw, ["compound", "amount", "form"]);
      const compound = text(t.compound, key + ".compound");
      const c = lookup(compound);
      if (side.has(compound))
        throw Error(key + " 重复物质 " + compound + "，请合并系数");
      side.add(compound);
      seen.add(compound);
      const amount = t.amount;
      if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount <= 0
      )
        throw Error(compound + " 的 amount 必须是正整数");
      if (t.form !== undefined && (t.form !== "open" || !c.openStructure))
        throw Error("无效的开链结构 " + compound);
      return t.form ? { compound, amount, form: "open" } : { compound, amount };
    });
  }
  const inputs = terms("inputs"),
    outputs = terms("outputs");
  const intermediates = list(m, "intermediates"),
    related = list(m, "related");
  for (const ref of [...intermediates, ...related]) {
    lookup(ref);
    if (seen.has(ref)) throw Error("重复关联 " + ref);
    seen.add(ref);
  }
  return {
    path,
    id,
    name: text(m.name, "name"),
    kind,
    enzyme: optional(m, "enzyme"),
    pathways: list(m, "pathways"),
    location: list(m, "location"),
    reversible: m.reversible === true,
    inputs,
    outputs,
    intermediates,
    related,
  };
}

export type DocumentSource = { header: string; body: string };
export function loadDatabase(root: string) {
  const data: Database = { compounds: [], reactions: [] };
  const sources = new Map<string, DocumentSource>();
  const ids = new Map<string, string>();
  const compounds = new Map<string, Compound>();
  const names = new Map<string, string>();
  const folders = readdirSync(root);
  if (!folders.includes("database")) return { data, sources };
  const dir = join(root, "database");
  if (!lstatSync(dir).isDirectory()) throw Error("需要真实目录 database");
  const assets = new Set<string>();
  if (
    folders.includes("assets") &&
    lstatSync(join(root, "assets")).isDirectory() &&
    readdirSync(join(root, "assets")).includes("structures")
  ) {
    const folder = join(root, "assets", "structures");
    if (!lstatSync(folder).isDirectory())
      throw Error("需要真实目录 assets/structures");
    for (const file of readdirSync(folder, { withFileTypes: true }))
      if (file.isFile()) assets.add(file.name);
  }
  for (const sub of ["compounds", "reactions"]) {
    const folder = join(dir, sub);
    if (!lstatSync(folder).isDirectory())
      throw Error("需要真实目录 database/" + sub);
    for (const file of readdirSync(folder, { withFileTypes: true })) {
      if (!file.name.endsWith(".md")) continue;
      const path = "database/" + sub + "/" + file.name;
      try {
        if (!file.isFile() || /[\\#?]/.test(file.name))
          throw Error("需要普通 Markdown 文件");
        const raw = readFileSync(join(root, path), "utf8")
          .replace(/^\uFEFF/, "")
          .replace(/\r\n/g, "\n");
        const parts = raw.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
        if (!parts) throw Error("缺少 YAML 文档头");
        const yaml = parseDocument(parts[1], { uniqueKeys: true });
        const issue = yaml.errors[0] ?? yaml.warnings[0];
        if (issue) throw issue;
        const m = yaml.toJS({ maxAliasCount: 0 });
        const obj =
          sub === "compounds"
            ? parseCompound(path, m, assets)
            : parseReaction(path, m, compounds);
        if (ids.has(obj.id))
          throw Error("重复 ID " + obj.id + "，已在 " + ids.get(obj.id));
        ids.set(obj.id, path);
        if ("role" in obj) {
          for (const name of [obj.name, ...obj.aliases]) {
            const key = name.toLowerCase();
            if (names.has(key))
              throw Error(
                "重复名称或别名 " + name + "，已在 " + names.get(key),
              );
            names.set(key, path);
          }
          compounds.set(obj.id, obj);
          data.compounds.push(obj);
        } else data.reactions.push(obj);
        sources.set(path, {
          header: parts[0].trimEnd(),
          body: raw.slice(parts[0].length),
        });
      } catch (e) {
        throw Error(path + " · " + (e as Error).message);
      }
    }
  }
  data.reactions.sort((a, b) =>
    a.id.localeCompare(b.id, "en", { numeric: true }),
  );
  // Within a category start with the substrates encountered first in the
  // reactions. Filenames may change without reordering the whole guide.
  const order = new Map<string, number>();
  for (const r of data.reactions) {
    for (const id of [...r.inputs, ...r.outputs]
      .map((t) => t.compound)
      .concat(r.intermediates, r.related)) {
      if (!order.has(id)) order.set(id, order.size);
    }
  }
  const roleOrder = Object.keys(roles);
  data.compounds.sort(
    (a, b) =>
      roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role) ||
      (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity) ||
      a.name.localeCompare(b.name, "zh-CN"),
  );
  const groups = Array.from(new Set(data.compounds.map((c) => c.category)));
  data.compounds.sort(
    (a, b) => groups.indexOf(a.category) - groups.indexOf(b.category),
  );
  return { data, sources };
}
