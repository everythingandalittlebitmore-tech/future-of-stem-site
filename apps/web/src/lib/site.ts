import { siteRouteDefinitions } from "@/lib/site-routes";

export {
  SITE_URL_FALLBACK,
  absoluteUrl,
  metadataFor,
  normalizedSiteUrl,
  routeDefinition,
  siteRouteDefinitions,
  siteUrl,
  type CanonicalSitePath,
  type SiteRouteDefinition,
  type StructuredDataType,
} from "@/lib/site-routes";

export const canonicalRoutes = siteRouteDefinitions
  .filter((route) => route.indexable && route.sitemap)
  .map((route) => route.canonicalPath);
