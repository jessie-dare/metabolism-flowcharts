import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  symlinkSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { catalog } from "../renderer/catalog.ts";
import { plainFormula } from "../renderer/equation.ts";
import { parse } from "../renderer/parser.ts";
const { files, aliases } = catalog(".");
const available = new Set([...Object.keys(files), ...Object.keys(aliases)]);
const resolve = (p) => aliases[p] ?? p;
test("去掉所有 R 编号后每条边仍打开原来的反应，双向路径共享正文", () => {
  let count = 0;
  const reversible = new Set();
  const covered = new Set();
  for (const file of readdirSync("diagrams")) {
    const source = readFileSync("diagrams/" + file, "utf8");
    const graph = parse(source.replace(/\|R\d+\s*/g, "|"), false, available);
    const lines = source.split("\n");
    for (const [id, [a, b]] of graph.edges) {
      const line = lines[+id.slice(8)];
      const r = line.match(/R\d+/)[0];
      const p = graph.links.get(id);
      assert.ok(p?.startsWith("edges/"), line);
      assert.ok(files[resolve(p)].startsWith("# " + r + " "), p);
      covered.add(r);
      assert.equal(resolve("reactions/" + r + ".md"), resolve(p));
      if (line.includes("<-->")) {
        const reverse =
          "edges/" + graph.nodes.get(b) + "--" + graph.nodes.get(a) + ".md";
        assert.equal(resolve(p), resolve(reverse));
        reversible.add([p, reverse].sort().join("|"));
      }
      count++;
    }
    for (const [id, name] of graph.nodes)
      assert.equal(graph.links.get(id), "nodes/" + name + ".md");
  }
  console.log(count, "条连线", reversible.size, "组可逆关系");
  assert.equal(count, 134);
  assert.equal(covered.size, 64);
  assert.notEqual(
    resolve("edges/葡萄糖--葡萄糖-6-磷酸.md"),
    resolve("edges/葡萄糖-6-磷酸--葡萄糖.md"),
  );
});
test("中文显式链接优先，缺失普通文档仍可绘图", () => {
  const src =
    'flowchart TD\n A["柠檬酸 6C"] e@--> B["异柠檬酸 6C"]\n B --> X\n %% @link e ./edges/其他--反应.md\n %% @tooltip e "摘要"';
  const graph = parse(src, false, available);
  assert.equal(graph.links.get("e"), "edges/其他--反应.md");
  assert.equal(graph.hints.get("e"), "摘要");
  assert.ok(graph.code.includes("B --> X"));
  assert.throws(() => parse("%% @link a ../../secret.md"));
});
test("正文、节点索引及 README 的 Markdown 链接有效", () => {
  for (const [p, doc] of Object.entries({
    ...files,
    "README.md": readFileSync("README.md", "utf8"),
  })) {
    for (const m of doc.matchAll(/\]\(([^)#]+\.md)(?:#[^)]*)?\)/g)) {
      const target = decodeURIComponent(
        new URL(m[1], "https://local.invalid/" + p).pathname.slice(1),
      );
      assert.ok(
        available.has(target) ||
          target === "README.md" ||
          target.startsWith("renderer/"),
        p + " → " + target,
      );
    }
  }
});
test("拒绝断链、循环和目录逃逸，支持 Git 将软链接检出为文本", () => {
  const dir = mkdtempSync("./.test-");
  try {
    mkdirSync(dir + "/edges");
    writeFileSync(dir + "/edges/A.md", "B.md");
    assert.throws(() => catalog(dir), /失效/);
    writeFileSync(dir + "/edges/B.md", "A.md");
    assert.throws(() => catalog(dir), /循环/);
    writeFileSync(dir + "/edges/B.md", "# B");
    assert.equal(catalog(dir).aliases["edges/A.md"], "edges/B.md");
    symlinkSync("../../README.md", dir + "/edges/C.md");
    assert.throws(() => catalog(dir), /非法/);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("每篇反应和节点正文均有可访问的结构图", () => {
  const docs = Object.entries(files).filter(([p]) => !p.endsWith("/README.md"));
  assert.equal(docs.length, 137);
  for (const [path, source] of docs) {
    const figures = [...source.matchAll(/!\[([^\]]+)\]\(\.\.\/(assets\/structures\/[\w-]+\.svg)\)/g)];
    assert.ok(figures.length, path);
    for (const [, alt, asset] of figures) {
      assert.match(readFileSync(asset, "utf8"), /<svg /, alt);
    }
  }
});

test("反应和节点都有课件页码，只有节点保留独立的结构图小节", () => {
  for (const [path, source] of Object.entries(files)) {
    if (path.endsWith("/README.md")) continue;
    assert.match(source, /^- 《.+》第 [0-9、–]+ 页/m, path);
    if (path.startsWith("nodes/")) {
      assert.equal(source.match(/^## 结构示意$/gm)?.length, 1, path);
      continue;
    }
    assert.doesNotMatch(source, /结构示意|\/co2\.svg/i, path);
    const quote = source.match(/^## 反应与碳流\n\n((?:>.*\n)+)/m)?.[1];
    assert.ok(quote?.match(/[→⇌]/), path);
    assert.match(quote, /!\[.+?\]\(\.\.\/assets\/structures\//, path);
    assert.doesNotMatch(source.replace(quote, ""), /!\[/, path);
    assert.doesNotMatch(plainFormula(quote), /!\[|\.svg/, path);
  }
  assert.match(files["nodes/CO₂.md"], /co2\.svg/);
});

test("反应式保留系数、方向和中间体，悬浮与搜索使用图注还原文字", () => {
  const reaction = (id) => files[resolve("reactions/" + id + ".md")];
  const formula = (id) => plainFormula(reaction(id).match(/^> (.+)/m)[1]);
  assert.equal(formula("R17"), "丙酮酸 + CoA-SH + NAD⁺ → 乙酰CoA + CO₂ + NADH + H⁺");
  assert.equal(formula("R21"), "柠檬酸 ⇌ 顺乌头酸 ⇌ 异柠檬酸");
  assert.match(formula("R41"), /\+ 7 CO₂$/);
  assert.match(reaction("R16"), /lactone\.svg.*→.*pg6\.svg/);
  assert.match(reaction("R30"), /pa\.svg.*→.*dag\.svg/);
  assert.match(reaction("R04"), /fbp-ring\.svg/);
  assert.match(reaction("R06"), /fbp\.svg/);
  assert.match(reaction("R51"), /mm\.svg[\s\S]*mml\.svg/);
  assert.match(reaction("R57"), /gradient\.svg/);
});
