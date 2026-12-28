import { chapters, portraitAlt, team, type ChapterRecord, type TeamMember } from "@/lib/public-site/chapters";
import { absoluteUrl } from "@/lib/site";

/**
 * The club, its chapters and the people who run it, as schema.org facts for search engines.
 * Everything here is also written on the page. It all comes from chapters.ts, so the two can't disagree.
 */
type Node = Record<string, unknown>;

const club = { "@id": absoluteUrl("/#organization") };
const personId = (person: TeamMember) => ({ "@id": absoluteUrl(`${person.href}#person`) });
const chapterId = (chapter: ChapterRecord) => ({ "@id": absoluteUrl(`${chapter.href}#chapter`) });

export const clubNode: Node = {
  "@type": "Organization",
  ...club,
  name: "Future of STEM",
  alternateName: "FOS",
  url: absoluteUrl(),
  logo: absoluteUrl("/icon-512.png"),
  description: "A club run by students, started at Clemson University. College STEM students visit high schools and talk about picking a major.",
  founder: team.filter((person) => /founder/i.test(person.role)).map(personId),
  member: team.map(personId),
  subOrganization: chapters.map(chapterId),
};

export const websiteNode: Node = { "@type": "WebSite", "@id": absoluteUrl("/#website"), name: "Future of STEM", url: absoluteUrl(), publisher: club };

const personNode = (person: TeamMember): Node => ({
  "@type": "Person",
  ...personId(person),
  name: person.name,
  jobTitle: portraitAlt(person, person.chapter).slice(person.name.length + 2),
  description: person.profile[0],
  image: absoluteUrl(person.portrait),
  url: absoluteUrl(person.href),
  memberOf: [club, chapterId(person.chapter)],
  affiliation: { "@type": "CollegeOrUniversity", name: person.chapter.collegeInFull },
});

const chapterNode = (chapter: ChapterRecord): Node => ({
  "@type": "Organization",
  ...chapterId(chapter),
  name: `Future of STEM at ${chapter.name}`,
  url: absoluteUrl(chapter.href),
  parentOrganization: club,
  location: { "@type": "Place", name: chapter.collegeInFull, address: chapter.town },
  member: team.filter((person) => person.chapter.id === chapter.id).map(personId),
});

const clubInBrief: Node = { "@type": "Organization", ...club, name: "Future of STEM", url: absoluteUrl() };

export const peopleNodes = team.map(personNode);
export const teamNodes: Node[] = [clubNode, ...chapters.map(chapterNode), ...peopleNodes, { "@type": "AboutPage", "@id": absoluteUrl("/team"), url: absoluteUrl("/team"), name: "Who runs Future of STEM", about: club }];
export const chapterNodes = (chapter: ChapterRecord): Node[] => [clubInBrief, chapterNode(chapter), ...team.filter((person) => person.chapter.id === chapter.id).map(personNode)];
/** Google's own type for a page about one person: developers.google.com/search/docs/appearance/structured-data/profile-page */
export const profileNodes = (person: TeamMember): Node[] => [
  { "@type": "ProfilePage", "@id": absoluteUrl(person.href), url: absoluteUrl(person.href), name: portraitAlt(person, person.chapter), mainEntity: personId(person) },
  personNode(person),
  clubInBrief,
  chapterNode(person.chapter),
];

export function StructuredData({ nodes }: { nodes: Node[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replaceAll("<", "\\u003c") }} />;
}
