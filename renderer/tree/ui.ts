import {
  calculate,
  qty,
  remove,
  resize,
  zero,
  type Qty,
  type Supply,
  type Tree,
} from "./model.ts";
import { roles, type Direction, type Index } from "../database/index.ts";
import "./tree.css";

import { el, button } from "../dom.ts";
import { themePicker } from "../theme.ts";
type Result = ReturnType<typeof calculate>;
type Need = Result["needs"][number];

export function setupTree(db: Index, doc: (path: string) => void) {
  const { label } = db;
  const panel = document.getElementById("tree-panel")!;
  const bar = el("div", "tr-bar"),
    work = el("div", "tr-work"),
    view = el("div", "tr-view");
  const world = el("div", "tr-world"),
    stats = el("div", "tr-stats"),
    modal = el("dialog", "tr-modal");
  const controls = el("div", "tr-controls");
  const picker = themePicker();
  view.append(world, controls);
  work.append(view, stats);
  panel.append(bar, work, modal);
  let tree: Tree | null = null,
    result: Result;
  let decimal = false,
    showStats = !matchMedia("(max-width: 760px)").matches;
  const past: (Tree | null)[] = [],
    future: (Tree | null)[] = [];
  const folded = new Set<number>();
  const fmt = (v: Qty) => v.format(decimal);
  let uid = 0;
  const error = el("div", "tr-error");
  error.setAttribute("role", "alert");
  function dialog(title: string) {
    error.textContent = "";
    const head = el("div", "tr-row");
    const close = button("×", () => modal.close(), "tr-close");
    close.setAttribute("aria-label", "关闭");
    head.append(el("strong", "", title), close);
    modal.replaceChildren(head, error);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  modal.onclick = (e) => {
    if (
      e.target === modal &&
      (e.clientX < modal.getBoundingClientRect().left ||
        e.clientX > modal.getBoundingClientRect().right)
    )
      modal.close();
  };
  function commit(next: Tree | null, focus?: number) {
    if (next) calculate(next, db);
    past.push(tree);
    future.length = 0;
    tree = next;
    modal.close();
    render(focus);
  }
  function change(fn: (draft: Tree) => void, focus?: number) {
    try {
      const draft = structuredClone(tree!);
      fn(draft);
      commit(draft, focus);
    } catch (e) {
      error.textContent = (e as Error).message;
      modal.scrollTop = 0;
    }
  }
  function amountField(value: string, label = "供应量 · mol") {
    const field = el("label", "tr-field", label);
    const input = el("input");
    input.value = value;
    input.maxLength = 120;
    field.append(input);
    modal.append(field);
    return input;
  }
  function catalogue() {
    dialog("反应库 · 计量范围");
    modal.append(
      el(
        "p",
        "",
        "按项目反应式计算。多步概述、计量不明确及仅涉及辅助物质的条目仅供查阅。点击编号打开说明。",
      ),
    );
    for (const r of db.reactions) {
      modal.append(
        button(
          r.id + " · " + r.name + " · " + (db.canPlan(r) ? "可计算" : "仅文档"),
          () => doc(r.path),
          "tr-choice",
        ),
      );
    }
  }
  function newTree(compound: string, value: string, route?: Direction) {
    try {
      const amount = String(qty(value));
      const sources = route
        ? [{ id: ++uid, parent: 0, compound, amount, key: route.key }]
        : [];
      commit({ compound, amount, sources, rounds: 1 }, 0);
    } catch (e) {
      error.textContent = (e as Error).message;
    }
  }
  function fromGuide(compound: string, route?: Direction) {
    document.getElementById("tree-tab")!.click();
    dialog("新建合成树 · " + label(compound));
    if (route)
      modal.append(el("p", "tr-formula", route.id + " · " + route.formula));
    const amount = amountField("1", "目标数量 · mol");
    if (tree)
      modal.append(el("p", "tr-warn", "将替换当前合成树。可通过撤销恢复。"));
    modal.append(
      button(
        "创建合成树",
        () => newTree(compound, amount.value, route),
        "tr-primary",
      ),
      button("返回图鉴", () => {
        modal.close();
        document.getElementById("guide-tab")!.click();
      }),
    );
    amount.select();
  }
  function start() {
    dialog("选择终产物");
    const search = el("input");
    search.placeholder = "搜索名称、英文名或别名";
    search.type = "search";
    modal.append(search);
    const input = amountField("1", "目标数量 · mol");
    const list = el("div", "tr-list");
    modal.append(el("p", "", "选择下方化合物开始构建"), list);
    function filter() {
      const term = search.value.trim().toLowerCase();
      list.replaceChildren();
      for (const c of db.targets.filter((c) => db.keywords(c).includes(term))) {
        list.append(
          button(c.name, () => newTree(c.id, input.value), "tr-choice"),
        );
      }
      if (!list.childElementCount)
        list.append(el("p", "", "未找到可合成的化合物"));
    }
    search.oninput = filter;
    filter();
    search.focus();
  }
  function edit(s?: Supply) {
    dialog(s ? "修改供应量 · " + label(s.compound) : "修改目标数量");
    const field = amountField(
      s?.amount ?? tree!.amount,
      s ? "供应量 · mol" : "每轮目标 · mol",
    );
    modal.append(
      el("p", "", "此分支按比例缩放，其他来源保持不变。"),
      button(
        "应用",
        () => change((t) => resize(t, s?.id ?? 0, field.value), s?.id ?? 0),
        "tr-primary",
      ),
    );
    if (s)
      modal.append(
        button(
          "移除来源及其上游分支",
          () => change((t) => remove(t, s.id), s.parent),
          "tr-danger",
        ),
      );
    field.select();
  }
  function sourceText(s: Supply) {
    const step = result.steps.find((p) => p.s.id === (s.from ?? s.id));
    return step
      ? (s.from ? "来自 " : "") +
          step.r.id +
          " #" +
          step.s.id +
          " " +
          step.r.title
      : "外部原料";
  }
  function openNeed(d: Need) {
    dialog(label(d.compound) + " · " + fmt(d.need) + " mol");
    const path = db.get(d.compound).path;
    if (!d.parent) modal.append(button("修改目标数量", () => edit()));
    modal.append(button("化合物说明 ↗", () => doc(path)));
    if (d.supplies.length) {
      modal.append(el("h4", "", "已有来源 · 点击修改或移除"));
      for (const s of d.supplies)
        modal.append(
          button(
            sourceText(s) + " · " + fmt(qty(s.amount)) + " mol",
            () => edit(s),
            "tr-choice",
          ),
        );
    }
    const balance =
      d.gap.n < 0n ? "超额 " + fmt(d.gap.times(-1)) : "待分配 " + fmt(d.gap);
    modal.append(el("h4", "", "添加来源 · " + balance + " mol"));
    const field = amountField(d.gap.n > 0n ? String(d.gap) : "");
    field.placeholder = "输入新增供应量";
    function add(key?: string, from?: number) {
      const id = ++uid;
      change((t) => {
        t.sources.push({
          id,
          parent: d.parent,
          compound: d.compound,
          amount: String(qty(field.value)),
          key,
          from,
        });
      }, id);
    }
    if (d.parent)
      modal.append(button("设为外部原料", () => add(), "tr-choice"));
    const matches = result.products.filter(
      (p) =>
        p.compound === d.compound &&
        p.free.n > 0n &&
        p.id !== d.parent &&
        (!p.primary ||
          result.steps.find((step) => step.s.id === p.id)!.s.parent !==
            d.parent),
    );
    for (const p of matches) {
      const origin = result.steps.find((step) => step.s.id === p.id)!;
      const cycle = result.closesLoop(p.id, d.parent);
      modal.append(
        button(
          (cycle ? "闭合循环" : p.primary ? "转用主产物" : "分配已有副产物") +
            " · " +
            origin.r.id +
            " #" +
            p.id +
            " · 可用 " +
            fmt(p.free) +
            " mol",
          () => add(undefined, p.id),
          "tr-choice",
        ),
      );
    }
    if (matches.some((p) => p.primary))
      modal.append(
        el(
          "p",
          "",
          "转用主产物会扣减原节点的可用量。闭合循环后，再生量不计作终产物。",
        ),
      );
    modal.append(el("h4", "", "选择合成反应"));
    const options = db.relations.get(d.compound)!.sources;
    if (!options.length)
      modal.append(el("p", "", "尚无可计算的合成反应，可设为外部原料。"));
    for (const r of options) {
      const b = button(r.id + " · " + r.title, () => add(r.key), "tr-choice");
      b.append(el("small", "", r.formula));
      modal.append(b);
    }
    modal.append(button("查看全部反应及可计算范围", catalogue));
  }
  function openStep(s: Supply) {
    const { r, factor } = result.steps.find((p) => p.s.id === s.id)!;
    dialog(r.id + " · " + r.title);
    modal.append(
      el("p", "tr-formula", r.formula),
      el("p", "", "每轮反应倍率 × " + fmt(factor)),
      button("反应说明 ↗", () => doc(r.reaction.path)),
      button("修改或移除", () => edit(s)),
      button(folded.has(s.id) ? "展开分支" : "折叠分支", () => {
        if (folded.has(s.id)) folded.delete(s.id);
        else folded.add(s.id);
        modal.close();
        render(s.id);
      }),
    );
    for (const p of result.products.filter((p) => p.id === s.id)) {
      modal.append(
        el("h4", "", label(p.compound) + " · 生成 " + fmt(p.made) + " mol"),
      );
      if (p.primary)
        modal.append(el("p", "", "供应原节点 " + fmt(p.free) + " mol"));
      else modal.append(el("p", "", "可分配 " + fmt(p.free) + " mol"));
      for (const link of result.links.filter(
        (l) => l.from === s.id && l.compound === p.compound,
      )) {
        modal.append(
          button(
            "→ " +
              (link.parent ? "#" + link.parent : "终产物") +
              " · " +
              link.amount +
              " mol · 修改",
            () => edit(link),
            "tr-choice",
          ),
        );
      }
      const destinations = result.needs.filter(
        (n) =>
          n.compound === p.compound &&
          (!p.primary || n.parent !== s.parent) &&
          n.parent !== s.id,
      );
      for (const n of destinations)
        modal.append(
          button(
            "分配至 " +
              (n.parent ? "#" + n.parent : "终产物") +
              " 的" +
              label(p.compound),
            () => openNeed(n),
            "tr-choice",
          ),
        );
      if (!p.primary && !destinations.length)
        modal.append(
          el("p", "", "先添加需要该物质的反应，再从其原料节点选择此产物。"),
        );
    }
  }
  function summary() {
    const { rounds, ledger, needs, links, products } = result;
    const title = el("div", "tr-row");
    title.append(
      el("strong", "", "收支统计 · mol"),
      button(decimal ? "小数 ⇄" : "分数 ⇄", () => {
        decimal = !decimal;
        render();
      }),
    );
    stats.replaceChildren(title);
    function totals(heading: string, rows: [string, Qty][]) {
      const map = new Map<string, Qty>();
      for (const [name, v] of rows)
        map.set(name, (map.get(name) ?? zero).add(v));
      if (!map.size) return;
      stats.append(el("h4", "", heading));
      for (const [name, v] of map) {
        const row = el("div", "tr-row");
        row.append(
          el("span", "", label(name)),
          el("b", "", fmt(v.times(rounds))),
        );
        stats.append(row);
      }
    }
    const cycles = links.filter((l) => l.cycle);
    if (cycles.length) {
      stats.append(
        button(
          "循环投入 · " + rounds + " 轮  修改",
          () => {
            dialog("循环轮数");
            const field = amountField(String(rounds), "整棵树重复次数");
            modal.append(
              el(
                "p",
                "",
                "画布显示单轮用量，收支按全部轮次合计。再生部分仅在首轮启动时投入。",
              ),
              button(
                "应用",
                () =>
                  change((t) => {
                    const n = Number(field.value);
                    if (!Number.isSafeInteger(n) || n < 1)
                      throw Error("请输入正整数");
                    t.rounds = n;
                  }),
                "tr-primary",
              ),
            );
          },
          "tr-choice",
        ),
      );
      for (const l of cycles) {
        const v = qty(l.amount);
        stats.append(
          el(
            "p",
            "",
            label(l.compound) +
              " #" +
              l.from +
              " → #" +
              l.parent +
              " · 启动 " +
              fmt(v) +
              "，再生 " +
              fmt(v.times(rounds)) +
              "，回流部分净消耗 0",
          ),
        );
      }
    }
    const root = needs[0];
    stats.append(
      el(
        "p",
        "tr-formula",
        label(root.compound) +
          " · 已分配 / 目标  " +
          fmt(root.supplied.times(rounds)) +
          " / " +
          fmt(root.need.times(rounds)),
      ),
    );
    if (needs.some((n) => n.gap.n))
      stats.append(el("p", "tr-warn", "分配未平衡，以下按当前反应量统计。"));
    totals(
      "待分配需求",
      needs.filter((n) => n.gap.n > 0n).map((n) => [n.compound, n.gap]),
    );
    totals(
      "超额供应",
      needs
        .filter((n) => n.gap.n < 0n)
        .map((n) => [n.compound, n.gap.times(-1)]),
    );
    totals(
      "外部原料",
      tree!.sources
        .filter((s) => !s.key && !s.from)
        .map((s) => [s.compound, qty(s.amount)]),
    );
    totals(
      "副产物结余",
      products
        .filter((p) => !p.primary && p.free.n)
        .map((p) => [p.compound, p.free]),
    );
    for (const role of ["energy", "cofactor", "other", "metabolite"] as const) {
      const entries = [...ledger].filter(([n]) => db.get(n).role === role);
      if (!entries.length) continue;
      stats.append(el("h4", "", roles[role] + " · 净变化"));
      for (const [name, item] of entries) {
        const details = el("details"),
          row = el("summary", "tr-row");
        const net = item.output.sub(item.input);
        row.append(
          el("span", "", "› " + label(name)),
          el("b", "", (net.n > 0n ? "+" : "") + fmt(net)),
        );
        details.append(
          row,
          el(
            "small",
            "",
            "消耗 " + fmt(item.input) + " · 生成 " + fmt(item.output),
          ),
          el("small", "", item.lines.join("　")),
        );
        stats.append(details);
      }
    }
  }
  let x = 0,
    y = 0,
    scale = 1;
  function transform() {
    world.style.transform =
      "translate(" + x + "px," + y + "px) scale(" + scale + ")";
  }
  function fit() {
    if (!tree || !view.clientWidth) return;
    const width = world.offsetWidth + result.links.length * 12;
    scale = Math.min(
      1,
      Math.max(1, view.clientWidth - 30) / width,
      Math.max(1, view.clientHeight - 78) / world.offsetHeight,
    );
    x = (view.clientWidth - width * scale) / 2;
    y = 22;
    transform();
  }
  function zoom(
    k: number,
    cx = view.clientWidth / 2,
    cy = view.clientHeight / 2,
  ) {
    const next = Math.min(3, Math.max(Math.min(scale, 0.05), scale * k));
    x = cx + ((x - cx) * next) / scale;
    y = cy + ((y - cy) * next) / scale;
    scale = next;
    transform();
  }
  view.onwheel = (e) => {
    if (!tree) return;
    e.preventDefault();
    const box = view.getBoundingClientRect();
    zoom(
      e.deltaY < 0 ? 1.12 : 1 / 1.12,
      e.clientX - box.left,
      e.clientY - box.top,
    );
  };
  view.onpointerdown = (e) => {
    if (!tree || (e.target as HTMLElement).closest("button")) return;
    view.setPointerCapture(e.pointerId);
    const dx = e.clientX - x,
      dy = e.clientY - y;
    view.onpointermove = (ev) => {
      x = ev.clientX - dx;
      y = ev.clientY - dy;
      transform();
    };
  };
  view.onlostpointercapture = () => (view.onpointermove = null);
  controls.append(
    button("−", () => zoom(0.8)),
    button("适应画布", fit),
    button("＋", () => zoom(1.25)),
  );
  const cards = new Map<number, HTMLElement>();
  function branch(d: Need) {
    const col = el("div", "tr-col");
    const status =
      d.gap.n === 0n
        ? "已分配"
        : d.gap.n > 0n
          ? "待分配 " + fmt(d.gap)
          : "超额 " + fmt(d.gap.times(-1));
    const b = button(
      label(d.compound),
      () => openNeed(d),
      "tr-card" + (!d.parent ? " tr-root" : ""),
    );
    b.append(
      el("strong", "", fmt(d.need) + " mol"),
      el("small", d.gap.n ? "tr-warn" : "", "＋ " + status),
    );
    if (!d.parent) cards.set(0, b);
    col.append(b);
    const children = el("div", "tr-children");
    for (const s of d.supplies) {
      const sub = el("div", "tr-col");
      const step = result.steps.find((p) => p.s.id === s.id);
      const link = result.links.find((l) => l.id === s.id);
      const node = button(
        (link?.cycle ? "↻ 回流 " : "") + sourceText(s),
        () => (step ? openStep(s) : edit(s)),
        "tr-step" + (link ? " tr-link" : ""),
      );
      cards.set(s.id, node);
      node.append(
        el(
          "small",
          "",
          fmt(qty(s.amount)) +
            " mol" +
            (step ? " · × " + fmt(step.factor) : ""),
        ),
      );
      sub.append(node);
      if (step) {
        if (!step.s.parent && result.rounds > 1)
          node.append(
            el("small", "", "每轮用量 · 共 " + result.rounds + " 轮"),
          );
        for (const p of result.products.filter((p) => p.id === s.id)) {
          if (!p.primary)
            node.append(
              el(
                "small",
                "",
                "副产物 " + label(p.compound) + " · 余 " + fmt(p.free),
              ),
            );
          else if (p.free.sub(p.made).n)
            node.append(el("small", "", "转用后供应 " + fmt(p.free)));
        }
        if (folded.has(s.id)) node.append(el("small", "", "••• 已折叠"));
        else {
          const inputs = el("div", "tr-children");
          for (const n of result.needs.filter((n) => n.parent === s.id))
            inputs.append(branch(n));
          sub.append(inputs);
        }
      }
      children.append(sub);
    }
    if (d.supplies.length) col.append(children);
    return col;
  }
  function wires() {
    world.querySelector("svg")?.remove();
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const base = world.getBoundingClientRect();
    function point(node: Element) {
      const r = node.getBoundingClientRect();
      return {
        x: (r.left - base.left + r.width / 2) / scale,
        y: (r.top - base.top) / scale,
        w: r.width / scale,
        h: r.height / scale,
      };
    }
    let paths = "";
    for (const col of world.querySelectorAll(".tr-col")) {
      const a = point(col.firstElementChild!);
      for (const child of col.querySelectorAll(
        ":scope > .tr-children > .tr-col",
      )) {
        const b = point(child.firstElementChild!);
        const top = a.y + a.h;
        paths +=
          '<path marker-end="url(#tr-tip)" d="M' +
          b.x +
          " " +
          b.y +
          " C" +
          b.x +
          " " +
          (b.y - 22) +
          " " +
          a.x +
          " " +
          (top + 22) +
          " " +
          a.x +
          " " +
          (top + 3) +
          '"/>';
      }
    }
    let lane = 0;
    for (const link of result.links) {
      const src = cards.get(link.from!),
        dest = cards.get(link.id);
      if (!src || !dest) continue;
      const a = point(src),
        b = point(dest);
      const right = world.offsetWidth + 12 + lane++ * 10;
      paths +=
        '<path stroke-dasharray="5 5" marker-end="url(#tr-tip)" d="M' +
        (a.x + a.w / 2) +
        " " +
        (a.y + a.h / 2) +
        " H" +
        right +
        " V" +
        (b.y + b.h / 2) +
        " H" +
        (b.x + b.w / 2 + 3) +
        '"/>';
    }
    svg.innerHTML =
      '<defs><marker id="tr-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path fill="var(--accent)" d="M0 0L8 4L0 8Z"/></marker></defs><g fill="none" stroke="var(--accent)" stroke-width="1.5">' +
      paths +
      "</g>";
    world.prepend(svg);
  }
  function render(focus?: number) {
    const undo = button("↶ 撤销", () => {
      future.push(tree);
      tree = past.pop()!;
      render(0);
    });
    const redo = button("↷ 重做", () => {
      past.push(tree);
      tree = future.pop()!;
      render(0);
    });
    undo.disabled = !past.length;
    redo.disabled = !future.length;
    bar.replaceChildren(undo, redo, button("反应库", catalogue), picker);
    if (tree)
      bar.append(
        button("清空", () => commit(null)),
        button(
          "收支统计",
          () => {
            showStats = !showStats;
            render(0);
          },
          "tr-toggle",
        ),
      );
    stats.hidden = !tree || !showStats;
    controls.hidden = !tree;
    view.querySelector(".tr-empty")?.remove();
    cards.clear();
    world.replaceChildren();
    if (!tree) {
      const empty = el("div", "tr-empty");
      const add = button("＋", start, "tr-add");
      add.setAttribute("aria-label", "新建合成树");
      empty.append(
        add,
        button("选择终产物", start, "tr-start"),
        el("p", "", "从目标化合物开始，逐步选择合成反应"),
      );
      view.append(empty);
      return;
    }
    result = calculate(tree, db);
    summary();
    world.append(branch(result.needs[0]));
    transform();
    wires();
    if (
      focus === 0 ||
      (focus &&
        world.offsetWidth * 0.8 + 30 <= view.clientWidth &&
        world.offsetHeight * 0.8 + 78 <= view.clientHeight)
    )
      fit();
    else if (focus && cards.has(focus)) {
      const b = cards.get(focus)!.getBoundingClientRect(),
        v = view.getBoundingClientRect();
      x += v.left + v.width / 2 - b.left - b.width / 2;
      y += v.top + Math.min(v.height * 0.38, 180) - b.top;
      transform();
    }
  }
  new MutationObserver(() => {
    if (!panel.hidden) {
      if (tree) wires();
    }
  }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  new ResizeObserver(() => {
    if (tree && !panel.hidden) wires();
  }).observe(world);
  let lastWidth = 0;
  new ResizeObserver(() => {
    if (!view.clientWidth) return;
    if (tree && lastWidth && lastWidth !== view.clientWidth) fit();
    lastWidth = view.clientWidth;
  }).observe(view);
  render();
  return fromGuide;
}
