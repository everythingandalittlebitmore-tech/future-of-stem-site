import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Orbits } from "@/components/site/orbits";
import { SitePage } from "@/components/site/page";
import { chapters, portraitAlt, type ChapterRecord } from "@/lib/public-site/chapters";
import { metadataFor } from "@/lib/site";
import { personAnchor, StructuredData, teamNodes } from "@/lib/structured-data";
import "@/styles/team.css";

export const metadata = metadataFor("/team");

const [clemson, ...newer] = chapters;

function People({ from, link }: { from: readonly ChapterRecord[]; link?: boolean }) {
  return (
    <ul className="people">
      {from.flatMap((chapter) => chapter.leaders.map((person) => (
        <li key={person.name} id={personAnchor(person)} style={{ "--c": chapter.colors.card } as CSSProperties}>
          <Image src={person.portrait} alt={portraitAlt(person, chapter)} width={900} height={1125} sizes="(min-width: 760px) 340px, 40vw" />
          <div>
            <h3 className="h3">{person.name}</h3>
            <p>{person.bio}</p>
            {link ? <Link className="link" href={chapter.href}>{chapter.name} chapter</Link> : null}
          </div>
        </li>
      )))}
    </ul>
  );
}

export default function TeamPage() {
  return (
    <SitePage className="p-team">
      <StructuredData nodes={teamNodes} />
      <section className="hero">
        <Orbits />
        <div className="wrap">
          <h1 className="h1">Who runs Future of STEM</h1>
          <p className="lead">We’re all college students.</p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="head">
            <h2 className="h2">Clemson</h2>
            <Link className="txt" href={clemson.href}>See the chapter</Link>
          </div>
          <People from={[clemson]} />
        </div>
      </section>
      <section className="sec newer">
        <div className="wrap">
          <h2 className="h2">The new chapter presidents</h2>
          <People from={newer} link />
        </div>
      </section>
    </SitePage>
  );
}
