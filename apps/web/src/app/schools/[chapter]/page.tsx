import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ClassPeriod } from "@/components/site/class-period";
import { Arrow, External } from "@/components/site/icons";
import { MajorsList } from "@/components/site/majors-list";
import { Orbits } from "@/components/site/orbits";
import { SitePage } from "@/components/site/page";
import { Slide } from "@/components/site/slide";
import { chapterPages } from "@/lib/public-site/chapter-pages";
import { chapters, getChapter, isChapterId } from "@/lib/public-site/chapters";
import { metadataFor } from "@/lib/site";
import "@/styles/chapter.css";

type Props = { params: Promise<{ chapter: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => chapters.map((chapter) => ({ chapter: chapter.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { chapter } = await params;
  return isChapterId(chapter) ? metadataFor(`/schools/${chapter}`) : {};
}

const jobs = [
  { title: "Give talks", line: "Go to a high school with other members and tell students how you picked your major." },
  { title: "Line up schools", line: "Reach out to teachers and set up the visits." },
  { title: "Work on the tools", line: "Help make the guides students use after we leave." },
];

export default async function ChapterPage({ params }: Props) {
  const { chapter: id } = await params;
  if (!isChapterId(id)) notFound();
  const chapter = getChapter(id);
  const page = chapterPages[id];
  const { card, deep, accent, soft } = chapter.colors;
  const solo = chapter.leaders.length === 1;
  const others = chapters.filter((other) => other.id !== id);
  const rest = others.flatMap((other) => other.leaders.map((leader) => ({ ...leader, chapter: other.short })));

  return (
    <SitePage className={`p-chapter ${solo ? "solo" : "team"}`} waitForHero>
      <div className="theme" style={{ "--c": card, "--deep": deep, "--accent": accent, "--soft": soft } as CSSProperties}>
        <section className="hero">
          <div className="wrap">
            <div className="copy">
              <Link className="crumb" href="/#chapters"><Arrow size={18} back /> All chapters</Link>
              <h1><span className="at">Future of STEM at </span>{page.title.map((line) => <span key={line}>{line} </span>)}</h1>
              <p className="lead">{page.intro}</p>
              <div className="acts" data-hero-action>
                {chapter.join.href.startsWith("mailto:")
                  ? <a className="btn" href={chapter.join.href}>{chapter.join.label}</a>
                  : <a className="btn" href={chapter.join.href} target="_blank" rel="noopener">{chapter.join.label}<External /><span className="sr"> (opens in a new tab)</span></a>}
                <Link className="txt" href="/request">Teacher? Request a talk</Link>
              </div>
              {chapter.join.note ? <p className="note">{chapter.join.note}</p> : null}
            </div>
          </div>
          <div className="photo">
            <Image src={page.hero.src} alt={chapter.photo.alt} width={page.hero.width} height={page.hero.height} sizes="(min-width: 940px) 80vw, 62vw" style={{ objectPosition: page.hero.position }} priority />
          </div>
        </section>

        <section className="do sec">
          <div className="wrap">
            <h2 className="h2">What you’d do here</h2>
            <div className="bits" aria-hidden="true">
              <Image src="/tools/screens/gpa-calculator.webp" alt="" width={1025} height={974} sizes="(min-width: 940px) 24vw, 50vw" />
              <Slide />
            </div>
            <ul>{jobs.map((job) => <li key={job.title}><b>{job.title}</b><span>{job.line}</span></li>)}</ul>
          </div>
        </section>

        <section className="people dark">
          <Orbits />
          <div className="wrap">
            {solo ? (
              <>
                <Image className="portrait" src={chapter.leaders[0].portrait} alt={chapter.leaders[0].name} width={900} height={1125} sizes="(min-width: 640px) 42vw, 92vw" />
                <div className="copy">
                  <h2>{chapter.leaders[0].name}</h2>
                  <p className="role">{chapter.leaders[0].role}, {chapter.name}</p>
                  <p className="say">{page.about}</p>
                  <h3>The rest of the team</h3>
                  <ul className="faces">
                    {rest.map((person) => (
                      <li key={person.name}><Image src={person.portrait} alt="" width={180} height={225} sizes="84px" /><b>{person.name.split(" ")[0]}</b><span>{person.chapter.replace("UMass ", "").replace("CU ", "")}</span></li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <>
                <h2 className="record">{page.record}</h2>
                <ul className="portraits">
                  {chapter.leaders.map((person) => (
                    <li key={person.name}><Image src={person.portrait} alt={person.name} width={900} height={1125} sizes="(min-width: 700px) 30vw, 92vw" /><b>{person.name}</b><span>{person.role}</span></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <section className="teach">
          <div className="wrap">
            <div>
              <h2 className="h2">Teach within an hour of {chapter.near}?</h2>
              <p className="lead">{chapter.status === "new" ? "From spring 2027, we’ll come to your school for free." : "We’ll come to your school for free."} All we need is a TV or projector.</p>
              <Link className="btn-2" href="/request">Request a talk</Link>
            </div>
            <ClassPeriod talk="How we chose a major, what college classes are like, how to study." questions="Your students ask, we answer." />
          </div>
        </section>

        <section className={page.study.majors ? "study sec" : "study thin"}>
          <div className="wrap">
            <h2 className="h2">What you can study at {chapter.name}</h2>
            {page.study.majors ? <MajorsList majors={page.study.majors} all={page.study.all} /> : (
              <div className="outside">
                <p className="lead">{page.study.text}</p>
                <a className="btn-2" href={page.study.all.href} target="_blank" rel="noopener">{page.study.all.label}<External /><span className="sr"> (opens in a new tab)</span></a>
              </div>
            )}
            {id === "clemson" ? (
              <p className="extras">Already here? <Link className="link" href="/tools/class-help">Get help in a class</Link> or <Link className="link" href="/tools/semester-setup">set up your semester</Link>.</p>
            ) : null}
          </div>
        </section>

        <nav className="others" aria-label="Other chapters">
          {others.map((other) => <Link key={other.id} href={other.href} style={{ "--k": other.colors.card } as CSSProperties}>{other.name}<Arrow size={26} /></Link>)}
        </nav>
      </div>
    </SitePage>
  );
}
