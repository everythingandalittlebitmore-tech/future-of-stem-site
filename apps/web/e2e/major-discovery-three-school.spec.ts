import { expect, test } from "@playwright/test";

const schools = [
  { id: "clemson", hub: "/schools/clemson", count: 39, major: "computer-science", heading: "Computer Science at Clemson" },
  { id: "umass-lowell", hub: "/schools/umass-lowell", count: 28, major: "plastics-engineering", heading: "Plastics Engineering at UMass Lowell" },
] as const;


async function revealAllMajors(page: import("@playwright/test").Page) {
  const showMore = page.getByRole("button", { name: /Show \d+ more majors/ });
  while (await showMore.count()) {
    await showMore.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
  }
}
test("each campus hub opens only its own Major Discovery directory", async ({ page }) => {
  for (const school of schools) {
    await page.goto(school.hub);
    await page.getByRole("link", { name: "Explore STEM majors" }).first().click();
    await expect(page).toHaveURL(`/stem-majors?school=${school.id}`);
    await expect(page.getByRole("heading", { level: 1, name: "Major Discovery" })).toBeVisible();
    await revealAllMajors(page);
    await expect(page.locator(`main a[href^="/stem-majors?school=${school.id}&major="]`)).toHaveCount(school.count);
    await expect(page.getByRole("navigation", { name: "Choose a school" })).toHaveCount(0);
    await expect(page.locator(`main a[href^="/stem-majors?school="]:not([href^="/stem-majors?school=${school.id}"])`)).toHaveCount(0);
    await expect(page.locator("header a").filter({ hasText: /^Majors$/ }).first()).toHaveAttribute("href", `/stem-majors?school=${school.id}`);
    await expect(page.locator(`footer a[href="/stem-majors?school=${school.id}"]`).first()).toHaveAttribute("href", `/stem-majors?school=${school.id}`);
  }
});

test("representative guides preserve the approved template at every school", async ({ page }) => {
  for (const school of schools) {
    await page.goto(`/stem-majors?school=${school.id}&major=${school.major}`);
    await expect(page.getByRole("heading", { level: 1, name: school.heading })).toBeVisible();
    await expect(page.getByRole("heading", { name: "About this major" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "At a Glance: National Evidence" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "National pay" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Generalized outcomes" })).toBeVisible();
    await expect(page.getByText("Requirements updated", { exact: true })).toBeVisible();
    if (school.id === "clemson") {
      await expect(page.getByRole("heading", { name: "Most common positions" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Related Clemson majors" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Career preparation" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Before You Choose" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "What studying it feels like" })).toBeVisible();
      await expect(page.getByText("Sources & How to Read This Guide", { exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Satisfaction signals" })).toHaveCount(0);
      await expect(page.getByText("Future of STEM decision snapshot", { exact: true })).toHaveCount(0);
    } else {
      await expect(page.getByRole("heading", { name: "Related positions" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Satisfaction signals" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "What May Appeal" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "What to Verify" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Evidence & Sources" })).toBeVisible();
    }
    await expect(page.locator("header a").filter({ hasText: /^Majors$/ }).first()).toHaveAttribute("href", `/stem-majors?school=${school.id}`);
  }
});

test("school and major query state survives history and invalid values", async ({ page }) => {
  await page.goto("/stem-majors?school=umass-lowell");
  await revealAllMajors(page);
  await page.locator('main a[href="/stem-majors?school=umass-lowell&major=nursing"]').click();
  await expect(page).toHaveURL(/school=umass-lowell&major=nursing/);
  await page.goBack();
  await expect(page).toHaveURL(/school=umass-lowell/);

  await page.goto("/stem-majors?school=umass-lowell&major=not-a-major");
  await expect(page).toHaveURL(/\/stem-majors\?school=umass-lowell$/);
  await expect(page.getByText("28 of 28 majors", { exact: true })).toBeVisible();

  await page.goto("/stem-majors?school=not-a-school");
  await expect(page).toHaveURL(/\/stem-majors$/);
  await expect(page.getByRole("navigation", { name: "Choose a school" })).toBeVisible();

  await page.goto("/stem-majors?school=penn-state");
  await expect(page).toHaveURL(/\/stem-majors$/);
});

test("unscoped traffic chooses a school while legacy Clemson guides remain compatible", async ({ page }) => {
  await page.goto("/stem-majors");
  await expect(page.getByRole("heading", { level: 1, name: "Major Discovery" })).toBeVisible();
  const chooser = page.getByRole("navigation", { name: "Choose a school" });
  await expect(chooser.getByRole("link")).toHaveCount(2);
  await expect(chooser.getByRole("link", { name: /Clemson University\s*39 majors/ })).toHaveAttribute("href", "/stem-majors?school=clemson");
  await expect(chooser.getByRole("link", { name: /University of Massachusetts Lowell\s*28 majors/ })).toHaveAttribute("href", "/stem-majors?school=umass-lowell");
  await expect(page.getByText("Majors for MCPHS Boston and CU Boulder aren't listed yet.")).toBeVisible();

  await page.goto("/stem-majors?major=computer-science");
  await expect(page.getByRole("heading", { level: 1, name: "Computer Science at Clemson" })).toBeVisible();
  const contents = page.getByRole("navigation", { name: "On this page" });
  await expect(contents.getByRole("link")).toHaveText(["About this major", "Careers and pay", "Before you choose", "Sources"]);
  await contents.getByRole("link", { name: "Before you choose" }).click();
  await expect(page.getByRole("heading", { name: "Before You Choose" })).toBeInViewport();

  await page.goto("/stem-majors?major=not-a-real-major");
  await expect(page).toHaveURL(/\/stem-majors$/);
});

test("mobile filters collapse after a category is selected", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/stem-majors?school=clemson");
  const filters = page.locator("details").filter({ hasText: "Filters" }).first();
  await filters.locator("summary").click();
  await expect(filters).toHaveAttribute("open", "");
  await filters.getByRole("button", { name: /^Engineering/ }).click();
  await expect(filters).not.toHaveAttribute("open", "");
  await expect(filters.locator("summary")).toContainText("Engineering");
  await expect(filters.locator("summary")).toBeFocused();
});


test("small screens do not overflow and retain both opening actions", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/stem-majors?school=umass-lowell&major=nursing");
    await expect(page.getByRole("link", { name: "Ask about Nursing" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View degree requirements" })).toBeVisible();
    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflows).toBe(false);
  }
});

test("Clemson decision guidance stays compact without horizontal overflow", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/stem-majors?school=clemson&major=automotive-engineering");
    await expect(page.getByRole("heading", { name: "Before You Choose" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Longer-term context" })).toBeVisible();
    await expect(page.getByText("Sources & How to Read This Guide", { exact: true })).toBeVisible();
    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflows).toBe(false);
  }

  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/stem-majors?school=clemson&major=computer-information-systems");
  const areaBadge = page.getByText("Computing & Information", { exact: true });
  const bannerTitle = page.locator("#major-summary-title");
  await expect(page.getByText("Clemson · B.S.", { exact: true })).toBeVisible();
  const areaBadgeBox = await areaBadge.boundingBox();
  const bannerTitleBox = await bannerTitle.boundingBox();
  expect(areaBadgeBox).not.toBeNull();
  expect(bannerTitleBox).not.toBeNull();
  expect(areaBadgeBox!.y + areaBadgeBox!.height).toBeLessThanOrEqual(bannerTitleBox!.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("Clemson opening snapshots preserve their proportions and adapt to desktop height", async ({ page }) => {
  const majors = [
    "automotive-engineering",
    "food-science-human-nutrition",
    "agricultural-mechanization-business",
    "computer-information-systems",
    "nursing",
  ];

  for (const viewport of [{ width: 1582, height: 1017 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);

    for (const major of majors) {
      await page.goto(`/stem-majors?school=clemson&major=${major}`);

      const snapshot = page.getByTestId("major-opening-snapshot");
      await expect(snapshot).toBeVisible();
      const snapshotBox = await snapshot.boundingBox();

      expect(snapshotBox, `${major} at ${viewport.width}x${viewport.height}`).not.toBeNull();
      expect(snapshotBox!.width, major).toBeCloseTo(1184, 0);
      expect(snapshotBox!.y + snapshotBox!.height, major).toBeLessThanOrEqual(viewport.height);
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/stem-majors?school=clemson&major=automotive-engineering");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("font-size", "44px");
});

test("all 39 Clemson opening snapshots fit both approved desktop targets", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Complete inventory geometry is audited once in Chromium.");
  test.setTimeout(240_000);

  await page.goto("/stem-majors?school=clemson");
  const guideLinks = page.locator('main a[href^="/stem-majors?school=clemson&major="]');
  await expect(guideLinks).toHaveCount(12);
  while (await page.getByRole("button", { name: /Show \d+ more majors/ }).count()) {
    await page.getByRole("button", { name: /Show \d+ more majors/ }).click();
  }
  const guideHrefs = Array.from(new Set(await guideLinks.evaluateAll(
    (links) => links.map((link) => link.getAttribute("href")).filter(Boolean) as string[],
  )));
  expect(guideHrefs).toHaveLength(39);

  for (const viewport of [{ width: 1582, height: 1017 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const href of guideHrefs) {
      await page.goto(href);
      const snapshot = page.getByTestId("major-opening-snapshot");
      const snapshotBox = await snapshot.boundingBox();
      expect(snapshotBox, `${href} at ${viewport.width}x${viewport.height}`).not.toBeNull();
      expect(snapshotBox!.width, href).toBeCloseTo(1184, 0);
      expect(snapshotBox!.y + snapshotBox!.height, href).toBeLessThanOrEqual(viewport.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), href).toBe(false);
    }
  }
});

test("Clemson guide reflows at simulated 200 percent zoom", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Zoom geometry is audited once in Chromium.");
  await page.setViewportSize({ width: 720, height: 450 });
  await page.goto("/stem-majors?school=clemson&major=automotive-engineering");

  const snapshot = page.getByTestId("major-opening-snapshot");
  const cards = snapshot.locator(":scope > *");
  await expect(cards).toHaveCount(2);
  const first = await cards.nth(0).boundingBox();
  const second = await cards.nth(1).boundingBox();
  expect(first).not.toBeNull();
  expect(second).not.toBeNull();
  expect(second!.y).toBeGreaterThan(first!.y + first!.height - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("Clemson requirement actions use specific current catalog programs", async ({ page }) => {
  await page.goto("/stem-majors?school=clemson&major=automotive-engineering");
  await expect(page.getByRole("link", { name: "View degree requirements" })).toHaveAttribute(
    "href",
    "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16855",
  );

  await page.goto("/stem-majors?school=clemson&major=nursing");
  const degreeOptions = page.locator("details").filter({ hasText: "View degree options" });
  await degreeOptions.getByText("View degree options", { exact: true }).click();
  await expect(degreeOptions.getByRole("link")).toHaveCount(5);
  await expect(degreeOptions.getByRole("link", { name: /Nursing, B\.S\./ })).toHaveAttribute(
    "href",
    "https://catalog.clemson.edu/preview_program.php?catoid=49&poid=16745",
  );
});

test("Clemson career and related-major links open useful specific destinations", async ({ page }) => {
  await page.goto("/stem-majors?school=clemson&major=automotive-engineering");

  await expect(page.getByRole("link", { name: "More O*NET careers for Automotive Engineering" })).toHaveAttribute(
    "href",
    "https://www.onetonline.org/crosswalk/CIP?s=140101&g=Go",
  );
  await expect(page.getByRole("link", { name: /Mechanical engineer/ })).toHaveAttribute(
    "href",
    "https://www.mynextmove.org/profile/summary/17-2141.00",
  );

  const relatedMajor = page.getByRole("link", { name: "Mechanical Engineering", exact: true });
  await expect(relatedMajor).not.toHaveAttribute("target", "_blank");
  await relatedMajor.click();
  await expect(page).toHaveURL("/stem-majors?school=clemson&major=mechanical-engineering");
  await expect(page.getByRole("heading", { level: 1, name: "Mechanical Engineering at Clemson" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  await page.goto("/stem-majors?school=clemson&major=health-science");
  await expect(page.getByText("No direct O*NET major map", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /More O\*NET careers for Health Science/ })).toHaveCount(0);
});

test("school-aware Ask tracks remain explicit", async ({ page }) => {
  await page.goto("/stem-majors?school=umass-lowell&major=nursing");
  await expect(page.getByRole("link", { name: "Ask about Nursing" })).toHaveAttribute("href", "/ask?school=umass-lowell&major=Nursing&track=Nursing&source=major-discovery");

  await page.goto("/stem-majors?school=clemson&major=agribusiness");
  await expect(page.getByRole("link", { name: "Ask about Agribusiness" })).toHaveAttribute("href", "/ask?school=clemson&major=Agribusiness&track=Agriculture%20and%20food%20systems&source=major-discovery");
});
