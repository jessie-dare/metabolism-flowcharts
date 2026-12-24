import test from "node:test";
import assert from "node:assert/strict";
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { catalog } from "../renderer/catalog.ts";
import { indexDatabase } from "../renderer/database/index.ts";
import { parse } from "../renderer/parser.ts";
import { calculate } from "../renderer/tree/model.ts";

const previews = new Map();
const { files, aliases, data } = catalog(".", previews);
const db = indexDatabase(data);

test("每个条目只有一个普通文件，所有旧入口指向同一份正文", () => {
  assert.equal(db.byPath.size, data.compounds.length + data.reactions.length);
  assert.equal(previews.size, db.byPath.size + 2);
  for (const [path, item] of db.byPath) {
    assert.ok(lstatSync(path).isFile(), path);
    assert.match(readFileSync(path, "utf8"), /^---\r?\n/);
    assert.ok(files[path].startsWith("# "));
    assert.doesNotMatch(files[path], /atlas:generated/);
    if ("role" in item) {
      for (const name of [item.name, ...item.aliases])
        assert.equal(aliases["nodes/" + name + ".md"], path);
    } else assert.equal(aliases["reactions/" + item.id + ".md"], path);
  }
  for (const folder of ["edges", "nodes", "reactions"]) {
    for (const name of readdirSync(folder)) {
      const path = folder + "/" + name;
      if (!path.endsWith(".md") || !aliases[path]) continue;
      if (lstatSync(path).isSymbolicLink())
        assert.deepEqual(readFileSync(path), readFileSync(aliases[path]), path);
      if (name === "README.md") assert.equal(aliases[path], "edges/README.md");
      else assert.ok(!files[path] && db.byPath.has(aliases[path]), path);
    }
  }
  assert.equal(aliases["nodes/胞质乙酰CoA.md"], aliases["nodes/乙酰CoA.md"]);
  assert.equal(
    aliases["edges/乙酰CoA--柠檬酸.md"],
    aliases["edges/草酰乙酸--柠檬酸.md"],
  );
});

test("原有 64 篇说明涵盖 45 个步骤、3 个净反应和 16 篇概述，保留合成树原有的 62 个方向", () => {
  const original = data.reactions.filter(
    (r) => /^R\d\d$/.test(r.id) && +r.id.slice(1) <= 64,
  );
  assert.deepEqual(
    original.map((r) => r.id),
    Array.from({ length: 64 }, (_, i) => "R" + String(i + 1).padStart(2, "0")),
  );
  for (const [kind, n] of Object.entries({ step: 45, net: 3, overview: 16 }))
    assert.equal(original.filter((r) => r.kind === kind).length, n);
  assert.equal(original.filter(db.canPlan).length, 43);
  assert.equal(
    [...db.directions.values()].filter(
      (d) => original.includes(d.reaction) && d.canPlan,
    ).length,
    62,
  );
  for (const r of data.reactions) {
    assert.equal(db.directions.has(r.id), r.kind !== "overview");
    assert.equal(db.directions.has(r.id + "-"), r.reversible);
    for (const term of r.inputs.concat(r.outputs))
      assert.ok(db.get(term.compound));
  }
  for (const d of db.directions.values()) {
    for (const id of Object.keys(d.inputs))
      assert.ok(db.relations.get(id).uses.includes(d));
    for (const id of Object.keys(d.outputs))
      assert.ok(db.relations.get(id).sources.includes(d));
  }
  const initial = indexDatabase({
    compounds: data.compounds,
    reactions: original,
  });
  const citrate = initial.relations.get("citrate");
  assert.deepEqual(
    citrate.sources.map((r) => r.key),
    ["R20", "R21-"],
  );
  assert.deepEqual(
    citrate.uses.map((r) => r.key),
    ["R21"],
  );
  assert.ok(citrate.references.some((r) => r.id === "R62"));
  assert.deepEqual(initial.relations.get("cis-aconitate").sources, []);
  assert.ok(db.relations.get("atp").sources.some((d) => d.id === "R58"));
  assert.ok(!db.targets.some((c) => c.role !== "metabolite"));
});

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "atlas-db-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of ["database/compounds", "database/reactions", "diagrams"])
    mkdirSync(join(root, dir), { recursive: true });
  const write = (path, content) => writeFileSync(join(root, path), content);
  const doc = (meta, body = "") => "---\n" + meta + "\n---\n" + body + "\n";
  const compound = (id, name, more = "") =>
    doc(
      "id: " + id + "\nname: " + name + "\ncategory: 示例" + more,
      "手写的说明",
    );
  const reaction = "database/reactions/新反应.md";
  const fields = [
    "id: R100",
    "name: 示例反应",
    "enzyme: 示例酶",
    "reversible: true",
    "inputs:",
    "  - {compound: a, amount: 2}",
    "  - {compound: aux, amount: 1}",
    "outputs:",
    "  - {compound: b, amount: 3}",
  ].join("\n");
  write("database/compounds/甲.md", compound("a", "甲", "\naliases: [甲别名]"));
  write("database/compounds/乙.md", compound("b", "乙"));
  write("database/compounds/丙.md", compound("aux", "丙", "\nrole: cofactor"));
  const body =
    "# 曾用名\n\n<!-- atlas:generated -->\n过期的计量式\n<!-- /atlas:generated -->\n\n手写的反应说明\n\n## 课件依据\n\n- 《示例》第 3 页";
  write(reaction, doc(fields, body));
  write("diagrams/01.mmd", 'flowchart TD\n A["甲别名"] -->|R100| B["乙"]');
  return { root, write, doc, compound, reaction, fields, body };
}

test("只添加 Markdown 即可生成双向查询、课件、连线和精确数量，更换名称与文件名不影响 ID 引用", (t) => {
  const { root, write, doc, compound, reaction, fields, body } = fixture(t);
  const output = new Map();
  const first = catalog(root, output);
  assert.equal(first.aliases["nodes/甲别名.md"], "database/compounds/甲.md");
  assert.equal(first.aliases["reactions/R100.md"], reaction);
  assert.match(first.files[reaction], /2 甲 \+ 丙 ⇌ 3 乙/);
  assert.match(first.files[reaction], /甲别名 → 乙/);
  assert.match(first.files[reaction], /手写的反应说明/);
  assert.doesNotMatch(first.files[reaction], /过期|曾用名/);
  assert.match(first.files["database/compounds/甲.md"], /《示例》第 3 页/);
  assert.match(first.files["database/compounds/乙.md"], /生成与消耗/);
  for (const [path, text] of output)
    if (path.startsWith("database/")) write(path, text);
  const again = new Map();
  catalog(root, again);
  assert.deepEqual(again, output);
  const tree = {
    compound: "b",
    amount: "1/2",
    rounds: 1,
    sources: [{ id: 1, parent: 0, compound: "b", amount: "1/2", key: "R100" }],
  };
  const initial = indexDatabase(first.data);
  const result = calculate(tree, initial);
  assert.equal(String(result.ledger.get("a").input), "1/3");
  assert.equal(String(result.ledger.get("aux").input), "1/6");
  assert.deepEqual(
    result.needs.map((d) => d.compound),
    ["b", "a"],
  );
  assert.deepEqual(initial.directions.get("R100-").inputs, { b: 3 });
  assert.equal(initial.relations.get("a").sources[0].key, "R100-");
  assert.match(initial.keywords(initial.reactions[0]), /甲别名/);
  renameSync(
    join(root, "database/compounds/甲.md"),
    join(root, "database/compounds/新 名.md"),
  );
  write(
    "database/compounds/新 名.md",
    compound("a", "甲更名", "\naliases: [甲别名]"),
  );
  write(
    reaction,
    doc(
      fields.replace("amount: 2", "amount: 4").replace("true", "false"),
      body.replace("3 页", "7 页"),
    ),
  );
  const second = catalog(root);
  const revised = indexDatabase(second.data);
  assert.equal(String(calculate(tree, revised).ledger.get("a").input), "2/3");
  assert.deepEqual(revised.relations.get("a").sources, []);
  assert.match(second.files[reaction], /4 甲更名 \+ 丙 → 3 乙/);
  assert.match(second.files[reaction], /新%20名\.md/);
  assert.match(second.files["database/compounds/乙.md"], /《示例》第 7 页/);
});

test("新编号区分同一对底物和产物的不同反应，显式文档优先", () => {
  const source = 'flowchart TD\n A["柠檬酸"] step@-->|R20| B["异柠檬酸"]';
  const available = new Set([...Object.keys(files), ...Object.keys(aliases)]);
  const automatic = parse(source, false, available, aliases);
  assert.equal(
    aliases[automatic.links.get("step")],
    aliases["reactions/R20.md"],
  );
  const explicit = aliases["reactions/R21.md"];
  assert.equal(
    parse(
      source + "\n %% @link step " + explicit,
      false,
      available,
      aliases,
    ).links.get("step"),
    explicit,
  );
});

test("数据校验指出出错文件，拒绝无效系数、缺少物质、重复引用和概述误用", (t) => {
  const { root, write, doc, reaction, fields } = fixture(t);
  for (const [replacement, issue] of [
    [fields.replace("amount: 2", "amount: 0"), /正整数/],
    [fields.replace("amount: 2", "amount: 1.5"), /正整数/],
    [
      fields.replace("compound: aux", "compound: missing"),
      /未知化合物 missing/,
    ],
    [fields.replace("compound: aux", "compound: a"), /重复物质 a/],
    [fields.replace("amount: 2", "amount: 2, form: open"), /开链/],
    [fields.replace("true", "yes"), /reversible/],
    [fields + "\nkind: overview", /概述/],
    [fields + "\nrelated: [b]", /重复关联 b/],
    [fields + "\nproduct: 甲", /未知字段 product/],
    [fields + "\nname: 新名称", /unique/i],
  ]) {
    write(reaction, doc(replacement));
    assert.throws(
      () => catalog(root),
      (error) => error.message.includes(reaction) && issue.test(error.message),
      replacement,
    );
  }
  write(reaction, doc(fields, "<!-- atlas:generated -->\n未闭合"));
  assert.throws(() => catalog(root), /未闭合/);
  write(
    reaction,
    doc(
      fields,
      "<!-- atlas:generated -->\n<!-- atlas:generated -->\n<!-- \/atlas:generated -->",
    ),
  );
  assert.throws(() => catalog(root), /嵌套/);
});

test("拒绝重复 ID、名称别名冲突、缺图和数据库里的软链接", (t) => {
  const { root, write, compound } = fixture(t);
  const path = "database/compounds/重复.md";
  write(path, compound("a", "丁"));
  assert.throws(() => catalog(root), /重复 ID a/);
  write(path, compound("d", "甲别名"));
  assert.throws(() => catalog(root), /重复名称或别名/);
  write(path, compound("d", "丁", "\nstructure: ../secret.svg"));
  assert.throws(() => catalog(root), /无效或不存在的结构图/);
  write(path, compound("d", "丁", "\nstructure: missing.svg"));
  assert.throws(() => catalog(root), /无效或不存在的结构图/);
  rmSync(join(root, path));
  symlinkSync("甲.md", join(root, path));
  assert.throws(() => catalog(root), /普通 Markdown/);
});
