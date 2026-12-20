import { expect, test } from "@playwright/test";

// The old JSON intake UI was replaced by the direct-file Semester Setup flow.
// Its engine remains covered by tests/semester-command-center*.test.ts.
// The replacement workflow is covered by e2e/semester-setup.spec.ts.
const canonical = "/tools/semester-command-center";

test("all retired semester routes redirect to the canonical tool", async ({ page }) => {
  test.setTimeout(60_000);
  const routes = ["/tools/file-drop", "/tools/upload", "/tools/course-toolkit", "/semester", "/schedule", "/command", "/review-board", "/exports", "/setup/school", "/setup/semester", "/courses/intake", "/courses/example/edit", "/events/example/edit", "/workspace/print/example"];
  for (const route of routes) {
    await page.goto(route);
    await expect(page).toHaveURL(new RegExp(`${canonical}$`));
    await expect(page.getByRole("heading", { name: "Semester Setup" })).toBeVisible();
  }
});

test("tools landing distinguishes the available tool from previews and keeps downloads secondary", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/tools");

  await expect(
    page.getByRole("heading", {
      name: "Choose a student tool.",
    }),
  ).toBeVisible();

  const cards = page.locator("[data-tool-suite-card]");
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toHaveAttribute("data-tool-availability", "available");
  await expect(cards.nth(1)).toHaveAttribute("data-tool-availability", "preview");
  await expect(cards.nth(2)).toHaveAttribute("data-tool-availability", "preview");
  await expect(page.getByRole("link", { name: /Open Semester Setup/ })).toHaveAttribute(
    "href",
    canonical,
  );
  await expect(page.getByRole("link", { name: /Preview Grade Planner/ })).toHaveAttribute(
    "href",
    "/tools/grade-planner",
  );
  await expect(page.getByRole("link", { name: /Preview Registration Planner/ })).toHaveAttribute(
    "href",
    "/tools/registration",
  );

  const desktopColumns = await page.locator("[data-tool-grid]").evaluate(
    (element) => getComputedStyle(element).gridTemplateColumns.split(" ").length,
  );
  expect(desktopColumns).toBe(3);

  const downloads = page.getByText("Manual planning downloads");
  await expect(page.getByRole("link", { name: "Manual semester workbook" })).toBeHidden();
  await downloads.click();
  await expect(page.getByRole("link", { name: "Manual semester workbook" })).toBeVisible();
});

test("tools cards lift on hover and honor reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/tools");

  const firstCard = page.locator("[data-tool-suite-card]").first();
  await firstCard.hover();
  await expect
    .poll(() => firstCard.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe("none");
  await expect
    .poll(() => firstCard.evaluate((element) => getComputedStyle(element).boxShadow))
    .not.toBe("none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const reducedCard = page.locator("[data-tool-suite-card]").first();
  await reducedCard.hover();
  await expect
    .poll(() => reducedCard.evaluate((element) => getComputedStyle(element).transform))
    .toBe("none");
  await expect(reducedCard).toHaveCSS("transition-duration", "0s");
});

test("tools landing stacks cleanly on narrow screens", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/tools");

    const columns = await page.locator("[data-tool-grid]").evaluate(
      (element) => getComputedStyle(element).gridTemplateColumns.split(" ").length,
    );
    expect(columns).toBe(1);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  }
});

