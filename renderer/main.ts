import { setupGuide } from "./guide.ts";
import { indexDatabase } from "./database/index.ts";
import { setupTree } from "./tree/ui.ts";
import { setupTabs } from "./tabs.ts";
import { setupWiki } from "./wiki.ts";
import { anchorFor, createBubble } from "./bubble.ts";
import { layoutReaction, plainFormula, linkEquation } from "./equation.ts";
import { setupSearch } from "./search.ts";
import { themeDiagram } from "./theme.ts";
import mermaid from "mermaid";
import MarkdownIt from "markdown-it";
import { navigation } from "./navigation.ts";
import { diagramNames, parse } from "./parser.ts";
import "./style.css";
import structureStyle from "./structures.css?inline";
import "./structures.css";
import themeStyle from "./theme.css?inline";
import "./theme.css";
import "./zoom.js";
import zoomScript from "./zoom.js?raw";

setupTabs(document.querySelector<HTMLElement>('.atlas-tabbar[role="tablist"]')!);

const diagrams = import.meta.glob<string>("../diagrams/*.mmd", {
  query: "?raw",
  import: "default",
  eager: true,
});
declare const __CATALOG__: ReturnType<typeof import("./catalog.ts").catalog>;
const { files, aliases, data } = __CATALOG__;
const db = indexDatabase(data);
const md = new MarkdownIt({ html: false });
const structures = import.meta.glob<string>("../assets/structures/*.svg", {
  query: "?inline",
  import: "default",
  eager: true,
});
const structureUrl = (file: string) =>
  structures["../assets/structures/" + file];
const renderImage = md.renderer.rules.image!;
md.renderer.rules.image = (tokens, index, options, env, self) => {
  const token = tokens[index];
  const src = String(token.attrGet("src") ?? "").replace(
    /^\.\.\/\.\.\/assets\//,
    "../assets/",
  );
  if (Object.hasOwn(structures, src)) {
    // Centre the smaller drawings without the wide margins of a node card.
    if (
      /\/(ac|ace|ala|bhb|cit|glyc|iso|lac|nad|nadh|o2|pg2|pi|pyr|q|qh|short|water)\.svg$/.test(
        src,
      )
    )
      token.attrSet("data-compact", "");
    if (src.endsWith("-ring.svg")) token.attrSet("data-ring", "");
    token.attrSet("src", structures[src]);
    token.attrSet("class", "structure");
    token.attrSet("width", "320");
    token.attrSet("height", "186");
  }
  return renderImage(tokens, index, options, env, self);
};
const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const stage = get("#stage"),
  panel = get("aside"),
  tip = get("#tip");
const map = get<HTMLSelectElement>("#map"),
  ids = get<HTMLInputElement>("#ids");
Object.keys(diagrams)
  .sort()
  .forEach((path, i) =>
    map.add(new Option("0" + (i + 1) + "　" + diagramNames[i], path)),
  );
map.selectedIndex = 2;
mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  theme: "base",
  themeVariables: {
    fontFamily:
      '"Inter", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    fontSize: "14px",
    primaryColor: "#ffffff",
    primaryTextColor: "#102e38",
    primaryBorderColor: "#b6cbd2",
    lineColor: "#7b98a2",
    textColor: "#102e38",
    edgeLabelBackground: "#ffffff",
    clusterBkg: "#f8fbfc",
    clusterBorder: "#c6dbe1",
    tertiaryColor: "#eef5f6",
  },
});
let view: ReturnType<typeof navigation> | undefined;
let selected: Element[] = [];
function select(items: Element[] = []) {
  selected.forEach((el) => el.classList.remove("selected"));
  selected = items;
  selected.forEach((el) => el.classList.add("selected"));
}
const bubble = createBubble(get("#bubble"), stage);
let reading = false;
function mode(value: boolean) {
  bubble.clear();
  reading = value;
  document.body.classList.toggle("reading", value);
  get("#flow").setAttribute("aria-pressed", String(!value));
  get("#read").setAttribute("aria-pressed", String(value));
  tip.hidden = true;
  if (value && panel.hidden) openDoc("edges/README.md");
}
get("#flow").onclick = () => {
  if (reading) close();
};
get("#read").onclick = () => mode(true);
get("#nodes").onclick = () => openDoc("nodes/README.md");
get("#reactions").onclick = () => openDoc("edges/README.md");
function close() {
  mode(false);
  historyStack.length = 0;
  panel.hidden = true;
  select();
}
const available = new Set([...Object.keys(files), ...Object.keys(aliases)]);
const fromGuide = setupTree(db, tab);
const canonical = (path: string) => aliases[path] ?? path;
const historyStack: string[] = [];
const inspect = setupGuide(db, structureUrl, renderDoc, tab, fromGuide);
function renderDoc(path: string, navigate: (path: string) => void = openDoc) {
  const body = document.createElement("article");
  body.innerHTML = md.render(files[canonical(path)]);
  const item = db.byPath.get(canonical(path));
  if (item && "inputs" in item) {
    layoutReaction(body);
    linkEquation(body, item, db);
  }
  for (const a of body.querySelectorAll("a")) {
    const url = new URL(
      a.getAttribute("href")!,
      "https://local.invalid/" + canonical(path),
    );
    const target = decodeURIComponent(url.pathname.slice(1));
    if (url.origin === "https://local.invalid" && available.has(target)) {
      const linked = db.byPath.get(canonical(target));
      if (linked && "role" in linked) a.dataset.compound = linked.id;
      a.href = "#" + encodeURIComponent(canonical(target));
      a.onclick = (e) => {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) tab(target);
        else navigate(canonical(target));
      };
    } else if (target === "README.md") {
      const idx = Number(url.hash.match(/map-(\d+)/)?.[1] ?? 1) - 1;
      a.href = "#";
      a.onclick = (e) => {
        e.preventDefault();
        get("#atlas-tab").click();
        if (map.selectedIndex === idx) close();
        else {
          map.selectedIndex = idx;
          draw();
        }
      };
      a.dataset.map = String(idx);
    } else {
      a.target = "_blank";
      a.rel = "noopener";
    }
  }
  return body;
}
function tab(path: string) {
  const body = renderDoc(path);
  // Include related documents as local anchors in the standalone reading tab.
  const pages = [
    canonical(path),
    ...Object.keys(files).filter((p) => p !== canonical(path)),
  ];
  const html = pages
    .map((p, i) => {
      const el = i ? renderDoc(p) : body;
      el.id = p;
      el.hidden = i > 0;
      el.querySelectorAll("[data-map]").forEach((link) => {
        if (link.closest("li")) link.replaceWith(link.textContent ?? "");
        else {
          if (link.previousSibling?.textContent?.trim() === "·")
            link.previousSibling.remove();
          link.remove();
        }
      });
      return el.outerHTML;
    })
    .join("");
  const blob = new Blob(
    [
      `<!doctype html><html class="${document.documentElement.classList.contains("dark") ? "dark" : ""}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>代谢图谱</title><style>body{margin:5vh auto;padding:16px;max-width:680px;font:17px/1.9 system-ui;color:#173740}a{color:#08766c}blockquote{margin:0;padding:4px 16px;background:#e9f7f4}</style>`,
      "<style>body:has(> .reaction:not([hidden])){max-width:820px}</style>",
      "<style>" + structureStyle + themeStyle + "</style>",
      "<button disabled>返回</button>",
      html,
      `<script>
        ${zoomScript}
        const back=document.querySelector('button'), stack=[];
        let current=document.querySelector('article');
        function show(next){
          current.hidden=true;
          current=next;
          current.hidden=false;
          back.disabled=!stack.length;
          scrollTo(0,0);
        }
        back.onclick=()=>show(stack.pop());
        document.addEventListener('click',e=>{
          const a=e.target.closest('a');
          const href=a?.getAttribute('href');
          if(!href?.startsWith('#')) return;
          e.preventDefault();
          const next=document.getElementById(decodeURIComponent(href.slice(1)));
          if(next){ stack.push(current);show(next) }
        });
      <` + "/script>",
    ],
    { type: "text/html" },
  );
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
const groups = new Map<string, Element[]>();
setupSearch(files, db, (path) => {
  openDoc(path);
  if (!reading) {
    const target =
      selected.find(
        (el) => el.matches(".edgeLabel") && el.getBoundingClientRect().width,
      ) ?? selected[0];
    if (target) bubble.show(anchorFor(target));
    else bubble.clear();
  }
});
function openDoc(path: string, record = true, group?: Element[]) {
  select(group ?? groups.get(canonical(path)) ?? []);

  if (record && historyStack.at(-1) !== path) historyStack.push(path);
  get("#bubble article").replaceWith(renderDoc(path));
  get<HTMLButtonElement>("#back").disabled = historyStack.length < 2;
  get("#origin").onclick = () => tab(path);
  const entry = db.byPath.get(canonical(path));
  const shortcut = get<HTMLButtonElement>("#inspect");
  shortcut.hidden = !entry;
  shortcut.textContent = entry && "role" in entry ? "合成与用途" : "查看图鉴";
  shortcut.onclick = entry ? () => inspect(entry) : null;
  get("#reactions").setAttribute(
    "aria-pressed",
    String(path === "edges/README.md"),
  );
  get("#nodes").setAttribute(
    "aria-pressed",
    String(path === "nodes/README.md"),
  );
  panel.hidden = false;
  panel.scrollTop = 0;
  if (!group) bubble.place();
}
get("#back").onclick = () => {
  historyStack.pop();
  openDoc(historyStack.at(-1)!, false);
};
stage.onclick = (e) => {
  if (!(e.target as Element).closest(".node,.linked")) close();
};
get("#close").onclick = close;
document.onkeydown = (e) => {
  if (get("#atlas-panel").hidden || get("#atlas-chapter").hidden) return;
  if (e.key === "Escape" && !document.querySelector("dialog[open]")) close();
};
get("#plus").onclick = () => view?.zoom(1.25);
get("#minus").onclick = () => view?.zoom(0.8);
get("#reset").onclick = () => view?.reset();
new ResizeObserver(() => {
  if (stage.clientWidth && stage.clientHeight && view) view.resize();
}).observe(stage);

async function draw() {
  close();
  tip.hidden = true;
  map.disabled = ids.disabled = true;
  view?.destroy();
  view = undefined;
  stage.textContent = "正在绘制…";
  try {
    const { code, links, edges, hints } = parse(
      diagrams[map.value],
      ids.checked,
      available,
      aliases,
    );
    const { svg } = await mermaid.render("plot", code);
    stage.innerHTML = svg;
    const root = stage.querySelector("svg")!;
    themeDiagram(root);
    root.style.cssText = "width:100%;height:100%;display:block";
    const node = (id: string) =>
      root.querySelector('[id^="plot-flowchart-' + id + '-"].node');
    groups.clear();
    for (const [id, path] of links) {
      const doc = files[canonical(path)];
      if (!doc) throw Error("找不到文档 " + path);
      const ends = edges.get(id);
      const shape = ends
        ? root.querySelector<SVGPathElement>('path[id="plot-' + id + '"]')
        : node(id);
      if (!shape) throw Error("找不到图元 " + id);
      const group = [shape];
      const targets = [shape];
      if (ends) {
        for (const end of ends) {
          const n = node(end);
          if (n) group.push(n);
        }
        const hit = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        hit.setAttribute("d", shape.getAttribute("d")!);
        hit.classList.add("hit");
        shape.after(hit);
        targets.push(hit);
        const label = root.querySelector(
          'g.label[data-id="' + id + '"]',
        )?.parentElement;
        if (label) {
          targets.push(label);
          group.push(label);
        }
      }
      // A reaction may also have edges to by-products. Search should point
      // to the principal conversion, even when its aliases are drawn later.
      const key = canonical(path);
      if (path === key || !groups.has(key)) groups.set(key, group);
      const summary =
        hints.get(id) ||
        doc.match(/^>\s*(.+)/m)?.[1] ||
        doc.split("\n")[0].slice(2);
      function activate(e: MouseEvent | KeyboardEvent) {
        tip.hidden = true;
        if (e.ctrlKey || e.metaKey) tab(path);
        else {
          openDoc(path, true, group);
          bubble.show(
            anchorFor(
              e.currentTarget as Element,
              e instanceof MouseEvent ? e : undefined,
            ),
          );
        }
      }
      shape.setAttribute("tabindex", "0");
      shape.setAttribute("role", "link");
      shape.setAttribute("aria-label", doc.split("\n")[0].slice(2));
      shape.addEventListener("keydown", (event) => {
        const e = event as KeyboardEvent;
        if (e.key === "Enter") activate(e);
      });
      for (const el of targets) {
        el.classList.add("linked");
        el.setAttribute("data-doc", path);
        el.addEventListener("mouseenter", () => {
          group.forEach((item) => item.classList.add("hot"));
          tip.textContent = plainFormula(summary);
          tip.hidden = false;
        });
        el.addEventListener("mousemove", (event) => {
          const e = event as MouseEvent;
          tip.style.left =
            Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 10) + "px";
          tip.style.top =
            Math.min(e.clientY + 16, innerHeight - tip.offsetHeight - 10) +
            "px";
        });
        el.addEventListener("mouseleave", () => {
          group.forEach((item) => item.classList.remove("hot"));
          tip.hidden = true;
        });
        el.addEventListener("click", (event) => {
          event.stopPropagation();
          const e = event as MouseEvent;
          activate(e);
        });
      }
    }
    view = navigation(root, tip, bubble.place);
  } catch (e) {
    stage.textContent = String(e);
    console.error(e);
  } finally {
    map.disabled = ids.disabled = false;
  }
}
map.onchange = ids.onchange = draw;
let drawn = false;
function ensureDrawn() {
  if (drawn) return Promise.resolve();
  drawn = true;
  return draw();
}
setupWiki({
  stats: {
    diagrams: Object.keys(diagrams).length,
    compounds: data.compounds.length,
    reactions: data.reactions.length,
  },
  onRoute(page) {
    if (page === "atlas") {
      ensureDrawn().then(() => {
        if (location.hash === "#markdown") mode(true);
      });
    } else if (document.body.classList.contains("reading")) {
      close();
    }
  },
});
