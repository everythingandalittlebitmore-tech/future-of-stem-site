import Image from "next/image";
import Link from "next/link";
import { schoolHubs } from "@/lib/public-site/content";
import { ChapterPage } from "./chapter-page";

const tools = {
  title: "Student tools",
  href: "/tools",
  line: "Find tools for schedules, grades, and registration.",
};
const lowell = schoolHubs["umass-lowell"];
const chapters = {
  mcphs: {
    name: "MCPHS Boston",
    photo: "mcphs-hero.jpg",
    intro: "Explore pharmacy and health sciences programs in Boston, find academic support, and plan your semester.",
    theme: {
      "--warm": "#f8dce1", "--wash": "#f5e5ed", "--tail": "#d79caf", "--edge": "#a95e7d",
      "--deep": "#3c1529", "--accent": "#9c3051", "--accent-two": "#713f70",
      "--line": "#b9849c", "--pill": "#f5b9c8", "--rule": "linear-gradient(95deg, #bc4762, #72416f)",
    },
    majorsHref: "/stem-majors",
    resources: [
      { title: "Explore MCPHS programs", href: "https://www.mcphs.edu/academics/programs", line: "Filter by Boston to compare pharmacy and health sciences programs." },
      { title: "MCPHS academic support", href: "https://www.mcphs.edu/academics/academic-support-and-resources", line: "Find tutoring, academic advising, and peer mentoring." },
      tools,
    ],
  },
  "umass-lowell": {
    name: "UMass Lowell",
    photo: "lowell-selector.webp",
    intro: "Compare STEM majors, get help planning your semester, and check where to send a question about Lowell.",
    theme: {
      "--warm": "#d6eaf5", "--wash": "#e8f1fa", "--tail": "#a5cce2", "--edge": "#6088a7",
      "--deep": "#163d55", "--accent": "#194b66", "--accent-two": "#365e82",
      "--line": "#7295ac", "--pill": "#c2dcef", "--rule": "linear-gradient(95deg, #3082a9, #365e82)",
    },
    majorsHref: lowell.cards[1].href,
    resources: [
      { ...lowell.cards[1], title: "Explore STEM majors" },
      lowell.cards[2],
      { ...lowell.cards[0], title: "Ask about UMass Lowell", line: "Check the current availability of the Lowell question form." },
    ],
  },
  "cu-boulder": {
    name: "University of Colorado Boulder",
    photo: "boulder-selector.webp",
    intro: "Find undergraduate advising at CU Boulder, explore career options, and get tools to plan your courses.",
    theme: {
      "--warm": "#f6e5bd", "--wash": "#f6edd9", "--tail": "#e9cd91", "--edge": "#a08249",
      "--deep": "#332a1b", "--accent": "#714a10", "--accent-two": "#775529",
      "--line": "#9d814c", "--pill": "#f0d99f", "--rule": "linear-gradient(95deg, #ab7426, #5f4927)",
    },
    majorsHref: "/stem-majors",
    resources: [
      { title: "Find undergraduate advising", href: "https://www.colorado.edu/advising/", line: "Find the advising office for your college or program." },
      { title: "Explore career services", href: "https://www.colorado.edu/career/", line: "Explore career paths and find help preparing for internships and jobs." },
      tools,
    ],
  },
};

export function CompactChapter({ campus }: { campus: keyof typeof chapters }) {
  const {name, intro, photo, resources, theme, majorsHref} = chapters[campus];
  const [primary, ...others] = resources;
  return <ChapterPage campus={campus} name={name} intro={intro} status="Chapter in development"
    theme={theme} majorsHref={majorsHref} scrollLabel="Campus resources"
    actions={[{label: primary.title, href: primary.href}]}
    image={<Image className="hero-image" src={`/chapters/${photo}`} alt="" width={480} height={480}
      preload sizes="(max-width: 720px) 90vw, 480px" />}>
    <section className="wrap py-10" aria-labelledby="campus-resources">
      <h2 id="campus-resources"><span className="rule">Campus resources</span></h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[primary, ...others].map(resource => <li className="rounded-xl border border-current/20 p-4" key={resource.href}>
          <Link className="action" href={resource.href}>{resource.title}</Link>
          <p className="mt-2 text-sm">{resource.line}</p>
        </li>)}
      </ul>
    </section>
  </ChapterPage>;
}
