import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("teacher page states the talk facts and preselects the chapter", async ({ page }) => {
  await page.goto("/presentations?chapter=mcphs");
  await expect(page.getByRole("heading", { level: 1, name: "Request a presentation" })).toBeVisible();
  await expect(page.getByText("About 30 minutes, plus about 15 minutes of questions")).toBeVisible();
  await expect(page.getByText("A TV or projector")).toBeVisible();
  await expect(page.getByLabel("Closest chapter")).toHaveValue("mcphs");
  await expect(page.getByRole("link", { name: "Open in your email app" })).toHaveAttribute("href", /^mailto:nielsr@clemson\.edu\?/);
});

test("required fields are explained and focused in order", async ({ page }) => {
  await page.goto("/presentations");
  await page.locator('form[data-hydrated="true"]').waitFor();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("Choose the chapter closest to your school.")).toBeVisible();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByLabel("Closest chapter")).toBeFocused();
});

test("a sent request says what happens next", async ({ page }) => {
  let sent: Record<string, unknown> | null = null;
  await page.route("**/api/contact", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ json: { ok: true, mode: "sent" } });
  });
  await page.goto("/presentations?chapter=cu-boulder");
  await page.locator('form[data-hydrated="true"]').waitFor();
  await page.getByLabel("Your name").fill("Test Teacher");
  await page.getByLabel("School email").fill("teacher@example.org");
  await page.getByLabel("School and town").fill("Example High School, Boulder");
  await page.getByLabel("Grade 11").check();
  await page.getByLabel("One class").check();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request sent to the CU Boulder chapter" })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("will email you at teacher@example.org to agree on a date. Nothing is booked until then.");
  expect(sent).toMatchObject({ kind: "presentation_request", campusCode: "cu-boulder", grades: "11", groupSize: "One class" });
});

test("a failed send keeps the request and offers email or copy", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ status: 503, json: { ok: false, mode: "unavailable", error: "unavailable" } }));
  await page.goto("/presentations?chapter=clemson");
  await page.locator('form[data-hydrated="true"]').waitFor();
  await page.getByLabel("Your name").fill("Test Teacher");
  await page.getByLabel("School email").fill("teacher@example.org");
  await page.getByLabel("School and town").fill("Example High School");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("nielsr@clemson.edu");
  await expect(page.getByLabel("Your name")).toHaveValue("Test Teacher");
});

test("teacher page has no serious accessibility violations", async ({ page }) => {
  await page.goto("/presentations");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);
});

test("every Request a presentation button leads to the teacher page", async ({ page, isMobile }) => {
  await page.goto("/schools/clemson");
  if (!isMobile) {
    await expect(page.locator("header").getByRole("link", { name: "Request a presentation" })).toHaveAttribute("href", "/presentations?chapter=clemson");
  }
  await page.goto("/");
  await expect(page.getByRole("link", { name: /For teachers/ })).toHaveAttribute("href", "/presentations");
});
