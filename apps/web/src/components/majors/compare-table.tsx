import Link from "next/link";
import type { CSSProperties } from "react";
import { subjectColors } from "@/components/majors/subjects";
import type { MajorListing } from "@/content/all-majors";

const nyFed = "https://www.newyorkfed.org/research/college-labor-market";

/** Two or three majors side by side. Only facts with a source: nothing here is our own opinion. */
export function CompareTable({ majors, school }: { majors: readonly MajorListing[]; school: { id: string; site: string } }) {
  const grouped = majors.some((major) => major.numbers?.group);
  const rows: { label: string; big?: boolean; cell: (major: MajorListing) => React.ReactNode }[] = [
    { label: "Degree", cell: (major) => major.degree },
    { label: "Pay, ages 22 to 27", big: true, cell: (major) => major.numbers?.early },
    { label: "Pay, ages 35 to 45", big: true, cell: (major) => major.numbers?.mid },
    { label: "Unemployed", cell: (major) => major.numbers?.unemployed },
    { label: "Got a graduate degree", cell: (major) => major.numbers?.graduateDegree },
    ...(grouped ? [{ label: "Who the numbers count", cell: (major: MajorListing) => (major.numbers ? major.numbers.group ? `A wider group: ${major.numbers.group}` : "People with this major" : null) }] : []),
    { label: majors[0].jobs.title, cell: (major) => <ul>{major.jobs.list.map((job) => <li key={job.title}>{job.title}{job.needs ? <span className="needs"> + {job.needs}</span> : null}</li>)}</ul> },
  ];
  return (
    <>
      <table className="compare" style={{ "--cols": majors.length } as CSSProperties}>
        <thead>
          <tr><td />{majors.map((major) => <th key={major.id} scope="col" style={{ background: subjectColors[major.category] }}><Link href={`/majors/${school.id}/${major.id}`}>{major.name}</Link></th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className={row.big ? "big" : undefined}>
              <th scope="row">{row.label}</th>
              {majors.map((major) => <td key={major.id}>{row.cell(major) ?? <span className="na">No national figure</span>}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="note">
        These are U.S. numbers from 2024, not one college’s. Pay is the middle for people with only a bachelor’s degree. Unemployed counts ages 22 to 27, and graduate degrees ages 25 to 65. They come from the <a className="link" href={nyFed} target="_blank" rel="noopener">Federal Reserve Bank of New York<span className="sr"> (opens in a new tab)</span></a>.
        {majors[0].jobs.title === "Most common jobs" ? <> Jobs come from <a className="link" href="https://www.census.gov/programs-surveys/acs/microdata/access.html" target="_blank" rel="noopener">U.S. Census survey data<span className="sr"> (opens in a new tab)</span></a>.</> : null}
        {" "}Degrees come from {school.site}.
      </p>
    </>
  );
}
