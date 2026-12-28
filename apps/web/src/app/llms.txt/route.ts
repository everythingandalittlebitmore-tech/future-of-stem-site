import { team } from "@/lib/public-site/chapters";
import { absoluteUrl, publicPages } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = `# Future of STEM

A free club run by students. College STEM students visit high schools and talk about choosing a STEM major and getting ready for college. Started at Clemson University, with new chapters at MCPHS Boston, UMass Lowell and CU Boulder starting in spring 2027. It isn't run or endorsed by those universities.

## Pages
${publicPages.map((page) => `- [${page.title}](${absoluteUrl(page.path)}): ${page.description}`).join("\n")}

## Who runs it
${team.map((person) => `- [${person.name}](${absoluteUrl(person.href)}): ${person.profile[0]}`).join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
