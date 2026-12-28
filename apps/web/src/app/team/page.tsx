import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Orbits } from "@/components/site/orbits";
import { SitePage } from "@/components/site/page";
import { portraitAlt, team, type TeamMember } from "@/lib/public-site/chapters";
import { metadataFor } from "@/lib/site";
import { StructuredData, teamNodes } from "@/lib/structured-data";
import "@/styles/team.css";

export const metadata = metadataFor("/team");

function People({ from, link }: { from: readonly TeamMember[]; link?: boolean }) {
  return (
    <ul className="people">
      {from.map((person) => (
        <li key={person.slug} style={{ "--c": person.chapter.colors.card } as CSSProperties}>
          <Image src={person.portrait} alt={portraitAlt(person, person.chapter)} width={900} height={1125} sizes="(min-width: 760px) 340px, 40vw" />
          <div>
            <h3 className="h3"><Link className="name" href={person.href}>{person.name}</Link></h3>
            <p>{person.bio}</p>
            {link ? <Link className="link" href={person.chapter.href}>{person.chapter.name} chapter</Link> : null}
          </div>
        </li>
      ))}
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
            <Link className="txt" href="/schools/clemson">See the chapter</Link>
          </div>
          <People from={team.filter((person) => person.chapter.id === "clemson")} />
        </div>
      </section>
      <section className="sec newer">
        <div className="wrap">
          <h2 className="h2">The new chapter presidents</h2>
          <People from={team.filter((person) => person.chapter.id !== "clemson")} link />
        </div>
      </section>
    </SitePage>
  );
}
