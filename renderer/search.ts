import { plainFormula } from "./equation.ts";

export function setupSearch(
  files: Record<string, string>,
  open: (path: string) => void,
) {
  const dialog = document.querySelector("dialog")!;
  const input = dialog.querySelector("input")!;
  const results = dialog.querySelector("section")!;
  const entries = Object.entries(files)
    .filter(([p]) => !p.endsWith("/README.md"))
    .map(([path, body]) => ({
      path,
      title: body.split("\n")[0].slice(2),
      text: plainFormula(body.split("## 对应连线")[0]).toLowerCase(),
    }));
  function update() {
    const q = input.value.trim().toLowerCase();
    const rank = (e: (typeof entries)[number]) => {
      const title = e.title.toLowerCase();
      if (title === q || title.startsWith(q + " ")) return 0;
      if (title.includes(q)) return 1;
      if (e.path.startsWith("edges/") && e.text.includes(q)) return 2;
      return 3;
    };
    const found = entries
      .filter((e) => rank(e) < 3)
      .sort(
        (a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title, "zh-CN"),
      );
    results.replaceChildren();
    for (const e of found) {
      const button = document.createElement("button");
      const badge = document.createElement("small");
      badge.textContent = e.path.startsWith("edges/") ? "反应" : "节点";
      button.append(badge, e.title);
      button.onclick = () => {
        dialog.close();
        open(e.path);
      };
      results.append(button);
    }
    results.scrollTop = 0;
    if (!found.length)
      results.textContent = "没有匹配的条目，请尝试更短的关键词。";
  }
  document.querySelector<HTMLButtonElement>("#search")!.onclick = () => {
    input.value = "";
    update();
    dialog.showModal();
    input.focus();
  };
  dialog.querySelector("button")!.onclick = () => dialog.close();
  input.oninput = update;
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) e.preventDefault();
    if (e.key === "Enter" && !e.isComposing)
      results.querySelector("button")?.click();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
}
