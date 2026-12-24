import { el } from "./dom.ts";
import "./wiki.css";

export type WikiPageKind = "atlas" | "placeholder";

export type WikiPage = {
  id: string;
  title: string;
  summary: string;
  kind: WikiPageKind;
  topics?: string[];
};

export type WikiChapter = {
  id: string;
  title: string;
  summary: string;
  pages: WikiPage[];
};

export type WikiStats = {
  diagrams: number;
  compounds: number;
  reactions: number;
};

export type WikiOptions = {
  stats: WikiStats;
  onRoute?: (pageId: string) => void;
};

export const wikiChapters: WikiChapter[] = [
  {
    id: "atlas",
    title: "代谢图谱",
    summary: "交互式通路图、合成树与化合物图鉴",
    pages: [
      {
        id: "atlas",
        title: "交互图谱",
        summary: "在一个页面中切换代谢流程图、合成树与图鉴。",
        kind: "atlas",
        topics: ["五大代谢途径", "反应计量与合成树", "化合物与反应图鉴"],
      },
    ],
  },
  {
    id: "sugar",
    title: "糖代谢",
    summary: "糖酵解、糖异生、糖原与磷酸戊糖途径",
    pages: [
      {
        id: "glycolysis",
        title: "糖酵解与糖异生",
        summary: "十步糖酵解与三个不可逆步骤的绕行。",
        kind: "placeholder",
        topics: ["己糖激酶、PFK-1 与丙酮酸激酶", "糖异生的四个绕行反应", "碳数与 ATP 收支"],
      },
      {
        id: "pentose-phosphate",
        title: "磷酸戊糖途径",
        summary: "NADPH 与核糖-5-磷酸的生成。",
        kind: "placeholder",
        topics: ["氧化阶段与非氧化阶段", "核苷酸合成的原料来源"],
      },
      {
        id: "glycogen",
        title: "糖原代谢",
        summary: "糖原的合成与分解。",
        kind: "placeholder",
        topics: ["糖原合酶与磷酸化酶", "葡萄糖-1-磷酸与 UDP-葡萄糖"],
      },
    ],
  },
  {
    id: "lipid",
    title: "脂质代谢",
    summary: "脂肪酸、甘油三酯与酮体",
    pages: [
      {
        id: "fatty-acid",
        title: "脂肪酸 β-氧化与合成",
        summary: "碳链的逐轮降解与延长。",
        kind: "placeholder",
        topics: ["脂酰CoA 的跨膜转运", "β-氧化四步反应", "丙二酰CoA 与脂肪酸合酶"],
      },
      {
        id: "ketone",
        title: "酮体代谢",
        summary: "乙酰乙酸、β-羟丁酸与丙酮。",
        kind: "placeholder",
        topics: ["HMG-CoA 的生成与裂解", "酮体的肝外利用"],
      },
    ],
  },
  {
    id: "amino",
    title: "氨基酸代谢",
    summary: "氨基酸碳骨架的七大入口",
    pages: [
      {
        id: "amino-entry",
        title: "氨基酸代谢入口",
        summary: "进入丙酮酸、乙酰CoA 与三羧酸循环中间物。",
        kind: "placeholder",
        topics: ["生糖与生酮氨基酸", "转氨基与联合脱氨基", "七类碳骨架去向"],
      },
    ],
  },
  {
    id: "energy",
    title: "能量代谢",
    summary: "三羧酸循环与氧化磷酸化",
    pages: [
      {
        id: "tca",
        title: "三羧酸循环",
        summary: "乙酰CoA 的彻底氧化与碳收支。",
        kind: "placeholder",
        topics: ["八步循环反应", "ATP / GTP 与还原当量收支"],
      },
      {
        id: "respiration",
        title: "呼吸链与氧化磷酸化",
        summary: "NADH、FADH₂ 与质子电化学梯度。",
        kind: "placeholder",
        topics: ["复合体 I–IV", "ATP 合酶与化学渗透偶联"],
      },
    ],
  },
];

function findPage(id: string) {
  for (const chapter of wikiChapters) {
    const page = chapter.pages.find((item) => item.id === id);
    if (page) return { chapter, page };
  }
  return undefined;
}

function parseHash(hash: string) {
  if (hash === "#markdown") return "atlas";
  if (!hash.startsWith("#/")) return "home";
  const path = decodeURIComponent(hash.slice(2).split("?")[0]).replace(/\/+$/, "");
  if (!path || path === "home") return "home";
  if (path === "atlas") return "atlas";
  const match = path.match(/^page\/(.+)$/);
  if (match && findPage(match[1])) return match[1];
  return "home";
}

function chevron() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "m6 9 6 6 6-6");
  svg.append(path);
  return svg;
}

function statusLabel(page: WikiPage) {
  return page.kind === "atlas" ? "已上线" : "规划中";
}

function pageHref(page: WikiPage) {
  return page.kind === "atlas" ? "#/atlas" : "#/page/" + page.id;
}

function renderSidebar(nav: HTMLElement) {
  const head = el("div", "wiki-sidebar-head");
  head.append(el("span", "wiki-sidebar-title", "章节目录"));
  head.append(el("span", "wiki-sidebar-note", wikiChapters.length + " 章"));
  nav.append(head);

  const home = el("a", "wiki-home-link");
  home.href = "#/";
  home.dataset.page = "home";
  home.innerHTML =
    '<span class="wiki-home-mark" aria-hidden="true">⌂</span><span>首页</span>';
  nav.append(home);

  for (const chapter of wikiChapters) {
    const section = el("section", "wiki-chapter");
    section.dataset.chapter = chapter.id;
    const toggle = el("button", "wiki-chapter-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "true");
    toggle.append(el("span", "wiki-chapter-name", chapter.title));
    toggle.append(el("span", "wiki-chapter-count", String(chapter.pages.length)));
    toggle.append(chevron());
    toggle.onclick = () => {
      const collapsed = section.classList.toggle("collapsed");
      toggle.setAttribute("aria-expanded", String(!collapsed));
    };
    section.append(toggle);
    const list = el("ul", "wiki-chapter-pages");
    for (const page of chapter.pages) {
      const item = el("li");
      const link = el("a", "wiki-page-link");
      link.href = pageHref(page);
      link.dataset.page = page.id;
      link.title = page.summary;
      link.append(el("span", "wiki-page-title", page.title));
      link.append(el("span", "wiki-page-status", statusLabel(page)));
      item.append(link);
      list.append(item);
    }
    section.append(list);
    nav.append(section);
  }

  const foot = el("div", "wiki-sidebar-foot");
  foot.innerHTML =
    '<span>离线单页构建</span><span>数据来自 database/</span>';
  nav.append(foot);
}

function renderHome(stats: WikiStats) {
  const cards = wikiChapters
    .map((chapter, index) => {
      const page = chapter.pages[0];
      const online = chapter.pages.some((item) => item.kind === "atlas");
      const href = online ? "#/atlas" : pageHref(page);
      return (
        '<a class="wiki-card" href="' +
        href +
        '">' +
        '<div class="wiki-card-top"><span class="wiki-card-index">' +
        String(index + 1).padStart(2, "0") +
        '</span><span class="wiki-tag ' +
        (online ? "online" : "planned") +
        '">' +
        (online ? "已上线" : "规划中") +
        "</span></div>" +
        "<h3>" +
        chapter.title +
        "</h3>" +
        "<p>" +
        chapter.summary +
        "</p>" +
        '<span class="wiki-card-meta">' +
        chapter.pages.length +
        " 个子章节 <span aria-hidden=\"true\">→</span></span>" +
        "</a>"
      );
    })
    .join("");

  return (
    '<div class="wiki-home">' +
    '<section class="wiki-hero">' +
    '<p class="wiki-eyebrow">学科小 Wiki</p>' +
    "<h1>代谢图谱</h1>" +
    '<p class="wiki-lead">从一分子葡萄糖出发，追踪碳骨架如何在糖、脂肪和氨基酸代谢之间流动。</p>' +
    '<div class="wiki-actions">' +
    '<a class="wiki-btn primary" href="#/atlas">进入交互图谱 <span aria-hidden="true">→</span></a>' +
    '<a class="wiki-btn" href="#/page/glycolysis">浏览章节内容</a>' +
    "</div>" +
    '<dl class="wiki-stats">' +
    "<div><dt>" + stats.diagrams + "</dt><dd>张流程图</dd></div>" +
    "<div><dt>" + stats.compounds + "</dt><dd>个化合物</dd></div>" +
    "<div><dt>" + stats.reactions + "</dt><dd>篇反应文档</dd></div>" +
    "<div><dt>3</dt><dd>个交互工具</dd></div>" +
    "</dl>" +
    "</section>" +
    '<section class="wiki-section">' +
    '<div class="wiki-section-head"><h2>章节导航</h2><p>按代谢主题组织的章节框架，当前开放的交互图谱位于「代谢图谱」章节。</p></div>' +
    '<div class="wiki-cards">' + cards + "</div>" +
    "</section>" +
    '<section class="wiki-section">' +
    '<div class="wiki-section-head"><h2>已开放章节</h2></div>' +
    '<div class="wiki-live-card">' +
    '<div><span class="wiki-tag online">已上线</span><h3>代谢图谱 · 交互图谱</h3>' +
    "<p>在同一页面中切换「代谢流程图」「合成树」「图鉴」三个工具，点击节点、箭头或酶名查看反应文档。</p></div>" +
    '<a class="wiki-btn primary" href="#/atlas">打开</a>' +
    "</div>" +
    "</section>" +
    "</div>"
  );
}

function renderPlaceholder(chapter: WikiChapter, page: WikiPage) {
  const topics = (page.topics ?? [])
    .map((topic) => "<li>" + topic + "</li>")
    .join("");
  return (
    '<article class="wiki-article">' +
    '<p class="wiki-eyebrow">' + chapter.title + "</p>" +
    "<h1>" + page.title + "</h1>" +
    '<p class="wiki-lead">' + page.summary + "</p>" +
    '<div class="wiki-callout">' +
    '<span class="wiki-tag planned">规划中</span>' +
    "<div><strong>本页内容正在整理</strong><p>章节框架已经就位，后续会在这里补充知识点、反应路径和课件依据。</p></div>" +
    "</div>" +
    (topics
      ? '<section class="wiki-topics"><h2>计划涵盖</h2><ul>' + topics + "</ul></section>"
      : "") +
    '<section class="wiki-related">' +
    "<h2>先看交互图谱</h2>" +
    "<p>当前已开放「代谢图谱」章节，可在其中查看流程图、图鉴与合成树。</p>" +
    '<a class="wiki-btn primary" href="#/atlas">进入交互图谱</a>' +
    "</section>" +
    "</article>"
  );
}

export function setupWiki({ stats, onRoute }: WikiOptions) {
  const nav = document.getElementById("wiki-nav")!;
  const pageView = document.getElementById("wiki-page")!;
  const atlasView = document.getElementById("atlas-chapter")!;
  const crumb = document.getElementById("wiki-crumb")!;
  const sidebar = document.getElementById("wiki-sidebar")!;
  const backdrop = document.getElementById("wiki-backdrop")!;
  const menu = document.getElementById("wiki-menu") as HTMLButtonElement | null;

  renderSidebar(nav);

  function setMenu(open: boolean) {
    sidebar.classList.toggle("open", open);
    backdrop.hidden = !open;
    menu?.setAttribute("aria-expanded", String(open));
  }
  menu?.addEventListener("click", () => {
    setMenu(!sidebar.classList.contains("open"));
  });
  backdrop.addEventListener("click", () => setMenu(false));
  nav.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("open"))
      setMenu(false);
  });
  matchMedia("(min-width: 1025px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });

  let current = "";

  function show(pageId: string) {
    const home = pageId === "home";
    const found = home ? undefined : findPage(pageId);
    const page = found?.page;
    const showAtlas = page?.kind === "atlas";
    current = pageId;
    document.body.dataset.wikiRoute = pageId;

    for (const link of nav.querySelectorAll<HTMLAnchorElement>("a[data-page]")) {
      if (link.dataset.page === pageId) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }

    if (found) {
      const section = nav.querySelector(
        '.wiki-chapter[data-chapter="' + found.chapter.id + '"]',
      );
      if (section?.classList.contains("collapsed")) {
        section.classList.remove("collapsed");
        section
          .querySelector(".wiki-chapter-toggle")
          ?.setAttribute("aria-expanded", "true");
      }
    }

    if (showAtlas) {
      pageView.hidden = true;
      pageView.replaceChildren();
      atlasView.hidden = false;
      crumb.innerHTML =
        '<span>' + found!.chapter.title + '</span><span class="wiki-crumb-sep">/</span><strong>' + page!.title + "</strong>";
    } else {
      atlasView.hidden = true;
      pageView.hidden = false;
      if (found) {
        pageView.innerHTML = renderPlaceholder(found.chapter, found.page);
        crumb.innerHTML =
          '<span>' + found.chapter.title + '</span><span class="wiki-crumb-sep">/</span><strong>' + found.page.title + "</strong>";
      } else {
        pageView.innerHTML = renderHome(stats);
        crumb.innerHTML = "<strong>首页</strong>";
      }
    }
    onRoute?.(pageId);
  }

  window.addEventListener("hashchange", () => {
    const hash = location.hash;
    if (hash && hash !== "#markdown" && !hash.startsWith("#/")) return;
    show(parseHash(hash));
  });

  show(parseHash(location.hash));

  return {
    current: () => current,
    show: (pageId: string) => {
      const found = findPage(pageId);
      if (!found) return;
      location.hash = found.page.kind === "atlas" ? "#/atlas" : "#/page/" + pageId;
    },
  };
}
