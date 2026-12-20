import Image from "next/image";
import Link from "next/link";
import { chapters } from "@/lib/public-site/chapters";
import "./campus-interactions.css";

export const chapterCampuses = chapters.map((chapter) => ({
  id: chapter.id,
  name: chapter.cardName,
  fullName: chapter.fullName,
  color: chapter.cardColor,
  href: chapter.href,
  aliases: `${chapter.name} ${chapter.aliases}`,
  photo: chapter.photo,
}));

export function CampusCards({ query = "" }: { query?: string }) {
  const normalized = query.trim().replace(/\s+/g, " ").toLowerCase();
  const campuses = chapterCampuses.filter(campus =>
    [campus.name, campus.fullName, campus.aliases].some(name => name.toLowerCase().includes(normalized))
  );
  return <>
    <p role="status" className={campuses.length ? "sr-only" : "pt-8"}>
      {normalized && (campuses.length
        ? `${campuses.length} ${campuses.length === 1 ? "campus" : "campuses"} found.`
        : "No chapter at that school yet.")}
    </p>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {campuses.map(campus => (
      <Link key={campus.id} href={campus.href} aria-label={`View ${campus.fullName} campus`}
        className="campus-link relative flex aspect-[4/5] flex-col overflow-hidden rounded-2xl text-[#251f29] no-underline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-fos-primary"
        style={{ background: campus.color }}>
        <span className="px-3 pt-4 text-[clamp(1.25rem,2.4vw,2.1rem)] font-bold leading-tight md:px-5">{campus.name}</span>
        <Image src={campus.photo.card} alt="" width={720} height={585}
          sizes="(min-width: 1152px) 268px, (min-width: 768px) 23vw, 46vw"
          className="mt-auto h-[65%] w-full object-cover" />
        <span aria-hidden="true" className="absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-white">↗</span>
      </Link>
    ))}
    {campuses.length === 0 && <div className="col-span-full pb-8">
      <Link href="/chapters/new" className="inline-flex min-h-11 items-center font-semibold underline">Start a chapter at your school</Link>
    </div>}
  </div></>;
}

/** One line crediting every campus photo, with links to each source page and licence. */
export function CampusPhotoCredits({ className = "" }: { className?: string }) {
  return <p className={`text-xs leading-5 text-fos-ink/65 ${className}`}>
    Photos from Wikimedia Commons:{" "}
    {chapters.map((chapter, index) => {
      const { credit } = chapter.photo;
      return <span key={chapter.id}>
        {chapter.cardName} by <a className="underline underline-offset-2" href={credit.sourceUrl}>{credit.author}</a>{" "}
        ({credit.licenseUrl ? <a className="underline underline-offset-2" href={credit.licenseUrl}>{credit.license}</a> : credit.license.toLowerCase()})
        {index < chapters.length - 1 ? ", " : "."}
      </span>;
    })}
  </p>;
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
      <CampusPhotoCredits className="mt-4" />
    </div>
  </section>;
}
