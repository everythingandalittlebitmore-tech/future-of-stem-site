import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ClassPeriod } from "@/components/site/class-period";
import { Arrow } from "@/components/site/icons";
import { MajorsList } from "@/components/site/majors-list";
import { OrbitLogo } from "@/components/site/orbit-logo";
import { Orbits } from "@/components/site/orbits";
import { SitePage } from "@/components/site/page";
import { Slide } from "@/components/site/slide";
import { classHelp } from "@/content/class-help";
import { allMajors, pickMajors } from "@/content/all-majors";
import { chapters } from "@/lib/public-site/chapters";
import { siteUrl } from "@/lib/site";
import "@/styles/home.css";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "Future of STEM", url: siteUrl, description: "A student-run club, started at Clemson University. College STEM students visit high schools to talk about choosing a STEM major and getting ready for college." },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: "Future of STEM", url: siteUrl, publisher: { "@id": `${siteUrl}/#organization` } },
  ],
};

const majors = pickMajors(["Computer Science", "Nursing", "Mechanical Engineering", "Biology", "Animal and Veterinary Sciences", "Chemistry", "Civil Engineering", "Architecture", "Plastics Engineering", "Physics", "Biomedical Engineering", "Public Health"]);

const next = [
  { title: "Ask a college student", line: "Send a question about a major, a class or getting ready for college. A Clemson student writes back.", href: "/ask" },
  { title: "Set up your semester", line: "Turn your class schedule into a calendar, one combined syllabus and a grade calculator.", href: "/tools/semester-setup" },
  { title: "Get help in a class", line: `Free notes, videos and practice problems for ${classHelp.length} Clemson classes.`, href: "/tools/class-help" },
];

export default function Home() {
  const [niels, caleb] = chapters[0].leaders;
  return (
    <SitePage className="p-home" waitForHero>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }} />

      <section className="hero dark">
        <div className="wrap">
          <h1 className="title" aria-label="Future of STEM"><span>Future</span><span className="of">of</span><span>STEM</span></h1>
          <OrbitLogo priority />
          <p className="say">We’re college STEM students. We visit high schools to talk about choosing a STEM major and getting ready for college. It’s free.</p>
          <div className="acts" data-hero-action>
            <Link className="btn" href="/request">Request a talk</Link>
            <a className="txt" href="#students">I’m a student</a>
          </div>
        </div>
        <div className="hero-stripe" aria-hidden="true" />
      </section>

      <section className="chapters sec" id="chapters">
        <div className="wrap">
          <div className="head">
            <h2 className="h2">Our chapters</h2>
            <p>At another college? <Link className="link" href="/chapters/new">Start a chapter</Link></p>
          </div>
          <ul className="cards">
            {chapters.map((chapter) => (
              <li key={chapter.id}>
                <Link className="card" href={chapter.href} style={{ "--c": chapter.colors.card } as CSSProperties}>
                  <span className="words"><strong>{chapter.short}</strong><small>{chapter.town}</small></span>
                  <Image src={chapter.photo.src} alt={chapter.photo.alt} width={chapter.photo.width} height={chapter.photo.height} sizes="(min-width: 1280px) 290px, (min-width: 900px) 23vw, 46vw" />
                  <i><Arrow size={18} /></i>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="talk sec" id="talk">
        <div className="wrap">
          <Slide heading />
          <div className="period-row">
            <p className="lead">That’s how our talk opens. We come to your class, tell your students how we picked our majors and what college is really like, then answer whatever they ask.</p>
            <ClassPeriod talk="How we chose a STEM major, what college classes are like, and how to study and ask for help." questions="Your students ask, we answer." />
          </div>
          <div className="deal">
            <dl>
              <div><dt>Cost</dt><dd>Free</dd></div>
              <div><dt>Where</dt><dd>At your school</dd></div>
              <div><dt>You need</dt><dd>A TV or projector</dd></div>
              <div><dt>Students keep</dt><dd>A take-home recap</dd></div>
            </dl>
            <Link className="btn" href="/request">Request a talk</Link>
          </div>
        </div>
      </section>

      <section className="students sec" id="students">
        <Orbits />
        <div className="wrap">
          <h2 className="h2">Not sure what to study?</h2>
          <p className="lead">We wrote up {allMajors.length} majors at Clemson and UMass Lowell: what you’d study, the jobs and the pay.</p>
          <MajorsList majors={majors} all={{ label: `See all ${allMajors.length} majors`, href: "/majors" }} />
          <ul className="next">
            {next.map((item) => (
              <li key={item.href}><Link href={item.href}><strong>{item.title}</strong><Arrow size={24} /><span>{item.line}</span></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="founders sec">
        <div className="wrap">
          <div className="story">
            <div>
              <h2 className="h2">Started by two Clemson students</h2>
              <p className="say">In our first semester, Clemson members gave 15+ talks at 10 schools, with 200+ attendees.</p>
              <p>Three more chapters start in spring 2027, each run by students at that college.</p>
            </div>
            <div className="pair">
              {[{ person: niels, title: "Founder and president" }, { person: caleb, title: "Co-founder and vice president" }].map(({ person, title }) => (
                <figure key={person.name}>
                  <Image src={person.portrait} alt={person.name} width={900} height={1125} sizes="(min-width: 1280px) 330px, (min-width: 900px) 27vw, 45vw" />
                  <figcaption><b>{person.name}</b><span>{title}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="presidents">
            <h3>The new chapter presidents</h3>
            <ul>
              {chapters.filter((chapter) => chapter.status === "new").map((chapter) => (
                <li key={chapter.id}>
                  <Link href={chapter.href} style={{ "--c": chapter.colors.card } as CSSProperties}>
                    <Image src={chapter.leaders[0].portrait} alt="" width={240} height={300} sizes="120px" />
                    <span><b>{chapter.leaders[0].name}</b><small>{chapter.name}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </SitePage>
  );
}
