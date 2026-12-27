"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { trail } from "@/components/majors/back-to-list";
import { CompareTable } from "@/components/majors/compare-table";
import { SubjectIcon, subjectColors, subjectName } from "@/components/majors/subjects";
import type { MajorListing } from "@/content/all-majors";
import type { MajorDirectoryCategory } from "@/content/school-major-directory-types";
import { avoidsMath, searchMajors } from "@/lib/public-site/search-majors";

const subjects = Object.keys(subjectColors) as MajorDirectoryCategory[];
const slug = (subject: MajorDirectoryCategory) => subject.toLowerCase().replace(/[^a-z]+/g, "-");
const PAGE = 12;
const MOST = 3;

interface School { id: string; name: string; href: string; site: string }

const count = (number: number) => `${number} ${number === 1 ? "major" : "majors"}`;

function Card({ major, college = true }: { major: MajorListing; college?: boolean }) {
  return (
    <>
      <span className="tile" style={{ background: subjectColors[major.category] }}><SubjectIcon subject={major.category} /></span>
      <span className="name">{major.name}</span>
      <span className="line">{major.line}</span>
      {college ? <small>{major.degree}, {major.college}</small> : null}
    </>
  );
}

/** One school's majors: subjects, search, cards. Comparing stays out of sight until someone asks for it. */
export function MajorsBrowser({ school, schools, majors }: { school: School; schools: readonly School[]; majors: readonly MajorListing[] }) {
  const [subject, setSubject] = useState<MajorDirectoryCategory | "">("");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<readonly string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [ready, setReady] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const table = useRef<HTMLHeadingElement>(null);
  const compareButton = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);
  const slow = useDeferredValue(query.trim());

  // The address remembers the filters, so going back from a guide returns to the same list in the same place.
  useLayoutEffect(() => {
    const read = (typed?: string) => {
      const params = new URLSearchParams(window.location.search);
      const chosen = [...new Set((params.get("compare") ?? "").split(","))].filter((id) => majors.some((major) => major.id === id)).slice(0, MOST);
      setQuery(typed || params.get("q") || "");
      setSubject(subjects.find((entry) => slug(entry) === params.get("subject")) ?? "");
      setShown(Math.max(PAGE, Number(params.get("show")) || PAGE));
      setComparing(chosen.length > 1);
      if (chosen.length > 1) {
        setPicked(chosen);
        setPicking(true);
      }
    };
    read(input.current?.value);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    setReady(true);
    const back = () => {
      opened.current = false;
      read();
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [majors]);

  const address = (compare?: string) => {
    const params = new URLSearchParams();
    if (subject) params.set("subject", slug(subject));
    if (query.trim()) params.set("q", query.trim());
    if (shown > PAGE) params.set("show", String(shown));
    if (compare) params.set("compare", compare);
    return params.size ? `?${params}`.replaceAll("%2C", ",") : window.location.pathname;
  };
  useEffect(() => {
    if (ready && !comparing) window.history.replaceState(window.history.state, "", address());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- address only reads these
  }, [ready, comparing, subject, query, shown]);

  const counts = useMemo(() => Object.fromEntries(subjects.map((entry) => [entry, majors.filter((major) => major.category === entry).length])), [majors]);
  const found = useMemo(() => {
    const here = subject ? majors.filter((major) => major.category === subject) : majors;
    return slow ? searchMajors(here, slow) : here;
  }, [majors, subject, slow]);
  const noMath = avoidsMath(slow);
  const list = noMath ? [] : found.slice(0, shown);
  const chosen = picked.flatMap((id) => majors.find((major) => major.id === id) ?? []);

  /** On a phone the keyboard covers half the screen, so the search box moves up to make room for what it finds. */
  const type = (value: string) => {
    if (!query && value && window.innerWidth < 700) {
      const top = input.current!.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    setShown(PAGE);
    setQuery(value);
  };
  const showAll = () => {
    setSubject("");
    setQuery("");
    setShown(PAGE);
  };
  const stopComparing = () => {
    setPicking(false);
    setPicked([]);
    requestAnimationFrame(() => compareButton.current?.focus());
  };
  const compare = () => {
    window.history.pushState(null, "", address(picked.join(",")));
    opened.current = true;
    setComparing(true);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => table.current?.focus());
  };
  const closeTable = () => {
    if (opened.current) window.history.back();
    else setComparing(false);
  };

  if (comparing) {
    return (
      <section className="versus">
        <div className="wrap">
          <h1 className="h1" ref={table} tabIndex={-1}>{chosen.length === 2 ? "Two" : "Three"} majors at {school.name}</h1>
          <button type="button" className="link" onClick={closeTable}>Back to the list</button>
          <CompareTable majors={chosen} school={school} />
        </div>
      </section>
    );
  }

  return (
    <section className={picking ? "browse picking" : "browse"}>
      <div className="wrap">
        <h1 className="h1">Majors at {school.name}</h1>
        <nav className="schools" aria-label="Schools">
          {schools.map((entry) => <Link key={entry.id} href={query.trim() ? `${entry.href}?q=${encodeURIComponent(query.trim())}` : entry.href} scroll={false} aria-current={entry.id === school.id ? "page" : undefined}>{entry.name}</Link>)}
        </nav>

        <div className="subjects" role="group" aria-label="Subjects">
          {subjects.filter((entry) => counts[entry]).map((entry) => (
            <button key={entry} type="button" aria-pressed={subject === entry} onClick={() => { setSubject(subject === entry ? "" : entry); setShown(PAGE); }}>
              <SubjectIcon subject={entry} size={20} /><span>{subjectName(entry)}</span><span className="n">{counts[entry]}</span>
            </button>
          ))}
        </div>

        <div className="tools">
          <input ref={input} className="in" type="search" aria-label="Search majors or jobs" placeholder="Search majors or jobs" value={query} onChange={(event) => type(event.target.value)} autoComplete="off" enterKeyHint="search" />
          <p className="tally"><span role="status">{noMath ? "" : count(found.length)}</span>{subject || slow ? <button type="button" className="link" onClick={showAll}>Show all {majors.length}</button> : null}</p>
          {picking ? null : <button ref={compareButton} type="button" className="link start" onClick={() => setPicking(true)}>Compare majors</button>}
        </div>

        {list.length ? (
          <ul className="cards">
            {list.map((major) => {
              const href = `/majors/${school.id}/${major.id}`;
              const on = picked.includes(major.id);
              return (
                <li key={major.id} style={{ "--k": subjectColors[major.category] } as CSSProperties}>
                  {picking ? (
                    <label className="card">
                      <Card major={major} />
                      <input type="checkbox" checked={on} disabled={!on && picked.length === MOST} onChange={() => setPicked(on ? picked.filter((id) => id !== major.id) : [...picked, major.id])} aria-label={`Compare ${major.name}`} />
                    </label>
                  ) : <Link className="card" href={href} prefetch={false} onClick={() => { trail.list = window.location.pathname + window.location.search; trail.guide = href; }}><Card major={major} /></Link>}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="none">
            {noMath ? <>Most STEM majors start with some math, but how much is very different. <Link className="link" href="/ask">Ask a student</Link> which ones take less.</>
              : <>Nothing for “{slow}” at {school.name}. Try another college, a broader word, or <Link className="link" href="/ask">ask a student</Link>.</>}
          </p>
        )}

        {list.length && found.length > shown ? (
          <p className="more"><button type="button" className="btn-2" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, found.length - shown)} more</button></p>
        ) : null}
      </div>

      {picking ? (
        <div className="picks" role="region" aria-label="Compare">
          <div className="wrap">
            <p role="status">{picked.length ? `${picked.length} picked` : "Pick two or three"}</p>
            <button type="button" className="btn-2" onClick={stopComparing}>Cancel</button>
            <button type="button" className="btn" disabled={picked.length < 2} onClick={compare}>Compare</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
