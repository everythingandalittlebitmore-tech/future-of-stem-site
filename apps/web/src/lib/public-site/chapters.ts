/**
 * One record per Future of STEM chapter.
 *
 * To add a chapter: copy a record, change its values, put its photo in public/chapters/photos and its
 * president's portrait in public/leadership. The page at /schools/<id>, the home card, the footer and
 * the sitemap all come from this list.
 */

export type ChapterId = "clemson" | "mcphs" | "umass-lowell" | "cu-boulder";

export interface Leader {
  /** Spelled the way they spell it. Google repeats this, so check it twice. */
  name: string;
  role: string;
  /** Who they are in a sentence or two, for the team page and their chapter's page. Club facts only. */
  bio: string;
  /** Their own page. The first line says their full name, college and role together, because that's what people search for. */
  profile: readonly string[];
  /** 4:5 portrait in public/leadership, 900 x 1125. */
  portrait: string;
}

export interface ChapterRecord {
  id: ChapterId;
  /** Short name for cards and links. */
  name: string;
  /** Even shorter, for the home cards, where the town is on the next line. */
  short: string;
  /** The college's full name and state, as teachers know it. */
  college: string;
  /** The name on the college's own site, for search engines. */
  collegeInFull: string;
  state: string;
  /** Name inside a sentence: "high schools near Lowell". */
  near: string;
  town: string;
  href: `/schools/${ChapterId}`;
  status: "founding" | "new";
  /** Card and page colour, a dark for type and panels, and an accent for headings and links. */
  colors: { card: string; deep: string; accent: string; soft: string };
  leaders: readonly Leader[];
  join: {
    /** Button text. */
    label: string;
    href: string;
    /** Set until the school's club page exists: joining is by email, and the page says so. */
    byEmail?: true;
  };
  photo: { src: string; width: number; height: number; alt: string; position?: string };
}

/** The address on the site, and where every form is sent. */
export const CONTACT_EMAIL = "nielsr@clemson.edu";

/** A link that opens a new email to us with its subject filled in. Every address on the site uses this. */
export const mailTo = (subject = "Future of STEM") => ({ address: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}` });

/** Who receives every form. Add more addresses here, for example [CONTACT_EMAIL, "someone@school.edu"]. */
export const FORM_RECIPIENTS: readonly string[] = [CONTACT_EMAIL];

export const chapters: readonly ChapterRecord[] = [
  {
    id: "clemson",
    name: "Clemson",
    short: "Clemson",
    college: "Clemson University",
    collegeInFull: "Clemson University",
    state: "South Carolina",
    near: "Clemson",
    town: "Clemson, SC",
    href: "/schools/clemson",
    status: "founding",
    colors: { card: "#f7b674", deep: "#2c1b39", accent: "#98431e", soft: "#fbe6cf" },
    leaders: [
      { name: "Niels Restrepo", role: "Founder and president", bio: "Niels is the founder and president of Future of STEM. He started the club at Clemson University with Caleb and leads the school visits.", profile: ["Niels Restrepo is a Clemson University student and the founder and president of Future of STEM.", "He started the club with Caleb Milam and leads the school visits. In the first semester, Clemson members gave 15+ talks at 10 schools, with 200+ attendees."], portrait: "/leadership/niels-restrepo.webp" },
      { name: "Caleb Milam", role: "Cofounder and vice president", bio: "Caleb is the cofounder and vice president of Future of STEM. He gives talks at high schools and keeps members informed.", profile: ["Caleb Milam is a Clemson University student and the cofounder and vice president of Future of STEM.", "He started the club with Niels Restrepo. He gives talks at high schools and keeps members informed."], portrait: "/leadership/caleb-milam.webp" },
      { name: "Drake Jones", role: "Treasurer", bio: "Drake is the treasurer of Future of STEM at Clemson University. He looks after the budget and the records.", profile: ["Drake Jones is a Clemson University student and the treasurer of Future of STEM.", "He looks after the club’s budget and records."], portrait: "/leadership/drake-jones.webp" },
    ],
    join: { label: "Join on TigerQuest", href: "https://clemson.campuslabs.com/engage/organization/futureofstem" },
    photo: { src: "/chapters/photos/clemson-campus.webp", width: 765, height: 883, alt: "Tillman Hall and its clock tower at Clemson University", position: "50% 0" },
  },
  {
    id: "mcphs",
    name: "MCPHS Boston",
    short: "MCPHS",
    college: "MCPHS",
    collegeInFull: "Massachusetts College of Pharmacy and Health Sciences",
    state: "Boston",
    near: "Boston",
    town: "Boston, MA",
    href: "/schools/mcphs",
    status: "new",
    colors: { card: "#eeb1bf", deep: "#3c1529", accent: "#9c3051", soft: "#f9e1e6" },
    leaders: [{ name: "Michael McNaught", role: "President", bio: "Michael is the president of Future of STEM at MCPHS in Boston. The chapter starts in spring 2027.", profile: ["Michael McNaught is a student at the Massachusetts College of Pharmacy and Health Sciences (MCPHS) and the president of Future of STEM at MCPHS Boston.", "The chapter starts visiting Boston high schools in spring 2027."], portrait: "/leadership/michael-mcnaught.webp" }],
    join: {
      // When the club page is up, swap this for its link and remove byEmail.
      label: "Email us to join",
      href: mailTo("Joining Future of STEM at MCPHS Boston").href,
      byEmail: true,
    },
    photo: { src: "/chapters/photos/boston-campus.webp", width: 1054, height: 1176, alt: "Boston from above, with Fenway Park and the skyline" },
  },
  {
    id: "umass-lowell",
    name: "UMass Lowell",
    short: "UMass Lowell",
    college: "UMass Lowell",
    collegeInFull: "University of Massachusetts Lowell",
    state: "Massachusetts",
    near: "Lowell",
    town: "Lowell, MA",
    href: "/schools/umass-lowell",
    status: "new",
    colors: { card: "#a5cce2", deep: "#163d55", accent: "#194b66", soft: "#d9eaf4" },
    leaders: [{ name: "James Sciacca", role: "President", bio: "James is the president of Future of STEM at the University of Massachusetts Lowell. The chapter starts in spring 2027.", profile: ["James Sciacca is a University of Massachusetts Lowell student and the president of Future of STEM at UMass Lowell.", "The chapter starts visiting high schools near Lowell in spring 2027."], portrait: "/leadership/james-sciacca.webp" }],
    join: { label: "Join on CampusGroups", href: "https://uml.campusgroups.com/FOS/" },
    photo: { src: "/chapters/photos/lowell-campus.webp", width: 760, height: 875, alt: "Cumnock Hall at UMass Lowell" },
  },
  {
    id: "cu-boulder",
    name: "CU Boulder",
    short: "CU Boulder",
    college: "CU Boulder",
    collegeInFull: "University of Colorado Boulder",
    state: "Colorado",
    near: "Boulder",
    town: "Boulder, CO",
    href: "/schools/cu-boulder",
    status: "new",
    colors: { card: "#f3d692", deep: "#332a1b", accent: "#714a10", soft: "#faecc9" },
    leaders: [{ name: "Aiden Paquette", role: "President", bio: "Aiden is the president of Future of STEM at the University of Colorado Boulder. The chapter starts in spring 2027.", profile: ["Aiden Paquette is a University of Colorado Boulder student and the president of Future of STEM at CU Boulder.", "The chapter starts visiting high schools near Boulder in spring 2027."], portrait: "/leadership/aiden-paquette.webp" }],
    join: { label: "Join on BuffConnect", href: "https://buffconnect.colorado.edu/FOS/" },
    photo: { src: "/chapters/photos/boulder-campus.webp", width: 1200, height: 1344, alt: "Old Main at CU Boulder with the Flatirons behind it" },
  },
];

/** What a portrait shows, in full. Google's answers about Niels and Caleb came almost word for word from descriptions like these. */
export function portraitAlt(leader: Leader, chapter: ChapterRecord) {
  const club = /founder/i.test(leader.role) ? "Future of STEM" : `Future of STEM at ${chapter.name}`;
  return `${leader.name}, ${leader.role.toLowerCase()} of ${club}`;
}

/** Everyone who runs the club, with their chapter and the address of their own page. */
export const team = chapters.flatMap((chapter) => chapter.leaders.map((leader) => {
  const slug = leader.name.toLowerCase().replaceAll(" ", "-");
  return { ...leader, chapter, slug, href: `/team/${slug}` };
}));
export type TeamMember = (typeof team)[number];

export function getChapter(id: ChapterId): ChapterRecord {
  const chapter = chapters.find((record) => record.id === id);
  if (!chapter) throw new Error(`Unknown chapter: ${id}`);
  return chapter;
}

export function isChapterId(value: string): value is ChapterId {
  return chapters.some((record) => record.id === value);
}

/** The request form, with this chapter's college already picked. */
export const requestHref = (id?: ChapterId) => (id ? `/request?college=${id}` : "/request");

/** What the request form sends when a teacher's school isn't near any chapter. */
export const NO_COLLEGE = "none";
