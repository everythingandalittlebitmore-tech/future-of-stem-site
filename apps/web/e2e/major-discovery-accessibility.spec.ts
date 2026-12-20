import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/stem-majors",
  "/stem-majors?school=clemson&major=computer-science",
  "/stem-majors?school=umass-lowell&major=nursing",
  "/stem-majors?school=umass-lowell&major=plastics-engineering",
];

for (const route of routes) {
  test(`${route} has no serious or critical accessibility violations`, async ({ page }) => {
    await page.goto(route);
    await page.evaluate(async () => { await document.fonts.ready; });
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
  });
}

test("guide remains keyboard-readable and reflows at 200 percent zoom", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 900 });
  await page.goto("/stem-majors?school=umass-lowell&major=nursing");
  await page.evaluate(() => { document.documentElement.style.zoom = "2"; });
  await expect(page.getByRole("heading", { level: 1, name: "Nursing at UMass Lowell" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ask about Nursing" })).toBeVisible();
  await page.getByRole("link", { name: "Ask about Nursing" }).focus();
  await expect(page.getByRole("link", { name: "Ask about Nursing" })).toBeFocused();
  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflows).toBe(false);
});
