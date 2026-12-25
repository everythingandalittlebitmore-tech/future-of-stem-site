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
  { path: "/", canonicalPath: "/", title: "Future of STEM", description: "College STEM students who visit high schools to talk about choosing a STEM major and getting ready for college. It’s free.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: [], claimIds: ["campus-support-availability"], openGraphVariant: "field-guide", structuredDataType: "Organization" },
  { path: "/request", canonicalPath: "/request", title: "Request a talk | Future of STEM", description: "Ask college STEM students to visit your high school class. Free, in person, about 45 minutes, on choosing a STEM major and getting ready for college.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: [], claimIds: [], openGraphVariant: "field-guide" },
  { path: "/schools/clemson", canonicalPath: "/schools/clemson", title: "Future of STEM at Clemson", description: "Join the Clemson chapter of Future of STEM, or ask us to visit your high school class.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: ["clemson-academic-calendars"], claimIds: ["clemson-academic-calendar", "campus-support-availability"], openGraphVariant: "school" },
  { path: "/schools/mcphs", canonicalPath: "/schools/mcphs", title: "Future of STEM at MCPHS Boston", description: "A new Future of STEM chapter in Boston, starting in spring 2027. Join it, or ask us to visit your high school class.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: [], claimIds: [], openGraphVariant: "school" },
  { path: "/schools/umass-lowell", canonicalPath: "/schools/umass-lowell", title: "Future of STEM at UMass Lowell", description: "A new Future of STEM chapter in Lowell, starting in spring 2027. Join it, or ask us to visit your high school class.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: ["umass-lowell-fall-2026-calendar"], claimIds: ["umass-lowell-academic-calendar", "campus-support-availability"], openGraphVariant: "school" },
  { path: "/schools/cu-boulder", canonicalPath: "/schools/cu-boulder", title: "Future of STEM at CU Boulder", description: "A new Future of STEM chapter in Boulder, starting in spring 2027. Join it, or ask us to visit your high school class.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: [], claimIds: [], openGraphVariant: "school" },
  { path: "/chapters/new", canonicalPath: "/chapters/new", title: "Start a chapter | Future of STEM", description: "Want Future of STEM at your college? Tell us where you are and we’ll talk it through.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: ["resend-privacy", "google-gmail-privacy"], claimIds: ["contact-email-processing", "campus-support-availability"], openGraphVariant: "field-guide" },
  { path: "/ask", canonicalPath: "/ask", title: "Ask a student | Future of STEM", description: "Ask a Clemson STEM student about a major, a class or getting ready for college, and get an answer by email.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: ["resend-privacy", "google-gmail-privacy"], claimIds: ["contact-email-processing", "campus-support-availability"], openGraphVariant: "field-guide" },
  { path: "/feedback", canonicalPath: "/feedback", title: "How was the talk? | Future of STEM", description: "Tell us how the Future of STEM talk at your school went.", indexable: false, sitemap: false, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: [], claimIds: [], openGraphVariant: "field-guide" },
  { path: "/majors", canonicalPath: "/majors", title: "55 STEM majors | Future of STEM", description: "Search 55 STEM majors at Clemson and UMass Lowell by name, by job, or by what you like doing.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: majorDirectorySourceIds, claimIds: majorDirectoryClaimIds, openGraphVariant: "resource" },
  { path: "/tools", canonicalPath: "/tools", title: "Tools | Future of STEM", description: "Free tools for college students: turn your class schedule into a calendar, one combined syllabus and a grade calculator, and find help for a class.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: [], claimIds: [], openGraphVariant: "tool" },
  { path: "/tools/semester-setup", canonicalPath: "/tools/semester-setup", title: "Semester Setup | Future of STEM", description: "Use ChatGPT and our Excel templates to turn your schedule and syllabi into a calendar, one combined syllabus and a grade calculator.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: ["clemson-academic-calendars", "umass-lowell-fall-2026-calendar"], claimIds: ["clemson-academic-calendar", "umass-lowell-academic-calendar"], openGraphVariant: "tool", structuredDataType: "SoftwareApplication" },
  { path: "/tools/class-help", canonicalPath: "/tools/class-help", title: "Help for Clemson classes | Future of STEM", description: "Free notes, videos, practice problems and tutoring for Clemson STEM classes, sorted by class.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: [], claimIds: [], openGraphVariant: "resource" },
  { path: "/privacy", canonicalPath: "/privacy", title: "Privacy | Future of STEM", description: "What each form sends and to whom, what stays on your device, and how to have something deleted.", indexable: true, sitemap: true, reviewBy: "2027-06-30", owner: "Future of STEM", sourceIds: ["resend-privacy", "google-gmail-privacy"], claimIds: ["contact-email-processing"], openGraphVariant: "privacy" },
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
  const image = absoluteUrl("/og.png");
  return {
    metadataBase: new URL(siteUrl),
    title: route.title,
    description: route.description,
    alternates: { canonical: route.canonicalPath },
    robots: route.indexable ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { type: "website", siteName: "Future of STEM", title: route.title, description: route.description, url: absoluteUrl(route.canonicalPath), images: [{ url: image, width: 1200, height: 630, alt: "Future of STEM. College STEM students who visit high schools." }] },
    twitter: { card: "summary_large_image", title: route.title, description: route.description, images: [image] },
  };
}

