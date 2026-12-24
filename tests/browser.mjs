import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "../renderer/parser.ts";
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
  const ready = async () => {
    await page.waitForSelector("#map:enabled");
    await page.waitForTimeout(160);
  };
  await ready();
  const label = page.locator(
    '.edgeLabel[data-doc="edges/柠檬酸--异柠檬酸.md"]',
  );

  assert.match(await page.locator(".nodes").first().textContent(), /柠檬酸 6C/);
  await label.hover();
  assert.match(await page.locator("#tip").innerText(), /顺乌头酸/);
  const camera = () =>
    page.locator(".svg-pan-zoom_viewport").getAttribute("transform");
  const before = await camera();
  await label.click();
  assert.match(await page.innerText("article"), /第 83 页/);
  assert.doesNotMatch(await page.innerText("article"), / 6C/);
  const figures = page.locator("article img.structure");
  assert.equal(await figures.count(), 3);
  await figures.evaluateAll(images => Promise.all(images.map(img => img.decode())));
  assert.ok(await figures.evaluateAll(images => images.every(img => img.src.startsWith("data:image/svg+xml") && img.width <= img.parentElement.clientWidth)));
  assert.equal(await camera(), before);
  await page.mouse.click(35, 150);
  assert.equal(await page.locator("aside").isVisible(), false);
  await page.mouse.wheel(0, -200);
  await page.waitForTimeout(250);
  assert.notEqual(await camera(), before);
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
  await page.click("#search");
  await page.fill("dialog input", "顺乌头酸酶");
  await page.press("dialog input", "Enter");
  assert.match(await page.innerText("article h1"), /R21/);
  const popup = page.context().waitForEvent("page", { timeout: 5000 });
  popup.catch(() => {});
  await page.click("#origin");
  const tab = await popup;
  assert.match(await tab.innerText("article:visible h1"), /R21/);
  await tab.locator("article:visible img.structure").first().evaluate(img => img.decode());
  await tab.locator("article:visible a").first().click();
  assert.equal(await tab.innerText("article:visible h1"), "反应索引");
  await tab.close();
  let count = 0;
  for (let i = 0; i < 5; i++) {
    await page.selectOption("#map", { index: i });
    await ready();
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
  await page.click("#read");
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
  const example = parse(
    "flowchart TD\n A e1@--> B\n B e2@<-->|酶| C\n %% @link e1 ./reactions/R20.md\n %% @link e2 ./edges/柠檬酸--异柠檬酸.md",
  );
  assert.equal(example.links.get("e2"), "edges/柠檬酸--异柠檬酸.md");
  assert.deepEqual(example.edges.get("e1"), ["A", "B"]);
} finally {
  await browser.close();
}
