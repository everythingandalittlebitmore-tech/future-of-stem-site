import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { subjectColors } from "@/components/majors/colors";
import { PayLine } from "@/components/majors/pay-line";
import { Arrow, External } from "@/components/site/icons";
import { Orbits } from "@/components/site/orbits";
import { SitePage } from "@/components/site/page";
import { allMajors } from "@/content/all-majors";
import { formatReviewedDate } from "@/content/content-review-dates";
import { buildMajorDiscoveryPresentation } from "@/content/multi-school-major-presentation";
import { expandedNationalMajorOutcomes } from "@/content/national-major-outcomes-expanded";
import { getMajorDirectoryHref, getSchoolMajorRecord, schoolMajorDirectory, schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import type { SchoolId } from "@/content/school-major-directory-types";
import { pageMetadata } from "@/lib/site";
import "@/styles/majors.css";

type Props = { params: Promise<{ school: string; major: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => schoolMajorDirectory.map((major) => ({ school: major.schoolId, major: major.id }));

const find = (school: string, major: string) => getSchoolMajorRecord(school as SchoolId, major);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { school, major } = await params;
  const record = find(school, major);
  if (!record) return {};
  return pageMetadata({
    path: getMajorDirectoryHref(record),
    title: `${record.officialName} at ${record.school.shortName} | Future of STEM`,
    description: `What you’d study in ${record.officialName} at ${record.school.shortName}, how it feels, what people do with it and what they earn.`,
  });
}

const degrees: Record<string, string> = {
  "Bachelor's typical": "Usually starts with a bachelor’s degree",
  "Advanced study common": "Often takes a graduate degree",
  "Graduate degree common": "Often takes a graduate degree",
  "Graduate degree required": "Takes a graduate degree",
  "Doctoral degree required": "Takes a doctoral degree",
  "Experience often expected": "Usually comes after some years of experience",
};

/** "Bachelor of Science (B.S.)" and "B.A. / B.S." the way people say them. */
const degree = (credential: string) => (credential.match(/\(([^)]+)\)/)?.[1] ?? credential).replaceAll(" / ", " or ");
/** Census job groups end in "other". Nobody calls their job that. */
const jobTitle = (title: string) => title.replace(/^Computer occupation, other$/, "Other computing jobs").replace(/^(.+), other$/, "Other $1 jobs");

/** "a, b, and c" as separate topics. Phrases without commas stay whole. */
const topicsFrom = (text: string) => (text.includes(",") ? text.split(/,\s*(?:and\s+)?/) : [text]).map((topic) => topic.trim()).filter(Boolean).map((topic) => topic[0].toUpperCase() + topic.slice(1));

export default async function MajorPage({ params }: Props) {
  const { school, major } = await params;
  const record = find(school, major);
  if (!record) notFound();
  const guide = buildMajorDiscoveryPresentation(record);
  const outcome = expandedNationalMajorOutcomes[record.evidenceProfile.nationalCategory];
  const atClemson = record.schoolId === "clemson";
  const elsewhere = allMajors.find((listing) => listing.schools.some((entry) => entry.href === getMajorDirectoryHref(record)))?.schools.find((entry) => entry.id !== record.schoolId);
  const similar = guide.relatedMajors.length
    ? guide.relatedMajors.map((related) => ({ name: related.title, href: related.href }))
    : schoolMajorDirectoryBySchool[record.schoolId].filter((other) => other.category === record.category && other.id !== record.id).slice(0, 4).map((other) => ({ name: other.officialName, href: getMajorDirectoryHref(other) }));
  const site = new URL(record.overviewUrl).hostname.replace(/^(www|catalog)\./, "");
  const official = (kind: string) => (
    <a className={kind} href={record.overviewUrl} target="_blank" rel="noopener">See it at {site}<External /><span className="sr"> (opens in a new tab)</span></a>
  );
  const group = record.evidenceProfile.nationalCategory;
  const same = group.toLowerCase() === record.officialName.toLowerCase();

  return (
    <SitePage className="p-major" waitForHero>
      <div className="theme" style={{ "--k": subjectColors[record.category] } as CSSProperties}>
        <section className="hero">
          <Orbits />
          <div className="wrap">
            <Link className="crumb" href="/majors"><Arrow size={18} back /> All majors</Link>
            <h1 className="h1">{record.officialName}</h1>
            <p className="lead">{/^[aeiou]/i.test(degree(record.credential)) ? "An" : "A"} {degree(record.credential)} at {record.school.name}{record.college ? `, in the ${record.college.replace(/^The /, "")}` : ""}.</p>
            <div className="acts" data-hero-action>
              {atClemson ? <><Link className="btn" href={`/ask?major=${encodeURIComponent(record.officialName)}`}>Ask about this major</Link>{official("txt")}</> : official("btn")}
              {elsewhere ? <Link className="txt" href={elsewhere.href}>Also at {elsewhere.label}</Link> : null}
            </div>
          </div>
        </section>

        <section className="topics sec">
          <div className="wrap">
            <h2 className="h2">What you’d study</h2>
            <div>
              <ul>{topicsFrom(record.evidenceProfile.studyFocus).map((topic) => <li key={topic}>{topic}</li>)}</ul>
              <p className="lead">You’d learn through {record.evidenceProfile.learningPattern}.</p>
            </div>
          </div>
        </section>

        {guide.studentLens ? (
          <section className="feel dark sec">
            <div className="wrap">
              <h2 className="h2">What it feels like</h2>
              <div>
                <p className="big">{guide.studentLens.studyExperience}</p>
                <p className="know"><b>One thing to know.</b> {guide.studentLens.oneThingToKnow}</p>
                <h3 className="h3">Ask yourself</h3>
                <ul>{guide.studentLens.questions.map((question) => <li key={question}>{question}</li>)}</ul>
              </div>
            </div>
          </section>
        ) : null}

        <section className="jobs sec">
          <div className="wrap">
            <h2 className="h2">Jobs people do with it</h2>
            <ul>
              {guide.positions.map((position) => (
                <li key={position.id}>
                  <a href={position.href} target="_blank" rel="noopener"><b>{jobTitle(position.title)}</b><External size={22} /><span className="sr"> (opens in a new tab)</span></a>
                  <p>{position.taskSummary}</p>
                  <small>{degrees[position.preparation] ?? position.preparation}</small>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="pay sec">
          <div className="wrap">
            <h2 className="h2">What people earn</h2>
            <PayLine early={outcome.earlyCareerMedianWage} mid={outcome.midCareerMedianWage} others={Object.values(expandedNationalMajorOutcomes).map((other) => other.earlyCareerMedianWage)} />
            <p className="read">
              Half of people across the U.S. who studied {same ? "this" : group.toLowerCase()} earned more than this and half earned less, in 2024.
              {same ? "" : " That’s the closest group the numbers come in."} About {Math.round(outcome.graduateDegreeShare)}% went on to a graduate degree. The faint marks are early pay for other groups of STEM majors.
              It isn’t a prediction, and it isn’t only {record.school.shortName} graduates.
            </p>
          </div>
        </section>

        <section className="similar sec">
          <div className="wrap">
            <h2 className="h2">{guide.relatedMajors.length ? "If you like this, look at" : `Close to it at ${record.school.shortName}`}</h2>
            <ul>{similar.map((other) => <li key={other.href}><Link href={other.href}>{other.name}<Arrow size={26} /></Link></li>)}</ul>
            <div className="sources">
              <h3>Where this comes from</h3>
              <p>
                {guide.sources.map((source, index) => <span key={source.id}>{index ? ", " : ""}<a className="link" href={source.url} target="_blank" rel="noopener">{source.publisher}</a></span>)}.
                {" "}We last checked it on {formatReviewedDate(record.checkedAt)}. Requirements change, so check the school’s own page before you decide.
              </p>
            </div>
          </div>
        </section>
      </div>
    </SitePage>
  );
}
