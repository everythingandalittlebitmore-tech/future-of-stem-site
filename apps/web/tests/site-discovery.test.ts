import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import manifest from "@/app/manifest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import {
  absoluteUrl,
  canonicalRoutes,
  metadataFor,
  normalizedSiteUrl,
  SITE_URL_FALLBACK,
  siteRouteDefinitions,
  siteUrl,
} from "@/lib/site";

const expectedRoutes = [
  {
    path: "/",
    title: "Future of STEM",
    description:
      "Created by current STEM students to help future STEM students choose a path, find trusted resources, and plan with confidence.",
  },
  {
    path: "/start",
    title: "Find Your Campus | Future of STEM",
    description:
      "Find the Future of STEM chapter at Clemson, MCPHS Boston, UMass Lowell or CU Boulder, or ask to start one at your college.",
  },
  {
    path: "/presentations",
    title: "Request a presentation | Future of STEM",
    description:
      "Request a free talk for your high school class from college STEM students: about 30 minutes plus questions, in person, about choosing a STEM major and getting ready for college.",
  },
  {
    path: "/schools/clemson",
    title: "Clemson STEM Student Hub | Future of STEM",
    description:
      "Open Clemson-focused semester tools, class resources, major guidance, and the Future of STEM question form.",
    reviewedAt: "2026-07-24",
  },
  {
    path: "/schools/mcphs",
    title: "Future of STEM at MCPHS Boston",
    description: "Join the Future of STEM chapter at MCPHS Boston or request a free presentation for your high school class.",
    reviewedAt: "2026-12-20",
  },
  {
    path: "/schools/umass-lowell",
    title: "Future of STEM at UMass Lowell",
    description: "Join the Future of STEM chapter at UMass Lowell or request a free presentation for your high school class.",
    reviewedAt: "2026-07-24",
  },
  {
    path: "/schools/cu-boulder",
    title: "Future of STEM at CU Boulder",
    description: "Join the Future of STEM chapter at CU Boulder or request a free presentation for your high school class.",
    reviewedAt: "2026-12-20",
  },
  {
    path: "/chapters/new",
    title: "Start a Future of STEM Chapter",
    description:
      "Ask to start a Future of STEM chapter at your college.",
  },
  {
    path: "/ask",
    title: "Ask Future of STEM",
    description:
      "Send a focused STEM, course-planning, registration, or study question to the Future of STEM team.",
  },
  {
    path: "/stem-majors",
    title: "STEM Major Discovery | Future of STEM",
    description:
      "Browse Clemson STEM program listings, see which detailed guides remain in review, and open official sources where they are available.",
  },
  {
    path: "/resources/classes",
    title: "Class Resources | Future of STEM",
    description:
      "Find official and openly available class support resources organized for Clemson STEM students.",
  },
  {
    path: "/tools",
    title: "Student Tools | Future of STEM",
    description:
      "Build a reviewed semester plan, compare registration sections, or use the manual planning downloads.",
  },
  {
    path: "/tools/semester-command-center",
    title: "Semester Setup | Future of STEM",
    description:
      "Use your schedule, available syllabi and original Excel templates to make a semester calendar, combined syllabus and grade calculator with ChatGPT.",
    reviewedAt: "2026-07-24",
  },
  {
    path: "/tools/grade-planner",
    title: "Grade Planner | Future of STEM",
    description:
      "Paste or enter one ordinary-points course, review every grade, plan a target, and export a workbook or backup in a session-only workflow.",
  },  {
    path: "/tools/registration",
    title: "Registration Planner | Future of STEM",
    description:
      "Download a planning workbook and compare course sections before registration opens.",
  },
  {
    path: "/privacy",
    title: "Privacy | Future of STEM",
    description:
      "Understand what Future of STEM processes locally, what leaves your device, and how to clear semester data.",
  },
  {
    path: "/more",
    title: "More from Future of STEM",
    description:
      "Find stable links to Future of STEM resources, tools, chapter information, and privacy guidance.",
  },
] as const;

const expectedPublicRoutes = expectedRoutes.filter((route) => !("indexable" in route) || route.indexable);
const expectedPaths = expectedPublicRoutes.map((route) => route.path);
const publicSourceRoot = fileURLToPath(new URL("../src", import.meta.url));
const publicCopyTargets = [
  join(publicSourceRoot, "app"),
  join(publicSourceRoot, "components", "major-discovery"),
  join(publicSourceRoot, "components", "public-site"),
  join(publicSourceRoot, "components", "resources"),
  join(publicSourceRoot, "content"),
  join(publicSourceRoot, "lib", "public-site"),
  join(publicSourceRoot, "lib", "site-routes.ts"),
];
const mojibakePattern = /(?:\u00c2|\u00c3|\u00e2|\u00f0|\ufffd)/u;

function sourceFiles(target: string): string[] {
  if (statSync(target).isFile()) return [target];

  return readdirSync(target, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(target, entry.name);
    if (entry.isDirectory()) return sourceFiles(entryPath);
    return [".ts", ".tsx"].includes(extname(entry.name)) ? [entryPath] : [];
  });
}

describe("public route registry and metadata", () => {
  it("keeps the exact 17-route public canonical registry", () => {
    const indexableRoutes = siteRouteDefinitions.filter((route) => route.indexable && route.sitemap);

    expect(indexableRoutes).toHaveLength(17);
    expect(indexableRoutes.map((route) => route.path)).toEqual(expectedPaths);
    expect(indexableRoutes.map((route) => route.canonicalPath)).toEqual(expectedPaths);
    expect(canonicalRoutes).toEqual(expectedPaths);
    expect(new Set(expectedPaths).size).toBe(expectedPaths.length);
  });

  it.each(expectedRoutes)("publishes exact metadata for $path", (expectedRoute) => {
    const route = siteRouteDefinitions.find((candidate) => candidate.path === expectedRoute.path);
    const metadata = metadataFor(expectedRoute.path);
    const canonicalUrl = absoluteUrl(expectedRoute.path);
    const socialImage = absoluteUrl("/og-home-20260813.png");

    const indexable = !("indexable" in expectedRoute) || expectedRoute.indexable;
    const inSitemap = !("sitemap" in expectedRoute) || expectedRoute.sitemap;

    expect(route).toMatchObject({
      path: expectedRoute.path,
      canonicalPath: expectedRoute.path,
      title: expectedRoute.title,
      description: expectedRoute.description,
      indexable,
      sitemap: inSitemap,
    });
    expect(metadata).toMatchObject({
      metadataBase: new URL(siteUrl),
      title: expectedRoute.title,
      description: expectedRoute.description,
      alternates: { canonical: expectedRoute.path },
      robots: { index: indexable, follow: indexable },
      openGraph: {
        type: "website",
        siteName: "Future of STEM",
        title: expectedRoute.title,
        description: expectedRoute.description,
        url: canonicalUrl,
        images: [{ url: socialImage, width: 1200, height: 630, alt: "Future of STEM homepage hero with the student-built program description and Orion mark" }],
      },
      twitter: {
        card: "summary_large_image",
        title: expectedRoute.title,
        description: expectedRoute.description,
        images: [socialImage],
      },
    });
  });

  it("normalizes the canonical origin and rejects unusable values", () => {
    expect(normalizedSiteUrl(undefined)).toBe(SITE_URL_FALLBACK);
    expect(normalizedSiteUrl("https://example.edu/path?query=1")).toBe("https://example.edu");
    expect(normalizedSiteUrl("ftp://example.edu")).toBe(SITE_URL_FALLBACK);
    expect(normalizedSiteUrl("not a URL")).toBe(SITE_URL_FALLBACK);
  });
});

describe("public discovery endpoints", () => {
  it("publishes the exact canonical sitemap entries and no legacy or draft routes", () => {
    const entries = sitemap();

    expect(entries).toEqual(
      expectedPublicRoutes.map((route) => ({
        url: absoluteUrl(route.path),
        ...("reviewedAt" in route ? { lastModified: new Date(route.reviewedAt) } : {}),
        changeFrequency: route.path === "/" ? "weekly" : "monthly",
        priority:
          route.path === "/" ? 1 : route.path === "/start" || route.path === "/tools/semester-command-center" ? 0.9 : 0.7,
      })),
    );
    expect(entries.map((entry) => entry.url)).not.toContain(absoluteUrl("/tools/file-drop"));
    expect(entries.some((entry) => entry.url.includes("/stem-majors/"))).toBe(false);
  });

  it("publishes exact robots, sitemap, host, and crawler rules", () => {
    expect(robots()).toEqual({
      rules: [
        { userAgent: "*", allow: "/", disallow: ["/stem-majors/design-lab", "/workspace/print/"] },
        { userAgent: "GPTBot", disallow: "/" },
        { userAgent: "Google-Extended", disallow: "/" },
        { userAgent: "OAI-SearchBot", allow: "/" },
      ],
      sitemap: absoluteUrl("/sitemap.xml"),
      host: absoluteUrl("/"),
    });
  });

  it("publishes the expected manifest", () => {
    expect(manifest()).toEqual({
      name: "Future of STEM",
      short_name: "Future of STEM",
      description: "Student-led campus tools, STEM guidance, and a local-first semester planner.",
      start_url: "/",
      display: "standalone",
      background_color: "#f7f2e7",
      theme_color: "#006b63",
      icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
    });
  });

  it("lists each canonical route once in llms.txt and excludes draft detail routes", async () => {
    const response = getLlmsTxt();
    const body = await response.text();
    const pageLines = body.split("\n").filter((line) => line.startsWith("- "));

    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(pageLines).toEqual(
      expectedPublicRoutes.map((route) => "- " + route.title + ": " + absoluteUrl(route.path)),
    );
    expect(body).not.toMatch(/\/stem-majors\/[^/\s]+/u);
    expect(body).not.toContain("/schools/penn-state");
  });
});

describe("public copy encoding", () => {
  it("contains no common UTF-8 mojibake sequences", () => {
    const damagedFiles = publicCopyTargets
      .flatMap(sourceFiles)
      .filter((filePath) => mojibakePattern.test(readFileSync(filePath, "utf8")))
      .map((filePath) => filePath.replace(publicSourceRoot + "\\", ""));

    expect(damagedFiles).toEqual([]);
  });
});
