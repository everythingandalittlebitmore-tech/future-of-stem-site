import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Arrow, External } from "@/components/site/icons";
import { Orbits } from "@/components/site/orbits";
import { SitePage } from "@/components/site/page";
import { getSchoolDirectoryHref, schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import { chapterPages } from "@/lib/public-site/chapter-pages";
import { getChapter, chapters, isChapterId, mailTo, portraitAlt, requestHref, team, type ChapterRecord } from "@/lib/public-site/chapters";
import { chapterNodes, StructuredData } from "@/lib/structured-data";
import { metadataFor } from "@/lib/site";
import "@/styles/chapter.css";

type Props = { params: Promise<{ chapter: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => chapters.map((chapter) => ({ chapter: chapter.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { chapter } = await params;
  return isChapterId(chapter) ? metadataFor(`/schools/${chapter}`) : {};
}

function Join({ chapter }: { chapter: ChapterRecord }) {
  const { href, label } = chapter.join;
  return href.startsWith("mailto:") ? <a className="btn" href={href}>{label}</a>
    : <a className="btn" href={href} target="_blank" rel="noopener">{label}<External /><span className="sr"> (opens in a new tab)</span></a>;
}

export default async function ChapterPage({ params }: Props) {
  const { chapter: id } = await params;
  if (!isChapterId(id)) notFound();
  const chapter = getChapter(id);
  const page = chapterPages[id];
  const { card, deep, accent, soft } = chapter.colors;
  const solo = chapter.leaders.length === 1;
  const isNew = chapter.status === "new";
  const others = chapters.filter((other) => other.id !== id);
  const leaders = team.filter((person) => person.chapter.id === id);
  const rest = team.filter((person) => person.chapter.id !== id);

  return (
    <SitePage className={`p-chapter ${solo ? "solo" : "team"}`} waitForHero college={id}>
      <StructuredData nodes={chapterNodes(chapter)} />
      <div className="theme" style={{ "--c": card, "--deep": deep, "--accent": accent, "--soft": soft } as CSSProperties}>
        <section className="hero">
          <div className="wrap">
            <div className="copy">
              <Link className="crumb" href="/#chapters"><Arrow size={18} back /> All chapters</Link>
              <h1><span className="at">Future of STEM at </span>{page.title.map((line) => <span key={line}>{line} </span>)}</h1>
              <p className="lead">{page.intro}</p>
              <div className="acts" data-hero-action>
                <Join chapter={chapter} />
                <Link className="btn-2" href={requestHref(id)}>Request a talk</Link>
              </div>
            </div>
            <div className="photo">
              <Image src={chapter.photo.src} alt={chapter.photo.alt} width={chapter.photo.width} height={chapter.photo.height} sizes="(min-width: 940px) 520px, 92vw" style={{ objectPosition: chapter.photo.position }} priority fetchPriority="high" />
            </div>
          </div>
        </section>

        <section className="involved sec">
          <div className="wrap">
            <div>
              <h2 className="h2">What you’d do</h2>
              <p>Go to a high school with other members and tell students how you picked your major. You can also help line up visits.{isNew ? " Join now and you’ll be one of the first members." : ""}</p>
              <Join chapter={chapter} />
              {chapter.join.byEmail ? <p className="note">There’s no club page yet. Write to <a className="link" href={chapter.join.href}>{mailTo().address}</a>.</p> : null}
            </div>
            <div>
              <h2 className="h2">For teachers</h2>
              <p>Teach within an hour of {chapter.near}? {isNew ? "From spring 2027, we’ll" : "We’ll"} come to your school for free.</p>
              <Link className="btn-2" href={requestHref(id)}>Request a talk</Link>
            </div>
          </div>
        </section>

        <section className="people dark sec">
          <Orbits />
          <div className="wrap">
            {solo ? (
              <>
                <Image className="portrait" src={chapter.leaders[0].portrait} alt={portraitAlt(chapter.leaders[0], chapter)} width={900} height={1125} sizes="(min-width: 640px) 380px, 70vw" />
                <div className="copy">
                  <h2 className="h2"><Link className="name" href={leaders[0].href}>{leaders[0].name}</Link></h2>
                  <p className="role">{chapter.leaders[0].role}</p>
                  <p className="lead">{chapter.leaders[0].bio}</p>
                  <h3 className="h3">The rest of the team</h3>
                  <ul className="faces">
                    {rest.map((person) => (
                      <li key={person.name}><Link href={person.href}><Image src={person.portrait} alt="" width={180} height={225} sizes="84px" /><b>{person.name.split(" ")[0]}<span className="sr"> {person.name.split(" ").slice(1).join(" ")}</span></b><span>{person.chapter.short.replace("UMass ", "").replace("CU ", "")}</span></Link></li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <>
                <h2 className="h2">{page.record}</h2>
                <ul className="portraits">
                  {leaders.map((person) => (
                    <li key={person.name}><Image src={person.portrait} alt={portraitAlt(person, chapter)} width={900} height={1125} sizes="(min-width: 700px) 340px, 44vw" /><b className="h3"><Link className="name" href={person.href}>{person.name}</Link></b><span>{person.role}</span></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <section className="study">
          <div className="wrap">
            <h2 className="h2">Majors at {chapter.short}</h2>
            <Link className="btn-2" href={getSchoolDirectoryHref(id)}>See all {schoolMajorDirectoryBySchool[id].length}<Arrow /></Link>
          </div>
        </section>

        <nav className="others" aria-labelledby="others">
          <h2 className="h3" id="others">Other chapters</h2>
          {others.map((other) => <Link key={other.id} href={other.href} style={{ "--k": other.colors.card } as CSSProperties}>{other.name}<Arrow size={24} /></Link>)}
        </nav>
      </div>
    </SitePage>
  );
}
