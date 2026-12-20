import { expect, test } from "@playwright/test";

test("public homepage routes students into the school flow", async ({ page, isMobile }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Future of STEM", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Find your campus", exact: true }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Tools" })).toHaveAttribute("href", "/tools");
  if (!isMobile) {
    await expect(page.getByRole("button", { name: "Explore" })).toHaveCount(0);
    await expect(page.locator("header").getByRole("link", { name: "Request a presentation" })).toHaveAttribute("href", "/presentations");
  }
  await expect(page.getByRole("heading", { name: "Meet the founders." })).toBeVisible();
  await expect(page.locator("[data-founder-card]")).toHaveCount(2);
  await expect(page.getByRole("link", { name: /Future of STEM home/i }).first()).toBeVisible();
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^(account|admin|login|log in)$/i })).toHaveCount(0);
});


test("start page keeps campus choices above the fold and reflows on phones", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/start");

  const campusCards = page.locator('main a[aria-label^="View "]');
  await expect(campusCards).toHaveCount(4);
  const desktopBoxes = await campusCards.evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().toJSON()));
  expect(desktopBoxes.every((box) => box.bottom <= 756)).toBeTruthy();
  expect(new Set(desktopBoxes.map((box) => Math.round(box.top))).size).toBe(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const firstCard = page.getByRole("link", { name: "View Clemson University campus" });
  await expect(firstCard).toBeVisible();
  const mobileBox = await firstCard.boundingBox();
  expect(mobileBox?.y ?? 9999).toBeLessThan(844);
  expect((mobileBox?.y ?? 0) + (mobileBox?.height ?? 9999)).toBeLessThanOrEqual(844);

  await page.setViewportSize({ width: 320, height: 568 });
  await page.reload();
  const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(horizontalOverflow).toBeLessThanOrEqual(1);
});test("start flow opens Clemson advice, tools, and resources in order", async ({ page }) => {
  await page.goto("/start");

  await expect(page.getByRole("heading", { name: "Find your campus" })).toBeVisible();
  await expect(page.getByText("What school are you thinking about?")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Start a campus chapter" })).toBeVisible();
  await page.getByRole("link", { name: "View Clemson University campus" }).click();
  await expect(page).toHaveURL(/\/schools\/clemson$/);
  await expect(page.getByRole("heading", { name: "Future of STEM at Clemson." })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ask a Clemson question/ })).toHaveAttribute(
    "href",
    "/ask?school=clemson",
  );
  const toolkit = page.locator('main a[href="/tools?school=clemson"]').filter({ hasText: "Student tools" }).first();
  await expect(toolkit).toHaveAttribute("href", "/tools?school=clemson");
  await toolkit.click();
  await expect(page).toHaveURL(/\/tools\?school=clemson$/);
  await expect(page.getByRole("link", { name: /Open Semester Setup:/ })).toHaveAttribute(
    "href",
    "/tools/semester-command-center?school=clemson",
  );

  await page.goto("/tools/semester-command-center");
  await expect(page).toHaveURL(/\/tools\/semester-command-center$/);
  await expect(page.getByRole("heading", { name: "Semester Setup", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Get your files ready" })).toBeVisible();
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  await page.getByRole("button", { name: "2 · Use ChatGPT", exact: true }).click();
  await expect(page.locator("#handoff")).toBeVisible();
  await expect(page.locator("#prompt")).toHaveValue(/Create and attach these finished files:/);
  await expect(page.getByRole("link", { name: /^(account|admin|login|log in)$/i })).toHaveCount(0);
});

test("the current campuses and chapter request are discoverable", async ({ page }) => {
  await page.goto("/start");
  await expect(page.getByRole("link", { name: "View Penn State University campus" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "View UMass Lowell campus" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start a campus chapter" })).toBeVisible();

  await page.goto("/schools/penn-state");
  await expect(page.getByRole("heading", { name: "Penn State University" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  await page.goto("/chapters/new");
  await expect(page.getByRole("heading", { name: "Build Your Own Chapter" })).toBeVisible();
  await page.getByLabel("School").fill("Georgia Tech");
  await page.getByLabel("Why do you want a chapter?").fill("Please help us start a Future of STEM chapter.");
  await page.getByLabel("Reply email").fill("taylor@example.com");
  await page.locator("summary").filter({ hasText: "Add context" }).click();
  await page.getByLabel("Name").fill("Taylor Student");
  await page.getByRole("button", { name: "Interested students" }).click();
  await expect(page.getByRole("button", { name: "Interested students" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Copy request text" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send chapter request" })).toBeEnabled();
});

test("Clemson mentor request provides a safe no-login fallback", async ({ page }) => {
  await page.goto("/mentor-prompt?school=clemson");
  await expect(page).toHaveURL(/\/ask\?school=clemson$/);
  await expect(page.getByRole("heading", { name: "Ask a Clemson question." })).toBeVisible();
  await expect(page.getByText("General / Not sure", { exact: true }).first()).toBeVisible();
  await page.getByLabel("Your question").fill("I do not understand what to study for the first exam.");
  await page.getByLabel("Reply email").fill("taylor@example.com");
  await expect(page.getByRole("button", { name: "Send Question" })).toBeVisible();
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
});

test("registration tools page separates Clemson login-gated comparison work", async ({ page }) => {
  await page.goto("/tools/registration");

  await expect(page.getByRole("heading", { name: "Plan registration / compare classes" })).toBeVisible();
  await expect(page.getByText(/Clemson login-gated work stays manual and external/i)).toBeVisible();
  await expect(page.getByRole("navigation", { name: "In this setup" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Download registration planner/i }).first()).toBeVisible();

  await expect(page.locator("section#grade-data").getByRole("link", { name: /Clemson grade reports/i }).first()).toHaveAttribute("target", "_blank");
  await expect(page.locator("section#iroar-plan").getByRole("link", { name: /iROAR access/i }).first()).toHaveAttribute("target", "_blank");
  await expect(page.locator("section#professor-notes").getByRole("link", { name: /Rate My Professors Clemson/i }).first()).toHaveAttribute("target", "_blank");
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^(account|admin|login|log in)$/i })).toHaveCount(0);
});

test("inactive Ask campuses stay honest and disabled", async ({ page }) => {
  await page.goto("/mentor-prompt?school=umass-lowell");
  await expect(page).toHaveURL(/\/ask\?school=umass-lowell$/);
  await expect(page.getByRole("heading", { name: "UMass Lowell is coming soon." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The form is not open for UMass Lowell yet." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send Question" })).toHaveCount(0);
});

test("contact API returns a private no-cache availability error when the provider is not configured", async ({ request }) => {
  const response = await request.post("/api/contact", {
    data: {
      kind: "mentor",
      schoolName: "Clemson University",
      schoolLabel: "Clemson",
      track: "Chemistry",
      questionType: "Professor or class tips",
      urgency: "Before an exam",
      course: "CHEM 1010",
      question: "How should I prepare for this professor's first exam?",
      replyEmail: "taylor@example.com",
    },
  });

  expect(response.status()).toBe(503);
  const payload = await response.json();
  expect(payload.mode).toBe("unavailable");
  expect(payload.subject).toBeUndefined();
  expect(payload.text).toBeUndefined();
  expect(response.headers()["cache-control"]).toBe("no-store");
});
