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
    // A refresh still says it was sent. Asking for another starts fresh.
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: form.sent })).toBeVisible();
    await page.locator(".after button").click();
    await expect(page.getByLabel(Object.keys(form.fill)[0], { exact: false }).first()).toHaveValue("");
    await expect(page.getByLabel(Object.keys(form.fill)[0], { exact: false }).first()).toBeFocused();
    expect(sent).toHaveLength(1);
  });

  test(`${name}: a failed send keeps everything and offers their own email`, async ({ page }) => {
    const sent = await answer(page, (count) => (count === 1 ? broken : ok));
    await page.goto(form.path);
    await fill(page, form.fill);
    await page.getByRole("button", { name: form.send }).click();
    const problem = page.locator(".fail");
    await expect(problem).toBeFocused();
    await expect(problem).toContainText("Everything you typed is still here");
    await expect(problem).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: form.send })).toBeInViewport({ ratio: 1 });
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

test("a slip like gmial.com gets a suggestion, not a wall", async ({ page }) => {
  await page.goto("/request");
  await expect(page.getByRole("button", { name: "Send request" })).toBeEnabled();
  const email = page.getByLabel("Email", { exact: true });
  await email.fill("teacher@gmial.com");
  await page.getByLabel("Your name").focus();
  await page.getByRole("button", { name: "Did you mean teacher@gmail.com?" }).click();
  await expect(email).toHaveValue("teacher@gmail.com");
  await expect(page.getByRole("button", { name: /Did you mean/ })).toHaveCount(0);
});

test("tapping an idea starts the question, and never wipes what's typed", async ({ page }) => {
  await page.goto("/ask");
  const box = page.getByLabel("Your question", { exact: false }).first();
  await expect(page.getByRole("button", { name: "Send question" })).toBeEnabled();
  await page.getByRole("button", { name: "Is computer science mostly coding?" }).click();
  await expect(box).toHaveValue("Is computer science mostly coding?");
  await box.fill("My own question.");
  await page.getByRole("button", { name: "Is computer science mostly coding?" }).click();
  await expect(box).toHaveValue("My own question.\n\nIs computer science mostly coding?");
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

test("each chapter's page asks for a talk with its own college picked", async ({ page }) => {
  for (const [chapter, college] of [["clemson", "Clemson University"], ["mcphs", "MCPHS"], ["umass-lowell", "UMass Lowell"], ["cu-boulder", "CU Boulder"]]) {
    await page.goto(`/schools/${chapter}`);
    for (const link of await page.getByRole("link", { name: "Request a talk", includeHidden: true }).all()) expect(await link.getAttribute("href"), chapter).toBe(`/request?college=${chapter}`);
    await page.locator("[data-hero-action]").getByRole("link", { name: "Request a talk" }).click();
    await expect(page.getByRole("radio", { name: college }), chapter).toBeChecked();
  }
  // It can be changed, and it isn't picked for anyone who comes from somewhere else.
  await page.getByRole("radio", { name: "None of these" }).check();
  await expect(page.getByRole("radio", { name: "CU Boulder" })).not.toBeChecked();
});

test("the college is sent when it's picked, and isn't needed", async ({ page }) => {
  const sent = await answer(page, () => ok);
  await page.goto("/request");
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await fill(page, forms.request.fill);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request sent" })).toBeVisible();
  expect(sent[0].college ?? "").toBe("");
  await page.locator(".after button").click();
  await fill(page, forms.request.fill);
  await page.getByRole("radio", { name: "UMass Lowell" }).check();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator(".sent")).toContainText("UMass Lowell");
  expect(sent[1]).toMatchObject({ kind: "talk", college: "umass-lowell" });
});

test("only promises a visit to a school we can reach, and spring 2027 for new chapters", async ({ page }) => {
  await answer(page, () => ok);
  const say = page.locator(".say");
  for (const [college, has, hasnt] of [["None of these", "You may be too far for us to visit", "pick a day"], ["MCPHS", "pick a day from spring 2027 on", "too far"], ["Clemson University", "to pick a day. Nothing is booked yet", "2027"]]) {
    await page.goto("/request");
    await fill(page, forms.request.fill);
    await page.getByRole("radio", { name: college }).check();
    await page.getByRole("button", { name: "Send request" }).click();
    await expect(page.getByRole("heading", { name: "Request sent" })).toBeVisible();
    await expect(say, college).toContainText(has);
    await expect(say, college).not.toContainText(hasnt);
  }
});

for (const { path, send, fill: values } of [forms.request, forms.start, forms.ask]) {
  test(`${path}: a bad email is pointed out, and pasted extras are tidied`, async ({ page }) => {
    const sent = await answer(page, () => ok);
    await page.goto(path);
    await fill(page, values);
    const email = page.locator("[name=email]");
    for (const bad of ["dana..r@school.org", "josé@school.org", "dana@school_one.org"]) {
      await email.fill(bad);
      // Straight from typing to Send, like a thumb: the button mustn't move away.
      await page.getByRole("button", { name: send }).scrollIntoViewIfNeeded();
      const button = (await page.getByRole("button", { name: send }).boundingBox())!;
      await page.mouse.click(button.x + button.width / 2, button.y + button.height / 2);
      await expect(email, bad).toBeFocused();
      await expect(page.locator("#email-error")).toHaveText("Check that email. It should look like name@school.org.");
    }
    expect(sent).toHaveLength(0);
    await email.fill("Dana Rivera <dana@school.org>)");
    await page.getByRole("button", { name: send }).click();
    await expect(page.locator(".say")).toContainText("dana@school.org");
    expect(sent[0].email).toBe("dana@school.org");
  });
}

test("the first tap on an answer counts, even right after an error", async ({ page, hasTouch }) => {
  await answer(page, () => ok);
  for (const choice of ["Very", "Mostly", "A bit", "Not at all"]) {
    await page.goto("/feedback");
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
    await page.getByRole("button", { name: "Send feedback" }).click();
    await expect(page.getByText("Pick one.")).toBeVisible();
    const box = (await page.locator(".choices label", { hasText: choice }).first().boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    if (hasTouch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await expect(page.getByRole("radio", { name: choice }), choice).toBeChecked();
    await expect(page.getByText("Pick one.")).toBeHidden();
  }
});

test("a question about a major says which college it's at", async ({ page }) => {
  const sent = await answer(page, () => ok);
  await page.goto("/majors/mcphs/nursing");
  await page.getByRole("link", { name: "Ask about this major" }).click();
  await fill(page, forms.ask.fill);
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.getByRole("heading", { name: "Got it" })).toBeVisible();
  expect(sent[0]).toMatchObject({ major: "Nursing", college: "mcphs" });
});
