import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const publicPages = ["/", "/start", "/schools/clemson", "/ask", "/chapters/new", "/tools"] as const;

test("Tools opens Semester Setup on desktop and phone with a path to all tools", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    if (width < 1024) await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: width < 1024 ? "Mobile" : "Primary", exact: true })
      .getByRole("link", { name: "Tools", exact: true }).click();
    await expect(page).toHaveURL(/\/tools\/semester-command-center$/);
    await expect(page.getByRole("heading", {name: "Semester Setup", exact: true})).toBeVisible();
    await page.getByRole("link", {name: "Browse all student tools", exact: true}).click();
    await expect(page).toHaveURL(/\/tools$/);
    await expect(page.getByRole("link", { name: /Preview Grade Planner/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Preview Registration Planner/ })).toBeVisible();
  }
});

test("launch pages retain context and public campus availability", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/Three campuses|three schools/i)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Meet the founders." })).toBeVisible();
  await expect(page.locator("[data-founder-card] img")).toHaveCount(2);

  await page.goto("/start");
  await expect(page.getByRole("link", { name: "View Clemson University campus" })).toBeVisible();
  await expect(page.locator(".campus-link")).toHaveCount(4);
  await expect(page.getByRole("link", { name: "View UMass Lowell campus" })).toBeVisible();
  await page.getByRole("searchbox").fill("unlisted college");
  await expect(page.getByRole("link", { name: "Start a chapter at your school", exact:true })).toHaveAttribute("href", "/chapters/new");

  await page.goto("/ask");
  await expect(page.getByText(/Penn State|UMass Lowell/)).toHaveCount(0);
  await expect(page.getByText("This helps organize the shared Clemson inbox.")).toHaveCount(0);

  await page.goto("/tools");
  await expect(page.getByText("Available now", { exact: true })).toBeVisible();
  await expect(page.getByText("Work in progress", { exact: true })).toHaveCount(2);
  await expect(page.getByRole("link", { name: /Preview Grade Planner/ })).toHaveAttribute("href", "/tools/grade-planner");
  await expect(page.getByRole("link", { name: /Preview Registration Planner/ })).toHaveAttribute("href", "/tools/registration");
});

test("Clemson cards and official links keep their launch destinations", async ({ page }) => {
  await page.goto("/schools/clemson");
  await page.locator("summary").filter({hasText:"Official Clemson links"}).click();
  const expectedLinks = [
    ["Ask a Clemson question", "/ask?school=clemson"],
    ["Explore STEM majors", "/stem-majors?school=clemson"],
    ["Student tools", "/tools?school=clemson"],
    ["Academic Calendar", "https://www.clemson.edu/registrar/academic-calendars/"],
    ["Registrar", "https://www.clemson.edu/registrar/"],
    ["Canvas", "https://clemson.instructure.com/"],
    ["CU Navigate", "https://clemson.navigate.eab.com/"],
    ["Academic Success Center", "https://www.clemson.edu/asc/"],
    ["Start a chapter", "/chapters/new"],
  ] as const;

  for (const [name, href] of expectedLinks) {
    await expect(page.getByRole("link", { name: new RegExp(name, "i") }).first()).toHaveAttribute("href", href);
  }
});
test("chapter form validates required fields, handles success and failure", async ({ page }) => {
  await page.route("**/api/contact", async (route) => {
    const body = route.request().postDataJSON();
    expect(body.kind).toBe("school_request");
    expect(body.schoolName).toBe("Georgia Tech");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, mode: "sent" }) });
  });
  await page.goto("/chapters/new");
  await expect(page.getByRole("heading", { name: "Tell us about your school." })).toBeVisible();
  await page.getByRole("button", { name: "Send chapter request" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await page.getByLabel("Your name").fill("Sam Student");
  await page.getByLabel("College email").fill("not-an-email");
  await page.getByLabel("College or university").fill("Georgia Tech");
  await page.getByLabel("Why do you want a chapter?").fill("Students need a shared STEM support chapter.");
  await page.getByRole("button", { name: "Send chapter request" }).click();
  await expect(page.getByText("Enter an email address like name@college.edu.")).toBeVisible();
  await page.getByLabel("College email").fill("student@example.com");
  await page.getByRole("button", { name: "Send chapter request" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Chapter request sent" })).toBeVisible();
  await expect(page.getByText("We'll reply to student@example.com to talk it through.")).toBeVisible();

  await page.reload();
  await page.unroute("**/api/contact");
  await page.route("**/api/contact", (route) => route.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ ok: false, mode: "send_failed" }) }));
  await page.getByLabel("Your name").fill("Sam Student");
  await page.getByLabel("College email").fill("student@example.com");
  await page.getByLabel("College or university").fill("Georgia Tech");
  await page.getByLabel("Why do you want a chapter?").fill("Please keep my text if delivery fails.");
  await page.getByRole("button", { name: "Send chapter request" }).click();
  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("Why do you want a chapter?")).toHaveValue("Please keep my text if delivery fails.");
  await expect(page.getByRole("link", { name: "Open in your email app" })).toHaveAttribute("href", /^mailto:nielsr@clemson\.edu\?subject=Chapter%20request%20-%20Georgia%20Tech/);
});

test("launch pages have no serious accessibility violations or horizontal overflow", async ({ page }) => {
  // This intentionally covers every launch page at three widths, 200% zoom,
  // keyboard focus and three axe scans. Allow the complete matrix to finish on
  // slower Firefox/WebKit CI workers without removing any assertion.
  test.setTimeout(120_000);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
    for (const path of publicPages) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }

  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("/tools");
  await page.evaluate(() => { document.documentElement.style.zoom = "2"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();

  await page.evaluate(() => { document.documentElement.style.zoom = ""; });
  for (const path of ["/ask", "/chapters/new", "/tools", "/resources/classes", "/stem-majors"] as const) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);
  }
});
