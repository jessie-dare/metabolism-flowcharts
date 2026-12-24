// No filesystem, DOM or YAML dependency. Both the offline reader and the
// Markdown exporter use the same directed interpretation of a reaction.
export const roles = {
  metabolite: "主干化合物",
  energy: "能量",
  cofactor: "辅酶",
  other: "其他",
};
export const kinds = {
  step: "单步反应",
  net: "净反应",
  overview: "多步与过程说明",
};

export type Compound = {
  path: string;
  id: string;
  name: string;
  english?: string;
  aliases: string[];
  category: string;
  role: keyof typeof roles;
  carbon?: number;
  carbonGroup?: string;
  formula?: string;
  structure?: string;
  openStructure?: string;
};

export type Term = { compound: string; amount: number; form?: "open" };
export type Reaction = {
  path: string;
  id: string;
  name: string;
  enzyme?: string;
  kind: keyof typeof kinds;
  pathways: string[];
  location: string[];
  reversible: boolean;
  inputs: Term[];
  outputs: Term[];
  intermediates: string[];
  related: string[];
};
export type Database = { compounds: Compound[]; reactions: Reaction[] };
export type Direction = {
  reaction: Reaction;
  id: string;
  key: string;
  reverse: boolean;
  title: string;
  inputs: Record<string, number>;
  outputs: Record<string, number>;
  formula: string;
  canPlan: boolean;
};

export function compoundKeywords(c: Compound) {
  return [c.name, c.id, c.english, ...c.aliases, c.formula]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function amounts(terms: Term[]): Record<string, number> {
  return Object.fromEntries(terms.map((t) => [t.compound, t.amount]));
}

export function indexDatabase(data: Database) {
  const compounds = new Map(data.compounds.map((c) => [c.id, c]));
  const byPath = new Map(
    [...data.compounds, ...data.reactions].map((item) => [item.path, item]),
  );
  const get = (id: string) => {
    const c = compounds.get(id);
    if (!c) throw Error("未知化合物 " + id);
    return c;
  };
  const label = (id: string) => get(id).name;
  const isMain = (id: string) => get(id).role === "metabolite";
  function formulaSide(side: Term[]) {
    return side
      .map(
        ({ amount, compound }) =>
          (amount === 1 ? "" : amount + " ") + label(compound),
      )
      .join(" + ");
  }
  function direction(reaction: Reaction, reverse: boolean): Direction {
    const { id, enzyme, name } = reaction;
    const left = reverse ? reaction.outputs : reaction.inputs;
    const right = reverse ? reaction.inputs : reaction.outputs;
    return {
      reaction,
      id,
      key: id + (reverse ? "-" : ""),
      reverse,
      title: enzyme ?? name,
      inputs: amounts(left),
      outputs: amounts(right),
      formula: formulaSide(left) + " → " + formulaSide(right),
      canPlan: right.some((t) => isMain(t.compound)),
    };
  }
  const directions = new Map<string, Direction>();
  const relations = new Map(
    data.compounds.map((c) => [
      c.id,
      {
        sources: [] as Direction[],
        uses: [] as Direction[],
        references: [] as Reaction[],
      },
    ]),
  );
  for (const r of data.reactions) {
    for (const id of [...r.intermediates, ...r.related])
      relations.get(id)!.references.push(r);
    if (r.kind === "overview") continue;
    for (const reverse of r.reversible ? [false, true] : [false]) {
      const route = direction(r, reverse);
      directions.set(route.key, route);
      for (const id of Object.keys(route.inputs))
        relations.get(id)!.uses.push(route);
      for (const id of Object.keys(route.outputs))
        relations.get(id)!.sources.push(route);
    }
  }
  const targets = data.compounds.filter(
    (c) => isMain(c.id) && relations.get(c.id)!.sources.length > 0,
  );
  const canPlan = (r: Reaction) =>
    !!(directions.get(r.id)?.canPlan || directions.get(r.id + "-")?.canPlan);
  function keywords(item: Compound | Reaction) {
    if ("role" in item) return compoundKeywords(item);
    const ids = [...item.inputs, ...item.outputs].map((t) => t.compound);
    return [
      item.id,
      item.name,
      item.enzyme,
      ...item.pathways,
      ...item.location,
      ...[...ids, ...item.intermediates, ...item.related].map((id) =>
        compoundKeywords(get(id)),
      ),
    ]
      .join(" ")
      .toLowerCase();
  }
  return {
    ...data,
    byPath,
    get,
    label,
    isMain,
    targets,
    relations,
    directions,
    canPlan,
    keywords,
  };
}
export type Index = ReturnType<typeof indexDatabase>;
