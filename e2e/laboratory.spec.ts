import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFileSync } from "node:fs";
test("both strategies expose identical ordered data, with bounded page navigation", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByLabel("Dataset size").selectOption("100");
  await page.getByRole("button", { name: /^Baseline/ }).click();
  const baseline = await page
    .locator(".results tbody tr td:first-child strong")
    .allTextContents();
  expect(baseline).toHaveLength(100);
  await page.getByRole("button", { name: /^Optimized/ }).click();
  const first = await page
    .locator(".results tbody tr td:first-child strong")
    .allTextContents();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  const second = await page
    .locator(".results tbody tr td:first-child strong")
    .allTextContents();
  expect([...first, ...second]).toEqual(baseline);
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeDisabled();
  await page.getByLabel("Search records").fill("atlas");
  await expect(page.getByTestId("result-count")).toHaveText("13");
  await expect(
    page.getByRole("navigation", { name: "Result pages" }),
  ).toContainText("Page 1 of 1");
  await page.getByLabel("Search records").fill("nothing-matches");
  await expect(page.getByText("No records match.")).toBeVisible();
  await page.getByLabel("Search records").fill("");
  await page.getByLabel("Sort by").selectOption("score");
  await expect(page.locator(".results tbody tr")).toHaveCount(50);
});
test("repeated render and reproducible benchmark produce finite measurements", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByLabel("Dataset size").selectOption("500");
  await page.getByRole("button", { name: "Render again" }).click();
  await expect(page.locator(".render-stats")).toContainText("ms");
  await page.getByLabel("Measured trials per strategy").selectOption("20");
  await page.getByRole("button", { name: "Run comparison" }).click();
  await expect(page.getByRole("status")).toContainText("Benchmark complete", {
    timeout: 60000,
  });
  const raw = await page.getByTestId("benchmark-json").textContent();
  const record = JSON.parse(raw || "{}");
  expect(record.baseline).toHaveLength(20);
  expect(record.optimized).toHaveLength(20);
  for (const value of [...record.baseline, ...record.optimized])
    expect(Number.isFinite(value) && value >= 0).toBe(true);
  expect(record.size).toBe(500);
  expect(record.scenario).toBe("fresh-view mount");
  writeFileSync(
    "docs/benchmark-sample.json",
    JSON.stringify(record, null, 2) + "\n",
  );
  await expect(page.getByText("Production payload")).toBeVisible();
  await expect(page.locator(".bundle-table tbody tr")).toHaveCount(2);
});
for (const width of [375, 768, 1440])
  test(`responsive accessible production laboratory ${width}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("./");
    await expect(page.locator(".bundle-table tbody tr")).toHaveCount(2);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(errors).toEqual([]);
    await page.screenshot({
      path: `docs/screenshots/lab-${width}.png`,
      fullPage: true,
    });
  });
test("keyboard controls and skip navigation", async ({ page }) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to laboratory" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByLabel("Search records").focus();
  await page.keyboard.type("Nova");
  await expect(page.getByTestId("result-count")).toHaveText("188");
  await page.getByRole("button", { name: "Next", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("navigation", { name: "Result pages" }),
  ).toContainText("Page 2");
});
