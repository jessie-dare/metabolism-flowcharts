import { button, el } from "./dom.ts";
import {
  type Compound,
  type Reaction,
  type Index,
  type Direction,
  kinds,
  roles,
} from "./database/index.ts";
import { themePicker } from "./theme.ts";
import "./guide.css";

type Mode = "info" | "sources" | "uses";
type Entry = Compound | Reaction;
type Page = { item: Entry; mode: Mode; scroll: number };

export function setupGuide(
  db: Index,
  structure: (file: string) => string,
  renderDoc: (path: string, navigate: (path: string) => void) => HTMLElement,
  openTab: (path: string) => void,
  plan: (id: string, route?: Direction) => void,
) {
  const panel = document.getElementById("guide-panel")!;
  const browser = panel.querySelector<HTMLElement>(".gd-browser")!;
  const query = panel.querySelector<HTMLInputElement>("#gd-query")!;
  const filters = panel.querySelector<HTMLElement>(".gd-filters")!;
  const count = panel.querySelector<HTMLElement>('[role="status"]')!;
  const grid = panel.querySelector<HTMLElement>(".gd-grid")!;
  const detail = panel.querySelector<HTMLElement>(".gd-detail")!;
  const compounds = panel.querySelector<HTMLButtonElement>("#gd-compounds")!;
  const reactions = panel.querySelector<HTMLButtonElement>("#gd-reactions")!;
  panel.querySelector(".gd-tools")!.append(themePicker());
  const small = matchMedia("(max-width: 820px)");
  const stack: Page[] = [];
  let current: Page | undefined;
  let lastCard: HTMLButtonElement | undefined;
  let showingReactions = false,
    filter = "";
  const terms = new Map(
    Array.from(db.byPath.values(), (item) => [item.id, db.keywords(item)]),
  );
  const groups = Array.from(new Set(db.compounds.map((c) => c.category)));

  function layout() {
    browser.inert = small.matches && !detail.hidden;
  }
  small.addEventListener("change", layout);

  function setMode(next: boolean) {
    showingReactions = next;
    compounds.setAttribute("aria-pressed", String(!next));
    reactions.setAttribute("aria-pressed", String(next));
    query.placeholder = next
      ? "搜索反应、编号、酶名或物质"
      : "搜索名称、别名或分子式";
    filter = "";
    filters.replaceChildren();
    const categories = next ? Object.values(kinds) : groups;
    for (const value of ["", ...categories]) {
      const b = button(value || "全部", () => {
        filter = value;
        for (const other of filters.querySelectorAll("button"))
          other.setAttribute("aria-pressed", String(other === b));
        list();
      });
      b.setAttribute("aria-pressed", String(!value));
      filters.append(b);
    }
    list();
  }

  function card(item: Entry) {
    const b = button(
      "",
      () => {
        lastCard = b;
        show(item, "info", true);
      },
      "gd-card",
    );
    b.dataset.id = item.id;
    b.setAttribute("aria-pressed", String(current?.item.id === item.id));
    if ("role" in item) {
      b.dataset.compound = item.id;
      const picture = el("span", "gd-picture");
      if (item.structure) {
        const img = el("img");
        img.alt = "";
        img.loading = "lazy";
        img.src = structure(item.structure);
        picture.append(img);
      } else picture.textContent = item.formula ?? item.name;
      const meta = el("span", "gd-badges");
      meta.append(el("span", "", item.category));
      if (item.carbon) meta.append(el("b", "", item.carbon + "C"));
      b.append(
        meta,
        picture,
        el("strong", "", item.name),
        el("small", "", item.english ?? item.id),
      );
      b.title =
        item.name +
        " · R 合成方式 · U 用途" +
        (db.targets.includes(item) ? " · T 新建合成树" : "");
    } else {
      const route = db.directions.get(item.id);
      const meta = el("span", "gd-badges");
      meta.append(el("b", "", item.id), el("span", "", kinds[item.kind]));
      b.append(
        meta,
        el("strong", "", item.name),
        el("small", "", item.enzyme ?? item.pathways.join(" · ")),
      );
      if (route)
        b.append(
          el(
            "span",
            "gd-formula",
            item.reversible
              ? route.formula.replace(" → ", " ⇌ ")
              : route.formula,
          ),
        );
    }
    return b;
  }
  function list() {
    const term = query.value.trim().toLowerCase();
    const entries: Entry[] = showingReactions ? db.reactions : db.compounds;
    const found = entries.filter(
      (item) =>
        (!filter ||
          ("role" in item ? item.category : kinds[item.kind]) === filter) &&
        terms.get(item.id)!.includes(term),
    );
    if (term) {
      const rank = (item: Entry) =>
        [
          item.name,
          item.id,
          ...("aliases" in item
            ? [...item.aliases, item.english]
            : [item.enzyme]),
        ].some((v) => v?.toLowerCase() === term)
          ? 0
          : item.name.toLowerCase().startsWith(term)
            ? 1
            : 2;
      found.sort((a, b) => rank(a) - rank(b));
    }
    count.textContent =
      (showingReactions ? "反应条目" : "化合物") +
      " · " +
      found.length +
      " / " +
      entries.length;
    grid.classList.toggle("gd-reactions", showingReactions);
    grid.replaceChildren(...found.map(card));
    if (!found.length) {
      const empty = el("div", "gd-empty", "没有匹配的条目");
      empty.append(
        button("重置筛选", () => {
          query.value = "";
          setMode(showingReactions);
        }),
      );
      grid.append(empty);
    }
    grid.scrollTop = 0;
  }

  function back(close = false) {
    const previous = close ? undefined : stack.pop();
    if (previous) {
      current = previous;
      drawPage();
      return;
    }
    current = undefined;
    stack.length = 0;
    detail.hidden = true;
    detail.replaceChildren();
    layout();
    grid
      .querySelector('[aria-pressed="true"]')
      ?.setAttribute("aria-pressed", "false");
    if (lastCard?.isConnected) lastCard.focus({ preventScroll: true });
    else query.focus();
  }

  function show(item: Entry, mode: Mode = "info", root = false) {
    if (root) stack.length = 0;
    else if (current && current.item.id !== item.id) {
      stack.push({ ...current, scroll: detail.scrollTop });
    }
    current = { item, mode, scroll: 0 };
    drawPage();
    if (root && !small.matches) lastCard?.scrollIntoView({ block: "nearest" });
  }
  function navigate(path: string) {
    const entry = db.byPath.get(path);
    if (entry) show(entry);
    else openTab(path);
  }
  function molecule(compound: string, amount: number, active: string) {
    const c = db.get(compound);
    const b = button(c.name, () => show(c), "gd-term");
    b.dataset.compound = c.id;
    if (compound === active) b.classList.add("gd-highlight");
    if (amount !== 1) b.prepend(el("b", "", amount + " × "));
    return b;
  }
  function routeCard(route: Direction, c: Compound, mode: Mode) {
    const r = route.reaction;
    const block = el("div", "gd-route");
    block.dataset.route = route.key;
    const title = button(
      r.id + " · " + r.name + "  ›",
      () => show(r),
      "gd-rtitle",
    );
    const sub = [
      r.enzyme,
      r.reversible ? (route.reverse ? "逆向" : "正向") : null,
      ...r.location,
    ].filter(Boolean);
    block.append(title, el("small", "", sub.join(" · ")));
    const line = el("div", "gd-conversion");
    for (const side of [route.inputs, route.outputs]) {
      const group = el("div", "gd-side");
      for (const [id, amount] of Object.entries(side)) {
        if (group.childElementCount) group.append(el("span", "", "+"));
        group.append(molecule(id, amount, c.id));
      }
      if (line.childElementCount) line.append(el("span", "gd-arrow", "→"));
      line.append(group);
    }
    block.append(line);
    if (mode === "sources" && db.isMain(c.id))
      block.append(button("用此反应建树", () => plan(c.id, route), "gd-use"));
    return block;
  }

  function drawPage() {
    const { item, mode, scroll } = current!;
    for (const b of grid.querySelectorAll<HTMLElement>(".gd-card"))
      b.setAttribute("aria-pressed", String(b.dataset.id === item.id));
    detail.hidden = false;
    layout();
    const bar = el("div", "gd-navigation");
    const close = button("×", () => back(true), "icon-btn");
    close.setAttribute("aria-label", "关闭详情");
    bar.append(
      button(stack.length ? "‹ 返回" : "‹ 图鉴", () => back()),
      button("新标签页 ↗", () => openTab(item.path)),
      close,
    );
    const content = el("div", "gd-content");
    const heading = el(
      "h2",
      "",
      "role" in item ? item.name : item.id + " · " + item.name,
    );
    heading.tabIndex = -1;
    content.append(heading);
    if ("role" in item) {
      const relations = db.relations.get(item.id)!;
      const tabs = el("div", "gd-subtabs");
      const views: [Mode, string][] = [
        ["info", "详细信息"],
        ["sources", "合成方式 " + relations.sources.length],
        ["uses", "用途 " + relations.uses.length],
      ];
      for (const [key, name] of views) {
        const b = button(name, () => show(item, key));
        b.setAttribute("aria-pressed", String(mode === key));
        tabs.append(b);
      }
      content.append(tabs);
      if (db.targets.includes(item))
        content.append(
          button("＋ 作为合成树目标", () => plan(item.id), "gd-primary"),
        );
      else if (!db.isMain(item.id))
        content.append(
          el(
            "p",
            "gd-note",
            "合成树将此物质计入「" + roles[item.role] + "」净收支。",
          ),
        );
      if (mode !== "info") {
        for (const route of relations[mode])
          content.append(routeCard(route, item, mode));
        if (!relations[mode].length)
          content.append(
            el(
              "p",
              "gd-none",
              mode === "sources"
                ? "暂无能直接生成该物质的反应。"
                : "暂无直接消耗该物质的反应。",
            ),
          );
        if (relations.references.length) {
          content.append(el("h3", "", "相关说明"));
          for (const r of relations.references)
            content.append(
              button(
                r.id + " · " + r.name + "  ›",
                () => show(r),
                "gd-reference",
              ),
            );
        }
      }
    }
    if (mode === "info") {
      const article = renderDoc(item.path, navigate);
      article.querySelector("h1")?.remove();
      content.append(article);
    }
    detail.replaceChildren(bar, content);
    heading.focus({ preventScroll: true });
    detail.scrollTop = scroll;
  }

  compounds.onclick = () => setMode(false);
  reactions.onclick = () => setMode(true);
  query.oninput = list;
  query.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === "Enter")
      grid.querySelector<HTMLButtonElement>(".gd-card")?.click();
    if (e.key === "Escape" && !query.value) query.blur();
  };
  document.addEventListener("keydown", (e) => {
    if (
      panel.hidden ||
      e.isComposing ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.repeat ||
      document.querySelector("dialog[open]")
    )
      return;
    if (
      (e.target as HTMLElement)?.closest(
        "input,select,textarea,[contenteditable]",
      )
    )
      return;
    if (e.key === "Escape" && current) {
      e.preventDefault();
      back();
      return;
    }
    if (e.key === "/") {
      e.preventDefault();
      if (browser.inert) back(true);
      query.focus();
      return;
    }
    const key = e.key.toLowerCase();
    if (!["r", "u", "t"].includes(key)) return;
    const target =
      panel.querySelector<HTMLElement>("[data-compound]:focus") ??
      panel.querySelector<HTMLElement>("[data-compound]:hover");
    const id = target?.dataset.compound;
    const c = id
      ? db.get(id)
      : current && "role" in current.item
        ? current.item
        : undefined;
    if (!c) return;
    e.preventDefault();
    if (key === "t") {
      if (db.targets.includes(c)) plan(c.id);
      return;
    }
    if (target instanceof HTMLButtonElement && target.closest(".gd-grid"))
      lastCard = target;
    show(c, key === "r" ? "sources" : "uses", !!target?.closest(".gd-grid"));
  });
  setMode(false);
  return (item: Entry) => {
    document.getElementById("guide-tab")!.click();
    query.value = "";
    setMode("inputs" in item);
    lastCard =
      grid.querySelector<HTMLButtonElement>('[data-id="' + item.id + '"]') ??
      undefined;
    show(item, "role" in item ? "sources" : "info", true);
  };
}
