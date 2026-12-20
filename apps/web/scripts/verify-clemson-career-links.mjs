import { chromium } from "@playwright/test";

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch();
const page = await browser.newPage();
const fail = (message) => {
  throw new Error(message);
};

await page.goto(`${baseUrl}/stem-majors?school=clemson`);
const showMore = page.getByRole("button", { name: /Show \d+ more majors/ });
while (await showMore.count()) {
  await showMore.click();
}
const guideHrefs = Array.from(new Set(await page.locator('main a[href^="/stem-majors?school=clemson&major="]').evaluateAll(
  (links) => links.map((link) => link.getAttribute("href")).filter(Boolean),
)));
if (guideHrefs.length !== 39) fail(`Expected 39 Clemson guides; found ${guideHrefs.length}.`);

const positionLinks = [];
const onetLinks = [];
let relatedGuideLinks = 0;

for (const href of guideHrefs) {
  await page.goto(new URL(href, baseUrl).href);
  const positions = await page.locator('section[aria-labelledby="related-positions-title"] ul a[target="_blank"]').evaluateAll(
    (links) => links.map((link) => ({ name: link.textContent?.trim() ?? "", href: link.href })),
  );
  if (positions.length !== 3) fail(`${href} has ${positions.length} occupation profiles.`);
  positionLinks.push(...positions);

  const related = await page.locator('section[aria-labelledby="related-clemson-majors-title"] a[href^="/stem-majors?school=clemson&major="]').count();
  if (related !== 3) fail(`${href} has ${related} related Clemson guide links.`);
  relatedGuideLinks += related;

  const maps = await page.locator('a[href*="onetonline.org/crosswalk/CIP?"]').evaluateAll(
    (links) => links.map((link) => link.href),
  );
  const isHealthScience = href.endsWith("major=health-science");
  if (maps.length !== (isHealthScience ? 0 : 1)) fail(`${href} has ${maps.length} O*NET major maps.`);
  onetLinks.push(...maps);
}

await browser.close();

const liveUrls = Array.from(new Set([
  ...positionLinks.map((link) => link.href).filter((href) => href.includes("mynextmove.org")),
  ...onetLinks,
]));
const structurallyValidatedBls = Array.from(new Set(positionLinks
  .map((link) => link.href)
  .filter((href) => href.includes("bls.gov/ooh/"))));

for (const href of structurallyValidatedBls) {
  const url = new URL(href);
  if (url.protocol !== "https:" || url.hostname !== "www.bls.gov" || !url.pathname.endsWith(".htm")) {
    fail(`Invalid BLS occupation profile URL: ${href}`);
  }
}

const queue = [...liveUrls];
const failures = [];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length > 0) {
    const href = queue.shift();
    try {
      const response = await fetch(href, {
        headers: { "user-agent": "Mozilla/5.0 Future-of-STEM-link-review" },
        redirect: "follow",
        signal: AbortSignal.timeout(20_000),
      });
      const body = await response.text();
      if (!response.ok) fail(`${response.status} ${href}`);
      if (href.includes("onetonline.org") && (!body.includes("Codes matching") || !body.includes("badge-occ"))) {
        fail(`O*NET result is not populated: ${href}`);
      }
      if (href.includes("mynextmove.org") && !body.includes(new URL(href).pathname.split("/").at(-1))) {
        fail(`My Next Move profile did not retain its occupation code: ${href}`);
      }
    } catch (error) {
      failures.push(error instanceof Error ? error.message : String(error));
    }
  }
}));

if (failures.length > 0) fail(`External link validation failed:\n${failures.join("\n")}`);

console.log(JSON.stringify({
  guides: guideHrefs.length,
  positionLinks: positionLinks.length,
  uniqueLiveProfilesAndMaps: liveUrls.length,
  onetMajorMaps: onetLinks.length,
  relatedGuideLinks,
  structurallyValidatedBlsProfiles: structurallyValidatedBls.length,
}, null, 2));
