import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const representativeRoutes = [
  "/",
  "/start",
  "/ask",
  "/tools",
  "/tools/semester-command-center",
  "/stem-majors?major=computer-science",
];

for (const route of representativeRoutes) {
  test(`${route} has no serious or critical accessibility violations`, async ({ page }) => {
    await page.goto(route);
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();

    const blockingViolations = results.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    );

    expect(blockingViolations).toEqual([]);
  });
}

test("primary navigation and Semester Setup actions remain keyboard reachable", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const firstFocusedElement = page.locator(":focus");
  await expect(firstFocusedElement).toBeVisible();
  await expect(firstFocusedElement).toHaveCSS("outline-style", /^(?!none$).+/);

  await page.goto("/tools");
  const firstTool = page.locator("[data-tool-suite-card]").first();
  await firstTool.focus();
  await expect(firstTool).toBeFocused();
  await expect(firstTool).toHaveCSS("outline-style", /^(?!none$).+/);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/tools\/semester-command-center$/);

  await page.goto("/tools/semester-command-center");
  await page.locator('[data-step="1"]').click();
  const scheduleButton = page.locator("#handoff");
  await scheduleButton.focus();
  await expect(scheduleButton).toBeFocused();
  await expect(scheduleButton).toHaveCSS("outline-style", /^(?!none$).+/);
});

test("public and Command Center pages reflow without horizontal overflow", async ({ page }) => {
  for (const width of [320, 390, 640]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ["/start", "/stem-majors?major=computer-science", "/tools", "/tools/semester-command-center"]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${route} overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test("reduced-motion preference disables nonessential smooth scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tools/semester-command-center");

  const scrollBehavior = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  expect(scrollBehavior).not.toBe("smooth");
});

test("every Clemson Major Discovery card opens a populated reviewed guide", async ({ page }) => {
  // This case visits all 39 guides; keep every per-page assertion while allowing
  // the complete route sweep to finish on the shared CI runner.
  test.setTimeout(120_000);
  await page.goto("/stem-majors?school=clemson");
  const guideLinks = page.locator('main a[href^="/stem-majors?school=clemson&major="]');
  await expect(guideLinks).toHaveCount(12);
  while (await page.getByRole("button", { name: /Show \d+ more majors/ }).count()) {
    await page.getByRole("button", { name: /Show \d+ more majors/ }).click();
  }
  await expect(guideLinks).toHaveCount(39);
  const guideHrefs = Array.from(
    new Set(
      await page.locator('main a[href^="/stem-majors?school=clemson&major="]').evaluateAll(
        (links) => links.map((link) => link.getAttribute("href")).filter(Boolean) as string[],
      ),
    ),
  );

  expect(guideHrefs).toHaveLength(39);

  for (const href of guideHrefs) {
    await page.goto(href);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("at Clemson");
    await expect(page.getByRole("heading", { name: "At a Glance: National Evidence" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Most common positions" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Related Clemson majors" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Career preparation" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Before You Choose" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ask yourself" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Major Discovery$/ })).toBeVisible();
  }
});

test("Major Discovery distinguishes registered sources, empty sources, and invalid major IDs", async ({ page }) => {
  await page.goto("/stem-majors?major=computer-science");
  await expect(page.getByText("Reviewed 2026-08-11", { exact: true })).toBeVisible();
  const computerScienceSources = page.getByText("Sources & How to Read This Guide", { exact: true });
  await expect(computerScienceSources).toBeVisible();
  await computerScienceSources.click();
  await expect(page.getByText(/checked/i).first()).toBeVisible();
  await expect(page.getByText("$87,000", { exact: true })).toBeVisible();
  await expect(page.getByText("6.2/5", { exact: true })).toHaveCount(0);
  await expect(page.getByText("3.2/5", { exact: true })).toHaveCount(0);
  await expect(page.getByText("No reliable public degree-experience rating was found.", { exact: true })).toHaveCount(0);

  await page.goto("/stem-majors?major=computer-information-systems");
  await expect(page.getByText("$67,000", { exact: true })).toBeVisible();
  await expect(page.getByText("Closest national category", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Career preparation" })).toBeVisible();

  await page.goto("/stem-majors?major=not-a-real-major");
  await expect(page.getByRole("heading", { level: 1, name: "Find your campus" })).toBeVisible();
});

test("Major Discovery puts the Ask action first and keeps laptop actions above the fold", async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1366, height: 768 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/stem-majors?major=computer-science");

    const askLink = page.getByRole("link", { name: "Ask about Computer Science" });
    const curriculumLink = page.getByText("View degree options", { exact: true });
    const description = page.getByRole("heading", { name: "About this major" }).locator("..");
    const atAGlance = page.getByRole("heading", { name: "At a Glance: National Evidence" });

    await expect(askLink).toBeVisible();
    await expect(curriculumLink).toBeVisible();
    await expect(description).toContainText("Computer Science studies how software");
    await expect(atAGlance).toBeVisible();

    const askBox = await askLink.boundingBox();
    const curriculumBox = await curriculumLink.boundingBox();

    expect(askBox).not.toBeNull();
    expect(curriculumBox).not.toBeNull();
    expect(askBox!.x).toBeLessThan(curriculumBox!.x);
    expect(askBox!.y + askBox!.height).toBeLessThanOrEqual(viewport.height);
    expect(curriculumBox!.y + curriculumBox!.height).toBeLessThanOrEqual(viewport.height);
  }

  await expect(page.getByRole("link", { name: "View official curriculum", exact: true })).toHaveCount(0);
});

test("Major Discovery draft navigation is keyboard reachable", async ({ page }) => {
  await page.goto("/stem-majors?major=computer-science");
  const backLink = page.getByRole("link", { name: /Major Discovery$/ });
  await expect(backLink).toBeVisible();
  await backLink.focus();
  await expect(backLink).toBeFocused();
  const focusShadow = await backLink.evaluate((element) => getComputedStyle(element).boxShadow);
  expect(focusShadow).not.toBe("none");
  await expect(backLink).toHaveAttribute("href", "/stem-majors?school=clemson");
});

test("Major Discovery hands the selected major and validated track to Ask", async ({ page }) => {
  await page.goto("/stem-majors?major=computer-science");

  const askLink = page.getByRole("link", { name: "Ask about Computer Science" });
  await expect(askLink).toHaveAttribute(
    "href",
    "/ask?school=clemson&major=Computer%20Science&track=Computer%20Science&source=major-discovery",
  );
  await askLink.click();

  await expect(page).toHaveURL(/\/ask\?school=clemson&major=Computer%20Science&track=Computer%20Science/);
  await expect(page.getByText("From Major Discovery", { exact: true })).toBeVisible();
  await expect(page.getByText("Computer Science", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Selected perspective", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Your question")).toHaveValue("I am exploring Computer Science. What should I know before choosing this major?");
});
