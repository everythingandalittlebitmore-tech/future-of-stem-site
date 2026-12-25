"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { subjectColors, subjectName } from "@/components/majors/colors";
import type { MajorListing } from "@/content/all-majors";
import type { MajorDirectoryCategory, SchoolId } from "@/content/school-major-directory-types";
import { avoidsMath, searchMajors } from "@/lib/public-site/search-majors";

const subjects = Object.keys(subjectColors) as MajorDirectoryCategory[];
const slug = (subject: MajorDirectoryCategory) => subject.toLowerCase().replace(/[^a-z]+/g, "-");
const schools: { id: SchoolId | ""; label: string }[] = [
  { id: "", label: "Both schools" },
  { id: "clemson", label: "Clemson" },
  { id: "umass-lowell", label: "UMass Lowell" },
];

function Names({ majors, school }: { majors: readonly MajorListing[]; school: SchoolId | "" }) {
  return (
    <ul className="names">
      {majors.map((major) => {
        const open = major.schools.find((entry) => entry.id === school) ?? major.schools[0];
        return (
          <li key={major.name} style={{ "--k": subjectColors[major.category] } as CSSProperties}>
            <Link href={open.href} prefetch={false}><i aria-hidden="true" /><span><b>{major.name}</b><small>{school ? open.label : major.schools.map((entry) => entry.label).join(" and ")}</small></span></Link>
          </li>
        );
      })}
    </ul>
  );
}

export function MajorsBrowser({ majors }: { majors: readonly MajorListing[] }) {
  const [query, setQuery] = useState("");
  const [school, setSchool] = useState<SchoolId | "">("");
  const [ready, setReady] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const slow = useDeferredValue(query.trim());

  // The address remembers the search, so the back button returns to the same list.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = params.get("school");
    setQuery(input.current?.value || params.get("q") || "");
    if (schools.some((entry) => entry.id && entry.id === wanted)) setSchool(wanted as SchoolId);
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (school) params.set("school", school);
    window.history.replaceState(window.history.state, "", `${params.size ? `?${params}` : window.location.pathname}${window.location.hash}`);
  }, [query, school, ready]);

  const here = useMemo(() => majors.filter((major) => !school || major.schools.some((entry) => entry.id === school)), [majors, school]);
  const found = useMemo(() => (slow ? searchMajors(here, slow) : here), [here, slow]);
  const noMath = avoidsMath(slow);
  /** On a phone the keyboard covers half the screen, so the search box moves up to make room for what it finds. */
  const type = (value: string) => {
    if (!query && value && window.innerWidth < 700) {
      const top = input.current!.closest(".search")!.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    setQuery(value);
  };
  const clear = () => {
    setQuery("");
    input.current?.focus();
  };

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1 className="h1">{majors.length} STEM majors</h1>
          <div className="find">
            <div className="search" role="search">
              <label htmlFor="major-search">Try a major, a job or something you like</label>
              <input ref={input} id="major-search" className="in" type="search" value={query} onChange={(event) => type(event.target.value)} autoComplete="off" enterKeyHint="search" />
            </div>
            <fieldset>
              <legend>Where</legend>
              <div className="pick">
                {schools.map((entry) => <button key={entry.id} type="button" aria-pressed={school === entry.id} onClick={() => setSchool(entry.id)}>{entry.label}</button>)}
              </div>
            </fieldset>
          </div>
          {slow ? null : (
            <nav className="jump" aria-label="Subjects">
              {subjects.map((subject) => <a key={subject} href={`#${slug(subject)}`} style={{ "--k": subjectColors[subject] } as CSSProperties}>{subjectName(subject)}</a>)}
            </nav>
          )}
        </div>
      </section>

      <p className="sr" role="status">{ready && !noMath ? `${found.length} of ${majors.length} majors` : ""}</p>

      {slow ? (
        <section className="found">
          <div className="wrap">
            <div className="tally">
              <h2 className="h2">{noMath ? "About the math" : found.length ? `${found.length} for “${slow}”` : `Nothing for “${slow}”`}</h2>
              <button type="button" className="link" onClick={clear}>Show all majors</button>
            </div>
            {noMath ? (
              <p className="none">Most STEM majors start with some math, but how much is very different. <Link className="link" href="/ask">Ask a student</Link> which ones take less.</p>
            ) : found.length ? <Names majors={found} school={school} /> : (
              <p className="none">Try something broader, like “computers” or “health”, or <Link className="link" href="/ask">ask a student</Link>.</p>
            )}
          </div>
        </section>
      ) : subjects.map((subject) => {
        const list = here.filter((major) => major.category === subject);
        return list.length ? (
          <section key={subject} id={slug(subject)} className="band" style={{ "--k": subjectColors[subject] } as CSSProperties}>
            <div className="wrap">
              <h2>{subjectName(subject)}</h2>
              <Names majors={list} school={school} />
            </div>
          </section>
        ) : null;
      })}
    </>
  );
}
