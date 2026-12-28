import { chapters, portraitAlt, type ChapterRecord, type Leader } from "@/lib/public-site/chapters";
import { absoluteUrl } from "@/lib/site";

/**
 * The club, its chapters and the people who run it, as schema.org facts for search engines.
 * Everything here is also written on the page. It all comes from chapters.ts, so the two can't disagree.
 */
type Node = Record<string, unknown>;

const club = { "@id": absoluteUrl("/#organization") };
const slug = (name: string) => name.toLowerCase().replaceAll(" ", "-");
const personId = (leader: Leader) => absoluteUrl(`/team#${slug(leader.name)}`);
const chapterId = (chapter: ChapterRecord) => absoluteUrl(`${chapter.href}#chapter`);
const refs = (chapter: ChapterRecord) => chapter.leaders.map((leader) => ({ "@id": personId(leader) }));

/** The id on each person's part of the team page. */
export const personAnchor = (leader: Leader) => slug(leader.name);

export const clubNode: Node = {
  "@type": "Organization",
  ...club,
  name: "Future of STEM",
  alternateName: "FOS",
  url: absoluteUrl(),
  logo: absoluteUrl("/icon-512.png"),
  description: "A club run by students, started at Clemson University. College STEM students visit high schools and talk about picking a major.",
  founder: chapters[0].leaders.filter((leader) => /founder/i.test(leader.role)).map((leader) => ({ "@id": personId(leader) })),
  member: chapters.flatMap(refs),
  subOrganization: chapters.map((chapter) => ({ "@id": chapterId(chapter) })),
};

export const websiteNode: Node = { "@type": "WebSite", "@id": absoluteUrl("/#website"), name: "Future of STEM", url: absoluteUrl(), publisher: club };

const personNode = (leader: Leader, chapter: ChapterRecord): Node => ({
  "@type": "Person",
  "@id": personId(leader),
  name: leader.name,
  jobTitle: leader.role,
  description: `${portraitAlt(leader, chapter)}.`,
  image: absoluteUrl(leader.portrait),
  url: personId(leader),
  memberOf: [club, { "@id": chapterId(chapter) }],
  affiliation: { "@type": "CollegeOrUniversity", name: chapter.collegeInFull },
});

const chapterNode = (chapter: ChapterRecord): Node => ({
  "@type": "Organization",
  "@id": chapterId(chapter),
  name: `Future of STEM at ${chapter.name}`,
  url: absoluteUrl(chapter.href),
  parentOrganization: club,
  location: { "@type": "Place", name: chapter.collegeInFull, address: chapter.town },
  member: refs(chapter),
});

export const peopleNodes = chapters.flatMap((chapter) => chapter.leaders.map((leader) => personNode(leader, chapter)));
export const teamNodes: Node[] = [clubNode, ...chapters.map(chapterNode), ...peopleNodes, { "@type": "AboutPage", "@id": absoluteUrl("/team"), url: absoluteUrl("/team"), name: "Who runs Future of STEM", about: club }];
export const chapterNodes = (chapter: ChapterRecord): Node[] => [
  { "@type": "Organization", ...club, name: "Future of STEM", url: absoluteUrl() },
  chapterNode(chapter),
  ...chapter.leaders.map((leader) => personNode(leader, chapter)),
];

export function StructuredData({ nodes }: { nodes: Node[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replaceAll("<", "\\u003c") }} />;
}
