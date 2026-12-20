import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const LEGACY_KEYS = [
  "fos-grade-planner-points-preview-v1",
  "fos-grade-planner-v1",
  "fos-grade-planner-course-v1",
  "fos-grade-course-v2",
] as const;

const STANDARD_TABLE = [
  "Assignment\tStatus\tEarned\tPossible\tScenario",
  "Quiz 1\tGraded\t18\t20\t",
  "Midterm\tGraded\t82\t100\t",
  "Final exam\tRemaining\t\t150\t120",
].join("\n");

test.beforeEach(async ({ page }) => {
  await page.goto("/tools/grade-planner");
  await page.evaluate((keys) => keys.forEach((key) => localStorage.removeItem(key)), LEGACY_KEYS);
  await expect(page.getByRole("heading", { name: "Name the course and set your target" })).toBeVisible();
});

async function enterCourse(page: Page) {
  await page.getByLabel("Course name").fill("CHEM 101");
  await page.getByLabel("Target grade").fill("80");
  await page.getByRole("checkbox", { name: /points-based grading system/i }).check();
}

async function importStandardTable(page: Page) {
  await enterCourse(page);
  await page.getByRole("textbox", { name: "Grade table" }).fill(STANDARD_TABLE);
  await page.getByRole("button", { name: "Review pasted table" }).click();
  await expect(page.getByText("3 rows ready for Review")).toBeVisible();
  await expect(page.getByText(/Delimiter: tsv/)).toBeVisible();
  await page.getByRole("button", { name: "Add rows to Review" }).click();
  await expect(page.locator("#plan")).toContainText("Planning is blocked");

  const confirmations = page.getByRole("button", { name: "Confirm imported critical values" });
  await expect(confirmations).toHaveCount(3);
  while (await confirmations.count()) await confirmations.first().click();
}

test("follows paste, preview, add, confirm, and ready calculation path", async ({ page }) => {
  await importStandardTable(page);
  const plan = page.locator("#plan");
  await expect(plan).toContainText("The target remains possible");
  await expect(plan.getByText("Actual", { exact: true }).locator("..")).toContainText("83.33%");
  await expect(plan.getByText("Minimum", { exact: true }).locator("..")).toContainText("37.04%");
  await expect(plan.getByText("Maximum", { exact: true }).locator("..")).toContainText("92.59%");
  await expect(plan.getByText("Average needed", { exact: true }).locator("..")).toContainText("77.33%");
  await expect(plan).toContainText("You need 116.00 points, an average of 77.33%");
  await expect(page.getByRole("button", { name: "Download workbook" })).toBeEnabled();
});

test("keeps Actual separate from the per-remaining-row what-if", async ({ page }) => {
  await importStandardTable(page);
  const plan = page.locator("#plan");
  await expect(plan.getByText("Actual", { exact: true }).locator("..")).toContainText("83.33%");
  await expect(plan).toContainText("81.48%");

  const remaining = page.getByRole("region", { name: "Remaining" });
  await remaining.getByLabel("What-if (optional)").fill("90");
  await expect(plan).toContainText("70.37%");
  await expect(plan.getByText("Actual", { exact: true }).locator("..")).toContainText("83.33%");
  await expect(plan).toContainText("It never changes Actual");
});

test("blocks ambiguous paste and unsupported grading rules", async ({ page }) => {
  await enterCourse(page);
  await page.getByRole("textbox", { name: "Grade table" }).fill("Essay score unknown");
  await page.getByRole("button", { name: "Review pasted table" }).click();
  await expect(page.getByText("1 row ready for Review")).toBeVisible();
  await expect(page.getByText(/Whitespace row layout is ambiguous/)).toBeVisible();
  await page.getByRole("button", { name: "Add rows to Review" }).click();
  await expect(page.locator("#plan")).toContainText("Planning is blocked");

  await page.getByRole("textbox", { name: "Grade table" }).fill("Assignment\tStatus\tEarned\tPossible\nEssay\tWeighted\t10\t20");
  await page.getByRole("button", { name: "Review pasted table" }).click();
  await expect(page.getByText("1 row ready for Review")).toBeVisible();
  await expect(page.getByText(/needs manual resolution/i)).toBeVisible();
  await page.getByRole("button", { name: "Add rows to Review" }).click();
  await expect(page.locator("#plan")).toContainText("Planning is blocked");
  await expect(page.getByRole("button", { name: "Confirm imported critical values" }).first()).toBeDisabled();
  await expect(page.getByRole("button", { name: "Download workbook" })).toBeDisabled();
});

test("supports manual-row fallback and downloads reviewed backup and workbook", async ({ page }) => {
  await enterCourse(page);
  await page.getByRole("button", { name: "Add one row manually" }).click();
  let remaining = page.getByRole("region", { name: "Remaining" });
  await remaining.getByLabel("Title").fill("Quiz 1");
  await remaining.getByLabel("Status").selectOption("graded");

  const graded = page.getByRole("region", { name: "Graded" });
  await graded.getByLabel("Earned").fill("18");
  await graded.getByLabel("Possible").fill("20");

  await page.getByRole("button", { name: "Add one row manually" }).click();
  remaining = page.getByRole("region", { name: "Remaining" });
  await remaining.getByLabel("Title").fill("Final exam");
  await remaining.getByLabel("Possible").fill("80");
  await remaining.getByLabel("What-if (optional)").fill("70");
  await expect(page.locator("#plan")).toContainText("Separate what-if scenario");

  const backupPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download Grade Planner backup" }).click();
  const backup = await backupPromise;
  expect(backup.suggestedFilename()).toBe("chem-101-backup.json");
  expect(await backup.path()).toBeTruthy();

  const workbookPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download workbook" }).click();
  const workbook = await workbookPromise;
  expect(workbook.suggestedFilename()).toBe("chem-101.xlsx");
  expect(await workbook.path()).toBeTruthy();
});

test("reload clears session state and Finish and clear removes only Grade Planner keys", async ({ page }) => {
  await enterCourse(page);
  await page.getByRole("textbox", { name: "Grade table" }).fill(STANDARD_TABLE);
  await page.reload();
  await expect(page.getByLabel("Course name")).toHaveValue("");
  await expect(page.getByLabel("Target grade")).toHaveValue("");
  await expect(page.getByRole("textbox", { name: "Grade table" })).toHaveValue("");

  await page.evaluate((keys) => {
    keys.forEach((key) => localStorage.setItem(key, "legacy"));
    localStorage.setItem("unrelated-user-setting", "keep");
  }, LEGACY_KEYS);
  await page.getByRole("button", { name: "Finish and clear" }).click();
  await page.getByRole("button", { name: "Yes, finish and clear" }).click();
  await expect(page.getByText("Grade Planner data cleared from this tab.")).toBeVisible();
  await expect.poll(() => page.evaluate((keys) => ({
    gradePlanner: keys.map((key) => localStorage.getItem(key)),
    unrelated: localStorage.getItem("unrelated-user-setting"),
  }), LEGACY_KEYS)).toEqual({ gradePlanner: [null, null, null, null], unrelated: "keep" });
});

test("has no 320px overflow or serious automated accessibility violations", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "critical" || violation.impact === "serious")).toEqual([]);
});
