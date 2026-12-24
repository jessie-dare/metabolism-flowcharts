import { posix } from "node:path";
import {
  kinds,
  type Compound,
  type Index,
  type Reaction,
  type Term,
} from "./index.ts";
import type { DocumentSource } from "./read.ts";

function link(title: string, from: string, target: string) {
  const path = posix.relative(posix.dirname(from), target);
  return (
    "[" +
    title +
    "](" +
    path.replaceAll(" ", "%20").replaceAll("(", "%28").replaceAll(")", "%29") +
    ")"
  );
}
function figure(name: string, file: string) {
  return "![" + name + "](../../assets/structures/" + file + ")";
}

function compoundParts(
  c: Compound,
  db: Index,
  citations: Map<string, string[]>,
) {
  const facts = [
    c.english,
    c.category,
    c.carbon
      ? c.carbon + "C" + (c.carbonGroup ? "（" + c.carbonGroup + "）" : "")
      : "",
    c.formula,
  ].filter(Boolean);
  const intro = [facts.join(" · ")];
  if (c.aliases.length) intro.push("别名　" + c.aliases.join("、"));
  const figures = [c.structure, c.openStructure].filter(
    (x): x is string => !!x,
  );
  if (figures.length)
    intro.push(
      "## 结构示意",
      figures
        .map((file, i) =>
          figure(c.name + (i ? "开链式" : "") + "结构示意图", file),
        )
        .join("\n"),
    );
  const { sources, uses, references } = db.relations.get(c.id)!;
  const reactions = new Set([...sources, ...uses].map((d) => d.reaction));
  const refs: string[] = [];
  const ref = (r: Reaction) => link(r.id + " · " + r.name, c.path, r.path);
  if (reactions.size) {
    refs.push(
      "## 合成方式与用途",
      Array.from(reactions, (r) => {
        const generates = sources.some((s) => s.reaction === r);
        const consumes = uses.some((s) => s.reaction === r);
        const role =
          generates && consumes ? "生成与消耗" : generates ? "生成" : "消耗";
        return "- " + role + " · " + ref(r) + (r.reversible ? "（可逆）" : "");
      }).join("\n"),
    );
  }
  if (references.length)
    refs.push("## 相关说明", references.map((r) => "- " + ref(r)).join("\n"));
  const pages = new Set(
    [...reactions, ...references].flatMap((r) => citations.get(r.id) ?? []),
  );
  if (pages.size)
    refs.push(
      "## 相关反应的课件索引",
      [...pages]
        .sort((a, b) => a.localeCompare(b, "zh-CN", { numeric: true }))
        .join("\n"),
    );
  return { intro, refs };
}

function equation(r: Reaction, db: Index) {
  // Use drawings for carbon skeletons, keeping supporting terms inline.
  const main = [...r.inputs, ...r.outputs].some((t) => db.isMain(t.compound));
  function term({ compound, amount, form }: Term) {
    const c = db.get(compound);
    const source = form === "open" ? c.openStructure : c.structure;
    const caption =
      source && (!main || db.isMain(compound))
        ? figure(c.name, source)
        : c.name;
    return (amount === 1 ? "" : amount + " ") + caption;
  }
  const arrow = r.reversible ? " ⇌ " : " → ";
  const left = r.inputs.map(term).join(" + ");
  const right = r.outputs.map(term).join(" + ");
  const via = r.intermediates.map((compound) => term({ compound, amount: 1 }));
  if (r.kind === "net" && via.length)
    return (
      "> " + left + arrow + right + "\n>\n> **合成中间体** " + via.join(arrow)
    );
  return "> " + [left, ...via, right].join(arrow);
}

function reactionParts(r: Reaction, db: Index, maps: string[]) {
  const intro = [
    "[全部反应](../../edges/README.md) · [代谢总图](../../README.md)",
    "## 反应与碳流",
  ];
  if (r.kind !== "overview") intro.push(equation(r, db));
  const refs: string[] = [];
  const groups: [string, string[]][] = [
    ["反应物", r.inputs.map((t) => t.compound)],
    ["产物", r.outputs.map((t) => t.compound)],
    ["中间体", r.intermediates],
    ["相关物质", r.related],
  ];
  const facts = [kinds[r.kind], r.enzyme, ...r.location, ...r.pathways].filter(
    Boolean,
  );
  refs.push("## 反应信息", facts.join(" · "));
  for (const [label, ids] of groups) {
    if (ids.length)
      refs.push(
        label +
          "　" +
          ids
            .map((id) => link(db.label(id), r.path, db.get(id).path))
            .join(" · "),
      );
  }
  if (maps.length) refs.push("## 对应连线", maps.join("\n"));
  return { intro, refs };
}

// Markdown previews keep GitHub/Obsidian useful. Ignore their previous contents
// on every build, even when an author has not run the optional sync command.
const begin = "<!-- atlas:generated -->";
const end = "<!-- /atlas:generated -->";
function authored(path: string, source: DocumentSource) {
  const parts: string[] = [];
  let inBlock = false;
  for (const line of source.body.split("\n")) {
    if (line.trim() === begin) {
      if (inBlock) throw Error(path + " 自动生成区块嵌套");
      inBlock = true;
    } else if (line.trim() === end) {
      if (!inBlock) throw Error(path + " 多余的自动生成区块结束标记");
      inBlock = false;
    } else if (!inBlock) parts.push(line);
  }
  if (inBlock) throw Error(path + " 自动生成区块未闭合");
  return parts
    .join("\n")
    .trim()
    .replace(/^# [^\n]+(?:\n|$)/, "")
    .trim();
}

export function lectureIndex(db: Index, sources: Map<string, DocumentSource>) {
  return new Map(
    db.reactions.map((r) => {
      const body = authored(r.path, sources.get(r.path)!);
      const section = body.split(/^## 课件依据\s*$/m)[1]?.split(/^## /m)[0];
      return [r.id, section?.match(/^- 《.+$/gm) ?? []];
    }),
  );
}

export function renderEntry(
  item: Compound | Reaction,
  source: DocumentSource,
  db: Index,
  maps: string[],
  citations: Map<string, string[]>,
) {
  const isCompound = "role" in item;
  const title = "# " + (isCompound ? item.name : item.id + " · " + item.name);
  const { intro, refs } = isCompound
    ? compoundParts(item, db, citations)
    : reactionParts(item, db, maps);
  const body = authored(item.path, source);
  const block = (lines: string[]) =>
    lines.length ? [begin, ...lines, end].join("\n\n") : "";
  const preview =
    [title, block(intro), body, block(refs)].filter(Boolean).join("\n\n") +
    "\n";
  const markdown = preview
    .replaceAll(begin + "\n\n", "")
    .replaceAll("\n\n" + end, "");
  return { markdown, source: source.header + "\n" + preview };
}

export function indexes(db: Index, notes: string[]) {
  const nodesPath = "nodes/README.md",
    edgesPath = "edges/README.md";
  const nodes = [
    "# 节点索引",
    "[返回代谢图](../README.md) · [按反应查阅](../edges/README.md)",
  ];
  const edges = [
    "# 反应索引",
    "[返回代谢图](../README.md) · [按物质查阅](../nodes/README.md)",
    "单步反应和净反应按计量式列出物质。多步与过程说明仅供阅读。",
  ];
  for (const category of new Set(db.compounds.map((c) => c.category))) {
    const group = db.compounds.filter((c) => c.category === category);
    nodes.push(
      "## " + category,
      group.map((c) => "- " + link(c.name, nodesPath, c.path)).join("\n"),
    );
  }
  if (notes.length)
    nodes.push(
      "## 流程图分组与过程",
      notes
        .map((p) => "- " + link(posix.basename(p, ".md"), nodesPath, p))
        .join("\n"),
    );
  edges.push(
    ...Object.entries(kinds).flatMap(([kind, name]) => {
      const lines = db.reactions
        .filter((r) => r.kind === kind)
        .map((r) => "- " + link(r.id + " · " + r.name, edgesPath, r.path));
      return lines.length ? ["## " + name, lines.join("\n")] : [];
    }),
  );
  return {
    [nodesPath]: nodes.join("\n\n") + "\n",
    [edgesPath]: edges.join("\n\n") + "\n",
  };
}
