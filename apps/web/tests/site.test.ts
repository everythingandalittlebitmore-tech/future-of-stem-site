import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import nextConfig from "../next.config";
import sitemap from "@/app/sitemap";
import { classHelp } from "@/content/class-help";
import { schoolMajorDirectory } from "@/content/school-major-directory";
import { chapters, FORM_RECIPIENTS, team } from "@/lib/public-site/chapters";
import { pages } from "@/lib/site";
import { initialSettings, settings } from "@/components/semester-setup/controller";

const src = path.join(import.meta.dirname, "../src");
const files = (folder: string): string[] => readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(path.join(folder, entry.name)) : [path.join(folder, entry.name)]));

describe("addresses", () => {
  it("has a page for every address it lists", () => {
    for (const { path: address } of pages) {
      const folder = address.replace(/^\/schools\/.+/, "/schools/[chapter]").replace(/^\/majors\/.+/, "/majors/[school]");
      expect(existsSync(path.join(src, "app", folder, "page.tsx")), address).toBe(true);
    }
  });

  it("sends every old address somewhere that exists", async () => {
    const live = new Set<string>(pages.map((page) => page.path));
    for (const { source, destination, ...rule } of await nextConfig.redirects!()) {
      const target = destination.split(/[?#]/)[0];
      expect(live.has(target) || target.startsWith("/majors/"), `${source} to ${destination}`).toBe(true);
      // "/majors?school=mcphs" moves on, but "/majors" itself has to stay.
      expect(live.has(source) && !("has" in rule && rule.has), `${source} hides a page`).toBe(false);
    }
  });

  it("lists public pages and all majors in the sitemap, but not feedback", () => {
    const addresses = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(addresses).toHaveLength(pages.length - 1 + team.length + schoolMajorDirectory.length);
    expect(addresses).not.toContain("/feedback");
  });
});

describe("facts", () => {
  it("sends every form to Niels", () => expect([...FORM_RECIPIENTS]).toEqual(["nielsr@clemson.edu"]));

  it("shows the four chapters with real people and portraits that exist", () => {
    expect(chapters.map((chapter) => chapter.id)).toEqual(["clemson", "mcphs", "umass-lowell", "cu-boulder"]);
    for (const chapter of chapters) {
      expect(chapter.leaders.length).toBeGreaterThan(0);
      for (const image of [...chapter.leaders.map((leader) => leader.portrait), chapter.photo.src]) expect(existsSync(path.join(src, "../public", image)), image).toBe(true);
    }
  });

  it("keeps photo credits, and schools without a chapter, off the site", () => {
    for (const file of files(path.join(src, "app")).concat(files(path.join(src, "components"))).filter((name) => /\.(tsx?|js)$/.test(name))) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/Wikimedia|CC BY|Photo by|photo credit|Penn State/i);
    }
  });
});

describe("class help", () => {
  it("has one entry per class, each with a working kind of link", () => {
    expect(new Set(classHelp.map((item) => item.code)).size).toBe(classHelp.length);
    for (const item of classHelp) {
      expect(item.code).toMatch(/^[A-Z]{2,4} \d{4}( \/ ([A-Z]{2,4} )?\d{4})?$/);
      expect(item.links.length).toBeGreaterThan(0);
      for (const link of item.links) expect(new URL(link.href).protocol).toBe("https:");
    }
  });
});

describe("Semester Setup", () => {
  it("falls back safely and drops schools it doesn't cover", () => {
    expect(settings({ school: "Penn State", term: "Winter", year: "1", timezone: "Mars/Base" })).toMatchObject({ school: "Clemson", term: "Fall", timezone: "America/New_York", scope: "all" });
    expect(initialSettings("?school=penn-state")).toMatchObject({ school: "Other" });
    expect(initialSettings("?school=uml&tool=calendar")).toMatchObject({ school: "UMass Lowell", scope: "calendar" });
  });

  it("starts on the coming term, and keeps the one someone saved", () => {
    vi.useFakeTimers({ now: new Date("2026-12-24T12:00:00") });
    expect(initialSettings()).toMatchObject({ term: "Spring", year: 2027 });
    vi.setSystemTime(new Date("2027-08-10T12:00:00"));
    expect(initialSettings()).toMatchObject({ term: "Fall", year: 2027 });
    expect(initialSettings("", { version: 1, term: "Summer", year: 2028 })).toMatchObject({ term: "Summer", year: 2028 });
    vi.useRealTimers();
  });
});
