import Image from "next/image";
import Link from "next/link";
import "./campus-interactions.css";

export const chapterCampuses = [
  { name: "Clemson", fullName: "Clemson University", image: "clemson", color: "#f7b674", href: "/schools/clemson", aliases: "Clemson South Carolina" },
  { name: "MCPHS", fullName: "MCPHS Boston", image: "mcphs", color: "#eeb1bf", href: "/schools/mcphs", aliases: "Massachusetts College of Pharmacy and Health Sciences Boston" },
  { name: "UMass Lowell", fullName: "UMass Lowell", image: "lowell", color: "#a5cce2", href: "/schools/umass-lowell", aliases: "University of Massachusetts Lowell UML" },
  { name: "Boulder", fullName: "University of Colorado Boulder", image: "boulder", color: "#f3d692", href: "/schools/cu-boulder", aliases: "CU Boulder Colorado" },
] as const;

export function CampusCards({ query = "" }: { query?: string }) {
  const normalized = query.trim().replace(/\s+/g, " ").toLowerCase();
  const campuses = chapterCampuses.filter(campus =>
    [campus.name, campus.fullName, campus.aliases].some(name => name.toLowerCase().includes(normalized))
  );
  return <>
    <p role="status" className={campuses.length ? "sr-only" : "pt-8"}>
      {normalized && (campuses.length
        ? `${campuses.length} ${campuses.length === 1 ? "campus" : "campuses"} found.`
        : "No campuses match your search.")}
    </p>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {campuses.map(campus => (
      <Link key={campus.image} href={campus.href} aria-label={`View ${campus.fullName} campus`}
        className="campus-link relative flex aspect-[4/5] flex-col overflow-hidden rounded-2xl text-[#251f29] no-underline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-fos-primary"
        style={{ background: campus.color }}>
        <span className="px-3 pt-4 text-[clamp(1.25rem,2.4vw,2.1rem)] font-bold leading-tight md:px-5">{campus.name}</span>
        <Image src={`/chapters/${campus.image}-card.jpg`} alt="" width={260} height={200} className="mt-auto h-[65%] w-full object-cover" />
        <span aria-hidden="true" className="absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-white">↗</span>
      </Link>
    ))}
    {campuses.length === 0 && <div className="col-span-full pb-8">
      <Link href="/chapters/new" className="inline-flex min-h-11 items-center font-semibold underline">Request a chapter</Link>
    </div>}
  </div></>;
}

export function ChaptersSection() {
  return <section aria-labelledby="chapters-heading" className="bg-[#faf7f1] px-5 py-10 md:px-8 md:py-16">
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 id="chapters-heading" className="text-3xl font-bold tracking-tight md:text-4xl">Chapters</h2>
        <div className="flex max-w-sm flex-col items-start gap-2 sm:items-end sm:text-right">
          <Link href="/chapters/new" className="inline-flex min-h-11 items-center rounded px-4 text-sm font-bold text-white no-underline bg-[#123f3b]">Start a chapter →</Link>
        </div>
      </div>
      <CampusCards />
    </div>
  </section>;
}
