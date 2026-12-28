import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Arrow } from "@/components/site/icons";
import { SitePage } from "@/components/site/page";
import { portraitAlt, requestHref, team } from "@/lib/public-site/chapters";
import { pageMetadata } from "@/lib/site";
import { profileNodes, StructuredData } from "@/lib/structured-data";
import "@/styles/team.css";

type Props = { params: Promise<{ person: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => team.map((person) => ({ person: person.slug }));
const find = (slug: string) => team.find((person) => person.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const person = find((await params).person);
  if (!person) return {};
  const { chapter } = person;
  // "Aiden Paquette, president of Future of STEM at CU Boulder". Never just "president at CU Boulder", which is someone else.
  const title = `${person.name}, ${person.role.toLowerCase()} of Future of STEM at ${chapter.name}`;
  return pageMetadata({ path: person.href, title, description: person.profile.join(" ") });
}

export default async function PersonPage({ params }: Props) {
  const person = find((await params).person);
  if (!person) notFound();
  const { chapter } = person;
  const first = person.name.split(" ")[0];
  const facts = [
    // The club goes in the same line as the role, so nobody (or Google) reads it as the university's president.
    ["Role", `${person.role} of ${/founder/i.test(person.role) ? "Future of STEM" : `Future of STEM at ${chapter.name}`}`],
    ["Student at", chapter.collegeInFull],
    ["Where", chapter.town],
    ...(chapter.status === "new" ? [["First talks", "Spring 2027"]] : []),
  ];
  return (
    <SitePage className="p-person" college={chapter.id}>
      <StructuredData nodes={profileNodes(person)} />
      <section className="who" style={{ "--c": chapter.colors.card } as CSSProperties}>
        <div className="wrap">
          <div className="copy">
            <Link className="crumb" href="/team"><Arrow size={18} back /> Our team</Link>
            <h1 className="h1">{person.name}</h1>
            <p className="lead">{person.profile[0]}</p>
            <p>{person.profile[1]}</p>
          </div>
          <Image src={person.portrait} alt={portraitAlt(person, chapter)} width={900} height={1125} sizes="(min-width: 760px) 400px, 70vw" priority fetchPriority="high" />
        </div>
      </section>
      <section className="sec">
        <div className="wrap about">
          <dl>
            {facts.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
          </dl>
          <div>
            <h2 className="h3">What Future of STEM does</h2>
            <p>It’s a free club run by college students. We visit high schools and talk about picking a STEM major and getting ready for college.</p>
            <div className="acts">
              <Link className="btn" href={chapter.href}>See the {chapter.name} chapter</Link>
              <Link className="btn-2" href={requestHref(chapter.id)}>Request a talk</Link>
            </div>
          </div>
        </div>
      </section>
      <nav className="mates" aria-labelledby="mates">
        <div className="wrap">
          <h2 className="h3" id="mates">Who {first} works with</h2>
          <ul>
            {team.filter((other) => other !== person).map((other) => (
              <li key={other.slug} style={{ "--c": other.chapter.colors.card } as CSSProperties}>
                <Link href={other.href}><Image src={other.portrait} alt="" width={240} height={300} sizes="96px" /><span><b>{other.name}</b><span>{/founder/i.test(other.role) ? other.role : `${other.role}, ${other.chapter.name} chapter`}</span></span></Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </SitePage>
  );
}
