import type { Index } from "../database/index.ts";

// Rational arithmetic throughout. Only format() rounds for the display.
export class Qty {
  n: bigint;
  d: bigint;
  constructor(n: bigint, d = 1n) {
    if (d <= 0n) throw Error("分母必须大于零");
    let a = n < 0n ? -n : n,
      b = d;
    while (b) [a, b] = [b, a % b];
    this.n = n / a;
    this.d = d / a;
  }
  add(v: Qty) {
    return new Qty(this.n * v.d + v.n * this.d, this.d * v.d);
  }
  sub(v: Qty) {
    return this.add(new Qty(-v.n, v.d));
  }
  times(v: Qty | number) {
    return typeof v === "number"
      ? new Qty(this.n * BigInt(v), this.d)
      : new Qty(this.n * v.n, this.d * v.d);
  }
  div(v: Qty) {
    return new Qty(this.n * v.d, this.d * v.n);
  }
  toString() {
    return this.d === 1n ? String(this.n) : this.n + "/" + this.d;
  }
  format(decimal: boolean) {
    if (!decimal || this.d === 1n) return String(this);
    const a = (this.n < 0n ? -this.n : this.n) * 1000000n;
    const digits = String((a + this.d / 2n) / this.d).padStart(7, "0");
    return (
      (a % this.d ? "≈" : "") +
      (this.n < 0n ? "−" : "") +
      (digits.slice(0, -6) + "." + digits.slice(-6)).replace(/\.?0+$/, "")
    );
  }
}
export const zero = new Qty(0n);
export function qty(input: string) {
  const s = input.trim();
  if (!/^(?:\d+\/\d+|\d*\.\d+|\d+)$/.test(s))
    throw Error("请输入正数，例如 0.5 或 1/3");
  const [n, d] = s.split("/");
  const v = new Qty(
    BigInt(n.replace(".", "")),
    d ? BigInt(d) : 10n ** BigInt(n.split(".")[1]?.length ?? 0),
  );
  if (!v.n) throw Error("数量必须大于零");
  return v;
}

// Each supply belongs to one demand (parent reaction + compound).
// A link references an existing instance and never creates a second reaction.
export type Supply = {
  id: number;
  parent: number;
  compound: string;
  amount: string;
  key?: string;
  from?: number;
};
export type Tree = {
  compound: string;
  amount: string;
  sources: Supply[];
  rounds: number;
};
export function descendants(t: Tree, id: number) {
  const ids = new Set([id]);
  for (const s of t.sources) if (ids.has(s.parent)) ids.add(s.id);
  return ids;
}
export function remove(t: Tree, id: number) {
  const ids = descendants(t, id);
  t.sources = t.sources.filter((s) => !ids.has(s.id) && !ids.has(s.from ?? -1));
}
export function resize(t: Tree, id: number, value: string) {
  const row = id ? t.sources.find((s) => s.id === id)! : t;
  const ratio = qty(value).div(qty(row.amount));
  const ids = descendants(t, id);
  if (!id) t.amount = String(qty(value));
  for (const s of t.sources)
    if (ids.has(s.id)) s.amount = String(qty(s.amount).times(ratio));
}
export function calculate(t: Tree, db: Index) {
  const demands = [{ parent: 0, compound: t.compound, need: qty(t.amount) }];
  const steps = t.sources
    .filter((s) => s.key)
    .map((s) => {
      const r = db.directions.get(s.key!);
      if (!r || !r.outputs[s.compound] || !db.isMain(s.compound))
        throw Error("该反应无法供应所选目标");
      const factor = qty(s.amount).div(qty(String(r.outputs[s.compound])));
      for (const [compound, c] of Object.entries(r.inputs))
        if (db.isMain(compound))
          demands.push({ parent: s.id, compound, need: factor.times(c) });
      return { s, r, factor };
    });
  const links = t.sources
    .filter((s) => s.from)
    .map((s) => {
      const origin = steps.find((p) => p.s.id === s.from);
      if (!origin?.r.outputs[s.compound]) throw Error("找不到对应产物");
      return { ...s, cycle: false };
    });
  // Non-tree links may also close a loop through a sibling branch.
  const edges = new Map<number, number[]>();
  function connect(a: number, b: number) {
    edges.set(a, [...(edges.get(a) ?? []), b]);
  }
  for (const { s } of steps) connect(s.id, s.parent);
  function closesLoop(from: number, parent: number) {
    const seen = new Set([parent]);
    for (const v of seen) for (const next of edges.get(v) ?? []) seen.add(next);
    return seen.has(from);
  }
  for (const link of links) {
    link.cycle = closesLoop(link.from!, link.parent);
    if (!link.cycle) connect(link.from!, link.parent);
  }
  const rounds = links.some((l) => l.cycle) ? t.rounds : 1;
  const sum = (list: Supply[]) =>
    list.reduce((v, s) => v.add(qty(s.amount)), zero);
  const used = (id: number, compound: string) =>
    sum(links.filter((l) => l.from === id && l.compound === compound));
  const products = steps.flatMap(({ s, r, factor }) =>
    Object.entries(r.outputs)
      .filter(([n]) => db.isMain(n))
      .map(([compound, c]) => {
        const made = factor.times(c),
          free = made.sub(used(s.id, compound));
        if (free.n < 0n)
          throw Error(
            r.id +
              " #" +
              s.id +
              " 的" +
              db.label(compound) +
              "分配超额，可用总量 " +
              made +
              " mol",
          );
        return {
          id: s.id,
          compound,
          made,
          free,
          primary: compound === s.compound,
        };
      }),
  );
  const needs = demands.map((d) => {
    const supplies = t.sources.filter(
      (s) => s.parent === d.parent && s.compound === d.compound,
    );
    // Redirected primary output is unavailable to the original consumer.
    const supplied = supplies.reduce(
      (v, s) => v.add(qty(s.amount)).sub(s.key ? used(s.id, s.compound) : zero),
      zero,
    );
    return { ...d, supplies, supplied, gap: d.need.sub(supplied) };
  });
  const ledger = new Map<
    string,
    { input: Qty; output: Qty; lines: string[] }
  >();
  for (const { s, r, factor } of steps) {
    for (const side of ["input", "output"] as const) {
      for (const [n, c] of Object.entries(
        side === "input" ? r.inputs : r.outputs,
      )) {
        const item = ledger.get(n) ?? {
          input: zero,
          output: zero,
          lines: [] as string[],
        };
        const amount = factor.times(c).times(rounds);
        item[side] = item[side].add(amount);
        item.lines.push(
          r.id + " #" + s.id + " " + (side === "input" ? "−" : "+") + amount,
        );
        ledger.set(n, item);
      }
    }
  }
  return { steps, links, products, needs, ledger, rounds, closesLoop };
}
