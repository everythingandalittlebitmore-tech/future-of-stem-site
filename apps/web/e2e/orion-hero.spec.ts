import { expect, test } from "@playwright/test";

test("Orion hero stays decorative, responsive, and motion-safe", async ({ page }) => {
  await page.goto("/");

  const artwork = page.locator(".fos-orion-hero");
  await expect(artwork).toBeVisible();
  await expect(artwork).toHaveAttribute("aria-hidden", "true");
  await expect(artwork.locator("img")).toHaveAttribute("alt", "");
  await expect(page.getByText("Est. by students", { exact: true })).toHaveCount(0);

  const logoNodes = artwork.locator("[data-orion-logo-node]");
  await expect(logoNodes).toHaveCount(4);
  await expect(artwork.locator(".fos-orion-logo-nodes")).toHaveAttribute("viewBox", "0 0 1114 455");
  expect(await logoNodes.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-orion-logo-node")))).toEqual([
    "left",
    "upper",
    "lower",
    "right",
  ]);
  expect(await logoNodes.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-tone")))).toEqual([
    "cyan",
    "cyan",
    "cyan",
    "red",
  ]);
  await expect(
    logoNodes.locator('circle[cx="555.5"][cy="236.5"]'),
    "the central O core must not receive an overlay",
  ).toHaveCount(0);

  const supportsHover = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
  if (supportsHover) {
    const outerGlow = artwork.locator(".fos-orion-star-glow").first();
    const nodeGlows = artwork.locator(".fos-orion-logo-node-glow");
    const nodeRings = artwork.locator(".fos-orion-logo-node-ring");
    await page.mouse.move(1, 1);
    const outerOpacityBeforeHover = Number(
      await outerGlow.evaluate((element) => getComputedStyle(element).opacity),
    );
    const glowOpacityBeforeHover = await nodeGlows.evaluateAll((nodes) =>
      nodes.map((node) => Number(getComputedStyle(node).opacity)),
    );
    const ringOpacityBeforeHover = await nodeRings.evaluateAll((nodes) =>
      nodes.map((node) => Number(getComputedStyle(node).opacity)),
    );

    await artwork.hover();
    await page.waitForTimeout(650);

    const outerOpacityAfterHover = Number(await outerGlow.evaluate((element) => getComputedStyle(element).opacity));
    const glowOpacityAfterHover = await nodeGlows.evaluateAll((nodes) =>
      nodes.map((node) => Number(getComputedStyle(node).opacity)),
    );
    const ringOpacityAfterHover = await nodeRings.evaluateAll((nodes) =>
      nodes.map((node) => Number(getComputedStyle(node).opacity)),
    );
    expect(outerOpacityAfterHover).toBeGreaterThan(outerOpacityBeforeHover);
    expect(glowOpacityAfterHover.every((opacity, index) => opacity > glowOpacityBeforeHover[index])).toBe(true);
    expect(ringOpacityAfterHover.every((opacity, index) => opacity > ringOpacityBeforeHover[index])).toBe(true);
  }

  await expect(page.getByRole("heading", { name: "Future of STEM", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Find your campus", exact: true }).first()).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();

  const animationNames = await page
    .locator(".fos-orion-star, .fos-orion-nebula")
    .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).animationName));
  expect(animationNames.every((name) => name === "none")).toBe(true);

  if (supportsHover) {
    const nodeDecorations = artwork.locator(
      ".fos-orion-logo-node-glow, .fos-orion-logo-node-ring",
    );
    const readNodeStyles = () =>
      nodeDecorations.evaluateAll((nodes) =>
        nodes.map((node) => ({ opacity: getComputedStyle(node).opacity, transform: getComputedStyle(node).transform })),
      );
    const glow = artwork.locator(".fos-orion-star-glow").first();
    await page.mouse.move(1, 1);
    const beforeReducedHover = await glow.evaluate((element) => ({
      opacity: getComputedStyle(element).opacity,
      transform: getComputedStyle(element).transform,
    }));
    const nodeStylesBeforeReducedHover = await readNodeStyles();

    await artwork.hover();
    const afterReducedHover = await glow.evaluate((element) => ({
      opacity: getComputedStyle(element).opacity,
      transform: getComputedStyle(element).transform,
    }));
    const nodeStylesAfterReducedHover = await readNodeStyles();
    expect(afterReducedHover).toEqual(beforeReducedHover);
    expect(nodeStylesAfterReducedHover).toEqual(nodeStylesBeforeReducedHover);
  }
});
