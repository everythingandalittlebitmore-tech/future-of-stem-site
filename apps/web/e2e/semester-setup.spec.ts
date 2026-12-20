import { test, expect } from "@playwright/test";
import { createHash } from "node:crypto";

test("direct entry preserves school and selected output", async ({ page }) => {
  await page.goto("/tools/semester-command-center?school=penn-state&tool=calendar");
  const tool = page.locator(".fos-semester-setup");
  await expect(tool.getByRole("heading", { name: "Semester Setup", exact: true })).toBeVisible();
  await expect(tool.locator("#school")).toHaveValue("Penn State");
  await expect(tool.locator("#starterNeed")).toBeHidden();
  await expect(tool.locator("#syllabusNeed")).toBeHidden();
  await tool.locator('[data-step="1"]').click();
  await expect(tool.locator("#prompt")).toHaveValue(/Semester_Calendar\.ics/);
  await expect(tool.locator("#prompt")).not.toHaveValue(/\.xlsx/);
});

test("original workbook download contains exact reviewed bytes", async ({ page }) => {
  await page.goto("/tools/semester-command-center?school=clemson");
  // Wait for client hydration before opening native disclosure content. An
  // immediate pre-hydration click can be replaced as React attaches the
  // controller, especially on the slower mobile CI project.
  await expect(page.locator("#school")).toBeEnabled();
  await page.getByText("Get the files individually, or see how to open the ZIP", { exact: true }).click();
  await expect(page.locator("details.download-help")).toHaveJSProperty("open", true);
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#directGrades").click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("Grade_Calculator_Integrated_Final.xlsx");
  const stream = await download.createReadStream();
  expect(stream).not.toBeNull();
  const hash = createHash("sha256");
  for await (const chunk of stream!) hash.update(chunk);
  expect(hash.digest("hex")).toBe("9442b0ce9b4e1753e33a6700da84b7802aff3132de47b5c436520d05ae3141f9");
});

test("clipboard denial exposes the full request and leaves ChatGPT link usable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("Test: permission denied")) },
    });
  });
  await page.goto("/tools/semester-command-center");
  await page.locator('[data-step="1"]').click();
  await page.locator("#handoff").click();
  await expect(page.locator("#handoffStatus")).toContainText("manually");
  await expect(page.locator("#prompt")).toBeFocused();
  await expect(page.locator("#openChatGPT")).toHaveAttribute("href", "https://chatgpt.com/");
  await expect(page.locator("#openChatGPT")).toHaveAttribute("target", "_blank");
});

test("tool fits a narrow phone and survives navigation away and back", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/tools/semester-command-center");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator('[data-step="1"]').click();
  await page.goto("/tools");
  await page.getByRole("link", { name: /Open Semester Setup:/ }).click();
  await expect(page.locator("#handoff")).toHaveCount(1);
  await page.locator('[data-step="1"]').click();
  await expect(page.locator("#prompt")).toHaveValue(/Create and attach these finished files:/);
});

test("term preferences survive reload without storing student material", async ({ page }) => {
  await page.goto("/tools/semester-command-center?school=clemson");
  await page.locator("#term").selectOption("Spring");
  await page.locator("#year").fill("2027");
  await page.locator("#year").blur();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("fos-semester-setup-v1") || "{}"))).toMatchObject({ term: "Spring", year: 2027 });
  await page.reload();
  await expect(page.locator("#term")).toHaveValue("Spring");
  await expect(page.locator("#year")).toHaveValue("2027");
  const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem("fos-semester-setup-v1") || "{}"));
  expect(Object.keys(prefs).sort()).toEqual(["school", "term", "timezone", "version", "year"]);
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
});

test("the full request is copied and keeps fixed syllabus geometry", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (text: string) => { document.documentElement.dataset.copiedRequest = text; },
    } });
  });
  await page.goto("/tools/semester-command-center");
  await page.locator('[data-step="1"]').click();
  await page.locator("#handoff").click();
  await expect(page.locator("#handoffStatus")).toContainText("Request copied");
  expect(await page.locator("html").getAttribute("data-copied-request")).toBe(await page.locator("#prompt").inputValue());
  const full = await page.locator("#fullPrompt").inputValue();
  expect(full).toContain("original-templates-1.3");
  expect(full).toContain("Do not insert, delete, resize or move syllabus rows");
  expect(full).toContain("create the files immediately");
});

test("old data is kept until explicitly deleted, without touching other tools", async ({ page }) => {
  await page.goto("/tools/semester-command-center");
  await page.evaluate(() => {
    localStorage.setItem("fos-semester-command-center-v1", "old draft");
    localStorage.setItem("fos-google-calendar-example", "old calendar id");
    localStorage.setItem("unrelated-tool", "keep");
  });
  await page.reload();
  await expect(page.locator("#legacyData")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("fos-semester-command-center-v1"))).toBe("old draft");
  await page.locator("#legacyData summary").click();
  await page.locator("#clearLegacy").click();
  await expect(page.locator("#legacyStatus")).toContainText("deleted");
  expect(await page.evaluate(() => localStorage.getItem("fos-semester-command-center-v1"))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("fos-google-calendar-example"))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("unrelated-tool"))).toBe("keep");
});

test("every new download endpoint serves a real attachment and rejects unknown names", async ({ request }) => {
  const assets = ["semester-setup-pack", "combined-syllabus-pack", "grade-calculator-pack", "combined-syllabus-template", "grade-calculator-template", "semester-setup-instructions", "semester-calendar-example"];
  for (const asset of assets) {
    const response = await request.get(`/tools/download/${asset}`);
    expect(response.ok(), asset).toBe(true);
    expect(response.headers()["content-disposition"]).toContain("attachment;");
    const bytes = await response.body();
    expect(bytes.length, asset).toBeGreaterThan(100);
    if (asset.includes("pack") || asset.includes("template")) expect(bytes.subarray(0, 2).toString()).toBe("PK");
  }
  for (const asset of ["missing", "constructor", "__proto__"]) {
    expect((await request.get(`/tools/download/${asset}`)).status()).toBe(404);
  }
});
