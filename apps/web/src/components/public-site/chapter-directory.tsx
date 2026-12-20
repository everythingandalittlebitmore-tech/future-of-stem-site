"use client";
import { useState } from "react";
import Link from "next/link";
import { CampusCards } from "./campus-cards";

export function ChapterDirectory() {
  const [query, setQuery] = useState("");
  return <section className="mx-auto mt-8 max-w-6xl">
    <label className="mx-auto mb-8 block max-w-md">Search campuses
      <input name="campus-search" type="search" value={query} onChange={event => setQuery(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-fos-ink bg-white px-4" placeholder="Search campuses…" />
    </label>
    <CampusCards query={query} />
    <Link href="/chapters/new" className="mt-6 inline-flex min-h-11 items-center font-semibold underline">
      Start a campus chapter
    </Link>
  </section>;
}
