// One edge per line. Resolve labels in a first pass so forward references work.
export function nodeName(label: string) {
  return label
    .replace(/<br\s*\/?>/gi, "、")
    .replace(/ (?:3C \+ Σn|\d+m?|n)C(?=$|、| 等| 或)/g, "")
    .replace(/ PEP$/, "")
    .replace(/ 等$/, "等")
    .trim();
}
export function parse(
  source: string,
  showIds = false,
  available: ReadonlySet<string> = new Set(),
) {
  const links = new Map<string, string>(),
    hints = new Map<string, string>();
  const edges = new Map<string, [string, string]>();
  const nodes = new Map<string, string>();
  const lines = source.split(/\r?\n/);
  const pattern =
    /^(\s*([\w-]+)(?:\[.*?\])?\s+)(?:([\w-]+)@)?(<-->|-->|-\.->)(?:\|([^|]*)\|)?\s+([\w-]+)/;
  for (const line of lines) {
    const link = line.match(
      /^\s*%%\s*@link\s+([\w-]+)\s+(?:\.\/)?((?:nodes|edges|reactions|metabolites)\/[^/\\]+\.md)\s*$/,
    );
    const tip = line.match(/^\s*%%\s*@tooltip\s+([\w-]+)\s+"(.+)"\s*$/);
    if (link) {
      if (links.has(link[1])) throw Error("重复链接 " + link[1]);
      links.set(link[1], link[2]);
    } else if (/^\s*%%\s*@link\b/.test(line)) throw Error("无效链接 " + line);
    if (tip) hints.set(tip[1], tip[2]);
    if (/^\s*(%%|subgraph\b)/.test(line)) continue;
    for (const m of line.matchAll(/([\w-]+)\["([^"]+)"\]/g))
      nodes.set(m[1], nodeName(m[2]));
    const m = line.match(pattern);
    if (m) for (const id of [m[2], m[6]]) if (!nodes.has(id)) nodes.set(id, id);
  }
  for (const [id, name] of nodes) {
    const file = "nodes/" + name + ".md";
    if (!links.has(id) && available.has(file)) links.set(id, file);
  }
  const code = lines
    .map((line, i) =>
      line.replace(
        pattern,
        (raw, prefix, from, explicit, arrow, label = "", to) => {
          const id = explicit || "autoEdge" + i;
          if (edges.has(id) || nodes.has(id)) throw Error("重复 ID " + id);
          edges.set(id, [from, to]);
          const r = label.match(/^(R\d+)\b\s*/);
          const file =
            "edges/" + nodes.get(from) + "--" + nodes.get(to) + ".md";
          if (!links.has(id)) {
            if (available.has(file)) links.set(id, file);
            else if (r && available.has("reactions/" + r[1] + ".md"))
              links.set(id, "reactions/" + r[1] + ".md");
          }
          if (!links.has(id)) return raw;
          const title = r && !showIds ? label.slice(r[0].length) : label;
          return (
            prefix +
            id +
            "@" +
            arrow +
            (title ? "|" + title + "|" : "") +
            " " +
            to
          );
        },
      ),
    )
    .join("\n");
  return { code, links, hints, edges, nodes };
}
