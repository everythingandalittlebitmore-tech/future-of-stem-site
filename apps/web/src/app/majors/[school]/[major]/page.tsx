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
import { jobs, jobUrl, type Job } from "@/content/major-jobs";
import { notesFor, programFor } from "@/content/major-notes";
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

/** "Bachelor of Science (B.S.)" and "B.A. / B.S." the way people say them. */
const degree = (credential: string) => (credential.match(/\(([^)]+)\)/)?.[1] ?? credential).replaceAll(" / ", " or ");
export default async function MajorPage({ params }: Props) {
  const { school, major } = await params;
  const record = find(school, major);
  if (!record) notFound();
  const guide = buildMajorDiscoveryPresentation(record);
  const notes = notesFor(record.id);
  const outcome = expandedNationalMajorOutcomes[record.evidenceProfile.nationalCategory];
  const elsewhere = allMajors.find((listing) => listing.schools.some((entry) => entry.href === getMajorDirectoryHref(record)))?.schools.find((entry) => entry.id !== record.schoolId);
  const similar = notes.near.flatMap((program) => schoolMajorDirectoryBySchool[record.schoolId].filter((other) => programFor(other.id) === program)).slice(0, 3);
  const sources = guide.sources.filter((source) => source.publisher !== "U.S. Census Bureau");
  const site = new URL(record.overviewUrl).hostname.replace(/^(www|catalog)\./, "");
  const official = (
    <a className="txt" href={record.overviewUrl} target="_blank" rel="noopener">See it at {site}<External /><span className="sr"> (opens in a new tab)</span></a>
  );
  const group = record.evidenceProfile.nationalCategory;
  const same = group.toLowerCase() === record.officialName.toLowerCase();
  const plainGroup = group.toLowerCase().replace(/^miscellaneous (.+?)( sciences?)?$/, (_, field: string, science = "") => `one of the smaller ${field}${science && " science"} fields`).replaceAll("&", "and");

  return (
    <SitePage cta="quiet" className="p-major" waitForHero>
      <div className="theme" style={{ "--k": subjectColors[record.category] } as CSSProperties}>
        <section className="hero">
          <Orbits />
          <div className="wrap">
            <Link className="crumb" href="/majors"><Arrow size={18} back /> All majors</Link>
            <h1 className="h1">{record.officialName}</h1>
            <p className="lead">{/^[aeiou]/i.test(degree(record.credential)) ? "An" : "A"} {degree(record.credential)} at {record.school.name.replace(/^University/, "the University")}{record.college ? `, in the ${record.college.replace(/^The /, "")}` : ""}.</p>
            <div className="acts" data-hero-action>
              <Link className="btn" href={`/ask?major=${encodeURIComponent(record.officialName)}`}>Ask about this major</Link>
              {official}
              {elsewhere ? <Link className="txt" href={elsewhere.href}>Also at {elsewhere.label}</Link> : null}
            </div>
          </div>
        </section>

        <section className="topics sec">
          <div className="wrap">
            <h2 className="h2">What you’d study</h2>
            <ul className="majors">{notes.study.map((topic) => <li key={topic}><span><i aria-hidden="true" />{topic}</span></li>)}</ul>
          </div>
        </section>

        <section className="feel dark sec">
          <div className="wrap">
            <h2 className="h2">What it’s like</h2>
            <div>
              <p className="big">{notes.feel}</p>
              <p className="know"><b>Good to know.</b> {notes.know}</p>
            </div>
            <h3>Ask yourself</h3>
            <ul>{notes.ask.map((question) => <li key={question}>{question}</li>)}</ul>
          </div>
        </section>

        <section className="jobs sec">
          <div className="wrap">
            <h2 className="h2">Jobs it can lead to</h2>
            <ul>
              {notes.jobs.map((id) => {
                const job: Job = jobs[id];
                const url = jobUrl(job);
                return (
                  <li key={id}>
                    {url ? <a href={url} target="_blank" rel="noopener"><b>{job.title}</b><External size={22} /><span className="sr"> (opens in a new tab)</span></a> : <b className="alone">{job.title}</b>}
                    <p>{job.line}</p>
                    <small>{job.get}</small>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="pay sec">
          <div className="wrap">
            <h2 className="h2">What people earn</h2>
            <PayLine early={outcome.earlyCareerMedianWage} mid={outcome.midCareerMedianWage} others={Object.values(expandedNationalMajorOutcomes).map((other) => other.earlyCareerMedianWage)} />
            <p className="read">
              These are midpoints from 2024 for people across the U.S. who studied {same ? "this" : <>{plainGroup}, the closest group we have numbers for</>}: half earned more, half earned less. About {Math.round(outcome.graduateDegreeShare)}% went on to a graduate degree.
              The faint marks are early pay for other STEM majors. It’s not a promise, and it’s not only {record.school.shortName} graduates.
            </p>
          </div>
        </section>

        <section className="similar sec">
          <div className="wrap">
            <h2 className="h2">If you like this, look at</h2>
            <ul className="majors">{similar.map((other) => <li key={other.id}><Link href={getMajorDirectoryHref(other)}><i aria-hidden="true" />{other.officialName}</Link></li>)}</ul>
            <div className="sources">
              <h3>Where this comes from</h3>
              <p>
                {sources.map((source, index) => <span key={source.id}>{index ? ", " : ""}<a className="link" href={source.url} target="_blank" rel="noopener">{source.publisher}</a></span>)}.
                {" "}We last checked it on {formatReviewedDate(record.checkedAt)}. Requirements change, so check the school’s own page before you decide.
              </p>
            </div>
          </div>
        </section>
      </div>
    </SitePage>
  );
}
