import type { Index } from "./database/index.ts";
import { plainFormula } from "./equation.ts";

export function setupSearch(
  files: Record<string, string>,
  db: Index,
  open: (path: string) => void,
) {
  const dialog = document.querySelector(
    "#atlas-panel dialog",
  ) as HTMLDialogElement;
  const input = dialog.querySelector("input")!;
  const results = dialog.querySelector("section")!;
  const close = dialog.querySelector("button")!;
  const entries = Object.entries(files)
    .filter(([p]) => !p.endsWith("/README.md"))
    .map(([path, body]) => {
      const item = db.byPath.get(path);
      const name = body.split("\n")[0].slice(2);
      const keys = item
        ? [
            item.id,
            item.name,
            ...("aliases" in item
              ? [...item.aliases, item.english]
              : [item.enzyme]),
          ]
        : [];
      return {
        path,
        title: name,
        category: !item ? "节点" : "inputs" in item ? "反应" : "化合物",
        keys: keys.map((k) => k?.toLowerCase()),
        keywords: item ? db.keywords(item) : "",
        text: plainFormula(body.split("## 对应连线")[0]).toLowerCase(),
      };
    });
  let buttons: HTMLButtonElement[] = [];
  let active = 0;

  function setActive(index: number) {
    if (!buttons.length) return;
    active = (index + buttons.length) % buttons.length;
    buttons.forEach((button, i) =>
      button.setAttribute("aria-selected", String(i === active)),
    );
    buttons[active].scrollIntoView({ block: "nearest" });
  }

  function choose(index: number) {
    const button = buttons[index];
    if (!button) return;
    dialog.close();
    open(button.dataset.path!);
  }

  function update() {
    const q = input.value.trim().toLowerCase();
    const rank = (e: (typeof entries)[number]) => {
      const title = e.title.toLowerCase();
      if (title === q || title.startsWith(q + " ") || e.keys.includes(q))
        return 0;
      if (title.includes(q)) return 1;
      if (
        e.keywords.includes(q) ||
        (e.category === "反应" && e.text.includes(q))
      )
        return 2;
      return 3;
    };
    const found = entries
      .filter((e) => rank(e) < 3)
      .sort(
        (a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title, "zh-CN"),
      );
    buttons = [];
    results.replaceChildren();
    for (const e of found) {
      const button = document.createElement("button");
      const badge = document.createElement("small");
      badge.textContent = e.category;
      button.append(badge, e.title);
      button.dataset.path = e.path;
      button.setAttribute("aria-selected", "false");
      button.onmouseenter = () => setActive(buttons.indexOf(button));
      button.onclick = () => {
        dialog.close();
        open(e.path);
      };
      buttons.push(button);
      results.append(button);
    }
    results.scrollTop = 0;
    if (!found.length)
      results.textContent = "没有匹配的条目，请尝试更短的关键词。";
    active = 0;
    setActive(0);
  }

  function openSearch() {
    input.value = "";
    update();
    dialog.showModal();
    input.focus();
    setActive(0);
  }

  document.querySelector<HTMLButtonElement>("#search")!.onclick = openSearch;
  close.onclick = () => dialog.close();
  input.oninput = update;
  input.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(active + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(active - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(active);
    }
  };
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  document.addEventListener("keydown", (e) => {
    if (
      dialog.open ||
      document.getElementById("atlas-panel")!.hidden ||
      document.getElementById("atlas-chapter")!.hidden
    )
      return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
      return;
    }
    const target = e.target as HTMLElement | null;
    const editing = target?.closest(
      "input, textarea, select, [contenteditable]",
    );
    if (e.key === "/" && !editing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openSearch();
    }
  });
}
