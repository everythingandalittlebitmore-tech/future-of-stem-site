import type { CanonicalSitePath } from "@/lib/site-routes";

export type SiteHierarchyLink = {
  label: string;
  href: string;
};

const home = { label: "Home", href: "/" } as const;
const findYourCampus = { label: "Find your campus", href: "/start" } as const;
const clemson = { label: "Clemson", href: "/schools/clemson" } as const;
const studentTools = { label: "Student Tools", href: "/tools" } as const;
const more = { label: "More", href: "/more" } as const;

export const SITE_HIERARCHY_BY_PATH = {
  "/schools/clemson": [home, findYourCampus],
  "/chapters/new": [home, findYourCampus],
  "/presentations": [home],
  "/stem-majors": [home],
  "/ask": [home, findYourCampus, clemson],
  "/resources/classes": [home, findYourCampus, clemson],
  "/tools/semester-command-center": [home, studentTools],
  "/tools/grade-planner": [home, studentTools],
  "/tools/registration": [home, studentTools],
  "/privacy": [home, more],
} as const satisfies Partial<Record<CanonicalSitePath, readonly SiteHierarchyLink[]>>;

export function hierarchyForPath(path: keyof typeof SITE_HIERARCHY_BY_PATH) {
  return SITE_HIERARCHY_BY_PATH[path];
}

export function schoolHubParentHierarchy(): readonly SiteHierarchyLink[] {
  return [home, findYourCampus];
}

export function schoolParentHierarchy(schoolSlug: string, schoolLabel: string): readonly SiteHierarchyLink[] {
  return [
    home,
    findYourCampus,
    { label: schoolLabel, href: `/schools/${encodeURIComponent(schoolSlug)}` },
  ];
}

export function majorGuideParentHierarchy(
  schoolSlug: string,
  schoolLabel: string,
  directoryHref: string,
): readonly SiteHierarchyLink[] {
  return [
    ...schoolParentHierarchy(schoolSlug, schoolLabel),
    { label: "Major Discovery", href: directoryHref },
  ];
}
