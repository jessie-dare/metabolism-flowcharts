import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "../renderer/parser.ts";
import {catalog} from "../renderer/catalog.ts";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 840 },
  });
  page.on("pageerror", console.error);
  page.on("console", (msg) => {
    if (msg.type() === "error") console.log(msg.text().slice(0, 300));
  });
  page.setDefaultTimeout(4000);
  await page.setContent(
    readFileSync(new URL("../dist/index.html", import.meta.url), "utf8"),
  );
  assert.ok(await page.locator("#wiki-page").isVisible());
  assert.equal(await page.locator("#atlas-chapter").isVisible(), false);
  await page.selectOption("#theme", "dark");
  assert.equal(
    await page
      .locator(".wiki-btn.primary")
      .first()
      .evaluate((btn) => getComputedStyle(btn).color),
    "rgb(13, 35, 40)",
  );
  await page.selectOption("#theme", "system");
  const sugarToggle = page.locator(
    '.wiki-chapter[data-chapter="sugar"] .wiki-chapter-toggle',
  );
  await sugarToggle.click();
  assert.equal(await sugarToggle.getAttribute("aria-expanded"), "false");
  assert.equal(
    await page.locator('.wiki-chapter[data-chapter="sugar"] .wiki-chapter-pages').isVisible(),
    false,
  );
  await sugarToggle.click();
  await page.locator('.wiki-page-link[data-page="glycolysis"]').click();
  await page.waitForFunction(
    () => document.body.dataset.wikiRoute === "glycolysis",
  );
  assert.match(await page.locator("#wiki-page").innerText(), /糖酵解与糖异生/);
  assert.match(await page.locator("#wiki-page").innerText(), /规划中/);
  assert.equal(await page.locator("#atlas-chapter").isVisible(), false);
  await page.locator('.wiki-page-link[data-page="atlas"]').click();
  await page.waitForFunction(() => document.body.dataset.wikiRoute === "atlas");
  const ready = async () => {
    await page.waitForSelector("#map:enabled");
    await page.waitForTimeout(160);
  };
  await ready();
  const atlas = page.getByRole("tab", { name: "代谢流程图", selected: true });
  assert.equal(await atlas.count(), 1);
  assert.ok(await page.getByRole("tabpanel", { name: "代谢流程图" }).locator("#stage").isVisible());
  const label = page.locator(
    '.edgeLabel[data-doc="edges/柠檬酸--异柠檬酸.md"]',
  );
  const bubble = page.locator("#bubble");
  const waitForBubble = () =>
    bubble.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  const r17 = page.locator('.edgeLabel[data-doc="edges/丙酮酸--乙酰CoA.md"]');
  const equation = page.locator("article blockquote .equation").first();
  const formula = "丙酮酸 + CoA-SH + NAD⁺ → 乙酰CoA + CO₂ + NADH + H⁺";
  await r17.hover();
  assert.equal(await page.innerText("#tip"), formula);
  await r17.click();
  await waitForBubble();
  assert.equal(await equation.textContent(), formula);
  assert.deepEqual(await equation.locator("img").evaluateAll(images => images.map(img => img.alt)),
    ["丙酮酸", "乙酰CoA"]);
  const direction = () => equation.evaluate(line => getComputedStyle(line).flexDirection);
  assert.equal(await direction(), "row");
  assert.ok((await bubble.boundingBox()).width > 540);
  const zoom = page.locator("dialog.structure-zoom[open] img");
  await equation.getByRole("button", { name: "放大丙酮酸的结构图" }).click();
  await zoom.evaluate(img => img.decode());
  assert.equal(await zoom.getAttribute("alt"), "丙酮酸");
  assert.ok((await zoom.boundingBox()).width > 320);
  await page.keyboard.press("Escape");
  assert.equal(await zoom.count(), 0);
  assert.ok(await equation.isVisible());
  await page.keyboard.press("Escape");

  assert.match(await page.locator(".nodes").first().textContent(), /柠檬酸 6C/);
  await label.hover();
  assert.match(await page.locator("#tip").innerText(), /顺乌头酸/);
  const camera = () =>
    page.locator(".svg-pan-zoom_viewport").getAttribute("transform");
  const before = await camera();
  await label.click();
  await waitForBubble();
  await page.emulateMedia({ colorScheme: "dark" });
  const scheme = () => page.evaluate(() => getComputedStyle(document.body).colorScheme);
  await page.waitForSelector("html.dark");
  assert.equal(await scheme(), "dark");
  assert.equal(await camera(), before);
  assert.ok(await bubble.isVisible());
  await page.selectOption("#theme", "light");
  assert.notEqual(await scheme(), "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await page.selectOption("#theme", "dark");
  assert.equal(await scheme(), "dark");
  const target = await label.boundingBox();
  const card = await bubble.boundingBox();
  assert.equal(await bubble.getAttribute("data-edge"), "left");
  assert.ok(Math.abs(card.x - target.x - target.width - 26) < 1);
  assert.ok(card.y >= 72 && card.y + card.height <= 840);
  assert.match(await page.innerText("article"), /第 83 页/);
  assert.doesNotMatch(await page.innerText("article"), / 6C/);
  const figures = page.locator("article img.structure");
  assert.equal(await figures.count(), 3);
  await figures.evaluateAll(images => Promise.all(images.map(img => img.decode())));
  assert.ok(await figures.evaluateAll(images => images.every(img => img.src.startsWith("data:image/svg+xml") && img.width <= img.parentElement.clientWidth)));
  assert.equal(await camera(), before);
  const canvasBox = await page.locator("#stage").boundingBox();
  await page.mouse.click(canvasBox.x + 35, canvasBox.y + 40);
  const matrix = () => page.locator(".svg-pan-zoom_viewport").evaluate(el => {
    const { a, e, f } = el.transform.baseVal.getItem(0).matrix;
    return { scale: a, x: e, y: f };
  });
  const settle = () => page.evaluate(() => new Promise(done =>
    requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const initial = await matrix();
  await label.hover();
  await page.mouse.down();
  await page.mouse.move(400, 450);
  await page.mouse.up();
  await settle();
  assert.equal(await page.locator("aside").isVisible(), false);
  assert.notDeepEqual(await matrix(), initial);
  await page.click("#reset");
  await settle();

  const cdp = await page.context().newCDPSession(page);
  async function touch(type, coords) {
    await cdp.send("Input.dispatchTouchEvent", {
      type, touchPoints: coords.map(([x,y], id) => ({x,y,id})),
    });
    await settle();
  }
  await touch("touchStart", [[500,400],[700,400]]);
  await touch("touchMove", [[450,400],[750,400]]);
  assert.ok(Math.abs((await matrix()).scale / initial.scale - 1.5) < 0.01);
  await touch("touchEnd", []);
  await touch("touchStart", [[500,400]]);
  const pinch = await matrix();
  await touch("touchMove", [[530,420]]);
  await touch("touchMove", [[560,440]]);
  await touch("touchEnd", []);
  assert.ok(Math.abs((await matrix()).x - pinch.x - 60) < 1);
  await page.click("#reset");
  await settle();
  assert.equal(await page.locator("aside").isVisible(), false);
  await page.mouse.move(400, 350);
  await page.mouse.wheel(0, -200);
  await page.waitForTimeout(250);
  const zoomed = await matrix();
  const bounds = await page.locator("#stage").boundingBox();
  const ratio = zoomed.scale / initial.scale;
  assert.ok(ratio > 1);
  for (const [axis, cursor] of [["x", 400], ["y", 350]]) {
    const anchor = cursor - bounds[axis];
    assert.ok(Math.abs(zoomed[axis] - anchor - (initial[axis] - anchor) * ratio) < 1);
  }
  await page.setViewportSize({width: 1460, height: 840});
  await settle();
  assert.ok(Math.abs((await matrix()).x - zoomed.x - 50) < 1);
  await page.setViewportSize({width: 1360, height: 840});
  await settle();
  const point = await page
    .locator('path.hit[data-doc="edges/柠檬酸--异柠檬酸.md"]')
    .evaluate((path) => {
      const p = path
        .getPointAtLength(path.getTotalLength() * 0.17)
        .matrixTransform(path.getScreenCTM());
      return [p.x, p.y];
    });
  await page.mouse.move(...point);
  assert.equal(await page.locator(".node.hot").count(), 2);
  await page.mouse.click(...point);
  assert.match(await page.innerText("article"), /R21/);
  await page.keyboard.press("Escape");
  await page.click("#reset");
  await page.locator('.node[data-doc="nodes/柠檬酸.md"]').click();
  await page.locator("article a").filter({ hasText: "R21" }).click();
  assert.match(await page.innerText("article"), /第 83 页/);
  await page.click("#back");
  assert.equal(await page.innerText("article h1"), "柠檬酸");
  assert.match(await page.innerText("article"), /结构示意/);
  await page.click("#search");
  await page.fill("dialog input", "顺乌头酸酶");
  await page.press("dialog input", "Enter");
  assert.match(await page.innerText("article h1"), /R21/);
  const popup = page.context().waitForEvent("page", { timeout: 5000 });
  popup.catch(() => {});
  await page.click("#origin");
  const tab = await popup;
  assert.match(await tab.innerText("article:visible h1"), /R21/);
  assert.equal(await tab.evaluate(() => getComputedStyle(document.body).colorScheme), "dark");
  await tab.locator("article:visible button.drawing").first().click();
  await tab.locator("dialog.structure-zoom img").click();
  assert.equal(await tab.locator("dialog[open]").count(), 0);
  const reactions = tab.locator("article.reaction");
  const {data,files}=catalog(".");
  const illustrated=data.reactions.filter(r=>/^> /m.test(files[r.path]));
  assert.equal(await reactions.count(),illustrated.length);
  // Every stoichiometric term must navigate to its own compound in the
  // standalone tab, including inline cofactors and reversible intermediates.
  const actualLinks=await reactions.evaluateAll(articles=>Object.fromEntries(articles.map(el=>[el.id,
    [...el.querySelectorAll("blockquote a")].map(a=>decodeURIComponent(a.hash.slice(1))).sort()
  ])));
  const compoundPaths=new Map(data.compounds.map(c=>[c.id,c.path]));
  for(const r of data.reactions.filter(r=>r.kind!=="overview")){
    const expected=[...r.inputs,...r.outputs].map(t=>t.compound).concat(r.intermediates).map(id=>compoundPaths.get(id)).sort();
    assert.deepEqual(actualLinks[r.path],expected,r.id+" 反应式链接");
  }
  await reactions.locator("img.structure").evaluateAll(images =>
    Promise.all(images.map(img => img.decode())));
  for (const width of [1360, 640, 375, 320]) {
    await tab.setViewportSize({ width, height: 800 });
    const overflow = await reactions.evaluateAll(articles => {
      const hidden = articles.filter(a => a.hidden);
      hidden.forEach(a => a.hidden = false);
      const bad = articles.filter(a => {
        const quote = a.querySelector("blockquote");
        return !quote.querySelector(".equation") || quote.scrollWidth > quote.clientWidth + 1 ||
          [...quote.querySelectorAll("button.drawing")].some(button=>button.getBoundingClientRect().width < 50);
      }).map(a => a.id);
      hidden.forEach(a => a.hidden = true);
      return bad;
    });
    assert.deepEqual(overflow, [], "反应式溢出或结构图被挤压 " + width);
  }
  await tab.locator("article:visible a").first().click();
  assert.equal(await tab.innerText("article:visible h1"), "反应索引");
  await tab.close();
  let count = 0;
  for (let i = 0; i < 5; i++) {
    await page.selectOption("#map", { index: i });
    await ready();
    assert.ok(await page.locator(".node rect").evaluateAll(nodes =>
      nodes.length > 0 && nodes.every(node => getComputedStyle(node).fill !== "rgb(255, 255, 255)")));
    // Some diagrams have only reaction IDs, hidden by default.
    assert.ok(await page.locator(".edgeLabel span p").evaluateAll(labels =>
      labels.every(el => getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)")));
    const file = await page.inputValue("#map");
    const source = readFileSync(new URL(file, import.meta.url), "utf8");
    const expected = [...source.matchAll(/\|(R\d+)/g)].map(
      (m) => "reactions/" + m[1] + ".md",
    );
    const actual = await page.locator("path.hit").evaluateAll((paths) =>
      paths.map((p) => {
        p.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        return (
          "reactions/" +
          document.querySelector("article h1").textContent.split(" ")[0] +
          ".md"
        );
      }),
    );
    console.log(file, actual.length);
    assert.deepEqual(actual.sort(), expected.sort());
    count += actual.length;
  }
  assert.equal(count, 134);
  await page.check("#ids");
  await ready();
  assert.match(await page.innerText("#stage"), /R41/);
  await page.setViewportSize({ width: 375, height: 750 });
  await page.click("#search");
  await page.fill("dialog input", "R20");
  await page.press("dialog input", "Enter");
  assert.match(await page.innerText("article h1"), /R20/);
  await figures.evaluateAll(images => Promise.all(images.map(img => img.decode())));
  assert.ok(await figures.evaluateAll(images => images.every(img => img.width <= img.parentElement.clientWidth)));
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.keyboard.press("Escape");
  await settle();
  await page.locator(".node.linked").first().click();
  await waitForBubble();
  const mobileCard = await bubble.boundingBox();
  assert.ok(mobileCard.x >= 0 && mobileCard.x + mobileCard.width <= 375);
  assert.ok(mobileCard.y >= 98 && mobileCard.y + mobileCard.height <= 750);
  await page.click("#read");
  assert.equal(await bubble.getAttribute("data-edge"), null);
  assert.equal(
    await page.locator("#read").getAttribute("aria-pressed"),
    "true",
  );
  await page.click("#nodes");
  assert.equal(await page.innerText("article h1"), "节点索引");
  await page.getByRole("link", { name: "柠檬酸", exact: true }).click();
  await page.locator("article a").filter({ hasText: "R21" }).click();
  assert.match(await page.innerText("article h1"), /R21/);
  await page
    .locator("article a")
    .filter({ hasText: "三羧酸循环与呼吸链" })
    .click();
  await ready();
  assert.match(await page.inputValue("#map"), /03-tca/);
  assert.equal(
    await page.locator("#flow").getAttribute("aria-pressed"),
    "true",
  );
  await page.setViewportSize({ width: 1360, height: 840 });
  await page.click("#read");
  assert.equal(await page.innerText("article h1"), "反应索引");
  await page.click("#flow");
  assert.equal(await page.locator("aside").isVisible(), false);
  await page.selectOption("#theme", "system");
  assert.notEqual(await scheme(), "dark");
  await page.setViewportSize({ width: 320, height: 680 });
  const picker = await page.locator("#theme").boundingBox();
  const map = await page.locator("#map").boundingBox();
  assert.ok(picker.x + picker.width <= 320 && map.x + map.width <= 320);
  assert.ok(picker.y < map.y);
  await page.click("#search");
  await page.fill("dialog input", "丙酮酸 + CoA-SH + NAD⁺");
  await page.press("dialog input", "Enter");
  await waitForBubble();
  assert.equal(await r17.evaluate(el => el.classList.contains("selected")), true);
  assert.equal(await equation.textContent(), formula);
  assert.equal(await direction(), "column");
  const mobileFormula = await equation.boundingBox();
  const panel = await page.locator("aside").boundingBox();
  assert.ok(mobileFormula.y + mobileFormula.height <= panel.y + panel.height);
  await equation.getByRole("button", { name: "放大乙酰CoA的结构图" }).click();
  assert.ok((await zoom.boundingBox()).width <= 320);
  await zoom.click();
  assert.ok(await equation.isVisible());
  const example = parse(
    "flowchart TD\n A e1@--> B\n B e2@<-->|酶| C\n %% @link e1 ./reactions/R20.md\n %% @link e2 ./edges/柠檬酸--异柠檬酸.md",
  );
  assert.equal(example.links.get("e2"), "edges/柠檬酸--异柠檬酸.md");
  assert.deepEqual(example.edges.get("e1"), ["A", "B"]);
} finally {
  await browser.close();
}
