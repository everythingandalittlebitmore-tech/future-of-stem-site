import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

const localDownloads = [
  "/tools/download/student-semester-toolkit",
  "/tools/download/class-calendar-csv",
  "/tools/download/exam-calendar-csv",
  "/tools/download/study-reminders-csv",
  "/tools/download/registration-planner",
];

test("canonical sitemap routes and their internal links resolve", async ({
  browserName,
  page,
  request,
}) => {
  test.skip(browserName !== "chromium", "One network crawl is sufficient for the shared server.");

  const sitemapResponse = await request.get("/sitemap.xml");
  expect(sitemapResponse.status()).toBe(200);
  const sitemapXml = await sitemapResponse.text();
  const routePaths = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, absoluteUrl]) => new URL(absoluteUrl).pathname,
  );
  expect(routePaths.length).toBeGreaterThanOrEqual(10);

  const internalPaths = new Set(routePaths);
  for (const route of routePaths) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(200);

    await page.goto(route);
    const hrefs = await page.locator("a[href]").evaluateAll((anchors) =>
      anchors.map((anchor) => (anchor as HTMLAnchorElement).getAttribute("href") ?? ""),
    );
    for (const href of hrefs) {
      if (!href.startsWith("/") || href.startsWith("//") || href.includes("#")) continue;
      internalPaths.add(new URL(href, "http://local.test").pathname);
    }
  }

  for (const path of [...internalPaths].sort()) {
    const response = await request.get(path);
    expect(response.status(), path).toBeLessThan(400);
  }
});

test("retained manual downloads return nonempty attachment files", async ({
  browserName,
  request,
}) => {
  test.skip(browserName !== "chromium", "One download crawl is sufficient for the shared server.");

  for (const path of localDownloads) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-disposition"], path).toContain("attachment");
    expect((await response.body()).byteLength, path).toBeGreaterThan(10);
  }
});
