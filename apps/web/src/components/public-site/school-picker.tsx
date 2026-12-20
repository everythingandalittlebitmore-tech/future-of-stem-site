"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { schools } from "@/lib/public-site/content";

type School = (typeof schools)[number];

type SchoolPickerProps = {
  schools: readonly School[];
};

type CardMeta = {
  mark: string;
  title: string;
  handle: string;
  detail?: string;
  imageClass: string;
  markClass?: string;
  shadow: string;
};

const cardMeta: Record<string, CardMeta> = {
  clemson: {
    mark: "C",
    title: "Clemson",
    detail: "Clemson, SC",
    handle: "Tools and Clemson links",
    imageClass:
      "bg-[radial-gradient(circle_at_72%_24%,rgba(255,255,255,0.62),transparent_20%),linear-gradient(135deg,#f56600_0%,#7b3fb5_58%,#006b63_100%)]",
    markClass: "text-white/70",
    shadow: "#d7a23a",
  },
  "penn-state": {
    mark: "PSU",
    title: "Penn State",
    detail: "State College, PA",
    handle: "Tools and a growing local team",
    imageClass:
      "bg-[radial-gradient(circle_at_30%_26%,rgba(255,255,255,0.62),transparent_20%),linear-gradient(135deg,#0b2d52_0%,#1e407c_54%,#83d7cf_100%)]",
    markClass: "text-white/72",
    shadow: "#006b63",
  },
  "umass-lowell": {
    mark: "UML",
    title: "UMass Lowell",
    detail: "Lowell, MA",
    handle: "Tools; local team needed",
    imageClass:
      "bg-[radial-gradient(circle_at_30%_26%,rgba(255,255,255,0.62),transparent_20%),linear-gradient(135deg,#005ca8_0%,#003a70_54%,#c8102e_100%)]",
    markClass: "text-white/68",
    shadow: "#83d7cf",
  },
  request: {
    mark: "FOS",
    title: "Build Your Own Chapter",
    detail: "Any campus",
    handle: "Start a campus chapter",
    imageClass:
      "bg-[radial-gradient(circle_at_68%_22%,rgba(255,255,255,0.62),transparent_20%),linear-gradient(135deg,#d9001b_0%,#006b63_62%,#d7a23a_100%)]",
    markClass: "text-white/76",
    shadow: "#d9001b",
  },
};

export function SchoolPicker({ schools }: SchoolPickerProps) {
  const [query, setQuery] = useState("");
  const visibleSchools = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return schools;
    }

    return schools.filter((school) => {
      const meta = cardMeta[school.id] ?? cardMeta.request;
      const haystack = [
        school.name,
        school.shortName,
        school.location,
        school.status,
        school.description,
        meta.title,
        meta.detail,
        meta.handle,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [query, schools]);

  return (
    <section aria-labelledby="school-options" className="mx-auto mt-4 max-w-[1200px] md:mt-5">
      <h2 id="school-options" className="sr-only">
        School options
      </h2>

      <div className="mx-auto max-w-md">
        <label className="relative block">
          <span className="sr-only">Search campuses</span>
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-fos-ink/70" aria-hidden="true" />
          <input
            value={query}
            name="campus-search"
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search campuses…"
            className="h-13 w-full rounded-full border-2 border-fos-ink bg-white py-0 pl-12 pr-4 text-base text-fos-ink shadow-[3px_3px_0_rgba(22,33,31,0.85)] outline-none transition placeholder:text-fos-ink/60 focus-visible:-translate-y-0.5 focus-visible:shadow-[5px_5px_0_#006b63]"
          />
        </label>
      </div>

      {visibleSchools.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-4">
          {visibleSchools.map((school) => (
            <SchoolCard key={school.id} school={school} meta={cardMeta[school.id] ?? cardMeta.request} />
          ))}
        </div>
      ) : (
        <p className="mt-16 text-center text-lg text-fos-ink/80">No campuses match &ldquo;{query.trim()}&rdquo;.</p>
      )}
    </section>
  );
}

function SchoolCard({ school, meta }: { school: School; meta: CardMeta }) {
  return (
    <Link
      href={school.href}
      aria-label={school.id === "request" ? "Start a campus chapter" : `View ${school.name} campus`}
      className="group relative flex min-h-[220px] flex-col overflow-hidden border-2 border-fos-ink bg-white text-left text-fos-ink no-underline transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1.5 sm:min-h-[297px]"
      style={{ boxShadow: `6px 6px 0 ${meta.shadow}` }}
    >
      <CardContents meta={meta} status={school.status} action={school.id === "request" ? "Start a chapter" : "View campus"} />
    </Link>
  );
}

function CardContents({ meta, status, action }: { meta: CardMeta; status: string; action: string }) {
  return (
    <>
      <div className={`relative h-28 w-full overflow-hidden border-b-2 border-fos-ink bg-cover bg-center sm:h-44 ${meta.imageClass}`}>
        <div className="flex h-full w-full items-center justify-center">
          <span className={`font-heading text-5xl font-extrabold ${meta.markClass ?? "text-black/30"}`}>{meta.mark}</span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-fos-ink/80 bg-fos-cream px-2.5 py-0.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-fos-ink">
          {status}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-xl font-extrabold leading-snug text-fos-ink">{meta.title}</h3>
        {meta.detail ? <p className="mt-1.5 text-sm text-fos-ink/70">{meta.detail}</p> : null}
        <p className="mt-3 font-mono text-[0.72rem] font-bold uppercase tracking-[0.08em] text-fos-primary">{meta.handle}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.12em] text-fos-ink/70 sm:pt-4">
          {action}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </>
  );
}
