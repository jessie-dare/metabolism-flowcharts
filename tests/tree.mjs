import test from "node:test";
import assert from "node:assert/strict";
import {
  calculate as evaluateTree,
  qty,
  resize,
  remove,
} from "../renderer/tree/model.ts";
import { catalog } from "../renderer/catalog.ts";
import { indexDatabase } from "../renderer/database/index.ts";
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";

const db = indexDatabase(catalog(".").data);
const calculate = (t) => evaluateTree(t, db);
const targets = db.targets.map((c) => c.id);
const reactions = Array.from(db.directions.values()).filter((d) => d.canPlan);
const tree = (compound, amount = "1") => ({
  compound,
  amount,
  rounds: 1,
  sources: [],
});
function add(t, parent, compound, key, amount = "1", from) {
  const id = t.sources.length + 1;
  t.sources.push({ id, parent, compound, key, amount, from });
  return id;
}
test("计量库每个方向均可按产物缩放，辅酶不作为目标", () => {
  assert(!targets.includes("atp"));
  for (const r of reactions) {
    for (const compound of targets.filter((n) => r.outputs[n])) {
      const t = tree(compound);
      add(t, 0, compound, r.key);
      const z = calculate(t);
      assert.equal(String(z.ledger.get(compound).output), "1");
      assert.equal(z.needs[0].gap.n, 0n);
    }
  }
  assert.equal(String(qty("1/3").times(3)), "1");
  assert.equal(qty("0.5").format(true), "0.5");
  for (const bad of ["1/0", "-1", "0", "", "Infinity"])
    assert.throws(() => qty(bad));
});
test("柠檬酸两条分支、精确缩放及删除", () => {
  const t = tree("citrate", "2");
  add(t, 0, t.compound, "R20", "2");
  add(t, 1, "acetyl-coa", "R17", "2");
  add(t, 1, "oxaloacetate", "R18", "2");
  const z = calculate(t);
  assert.equal(String(z.ledger.get("pyruvate").input), "4");
  assert.equal(String(z.ledger.get("atp").input), "2");
  resize(t, 0, "1/3");
  assert.equal(String(calculate(t).ledger.get("pyruvate").input), "2/3");
  remove(t, 1);
  assert.equal(t.sources.length, 0);
});
test("副产物显式分配，不重复计量，防止透支", () => {
  const t = tree("glyceraldehyde-3-phosphate", "2");
  add(t, 0, t.compound, "R06");
  add(t, 0, t.compound, "R07");
  add(t, 2, "dihydroxyacetone-phosphate", undefined, "1", 1);
  const z = calculate(t);
  assert.equal(String(z.ledger.get("fructose-1-6-bisphosphate").input), "1");
  assert.equal(z.needs.find((d) => d.parent === 2).gap.n, 0n);
  assert(!z.links[0].cycle);
  resize(t, 3, "2");
  assert.throws(() => calculate(t), /超额/);
  remove(t, 1);
  assert.equal(t.sources.length, 1);
});
test("三羧酸循环再生不计入净产出", () => {
  const t = tree("oxaloacetate");
  let parent = 0;
  for (let i = 27; i >= 20; i--) {
    const d = calculate(t).needs.find(
      (d) => d.parent === parent && d.compound !== "acetyl-coa",
    );
    parent = add(t, parent, d.compound, "R" + i);
  }
  add(t, parent, t.compound, undefined, "1", 1);
  t.rounds = 3;
  const z = calculate(t);
  assert(z.links[0].cycle);
  assert.equal(z.needs[0].supplied.n, 0n);
  assert.equal(String(z.ledger.get("acetyl-coa").input), "3");
  assert.equal(String(z.ledger.get("oxaloacetate").output), "3");
  assert.equal(String(z.ledger.get("oxaloacetate").input), "3");
  assert.equal(String(z.ledger.get("carbon-dioxide").output), "6");
});
test("离线合成树交互与移动端", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(3500);
    await p.setContent(
      readFileSync(new URL("../dist/index.html", import.meta.url), "utf8"),
    );
    await p.locator('.wiki-page-link[data-page="atlas"]').click();
    await p.waitForFunction(() => document.body.dataset.wikiRoute === "atlas");
    await p.waitForSelector("#map:enabled");
    const click = (selector) => p.locator(selector).first().click();
    const select = (label) =>
      p
        .locator(".tr-modal .tr-choice")
        .filter({ hasText: label })
        .first()
        .click();
    const card = (name) =>
      p.locator(".tr-card").filter({ hasText: name }).first().click();
    await click("#tree-tab");
    await click(".tr-start");
    await p.fill(".tr-field input", "2");
    await select(/^柠檬酸$/);
    await card("柠檬酸");
    await select("R20");
    await card("乙酰CoA");
    await select("R17");
    await card("草酰乙酸");
    await select("R18");
    assert.match(await p.innerText(".tr-stats"), /丙酮酸\s*4/);
    await click("#atlas-tab");
    await click("#tree-tab");
    await p.setViewportSize({ width: 375, height: 740 });
    await click(".tr-controls button:nth-child(2)");
    await click(".tr-bar button:first-child");
    assert.equal(await p.locator(".tr-step").count(), 2);
    await click(".tr-bar button:nth-child(2)");
    assert.equal(await p.locator(".tr-step").count(), 3);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= 375));
    await p.locator(".tr-bar").getByText("清空").click();
    await click(".tr-start");
    await p.fill(".tr-field input", "2");
    await select(/^甘油醛-3-磷酸$/);
    await card("甘油醛");
    await p.fill(".tr-field input", "1");
    await select("R06");
    await card("甘油醛");
    await select("R07");
    await card("磷酸二羟丙酮");
    await select("分配已有副产物");
    assert.match(await p.innerText(".tr-stats"), /果糖-1,6-二磷酸\s*1/);
    await p.locator(".tr-bar").getByText("清空").click();
    await click(".tr-start");
    await select(/^草酰乙酸$/);
    for (let i = 27; i >= 20; i--) {
      await p.locator(".tr-card").last().click();
      await select("R" + i);
    }
    await p.locator(".tr-card").last().click();
    await select("闭合循环");
    await p
      .locator(".tr-stats")
      .getByText(/循环投入/)
      .click();
    await p.fill(".tr-field input", "3");
    await click(".tr-primary");
    assert.match(await p.innerText(".tr-stats"), /启动 1，再生 3/);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("混合来源保留其他分配量，超额与缺口可定位", () => {
  const t = tree("pyruvate", "4");
  add(t, 0, t.compound, "R12", "2");
  add(t, 0, t.compound, "R13-");
  add(t, 0, t.compound, "R47");
  assert.equal(calculate(t).needs[0].gap.n, 0n);
  resize(t, 1, "1/2");
  assert.equal(String(calculate(t).needs[0].gap), "3/2");
  assert.equal(t.sources[1].amount, "1");
  resize(t, 1, "3");
  assert.equal(String(calculate(t).needs[0].gap), "-1");
});
