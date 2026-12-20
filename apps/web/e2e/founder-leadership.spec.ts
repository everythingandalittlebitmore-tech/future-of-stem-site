import { expect, test } from "@playwright/test";

const founders = [
  {
    name: "Niels Restrepo",
    founderTitle: "Founder",
    role: "President",
    alt: "Niels Restrepo, President and founder of Future of STEM",
  },
  {
    name: "Caleb Milam",
    founderTitle: "Co-founder",
    role: "Vice President",
    alt: "Caleb Milam, Vice President and co-founder of Future of STEM",
  },
] as const;

test("homepage presents the founder and co-founder after the campus selector", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const section = page.locator("section#team");
  await expect(section.getByRole("heading", { name: "Meet the founders." })).toBeVisible();
  await expect(section.getByText("Student-founded leadership")).toBeVisible();
  await expect(
    section.getByText(
      "Niels Restrepo and Caleb Milam started Future of STEM at Clemson. In the chapter's first semester, Clemson members gave 15+ presentations at 10 schools, with 200+ attendees.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(section.getByText("Founder", { exact: true })).toHaveCount(1);
  await expect(section.getByText("Co-founder", { exact: true })).toHaveCount(1);
  await expect(section.locator("[data-founder-card]")).toHaveCount(2);
  await expect(section.getByText("Nick Luzardo", { exact: true })).toHaveCount(0);
  await expect(section.locator('img[src*="nick-luzardo"]')).toHaveCount(0);
  await expect(section.getByText("Vice President of Operations", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Start with what you need today.")).toHaveCount(0);
  await expect(page.getByText("Open volunteer roles.")).toHaveCount(0);

  expect(
    await section.evaluate((element) => element.previousElementSibling?.getAttribute("aria-labelledby")),
  ).toBe("chapters-heading");

  for (const founder of founders) {
    const card = section.locator("[data-founder-card]", { hasText: founder.name });
    await expect(card).toHaveCount(1);
    await expect(card.getByText(founder.founderTitle, { exact: true })).toBeVisible();
    await expect(card.getByText(founder.role, { exact: true })).toBeVisible();
    await expect(card.getByRole("img", { name: founder.alt })).toBeVisible();
  }

  await expect(section.getByRole("link", { name: "Start a chapter" })).toHaveAttribute(
    "href",
    "/chapters/new",
  );
});

test("compact founder cards keep portraits secondary and reflow without overflow", async ({ page }) => {
  test.setTimeout(120_000);
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const section = page.locator("section#team");
    await expect(section).toBeVisible();
    const cards = section.locator("[data-founder-card]");
    const images = section.locator("[data-founder-portrait] img");
    const captions = section.locator("figcaption");
    await expect(cards).toHaveCount(2);
    await expect(images).toHaveCount(2);

    const imageFrames = await images.evaluateAll((elements) =>
      elements.map((element) => {
        const portrait = element as HTMLImageElement;
        const box = portrait.getBoundingClientRect();
        return {
          source: portrait.getAttribute("src"),
          widthAttribute: portrait.getAttribute("width"),
          heightAttribute: portrait.getAttribute("height"),
          width: box.width,
          right: box.right,
          aspectRatio: box.width / box.height,
        };
      }),
    );
    expect(
      imageFrames.every((image) => /leadership(?:\/|%2F)/.test(image.source ?? "")),
    ).toBe(true);
    expect(imageFrames.every((image) => image.widthAttribute === "900")).toBe(true);
    expect(imageFrames.every((image) => image.heightAttribute === "1125")).toBe(true);
    expect(imageFrames.every((image) => Math.abs(image.aspectRatio - 0.8) < 0.01)).toBe(true);
    const expectedPortraitWidth = viewport.width >= 1024 ? 132 : viewport.width >= 640 ? 112 : 88;
    expect(imageFrames.every((image) => Math.abs(image.width - expectedPortraitWidth) <= 1)).toBe(true);

    const captionFrames = await captions.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().toJSON()),
    );
    expect(captionFrames.every((caption, index) => caption.left > imageFrames[index].right)).toBe(true);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);

    const cardBoxes = await cards.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().toJSON()),
    );
    if (viewport.width >= 1024) {
      expect(new Set(cardBoxes.map((box) => Math.round(box.top))).size).toBe(1);
      expect(Math.abs(cardBoxes[0].width - cardBoxes[1].width)).toBeLessThanOrEqual(1);

      const gridBox = await section.locator("[data-founder-grid]").boundingBox();
      if (!gridBox) throw new Error(`Founder grid has no layout box at ${viewport.width}px`);
      const pairCenter = (cardBoxes[0].left + cardBoxes[1].right) / 2;
      const gridCenter = gridBox.x + gridBox.width / 2;
      expect(Math.abs(pairCenter - gridCenter)).toBeLessThanOrEqual(1);
    } else {
      expect(cardBoxes[1].top).toBeGreaterThan(cardBoxes[0].bottom);
    }
  }
});
