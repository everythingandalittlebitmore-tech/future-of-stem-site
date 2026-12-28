import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ClassPeriod } from "@/components/site/class-period";
import { Arrow } from "@/components/site/icons";
import { OrionMark } from "@/components/site/orion-mark";
import { SitePage } from "@/components/site/page";
import { Slide } from "@/components/site/slide";
import { classHelp } from "@/content/class-help";
import { getSchoolDirectoryHref } from "@/content/school-major-directory";
import { chapters } from "@/lib/public-site/chapters";
import { siteUrl } from "@/lib/site";
import "@/styles/home.css";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "Future of STEM", url: siteUrl, description: "A club run by students, started at Clemson University. College STEM students visit high schools and talk about picking a major." },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: "Future of STEM", url: siteUrl, publisher: { "@id": `${siteUrl}/#organization` } },
  ],
};

const next = [
  { title: "Ask a college student", line: "A Clemson student writes back.", href: "/ask" },
  { title: "Set up your semester", line: "Turn your schedule into a calendar and a grade calculator.", href: "/tools/semester-setup" },
  { title: "Get help in a class", line: `Free help for ${classHelp.length} Clemson classes.`, href: "/tools/class-help" },
];

export default function Home() {
  const [niels, caleb] = chapters[0].leaders;
  return (
    <SitePage className="p-home" waitForHero>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }} />

      <section className="hero dark">
        <div className="wrap">
          <h1 className="title" aria-label="Future of STEM"><span>Future</span><span className="of">of</span><span>STEM</span></h1>
          <OrionMark swirl />
          <p className="say">We’re college STEM students. We visit high schools and talk about picking a major. It’s free.</p>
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
                  <span className="words"><strong>{chapter.short}</strong><span>{chapter.town}</span>{chapter.status === "new" ? <small>Starts spring 2027</small> : null}</span>
                  <Image src={chapter.photo.src} alt={chapter.photo.alt} width={chapter.photo.width} height={chapter.photo.height} sizes="(min-width: 900px) 280px, 46vw" style={{ objectPosition: chapter.photo.position }} />
                  <i><Arrow size={18} /></i>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="talk sec" id="talk">
        <div className="wrap">
          <Slide />
          <div className="row">
            <div>
              <p className="lead">We tell your class how we picked our majors, then take questions. You need a TV or projector. Students get a recap to take home.</p>
              <Link className="btn" href="/request">Request a talk</Link>
            </div>
            <ClassPeriod />
          </div>
        </div>
      </section>

      <section className="students sec" id="students">
        <div className="wrap">
          <h2 className="h2">Not sure what to study?</h2>
          <p className="lead">Pick a school to see its majors.</p>
          <ul className="schools">
            {chapters.map((chapter) => <li key={chapter.id}><Link href={getSchoolDirectoryHref(chapter.id)} style={{ "--c": chapter.colors.card } as CSSProperties}>{chapter.short}<Arrow size={20} /></Link></li>)}
          </ul>
          <ul className="next">
            {next.map((item) => (
              <li key={item.href}><Link href={item.href}><strong className="h3">{item.title}</strong><Arrow size={22} /><span>{item.line}</span></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="founders sec">
        <div className="wrap">
          <div className="story">
            <div>
              <h2 className="h2">Started by two Clemson students</h2>
              <p className="lead">In our first semester, Clemson members gave 15+ talks at 10 schools, with 200+ attendees.</p>
            </div>
            <div className="pair">
              {[{ person: niels, title: "Founder and president" }, { person: caleb, title: "Cofounder and vice president" }].map(({ person, title }) => (
                <figure key={person.name}>
                  <Image src={person.portrait} alt={person.name} width={900} height={1125} sizes="(min-width: 1280px) 300px, (min-width: 900px) 25vw, 45vw" />
                  <figcaption><b className="h3">{person.name}</b><span>{title}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="presidents">
            <h3 className="h3">The new chapter presidents</h3>
            <ul>
              {chapters.filter((chapter) => chapter.status === "new").map((chapter) => (
                <li key={chapter.id}>
                  <Link href={chapter.href} style={{ "--c": chapter.colors.card } as CSSProperties}>
                    <Image src={chapter.leaders[0].portrait} alt="" width={240} height={300} sizes="120px" />
                    <span><b>{chapter.leaders[0].name}</b><span>{chapter.name}</span></span>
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
