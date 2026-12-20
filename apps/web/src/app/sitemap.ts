import type { MetadataRoute } from "next";
import { absoluteUrl, siteRouteDefinitions } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return siteRouteDefinitions
    .filter((route) => route.indexable && route.sitemap)
    .map((route) => ({
      url: absoluteUrl(route.canonicalPath),
      ...("reviewedAt" in route && route.reviewedAt ? { lastModified: new Date(route.reviewedAt) } : {}),
      changeFrequency: route.path === "/" ? "weekly" as const : "monthly" as const,
      priority: route.path === "/" ? 1 : route.path === "/start" || route.path === "/tools/semester-command-center" ? 0.9 : 0.7,
    }));
}
