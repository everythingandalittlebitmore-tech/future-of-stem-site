import type { Metadata } from "next";

export type StructuredDataType = "Organization" | "WebSite" | "SoftwareApplication" | "BreadcrumbList";

export interface SiteRouteDefinition {
  path: string;
  canonicalPath: string;
  title: string;
  description: string;
  indexable: boolean;
  sitemap: boolean;
  reviewedAt?: string;
  reviewBy?: string;
  owner: string;
  sourceIds: readonly string[];
  claimIds: readonly string[];
  openGraphVariant: "field-guide" | "school" | "tool" | "resource" | "privacy";
  structuredDataType?: StructuredDataType;
}

export const SITE_URL_FALLBACK = "https://futureofstem.site";

export function normalizedSiteUrl(value = process.env.NEXT_PUBLIC_SITE_URL) {
  if (!value?.trim()) return SITE_URL_FALLBACK;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return SITE_URL_FALLBACK;
    return url.origin;
  } catch {
    return SITE_URL_FALLBACK;
  }
}

export const siteUrl = normalizedSiteUrl();

const majorDirectorySourceIds = [
  "clemson-bioengineering-bs",
  "bls-biomedical-engineers",
  "clemson-computer-science-undergraduate",
  "bls-software-developers",
  "clemson-mechanical-engineering-bs",
  "bls-mechanical-engineers",
  "clemson-chemistry-undergraduate",
  "bls-chemists-materials-scientists",
  "clemson-mathematical-sciences-degree",
  "bls-mathematics-field-of-degree",
] as const;

const majorDirectoryClaimIds = [
  "major-bioengineering-curriculum",
  "major-bioengineering-career",
  "major-computer-science-curriculum",
  "major-computer-science-career",
  "major-mechanical-engineering-curriculum",
  "major-mechanical-engineering-career",
  "major-chemistry-curriculum",
  "major-chemistry-career",
  "major-mathematical-sciences-curriculum",
  "major-mathematical-sciences-career",
  "major-guide-publication",
] as const;

export const siteRouteDefinitions = [
  { path: "/", canonicalPath: "/", title: "Future of STEM", description: "Created by current STEM students to help future STEM students choose a path, find trusted resources, and plan with confidence.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM site team", sourceIds: [], claimIds: ["campus-support-availability"], openGraphVariant: "field-guide", structuredDataType: "Organization" },
  { path: "/start", canonicalPath: "/start", title: "Find Your Campus | Future of STEM", description: "Find the Future of STEM chapter at Clemson, MCPHS Boston, UMass Lowell or CU Boulder, or ask to start one at your college.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM site team", sourceIds: [], claimIds: ["campus-support-availability"], openGraphVariant: "field-guide" },
  { path: "/presentations", canonicalPath: "/presentations", title: "Request a presentation | Future of STEM", description: "Request a free talk for your high school class from college STEM students: about 30 minutes plus questions, in person, about choosing a STEM major and getting ready for college.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM site team", sourceIds: [], claimIds: [], openGraphVariant: "field-guide" },
  { path: "/schools/clemson", canonicalPath: "/schools/clemson", reviewedAt: "2026-07-24", title: "Clemson STEM Student Hub | Future of STEM", description: "Open Clemson-focused semester tools, class resources, major guidance, and the Future of STEM question form.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM content team", sourceIds: ["clemson-academic-calendars"], claimIds: ["clemson-academic-calendar", "campus-support-availability"], openGraphVariant: "school" },
  { path: "/schools/mcphs", canonicalPath: "/schools/mcphs", reviewedAt: "2026-12-20", title: "Future of STEM at MCPHS Boston", description: "Join the Future of STEM chapter at MCPHS Boston or request a free presentation for your high school class.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM content team", sourceIds: [], claimIds: [], openGraphVariant: "school" },
  { path: "/schools/umass-lowell", canonicalPath: "/schools/umass-lowell", reviewedAt: "2026-07-24", title: "Future of STEM at UMass Lowell", description: "Join the Future of STEM chapter at UMass Lowell or request a free presentation for your high school class.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM content team", sourceIds: ["umass-lowell-fall-2026-calendar"], claimIds: ["umass-lowell-academic-calendar", "campus-support-availability"], openGraphVariant: "school" },
  { path: "/schools/cu-boulder", canonicalPath: "/schools/cu-boulder", reviewedAt: "2026-12-20", title: "Future of STEM at CU Boulder", description: "Join the Future of STEM chapter at CU Boulder or request a free presentation for your high school class.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM content team", sourceIds: [], claimIds: [], openGraphVariant: "school" },
  { path: "/chapters/new", canonicalPath: "/chapters/new", title: "Start a Future of STEM Chapter", description: "Ask to start a Future of STEM chapter at your college.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM chapter team", sourceIds: ["resend-privacy", "google-gmail-privacy"], claimIds: ["contact-email-processing", "campus-support-availability"], openGraphVariant: "field-guide" },
  { path: "/ask", canonicalPath: "/ask", title: "Ask Future of STEM", description: "Send a focused STEM, course-planning, registration, or study question to the Future of STEM team.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM response team", sourceIds: ["resend-privacy", "google-gmail-privacy"], claimIds: ["contact-email-processing", "campus-support-availability"], openGraphVariant: "field-guide" },
  { path: "/stem-majors", canonicalPath: "/stem-majors", title: "STEM Major Discovery | Future of STEM", description: "Browse Clemson STEM program listings, see which detailed guides remain in review, and open official sources where they are available.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM content team", sourceIds: majorDirectorySourceIds, claimIds: majorDirectoryClaimIds, openGraphVariant: "resource" },
  { path: "/resources/classes", canonicalPath: "/resources/classes", title: "Class Resources | Future of STEM", description: "Find official and openly available class support resources organized for Clemson STEM students.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM content team", sourceIds: [], claimIds: [], openGraphVariant: "resource" },
  { path: "/tools", canonicalPath: "/tools", title: "Student Tools | Future of STEM", description: "Build a reviewed semester plan, compare registration sections, or use the manual planning downloads.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM product team", sourceIds: [], claimIds: [], openGraphVariant: "tool" },
  { path: "/tools/semester-command-center", canonicalPath: "/tools/semester-command-center", reviewedAt: "2026-07-24", title: "Semester Setup | Future of STEM", description: "Use your schedule, available syllabi and original Excel templates to make a semester calendar, combined syllabus and grade calculator with ChatGPT.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM product team", sourceIds: ["clemson-academic-calendars", "penn-state-academic-calendar-2026-27", "umass-lowell-fall-2026-calendar", "google-gemini-file-uploads", "duckai-privacy", "duckai-file-upload-limits"], claimIds: ["clemson-academic-calendar", "penn-state-academic-calendar", "umass-lowell-academic-calendar", "provider-gemini-file-upload", "provider-duckai-privacy", "provider-duckai-file-upload-limit"], openGraphVariant: "tool", structuredDataType: "SoftwareApplication" },
  { path: "/tools/grade-planner", canonicalPath: "/tools/grade-planner", title: "Grade Planner | Future of STEM", description: "Paste or enter one ordinary-points course, review every grade, plan a target, and export a workbook or backup in a session-only workflow.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM product team", sourceIds: [], claimIds: [], openGraphVariant: "tool", structuredDataType: "SoftwareApplication" },
  { path: "/tools/registration", canonicalPath: "/tools/registration", title: "Registration Planner | Future of STEM", description: "Download a planning workbook and compare course sections before registration opens.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM product team", sourceIds: [], claimIds: [], openGraphVariant: "tool" },
  { path: "/privacy", canonicalPath: "/privacy", title: "Privacy | Future of STEM", description: "Understand what Future of STEM processes locally, what leaves your device, and how to clear semester data.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM privacy owner", sourceIds: ["resend-privacy", "google-gmail-privacy", "vercel-web-analytics-privacy", "google-gemini-file-uploads", "duckai-privacy"], claimIds: ["contact-email-processing", "analytics-processing", "provider-gemini-file-upload", "provider-duckai-privacy"], openGraphVariant: "privacy" },
  { path: "/more", canonicalPath: "/more", title: "More from Future of STEM", description: "Find stable links to Future of STEM resources, tools, chapter information, and privacy guidance.", indexable: true, sitemap: true, reviewBy: "2026-10-22", owner: "Future of STEM site team", sourceIds: [], claimIds: [], openGraphVariant: "field-guide" },
] as const satisfies readonly SiteRouteDefinition[];

export type CanonicalSitePath = (typeof siteRouteDefinitions)[number]["path"];

export function routeDefinition(path: string) {
  return siteRouteDefinitions.find((route) => route.path === path);
}

export function absoluteUrl(path = "/") {
  return new URL(path, `${siteUrl}/`).toString();
}

export function metadataFor(path: CanonicalSitePath): Metadata {
  const route = routeDefinition(path);
  if (!route) throw new Error(`Missing canonical route definition for ${path}`);
  const image = absoluteUrl("/og-home-20260813.png");
  return {
    metadataBase: new URL(siteUrl),
    title: route.title,
    description: route.description,
    alternates: { canonical: route.canonicalPath },
    robots: route.indexable ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { type: "website", siteName: "Future of STEM", title: route.title, description: route.description, url: absoluteUrl(route.canonicalPath), images: [{ url: image, width: 1200, height: 630, alt: "Future of STEM homepage hero with the student-built program description and Orion mark" }] },
    twitter: { card: "summary_large_image", title: route.title, description: route.description, images: [image] },
  };
}

