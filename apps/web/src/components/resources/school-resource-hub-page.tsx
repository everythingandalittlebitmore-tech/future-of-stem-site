import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, CircleDashed } from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import { schoolHubParentHierarchy } from "@/lib/site-hierarchy";
import { cn } from "@/lib/utils";
import {
  clemsonResources,
  pennStateResources,
  type SchoolHubCard,
  type SchoolHubContent,
  type SchoolHubLink,
} from "@/lib/public-site/content";

const schoolCardTitleLines: Record<string, readonly string[]> = {
  "Ask a question": ["Ask a", "question"],
  "Major Discovery": ["Major", "Discovery"],
  "Student tools": ["Student", "tools"],
};

export function SchoolResourceHubPage({ hub }: { hub: SchoolHubContent }) {
  const majorsHref = `/stem-majors?school=${encodeURIComponent(hub.slug)}`;
  const isClemson = hub.slug === "clemson";

  return (
    <main className="flex min-h-screen flex-col bg-fos-paper text-fos-ink">
      <SiteHeader
        breadcrumbs={schoolHubParentHierarchy()}
        cta={{ label: "Ask Future of STEM", href: hub.cards[0]?.href ?? "/ask" }}
        majorsHref={majorsHref}
      />

      <section className="relative overflow-hidden border-b-2 border-fos-ink/15 px-5 pb-6 pt-7 md:px-8 md:pb-7 md:pt-9">
        <div className="pointer-events-none absolute inset-0 fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1320px]">
          {isClemson ? (
            <div>
              <p className="fos-eyebrow text-fos-primary">Future of STEM campus home</p>
              <h1 className="fos-page-title mt-2 max-w-5xl">{hub.title}</h1>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_360px] md:items-end">
              <div>
                <p className="fos-eyebrow text-fos-primary">Future of STEM campus home · {hub.yearLabel}</p>
                <h1 className="fos-page-title mt-2 max-w-5xl">{hub.title}</h1>
                <p className="fos-eyebrow mt-3 text-fos-ink/70">{hub.fieldNote}</p>
              </div>
              <p className="max-w-sm border-l-4 border-fos-gold pl-4 text-[0.95rem] font-medium leading-7 text-fos-ink/80">
                {hub.subtitle}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="flex-1 px-5 py-6 md:px-8 md:py-7">
        <div className="mx-auto max-w-[1320px]">
          {!isClemson ? (
            <h2 className="font-mono text-[0.8rem] font-bold uppercase tracking-[0.16em] text-fos-ink/80">{hub.sectionTitle}</h2>
          ) : null}
          <nav aria-label={hub.navLabel} className="grid gap-3 lg:flex lg:items-stretch">
            {hub.cards.map((card) => (
              <SchoolCurtainCard key={`${hub.title}-${card.title}`} card={card} compact={isClemson} />
            ))}
          </nav>
        </div>

        {hub.slug === "clemson" ? <ClemsonOfficialLinks /> : null}
        {hub.slug === "penn-state" ? <PennStateStatusBoard /> : null}
        {hub.slug === "umass-lowell" ? <UmassStarterNote /> : null}
      </section>

      <SiteFooter majorsHref={majorsHref} />
    </main>
  );
}

function SchoolCurtainCard({ card, compact }: { card: SchoolHubCard; compact: boolean }) {
  const Icon = card.icon;
  const titleLines = schoolCardTitleLines[card.title] ?? [card.title];
  const action =
    card.title === "Ask a question"
      ? "Send a question"
      : card.title === "Major Discovery" ? "Browse majors" : "Open tools";

  return (
    <Link
      href={card.href}
      className={cn(
        "group relative flex overflow-hidden border-2 border-fos-ink bg-white text-fos-ink no-underline shadow-[6px_6px_0_rgba(22,33,31,0.2)] transition-[flex,transform,box-shadow,border-color,opacity] duration-300 ease-out hover:-translate-y-1 hover:shadow-[9px_9px_0_rgba(22,33,31,0.28)] lg:flex-[1_1_0] lg:basis-0 lg:hover:flex-[1.18_1_0]",
        compact ? "min-h-[190px] sm:min-h-[210px] lg:min-h-[25rem]" : "min-h-[210px] sm:min-h-[230px] lg:min-h-[52vh]",
      )}
    >
      <div className={`absolute inset-0 transition duration-500 ease-out group-hover:scale-[1.045] ${card.imageClass}`} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.04),rgba(0,0,0,0.58))] transition duration-300 group-hover:bg-[linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,0.42))]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 30px), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 30px)",
        }}
        aria-hidden="true"
      />

      <div data-surface="dark" className="relative flex min-h-full w-full flex-col justify-between p-4 text-white md:p-6">
        <div className="flex items-start justify-between gap-4 transition-transform duration-300 group-hover:-translate-y-0.5">
          <span className="border border-white/60 bg-white/16 px-3 py-1 font-mono text-[0.64rem] font-bold uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
            {card.eyebrow}
          </span>
          <Icon className="h-7 w-7 text-white/88" aria-hidden="true" />
        </div>

        <div className="transition-transform duration-300 group-hover:-translate-y-1">
          <div
            className={`mb-3 flex h-10 w-10 items-center justify-center border-2 border-white/70 font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em] shadow-[3px_3px_0_rgba(0,0,0,0.3)] sm:mb-5 sm:h-12 sm:w-12 ${card.markClass}`}
          >
            {card.mark}
          </div>
          <h3
            aria-label={card.title}
            className="max-w-[24rem] text-[clamp(1.7rem,4.1vw,3.6rem)] font-extrabold leading-[0.94] tracking-tight text-white"
          >
            {titleLines.map((line) => (
              <span key={line} aria-hidden="true" className="block whitespace-nowrap">
                {line}
              </span>
            ))}
          </h3>
          {!compact ? (
            <p className="mt-3 line-clamp-2 max-w-[27rem] text-[0.93rem] font-medium leading-6 text-white/85 md:mt-4 md:line-clamp-none">{card.line}</p>
          ) : null}
          <span className="mt-3 inline-flex items-center gap-2 border-b-2 border-white/70 pb-1 font-mono text-[0.7rem] font-bold uppercase tracking-[0.12em] text-white sm:mt-5">
            {action}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/* Clemson: the founding chapter carries the official-links ledger. */
function ClemsonOfficialLinks() {
  return (
    <div className="mx-auto mt-10 max-w-[1320px]">
      <h2 className="text-3xl font-extrabold md:text-4xl">Official Clemson links</h2>
      <ul className="mt-6 border-t-2 border-fos-ink">
        {clemsonResources.map((resource, index) => (
          <li key={resource.title}>
            <ResourceLedgerRow resource={resource} index={index} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Penn State: a growing chapter gets a live/coming status board. */
function PennStateStatusBoard() {
  const live = [
    "Question slips reviewed by the Future of STEM founding team",
    "Major Discovery guides",
    "Student tools and planning templates",
  ];
  const coming = [
    "Verified Penn State campus responders",
    "LionPATH and Canvas walkthroughs",
    "Local study groups and events",
  ];

  return (
    <div className="mx-auto mt-14 max-w-[1320px]">
      <p className="fos-eyebrow text-fos-red">Chapter status</p>
      <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">What&rsquo;s live at Penn State</h2>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="border-2 border-fos-ink bg-white p-5">
          <p className="fos-eyebrow text-fos-primary">Available now</p>
          <ul className="mt-4 grid gap-3">
            {live.map((item) => (
              <li key={item} className="flex gap-3 text-sm font-medium leading-6 text-fos-ink/85">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-fos-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-2 border-dashed border-fos-ink/40 bg-fos-cream p-5">
          <p className="fos-eyebrow text-fos-ink/70">Needs local contributors</p>
          <ul className="mt-4 grid gap-3">
            {coming.map((item) => (
              <li key={item} className="flex gap-3 text-sm font-medium leading-6 text-fos-ink/75">
                <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-fos-gold" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <Link
            href="/chapters/new"
            className="mt-5 inline-flex min-h-11 items-center gap-2 font-mono text-[0.7rem] font-bold uppercase tracking-[0.1em] text-fos-primary no-underline hover:underline"
          >
            Help build the Penn State chapter
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <ul className="mt-8 border-t-2 border-fos-ink">
        {pennStateResources.map((resource, index) => (
          <li key={resource.title}>
            <ResourceLedgerRow resource={resource} index={index} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* UMass Lowell: starter template gets a recruiting spotlight, not fake links. */
function UmassStarterNote() {
  return (
    <div className="mx-auto mt-14 max-w-[1320px]">
      <div className="grid gap-0 border-2 border-fos-ink bg-fos-ink text-white md:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
        <div
          data-surface="dark"
          className="flex items-center justify-center border-b-2 border-fos-mint-deep/40 p-8 md:border-b-0 md:border-r-2"
        >
          <p className="text-center">
            <span className="fos-eyebrow block text-fos-mint-deep">Chapter</span>
            <span className="fos-display-xl block text-fos-mint-deep">03</span>
            <span className="fos-eyebrow block text-white/80">Starter template</span>
          </p>
        </div>
        <div data-surface="dark" className="p-8">
          <h2 className="text-3xl font-extrabold md:text-4xl">Help build the UMass Lowell chapter.</h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/80">
            The question form and planning tools work today. UMass Lowell still needs students to add local links,
            names, and campus experience.
          </p>
          <Link
            href="/chapters/new"
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 border-2 border-fos-mint-deep bg-fos-mint-deep px-5 font-mono text-[0.74rem] font-bold uppercase tracking-[0.08em] text-[#102321] no-underline transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0_rgba(131,215,207,0.35)]"
          >
            Become a chapter lead
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function ResourceLedgerRow({ resource, index }: { resource: SchoolHubLink; index: number }) {
  const Icon = resource.icon;
  const external = resource.href.startsWith("http");
  const row = (
    <span className="grid w-full grid-cols-[2.4rem_minmax(0,1fr)_auto] items-center gap-2.5 py-3.5 md:grid-cols-[3rem_minmax(0,0.35fr)_minmax(0,0.65fr)_auto] md:gap-6 md:py-4">
      <span className="font-mono text-[0.7rem] font-bold text-fos-ink/70">{String(index + 1).padStart(2, "0")}</span>
      <span className="flex items-center gap-2 font-heading text-base font-extrabold text-fos-ink md:text-lg">
        <Icon className="h-4 w-4 shrink-0 text-fos-primary" aria-hidden="true" />
        {resource.title}
      </span>
      <span className="col-start-2 line-clamp-2 text-sm leading-6 text-fos-ink/70 md:col-start-3 md:line-clamp-none">{resource.description}</span>
      {external ? (
        <ArrowUpRight className="col-start-3 row-start-1 h-4 w-4 text-fos-primary md:col-start-4" aria-hidden="true" />
      ) : (
        <ArrowRight className="col-start-3 row-start-1 h-4 w-4 text-fos-primary md:col-start-4" aria-hidden="true" />
      )}
    </span>
  );

  return external ? (
    <a
      href={resource.href}
      target="_blank"
      rel="noreferrer"
      className="block border-b-2 border-fos-ink/15 no-underline transition hover:bg-white"
    >
      {row}
    </a>
  ) : (
    <Link href={resource.href} className="block border-b-2 border-fos-ink/15 no-underline transition hover:bg-white">
      {row}
    </Link>
  );
}
