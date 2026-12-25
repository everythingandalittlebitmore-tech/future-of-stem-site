"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { External } from "@/components/site/icons";
import type { ClassHelp } from "@/content/class-help";

const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const years = ["First year", "Second year", "Third year", "Senior year"];

function Rows({ classes, level: Heading }: { classes: readonly ClassHelp[]; level: "h2" | "h3" }) {
  return (
    <ul className="rows">
      {classes.map((item) => (
        <li key={item.code}>
          <div className="what">
            <Heading><b>{item.code}</b> {item.title}</Heading>
            <p>{item.covers}</p>
          </div>
          <ul className="links">
            {item.links.map((link) => (
              <li key={link.href}><a href={link.href} target="_blank" rel="noopener"><small>{link.type}</small><span>{link.label}</span><External /><span className="sr"> (opens in a new tab)</span></a></li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export function ClassHelpList({ classes }: { classes: readonly ClassHelp[] }) {
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
     
    setQuery(input.current?.value || new URLSearchParams(window.location.search).get("q") || "");
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) window.history.replaceState(window.history.state, "", query.trim() ? `?q=${encodeURIComponent(query.trim())}` : window.location.pathname);
  }, [query, ready]);

  const shown = useMemo(() => {
    // "chem 1010", "CH1010" and "ch 1010" all mean the same class.
    const wanted = squash(query).replace(/([a-z])(\d)/g, "$1 $2").replace(/\bchem\b/, "ch").replace(/\bcalc\b/, "calculus").replace(/\borgo\b/, "organic").split(" ").filter(Boolean);
    return classes.filter((item) => {
      const text = ` ${squash([item.code, item.title, item.covers, item.also].join(" "))}`;
      return wanted.every((word) => text.includes(` ${word}`));
    });
  }, [classes, query]);

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1 className="h1">Help for Clemson classes</h1>
          <div className="search" role="search">
            <label htmlFor="class-search">Search by class number, name or topic</label>
            <input ref={input} id="class-search" className="in" type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" enterKeyHint="search" />
          </div>
          {query.trim() ? null : (
            <nav className="jump" aria-label="Years">
              {years.map((year, index) => <a key={year} href={`#year-${index + 1}`}>{year}</a>)}
            </nav>
          )}
        </div>
      </section>
      <section className="list">
        <div className="wrap">
          {query.trim() ? (
            <p className="tally">
              {`${shown.length} of ${classes.length} classes`}
              <button type="button" className="link" onClick={() => { setQuery(""); input.current?.focus(); }}>Show all</button>
            </p>
          ) : null}
          <p className="sr" role="status">{ready ? `${shown.length} of ${classes.length} classes` : ""}</p>
          {!query.trim() ? years.map((year, index) => (
            <section key={year} id={`year-${index + 1}`} className="year">
              <h2>{year}</h2>
              <Rows classes={classes.filter((item) => item.year === index + 1)} level="h3" />
            </section>
          )) : shown.length ? (
            <Rows classes={shown} level="h2" />
          ) : (
            <div className="none">
              <h2 className="h3">We don’t have “{query.trim()}” yet</h2>
              <p>The Academic Success Center below runs tutoring for a lot more classes.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
