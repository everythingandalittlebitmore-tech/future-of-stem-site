import { absoluteUrl, siteRouteDefinitions } from "@/lib/site";

export function GET() {
  const pages = siteRouteDefinitions
    .filter((route) => route.indexable && route.sitemap)
    .map((route) => `- ${route.title}: ${absoluteUrl(route.canonicalPath)}`)
    .join("\n");
  const body = `# Future of STEM

Future of STEM is an independent student-led project. It is not affiliated with or endorsed by Clemson University or any other university.

Canonical public pages:
${pages}

Semester files are processed locally in the browser. Students may choose to upload a generated packet to an outside AI provider. Approved records can be exported as ICS; direct Google Calendar transfer is available only when the optional connection is configured. University facts should be confirmed through the linked official sources.
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
