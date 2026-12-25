import { expect, test, type Page } from "@playwright/test";

const forms = {
  request: { path: "/request", send: "Send request", sent: "Request sent", fill: { "Your name": "Ms. Test", "Email": "teacher@example.org", "School and town": "Example High School, Greenville" } },
  start: { path: "/chapters/new", send: "Send to Niels", sent: "Sent to Niels", fill: { "Your name": "Sam Test", "Email": "sam@example.edu", "Your college": "Example College" } },
  ask: { path: "/ask", send: "Send question", sent: "Got it", fill: { "Your question": "What is statics like?", "Email for the answer": "kid@example.com" } },
} as const;

/** Stands in for the server and records what the page sent. */
async function answer(page: Page, reply: (count: number) => { status: number; body: unknown; delay?: number }) {
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/contact", async (route) => {
    sent.push(route.request().postDataJSON());
    const { status, body, delay } = reply(sent.length);
    if (delay) await new Promise((done) => setTimeout(done, delay));
    await route.fulfill({ status, json: body });
  });
  return sent;
}
const ok = { status: 200, body: { ok: true, mode: "sent" } };
const broken = { status: 502, body: { ok: false, mode: "send_failed", error: "" } };

async function fill(page: Page, values: Record<string, string>) {
  for (const [label, value] of Object.entries(values)) await page.getByLabel(label, { exact: false }).first().fill(value);
}

for (const [name, form] of Object.entries(forms)) {
  test(`${name}: an empty form points at the first box and sends nothing`, async ({ page }) => {
    const sent = await answer(page, () => ok);
    await page.goto(form.path);
    await page.getByRole("button", { name: form.send }).click();
    const first = page.getByLabel(Object.keys(form.fill)[0], { exact: false }).first();
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator(".err:not(:empty)")).toHaveCount(Object.keys(form.fill).length);
    expect(sent).toHaveLength(0);
  });

  test(`${name}: sends once, says so, and shows what was sent`, async ({ page }) => {
    const sent = await answer(page, () => ({ ...ok, delay: 400 }));
    await page.goto(form.path);
    await fill(page, form.fill);
    const button = page.getByRole("button", { name: form.send });
    await button.dblclick();
    await expect(page.getByRole("button", { name: "Sending" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: form.sent })).toBeFocused();
    for (const value of Object.values(form.fill)) await expect(page.locator(".sent")).toContainText(value);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ website: "", sourcePath: form.path });
    // Coming back later starts fresh.
    await page.reload();
    await expect(page.getByLabel(Object.keys(form.fill)[0], { exact: false }).first()).toHaveValue("");
  });

  test(`${name}: a failed send keeps everything and offers their own email`, async ({ page }) => {
    const sent = await answer(page, (count) => (count === 1 ? broken : ok));
    await page.goto(form.path);
    await fill(page, form.fill);
    await page.getByRole("button", { name: form.send }).click();
    const problem = page.locator(".fail");
    await expect(problem).toBeFocused();
    await expect(problem).toContainText("Everything you typed is still here");
    for (const [label, value] of Object.entries(form.fill)) await expect(page.getByLabel(label, { exact: false }).first()).toHaveValue(value);
    const href = decodeURIComponent((await problem.getByRole("link").getAttribute("href"))!);
    expect(href).toContain("mailto:nielsr@clemson.edu");
    expect(href).toContain(Object.values(form.fill)[name === "ask" ? 0 : 2]);
    await page.getByRole("button", { name: form.send }).click();
    await expect(page.getByRole("heading", { level: 1, name: form.sent })).toBeVisible();
    expect(sent).toHaveLength(2);
  });
}

test("a refresh or the back button loses nothing", async ({ page }) => {
  await page.goto("/request");
  await fill(page, forms.request.fill);
  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("Ms. Test");
  await page.goto("/majors");
  await page.goBack();
  await expect(page.getByLabel("School and town")).toHaveValue("Example High School, Greenville");
});

test("a bad address is caught when they leave the box, and clears as they fix it", async ({ page }) => {
  await page.goto("/request");
  const email = page.getByLabel("Email", { exact: true });
  await expect(page.getByRole("button", { name: "Send request" })).toBeEnabled();
  await email.fill("teacher@school");
  await email.blur();
  await expect(page.locator("#email-error")).toContainText("name@school.org");
  await email.fill("teacher@school.org");
  await expect(page.locator("#email-error")).toBeEmpty();
});

test("a pasted address with stray bits still works", async ({ page }) => {
  const sent = await answer(page, () => ok);
  await page.goto("/request");
  await fill(page, { ...forms.request.fill, "Email": " mailto:teacher@example.org. " });
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request sent" })).toBeVisible();
  expect(sent[0]).toMatchObject({ kind: "talk", email: "teacher@example.org" });
});

test("a wrong address can be fixed after sending", async ({ page }) => {
  const sent = await answer(page, () => ok);
  await page.goto("/request");
  await fill(page, forms.request.fill);
  await page.getByRole("button", { name: "Send request" }).click();
  await page.getByRole("button", { name: /Wrong address/ }).click();
  const email = page.getByLabel("Email", { exact: true });
  await expect(email).toBeFocused();
  await expect(page.getByLabel("Your name")).toHaveValue("Ms. Test");
  await email.fill("teacher2@example.org");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator(".sent")).toContainText("teacher2@example.org");
  expect(sent[1]).toMatchObject({ email: "teacher2@example.org", corrects: "teacher@example.org" });
});

test("feedback needs one tap and stays anonymous", async ({ page }) => {
  const sent = await answer(page, () => ok);
  await page.goto("/feedback");
  await page.getByRole("radio", { name: "Mostly" }).check();
  await page.getByRole("button", { name: "Send feedback" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Thank you" })).toBeVisible();
  expect(sent[0]).toMatchObject({ kind: "feedback", rating: 4 });
  expect(sent[0]).not.toHaveProperty("email");
});

test("a major's page fills in the major on Ask a student", async ({ page }) => {
  await page.goto("/majors/clemson/computer-science");
  await page.getByRole("link", { name: "Ask about this major" }).click();
  await expect(page.getByLabel(/Which major/)).toHaveValue("Computer Science");
});

test("without email set up, the real server never pretends", async ({ page, request }) => {
  test.skip((await (await request.get("/api/contact")).json()).available, "Email is switched on here, so this would send a real one.");
  await page.goto("/request");
  await fill(page, forms.request.fill);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator(".fail")).toContainText("That didn’t send");
  await expect(page.getByRole("heading", { level: 1 })).not.toContainText("sent");
});

test("the whole form works from the keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "No keyboard");
  const sent = await answer(page, () => ok);
  await page.goto("/request");
  await expect(page.getByRole("button", { name: "Send request" })).toBeEnabled();
  await page.getByLabel("Your name").focus();
  await page.keyboard.type("Ms. Test");
  await page.keyboard.press("Tab");
  await page.keyboard.type("teacher@example.org");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Example High School");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Request sent" })).toBeFocused();
  expect(sent).toHaveLength(1);
});
