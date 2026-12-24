import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { catalog } from "../renderer/catalog.ts";
import { indexDatabase } from "../renderer/database/index.ts";

test("图鉴从物质查合成与用途，反应逐项跳转，手动建树并可撤销", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1330, height: 845 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(4000);
    await page.setContent(
      readFileSync(new URL("../dist/index.html", import.meta.url), "utf8"),
    );
    await page.locator('.wiki-page-link[data-page="atlas"]').click();
    await page.waitForFunction(
      () => document.body.dataset.wikiRoute === "atlas",
    );
    const { data } = catalog(".");
    const db = indexDatabase(data);
    const guide = page.locator("#guide-panel");
    const query = guide.getByRole("searchbox");
    const cards = guide.locator(".gd-card");
    const card = (id) => guide.locator('.gd-card[data-id="' + id + '"]');
    const detail = guide.locator(".gd-detail");
    const route = (key) => detail.locator('[data-route="' + key + '"]');
    const active = () => detail.locator("h2[tabindex]").innerText();
    const shot = async (name) => {
      if (!process.env.GUIDE_SCREENSHOTS) return;
      await page.screenshot({
        path: process.env.GUIDE_SCREENSHOTS + "/" + name + ".png",
      });
    };
    await page.waitForSelector("#map:enabled");
    await page.click("#guide-tab");
    assert.equal(await cards.count(), data.compounds.length);
    await shot("guide");
    await guide.getByRole("button", { name: "氨基酸", exact: true }).click();
    assert.equal(
      await cards.count(),
      data.compounds.filter((c) => c.category === "氨基酸").length,
    );
    await guide.getByRole("button", { name: "全部", exact: true }).click();
    for (const term of ["Citrate", "枸橼酸", "C6H8O7"]) {
      await query.fill(term);
      assert.ok(await card("citrate").isVisible());
    }
    await query.fill("枸橼酸");
    await query.press("Enter");
    assert.equal(await active(), "柠檬酸");
    assert.match(await detail.innerText(), /Citrate/);
    await shot("guide-info");
    await detail.getByRole("button", { name: /合成方式/ }).click();
    assert.equal(
      await detail.locator(".gd-route").count(),
      db.relations.get("citrate").sources.length,
    );
    assert.ok(await route("R20").isVisible());
    assert.ok(await route("R21-").isVisible());
    assert.equal(await route("R62").count(), 0);
    await shot("guide-recipes");
    await detail.getByRole("button", { name: /用途/ }).click();
    assert.equal(
      await detail.locator(".gd-route").count(),
      db.relations.get("citrate").uses.length,
    );
    assert.ok(await route("R21").isVisible());
    await route("R21")
      .getByRole("button", { name: "异柠檬酸", exact: true })
      .click();
    assert.equal(await active(), "异柠檬酸");
    await page.keyboard.press("Escape");
    assert.equal(await active(), "柠檬酸");
    await route("R21").locator(".gd-rtitle").click();
    assert.match(await active(), /R21/);
    await detail.locator('.equation a[data-compound="citrate"]').focus();
    await page.keyboard.press("r");
    assert.ok(await route("R20").isVisible());
    await page.keyboard.press("Escape");
    assert.match(await active(), /R21/);
    await detail
      .locator(".equation a")
      .filter({ hasText: /^顺乌头酸$/ })
      .click();
    assert.equal(await active(), "顺乌头酸");
    await detail.getByRole("button", { name: /合成方式/ }).click();
    assert.match(await detail.innerText(), /暂无能直接生成/);
    assert.equal(await detail.locator(".gd-primary").count(), 0);
    await detail.getByRole("button", { name: "关闭详情" }).click();
    await card("citrate").focus();
    await page.keyboard.press("r");
    await route("R20").getByRole("button", { name: "用此反应建树" }).click();
    await page.fill(".tr-modal input", "3/2");
    await page.click(".tr-modal .tr-primary");
    assert.match(await page.innerText(".tr-root"), /柠檬酸\s*3\/2 mol/);
    assert.match(await page.innerText(".tr-step"), /R20/);
    assert.equal(await page.locator(".tr-step").count(), 1);
    await page.click("#guide-tab");
    await query.fill("PEP");
    await card("phosphoenolpyruvate").click();
    await page.keyboard.press("t");
    await page.click(".tr-modal .tr-primary");
    assert.match(await page.innerText(".tr-root"), /磷酸烯醇式丙酮酸/);
    await page.locator(".tr-bar").getByText(/撤销/).click();
    assert.match(await page.innerText(".tr-root"), /柠檬酸/);
    await page.click("#guide-tab");
    await detail.getByRole("button", { name: "关闭详情" }).click();
    await query.fill("ATP");
    await card("atp").focus();
    await page.keyboard.press("u");
    assert.ok(await route("R01").isVisible());
    assert.match(await detail.innerText(), /「能量」净收支/);
    assert.equal(await detail.locator(".gd-primary").count(), 0);
    await detail.getByRole("button", { name: "关闭详情" }).click();
    await query.fill("");
    await page.click("#gd-reactions");
    assert.equal(await cards.count(), data.reactions.length);
    await shot("guide-r");
    await query.fill("柠檬酸合酶");
    await card("R20").click();
    assert.match(await active(), /R20/);
    await detail
      .locator(".reagent a")
      .filter({ hasText: /^CoA-SH$/ })
      .click();
    assert.equal(await active(), "CoA-SH");
    await detail.getByRole("button", { name: "关闭详情" }).click();
    await page.locator(".gd-tools select").selectOption("dark");
    assert.ok(await page.locator("html.dark").count());
    await query.fill("");
    await page.click("#gd-compounds");
    await card("glucose").click();
    await shot("guide-dark");
    for (const width of [1000, 820, 570, 375, 320]) {
      await page.setViewportSize({ width, height: 730 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.ok(
        await detail.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
      await shot("guide-dark-" + width);
    }
    await detail.getByRole("button", { name: "关闭详情" }).click();
    assert.ok(await guide.isVisible());
    await shot("guide-compact");
    await query.fill("ATP");
    await card("atp").click();
    await detail.getByRole("button", { name: /合成方式/ }).click();
    assert.ok(await route("R58").isVisible());
    assert.ok(
      await detail.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await shot("guide-mobile-route");
    await page.click("#atlas-tab");
    await page.click("#search");
    await page.fill("#atlas-panel dialog input", "枸橼酸");
    await page.press("#atlas-panel dialog input", "Enter");
    assert.equal(await page.innerText("#bubble article h1"), "柠檬酸");
    await page.click("#inspect");
    assert.equal(await active(), "柠檬酸");
    assert.ok(await route("R20").isVisible());
    await detail.getByRole("button", { name: /用途/ }).click();
    assert.ok(await route("R21").isVisible());
    await page.click("#atlas-tab");
    assert.equal(await page.innerText("#bubble article h1"), "柠檬酸");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
