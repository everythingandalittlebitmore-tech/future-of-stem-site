/* eslint-disable @next/next/no-img-element -- chapter photos are pre-cropped local files, like the Clemson page */
import Link from "next/link";
import { schoolHubs } from "@/lib/public-site/content";
import { getChapter, type ChapterId } from "@/lib/public-site/chapters";
import { ChapterPage } from "./chapter-page";
import { ChapterLeadership } from "./chapter-leadership";

const tools = {
  title: "Student tools",
  href: "/tools",
  line: "Find tools for schedules, grades, and registration.",
};
const lowell = schoolHubs["umass-lowell"];
const chapterPages = {
  mcphs: {
    name: "MCPHS Boston",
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

export function CompactChapter({ campus }: { campus: keyof typeof chapterPages & ChapterId }) {
  const { resources, theme, majorsHref } = chapterPages[campus];
  const chapter = getChapter(campus);
  const { credit } = chapter.photo;
  const presentation = { label: "Request a presentation", href: `/presentations?chapter=${chapter.id}` };
  const join = { label: chapter.join.label, href: chapter.join.href };
  return <ChapterPage campus={campus} name={chapter.name} status="New chapter"
    intro={`We’re ${chapter.name} students sharing what we wish we’d known before choosing a STEM major and starting college.`}
    theme={theme} majorsHref={majorsHref}
    actions={[join, presentation]}
    image={<img className="hero-image" src={chapter.photo.hero ?? chapter.photo.card} width={1100} height={1144} alt={chapter.photo.alt} fetchPriority="high" />}
    credit={<p className="photo-credit"><a href={credit.sourceUrl}>{credit.author}</a> · {credit.licenseUrl ? <a href={credit.licenseUrl}>{credit.license}</a> : credit.license} · Cropped for display</p>}>
    <div className="wrap feature-list">
      <article className="feature-row text-only">
        <div className="row-copy"><h2><span className="rule">What we do</span></h2>
          <p>Future of STEM members visit high schools to talk about what STEM majors are like and how to prepare for college. The {chapter.name} chapter is new, and {chapter.president} is its president.</p>
        </div>
      </article>
    </div>
    <section className="audiences" id="get-involved" tabIndex={-1}>
      <div className="wrap"><h2><span className="rule">Get involved</span></h2><div className="audience-columns">
        <div className="audience-column"><h3>For students</h3>
          <p>Help give presentations, reach out to schools, or work on a student resource.</p>
          {!chapter.join.isChapterPage && <p>Search the {chapter.name} club directory for Future of STEM.</p>}
          <a className="action primary" href={join.href}>{join.label}</a>
        </div>
        <div className="audience-column"><h3>For teachers</h3>
          <p>Tell us about your class and when a visit might work. We’ll discuss the topics, dates, and school requirements with you before confirming.</p>
          <a className="action" href={presentation.href}>{presentation.label}</a>
        </div>
      </div></div>
    </section>
    <div className="wrap feature-list">
      <article className="feature-row reverse">
        <div className="row-media"><img data-entrance className="row-photo chapter-document" src="/chapters/fos-presentation.webp" width={1280} height={720} alt="Future of STEM opening slide, What We Wish We Knew, with the FOS logo" loading="lazy" /></div>
        <div className="row-copy"><h2><span className="rule">School presentations</span></h2>
          <p>Our talk covers how we chose a STEM major, what college classes are like, and how to study and ask for help.</p>
          <p>Each talk is free and in person, and takes about 30 minutes, plus about 15 minutes of questions. All we need is a TV or projector.</p>
          <a className="action" href={presentation.href}>{presentation.label}</a>
        </div>
      </article>
      <article className="feature-row text-only" aria-labelledby={`${campus}-resources`}>
        <div className="row-copy"><h2 id={`${campus}-resources`}><span className="rule">Campus resources</span></h2>
          <ul className="resource-list">
            {resources.map(resource => <li key={resource.href}>
              <Link href={resource.href}>{resource.title}</Link>
              <p>{resource.line}</p>
            </li>)}
          </ul>
        </div>
      </article>
    </div>
    <ChapterLeadership leaders={[{ name: chapter.president, role: "President", portrait: chapter.presidentPortrait, contribution: `Leads the ${chapter.name} chapter.` }]} />
  </ChapterPage>;
}
