/* eslint-disable @next/next/no-img-element -- preserve the chapter's local asset crops */
import Link from "next/link";
import { clemsonResources } from "@/lib/public-site/content";
import { ChapterPage } from "@/components/public-site/chapter-page";
import { ChapterLeadership, type ChapterLeader } from "@/components/public-site/chapter-leadership";
import { presentationHref } from "@/components/public-site/presentation-action";

const join = {label: "Join on TigerQuest", href: "https://clemson.campuslabs.com/engage/organization/futureofstem"};
const leaders: ChapterLeader[] = [
  {name: "Niels Restrepo", role: "President", portrait: "/leadership/niels-restrepo.webp", contribution: "Founded Future of STEM and leads school outreach, presentations, and work on the website and student resources."},
  {name: "Caleb Milam", role: "Vice President", portrait: "/leadership/caleb-milam.webp", contribution: "Co-founded Future of STEM, presents to schools, and helps keep members informed."},
  {name: "Drake Jones", role: "Treasurer", contribution: "Manages the chapter’s budget and financial records."},
];

export default function ClemsonSchoolPage() {
  const presentation = { label: "Request a presentation", href: presentationHref("clemson") };
  return <ChapterPage campus="clemson" name="Clemson"
    intro="We’re Clemson students sharing what we wish we’d known before choosing a STEM major and starting college."
    actions={[join, presentation]}
    image={<img className="hero-image clocktower-photo" src="/chapters/tillman-clocktower.webp" width={960} height={1445} alt="Tillman Hall’s clocktower at Clemson University" fetchPriority="high" />}
    credit={<p className="photo-credit"><a href="https://commons.wikimedia.org/wiki/File:Clemson_University_-_Clocktower,_Tillman_Hall.jpg">Indies1</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Cropped for display</p>}>
    <div className="wrap feature-list">
      <article className="feature-row">
        <div className="row-media"><img data-entrance className="row-photo" src="/chapters/study-table.jpg" width={1200} height={800} alt="Hands taking notes around a table with notebooks and a laptop" loading="lazy" /></div>
        <div className="row-copy"><h2><span className="rule">What we do</span></h2><p>We visit high schools to talk about what STEM majors are like and how to prepare for college. Our members give presentations, work with schools, and improve the resources students can use after a visit.</p></div>
      </article>
    </div>
    <section className="audiences" id="get-involved" tabIndex={-1}>
      <div className="wrap"><h2><span className="rule">Get involved</span></h2><div className="audience-grid">
        <article className="audience-card"><img className="audience-art" src="/chapters/student-art.jpg" width={290} height={346} alt="" loading="lazy" /><div><h3>For students</h3><p>Help give a presentation, reach out to schools, or work on a student resource.</p><a className="action primary" href={join.href}>{join.label}</a></div></article>
        <article className="audience-card"><img className="audience-art" src="/chapters/teacher-art.jpg" width={242} height={274} alt="" loading="lazy" /><div><h3>For teachers</h3><p>Tell us about your class and when a visit might work. We’ll discuss the topics, dates, and school requirements with you before confirming.</p><a className="action" href={presentation.href}>{presentation.label}</a></div></article>
      </div></div>
    </section>
    <div className="wrap feature-list">
      <article className="feature-row reverse">
        <div className="row-media"><img data-entrance className="row-photo chapter-document" src="/chapters/fos-presentation.webp" width={1280} height={720} alt="Future of STEM opening slide, What We Wish We Knew, with the FOS logo" loading="lazy" /></div>
        <div className="row-copy"><h2><span className="rule">School presentations</span></h2><p>Clemson students give free talks about how they chose a STEM major, adjusted to college classes, and learned to study and ask for help. We share tools students can use after the visit to compare majors and prepare for college.</p><a className="action" href={presentation.href}>{presentation.label}</a></div>
      </article>
      <article className="feature-row">
        <div className="row-media"><div className="guide-preview"><div className="guide-window"><p>Future of STEM · Clemson</p><h3>Campus STEM guide</h3><ul>
          <li><Link href="/ask?school=clemson">Ask a Clemson question</Link></li>
          <li><Link href="/stem-majors?school=clemson">Explore STEM majors</Link></li>
          <li><Link href="/tools?school=clemson">Student tools</Link></li>
        </ul></div></div></div>
        <div className="row-copy"><h2><span className="rule">Campus STEM resources</span></h2><p>Compare STEM majors, ask a question about college, or find tools to plan your semester.</p></div>
        <details className="chapter-resource-directory">
          <summary>Official Clemson links</summary>
          <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">{clemsonResources.filter(resource => resource.href.startsWith("https://")).map(resource => <li key={resource.title}>
            <Link href={resource.href} className="inline-flex min-h-11 items-center font-semibold underline">{resource.title}</Link><p>{resource.description}</p>
          </li>)}</ul>
        </details>
      </article>
    </div>
    <div className="wrap feature-list"><article className="feature-row reverse">
      <div className="row-media"><img className="row-photo chapter-document" src="/chapters/fos-toolkit.webp" width={1200} height={583} alt="Student Semester Toolkit preview showing a course review with fictional entries" loading="lazy" /></div>
      <div className="row-copy"><h2><span className="rule">Student projects</span></h2><p>Use the Student Semester Toolkit to organize your class schedule, exam dates, and reminders in one Excel workbook.</p><a className="action" href="/tools/download/student-semester-toolkit" download>Download the toolkit</a></div>
    </article></div>
    <ChapterLeadership leaders={leaders} />
  </ChapterPage>;
}
