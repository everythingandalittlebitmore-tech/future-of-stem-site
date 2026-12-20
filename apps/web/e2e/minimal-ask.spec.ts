import { expect, test } from "@playwright/test";

const uuidV4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

test.describe("minimal Clemson Ask Desk", () => {
  test("selects a major, validates fields, and prevents repeat sending", async ({ page }) => {
    let submissions = 0;
    await page.route("**/api/contact", async (route) => {
      submissions += 1;
      await new Promise((resolve) => setTimeout(resolve, 120));
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, mode: "sent" }) });
    });
    await page.goto("/ask?school=clemson");
    await expect(page.getByRole("heading", { name: "Ask a Clemson question." })).toBeVisible();
    await expect(page.locator("#ask-email-help")).toContainText("shared with FOS and the assigned student responder");
    await page.getByRole("button", { name: "Send Question" }).click();
    await expect(page.getByText("Write the question you want a Clemson student to answer.")).toBeVisible();
    await page.getByText("General / Not sure", { exact: true }).first().click();
    await expect(page.getByRole("link", { name: /Presentation Feedback/ })).toBeVisible();
    const destinations = page.locator("[data-ask-destination]");
    await expect(destinations.first()).toHaveAttribute("data-ask-destination", "general");
    await expect(destinations.last()).toHaveAttribute("data-ask-destination", "review");
    await page.getByPlaceholder("Search majors").fill("mechanical");
    await page.getByRole("button", { name: "Mechanical Engineering" }).click();
    await expect(page.locator("details").first()).not.toHaveAttribute("open", "");
    await page.getByLabel("Your question").fill("What should I know about a long mechanical engineering course sequence? ".repeat(12));
    await page.getByLabel("Reply email").fill("student@example.com");
    await page.getByRole("button", { name: "Send Question" }).dblclick();
    await expect(page.getByRole("status")).toContainText("Question sent");
    await expect(page.getByRole("status")).toContainText("A Clemson student will reply to student@example.com.");
    expect(submissions).toBe(1);
  });

  test("announces provider failure without clearing the student's text", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ ok: false, mode: "send_failed", error: "failed" }) }));
    await page.goto("/ask?school=clemson");
    await page.getByRole("button", { name: "Send Question" }).click();
    await expect(page.getByText("Write the question you want a Clemson student to answer.")).toBeVisible();
    await page.getByLabel("Your question").fill("Can someone explain the first-year workload?");
    await page.getByLabel("Reply email").fill("student@example.com");
    await expect(page.getByLabel("Your question")).toHaveValue("Can someone explain the first-year workload?");
    await page.getByRole("button", { name: "Send Question" }).click();
    await expect(page.getByText(/message was not sent/i)).toBeVisible();
    await expect(page.getByLabel("Your question")).toHaveValue("Can someone explain the first-year workload?");
  });

  test("has no horizontal overflow at narrow mobile width", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/ask?school=clemson");
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toBeVisible();
  });

  test("prefills a Clemson major added by the expanded directory", async ({ page }) => {
    await page.goto("/ask?school=clemson&major=Agribusiness&source=major-discovery");
    await expect(page.getByText(/You came from STEM majors/)).toBeVisible();
    await expect(page.getByText("Agribusiness", { exact: true }).first()).toBeVisible();
    await expect(page.getByLabel("Your question")).toHaveValue(
      "I am exploring Agribusiness. What should I know before choosing this major?",
    );
  });
  test("keeps chapters without Ask closed and points to Clemson", async ({ page }) => {
    await page.goto("/ask?school=umass-lowell");
    await expect(page.getByRole("heading", { name: "Ask isn't open for UMass Lowell yet." })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send Question" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Ask a Clemson question" })).toHaveAttribute("href", "/ask?school=clemson");
    await page.goto("/ask?school=penn-state");
    await expect(page.getByRole("heading", { name: "Ask a Clemson question." })).toBeVisible();
    await expect(page.getByText(/Penn State/)).toHaveCount(0);
  });

  test("shows the official Clemson college and collapses the major picker", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ask?school=clemson");
    const picker = page.locator("details").first();
    await picker.locator("summary").click();
    await page.getByPlaceholder("Search majors").fill("architecture");
    await page.getByRole("button", { name: "Architecture", exact: true }).click();
    await expect(picker).not.toHaveAttribute("open", "");
    await expect(picker.locator("summary")).toContainText("College of Architecture, Art and Construction");
  });
  test("keeps Presentation Feedback last, searchable, selected, and removable from the URL", async ({ page }) => {
    await page.goto("/ask?school=clemson");
    const generalDestination = page.getByText("General / Not sure", { exact: true }).first();
    await expect(generalDestination).toBeVisible();
    await generalDestination.click();
    const search = page.getByPlaceholder("Search majors");
    for (const term of ["presentation", "feedback", "review"]) {
      await search.fill(term);
      await expect(page.getByRole("link", { name: /Presentation Feedback/ })).toBeVisible();
      await expect(page.locator("[data-ask-destination]").last()).toHaveAttribute("data-ask-destination", "review");
    }

    await page.getByRole("link", { name: /Presentation Feedback/ }).click();
    await expect(page).toHaveURL(/\/ask\?school=clemson&mode=review$/);
    await expect(page.getByRole("heading", { name: "Tell us how it went." })).toBeVisible();
    const summary = page.locator("summary").filter({ hasText: "Presentation Feedback" });
    await expect(summary).toContainText("Review this presentation");
    const selectorOpen = await summary.evaluate((element) => (element.parentElement as HTMLDetailsElement).open);
    if (!selectorOpen) await summary.click();
    const selectedReview = page.locator('[data-ask-destination="review"]');
    await expect(selectedReview).toHaveAttribute("aria-current", "page");
    await expect(page.locator("[data-ask-destination]").last()).toHaveAttribute("data-ask-destination", "review");
    await page.locator('[data-ask-destination="general"]').click();
    await expect(page).toHaveURL(/\/ask\?school=clemson$/);
    await expect(page.getByLabel("Your question")).toBeVisible();
  });

  test("keeps written review details available when the provider rejects delivery", async ({ page }) => {
    const submissions: Record<string, unknown>[] = [];
    await page.route("**/api/contact", async (route) => {
      submissions.push(route.request().postDataJSON() as Record<string, unknown>);
      const attempt = submissions.length;
      await route.fulfill({
        status: attempt === 2 ? 502 : 200,
        contentType: "application/json",
        body: JSON.stringify(
          attempt === 1
            ? { ok: true, mode: "ignored" }
            : attempt === 2
              ? { ok: false, mode: "send_failed", error: "failed" }
              : { ok: true, mode: "sent" },
        ),
      });
    });
    await page.goto("/ask?school=clemson&mode=review");
    const slider = page.getByRole("slider", { name: "Presentation helpfulness rating" });
    await slider.focus();
    await page.keyboard.press("End");
    const feedback = page.getByLabel(/Anything you'd like us to know/);
    const email = page.getByLabel(/Want a response/);
    await feedback.fill("Keep this note available if delivery fails.");
    await email.fill("student@example.com");
    const sendButton = page.getByRole("button", { name: "Send feedback" });
    await sendButton.click();
    await expect(page.getByRole("status")).toContainText(/could not confirm/i);
    await sendButton.click();
    await expect(page.getByRole("status")).toContainText(/not sent|try again/i);
    await expect(slider).toHaveValue("5");
    await expect(feedback).toHaveValue("Keep this note available if delivery fails.");
    await expect(email).toHaveValue("student@example.com");
    await sendButton.click();
    await expect(page.getByRole("status")).toContainText(/Feedback sent/i);
    expect(submissions).toHaveLength(3);
    const submissionTokens = submissions.map((submission) => String(submission.submissionToken));
    expect(submissionTokens[0]).toMatch(uuidV4Pattern);
    expect(new Set(submissionTokens).size).toBe(1);
  });

  test("opens the review deep link with an unanswered neutral preview and submits a snapped rating", async ({ page }, testInfo) => {
    let submitted: Record<string, unknown> | null = null;
    await page.route("**/api/contact", async (route) => {
      submitted = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, mode: "sent" }) });
    });

    await page.goto("/ask?school=clemson&major=mechanical-engineering&mode=review");
    await expect(page.getByRole("heading", { name: "Tell us how it went." })).toBeVisible();
    await expect(page.getByLabel("Your question")).toHaveCount(0);
    const slider = page.getByRole("slider", { name: "Presentation helpfulness rating" });
    const card = page.getByTestId("presentation-rating-card");
    const face = page.getByTestId("presentation-rating-face");
    const marks = page.getByTestId("presentation-rating-marks");
    const expressionWidth = (feature: string) => face.locator(`[data-face-feature="${feature}"]`).evaluate((element) => (element as SVGGraphicsElement).getBBox().width);
    await expect(slider).toHaveValue("3");
    await expect(slider).toHaveAttribute("aria-valuetext", /No rating selected/);
    await expect(card).toHaveAttribute("data-rating", "3");
    await expect(card).toHaveAttribute("data-rating-selected", "false");
    await expect(card).toHaveAttribute("data-rating-tone", "neutral");
    await expect(face).toHaveAttribute("data-expression", "neutral");
    await expect(face.locator('[data-face-feature="neutral-mouth"]')).toHaveCount(1);
    await expect(face.locator('[data-face-feature="neutral-mouth"]')).toHaveAttribute("d", "M20 39 H44");
    expect(await expressionWidth("neutral-mouth")).toBeCloseTo(24, 1);
    await expect(marks.locator("[data-rating-mark]")).toHaveCount(5);
    await expect(marks).toHaveCSS("pointer-events", "none");
    await expect(marks.locator("[data-rating-mark]").first()).toHaveCSS("width", "6px");
    await expect(marks.locator("[data-rating-mark]").first()).toHaveCSS("height", "6px");
    await expect(card).toHaveCSS("--rating-accent", "#D7A23A");
    await expect(page.getByText("Drag the circle to let us know what you think.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Send feedback" })).toBeDisabled();
    const sliderBounds = await slider.boundingBox();
    expect(sliderBounds).not.toBeNull();
    await slider.click({ position: { x: sliderBounds!.width / 2, y: sliderBounds!.height / 2 } });
    await expect(slider).toHaveValue("3");
    await expect(slider).toHaveAttribute("aria-valuetext", "3 out of 5, Somewhat helpful");
    await expect(card).toHaveAttribute("data-rating-selected", "true");
    await expect(page.getByRole("button", { name: "Send feedback" })).toBeEnabled();
    await slider.click({ position: { x: 4, y: sliderBounds!.height / 2 } });
    await expect(slider).toHaveValue("1");
    await expect(page.getByText(/1\/5/)).toBeVisible();
    await expect(card).toHaveAttribute("data-rating-tone", "concerned");
    await expect(card).toHaveCSS("--rating-accent", "#C94B43");
    await expect(card).toHaveCSS("--rating-face-shadow", "rgba(72, 55, 38, 0.12)");
    await expect(face.locator('[data-face-feature="brow"]')).toHaveCount(2);
    await expect(face.locator('circle[data-face-feature="eye"]')).toHaveCount(2);
    await expect(face.locator('circle[data-face-feature="eye"]').first()).toHaveAttribute("r", "2.3");
    await expect(face.locator('[data-face-feature="frown"]')).toHaveCount(1);
    await expect(face.locator('[data-face-feature="frown"]')).toHaveAttribute("d", "M19 43 Q32 33 45 43");
    expect(await expressionWidth("frown")).toBeCloseTo(26, 1);

    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveValue("2");
    await expect(card).toHaveAttribute("data-rating-tone", "disappointed");
    await expect(face.locator('[data-face-feature="frown"]')).toHaveAttribute("d", "M20 41 Q32 34 44 41");
    expect(await expressionWidth("frown")).toBeCloseTo(24, 1);

    const dragBounds = await slider.boundingBox();
    expect(dragBounds).not.toBeNull();
    if (testInfo.project.name === "mobile") {
      await page.touchscreen.tap(dragBounds!.x + dragBounds!.width - 4, dragBounds!.y + dragBounds!.height / 2);
    } else {
      await page.mouse.move(dragBounds!.x + 4, dragBounds!.y + dragBounds!.height / 2);
      await page.mouse.down();
      const pointerOutlineStyle = await slider.evaluate((element) => getComputedStyle(element).outlineStyle);
      expect(pointerOutlineStyle).toBe("none");
      await page.mouse.move(dragBounds!.x + dragBounds!.width - 4, dragBounds!.y + dragBounds!.height / 2, { steps: 8 });
      await page.mouse.up();
    }
    await expect(slider).toHaveValue("5");
    await expect(page.getByText(/5\/5/)).toBeVisible();
    await expect(card).toHaveAttribute("data-rating-tone", "enthusiastic");
    await expect(card).toHaveCSS("--rating-accent", "#1D8755");
    await expect(card).toHaveCSS("--rating-face-border", "#B59617");
    await expect(card).toHaveCSS("--rating-face-fill", "#F4DA50");
    await expect(card).toHaveCSS("--rating-face-shadow", "rgba(181, 150, 23, 0.28)");
    await expect(face.locator('[data-face-feature="happy-eye"]')).toHaveCount(0);
    await expect(face.locator('ellipse[data-face-feature="eye"]')).toHaveCount(2);
    await expect(face.locator('ellipse[data-face-feature="eye"]').first()).toHaveAttribute("rx", "2.7");
    await expect(face.locator('ellipse[data-face-feature="eye"]').first()).toHaveAttribute("ry", "3.2");
    await expect(face.locator('[data-face-feature="cheek"]')).toHaveCount(0);
    await expect(face.locator('[data-face-feature="open-smile"]')).toHaveAttribute("d", "M18 37.5 Q32 42 46 37.5 Q44 47 32 47.5 Q20 47 18 37.5 Z");
    expect(await expressionWidth("open-smile")).toBeCloseTo(28, 1);
    await expect(face.locator('[data-face-feature="teeth"]')).toHaveCount(0);

    await page.getByLabel(/Anything you'd like us to know/).focus();
    await page.keyboard.press("Shift+Tab");
    await expect(slider).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    const keyboardFocus = await slider.evaluate((element) => ({
      focusVisible: element.matches(":focus-visible"),
      outlineStyle: getComputedStyle(element).outlineStyle,
    }));
    expect(keyboardFocus.focusVisible).toBe(true);
    expect(keyboardFocus.outlineStyle).toBe("none");
    await expect(slider).toHaveValue("4");
    await expect(page.getByText(/4\/5/)).toBeVisible();
    await expect(card).toHaveAttribute("data-rating-tone", "pleased");
    await expect(card).toHaveCSS("--rating-accent", "#C4AD25");
    await expect(face.locator('[data-face-feature="cheek"]')).toHaveCount(0);
    await expect(face.locator('[data-face-feature="closed-smile"]')).toHaveCount(1);
    await expect(face.locator('[data-face-feature="closed-smile"]')).toHaveAttribute("d", "M20 38 Q32 49 44 38");
    await expect(face.locator('[data-face-feature="teeth"]')).toHaveCount(0);
    expect(await expressionWidth("closed-smile")).toBeCloseTo(24, 1);
    await page.getByLabel(/Anything you'd like us to know/).fill("The examples made the majors easier to understand.");
    await page.getByRole("button", { name: "Send feedback" }).click();

    await expect(page.getByRole("status").getByText(/Feedback sent/)).toBeVisible();
    expect(submitted).toMatchObject({
      kind: "review",
      rating: 4,
      replyEmail: "",
      feedback: "The examples made the majors easier to understand.",
      submissionToken: expect.stringMatching(uuidV4Pattern),
    });
  });

  test("keeps the rating compact and switches smoothly from review to a major", async ({ page }, testInfo) => {
    const isMobileProject = testInfo.project.name === "mobile";
    await page.setViewportSize(isMobileProject ? { width: 320, height: 700 } : { width: 1024, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/ask?school=clemson&mode=review");

    const card = page.getByTestId("presentation-rating-card");
    const face = page.getByTestId("presentation-rating-face");
    const slider = page.getByRole("slider", { name: "Presentation helpfulness rating" });
    const expressionAnimation = await page.getByTestId("presentation-rating-expression").evaluate((element) => getComputedStyle(element).animationName);
    expect(expressionAnimation).toBe("none");

    const cardBox = await card.boundingBox();
    const faceBox = await face.boundingBox();
    const sliderBox = await slider.boundingBox();
    expect(cardBox).not.toBeNull();
    expect(faceBox).not.toBeNull();
    expect(sliderBox).not.toBeNull();
    expect(faceBox!.width).toBeLessThanOrEqual(56);
    expect(sliderBox!.width).toBeLessThanOrEqual(336);
    expect(cardBox!.height).toBeLessThanOrEqual(110);
    expect(faceBox!.x + faceBox!.width).toBeLessThanOrEqual(sliderBox!.x);

    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);

    await page.locator("summary").filter({ hasText: "Presentation Feedback" }).click();
    await page.getByPlaceholder("Search majors").fill("mechanical");
    await page.getByRole("link", { name: "Mechanical Engineering" }).click();
    await expect(page).toHaveURL(/\/ask\?school=clemson&major=mechanical-engineering$/);
    await expect(page.getByRole("heading", { name: "Ask a Clemson question." })).toBeVisible();
    await expect(page.getByLabel("Your question")).toBeVisible();
    await expect(page.locator("summary").filter({ hasText: "Mechanical Engineering" })).toBeVisible();
    await expect(page.getByLabel("Your question")).toHaveValue(
      "I am exploring Mechanical Engineering. What should I know before choosing this major?",
    );
    await expect(page.getByRole("slider", { name: "Presentation helpfulness rating" })).toHaveCount(0);
  });
});


test("preserves the request ID and question after an unconfirmed Ask send", async ({ page }) => {
  const requests: Record<string, unknown>[] = [];
  await page.route("**/api/contact", async route => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ status:502, contentType:"application/json", body:JSON.stringify({ok:false,mode:"send_failed",error:"unconfirmed",deliveryUnconfirmed:true}) });
  });
  await page.goto("/ask?school=clemson");
  const question = page.getByLabel("Your question");
  const askForm = page.locator("form").filter({ has: question });
  await expect(question).toBeVisible();
  await expect(askForm).toHaveAttribute("data-hydrated", "true");
  await question.fill("Which classes should I take first?");
  await page.getByLabel("Reply email").fill("student@example.com");
  const button=page.getByRole("button",{name:"Send Question"});
  await button.click();
  await expect.poll(()=>requests.length).toBe(1);
  await expect(page.getByRole("status")).toContainText("Delivery could not be confirmed");
  await expect(page.getByLabel("Your question")).toHaveValue("Which classes should I take first?");
  await button.click(); await expect.poll(()=>requests.length).toBe(2);
  expect(requests[0].requestId).toBe(requests[1].requestId);
  await page.getByLabel("Your question").fill("Which classes should I take next semester?");
  await button.click(); await expect.poll(()=>requests.length).toBe(3);
  expect(requests[2].requestId).not.toBe(requests[1].requestId);
});

for (const scenario of [
  { name: "ignored", body: { ok: true, mode: "ignored" } },
  { name: "missing mode", body: { ok: true } },
  { name: "unknown mode", body: { ok: true, mode: "unexpected" } },
  { name: "malformed JSON", body: null },
]) {
  test(`does not confirm an ignored or incomplete Ask response: ${scenario.name}`, async ({ page }) => {
    test.setTimeout(60_000);
    const submissions: Record<string, unknown>[] = [];
    await page.route("**/api/contact", async route => {
      submissions.push(route.request().postDataJSON());
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: submissions.length === 1
          ? scenario.body === null ? "{broken" : JSON.stringify(scenario.body)
          : JSON.stringify({ ok: true, mode: "sent" }),
      });
    });
    await page.goto("/ask?school=clemson");
    const question = page.getByLabel("Your question");
    const email = page.getByLabel("Reply email");
    await expect(question).toBeVisible();
    await expect(page.locator("form").filter({ has: question })).toHaveAttribute("data-hydrated", "true");
    await question.fill("Which class should I take first?");
    await email.fill("student@example.com");
    const send = page.getByRole("button", { name: "Send Question" });
    await expect(send).toBeEnabled();
    await send.click();
    await expect.poll(() => submissions.length).toBe(1);
    await expect(page.getByRole("status")).toContainText("could not confirm", { timeout: 15_000 });
    await expect(page.getByRole("status")).not.toContainText("Question sent");
    await expect(question).toHaveValue("Which class should I take first?");
    await expect(email).toHaveValue("student@example.com");
    await send.click();
    await expect.poll(() => submissions.length).toBe(2);
    await expect(page.getByRole("status")).toContainText("Question sent", { timeout: 15_000 });
    expect(submissions[1].requestId).toBe(submissions[0].requestId);
    // Finish the mocked page lifecycle before Windows WebKit closes its browser.
    await page.goto("about:blank");
  });
}
