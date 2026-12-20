import { expect, test } from "@playwright/test";

const mobileCases = [
  { path: "/schools/clemson", parent: "Find your campus", href: "/start" },
  { path: "/chapters/new", parent: "Find your campus", href: "/start" },
  { path: "/ask", parent: "Clemson", href: "/schools/clemson" },
  { path: "/stem-majors?school=clemson", parent: "Clemson", href: "/schools/clemson" },
  { path: "/stem-majors?school=clemson&major=computer-science", parent: "Major Discovery", href: "/stem-majors?school=clemson" },
  { path: "/resources/classes", parent: "Clemson", href: "/schools/clemson" },
  { path: "/tools/semester-command-center", parent: "Student Tools", href: "/tools" },
  { path: "/tools/grade-planner", parent: "Student Tools", href: "/tools" },
  { path: "/tools/registration", parent: "Student Tools", href: "/tools" },
  { path: "/privacy", parent: "More", href: "/more" },
] as const;

test("nested pages expose one deterministic 44px parent link on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const entry of mobileCases) {
    await page.goto(entry.path);
    const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
    const parentLink = breadcrumb.getByRole("link", { name: entry.path === "/schools/clemson" ? "All campuses" : `Back to ${entry.parent}` });

    await expect(parentLink).toBeVisible();
    await expect(parentLink).toHaveAttribute("href", entry.href);
    const box = await parentLink.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test("desktop breadcrumbs show the location trail without repeating the current page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/ask");

  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(breadcrumb.getByRole("link", { name: "Home", exact: true })).toBeVisible();
  await expect(breadcrumb.getByRole("link", { name: "Find your campus", exact: true })).toBeVisible();
  await expect(breadcrumb.getByRole("link", { name: "Clemson", exact: true })).toBeVisible();
  await expect(breadcrumb.getByRole("link", { name: "Ask", exact: true })).toHaveCount(0);
  await expect(breadcrumb.getByRole("link", { name: "Back to Clemson" })).toBeHidden();
});

test("parent navigation works from a directly loaded URL and preserves major context", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tools/grade-planner");
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Back to Student Tools" }).click();
  await expect(page).toHaveURL(/\/tools$/u);

  await page.goto("/stem-majors?school=clemson&major=computer-science");
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Back to Major Discovery" }),
  ).toHaveAttribute("href", "/stem-majors?school=clemson");
});

test("top-level destinations do not add redundant breadcrumbs", async ({ page }) => {
  for (const path of ["/", "/start", "/tools", "/more"]) {
    await page.goto(path);
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toHaveCount(0);
  }
});

test("parent navigation remains visible and reflows at 200 percent zoom", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 900 });
  await page.goto("/ask");
  await page.getByRole("heading", { level: 1 }).waitFor({ state: "visible" });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.evaluate(() => { document.documentElement.style.zoom = "2"; });

  const parentLink = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Back to Clemson" });
  await expect(parentLink).toBeVisible();
  await parentLink.focus();
  await expect(parentLink).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("iPhone landscape keeps the compact direct-parent pattern", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/ask");

  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(breadcrumb.getByRole("link", { name: "Back to Clemson" })).toBeVisible();
});
