import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { BackToList } from "@/components/majors/back-to-list";
import { siteOf } from "@/components/majors/majors-list-page";
import { SubjectIcon, subjectColors, subjectName } from "@/components/majors/subjects";
import { SitePage } from "@/components/site/page";
import { formatReviewedDate } from "@/content/content-review-dates";
import { guideFor } from "@/content/major-guide";
import { getMajorDirectoryHref, getSchoolDirectoryHref, getSchoolMajorRecord, schoolMajorDirectory, schoolNames } from "@/content/school-major-directory";
import type { SchoolId } from "@/content/school-major-directory-types";
import { pageMetadata } from "@/lib/site";
import "@/styles/majors.css";

type Props = { params: Promise<{ school: string; major: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => schoolMajorDirectory.map((major) => ({ school: major.schoolId, major: major.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { school, major: id } = await params;
  const major = getSchoolMajorRecord(school as SchoolId, id);
  if (!major) return {};
  return pageMetadata({
    path: getMajorDirectoryHref(major),
    title: `${major.name} at ${schoolNames[major.schoolId]} | Future of STEM`,
    description: `${major.name} at ${schoolNames[major.schoolId]}: the degree, jobs, pay across the U.S. and similar majors.`,
  });
}

const Out = ({ href, className = "link", children }: { href: string; className?: string; children: React.ReactNode }) => (
  <a className={className} href={href} target="_blank" rel="noopener">{children}<span className="sr"> (opens in a new tab)</span></a>
);

/** One major on one screen, laid out like the live site's Clemson guides. */
export default async function MajorPage({ params }: Props) {
  const { school, major: id } = await params;
  const major = getSchoolMajorRecord(school as SchoolId, id);
  if (!major) notFound();
  const guide = guideFor(major);
  const { jobs, numbers } = guide;
  const name = schoolNames[major.schoolId];
  const site = siteOf(major.page);

  return (
    <SitePage cta="quiet" className="p-major">
      <div className="wrap" style={{ "--k": subjectColors[major.category] } as CSSProperties}>
        <BackToList href={getSchoolDirectoryHref(major.schoolId)}>All {name} majors</BackToList>
        <h1 className="h1">{major.name} at {name}</h1>

        <div className="guide">
          <section className="about" aria-label="About the degree">
            <p className="band"><SubjectIcon subject={major.category} size={24} /> {subjectName(major.category)}</p>
            <div>
              <dl>
                <div><dt>Degree</dt><dd>{major.degree}</dd></div>
                <div><dt>Where</dt><dd>{major.where}</dd></div>
                {major.length ? <div><dt>Length</dt><dd>{major.length}</dd></div> : null}
                <div><dt>{/^School/.test(major.college) ? "School" : "College"}</dt><dd>{major.college.replace(/^(College|School) of /, "")}</dd></div>
              </dl>
              <Link className="btn" href={`/ask?major=${encodeURIComponent(major.name)}&college=${major.schoolId}`}>Ask about this major</Link>
              <h2 className="h3">About this major</h2>
              <p>{guide.line}{guide.classes ? ` ${guide.classes}` : ""}</p>
              <p><Out href={major.page}>Read more at {site}</Out></p>
            </div>
          </section>

          <section className="glance" aria-labelledby="glance">
            <div className="top">
              <h2 className="h3" id="glance">At a glance</h2>
              {major.requirements.length === 1 ? <Out href={major.requirements[0].href}>Degree requirements</Out> : major.requirements.length ? (
                <details>
                  <summary className="link">Degree requirements</summary>
                  <ul>{major.requirements.map((item) => <li key={item.href}><Out href={item.href}>{item.label}</Out></li>)}</ul>
                </details>
              ) : null}
            </div>
            <div className="cells">
              <section>
                <h3>{jobs.title}</h3>
                <ul>{jobs.list.map((job) => <li key={job.title}>{job.href ? <Out href={job.href}>{job.title}</Out> : job.title}{job.needs ? <span className="needs"> + {job.needs}</span> : null}</li>)}</ul>
                {jobs.who ? <p className="note">Among people 22 to 35 who studied {jobs.who}. <Out href={jobs.source!}>Source</Out></p> : null}
              </section>
              {numbers ? (
                <section>
                  <h3>Pay</h3>
                  <p className="big">{numbers.early}</p>
                  <p className="note">Middle pay across the U.S. for people 22 to 27 with only a bachelor’s degree. By ages 35 to 45 it’s {numbers.mid}. <Out href={numbers.source}>Source</Out></p>
                  {numbers.group ? <p className="note">Counted for {numbers.group}, the closest group we found.</p> : null}
                </section>
              ) : null}
              {numbers ? (
                <section>
                  <h3>After college</h3>
                  <dl>
                    <div><dt>Unemployed</dt><dd>{numbers.unemployed}</dd></div>
                    <div><dt>Job doesn’t need a bachelor’s</dt><dd>{numbers.noDegreeNeeded}</dd></div>
                    <div><dt>Got a graduate degree</dt><dd>{numbers.graduateDegree}</dd></div>
                  </dl>
                  <p className="note">U.S. numbers from 2024, not just {name}. The first two count ages 22 to 27, the last 25 to 65. <Out href={numbers.source}>Source</Out></p>
                </section>
              ) : null}
              <section>
                <h3>Similar majors</h3>
                <ul>{guide.similar.map((other) => <li key={other.id}><Link className="link" href={getMajorDirectoryHref(other)}>{other.name}</Link></li>)}</ul>
              </section>
              {numbers ? null : <p className="gap note">{major.id === "pharmacy" ? "National pay numbers only count people with a bachelor’s degree, and this one is a doctorate. So we left them out." : "There’s no national pay group close enough to this major, so we left the numbers out."}</p>}
            </div>
          </section>
        </div>

        <section className="advice" aria-labelledby="advice">
          <div>
            <h2 className="h3" id="advice">Before you choose</h2>
            <p className="note">Our advice, not official facts.</p>
          </div>
          <div><h3>Good to know</h3><p>{guide.know}</p></div>
          <div><h3>Ask yourself</h3><ul>{guide.ask.map((question) => <li key={question}>{question}</li>)}</ul></div>
        </section>
        <p className="note checked">Checked against {site} on {formatReviewedDate(major.checkedAt)}. Requirements change, so look at the school’s page before you decide.</p>
      </div>
    </SitePage>
  );
}
