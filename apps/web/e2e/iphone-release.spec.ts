import { expect, test } from "@playwright/test";

const canonicalRoutes = [
  "/",
  "/start",
  "/schools/clemson",
  "/schools/mcphs",
  "/schools/umass-lowell",
  "/schools/cu-boulder",
  "/chapters/new",
  "/ask",
  "/stem-majors",
  "/resources/classes",
  "/tools",
  "/tools/semester-command-center",
  "/tools/grade-planner",
  "/tools/registration",
  "/privacy",
  "/more",
] as const;

const phoneViewports = [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 393, height: 852 },
  { width: 430, height: 932 },
  { width: 844, height: 390 },
] as const;

const primaryTargets: Partial<Record<(typeof canonicalRoutes)[number], string>> = {
  "/": 'main a[href="/start"]',
  "/start": 'input[name="campus-search"]',
  "/chapters/new": '#chapter-request-form input[name="name"]',
  "/ask": 'textarea[name="question"]',
  "/stem-majors": 'nav[aria-label="Choose a school"] a',
  "/resources/classes": 'input[name="course-resource-search"]',
  "/tools": "[data-tool-suite-card]",
  "/tools/grade-planner": 'input[name="course-name"]',
  "/tools/registration": 'a[href="#download-board"]',
};

const isVercelPreviewToolbarError = (text: string) =>
  process.env.PLAYWRIGHT_EXTERNAL_SERVER === "true"
  && text.includes("https://vercel.live/_next-live/feedback/feedback.js")
  && text.includes("Content Security Policy");

test.describe("iPhone release matrix", () => {
  for (const viewport of phoneViewports) {
    test(`all canonical routes reflow at ${viewport.width}x${viewport.height}`, async ({ browserName, page }) => {
      test.skip(!["chromium", "webkit"].includes(browserName), "The release matrix targets Chromium and WebKit.");

      await page.setViewportSize(viewport);

      for (const route of canonicalRoutes) {
        const consoleErrors: string[] = [];
        const onConsole = (message: { type(): string; text(): string }) => {
          if (message.type() !== "error") return;
          const text = message.text();
          if (isVercelPreviewToolbarError(text)) return;
          consoleErrors.push(text);
        };
        page.on("console", onConsole);

        const response = await page.goto(route, { waitUntil: "domcontentloaded" });
        expect(response?.status(), `${route} response at ${viewport.width}px`).toBeLessThan(400);
        await page.locator("h1:visible").first().waitFor({ state: "visible" });
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        if (route === "/tools/grade-planner") {
          await page.locator('input[name="course-name"]').waitFor({ state: "visible" });
        }

        const layout = await page.evaluate(() => {
          const editableFields = Array.from(document.querySelectorAll("input, select, textarea"))
            .filter((element) => {
              const style = getComputedStyle(element);
              const input = element as HTMLInputElement;
              return style.display !== "none" && style.visibility !== "hidden" && input.type !== "hidden" && input.type !== "file";
            })
            .map((element) => ({ field: `${element.tagName.toLowerCase()}[name="${(element as HTMLInputElement).name}"]`, fontSize: Number.parseFloat(getComputedStyle(element).fontSize) }));
          const viewportMeta = document.querySelector('meta[name="viewport"]')?.getAttribute("content") ?? "";
          return {
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            editableFields,
            viewportMeta,
          };
        });

        expect(layout.overflow, `${route} document overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
        expect(layout.editableFields.filter((field) => field.fontSize < 16), `${route} editable font sizes at ${viewport.width}px`).toEqual([]);
        expect(layout.viewportMeta).toContain("width=device-width");
        expect(layout.viewportMeta).toContain("viewport-fit=cover");
        expect(layout.viewportMeta).not.toMatch(/maximum-scale|user-scalable=no/);

        const headingBox = await page.locator("h1:visible").first().boundingBox();
        expect(headingBox, `${route} heading box`).not.toBeNull();
        expect(headingBox!.y, `${route} primary context position at ${viewport.width}px`).toBeLessThan(Math.max(900, viewport.height * 1.5));

        const primarySelector = primaryTargets[route];
        if (primarySelector) {
          const target = page.locator(`${primarySelector}:visible`).first();
          await expect(target, `${route} primary target`).toBeVisible();
          const targetBox = await target.boundingBox();
          expect(targetBox).not.toBeNull();
          expect(targetBox!.height, `${route} primary target height`).toBeGreaterThanOrEqual(44);
          expect(targetBox!.y, `${route} primary task position`).toBeLessThan(Math.max(1100, viewport.height * 1.8));
        }

        expect(consoleErrors, `${route} console errors at ${viewport.width}px`).toEqual([]);
        page.off("console", onConsole);
      }

      await page.goto("/");
      await page.waitForTimeout(3000);
      const menuButton = page.getByRole("button", { name: "Open menu" });
      if (viewport.width < 1024) {
        await expect(menuButton).toBeVisible();
        const menuBox = await menuButton.boundingBox();
        expect(menuBox!.width).toBeGreaterThanOrEqual(44);
        expect(menuBox!.height).toBeGreaterThanOrEqual(44);
        await menuButton.click();
        const mobileCta = page.locator("#fos-mobile-menu > a").first();
        await expect(mobileCta).toBeVisible();
        const ctaBox = await mobileCta.boundingBox();
        expect(ctaBox!.x).toBeGreaterThanOrEqual(0);
        expect(ctaBox!.x + ctaBox!.width).toBeLessThanOrEqual(viewport.width);
      }
    });
  }

  test("phone focus and progressive results remain operable", async ({ browserName, page }) => {
    test.skip(!["chromium", "webkit"].includes(browserName), "The release matrix targets Chromium and WebKit.");
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto("/");
    const menuButton = page.getByRole("button", { name: "Open menu" });
    await menuButton.focus();
    await expect(menuButton).toBeFocused();
    await expect(menuButton).toHaveCSS("outline-style", /^(?!none$).+/);

    await page.goto("/stem-majors?school=clemson");
    const cards = page.locator('main a[href^="/stem-majors?school=clemson&major="]');
    await page.waitForTimeout(3000);
    await expect(cards).toHaveCount(12);
    await page.getByRole("button", { name: "Show 12 more majors" }).focus();
    await page.keyboard.press("Enter");
    await expect(cards).toHaveCount(24);
    await page.getByRole("textbox", { name: /Search Clemson majors/ }).fill("engineering");
    expect(await cards.count()).toBeLessThanOrEqual(12);
  });
});

