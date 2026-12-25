"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { subjectColors, subjectName } from "@/components/majors/colors";
import type { MajorListing } from "@/content/all-majors";
import type { MajorDirectoryCategory, SchoolId } from "@/content/school-major-directory-types";

const subjects = Object.keys(subjectColors) as MajorDirectoryCategory[];
const schools: { id: SchoolId; label: string }[] = [
  { id: "clemson", label: "Clemson" },
  { id: "umass-lowell", label: "UMass Lowell" },
];

/** Every word typed has to match the start of a word somewhere in the major's name, field or jobs. */
function matches(major: MajorListing, query: string) {
  const words = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return words.every((word) => major.words.startsWith(word) || major.words.includes(` ${word}`) || (word.length > 4 && major.words.includes(` ${word.replace(/(ing|ers|er|s)$/, "")}`)));
}

export function MajorsBrowser({ majors }: { majors: readonly MajorListing[] }) {
  const [query, setQuery] = useState("");
  const [school, setSchool] = useState<SchoolId | "">("");
  const [subject, setSubject] = useState<MajorDirectoryCategory | "">("");
  const [ready, setReady] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const slow = useDeferredValue(query);

  // The address remembers the search, so the back button returns to the same list.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wantedSchool = params.get("school");
    const wantedSubject = params.get("subject");
     
    setQuery(search.current?.value || params.get("q") || "");
    if (schools.some((entry) => entry.id === wantedSchool)) setSchool(wantedSchool as SchoolId);
    if (subjects.includes(wantedSubject as MajorDirectoryCategory)) setSubject(wantedSubject as MajorDirectoryCategory);
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (school) params.set("school", school);
    if (subject) params.set("subject", subject);
    const next = params.size ? `?${params}` : window.location.pathname;
    window.history.replaceState(window.history.state, "", next);
  }, [query, school, subject, ready]);

  const shown = useMemo(() => majors.filter((major) =>
    (!school || major.schools.some((entry) => entry.id === school)) && (!subject || major.category === subject) && matches(major, slow)), [majors, school, slow, subject]);
  const clear = () => {
    setQuery("");
    setSchool("");
    setSubject("");
    search.current?.focus();
  };

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1 className="h1">{majors.length} STEM majors</h1>
          <div className="search" role="search">
            <label htmlFor="major-search">Search by major, job or anything you like doing</label>
            <input ref={search} id="major-search" className="in" type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" enterKeyHint="search" />
          </div>
        </div>
      </section>

      <section className="browse">
        <div className="wrap">
          <div className="filters">
            <fieldset>
              <legend>Subject</legend>
              <div className="set">
                {subjects.map((name) => (
                  <button key={name} type="button" aria-pressed={subject === name} onClick={() => setSubject(subject === name ? "" : name)} style={{ "--k": subjectColors[name] } as CSSProperties}>
                    <i aria-hidden="true" />{subjectName(name)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>School</legend>
              <div className="set">
                {schools.map((entry) => (
                  <button key={entry.id} type="button" aria-pressed={school === entry.id} onClick={() => setSchool(school === entry.id ? "" : entry.id)}>{entry.label}</button>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="results">
            <p className="tally" role="status">
              {shown.length === majors.length ? `All ${majors.length} majors` : `${shown.length} of ${majors.length} majors`}
              {query || school || subject ? <button type="button" className="link" onClick={clear}>Show all</button> : null}
            </p>
            {shown.length ? (
              <ul className="rows">
                {shown.map((major) => {
                  const open = major.schools.find((entry) => entry.id === school) ?? major.schools[0];
                  return (
                    <li key={major.name} style={{ "--k": subjectColors[major.category] } as CSSProperties}>
                      <Link className="name" href={open.href} prefetch={false}><i aria-hidden="true" />{major.name}</Link>
                      <span className="at">
                        {major.schools.map((entry) => <Link key={entry.id} href={entry.href} prefetch={false}><span className="sr">{major.name} at </span>{entry.label}</Link>)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="none">
                <h2 className="h3">Nothing for “{query.trim() || "that mix"}”</h2>
                <p>Try something broader, like “computers” or “health”, or <Link className="link" href="/ask">ask a student</Link>.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
