import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { team as people } from "../src/lib/public-site/chapters";
import { pages } from "../src/lib/site";

const addresses = [...pages.map((page) => page.path), ...people.map((person) => person.href), "/majors/clemson/computer-science", "/majors/umass-lowell/plastics-engineering", "/majors/clemson/bioengineering", "/majors/mcphs/pharmacy", "/majors/mcphs/radiography", "/majors/mcphs/diagnostic-medical-sonography", "/majors/clemson/agribusiness", "/majors/clemson/nursing", "/majors/cu-boulder/statistics-and-data-science", "/majors?compare=civil-engineering,electrical-engineering,bioengineering"];

for (const address of addresses) {
  test(`${address} loads cleanly, fits, and passes accessibility checks`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
    const response = await page.goto(address);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    expect(await page.title()).toContain("Future of STEM");
    // Load everything further down before measuring.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((done) => setTimeout(done, 30)); } });
    expect(await page.evaluate(() => [...document.images].filter((image) => image.complete && !image.naturalWidth).map((image) => image.currentSrc))).toEqual([]);
    for (const width of [320, 360, 390, 768, 1280, 1536]) {
      // Let pictures finish first. One cut off halfway can leave `next start` stuck on it. Vercel resizes pictures itself, so this only matters locally.
      await page.waitForLoadState("networkidle");
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `sideways scroll at ${width}`).toBeLessThanOrEqual(0);
    }
    // Niels wants no dashes in the wording. "X-ray" is just how it's spelled, and Semester Setup's instructions are written for ChatGPT.
    const dashed = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const words: string[] = [];
      while (walker.nextNode()) {
        if (!walker.currentNode.parentElement?.closest("script, style, noscript, textarea, [aria-hidden='true']")) words.push(...(walker.currentNode.textContent ?? "").split(/\s+/));
      }
      return words.filter((word) => /[-\u2010-\u2015]/.test(word) && !/^x-rays?\W*$/i.test(word));
    });
    expect(dashed).toEqual([]);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(", ")}`)).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("the page not found screen helps people back", async ({ page }) => {
  expect((await page.goto("/no-such-page"))?.status()).toBe(404);
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL("/");
  expect((await page.request.get("/schools/penn-state", { maxRedirects: 0 })).status()).toBe(308);
  expect((await page.request.get("/majors/clemson/nothing")).status()).toBe(404);
});

test("old links land on the new pages", async ({ request }) => {
  for (const [from, to] of [
    ["/presentations", "/request"], ["/start", "/#chapters"], ["/stem-majors", "/majors"], ["/stem-majors/computer-science", "/majors/clemson/computer-science"],
    ["/stem-majors?school=umass-lowell&major=plastics-engineering", "/majors/umass-lowell/plastics-engineering"], ["/resources/classes", "/tools/class-help"],
    ["/stem-majors?school=umass-lowell", "/majors/umass-lowell"], ["/majors?school=mcphs", "/majors/mcphs"], ["/majors/clemson", "/majors"],
    ["/tools/semester-command-center?school=uml", "/tools/semester-setup?school=uml"], ["/tools/grade-planner", "/tools"], ["/tools/registration", "/tools"],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect([307, 308], from).toContain(response.status());
    expect(response.headers().location.replace(/([?&])(school|major)=[a-z-]+(?=&|$)/g, (part) => (to.includes("?") ? part : "")), from).toBe(to);
  }
});

test("the phone menu opens, closes with Escape, and goes places", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  await page.goto("/request");
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.click();
  await expect(page.getByRole("link", { name: "Start a chapter" }).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Majors" }).click();
  await expect(page).toHaveURL("/majors");
  await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
});

test("home leads a teacher to the form in one tap", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-hero-action]").getByRole("link", { name: "Request a talk" }).click();
  await expect(page).toHaveURL("/request");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Request");
});

test("the skip link goes to the page", async ({ page, isMobile }) => {
  test.skip(isMobile, "No keyboard");
  await page.goto("/majors");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("majors can be found by the words a student would use, and the search survives the back button", async ({ page }) => {
  await page.goto("/majors");
  const search = page.getByRole("searchbox");
  for (const [words, major] of [["coding", "Computer Science"], ["doctor", "Biological Sciences"], ["bridges", "Civil Engineering"]]) {
    await search.fill(words);
    await expect(page.locator("main").getByRole("link", { name: major }).first(), words).toBeVisible();
  }
  await search.fill("coding");
  await page.locator("main").getByRole("link", { name: "Computer Science" }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Computer Science at Clemson");
  await page.goBack();
  await expect(search).toHaveValue("coding");
  await search.fill("zzzz");
  await expect(page.locator("main")).toContainText("zzzz");
});

test("going back from a guide returns to the same card, with the same filters", async ({ page }) => {
  await page.goto("/majors");
  await page.getByRole("button", { name: /Show 12 more/ }).click();
  const card = page.locator(".card", { hasText: "Genetics" });
  await card.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await card.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Genetics at Clemson");
  await page.getByRole("link", { name: "All Clemson majors" }).click();
  await expect(page.locator(".card")).toHaveCount(24);
  await expect.poll(() => page.evaluate((at) => Math.abs(window.scrollY - at), before)).toBeLessThan(40);
});

test("comparing stays out of sight until someone asks, then takes two or three", async ({ page }) => {
  await page.goto("/majors/cu-boulder");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await page.getByRole("button", { name: "Compare majors" }).click();
  const go = page.getByRole("button", { name: "Compare", exact: true });
  await page.getByRole("checkbox", { name: "Compare Chemistry" }).check();
  await expect(go).toBeDisabled();
  await page.getByRole("checkbox", { name: "Compare Biochemistry" }).check();
  await page.getByRole("checkbox", { name: "Compare Civil Engineering" }).check();
  await expect(page.getByRole("checkbox", { name: "Compare Computer Science" })).toBeDisabled();
  await go.click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByRole("table")).toContainText("$75,000");
  await page.goBack();
  await expect(page.getByText("3 picked")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
});

test("every email address opens an email with its subject filled in", async ({ page }) => {
  for (const { path } of pages) {
    await page.goto(path);
    const loose = await page.evaluate(() => {
      const found: string[] = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const parent = walk.currentNode.parentElement!;
        if (/[\w.]+@[\w.]+\.\w+/.test(walk.currentNode.textContent!) && !parent.closest("a[href^='mailto:'][href*='subject='], script, noscript")) found.push(walk.currentNode.textContent!);
      }
      return found;
    });
    expect(loose, path).toEqual([]);
  }
});

test("classes can be found by number, however it's typed", async ({ page }) => {
  await page.goto("/tools/class-help");
  for (const typed of ["CH 1010", "ch1010", "chem 1010", "General Chemistry"]) {
    await page.getByRole("searchbox").fill(typed);
    await expect(page.locator(".rows > li"), typed).toHaveCount(1);
    await expect(page.locator(".rows")).toContainText("CH 1010");
  }
  await page.getByRole("searchbox").fill("underwater basket weaving");
  await expect(page.getByRole("heading", { name: /We don’t have/ })).toBeVisible();
});

test("downloads are real files", async ({ request }) => {
  for (const file of ["grade-calculator-template", "combined-syllabus-template", "semester-setup-pack", "student-semester-toolkit", "class-calendar-csv", "exam-calendar-csv", "study-reminders-csv"]) {
    const response = await request.get(`/tools/download/${file}`);
    expect(response.ok(), file).toBe(true);
    expect(response.headers()["content-disposition"]).toContain("attachment;");
    expect((await response.body()).length, file).toBeGreaterThan(50);
  }
  for (const file of ["registration-planner", "constructor", "__proto__"]) {
    expect((await request.get(`/tools/download/${file}`, { maxRedirects: 0 })).headers().location, file).toContain("/tools");
  }
});

test("national numbers are labeled, and jobs that need more school say so", async ({ page }) => {
  await page.goto("/majors/clemson/biological-sciences");
  const glance = page.locator(".cells");
  await expect(glance).toContainText("Physician (opens in a new tab) + more school");
  await expect(glance).toContainText("with only a bachelor’s degree");
  await expect(glance).toContainText("U.S. numbers from 2024, not just Clemson.");
  await page.goto("/majors/mcphs?q=mars+rovers");
  await expect(page.locator(".none")).toContainText("at MCPHS");
});

test("the chapter tiles are labeled, and the footer slogan never outgrows the page title", async ({ page }) => {
  await page.goto("/schools/mcphs");
  await expect(page.getByRole("heading", { name: "Other chapters" })).toBeVisible();
  for (const width of [390, 768, 1024, 1200, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const [slogan, title] = await page.evaluate(() => [".ft .sign", "h1"].map((part) => parseFloat(getComputedStyle(document.querySelector(part)!).fontSize)));
    expect(slogan, String(width)).toBeLessThanOrEqual(title + 6);
  }
});

test("a search comes along when someone tries another college", async ({ page }) => {
  await page.goto("/majors");
  await page.getByRole("searchbox").fill("brain");
  await expect(page.locator(".none")).toContainText("Nothing for “brain” at Clemson");
  await page.getByRole("navigation", { name: "Schools" }).getByRole("link", { name: "CU Boulder" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Majors at CU Boulder");
  await expect(page.getByRole("searchbox")).toHaveValue("brain");
  await expect(page.locator(".cards")).toContainText("Neuroscience");
});

test("comparing never splits a word, down to a small tablet", async ({ page }) => {
  await page.goto("/majors/cu-boulder?compare=aerospace-engineering-sciences,astrophysical-and-planetary-sciences,biochemistry");
  for (const width of [600, 700, 768, 820, 912, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const tight = await page.evaluate(() => [...document.querySelectorAll(".compare thead a, .compare .big td")].filter((cell) => {
      const range = document.createRange();
      const probe = document.createElement("span");
      probe.style.cssText = "position:absolute;white-space:nowrap;visibility:hidden";
      cell.append(probe);
      const longest = Math.max(...cell.textContent!.split(/[\s-]+/).map((word) => { probe.textContent = word; return probe.getBoundingClientRect().width; }));
      probe.remove();
      range.selectNodeContents(cell);
      const box = getComputedStyle(cell.closest("th, td")!);
      return longest > cell.closest("th, td")!.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight) + 0.5;
    }).map((cell) => cell.textContent));
    expect(tight, String(width)).toEqual([]);
  }
});

const team = [
  ["Niels Restrepo", "founder and president of Future of STEM", "/schools/clemson"],
  ["Caleb Milam", "cofounder and vice president of Future of STEM", "/schools/clemson"],
  ["Drake Jones", "treasurer of Future of STEM at Clemson", "/schools/clemson"],
  ["Michael McNaught", "president of Future of STEM at MCPHS", "/schools/mcphs"],
  ["James Sciacca", "president of Future of STEM at the University of Massachusetts Lowell", "/schools/umass-lowell"],
  ["Aiden Paquette", "president of Future of STEM at the University of Colorado Boulder", "/schools/cu-boulder"],
] as const;

test("the team page says who everyone is, and search engines get the same facts", async ({ page }) => {
  await page.goto("/team");
  await expect(page.locator("main h3")).toHaveText(team.map(([name]) => name));
  for (const [name, role] of team) {
    const person = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name }) });
    await expect(person).toContainText(role);
    await expect(person.getByRole("img")).toHaveAttribute("alt", new RegExp(`^${name}, .*Future of STEM`));
  }
  const { "@graph": facts } = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!) as { "@graph": Record<string, unknown>[] };
  const ids = new Set(facts.map((fact) => fact["@id"]));
  const people = facts.filter((fact) => fact["@type"] === "Person");
  expect(people.map((person) => person.name)).toEqual(team.map(([name]) => name));
  const club = facts.find((fact) => fact.name === "Future of STEM")!;
  expect((club.founder as { "@id": string }[]).map((founder) => founder["@id"])).toEqual(people.slice(0, 2).map((person) => person["@id"]));
  for (const person of people) for (const group of person.memberOf as { "@id": string }[]) expect(ids).toContain(group["@id"]);
});

test("each chapter's page and its search description name who runs it", async ({ page }) => {
  for (const [name, , chapter] of team) {
    await page.goto(chapter);
    await expect(page.locator(".people")).toContainText(name);
    expect(await page.locator('meta[name="description"]').getAttribute("content")).toContain(name);
    expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain(`"name":"${name}"`);
  }
});

test("everyone has their own page, titled with their name, role and college", async ({ page }) => {
  for (const [name, role] of team) {
    await page.goto("/team");
    await page.locator("main").getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    const { college, collegeInFull, name: chapter } = people.find((person) => person.name === name)!.chapter;
    // "President at CU Boulder" would be the university's president, so the club is always in the title.
    await expect(page).toHaveTitle(new RegExp(`^${name}, .* of Future of STEM at ${chapter}$`));
    await expect(page.locator(".who")).toContainText(role.split(" at ")[0]);
    await expect(page.locator("main")).toContainText(collegeInFull);
    await expect(page.locator("main")).toContainText(college);
    // Read the rest from a fresh load, which is what a search engine gets.
    await page.reload();
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", new RegExp(`^${name} is a`));
    const { "@graph": facts } = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!) as { "@graph": Record<string, unknown>[] };
    const profile = facts.find((fact) => fact["@type"] === "ProfilePage")!;
    const person = facts.find((fact) => fact["@id"] === (profile.mainEntity as { "@id": string })["@id"])!;
    expect(person).toMatchObject({ "@type": "Person", name, affiliation: { name: collegeInFull } });
  }
});
